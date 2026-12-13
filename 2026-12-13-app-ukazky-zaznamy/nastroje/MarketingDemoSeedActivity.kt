package com.tanukio.app.debug

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.util.Log
import com.tanukio.app.MainActivity
import com.tanukio.app.ReceiptApplication
import com.tanukio.app.data.BudgetPlan
import com.tanukio.app.data.BudgetPlanGroup
import com.tanukio.app.data.Expense
import com.tanukio.app.data.RecurringPayment
import com.tanukio.app.data.ReserveSettings
import com.tanukio.app.data.ReturnDeadline
import com.tanukio.app.data.Settings
import com.tanukio.app.data.TransactionKind
import com.tanukio.app.data.TransactionOrigin
import com.tanukio.app.data.Warranty
import java.io.File
import java.time.LocalDate
import java.time.LocalTime
import java.time.YearMonth
import java.time.ZoneId
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * LOCAL marketing helper for Play screenshots (never committed).
 * adb shell am start -n com.tanukio.app.dev/com.tanukio.app.debug.MarketingDemoSeedActivity --es lang sk
 * Expects receipt photos in files/receipts/demo_1.jpg .. demo_3.jpg (pushed with run-as).
 * Writes files/demo-backup.zip (the app's own backup format) when done, and
 * files/demo-seed-result.txt with OK / FAIL.
 */
class MarketingDemoSeedActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val container = (application as ReceiptApplication).container
        val lang = intent.getStringExtra("lang") ?: "en"
        val result = File(filesDir, "demo-seed-result.txt")
        result.delete()
        CoroutineScope(Dispatchers.IO).launch {
            val outcome = runCatching {
                seed(container, lang)
                if (intent.getBooleanExtra("autobackup", false)) {
                    // Store shots only: show automatic backup as switched on, last run yesterday.
                    val auto = com.tanukio.app.data.AutomaticBackupSettingsRepository(this@MarketingDemoSeedActivity)
                    auto.setTarget("content://com.android.externalstorage.documents/tree/primary%3ADocuments%2FTanukio", "Documents/Tanukio")
                    auto.setEnabled(true)
                    auto.markSuccess("tanukio-backup.zip", System.currentTimeMillis() - 26L * 60 * 60 * 1000)
                }
                val zip = container.backupManager.exportZip()
                File(filesDir, "demo-backup.zip").writeBytes(zip)
            }
            outcome.exceptionOrNull()?.let { Log.e(TAG, "Demo seeding failed", it) }
            result.writeText(outcome.fold({ "OK" }, { "FAIL ${it.javaClass.simpleName}: ${it.message}" }))
            withContext(Dispatchers.Main) { finish() }
        }
    }

    private fun t(lang: String, key: String): String = (WORDS[key]?.get(lang)) ?: WORDS[key]!!["en"]!!

    private suspend fun seed(container: com.tanukio.app.AppContainer, lang: String) {
        val repo = container.repository
        var categories = repo.categories.first()
        repeat(50) {
            if (categories.isNotEmpty()) return@repeat
            delay(200)
            categories = repo.categories.first()
        }
        val ids = categories.filter { it.builtinKey != null }.associate { it.builtinKey!! to it.id }

        container.settingsRepository.replaceAll(
            Settings(
                languageTag = lang,
                currency = "EUR",
                themeMode = Settings.THEME_LIGHT,
                dateFormat = Settings.DATE_FORMAT_SYSTEM,
                timeFormat = Settings.TIME_FORMAT_24,
                onboardingCompleted = true,
                analyticsConsentDecided = true,
                warrantyNotificationsEnabled = true,
                paymentSuggestionNotificationsEnabled = false,
                addExpenseHelpDismissed = true,
                warrantiesHelpDismissed = true,
                scannedReceiptCount = 12,
                rulesShareDontAskAgain = true,
                nickname = "Alex",
                // Monthly limits for three main categories (Settings "limity", Rozpočet limit bars).
                categoryBudgets = listOfNotNull(
                    ids["food_drink"]?.let { it to 400.0 },
                    ids["shopping"]?.let { it to 150.0 },
                    ids["leisure"]?.let { it to 80.0 }
                ).toMap()
            )
        )

        val zone = ZoneId.systemDefault()
        val today = LocalDate.now(zone)
        val thisMonth = YearMonth.from(today)
        fun at(date: LocalDate, hour: Int, minute: Int): Long =
            date.atTime(LocalTime.of(hour, minute)).atZone(zone).toInstant().toEpochMilli()

        val months = (3 downTo 0).map { thisMonth.minusMonths(it.toLong()) }
        val factors = listOf(1.04, 0.95, 1.08, 1.0)

        container.reserveRepository.saveSettings(
            ReserveSettings(
                currency = "EUR",
                openingAmountMinor = 120_000,
                openingDate = at(months.first().atDay(1).minusDays(1), 9, 0),
                targetAmountMinor = 600_000
            )
        )

        for (month in months) {
            container.budgetPlanRepository.save(
                BudgetPlan(
                    month = month.toString(), currency = "EUR", expectedIncomeMinor = 240_000,
                    needsBasisPoints = 5000, wantsBasisPoints = 3000, savingsBasisPoints = 2000
                )
            )
            suspend fun alloc(key: String, needs: Long, wants: Long) {
                val id = ids[key] ?: return
                container.budgetPlanLinkRepository.saveCategory(month.toString(), id, key, needs, wants)
            }
            alloc("rent_mortgage", 65_000, 0)
            alloc("groceries", 34_000, 0)
            alloc("utilities", 9_000, 0)
            alloc("internet_phone", 2_500, 0)
            alloc("public_transport", 3_500, 0)
            alloc("pharmacy", 2_000, 0)
            alloc("restaurants", 0, 12_000)
            alloc("cafes", 0, 4_000)
            alloc("subscriptions", 0, 3_000)
            alloc("clothing", 0, 10_000)
        }

        // Recurring payments (Pravidelné platby)
        val recurring = container.recurringPaymentRepository
        data class Rec(val key: String, val amount: Long, val cat: String, val day: Int)
        val recs = listOf(
            Rec("rent", 65_000, "rent_mortgage", 1),
            Rec("spotify", 1_099, "subscriptions", 5),
            Rec("phone", 1_999, "internet_phone", 12),
            Rec("netflix", 1_399, "subscriptions", 15),
            Rec("energy", 8_500, "utilities", 20)
        )
        val recIds = recs.associate { r ->
            r.key to recurring.save(
                RecurringPayment(
                    name = if (r.key == "netflix") "Netflix" else if (r.key == "spotify") "Spotify" else t(lang, r.key),
                    amountMinor = r.amount, currency = "EUR", categoryId = ids[r.cat], dayOfMonth = r.day
                )
            )
        }

        val photos = (1..3).map { File(filesDir, "receipts/demo_$it.jpg") }.filter { it.isFile }.map { it.absolutePath }
        var photoIndex = 0

        for ((mi, month) in months.withIndex()) {
            val factor = factors[mi]
            val start = month.atDay(1)
            val isCurrent = month == thisMonth
            val lastDay = if (isCurrent) today.dayOfMonth else month.lengthOfMonth()

            suspend fun save(
                kind: TransactionKind, day: Int, name: String, amount: Double, category: String? = null,
                group: String? = null, hour: Int = 12, minute: Int = 0, source: String = "manual",
                photo: String? = null
            ): Long? {
                if (day > lastDay) return null
                return repo.saveTransaction(
                    Expense(
                        amount = amount, currency = "EUR", merchant = name,
                        categoryId = category?.let { ids[it] }, date = at(start.withDayOfMonth(day), hour, minute),
                        source = source, budgetGroup = group, photoPath = photo
                    ),
                    kind, if (kind == TransactionKind.INCOME) "@income:salary" else null, TransactionOrigin()
                )
            }

            if (!isCurrent || today.dayOfMonth >= 1) save(TransactionKind.INCOME, 1, t(lang, "salary"), 2400.0, hour = 8)
            save(TransactionKind.RESERVE, 2, t(lang, "reserve"), 250.0, hour = 9)
            save(TransactionKind.INVESTMENT, 2, "ETF MSCI World", 150.0, hour = 9, minute = 5)

            for (r in recs) {
                val amount = r.amount / 100.0 * (if (r.key == "energy") factor else 1.0)
                val rounded = Math.round(amount * 100) / 100.0
                val name = if (r.key == "netflix") "Netflix" else if (r.key == "spotify") "Spotify" else t(lang, r.key)
                val id = save(TransactionKind.EXPENSE, r.day, name, rounded, r.cat, BudgetPlanGroup.NEEDS.takeIf { r.cat != "subscriptions" } ?: BudgetPlanGroup.WANTS, 7, 30)
                if (id != null) runCatching { recurring.pair(id, recIds.getValue(r.key)) }
            }

            for (e in DEMO_MONTH) {
                if (isCurrent && e.day == lastDay && e.hour >= 10) continue
                val amt = if (e.source == "scan") Math.round(e.amount * factor * 100) / 100.0 else e.amount
                val name = WORDS[e.merchant]?.let { t(lang, e.merchant) } ?: e.merchant
                val photo = if (isCurrent && e.source == "scan" && photoIndex < photos.size && e.day <= lastDay) photos[photoIndex++] else null
                save(TransactionKind.EXPENSE, e.day, name, amt, e.category, e.group, e.hour, e.minute, e.source, photo)
            }

            if (isCurrent) {
                // Online order with an open return window.
                val day = (lastDay - 5).coerceAtLeast(1)
                val id = save(TransactionKind.EXPENSE, day, "Zalando", 79.95, "clothing", BudgetPlanGroup.WANTS, 21, 10)
                if (id != null) repo.setReturnDeadline(id, ReturnDeadline.until(at(start.withDayOfMonth(day), 21, 10), 30), true)
            }
            if (mi == 1) {
                // Coffee machine bought two months ago, with a warranty.
                val id = save(TransactionKind.EXPENSE, 14, "Nay", 349.0, "home_goods", BudgetPlanGroup.WANTS, 16, 20)
                repo.addWarranty(
                    Warranty(
                        expenseId = id, productName = t(lang, "coffee"), merchant = "Nay", modelName = "Barista Pro",
                        purchaseDate = at(start.withDayOfMonth(14), 16, 20),
                        warrantyUntil = at(start.withDayOfMonth(14).plusYears(2), 23, 0), price = 349.0, currency = "EUR"
                    )
                )
            }
        }

        repo.addWarranty(
            Warranty(
                productName = t(lang, "headphones"), merchant = "Datart", modelName = "WH-1000XM5",
                purchaseDate = at(today.minusMonths(8), 17, 30), warrantyUntil = at(today.minusMonths(8).plusYears(2), 23, 0),
                price = 299.0, currency = "EUR"
            )
        )
        repo.addWarranty(
            Warranty(
                productName = t(lang, "vacuum"), merchant = "Alza", modelName = "Deebot N8",
                purchaseDate = at(today.minusYears(2).plusDays(40), 15, 0), warrantyUntil = at(today.plusDays(40), 23, 0),
                price = 279.0, currency = "EUR"
            )
        )
    }

    private data class DemoExpense(
        val day: Int, val merchant: String, val amount: Double, val category: String, val group: String,
        val hour: Int = 12, val minute: Int = 0, val source: String = "scan"
    )

    private companion object {
        const val TAG = "TanukioDemoSeed"
        const val N = BudgetPlanGroup.NEEDS
        const val W = BudgetPlanGroup.WANTS

        val DEMO_MONTH = listOf(
            DemoExpense(2, "Lidl", 34.62, "groceries", N, 18, 12),
            DemoExpense(3, "transit", 35.0, "public_transport", N, 7, 40, "manual"),
            DemoExpense(4, "Costa Coffee", 3.90, "cafes", W, 8, 5),
            DemoExpense(5, "Kaufland", 41.85, "groceries", N, 17, 45),
            DemoExpense(6, "Pizza Napoli", 24.50, "restaurants", W, 20, 15),
            DemoExpense(7, "Billa", 18.40, "groceries", N, 8, 50),
            DemoExpense(8, "dm", 14.25, "drugstore", N, 12, 10),
            DemoExpense(9, "Costa Coffee", 3.90, "cafes", W, 8, 10),
            DemoExpense(10, "Lidl", 52.30, "groceries", N, 11, 20),
            DemoExpense(11, "Bolt", 9.80, "taxi", W, 23, 10),
            DemoExpense(13, "pharmacy", 12.35, "pharmacy", N, 13, 10),
            DemoExpense(14, "Kaufland", 27.14, "groceries", N, 18, 30),
            DemoExpense(16, "Sushi Bar", 31.80, "restaurants", W, 19, 45),
            DemoExpense(17, "Billa", 22.70, "groceries", N, 18, 5),
            DemoExpense(19, "cinema", 18.0, "cinema_culture", W, 19, 30, "manual"),
            DemoExpense(20, "Lidl", 58.93, "groceries", N, 17, 50),
            DemoExpense(22, "Costa Coffee", 7.80, "cafes", W, 10, 11),
            DemoExpense(23, "Kaufland", 63.20, "groceries", N, 11, 15),
            DemoExpense(25, "Bistro Lokal", 16.90, "restaurants", W, 12, 30),
            DemoExpense(27, "Lidl", 38.15, "groceries", N, 18, 20),
            DemoExpense(29, "Billa", 24.80, "groceries", N, 17, 40)
        )

        val LANGS = listOf("sk", "cs", "pl", "it", "es", "hu", "de", "fr", "tr", "en")
        private fun w(vararg v: String) = LANGS.zip(v.toList()).toMap()

        val WORDS: Map<String, Map<String, String>> = mapOf(
            "rent" to w("Nájom", "Nájem", "Czynsz", "Affitto", "Alquiler", "Albérlet", "Miete", "Loyer", "Kira", "Rent"),
            "energy" to w("Elektrina", "Elektřina", "Prąd", "Luce e gas", "Luz", "Áram", "Strom", "Électricité", "Elektrik", "Electricity"),
            "phone" to w("Mobil", "Mobil", "Telefon", "Telefono", "Móvil", "Mobil", "Handy", "Forfait mobile", "Telefon", "Mobile"),
            "salary" to w("Výplata", "Výplata", "Wypłata", "Stipendio", "Nómina", "Fizetés", "Gehalt", "Salaire", "Maaş", "Salary"),
            "reserve" to w("Rezerva", "Rezerva", "Poduszka finansowa", "Fondo emergenze", "Fondo de emergencia", "Vésztartalék", "Notgroschen", "Épargne de précaution", "Acil durum fonu", "Emergency fund"),
            "pharmacy" to w("Lekáreň", "Lékárna", "Apteka", "Farmacia", "Farmacia", "Patika", "Apotheke", "Pharmacie", "Eczane", "Pharmacy"),
            "cinema" to w("Kino", "Kino", "Kino", "Cinema", "Cine", "Mozi", "Kino", "Cinéma", "Sinema", "Cinema"),
            "transit" to w("MHD", "MHD", "Bilet miesięczny", "Abbonamento bus", "Abono transporte", "Bérlet", "Monatskarte", "Pass transport", "Toplu taşıma", "Transit pass"),
            "headphones" to w("Slúchadlá", "Sluchátka", "Słuchawki", "Cuffie", "Auriculares", "Fejhallgató", "Kopfhörer", "Casque audio", "Kulaklık", "Headphones"),
            "coffee" to w("Kávovar", "Kávovar", "Ekspres do kawy", "Macchina da caffè", "Cafetera", "Kávéfőző", "Kaffeemaschine", "Machine à café", "Kahve makinesi", "Coffee machine"),
            "vacuum" to w("Robotický vysávač", "Robotický vysavač", "Robot sprzątający", "Robot aspirapolvere", "Robot aspirador", "Robotporszívó", "Saugroboter", "Aspirateur robot", "Robot süpürge", "Robot vacuum")
        )
    }
}

# Tanukio – skutočné zábery appky z emulátora (13. 12. 2026)

Surové zábery na reely a karusely, ktoré ukazujú, ako sa s appkou pracuje. Nič nie je zrýchlené ani strihané.

## Z čoho sú zábery
- **Appka:** Tanukio **1.2.1** (versionCode 30), debug build z `origin/feature/1.2.0` @ `542bade` („CI: Play upload takes notes file and status; 1.2.1 release notes“). Je to najnovšia verzia v repe. `main` má 1.1.2, lokálna vetva `feature/1.2.0` (e5a0156) má 1.2.0. Vetvy `feature/notif-type-switch` a `feature/receipt-photo-size` majú tiež 1.2.1, ale sú to nezlúčené funkcie, preto som ich nepoužil.
- **Jediné zmeny oproti tomuto commitu** (lokálne, nič som necommitol): demo aktivita s dátami (`MarketingDemoSeedActivity`), skrytá ukážka reklamy, skryté debug tlačidlá v Nastaveniach a povolené snímky obrazovky pri zapnutom zámku appky. Je to rovnaký patch, s akým vznikli Play screenshoty 1.2.0.
- **Zariadenie:** emulátor Pixel 7 (Android 37, Google Play image), **1080 × 1920 (9 : 16)**, 420 dpi, svetlý režim, angličtina, EUR. Hodiny v status bare sú v demo móde nastavené na **9:41**.
- **Demo dáta:** vymyslený človek „Alex“, príjem €2,400, rozpočet 50/30/20, rezerva, záruky (robotický vysávač, slúchadlá, kávovar). Dáta sa vytvárajú vždy k dnešnému dátumu. Na Home pred pridaním výdavku: **You can still spend €821.56**, po pridaní €25.31: **€796.25**. Hodnoty z pôvodného zadania (€556.61, €2,450) patrili k staršej sade dát, ktorá sa už nepoužíva.
- **Bloček:** vymyslený obchod **GREENLEAF**, potraviny, spolu **€25.31**, dátum 13. 12. 2026 (`nastroje/make_greenleaf.py`). Nie je to skutočný obchod ani karta.
- **Platobná notifikácia:** posiela ju malá testovacia appka **„Demo Bank“** (`com.example.demobank`, `nastroje/demobank/`), ktorá len zobrazí jednu notifikáciu. Nenapodobňuje žiadnu skutočnú banku.

## Klipy (MP4, 1080 × 1920, bez zvuku)
Každý klip je v dvoch verziách: bez ťuknutí a `-dotyky` so zobrazenými ťuknutiami (Android „Show taps“).

| Súbor | Dĺžka | Čo ukazuje |
|---|---|---|
| `A-scan-foto(.mp4 / -dotyky)` | 46 s | Home €821.56 → + → Scan a receipt → import fotky bločku z galérie → náhľad skenera → Next → Tanukio vyplní sumu 25.31, obchod GREENLEAF a fotku bločku → ťuk na kategóriu Groceries → Save expense → Home €796.25 |
| `B-notifikacia(.mp4 / -dotyky)` | 33 s | Home → príde notifikácia Demo Bank „Payment approved – €25.31 at GREENLEAF“ → Tanukio hneď pošle vlastnú notifikáciu → otvorenie notifikácií → ťuk na Tanukio → formulár „New expense“ (suma a obchod vyplnené) → Groceries → Save → Home €796.25 |
| `B2-notifikacia-karta(.mp4 / -dotyky)` | 35 s | To isté, ale bez lišty notifikácií: návrh sa objaví priamo na Home v „To check“ → Confirm → Groceries → Save → Home €796.25. Vhodné pre reel „bez prihlásenia do banky“. |
| `C-prechadzka(.mp4 / -dotyky)` | 31 s | Today (scroll) → History zoznam (scroll) → History › Insights (štatistiky) → Budget (rozpočet, rezerva, opakované platby) → Documents (termíny, záruky) → Today. Asi 5–7 s na obrazovku. |

`casy.log` obsahuje časy jednotlivých krokov v každom klipe. Časy sú merané od chvíle asi 1,2 s po spustení nahrávania, takže vo videu sú zhruba o 1,2 s neskôr.

## Skutočné časy
- **Sken z fotky:** od ťuku na **Next** v skeneri po vyplnený formulár **asi 9–11 s** (merané 9,7 / 9,9 / 11,9 s; obsahuje aj asi 1 s oneskorenia môjho merania). Toto je emulátor bez GPU akcelerácie ML Kit, na telefóne to bude pravdepodobne rýchlejšie, ale **„3 sekundy“ pri skene z fotky tvrdiť nemôžeme**. Celý postup od otvorenia skenu po uložený výdavok trvá vo videu asi 35 s, väčšinu z toho pomalé ťukanie pre divákov.
- **Notifikácia:** od zobrazenia platobnej notifikácie banky po hotový návrh v Tanukiu (vlastná notifikácia + karta na Home) **0,6–0,7 s** (4 merania: 0,60 / 0,66 / 0,66 / 0,73 s). Potom človek ťukne a uloží. Tvrdenie „pod 3 sekundy“ pri notifikácii sedí s veľkou rezervou.

## Statické screenshoty (`screenshots/`, PNG 1080 × 1920)
01 Today, 02 History, 03 Insights, 04 Budget, 05 Documents, 06 ponuka „Add“, 07 náhľad skenera s bločkom, 08 vyplnený formulár po skene, 09 to isté s vybranou kategóriou, 10 Home po uložení, 11 notifikácia Demo Bank, 12 lišta notifikácií (banka + Tanukio), 13 Home s kartou „To check“, 14 formulár „New expense“ z notifikácie.

## Čo appka vie s platobnými notifikáciami (bod B)
Zistené z kódu (`app/src/main/java/com/tanukio/app/notifications/`) a overené v emulátore:
- Funkcia je v Nastaveniach ako **„Payments from notifications“ (Experimental)**, predvolene vypnutá. Treba ju zapnúť a povoliť Androidu „prístup k notifikáciám“. Druhý prepínač „Detected payments“ zapína vlastné upozornenie Tanukia.
- `PaymentNotificationListenerService` číta notifikácie **všetkých appiek** okrem samotného Tanukia. Nie je to zoznam podporovaných bánk. Ako „dôveryhodný finančný zdroj“ berie Google Wallet, Revolut, PayPal, Cash App a Venmo a každú appku, ktorej balík alebo názov obsahuje bank/banka/banking/wallet/peňaženka/finance/revolut/paypal. Platbu rozpozná aj z iných appiek, ak text obsahuje sumu s menou a platobné slovo (napríklad „Payment of €7.46 at …“).
- Z textu vytiahne sumu, menu a obchod. Ak si nie je istý, ponúkne viac výkladov. Rozpozná aj príjmy (napríklad prichádzajúca platba). Ignoruje trvalé notifikácie a kategórie e-mail/sociálne siete. Duplicitu z dvoch appiek (napríklad banka aj Wallet) pozná podľa sumy a obchodu a uloží ju len raz. Učí sa: po potvrdení si zapamätá štruktúru notifikácií danej appky a priradenie obchodu ku kategórii.
- **Ako sa návrh zobrazí:** (1) Tanukio notifikácia „Payment needs confirmation“ alebo „New payment“. Ťuk otvorí formulár **„New expense – From notification · Demo Bank“** so sumou, obchodom, kategóriou a tlačidlom „Show notification text“. (2) Zároveň karta na Home v sekcii **„To check“** s tlačidlami **Confirm / Not an expense** (ak už pozná kategóriu: **Save / Edit / Not an expense**). Bez potvrdenia sa nič neuloží.
- Text notifikácie zostáva len v pamäti zariadenia, nič sa neodosiela.

## Zistenia, ktoré by bolo dobré opraviť
1. **Názov obchodu „SPAR“ z položky „Sparkling water“ (overené na 1.2.1 aj 1.2.0):** na bločku GREENLEAF s položkou „Sparkling water“ appka ako obchod vyplnila **SPAR** (aj v logu parsera `merchant(base)=SPAR`), hoci „GREENLEAF“ je hneď prvý riadok. Rozpoznávanie značiek zrejme hľadá „SPAR“ aj vo vnútri slov. Pre zábery som položku premenoval na „Mineral water“. Testovací klip s chybou je lokálne v `_test/` (nie je v repe).
2. **Neznámy obchod = bez kategórie:** pri GREENLEAF appka kategóriu neodhadla, hoci všetky položky sú potraviny. Uložené by to bolo ako „Other“. V záberoch kategóriu ťukne používateľ.
3. **Notifikácia o tom istom nákupe po skene:** keď som najprv naskenoval bloček GREENLEAF €25.31 a potom prišla notifikácia banky na rovnakú sumu, obchod a deň, Tanukio ju ponúkol ako **nový** výdavok (Save / Edit). Hrozí, že ho človek zapíše dvakrát. Bolo by dobré ho spárovať s už uloženým výdavkom.
4. **Falošné okno „Check permissions“:** po zapnutí „Detect card payments“ sa ukáže okno „Payment notification access… missing“, hoci obrazovka pod ním hlási „Notification access is granted“ (prístup bol udelený cez adb ešte pred zapnutím). Po „Continue with limited functionality“ všetko funguje. Treba overiť na telefóne, či sa to stáva aj pri bežnom povolení.
5. Drobnosť v klipoch B: ikona Demo Bank v notifikácii je prázdny biely kruh, pretože testovacia appka nemá farebnú ikonu. Ak to v reeli prekáža, dá sa orezať alebo prerobiť.

## Ako to zopakovať
Skripty sú v `nastroje/`: `prep.py` / `setup.py` (inštalácia, demo dáta, notifikácie), `record.py <A|B|B2|C|D> <0|1>` (klip, 1 = so zobrazenými ťuknutiami), `shots_flow.py` (screenshoty krokov), `bank.py` (notifikácia Demo Bank), `make_greenleaf.py` (bloček). Skener ML Kit v emulátore hneď automaticky odfotí šachovnicu z virtuálnej scény, preto skript do 0,7 s ťukne na import z galérie. Ak to nestihne, stačí spustiť znova.

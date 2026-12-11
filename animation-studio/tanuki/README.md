# Tanukio – 2D postavička pre Animation Studio

Schválená verzia **v13** (9. 12. 2026). Postava je celá nakreslená kódom (`Ch.tanuki`), takže v každom zábere vyzerá rovnako. Podľa nej sa animujú 2D reely.

- Referencia: Character Master Sheet (`referencie/character-master-sheet.png`, originál v repe `tanukio`, vetva `animak`, `ref/01_Hlavne_referencie_postavy/`).
- Hodnotenie Fable (nezávislé): tvár 7/10, telo 7/10, výrazy 7,5/10. Telo aj tvár schválil Rado.
- Ukážky: `ukazky/tanuki-vyrazy-v13.png`, `ukazky/porovnanie-sheet-v13.png`.

## Ako použiť v novom filme

1. Založ projekt skillom Animation Studio: `node <skill>/scripts/new-project.js <priecinok> --format 9:16`.
2. Skopíruj `tanuki.js` do priečinka filmu a v `index.html` ho načítaj **za** `engine/video/boot.js` a **pred** `film.js`:
   ```html
   <script src="tanuki.js"></script>
   <script src="film.js"></script>
   ```
3. Vo `film.js` kresli: `Ch.tanuki(ctx, { x, y, s, expr, pose, ... })`.

Ukážkový `film.js` so všetkými výrazmi je `sheet.js`. Porovnanie so sheetom je `sheetcmp.js` a potrebuje `assets/` s obrázkami z `referencie/`.

## Rozmery

- Počiatok je pri chodidlách (`y` = zem).
- Pri `s = 1` je postava vysoká asi 700 jednotiek (so Santovou čiapkou asi 740).
- Na šírku zaberá približne −180 (taška) až +335 (chvost).
- Na celú postavu vo formáte 9:16 sa hodí `s ≈ 0.6–1.2`.

## Parametre

| parameter | hodnoty |
|---|---|
| `expr` | `confident`, `sly`, `proud`, `deadpan`, `realization`, `disappointed` (6 výrazov zo sheetu) |
| `eyes` / `brows` / `mouth` | jemné doladenie výrazu. Ústa: `smirk smile grin open o flat frown grit`, na reč `{ open, wide }` (lip-sync cez `Subs.mouth`) |
| `look`, `lookY`, `blink` | pohľad a žmurkanie (0–1) |
| `pose` | `neutral proud slump tense crossed shrug wave up point talk hold`, vlastný objekt polí alebo prelínanie `{ from, to, t }` |
| `handL` / `handR` | cieľ ruky `[x, y]` (v jednotkách od chodidiel), prepíše pózu |
| `gripL` / `gripR` | tvar ruky: `relaxed fist open point hold none` |
| `prop` | `(ctx, [x, y]) => …`, nakreslí predmet v ruke (napr. darček, mobil, bloček) |
| `turn` | natočenie hlavy |
| `tail` | zdvih chvosta (záporné = hore) |
| `droop`, `bristle` | zvesený / naježený chvost (0–1) |
| `santa` | Santova čiapka |
| `bag` | zelená taška (predvolene áno) |
| `sweat`, `blush` | pot, červenanie |
| `rot`, `sx`, `sy` | otočenie a squash & stretch celej postavy |

Návratová hodnota: `{ handL, handR, prop, head, scale }` (svetové súradnice), napr. na umiestnenie bubliny alebo predmetu.

Predvoľby sú v `Ch.tanuki.POSES` a `Ch.tanuki.EXPRESSIONS`.

## Pravidlá

- Všetko kresli ako čistú funkciu času `t`, žiadne `Math.random`.
- Pohyb zarovnávaj na takty zo `score.js`.

## v14 (11. 12. 2026, schválil Rado)

Telo upravené podľa Radových pripomienok, tvár je rovnaká ako v13 (`tanuki-v13.js` ostáva v priečinku):
- krátky krk medzi kapucňou a hlavou (`neck`, predvolene 44),
- dlhšie tvarované nohy s poloblúčikom na kolene (`leg`, predvolene 90 = o toľko vyššie sedí celé telo),
- kúsok panvy pod mikinou so zaobleným oblúkom medzi nohami a čiernym obrysom.
Postava je teraz vysoká asi 830 jednotiek pri `s = 1` (v13 asi 700), preto pri výmene zmenši `s` asi na 0,85×.

### Herectvo (`tanuki-acting.js`)
Načítaj za `tanuki.js`. `Ch.tanukiAct(ctx, t, keys, base)` prehrá kľúčové pózy s plynulým prechodom (nádych a dokmit), dýchaním, žmurkaním a pohybom chvosta.
- `keys`: `[{ t, pose, expr, x, anim, dur, sweat, droop, look }]`, `anim`: `wave`, `shake`, `nod`, `bounce`, `stagger`.
- nové pózy: `facepalm`, `think`, `akimbo`, `thumbs`, `shock`, `present`, `sad` (sklamanie; `slump` rozširuje trup, nepoužívať).
- `base`: `{ x, y, s, sx, rot }`.

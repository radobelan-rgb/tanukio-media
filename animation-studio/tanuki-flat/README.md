# Tanukio – plochý štýl „Same €100“ (kódom)

Druhá kódová verzia tanukiho vedľa schválenej v13 (`../tanuki/`). Kreslí plochého, drzého tanukiho z reelu Same €100
(hrubá tmavá kontúra, ploché farby, polozatvorené oči). Všetko je Canvas 2D + Path2D, takže v každom zábere vyzerá rovnako.
Predloha: sprity `fukurio-reel/reel-v2/zdroj/spr/t_*.png` a `navrhy-v3/tanuki-drzy-*.png` (project files).

Stav: **v1 na pripomienkovanie** (10. 12. 2026). Fable: tvár 7,5/10, celková podoba 6,5/10; v1 už má opravené trup, prsty, uši, chvost.

## Použitie
```html
<script src="tanuki-flat.js"></script>   <!-- za engine/video/boot.js, pred film.js -->
```
```js
Ch.tanukiFlat(ctx, { x, y, s: 1, pose: 'phone', expr: 'smug', tailSide: 'R' }); // aj globalThis.tanukiFlat
```
Počiatok je pri chodidlách, pri `s = 1` výška ~700 jednotiek (rovnako ako v13).

| parameter | hodnoty |
|---|---|
| `pose` | `crossed` `phone` `coffee` `receipt` `thumbs` `neutral` alebo vlastný objekt `{ L: {el, wr, grip, ang, ...}, R: {...} }` |
| `expr` | `confident` `smug` `meh` `sly` `wink` `shock` |
| `open`, `openL/R`, `lidTilt`, `look:[x,y]`, `wink:'L'/'R'` | oči (doladenie výrazu, žmurkanie cez `open`) |
| `browL/browR: [zdvih, uhol]` | obočie (uhol > 0 = nahnevané) |
| `mouth` | `smirk` `smile` `grin` `frown` `flat` `o` |
| `tailSide`, `bagSide` | `'L'` / `'R'` |
| `bag`, `logo` | vypnúť tašku / logo T |
| `headTilt`, `rot`, `sx`, `sy`, `mirror` | naklonenie hlavy, squash & stretch, zrkadlenie |

Ruky: `grip` = `fist` `hold` `point` `thumb` `hip`; rekvizity `phone` `coffee` `receipt`.

## Porovnanie so spritmi
`node nastroje-porovnanie.js out.png <ref.png|-> '[{"pose":"crossed","expr":"confident"}]'` (Playwright).
Ukážky v `ukazky/`.

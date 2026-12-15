# Reel „Same €50 night out" – v1, 15.12.2026
- 15,5 s, 1080x1920, 30 fps, -14,5 LUFS, true peak -1,5 dBTP; 720p ukážka `same-50-night-out-720p.mp4`. Scenár (po Fable) v Claude Doc „Same €X – 3 nové reely (scenáre)“.
- Tanuki kódom (v13), sova = sprity z fukurio-reel/reel-v2. Notifikácia banky a obrazovka „New expense / From notification“ = skutočné obrazovky Tanukio 1.2.1 (13.12.), sumy/obchod prepísané (zdroj/mkapp.py), „Demo Bank“ a „Show notification text“ zakryté.
- Súčty: tanuki 5 nápojov €37.50 + voda €0 + nočný bus €2.50 = €40 (€10 left); sova €138 (vrátane taxíka €32) = €88 nad €50.
- Hudba: vlastný vianočný house 120 BPM (animation-studio synth), cinknutie pohára na každý nápoj, synchrón overený (`render.js verify`).
- Kontrola: video-critic (2 kolá) + Fable 7,5/10 ship as test (zapracované: appka nezakrýva počítadlo, „Auto-logged ✓“, koncová karta „Logs card payments for you. No bank login.“, jedna výzva Comment SCAN, väčšie NEXT MORNING a „€88 OVER“).
- Do popisu: appka potrebuje povolenie čítať notifikácie (bankové prihlásenie nie).

# Starlink short: antenna burilmasdan nur qanday buriladi

9:16 vertikal 3D video loyihasi (Three.js). Hamma vaqt `reja.json` va diktor ovozidan hisoblanadi (`vaqt.json`).

- `reja.json`: ssenariy, urgʻu soʻzlar, manbalar
- `sahna.js`: 3D model, kamera, yorliqlar
- `dvigatel.js`: umumiy dvigatel (3d-texnika-shorts shabloni, oʻzgartirilmagan)
- `yer.js`: Yer teksturasi, `tools/yer.py` bilan yaratilgan (NASA Blue/Black Marble, Natural Earth: jamoat mulki)

Diktor: Microsoft Edge `uz-UZ-SardorNeural` (`tools/ovoz.py`, tezlik −4%), soʻz vaqtlari shu xizmatdan. Matn oʻzgarsa ovoz qayta yaratiladi, vaqtlar oʻzi moslashadi. Yakuniy fayllar `chiqish/` da, git ga kirmaydi.

## Raqamlar

| Raqam | Manba |
|---|---|
| ≈7,6 km/s | hisob: √(398600/6921) = 7,59 (550 km), 7,63 (480 km) |
| ≈30 m yoyilma | Spaceflight Now, 2023-02-26 |
| 3 ta lazer, 200 Gbit/s gacha | starlink.com/technology |
| okean ustida ham ishlashi | ISPreview 2021-09, newspaceeconomy.ca 2026-05 |
| 15 s | arXiv 2307.00402, 2601.13790 |

## Shartli joylar

Yoʻldosh Yerga nisbatan ancha kattalashtirilgan. Antennalarning pastki yuzadagi joylashuvi, panjaradagi elementlar soni (10×6) va ichki bloklar illyustratsiya. Toʻlqin esa har elementdan rost hisoblanadi (qadam λ/2), faqat sekinlashtirilgan.

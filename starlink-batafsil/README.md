# Starlink batafsil: tuzilishi, imkoniyati va ishlashi

9:16 vertikal 3D video, taxminan 2 daqiqa 36 soniya. `../starlink-short` dagi qisqa video modeli kengaytirilgan.

- `reja.py` → `reja.json`: ssenariy, manbalar, effektlar
- `sahna.js`: 15 ta blok (taxlam, garmon qanot, ichki qism, Holl dvigateli kesimi, gʻildirak, antenna panjarasi, soʻrov yoʻli, orbitalar taqqosi, lazer toʻri, atmosferada yonish)
- `elevenlabs-matn.txt`: diktor matni. Oʻz ovozingiz bilan oʻqitsangiz, faylni `ovoz/hammasi.mp3` qilib qoʻying va soʻz vaqtlarini (`ovoz/hammasi.json`) yangilang
- `node_modules`: `npm install`

## Raqamlar

| Raqam | Manba yoki hisob |
|---|---|
| 7,6 km/s | √(398600/6921) |
| 29 ta bitta uchirishda | Spaceflight Now, 2026-07-04 |
| ≈30 m qanot | Spaceflight Now, 2023-02-26 |
| 170 mN, 2500 s | ISPreview, 2023-02 (bitta manba). Ion tezligi 2500 × 9,81 = 24,5 km/s, kuch 0,17 / 9,81 = 17 g |
| 239 ms va 3,7 ms | 2 × 35786 / 299,8 va 2 × 550 / 299,8 (faqat yoʻl vaqti, haqiqiy ping kattaroq) |
| 15 s | arXiv 2307.00402, 2601.13790 |
| 3 lazer, 200 Gbit/s gacha | starlink.com/technology |
| ≈90 Gbit/s | manbalarda 80–96 Gbit/s |
| 1000 Gbit/s | V3 uchun eʼlon qilingan reja |
| 10 000+ | ISPreview, 2026-08 |
| 207 152 chetlashish | SpaceX hisoboti, 2025-12 dan 2026-05 gacha |
| ≈5 yil | Starlink, Engadget |

## Shartli joylar

Ichki bloklarning joylashuvi va soni, antenna elementlari soni, dvigatel kesimining oʻlchamlari illyustratsiya. Orbitalar taqqosida masofalar nisbati haqiqiy.

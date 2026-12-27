---
name: 3d-texnika-shorts
description: Texnika, mexanizm va qurilmalar haqida 9:16 formatdagi 3D tushuntiruvchi video (Shorts, Reels, TikTok; 45–115 s) yasash - fakt va ssenariydan tayyor MP4, GLB va interaktiv HTML gacha. "Qurilma qanday ishlaydi", "3D animatsiya", "ichini ko'rsat", "kesimini ko'rsat", "rentgen effekt", "Three.js video", "texnika haqida shorts", "как это работает 3D", "3D explainer short" kabi so'rovlarda, foydalanuvchi "skill" demasa ham ishlatiladi. Tayyor uzun videodan qirqim olish yoki kamera oldida gapiradigan video uchun emas.
---

# 3D texnika shorts

Bitta g'alati faktdan boshlanib, qurilmaning ichini ochib, shu faktni tushuntirib yopiladigan vertikal video. Hamma vaqt **diktor ovozidan** kelib chiqadi: `reja.json` (ssenariy) → ovoz → `vaqt.json` → sahna, subtitr va effektlar. Soniyani qo'lda yozmang, aks holda ovoz bir marta o'zgarsa hammasi siljiydi.

## Papkalar

| Yo'l | Vazifasi |
|---|---|
| `assets/shablon/` | Ishlaydigan loyiha (planetar reduktor). Nusxa olinadi, `reja.json` va `sahna.js` qayta yoziladi, `dvigatel.js` ga tegilmaydi |
| `scripts/` | `vaqt.py`, `subtitr.py`, `ovoz_miks.py`, `render.mjs`, `yig.py`, `nazorat.py` |
| `references/ssenariy.md` | Ssenariy yozishdan oldin o'qing: tuzilma, ilgak turlari, o'zbekcha matn |
| `references/sahna.md` | `sahna.js` yozishdan oldin o'qing: dvigatel funksiyalari, kamera, model, tez-tez uchraydigan xatolar |
| `references/ovoz.md` | Ovoz yaratishdan oldin o'qing: o'zbekcha ovozlar, so'z vaqtlari, effektlar |
| `references/namuna-tahlili.md` | Uchta namuna videoning o'lchovlari. Uslub bo'yicha ikkilanganda qarang |

## Tuzilish

Ulushlar umumiy davomiylikka nisbatan. 60 s dan uzun videoda 3–4 qismni 2–3 marta takrorlang: har safar yangi savol, yangi detal.

1. **Ilgak (0–5 s).** Eng kuchli kadr va g'alati fakt. Salomlashish, logotip, mavzu nomi yo'q. Birinchi kadrda harakat allaqachon ketayotgan bo'ladi.
2. **Savol (≈5–12%).** Tomoshabin o'ylab turgan savol ovoz bilan aytiladi: "Unda qanday ishlaydi?"
3. **Ichini ochish (≈12–35%).** Qobiq skan chizig'i bilan shaffof bo'ladi. 2–4 ta detal, bir vaqtda bittadan: detalning **o'zi** urg'u rangida yonadi va yorlig'i nomi aytilgan so'zda chiqadi.
4. **Jarayon (≈35–80%).** Sekin harakat va jonli raqam. Bitta joyda diktor 2–4 s jim turadi, faqat mexanizm va raqam ishlaydi. Bu videoning eng kuchli joyi bo'ladi.
5. **Yakun (oxirgi 10–15%).** Javob boshidagi faktga qaytadi. Qobiq yopiladi, oxirgi kadr birinchisiga ulanadi. "Obuna bo'ling" yo'q, u halqani uzadi.

## Kamera

Boshida bitta ritmni tanlang va oxirigacha saqlang:

- **Uzluksiz** (sukut bo'yicha; bitta mexanizm, ichiga kirish): umumiy → yaqin → ichki → yana umumiy, qattiq kesim 0–3 ta. Kamera har sahnada boshqa masofaga o'tadi.
- **Jumlaga bir kadr** (jarayon bir necha joyda yoki ko'p qadamli): har jumlada yangi burchak, o'rtacha 3 s, kesim aynan jumla chegarasida (`kes: true`). Kadr ichida kamera sekin suriladi. Qo'shni kadrlar masofasi yoki burchagi aniq farq qilsin, aks holda sakrash xatodek ko'rinadi.

Ikkalasida ham:

- Voqea avjida kesim tezlashishi mumkin (1–2 s), undan keyin yana sekinlashadi.
- Bir joydan boshqasiga: 0,3–0,5 s erish, ikkala sahnada kamera **bir tomonga** harakatlanadi. Xiralikni dvigatel o'zi qo'shadi.
- Obyekt kadr balandligining 40–45% ida turadi, pastki chorak bo'sh zamin bo'ladi. Subtitr shu yerga tushadi.
- Kattalashtirilgan yoki uzoqlashtirilgan narsa bor sahnada `eslatma: 'Illyustratsiya, masshtab shartli'` yoziladi.

## Yozuvlar

- **Subtitr:** 2–4 so'z, 26 belgigacha, bitta qator, kadrning ≈75% balandligida. Aytilgan so'z oq bo'lib yonadi, asosiy so'z urg'u rangida.
- **Yorliq:** nuqta + chiziq + 1–3 so'z, ostida kichik izoh (o'lcham yoki son). Bir vaqtda eng ko'pi 2 ta.
- **Raqam:** ovoz so'z bilan aytadi ("oʻttiz sakkiz gradus"), ekran raqam bilan ko'rsatadi ("38°"). Kerak bo'lsa raqam keyin yakunda qaytib keladi.
- Butun videoda **bitta** urg'u rangi (`#FFB020`). Zamin sariq yoki to'q sariq bo'lsa, boshqa rang tanlang (`urgu_rang` va `sahna.js` da `rang`).
- Xavfsiz zona: yuqoridan 150, pastdan 360, o'ngdan 140, chapdan 60 px. Ilova tugmalari shu chetlarni yopadi (taxminiy, ilovaga qarab o'zgaradi).

## Ish tartibi

Foydalanuvchi mavzuni bergan bo'lsa, savol bermasdan boshlang. Uning ko'rigi **ikki joyda** foydali: ssenariydan keyin va eskizdan keyin, chunki undan keyingi o'zgarish qimmat. U "to'xtamay qil" desa, ko'riksiz davom eting.

`K` - shu skill papkasi, `L` - yangi loyiha papkasi.

1. **Fakt.** Bitta g'alati fakt va 3–6 raqam. Har raqam kamida ikki mustaqil manbadan tekshiriladi (rasmiy qo'llanma, ishlab chiqaruvchi, ensiklopediya). Manbalar farq qilsa "taxminan" deyiladi yoki raqam olib tashlanadi. Internet yo'q bo'lsa, raqamni tekshirilmagan deb ayting, o'zingizdan to'qimang.
2. **Loyiha.**
   ```bash
   cp -r "$K/assets/shablon" "$L" && cd "$L" && npm install
   ```
3. **Ssenariy** (`reja.json`): har sahnaga 1–2 qisqa jumla, `urgu` iboralari, `manba` havolasi. Ssenariyni foydalanuvchiga ko'rsating.
4. **Ovoz** (`references/ovoz.md`): `ovoz/hammasi.mp3` + `ovoz/hammasi.json`. Ovoz hali yo'q bo'lsa ham keyingi qadamga o'tish mumkin: `vaqt.py` taxminiy vaqt beradi.
5. **Vaqt.** Ovoz yoki matn o'zgarsa, faqat shu qatorni qayta ishga tushirasiz:
   ```bash
   python3 "$K/scripts/vaqt.py" . && python3 "$K/scripts/subtitr.py" . && python3 "$K/scripts/ovoz_miks.py" .
   ```
6. **Sahna** (`sahna.js`). Avval oddiy shakllar bilan harakat va kamerani to'g'rilang, keyin detal qo'shing.
7. **Nazorat kadrlari.** Har o'zgarishdan keyin, renderdan oldin:
   ```bash
   node "$K/scripts/render.mjs" . --tekshir
   node "$K/scripts/render.mjs" . --kadrlar
   ```
   `--tekshir` kesilgan obyekt, ustma-ust yozuv va subtitr joyini o'zi topadi. `chiqish/nazorat.png` ni **ochib ko'ring** va tekshiring: detal nomiga mosmi, tutun yoki qobiq uni to'smayaptimi, detallar bir-birining ichiga kirmaganmi, mexanizm to'g'ri tomonga aylanyaptimi.
8. **Eskiz** foydalanuvchi uchun:
   ```bash
   node "$K/scripts/render.mjs" . --eskiz && python3 "$K/scripts/yig.py" . --eskiz
   ```
9. **To'liq render va yig'ish.** Render subtitrsiz, subtitr alohida qatlam: matndagi xato tuzatilsa, faqat `subtitr.py` va `yig.py` qayta ishlaydi.
   ```bash
   node "$K/scripts/render.mjs" .
   python3 "$K/scripts/yig.py" . && python3 "$K/scripts/nazorat.py" .
   ```
   To'liq render videokartasiz 4 yadroda sekundiga taxminan 3–6 kadr chizadi (60 s video ≈ 5–10 daqiqa), shuning uchun fonda ishga tushiring; videokarta bo'lsa `--gpu` qo'shing. Uzilib qolsa `--davom` tayyor kadrlarni saqlaydi, lekin sahna o'zgargan bo'lsa uni ishlatmang.
10. **Topshirish.**
    ```bash
    node "$K/scripts/render.mjs" . --glb && node "$K/scripts/render.mjs" . --html
    ```
    Fayllar: `yakuniy.mp4`, `toza.mp4` (subtitrsiz), `subtitr.srt`, `model.glb`, `interaktiv.html`. Yoniga raqamlar va manbalar ro'yxatini, nima taxminiy ekanini yozing.

`nazorat.py` xato bersa, topshirmang: tuzating yoki xatoni ochiq ayting. U o'lcham, davomiylik, −14 LUFS, qora va qotgan kadr hamda halqani o'lchaydi, lekin faktning to'g'riligini va go'zallikni o'lchamaydi. `chiqish/lavha.png` ni o'zingiz ko'ring.

## Qoidalar

- **Namunani ko'chirmang.** Boshqa videoning kadri, ovozi, matni, kanal nomi va aynan sahna ketma-ketligi olinmaydi, faqat usuli.
- **Model illyustratsiya, aniq chizma emas.** Bilmagan ichki detalni aniq deb ko'rsatmang: soddalashtiring va izohda ayting. Tayyor 3D model olsangiz, litsenziyasini tekshirib manbalarga yozing.
- **Mexanika rost bo'lsin.** Tish soni, uzatish nisbati, aylanish yo'nalishi, porshen fazasi hisobdan chiqadi, ko'zga chamalab emas.
- **Harbiy texnika:** ochiq manbadagi tarix va umumiy ishlash prinsipi. Yasash yo'riqnomasi, modda tarkibi, ishga tushirish yoki himoyani aylanib o'tish tafsiloti berilmaydi. Halok bo'lganlar bor mavzuda ohang jiddiy, portlash tomosha qilib ko'rsatilmaydi.
- **Kadr faqat `t` ga bog'liq.** `Math.random()`, `Date.now()`, oldingi kadr holati ishlatilmaydi. Render kadrlarni parallel va aralash tartibda chizadi, holat saqlansa tasvir titraydi.

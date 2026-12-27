# Ssenariy

## Ilgak

Yaxshi ilgak ikki narsani to'qnashtiradi: tomoshabin kutgani va haqiqat. Mavzuda shulardan birini qidiring:

| Tur | Qolip | Misol |
|---|---|---|
| Ziddiyat | X odatda shunday qiladi, bu esa qilmaydi | Bu soatda batareya yo'q, lekin u o'zi buraladi |
| Miqdor | kutilmagan son bir joyda | Bitta shu qutida yetmish ikki mingta detal bor |
| Cheklov | asosiy vazifasini "qila olmaydi" | Bu kran o'zini o'zi ko'taradi, yordamsiz |
| Yo'qolish | bir narsa kirdi, kamroq chiqdi | Motor to'rt marta aylandi, val bir marta |

Misollardagi raqamlar qolip uchun, haqiqiy fakt emas.

Tekshiruv: ilgakni ovozsiz, faqat birinchi kadrga qarab tushunsa bo'ladimi? Bo'lmasa, kadrni o'zgartiring.

## Sahna = bitta jumla = bitta harakat

Har jumla uchun yozib chiqing: **nima aytiladi → nima ko'rinadi → qaysi raqam**. Ko'rinadigan harakati yo'q jumla ("bu juda muhim texnologiya") o'chiriladi. Jumlada ikki harakat bo'lsa, ikkiga bo'linadi.

Gaplar bir-birini tortib tursin: "va keyin" o'rniga "lekin" yoki "shuning uchun". Uzunroq videoda boshida bitta raqamni eslatib qo'yib ("shuni eslab qoling"), oxirida boshqa ma'noda qaytarish kuchli ishlaydi.

## Uzunlik

O'zbekcha so'zlar uzun, shuning uchun so'z emas, belgi sanaladi. Boshlang'ich mo'ljal ≈13–14 belgi/s (bo'shliq bilan): 60 s ≈ 750–800 belgi, 6–10 sahna, 2–4 s jim joy bilan. Bu taxmin; ovoz tayyor bo'lgach `vaqt.py` haqiqiy davomiylikni beradi. Tanlangan ovoz boshqacha tezlikda gapirsa, `reja.json` dagi `tezlik` ni o'zgartiring.

## O'zbekcha matn

- `oʻ`, `gʻ` harflari `ʻ` (U+02BB) bilan, tutuq belgisi `ʼ` bilan. `vaqt.py` oddiy apostrofni o'zi almashtiradi.
- Atama birinchi marta sodda izoh bilan keladi: "planetar uzatma, ya'ni shesternya atrofida aylanadigan shesternyalar". Keyin faqat atama.
- Raqam ovoz matnida so'z bilan. Shunda ovoz to'g'ri o'qiydi va subtitr ovozga mos keladi. Ekrandagi yorliqda raqam va birlik.
- Birliklar: km/soat, kg, metr. Mil, funt, duymni o'girib bering.
- Qo'shma gapni ikkiga bo'ling. Jumla 12 so'zdan oshsa, diktor nafasi yetmaydi va subtitr shoshadi.

## reja.json

```json
{
  "mavzu": "...", "fps": 30, "tezlik": 13.5, "urgu_rang": "#FFB020",
  "sahnalar": [
    { "id": "ilgak", "matn": "...", "urgu": ["ibora"], "keyin": 0.35, "manba": "havola yoki hisob" },
    { "id": "namoyish", "matn": "", "davom": 3.5 }
  ],
  "effektlar": [ { "tur": "tik", "sahna": "ochish", "soz": "porshen" } ],
  "fon": { "tur": "motor", "db": -30 }
}
```

- `urgu`: matndagi ketma-ket so'zlar, har jumlada bittadan. Hammasi yonsa, hech narsa ajralmaydi.
- `oldin`, `keyin`: ovozdan oldingi va keyingi jim soniyalar. `davom`: sahnaning eng kam uzunligi. Matnsiz sahna = jim namoyish.
- `id` lar `sahna.js` da ishlatiladi: `V.s('ochish')`, `V.soz('ochish', 'porshen')`.
- `manba` videoda chiqmaydi, topshirishda ro'yxat bo'ladi.

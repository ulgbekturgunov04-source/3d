# Sahna yozish (Three.js)

`sahna.js` bitta funksiya qaytaradi. `kadr(t)` har chaqirilganda **hamma** obyekt holatini `t` dan qayta hisoblaydi.

```js
export default function qur({ THREE, V, renderer }) {
  const sahna = studiya(renderer), model = new THREE.Group(); sahna.add(model);
  // ... model, kamera, vaqtlar
  return { sahna, model, kadr(t) { /* holat */ return { kamera: kamera(t), yorliqlar: [], sanoqlar: [] }; } };
}
```

## dvigatel.js funksiyalari

| Funksiya | Vazifasi |
|---|---|
| `V.s(id)` → `{b, o}` | sahna boshi va oxiri, s |
| `V.da(id, 0.4)` | sahnaning 40% idagi vaqt |
| `V.soz(id, 'porshen')` | so'z aytilgan payt (so'z boshi bo'yicha qidiradi). Yorliq va yonishni shunga bog'lang |
| `osish(t, a, b)` | a dan b gacha 0→1 yumshoq |
| `oyna(t, a, b)` | a da chiqib, b da so'nadi |
| `kameraYoli([{t, joy, nishon, fov, kes}])` | silliq kamera. Kalit vaqtlari o'sib borishi shart. `kes: true` shu kalitda qattiq kesim qiladi, oldingi kadr oxirgi kalitida to'xtaydi |
| `rentgen(guruh, {oq:'x'})` → `f(k)` | qobiqni skan chizig'i bilan shaffof qiladi. Qobiq modelning boshlang'ich holatida, `soya()` dan keyin chaqiring; skan o'qi dunyo koordinatasida, shuning uchun qobiq siljimasligi kerak |
| `yondir(obj, k)` | detalni urg'u rangida yondiradi. Material boshqa detal bilan umumiy bo'lmasin |
| `studiya(renderer, {osmon, yer})` | yorug'lik, zamin, tuman, aks |
| `soya(obj)` | soya tashlash va qabul qilish |

`kadr(t)` qaytaradigan maydonlar:

- `kamera`: `kameraYoli` natijasi. `balandlik: 0.43` ni o'zgartirib obyektni yuqori yoki past qo'yish mumkin.
- `butun`: to'liq ko'rinishi shart bo'lgan obyekt (umumiy planda `model`, yaqin planda `null`). `--tekshir` shuni kesilish va subtitr ustiga tushishga tekshiradi.
- `yorliqlar`: `{matn, izoh, nuqta, joy:[x,y], tomon:'ong', k}`. `nuqta` - obyekt yoki dunyo nuqtasi, `joy` - yozuv joyi (1080×1920), `tomon:'ong'` matnni o'ngga tekislaydi. Chiziq qisqa bo'lsin va boshqa detal ustidan o'tmasin.
- `sanoqlar`: `{nom, qiymat, x, y, k, ulush, rang}`. `ulush` 0..1 berilsa, ostida tasma chiqadi (zaxira kamayishi, vaqt).
- `sarlavha`: `{matn, k, y}`. `eslatma`: chap yuqoridagi kichik yozuv.
- `sahna`: boshqa `THREE.Scene` (ikkinchi joy). `aralash: {t, k}`: hozirgi kadrga `t` vaqtidagi kadr aralashadi, `k` 0→1.

## Joy almashtirish

Kamera yo'li bitta bo'lsa, chegarada bir joydan boshqasiga uchib o'tadi. Shuning uchun har joyga alohida yo'l va erish kerak:

```js
const tK = V.s('ikkinchi').b, F = 0.4, birinchi = t < tK;
return {
  sahna: birinchi ? sahnaA : sahnaB, kamera: birinchi ? kamA(t) : kamB(t),
  aralash: !birinchi && t < tK + F ? { t: tK - 0.001, k: osish(t, tK, tK + F) } : null
};
```

`kamA` oxirgi 0,3 s da tezlashsin, `kamB` o'sha yo'nalishda sekinlashib kirsin. Harakat xiraligini dvigatel kamera tezligiga qarab qo'shadi. Tez aylanadigan pervanel kabi detalga bu yetmaydi: unga yarim shaffof disk qo'ying.

## Model

- 1 birlik = qulay o'lcham (butun obyekt 5–10 birlik). Nisbatlar manbadan, mayda qism soddalashtiriladi.
- Shakl tartibi: siluet → harakatlanadigan qismlar → ichki detallar → bolt, chok, yozuv. Siluet tanilmasa, bolt yordam bermaydi.
- Ko'p takrorlanadigan detal uchun `InstancedMesh`. `rentgen` va `yondir` oddiy `Mesh` bilan ishlaydi.
- Qirralar o'tkir bo'lmasin: `RoundedBoxGeometry` yoki bevel. Yorug'lik qirrada yaltiraganda model haqiqiyroq ko'rinadi.
- Rang: qobiq bosiq, ichki detallar bir-biridan ajraladigan 3–4 rang, urg'u rangi modelda boshqa joyda uchramasin.
- Tashqi GLB: `GLTFLoader` bilan `qur` dan oldin yuklang (`qur` sinxron). Litsenziyani yozib qo'ying.

## Ko'p sahnali video

- Har sahnaga alohida kamera yo'li yozing, `kadr(t)` da sahna `id` siga qarab tanlang. Harakatlanayotgan obyektni kuzatish uchun kalitlarni obyekt joyidan hisoblab chiqaring.
- Sekinlashtirish: voqea vaqti `u` ni video vaqti `t` dan alohida funksiya bilan oling (`u = uVaqt(t)`), fizika faqat `u` ga bog'lansin. Halqa uchun oxirgi `u` birinchisiga teng bo'lsin.
- Katta sahnada `studiya` soyasi yetmaydi: yo'naltirilgan yorug'likning `shadow.camera` chegarasini kattalashtiring.
- Yorliq uzun chiziq bilan butun kadrni kesib o'tsa, `joy` ni detal yoniga, obyekt yo'q tomonga ko'chiring.

## Halqa

Oxirgi kadr birinchisiga teng bo'lishi uchun uchta narsa davriy bo'lsin: kameraning birinchi va oxirgi kaliti bir xil, aylanish burchagi butun son marta, qobiq va yozuvlar boshlang'ich holatda. Davriy qilib bo'lmasa, oxirgi 0,4 s da birinchi kadrga eriting (kamera shu paytgacha sekinlashgan bo'lsin):

```js
kadr(t) { const F = 0.4, c = V.davomiylik - F; return t > c ? { ...holat(0), aralash: { t: c, k: osish(t, c, V.davomiylik) } } : holat(t); }
```

## Tutun, olov, zarra

`Math.random()` o'rniga zarra raqamidan hisoblang: `const u = Math.sin(i * 127.1) * 43758.5; const r = u - Math.floor(u)`. Zarra joyi `t - tug'ilgan` dan formula bilan. Tutun asosiy detalni yopmasin: shaffoflik 0,3 dan past yoki kamera shamolga qarshi tomonda.

## Tez-tez uchraydigan xatolar

| Belgisi | Sababi |
|---|---|
| Tishli g'ildiraklar bir-biriga kirib ketgan | Faza noto'g'ri: biri yarim tishga burilishi kerak |
| Ichki detal qorong'i | Shaffof qobiq soya tashlayapti. `rentgen` buni `k > 0.5` da o'chiradi, qo'lda qilingan shaffoflikda o'zingiz o'chiring |
| Kamera devor ichidan o'tadi | Ikki kalit orasida qo'shimcha kalit qo'ying |
| Kadrlar titraydi | `kadr(t)` da tasodif yoki yig'iladigan qiymat (`+=`) bor |
| Yorliq boshqa detalga o'xshab ko'rinadi | `nuqta` detal markazida emas, ko'rinadigan yuzasida bo'lsin |

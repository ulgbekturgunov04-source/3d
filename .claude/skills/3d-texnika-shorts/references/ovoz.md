# Ovoz

## Diktor

Tartib: foydalanuvchi o'zi yozib bergan ovoz → ulangan ovoz xizmati (ElevenLabs, vidIQ) → ovozsiz eskiz. Diktorsiz "tayyor" deb topshirmang.

**Xizmat orqali:**

1. Ovozlar ro'yxatini til filtri bilan oling (`languages: ["uz"]`). Ovoz id sini xotiradan yozmang. Foydalanuvchining o'z klonlangan ovozi chiqsa, uni ishlatishdan oldin so'rang. Texnika uchun xotirjam, ishonchli, ravon ovoz mos.
2. Ssenariyni **bitta** yozuv qilib o'qiting (sahnalar orasida yangi qator). Bo'laklab o'qitilsa ohang har jumlada qaytadan boshlanadi. Ko'p krediti ketadigan variantlar sonini 1 ga tushiring va narxini oldindan ayting.
3. Faylni `ovoz/hammasi.mp3` ga saqlang.
4. So'z vaqtlari `ovoz/hammasi.json` ga yoziladi. ElevenLabs nutq natijasining o'zida `words` (so'z, boshi, oxiri) bor: `creative_get_flow_run_status` javobidan oling, alohida transkripsiya va kredit kerak emas. Bo'lmasa yozuvni transkripsiya qiling. Audio havolasi ochilmasa, javobdagi `fallback_download_url` ni ishlating. Format: `[{"text": "...", "start": 0.12, "end": 0.48}]` yoki `{"words": [...]}`. Transkript imlosi biroz farq qilsa, `vaqt.py` ssenariyga moslaydi; 60% dan kami mos kelsa to'xtaydi.

**Foydalanuvchi yozgan ovoz:** bitta fayl bo'lsa yuqoridagi 4-qadam. Alohida fayllar bo'lsa `ovoz/<sahna id>.mp3`: so'z vaqti fayl ichida harf soniga qarab taxminlanadi, sahna chegarasi aniq bo'ladi, so'z yonishi ±0,2 s farq qilishi mumkin.

Tinglab tekshiring: atamalar, raqamlar, `oʻ` va `gʻ`. Qisqartma va belgili nomni (masalan "S-300V4") ovozga harflab yuboring ("es uch yuz ve toʻrt"), `reja.json` da esa asl yozuvini qoldiring: `vaqt.py` ikkalasini o'zi moslaydi. Noto'g'ri o'qilgan so'zni ovoz matnida talaffuziga yaqin yozing, keyin subtitrda to'g'ri imlo qolishini tekshiring.

Yozuvdagi jimlikni saqlash shart emas: `vaqt.py` sahnalarni kesib, `keyin` va `oldin` qiymatlariga qarab o'zi joylaydi.

## Effektlar

`ovoz_miks.py` sintez qiladi, litsenziya kerak emas:

| `tur` | Qachon |
|---|---|
| `vuv` | tez kamera harakati, joy almashishi |
| `skan` | qobiq shaffoflashganda |
| `tik` | yorliq chiqqanda |
| `zarba` | tutashuv, xulosa raqami. Videoda 1–3 marta |

O'z faylingiz: `{"fayl": "ovoz/dvigatel.wav", "sahna": "jarayon", "db": -14}`. Fon: `motor`, `shamol` yoki `{"fayl": ...}`. Jarayonning o'ziga xos tovushi (klapan, gidravlika, dvigatel) sintezdan yaxshiroq, bo'lsa shuni qo'ying.

Har harakat o'z tovushiga ega, lekin nutq paytida effekt 7 dB, fon 5 dB pasayadi. Jim namoyish sahnasida ular to'liq eshitiladi. Yakuniy balandlik −14 LUFS: uchala namuna ham shu atrofda edi.

Musiqa qo'yilsa, faqat litsenziyasi aniq bo'lgani, fon sifatida, −28 dB atrofida.

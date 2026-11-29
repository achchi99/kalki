# Tahlil grafiklari va haftalik byudjet (v112)

Kod: `assets/kalkifit-grafik.js` (sof funksiyalar + yengil SVG, kutubxonasiz), ilovaga ulanishi — `kalkifit-app.js` dagi «v112» bloki,
uslub — `assets/css/kalkifit.css` oxiri. Testlar: `tools/test-grafik.js` (hisob), `tools/dizayn/test-yangi-grafik.mjs` (brauzer),
`sigmaslik` (`yangi-*` senariylari), `til-aralash`, `gun-almash` (6-bo'lim). Namuna ma'lumot: `tools/dizayn/yangi-namuna.mjs`.

## Holat (v112, hammaga yoqilgan)

- Tahlil grafiklari, haftalik byudjet, yutuqlar, maktub va halqa «+N» — barcha foydalanuvchiga ko'rinadi (bayroq olib tashlangan; `?yangi=0/1` endi hech narsani o'zgartirmaydi).
- `ygOn()` faqat `kalkifit-grafik.js` yuklanganini tekshiradi (tarmoq xatosida eski ko'rinish).
- `?demo=1` — taqdimot rejimi (3 ovqat); `?demo=1&yangi=1` — shu rejim + 5 haftalik boy namuna (faqat taqdimot, haqiqiy ma'lumotga tegmaydi).
- `?maktub=1` — haftalik maktub kartasini istalgan kuni ko'rsatadi (sinov uchun). Odatda: yakshanba 18:00 dan dushanba oxirigacha.

## Haftalik byudjet formulasi

- Hafta — dushanba…yakshanba. **B** = Σ kunlik reja (o'tgan kunlar — o'z rejasi, kelgusi kunlar — bugungi reja bilan taxmin).
- Kun farqi **Δ = yeyilgan − reja**, faqat yozilgan kunlar: bugun — yozuv bo'lsa; o'tgan kun — to'liq bo'lsa (qisman kun 0 deb olinadi).
- **Kam yeyilgan kun «tejam» emas (v113):** reja −10 % dan past yoki xavfsiz minimumdan (ayol 1 200 / erkak 1 500 kkal) kam tugagan kun uchun **Δ = 0**; me'yordagi kun (±10 %) — haqiqiy farq; bugun (tugamagan) — faqat ortiqchasi (`max(0, yeyilgan − reja)`).
- Haftalik qoldiq hech qachon «bugun yana N kkal yesa bo'ladi» deb ko'rsatilmaydi: bugungi mo'ljal — kunlik me'yor.
- Haftalik farq **N = Σ Δ**. N > 10 % × reja bo'lsa tiklash rejasi (kichik farq uchun reja yo'q):
  - kunlik ko'pi bilan kesish **cap = pastga10(min(15 % × reja, reja − minimum))**;
  - kunlar **k = min(7, max(3, ⌈N / cap⌉))**, kuniga **per = min(cap, yuqoriga10(N / k))**;
  - qoplanmagan qoldiq `N − per × k` quvilmaydi («bitta kun haftani buzmaydi»);
  - muqobil — piyoda: jami daqiqa = `minutesToBurn(N, vazn)` (5 ga yaxlit), kuniga = jami / k;
  - reja allaqachon minimumda (cap = 0) — kamroq yeyish taklif qilinmaydi, faqat piyoda.
- Misol: +320 kkal, reja 1 800, minimum 1 200 → cap = 270 → k = 3, per = 110 → «keyingi 3 kunda kuniga ~110 kkal kamroq yoki jami ~80 daqiqa piyoda».
- Kafolat (test): `reja − per ≥ minimum`, `per ≤ 15 % reja`, `3 ≤ k ≤ 7` — 2 900+ kombinatsiyada tekshiriladi.
- Kam yeyilgan kun: tugagan kunda yeyilgan < minimum bo'lsa — yumshoq ogohlantirish (bugun tugamaguncha ko'rsatilmaydi).

## Grafiklar

- Kunlik kaloriya (7/30 kun): ustun = yeyilgan, uzuq chiziq = kunlik reja. Holat ±10 % — me'yorda (yaxlit yashil), ko'p — to'q sariq + qiya chiziq + uchburchak qalpoq, kam — ko'k + nuqtalar, qisman — uzuq kontur. Bosilsa — kun xulosasi.
- Sifat bali (0–100, `kalkifit-sifat.js`): silliq egri (monoton kubik — nuqtalardan oshib ketmaydi), 80+ doira / 50–79 kvadrat / < 50 uchburchak; yozilmagan kunda chiziq uziladi. Xulosa: to'liq kunlarning ≥ 60 % me'yorda va sifat ikkinchi yarmida ≥ 8 bal past → «kaloriya joyida, sifat tushyapti».
- Makro: har kun 100 % ustun (oqsil · yog' (qiya chiziq) · uglevod, kkal bo'yicha), qora chiziqchalar — me'yor chegaralari.
- Odatlar kalendari: 5 hafta; daraja 0 yozilmagan (uzuq) · 1 yozilgan (nuqta) · 2 me'yorda (yaxlit) · 3 me'yorda + sifat ≥ 70 (yaxlit + oq doira).
- Vazn: nuqta — o'lchov, chiziq — 7 kunlik o'rtacha; maqsad vazn bo'lsa va trend (28 kun, ≥ 4 o'lchov, ≥ 14 kun) maqsad tomonga bo'lsa — taxminiy yo'l diapazon bilan (qiyalik ± 35 %, ko'pi bilan 12 hafta), «taxmin, va'da emas».

## Yaqinlik

- Yutuqlar: 3/7/14/30 kun ketma-ket, birinchi «sifat 80+» hafta, oqsil 5 kun ketma-ket. Bayram — bir marta (`localStorage.kalki_yutuq`), bir vaqtda faqat eng kattasi.
- Haftalik maktub: ism (akkaunt bo'lsa), hafta grafigi, eng yaxshi kun, bitta maqsad (yozuv kam → har kuni 2 ovqat; oqsil kam → 5 kun oqsil; yog' ko'p → 2 kun kamroq; sifat < 70 → sabzavot/meva; aks holda — ritmni saqlash), ulashish (matn).
- «Boshlaganingizdan beri»: kunlar, yozilgan ovqatlar, vazn trendi o'zgarishi.
- Halqa maqsaddan oshganda: iliq to'q sariq (qizil emas), to'lqin bir marta «toshadi», raqam «qoldi N → 0 → +M» silliq o'tadi. Reduced-motion — animatsiyasiz.

## Holat chegaralari — bitta manba (v113)

Kun holati faqat `KalkiGrafik.holat` dan: ±10 % — me'yorda, −10 % dan past — kam, +10 % dan yuqori — ko'p, minimumdan past — juda kam, tugamagan — qisman.
Haftalik xulosa (`kalkifit-sifat.js` `xulosa`: sw_ok / sw_lo / sw_low / sw_over), «4 hafta» grafigi, maktub va Tahlil (a/b) shu funksiyadan foydalanadi — matn grafikka zid bo'lolmaydi (`tools/test-grafik.js` 14-tekshiruv).
Tugamagan kun sifat balini olmaydi (chiziqda punktir bo'sh nuqta). Vazn trendi raqami — faqat `Q.trend` yetarli bo'lsa (≥ 4 o'lchov, ≥ 14 kun), maslahatchi bilan bir xil qoida.

## Tahlil 3 blokda (v114, `?tahlil=a|b` bayrog'i ostida)

- Bayroq: `?tahlil=a` (yumshoq halqalar) yoki `?tahlil=b` (kapsulalar va to'lqin) — qurilmada eslab qolinadi (`localStorage.kalki_tahlil`), `?tahlil=0` — o'chirish. Demo: `/kalkifit?demo=1&yangi=1&tahlil=a`.
- Kod: `assets/kalkifit-tahlil.js` (model + SVG), ilova ulanishi — `kalkifit-app.js` «v114» bloki (`taHistory`, `taDay`, `taClamp`), uslub — `kalkifit.css` «v114» bo'limi va `--ta-*` tokenlari.
- **HAFTAM:** haftalik sifat bali (katta halqa / to'lqinli kapsula), bitta jumla (holat sanoqlaridan — `KalkiTahlil.jumla`), 7 kun: kaloriya to'lishi + sifat rangi va shakli bitta shaklda; ortiqcha — shaftoli yoy/qalpoq. Kun bosilsa — varaq (kkal, BJU, kletchatka, eng foydali/og'ir taom). 7/30 (30 — 5 haftalik kalendar), oldingi 3 hafta — surish yoki ‹ ›.
- **TARKIB:** 7 kunlik o'rtacha (to'liq kunlar) oqsil/yog'/uglevod/kletchatka — me'yorga %; bitta tavsiya (oqsil > kletchatka > yog' ko'p > uglevod; taom + gramm — `KalkiTavsiya`).
- **YO'LIM:** vazn trendi (yetarli bo'lsa) + seriya + yutuqlar + haftalik byudjet chizig'i (bosilsa — to'liq hisob varaqda).
- Qolgani bosilganda: «Nega ozolmayapman», Kundalik, Vazn va qadamlar. Eski takror grafiklar (kaloriya ustunlari, 4 hafta, makro, alohida byudjet kartasi) bayroq ostida ko'rinmaydi.
- **C:** bayroq ostida Bugun va Maslahat'da uzun paragraflar 2 qator (Lola pufagi 3 qator), bosilsa ochiladi; kulrang paragraf matni — asosiy rangda.
- Testlar: `tools/test-grafik.js` (16–17), `tools/dizayn/test-tahlil-ab.mjs`, `sigmaslik` (`ta-*`), `til-aralash`.


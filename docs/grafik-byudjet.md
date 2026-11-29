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
- Xavfsiz minimumdan (ayol 1 200 / erkak 1 500 kkal) kam kun «tejam» bo'lib to'planmaydi: **Δ = max(yeyilgan, minimum) − reja**.
- Haftalik farq **N = Σ Δ**. N > 0 bo'lsa tiklash rejasi:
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

# KalkiFit JS — o'zgaruvchi yopilishi va qayta e'lon (ESLint, v122)

## Sabab
- **v121 (`fkqsave`).** `switch/case` ichidagi `var pe = …` butun bosish ishlovchisiga ko'tarildi (hoisting). Natijada profil tahriridagi tashqi `pe` ham yopilib qoldi: `case 'peact'` da `pe.act = …` → `TypeError`. Faollik darajasini o'zgartirib bo'lmay qoldi; xato deploydan oldin topildi.
- **v120 (`exCardHtml`).** Yangi funksiya mashg'ulot kartasining shu nomli funksiyasini qayta e'lon qildi (`no-redeclare`). Natijada mashg'ulot kartasi yo'qoldi.

## Darvoza
- Sozlama: `eslint.config.cjs` (ESLint 9.39.1, faqat `assets/kalkifit-*.js`, yasalgan `kalkifit-maslahat-matn.js` dan tashqari).
- Qoidalar: `no-shadow`, `no-redeclare`, `no-case-declarations`, `block-scoped-var`. Ishlatilmay qolgan istisno izohi — xato (`reportUnusedDisableDirectives`).
- `tools/var-yopilish.cjs` — haqiqiy xato turini alohida ushlaydi: blok ichidagi `var` tashqi o'zgaruvchini yopgan va blokdan TASHQARIDA ishlatilgan joy. Bunday joyni izoh bilan ham o'tkazib bo'lmaydi.
- Test: `tools/test-eslint-kalkifit.js` (`eslint-kalkifit`) — `test:tez` da HAR DOIM (`TEZ_ALWAYS`). Qo'lda: `npm run lint:kalkifit`.
- Yangi kodda istisno kerak bo'lsa: `/* eslint-disable-line <qoida> -- sabab */` (sababsiz emas). Yaxshisi — noyob nom (`fkPe`, `xtM1` kabi prefiks).

## Boshlang'ich holat (v121 kodi)
170 topilma: `no-shadow` 111, `block-scoped-var` 53, `no-redeclare` 6, `no-case-declarations` 0.
`var-yopilish.cjs`: 91 ta `var` yopilishi, **xato 0** (v121 dagi `pe` deploydan oldin tuzatilgan edi; ataylab qaytarilganda test uni ushlaydi).

### Tuzatildi (xavfsiz, joyida)
| Joy | Nima | Turi |
|---|---|---|
| `kalkifit-app.js` `isIOS()` | Ikki marta e'lon qilingan edi, ikkinchisi birinchisini jimgina almashtirardi. Ortiqcha birinchisi olib tashlandi (xatti-harakat o'zgarmaydi) | no-redeclare |
| `kalkifit-app.js` `case 'swremtog'`, `'lolaism'`, `'vfill'`, `'tpldel'` | `r0`/`o8`/`rm` boshqa `case`larda ham `var` bilan e'lon qilingan edi. Har biri o'z nomini oldi (`swR`, `liR`, `vfO`, `tdRm`) | no-redeclare |
| `kalkifit-hafta.js` `model()` | `vs` ikki marta (makro obyekti va o'tgan hafta solishtiruvi) — ikkinchisi `vsL` | no-redeclare |
| `kalkifit-demo.js` (v122 yangi kod) | sikl `v` → `sv` | no-shadow |
| `kalkifit-app.js` `exx` (v120), `fk*` (v121) | `case` o'zgaruvchilari noyob nomlarga o'tkazilgan (v121 da) | — |

Tuzatishdan keyin `block-scoped-var` 53 → 13 ta (`r0` va boshqalar bir nechta `case`da bo'lgani sabab sanalgan edi).

### Izoh bilan qoldirildi (123 topilma, 105 qator)
Kod o'zgartirilmadi. Har qatorga `/* eslint-disable-line … -- asos v122: … */` qo'yildi (`tools/eslint-izoh.cjs`, bir martalik). Barchasi `var-yopilish.cjs` bo'yicha xato emas:
- `no-shadow` — ichki nom tashqisi bilan bir xil, lekin faqat o'z blokida ishlatiladi. Asosan qisqa parametr va o'zgaruvchilar (`e`, `x`, `d`, `t`, `k`, `f`, `p` …) ichki funksiyalarda.
- `block-scoped-var` — funksiya doirasidagi `var` ataylab blokdan tashqarida ishlatiladi (masalan, `for (var i …)` dan keyingi `i`).

Bularni ommaviy qayta nomlash xavfli: katta fayllarda yashirin bog'liqliklar bor, tuzatish xatolari xavfi foydadan katta. Har biri o'sha qatorga tegilganda alohida tuzatiladi.

### kalkifit-app.js (90)

| Qator | Qoida | Nom |
|---|---|---|
| 442 | block-scoped-var | `k` |
| 442 | block-scoped-var | `k` |
| 442 | block-scoped-var | `k` |
| 442 | block-scoped-var | `k` |
| 442 | block-scoped-var | `k` |
| 442 | block-scoped-var | `k` |
| 442 | block-scoped-var | `k` |
| 442 | block-scoped-var | `k` |
| 701 | no-shadow | `act` |
| 939 | no-shadow | `act` |
| 1004 | no-shadow | `act` |
| 1056 | no-shadow | `C` |
| 1346 | no-shadow | `C` |
| 1585 | no-shadow | `fl` |
| 1633 | no-shadow | `C` |
| 1671 | no-shadow | `sgn` |
| 1696 | no-shadow | `used` |
| 1976 | no-shadow | `upd` |
| 2013 | no-shadow | `act` |
| 2144 | no-shadow | `D` |
| 2298 | no-shadow | `xs` |
| 2367 | no-shadow | `act` |
| 2377 | no-shadow | `act` |
| 2378 | no-shadow | `act` |
| 2546 | no-shadow | `ob` |
| 2550 | no-shadow | `C` |
| 2601 | no-shadow | `bk` |
| 2643 | no-shadow | `act` |
| 2804 | no-shadow | `i` |
| 2805 | no-shadow | `pv` |
| 2818 | no-shadow | `act` |
| 2842 | no-shadow | `akk` |
| 2998 | no-shadow | `pv` |
| 3112 | no-shadow | `fl` |
| 3116 | no-shadow | `w` |
| 3226 | no-shadow | `Y` |
| 3312 | no-shadow | `w` |
| 3359 | no-shadow | `st` |
| 3487 | no-shadow | `act` |
| 3669 | no-shadow | `rc` |
| 3675 | no-shadow | `act` |
| 3680 | no-shadow | `fl` |
| 3791 | no-shadow | `m` |
| 4207 | no-shadow | `tm` |
| 4436 | no-shadow | `tm` |
| 4515 | no-shadow | `inst` |
| 4579 | no-shadow | `rjOn` |
| 4593 | no-shadow | `rjOn` |
| 4708 | no-shadow | `fl` |
| 4717 | no-shadow | `say` |
| 4717 | no-shadow | `say` |
| 4819 | no-shadow | `sp` |
| 4855 | no-shadow | `bk` |
| 4902 | no-shadow | `fl` |
| 4950 | no-shadow | `G` |
| 4966 | no-shadow | `fl` |
| 4973 | no-shadow | `say` |
| 4982 | no-shadow | `fl` |
| 4982 | no-shadow | `say` |
| 4983 | no-shadow | `fl` |
| 4983 | no-shadow | `say` |
| 4990 | no-shadow | `say` |
| 5004 | no-shadow | `say` |
| 5019 | no-shadow | `say` |
| 5026 | no-shadow | `say` |
| 5027 | no-shadow | `say` |
| 5089 | no-shadow | `act` |
| 5217 | no-shadow | `sp` |
| 5242 | no-shadow | `e` |
| 5243 | no-shadow | `e` |
| 5244 | no-shadow | `e` |
| 5246 | no-shadow | `e` |
| 5252 | no-shadow | `e` |
| 5253 | no-shadow | `e` |
| 5255 | no-shadow | `e` |
| 5357 | no-shadow | `b` |
| 5359 | no-shadow | `b` |
| 5378 | no-shadow | `e` |
| 5392 | no-shadow | `b` |
| 5392 | no-shadow | `on` |
| 5403 | no-shadow | `LX` |
| 5407 | no-shadow | `b` |
| 5408 | no-shadow | `k` |
| 5412 | no-shadow | `e` |
| 5435 | no-shadow | `k` |
| 5446 | no-shadow | `k` |
| 5449 | no-shadow | `wd0` |
| 5449 | no-shadow | `b` |
| 5449 | no-shadow | `on` |
| 5559 | no-shadow | `rc` |

### kalkifit-core.js (10)

| Qator | Qoida | Nom |
|---|---|---|
| 311 | no-shadow | `stepCredit` |
| 372 | no-shadow | `d` |
| 485 | no-shadow | `logged` |
| 564 | no-shadow | `i` |
| 568 | no-shadow | `key` |
| 591 | no-shadow | `famKey` |
| 592 | no-shadow | `famKey` |
| 597 | no-shadow | `famKey` |
| 599 | no-shadow | `famKey` |
| 950 | no-shadow | `M` |

### kalkifit-demo.js (3)

| Qator | Qoida | Nom |
|---|---|---|
| 52 | no-shadow | `k` |
| 69 | no-shadow | `k` |
| 72 | no-shadow | `k` |

### kalkifit-dokon.js (2)

| Qator | Qoida | Nom |
|---|---|---|
| 61 | no-shadow | `w` |
| 61 | no-shadow | `w` |

### kalkifit-gaplar.js (6)

| Qator | Qoida | Nom |
|---|---|---|
| 81 | block-scoped-var | `i` |
| 81 | block-scoped-var | `i` |
| 81 | block-scoped-var | `i` |
| 81 | block-scoped-var | `i` |
| 81 | block-scoped-var | `i` |
| 82 | no-shadow | `i` |

### kalkifit-hafta.js (1)

| Qator | Qoida | Nom |
|---|---|---|
| 118 | no-shadow | `st` |

### kalkifit-maqsad.js (1)

| Qator | Qoida | Nom |
|---|---|---|
| 109 | no-shadow | `act` |

### kalkifit-maslahat.js (2)

| Qator | Qoida | Nom |
|---|---|---|
| 75 | no-shadow | `r` |
| 143 | no-shadow | `fill` |

### kalkifit-plato.js (2)

| Qator | Qoida | Nom |
|---|---|---|
| 78 | no-shadow | `d` |
| 152 | no-shadow | `d` |

### kalkifit-reja.js (2)

| Qator | Qoida | Nom |
|---|---|---|
| 157 | no-shadow | `c` |
| 161 | no-shadow | `c` |

### kalkifit-yeymiz.js (4)

| Qator | Qoida | Nom |
|---|---|---|
| 109 | no-shadow | `act` |
| 117 | no-shadow | `act` |
| 146 | no-shadow | `act` |
| 250 | no-shadow | `back` |

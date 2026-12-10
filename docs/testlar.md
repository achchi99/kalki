# Testlar: tezlik (tools/testlar.js, kalkifit-ekranlar.mjs)

## Ish tartibi (CLAUDE.md «Ish tartibi»)
- **Iteratsiya:** `node tools/testlar.js tez --only <id>` + `npm run check:sw` + `OUT=<papka> node tools/dizayn/kalkifit-ekranlar.mjs --faqat`.
- **Ish oxirida bir marta:** to'liq skrinshot + reliz darvozasi (`npm run test:tez`) → merge → production. Yiqilganlar — faqat `--only` bilan qayta.
- Fonda yurayotgan test/skrinshot kod o'zgarsa o'zi to'xtaydi (chiqish kodi 3) — eski kod natijasini kutmang, qayta boshlang.
- Bir nechta kamchilik — hammasini birga tuzating, keyin bir marta qayta tekshiring.

## O'lchov (2026-10-27, server 4 vCPU, 7,6 GB; bot xizmatlari endi CPU yemaydi)

### Asosiy topilma: darvoza CPU'ga tiralgan
To'liq to'plam haqiqiy CPU'si (Chromium bolalari bilan, cgroup orqali) **125 CPU-daqiqa**; 39 daqiqalik yurishda bo'sh CPU o'rtacha 10–15 %.
Ya'ni parallellikni oshirish o'zi tezlatmaydi — **ishni kamaytirish** yoki **keraksiz ishni yurgizmaslik** kerak.
(Avvalgi o'lchovlar `/usr/bin/time` bilan edi: Chromium jarayonlari unga ko'rinmaydi — CPU 41 daqiqa ko'ringan, haqiqatda 3 baravar ko'p.)

### Eng ko'p CPU (to'liq to'plam, keyin)
| test | haqiqiy CPU | yig'indi vaqt | eng uzun bo'lak | nima |
|---|---:|---:|---:|---|
| kontrast | 881 s | 521 s | 168 s | 83 sahifa × UZ/RU × 390/1280 × 2 holat; axe |
| kontrast-katta | 879 s | 604 s | 167 s | xuddi shu, katta shrift |
| golden | 416 s | 293 s | 120 s | kalkulyatorlar to'ldirilib hujjat matni |
| pages | 353 s | 258 s | 73 s | 83 × 2 × 4 o'lcham yuklash |
| kalkifit | 279 s | 565 s | 190 s | 31 bo'lim, endi 4 bo'lak |
| katta | 262 s | 187 s | 64 s | |
| verify-all | 256 s | 394 s | 186 s | render (183 s) + prerender ikki marta (150 s); endi 3 bo'lak |
| sticky | 232 s | 149 s | — | |
| kalkifit-soddalik | 204 s | 277 s | — | |

Sahifa sweep'lari (kontrast, kontrast-katta, golden, pages, katta, qadam, sticky, mobil) ≈ **55 CPU-daqiqa** — butun to'plamning yarmidan ko'pi.

### Kontrast bitta (sahifa, o'lcham) uchun (CPU soniya)
yuklash 0,82 · axe kiritish 0,28 · axe 2 holat 1,27 (`resultTypes: violations` bilan; to'liq natija bilan 3,4) · hisoblash 0,38.
Kontekstni qayta ishlatish sinaldi: −17 % CPU, lekin localStorage/kesh holati sahifalar orasida o'tadi — qilinmadi.

### Ochiq KalkiFit sahifasi bo'sh turganda
4 sahifa 10 s: **151 % CPU** (1,5 yadro). Sabab — idishdagi cheksiz SMIL to'lqin (`animateTransform` clipPath ichida, har kadr SVG qayta chiziladi).
SMIL to'xtatilsa — 17 %. CSS animatsiyalar arzon (sinab ko'rildi). Chromium bayroqlari (--disable-gpu, headless-shell/full) — farq yo'q.
Real testlarda foydasi kichik (sahifalar tez yopiladi): kalkifit-soddalik CPU 263 → 242 s (−8 %). **v57:** ilovada tuzatildi — to'lqin CSS animatsiya, ~10 s da to'xtaydi, ko'rinmasa pauza: bo'sh holatda 1 sahifa 0,36 → 0,001 yadro.

## Nima o'zgardi
1. **Haqiqiy CPU o'lchovi.** Har ish `systemd-run --user --scope` ichida — CPU Chromium bilan birga (`@@CG`). `TEST_CGROUP=0` — o'chirish.
2. **Ishchilar:** kafolatlangan `TEST_JOBS` = yadrolar − 1 (3); yuk ruxsat bersa `TEST_JOBS_MAX` = 3 × ishchi (9) gacha. Yangi jarayon faqat oxirgi ~6 s ning ENG kam bo'sh CPU'si ≥ 20 % va bo'sh xotira ≥ 1,5 GB bo'lsa (bir namunaga aldanib CPU haddan oshirilmasin). Amalda o'rtacha 4–5 jarayon.
3. **Izolyatsiya:** har ishga o'z `TMPDIR` va `SKRINSHOT_DIR` (runner yaratadi, oxirida o'chiradi), `TEST_ID`, `TEST_ISH`. `sticky`, `v2`, `pwa` endi `docs/dizayn-skrinshot` ga emas, `SKRINSHOT_DIR` ga yozadi; `v2` qat'iy port 8794 o'rniga bo'sh port. Shu tufayli **«ketma-ket» guruh bo'shadi**: `mutex: 'repo'` (verify-all barmoq izi ↔ repoga yozuvchi testlar) endi kerak emas.
4. **Bo'lim bo'yicha bo'laklash** (`bolak: N`, `tools/bolak.cjs`, `TEST_BOLAK=i/n`): `kalkifit` — 31 bo'lim, 4 bo'lak (oldin 9–10 daqiqa bitta jarayon → eng uzun bo'lak ~3 daqiqa); `verify-all` — bandlar, 3 bo'lak (6,8 → ~3,2 daqiqa). Taqsimot o'lchangan bo'lim vaqti bo'yicha (LPT), vaqtlar `tools/testlar-vaqt.json` «bolim» (`--yangila-vaqt` yozadi). verify-all'ning «24. tools/ hech nima yozmadi» bandi HAR bo'lakda yuradi. Eng uzunlar birinchi boshlanadi (bo'lak vaqti to'g'ri hisoblanadi).
5. **Qayta urinish:** yiqilgan test bir marta qayta yuriladi (`golden`, `verify-all` — yo'q, deterministik). O'tsa jadvalda **OK*** va «qayta urinib o'tdi … sababini tekshiring: <birinchi xato>» qatori. Ikkinchi marta ham yiqilsa — haqiqiy xato. `TEST_RETRY=0` — o'chirish.
6. **Shartli kutish** (`tools/dizayn/kut.mjs`: `kut()`, `barqaror()`): yuk ostida yiqilgan joylar — `til-ekran` (til tanlangach holat), `yemaydi` (tugma matni, ogohlantirish), `google` (so'rov va ism yangilanishi), `onboarding2` (yo'l-ko'rsatkich, joylashuv barqarorligi), `mashq-ui` (daqiqa almashishi ±3 kkal).
7. **axe `resultTypes: ['violations']`** — 11 chaqiruvda; o'tgan elementlar uchun selektor/tafsilot yasalmaydi. Natija aynan bir xil (16 yuklashda farq 0), axe CPU −60 %.
8. **sw.js versiyasi umumiy emas.** Har relizda `tools/sw-version.js` faqat `SW_VERSION` qatorini o'zgartiradi — ilgari bu har KalkiFit relizini to'liq to'plamga (83 sahifali sweep'lar bilan) o'tkazardi. Endi faqat shu qator o'zgarsa — `sw`, `pwa` testlari (mosligini `check:sw` va verify-all 7-band tekshiradi); sw.js'ning boshqa har qanday o'zgarishi — avvalgidek to'liq to'plam.
9. ~~«Tinch» preload~~ — olib tashlandi (v57): ilovaning o'zida to'lqin CSS'ga o'tdi va ~10 s da to'xtaydi (bo'sh holatda 0,36 → 0,001 yadro), testlarda alohida to'xtatish kerak emas.
10. **Kod o'zgarsa to'xtash** (`tools/kod-kuzat.cjs`): har 5 s HEAD + o'zgargan/kuzatilmagan fayllar mazmuni; farq bo'lsa runner bola jarayonlar guruhini o'ldiradi, `! Kod o'zgardi (<fayl>)` va chiqish kodi 3. Ctrl+C / SIGTERM ham butun guruhni (Chromium bilan) yopadi.

## Skrinshot asbobi (kalkifit-ekranlar.mjs)
- Ekranlar **bo'limlarga** bo'lindi (tanishtiruv, bosh, asosiy, plato, android, v50, tartib, v56, afsona, v51) — har biri o'z konteksti, mustaqil.
- **To'liq rejim:** 14 kombinatsiya × bo'lim = 140 birlik, `EKRAN_PAR=4` sahifa baravar (bitta brauzer).
- **`--faqat`:** o'zgargan fayllar (`FAYL_BOLIM`) va umumiy fayl diff'idagi kalit so'zlar (`KALIT`) bo'yicha bo'limlar; 2 kombinatsiya (390 uz tungi + 360 ru yorug'). `--faqat v56,asosiy` — qo'lda; `--list` — tanlovni ko'rsatadi.
- Kod o'zgarsa to'xtaydi (chiqish kodi 3). Buzilgan belgi tekshiruvi (□ ₀ ⁰ �) — o'zgarmagan.

## Natija: oldin / keyin
| | oldin | keyin |
|---|---:|---:|
| **Odatiy reliz darvozasi** (v56: KalkiFit app/css/core + sw versiyasi) | 37,8 daq (sw.js → to'liq to'plam, 118 test) | **17,0 / 16,9 daq** (69 test, 2 yurish ketma-ket, ikkalasi yashil, qayta urinish 0) |
| To'liq to'plam (`test:toliq`, 118 test) | 39,1 daq | 37,6 daq (CPU 122 daq — CPU chegarasi) |
| Eng uzun yagona zanjir | kalkifit ~9–10 daq | kalkifit bo'lagi ~3 daq, verify-all bo'lagi ~3 daq |
| Skrinshot, to'liq (686 ekran) | 24,5 daq | **6,8 daq** (muammo 0, ikkalasida) |
| Skrinshot, iteratsiya | to'liq rejim 3–4 marta (~75–100 daq) | `--faqat`: 98 ekran **1,1 daq** |

Odatiy ish (darvoza + 1 to'liq skrinshot + iteratsiyada 3–4 `--faqat`): ~38 + 4 × 25 ≈ **140 daqiqa → ~28 daqiqa**.

**15 daqiqa maqsadi:** odatiy reliz darvozasi 17 daqiqa — 2 daqiqa ortiq. Sabab o'lchangan: tanlov 51–52 CPU-daqiqa ish, 4 yadroda (o'rtacha 12 % bo'sh) ≈ 15–16 daqiqa pastki chegara. To'liq to'plam (125 CPU-daqiqa) 4 yadroda 30 daqiqadan tez bo'lolmaydi — qamrovni kamaytirmasdan faqat ko'proq yadro yoki sweep'larni birlashtirish (quyida) tezlatadi.

## Ketma-ket / alohida qolganlar va nega
- `verify-all` 24-band — har bo'lakda alohida (o'z bo'lagidagi tool chaqiruvlari repoga yozmaganini tekshiradi). Testlar repoga yozmasligi shart (aks holda bu band yiqiladi — bu to'g'ri xato).
- `verify-all` «render» bo'limi (3/13/22-bandlar, umumiy render keshi) — bitta bo'lim: ajratilsa har bo'lak sahifalarni qayta render qiladi (CPU ikki baravar).
- `golden`, `verify-all` — qayta urinilmaydi (deterministik; qayta urinish faqat vaqt yeydi).
- Bitta `wrangler pages dev` qoidasi o'zgarmadi (testlar wrangler ishlatmaydi).

## Keyingi imkoniyatlar (qilinmadi)
- Sahifa sweep'larini (`pages`, `kontrast`, `kontrast-katta`, `katta`) bitta yuklashga birlashtirish: ~9 → 5 yuklash/sahifa (≈ −15 CPU-daqiqa to'liq to'plamda). Test id'lari va `--only` mantig'ini o'zgartiradi.
- `kalkifit` 12-bo'limi (til aralashuvi, 3 daqiqa) — ichida tillar bo'yicha bo'lish.

## v79: nega `test:tez` bir yurishda tugamasdi (o'lchangan) va barqarorlik qoidalari
- **Sabab 1 — tanlov har reliz oldidan to'liq to'plamga kengayadi:** `sw.js` versiyasi har deployda o'zgaradi, «umumiy fayl o'zgargan» qoidasi esa to'liq to'plamni tanlaydi (157 test, ~125 CPU-daqiqa; 4 yadroli serverda botlar bilan bo'lishilgan — ~40 daqiqa devor vaqti). Bu xato emas, shuning uchun foreground buyruq (10 daqiqa chegarasi) yoki qisqa `timeout` yurishni o'ldiradi.
- **Sabab 2 — yurish paytida kodni o'zgartirish yurishni to'xtatadi** (`kod-kuzat`, chiqish kodi 3): tuzatishlar yurish boshlanishidan OLDIN tugatilishi kerak.
- **Qoida:** to'liq `test:tez` — fon rejimida (`run_in_background`), `timeout 5400` bilan; yurish paytida fayl o'zgartirilmaydi; yiqilganini `--only` bilan alohida yurgizing.
- **Sanaga bog'liq testlar qotiriladi:** `tartib` (barcha vaqt T0 dan; ilgari haqiqiy `Date.now()` ishlatilib «5 kundan kam» sharti buzilardi), `golden` (`oltin.mjs`: kalkulyatorda sana 2026-11-01, gaz — 15-dekabr, hujjat namunalarida 2026-11-01), `onboarding-parda` (v75 «Birinchi ovqat» kartasi pastki «Qo'shish»ni yashiradi → `kalki_no_fc=1`).
- **Tezlik testlari:** `kalkifit-qidiruv` — 3 davrning eng yaxshisi + mediana (≤ 3 ms) + p99 ≤ 30 ms; haqiqiy sekinlashuv HAMMA davrni sekinlashtiradi va baribir yiqitadi. `tahrir` — qotirilgan kutishlar yukka qarab (1×…4×) uzayadi.

## Sana va vaqt (barqarorlik)

KalkiFit/Ro'zg'or testlari (kodida `kalkifit|rozgor|kalki_fit|push-yubor|eslatma` bor — hozir 131 ta) soati qotirilgan holda yuradi: `tools/test-vaqt.cjs`.
- Standart: eng yaqin o'tgan **seshanba 11:00** (vaqt keyin oqadi). Node (`S.dates.today()`, `Date`) va har Playwright konteksti bir xil siljishda.
- Payshanba («Baliq kuni»), dushanba («Haftangiz» chipi), yakshanba 19:00+ (hafta xulosasi) kartalari faqat ular uchun yozilgan testlarda yoqiladi — ular `page.clock.setFixedTime(...)` bilan o'z sanasini beradi.
- Qo'lda: `node --require ./tools/test-vaqt.cjs tools/dizayn/test-x.mjs`; boshqa sana: `KF_VAQT=2026-11-19T11:00:00`; o'chirish: `KF_VAQT=haqiqiy`; testni chiqarish: `T(..., { haqiqiy: true })`.
- Tekshiruv: to'plam payshanba 11:00, dushanba 11:00, yakshanba 20:00 va 1-dekabr (oy boshi) soatlarida yurgizildi — bitta ham yiqilish yo'q.
- Qotirilgan kutish (`waitForTimeout`) o'rniga shart: `tools/dizayn/kut.mjs`; tezlik testlari — devor soati emas, asosiy oqim CPU vaqti (CDP `ThreadTime`).

## v116 (2026-11-29): to'liq to'plam ~29 daqiqa, kundalik darvoza ≤ 5 daqiqa, har kecha 03:00 Telegram

**Nega «58 daqiqa» chiqqan edi:** to'liq yurish `TEST_JOBS=3 TEST_JOBS_MAX=4` bilan (qo'lda cheklangan) va `/tmp` (RAM) to'lib turganda («Page crashed») yurgizilgan. `/tmp` tozalangach standart sozlamalar bilan (`npm run test:toliq`, qo'lda cheklovsiz) **29,0 daqiqa**, 193 test yashil, OK* yo'q (CPU 183,7 daqiqa, bo'sh CPU 12 % — mashina to'yingan). Eng uzun yagona zanjir — `sigmaslik` (19,4 daqiqa, 3 726 CPU-s = butun CPU'ning 34 %).

### O'lchov (sigmaslik, 1 sahifa yuklash)
| | CPU-s / yuklash |
|---|---:|
| WebKit (yangi kontekst yoki mavjud kontekstda yangi sahifa yoki `reload`) | 3,0–3,3 |
| Chromium | 1,2–1,5 |
`deviceScaleFactor` 2 → 1: −12 % (WebKit), Chromium farqsiz; `networkidle`+`settle` o'rniga shartli kutish (fonts+rAF): −5 %. **Sahifa yuklashning o'zi qimmat** (~4,3 MB: ovqatlar.json 1,6 MB, kalkifit-app.js 0,9 MB; Chromium'da JS atigi ~0,3 s) — kontekstni qayta ishlatish ham, `reload` ham arzonlashtirmaydi. Yagona yo'l — YUKLASHLAR SONINI kamaytirish.

### O'zgarishlar
1. **sigmaslik: bir xil boshlang'ich holatdagi senariylar bitta sahifada** (`tools/dizayn/sigmaslik-guruh.mjs`): 49 senariy → 20 holat (`created`/`prefs.h_*` vaqt maydonlari e'tiborga olinmaydi). Xavfsizlik: har senariydan keyin interfeys boshlang'ich holatga qaytariladi va yangi yuklangan sahifa bilan solishtiriladi (farq → qayta yuklash); ichki holatni o'zgartiradigan senariylar (`mut: true`: kun tanlash, qo'shish oynasi, 30 kun, maktub …) keyin qayta yuklaydi; **qayta ishlatilgan sahifada xato chiqsa — o'sha senariy YANGI sahifada qayta tekshiriladi, yakuniy hukm faqat toza sahifadan**. Tekshiruv kuchi sinaldi (`SIG_CSS=<buzilgan CSS>`: eski va yangi test, bir xil buzilgan CSS ostida): yiqilganlar to'plami **bir xil** — 113 (sheet'larda `white-space:nowrap`), 40 (Tahlil kapsulalari), 284 (sahifa bo'ylab nowrap); 2 ta buzilish ikkala testda ham topilmadi. Yengil rejimda CPU −25…−34 %.
2. **sigmaslik 3 jarayonga bo'lindi** (`bolak: 3`, `TEST_BOLAK=i/n`): kritik yo'l 19,4 → 7,8 daqiqa (eng uzun bo'lak), boshqa testlar orasiga sig'adi.
3. **Rejalashtiruvchi: CPU-og'irlik byudjeti.** Har testning og'irligi = CPU-s / devor-s (`tools/testlar-vaqt.json`: `cpu`, `vaqt`), bir vaqtdagi og'irliklar yig'indisi ≤ yadro × 1,2 (`TEST_LOAD`); katta test sig'masa kichigi oldinga o'tadi. Oldin: bir vaqtda 21 tagacha jarayon (yuk o'rtacha ≈ 37 — 8 yadroda); endi og'irlik byudjeti. `TEST_JOBS` — kafolatlangan minimum (3), `TEST_JOBS_MAX` — mutlaq chegara (24).
4. **`test:tez` — byudjetli kundalik darvoza (≤ 230 s taxminiy, o'lchangan ≈ 5 daqiqa):** tanlov bahosi (CPU / (yadro × 0,8)) byudjetdan oshsa — ma'lumot xavfsizligi va arzon ishonch testlari + KalkiFit interfeysi o'zgarsa `sigmaslik` (yengil: faqat Chromium), `dizayn-tizim`, `tema` majburiy; qolganlari «ko'p fayl tegadigan + arzon» tartibida; kesilganlar «kechaga qoldi» deb chiqadi. Umumiy fayl o'zgarsa — endi to'liq to'plamga ko'chmaydi: vakil sahifalar (`SMOKE_SLUGS`) + `sw`, `pwa`, `v2`, `ilovalar-ui`, `sayt-sogliq`, `dizayn-tizim`. `--budget <s>`, `--hammasi`.
5. **Har kecha 03:00** — `tools/kecha-toliq.sh`: origin/main ning toza worktree'sida `test:toliq`, natija Telegram admin guruhiga (token `~/infodigest-bot/.env`, `disk-ogohlantir.sh` bilan bir xil); ish papkasiga tegmaydi; log `~/test-kecha/<sana>.log`. `bash tools/kecha-toliq.sh --sinov` — xabar yo'lini sinash.

### Nega boshqa testlarga tegilmadi
Qolgan CPU (≈ 120 CPU-daqiqa) bitta testda to'planmagan: kontrast + kontrast-katta 19,5, gun-almash 4,2, golden 4,5, kalkifit 4, pages 4, verify-all 3,2 … + 160 ta kichik test ≈ 45. Kontrast/katta KATTA-rejimni bitta yuklashga birlashtirish ~3–4 CPU-daqiqa beradi, lekin `fs-big`ni sahifada almashtirish yangi yuklashga teng ekani isbotlanmagan — qilinmadi. Brauzerni takroriy ishga tushirish (har test faylida 1 ta) CPU'ning <1 % i; `waitForTimeout` — devor vaqtini uzaytiradi, CPU'ni emas (mashina CPU'ga tiralgan, shuning uchun to'liq yurish vaqtiga ta'siri yo'q).

### Natija: oldin / keyin (o'lchangan, 2026-11-29)
| | oldin | keyin |
|---|---:|---:|
| To'liq to'plam, qo'lda `TEST_JOBS=3` (`/tmp` 78 % to'lgan paytda) | 48,2 daq; 58 daq chegarasida tugamadi | — (qo'lda cheklash kerak emas) |
| **To'liq to'plam, standart sozlama, bo'sh mashina** | 29,0 daq (CPU 183,7) | **25,3 va 25,4 daq** ketma-ket (CPU 167,9 / 167,0), 193/193, OK* yo'q |
| Xuddi shu, mashinada boshqa sessiyaning testlari 3–4 yadro band | — | 31,3 / 34,3 / 36,4 daq (testlar CPU'si o'sha 164–170) |
| `sigmaslik` kritik yo'li | 19,4 daq (3 726 CPU-s) | 7,8 daq (3 bo'lak, 2 780 CPU-s) |
| `test:tez` (KalkiFit app + CSS o'zgardi) | to'liq to'plamga o'tardi | **4,5 daq** (50 test; qolgani kechasi) |
| Mashina yuki (to'liq yurish) | 12 % bo'sh CPU, yuk ≈ 37 | 11 % bo'sh CPU, 8,6 parallel ish |

**Tashqi yuk haqida (muhim):** bu server boshqa loyihalar bilan bo'lishiladi (masalan kpgen `pytest -n 4` bir soatdan ko'p 3–4 yadroni band qiladi). To'liq to'plam CPU'ga tiralgan (≈ 167 CPU-daqiqa ≈ 8 yadroda 21 daqiqa + 85 % samaradorlik), shuning uchun tashqi yuk vaqtni to'g'ridan-to'g'ri oshiradi: bir xil kod 25 → 36 daqiqa. Runner buni ko'rsatadi: boshida `! Tashqi yuk: …`, oxirida «Mashina CPU (/proc/stat) … shundan testlar (cgroup) …» (farq = tashqi yuk). Kechasi 03:00 mashina bo'sh bo'ladi.

**Yana tuzatildi:** `kalkifit` 15-bo'lim animatsiya tekshiruvi yuk ostida o'rtadagi `--r0` qiymatini o'qib OK* berardi — animatsiyalar oxiriga keltirilib o'qiladi.

## Beqaror testlar (v133)

Har test 20× ketma-ket va 20× yuk ostida (4 test parallel + 5 CPU yuklovchi) o'lchandi; tuzatilgach hammasi `noRetry: true` (`tools/testlar.js`).

| Test | Oldin (yuk ostida) | Keyin | Sabab | Tuzatish |
|---|---|---|---|---|
| migrate | 30 % | 40/40 | KOD: `chipTry`/`chipSeenOd` o'qish yo'lida `chipPf()` chaqirib `prefs.chip={od:{}}` ni saqlamasdan yaratardi — xotiradagi holat localStorage'dan farq qilardi (soatga/vaqtga bog'liq) | o'qish uchun `chipRd()` (yaratmaydi); test soati `clock.setSystemTime` bilan 12:00 |
| kalkifit-hazil | 30 % | 40/40 | KOD: hazil pufagi «Qo'shildi» xabari (5 s) ostida chiqardi (390×844 da har doim ustma-ust) va yopilayotgan varaq (260 ms) ostida — 8 s vaqti ko'rinmay o'tardi | yangi pufak xabar ustiga tushsa — xabar yopilgach (`kit.onToastHide`); yopilayotgan varaqni ham kutadi; testlar xabar/varaq yopilishini va kirish animatsiyasini hodisa bilan kutadi |
| soddalik2 | 0–5 % | 40/40 | TEST: `.rzi` stagger atigi 1,9 s turadi, qat'iy kutishdan keyin tekshirilardi | init-script MutationObserver `.rzi` qo'yilishi/olinishini yozib oladi |
| sayt-kalkifit | 10 % | 40/40 | TEST: `/75\|…/` regex tasodifiy port (`:38751`) bilan to'liq URL'ga qo'llanardi | faqat path + search + hash tekshiriladi |

Naqsh: qat'iy `waitForTimeout` o'rniga — holat sharti (`waitForFunction`), animatsiya `getAnimations().finished`, vaqt `clock`. Element ustida nima turganini tekshirganda xato matnida `elementFromPoint` natijasini chiqaring (sababni darrov ko'rsatadi).

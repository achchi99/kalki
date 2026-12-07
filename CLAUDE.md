# kalki.uz — loyiha qoidalari

## Testlar va jarayonlar (server xotirasi tanqis)

Bu mashinada boshqa servislar ham ishlaydi (xotira ~7.6 GB, swap band). Qolib ketgan Chromium/wrangler
tekshiruvlarni sekinlashtiradi va xotirani to'ldiradi.

1. **Test o'zi ochgan jarayonni o'zi yopsin** — assert yiqilsa, xato bo'lsa, `timeout` yoki Ctrl+C bilan
   o'ldirilsa ham. Chromium (`chromium.launch`), `wrangler pages dev` va boshqa bola jarayonlar
   `track(...)` bilan ro'yxatga olinadi (`tools/test-cleanup.cjs`):
   ```js
   import { track } from '../test-cleanup.cjs';        // CommonJS: require('./test-cleanup.cjs')
   const browser = track(await chromium.launch());
   const wr = track(spawn('npx', ['wrangler', 'pages', 'dev', ...]));   // ChildProcess -> SIGKILL
   ```
   Yangi test yozsangiz, shu naqshni ishlating. Oddiy oxirdagi `browser.close()` qoladi (zaxira — `track`).
2. **Bir vaqtda faqat BITTA `wrangler pages dev`** ishlasin.
3. **Test boshlashdan oldin** eskisi qolmaganini tekshiring, bo'lsa to'xtating:
   ```bash
   pgrep -fa "[w]rangler|[w]orkerd"      # [w] — pgrep o'z shell'ini ushlamasligi uchun
   pkill -f "[w]rangler|[w]orkerd"       # bo'lsa
   ```
4. **Parallel Chromium ko'p ochmang (qo'lda).** Qo'lda yurgizilgan tekshiruvlar ketma-ket, har biriga `timeout 300`. Parallellikni faqat `tools/testlar.js` boshqaradi (yukga qarab: bo'sh CPU ≥ 20 %, bo'sh xotira ≥ 1,5 GB) — ikkita runner yoki runner + to'liq skrinshotni bir vaqtda yurgizmang.
   To'liq `npm run check` bitta yirik qadam sifatida emas, bo'laklarga bo'lib.
5. `pkill -f "node tools/"` kabi buyruq o'z shell'ining buyruq matniga ham tushadi (exit 144) —
   `pgrep` + `kill <pid>` yoki `[x]` hiylasini ishlating.

## Disk (server diski kichik — QAT'IY)

Disk tez to'ladi (journal, Gradle/npm/uv keshlari, docker build cache, test skrinshotlari). Qoida:

1. **Ish oxirida o'zingiz ochgan artefaktlarni o'chiring:** test skrinshotlari/trace/video (`docs/screenshots`, `tools/ai-sinov/out`, `test-results`, scratchpad), vaqtinchalik `_*.mjs` skriptlar, `kalkifit-android/dist` va `android/app/build` (APK `/ilova` ga ko'chirilgach). Skrinshotlarni repoga qo'shmang.
2. Katta ish (APK build, to'liq `test:tez`) oldidan `df -h /` ni tekshiring: **2 GB dan kam bo'lsa** — avval tozalang (quyidagi skript), keyin boshlang. Disk to'lganda yozilayotgan fayl kesilib qolishi mumkin — tozalagach o'zgargan fayllarni `node --check` / JSON parse bilan tekshiring.
3. Haftalik cron (yakshanba 04:30): `tools/disk-tozala.sh` — faqat qayta tiklanadigan narsalar, 7 kundan eskilar (build/test artefaktlari, npm/pip/uv/puccinialin keshlari, docker dangling image va eski build cache, eski VS Code server versiyalari). Qo'lda: `bash tools/disk-tozala.sh [--quruq]`; natija `~/disk-tozala.log`.
   **/tmp — RAM (tmpfs), kunlik cron 04:15:** `bash tools/disk-tozala.sh --tmp [--quruq]` — faqat o'zimizniki, 2 soatdan eski va hech bir jarayon ishlatmayotgan test qoldiqlari (mkdtemp `nom-AbC123`, playwright/puppeteer/pytest, `test-*`, `tmp-*`); `claude-*`, `tmux-*`, `.X11-unix`, `systemd-private-*` tegilmaydi. `disk-ogohlantir.sh` /tmp ni 80 % da ham kuzatadi. **Yangi test vaqtinchalik papka ochsa — o'zi o'chirsin** (`try/finally`, `trap EXIT`); ventprom-site'da `tests/helpers/tmp-cleanup.mjs` (`node --import`) mkdtemp papkalarini chiqishda o'chiradi.
4. **Tegilmaydi:** `~/backups`, `~/ikonka-toplamlar`, kalitlar (`~/.kalkifit-*`, `~/.cf-token`), `.env`/`.dev.vars`, ma'lumot bazalari va docker volume, ishlab turgan konteynerlar, git tarixi, `~/.cache/ms-playwright` (testlar kerak).
5. journal (`/var/log/journal`, ~3 GB gacha o'sadi) — sudo kerak: `sudo journalctl --vacuum-size=200M`; doimiy cheklash: `/etc/systemd/journald.conf` da `SystemMaxUse=300M`.

## Prerender va "Yangilangan" sanasi

`tools/prerender.js` "Yangilangan" sanasini faylning oxirgi **mazmuniy** git commit'idan oladi.
Faqat ko'rinish/imlo o'zgartirsangiz commit nomi `design:` yoki `matn:` bilan boshlansin
(aks holda barcha tegilgan sahifalarda sana bugunga siljiydi).

## Til tizimi

- UZ (lotin) va RU: `assets/lang.js`; ЎЗ (kirill) — shu sahifaning o'zi `?lang=cyr` bilan, matn brauzerda
  `assets/translit.js` + `assets/cyr.js` orqali o'giriladi. Yangi sahifa YARATILMAYDI.
- Rus tilidan o'zlashgan "ц" so'zlar — `assets/translit.js` dagi `TS_DICT` lug'ati (qoida bilan emas).
- Brend/format lotincha qoladi: `DEFAULT_ABBR` (Kalki.uz, Telegram, email, PDF, CSV, Word, Excel, AI, ID, URL, API, HTML, PWA, USD, OTP, LED, Wi-Fi, Claude, Apple, WhatsApp, cookie). Lotin `w` → `в` (web → веб); bitta so'zda aralash alifbo bo'lmasin — `tools/test-cyr-aralash.js` tekshiradi.
- Til tugmalari `data-cyr="skip"`: har doim "UZ | ЎЗ | RU".
- "halol"/"ҳалол" so'zi diniy ma'noda tushuniladi — foydalanuvchiga ko'rinadigan HECH BIR matnda (UZ/ЎЗ, ilova, sahifalar, taqdimot va h.k.) ishlatilmaydi. O'rniga ma'noga mos so'z: "ochiq", "aniq", "to'g'ri", "rostini aytamiz". RU'dagi "честно" mustasno — qolishi mumkin.

- **KalkiFit qidiruvi — kirill/unli normalizatsiyasi (v125):** `assets/kalkifit-core.js` `fkey()`: қ≡к≡q, ғ≡г, ҳ≡х≡x≡h, ў≡у≡o', о≡а, е≡и, сс≡с, so'z oxirida д≡т — faqat aniq natija bo'lmaganda, faqat asosiy so'rovda; 5 harfgacha so'z — faqat butun so'z teng, so'z boshi 6+, imlo xatosi 7+ (yolg'on moslik yo'q). Qoidani o'zgartirsangiz `tools/test-qidiruv-kirill.js` (200 nomli sinov oldin/keyin — `tools/dokon/sinov-200-asos.json`) o'tishi shart. Hujjat: `docs/qidiruv-kirill.md`. Haftalik «topilmagan qidiruvlar» hisoboti har so'z yonida ilovada nima taklif qilinishini ko'rsatadi (✅ aniq · ≈ Balki · 🏬 do'kon · ⭕ bo'sh).

- **Ovqat bazasi yangilanishi (v126):** baza o'zgarsa `node tools/ovqatlar-build.js` `data/ovqatlar.json` (`bv`) va `ilova/ovqatlar-versiya.json` ni BIRGA yozadi — ikkalasi commit'da bo'lsin; ilova ochilganda versiyani solishtirib, eski bo'lsa bazani fonda yangilaydi. Sxema/mantiq: `docs/baza-yangilanish.md`, test: `baza-yangilanish`.

## Ish tartibi: preview tarmog'i va reliz darvozasi (tezlik uchun — QAT'IY)

To'liq to'plam har tuzatishdan keyin qayta yurilardi (~50 daqiqa). Endi kundalik darvoza `test:tez` (≤ 5 daqiqa), to'liq to'plam — deploydan oldin va kechasi:

1. **Iteratsiya** (preview tarmog'i, `main` emas): faqat o'zgarishga tegishli testlar — `node tools/testlar.js tez --only <id>[,<id>]` (qaysilari tanlanishi: `node tools/testlar.js tez --list`) — va `npm run check:sw`.
   Skrinshot: FAQAT `OUT=<papka> node tools/dizayn/kalkifit-ekranlar.mjs --faqat` (o'zgargan fayllarga qarab bo'limlar, 2 kombinatsiya; qo'lda: `--faqat v56,asosiy`, ko'rish: `--list`).
   To'liq `test:toliq` va to'liq skrinshot iteratsiyada YURGIZILMAYDI. Test yiqilsa — tuzat va FAQAT o'sha testni qayta yurgiz.
2. **Kamchiliklarni to'plab tuzat:** tekshiruv bir nechta kamchilik topsa — HAMMASINI birga tuzatib, keyin BIR marta qayta tekshir (har biridan keyin emas).
3. **Fondagi jarayon:** kodni o'zgartirsangiz, fonda yurayotgan test/skrinshot DARHOL to'xtatiladi — eski kod natijasini kutma. `tools/testlar.js` va `kalkifit-ekranlar.mjs` o'zi ham kod o'zgarganini sezib to'xtaydi (chiqish kodi 3, `tools/kod-kuzat.cjs`).
4. **Ish oxirida BIR marta:** to'liq skrinshot (`kalkifit-ekranlar.mjs`, 4 sahifa parallel) + **kundalik darvoza `npm run test:tez`** (o'zgargan fayllarga tegishli testlar, ≤ 5 daqiqa) → **main'ga chiqarishdan (deploy) OLDIN `npm run test:toliq`** (~25 daqiqa, yashil bo'lishi SHART) → merge → production.
   **Har kecha 03:00** cron (`tools/kecha-toliq.sh`): origin/main'ning toza nusxasida to'liq to'plam, natija Telegram admin guruhiga (✅/❌ + yiqilganlar). Darvozada yiqilganlar tuzatiladi va faqat ular qayta yuritiladi (`--only`). Darvoza yashil bo'lmaguncha `main`'ga merge qilinmaydi.
   «OK*» (qayta urinib o'tdi) — beqarorlik belgisi: sababini qayd et (hisobotda), keyingi ishda tuzat.
5. **Skrinshotlar (foydalanuvchiga):** faqat o'zgargan ekran, 1–2 holatda (390 dark + 360 light). Barcha kombinatsiyalar (til, tema, shrift, o'lcham) faqat testda, rasmsiz.
6. **Hisobot qisqa:** nima qilindi, preview havolasi, foydalanuvchi nimani sinashi kerak. Uzun tafsilot faqat `docs/` da (hisobotga ko'chirilmaydi).
7. Test tezligi: `docs/testlar.md` (ishchilar, bo'laklash, ketma-ket guruh, qayta urinish, eng sekin testlar). Yangi og'ir sahifa testi — slug bo'yicha (`shard`); katta ilova testi — mustaqil bo'limlar bilan (`bolak`, `tools/bolak.cjs`); kutish — `waitForTimeout` emas, shartli (`tools/dizayn/kut.mjs`). Testlar repoga yozmasin: skrinshot — `SKRINSHOT_DIR`/`OUT`, vaqtinchalik fayl — `os.tmpdir()` (runner har ishga alohida beradi).

## Testlar: ikki rejim (tezlik)

To'liq to'plam avval ~5 soat olardi, endi **~25–29 daqiqa** (193 test; server 8 vCPU / 16 GB). Ikki rejim (`tools/testlar.js`; slug bo'yicha bo'laklangan; natija jadvali + vaqt + CPU chiqadi):

- `npm run test:tez` — **kundalik darvoza, ≤ 5 daqiqa**: o'zgargan fayllarga qarab tanlaydi; taxminiy vaqt `TEZ_BUDGET` (standart 230 s, `--budget <s>`) dan oshsa — eng ko'p fayl tegadigan va arzon testlar oldin, qolgani «kechaga qoldi» (to'liq to'plamda yuradi; hammasini yurgizish: `--hammasi`). Har doim: `verify-all`, `cyr`, `cyr-aralash`, `yangilik-qoida`, ma'lumot xavfsizligi (`merge`, `invariant`, `zaxira-api`), `baza-mantiq`; KalkiFit interfeysi/CSS o'zgarsa — `sigmaslik` (yengil: faqat Chromium), `dizayn-tizim` (+ CSS bo'lsa `tema`). Umumiy fayl (`site-chrome`, `assets/css/*`, `nav.js`, …) o'zgarsa — endi to'liq to'plamga O'TMAYDI: vakil sahifalar + tez testlar; to'liq — deploydan oldin va kechasi. Ko'rish: `node tools/testlar.js tez --list`.
- `npm run test:toliq` — hamma testlar (maqsad ≤ 30 daqiqa): deploydan OLDIN va har kecha 03:00 (cron, Telegram).
- **Parallellikni qo'lda cheklamang** (`TEST_JOBS=3` to'liq yurishni 58 daqiqaga cho'zgan edi): runner CPU-og'irlik byudjeti bilan o'zi boshqaradi (`TEST_LOAD`, yadro × 1,2; xotira ≥ 1,5 GB). `/tmp` (RAM) to'lib qolgan bo'lsa «Page crashed» — avval `bash tools/disk-tozala.sh --tmp`.

**Qaysi biri:**
- Kundalik ish (har tuzatish/commit) → `test:tez` (yoki `--only <id>`); **main'ga chiqarish oldidan** (har qanday ilova/sahifa o'zgarishi) → `test:toliq`; `matn:`/kichik `design:` (faqat matn/imlo) — `test:tez` yetarli.

**Qoidalar:**
- Bitta test yiqilsa: tuzat va **FAQAT o'sha testni** qayta yurgiz: `node tools/testlar.js tez --only <id>[,<id>]`
  (yoki testning o'zini). To'liq to'plamni qayta boshlash TAQIQLANADI (yiqilganlar `--only` bilan; so'ng to'liq yurish — faqat deploy oldidan bir marta).
- Golden farqi faqat qadam matni yoki bugungi sanaga bog'liq bo'lsa (kechikish kunlari, staj, oy nomi) — bu xato emas:
  runner "ogohlantirish" deb belgilaydi; kerak bo'lsa `node tools/dizayn/oltin.mjs record . <slug>` bilan qayta yozib davom et.
- 15b (prerender: `ru/oila-byudjet-kalkulyator.html` random demo soni) flaky — e'tiborsiz (runner ham o'tkazib yuboradi).
- Test oldidan osilib qolgan jarayonlarni tekshir: `ps -eo pid,etimes,args | grep -E "[c]hrom|[w]orkerd|[w]rangler|[e]sbuild"` — runner ham ogohlantiradi.
- Yangi brauzer testi yozsangiz: BITTA brauzer, sahifalarni `tools/dizayn/parallel.mjs` dagi `pool()` bilan 3–4 tadan baravar kuting
  (har vazifa o'z konteksti — `localStorage` tilni aralashtirmasin); `track(...)` bilan yopilsin. Sahifa yuklash eng qimmat amal (WebKit ~3 CPU-s): keraksiz qayta yuklamang.
- Natija yig'ilmaguncha "kutyapman" kabi bo'sh xabar yozma — hisobotda faqat natijani yoz.

## Ilovalarga yangi funksiya qoidasi (KalkiFit, Ro'zg'or)

Har yangi funksiya shu qoidalarga javob berishi shart (relizdan oldin tekshiriladi):

- **Topish oson:** kerakli joydan ko'pi bilan 1–2 bosishda ochiladi. Yangi atama bo'lsa — yonida 1 jumlali izoh. Bo'sh holatda (ma'lumot yo'q) «nima qilish kerak» ko'rsatmasi chiqadi.
- **Asosiy yo'l — qidir → porsiya → qo'sh.** Barcha kirish nuqtalari (Bugun «Qo'shish», ovqat vaqti «+», Tarix «+», maslahat kartalari) BITTA oqimni ochadi (maket: `~/qoshish-maket.png`): 1) «Nima yedingiz?» + ovqat vaqti chipi (soatga qarab: 05:00–10:30 nonushta, 10:30–15:30 tushlik, 15:30–18:00 tamaddi, 18:00–23:00 kechki, qolgani tamaddi; ovqat vaqti «+» — o'sha vaqt), qidiruv (ichida mikrofon, klaviatura o'zi chiqmaydi), «Taom rasmi» · «Kafe menyusi», «Yaqinda yeganlaringiz» (odatdagi va o'z taomlari ustun, [+] bir bosishda); 2) yozilganda — faqat natijalar (o'z taomi birinchi «meniki», bir nechta taom — «Hammasini qo'shish»); 3) porsiya (Yarim/1/1,5/Gramm, −/+, «[vaqt]ga qo'shish»; idish — «Turi va hajmi» ichida). Tablar, kategoriya chiplari, plitkalar YO'Q. Yangi funksiya bu yo'lga qadam qo'shmaydi; qo'shimcha imkoniyatlar «▾» yoki Profil → «Imkoniyatlar» ichida (Taomlarim · Odatdagi · Idishlar · Yeymiz · Yesam-chi).
- **Bosh ekranni uzaytirmaydi:** yangi narsa mavjud kartaga joylashadi yoki bosilganda ochiladi (yangi doimiy karta qo'shilmaydi).
- **Tekshiruv:** 360 px ekranda, katta shriftda (`fs-big`) va klaviatura ochiq holatda tekshiriladi (hech narsa to'silmaydi, sig'adi).
- **Oddiy so'zlar:** texnik bilmaydigan odam birinchi ko'rishda tushunmasa — soddalashtir (UZ, RU; ЎЗ avtomatik translit).
- **Lug'at (v123, QAT'IY):** har tushuncha uchun BITTA nom — `docs/lugat.md` jadvali (UZ/ЎЗ/RU + eski nomlar). Yangi matn yozganda jadvaldagi nomni ishlating; eski nom qaytsa `test-lugat` (`test:tez` da har doim) yiqiladi. Yangi tushuncha — avval jadvalga.
- **Maslahat matnlari holatga mos (v123):** `MS.holatOk` — yozilgan ovqat vaqti eslatilmaydi, o'tgan/yozilgan ovqat vaqtiga taklif yo'q, salom soatga mos; ilova `say()` ga `ok` beradi. Yangi shablon `test-maslahat-holat` dan o'tishi shart.
- **Yangiliklar:** har relizda `data/yangiliklar-kalkifit.json` / `data/yangiliklar-rozgor.json` ga yangi yozuv qo'shiladi: `v` (oldingisidan katta butun son), `d` (sana), 1–3 band `{uz, ru, show?}` — bitta qisqa jumla; `show` — [Ko'rsat] tugmasi olib boradigan joy (ilovadagi `targets` ichida bo'lishi shart). Oyna (`assets/app-yangilik.js`) har versiyada faqat bir marta chiqadi, yangi foydalanuvchiga ko'rsatilmaydi.
- **KalkiFit hazillari:** matnlar faqat `data/hazillar.json` da (`items`: id, holat, uz, ru; ЎЗ — uz'ning translit'i; RU — tarjima emas, tabiiy yozilgan). Bugun'da doimiy qator YO'Q: faqat ovqat qo'shilgach kaloriya kartasi ustida 4 soniyalik pufak (kuniga ≤4, oralig'i ≥60 s); oxirgi 7 kunda chiqqan hazil qayta chiqmaydi. Qoida: sarkazm vaziyatga/odatga/divanga/shirinlik vasvasasiga qarshi, foydalanuvchining tanasi, vazni, tashqi ko'rinishiga qarshi emas; aybdorlik, ochlik/ortiqcha ovqat, tibbiy ohang, qo'pol so'z, siyosat/din/millat/jins YO'Q; raqamli matnlar hazilsiz; 1–2 qisqa jumla (yangi holatlar ≤ 90 belgi); har holatda ≥6 variant; vazn/tana haqida hazil holati yo'q. Yangi matn qo'shsangiz `test-kalkifit-hazil` (taqiqlangan so'zlar, uzunlik, 3 til) o'tishi shart. Hazil o'chirilsa neytral matn (`neutral`).
- **Tuzilma (v93, QAT'IY):** pastki panel — 5 ta tugma, har biri ikonka + NOM: **Bugun · Tahlil** (tarix + Haftangiz + «Nega ozolmayapman») **· ➕ (markazda katta, ovqat qo'shish) · Maslahat · Yana**. Profil — panelda emas: har bo'lim sarlavhasining o'ng tepasidagi avatar (`.hd-av`, Profilda — yopish). ➕ oynasi: Qidirish (maydon, darhol) + Rasmdan (AI) · Shtrix-kod · [Menyudan] · Kechagidek/tez-tez (har biri nom + 1 qatorlik izoh). **Yana** — hamma imkoniyat bitta ro'yxatda (ikonka + nom + izoh; `featList()` + `moreHtml()`); chap «Imkoniyatlar» paneli va «4 kvadrat» tugmasi YO'Q. Bugun'da halqadan keyin DOIM «Maslahat» kartasi (`advCardHtml`: kutish «Yana N ta ovqat kiriting…» / qoida kartasi + «Asos: N ta ovqat · X kkal» / hammasi joyida); bosilsa Maslahat bo'limi (bugungi maslahat, kun xulosasi, makro tahlil, uslub). Kunlar tasmasi: kun bosilganda sahifa O'ZGARMAYDI (`selDay`): halqa/raqamlar animatsiya bilan yangilanadi, ostida shu kunning qisqa xulosasi (`daySumHtml`), «Bugunga qaytish», ‹ › yoki surish — oldingi haftalar, nuqtalar izohi birinchi marta. **Qoida:** asosiy funksiya asosiy ekrandan 1 bosishda, qolgani ko'pi bilan 2 bosishda — `tools/dizayn/test-bosish.mjs` o'lchaydi (yangi imkoniyat `featList()`ga yoki `moreHtml()`ga qo'shiladi). **Harakat tokenlari** (`--mo-fast/base/slow`, `--mo-ease`; faqat transform/opacity; reduced-motion — animatsiyasiz): yangi animatsiya shularga bog'lanadi.
- **Sig'dirish darvozasi (v93, QAT'IY):** KalkiFit'dagi har qanday matnli UI (karta, panel, oyna, qator) 320 px (iPhone SE) … 430 px, UZ/ЎЗ/RU, katta matn (×1,3) da matnlar bir-birini kesmasligi, o'z katagidan toshmasligi, gorizontal aylanmasligi shart — `tools/dizayn/test-sigmaslik.mjs` (WebKit + Chromium; umumiy yadro `tools/dizayn/sigmaslik-yadro.mjs`; `::before/::after` matni ham tekshiriladi; `test:tez`da CSS/ilova o'zgarsa avtomatik). Yangi ekran/holat qo'shsangiz — `SC` ro'yxatiga senariy qo'shing. Tuzatish — shriftni kichraytirib emas, tuzilma bilan: flex-wrap / `repeat(auto-fit,minmax(min(100%,N em),1fr))` / `overflow-wrap:anywhere`, absolute emas; holat yorlig'i sig'masa — rangli belgi, so'zi `aria-label`da. Skrinshot tekshiruvi: `OUT=<papka> node tools/dizayn/kalkifit-ekranlar.mjs --webkit` (320/375/390/430 × UZ/RU × yorug'/tungi).
- **KalkiFit ko'rinishi:** dizayn tokenlari bitta joyda — `assets/css/kalkifit.css` boshidagi «dizayn tokenlari» (qorong'i/och, Manrope); taom rasmlari — `assets/ovqat/<nom>-128|256.webp`, id'larga moslash — `kalkifit-app.js` dagi `IMGS`/`imgFile()` (rasmi yo'q taomga rangli bosh harf tile); kaloriya «idishi» — `vesselSvg()`. Ko'rinish testi: `test-kalkifit-soddalik`.
- **Soddalik (v32):** Bugun — faqat: sana + hafta chizig'i, kaloriya halqasi (ichida qolgan, ostida iste'mol/maqsad; bosilsa hisob + makrolar), tartib (v68): halqa → BJU → bugungi ovqatlar → qadam/mashg'ulot (ma'lumot yo'q bo'lsa — ixcham bitta qator) → ko'pi bilan BITTA karta (yangilanish › baliq kuni › kun yakunida eslatma taklifi › eslatma › «Yemaydigan narsangiz bormi?» › birinchi hafta maslahati) → suv; pastda yopishqoq katta «Qo'shish». Halqa holatlari: ovqat yo'q — «Kunlik maqsad: N» + «Birinchi ovqatni yozing»; «N kkal qoldi»; «Maqsaddan N kkal yuqori»; «Keyinroq» profil — «Vaqtinchalik hisob» (namunaviy yosh/bo'y/vazn profilda «Kiritilmagan», vazn tarixiga yozilmaydi). Miqdor aytilmagan katta birlikli taom (1 dona > 250 kkal: non, somsa, lavash…) — «Qancha edi?» (S.ambOpts), avtomatik «1 butun» emas. Boshqa hamma narsa ikkinchi qavatda: Profil → «Imkoniyatlar» (har funksiya: nom, bir qatorli izoh, «Ochish» — `feat()`), Tarix (vazn, hafta, streak, vitaminlar). Profil tuzilishi (v50): **Hero** (ism, maqsad progressi — trend vaznidan, 4 plitka: jins/yosh/bo'y/vazn, kunlik me'yor kartasi) → **Ovqatlanish** (Kun tartibi · Oqsil maqsadi · Yemaydiganlarim) → Sozlamalar → Imkoniyatlar → Ilova → Hisob va zaxira (eng pastda); «Men» guruh sarlavhasi yo'q (hero o'rnida). Profil testlari: `profil-v50`, `soddalik2`, `qoshish` (tartib). Tanishtiruv: til tanlangach, profil savollaridan OLDIN, **2 ekran** (v123: ilova nima beradi · ovqatni qanday yozish; ko'pi bilan 2 — `test-audit-v123`/`tanishtiruv` majburlaydi; maslahatchi tanlash kirishda YO'Q; bir marta, `kalki_intro_v2`). Bir martalik maslahatlar (choy suvga qo'shiladi, «Yana», uzun bosish) — ochilganda emas, foydalanuvchi o'sha kartaga yetganda, bittadan (`hintOnce`). Birinchi hafta maslahatlari (`FW` tartibi, kuniga bitta, ishlatilgani o'tkaziladi). Oyna ustiga oyna yo'q. Testlar: `test-kalkifit-qoshish`, `test-kalkifit-tanishtiruv`, `test-soddalik2`; ekranlar: `OUT=<papka> node tools/dizayn/kalkifit-ekranlar.mjs` (360/390 × 115% × UZ/ЎЗ/RU × yorug'/tungi + avtomatik kesishish tekshiruvi). Sinovda avtomatik tanishtiruv `localStorage.kalki_intro_v2='1'` (yoki `kalki_no_intro`) bilan o'chiriladi.
- **Birinchi ovqat kartasi (v75, aktivatsiya):** yangi foydalanuvchi (yaratilgandan 0–1 kun, hali ovqat yozmagan) Bugun'da halqa ostida «Birinchi ovqatingizni yozing» kartasini ko'radi (rasm · ovoz · qidiruv + soatga qarab 6 tez tanlov — `FC_CHIPS`). Karta ko'rinsa: halqa ixchamlashadi, hafta chizig'i, pastki «Ovqat qo'shish», kontekst chiplar va maslahat/eslatma kartasi YO'Q (almashadi). Birinchi ovqatda yo'qoladi («Zo'r boshlanish!»), «Keyinroq» — bugun qaytmaydi, 1-kuni yozilmasa 2-kuni bir marta. Prefs: `prefs().fc`. Yangi test brauzer oqimi `#mainAdd` bosadigan yangi (ovqatsiz) holatdan boshlansa — `localStorage.kalki_no_fc='1'` bilan karta o'chiriladi. Statistika: `birinchi_karta.*` (korsatildi/rasm/ovoz/qidiruv/chip/yopildi/qoshildi). Test: `test-birinchi-karta`.
- **Retsept (docs/retsept.md):** kkal/oqsil/yog' FAQAT `data/retsept-masalliq.json` (USDA) dan; AI faqat masalliqni ajratadi (`/api/retsept`, limit 5/kun); yengillashtirish — deterministik qoidalar (`assets/retsept-core.js`), retseptni raqamga moslab o'zgartirmaymiz. Yangi masalliq: `tools/retsept-yasa.js` (alias, birlik, teg) → `node tools/retsept-yasa.js`.
- **Cho'chqa go'shti:** mantiq o'zgarmaydi (takliflarda/guruhlarda hech qachon chiqmaydi, qidiruvda topiladi — `assets/retsept-core.js` PORK, `data/cheklov-teglar.json` "choshqa"), lekin bu haqda foydalanuvchiga ko'rinadigan HECH QANDAY matn yozilmaydi (nega yashirilgani/qo'shilmagani tushuntirilmaydi).
- **Cho'chqa tegi qoidasi (QAT'IY):** `data/cheklov-teglar.json` da «choshqa» tegi FAQAT `bekon` va `pitsa-pepperoni` (`pitsa#pepperoni`) da. Kolbasa, sosiska, pelmeni, hot-dog, lazanya, boloneze, tefteli, burger, sendvich va boshqa go'shtli taomlar — mol/tovuq (teg YO'Q). «Ehtiyot uchun/tarkibi noaniq» deb teg QO'YILMAYDI (boshqa teglarda — sut, tuxum, glyuten — ehtiyot qoidasi qoladi). Yangi taom qo'shilganda cho'chqa tegi to'plami o'zgarmaydi; `yemaydi` testi shu qoidani majburlaydi (to'plam = {bekon, pepperoni}).
- **Ikonka to'plamlari (taom rasmlari):** reja — `data/ikonka-reja.txt` (guruh | slug | tavsif | taom id'lari), to'plamlar — `docs/ikonka-toplam-N.txt` (42 talik, prompt bilan), jadval — `docs/ikonka-jadval.md` (`node tools/ikonka-toplam.js`). To'r rasmi (JPG) `~/toplam-N.jpg` → `node tools/ikonka-kes.js ~/toplam-N.jpg` (kesadi, yozuvni olib tashlaydi, `assets/ovqat/<slug>-128|256.webp` + `kalkifit-app.js` dagi IKONKA-XARITA'ni yozadi, kontakt-varaq `~/ikonka-toplamlar/kontakt-N.png`; avval `--quru` bilan tekshirib, kontakt-varaqni KO'RIB chiqing). Format: opak fon #F3EBE4, kvadrat, uzun tomon 90%. To'r rasmi ishlangach `~/ikonka-toplamlar/` ga ko'chiriladi (repoga qo'shilmaydi). **Test qoidasi:** ikonka to'plami faqat rasm va xarita o'zgarishi — to'liq `test:tez` SHART EMAS: faqat tegishli `--only` (`kalkifit-dizayn2`, `kalkifit-soddalik`, `kalkifit-odatdagi`, `migrate`) + `npm run check:sw`; main'ga to'g'ridan-to'g'ri chiqariladi. Yangiliklar yozuvi — oxirgi to'plamdan keyin bitta; shuning uchun ikonka commit'i `design:` bilan boshlanadi (test-yangilik-qoida istisnosi).
- **Taqdimot rejimi:** `/kalkifit?demo=1` (`&intro=1` — slaydlar bilan) — namunaviy profil va bugungi 3 ovqat, alohida kalit (`kalkidemo_*`), tarmoqsiz; haqiqiy ma'lumotga tegmaydi (`assets/kalkifit-demo.js`).
- **Test majburlaydi:** `test-yangilik-qoida` (`tools/dizayn/test-yangilik-qoida.mjs`, `npm run test:tez` ichida har doim) — ilova kodi (`assets/kalkifit-*.js`, `assets/rozgor-*.js`, ularning CSS'i; umumiy kit bo'lsa kamida bitta JSON) o'zgarib, yangiliklar JSON'iga yozuv qo'shilmasa YIQILADI. Faqat ko'rinish/imlo o'zgargan bo'lsa commit nomi `design:` yoki `matn:` (ichki xato tuzatish — `tuzatish:`) bilan boshlansin — shunda istisno. Production'da foydalanuvchiga HALI ko'rinmaydigan (server bayrog'i/kaliti orqali yopiq) funksiya commit'i `yashirin:` bilan boshlansin — istisno; yangilik yozuvi funksiya ko'rinadigan relizda qo'shiladi. Foydalanuvchiga ko'rinmaydigan ichki xato tuzatish (hisob/saqlash xatosi, ko'rinadigan o'zgarish yo'q) commit'i `tuzatish:` bilan boshlansin — istisno, yangilik yozuvi kerak emas; foydalanuvchi natijani sezadigan tuzatishga (masalan, qadam soni to'g'rilandi) oddiy yangilik yozuvi qo'shiladi. `yashirin:` faqat hali ko'rinmaydigan funksiyalar uchun.

## Ma'lumot xavfsizligi (saqlash / sinxron / Android — QAT'IY)

KalkiFit foydalanuvchi ma'lumoti HECH QACHON yo'qolmasligi shart (2026-11-02 voqeasi: jimgina to'xtagan sinxron + qayta o'rnatish). Batafsil: `docs/malumot-xavfsizligi.md`.

- Saqlash (`save()`, `S.stamp`), sinxron (`assets/app-backup.js`, `assets/app-akkaunt.js`), birlashtirish (`assets/kalkifit-core.js` `mergeStates`), zaxira API/store/tarix (`functions/api/zaxira.js`, `functions/_lib/zaxira-store.js`, `migrations/zaxira*.sql`), admin tiklash, `sw.js`/`assets/sw-boot.js` va Android qobig'iga (`~/projects/kalkifit-android`) tegadigan HAR QANDAY o'zgarish quyidagi testlardan o'tishi SHART (iteratsiyada `--only`, oxirida darvoza):
  `merge, invariant, sinxron, zaxira, zaxira-api, zaxira-himoya, akkaunt-b-ui, akkaunt-ui, admin` (+ `sw`, `pwa`); `merge`, `invariant`, `zaxira-api` darvozada HAR DOIM yuradi. Qoida: foydalanuvchi aniq o'chirmagan yozuv hech qachon kamaymaydi — almashtirish emas, birlashtirish.
- Qoidalar: konflikt sinxronni TO'XTATMAYDI (birlashtiriladi); o'chirilgan yozuv qayta tirilmaydi (tomb); bo'sh/kichik holat bulutdagi mazmunli nusxa ustiga yozilmaydi (server 422 + ilova so'raydi); `majbur` faqat foydalanuvchi aniq tasdiqlaganda; yangi saqlanadigan maydon — `S.mergeStates`da qoidasi va `test-kalkifit-merge` da testi bo'lsin.
- D1 sxemasi o'zgarsa: avval `~/backups`, keyin migratsiya; zaxira tarixi (`zaxira_tarix`) ni buzmang.
- Android: ilova jonli saytni ochadi (`server.url`), imzo kaliti va paket nomi o'zgarmaydi; yangi APK — yangi `versionCode`, saytdagi `ilova/versiya.json` + `ilova/index.html` havolasi yangilanadi.

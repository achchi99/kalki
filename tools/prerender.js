/* kalki.uz — prerender.
 *
 * Sahifani jsdom'da yuklaydi, ~950 ms kutadi va JS ishlagandan keyingi DOM'ni
 * qaytaradi. Maqsad: Googlebot sahifani statik holda ko'rsin.
 *
 * STANDART HOLATDA HECH NARSA YOZILMAYDI — natija diskdagi fayl bilan
 * solishtiriladi va farq bo'lsa chiqish kodi 1 bo'ladi. Sababi: o'zi
 * tekshirayotgan narsani tuzatib qo'yadigan vosita yolg'on xotirjamlik
 * beradi (ilgari verify-all shu sababdan "yiqildi, keyin o'zi tuzatdi"
 * holatiga tushgan). Yozish faqat aniq bayroq bilan.
 *
 *   node tools/prerender.js --all              # tekshiradi, yozmaydi
 *   node tools/prerender.js --all --write      # yozadi (npm run ship)
 *   node tools/prerender.js kredit-kalkulyator.html --write
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { JSDOM } = require('jsdom');
const { loadHtml, sitePages, ROOT } = require('./render');
const { translit } = require('./translit');
const { runInChunks } = require('./chunked');

/* Bo'lak hajmi: 8 (server xotirasiga qarab kamaytiring — KALKI_CHUNK
   muhit o'zgaruvchisi orqali, masalan KALKI_CHUNK=4 npm run ship).
   UZ -> RU -> CYR qatorlari orasidagi TARTIB saqlanadi (RU/CYR manba
   UZ faylni diskdan o'qiydi, --write bo'lsa UZ qatori TO'LIQ tugab,
   yozib bo'lgandan keyin boshlanishi shart) — faqat HAR QATORNING
   O'ZI ICHIDA, sahifalar orasida parallellashtiriladi.
   DIQQAT: xavfsizligi sahifalarning o'z JSON-LD skript tartibi
   tuzatilganiga bog'liq — docs/tools.md "JSON-LD skript tartibi". */
const CHUNK = Number(process.env.KALKI_CHUNK) || 8;

/* FAZA 1.1: "Qisqacha javob" bloki (assets/answerbox.js) o'zining
   "Yangilangan: YYYY-MM-DD" sanasini qo'lda emas, shu faylning oxirgi
   git commit sanasidan oladi. Bu yerda hisoblanadi (build vaqti),
   sahifaning <script id="answerbox-data"> JSON'iga "updated" maydoni
   sifatida yoziladi. Sahifada bunday blok yo'q bo'lsa — hech narsa
   o'zgarmaydi (no-op). */
/* "Kunlik prerender yangilanishi" commit'lari faylni texnik jihatdan
   o'zgartiradi (masalan pdfdate), lekin mazmunan hech narsa o'zgarmaydi.
   Shu commit'lar hisobga olinsa, "Yangilangan" sanasi bilan har kun
   avtomatik yangilanib, mazmuniy o'zgarish signalini yo'qotardi (bu
   2026-08 bilan haqiqiy sinovda payqaldi — 1-tarqatish guruhidan keyingi
   kunlik commit alkogol-kalkulyator.html kabi tegmagan sahifalarni ham
   "yangilangan" qilib ko'rsatgan edi). Shu sababli bu naqshga mos
   commit'lar o'tkazib yuboriladi — birinchi mazmuniy commit topilguncha.
   Agar HAMMASI cascade bo'lsa (kutilmagan holat) — faylning eng birinchi
   commit sanasiga tushiladi, "sana yo'q" holatiga hech qachon qolinmaydi. */
// "design:" commit'lari faqat ko'rinishni o'zgartiradi — "Yangilangan" sanasi va dateModified ni siljitmasin
const CASCADE_COMMIT_RE = /^(Kunlik prerender yangilanishi|Merge |design:|matn:)/;   /* Merge: konflikt hal qilish (menyu/footer qayta yasash) mazmuniy o'zgarish emas */
   // "matn:" — faqat imlo tuzatishi: "Yangilangan" sanasi siljimasin
function gitLastModified(name) {
  try {
    const out = execFileSync('git', ['log', '--format=%cd%x1f%s', '--date=format:%Y-%m-%d', '--', name], { cwd: ROOT }).toString();
    const lines = out.split('\n').filter(Boolean).map((l) => {
      const i = l.indexOf('\x1f');
      return { date: l.slice(0, i), subject: l.slice(i + 1) };
    });
    if (!lines.length) return null;
    const meaningful = lines.find((l) => !CASCADE_COMMIT_RE.test(l.subject));
    if (meaningful) return meaningful.date;
    return lines[lines.length - 1].date;
  } catch (e) { return null; }
}
// answerbox-data'ning "updated" maydoni JS ishga tushishidan OLDIN, xom HTML
// matnida turishi kerak — assets/answerbox.js sahifa yuklanganda uni bir
// marta o'qib chizadi.
function injectAnswerboxDate(html, name) {
  const m = html.match(/(<script type="application\/json" id="answerbox-data">)([\s\S]*?)(<\/script>)/);
  if (!m) return html;
  let data;
  try { data = JSON.parse(m[2]); } catch (e) { return html; }
  data.updated = gitLastModified(name);
  return html.replace(m[0], m[1] + JSON.stringify(data) + m[3]);
}
// app-ld/coll-ld esa sahifaning o'z JS'i tomonidan HAR DOIM qayta quriladi
// (appschema, tilga qarab) — shuning uchun dateModified DOM'ga JS
// ishlagandan KEYIN qo'shiladi, aks holda qayta qurish uni yo'qotadi.
// Dublikat schema yaratilmaydi — mavjudini kengaytiradi.
function injectDateModified(doc, name) {
  if (!doc.getElementById('answerbox-data')) return; // faqat FAZA 1.1 pilot sahifalarida
  const el = doc.getElementById('app-ld') || doc.getElementById('coll-ld');
  if (!el) return;
  let data;
  try { data = JSON.parse(el.textContent); } catch (e) { return; }
  data.dateModified = gitLastModified(name);
  el.textContent = JSON.stringify(data);
}

/* Variant A: RU uchun alohida URL (/ru/<nom>). Bosqichma-bosqich ko'chiriladi —
   bu ro'yxatda YO'Q sahifa uchun ru/ fayl generatsiya qilinmaydi va eski
   (localStorage'ga asoslangan, joyida almashtiruvchi) til-tugma xatti-harakati
   o'zgarmasdan qoladi. Ro'yxat AYNAN shu yerda, sabab: 6 ta maqola sahifasi
   (avto-bojxona-2026 va sh.k.) hali RU tarjimasiga ega emas (data-i="" == 0,
   faqat nav/footer tarjima qilingan) — ularga RU sahifa yasash Google'ga
   noto'g'ri til signali beradi. Bu — alohida kontent-tarjima vazifasi.
   1-bosqich (pilot): 4 sahifa. 2-bosqich: GSC eksporti (Страницы.csv,
   2026-08-25) bo'yicha eng ko'p ko'rsatilgan (impressions) va past
   pozitsiyadagi 12 sahifa qo'shildi — bu yerda RU URL qo'shilishi eng
   tez natija berish ehtimoli yuqori. */
const RU_PAGES = [
  'index.html',
  'kredit-kalkulyator.html',
  'kredit-limit-kalkulyator.html',
  'ipoteka-kalkulyator.html',
  'ipoteka-yoki-ijara-kalkulyator.html',
  'ijara-stavkalari.html',
  'oylik-soliq-kalkulyator.html',
  'ariza-namunasi.html',
  'uy-qurish-kalkulyator.html',
  'beton-kalkulyator.html',
  'gisht-kalkulyator.html',
  'alkogol-kalkulyator.html',
  'suv-meyori-kalkulyator.html',
  'ideal-vazn-kalkulyator.html',
  'tvi-kalkulyator.html',
  'yer-konvertor.html',
  'quyosh-panel-kalkulyator.html',
  'ishonchnoma-namunasi.html',
  'remont-kalkulyator.html',
  'omonat-kalkulyator.html',
  'pensiya-kalkulyator.html',
  'bojxona-kalkulyator.html',
  'posilka-bojxona-kalkulyator.html',
  // 2-bosqichdan keyin shoshilinch qo'shildi: ariza-namunasi va
  // ishonchnoma-namunasi'ning RU breadcrumb'i /ru/hujjatlar'ga ishora
  // qilardi, bu sahifa hali RU_PAGES'da yo'q edi (404).
  'hujjatlar.html',
  // 3-bosqich: GSC Страницы.csv navbatida 12-o'rindan keyingi eng ko'p
  // ko'rsatilgan 14 sahifa.
  'homiladorlik-kalkulyator.html',
  'elektr-xarajat-kalkulyator.html',
  'gaz-xarajat-kalkulyator.html',
  'naqd-nasiya-kredit-kalkulyator.html',
  'kalkifit.html',
  'bola-puli-kalkulyator.html',
  'zakot-qurbonlik-kalkulyator.html',
  'toy-kalkulyator.html',
  'kaloriya-kalkulyator.html',
  'konditsioner-kalkulyator.html',
  'tom-kalkulyator.html',
  'talabnoma-namunasi.html',
  'chorva-kalkulyator.html',
  'maktab-kalkulyator.html',
  'marosim-kalkulyator.html',
  'staj-kalkulyator.html',
  'avto-xarajat-kalkulyator.html',
  // FAZA 2: top-5 hujjat sahifasidan RU_PAGES'da hali yo'q bo'lgan 3 tasi
  // (ariza-namunasi va ishonchnoma-namunasi allaqachon yuqorida bor) —
  // bular endi eng ko'p SEO qiymati olayotgan sahifalar, RU'da ham
  // bo'lishi kerak.
  'mehnat-shartnomasi-namunasi.html',
  'ijara-shartnomasi-namunasi.html',
  'tilxat-namunasi.html',
  // 4-bosqich: qolgan hujjat generatorlari va kalkulyatorlar — RU
  // tarjimasi (I.ru) allaqachon mavjud, faqat /ru/ manzili yo'q edi.
  'oila-byudjet-kalkulyator.html',
  'dtm-kalkulyator.html',
  'qqs-kalkulyator.html',
  'yoqilgi-kalkulyator.html',
  'universitet-kontrakt-kalkulyator.html',
  'grant-ololmadim.html',
  'ish-haqi-malumotnomasi-namunasi.html',
  'ishdan-boshash-arizasi-namunasi.html',
  'kadr-buyruqlari-namunasi.html',
  // FAZA 3: huquqiy klaster — I.ru allaqachon har bir sahifada mavjud.
  'tatil-puli-kalkulyator.html',
  'kasallik-varaqasi-kalkulyator.html',
  'dekret-puli-kalkulyator.html',
  'ishdan-boshatish-kompensatsiyasi-kalkulyator.html',
  'aliment-kalkulyator.html',
  'yhxx-jarima-kalkulyator.html',
  // RU migratsiya, 4-bosqich: GSC ma'lumoti mavjud emas (foydalanuvchi
  // tasdiqlagan holda), shuning uchun sahifa turi bo'yicha ustuvorlik —
  // avval hujjat generatorlari (kalkulyatorlarga o'xshash qidiruv
  // salohiyati bor), keyin statik/info sahifalar.
  'avto-oldi-sotdi-shartnomasi-namunasi.html',
  'davo-arizasi-namunasi.html',
  'kafolat-xati-namunasi.html',
  'qurilish-pudrat-shartnomasi-namunasi.html',
  'tavsifnoma-namunasi.html',
  'topshirish-qabul-dalolatnomasi-namunasi.html',
  'tushuntirish-xati-namunasi.html',
  'uy-oldi-sotdi-shartnomasi.html',
  'xizmat-korsatish-shartnomasi-namunasi.html',
  'biz-haqimizda.html',
  'blog.html',
  'hamkorlik.html',
  'maxfiylik.html',
  'shablonlar.html',
  'shartlar.html',
  'hisob-siyosati-generatori.html',
  // 2026-12: NSFO 2027 maqolasi — UZ+RU to'liq tarjima (DATA.uz/ru), generatorga havola.
  'hisob-siyosati-2027-nsfo.html',
  // FAZA 4.3: ariza klasteri pilot bosqichi — 3 sahifa.
  'tatil-arizasi-namunasi.html',
  'moddiy-yordam-arizasi-namunasi.html',
  'oquv-tatili-arizasi-namunasi.html',
  // FAZA 1-B (2026-09): "TEZ ORADA" hisob-faktura kartasi o'rniga.
  'tolov-hisobi-namunasi.html',
  // Avto rasmiylashtirish kalkulyatori, 2-FAZA (2026-09): I.uz/I.ru
  // to'liq qurilgandan keyin qo'shildi.
  'avto-rasmiylashtirish.html',
];

/* Kirill (uz-Cyrl) pilot — FAZA 1 (2026-09). Mexanik lotin->kirill
   transliteratsiya (tools/translit.js), QO'LDA TARJIMA EMAS. Sabab:
   Google o'zbek lotin/kirill so'rovlarini bir xil deb hisoblamaydi —
   kalki.uz kirill so'rovlarda (masalan "алимент ҳисоблаш") ko'rinmaydi,
   garchi lotin ekvivalentida yuqori turgan bo'lsa ham; raqobatchilar
   (mib.uz, advice.uz, bss.uz, lex.uz, gov.uz, adliya.uz) kirillda ham
   ko'rinadi. Pilot — 4 sahifa, 3-4 haftalik GSC kuzatuvidan keyin
   to'liq tarqatish (75 sahifa) haqida qaror qabul qilinadi (2-bosqich,
   bu ro'yxatda emas). Ro'yxat RU_PAGES'ning QISM to'plami bo'lishi
   shart — har bir CYR_PAGES a'zosi RU_PAGES'da ham bo'lishi kerak,
   chunki hreflang(uz-Latn/uz-Cyrl/ru/x-default) ru versiyani talab qiladi. */
/* 2026-12: pilot TO'XTATILDI — /cyr/<sahifa> statik nusxalari olib tashlandi, har /cyr/* 301 → /<sahifa> (_redirects, bitta hop).
   Sabab (GSC): /cyr/ nusxalar va ulardagi ?lang=uz / ?lang=cyr havolalari «canonical variant» va «переадресация» hisobotlarini to'ldirdi.
   ЎЗ — shu sahifaning o'zi brauzerda (assets/translit.js, tanlov localStorage'da). Ro'yxat bo'sh: cyr/ chiqishi va uz-Cyrl hreflang yo'q. */
const CYR_PAGES = [];
CYR_PAGES.forEach(function (n) {
  if (RU_PAGES.indexOf(n) === -1) throw new Error('CYR_PAGES: ' + n + ' RU_PAGES da yo\'q');
});

/* ru/<nom>.html /ru/... manzilida joylashadi — bir bosqich chuqurroq katalog.
   Manba sahifadagi nisbiy asset havolalari (masalan src="assets/lang.js")
   shu holicha qolsa, brauzer ularni /ru/assets/lang.js deb noto'g'ri hal
   qiladi (404). Faqat HAQIQIY asset fayllari (kengaytmasi bor: .js/.css/...)
   ildizga nisbatan mutlaqqa o'zgartiriladi — sahifalararo nisbiy havolalar
   (masalan href="ipoteka-kalkulyator", kengaytmasiz) TEGILMAYDI, chunki ular
   aynan shu nisbiylik tufayli /ru/ ichida qolib ketishi kerak.
   MATN darajasida, jsdom yuklashdan OLDIN qilinadi — aks holda simulyatsiya
   ham xuddi shu 404 bilan RU holatiga o'ta olmay qoladi. */
function rewriteAssetPaths(html) {
  return html.replace(/(src|href)="(assets\/[^"]+|favicon\.svg|manifest\.json|ga\.js|apple-touch-icon\.png)"/g,
    '$1="/$2"');
}

/* Cloudflare Pages tartibi bilan manzil haqiqiy faylga yechiladimi: p, p.html, p/index.html. */
function pageExists(p) {
  p = p.split('#')[0].split('?')[0];
  if (require('./kalkifit-proksi.cjs').proksida(p)) return true;          // KalkiFood — alohida loyiha, kalki.uz proksisi orqali
  const base = p.replace(/\/$/, '');
  const cands = [p, base + '.html', base + '/index.html'];
  if (p === '/') cands.unshift('/index.html');
  return cands.some((c) => { const f = path.join(ROOT, c); return f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile(); });
}

/* RU (/ru/) va kirill (/cyr/) chiqishlarida NISBIY <a href="x"> brauzerda /ru/x yoki /cyr/x ga yechiladi.
   Shu manzilda fayl bo'lmasa (UZ-only sahifa: qqs-2026; shablon-*.xlsx; /cyr/ ning 75 sahifasi) ilgari
   sayt bosh sahifani 200 bilan qaytarib buni yashirardi; haqiqiy 404.html bilan esa 404 bo'lardi.
   Shuning uchun: o'sha tildagi fayl bor bo'lsa tegmaymiz, yo'qsa asl (lotin/UZ) manzilga ABSOLYUT
   havola qilamiz. /cyr/ da sahifa havolalariga ?lang=cyr qo'shiladi (ЎЗ rejimi saqlansin). */
function fixRelativeLinks(doc, dir) {
  doc.querySelectorAll('a[href]').forEach((a) => {
    const h = a.getAttribute('href');
    if (!h || /^([a-z][a-z0-9+.\-]*:|\/|#|\?)/i.test(h)) return;
    const m = h.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
    const p = m[1].replace(/^\.\//, '');
    const q = m[2] || '', hash = m[3] || '';
    if (pageExists('/' + dir + '/' + p)) return;          // shu tilda bor — nisbiy havola to'g'ri
    if (!pageExists('/' + p)) return;                      // hech qayerga yechilmaydi: tegmaymiz (audit ushlaydi)
    const isPage = p === '' || /\.html$/.test(p) || !/\.[A-Za-z0-9]{2,5}$/.test(p);
    a.setAttribute('href', '/' + p + (dir === 'cyr' && isPage && !q ? '?lang=cyr' : q) + hash);
  });
}

/* 2026-12 (GSC: /ru/ru/… 404): barcha ichki <a href> — ABSOLYUT. uz: «x» → /x, «./» → /, «./#h» → /#h.
   ru: «x» va «/x» → /ru/x (shu sahifaning RU nusxasi bo'lsa), aks holda /x (UZ-only sahifa, fayl, shablon). Tashqi, #, ?, protokolli havolalar tegilmaydi. */
function absLinks(doc, dir) {
  doc.querySelectorAll('a[href]').forEach((a) => {
    const h = a.getAttribute('href');
    if (!h || /^([a-z][a-z0-9+.\-]*:|\/\/|#|\?)/i.test(h)) return;
    const m = h.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
    const wasAbs = m[1].charAt(0) === '/';
    const p = m[1].replace(/^\.\//, '').replace(/^\//, ''), q = m[2] || '', hash = m[3] || '';
    let out = '/' + p;
    if (dir === 'ru' && !/^ru(\/|$)/.test(p)) {
      const isPage = p === '' || /\.html$/.test(p) || !/\.[A-Za-z0-9]{2,5}$/.test(p);
      if (isPage && pageExists('/ru/' + p)) out = '/ru/' + p;
      else if (wasAbs) return;
    } else if (wasAbs) return;
    out += q + hash;
    if (out !== h) a.setAttribute('href', out);
  });
}

function urlFor(name, lang) {
  var slug = name.replace(/\.html$/, '');
  if (slug === 'index') slug = '';
  if (lang === 'ru') return 'https://kalki.uz/ru/' + slug;
  if (lang === 'cyr') return 'https://kalki.uz/cyr/' + slug;
  return 'https://kalki.uz/' + slug;
}

/* canonical/og:url'ni RU/kirill manziliga qayta yozadi (faqat shu chiqishda),
   hreflang qo'shadi va data-ru-page (hamda kirill pilot sahifalarida
   data-cyr-page) belgisini qo'yadi — bu belgi orqali assets/lang.js tugma
   navigatsiya qilish kerakligini biladi. Barcha tomonlarda (uz manba, ru
   chiqish, kirill pilotida — cyr chiqish) ham chaqiriladi.

   MUHIM (kirill pilot): CYR_PAGES a'zosi uchun hreflang to'plami 3 emas,
   4 ta teg — uz-Latn/uz-Cyrl/ru/x-default (BCP-47 skript subtag'lari bilan,
   sayt bo'ylab ishlatiladigan oddiy "uz" tegidan aniqroq). canonical esa
   HAR BIR versiyada (uz/ru/cyr) FAQAT O'ZIGA ishora qiladi — eng ko'p
   uchraydigan xato shu yerda canonical boshqa versiyaga ishora qilib
   qolishi, natijada Google kirill sahifani indekslamay qo'yadi. */
function injectSeoLinks(doc, name, forLang) {
  var isCyr = CYR_PAGES.indexOf(name) > -1;
  var uzUrl = urlFor(name, 'uz');
  var ruUrl = urlFor(name, 'ru');
  var cyrUrl = isCyr ? urlFor(name, 'cyr') : null;
  if (forLang === 'ru' || forLang === 'cyr') {
    var targetUrl = forLang === 'ru' ? ruUrl : cyrUrl;
    var canon = doc.querySelector('link[rel="canonical"]');
    if (canon) canon.setAttribute('href', targetUrl);
    var ogUrl = doc.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', targetUrl);
    if (forLang === 'ru') {                         // alohida PWA (Ro'zg'or): RU sahifa o'z manifesti va nomi bilan
      var pm = doc.querySelector('link[rel="manifest"][data-ru-href]');
      if (pm) { pm.setAttribute('href', pm.getAttribute('data-ru-href')); pm.removeAttribute('data-ru-href'); }
      var pt = doc.querySelector('meta[name="apple-mobile-web-app-title"][data-ru]');
      if (pt) { pt.setAttribute('content', pt.getAttribute('data-ru')); pt.removeAttribute('data-ru'); }
    }
    // Ba'zi JSON-LD bloklari (masalan hujjatlar.html'dagi CollectionPage)
    // "url"ni JS orqali emas, statik holda o'ziga ishora qiladi — app-ld
    // kabi JS-hisoblab yozadigan bloklar buni allaqachon to'g'ri yozgan
    // (qayta yozish shunchaki bir xil qiymatni tasdiqlaydi, zararsiz).
    doc.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
      var data;
      try { data = JSON.parse(s.textContent); } catch (e) { return; }
      if (data && data.url === uzUrl) {
        data.url = targetUrl;
        s.textContent = JSON.stringify(data);
      }
    });
  }
  doc.querySelectorAll('link[data-hreflang-gen]').forEach((el) => el.remove());
  var head = doc.head;
  function addAlt(hreflang, href) {
    var l = doc.createElement('link');
    l.setAttribute('rel', 'alternate');
    l.setAttribute('hreflang', hreflang);
    l.setAttribute('href', href);
    l.setAttribute('data-hreflang-gen', '1');
    head.appendChild(l);
  }
  if (isCyr) {
    addAlt('uz-Latn', uzUrl);
    addAlt('uz-Cyrl', cyrUrl);
    addAlt('ru', ruUrl);
    addAlt('x-default', uzUrl);
  } else {
    addAlt('uz', uzUrl);
    addAlt('ru', ruUrl);
    addAlt('x-default', uzUrl);
  }
  doc.documentElement.setAttribute('data-ru-page', '1');
  if (isCyr) doc.documentElement.setAttribute('data-cyr-page', '1');
}

/* Bir sahifaning prerender natijasini QAYTARADI (yozmaydi).
   htmlIn berilsa diskdan emas, o'sha matndan yuklanadi — prerender
   barqarorligini faylga tegmasdan tekshirish uchun. */
async function renderOne(name, htmlIn) {
  const file = path.join(ROOT, name);
  // shim bilan yuklaymiz: hamkor bloki haqiqatan to'ladi, so'ng quyidagi
  // data-prerender="skip" mantiqi uni bo'shatadi — ya'ni tozalash haqiqiy
  // sharoitda sinaladi, "fetch yo'q edi" degan tasodif hisobiga emas.
  // answerbox-data'ga "updated" sanasi JS ishga tushishidan OLDIN
  // yozilishi kerak (assets/answerbox.js uni sahifa yuklanganda o'qiydi).
  const raw = htmlIn == null ? fs.readFileSync(file, 'utf8') : htmlIn;
  const html = injectAnswerboxDate(raw, name);
  const { dom, errors } = await loadHtml(html, name, { shims: true });
  const doc = dom.window.document;
  injectDateModified(doc, name);

  // Prerender paytida qo'shilib qolishi mumkin bo'lgan GA teglari olib tashlanadi.
  doc.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]').forEach((s) => s.remove());

  // data-prerender="skip" konteynerlari ichi BO'SHATILADI (konteynerning o'zi
  // qoladi). Sababi: prerender JS ishlagandan keyingi DOM'ni yozadi, ya'ni
  // hamkor bloki HTML ichiga muzlab qolardi — JSON yangilansa ham sahifalarda
  // eski hamkorlar turaverar, muddati tugagan taklif abadiy qolar va Google
  // statik HTML'dagi sponsored havolalarni indekslardi.
  doc.querySelectorAll('[data-prerender="skip"]').forEach((el) => {
    el.innerHTML = '';
    el.setAttribute('hidden', '');
    el.removeAttribute('style');
  });

  // Prerender UZ holatini yozadi — RU faqat brauzerda tanlanadi.
  doc.documentElement.setAttribute('lang', 'uz');
  doc.documentElement.setAttribute('data-lang', 'uz');
  doc.documentElement.removeAttribute('data-lang-ready');

  if (RU_PAGES.indexOf(name) > -1) injectSeoLinks(doc, name, 'uz');
  absLinks(doc, 'uz');

  // Fayl oxiridagi '\n' qayta o'qilganda parser uni <body> ichiga ko'chiradi,
  // shuning uchun har prerenderda bitta bo'sh qator to'planib borardi va
  // natija beqaror bo'lardi. Body oxiridagi bo'sh matn tugunlari olib tashlanadi.
  const body = doc.body;
  while (body && body.lastChild && body.lastChild.nodeType === 3 && !body.lastChild.data.trim()) {
    body.removeChild(body.lastChild);
  }

  const out = '<!doctype html>\n' + doc.documentElement.outerHTML + '\n';
  dom.window.close();
  return { out, errors };
}

/* RU sahifasining prerender natijasini QAYTARADI (yozmaydi). Manba bitta —
   xuddi shu UZ fayl — faqat KalkiLang.setLang('ru') chaqirilib, sahifaning
   o'zi ishlatadigan HAQIQIY runtime mexanizm orqali RU holatiga o'tkaziladi
   (b.click() emas, ochiq API — production kodda ham xuddi shu yo'l).

   Sahifa 'ru/<nom>' manzili sifatida YUKLANADI (haqiqiy joylashuvni
   taqlid qiladi) — ikki sababga ko'ra: (1) assets/lang.js'ning yangi
   navigatsiya mantig'i location.pathname'ga qarab qaror qiladi — agar
   yo'l /ru/ ostida ekanini "bilmasa", setLang('ru') xato ravishda haqiqiy
   navigatsiyaga urinib, jsdom xatosini beradi; (2) bcjs kabi skriptlar
   breadcrumb JSON-LD manzilini location.pathname'dan hisoblaydi — to'g'ri
   /ru/... manzil faqat shunda chiqadi. */
async function renderOneRu(name) {
  const file = path.join(ROOT, name);
  const html = injectAnswerboxDate(rewriteAssetPaths(fs.readFileSync(file, 'utf8')), name);
  const { dom, errors } = await loadHtml(html, 'ru/' + name, { shims: true });
  const doc = dom.window.document;
  const w = dom.window;

  w.KalkiLang.setLang('ru', { silent: false });
  // Kechikib bog'lanadigan tinglovchilar (bcjs, faqschema va h.k.) allaqachon
  // ulangan (load() 950ms kutgan) — qo'shimcha kutish repaint ichidagi
  // sinxron ishlarni yakunlash uchun VA setLang qayta hisoblash natijasida
  // requestAnimationFrame orqali ishga tushishi mumkin bo'lgan raqam
  // animatsiyasi (masalan oila-byudjet-kalkulyator.html'dagi animateHero,
  // 650ms) to'liq tugashi uchun kerak. 350ms yetarli emas edi: animatsiya
  // hali yarim yo'lda turganda serializatsiya qilinardi, natijada
  // real vaqt sinxronlashuviga bog'liq bo'lgan beqaror raqam diskka
  // yozilardi (band 15b — prerender har safar boshqacha "eski" deb
  // topardi). 800ms har qanday 650ms'gача animatsiyani ehtiyot bilan
  // qamrab oladi.
  await new Promise((res) => w.setTimeout(res, 800));
  injectDateModified(doc, name);

  doc.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]').forEach((s) => s.remove());
  doc.querySelectorAll('[data-prerender="skip"]').forEach((el) => {
    el.innerHTML = '';
    el.setAttribute('hidden', '');
    el.removeAttribute('style');
  });

  doc.documentElement.setAttribute('lang', 'ru');
  doc.documentElement.setAttribute('data-lang', 'ru');
  doc.documentElement.removeAttribute('data-lang-ready');
  absLinks(doc, 'ru');
  injectSeoLinks(doc, name, 'ru');

  const body = doc.body;
  while (body && body.lastChild && body.lastChild.nodeType === 3 && !body.lastChild.data.trim()) {
    body.removeChild(body.lastChild);
  }

  const out = '<!doctype html>\n' + doc.documentElement.outerHTML + '\n';
  dom.window.close();
  return { out, errors };
}

/* Matn tugunlari bo'ylab yuradi (SCRIPT/STYLE ichiga kirmaydi). */
function walkTextNodes(node, fn) {
  var child = node.firstChild;
  while (child) {
    if (child.nodeType === 3) fn(child);
    else if (child.nodeType === 1 && child.tagName !== 'SCRIPT' && child.tagName !== 'STYLE' && child.getAttribute('data-cyr') !== 'skip') {   // data-cyr=skip: brend (logotip) lotincha qoladi
      walkTextNodes(child, fn);
    }
    child = child.nextSibling;
  }
}

/* JSON-LD obyekti ichidagi matn maydonlarini translit qiladi — band 25'da
   ishlatilgan naqshning o'zi (name/text/description/headline, so'ng
   mainEntity/acceptedAnswer/step/itemListElement ichiga rekursiya). */
var JSONLD_TEXT_KEYS = ['name', 'text', 'description', 'headline'];
var JSONLD_RECURSE_KEYS = ['mainEntity', 'acceptedAnswer', 'step', 'itemListElement'];
function translitJsonLd(v) {
  if (typeof v === 'string') return translit(v);
  if (Array.isArray(v)) return v.map(translitJsonLd);
  if (v && typeof v === 'object') {
    var out = {};
    Object.keys(v).forEach(function (k) {
      if (JSONLD_TEXT_KEYS.indexOf(k) > -1 && typeof v[k] === 'string') out[k] = translit(v[k]);
      else if (JSONLD_RECURSE_KEYS.indexOf(k) > -1) out[k] = translitJsonLd(v[k]);
      else out[k] = v[k];
    });
    return out;
  }
  return v;
}

/* Kirill (uz-Cyrl) pilot chiqishining prerender natijasini QAYTARADI
   (yozmaydi). renderOneRu'dan farqli — bu YERDA HECH QANDAY JS ISHGA
   TUSHMAYDI: manba — diskdagi (allaqachon to'liq qurilgan) UZ HTML fayli,
   ustida sof DOM parse-va-o'zgartirish qilinadi. Sabab: sahifaning o'z
   til-chizuvchi skripti (masalan $('langUz').onclick orqali applyLang())
   ishga tushib qolsa, u transliteratsiya qilingan matnni yana lotincha
   holatga QAYTARIB QO'YADI — bu Googlebot kabi JS ishlatuvchi qidiruv
   botlari uchun ko'rinmas bo'lib, butun pilot ishini behuda qiladi. Shu
   sabab BARCHA <script> teglari (JSON ma'lumot bloklaridan tashqari)
   butunlay OLIB TASHLANADI, interaktiv kalkulyator o'rniga lotin
   versiyasiga ishora qiluvchi statik xabar qo'yiladi. */
async function renderOneCyr(name) {
  var raw = rewriteAssetPaths(fs.readFileSync(path.join(ROOT, name), 'utf8'));   // favicon.svg va h.k. /cyr/ da buzilmasin
  var slug = name.replace(/\.html$/, '');
  var latinPath = '/' + (slug === 'index' ? '' : slug);
  var ruPath = '/ru/' + slug;
  var cyrPath = '/cyr/' + slug;

  var dom = new JSDOM(raw, { url: urlFor(name, 'uz') });
  var doc = dom.window.document;

  // 1) ko'rinadigan matn tugunlari
  walkTextNodes(doc.body, function (tn) {
    if (tn.data && /[a-zA-Z]/.test(tn.data)) tn.data = translit(tn.data);
  });

  // 2) <title> va meta teglar (title/description/og:*/twitter:*)
  if (doc.title) doc.title = translit(doc.title);
  [
    'meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]',
    'meta[name="twitter:title"]', 'meta[name="twitter:description"]',
  ].forEach(function (sel) {
    var el = doc.querySelector(sel);
    if (el) el.setAttribute('content', translit(el.getAttribute('content') || ''));
  });

  // 3) JSON-LD matn maydonlari
  doc.querySelectorAll('script[type="application/ld+json"]').forEach(function (s) {
    var data;
    try { data = JSON.parse(s.textContent); } catch (e) { return; }
    s.textContent = JSON.stringify(translitJsonLd(data));
  });

  // 4) UZ/RU uch-tugmali til-almashtirgichni STATIK havolalarga almashtirish
  //    (JS yo'q — bu havolalar shunchaki <a href>, bosilganda haqiqiy
  //    sahifaga o'tadi, KalkiLang'ga hech qanday bog'liqligi yo'q).
  var seg = doc.querySelector('.lang-seg');
  if (seg) {
    seg.innerHTML = '';
    seg.classList.add('lang-seg-3');
    function addSegLink(id, href, label, on) {
      var a = doc.createElement('a');
      a.id = id;
      a.href = href;
      if (on) a.className = 'on';
      a.textContent = label;
      seg.appendChild(a);
    }
    addSegLink('langUz', latinPath + '?lang=uz', 'UZ', false);   // ?lang=uz: ЎЗ tanlovi saqlangan bo'lsa ham lotin ochilsin
    seg.querySelector('#langUz').setAttribute('rel', 'nofollow');
    addSegLink('langCyr', cyrPath, 'ЎЗ', true);
    addSegLink('langRu', ruPath, 'RU', false);
  }

  // 5) interaktiv boshqaruv elementlari (JS yo'q — funksional emas, shuning
  //    uchun ko'rinishda ham o'chirilgan holatda bo'lishi kerak, aks holda
  //    bosilsa hech narsa bo'lmaydigan tugma foydalanuvchini chalkashtiradi)
  var main = doc.querySelector('main');
  if (main) {
    main.querySelectorAll('button, input, select, textarea').forEach(function (el) {
      el.setAttribute('disabled', '');
    });
    var notice = doc.createElement('div');
    notice.id = 'cyrNotice';
    notice.setAttribute('class', 'cyr-notice');
    var a = doc.createElement('a');
    a.href = latinPath + '?lang=cyr';
    a.setAttribute('rel', 'nofollow');
    a.textContent = translit('Interaktiv hisoblash uchun kirill rejimini oching') + ' →';
    notice.appendChild(a);
    main.insertBefore(notice, main.firstChild);
  }

  // 5b) V2 sarlavha: nav.js ishlamaydi (skript yo'q) — mobil menyu CSS-only checkbox'ga almashtiriladi,
  //     chevron tugmalari olib tashlanadi (ochilmalar desktopda :hover/:focus-within, mobilda doim ochiq)
  var burger = doc.querySelector('.sb2-burger');
  if (burger) {
    var chk = doc.createElement('input');
    chk.type = 'checkbox'; chk.id = 'navtoggle'; chk.className = 'sb2-burger nav-chk';
    chk.setAttribute('aria-label', 'Меню'); chk.setAttribute('aria-controls', 'topmenu');
    burger.parentNode.replaceChild(chk, burger);
    doc.querySelectorAll('.tm2-chev').forEach(function (e) { e.remove(); });
  }

  // 6) barcha ijro etiladigan skriptlar olib tashlanadi — JSON ma'lumot
  //    bloklari (application/ld+json, application/json) qoladi.
  doc.querySelectorAll('script').forEach(function (s) {
    var type = s.getAttribute('type') || '';
    if (type === 'application/ld+json' || type === 'application/json') return;
    s.remove();
  });

  // 7) lang/hreflang/canonical
  doc.documentElement.setAttribute('lang', 'uz-Cyrl');
  doc.documentElement.setAttribute('data-lang', 'cyr');
  doc.documentElement.removeAttribute('data-lang-ready');
  fixRelativeLinks(doc, 'cyr');
  injectSeoLinks(doc, name, 'cyr');

  var body = doc.body;
  while (body && body.lastChild && body.lastChild.nodeType === 3 && !body.lastChild.data.trim()) {
    body.removeChild(body.lastChild);
  }

  var out = '<!doctype html>\n' + doc.documentElement.outerHTML + '\n';
  dom.window.close();
  return { out: out, errors: [] };
}

const pages = sitePages;

async function main() {
  const args = process.argv.slice(2);
  const WRITE = args.indexOf('--write') > -1;
  let names = args.filter((a) => a.charAt(0) !== '-');
  if (args.indexOf('--all') > -1) names = pages();
  if (!names.length) {
    console.log('foydalanish: node tools/prerender.js <fayl.html> ... | --all  [--write]');
    return 1;
  }

  let bad = 0, stale = 0;

  // Har element MUSTAQIL: o'zining faylini o'qiydi/render qiladi/yozadi,
  // boshqa elementga hech qanday bog'liqligi yo'q — shuning uchun
  // sahifalar orasida CHUNK tadan parallel bajarish xavfsiz. Faqat
  // konsolga chiqarish shu yerda, natija hisoblangandan keyin — shunda
  // qaysi bo'lakda qanday tugagani muhim emas.
  async function processUz(n) {
    const file = path.join(ROOT, n);
    try {
      const r = await renderOne(n);
      const cur = fs.readFileSync(file, 'utf8');
      const same = cur === r.out;
      if (!same && WRITE) fs.writeFileSync(file, r.out, 'utf8');
      return { n, out: n, len: r.out.length, errors: r.errors, same };
    } catch (e) { return { n, out: n, error: e.message }; }
  }
  const uzResults = await runInChunks(names, CHUNK, processUz);
  for (const r of uzResults) {
    if (r.error) { bad++; console.log('FAIL ' + r.out + ' ' + r.error); continue; }
    if (r.errors.length) bad++;
    if (!r.same) stale++;
    const tag = r.errors.length ? 'ERR ' : (r.same ? 'OK  ' : (WRITE ? 'YOZ ' : 'ESKI'));
    console.log(tag + r.out + ' (' + r.len + ')' + (r.errors.length ? ' ' + JSON.stringify(r.errors.slice(0, 2)) : ''));
  }

  // RU (Variant A): faqat RU_PAGES ro'yxatidagi va shu chaqiriqda so'ralgan
  // sahifalar uchun, natija ru/<nom> fayliga yoziladi. UZ qatori TO'LIQ
  // tugagandan (yuqoridagi await) keyin boshlanadi — renderOneRu manba
  // UZ faylni diskdan o'qiydi, --write bo'lsa yangilangan holatda kerak.
  const ruNames = names.filter((n) => RU_PAGES.indexOf(n) > -1);
  if (ruNames.length) {
    const ruDir = path.join(ROOT, 'ru');
    if (WRITE && !fs.existsSync(ruDir)) fs.mkdirSync(ruDir, { recursive: true });
    async function processRu(n) {
      const outFile = path.join(ruDir, n);
      try {
        const r = await renderOneRu(n);
        const cur = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : null;
        const same = cur === r.out;
        if (!same && WRITE) fs.writeFileSync(outFile, r.out, 'utf8');
        return { n, out: 'ru/' + n, len: r.out.length, errors: r.errors, same };
      } catch (e) { return { n, out: 'ru/' + n, error: e.message }; }
    }
    const ruResults = await runInChunks(ruNames, CHUNK, processRu);
    for (const r of ruResults) {
      if (r.error) { bad++; console.log('FAIL ' + r.out + ' ' + r.error); continue; }
      if (r.errors.length) bad++;
      if (!r.same) stale++;
      const tag = r.errors.length ? 'ERR ' : (r.same ? 'OK  ' : (WRITE ? 'YOZ ' : 'ESKI'));
      console.log(tag + r.out + ' (' + r.len + ')' + (r.errors.length ? ' ' + JSON.stringify(r.errors.slice(0, 2)) : ''));
    }
  }

  // Kirill (uz-Cyrl) pilot: faqat CYR_PAGES ro'yxatidagi va shu chaqiriqda
  // so'ralgan sahifalar uchun, natija cyr/<nom> fayliga yoziladi. RU
  // qatoridan KEYIN ishlaydi — --write bo'lsa, manba UZ fayl allaqachon
  // yangilangan bo'ladi (renderOneRu ham xuddi shu tartibga tayanadi).
  const cyrNames = names.filter((n) => CYR_PAGES.indexOf(n) > -1);
  if (cyrNames.length) {
    const cyrDir = path.join(ROOT, 'cyr');
    if (WRITE && !fs.existsSync(cyrDir)) fs.mkdirSync(cyrDir, { recursive: true });
    async function processCyr(n) {
      const outFile = path.join(cyrDir, n);
      try {
        const r = await renderOneCyr(n);
        const cur = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : null;
        const same = cur === r.out;
        if (!same && WRITE) fs.writeFileSync(outFile, r.out, 'utf8');
        return { n, out: 'cyr/' + n, len: r.out.length, errors: r.errors, same };
      } catch (e) { return { n, out: 'cyr/' + n, error: e.message }; }
    }
    const cyrResults = await runInChunks(cyrNames, CHUNK, processCyr);
    for (const r of cyrResults) {
      if (r.error) { bad++; console.log('FAIL ' + r.out + ' ' + r.error); continue; }
      if (r.errors.length) bad++;
      if (!r.same) stale++;
      const tag = r.errors.length ? 'ERR ' : (r.same ? 'OK  ' : (WRITE ? 'YOZ ' : 'ESKI'));
      console.log(tag + r.out + ' (' + r.len + ')' + (r.errors.length ? ' ' + JSON.stringify(r.errors.slice(0, 2)) : ''));
    }
  }

  if (!WRITE && stale) {
    console.log('\n' + stale + ' fayl prerender natijasidan farq qiladi — npm run ship');
  }
  return (bad || (!WRITE && stale)) ? 1 : 0;
}

if (require.main === module) {
  main().then((code) => process.exit(code)).catch((e) => { console.error(e); process.exit(1); });
}

module.exports = { renderOne, renderOneRu, renderOneCyr, pages, RU_PAGES, CYR_PAGES, urlFor };

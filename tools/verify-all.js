/* kalki.uz — yakuniy tekshiruv.
 *
 * HECH NARSA YOZMAYDI. Bu shunchaki xushmuomalalik emas: ilgari 6-band
 * yiqilgach 7-band sw-version.js ni yozish rejimida chaqirib faylni
 * tuzatib qo'ygan va ikkinchi yugurishda "hammasi OK" chiqargan — ya'ni
 * tekshiruv o'z natijasini yashirgan. O'z natijasini yashiradigan tekshiruv
 * tekshiruv emas. Buni band 16 ning o'zi ham sinab ko'radi.
 *
 *   node tools/verify-all.js          # hammasi
 *   node tools/verify-all.js --fast   # prerender barqarorligisiz (tez)
 *
 * --check eski nom sifatida qabul qilinadi, standart holat bilan bir xil.
 * Chiqish kodi 0 — hammasi joyida, 1 — muammo bor.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { load, loadHtml, sitePages, SPECIAL_PAGES } = require('./render');
const { RU_PAGES, CYR_PAGES } = require('./prerender');
const KF_PROKSI = require('./kalkifit-proksi.cjs');
const { DEFAULT_ABBR } = require('./translit');

const ROOT = path.resolve(__dirname, '..');
const FAST = process.argv.indexOf('--fast') > -1;
/* bo'laklash (tools/testlar.js, TEST_BOLAK=i/n): bandlar mustaqil; render keshini baham ko'radigan 3/13/22 — bitta «render» bo'limi.
   «24. tools/ hech nima yozmadi» HAR bo'lakda yuradi (o'z bo'lagidagi tool chaqiruvlari repoga yozmaganini tekshiradi).
   VAQT — bandlar vaqti (soniya, oxirgi o'lchov: hisobot oxiridagi «bo'limlar vaqti» qatori). */
const VAQT = { '44': 1, '1': 1, '2': 1, 'render': 1, '4': 1, '5': 1, '6': 1, '7': 1, '8': 1, '9': 1, '10': 1, '11': 1, '12': 1, '21': 1, 'ctr': 1, '25': 1, '26': 1, '27': 1, '28': 1, '29': 1, '30': 1, '31': 1, '32': 1, '34': 1, '35': 1, '36': 1, '37': 1, '38': 1, '39': 1, '40': 1 };
const B = require('./bolak.cjs').bolim(VAQT);
const LAT = /[a-zA-Z]/, CYR = /[Ѐ-ӿ]/;

const results = [];
const add = (okv, name, extra, warn) => results.push({ ok: !!okv, name, extra: extra || '', warn: !!warn });   // warn=true: yiqilsa OGOHLANTIRISH (chiqish kodiga ta'sir qilmaydi)

/* Repo holatining barmoq izi — band 16 shu bilan "hech nima yozilmadi" ni
   isbotlaydi. .git va node_modules hisobga olinmaydi. */
function fingerprint() {
  const out = {};
  const walk = (dir, rel) => {
    for (const name of fs.readdirSync(dir).sort()) {
      if (name === '.git' || name === 'node_modules') continue;
      const full = path.join(dir, name);
      const st = fs.statSync(full);
      if (st.isDirectory()) { walk(full, rel + name + '/'); continue; }
      out[rel + name] = crypto.createHash('sha1').update(fs.readFileSync(full)).digest('hex');
    }
  };
  walk(ROOT, '');
  return out;
}
function fpDiff(a, b) {
  const changed = [];
  Object.keys(b).forEach((k) => { if (a[k] !== b[k]) changed.push(a[k] ? k : k + ' (yangi)'); });
  Object.keys(a).forEach((k) => { if (!(k in b)) changed.push(k + ' (o\'chdi)'); });
  return changed;
}

const pages = sitePages;
function runTool(args) {
  try {
    const out = execFileSync(process.execPath, args.map((a) => (a.endsWith('.js') ? path.join(__dirname, a) : a)),
      { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { code: 0, out };
  } catch (e) {
    return { code: e.status == null ? 1 : e.status, out: String(e.stdout || '') + String(e.stderr || '') };
  }
}

(async () => {
  const list = pages();
  const fpBefore = fingerprint();

  /* ---------- 1. Matn tozaligi ---------- */
  if (B('1')) {
    const esc = [], mixed = [];
    // Matn tozaligi SPECIAL_PAGES ga ham tegishli: ular ham foydalanuvchiga
    // ko'rinadi, faqat sayt navigatsiyasidan tashqarida turadi.
    for (const f of list.concat(SPECIAL_PAGES)) {
      const p = path.join(ROOT, f);
      if (!fs.existsSync(p)) continue;
      const src = fs.readFileSync(p, 'utf8');
      if ((src.match(/\\u[0-9a-fA-F]{4}/g) || []).length) esc.push(f);
      const words = src.match(/[\p{L}’']{2,}/gu) || [];
      const bad = [...new Set(words.filter((w) => LAT.test(w) && CYR.test(w)))];
      if (bad.length) mixed.push(f + ': ' + bad.slice(0, 4).join(' '));
    }
    // cyr/<f>: KIRILL pilot sahifalar — bu yerda "aralash alifbo" boshqacha
    // ma'no anglatadi. Band 2 yuqorida FAQAT lotin sahifalarni tekshiradi
    // (list — sitePages(), ildizdagi .html'lar, cyr/ ichiga kirmaydi), shu
    // sababli o'sha tsikl cyr sahifalarga tegmaydi va ularda hech qachon
    // yolg'on-musbat bermaydi. Lekin translit qisqartmalarni (masalan
    // "MHTEKM") ataylab lotincha qoldiradi — o'zbek tilida qo'shimcha
    // to'g'ridan-to'g'ri ularga yopishadi ("MHTEKMning" -> "MHTEKMнинг"),
    // bu ATAYLAB aralash so'z, xato emas. Shu sabab cyr sahifalar uchun
    // ALOHIDA, qisqartmani hisobga oluvchi tekshiruv qilinadi — aks holda
    // pastdagi umumiy tekshiruv (band 2ning o'zi kabi) ularni noto'g'ri
    // "xato" deb belgilardi.
    function isAllowedCyrMixed(word) {
      for (const a of DEFAULT_ABBR) {
        if (word.indexOf(a) === 0 && !LAT.test(word.slice(a.length))) return true;
      }
      return false;
    }
    const cyrMixed = [];
    for (const f of CYR_PAGES) {
      const p = path.join(ROOT, 'cyr', f);
      if (!fs.existsSync(p)) continue;
      const src = fs.readFileSync(p, 'utf8');
      const words = src.match(/[\p{L}’']{2,}/gu) || [];
      const bad = [...new Set(words.filter((w) => LAT.test(w) && CYR.test(w) && !isAllowedCyrMixed(w)))];
      if (bad.length) cyrMixed.push('cyr/' + f + ': ' + bad.slice(0, 4).join(' '));
    }

    add(!esc.length, '1. 0 ta buzuq \\uXXXX escape', esc.join(', '));
    add(!mixed.length, '2. 0 ta aralash alifboli so\'z', mixed.join(' | '));
    add(!cyrMixed.length, '2b. cyr/ sahifalarda kutilmagan aralash alifboli so\'z yo\'q (qisqartma istisno)',
      cyrMixed.join(' | '));
  }

  /* ---------- 2. GA teglari, h1, footer ---------- */
  if (B('2')) {
    const ga = [], noFoot = [];
    for (const f of list) {
      const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      if ((src.match(/googletagmanager/g) || []).length) ga.push(f + ' (gtag)');
      if ((src.match(/src="ga\.js"/g) || []).length > 1) ga.push(f + ' (ga.js x2)');
      if (!src.includes('id="legal-links"')) noFoot.push(f);
    }
    add(!ga.length, '3. dublikat GA tegi yo\'q', ga.join(', '));
    add(!noFoot.length, '4. barcha sahifada footer bloki (' + list.length + ')', noFoot.join(', '));
  }

  /* ---------- Umumiy render keshi (band 5, 20, 22 uchun) ----------
     2026-09'da qo'shildi (ship optimizatsiyasi). Bu uchta band bir xil
     sahifalarni (UZ va/yoki ru/<f>) MUSTAQIL ravishda 3 marta qayta
     render qilardi — har biri ~950ms kutish bilan, 76-70 sahifa uchun
     bu yolg'iz shu uchta bandda ~3-4 daqiqa edi. Ularning HAMMASI
     content'ni O'QIYDI (h1, footer matni, JS-keyingi til) — hech biri
     natijani diskdagi holat bilan solishtirmaydi va hech biri "qayta
     render qilib bir xil chiqishini isbotlash"ga tayanmaydi — shuning
     uchun bitta render natijasini xavfsiz baham ko'rishlari mumkin.

     MUHIM CHEGARA: bu kesh band 10 (Prerender barqarorligi — pastda,
     "prerender-twice.js" va "prerender.js --all" ni ALOHIDA chaqiradi)
     UCHUN ISHLATILMAYDI VA ISHLATILMASLIGI SHART. O'sha bandning butun
     maqsadi — mustaqil ravishda QAYTA HISOBLAB, natija bayt-bayt bir
     xil chiqishini va diskdagi holatga mosligini ISBOTLASH. Agar u shu
     keshdan o'qisa, u hech narsani tekshirmagan, faqat o'zi bilan
     o'zini solishtirgan bo'lardi — bu tekshiruvni butunlay o'ldiradi. */
  const renderCache = new Map();
  async function getUzRender(f) {
    const key = 'uz:' + f;
    if (!renderCache.has(key)) renderCache.set(key, await load(path.join(ROOT, f), { shims: true }));
    return renderCache.get(key);
  }
  async function getRuRender(f) {
    const key = 'ru:' + f;
    if (!renderCache.has(key)) {
      renderCache.set(key, await loadHtml(fs.readFileSync(path.join(ROOT, 'ru', f), 'utf8'), 'ru/' + f, { shims: true }));
    }
    return renderCache.get(key);
  }

  /* ---------- 3. Bo'sh h1 (render qilingan holatda) ---------- */
  if (B('render')) {
    const bad = [];
    for (const f of list) {
      const { dom } = await getUzRender(f);
      const hs = [...dom.window.document.querySelectorAll('h1')];
      if (!hs.length || hs.some((h) => !(h.textContent || '').trim())) bad.push(f);
    }
    add(!bad.length, '5. bo\'sh h1 yo\'q (' + list.length + ' sahifa render qilindi)', bad.join(', '));
  }

  /* ---------- 4. sw.js ---------- */
  if (B('4')) {
    const r = runTool(['verify-sw.js']);
    const fails = (r.out.match(/^FAIL .*/gm) || []);
    add(r.code === 0, '6. sw.js statik tahlili', fails.join(' | '));
  }

  /* ---------- 5. sw versiyasi avtomatik va barqaror ---------- */
  if (B('5')) {
    const before = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    const r1 = runTool(['sw-version.js']);
    const r2 = runTool(['sw-version.js']);
    const after = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    add(r1.code === 0 && r2.code === 0 && before === after,
      '7. sw versiyasi assets bilan mos va barqaror (hash)',
      before !== after ? 'tekshiruv faylni o\'zgartirdi' : (r1.code ? 'npm run ship kerak' : ''));
  }

  /* ---------- 6. Hamkorlar ---------- */
  if (B('6')) {
    const r = runTool(['check-partners.js', '--no-net']);
    const errs = (r.out.match(/^   !! .*/gm) || []).map((x) => x.trim());
    add(r.code === 0, '8. check-partners (fallback qamrovi, note_verified, zakot taqiqi)', errs.join(' | '));
  }

  /* ---------- 7. og:image ---------- */
  if (B('7')) {
    const ogDir = path.join(ROOT, 'assets', 'og');
    const imgs = fs.existsSync(ogDir) ? fs.readdirSync(ogDir).filter((f) => f.endsWith('.png')) : [];
    const big = imgs.filter((f) => fs.statSync(path.join(ogDir, f)).size > 300 * 1024);
    add(imgs.length >= list.length && !big.length,
      '9. og:image ' + imgs.length + ' ta, hammasi 300 KB ichida', big.join(', '));

    const noOg = list.filter((f) => {
      const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
      return !/property="og:image" content="https:\/\/kalki\.uz\/assets\/og\/[^"]+\?v=\d+"/.test(s);
    });
    add(!noOg.length, '10. og:image absolyut URL va versiya parametri bilan', noOg.join(', '));
  }

  /* ---------- 8. Hamkor bloki: prerenderda muzlamagan ---------- */
  if (B('8')) {
    const bad = [];
    for (const f of list) {
      const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
      if (!s.includes('data-prerender="skip"')) continue;
      if (/data-pt="/.test(s) || /utm_source=kalki\.uz/.test(s)) bad.push(f);
    }
    add(!bad.length, '11. diskdagi HTML\'da hamkor havolasi yo\'q', bad.join(', '));
  }

  /* ---------- 9. "Oylik ko'rsatkichlar" bloki hamkorlik sahifasidan olib tashlangan ----------
     Raqamlar (METRICS ma'lumoti) hamkorlik.html ichida saqlanadi — faqat sahifada ko'rsatilmaydi. */
  if (B('9')) {
    const orig = fs.readFileSync(path.join(ROOT, 'hamkorlik.html'), 'utf8'), ru = fs.readFileSync(path.join(ROOT, 'ru/hamkorlik.html'), 'utf8');
    const { dom: d1 } = await loadHtml(orig, 'hamkorlik.html', { shims: true });
    add(!d1.window.document.querySelector('.stat-box') && !d1.window.document.querySelector('#metricsSlot'), '12. "Oylik ko\'rsatkichlar" bloki sahifada yo\'q (UZ)');
    d1.window.close();
    const { dom: d2 } = await loadHtml(ru, 'hamkorlik.html', { shims: true });
    add(!d2.window.document.querySelector('.stat-box') && !d2.window.document.querySelector('#metricsSlot'), '13. "Ежемесячные показатели" блока на странице нет (RU)');
    d2.window.close();
    const left = [orig, ru].filter((h) => /Oylik ko.rsatkichlar|Ежемесячные показатели|С ежемесячными показателями/.test(h)).length;
    add(left === 0 && /var METRICS = \{/.test(orig), '14. blok matni (UZ/RU, meta, lug\'at) qolmagan; METRICS ma\'lumoti o\'chirilmagan', left ? left + ' fayl' : '');
  }

  /* ---------- 10. Prerender barqarorligi va diskdagi holat ---------- */
  if (!B('10')) { /* boshqa bo'lakda */ } else if (!FAST) {
    const r = runTool(['prerender-twice.js', '--all']);
    add(r.code === 0 && /barqaror/.test(r.out), '15. prerender ikki yugurishda bayt-bayt bir xil',
      (r.out.match(/^FARQ .*/gm) || []).join(' | '));

    const p = runTool(['prerender.js', '--all']);
    add(p.code === 0, '15b. diskdagi HTML prerender natijasiga mos',
      (p.out.match(/^ESKI .*/gm) || []).map((x) => x.slice(5).split(' ')[0]).join(', '));
  } else {
    results.push({ ok: true, name: '15. prerender barqarorligi (--fast: o\'tkazildi)', extra: '' });
    results.push({ ok: true, name: '15b. diskdagi HTML prerenderga mos (--fast: o\'tkazildi)', extra: '' });
  }

  /* ---------- 11. og teglari va rasmlari ---------- */
  if (B('11')) {
    const t = runTool(['og-tags.js']);
    add(t.code === 0, '16. og teglari sahifalarda dolzarb', (t.out.match(/eskirgan: [1-9]\d*/) || [''])[0]);
    const i = runTool(['og-images.js']);
    add(i.code === 0, '17. og rasmlari dolzarb va 300 KB ichida',
      (i.out.match(/^.*(eskirgan|katta).*$/gm) || []).join(' | '));
  }

  /* ---------- 12. Sarlavha (header) kanonik variant bilan bir xil ----------
     tools/site-chrome.js kanonik #topmenu, #sitebar va footer'ni bitta
     manbadan yozadi. Bu band uni --check rejimida (yozmasdan) qayta
     ishga tushiradi: har qanday sahifa kanonikdan farq qilsa — masalan
     birov qo'lda header'ga tegib qo'ysa — shu yerda ushlanadi. Aynan shu
     naqsh (og-tags.js) allaqachon 16-bandda ishlatilgan. */
  if (B('12')) {
    const r = runTool(['site-chrome.js']);
    add(r.code === 0, '19. barcha sahifada sarlavha kanonik variant bilan bir xil',
      (r.out.match(/^ESKI .*/gm) || []).concat(r.out.match(/^  .*/gm) || []).slice(0, 6).join(' | '));
  }

  /* ---------- 13. RU rejimda tarjimasiz qolgan matn yo'q ----------
     Umumiy naqsh: data-lf-uz / data-lf-ru (footer-lang.js). RU tanlangach
     har bir shunday elementning matni AYNAN data-lf-ru qiymatiga teng
     bo'lishi, UZ tanlangach esa data-lf-uz ga teng bo'lishi kerak.
     Bitta elementning ham eskirib qolishi footerda "Maqolalar" kabi
     o'zbekcha so'z RU sahifada turib qolishiga olib kelardi. */
  if (B.yana('render')) {
    const bad = [];
    for (const f of list) {
      // RU_PAGES'dagi sahifalarda til-tugma endi joyida bosmaydi, /ru/...ga
      // navigatsiya qiladi (Variant A) — RU holati allaqachon ru/<f> fayliga
      // build vaqtida yozilgan, shuni to'g'ridan-to'g'ri tekshiramiz.
      const ruMigrated = RU_PAGES.indexOf(f) > -1;
      // ru/<f> haqiqiy joylashuvi 'ru/'+f — load() esa path.basename() ishlatib
      // buni yo'qotib qo'yardi, natijada lang.js location.pathname'ni UZ deb
      // o'ylab, markHtml('uz') orqali RU holatini o'zi qaytarib qo'yardi
      // (production'da haqiqiy /ru/... manzilda bu muammo yo'q).
      const { dom } = ruMigrated ? await getRuRender(f) : await getUzRender(f);
      const w = dom.window, d = w.document;
      const els = [...d.querySelectorAll('[data-lf-uz]')];
      if (els.length) {
        if (!ruMigrated) {
          const wait = (ms) => new Promise((res) => w.setTimeout(res, ms));
          const ru = d.getElementById('langRu');
          if (ru) { ru.click(); await wait(500); }
        }
        els.forEach((e) => {
          const want = e.getAttribute('data-lf-ru');
          if (want && e.textContent.trim() !== want.trim()) bad.push(f + ': "' + e.textContent.trim().slice(0, 24) + '"');
        });
      }
    }
    add(!bad.length, '20. RU rejimda footer/legal matni tarjima qilingan (' + list.length + ' sahifa)',
      bad.slice(0, 6).join(' | '));
  }

  /* ---------- 21. RU_PAGES: canonical/hreflang/data-ru-page izchilligi ----------
     Variant A migratsiyasi (/ru/... alohida URL). Har bir RU_PAGES a'zosi
     uchun: (a) ru/<f> fayli diskda mavjud, (b) uz manbada va ru chiqishida
     hreflang(uz/ru/x-default) va data-ru-page="1" bor, (c) ru chiqishida
     canonical/og:url /ru/... ga, uz manbada o'ziga ishora qiladi.
     CYR_PAGES a'zolari (kirill pilot) BU YERDA "hreflang=uz" tekshiruvidan
     chetlanadi — ular oddiy "uz" o'rniga aniqroq "uz-Latn" tegini oladi
     (uz-Cyrl juftligi bilan birga, band 28'da to'liq tekshiriladi). Qolgan
     tekshiruvlar (data-ru-page, ru lang, hreflang=ru/x-default, canonical)
     ular uchun ham to'g'ri qoladi, shu sababli chetlanmaydi. */
  if (B('21')) {
    const bad = [];
    for (const f of RU_PAGES) {
      const ruFile = path.join(ROOT, 'ru', f);
      if (KF_PROKSI.proksida('/' + f.replace(/\.html$/, ''))) continue;          // KalkiFit — alohida repo, proksi orqali
      if (!fs.existsSync(ruFile)) { bad.push(f + ': ru/' + f + ' yo\'q'); continue; }
      const uzHtml = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const ruHtml = fs.readFileSync(ruFile, 'utf8');
      const slug = f.replace(/\.html$/, '') === 'index' ? '' : f.replace(/\.html$/, '');
      const uzUrl = 'https://kalki.uz/' + slug;
      const ruUrl = 'https://kalki.uz/ru/' + slug;
      const isCyr = CYR_PAGES.indexOf(f) > -1;
      if (!uzHtml.includes('data-ru-page="1"')) bad.push(f + ': uz manbada data-ru-page yo\'q');
      if (!ruHtml.includes('data-ru-page="1"')) bad.push(f + ': ru chiqishida data-ru-page yo\'q');
      if (!ruHtml.includes('lang="ru"')) bad.push(f + ': ru chiqishida <html lang="ru"> yo\'q');
      [uzHtml, ruHtml].forEach((h, i) => {
        const tag = i === 0 ? 'uz' : 'ru';
        const hreflangs = isCyr
          ? ['hreflang="ru"', 'hreflang="x-default"']
          : ['hreflang="uz"', 'hreflang="ru"', 'hreflang="x-default"'];
        hreflangs.forEach((hl) => {
          if (!h.includes(hl)) bad.push(f + ' (' + tag + '): ' + hl + ' yo\'q');
        });
      });
      if (!ruHtml.includes('href="' + ruUrl + '"')) bad.push(f + ': ru canonical /ru/... ga emas');
      if (!uzHtml.includes('href="' + uzUrl + '"')) bad.push(f + ': uz canonical o\'ziga emas');
    }
    add(!bad.length, '21. RU_PAGES: canonical/hreflang/data-ru-page izchilligi (' + RU_PAGES.length + ' sahifa)',
      bad.slice(0, 10).join(' | '));
  }

  /* ---------- 22. RU sahifada JS ishga tushgandan keyin ham asosiy
     kontent rus tilida qoladi ----------
     2026-08'da topilgan bug: har sahifaning o'z inline skripti
     `var lang='uz'` deb qattiq yozilgan edi (yoki assets/docgen.js'dagi
     umumiy KD.page() shunday edi) — prerender /ru/... faylga to'g'ri
     lang="ru" yozib qo'ysa ham, sahifa brauzerda qayta ishga tushganda
     bu skript document.documentElement.lang'ni "uz"ga qaytarib, asosiy
     kontentni o'zbekchaga almashtirib qo'yardi. Band 20 buni ushlamadi,
     chunki u FAQAT footer'dagi [data-lf-uz] elementlarni tekshiradi
     (alohida footer-lang.js orqali boshqariladi, sahifaning o'z tilini
     boshqaruvchi asosiy skriptdan mustaqil) — shu sabab bug 4 hafta
     davomida sezilmay qoldi. Bu band esa JS to'liq ishga tushgandan
     keyingi holatni ikki yo'l bilan tekshiradi: (a) <html lang> ru'da
     qolganmi, (b) <h1>/<main>dagi matnda kamida bitta kirill harfi bormi
     (o'zbekcha lotin yozuvida kirill umuman bo'lmaydi). */
  if (B.yana('render')) {
    const bad = [];
    for (const f of RU_PAGES) {
      const ruFile = path.join(ROOT, 'ru', f);
      if (!fs.existsSync(ruFile)) continue; // band 21 buni allaqachon ushlaydi
      const { dom } = await getRuRender(f);
      const w = dom.window, d = w.document;
      if (d.documentElement.lang !== 'ru') {
        bad.push(f + ': JSdan keyin <html lang> = "' + d.documentElement.lang + '"');
      } else {
        const sampleEl = d.querySelector('h1') || d.querySelector('main');
        const sample = (sampleEl && sampleEl.textContent || '').trim();
        if (sample && !CYR.test(sample)) {
          bad.push(f + ': asosiy matnda kirill yo\'q — "' + sample.slice(0, 30) + '"');
        }
      }
    }
    add(!bad.length, '22. RU sahifada JS ishga tushgandan keyin ham asosiy kontent rus tilida (' + RU_PAGES.length + ' sahifa)',
      bad.slice(0, 8).join(' | '));
  }

  // renderCache'ning oxirgi iste'molchisi shu yerda tugadi -- barcha
  // ochiq jsdom oynalarini yopamiz (xotira sizib chiqmasin).
  for (const { dom } of renderCache.values()) dom.window.close();
  renderCache.clear();

  /* ---------- CTR: title/description uzunligi va noyobligi ----------
     2026-08 CTR ishidan keyingi doimiy band. Google 50-65 belgidan
     uzun title'ni "…" bilan kesadi, description 120-165 oralig'ida eng
     yaxshi ko'rinadi. Takrorlanuvchi title/description ikkita sahifani
     qidiruv natijasida bir-biridan ajratib bo'lmay qoladi — Google
     ko'pincha ulardan birini indeksdan chetlab qo'yadi. index.html
     brend bosh sahifa sifatida chegaradan ozroq chiqishi mumkin, shu
     sabab uzunlik tekshiruvidan chetlanadi (lekin noyoblikka kiradi). */
  if (B('ctr')) {
    const bad = [];
    const titles = new Map(), descs = new Map();
    for (const f of list) {
      const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const tm = html.match(/<title>([^<]*)<\/title>/);
      const dm = html.match(/<meta name="description" content="([^"]*)"/);
      if (!tm || !dm) { bad.push(f + ': title/description topilmadi'); continue; }
      const t = tm[1], d = dm[1];
      if (f !== 'index.html') {
        if (t.length < 30 || t.length > 65) bad.push(f + ': title ' + t.length + ' belgi');
        if (d.length < 120 || d.length > 165) bad.push(f + ': description ' + d.length + ' belgi');
      }
      if (titles.has(t)) bad.push(f + ': title takror (' + titles.get(t) + ' bilan)'); else titles.set(t, f);
      if (descs.has(d)) bad.push(f + ': description takror (' + descs.get(d) + ' bilan)'); else descs.set(d, f);
    }
    add(!bad.length, '23. title/description uzunligi va noyobligi (' + list.length + ' sahifa)',
      bad.slice(0, 8).join(' | '));
  }

  /* ---------- 14. tools/ hech nima yozmadi ----------
     Yuqoridagi bandlarning HAMMASI shu oynada bajarildi: prerender,
     prerender-twice, sw-version, og-tags, og-images, check-partners,
     verify-sw va hamkorlik.html METRICS holatlari. Agar ulardan biri
     bayroqsiz holda diskka tegsa — shu yerda ko'rinadi. */
  {
    const changed = fpDiff(fpBefore, fingerprint());
    add(changed.length === 0, '24. bayroqsiz chaqirilgan tools/ skriptlari hech nima yozmadi',
      changed.slice(0, 8).join(', '));
  }

  /* ---------- 25. RU sahifada UZ matn qoldig'i (title/meta/JSON-LD/statik blok) ----------
     2026-08'da topilgan bug: bir nechta sahifaning applyLang()'i title/meta
     description'ni yangilasa ham, og:title/twitter:title'ni yangilamasdi
     (deyarli sayt bo'ylab, 63/64 sahifa) — bundan tashqari bir nechta
     sahifada document.title umuman yangilanmasdi, ba'zi sahifalarda esa
     ko'rinadigan kontent (seoBlock, FAQ JSON-LD, related havolalar) UZ
     holicha qolib ketardi. Band 20/22 buni ushlamaydi, chunki ular faqat
     asosiy kontent/footer'ni tekshiradi, meta teglar va JSON-LD'ni emas.
     Bu band JS ijro etmasdan (band 22'dan farqli — bu yerga JS shart emas,
     chunki tekshirilayotgan qiymatlar allaqachon prerender vaqtida diskka
     yozilgan) statik HTML'ni o'qiydi va RU sahifadagi title/meta/JSON-LD/
     seoBlock/faqBlock/related/articleLink matnlarida kamida bitta kirill
     harfi bor-yo'qligini tekshiradi — agar yo'q bo'lsa va matn UZ-safe
     ro'yxatidan (brend nomi, PDF/Word/Excel, raqamlar) tashqari bo'lsa,
     bu UZ matn qoldig'i hisoblanadi. */
  if (B('25')) {
    const { JSDOM: JSDOM25 } = require('jsdom');
    function isUzSafe(s) {
      if (!s) return true;
      const stripped = s
        .replace(/Kalki\.uz/gi, '')
        .replace(/\bPDF\b/gi, '')
        .replace(/\bWord\b/gi, '')
        .replace(/\bExcel\b/gi, '')
        .replace(/\bNSBU\s*№?\s*\d*/gi, '')
        .replace(/\bUZS\b/gi, '')
        .replace(/[0-9\s.,%\-–—:;()«»"'/№+@]/g, '');
      return stripped.trim().length === 0;
    }
    function textNoEmoji(s) {
      return String(s || '').replace(/\p{Extended_Pictographic}/gu, '').replace(/→/g, '').trim();
    }
    const bad = [];
    for (const f of RU_PAGES) {
      const ruFile = path.join(ROOT, 'ru', f);
      if (!fs.existsSync(ruFile)) continue; // band 21 buni allaqachon ushlaydi
      const doc = new JSDOM25(fs.readFileSync(ruFile, 'utf8')).window.document;
      const found = [];
      function check(label, text) {
        if (text == null) return;
        text = String(text).trim();
        if (!text) return;
        if (!CYR.test(text) && !isUzSafe(text)) found.push(label + ': "' + text.slice(0, 50) + '"');
      }
      check('title', doc.title);
      ['description', 'og:title', 'og:description', 'twitter:title', 'twitter:description'].forEach((k) => {
        const sel = k.indexOf('og:') === 0 ? 'meta[property="' + k + '"]' : 'meta[name="' + k + '"]';
        const m = doc.querySelector(sel);
        check('meta[' + k + ']', m && m.getAttribute('content'));
      });
      doc.querySelectorAll('script[type="application/ld+json"]').forEach((sc) => {
        let data;
        try { data = JSON.parse(sc.textContent); } catch (e) { return; }
        const id = sc.id || data['@type'] || 'ld+json';
        (function walk(obj, pfx) {
          if (obj == null) return;
          if (typeof obj === 'string') { check(pfx, obj); return; }
          if (Array.isArray(obj)) { obj.forEach((v, i) => walk(v, pfx + '[' + i + ']')); return; }
          if (typeof obj === 'object') {
            for (const k of ['name', 'text', 'description', 'headline']) if (obj[k] != null) check(pfx + '.' + k, obj[k]);
            if (obj.mainEntity) walk(obj.mainEntity, pfx + '.mainEntity');
            if (obj.acceptedAnswer) walk(obj.acceptedAnswer, pfx + '.acceptedAnswer');
            if (obj.step) walk(obj.step, pfx + '.step');
            if (obj.itemListElement) walk(obj.itemListElement, pfx + '.itemListElement');
          }
        })(data, id);
      });
      const ab = doc.querySelector('.ab-text');
      check('answerbox', ab && ab.textContent);
      ['seoBlock', 'faqBlock'].forEach((id) => {
        const el = doc.getElementById(id);
        if (!el) return;
        el.querySelectorAll('h2, p').forEach((n, i) => check(id + '[' + i + ']', n.textContent));
      });
      ['related', 'articleLink'].forEach((id) => {
        const el = doc.getElementById(id);
        if (!el) return;
        el.querySelectorAll('a').forEach((a, i) => check(id + ' a[' + i + ']', textNoEmoji(a.textContent)));
      });
      if (found.length) bad.push(f + ' — ' + found.slice(0, 3).join(', '));
    }
    add(!bad.length, '25. RU sahifada UZ matn qoldig\'i yo\'q (title/meta/JSON-LD/statik blok, ' + RU_PAGES.length + ' sahifa)',
      bad.slice(0, 6).join(' | '));
  }

  /* ---------- 26. sitemap.xml to'liqligi (UZ va RU juftlari) ----------
     2026-08'da topilgan: sitemap.xml qo'lda saqlanadi (avtomatik
     generator yo'q — bu bilib turilgan holat, FAZA 4 alohida band
     sifatida qoldirilgan), va vaqt o'tishi bilan 14 ta RU sahifa
     (asosan yangiroq "namunasi" hujjatlari va statik sahifalar)
     sitemap'ga qo'shilishni unutib qolgan edi. Bu band har bir joriy
     UZ sahifa (sitePages()) va har bir RU_PAGES a'zosining RU jufti
     sitemap.xml'da <loc> sifatida bor-yo'qligini tekshiradi. */
  if (B('26')) {
    const sitemapPath = path.join(ROOT, 'sitemap.xml');
    const sm = fs.readFileSync(sitemapPath, 'utf8');
    const urls = new Set([...sm.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]));
    const bad = [];
    for (const f of pages()) {
      const slug = f.replace(/\.html$/, '') === 'index' ? '' : f.replace(/\.html$/, '');
      if (!urls.has('https://kalki.uz/' + slug)) bad.push('uz: ' + f);
    }
    for (const f of RU_PAGES) {
      const slug = f.replace(/\.html$/, '') === 'index' ? '' : f.replace(/\.html$/, '');
      if (!urls.has('https://kalki.uz/ru/' + slug)) bad.push('ru: ' + f);
    }
    for (const f of CYR_PAGES) {
      const slug = f.replace(/\.html$/, '');
      if (!urls.has('https://kalki.uz/cyr/' + slug)) bad.push('cyr: ' + f);
    }
    add(!bad.length, '26. sitemap.xml to\'liqligi (UZ, RU va kirill pilot juftlari)',
      bad.slice(0, 8).join(', '));
  }

  /* ---------- 27. ijara-stavkalari.json: baza x koeff = manba stavka ----------
     2026-09'da qo'shildi (ijara-stavkalari.html uchun). Foydalanuvchi
     talabi: keyingi yillarda hokimiyat qarorlari yangilanganda, agar
     "yakuniy stavka = bazaviy stavka x koeffitsient" formulasi buzilsa
     (masalan hisoblash usuli o'zgarsa), bu jimgina noto'g'ri raqam
     ko'rsatishning oldini olish uchun shu yerda ushlanadi. Tolerantlik
     5.5 so'm — manba ba'zi hududlarda "ming so'm"da 2 xonagacha
     yaxlitlangan (masalan Toshkent viloyati jadvali), aniq ko'paytma
     shundan bir necha so'm farq qiladi — bu xato emas, manbaning o'z
     yaxlitlashi. manba_turar_stavka/manba_noturar_stavka null bo'lgan
     qatorlar (manba faqat koeffitsient bergan, yakuniy qiymat bermagan)
     o'tkazib yuboriladi — solishtiradigan narsa yo'q. */
  if (B('27')) {
    const ijaraPath = path.join(ROOT, 'data', 'ijara-stavkalari.json');
    const bad = [];
    if (!fs.existsSync(ijaraPath)) {
      add(false, '27. ijara-stavkalari.json: baza x koeff = manba stavka', 'fayl topilmadi');
    } else {
      const data = JSON.parse(fs.readFileSync(ijaraPath, 'utf8'));
      const TOL = 5.5;
      const check = (label, calc, manba) => {
        if (manba == null) return;
        if (Math.abs(calc - manba) > TOL) bad.push(label + ': hisob=' + calc + ' manba=' + manba);
      };
      for (const h of data.hududlar || []) {
        if (h.tur === 'toshkent_shahar') {
          const b = data.baza_stavka.toshkent_shahar;
          for (const z of h.zonalar || []) {
            check(h.id + '/zona' + z.zona + '/turar', Math.round(b.turar * z.turar_koeff * 100) / 100, z.manba_turar_stavka);
            for (const k of Object.keys(z.noturar_koeff || {})) {
              check(h.id + '/zona' + z.zona + '/' + k,
                Math.round(b.noturar * z.noturar_koeff[k] * 100) / 100,
                (z.manba_noturar_stavka || {})[k]);
            }
          }
        } else {
          for (const t of h.tumanlar || []) {
            const b = t.markaziy ? data.baza_stavka.viloyat_markazi : data.baza_stavka.boshqa;
            check(h.id + '/' + t.nomi + '/turar', Math.round(b.turar * t.turar_koeff * 100) / 100, t.manba_turar_stavka);
            check(h.id + '/' + t.nomi + '/noturar', Math.round(b.noturar * t.noturar_koeff * 100) / 100, t.manba_noturar_stavka);
          }
        }
      }
      add(!bad.length, '27. ijara-stavkalari.json: baza x koeff = manba stavka',
        bad.slice(0, 8).join(' | '));
    }
  }

  /* ---------- 28. CYR_PAGES (kirill pilot): canonical o'z-o'ziga ishora
     qilishi, x-default lotin qolishi, 4 ta hreflang tegi ----------
     2026-09'da qo'shildi (uz-Cyrl pilot, FAZA 1). Foydalanuvchi ataylab
     ta'kidlagan ikkita muhim shart: (1) cyr chiqishida canonical
     HECH QACHON lotin URL'ga ishora qilmasin (bu — eng ko'p uchraydigan
     xato, aks holda Google kirill sahifani indekslamaydi); (2) x-default
     UCHALA versiyada ham (uz/ru/cyr) doim lotin UZ URL'ga ishora qilsin —
     hozirgi (yaqinda tuzatilgan) standart til xatti-harakati buzilmasin.
     Band 21ning kirill-pilot uchun analogi: har bir CYR_PAGES a'zosi
     uchun uz manba, ru chiqish va cyr chiqishning barchasida hreflang
     to'plami bir xil (uz-Latn/uz-Cyrl/ru/x-default, 3 emas — 4 teg) va
     canonical/data-cyr-page izchilligini tekshiradi. */
  if (B('28')) {
    const bad = [];
    for (const f of CYR_PAGES) {
      const cyrFile = path.join(ROOT, 'cyr', f);
      if (!fs.existsSync(cyrFile)) { bad.push(f + ': cyr/' + f + ' yo\'q'); continue; }
      const uzHtml = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const ruHtml = fs.readFileSync(path.join(ROOT, 'ru', f), 'utf8');
      const cyrHtml = fs.readFileSync(cyrFile, 'utf8');
      const slug = f.replace(/\.html$/, '');
      const uzUrl = 'https://kalki.uz/' + slug;
      const ruUrl = 'https://kalki.uz/ru/' + slug;
      const cyrUrl = 'https://kalki.uz/cyr/' + slug;

      // canonical: har biri O'ZIGA ishora qilsin, boshqasiga EMAS.
      if (!uzHtml.includes('href="' + uzUrl + '"')) bad.push(f + ': uz canonical o\'ziga emas');
      if (!ruHtml.includes('href="' + ruUrl + '"')) bad.push(f + ': ru canonical o\'ziga emas');
      if (!cyrHtml.includes('href="' + cyrUrl + '"')) bad.push(f + ': cyr canonical o\'ziga emas (KRITIK)');
      if (cyrHtml.includes('rel="canonical" href="' + uzUrl + '"')) {
        bad.push(f + ': cyr canonical LOTINGA ishora qiladi (KRITIK xato)');
      }

      // hreflang: barcha 3 versiyada bir xil 4 ta teg, x-default doim lotin.
      [['uz', uzHtml], ['ru', ruHtml], ['cyr', cyrHtml]].forEach(([tag, h]) => {
        [
          'hreflang="uz-Latn" href="' + uzUrl + '"',
          'hreflang="uz-Cyrl" href="' + cyrUrl + '"',
          'hreflang="ru" href="' + ruUrl + '"',
          'hreflang="x-default" href="' + uzUrl + '"',
        ].forEach((hl) => {
          if (!h.includes(hl)) bad.push(f + ' (' + tag + '): ' + hl + ' yo\'q');
        });
        // eski 3-tegli (oddiy "uz") shakli sizib qolmasin
        if (h.includes('hreflang="uz"')) bad.push(f + ' (' + tag + '): eskirgan hreflang="uz" hali bor');
      });

      // belgilar: uz manba va ru chiqishda data-cyr-page, cyr chiqishda ham.
      if (!uzHtml.includes('data-cyr-page="1"')) bad.push(f + ': uz manbada data-cyr-page yo\'q');
      if (!ruHtml.includes('data-cyr-page="1"')) bad.push(f + ': ru chiqishida data-cyr-page yo\'q');
      if (!cyrHtml.includes('data-cyr-page="1"')) bad.push(f + ': cyr chiqishida data-cyr-page yo\'q');
      if (!cyrHtml.includes('lang="uz-Cyrl"')) bad.push(f + ': cyr chiqishida <html lang="uz-Cyrl"> yo\'q');

      // cyr chiqishida JS ishga tushmasligi kerak (kritik yengillashtirish) —
      // faqat JSON ma'lumot bloklari qolishi kerak, ijro etiladigan skript yo'q.
      const scriptTags = [...cyrHtml.matchAll(/<script\b([^>]*)>/g)];
      const execScripts = scriptTags.filter(([, attrs]) =>
        !/type="application\/(ld\+json|json)"/.test(attrs));
      if (execScripts.length) {
        bad.push(f + ': cyr chiqishida ' + execScripts.length + ' ta ijro etiladigan <script> qoldi (KRITIK)');
      }
    }
    add(!bad.length, '28. CYR_PAGES: canonical o\'z-o\'ziga, x-default lotin, 4 ta hreflang, JS yo\'q ('
      + CYR_PAGES.length + ' sahifa)', bad.slice(0, 12).join(' | '));
  }

  /* ---------- 29. Tanlov (.seg) tugmalari calc()ni chaqiradi ----------
     2026-09'da qo'shildi: pensiya/beton/omonat va h.k. 12 sahifada bir xil
     bug topildi — mode/tanlov tugmasi (masalan jins, marka, kapitalizatsiya)
     bosilganda faqat vizual ".on" holat va hint matni yangilanardi, lekin
     ALLAQACHON KO'RSATILGAN natija eski formulaga asoslanib qolib ketardi.
     Foydalanuvchi "Hisoblash"ni qayta bosmaguncha noto'g'ri raqamni ko'rardi.
     Bu band shu naqshni STATIK matn tahlili orqali avtomatik qidiradi: har
     bir ".seg" klassidagi tugmalar guruhi uchun, ularning onclick tanasi
     biror "calc...(" chaqiruvini (yoki .click() orqali bosh hisoblash
     tugmasini bosishni) o'z ichiga olishi kerak. Aks holda — mumkin bo'lgan
     eski-natija xatosi sifatida belgilanadi.

     Bu — TO'LIQ JS parser emas, oddiy matn evristikasi: ba'zi haqiqiy
     xavfsiz holatlar (masalan hisoblanadigan natijaga umuman ta'sir
     qilmaydigan tugma) qo'lda ko'rib chiqilib EXEMPT ro'yxatiga qo'shiladi
     (pastda, sababi bilan). Yangi sahifa qo'shilganda bu band SHU turdagi
     bug'ni ushlab qolish uchun mo'ljallangan — "band bo'lmasa, 13-chisi ham
     paydo bo'ladi" tamoyili bilan. */
  if (B('29')) {
    // Ikkala tan olingan tuzatish naqshi: (A) qayta hisoblash (calc...(),
    // .click() orqali bosh tugmani bosish) YOKI (B) natijani ataylab
    // tozalash (hideResult/clearResult/resetResult — masalan aliment va
    // uy-qurish-kalkulyator'da qo'llanilgan, chunki rejimlar butunlay
    // boshqa maydonlar to'plamini talab qiladi).
    const CALC_CALL_RE = /calc\w*\s*\(|\.click\(\)|\b(?:hide|clear|reset)\w*result\w*\s*\(/i;
    // Til almashtirish alohida mexanizm (band 20-22 tekshiradi) va hisob
    // formulasiga umuman ta'sir qilmaydi.
    const EXEMPT_BTN_IDS = new Set(['langUz', 'langRu']);
    // Qo'lda ko'rib chiqilgan, chindan ham xavfsiz istisnolar: bu tugmalar
    // hali ko'rsatilmagan "keyingi qo'shish" amaliga tegishli input-rejimini
    // tanlaydi (masalan taom porsiya/gramm birligini) — allaqachon
    // ko'rsatilgan natijaga hech qanday ta'sir qilmaydi.
    const EXEMPT_PAIRS = new Set([
      'kaloriya-kalkulyator.html:qmPortion',
      'kaloriya-kalkulyator.html:qmGram',
    ]);

    function extractBalanced(src, openIdx) {
      let depth = 0, inStr = null;
      for (let i = openIdx; i < src.length; i++) {
        const c = src[i];
        if (inStr) { if (c === '\\') { i++; continue; } if (c === inStr) inStr = null; continue; }
        if (c === "'" || c === '"') { inStr = c; continue; }
        if (c === '{') depth++;
        else if (c === '}') { depth--; if (depth === 0) return src.slice(openIdx, i + 1); }
      }
      return null;
    }
    function onclickBodyAfter(src, fromIdx, maxWindow) {
      const windowEnd = Math.min(src.length, fromIdx + (maxWindow || 4000));
      const seg = src.slice(fromIdx, windowEnd);
      const m = seg.match(/\.onclick\s*=\s*function\s*\([^)]*\)\s*\{/);
      if (!m) return null;
      const openIdx = fromIdx + m.index + m[0].length - 1;
      return extractBalanced(src, openIdx);
    }
    function findFunctionBody(src, name) {
      let re = new RegExp('function\\s+' + name + '\\s*\\([^)]*\\)\\s*\\{');
      let m = re.exec(src);
      if (!m) {
        re = new RegExp('\\b' + name + '\\s*=\\s*function\\s*\\([^)]*\\)\\s*\\{');
        m = re.exec(src);
      }
      if (!m) return null;
      return extractBalanced(src, m.index + m[0].length - 1);
    }
    const NON_FUNC_CALLS = new Set(['if', 'for', 'while', 'function', 'typeof', 'new', 'return', 'switch', 'catch']);
    // Ba'zi handler'lar to'g'ridan-to'g'ri calc()ni emas, balki o'zining
    // holat-o'rnatuvchi funksiyasini chaqiradi (masalan setMode(), u esa ICHKARIDA
    // hideResult()ni chaqiradi). Bitta bosqich chuqurlikda shu holatlarni ham
    // to'g'ri aniqlash uchun rekursiv qidiruv.
    function bodyCallsCalc(src, body, depth) {
      if (CALC_CALL_RE.test(body)) return true;
      if (depth <= 0) return false;
      const names = [...new Set([...body.matchAll(/\b([A-Za-z_$][\w$]*)\s*\(/g)].map((m2) => m2[1]))];
      for (const name of names) {
        if (NON_FUNC_CALLS.has(name)) continue;
        const fnBody = findFunctionBody(src, name);
        if (fnBody && bodyCallsCalc(src, fnBody, depth - 1)) return true;
      }
      return false;
    }

    const findings = [];
    for (const f of list) {
      const full = path.join(ROOT, f);
      const src = fs.readFileSync(full, 'utf8');
      if (!/calc\w*\s*\(/i.test(src)) continue; // "calc" tushunchasi yo'q sahifa

      const divRe = /<div\s+([^>]*)>/g;
      let dm;
      while ((dm = divRe.exec(src))) {
        const attrs = dm[1];
        const clsM = attrs.match(/class="([^"]*)"/);
        if (!clsM || clsM[1].split(/\s+/).indexOf('seg') === -1) continue;
        const idM = attrs.match(/\bid="([^"]*)"/);
        const containerId = idM ? idM[1] : null;
        const openEnd = dm.index + dm[0].length;
        const closeIdx = src.indexOf('</div>', openEnd);
        if (closeIdx === -1) continue;
        const inner = src.slice(openEnd, closeIdx);
        const btnIds = [...inner.matchAll(/<button\b[^>]*\bid="([^"]+)"/g)].map((m2) => m2[1]);

        if (btnIds.length) {
          for (const bid of btnIds) {
            if (EXEMPT_BTN_IDS.has(bid) || EXEMPT_PAIRS.has(f + ':' + bid)) continue;
            const re = new RegExp('\\$\\([\'"]' + bid + '[\'"]\\)\\.onclick\\s*=\\s*function\\s*\\([^)]*\\)\\s*\\{');
            const m2 = re.exec(src);
            if (!m2) continue; // ulanish topilmadi — inconclusive, o'tkazib yuboriladi
            const openIdx = m2.index + m2[0].length - 1;
            const body = extractBalanced(src, openIdx);
            if (body && !bodyCallsCalc(src, body, 1)) {
              findings.push(f + ' — #' + bid + ' calc() chaqirmaydi');
            }
          }
        } else {
          // Tugmalarda id yo'q — konteyner ID (Strategiya 2) yoki umumiy
          // data-* atribut nomi (Strategiya 3, masalan
          // querySelectorAll('[data-cm]')) orqali ulanish qidiriladi.
          // data-i — faqat tarjima kaliti, hech qachon funksional selektor
          // sifatida ishlatilmaydi, shu sabab e'tiborga olinmaydi.
          let am = null, label = containerId;
          if (containerId) {
            // Ikkala haqiqiy naqsh qidiriladi: "$('id').querySelectorAll(...)"
            // (id .querySelectorAll'dan OLDIN) va — bu kodda ancha ko'proq
            // uchraydigan — "document.querySelectorAll('#id ...')" (id
            // .querySelectorAll'ning ICHIDA, CSS selektor sifatida).
            const anchorReBefore = new RegExp('[\'"#]?' + containerId + '[\'"]?\\s*\\)?\\s*\\.querySelectorAll');
            const anchorReInside = new RegExp('\\.querySelectorAll\\([\'"]#' + containerId + '\\b');
            am = anchorReBefore.exec(src) || anchorReInside.exec(src);
          }
          if (!am) {
            const dataAttrMs = [...inner.matchAll(/<button\b[^>]*\s(data-[\w-]+)=/g)]
              .map((m3) => m3[1]).filter((n) => n !== 'data-i');
            for (const attrName of dataAttrMs) {
              const anchorRe2 = new RegExp('querySelectorAll\\([\'"]\\[' + attrName + '\\]');
              const am2 = anchorRe2.exec(src);
              if (am2) { am = am2; label = '[' + attrName + ']'; break; }
            }
          }
          if (am) {
            const body = onclickBodyAfter(src, am.index + am[0].length, 3000);
            if (body && !bodyCallsCalc(src, body, 1)) {
              findings.push(f + ' — ' + label + ' guruhi calc() chaqirmaydi');
            }
          }
        }
      }
    }
    add(!findings.length, '29. tanlov (.seg) tugmalari calc()ni chaqiradi (' + list.length + ' sahifa)',
      findings.slice(0, 15).join(' | '));
  }

  /* ---------- 30. hujjat generatorlarida "Havola" shaxsiy ma'lumot
     sizdirmaydi (mutatsiya testi) ----------
     2026-09'da topilgan muammo (docs/ariza-audit.md, 0.C): shareBtn
     butun ctx.state'ni (F.I.Sh., manzil, telefon, JSHSHIR, erkin matn)
     shifrlanmagan base64'da URL'ga yozardi. Tuzatish — cfg.personal=true
     bo'lgan sahifalarda faqat "xavfsiz" turdagi maydonlar (seg/sel/checks,
     ya'ni oldindan belgilangan qiymatlar to'plami) ulashiladi.
     Bu band REAL brauzer DOM'ida (jsdom, sahifaning o'z skripti bilan)
     mutatsiya sinovini o'tkazadi: har bir erkin matn maydonini (data-f
     bo'lgan input/textarea) noyob belgi bilan to'ldiradi, "Havola"ni
     bosadi, hosil bo'lgan ?p= ni dekodlaydi va belgi u yerda YO'Qligini
     tasdiqlaydi. Shunday qilib tekshiruv statik matnni emas — haqiqiy
     ishlaydigan xatti-harakatni tekshiradi, va kimdir shareState() ni
     olib tashlasa yoki yangi shaxsiy maydon cfg.personal sahifaga
     share:true bilan qo'shsa, band buni ushlaydi. */
  if (B('30')) {
    const personalPages = pages().filter((f) => {
      if (!fs.existsSync(path.join(ROOT, f))) return false;
      const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      return /\bpersonal\s*:\s*true\b/.test(src) && /id="shareBtn"/.test(src);
    });
    const bad = [];
    const MARK = 'MUTATSIYA_' + Date.now();
    for (const f of personalPages) {
      let dom;
      try {
        const res = await load(path.join(ROOT, f), { wait: 400, shims: true });
        dom = res.dom;
        const w = dom.window, d = w.document;
        const fields = [...d.querySelectorAll('#formHost [data-f]')]
          .filter((el) => el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
        if (!fields.length) { bad.push(f + ': data-f maydon topilmadi (inconclusive)'); continue; }
        for (const el of fields) {
          el.value = MARK + '_' + el.getAttribute('data-f');
          el.dispatchEvent(new w.Event('input', { bubbles: true }));
        }
        w.navigator.clipboard = { writeText: (u) => { w.__shareUrl = u; return Promise.resolve(); } };
        const shareBtn = d.getElementById('shareBtn');
        if (!shareBtn) { bad.push(f + ': #shareBtn topilmadi'); continue; }
        shareBtn.click();
        await new Promise((r) => w.setTimeout(r, 150));
        const url = w.__shareUrl;
        if (!url) { bad.push(f + ': havola hosil bo\'lmadi'); continue; }
        const raw = new URL(url).searchParams.get('p');
        if (!raw) { bad.push(f + ': ?p= topilmadi'); continue; }
        const decoded = JSON.parse(Buffer.from(raw.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
        if (JSON.stringify(decoded).indexOf(MARK) > -1) {
          bad.push(f + ': havolada erkin matn maydoni bor — ' + JSON.stringify(decoded).slice(0, 120));
        }
      } catch (e) {
        bad.push(f + ': xato — ' + String(e && e.message || e));
      } finally {
        if (dom) dom.window.close();
      }
    }
    add(!bad.length, '30. hujjat generatorlarida "Havola" shaxsiy ma\'lumot sizdirmaydi (' + personalPages.length + ' sahifa, mutatsiya testi)',
      bad.slice(0, 8).join(' | '));
  }

  /* ---------- 31. Avtomobil rasmiylashtirish — dvigatel, konstanta
     sinxronligi, taqiqlangan summalar ---------- */
  if (B('31')) {
    const bad = [];

    // (a) tools/test-avto.js barcha fixture'lar
    const t = runTool(['test-avto.js']);
    if (t.code !== 0) bad.push('test-avto.js yiqildi: ' + t.out.split('\n').filter((l) => l.indexOf('FAIL') === 0).slice(0, 3).join(' | '));

    const AVTO_PAGE = path.join(ROOT, 'avto-rasmiylashtirish.html');
    if (fs.existsSync(AVTO_PAGE)) {
      const pageSrc = fs.readFileSync(AVTO_PAGE, 'utf8');

      // (b) JSON va sahifadagi legalconst-data bir xilligi (avto_*/notarius_*/eskrou_*/qoida_* + bhm_qiymati)
      const legal = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'legal-constants.json'), 'utf8'));
      const wanted = {};
      for (const cst of legal.constants) {
        if (/^(avto_|notarius_|eskrou_|qoida_)/.test(cst.id) || cst.id === 'bhm_qiymati') wanted[cst.id] = cst;
      }
      const m = pageSrc.match(/<script type="application\/json" id="legalconst-data">([\s\S]*?)<\/script>/);
      if (!m) {
        bad.push('avto-rasmiylashtirish.html: #legalconst-data topilmadi');
      } else {
        let onPage;
        try { onPage = JSON.parse(m[1]); } catch (e) { onPage = null; bad.push('legalconst-data JSON xato: ' + e.message); }
        if (onPage) {
          for (const id in wanted) {
            if (!onPage[id]) { bad.push('legalconst-data\'da yo\'q: ' + id); continue; }
            if (JSON.stringify(onPage[id]) !== JSON.stringify(wanted[id])) bad.push('mos emas: ' + id);
          }
          for (const id in onPage) {
            if (/^(avto_|notarius_|eskrou_|qoida_)/.test(id) && !wanted[id]) bad.push('legalconst-data\'da ortiqcha: ' + id);
          }
        }
      }

      // (c) ZIDDIYAT/BLOKLANGAN kalitlar sahifa/dvigatel kodida ishlatilmagan
      const forbidden = legal.constants.filter((cst) => cst.holat === 'ZIDDIYAT' || cst.holat === 'BLOKLANGAN').map((cst) => cst.id);
      const engineSrc = fs.readFileSync(path.join(ROOT, 'assets', 'avto-rasm.js'), 'utf8');
      // page skriptining o'z qismi (legalconst-data blokidan tashqari) — shu yerda kalit satr sifatida ishlatilmasligi kerak
      const pageWithoutData = pageSrc.replace(/<script type="application\/json" id="legalconst-data">[\s\S]*?<\/script>/, '');
      for (const id of forbidden) {
        const re = new RegExp('[\'"]' + id + '[\'"]');
        if (re.test(engineSrc)) bad.push('avto-rasm.js ZIDDIYAT/BLOKLANGAN kalitni ishlatadi: ' + id);
        if (re.test(pageWithoutData)) bad.push('avto-rasmiylashtirish.html (kod qismi) ZIDDIYAT/BLOKLANGAN kalitni ishlatadi: ' + id);
      }

      // (d) taqiqlangan (odamlar/video aytgan) summalar statik matnda yo'q
      const TAQIQLANGAN_SUMMA = ['8 mln', '4 mln', '8 000 000', '4 000 000', '1 628 000', '374 000', '79 200', '396 000', '792 000'];
      for (const s of TAQIQLANGAN_SUMMA) {
        if (pageWithoutData.indexOf(s) > -1) bad.push('taqiqlangan summa statik matnda topildi: "' + s + '"');
      }
    } else {
      bad.push('avto-rasmiylashtirish.html hali yo\'q — b/c/d tekshiruvlari o\'tkazib yuborildi (inconclusive)');
    }

    const realBad = bad.filter((b) => b.indexOf('inconclusive') === -1);
    add(!realBad.length, '31. avtomobil rasmiylashtirish — dvigatel/konstanta/matn tekshiruvi',
      bad.slice(0, 8).join(' | '));
  }

  /* ---------- 32. Hujjatlar zanjiri — ziddiyat qoidalari (sof funksiyalar) ---------- */
  if (B('32')) {
    const t = runTool(['test-doc-checks.js']);
    add(t.code === 0, '32. assets/doc-checks.js — ziddiyat qoidalari testlari',
      t.code === 0 ? '' : t.out.split('\n').filter((l) => l.indexOf('FAIL') === 0).slice(0, 6).join(' | '));
    const th = runTool(['test-doc-handoff.js']);
    add(th.code === 0, '33. assets/doc-handoff.js — format tanlovi testlari',
      th.code === 0 ? '' : th.out.split('\n').filter((l) => l.indexOf('FAIL') === 0).slice(0, 6).join(' | '));
  }

  /* ---------- 34. Matn tozaligi (OGOHLANTIRISH): lotin/kirill aralashmasi, /cyr/ translit qoldiqlari ----------
     tools/matn-skaner.mjs; istisnolar tools/matn-istisno.json da. Kritik emas — yiqilsa faqat OGOH chiqadi. */
  if (B('34')) {
    const t = runTool([path.join(__dirname, 'matn-skaner.mjs'), '--json']);
    let rows = null; try { rows = JSON.parse(t.out); } catch (e) { /* skaner o'zi yiqildi */ }
    const pages = rows ? [...new Set(rows.map((r) => r.sahifa))] : [];
    add(rows && rows.length === 0, '34. matn tozaligi: aralash yozuv va translit qoldiqlari yo\'q (ogohlantirish)',
      rows ? rows.length + ' topilma: ' + rows.slice(0, 4).map((r) => r.sahifa + ' «' + r.topilgan + '»').join(', ') + (pages.length > 4 ? '…' : '') + ' — node tools/matn-skaner.mjs' : 'skaner ishlamadi', true);
  }

  /* ---------- 35. Ichki fayllar saytdan tarqatilmaydi (Pages repo ildizini to'liq tarqatadi) ---------- */
  if (B('35')) {
    let ok = true, why = [];
    try {
      const mw = fs.readFileSync(path.join(ROOT, 'functions', '_middleware.js'), 'utf8');
      const m = mw.match(/const GIZLI = \/(.*)\/(\w*);/);
      const re = m ? new RegExp(m[1], m[2]) : null;
      const routes = JSON.parse(fs.readFileSync(path.join(ROOT, '_routes.json'), 'utf8'));
      const covers = (p) => routes.include.some((r) => r === p || (r.endsWith('/*') && p.startsWith(r.slice(0, -1))));
      if (!re) { ok = false; why.push('GIZLI regex topilmadi'); }
      else {
        const must = ['/.nvmrc', '/.gitignore', '/.gitattributes', '/CLAUDE.md', '/package.json', '/package-lock.json', '/fix.py', '/tools', '/tools/prerender.js', '/docs/', '/docs/sw-check.md', '/functions/api/ariza.js'];
        const open = must.filter((p) => !re.test(p) || !covers(p));
        if (open.length) { ok = false; why.push('ochiq: ' + open.join(', ')); }
        const pub = ['/', '/kredit-kalkulyator', '/ru/kredit-kalkulyator', '/cyr/kredit-kalkulyator', '/assets/cyr.js', '/sw.js', '/manifest.webmanifest', '/api/ariza', '/sitemap.xml', '/.well-known/security.txt', '/ilova/', '/ilova/versiya.json'];
        const shut = pub.filter((p) => re.test(p));
        if (shut.length) { ok = false; why.push('sayt yo\'li yopilib qolgan: ' + shut.join(', ')); }
        // yangi ichki fayl "unutilib" ochiq qolmasin: ildizdagi har bir yo'l sayt yoki yopilganlardan biri bo'lishi shart
        const SITE = /\.(html|xlsx|docx|png|svg|txt|xml|webmanifest)$|^(assets|cyr|ru|data|admin|ilova|kaloriya|archa|metan|kalkifit-dz)$|^(_headers|_redirects|_routes\.json|ga\.js|sw\.js|html2canvas\.min\.js|jspdf\.umd\.min\.js)$/;
        const top = [...new Set(execFileSync('git', ['ls-files'], { cwd: ROOT }).toString().split('\n').filter(Boolean).map((x) => x.split('/')[0]))];
        const unknown = top.filter((n) => !SITE.test(n) && !(re.test('/' + n) && (covers('/' + n) || covers('/' + n + '/x'))));
        if (unknown.length) { ok = false; why.push('ildizda yangi fayl/papka (sayt yoki GIZLI+_routes.json ga qo\'shing): ' + unknown.join(', ')); }
      }
    } catch (e) { ok = false; why.push(String(e.message || e).slice(0, 80)); }
    add(ok, '35. ichki fayllar (tools/, docs/, CLAUDE.md, package*.json, fix.py) saytdan tarqatilmaydi', why.join(' | '));
  }

  /* ---------- 36. Haqiqiy 404 sahifa + sitemap URL'lari fayl topadi + ichki havolalar yechiladi ---------- */
  if (B('36')) {
    try {
      execFileSync(process.execPath, [path.join(__dirname, 'verify-404.js')], { stdio: 'pipe' });
      add(true, '36. 404.html (noindex, absolyut yo\'llar), sitemap URL\'lari 200, noma\'lum yo\'llar 404, ichki havolalar yaxlit');
    } catch (e) {
      const fails = String(e.stdout || '').split('\n').filter((l) => /^FAIL/.test(l)).slice(0, 2).join(' | ');
      add(false, '36. 404.html / sitemap / ichki havolalar yaxlitligi', fails.slice(0, 320) + ' — node tools/verify-404.js');
    }
  }

  /* ---------- 37. Elektr pog'onali tarifi: hisob qo'lda qiymatlarga teng, eski tarif yo'q, meta/manba/sana mos ---------- */
  if (B('37')) {
    const why = [];
    try { execFileSync(process.execPath, [path.join(__dirname, 'test-elektr-tarif.js')], { stdio: 'pipe' }); }
    catch (e) { why.push('tools/test-elektr-tarif.js yiqildi'); }
    try { execFileSync(process.execPath, [path.join(__dirname, 'test-konditsioner-tanlash.js')], { stdio: 'pipe' }); }
    catch (e) { why.push('tools/test-konditsioner-tanlash.js yiqildi (konditsioner sinfi tavsiyasi kerakli quvvatdan kichik/noto\'g\'ri)'); }
    try {
      const TD = require('../assets/elektr-tarif.js').data;
      const TARIF_PAGES = ['elektr-xarajat-kalkulyator', 'konditsioner-kalkulyator', 'quyosh-panel-kalkulyator', 'avto-xarajat-kalkulyator'];
      for (const f of TARIF_PAGES.reduce((a, n) => a.concat([n + '.html', 'ru/' + n + '.html']), [])) {
        const h = fs.readFileSync(path.join(ROOT, f), 'utf8');
        if (/450\s*[-–]\s*900|(?:tarif|narx)[^<\n]{0,80}hududga qarab|(?:тариф|цен)[^<\n]{0,80}зависит от региона/i.test(h)) why.push(f + ': eski tarif matni qolgan ("450–900, hududga qarab")');
        if (/konditsioner/.test(f) && !/<script src="\/assets\/konditsioner\.js"><\/script>/.test(h)) why.push(f + ': konditsioner.js ulanmagan');
        if (/konditsioner|quyosh/.test(f) && /id="tariff"/.test(h)) why.push(f + ': tekis narx maydoni (id="tariff") qaytib kelgan; tarif assets/elektr-tarif.js dan olinadi');
        if (/avto-xarajat/.test(f) && /price:\s*450\b|450 so'm|450 сум/.test(h)) why.push(f + ': elektromobil uchun eski tekis 450 so\'m narxi qaytib kelgan');
        if (/\bkWt\b/.test(h) && /quyosh|avto-xarajat|konditsioner|elektr-xarajat/.test(f)) why.push(f + ': "kWt" birligi (ЎЗ rejimida "кWт" — aralash alifbo); "kVt" / "kVt-soat" ishlating');
        if (!/<script src="\/assets\/tarif-core\.js"><\/script>\s*(?:<script src="\/assets\/(?:tier-bar|prognoz)\.js"><\/script>\s*)*<script src="\/assets\/elektr-tarif\.js"><\/script>/.test(h)) why.push(f + ': elektr-tarif.js ulanmagan');
        const head = h.slice(0, h.indexOf('</head>'));
        if (head.indexOf('rel="manifest"') < 0 || head.indexOf('apple-touch-icon') < 0) why.push(f + ': <head> buzilgan (manifest/ikonka head ichida emas)');
        for (const q of ['meta name="description"', 'meta property="og:description"', 'meta name="twitter:description"']) if (h.indexOf('<' + q) < 0) why.push(f + ': <' + q + '> yo\'q');
        if (/avto-xarajat/.test(f)) {   // tarif sanasi FAQAT elektromobil rejimida (JS orqali), benzin va boshqalarda umumiy izoh qoladi
          if (h.indexOf("'Tarif '+TD.amalda+' dan, tekshirilgan sana: '+TD.tekshirilgan") < 0) why.push(f + ': elektro rejimi datanote tarif sanasi (JS) yo\'q');
        } else if (h.indexOf('data-note-uz="Tarif ' + TD.amalda + ' dan, tekshirilgan sana: ' + TD.tekshirilgan + '"') < 0) why.push(f + ': datanote tarif sanasi mos emas');
        if (/Tarif \{amalda\} dan, tekshirilgan sana|Тариф с \{amalda\}, дата проверки/.test(h)) why.push(f + ': tarif sanasi srcNote ichida ham qolgan (natija ostida faqat BIR marta bo\'lishi kerak)');
        if (h.indexOf(TD.url) < 0) why.push(f + ': manba havolasi (lex.uz) yo\'q');
      }
      if (fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').indexOf("'/assets/elektr-tarif.js'") < 0) why.push('sw.js precache\'da elektr-tarif.js yo\'q');
      if (fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').indexOf("'/assets/konditsioner.js'") < 0) why.push('sw.js precache\'da konditsioner.js yo\'q');
      // butun sayt: tarifdan keyin qolgan tekis elektr narxi (tarif moduli ulanmagan sahifalarda)
      for (const f of sitePages().concat(sitePages().map((x) => 'ru/' + x).filter((x) => fs.existsSync(path.join(ROOT, x))))) {
        const h = fs.readFileSync(path.join(ROOT, f), 'utf8');
        if (/elektr-tarif\.js/.test(h)) continue;
        if (/id="tariff"[^>]*value="(?:450|600|650|900|1\s?100)"|\bprice:\s*450\b|elektr[^<]{0,60}\b(?:450|650)\s*(?:so.m|сум)/i.test(h)) why.push(f + ': eski tekis elektr narxi qolgan');
      }
    } catch (e) { why.push(String(e.message || e).slice(0, 90)); }
    add(!why.length, '37. pog\'onali elektr tarifi (elektr, konditsioner, quyosh, avto-elektro sahifalari): hisob qo\'lda qiymatlarga teng, eski/tekis narx yo\'q, manba/sana (natija ostida bir marta)/meta mos', why.join(' | '));
  }

  /* ---------- 38. Ishonch matnlari: "faqat brauzerda" / "bepul" da'volari kodga mos ---------- */
  if (B('38')) {
    const why = [];
    try {
      const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
      const stripTags = (h) => h.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
      // 1) AI ishlatadigan sahifada "faqat brauzerda / serverga yuborilmaydi" da'vosi AI istisnosisiz qolmasin
      const aiPages = sitePages().concat(sitePages().map((x) => 'ru/' + x)).filter((f) => fs.existsSync(path.join(ROOT, f)) && /ai-ariza\.js/.test(rd(f)));
      if (!aiPages.length) why.push('ai-ariza.js ulangan sahifa topilmadi');
      const CLAIM = /serverga (?:umuman )?yuborilmaydi|faqat (?:shu )?brauzer(?:da|ingizda) (?:saqlanadi|qoladi)|не отправляются на сервер|остаются только в (?:вашем |этом )?браузере|хранятся только в (?:этом |вашем )?браузере/g;
      for (const f of aiPages) {
        const txt = stripTags(rd(f));
        let m;
        while ((m = CLAIM.exec(txt))) {
          const win = txt.slice(m.index, m.index + 260);
          if (!/\bAI\b/.test(win)) why.push(f + ': "' + m[0] + '" da\'vosi AI istisnosisiz');
        }
      }
      // 2) AI bloki yonida ogohlantirish (UZ + RU) va server/Anthropic izohi
      const ai = rd('assets/ai-ariza.js');
      for (const need of ["AI yordamchi kiritgan matningizni qayta ishlash uchun serverga yuboradi. Pasport raqami, karta raqami kabi maxfiy ma'lumotlarni yozmang.", 'AI-помощник отправляет введённый вами текст на сервер для обработки.', 'id="aizWarn"', 'Anthropic']) if (ai.indexOf(need) < 0) why.push('assets/ai-ariza.js: "' + need.slice(0, 40) + '..." yo\'q');
      if (/Matningiz saqlanmaydi|Ваш текст не сохраняется\./.test(ai)) why.push('assets/ai-ariza.js: "matningiz saqlanmaydi" (serverga yuborilishini aytmaydi) qolgan');
      // 3) maxfiylik sahifasi koddagi haqiqatga mos
      const fn = rd('functions/api/ariza.js');
      const ttlDays = Math.round(parseInt((fn.match(/KV_TTL\s*=\s*(\d+)/) || [])[1], 10) / 86400);
      const hasAnthropic = /api\.anthropic\.com/.test(fn);
      const gaOn = /googletagmanager/.test(rd('ga.js'));
      const adsOn = rd('index.html').indexOf('adsbygoogle.js') > -1;
      const PRIV = [['maxfiylik.html', ['Anthropic', 'Google Analytics', 'AdSense', 'localStorage', ttlDays + ' kun', '10–500'], /Kelajakda saytda Google AdSense|shaxsiy ma’lumotlarni so[‘ʻ]ramaydi|Cloudflare Web Analytics/],
                    ['ru/maxfiylik.html', ['Anthropic', 'Google Analytics', 'AdSense', 'localStorage', 'Через ' + ttlDays + ' дня', '10–500'], /В будущем на сайте может использоваться реклама|не запрашивает личные данные|Cloudflare Web Analytics/]];
      if (!hasAnthropic) why.push('functions/api/ariza.js: api.anthropic.com yo\'q — maxfiylik matni yangilansin');
      if (!gaOn) why.push('ga.js Google Analytics\'ni yoqmaydi — maxfiylik matni yangilansin');
      if (!adsOn) why.push('index.html AdSense yuklamaydi — maxfiylik matni yangilansin');
      for (const [f, must, bad] of PRIV) {
        const txt = stripTags(rd(f));
        for (const w of must) if (txt.indexOf(w) < 0) why.push(f + ': "' + w + '" yo\'q');
        if (bad.test(txt)) why.push(f + ': eskirgan/noto\'g\'ri da\'vo qolgan (' + (txt.match(bad) || [''])[0] + ')');
      }
      // 4) Premium olib tashlangan: saytda Premium/pullik-kod/to'lov izi qolmasin, hisob siyosati hamma uchun bepul
      const siteFiles = require('child_process').execFileSync('git', ['ls-files', '*.html', '*.js', '*.json', '*.css'], { cwd: ROOT, encoding: 'utf8' }).split('\n')
        .filter((f) => f && !/^(tools|docs|node_modules|cyr|data\/dokon)\//.test(f)          /* data/dokon — Open Food Facts mahsulot NOMLARI («… Premium» brendi), sayt matni emas */ && !/(^|\/)(html2canvas|jspdf|docx)[^/]*\.js$/.test(f) && !/package(-lock)?\.json$/.test(f));
      const TRACE = /[Pp]remium|Премиум|PREMIUM|KALKI-[A-Z0-9]|Paynet|oplata_bot|premium-qr|premium-lock|"pullik"/;
      for (const f of siteFiles) {
        const h = rd(f);
        if (f === 'assets/hisobsiyosati.js') {
          if (/PREMIUM|kodlar|ochiqmi|premium/i.test(h.replace("sessionStorage.removeItem('kalki_hs_unlock')", ''))) why.push(f + ': PREMIUM obyekti/kod tekshiruvi qolgan');
          if (h.indexOf("sessionStorage.removeItem('kalki_hs_unlock')") < 0) why.push(f + ': eski sessiya belgisini jim tozalash yo\'q');
          continue;
        }
        const m = h.match(TRACE);
        if (m) why.push(f + ': Premium/to\'lov izi qolgan (' + m[0] + ')');
        if (/(?:hisob-siyosati|hujjatlar|hamkorlik|biz-haqimizda|shartlar|maxfiylik)/.test(f) && /50[\s ]?000[\s ]*(?:so.m|сум)|"price":"50000"|isAccessibleForFree":false/.test(h)) why.push(f + ': "50 000 so\'m" / pullik JSON-LD qolgan');
      }
      for (const f of ['hujjatlar.html', 'ru/hujjatlar.html']) {
        const h = rd(f);
        const cards = (h.match(/<a class="doc-card"/g) || []).length, free = (h.match(/class="free-tag"/g) || []).length;
        if (cards < 2 || free !== cards) why.push(f + ': har bir kartochkada "Bepul" belgisi bo\'lishi kerak (' + free + '/' + cards + ')');
      }
      // 5) Aloqa: info@kalki.uz ishlamaydi — saytda qolmasin; aloqa FAQAT t.me/achchi90, kanal t.me/kalki_uz ("Telegram kanali")
      const allHtml = require('child_process').execFileSync('git', ['ls-files', '*.html', '*.js', '*.json', '*.xml', '*.txt', '*.webmanifest'], { cwd: ROOT, encoding: 'utf8' }).split('\n')
        .filter((f) => f && !/^(tools|docs|node_modules)\//.test(f) && !/package(-lock)?\.json$/.test(f));
      for (const f of allHtml) {
        const h = rd(f);
        if (/info@kalki\.uz/i.test(h)) why.push(f + ': "info@kalki.uz" qolgan (ishlamaydi)');
        if (!/\.html$/.test(f)) continue;
        if (/<a[^>]*t\.me\/kalki_uz[^>]*>\s*(?:Aloqa|Контакты|Алоқа|Telegram|Telegram orqali yozish|Написать в Telegram)\s*<\/a>/.test(h)) why.push(f + ': aloqa havolasi kanalga (@kalki_uz) yo\'naltirilgan, @achchi90 bo\'lishi kerak');
        const fb = h.match(/id="fbcall"[\s\S]*?<a class="btn btn-gold" href="([^"]+)"/);
        if (fb && fb[1] !== 'https://t.me/achchi90') why.push(f + ': fbcall tugmasi ' + fb[1] + ' (kutilgan https://t.me/achchi90)');
      }
      // 6) /hujjatlar: birinchi blok «Arizalar va ishonchnomalar»; filtr va JSON-LD ItemList tartibi sahifaga mos
      for (const f of ['hujjatlar.html', 'ru/hujjatlar.html']) {
        const h = rd(f);
        const secs = [...h.matchAll(/<section class="dcat" id="dcat-(\w+)"/g)].map((m) => m[1]).join(',');
        if (secs !== 'ariza,mehnat,mulk,biznes') why.push(f + ': bloklar tartibi ' + secs + ' (kutilgan ariza,mehnat,mulk,biznes)');
        const filt = [...h.matchAll(/data-filter="(\w+)"/g)].map((m) => m[1]).join(',');
        if (filt !== 'all,ariza,mehnat,mulk,biznes') why.push(f + ': filtr tartibi ' + filt);
        const cards = [...h.slice(h.indexOf('<div id="catalog">')).matchAll(/<a class="doc-card" href="([^"]+)"/g)].map((m) => m[1].split('/').pop());          // 2026-12: havolalar absolyut (/x, /ru/x)
        let ld = []; try { ld = JSON.parse(h.match(/id="coll-ld">(.*?)<\/script>/s)[1]).mainEntity.itemListElement.map((i) => i.url.split('/').pop()); } catch (e) { why.push(f + ': coll-ld o\'qilmadi'); }
        if (JSON.stringify(ld) !== JSON.stringify(cards)) why.push(f + ': ItemList tartibi sahifa kartochkalariga teng emas');
      }
      const hs = rd('hisob-siyosati-generatori.html');
      if (!/"isAccessibleForFree":true,"offers":\{"@type":"Offer","price":"0"/.test(hs)) why.push('hisob-siyosati-generatori.html: JSON-LD bepul (price 0, isAccessibleForFree true) emas');
      if (/premiumCode|premiumModal/.test(hs)) why.push('hisob-siyosati-generatori.html: kod kiritish oynasi qolgan');
    } catch (e) { why.push(String(e.message || e).slice(0, 120)); }
    add(!why.length, '38. ishonch matnlari: AI sahifasida "faqat brauzerda" da\'vosi yo\'q, AI ogohlantirishi bor, maxfiylik koddagi haqiqatga mos (AI/Anthropic/GA/AdSense/KV muddati), Premium izi yo\'q, info@kalki.uz yo\'q (aloqa — @achchi90), katalogda har kartochkada «Bepul»', why.slice(0, 6).join(' | '));
  }

  /* ---------- 39. Gaz pog'onali tarifi: raqamlar faqat gaz-tarif.js da, sahifa/FAQ shundan oladi, manba+sana bir marta, saytga ulangan ---------- */
  if (B('39')) {
    const why = [];
    try {
      const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
      try { execFileSync(process.execPath, [path.join(__dirname, 'test-gaz-tarif.js')], { stdio: 'pipe' }); }
      catch (e) { why.push('tools/test-gaz-tarif.js yiqildi'); }
      const GD = require('../assets/gaz-tarif.js').data;
      const nb = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '[\\s\\u00a0]');
      const PAGES = ['gaz-xarajat-kalkulyator.html', 'ru/gaz-xarajat-kalkulyator.html'];
      for (const f of PAGES) {
        if (!fs.existsSync(path.join(ROOT, f))) { why.push(f + ': yo\'q'); continue; }
        const h = rd(f);
        if (!/<script src="\/assets\/tarif-core\.js"><\/script>\s*(?:<script src="\/assets\/(?:tier-bar|prognoz)\.js"><\/script>\s*)*<script src="\/assets\/gaz-tarif\.js"><\/script>/.test(h)) why.push(f + ': tarif-core.js + gaz-tarif.js ulanmagan');
        // sahifa skriptida tarif raqamlari YO'Q (faqat gaz-tarif.js da)
        const inline = [...h.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
        const prices = GD.prices.concat([GD.noMeter.cooking, GD.noMeter.heating]).map((n) => String(n));
        for (const n of new Set(prices)) if (new RegExp('(?<![\\d.])' + nb(n).replace(/\[\\s\\u00a0\]/g, '[\\s\\u00a0]?') + '(?![\\d])').test(inline)) why.push(f + ': sahifa skriptida tarif raqami ' + n + ' (faqat assets/gaz-tarif.js da bo\'lsin)');
        if (/id="tariff"|id="gazNarx"/.test(h)) why.push(f + ': tekis narx maydoni');
        if (!/<script src="\/assets\/tier-bar\.js"><\/script>/.test(h) || h.indexOf('id="tierBar"') < 0) why.push(f + ': pog\'ona chizig\'i (tier-bar.js, #tierBar) ulanmagan');
        // manba va sana: natija ostida BIR marta (datanote), srcNote ichida sana yo'q
        const TDt = GD.tekshirilgan, TDa = GD.amalda;
        if (f.indexOf('ru/') === 0) { if (h.indexOf('data-note-ru="Тариф с ' + TDa + ', дата проверки: ' + TDt + '"') < 0) why.push(f + ': datanote tarif sanasi mos emas'); }
        else if (h.indexOf('data-note-uz="Tarif ' + TDa + ' dan, tekshirilgan sana: ' + TDt + '"') < 0) why.push(f + ': datanote tarif sanasi mos emas');
        if (/Tarif \{amalda\} dan|Тариф с \{amalda\}/.test(h)) why.push(f + ': tarif sanasi srcNote ichida ham qolgan');
        if (h.indexOf(GD.url) < 0 || h.indexOf(GD.season.url) < 0) why.push(f + ': manba havolalari (243-son, 204-son) yo\'q');
        // FAQ: kamida 5 savol, raqamlar gaz-tarif.js dan
        const seo = (h.match(/<section class="seo" id="seoBlock">([\s\S]*?)<\/section>/) || [])[1] || '';
        const qn = (seo.match(/<h2>/g) || []).length;
        if (qn < 5) why.push(f + ': FAQ ' + qn + ' ta savol (kamida 5)');
        const seoTxt = seo.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
        for (const n of new Set(prices)) if (!new RegExp(nb(n)).test(seoTxt)) why.push(f + ': FAQ/SEO matnida ' + n + ' yo\'q (gaz-tarif.js dan olinmagan?)');
        for (const lim of [GD.limits.heat[0], GD.limits.other[0], GD.limits.heat[1]]) if (!new RegExp(nb(lim)).test(seoTxt)) why.push(f + ': FAQ/SEO matnida chegara ' + lim + ' yo\'q');
        if (!/"@type":"FAQPage"/.test(h) || !/"@type":"WebApplication"/.test(h)) why.push(f + ': JSON-LD (WebApplication + FAQPage) yo\'q');
        if (/\bkWt\b|кW|кВт-соат|\bkW\b/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) why.push(f + ': "kW" / aralash alifbo');
      }
      // umumiy komponent tarif raqamlarini o'zida saqlamaydi (narxlar chaqiruvchidan keladi)
      if (/\b(?:1100|1\s?100|2300|2700|3300|1550)\b/.test(rd('assets/tier-bar.js').replace(/\/\*[\s\S]*?\*\//g, ''))) why.push('assets/tier-bar.js: tarif raqami yozilgan (komponent umumiy bo\'lishi kerak)');
      // saytga ulanish
      const sm = rd('sitemap.xml');
      for (const u of ['https://kalki.uz/gaz-xarajat-kalkulyator', 'https://kalki.uz/ru/gaz-xarajat-kalkulyator']) if (sm.indexOf('<loc>' + u + '</loc>') < 0) why.push('sitemap.xml da ' + u + ' yo\'q');
      const sw = rd('sw.js');
      for (const u of ["'/assets/gaz-tarif.js'", "'/assets/tier-bar.js'", "'/assets/tarif-core.js'", "'/gaz-xarajat-kalkulyator'", "'/ru/gaz-xarajat-kalkulyator'"]) if (sw.indexOf(u) < 0) why.push('sw.js precache\'da ' + u + ' yo\'q');
      if (rd('index.html').indexOf("href:'gaz-xarajat-kalkulyator'") < 0) why.push('index.html katalogida gaz kartochkasi yo\'q');
      for (const f of ['elektr-xarajat-kalkulyator.html', 'ru/elektr-xarajat-kalkulyator.html', 'gaz-xarajat-kalkulyator.html', 'ru/gaz-xarajat-kalkulyator.html']) {
        const h = rd(f), rel = (h.match(/<section class="section" id="related">[\s\S]*?<\/section>/) || [''])[0];
        if (!new RegExp('href="(/ru)?/?' + (/gaz-/.test(f) ? 'elektr' : 'gaz') + '-xarajat-kalkulyator"').test(rel)) why.push(f + ': "tegishli" blokda ' + (/gaz-/.test(f) ? 'elektr' : 'gaz') + ' havolasi yo\'q');
      }
      for (const f of ['aliment-kalkulyator.html', 'ru/aliment-kalkulyator.html']) if (!/href="(\/ru)?\/?gaz-xarajat-kalkulyator"/.test(rd(f))) why.push(f + ': "Barcha kalkulyatorlar" (xnav) da gaz yo\'q');
      // gaz tarifi boshqa sahifalarda qaytadan yozilmagan (mavsumli gaz narxi faqat gaz sahifasida)
      for (const f of sitePages().concat(sitePages().map((x) => 'ru/' + x)).filter((x) => fs.existsSync(path.join(ROOT, x)))) {
        if (/gaz-xarajat/.test(f) || /^(ru\/)?(index|404)\.html$/.test(f)) continue;
        const txt = rd(f).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
        if (/(?:isitish mavsumi|отопительн\w+ сезон)[^.]{0,200}\b(?:1[\s ]?100|2[\s ]?300|2[\s ]?700|3[\s ]?300)\b/i.test(txt)) why.push(f + ': mavsumli gaz narxi gaz sahifasidan tashqarida yozilgan');
      }
    } catch (e) { why.push(String(e.message || e).slice(0, 120)); }
    add(!why.length, '39. gaz pog\'onali tarifi: hisob qo\'lda qiymatlarga teng, tarif raqamlari faqat gaz-tarif.js da, FAQ/SEO shundan olinadi, manba+sana bir marta, sayt/sitemap/sw/index/xnav/tegishli bloklar ulangan', why.slice(0, 6).join(' | '));
  }

  /* ---------- 40. Oy oxiri prognozi (assets/prognoz.js): tarif raqami yo'q, serverga ketmaydi, sahifalar/FAQ/maxfiylik/sw ulangan ---------- */
  if (B('40')) {
    const why = [];
    try {
      const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
      try { execFileSync(process.execPath, [path.join(__dirname, 'test-prognoz.js')], { stdio: 'pipe' }); }
      catch (e) { why.push('tools/test-prognoz.js yiqildi (prognoz hisobi qo\'lda qiymatlarga teng emas)'); }
      const code = rd('assets/prognoz.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
      // tarif raqamlari (elektr + gaz narxlari) modulda YO'Q: ular sahifadan keladi
      const E = require('../assets/elektr-tarif.js').data, G = require('../assets/gaz-tarif.js').data;
      const prices = new Set([].concat(E.prices.std, E.prices.stove, G.prices, [G.noMeter.cooking, G.noMeter.heating]).map(String));
      for (const n of prices) if (new RegExp('(?<![\\d.,])' + n.replace(/\B(?=(\d{3})+(?!\d))/g, '[ \\u00a0]?') + '(?![\\d])').test(code.replace(/\b86400000\b/g, '').replace(/font-weight:\d+/g, ''))) why.push('assets/prognoz.js: tarif raqami ' + n + ' yozilgan (narxlar faqat elektr-tarif.js / gaz-tarif.js da)');
      // "serverga hech narsa ketmaydi": tarmoq chaqiruvlari yo'q
      if (/\bfetch\s*\(|XMLHttpRequest|sendBeacon|gtag\s*\(|WebSocket|new Image\s*\(/.test(code)) why.push('assets/prognoz.js: tarmoq/analitika chaqiruvi bor (ko\'rsatkichlar serverga ketmasligi kerak)');
      if (!/kalki_prognoz_|key:\s*'kalki_prognoz_/.test(rd('elektr-xarajat-kalkulyator.html')) || !/kalki_prognoz_gaz_v1/.test(rd('gaz-xarajat-kalkulyator.html')) || !/kalki_prognoz_elektr_v1/.test(rd('elektr-xarajat-kalkulyator.html'))) why.push('elektr va gaz uchun alohida localStorage kalitlari (kalki_prognoz_elektr_v1 / _gaz_v1) topilmadi');
      const sw = rd('sw.js');
      for (const u of ["'/assets/prognoz.js'", "'/assets/tier-bar.js'"]) if (sw.indexOf(u) < 0) why.push('sw.js precache\'da ' + u + ' yo\'q');
      for (const f of ['elektr-xarajat-kalkulyator.html', 'ru/elektr-xarajat-kalkulyator.html', 'gaz-xarajat-kalkulyator.html', 'ru/gaz-xarajat-kalkulyator.html']) {
        const h = rd(f);
        if (!/<script src="\/assets\/tier-bar\.js"><\/script>/.test(h) || !/<script src="\/assets\/prognoz\.js"><\/script>/.test(h)) why.push(f + ': tier-bar.js / prognoz.js ulanmagan');
        for (const id of ['modeProg', 'progBox', 'progAfter', 'calcGrid', 'tierBar', 'pastBox']) if (h.indexOf('id="' + id + '"') < 0) why.push(f + ': #' + id + ' yo\'q');
        const seo = (h.match(/<section class="seo" id="seoBlock">([\s\S]*?)<\/section>/) || [])[1] || '';
        if (!/Oy oxirida qancha to|Как узнать, сколько я заплачу в конце месяца/.test(seo)) why.push(f + ': FAQ\'da "Oy oxirida qancha to\'lashimni qanday bilaman?" savoli yo\'q');
        if (!/class="ib" data-ib="srcNote"/.test(h) || !/hint hint-c/.test(h)) why.push(f + ': prognoz rejimida yig\'iladigan izohlar (ⓘ Manba, .hint-c) yo\'q');
        if (/elektr-/.test(f) && h.indexOf('id="modeDev"') < 0) why.push(f + ': "Qurilmalar bo\'yicha" rejimi (#modeDev) yo\'q');
        if (/elektr-/.test(f)) for (const id of ['modeUse', 'modeMeter', 'kwhIn', 'prevIn', 'curIn']) if (h.indexOf('id="' + id + '"') < 0) why.push(f + ': #' + id + ' yo\'q');
        if (/id="modeDev" class="on"/.test(h) === false && /elektr-/.test(f)) why.push(f + ': standart rejim "Qurilmalar" bo\'lishi kerak');
      }
      // sana hisobi faqat kalendar yil/oy/kun bilan: UTC/toISOString/Date.UTC yo'q (vaqt zonasi xatosi bo'lmasin); faqat "bugun" — new Date()
      if (/toISOString|Date\.UTC|getUTC|getTimezoneOffset|toLocaleDateString|new Date\([^)]/.test(code)) why.push('assets/prognoz.js: UTC/vaqt zonasiga bog\'liq sana chaqiruvi bor');
      if ((code.match(/new Date\(\)/g) || []).length > 1) why.push('assets/prognoz.js: "bugun"dan boshqa joyda new Date() ishlatilgan');
      // tipografiya (pilot: elektr, gaz): tokenlar, ulanish, minimal o'lcham
      const typo = rd('assets/css/typo.css');
      for (const tk of ['--t-xs:0.875rem', '--t-s:0.9375rem', '--t-m:1.0625rem', '--t-ml:1.125rem', '--t-l:1.25rem', '--t-xl:1.5rem', '--t-2xl:2rem', '--t-3xl:2.75rem', '--t-lh-text:1.5', '--t-lh-head:1.2', '--sp-tight', '--sp-block']) if (typo.indexOf(tk) < 0) why.push('assets/css/typo.css: token ' + tk + ' yo\'q');
      for (const m of typo.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)) if (!/--t-/.test(m.input.slice(Math.max(0, m.index - 10), m.index)) && parseFloat(m[1]) < 14 && !/^\s*:root/.test('')) why.push('assets/css/typo.css: font-size ' + m[1] + 'px < 14');
      const tb = rd('assets/tier-bar.js').replace(/\/\*[\s\S]*?\*\//g, '');
      for (const m of tb.matchAll(/font-size:\s*(?:var\([^,]+,\s*)?(\d+(?:\.\d+)?)px/g)) if (parseFloat(m[1]) < 14) why.push('assets/tier-bar.js: font-size ' + m[1] + 'px < 14 (chiziq yozuvlari >= 14 px)');
      for (const f of ['elektr-xarajat-kalkulyator.html', 'ru/elektr-xarajat-kalkulyator.html', 'gaz-xarajat-kalkulyator.html', 'ru/gaz-xarajat-kalkulyator.html']) {
        const h = rd(f);
        if (!/<link rel="stylesheet" href="\/assets\/css\/typo\.css" id="typocss">/.test(h) || !/<body class="v2 typo2"/.test(h)) why.push(f + ': typo.css / body.typo2 ulanmagan');
        if (!/id="modeTip"/.test(h)) why.push(f + ': rejim izohi (#modeTip) yo\'q');
      }
      if (sw.indexOf("'/assets/css/typo.css'") < 0) why.push('sw.js precache\'da typo.css yo\'q');
      for (const [f, re] of [['maxfiylik.html', /hisoblagich ko.rsatkichlari faqat qurilmada saqlanadi/i], ['ru/maxfiylik.html', /Показания счётчика хранятся только на устройстве/]]) if (!re.test(rd(f))) why.push(f + ': hisoblagich ko\'rsatkichlari haqidagi qator yo\'q');
    } catch (e) { why.push(String(e.message || e).slice(0, 120)); }
    add(!why.length, '40. oy oxiri prognozi: hisob qo\'lda qiymatlarga teng, prognoz.js da tarif raqami va tarmoq chaqiruvi yo\'q, alohida localStorage kalitlari, elektr/gaz sahifalari, FAQ, maxfiylik qatori, sw precache ulangan', why.slice(0, 6).join(' | '));
  }

  /* 41. tipografiya butun saytda: typo2 + typo.css hamma sahifada, <14px shrift yo'q, har kalkulyator/generatorda 3 qadam */
  {
    const why = [];
    try {
      const SKIP = new Set(['offline.html']);
      const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/dizayn/pages.json'), 'utf8'));
      const files = [];
      for (const dir of ['', 'ru/', 'cyr/'].filter((d) => fs.existsSync(path.join(ROOT, d)))) for (const f of fs.readdirSync(path.join(ROOT, dir))) {
        if (!f.endsWith('.html') || SKIP.has(f) || /^yandex_|^google/.test(f)) continue;
        if (dir && !fs.statSync(path.join(ROOT, dir, f)).isFile()) continue;
        files.push(dir + f);
      }
      const SMALL = /font-size:\s*(\d+(?:\.\d+)?)px/g, SMALL_REM = /font-size:\s*(\d*\.?\d+)rem/g, STEPS_RE = /<ol class="qadamlar"/;
      const needSteps = new Set(pages.filter((x) => x.tur === 'kalkulyator' || x.tur === 'generator').map((x) => x.file));
      for (const f of files) {
        const h = fs.readFileSync(path.join(ROOT, f), 'utf8');
        if (f === '404.html' && !/typo2/.test(h)) { why.push(f + ': typo2 yo\'q'); continue; }
        if (!/<body[^>]*class="[^"]*\btypo2\b/.test(h)) why.push(f + ': body typo2 yo\'q');
        if (h.indexOf('id="typocss"') < 0) why.push(f + ': typo.css ulanmagan');
        let m; SMALL.lastIndex = 0;
        while ((m = SMALL.exec(h))) if (parseFloat(m[1]) < 14) { why.push(f + ': font-size ' + m[1] + 'px'); break; }
        SMALL_REM.lastIndex = 0; while ((m = SMALL_REM.exec(h))) if (parseFloat(m[1]) < 0.875) { why.push(f + ': font-size ' + m[1] + 'rem'); break; }
        if (!/class="tm2-fs"/.test(h) && f !== '404.html') why.push(f + ': shrift o\'lchami qatori yo\'q'); else if (f !== '404.html' && !/^cyr\//.test(f) && !/kalki_fs/.test(h)) why.push(f + ': langboot fs-big yo\'q');
        if (/font-size:\s*\d+(?:\.\d+)?px/.test(h.replace(/var\(--t-[a-z0-9]+,\s*\d+px\)/g, ''))) why.push(f + ': font-size px (rem bo\'lishi kerak)');
        if (needSteps.has(f.replace(/^(ru|cyr)\//, '')) && !STEPS_RE.test(h) && !/^(elektr|gaz)-xarajat-kalkulyator\.html$/.test(f.replace(/^(ru|cyr)\//, ''))   /* elektr/gaz: qadamlar prognoz.js orqali ish vaqtida (ol#pgSteps) */) why.push(f + ': 3 qadam bloki yo\'q');
      }
      for (const f of fs.readdirSync(path.join(ROOT, 'assets')).filter((x) => x.endsWith('.js')).map((x) => 'assets/' + x).concat(['assets/css/site.css', 'tools/site-chrome.js'])) {
        const h = fs.readFileSync(path.join(ROOT, f), 'utf8'); let m; SMALL.lastIndex = 0;
        while ((m = SMALL.exec(h))) if (parseFloat(m[1]) < 14) { why.push(f + ': font-size ' + m[1] + 'px'); break; }
      }
    } catch (e) { why.push(String(e.message || e).slice(0, 120)); }
    add(!why.length, '41. tipografiya: typo2 + typo.css hamma sahifada (UZ/RU/ЎЗ), qattiq <14px shrift yo\'q, har kalkulyator/generatorda 3 qadam bloki', why.slice(0, 6).join(' | '));
  }

  /* 42. kategoriya nomi bitta: ko'rinadigan matnda "Hayotiy"/"Ҳаётий" qolmasin (UZ/RU/ЎЗ, JS lug'atlari, menyu, OG rasm yorlig'i) — hamma joyda "Kundalik hayot".
         URL/slug'dagi "hayot" (cat-hayot, data-cat="hayot") ga TEGILMAYDI (SEO). */
  {
    const why = [];
    try {
      const files = [];
      for (const dir of ['', 'ru/', 'cyr/'].filter((d) => fs.existsSync(path.join(ROOT, d)))) for (const f of fs.readdirSync(path.join(ROOT, dir))) if (f.endsWith('.html') && fs.statSync(path.join(ROOT, dir, f)).isFile()) files.push(dir + f);
      for (const f of fs.readdirSync(path.join(ROOT, 'assets')).filter((x) => x.endsWith('.js'))) files.push('assets/' + f);
      files.push('tools/site-chrome.js', 'tools/og-images.js');
      for (const f of files) { const h = fs.readFileSync(path.join(ROOT, f), 'utf8'); if (/Hayotiy|Ҳаётий|ҳаётий/.test(h)) why.push(f); else if (/["'>]Жизнь["'<]/.test(h)) why.push(f + ' (RU: "Жизнь" -> "Повседневная жизнь")'); }
      for (const f of ['ru/index.html', 'cyr/kredit-kalkulyator.html'].filter((x) => fs.existsSync(path.join(ROOT, x)))) { const h = fs.readFileSync(path.join(ROOT, f), 'utf8'); if (/Kundalik hayot/.test(h.replace(/data-lf-uz="[^"]*"/g, '')) && f.startsWith('ru/')) { /* RU sahifada o'zbekcha yorliq faqat data-lf-uz/lug'atda bo'lishi mumkin */ } }
      const ru = fs.readFileSync(path.join(ROOT, 'ru/index.html'), 'utf8');
      if (!/hayot:"Повседневная жизнь"/.test(ru)) why.push('ru/index.html: catNames.hayot "Повседневная жизнь" emas');
    } catch (e) { why.push(String(e.message || e).slice(0, 120)); }
    add(!why.length, '42. kategoriya nomi bitta: ko\'rinadigan matnda "Hayotiy"/"Ҳаётий" yo\'q (RU: "Повседневная жизнь")', why.slice(0, 8).join(' | '));
  }

  /* 43. SEO gigiyenasi (2026-12, GSC: /ru/ru/… va /cyr/… 404, ?lang= «canonical variant» 77 ta, «переадресация»):
         statik HTML'da (skriptlardan tashqari) ?lang= va /cyr/ havolasi yo'q, ichki <a href> nisbiy emas (/ bilan), canonical toza (parametrsiz),
         hreflang faqat uz / ru / x-default (uz-Cyrl va /cyr/ yo'q), WebSite JSON-LD'da SearchAction yo'q, sitemap'da /cyr/ va «?» yo'q,
         _headers: fayllar (json/apk/xlsx/docx, /data/) — X-Robots-Tag: noindex; robots.txt ularni bloklamaydi. */
  {
    const why = [];
    try {
      const files = [];
      for (const dir of ['', 'ru/', 'kaloriya/', 'ru/kaloriya/', 'ilova/']) { if (!fs.existsSync(path.join(ROOT, dir))) continue; for (const f of fs.readdirSync(path.join(ROOT, dir))) if (f.endsWith('.html') && !/^(yandex|admin)/.test(f)) files.push(dir + f); }
      const rel = [], lang = [], cyr = [], canon = [], hl = [];
      for (const f of files) {
        const h = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/<script[\s\S]*?<\/script>/gi, '');
        for (const m of h.matchAll(/<a\b[^>]*?\shref="([^"]*)"/gi)) {
          const v = m[1];
          if (/[?&]lang=/.test(v)) lang.push(f + ': ' + v);
          if (/^(https:\/\/kalki\.uz)?\/cyr(\/|$)/.test(v)) cyr.push(f + ': ' + v);
          if (v && !/^([a-z][a-z0-9+.\-]*:|\/|#|\?)/i.test(v) && f !== '404.html') rel.push(f + ': ' + v);
        }
        const c = /<link rel="canonical" href="([^"]*)"/.exec(h); if (c && /[?#]/.test(c[1])) canon.push(f + ': ' + c[1]);
        for (const m of h.matchAll(/<link rel="alternate" hreflang="([^"]*)" href="([^"]*)"/g)) if (!/^(uz|ru|x-default)$/.test(m[1]) || /\/cyr\/|[?]/.test(m[2])) hl.push(f + ': ' + m[1] + ' ' + m[2]);
      }
      if (rel.length) why.push('nisbiy havola ' + rel.length + ' (' + rel.slice(0, 2).join('; ') + ')');
      if (lang.length) why.push('?lang= havola ' + lang.length + ' (' + lang.slice(0, 2).join('; ') + ')');
      if (cyr.length) why.push('/cyr/ havola ' + cyr.length + ' (' + cyr.slice(0, 2).join('; ') + ')');
      if (canon.length) why.push('canonical parametrli: ' + canon.slice(0, 2).join('; '));
      if (hl.length) why.push('hreflang (faqat uz/ru/x-default): ' + hl.slice(0, 2).join('; '));
      for (const f of ['index.html', 'ru/index.html']) if (/SearchAction|search_term_string/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))) why.push(f + ': SearchAction');
      const sm = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
      if (/<loc>[^<]*(\/cyr\/|\?)[^<]*<\/loc>/.test(sm)) why.push('sitemap: /cyr/ yoki parametrli URL');
      const hd = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');
      for (const r of ['/data/*', '/*.json', '/*.apk', '/*.xlsx', '/*.docx']) if (!new RegExp('^' + r.replace(/[.*]/g, '\\$&') + '\\n  X-Robots-Tag: noindex', 'm').test(hd)) why.push('_headers: ' + r + ' noindex yo\'q');
      if (/^Disallow:\s*\/(data|ilova|.*\.(json|apk|xlsx|docx))/m.test(fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8'))) why.push('robots.txt fayllarni bloklaydi (noindex ko\'rinmaydi)');
    } catch (e) { why.push(String(e.message || e).slice(0, 120)); }
    add(!why.length, '43. SEO gigiyenasi: ichki havolalar absolyut, ?lang= va /cyr/ havolasi yo\'q, canonical toza, hreflang uz/ru/x-default, SearchAction yo\'q, sitemap toza, fayllar noindex', why.slice(0, 6).join(' | '));
  }

  /* ---------- 44. KalkiFit proksisi: middleware, sw.js va tekshiruvlar bir xil yo'llarni KalkiFit deb biladi ----------
     KalkiFit alohida repo/loyiha (kalkifit.pages.dev); kalki.uz/kalkifit manzili functions/_middleware.js proksisi orqali. */
  if (B('44')) {
    const why = [];
    try {
      const mw = await import(require('url').pathToFileURL(path.join(ROOT, 'functions', '_middleware.js')).href);
      const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), m = swSrc.match(/const KF_YOL = (\/.*\/);/);
      const swRe = m ? eval(m[1]) : null; /* eslint-disable-line no-eval -- sw.js dagi regex literal */
      if (!swRe) why.push('sw.js: KF_YOL topilmadi');
      const KF = ['/kalkifit', '/kalkifit/', '/ru/kalkifit', '/kalkifit-sw.js', '/kalkifit.webmanifest', '/kalkifit/assets/kalkifit-app.js', '/kalkifit-dz/a.html', '/admin', '/admin/kalkifit-statistika', '/ilova/', '/ru/ilova', '/api/kalkifit', '/api/push/obuna', '/api/stat', '/api/kalkifit-quota', '/assets/kalkifit-app.js', '/assets/ovqat/osh-128.webp'];
      const SAYT = ['/', '/ru/', '/rozgor', '/ru/rozgor', '/kaloriya-kalkulyator', '/ilovalar', '/assets/lang.js', '/assets/app-kit.js', '/assets/css/appkit.css', '/api/zaxira', '/api/akkaunt/kirish', '/api/ariza', '/sw.js', '/kaloriya/osh'];
      KF.forEach((p) => { if (!mw.kfYol(p)) why.push('middleware uzatmaydi: ' + p); if (swRe && !swRe.test(p)) why.push('sw.js ushlab qoladi: ' + p); });
      SAYT.forEach((p) => { if (mw.kfYol(p)) why.push('middleware sayt yo\'lini uzatadi: ' + p); if (swRe && swRe.test(p)) why.push('sw.js sayt yo\'lini o\'tkazib yuboradi: ' + p); if (KF_PROKSI.proksida(p)) why.push('kalkifit-proksi.cjs: ' + p); });
      ['/kalkifit', '/ru/kalkifit', '/ilova/', '/admin'].forEach((p) => { if (!KF_PROKSI.proksida(p)) why.push('kalkifit-proksi.cjs bilmaydi: ' + p); });
      if (/'\/kalkifit|'\/assets\/kalkifit-|'\/ru\/kalkifit/.test(swSrc.slice(swSrc.indexOf('const ASSETS = ['), swSrc.indexOf('];', swSrc.indexOf('const ASSETS = ['))))) why.push('sw.js precache\'da KalkiFit fayli');
      if (!/k\.indexOf\('kalkifit-'\) !== 0/.test(swSrc)) why.push('sw.js activate kalkifit-* keshlarini o\'chiradi');
      const routes = JSON.parse(fs.readFileSync(path.join(ROOT, '_routes.json'), 'utf8')).include;
      ['/kalkifit*', '/ru/kalkifit*', '/admin/*', '/ilova/*', '/api/*', '/data/*', '/assets/kalkifit-*'].forEach((r) => { if (routes.indexOf(r) < 0) why.push('_routes.json: ' + r + ' yo\'q'); });
      if (routes.length > 100) why.push('_routes.json: ' + routes.length + ' qoida (Pages chegarasi 100)');
    } catch (e) { why.push(String(e.message || e).slice(0, 160)); }
    add(!why.length, '44. KalkiFit proksisi: middleware/sw.js/tekshiruvlar yo\'llari mos, sw.js KalkiFit\'ni keshlamaydi, _routes.json qamrovi', why.join(' | '));
  }

  /* ---------- hisobot ---------- */
  console.log('=== kalki.uz yakuniy tekshiruv ===');
  results.forEach((r) => console.log((r.ok ? 'OK   ' : r.warn ? 'OGOH ' : 'FAIL ') + r.name + (r.extra ? ' — ' + r.extra : '')));
  const warns = results.filter((r) => !r.ok && r.warn).length;
  const bad = results.filter((r) => !r.ok && !r.warn).length;
  if (warns) console.log('\n' + warns + ' ta ogohlantirish (kritik emas)');
  console.log('\n' + (bad ? bad + ' ta band yiqildi' : results.length + ' band: hammasi o\'tdi'));
  process.exit(bad ? 1 : 0);
})();

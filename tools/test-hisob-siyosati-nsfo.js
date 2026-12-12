#!/usr/bin/env node
/* Hisob siyosati generatori — NSFO (MHMS, 2027) / NSBU (2026) rejimlari.
   1) Kutubxona (assets/hisobsiyosati.js + data/hisob-siyosati.json): 3 faoliyat × QQS (6 profil) × UZ/RU × har variant —
      NSFO hujjati to'liq (bo'sh joy, null/undefined, «[… to'ldiriladi]» yo'q), NSBU/НСБУ/BHMS/БҲМС atamasi tushmagan,
      bo'limlar ketma-ket raqamlangan, buyruq namunasi NSFO'ga mos.
   2) Sahifa (jsdom, skriptlar ishlaydi): standart holat NSFO; savollar → NSFO / MSFO / budjet («mos emas», Word o'chiq);
      NSBU rejimi eski hujjatni beradi; inline JSON = data/hisob-siyosati.json; o'tish bloki va SEO kalit so'zlari bor.
   Manbalar: docs/nsfo-tasdiqlash.md. */
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = path.join(__dirname, '..');
let fail = 0, ok = 0;
const T = (c, msg, extra) => { if (c) ok++; else { fail++; console.log('  ✗ ' + msg + (extra ? ' — ' + extra : '')); } };

const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/hisob-siyosati.json'), 'utf8'));
global.window = { KalkiDoc: { blank: (n) => '{{_' + (n || 14) + '}}' } };
global.sessionStorage = { removeItem() {} };
const HS = require(path.join(ROOT, 'assets/hisobsiyosati.js'));

const PROFILES = { savdo: ['P1', 'P2'], ishlab_chiqarish: ['P3', 'P4'], xizmat: ['P5', 'P6'] };
const ESKI = /NSBU|НСБУ|BHMS|БҲМС|BXMS|\bБХМС\b/;
const BOSH = /buxgalter tomonidan to'ldiriladi|заполняется бухгалтером|\bnull\b|\bundefined\b|NaN/;
const docText = (bl) => bl.map((b) => [b.text, ...(b.left || []), ...(b.right || [])].filter(Boolean).join(' ')).join('\n');

/* ---------- 1) kutubxona ---------- */
console.log('1) Kutubxona: profil × til × variant');
for (const [fa, ps] of Object.entries(PROFILES)) {
  ['yoq', 'ha'].forEach((qqs, i) => {
    const profil = HS.resolveProfile(fa, qqs);
    T(profil === ps[i], fa + '/' + qqs + ' → ' + ps[i], profil);
    for (const lang of ['uz', 'ru']) {
      const bands = HS.bandsFor(DATA, 'BUP', profil, 'NSFO');
      // har band uchun har variant bir marta tanlanadi (variantlar soni bo'yicha aylanish)
      const maxV = Math.max(...bands.map((b) => (b.variantlar || []).length));
      for (let k = 0; k < maxV; k++) {
        const variants = {};
        bands.forEach((b) => { const v = b.variantlar || []; if (v.length) variants[b.id] = v[k % v.length].kod; });
        const bl = HS.buildDocBlocks({ data: DATA, hujjat: 'BUP', profil, lang, variants, rejim: 'NSFO', title: 'X', subtitle: 'Y', reqLines: ['Tashkilot: A'] });
        const txt = docText(bl);
        const tag = profil + ' ' + lang + ' v' + k;
        T(!ESKI.test(txt), tag + ': NSFO hujjatida eski standart atamasi yo\'q', (txt.match(ESKI) || [''])[0] + ' … ' + txt.slice(Math.max(0, txt.search(ESKI) - 60), txt.search(ESKI) + 20));
        T(!BOSH.test(txt), tag + ': bo\'sh joy / null / «to\'ldiriladi» yo\'q', (txt.match(BOSH) || [''])[0]);
        T(!/\{(?!\{_\d+\}\})/.test(txt.replace(/\{\{_\d+\}\}/g, '')), tag + ': ochilmagan {shablon} yo\'q');
        T(bl.every((b) => b.k === 'gap' || b.k === 'sig' || (typeof b.text === 'string' && b.text.trim().length > 0)), tag + ': har blokda matn bor');
        const lat = lang === 'uz' ? /[А-Яа-яЁё]/ : /\b(va|uchun|bo'yicha|hisob)\b/;
        T(!lat.test(txt.replace(/«[^»]*»/g, '')), tag + ': til aralashmagan', (txt.match(lat) || [''])[0]);
        if (k === 0) {
          const hs = bl.filter((b) => b.k === 'h' && /^[IVX]+\. /.test(b.text)).map((b) => b.text.split('.')[0]);
          const R = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
          T(hs.length >= 7 && hs.every((r, j) => r === R[j]), tag + ': bo\'limlar ketma-ket raqamlangan', hs.join(','));
          const need = lang === 'uz'
            ? ['2-sonli MHMS', 'Hisob baholari', 'Xatolarni tuzatish', "Hisob siyosatini o'zgartirish", "MHMSni dastlabki qo'llash", 'Faoliyatning uzluksizligi', '2027-yil 1-yanvardan', 'BUYRUQ NAMUNASI', '11-moddasi']
            : ['НСФО №2', 'Учётные оценки', 'Исправление ошибок', 'Изменение учётной политики', 'Первоначальное применение НСФО', 'Непрерывность деятельности', '1 января 2027 года', 'ОБРАЗЕЦ ПРИКАЗА', 'статьёй 11'];
          need.forEach((w) => T(txt.includes(w), tag + ': «' + w + '» bor'));
          // har band oxirida huquqiy asos qatori (Konseptual asos / MHMS / Qonun band raqami bilan)
          const pre = lang === 'uz' ? 'Asos: ' : 'Основание: ';
          const refs = bl.filter((b) => b.k === 'p' && b.text.startsWith(pre)).map((b) => b.text);
          T(refs.length === bands.length, tag + ': har bandda asos qatori (' + refs.length + '/' + bands.length + ')');
          const okRef = lang === 'uz'
            ? /^Asos: ((Konseptual asos|[12]-sonli MHMS|«Buxgalteriya hisobi to'g'risida»gi Qonun), [\d–, ]+-(band|bandlar|modda|moddalar)(; |\.$))+$/
            : /^Основание: ((Концептуальные основы|НСФО №[12]|Закон «О бухгалтерском учёте»), (п\.|пп\.|ст\.) [\d–, ]+(; |\.$))+$/;
          const bad = refs.filter((r) => !okRef.test(r));
          T(!bad.length, tag + ': asos qatorlari faqat Konseptual asos / MHMS / Qonun, raqam bilan', bad[0]);
        }
      }
      // NSBU rejimi o'zgarmagan: eski bandlar, NSFO bandlari yo'q
      const nb = HS.bandsFor(DATA, 'BUP', profil, 'NSBU');
      T(nb.every((b) => !/^nsfo_/.test(b.id)) && nb.some((b) => b.id === 'bup_ozgartirish_tartibi'), profil + ' ' + lang + ': NSBU rejimi eski bandlar bilan');
      const nbt = docText(HS.buildDocBlocks({ data: DATA, hujjat: 'BUP', profil, lang, rejim: 'NSBU', title: 'X' }));
      T(/NSBU №1|НСБУ №1/.test(nbt), profil + ' ' + lang + ': NSBU buyrug\'i NSBU №1 ga tayanadi');
      T(!/^(Asos|Основание): /m.test(nbt), profil + ' ' + lang + ': NSBU hujjatiga NSFO asos qatorlari tushmagan');
      // Soliq hisob siyosati rejimga bog'liq emas
      const n1 = docText(HS.buildDocBlocks({ data: DATA, hujjat: 'NUP', profil, lang, rejim: 'NSFO', title: 'X' }));
      const n2 = docText(HS.buildDocBlocks({ data: DATA, hujjat: 'NUP', profil, lang, rejim: 'NSBU', title: 'X' }));
      T(n1 === n2 && /77/.test(n1), profil + ' ' + lang + ': soliq hisob siyosati ikkala rejimda bir xil (Soliq kodeksi 77-modda)');
    }
  });
}
// har NSFO bandida manba bor
DATA.bandlar.filter((b) => /^nsfo_/.test(b.id)).forEach((b) => {
  T(/lex\.uz/.test(b.asos_url || '') && /MHMS/.test(b.asos_nomi || ''), b.id + ': manba (lex.uz + MHMS) ko\'rsatilgan');
  T((b.variantlar || []).every((v) => v.matn_uz && v.matn_ru && v.holat === 'TASDIQLANGAN'), b.id + ': har variantda UZ+RU matn');
});

/* ---------- 2) sahifa (jsdom) ---------- */
console.log('2) Sahifa (jsdom)');
const html = fs.readFileSync(path.join(ROOT, 'hisob-siyosati-generatori.html'), 'utf8');
const inl = JSON.parse(html.match(/id="hisobsiyosati-data">([\s\S]*?)<\/script>/)[1]);
T(JSON.stringify(inl) === JSON.stringify(DATA), 'sahifa ichidagi JSON = data/hisob-siyosati.json');

function page(lang, saved) {
  // faqat sahifaning o'z skriptlari (docgen + hisobsiyosati + ichki), tashqi/umumiy skriptlarsiz
  const inline = (f) => '<script>' + fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/<\/script/g, '<\\/script') + '</script>';
  const src = html
    .replace(/<script\b[^>]*\bsrc="[^"]*"[^>]*><\/script>/g, (m) => /assets\/docgen\.js/.test(m) ? inline('assets/docgen.js') : /assets\/hisobsiyosati\.js/.test(m) ? inline('assets/hisobsiyosati.js') : '')
    .replace(/<script id="(langboot|artlang)">[\s\S]*?<\/script>/g, '')
    .replace(/<html lang="uz"/, '<html lang="' + lang + '"');
  const dom = new JSDOM(src, {
    url: 'https://kalki.uz/' + (lang === 'ru' ? 'ru/' : '') + 'hisob-siyosati-generatori',
    runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(w) {
      w.alert = () => {}; w.gtag = () => {};
      if (saved) w.localStorage.setItem('kalki_hisobsiyosati_v1', JSON.stringify(saved));
    },
  });
  return new Promise((res) => dom.window.addEventListener('load', () => res(dom)));
}

(async () => {
  for (const lang of ['uz', 'ru']) {
    const dom = await page(lang);
    const w = dom.window, d = w.document, $ = (id) => d.getElementById(id);
    const tx = () => $('docBody').textContent;
    const click = (sel) => d.querySelector(sel).dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    const L = lang.toUpperCase();
    T(d.querySelector('#segRejim button.on').getAttribute('data-val') === 'NSFO', L + ': standart holat — NSFO');
    T(!ESKI.test(tx()) && !BOSH.test(tx()), L + ': NSFO ko\'rinishi to\'liq va eski atamasiz', (tx().match(ESKI) || tx().match(BOSH) || [''])[0]);
    T(/2-sonli MHMS|НСФО №2/.test(tx()), L + ': ko\'rinishda 2-sonli MHMS / НСФО №2');
    T(!$('wordBupBtn').disabled, L + ': NSFO — Word tugmasi faol');
    T(/MHMS|НСФО/.test($('rejimRes').textContent) && !$('rejimRes').classList.contains('bad'), L + ': natija — NSFO', $('rejimRes').textContent);
    T($('warnBlocked').style.display === 'none', L + ': NSFO rejimida «to\'ldiriladi» ogohlantirishi yashirin');
    // faoliyat × QQS (ko'rinish)
    for (const fa of Object.keys(PROFILES)) for (const q of ['yoq', 'ha']) {
      click('#segFaoliyat [data-val="' + fa + '"]'); click('#segQqs [data-val="' + q + '"]');
      T(!ESKI.test(tx()) && !BOSH.test(tx()) && $('docBody').querySelectorAll('.dg-h').length > 30, L + ' ' + fa + '/' + q + ': NSFO ko\'rinishi to\'liq');
    }
    // MSFO (JAET)
    click('#segPie [data-val="ha"]');
    T(!!$('unfitNote') && /MSFO|МСФО/.test($('unfitNote').textContent) && $('wordBupBtn').disabled, L + ': JAET → «generator mos emas, MSFO», Word o\'chiq');
    T($('rejimRes').classList.contains('bad'), L + ': JAET natijasi ogohlantirish rangida');
    click('#tabNup'); T(!$('unfitNote') && /77/.test(tx()), L + ': JAET — soliq hisob siyosati baribir chiqadi'); click('#tabBup');
    click('#segPie [data-val="yoq"]'); click('#segMsfo [data-val="ha"]');
    T(!!$('unfitNote') && $('wordBupBtn').disabled, L + ': ixtiyoriy MSFO → mos emas');
    click('#segMsfo [data-val="yoq"]'); click('#segBudjet [data-val="ha"]');
    T(!!$('unfitNote') && /[Bb]udjet|[Бб]юджет/.test($('unfitNote').textContent), L + ': budjet tashkiloti → mos emas');
    click('#segBudjet [data-val="yoq"]');
    T(!$('unfitNote') && !$('wordBupBtn').disabled, L + ': hamma «Yo\'q» → yana NSFO');
    // NSBU rejimi
    click('#segRejim [data-val="NSBU"]');
    T(/NSBU|НСБУ/.test(tx()) && !/Учётные оценки|Hisob baholari/.test(tx()), L + ': NSBU rejimi — eski hujjat');
    T($('secRejimBox').classList.contains('nsfo-off'), L + ': NSBU rejimida savollar yashirin');
    // saqlash
    const st = JSON.parse(w.localStorage.getItem('kalki_hisobsiyosati_v1')).state;
    T(st.rejim === 'NSBU', L + ': tanlov saqlanadi');
    // o'tish bloki va SEO
    const ot = $('otishBlock').textContent;
    T(lang === 'uz' ? /NSBU'dan NSFO'ga o'tish/.test(ot) && /2026-yil hisoboti/.test(ot) : /Переход с НСБУ на НСФО/.test(ot) && /за 2026 год/.test(ot), L + ': o\'tish bloki');
    T(lang === 'uz' ? /hisob siyosati 2027/i.test(d.title) && /NSFO/.test(d.title) : /учетная политика 2027/i.test(d.title) && /НСФО/.test(d.title), L + ': sarlavhada 2027 + NSFO', d.title);
    T(/2027/.test(d.querySelector('h1').textContent) && /NSFO|НСФО/.test(d.querySelector('h1').textContent), L + ': H1 da 2027 NSFO');
    const faq = JSON.parse((d.getElementById('faq-ld') || {}).textContent || '{}');
    T((faq.mainEntity || []).some((q) => /NSFO|НСФО/.test(q.name) && /2027/.test(q.name)), L + ': FAQ JSON-LD da NSFO 2027 savoli');
    dom.window.close();
  }
  // eski saqlangan holat (rejimsiz) → NSFO
  const dom2 = await page('uz', { state: { faoliyat: 'xizmat', qqs: 'ha', tab: 'BUP', variants: {} }, fields: {} });
  T(dom2.window.document.querySelector('#segRejim button.on').getAttribute('data-val') === 'NSFO', 'eski saqlangan holat → NSFO standart');
  dom2.window.close();

  console.log((fail ? '❌ ' : '✅ ') + ok + ' ta tekshiruv o\'tdi, ' + fail + ' ta yiqildi');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

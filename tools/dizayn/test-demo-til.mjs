// v124: NAMUNA (?demo=1) TILI — URL tili hurmat qilinadi (/ru/ → RU, ?lang=cyr → ЎЗ, aks holda UZ), foydalanuvchining saqlangan tili
//   (kalki_lang) O'ZGARMAYDI (bo'lmasa — yaratilmaydi). Sarlavhalar (Bugun · Tahlil · Yana), namuna taom nomlari va maslahat matni shu tilda.
//   Sabab (v122–v123): lang.js 360/900 ms da tilni saqlangan sozlamadan qayta qo'llardi; namunada localStorage o'qishlari namuna kalitlariga
//   yo'naltirilgani uchun «uz» tanlanib, /ru/ sahifa o'zbekchaga o'tib qolardi; decide() esa haqiqiy kalki_lang ga yozib qo'yardi.
//   node tools/dizayn/test-demo-til.mjs
import assert from 'node:assert/strict';
import { server, brauzerlar } from './sigmaslik-yadro.mjs'; import { pool } from './parallel.mjs';
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const { srv, BASE } = await server(); const B = await brauzerlar(); const br = B.chromium;
const CASES = { ru: { url: '/ru/kalkifit?demo=1', hd: ['Сегодня', 'Анализ', 'Ещё'], food: ['Яйцо', 'Плов'], lang: 'ru', scr: null }, cyr: { url: '/kalkifit?demo=1&lang=cyr', hd: ['Бугун', 'Таҳлил', 'Яна'], food: ['Тухум', 'Ош'], lang: 'uz', scr: 'cyr' }, uz: { url: '/kalkifit?demo=1', hd: ['Bugun', 'Tahlil', 'Yana'], food: ['Tuxum', 'Osh'], lang: 'uz', scr: null } };
const LAT = /\b[A-Za-z]{3,}\b/g, CYR = /[А-Яа-яЁёЎўҚқҒғҲҳ]/, OKLAT = /^(KalkiFit|Kalki|kkal|ml|AI|ID|PDF|CSV|Telegram|Google|kalki|uz)$/;
const jobs = []; for (const t of Object.keys(CASES)) for (const saved of [null, 'uz', 'ru', 'cyr']) if (saved !== t) jobs.push({ t, saved });
try {
  await pool(jobs, 3, async ({ t, saved }) => {
    const C = CASES[t], tag = t + ' (saqlangan: ' + saved + ')';
    const c = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); await c.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    await c.route(/googlesyndication|googletagmanager|google-analytics|fonts\.g/, (r) => r.abort());
    await c.addInitScript((s) => { if (!sessionStorage.getItem('__t')) { sessionStorage.setItem('__t', '1'); if (s) localStorage.setItem('kalki_lang', s); } }, saved);
    const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    try {
      await p.goto(BASE + C.url, { waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await p.waitForTimeout(1300);          // lang.js qayta qo'llash (360/900 ms) dan keyin
      assert.equal(p.url(), BASE + C.url, tag + ': boshqa tilga yo\'naltirildi');
      const st = await p.evaluate(() => ({ lang: document.documentElement.lang, scr: document.documentElement.getAttribute('data-script'), hd: document.getElementById('todayHd').textContent.trim(), meals: document.querySelector('.sl-meals').innerText, adv: (document.querySelector('.sl-adv') || {}).innerText || '' }));
      assert.equal(st.lang, C.lang, tag + ': html lang'); assert.equal(st.scr, C.scr, tag + ': yozuv'); assert.equal(st.hd, C.hd[0], tag + ': Bugun sarlavhasi');
      for (const f of C.food) assert.ok(st.meals.includes(f), tag + ': taom nomi «' + f + '» yo\'q: ' + st.meals.slice(0, 120));
      assert.ok(st.adv.length > 10, tag + ': maslahat kartasi bo\'sh');
      const txt = st.meals + '\n' + st.adv;
      if (t === 'uz') assert.ok(!CYR.test(txt), tag + ': o\'zbekcha sahifada kirill: ' + txt.match(/.{0,20}[А-Яа-яЁёЎўҚқҒғҲҳ].{0,20}/));
      else { const lat = (txt.match(LAT) || []).filter((w) => !OKLAT.test(w)); assert.deepEqual(lat, [], tag + ': lotin so\'zlar'); }
      for (const [v, h] of [['history', C.hd[1]], ['more', C.hd[2]]]) { await p.evaluate((x) => document.querySelector('[data-act=tab][data-v=' + x + ']').click(), v); await p.waitForTimeout(600); assert.equal((await p.textContent('#rzMain .sl-hd2 h2')).trim(), h, tag + ': ' + v + ' sarlavhasi'); }
      await p.waitForTimeout(400);
      const real = await p.evaluate(() => localStorage['kalki_lang'] === undefined ? null : localStorage['kalki_lang']);          // Storage nomli xususiyati — namuna yo'naltirishidan o'tmaydi
      assert.equal(real, saved, tag + ': foydalanuvchining saqlangan tili o\'zgardi');
      assert.deepEqual(errs, [], tag);
    } finally { await c.close(); }
  });
  ok('?demo=1: /ru/ → RU, ?lang=cyr → ЎЗ, oddiy → UZ (' + jobs.length + ' holat: saqlangan til yo\'q / boshqa til) — sarlavhalar (Bugun · Tahlil · Yana), taom nomlari, maslahat matni shu tilda; boshqa URL\'ga o\'tmaydi; kalki_lang o\'zgarmaydi');
  console.log('Hammasi o\'tdi (' + n + ').');
} finally { srv.close(); await br.close(); if (B.webkit) await B.webkit.close(); }

// v122: FAOLLIK NAMUNASI — kalki.uz/kalkifit?maktub=demo&s=1…6: 6 senariy × 320/390 px × 3 uslub (hazil/jiddiy/qattiq) × 3 til (UZ/ЎЗ/RU).
//   Til va uslub — foydalanuvchining joriy sozlamasidan (havola doim /kalkifit; RU → /ru/kalkifit, ЎЗ → &lang=cyr ga o'zi o'tadi); «Namuna · N/6» belgisi;
//   tugmalar — faqat «Namuna rejimi — saqlanmadi» toast'i; tugma matni kesilmaydi, karta boshqa kartalar ustiga tushmaydi;
//   foydalanuvchi ma'lumoti (localStorage) O'ZGARMAYDI, /api/* so'rov yo'q.      node tools/dizayn/test-faollik-demo.mjs
import assert from 'node:assert/strict'; import path from 'node:path'; import fs from 'node:fs'; import { createRequire } from 'node:module';
import { server, brauzerlar, seed, ROOT } from './sigmaslik-yadro.mjs'; import { pool } from './parallel.mjs';
const require = createRequire(import.meta.url); const TR = require(path.join(ROOT, 'assets/translit.js')), M = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/maslahatchi-matn.json'), 'utf8'));
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const SC = { 1: { fk: 'down', k: 'fk_past', a: true }, 2: { fk: 'up', k: 'fk_yuqori', a: true }, 3: { fk: 'savol' }, 4: { fk: 'down', k: 'fk_past', a: true, gap: true }, 5: { fk: 'down', k: 'fk_tushun' }, 6: { fk: 'down', k: 'fk_min', floor: true } };
const TOAST = { uz: 'Namuna rejimi — saqlanmadi', ru: 'Режим образца — не сохранено' }, BADGE = { uz: 'Namuna', ru: 'Образец' };
const L2 = (l) => (l === 'ru' ? 'ru' : 'uz'), tx = (l, s) => (l === 'cyr' ? TR.translit(s) : s);
function variants(l, mode, key) { const L = L2(l), a = (M[L][mode] && M[L][mode][key]) || M[L].jiddiy[key] || []; return a.map((v) => v.split('{')[0].replace(/[\s—–:,(]+$/, '').trim()).filter((p) => p.length >= 6).map((p) => tx(l, p)); }
function fixture(mode) { const st = seed({ age: 60, prefs: { mslMode: mode, lola: { av: 'timur' } } }); st.profile.corr = 40; st.stepGoal = 9000; return JSON.stringify(st); }
const LAT = /[A-Za-z]{2,}/, CYR = /[А-Яа-яЁёЎўҚқҒғҲҳ]/;
const { srv, BASE } = await server(); const B = await brauzerlar(); const br = B.chromium;
const combos = []; for (const lang of ['uz', 'cyr', 'ru']) for (const mode of ['hazil', 'jiddiy', 'qattiq']) combos.push({ lang, mode });
let pages = 0, clicks = 0; const MSG = {};
try {
  await pool(combos, 3, async ({ lang, mode }) => {
    const c = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
    const api = []; await c.route('**/api/**', (r) => { api.push(r.request().method() + ' ' + r.request().url()); r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); });
    await c.route(/googlesyndication|googletagmanager|google-analytics|fonts\.g/, (r) => r.abort());
    const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    try {
      await p.goto(BASE + '/yoq-sahifa-404', { waitUntil: 'domcontentloaded' });
      await p.evaluate((a) => { localStorage.clear(); localStorage.setItem('kalki_fit', a.st); localStorage.setItem('kalki_lang', a.lang); localStorage.setItem('kalki_intro_v2', '1'); localStorage.setItem('kalki_news_kalkifit', '{"shown":999,"read":999}'); localStorage.setItem('kalki_fs', 'big'); }, { st: fixture(mode), lang });
      const snap = () => p.evaluate(() => Object.keys(localStorage).sort().map((k) => [k, localStorage[k]]));          // Storage nomli xususiyati — haqiqiy qiymat (prototip almashtirilgan bo'lsa ham)
      const before = await snap();
      for (const s of [1, 2, 3, 4, 5, 6]) for (const w of [320, 390]) {
        await p.setViewportSize({ width: w, height: 844 }); await p.goto(BASE + '/kalkifit?maktub=demo&s=' + s, { waitUntil: 'networkidle' }); await p.waitForSelector('#fkCard', { timeout: 8000 }); await p.waitForTimeout(250); pages++;
        const tag = lang + '/' + mode + '/s' + s + '/' + w, url = p.url(), e = SC[s];
        assert.ok(lang === 'ru' ? /\/ru\/kalkifit\?/.test(url) : !/\/ru\//.test(url), tag + ' — til sahifasi: ' + url); if (lang === 'cyr') assert.ok(/lang=cyr/.test(url), tag + ' ЎЗ: ' + url);
        const info = await p.evaluate(() => { const c0 = document.getElementById('fkCard'), b = document.querySelector('.rz-demo'), main = document.getElementById('rzMain');
          const r = c0.getBoundingClientRect(), over = [];
          [...main.querySelectorAll('section, .rz-card, .sl-card')].filter((x) => x !== c0 && !c0.contains(x) && !x.contains(c0) && x.getClientRects().length).forEach((x) => { const q = x.getBoundingClientRect(), ix = Math.min(r.right, q.right) - Math.max(r.left, q.left), iy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if (ix > 1 && iy > 1) over.push((x.id || x.className) + ' ' + Math.round(iy) + 'px'); });
          const clip = []; c0.querySelectorAll('.rz-btn, .rz-chip, .fk-t, p, li').forEach((x) => { const q = x.getBoundingClientRect(); if (q.right > innerWidth + 1 || q.left < -1) clip.push('chiqib ketdi: ' + x.textContent.trim().slice(0, 40)); if (x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 2) clip.push('kesildi: ' + x.textContent.trim().slice(0, 40)); });
          return { fk: c0.getAttribute('data-fk'), k: c0.getAttribute('data-k'), badge: b ? b.textContent : '', text: c0.innerText.replace(/\s+/g, ' ').trim(), body: (document.getElementById('fkB') || {}).textContent || '', gap: !!document.getElementById('fkGap'), fka: !!c0.querySelector('[data-act=fka]'), over, clip }; });
        assert.equal(info.fk, e.fk, tag); if (e.k) assert.equal(info.k, e.k, tag);
        assert.ok(info.badge.indexOf(tx(lang, BADGE[L2(lang)])) === 0 && info.badge.indexOf(s + '/6') > 0, tag + ' — belgi: ' + info.badge);
        assert.deepEqual(info.over, [], tag + ' — boshqa karta ustiga tushdi'); assert.deepEqual(info.clip, [], tag + ' — matn kesildi');
        if (lang === 'uz') assert.ok(!CYR.test(info.text), tag + ' uz: ' + info.text); else assert.ok(!LAT.test(info.text), tag + ' ' + lang + ': ' + info.text);
        assert.equal(info.gap, !!e.gap, tag + ' — telefon uyda izohi'); assert.equal(info.fka, !!e.a, tag + ' — me\'yor tugmasi');
        if (e.floor) assert.ok(info.text.includes(tx(lang, L2(lang) === 'ru' ? 'Норма на безопасном минимуме' : "Me'yor xavfsiz minimumda")), tag + ' — minimum izohi');
        const key = e.k || 'fk_savol', vs = variants(lang, mode, key), txt0 = e.k ? info.body : info.text; assert.ok(!vs.length || vs.some((v) => txt0.includes(v)), tag + ' — uslub (' + mode + ') matni emas: ' + txt0);
        if (w === 390) MSG[lang + '|' + mode + '|' + s] = info.text;
        /* tugmalar — faqat toast, karta joyida, hech narsa saqlanmaydi */
        if (w === 390) {
          const acts = e.fk === 'savol' ? ['fkqsave', 'fkx'] : await p.$$eval('#fkCard .fk-act [data-act]', (L) => L.map((b) => b.getAttribute('data-act')));
          for (const a of acts) {
            if (a === 'fkqsave') { await p.click('#fkCard [data-g=ex] [data-v="2"]'); await p.click('#fkCard [data-g=st] [data-v="6000"]'); }
            await p.click('#fkCard [data-act=' + a + ']'); await p.waitForSelector('#rzToast', { state: 'visible', timeout: 3000 }); const t = (await p.textContent('#rzToast')).trim();
            assert.equal(t, tx(lang, TOAST[L2(lang)]), tag + ' ' + a + ' — toast: ' + t); assert.equal(await p.locator('#fkCard').count(), 1, tag + ' ' + a + ' — karta joyida'); clicks++;
          }
        }
      }
      await p.goto(BASE + '/yoq-sahifa-404', { waitUntil: 'domcontentloaded' }); const after = await snap();
      assert.deepEqual(after, before, lang + '/' + mode + ': foydalanuvchi localStorage o\'zgardi'); assert.deepEqual(api, [], lang + '/' + mode + ': /api so\'rovi ketdi'); assert.deepEqual(errs, [], lang + '/' + mode);
    } finally { await c.close(); }
  });
  ok('6 senariy × 320/390 px × 3 uslub × UZ/ЎЗ/RU — ' + pages + ' sahifa: kutilgan karta, «Namuna · N/6» belgisi, uslubga mos matn, til aralashmasiz; tugma/matn kesilmaydi, boshqa karta ustiga tushmaydi');
  ok(clicks + ' ta tugma bosildi — har safar faqat «Namuna rejimi — saqlanmadi», karta joyida');
  ok('foydalanuvchi ma\'lumoti: localStorage (holat, til, shrift, uslub) 9 kombinatsiyada ham AYNAN o\'zgarmagan; /api/* so\'rov 0; sahifa xatosi 0');
  ok('til — foydalanuvchi sozlamasidan: /kalkifit?maktub=demo → RU: /ru/kalkifit, ЎЗ: &lang=cyr (havola bitta)');
  for (const s of [1, 3, 6]) console.log('    s=' + s + ' ru/qattiq: ' + (MSG['ru|qattiq|' + s] || '').slice(0, 220));
  console.log('OK ' + n + '/4 faollik-demo');
} finally { try { srv.close && srv.close(); } catch (e) { } try { await B.chromium.close(); B.webkit && await B.webkit.close(); } catch (e) { } }

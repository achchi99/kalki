// Deploydan keyingi JONLI tekshiruv: kalki.uz/kalkifit (?demo=1 — haqiqiy ma'lumotga tegmaydi) Chromium + WebKit (Safari) da, UZ/RU × yorug'/Tun.
// Tekshiradi: piyola (svg.kp-liq) va bug' (.kp-cup.kp-on), qiyshayish ruxsati so'ralmaydi (requestPermission / deviceorientation tinglovchisi yo'q),
// konsol toza, gorizontal aylanish yo'q; ixtiyoriy skrinshot (OUT=<papka>, repoga EMAS).
//   node tools/dizayn/jonli-tekshir.mjs [https://kalki.uz] [--sw <versiya>]     (--sw: sw.js shu versiyaga yetguncha ≤ 5 daqiqa kutadi)
// WebKit bu mashinada HTTPS'ni ~/wk-libs/gio-tls (glib-networking) bilan ochadi — wk-env.mjs.
import assert from 'node:assert/strict'; import path from 'node:path';
import { chromium, webkit } from 'playwright'; import { track } from '../test-cleanup.cjs'; import { wkEnv } from './wk-env.mjs';
const args = process.argv.slice(2), BASE = (args.find((a) => /^https?:/.test(a)) || 'https://kalki.uz').replace(/\/$/, ''), OUT = process.env.OUT || '';
const SW = args.includes('--sw') ? args[args.indexOf('--sw') + 1] : '';
if (SW) { const t0 = Date.now(); for (;;) { const v = await fetch(BASE + '/sw.js?x=' + Date.now()).then((r) => r.text()).catch(() => ''); if (v.includes(SW)) break; assert.ok(Date.now() - t0 < 300000, 'sw.js ' + SW + ' 5 daqiqada chiqmadi'); await new Promise((ok) => setTimeout(ok, 10000)); } console.log('OK   sw.js:', SW); }
const SPY = () => { window.__perm = 0; window.__dor = 0; for (const C of [window.DeviceOrientationEvent, window.DeviceMotionEvent]) if (C) C.requestPermission = () => { window.__perm++; return Promise.resolve('denied'); };
  const ae = window.addEventListener; window.addEventListener = function (t, ...a) { if (/deviceorientation|devicemotion/.test(t)) window.__dor++; return ae.call(this, t, ...a); };
  try { localStorage.setItem('kalki_intro_v2', '1'); localStorage.setItem('kalki_no_fc', '1'); } catch (e) {} };
let bad = 0;
for (const [eng, launch] of [['chromium', () => chromium.launch()], ['webkit', () => webkit.launch({ env: wkEnv() })]]) {
  const b = track(await launch());
  try {
    for (const [lang, sch] of [['uz', 'light'], ['ru', 'dark'], ['uz', 'dark'], ['ru', 'light']]) {
      const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: sch, serviceWorkers: 'block' }); await c.addInitScript(SPY);
      const p = await c.newPage(), errs = []; p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', (e) => errs.push(String(e)));
      await p.goto(BASE + '/' + (lang === 'ru' ? 'ru/' : '') + 'kalkifit?demo=1&nocache=' + Date.now(), { waitUntil: 'networkidle', timeout: 60000 });
      await p.waitForFunction(() => document.querySelector('.kp-cup.kp-on'), null, { timeout: 15000 }).catch(() => {});
      const r = await p.evaluate(() => ({ piyola: !!document.querySelector('svg.kp-liq'), bug: !!document.querySelector('.kp-cup.kp-on'), tola: document.querySelectorAll('.kp-cup .kp-s').length, ruxsat: window.__perm, sensor: window.__dor, hscroll: document.documentElement.scrollWidth > innerWidth }));
      const ok = r.piyola && r.bug && r.tola === 4 && !r.ruxsat && !r.sensor && !r.hscroll && !errs.length; if (!ok) bad++;
      console.log((ok ? 'OK  ' : 'XATO'), eng, lang, sch, JSON.stringify(r), errs.length ? 'konsol: ' + JSON.stringify(errs.slice(0, 3)) : '');
      if (OUT) await p.screenshot({ path: path.join(OUT, ['jonli', eng, lang, sch].join('-') + '.png') });
      await c.close();
    }
  } finally { await b.close(); }
}
assert.equal(bad, 0, bad + ' ta jonli tekshiruv yiqildi'); console.log('\nJonli tekshiruv: Chromium + WebKit, UZ/RU × yorug\'/Tun — hammasi joyida');

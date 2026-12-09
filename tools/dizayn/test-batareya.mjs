// KalkiFit v57 → v132 (brauzer): batareya — kaloriya piyolasi (SVG + CSS, assets/kalkifit-piyola.js) bo'sh turganda CPU yemasin (bug' 20 s tinchlikdan keyin so'nadi).
// SMIL yo'q; ochilishda sikl yuradi va v132: bug' 20 s tinchlikdan keyin so'nadi; 23 s dan keyin Bugun ekranida birorta animatsiya/sikl yurmaydi; ko'rinmasa — to'xtaydi;
// reduced-motion — siklsiz, suyuqlik darhol o'z darajasida; oddiy qayta chizishda daraja qaytadan quyilmaydi, ovqat qo'shilsa ko'tariladi.
//   node tools/dizayn/test-batareya.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module'; import { chromium } from 'playwright'; import { track } from '../test-cleanup.cjs'; import { kut } from './kut.mjs';
const require = createRequire(import.meta.url); const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..'); const S = require(ROOT + '/assets/kalkifit-core.js'), D = S.dates, T0 = D.today(), Y0 = D.addDays(T0, -1);
const MT = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]); const f = [path.join(ROOT, p), path.join(ROOT, p + '.html')].find((x) => fs.existsSync(x) && fs.statSync(x).isFile()); if (!f) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((o) => srv.listen(0, o)); const BASE = 'http://localhost:' + srv.address().port; const b = track(await chromium.launch()); let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
function seed(kcal) { const st = S.emptyState(); st.setup = true; st.created = Date.now() - 9 * 864e5; st.trackStart = D.addDays(T0, -9); st.prefs = { tipsDone: true, introDone: true, lpTip: 1, yemayK: 1, jokes: false, ttAsked: 1, suvFrom: T0, hwSeen: T0, h_hafta: Date.now(), h_backup: Date.now(), crd: { ekran: { ok: 1 }, ilova: { ok: 1 }, akkaunt: { ok: 1 } }, fw: { x: [], d: T0 } };
  st.afsona = { a: {}, ok: {}, dq: { d: T0, id: 'a01', x: 1 } }; st.profile = { sex: 'm', age: 30, height: 175, weight: 80, act: 2, goal: 'lose' }; S.addWeight(st, T0, 80); S.addFood(st, T0, { meal: 'l', fid: 'osh', kcal, p: 19, f: 25, c: 80, g: 350, ts: 1 }); return st; }
async function open(o = {}) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  await c.addInitScript((a) => { if (!sessionStorage.getItem('__t0')) { sessionStorage.setItem('__t0', '1'); localStorage.setItem('kalki_fit', a); localStorage.setItem('kalki_news_kalkifit', '{"shown":999,"read":999}'); localStorage.setItem('kalki_no_intro', '1'); } }, JSON.stringify(seed(o.kcal || 665)));
  const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(String(e))); await p.route(/googlesyndication|googletagmanager|google-analytics|fonts\.g/, (r) => r.abort()); await p.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await p.goto(BASE + '/kalkifit', { waitUntil: 'networkidle' }); await p.waitForSelector('#kcalBtn svg.kp-liq', { state: 'attached' }); return p;
}
const cup = (p) => p.evaluate(() => { const c = window.KalkiPiyola._cup; return { run: c.run, lv: +c.lv.toFixed(4), tgt: +c.tgt.toFixed(4), pour: !!c.pour }; });
try {
  /* 1. SMIL yo'q; ochilishda sikl yuradi va tinch holatda o'zi to'xtaydi */
  let p = await open(); assert.equal(await p.locator('#kcalBtn animate, #kcalBtn animateTransform, #kcalBtn animateMotion, #kcalBtn set').count(), 0, 'SMIL yo\'q (CPU)');
  assert.equal((await cup(p)).run, true, 'ochilishda piyola sikli yuradi (quyilish)');
  ok('Piyola: SMIL yo\'q, ochilishda canvas sikli yuradi');
  /* 2. ko'rinmasa — sikl to'xtaydi; qaytganda davom */
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  let c = await kut(() => cup(p), (x) => !x.run); assert.equal(c.run, false, 'hidden — sikl to\'xtadi'); assert.ok(Math.abs(c.lv - c.tgt) < .002, 'to\'xtaganda suyuqlik o\'z darajasida: ' + JSON.stringify(c));
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  ok('Sahifa ko\'rinmasa (visibilitychange → hidden) piyola sikli to\'xtaydi, suyuqlik o\'z darajasida qoladi');
  /* 3. oddiy qayta chizish — qaytadan quyilmaydi; ovqat qo'shilsa — ko'tariladi */
  const t0 = (await cup(p)).tgt; await p.click('[data-act=tab][data-v=history]'); await p.waitForTimeout(300); await p.click('[data-act=tab][data-v=today]'); await p.waitForTimeout(200);
  c = await cup(p); assert.ok(!c.pour && c.lv > t0 * .7, 'tab qaytganda qaytadan quyilmaydi: ' + JSON.stringify(c));
  await p.click('[data-act=wadd]'); await p.waitForTimeout(150); c = await cup(p); assert.ok(!c.pour && c.tgt === t0, 'suv qo\'shish — daraja o\'zgarmaydi: ' + JSON.stringify(c));
  await p.evaluate(() => { const K = window.__kalkifit, t = K.S.dates.today(); K.S.addFood(K.state, t, { meal: 's', fid: 'olma', kcal: 80, p: 0, f: 0, c: 20, g: 150, ts: 2 }); K.render(); document.getElementById('kcalBtn').scrollIntoView({ block: 'center' }); });          // suv tugmasi sahifani pastga suradi — piyola ekrandan chiqsa sikl to'xtaydi (to'g'ri); qaytib ko'rinsa uyg'onadi
  c = await kut(() => cup(p), (x) => x.tgt > t0 && x.run); assert.ok(c.tgt > t0 && c.run, 'ovqat qo\'shildi — daraja ko\'tariladi, sikl uyg\'ondi: ' + JSON.stringify(c));
  ok('Oddiy qayta chizish (tab, suv) — piyola qaytadan quyilmaydi; ovqat qo\'shilsa daraja ko\'tariladi');
  /* 4. v132: 23 s dan keyin Bugun ekranida birorta animatsiya yoki sikl yurmaydi (bo'sh holat — CPU ~0) */
  await p.waitForTimeout(23000); const run = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => (a.animationName || a.constructor.name) + ' @' + (a.effect && a.effect.target ? (a.effect.target.id || a.effect.target.className.baseVal || a.effect.target.className) : '')));
  const other = run.filter((s) => !/^kpStm /.test(s)); assert.deepEqual(other, [], 'bo\'sh Bugun — bug\'dan boshqa yurayotgan animatsiya yo\'q'); assert.ok(run.length <= 4, 'bug\' — ko\'pi bilan 4 tola (CSS transform/opacity): ' + run);          /* v132 pardoz: bug\' piyola ko\'rinib turganda doimiy (foydalanuvchi tanlovi) */
  await p.evaluate(() => { const m = document.querySelector('.rz-main'); m.lastElementChild.scrollIntoView({ block: 'end' }); }); c = await kut(() => cup(p), (x) => !x.run); assert.equal(c.run, false, 'piyola ekrandan chiqdi — bug\' to\'xtadi'); assert.equal(await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.animationName === 'kpStm').length), 0, 'ekrandan chiqqanda kpStm yurmaydi'); assert.deepEqual(p.errs, []); await p.context().close();
  ok('v132: 23 s dan keyin faqat bug\' (≤ 4 CSS tola) yuradi, boshqa animatsiya yo\'q; piyola ekrandan chiqsa bug\' ham to\'xtaydi');
  /* 5. reduced-motion — siklsiz, suyuqlik darhol o'z darajasida */
  p = await open({ reduced: true }); c = await cup(p); assert.ok(!c.run && Math.abs(c.lv - c.tgt) < .001 && c.tgt > 0, 'reduced-motion: sikl yo\'q, daraja darhol: ' + JSON.stringify(c)); assert.equal(await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length), 0); await p.context().close();
  ok('prefers-reduced-motion — piyola harakatsiz, suyuqlik darhol o\'z darajasida');
  /* 6. v131: qiyshayish sensori va ruxsat so'rovi YO'Q — piyolani bosganda ham; bosish shu nuqtadan to'lqin (sirt qiyaligi ≤ 3°) va hisob oynasini ochadi */
  { const src = fs.readFileSync(ROOT + '/assets/kalkifit-piyola.js', 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''); assert.ok(!/deviceorientation|devicemotion|requestPermission|DeviceOrientationEvent|DeviceMotionEvent/i.test(src), 'piyola kodida sensor/ruxsat qolmasin'); }
  p = await open(); await p.evaluate(() => { window.__perm = 0; window.__lis = []; const spy = () => { window.__perm++; return Promise.resolve('denied'); }; window.DeviceOrientationEvent = { requestPermission: spy }; window.DeviceMotionEvent = { requestPermission: spy }; const ae = window.addEventListener; window.addEventListener = function (t, ...r) { if (/device(orientation|motion)/.test(t)) window.__lis.push(t); return ae.call(this, t, ...r); }; });
  { const bx = await p.locator('#kcalBtn').boundingBox(); await p.mouse.click(bx.x + bx.width * .25, bx.y + bx.height * .75); }
  const tap = await p.evaluate(() => new Promise((res) => setTimeout(() => res({ perm: window.__perm, lis: window.__lis, rip: document.querySelectorAll('#kcalBtn .kp-rp ellipse').length, sheet: !!document.querySelector('#rzSheet') && getComputedStyle(document.querySelector('#rzSheet')).display !== 'none' }), 250)));          // v132: choy yuzasida halqa to'lqin (SVG ellips, 1,3 s da so'nadi)
  assert.equal(tap.perm, 0, 'ruxsat so\'ralmadi'); assert.deepEqual(tap.lis, [], 'sensor tinglovchisi yo\'q'); assert.ok(tap.rip >= 1, 'bosilganda yuzada halqa to\'lqin: ' + JSON.stringify(tap)); assert.ok(tap.sheet, 'bosish hisob oynasini ochadi');
  await p.waitForTimeout(1600); assert.equal(await p.locator('#kcalBtn .kp-rp ellipse').count(), 0, 'to\'lqin so\'nib, o\'chadi');
  ok('piyola bosilganda: ruxsat so\'rovi va sensor yo\'q; shu nuqtadan halqa to\'lqin (so\'nadi), hisob oynasi ochiladi');
} catch (e) { console.error(e); process.exitCode = 1; } finally { await b.close(); srv.close(); }

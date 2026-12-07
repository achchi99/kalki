// KalkiFit: ovqat bazasi yangilanishi foydalanuvchiga yetadi (v126). HAQIQIY service worker bilan:
//   1) eski SW + eski baza (yangi taom yo'q) keshda  →  2) «deploy»: server yangi bazani beradi, sw.js O'ZGARMAGAN (eng yomon holat: eski SW hali yangilanmagan)
//   →  3) ilova ochiladi: eski baza bilan boshlanadi, FONDA yangisi olinadi, qayta ochish shart emas: yangi taom shu seansda topiladi
//   →  4) qayta ochilganda keshda yangisi (qayta yuklash yo'q); 5) POST /api/qidiruv ga baza versiyasi `b` qo'shiladi; offline — jim.
//   node tools/dizayn/test-baza-yangilanish.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
import { chromium } from 'playwright'; import { track } from '../test-cleanup.cjs';
const require = createRequire(import.meta.url); const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const S = require(path.join(ROOT, 'assets/kalkifit-core.js'));
const MT = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const NEW = fs.readFileSync(path.join(ROOT, 'data/ovqatlar.json'), 'utf8'), jn = JSON.parse(NEW), BV_NEW = jn.bv; assert.match(BV_NEW || '', /^[0-9a-f]{8}$/, 'data/ovqatlar.json da bv yo\'q (node tools/ovqatlar-build.js)');
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(ROOT, 'ilova/ovqatlar-versiya.json'), 'utf8')), { bv: BV_NEW }, 'ilova/ovqatlar-versiya.json baza bilan mos emas');
const YANGI = 'xash', QUERY = 'хаш суп'; assert.ok(jn.foods.some((f) => f.i === YANGI), YANGI + ' bazada yo\'q');
const OLD = JSON.stringify(Object.assign({}, jn, { bv: 'deadbeef', foods: jn.foods.filter((f) => f.i !== YANGI) }));
let deployed = false, hits = { bvFile: 0, bvData: 0, data: 0 }; const posts = [];
const srv = http.createServer((q, r) => { const u = q.url, p = decodeURIComponent(u.split('?')[0]);
  const send = (body, h = {}) => { r.writeHead(200, Object.assign({ 'Content-Type': 'application/json' }, h)); r.end(body); };
  if (p === '/data/ovqatlar.json') { if (/[?&]bv=/.test(u)) hits.bvData++; else hits.data++; return send(deployed ? NEW : OLD); }
  if (p === '/ilova/ovqatlar-versiya.json') { hits.bvFile++; return send(JSON.stringify({ bv: deployed ? BV_NEW : 'deadbeef' }), { 'Cache-Control': 'no-store' }); }
  if (p === '/api/qidiruv' && q.method === 'POST') { let b = ''; q.on('data', (c) => { b += c; }); q.on('end', () => { posts.push(b); r.writeHead(204); r.end(); }); return; }
  if (p === '/') return r.end();
  const f = [path.join(ROOT, p), path.join(ROOT, p + '.html')].find((c) => fs.existsSync(c) && fs.statSync(c).isFile()); if (!f) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
await new Promise((ok) => srv.listen(0, ok)); const BASE = 'http://localhost:' + srv.address().port; const b = track(await chromium.launch());
let n = 0; const log = (m) => { n++; console.log('OK  ', n + '.', m); };
const st = S.emptyState(); st.setup = true; st.created = Date.now() - 3 * 864e5; st.prefs = { baliqOff: true, yemayK: 1, jokes: false, hwSeen: S.dates.today(), ttAsked: 1 }; st.profile = { sex: 'm', age: 30, height: 175, weight: 80, act: 3, goal: 'lose' };
const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });                                  // serviceWorkers: ruxsat (haqiqiy SW)
await c.addInitScript((s) => { try { if (!localStorage.getItem('kalki_fit')) { localStorage.setItem('kalki_fit', JSON.stringify(s)); localStorage.setItem('kalki_lang', 'uz'); localStorage.setItem('kalki_intro_v2', '1'); localStorage.setItem('kalki_news_kalkifit', '{"shown":999,"read":999}'); } } catch (e) {} }, st);
const mk = async () => { const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(String(e))); await p.route(/googlesyndication|googletagmanager|google-analytics|fonts\.g|ga\.js/, (r) => r.abort()); await p.route('**/api/ovoz*', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"yoqilgan":true,"limit":15,"qoldi":12}' })); return p; };
const qid = async (p, q) => { await p.click('#mainAdd'); await p.waitForSelector('#fdQ'); await p.fill('#fdQ', q); await p.waitForTimeout(700); return p.evaluate(() => ({ none: !!document.querySelector('#fdRes .kq-none'), rows: [...document.querySelectorAll('#fdRes .sl-rw')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).slice(0, 3) })); };
const bvKesh = async (p) => p.evaluate(async () => { const ks = (await caches.keys()).filter((k) => /^kalki-static-/.test(k)); for (const k of ks) { const r = await (await caches.open(k)).match('/data/ovqatlar.json'); if (r) { const t = await r.text(); const m = /"bv":"([0-9a-f]{8})"/.exec(t.slice(0, 100)); return m ? m[1] : '?'; } } return null; });
try {
  /* 1. eski SW + eski baza */
  let p = await mk(); await p.goto(BASE + '/kalkifit', { waitUntil: 'networkidle' }); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(6000); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
  assert.equal(await bvKesh(p), 'deadbeef', 'SW keshida eski baza'); assert.ok(await p.evaluate(() => !!navigator.serviceWorker.controller), 'sahifa SW nazoratida');
  let r = await qid(p, QUERY); assert.ok(r.none || !/хаш|xash/i.test(r.rows.join('|')), 'eski bazada yangi taom yo\'q: ' + JSON.stringify(r)); log('eski SW + eski baza: «' + QUERY + '» topilmaydi (kesh = deadbeef)');
  await p.close();
  /* 2-3. deploy → ilova ochiladi → fonda yangi baza */
  deployed = true; hits = { bvFile: 0, bvData: 0, data: 0 };
  p = await mk(); await p.goto(BASE + '/kalkifit', { waitUntil: 'networkidle' }); await p.waitForTimeout(4500);       // 1,5 s + yuklash — fonda
  assert.equal(hits.bvFile >= 1, true, 'versiya fayli so\'raldi'); assert.equal(hits.bvData, 1, 'yangi baza BIR marta fonda olindi');
  r = await qid(p, QUERY); assert.ok(!r.none && /хаш|xash/i.test(r.rows.join('|')), 'qayta ochmasdan yangi taom topildi: ' + JSON.stringify(r)); log('deploydan keyin: ilova ochildi, hech narsa kutilmadi/qayta ochilmadi — «' + QUERY + '» topildi: ' + r.rows[0]);
  assert.equal(await bvKesh(p), BV_NEW, 'kesh yangilandi'); log('SW keshidagi baza ham yangilandi (' + BV_NEW + ')');
  assert.deepEqual(p.errs, []); await p.close();
  /* 4. qayta ochish: keshdan yangi, qo'shimcha yuklash yo'q */
  hits = { bvFile: 0, bvData: 0, data: 0 };
  p = await mk(); await p.goto(BASE + '/kalkifit', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
  assert.equal(hits.bvData, 0, 'qayta ochilganda baza qayta yuklanmadi'); r = await qid(p, 'xash'); assert.ok(!r.none, 'qayta ochilganda ham topildi'); log('qayta ochilganda: yangi baza keshdan, so\'rovsiz');
  /* 5. topilmagan so'rovga baza versiyasi */
  posts.length = 0; await p.fill('#fdQ', 'zzqxwv'); await p.waitForTimeout(3600);
  assert.ok(posts.length >= 1 && JSON.parse(posts[0]).k[0].b === BV_NEW, 'POST /api/qidiruv: b = ' + BV_NEW + ' (' + posts[0] + ')'); log('topilmagan so\'rov yozuviga baza versiyasi qo\'shildi: ' + BV_NEW);
  /* 6. offline — jim */
  await c.setOffline(true); await p.reload({ waitUntil: 'load' }).catch(() => {}); await p.waitForTimeout(2500); assert.deepEqual(p.errs, [], 'oflayn xato yo\'q'); log('oflayn: xatosiz, baza keshdan');
  await p.close();
} finally { await c.close().catch(() => {}); await b.close(); srv.close(); }
console.log('Hammasi o\'tdi (' + n + ').');

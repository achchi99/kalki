// v117 «Aniq maqsad»: nazorat kuni push'i — /api/push/nazorat (saqlash push_holat 'nz:<id>', migratsiyasiz) va tools/push-yubor.js nazoratYubor (09:00 mahalliy, bir marta, eski — o'chadi).
//   node tools/dizayn/test-nazorat-push.mjs
import assert from 'node:assert/strict'; import path from 'node:path'; import crypto from 'node:crypto'; import { pathToFileURL } from 'node:url'; import { createRequire } from 'node:module';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..'), require = createRequire(import.meta.url);
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
class DB { constructor() { this.t = { push_obuna: [], push_holat: [] }; }
  prepare(sql) { const self = this; return { bind(...a) { return { async run() { return self.run(sql, a); }, async first() { return self.first(sql, a); } }; }, async first() { return self.first(sql, []); } }; }
  first(sql, a) { if (/SELECT id FROM push_obuna WHERE id = \?/.test(sql)) return this.t.push_obuna.find((x) => x.id === a[0]) || null; return null; }
  run(sql, a) {
    if (/INSERT INTO push_holat/.test(sql)) { const i = this.t.push_holat.findIndex((x) => x.kalit === a[0]); const row = { kalit: a[0], qiymat: a[1], yangilangan: a[2] }; if (i < 0) this.t.push_holat.push(row); else this.t.push_holat[i] = row; }
    else if (/DELETE FROM push_holat WHERE kalit = \?/.test(sql)) this.t.push_holat = this.t.push_holat.filter((x) => x.kalit !== a[0]);
    else if (/DELETE FROM push_obuna/.test(sql)) this.t.push_obuna = this.t.push_obuna.filter((x) => x.id !== a[0]);
    return Promise.resolve({ meta: { changes: 1 } }); } }
const API = await import(pathToFileURL(path.join(ROOT, 'functions/api/push/[amal].js')).href);
const kvm = () => { const m = new Map(); return { get: async (k) => m.get(k) || null, put: async (k, v) => { m.set(k, v); } }; };
const env = { KALKIFIT_DB: new DB(), KALKI_AI_KV: kvm(), VAPID_PUBLIC_KEY: 'x', KALKIFIT_ADMIN_PASSWORD: 'p' };
const call = (amal, b) => API.onRequest({ request: new Request('https://kalki.uz/api/push/' + amal, { method: 'POST', headers: { Origin: 'https://kalki.uz', 'Content-Type': 'application/json' }, body: JSON.stringify(b) }), env, params: { amal } });
const EP = 'https://fcm.googleapis.com/fcm/send/nazorat-xxxxxxxxxxxx', ID = crypto.createHash('sha256').update(EP).digest('hex');
let r = await call('nazorat', { endpoint: EP, sana: '2026-12-16', kg: 88.5, tz: 300, matn: 'Nazorat tortish' }); assert.equal(r.status, 404, 'obunasiz — 404');
env.KALKIFIT_DB.t.push_obuna.push({ id: ID, endpoint: EP, p256dh: 'p', auth: 'a', til: 'ru', xato: 0 });
r = await call('nazorat', { endpoint: EP, sana: '2026-12-16', kg: 88.5, tz: 300, matn: 'Контрольное <b>взвешивание</b>: ~88,5 кг' }); assert.equal(r.status, 200);
let h = env.KALKIFIT_DB.t.push_holat; assert.equal(h.length, 1); assert.equal(h[0].kalit, 'nz:' + ID); const v = JSON.parse(h[0].qiymat); assert.deepEqual(v, { sana: '2026-12-16', tz: 300, kg: 88.5, matn: 'Контрольное bвзвешивание/b: ~88,5 кг' }, '< > tozalanadi');
await call('nazorat', { endpoint: EP, sana: '2026-12-30', kg: 87, tz: 300, matn: 'x' }); assert.equal(env.KALKIFIT_DB.t.push_holat.length, 1, 'bitta qator (yangilanadi)'); assert.equal(JSON.parse(env.KALKIFIT_DB.t.push_holat[0].qiymat).sana, '2026-12-30');
for (const bad of [{ sana: '16.12.2026', kg: 88, tz: 300, matn: 'x' }, { sana: '2026-12-16', kg: 10, tz: 300, matn: 'x' }, { sana: '2026-12-16', kg: 88, tz: 9999, matn: 'x' }, { sana: '2026-12-16', kg: 88, tz: 300, matn: '' }]) { r = await call('nazorat', Object.assign({ endpoint: EP }, bad)); assert.equal(r.status, 400, JSON.stringify(bad)); }
r = await call('nazorat', { endpoint: 'https://evil.example.com/x', sana: '2026-12-16', kg: 88, tz: 300, matn: 'x' }); assert.equal(r.status, 400, 'begona endpoint');
r = await call('nazorat', { endpoint: EP, ochir: true }); assert.equal(r.status, 200); assert.equal(env.KALKIFIT_DB.t.push_holat.length, 0, 'ochir');
await call('nazorat', { endpoint: EP, sana: '2026-12-16', kg: 88.5, tz: 300, matn: 'x' }); await call('ochir', { endpoint: EP }); assert.equal(env.KALKIFIT_DB.t.push_holat.length, 0, 'obuna o\'chsa — nazorat ham');
ok('/api/push/nazorat: obunasiz 404; saqlash (push_holat nz:<id>, bitta qator, <> tozalanadi); noto\'g\'ri sana/kg/tz/matn/endpoint — 400; ochir va obuna o\'chirilganda tozalanadi');
/* yuboruvchi */
const PY = require(path.join(ROOT, 'tools/push-yubor.js'));
function mkq(rows) { const del = []; const q = async (sql, a) => { if (/FROM push_holat h JOIN push_obuna/.test(sql)) return rows.filter((x) => del.indexOf(x.kalit) < 0); if (/DELETE FROM push_holat/.test(sql)) del.push(a[0]); return []; }; q.del = del; return q; }
const row = (k, sana, tz, til) => ({ kalit: 'nz:' + k, qiymat: JSON.stringify({ sana, tz, kg: 88, matn: 'Nazorat tortish: rejaga ko\'ra ~88 kg. Hozir nechada?' }), endpoint: 'https://fcm.googleapis.com/fcm/send/' + k, p256dh: 'p', auth: 'a', til: til || 'uz', oxato: 0 });
const sent = []; const send = async (s, p) => { sent.push([s.endpoint, p]); return { ok: !/gone/.test(s.endpoint), gone: /gone/.test(s.endpoint) }; };
const now = Date.parse('2026-12-16T03:30:00Z');          // Toshkent 08:30 — hali erta
let q = mkq([row('a', '2026-12-16', 300), row('b', '2026-12-15', 300, 'ru'), row('c', '2026-12-17', 300), row('gone', '2026-12-16', 300), row('old', '2026-12-10', 300)]);
let res = await PY.nazoratYubor(q, {}, send, now, false); assert.deepEqual(sent.map((x) => x[0].split('/').pop()), ['b'], '08:30 — faqat kechagi'); assert.equal(sent[0][1].u, '/ru/kalkifit?nazorat=1'); assert.equal(sent[0][1].tag, 'nazorat'); assert.deepEqual(q.del.sort(), ['nz:b', 'nz:old'].sort(), 'yuborilgan va eski o\'chdi'); assert.equal(res.eski, 1);
sent.length = 0; res = await PY.nazoratYubor(q, {}, send, Date.parse('2026-12-16T04:05:00Z'), false); assert.deepEqual(sent.map((x) => x[0].split('/').pop()).sort(), ['a', 'gone']); assert.ok(q.del.includes('nz:a') && q.del.includes('nz:gone')); assert.equal(sent.find((x) => /\/a$/.test(x[0]))[1].u, '/kalkifit?nazorat=1');
sent.length = 0; res = await PY.nazoratYubor(q, {}, send, Date.parse('2026-12-16T05:05:00Z'), false); assert.equal(sent.length, 0, 'qayta yuborilmaydi'); assert.ok(!q.del.includes('nz:c'), 'ertangi qoladi');
ok('nazoratYubor: mahalliy 09:00 dan, bir marta, ru/uz havola, yuborilgach/obuna yo\'q — o\'chadi, 3 kundan eski — yuborilmaydi');
const q2 = mkq([row('z', '2026-12-16', 300)]); const main = await PY.main(['--eslatma'], { q: q2, vapid: {}, send, now: Date.parse('2026-12-16T05:00:00Z'), qoida: { MEALS: [] }, tx: {} }); assert.ok(main.nazorat && main.nazorat.yuborildi === 1, '--eslatma ichida nazorat ham: ' + JSON.stringify(main));
ok('cron (--eslatma, har 5 daqiqa) nazoratni ham yuboradi');
console.log('HAMMASI OK (' + n + ')');

// KalkiFit v118 «shtrix-kodsiz O'z taomim → umumiy baza» — server (D1 shim, tarmoqsiz): ≥ 2 HAR XIL Google akkaunt + izchillik (4/9/4 ±15 %) → 'kutadi' → admin tasdig'i → umumiy baza («Jamoatchilik»);
// mehmon / email-akkaunt / takroriy ovoz — sanalmaydi; admin: ro'yxat, tahrirlash (tekshiruv bilan), tasdiqlash, rad (qayta yuborilsa ham rad qoladi); akkaunt o'chsa ovozlari ketadi; Telegram xabari kuniga bir marta.
// node tools/dizayn/test-taom-umumiy-api.mjs
import assert from 'node:assert/strict'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { createRequire } from 'node:module';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const YQ = await imp('functions/api/kalkifit-yorliq.js'), ADM = await imp('functions/api/kalkifit-admin.js'); const { makeD1 } = await import('./d1-shim.mjs');
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), SCHEMA = ['migrations/yorliq.sql', 'migrations/shtrix-yorliq-kod.sql', 'migrations/taom-umumiy.sql', 'migrations/taom-umumiy-kutadi.sql'].map(rd).join('\n');
let n = 0; const T = async (name, fn) => { try { await fn(); n++; console.log('OK  ', n + '.', name); } catch (e) { console.log('XATO ' + name + ': ' + (e && e.stack || e)); process.exit(1); } };
const kv = () => { const m = new Map(); return { get: async (k) => m.get(k), put: async (k, v) => { m.set(k, String(v)); }, delete: async (k) => { m.delete(k); } }; };
const ADMIN = 'admin-sinov-parol', now = Date.now(), sha = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))).map((b) => b.toString(16).padStart(2, '0')).join('');
const env = { KALKI_AI_KV: kv(), KALKIFIT_DB: makeD1(SCHEMA), KALKIFIT_ADMIN_PASSWORD: ADMIN, IP_HASH_SALT: 't', KALKIFIT_YORLIQ_LIMIT: '1000', KALKIFIT_YORLIQ_SITE_LIMIT: '100000' }, raw = env.KALKIFIT_DB._raw;
raw.exec("CREATE TABLE akkaunt (id TEXT PRIMARY KEY, usul TEXT NOT NULL DEFAULT 'email'); CREATE TABLE sessiya (id TEXT PRIMARY KEY, akkaunt_id TEXT NOT NULL, oxirgi INTEGER NOT NULL, muddat_abs INTEGER NOT NULL);");
const tok = (c) => c.repeat(43).slice(0, 43);
for (const [id, usul, c] of [['g1', 'google', 'a'], ['g2', 'ikkalasi', 'b'], ['e1', 'email', 'c'], ['g3', 'google', 'd']]) { raw.prepare('INSERT INTO akkaunt (id, usul) VALUES (?, ?)').run(id, usul); raw.prepare('INSERT INTO sessiya (id, akkaunt_id, oxirgi, muddat_abs) VALUES (?, ?, ?, ?)').run(await sha(tok(c)), id, now, now + 86400000); }
let ipn = 0; const post = (b, t) => YQ.onRequest({ request: new Request('https://kalki.uz/api/kalkifit-yorliq', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json', Origin: 'https://kalki.uz', 'CF-Connecting-IP': '9.9.' + Math.floor(++ipn / 250) + '.' + (ipn % 250) }, t ? { Cookie: '__Host-kalki_s=' + tok(t) } : {}), body: JSON.stringify(b) }), env });
const H = { 'X-Admin-Password': ADMIN }, areq = (url, body) => new Request('https://kalki.uz' + url, { method: body ? 'POST' : 'GET', headers: Object.assign({ 'CF-Connecting-IP': '5.5.5.5' }, H, body ? { 'Content-Type': 'application/json', Origin: 'https://kalki.uz' } : {}), body: body ? JSON.stringify(body) : undefined });
const aget = async (qs) => { const r = await ADM.onRequest({ request: areq('/api/kalkifit-admin' + qs), env }); return { s: r.status, j: await r.json() }; };
const act = async (b) => { const r = await ADM.onRequest({ request: areq('/api/kalkifit-admin', Object.assign({ tur: 'yorliq' }, b)), env }); return { s: r.status, j: await r.json() }; };
const row = (nom) => raw.prepare('SELECT * FROM yorliq_taklif WHERE nom = ?').get(nom), cnt = (t) => raw.prepare('SELECT COUNT(*) AS n FROM ' + t).get().n;
const OSH = { nom: 'Uy oshi (mening retseptim)', kcal: 190, o: 5.3, y: 9.1, u: 21.3, g: 300, manba: 'qolda', til: 'uz' };

await T('1 akkaunt — 1 ovoz (takror ham); mehmon va email-kod akkaunti sanalmaydi; holat «yangi» qoladi', async () => {
  assert.equal((await post(OSH, 'a')).status, 200); assert.equal((await post(OSH, 'a')).status, 200); assert.equal(row(OSH.nom).holat, 'yangi'); assert.equal(cnt('taom_taklif_akk'), 1);
  for (let i = 0; i < 3; i++) assert.equal((await post(OSH)).status, 200); assert.equal((await post(OSH, 'c')).status, 200);
  assert.equal(cnt('taom_taklif_akk'), 1, 'mehmon/email ovozi yozilmaydi'); assert.equal(row(OSH.nom).holat, 'yangi'); assert.equal(row(OSH.nom).jami, 6);
});
await T('ikkinchi HAR XIL Google akkaunt + izchil qiymat → «kutadi» (kutadi_kun); muddati o\'tgan sessiya sanalmaydi; avtomatik UMUMIY BAZAGA O\'TMAYDI', async () => {
  raw.prepare("UPDATE sessiya SET muddat_abs = ? WHERE akkaunt_id = 'g3'").run(now - 1000); assert.equal((await post(OSH, 'd')).status, 200); assert.equal(row(OSH.nom).holat, 'yangi', 'muddati o\'tgan sessiya');
  assert.equal((await post(OSH, 'b')).status, 200); const r = row(OSH.nom); assert.equal(r.holat, 'kutadi'); assert.match(r.kutadi_kun, /^\d{4}-\d{2}-\d{2}$/); assert.equal(cnt('taom_taklif_akk'), 2);
  const g = await YQ.onRequest({ request: new Request('https://kalki.uz/api/kalkifit-yorliq'), env }); assert.equal((await g.json()).taomlar.length, 0, 'admin tasdig\'isiz hamma uchun chiqmaydi');
});
await T('izchil bo\'lmagan qiymat (kkal ↔ 4/9/4 ±15 % dan tashqari, lekin ±20 % ichida) 2 akkauntdan kelsa ham «kutadi»ga o\'tmaydi', async () => {
  const X = { nom: 'Noizchil taom', kcal: 100, o: 4, y: 1, u: 14.5, g: 100, manba: 'qolda', til: 'uz' }; const atw = 4 * 4 + 9 * 1 + 4 * 14.5; assert.ok(Math.abs(atw - 100) > 15 && Math.abs(atw - 100) <= 20, 'sinov qiymati: ' + atw);
  assert.equal((await post(X, 'a')).status, 200); assert.equal((await post(X, 'b')).status, 200); assert.equal(row(X.nom).holat, 'yangi'); assert.equal(cnt('taom_taklif_akk') >= 4, true);
});
await T('admin ro\'yxati «kutadi»: akkauntlar soni, kutadi_kun; parolsiz — 401', async () => {
  assert.equal((await ADM.onRequest({ request: new Request('https://kalki.uz/api/kalkifit-admin?yorliq=kutadi', { headers: { 'CF-Connecting-IP': '6.6.6.6' } }), env })).status, 401);
  const l = (await aget('?yorliq=kutadi')).j.yorliqlar; assert.equal(l.length, 1); assert.equal(l[0].nom, OSH.nom); assert.equal(l[0].akk, 2); assert.equal(l[0].holat, 'kutadi'); assert.match(l[0].kutadi_kun, /^\d{4}/);
  assert.equal((await aget('?yorliq=yangi')).j.yorliqlar.some((x) => x.nom === 'Noizchil taom'), true);
});
await T('admin «tahrirlash»: nom/toifa/qiymat saqlanadi (holat o\'zgarmaydi); mantiqsiz yoki 4/9/4 ga mos kelmagan qiymat — 400', async () => {
  const h = row(OSH.nom).h;
  assert.equal((await act({ h, amal: 'tahrirlash', kcal: 300, o: 5, y: 9, u: 21 })).s, 400, '4/9/4 ±15 %'); assert.equal((await act({ h, amal: 'tahrirlash', kcal: 950, o: 0, y: 100, u: 5 })).s, 400, 'chegara'); assert.equal((await act({ h, amal: 'tahrirlash' })).s, 400, 'bo\'sh');
  assert.equal((await act({ h, amal: 'tahrirlash', kat: 'o', nom_uz: 'Uy oshi', nom_ru: 'Домашний плов', kcal: 200, o: 5.5, y: 9.5, u: 22 })).s, 200);
  const r = row(OSH.nom); assert.equal(r.holat, 'kutadi'); assert.equal(r.nom_uz, 'Uy oshi'); assert.equal(r.nom_ru, 'Домашний плов'); assert.equal(r.kat, 'o'); assert.equal(r.kcal, 200); assert.ok(Math.abs(r.o_sum / r.jami - 5.5) < 0.01);
});
await T('admin «tasdiqlash» (qoshish) → umumiy baza: GET /api/kalkifit-yorliq (yq, tahrirlangan nom/qiymat); «rad» → chiqmaydi va qayta yuborilsa ham rad qoladi', async () => {
  const h = row(OSH.nom).h; assert.equal((await act({ h, amal: 'qoshish', kat: 'o', nom_uz: 'Uy oshi', nom_ru: 'Домашний плов' })).s, 200); assert.equal(row(OSH.nom).holat, 'qoshildi');
  const g = await (await YQ.onRequest({ request: new Request('https://kalki.uz/api/kalkifit-yorliq'), env })).json(); assert.equal(g.taomlar.length, 1); const f = g.taomlar[0]; assert.equal(f.n, 'Uy oshi'); assert.equal(f.r, 'Домашний плов'); assert.equal(f.k, 200); assert.equal(f.yq, 1); assert.equal(f.t, 'o');
  assert.equal((await act({ h, amal: 'tahrirlash', nom_uz: 'Boshqa' })).s, 400, 'tasdiqlangan taom tahrirlanmaydi'); 
  const Y = { nom: 'Rad etiladigan taom', kcal: 150, o: 4, y: 6, u: 18, manba: 'qolda', til: 'uz' }; await post(Y, 'a'); await post(Y, 'b'); const hy = row(Y.nom).h; assert.equal(row(Y.nom).holat, 'kutadi');
  assert.equal((await act({ h: hy, amal: 'rad' })).s, 200); await post(Y, 'a'); await post(Y, 'b'); assert.equal(row(Y.nom).holat, 'rad', 'rad etilgan qayta tiklanmaydi'); assert.equal((await (await YQ.onRequest({ request: new Request('https://kalki.uz/api/kalkifit-yorliq'), env })).json()).taomlar.length, 1);
});
await T('shtrix-kodli taklif eskicha (taom_taklif_akk ga yozilmaydi); migratsiyasiz baza (jadval/ustun yo\'q) — taklif baribir saqlanadi, xato yo\'q', async () => {
  const before = cnt('taom_taklif_akk'); const K = { nom: 'Kodli shirinlik', kcal: 400, o: 5, y: 15, u: 60, manba: 'rasm', til: 'uz', kod: '4600605026939' }; assert.equal((await post(K, 'a')).status, 200); assert.equal(cnt('taom_taklif_akk'), before);
  const raw2 = makeD1(rd('migrations/yorliq.sql'))._raw; raw2.exec("CREATE TABLE akkaunt (id TEXT PRIMARY KEY, usul TEXT); CREATE TABLE sessiya (id TEXT PRIMARY KEY, akkaunt_id TEXT, oxirgi INTEGER, muddat_abs INTEGER);");
  raw2.prepare('INSERT INTO akkaunt VALUES (?, ?)').run('x', 'google'); raw2.prepare('INSERT INTO sessiya VALUES (?, ?, ?, ?)').run(await sha(tok('z')), 'x', now, now + 1e8);
  const db2 = { prepare: (q) => { const p = raw2.prepare(q); const st = (a) => ({ run: async () => ({ meta: { changes: Number(p.run(...a).changes) } }), first: async () => p.get(...a) || null, all: async () => ({ results: p.all(...a) }) }); return Object.assign(st([]), { bind: (...a) => st(a) }); } };
  const env2 = Object.assign({}, env, { KALKIFIT_DB: db2 }); const r = await YQ.onRequest({ request: new Request('https://kalki.uz/api/kalkifit-yorliq', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://kalki.uz', 'CF-Connecting-IP': '8.8.8.8', Cookie: '__Host-kalki_s=' + tok('z') }, body: JSON.stringify(OSH) }), env: env2 });
  assert.equal(r.status, 200); assert.equal(raw2.prepare('SELECT COUNT(*) AS n FROM yorliq_taklif').get().n, 1);
});
await T('akkaunt o\'chirilsa taom ovozlari ham o\'chadi (akkaunt-store)', async () => {
  assert.ok(/DELETE FROM taom_taklif_akk WHERE akkaunt_id/.test(rd('functions/_lib/akkaunt-store.js')));
});
await T('Telegram xabari: yangi «kutadi» taomlar jamlanadi, kuniga bir marta, xabar qilinganlar qayta chiqmaydi', async () => {
  const { matn } = createRequire(import.meta.url)(path.join(ROOT, 'tools/taom-kutadi-xabar.js')); const L = [{ h: 'a', nom: 'Osh', kcal: 190 }, { h: 'b', nom: 'Somsa', nom_uz: "Somsa (go'shtli)", kcal: 300 }];
  const t = matn(L, null, '2026-12-03'); assert.match(t, /yangi 2, jami 2/); assert.match(t, /Osh \(190 kkal\)/); assert.match(t, /\/admin\/kalkifit-takliflar\?tur=kutadi/); assert.ok(t.length < 400, 'qisqa');
  assert.equal(matn(L, { oxirgi: '2026-12-03', korilgan: [] }, '2026-12-03'), null, 'bugun yuborilgan'); assert.equal(matn(L, { oxirgi: '2026-12-02', korilgan: ['a', 'b'] }, '2026-12-03'), null, 'yangi yo\'q');
  assert.match(matn(L, { oxirgi: '2026-12-02', korilgan: ['a'] }, '2026-12-03'), /yangi 1, jami 2/); assert.equal(matn([], null, '2026-12-03'), null);
  const many = Array.from({ length: 9 }, (_, i) => ({ h: 'h' + i, nom: 'Taom' + i, kcal: 100 })); assert.match(matn(many, null, '2026-12-03'), /yana 4 ta/);
});
console.log('\ntaom-umumiy-api: ' + n + ' guruh OK');

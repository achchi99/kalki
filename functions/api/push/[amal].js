/* kalki.uz — «Baliq kuni» eslatmasi: Web Push obunalari (D1 push_obuna). Yuborish bu yerda EMAS — Hetzner cron (tools/push-yubor.js).
 *   GET  /api/push/kalit               → { yoqilgan, kalit? }   (VAPID ochiq kalit; jadval yoki kalit yo'q bo'lsa yoqilgan:false — ilova taklif ko'rsatmaydi)
 *   POST /api/push/obuna  { obuna: PushSubscription.toJSON(), til, baliqsiz?: bool, kun?: 0..6, hafta?: bool }  → { ok, akkaunt }   (hafta — «Haftalik xulosa» eslatmasi, migrations/push-hafta.sql)   (akkaunt: sessiya cookie'si bo'lsa unga ulanadi — ixtiyoriy)
 *   POST /api/push/ochir  { endpoint } → { ok }   (ovqat eslatmalari qatori ham o'chadi)
 *   v88 «Ovqat eslatmalari» (migrations/push-eslatma.sql): POST /api/push/eslatma { endpoint, tz, jadval | ochir: true, toliq?: true (siyrakdan qaytarish) } → { ok, siyrak };
 *     POST /api/push/yozildi { endpoint, kun, ovqat: b|l|s|d } → { ok } (faqat belgi — taom yo'q); POST /api/push/bosildi { endpoint, kun } → { ok }
 *   v117 «Aniq maqsad»: POST /api/push/nazorat { endpoint, sana: YYYY-MM-DD, kg, tz, matn | ochir: true } → { ok } — keyingi nazorat tortish kuni (09:00 mahalliy) bitta push;
 *     saqlash — push_holat (kalit 'nz:' + obuna id; yangi jadval/ustun shart emas), yuborish — tools/push-yubor.js --eslatma (har 5 daqiqa). Matn — foydalanuvchining o'z ilovasidan (faqat o'ziga keladi).
 *   GET  /api/push/holat (X-Admin-Password) → { obunalar, akkaunt_bilan, til: {uz,cyr,ru}, oxirgi }   (admin: obuna soni va oxirgi yuborish natijasi)
 * Xavfsizlik: POST faqat Origin tekshiruvi + application/json; endpoint faqat ma'lum push xizmatlari (SSRF yo'q); IP boshiga soatiga 20 ta obuna (KV). Secret'lar: VAPID_PUBLIC_KEY (ochiq),
 * VAPID_PRIVATE_KEY/VAPID_SUBJECT (shu yerda ishlatilmaydi), KALKIFIT_ADMIN_PASSWORD. Migratsiya: migrations/push.sql. */
import { originOk, json } from '../ariza.js';
import { adminAuth } from '../../_lib/admin-auth.js';
import { BIT, jadvalTekshir, mahalliy, yangiKun } from '../../_lib/eslatma-qoida.js';

const METOD = { kalit: 'GET', obuna: 'POST', ochir: 'POST', holat: 'GET', nazorat: 'POST', eslatma: 'POST', yozildi: 'POST', bosildi: 'POST' };
const E = { 400: "So'rov noto'g'ri.", 401: "Parol noto'g'ri.", 403: "Ruxsat yo'q.", 404: 'Topilmadi.', 405: "Usul noto'g'ri.", 415: 'JSON yuboring.', 429: "Juda ko'p urinish. Keyinroq.", 503: 'Sozlanmagan.' };
const NC = { 'Cache-Control': 'no-store' };
const fail = (s) => json(s, { xato: E[s] || 'Xato.' }, NC);
const ENDPOINT_RE = /^https:\/\/(?:[a-z0-9-]+\.)*(?:googleapis\.com|mozilla\.com|push\.apple\.com|notify\.windows\.com)\/[\x21-\x7e]{8,480}$/;
const B64U = /^[A-Za-z0-9_-]+$/;
const enc = (s) => new TextEncoder().encode(s);
const hex = (u8) => Array.from(u8).map((b) => b.toString(16).padStart(2, '0')).join('');
async function sha(s) { return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', enc(s)))); }
const byteLen = (s) => (typeof s === 'string' && B64U.test(s) ? Math.floor(s.length * 3 / 4) : -1);
export function obunaTekshir(o, til) {                // → { endpoint, p256dh, auth, til } | null
  if (!o || typeof o !== 'object' || typeof o.endpoint !== 'string' || !ENDPOINT_RE.test(o.endpoint)) return null;
  const k = o.keys || {}; if (byteLen(k.p256dh) !== 65 || byteLen(k.auth) !== 16) return null;
  return { endpoint: o.endpoint, p256dh: k.p256dh, auth: k.auth, til: til === 'ru' || til === 'cyr' ? til : 'uz' };
}
function cookieOf(request) { const m = /(?:^|;\s*)(?:__Host-)?kalki_s=([A-Za-z0-9_-]{43})(?:;|$)/.exec(request.headers.get('Cookie') || ''); return m ? m[1] : null; }

export async function onRequest({ request, env, params }) {
  const amal = params && (Array.isArray(params.amal) ? params.amal[0] : params.amal);
  if (!METOD[amal]) return fail(404);
  if (request.method !== METOD[amal]) return json(405, { xato: E[405] }, Object.assign({ Allow: METOD[amal] }, NC));
  const db = env.KALKIFIT_DB, pub = env.VAPID_PUBLIC_KEY;
  if (amal === 'kalit') {
    if (!db || !pub || byteLen(pub) !== 65) return json(200, { yoqilgan: false }, NC);
    try { await db.prepare('SELECT 1 FROM push_obuna LIMIT 1').first(); } catch (e) { return json(200, { yoqilgan: false }, NC); }      // migratsiya yurgizilmagan → taklif ko'rinmaydi
    return json(200, { yoqilgan: true, kalit: pub }, NC);
  }
  if (!db) return fail(503);
  if (amal === 'holat') {
    const deny = await adminAuth(request, env); if (deny) return deny;
    const c = await db.prepare("SELECT COUNT(*) AS n, SUM(CASE WHEN akkaunt_id IS NOT NULL THEN 1 ELSE 0 END) AS a, SUM(CASE WHEN til = 'uz' THEN 1 ELSE 0 END) AS uz, SUM(CASE WHEN til = 'cyr' THEN 1 ELSE 0 END) AS cyr, SUM(CASE WHEN til = 'ru' THEN 1 ELSE 0 END) AS ru FROM push_obuna").first();
    const h = await db.prepare("SELECT qiymat, yangilangan FROM push_holat WHERE kalit = 'oxirgi'").first(); let oxirgi = null; try { oxirgi = h ? JSON.parse(h.qiymat) : null; } catch (e) { oxirgi = null; }
    return json(200, { obunalar: (c && c.n) || 0, akkaunt_bilan: (c && c.a) || 0, til: { uz: (c && c.uz) || 0, cyr: (c && c.cyr) || 0, ru: (c && c.ru) || 0 }, oxirgi }, NC);
  }
  const origin = request.headers.get('Origin'); if (!origin || !originOk(origin, env)) return fail(403);
  if (!/^application\/json\b/i.test(request.headers.get('Content-Type') || '')) return fail(415);
  let b; try { const raw = await request.text(); if (raw.length > 3000) return fail(400); b = JSON.parse(raw); } catch (e) { return fail(400); }
  if (!b || typeof b !== 'object') return fail(400);
  const kv = env.KALKI_AI_KV;
  if (amal === 'obuna') {
    const o = obunaTekshir(b.obuna, b.til); if (!o) return fail(400);
    if (kv) { const k = 'push:' + (await sha((env.IP_HASH_SALT || '') + '|' + (request.headers.get('CF-Connecting-IP') || '?'))).slice(0, 20), c = parseInt(await kv.get(k), 10) || 0; if (c >= 20) return fail(429); await kv.put(k, String(c + 1), { expirationTtl: 3600 }); }
    let akk = null; const tok = cookieOf(request);
    if (tok) { try { const s = await db.prepare('SELECT akkaunt_id, muddat_abs FROM sessiya WHERE id = ?').bind(await sha(tok)).first(); if (s && s.muddat_abs > Date.now()) akk = s.akkaunt_id; } catch (e) { akk = null; } }
    const id = await sha(o.endpoint), now = Date.now();
    const bs = b.baliqsiz === true ? 1 : 0, kn = Number.isInteger(b.kun) && b.kun >= 0 && b.kun <= 6 ? b.kun : 3;      // «Baliq yoqtirmayman» / «Boshqa kun»: yangi ustunlar (migrations/push-yeymiz.sql)
    try {
      await db.prepare('INSERT INTO push_obuna (id, endpoint, p256dh, auth, til, akkaunt_id, yaratilgan, baliqsiz, kun) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, til = excluded.til, akkaunt_id = COALESCE(excluded.akkaunt_id, push_obuna.akkaunt_id), baliqsiz = excluded.baliqsiz, kun = excluded.kun, xato = 0')
        .bind(id, o.endpoint, o.p256dh, o.auth, o.til, akk, now, bs, kn).run();
    } catch (e) {
      try {                                          // ustunlar hali yo'q (migratsiya yurgizilmagan): eski usulda saqlanadi — obuna yo'qolmasin
        await db.prepare('INSERT INTO push_obuna (id, endpoint, p256dh, auth, til, akkaunt_id, yaratilgan) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, til = excluded.til, akkaunt_id = COALESCE(excluded.akkaunt_id, push_obuna.akkaunt_id), xato = 0')
          .bind(id, o.endpoint, o.p256dh, o.auth, o.til, akk, now).run();
      } catch (e2) { return fail(503); }
    }
    if (typeof b.hafta === 'boolean') { try { await db.prepare('UPDATE push_obuna SET hafta = ? WHERE id = ?').bind(b.hafta ? 1 : 0, id).run(); } catch (e) { /* ustun yo'q (migrations/push-hafta.sql yurgizilmagan) — e'tiborsiz */ } }          // «Haftalik xulosa» eslatmasi (Profil)
    return json(200, { ok: true, akkaunt: !!akk }, NC);
  }
  if (amal === 'nazorat') {
    if (typeof b.endpoint !== 'string' || !ENDPOINT_RE.test(b.endpoint)) return fail(400);
    const id = await sha(b.endpoint), now = Date.now();
    try {
      if (!(await db.prepare('SELECT id FROM push_obuna WHERE id = ?').bind(id).first())) return fail(404);
      if (b.ochir === true) { await db.prepare('DELETE FROM push_holat WHERE kalit = ?').bind('nz:' + id).run(); return json(200, { ok: true }, NC); }
      const sana = typeof b.sana === 'string' && /^\d{4}-\d\d-\d\d$/.test(b.sana) ? b.sana : null, tz = Math.round(+b.tz), kg = Math.round(+b.kg * 10) / 10, matn = String(b.matn || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 160);
      if (!sana || !Number.isFinite(tz) || tz < -720 || tz > 840 || !(kg >= 30 && kg <= 300) || !matn) return fail(400);
      await db.prepare('INSERT INTO push_holat (kalit, qiymat, yangilangan) VALUES (?, ?, ?) ON CONFLICT(kalit) DO UPDATE SET qiymat = excluded.qiymat, yangilangan = excluded.yangilangan').bind('nz:' + id, JSON.stringify({ sana: sana, tz: tz, kg: kg, matn: matn }), now).run();
      return json(200, { ok: true }, NC);
    } catch (e) { return fail(503); }
  }
  if (amal === 'eslatma' || amal === 'yozildi' || amal === 'bosildi') {          // v88: obuna egasi (endpoint'ni biladigan brauzer) o'z eslatmasini boshqaradi
    if (typeof b.endpoint !== 'string' || !ENDPOINT_RE.test(b.endpoint)) return fail(400);
    const id = await sha(b.endpoint), now = Date.now();
    try {
      if (!(await db.prepare('SELECT id FROM push_obuna WHERE id = ?').bind(id).first())) return fail(404);
      let row = await db.prepare('SELECT * FROM push_eslatma WHERE id = ?').bind(id).first();
      if (amal === 'eslatma') {
        if (b.ochir === true) { await db.prepare('DELETE FROM push_eslatma WHERE id = ?').bind(id).run(); return json(200, { ok: true, siyrak: 0 }, NC); }
        const jd = jadvalTekshir(b.jadval), tz = Math.round(+b.tz); if (!jd || !Number.isFinite(tz) || tz < -720 || tz > 840) return fail(400);
        const siy = b.toliq === true ? 0 : (row ? row.siyrak : 0), bm = b.toliq === true ? 0 : (row ? row.bosilmagan : 0);
        await db.prepare('INSERT INTO push_eslatma (id, tz, jadval, siyrak, bosilmagan, yangilangan) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET tz = excluded.tz, jadval = excluded.jadval, siyrak = excluded.siyrak, bosilmagan = excluded.bosilmagan, yangilangan = excluded.yangilangan').bind(id, tz, jd, siy, bm, now).run();
        return json(200, { ok: true, siyrak: siy }, NC);
      }
      if (!row) return json(200, { ok: false }, NC);
      const kun = typeof b.kun === 'string' && /^\d{4}-\d\d-\d\d$/.test(b.kun) ? b.kun : null, L = mahalliy(now, row.tz);
      if (!kun || kun !== L.kun) return json(200, { ok: false }, NC);          // faqat BUGUN (foydalanuvchi vaqt mintaqasida) — eski kunlar server uchun kerak emas
      const r = yangiKun(row, L.kun).row;
      if (amal === 'yozildi') { const bit = BIT[b.ovqat]; if (!bit) return fail(400); r.yozildi |= bit; }
      else { r.bosildi = 1; r.bosilmagan = 0; }
      await db.prepare('UPDATE push_eslatma SET kun = ?, yozildi = ?, ishlangan = ?, yuborildi = ?, bosildi = ?, bosilmagan = ?, siyrak = ?, yangilangan = ? WHERE id = ?').bind(r.kun, r.yozildi, r.ishlangan, r.yuborildi, r.bosildi, r.bosilmagan, r.siyrak, now, id).run();
      return json(200, { ok: true, siyrak: r.siyrak }, NC);
    } catch (e) { return fail(503); }
  }
  /* ochir */
  if (typeof b.endpoint !== 'string' || !ENDPOINT_RE.test(b.endpoint)) return fail(400);
  try { const oid = await sha(b.endpoint); await db.prepare('DELETE FROM push_obuna WHERE id = ?').bind(oid).run(); try { await db.prepare('DELETE FROM push_eslatma WHERE id = ?').bind(oid).run(); } catch (e2) { /* jadval yo'q */ } try { await db.prepare('DELETE FROM push_holat WHERE kalit = ?').bind('nz:' + oid).run(); } catch (e3) { /* */ } } catch (e) { return fail(503); }
  return json(200, { ok: true }, NC);
}

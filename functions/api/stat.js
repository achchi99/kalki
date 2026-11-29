/* kalki.uz — KalkiFit ANONIM statistika (D1: stat_qurilma, stat_kun, stat_yig — migrations/stat.sql). Admin: admin/kalkifit-statistika.html.
 *   POST /api/stat  { q: mijoz_id (uuid), p: 'veb'|'android'|'ios-pwa', t: 'uz'|'cyr'|'ru', h: [[hodisa, kalit, n], ...] }  → 204 (har doim jim)
 *   GET  /api/stat?davr=7|30|90 (yoki 1|0)  (admin sessiyasi yoki X-Admin-Password) → hisobot JSON (KPI + avvalgi davr, seriya, retention va kogortalar, qurilmalar, funksiyalar, AI xarajati, konversiya, push, topilmagan so'zlar)
 * MAXFIYLIK: ism/email/IP/ovqat/vazn/yosh saqlanmaydi. Qurilma = SHA-256(sirli tuz + mijoz_id) ning 16 belgisi (xom mijoz_id saqlanmaydi).
 *   Qurilma TURI (tur/OS/brauzer/model/ekran guruhi/APK versiyasi) — User-Agent va ilova versiyasidan serverda (functions/_lib/qurilma-tur.js); IP va joylashuv saqlanmaydi.
 *   Kunlik qurilma qatorlari 100 kundan keyin o'chadi (oldin stat_yig ga yig'iladi — faqat sonlar). Hisoblanmaydi: preview (*.pages.dev), bot/headless, Origin kalki.uz bo'lmasa.
 * Hodisalar va qo'shimcha kalitlar QAT'IY ro'yxatdan (erkin matn qabul qilinmaydi). Chegara: bir so'rovda ≤ 30 qator, n ≤ 20; qurilma kuniga ≤ 400 hodisa. */
import { json } from './ariza.js';
import { turOf, ekranOf } from '../_lib/qurilma-tur.js';
import { yigMiqdorsiz } from '../_lib/soz-norm.js';
import { adminAuth } from '../_lib/admin-auth.js';

export const SAYT_JOY = /^(kaloriya|alkogol|bosh|kategoriya|menyu|maqola|tvi|ideal-vazn|suv|taom-[a-z0-9-]{1,40})$/;          // kalki.uz → KalkiFit: saytdagi joy kodlari (assets/nav.js [data-kf])
export const MANBA = /^(x|tg|ig|yt|google|fb|sayt|dir|boshqa|sayt-(kaloriya|alkogol|bosh|kategoriya|menyu|maqola|tvi|ideal-vazn|suv|taom-[a-z0-9-]{1,40}))?$/;          // v61: manba kodi (qat'iy ro'yxat; bo'sh — eski ilova versiyasi). Erkin matn / URL qabul qilinmaydi
const ANY = /^$/, USUL = /^(qidiruv|rasm|retsept|oxirgilar|tavsiya|ovoz|menyu|matn|odatdagi|boshqa)$/, LANG = /^(uz|cyr|ru)$/;
export const HODISA = {
  oqibat: /^(ochildi|maqsad_saqlandi|maqsad_ochirildi)$/, faol: ANY, sayt_taom: /^ochildi$/, maslahat: /^(korsatildi|yopildi|chip_bosildi)\.(a|b|c|d|e|f|kam)$|^chip_bosildi\.$|^sozlama\.(hazil|jiddiy|qattiq|off)$/, makro: /^oyna_ochildi\.(p|f|c)$/, kun_xulosa: /^ochildi(\.avto)?$/, tahlil: /^ochildi$|^topilma_bosildi\.(top|yog|kechki|damolish|oqsil|ichimlik|yozilmagan)$/, yangi_foydalanuvchi: MANBA, til_tanlandi: LANG, onboarding_tugadi: ANY, onboarding_keyinroq: ANY,
  ovqat_qoshildi: USUL, qidiruv_topilmadi: ANY, qidiruv_jami: ANY, haftangiz: /^(ochildi|tugatildi|ulashildi(\.(bitta|toplam|uzun))?|maqsad_qabul|slayd\.([1-9]|1[0-4])|saqlash\.(ok|eski_apk|usul\.(galereya|galereya\.uzun|ulashish|share|oyna|yuklab)|xato\.[a-z_]{1,16}|xato_apk\.[a-z_]{1,16}|bosqich\.(chizish|png|yozish|tizim))|ulashish\.(ok|usul\.(galereya|share)|xato\.[a-z_]{1,16}|xato_apk\.[a-z_]{1,16}|bosqich\.(chizish|png|yozish|tizim))|yangilash_taklifi\.bosildi)$/, birinchi_karta: /^(korsatildi|rasm|ovoz|qidiruv|chip|yopildi|qoshildi)$/, qidiruv_natijasiz: ANY, yeymiz_chip: /^(kabob|suyuq|tandir|tez|baliq|uyda|boshqa)$/, yeymiz_segment: /^(kafe|buyurtma|uyda)$/, buyurtma_hamkor: /^(uzum|yandex)$/,
  ai_sorov: /^(matn|rasm|retsept|ovoz|menyu|yorliq)\.(ok|limit|xato|format|tarmoq|vaqt|hajm|server|bosh)$|^rasm\.limit\.(mehmon|akkaunt|akkaunt_bosildi)$/, suv_qoshildi: ANY, qadam_ulandi: /^(hc|sensor)$/, baliq_kuni_obuna: ANY, baliq_kuni_bekor: ANY,
  push_bosildi: ANY, apk_yuklandi: ANY, ilova_yangilandi: /^\d{1,2}\.\d{1,2}\.\d{1,3}$/, kun_kartochka_ulashildi: ANY, hazil_yopildi: ANY, haftalik_ochildi: ANY,
  plato_ochildi: /^(need|slow|fine|fast)$/, plato_sabab: /^(qadam|yozilmagan|damolish|oqsil|defitsit|porsiya|mashq|joyida|fast|low)$/, plato_belgi: /^(walk|log|wkend|prot|goal|weigh|sleep|gram|exeat)$/,
  ai_natija: /^(ovoz|rasm|matn|menyu)\.(ochildi|tahrir|ochirildi|qoshildi|yopildi|bosh|[qy]t(10|30|60|180|x))$/,          // v52: AI natija voronkasi (natija ekrani → qo'shildi / yopildi, soniya guruhi)
  karta: /^(ilova|ekran|akkaunt)\.(korsatildi|bosildi|yopildi)$/,
  zaxira_eslatma: /^(keyinroq|google)$/, qadam_ruxsat: /^(yoq|qaytdi|sozlamaga_otdi|bildirishnoma_yoq|bildirishnoma_qaytdi)$/, qadam_oyna: /^hc_holat\.(ruxsat_yoq|hc_nol|hc_bor|ornatilmagan|telefonda_yoq)$/, qadam_skrinshot: /^(ochildi|oqildi|emas|xato|saqlandi|kam)$/, eslatma: /^(yuborildi\.(b|l|s|d)|bosildi|ovqat_yozildi|otkazildi|siyraklashdi|ochirildi|yoqildi|ruxsat_yoq|taklif\.(korsatildi|yoqildi|yopildi))$/, bixil: /^(korsatildi\.(kartoshka|guruch|xamir|qizil_gosht|tovuq|baliq|tuxum|dukkakli|sut|fastfud|ichimlik|shirinlik|oqsil)|chip_bosildi|yopildi|ochirildi|yoqildi)$/, mashq_skrinshot: /^(ochildi|oqildi|emas|xato|saqlandi|dublikat|kkal_usul\.(faol|umumiy|puls|met))$/, mashq_qoshildi: /^(yugurish|zal|velosiped|futbol|suzish|uyda|raqs|yoga|kurash|voleybol|ogir|boshqa)\.(d15|d30|d60|d90|dx)$/, qadam_qolda: /^(bugun|kecha)$/, qadam_soat: /^(ochildi\.(karta|chip|kecha|eslatma|ulash)|kiritildi\.(bugun|kecha)|manba_soat|rejim_yoqildi|rejim_ochirildi|eslatma_vaqti|eslatma_bosildi)$/, balans_ochildi: ANY, aktiv_energiya: ANY, soat_ulandi: ANY,          /* v62: iPhone «Aktiv energiya» kiritildi; Android soat sarfi ulandi (anonim, son) */          // v55: mashg'ulot (tur.daqiqa oralig'i), qo'lda qadam, balans oynasi
  afsona: /^(korsatildi|kirish\.(kun|feat)|ulashildi)$/, afsona_javob: /^a\d{2}\.(ok|xato)$/,          // v54: «Afsona yoki haqiqat?» (kunning savoli ko'rsatildi, kirish joyi, ulashish; har karta javobi to'g'ri/xato)          // v52: bir martalik kartalar (veb → ilova / bosh ekran, akkaunt)
  ilk_ochilish: ANY, birinchi_ovqat: /^(qidiruv|oxirgilar|rasm|matn|ovoz|menyu|odatdagi|kechagidek|retsept|tavsiya|boshqa)\.(d5|d30|d120|dx|dn)$/,          // v66+: aktivatsiya voronkasi — qurilma ilk marta ochildi (bir marta); birinchi ovqat: usul.vaqt guruhi (onboarding tugashidan: d5 0–5 daq, d30 5–30, d120 30–120, dx 2 soat+, dn noma'lum) — bir marta
  shtrix: /^(ochildi|topildi\.oz|topildi\.off|topilmadi|yorliqqa_otdi|qoshildi|qolda|ruxsat_rad)$/, yorliq: /^(rasm|qolda|taklif)$/, tarmoq_qidiruv: /^(evos|maxway|oqtepa|bellissimo|kfc|feedup|lesailes|chopar)$/,          // v67: «Yorliqdan qo'shish» (suratdan / qo'lda saqlandi, anonim taklif yuborildi); fast-food tarmog'i qidirildi (qaysi tarmoq — qat'iy ro'yxat)
  tartib_tanlandi: /^(std|kech|nobf|erkin)$/, tartib_kun: /^(std|kech|nobf|erkin)$/, oqsil_kun: /^(ha|yoq)$/          // v48: tartib taqsimoti, kecha oqsil maqsadiga yetildimi (anonim)          // «Nega sekin ozyapman?»: anonim — holat, sabab turi, belgilangan ish
};
export const SERVER_HODISA = ['push_yuborildi'];          // faqat server (tools/push-yubor.js D1 REST orqali) yozadi — mijozdan qabul qilinmaydi
const PLAT = /^(veb|android|ios-pwa)$/, UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const BOT = /bot\b|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|telegrambot|whatsapp|curl|wget|python-requests|axios|node-fetch|phantom|puppeteer|playwright/i;
export const KEEP_DAYS = 100, DEV_CAP = 400;          // 100 kun: 90 kunlik davr va 30-kun retention kogortalari uchun
const NC = { 'Cache-Control': 'no-store' };
const quiet = () => new Response(null, { status: 204, headers: NC });
export const tosh = (ms) => new Date(ms + 5 * 3600000).toISOString().slice(0, 10);
const addD = (d, n) => tosh(Date.parse(d + 'T00:00:00Z') - 5 * 3600000 + n * 86400000 + 12 * 3600000);
async function sha(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, '0')).join(''); }
export async function qurilma(env, mijoz) { return (await sha((env.STAT_SALT || env.IP_HASH_SALT || 'kalki-stat') + '|stat|' + String(mijoz).toLowerCase())).slice(0, 16); }

/* so'rov tanasini qat'iy tozalash → { p, t, h: [{ h, k, n }] } yoki null */
export function tozala(b) {
  if (!b || typeof b !== 'object' || typeof b.q !== 'string' || !UUID.test(b.q) || !PLAT.test(String(b.p || '')) || !LANG.test(String(b.t || '')) || !Array.isArray(b.h) || b.h.length > 30) return null;
  const out = [];
  for (const r of b.h) {
    if (!Array.isArray(r)) return null; const h = String(r[0] || ''), k = r[1] == null ? '' : String(r[1]), n = Math.round(Number(r[2] == null ? 1 : r[2]));
    if (!Object.prototype.hasOwnProperty.call(HODISA, h) || !HODISA[h].test(k) || !(n >= 1 && n <= 20)) return null;
    out.push({ h, k, n });
  }
  return { q: b.q, p: b.p, t: b.t, h: out, e: Number(b.e) || 0, v: typeof b.v === 'string' ? b.v.slice(0, 12) : '', i: b.i === 1 || b.i === 0 ? b.i : null };          // i: bosh ekranga qo'shilgan (standalone / Android ilova) 1 | 0; yuborilmasa — null (o'lchanmagan)
}
function originOk(request, env) {
  const o = request.headers.get('Origin') || '', u = request.headers.get('Referer') || '', host = (() => { try { return new URL(o || u).host; } catch (e) { return ''; } })();
  if (host === 'kalki.uz' || host === 'www.kalki.uz') return true;
  return env.STAT_ALLOW_LOCAL === '1' && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);          // faqat lokal sinov
}
/* 35 kundan eski qurilma qatorlari: avval stat_yig ga (kun, platforma, til → dau, yangi), keyin o'chiriladi */
export async function tozalash(db, now) {
  const chek = addD(tosh(now), -KEEP_DAYS);
  await db.batch([
    db.prepare('INSERT INTO stat_yig (kun, platforma, til, dau, yangi) SELECT kun, platforma, til, COUNT(*), SUM(yangi) FROM stat_qurilma WHERE kun < ? GROUP BY kun, platforma, til ON CONFLICT(kun, platforma, til) DO UPDATE SET dau = excluded.dau, yangi = excluded.yangi').bind(chek),
    db.prepare('DELETE FROM stat_qurilma WHERE kun < ?').bind(chek)
  ]);
  return chek;
}

export async function qabul(request, env, now) {
  const db = env.KALKIFIT_DB; if (!db) return quiet();
  if (BOT.test(request.headers.get('User-Agent') || '') || !originOk(request, env)) return quiet();
  if (request.headers.get('DNT') === '1' || request.headers.get('Sec-GPC') === '1') return quiet();          // v68+: DNT / GPC sarlavhasi — hech narsa yozilmaydi (mijoz ham yubormaydi; bu — zaxira to'siq)
  let b; try { const raw = await request.text(); if (raw.length > 6000) return quiet(); b = JSON.parse(raw); } catch (e) { return quiet(); }
  if (b && typeof b === 'object' && typeof b.sb === 'string') {          // sayt → KalkiFit bloki: faqat joy kodi + ko'rsatildi/bosildi (qurilma id'si YO'Q) → stat_kun (platforma «sayt»)
    if (!SAYT_JOY.test(b.sb) || (b.h !== 'k' && b.h !== 'b')) return quiet();
    try { await db.prepare('INSERT INTO stat_kun (kun, hodisa, kalit, platforma, son) VALUES (?, ?, ?, ?, 1) ON CONFLICT(kun, hodisa, kalit, platforma) DO UPDATE SET son = son + 1').bind(tosh(now), 'sayt_blok', b.sb + '.' + (b.h === 'k' ? 'korsatildi' : 'bosildi'), 'sayt').run(); } catch (e) {}
    return quiet();
  }
  const c = tozala(b); if (!c || !c.h.length) return quiet();
  const kun = tosh(now), q = await qurilma(env, c.q), jami = c.h.reduce((a, x) => a + x.n, 0), yangi = c.h.some((x) => x.h === 'yangi_foydalanuvchi') ? 1 : 0, manba = (c.h.find((x) => x.h === 'yangi_foydalanuvchi') || {}).k || '', ob = c.h.some((x) => x.h === 'onboarding_tugadi') ? 1 : 0, d = turOf(request.headers.get('User-Agent'), c.p, c.v), ek = ekranOf(c.e);
  try {
    /* v61: manba (yangi_foydalanuvchi kaliti) va onboarding tugadimi (ob) — QURILMA qatoriga; D1/D7 va onboarding % manba bo'yicha. Ustunlar migrations/manba.sql dan.
       v66+: aktivatsiya ustunlari (migrations/aktivatsiya.sql): ilk (ilk_ochilish kuni), bk_ovqat (ilk kundagi ovqat soni 0–3), pwa_ornatilgan. Migratsiya yurgizilmagan bo'lsa — oldingi INSERT'ga tushadi (statistika to'xtamaydi) */
    const food = c.h.filter((x) => x.h === 'ovqat_qoshildi').reduce((a, x) => a + x.n, 0), ilk = c.h.some((x) => x.h === 'ilk_ochilish') ? 1 : 0, fc = Math.min(3, food);
    const COMMON = "til = excluded.til, tur = excluded.tur, os = excluded.os, br = excluded.br, model = CASE WHEN excluded.model != '' THEN excluded.model ELSE model END, ekran = CASE WHEN excluded.ekran != '' THEN excluded.ekran ELSE ekran END, ver = CASE WHEN excluded.ver != '' THEN excluded.ver ELSE ver END";
    let row; try {
      row = await db.prepare("INSERT INTO stat_qurilma (kun, q, platforma, til, yangi, n, tur, os, br, model, ekran, ver, manba, ob, ilk, bk_ovqat, pwa_ornatilgan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(kun, q) DO UPDATE SET n = n + excluded.n, yangi = MAX(yangi, excluded.yangi), " + COMMON + ", manba = CASE WHEN excluded.manba != '' THEN excluded.manba ELSE manba END, ob = MAX(ob, excluded.ob), ilk = MAX(ilk, excluded.ilk), bk_ovqat = CASE WHEN stat_qurilma.ilk = 1 OR excluded.ilk = 1 THEN MIN(3, COALESCE(stat_qurilma.bk_ovqat, 0) + ?) ELSE stat_qurilma.bk_ovqat END, pwa_ornatilgan = CASE WHEN excluded.pwa_ornatilgan IS NOT NULL THEN MAX(COALESCE(stat_qurilma.pwa_ornatilgan, 0), excluded.pwa_ornatilgan) ELSE stat_qurilma.pwa_ornatilgan END RETURNING n").bind(kun, q, c.p, c.t, yangi, jami, d.tur, d.os, d.br, d.model, ek, d.ver, manba, ob, ilk, ilk ? fc : null, c.i, fc).first();
      const bo = c.h.find((x) => x.h === 'birinchi_ovqat');          // birinchi ovqat: faqat ilk-kogorta qurilmasining ilk qatoriga, bir marta (usul.vaqt guruhi — kalit whitelist'dan o'tgan)
      if (bo) { const [us, vq] = bo.k.split('.'); await db.prepare('UPDATE stat_qurilma SET birinchi_usul = ?, ob_ovqat_vaqt = ? WHERE q = ? AND ilk = 1 AND birinchi_usul IS NULL').bind(us, vq, q).run(); }
    } catch (e) {
      try { row = await db.prepare("INSERT INTO stat_qurilma (kun, q, platforma, til, yangi, n, tur, os, br, model, ekran, ver, manba, ob) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(kun, q) DO UPDATE SET n = n + excluded.n, yangi = MAX(yangi, excluded.yangi), " + COMMON + ", manba = CASE WHEN excluded.manba != '' THEN excluded.manba ELSE manba END, ob = MAX(ob, excluded.ob) RETURNING n").bind(kun, q, c.p, c.t, yangi, jami, d.tur, d.os, d.br, d.model, ek, d.ver, manba, ob).first();
      } catch (e2) { row = await db.prepare("INSERT INTO stat_qurilma (kun, q, platforma, til, yangi, n, tur, os, br, model, ekran, ver) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(kun, q) DO UPDATE SET n = n + excluded.n, yangi = MAX(yangi, excluded.yangi), " + COMMON + " RETURNING n").bind(kun, q, c.p, c.t, yangi, jami, d.tur, d.os, d.br, d.model, ek, d.ver).first(); }
    }
    if (row && row.n > DEV_CAP) return quiet();                                       // qurilma kuniga ≤ 400 hodisa (rate-limit)
    await db.batch(c.h.filter((x) => x.h !== 'faol').map((x) => db.prepare('INSERT INTO stat_kun (kun, hodisa, kalit, platforma, son) VALUES (?, ?, ?, ?, ?) ON CONFLICT(kun, hodisa, kalit, platforma) DO UPDATE SET son = son + excluded.son').bind(kun, x.h, x.k, c.p, x.n)));
    if (Math.random() < (env.STAT_PRUNE_P ? Number(env.STAT_PRUNE_P) : 0.02)) await tozalash(db, now);
  } catch (e) {}
  return quiet();
}

/* ---------- admin hisobot ---------- */
const all = async (db, sql, ...a) => ((await db.prepare(sql).bind(...a).all()).results || []);
const one = async (db, sql, ...a) => (await db.prepare(sql).bind(...a).first()) || {};
/* v60: «DAVR ARALASHUVI» qoidasi — yangi hodisalar oilasi (voronka v53, harakat v55, afsona v54, veb→ilova kartalari v52) o'lchovi boshlangan kundan oldin hodisa yo'q,
   eski hodisalar (ai_sorov .ok, qurilmalar) esa bor: ular yonma-yon ko'rsatilsa «tanidi 10, ochildi 1» kabi chalg'ituvchi nisbat chiqadi.
   Qoida: jadvalning BARCHA ustunlari faqat shu oilaning BIRINCHI hodisasi kunidan (o'lchov boshlanishi) keyingi ma'lumotdan hisoblanadi; admin'da «O'lchov boshlangan: <sana>». */
export const OLCHOV = { voronka: ['ai_natija'], harakat: ['mashq_qoshildi', 'qadam_qolda', 'balans_ochildi', 'mashq_skrinshot', 'qadam_ruxsat', 'qadam_oyna', 'qadam_skrinshot', 'bixil', 'eslatma'], afsona: ['afsona', 'afsona_javob'], konv: ['karta', 'apk_yuklandi'] };
export async function olchovBosh(db, k) { const hs = OLCHOV[k]; return (await one(db, 'SELECT MIN(kun) AS d FROM stat_kun WHERE hodisa IN (' + hs.map(() => '?').join(',') + ')', ...hs)).d || null; }
export async function olchovDan(db, k, dan, gacha) { const bosh = await olchovBosh(db, k); return { bosh, dan: !bosh ? addD(gacha, 1) : (bosh > dan ? bosh : dan) }; }          // bosh yo'q — bo'sh oraliq (hamma ustun 0 / null)
async function devCount(db, dan, gacha) { return (await one(db, 'SELECT COUNT(DISTINCT q) AS n FROM stat_qurilma WHERE kun >= ? AND kun <= ?', dan, gacha)).n || 0; }
async function evKey(db, h, k, dan, gacha) { return (await one(db, 'SELECT SUM(son) AS n FROM stat_kun WHERE hodisa = ? AND kalit = ? AND kun >= ? AND kun <= ?', h, k, dan, gacha)).n || 0; }
async function evSum(db, h, dan, gacha) { return (await one(db, 'SELECT SUM(son) AS n FROM stat_kun WHERE hodisa = ? AND kun >= ? AND kun <= ?', h, dan, gacha)).n || 0; }
async function dauAvg(db, dan, gacha) {
  const r = await all(db, 'SELECT kun, COUNT(*) AS n FROM stat_qurilma WHERE kun >= ? AND kun <= ? GROUP BY kun', dan, gacha), y = await all(db, 'SELECT kun, SUM(dau) AS n FROM stat_yig WHERE kun >= ? AND kun <= ? GROUP BY kun', dan, gacha), m = {};
  y.forEach((x) => { m[x.kun] = x.n; }); r.forEach((x) => { m[x.kun] = x.n; }); const v = Object.values(m); return v.length ? Math.round(v.reduce((a, x) => a + x, 0) / v.length * 10) / 10 : 0;
}
async function yangiSum(db, dan, gacha) { const a = (await one(db, 'SELECT SUM(yangi) AS n FROM stat_qurilma WHERE kun >= ? AND kun <= ?', dan, gacha)).n || 0, b = (await one(db, 'SELECT SUM(yangi) AS n FROM stat_yig WHERE kun >= ? AND kun <= ? AND kun NOT IN (SELECT DISTINCT kun FROM stat_qurilma)', dan, gacha)).n || 0; return a + b; }
/* retention: shu davrda yangi bo'lgan qurilmalardan N kundan keyin qaytganlar ulushi (faqat N kun o'tgan kogortalar) */
export async function retention(db, dan, gacha, n, bugun) {
  const lim = addD(bugun, -n), g2 = gacha < lim ? gacha : lim; if (g2 < dan) return null;
  const r = await one(db, 'SELECT COUNT(*) AS jami, SUM(CASE WHEN EXISTS (SELECT 1 FROM stat_qurilma b WHERE b.q = a.q AND b.kun = date(a.kun, ?)) THEN 1 ELSE 0 END) AS qaytdi FROM stat_qurilma a WHERE a.yangi = 1 AND a.kun >= ? AND a.kun <= ?', '+' + n + ' day', dan, g2);
  return r.jami ? Math.round((r.qaytdi || 0) / r.jami * 1000) / 10 : null;
}
export async function kpi(db, dan, gacha, bugun) {
  const yangi = await yangiSum(db, dan, gacha), ob = await evSum(db, 'onboarding_tugadi', dan, gacha), obNew = await evSum(db, 'yangi_foydalanuvchi', dan, gacha) || yangi;
  return { dau: await dauAvg(db, dan, gacha), wau: await devCount(db, addD(gacha, -6), gacha), mau: await devCount(db, addD(gacha, -29), gacha), yangi, onboarding: obNew ? Math.round(Math.min(1, ob / obNew) * 1000) / 10 : null,
    ret1: await retention(db, dan, gacha, 1, bugun), ret7: await retention(db, dan, gacha, 7, bugun), apk: await evSum(db, 'apk_yuklandi', dan, gacha),
    ai: (await one(db, "SELECT SUM(son) AS n FROM stat_kun WHERE hodisa = 'ai_sorov' AND kalit NOT LIKE 'ovoz.%' AND kun >= ? AND kun <= ?", dan, gacha)).n || 0,
    ovoz: (await one(db, "SELECT SUM(son) AS n FROM stat_kun WHERE hodisa = 'ai_sorov' AND kalit LIKE 'ovoz.%' AND kun >= ? AND kun <= ?", dan, gacha)).n || 0 };          // AI va ovoz — alohida hisoblar (ovoz: ovoz.ok / ovoz.limit / ovoz.xato)
}
/* AI/ovoz xarajati: muvaffaqiyatli so'rov uchun TAXMINIY dollar narxi (model narxlari va o'rtacha hajmdan; aniq hisob — provayder kabinetida). Yangilansa — shu yerda. */
export const NARX = { matn: 0.0015, rasm: 0.004, menyu: 0.008, retsept: 0.003, ovoz: 0.0015 };
export const FUNK = [['qidiruv', "SELECT SUM(son) AS n FROM stat_kun WHERE hodisa = 'ovqat_qoshildi' AND kalit = 'qidiruv' AND kun >= ? AND kun <= ?"], ['ovoz', "SELECT SUM(son) AS n FROM stat_kun WHERE hodisa = 'ai_sorov' AND kalit LIKE 'ovoz.%' AND kun >= ? AND kun <= ?"],
  ['rasm', "SELECT SUM(son) AS n FROM stat_kun WHERE hodisa = 'ai_sorov' AND kalit LIKE 'rasm.%' AND kun >= ? AND kun <= ?"], ['menyu', "SELECT SUM(son) AS n FROM stat_kun WHERE hodisa = 'ai_sorov' AND kalit LIKE 'menyu.%' AND kun >= ? AND kun <= ?"],
  ['yeymiz', "SELECT SUM(son) AS n FROM stat_kun WHERE hodisa = 'yeymiz_segment' AND kun >= ? AND kun <= ?"], ['haftangiz', "SELECT SUM(son) AS n FROM stat_kun WHERE hodisa = 'haftalik_ochildi' AND kun >= ? AND kun <= ?"], ['ulashish', "SELECT SUM(son) AS n FROM stat_kun WHERE hodisa = 'kun_kartochka_ulashildi' AND kun >= ? AND kun <= ?"], ['plato', "SELECT SUM(son) AS n FROM stat_kun WHERE hodisa = 'plato_ochildi' AND kun >= ? AND kun <= ?"]];
/* kogortalar: davr ichidagi 7 kunlik guruhlar (eng yangisi birinchi) — hajm va 1/7/30-kun qaytish ulushi (yetilmaganlari null) */
export async function kogortalar(db, dan, gacha, bugun) {
  const out = []; let end = gacha; const start = dan < addD(gacha, -89) ? addD(gacha, -89) : dan;
  while (end >= start && out.length < 13) {
    const c0 = addD(end, -6) < start ? start : addD(end, -6), row = { dan: c0, gacha: end };
    row.jami = (await one(db, 'SELECT COUNT(*) AS n FROM stat_qurilma WHERE yangi = 1 AND kun >= ? AND kun <= ?', c0, end)).n || 0;
    for (const n of [1, 7, 30]) { const lim = addD(bugun, -n), g2 = end < lim ? end : lim; if (!row.jami || g2 < c0) { row['d' + n] = null; continue; }
      const r = await one(db, 'SELECT COUNT(*) AS jami, SUM(CASE WHEN EXISTS (SELECT 1 FROM stat_qurilma b WHERE b.q = a.q AND b.kun = date(a.kun, ?)) THEN 1 ELSE 0 END) AS qaytdi FROM stat_qurilma a WHERE a.yangi = 1 AND a.kun >= ? AND a.kun <= ?', '+' + n + ' day', c0, g2);
      row['d' + n] = r.jami ? Math.round((r.qaytdi || 0) / r.jami * 1000) / 10 : null; }
    out.push(row); end = addD(c0, -1);
  }
  return out;
}
/* v52: AI natija voronkasi — usul bo'yicha: AI tanidi (ai_sorov .ok) → natija ochildi → tahrir / o'chirish → qo'shildi / yopildi (+ soniya guruhi) */
export const VUSUL = ['ovoz', 'rasm', 'matn', 'menyu'];
export async function voronka(db, dan0, gacha) {
  const dan = (await olchovDan(db, 'voronka', dan0, gacha)).dan;          // v60: barcha ustunlar — o'lchov boshlangandan keyin
  const rows = await all(db, "SELECT hodisa, kalit, SUM(son) AS n FROM stat_kun WHERE (hodisa = 'ai_natija' OR hodisa = 'ai_sorov' OR hodisa = 'ovqat_qoshildi') AND kun >= ? AND kun <= ? GROUP BY hodisa, kalit", dan, gacha), m = {};
  rows.forEach((r) => { m[r.hodisa + ':' + r.kalit] = r.n || 0; });
  return VUSUL.map((u) => { const g = (k) => m['ai_natija:' + u + '.' + k] || 0, o = { usul: u, tanidi: m['ai_sorov:' + u + '.ok'] || 0, ochildi: g('ochildi'), tahrir: g('tahrir'), ochirildi: g('ochirildi'), qoshildi: g('qoshildi'), yopildi: g('yopildi'), bosh: g('bosh'), ovqat: m['ovqat_qoshildi:' + u] || 0, qt: {}, yt: {} };
    ['10', '30', '60', '180', 'x'].forEach((b) => { o.qt[b] = g('qt' + b); o.yt[b] = g('yt' + b); });
    o.foiz = o.ochildi ? Math.round(Math.min(1, o.qoshildi / o.ochildi) * 1000) / 10 : null;          // konversiya = qo'shildi / ochildi (v60; maqsad ≥ 70%). «Tanidi» matn uchun faqat AI ga o'tgan so'rovlar (lokal tahlil emas) — ustun sifatida ko'rsatiladi, nisbatga kirmaydi
    return o; });
}
/* v52: qaytish (D1/D7/D30) platforma bo'yicha — yangi qurilma N kundan keyin qaytdimi (faqat N kun o'tgan kogortalar) */
export async function retPlat(db, dan, gacha, bugun) {
  const out = [];
  for (const pl of ['veb', 'android', 'ios-pwa']) {
    const row = { platforma: pl, yangi: (await one(db, 'SELECT COUNT(*) AS n FROM stat_qurilma WHERE yangi = 1 AND platforma = ? AND kun >= ? AND kun <= ?', pl, dan, gacha)).n || 0 };
    for (const n of [1, 7, 30]) { const lim = addD(bugun, -n), g2 = gacha < lim ? gacha : lim; if (g2 < dan) { row['d' + n] = null; row['n' + n] = 0; continue; }
      const r = await one(db, 'SELECT COUNT(*) AS jami, SUM(CASE WHEN EXISTS (SELECT 1 FROM stat_qurilma b WHERE b.q = a.q AND b.kun = date(a.kun, ?)) THEN 1 ELSE 0 END) AS qaytdi FROM stat_qurilma a WHERE a.yangi = 1 AND a.platforma = ? AND a.kun >= ? AND a.kun <= ?', '+' + n + ' day', pl, dan, g2);
      row['n' + n] = r.jami || 0; row['d' + n] = r.jami ? Math.round((r.qaytdi || 0) / r.jami * 1000) / 10 : null; }
    out.push(row);
  }
  return out;
}
/* v61: MANBALAR — manba bo'yicha yangi qurilmalar, D1 / D7 (faqat yetilgan kogorta; qavsda hajmi), onboarding tugatish % («Keyinroq» emas).
   Davr aralashuvi qoidasi: o'lchov boshlangan kun = manbasi bor birinchi yangi qurilma kuni; hamma ustun faqat shu kundan keyin. migrations/manba.sql yurgizilmagan bo'lsa — null. */
export async function manbalar(db, dan0, gacha, bugun) {
  let bosh = null; try { bosh = (await one(db, "SELECT MIN(kun) AS d FROM stat_qurilma WHERE yangi = 1 AND manba != ''")).d || null; } catch (e) { return null; }
  const dan = !bosh ? addD(gacha, 1) : (bosh > dan0 ? bosh : dan0), out = [];
  for (const r of await all(db, 'SELECT manba, COUNT(*) AS yangi, SUM(ob) AS ob FROM stat_qurilma WHERE yangi = 1 AND kun >= ? AND kun <= ? GROUP BY manba', dan, gacha)) {
    const row = { manba: r.manba, yangi: r.yangi || 0, ob: r.ob || 0, ob_foiz: r.yangi ? Math.round((r.ob || 0) / r.yangi * 1000) / 10 : null };
    for (const n of [1, 7]) { const lim = addD(bugun, -n), g2 = gacha < lim ? gacha : lim; if (g2 < dan) { row['d' + n] = null; row['n' + n] = 0; continue; }
      const q = await one(db, 'SELECT COUNT(*) AS jami, SUM(CASE WHEN EXISTS (SELECT 1 FROM stat_qurilma b WHERE b.q = a.q AND b.kun = date(a.kun, ?)) THEN 1 ELSE 0 END) AS qaytdi FROM stat_qurilma a WHERE a.yangi = 1 AND a.manba = ? AND a.kun >= ? AND a.kun <= ?', '+' + n + ' day', r.manba, dan, g2);
      row['n' + n] = q.jami || 0; row['d' + n] = q.jami ? Math.round((q.qaytdi || 0) / q.jami * 1000) / 10 : null; }
    out.push(row);
  }
  out.sort((a, b) => (a.manba === '') - (b.manba === '') || b.yangi - a.yangi || (a.manba < b.manba ? -1 : 1));
  return { bosh, dan, qatorlar: out };
}
/* Maslahatchi: qoida bo'yicha ko'rsatildi / chip bosildi / yopildi, makro oynasi, kun xulosasi, Tahlil, sozlama (stat_kun — faqat sonlar) */
export async function maslahatchi(db, dan, gacha) {
  const o = { qoida: {}, makro: {}, kun_xulosa: { ochildi: 0, avto: 0 }, tahlil: { ochildi: 0, topilma: {} }, sozlama: { hazil: 0, jiddiy: 0, off: 0 } };
  try { for (const r of await all(db, "SELECT hodisa, kalit, SUM(son) AS n FROM stat_kun WHERE hodisa IN ('maslahat','makro','kun_xulosa','tahlil') AND kun >= ? AND kun <= ? GROUP BY hodisa, kalit", dan, gacha)) {
    const n = r.n || 0, [a, b] = String(r.kalit).split('.');
    if (r.hodisa === 'maslahat') { if (a === 'sozlama') o.sozlama[b] = (o.sozlama[b] || 0) + n; else if (b) { o.qoida[b] = o.qoida[b] || { korsatildi: 0, chip_bosildi: 0, yopildi: 0 }; o.qoida[b][a] = (o.qoida[b][a] || 0) + n; } }
    else if (r.hodisa === 'makro') o.makro[b] = (o.makro[b] || 0) + n;
    else if (r.hodisa === 'kun_xulosa') { if (b === 'avto') o.kun_xulosa.avto += n; else o.kun_xulosa.ochildi += n; }
    else if (r.hodisa === 'tahlil') { if (a === 'ochildi') o.tahlil.ochildi += n; else o.tahlil.topilma[b] = (o.tahlil.topilma[b] || 0) + n; }
  } } catch (e) { return null; }
  return o;
}
/* kalki.uz → KalkiFit: joylar bo'yicha voronka — ko'rsatildi → bosildi (stat_kun «sayt_blok») → onboarding tugadi → birinchi ovqat
   (stat_qurilma: yangi = 1 va manba = «sayt-<joy>»; birinchi ovqat — shu qurilmaning ilk qatorida birinchi_usul). Hech qanday id/URL yo'q — faqat sonlar. */
export async function saytBloklar(db, dan, gacha) {
  const JOYS = ['kaloriya', 'alkogol', 'tvi', 'ideal-vazn', 'suv', 'taom', 'bosh', 'kategoriya', 'menyu', 'maqola'], m = {}, taom = {}; /* taom — /kaloriya/<taom> sahifalari jami (taomlar bo'yicha — «taomlar» ro'yxatida) */ JOYS.forEach((j) => { m[j] = { joy: j, korsatildi: 0, bosildi: 0, yangi: 0, ob: 0, ovqat: 0 }; });
  try { for (const r of await all(db, "SELECT kalit, SUM(son) AS n FROM stat_kun WHERE hodisa = 'sayt_blok' AND kun >= ? AND kun <= ? GROUP BY kalit", dan, gacha)) { const [j0, h] = String(r.kalit).split('.'), j = /^taom-/.test(j0) ? 'taom' : j0; if (!(h === 'korsatildi' || h === 'bosildi')) continue; if (j === 'taom') { const id = j0.slice(5); taom[id] = taom[id] || { id, korsatildi: 0, bosildi: 0, yangi: 0, ob: 0, ovqat: 0 }; taom[id][h] += r.n || 0; } if (m[j]) m[j][h] += r.n || 0; } } catch (e) { return null; }
  try { for (const r of await all(db, "SELECT a.manba AS manba, COUNT(*) AS yangi, SUM(a.ob) AS ob, SUM(CASE WHEN EXISTS (SELECT 1 FROM stat_qurilma b WHERE b.q = a.q AND b.birinchi_usul IS NOT NULL) THEN 1 ELSE 0 END) AS ovqat FROM stat_qurilma a WHERE a.yangi = 1 AND a.manba LIKE 'sayt-%' AND a.kun >= ? AND a.kun <= ? GROUP BY a.manba", dan, gacha)) { const j0 = String(r.manba).slice(5), j = /^taom-/.test(j0) ? 'taom' : j0; if (m[j]) { m[j].yangi += r.yangi || 0; m[j].ob += r.ob || 0; m[j].ovqat += r.ovqat || 0; } if (j === 'taom') { const id = j0.slice(5); taom[id] = taom[id] || { id, korsatildi: 0, bosildi: 0, yangi: 0, ob: 0, ovqat: 0 }; taom[id].yangi += r.yangi || 0; taom[id].ob += r.ob || 0; taom[id].ovqat += r.ovqat || 0; } } } catch (e) {}
  return { joylar: JOYS.map((j) => m[j]), taomlar: Object.values(taom).sort((a, b) => b.korsatildi - a.korsatildi || b.bosildi - a.bosildi).slice(0, 60) };
}
/* v66+: AKTIVATSIYA VORONKASI (platforma bo'yicha: veb / android / ios-pwa / jami). Kogorta = «ilk_ochilish» kelgan qurilmalar (ilk = 1 qator; mijoz kodi chiqqandan keyin ilk marta ochgan).
   Qadamlar: ilk ochilish → onboarding tugadi (istalgan kuni, ob = 1) → ilk kunda ≥1 ovqat → ≥3 ovqat → D1 / D3 / D7 (faqat YETILGAN kogorta: kun + k ≤ bugun; har qadamda n / N ko'rsatiladi).
   Ilk kun ovqat qadamlari faqat tugagan kunlar uchun (bugungi kogorta — hali tugamagan). Taqqoslashlar: (a) ilk kunda ovqat kiritgan va kiritmagan D1; (b) bosh ekranga qo'shilgan (ilk kunda) va qo'shilmagan D1 / D7.
   Davr aralashuvi qoidasi: o'lchov boshi = birinchi ilk = 1 qator kuni; undan oldingi qurilmalar «o'lchanmagan» (eski = soni; 0 emas). Ustunlar yo'q (migrations/aktivatsiya.sql yurgizilmagan) — null. */
const AKT_P = ['veb', 'android', 'ios-pwa'];
export function aktivatsiyaHisob(rows, bugun) {
  const mat = (r, k) => r.kun <= addD(bugun, -k), yetdi = (r) => r.kun < bugun, g = (f) => rows.filter(f), cnt = (l, f) => l.filter(f).length;
  const nN = (l, f, ok) => ({ n: cnt(l, (r) => f(r) && ok(r)), N: cnt(l, f) });
  const grp = (l) => {
    const y = l.filter(yetdi), ret = (k) => (r) => r['r' + k] === 1, out = { yangi: l.length, ob: { n: cnt(l, (r) => r.obd === 1), N: l.length }, b1: { n: cnt(y, (r) => r.bk >= 1), N: y.length }, b3: { n: cnt(y, (r) => r.bk >= 3), N: y.length } };
    for (const k of [1, 3, 7]) out['d' + k] = nN(l, (r) => mat(r, k), ret(k));
    out.tq_ovqat = { bor: nN(l, (r) => mat(r, 1) && r.bk != null && r.bk >= 1, ret(1)), yoq: nN(l, (r) => mat(r, 1) && r.bk === 0, ret(1)) };          // (a)
    out.tq_pwa = { bor: { d1: nN(l, (r) => mat(r, 1) && r.pwa === 1, ret(1)), d7: nN(l, (r) => mat(r, 7) && r.pwa === 1, ret(7)) }, yoq: { d1: nN(l, (r) => mat(r, 1) && r.pwa === 0, ret(1)), d7: nN(l, (r) => mat(r, 7) && r.pwa === 0, ret(7)) }, olchanmagan: cnt(l, (r) => r.pwa == null) };          // (b)
    const u = {}; l.forEach((r) => { if (r.us) u[r.us] = (u[r.us] || 0) + 1; }); out.usul = u; out.usul_jami = Object.values(u).reduce((a, x) => a + x, 0);
    const v = { d5: 0, d30: 0, d120: 0, dx: 0, dn: 0, yoq: 0 }; y.forEach((r) => { if (r.bk === 0) v.yoq++; else if (r.bk >= 1 && r.vq && v[r.vq] != null) v[r.vq]++; }); out.vaqt = v; out.vaqt_N = y.length; out.vaqt_keyin = cnt(y, (r) => r.bk === 0 && !!r.us);          // yoq: ilk kunda ovqat yo'q; keyin — shundan keyingi kunlarda birinchi ovqatni kiritganlar
    return out;
  };
  const out = { jami: grp(rows) }; AKT_P.forEach((p) => { out[p] = grp(g((r) => r.platforma === p)); }); return out;
}
export async function aktivatsiya(db, dan0, gacha, bugun) {
  let bosh = null; try { bosh = (await one(db, 'SELECT MIN(kun) AS d FROM stat_qurilma WHERE ilk = 1')).d || null; } catch (e) { return null; }
  const dan = !bosh ? addD(gacha, 1) : (bosh > dan0 ? bosh : dan0);
  const eski = (await one(db, 'SELECT COUNT(DISTINCT q) AS n FROM stat_qurilma WHERE kun >= ? AND kun <= ? AND q NOT IN (SELECT q FROM stat_qurilma WHERE ilk = 1)', dan0, gacha)).n || 0;
  if (!bosh) return { bosh: null, dan, eski, voronka: null };
  const ex = (k) => 'EXISTS (SELECT 1 FROM stat_qurilma b WHERE b.q = a.q AND b.kun = date(a.kun, \'+' + k + ' day\')) AS r' + k;
  const rows = new Map(); for (const r of await all(db, 'SELECT a.q, a.kun, a.platforma, a.bk_ovqat AS bk, a.birinchi_usul AS us, a.ob_ovqat_vaqt AS vq, a.pwa_ornatilgan AS pwa, EXISTS (SELECT 1 FROM stat_qurilma b WHERE b.q = a.q AND b.ob = 1) AS obd, ' + [1, 3, 7].map(ex).join(', ') + ' FROM stat_qurilma a WHERE a.ilk = 1 AND a.kun >= ? AND a.kun <= ? ORDER BY a.kun', dan, gacha)) if (!rows.has(r.q)) rows.set(r.q, r);
  return { bosh, dan, eski, voronka: aktivatsiyaHisob([...rows.values()], bugun) };
}
/* v52: veb → ilova / bosh ekran va akkaunt konversiyasi kunlar bo'yicha (oxirgi ≤ 30 kun) */
export async function konvKun(db, dan0, gacha) {
  const dan = (await olchovDan(db, 'konv', dan0, gacha)).dan, s0 = dan > addD(gacha, -29) ? dan : addD(gacha, -29), m = {};          // v60: kunlar — kartalar o'lchovi boshlangan kundan
  for (let d = s0; d <= gacha; d = addD(d, 1)) m[d] = { kun: d, veb: 0, yangi_veb: 0, yangi_android: 0, yangi_ios: 0, ilova_k: 0, ilova_b: 0, ekran_k: 0, ekran_b: 0, akk_k: 0, akk_b: 0, apk: 0, akkaunt: 0 };
  (await all(db, 'SELECT kun, platforma, COUNT(*) AS dau, SUM(yangi) AS yangi FROM stat_qurilma WHERE kun >= ? AND kun <= ? GROUP BY kun, platforma', s0, gacha)).forEach((r) => { const x = m[r.kun]; if (!x) return; if (r.platforma === 'veb') { x.veb = r.dau; x.yangi_veb = r.yangi || 0; } else if (r.platforma === 'android') x.yangi_android = r.yangi || 0; else if (r.platforma === 'ios-pwa') x.yangi_ios = r.yangi || 0; });
  const KK = { 'ilova.korsatildi': 'ilova_k', 'ilova.bosildi': 'ilova_b', 'ekran.korsatildi': 'ekran_k', 'ekran.bosildi': 'ekran_b', 'akkaunt.korsatildi': 'akk_k', 'akkaunt.bosildi': 'akk_b' };
  (await all(db, "SELECT kun, hodisa, kalit, SUM(son) AS n FROM stat_kun WHERE (hodisa = 'karta' OR hodisa = 'apk_yuklandi') AND kun >= ? AND kun <= ? GROUP BY kun, hodisa, kalit", s0, gacha)).forEach((r) => { const x = m[r.kun]; if (!x) return; if (r.hodisa === 'apk_yuklandi') x.apk += r.n || 0; else if (KK[r.kalit]) x[KK[r.kalit]] += r.n || 0; });
  try { const t0 = Date.parse(s0 + 'T00:00:00Z') - 5 * 3600000; (await all(db, "SELECT ulangan FROM akkaunt_ilova WHERE ilova = 'kalkifit' AND ulangan >= ?", t0)).forEach((r) => { const x = m[tosh(r.ulangan)]; if (x) x.akkaunt++; }); } catch (e) {}
  return Object.values(m);
}
/* v54: «Afsona yoki haqiqat?» — ko'rsatildi (kunning savoli), javoblar, to'g'ri %, eng ko'p adashilgan 5 karta, ulashildi, «Kunning savoli» orqali kirish % */
export async function afsona(db, dan0, gacha) {
  const ol = await olchovDan(db, 'afsona', dan0, gacha), dan = ol.dan;
  const r = await all(db, "SELECT hodisa, kalit, SUM(son) AS n FROM stat_kun WHERE (hodisa = 'afsona' OR hodisa = 'afsona_javob') AND kun >= ? AND kun <= ? GROUP BY hodisa, kalit", dan, gacha), m = {}, kart = {};
  r.forEach((x) => { if (x.hodisa === 'afsona') m[x.kalit] = x.n || 0; else { const [id, k] = x.kalit.split('.'); kart[id] = kart[id] || { id, ok: 0, xato: 0 }; kart[id][k] += x.n || 0; } });
  const kl = Object.values(kart), javob = kl.reduce((a, x) => a + x.ok + x.xato, 0), ok = kl.reduce((a, x) => a + x.ok, 0), kun = m['kirish.kun'] || 0, feat = m['kirish.feat'] || 0;
  const adash = kl.filter((x) => x.xato > 0).map((x) => ({ id: x.id, xato: x.xato, jami: x.ok + x.xato, foiz: Math.round(x.xato / (x.ok + x.xato) * 1000) / 10 })).sort((a, b) => b.xato - a.xato || b.foiz - a.foiz || (a.id < b.id ? -1 : 1)).slice(0, 5);
  return { bosh: ol.bosh, korsatildi: m.korsatildi || 0, javob, ok, foiz: javob ? Math.round(ok / javob * 1000) / 10 : null, adash, ulashildi: m.ulashildi || 0, kirish_kun: kun, kirish_feat: feat, kun_foiz: kun + feat ? Math.round(kun / (kun + feat) * 1000) / 10 : null };
}
/* v55: mashg'ulot (tur × daqiqa oralig'i), qo'lda qadam (bugun/kecha), balans oynasi */
export async function harakat(db, dan0, gacha) {
  const ol = await olchovDan(db, 'harakat', dan0, gacha), dan = ol.dan;
  const r = await all(db, "SELECT hodisa, kalit, SUM(son) AS n FROM stat_kun WHERE hodisa IN ('mashq_qoshildi', 'qadam_qolda', 'balans_ochildi', 'mashq_skrinshot', 'qadam_ruxsat', 'qadam_oyna', 'qadam_skrinshot', 'bixil', 'eslatma') AND kun >= ? AND kun <= ? GROUP BY hodisa, kalit", dan, gacha), tur = {}, oraliq = {}, qolda = { bugun: 0, kecha: 0 }, shot = {}, ruxsat = {}, oyna = {}, qshot = {}, bixil = {}, eslatma = {}; let mashq = 0, balans = 0;
  r.forEach((x) => { if (x.hodisa === 'mashq_qoshildi') { const [t, d] = x.kalit.split('.'); tur[t] = (tur[t] || 0) + x.n; oraliq[d] = (oraliq[d] || 0) + x.n; mashq += x.n; } else if (x.hodisa === 'qadam_qolda') qolda[x.kalit] = (qolda[x.kalit] || 0) + x.n; else if (x.hodisa === 'qadam_ruxsat') ruxsat[x.kalit] = (ruxsat[x.kalit] || 0) + x.n; else if (x.hodisa === 'qadam_oyna') oyna[x.kalit] = (oyna[x.kalit] || 0) + x.n; else if (x.hodisa === 'qadam_skrinshot') qshot[x.kalit] = (qshot[x.kalit] || 0) + x.n; else if (x.hodisa === 'bixil') bixil[x.kalit] = (bixil[x.kalit] || 0) + x.n; else if (x.hodisa === 'eslatma') eslatma[x.kalit] = (eslatma[x.kalit] || 0) + x.n; else if (x.hodisa === 'mashq_skrinshot') shot[x.kalit] = (shot[x.kalit] || 0) + x.n; else balans += x.n; });          // v82: skrinshotdan mashg'ulot (ochildi / oqildi / emas / xato / saqlandi / dublikat / kkal_usul.*)
  return { bosh: ol.bosh, ruxsat, oyna, qskrinshot: qshot, bixil, eslatma, skrinshot: shot, mashq, tur: Object.entries(tur).map(([k, n]) => ({ k, n })).sort((a, b) => b.n - a.n), oraliq, qolda, balans };
}
export async function kengaytma(db, dan, gacha, bugun, now) {
  const kpi = { yangi_bugun: await yangiSum(db, bugun, bugun), yangi_hafta: await yangiSum(db, addD(bugun, -6), bugun), ret30: await retention(db, dan, gacha, 30, bugun) };
  const dauJami = (await all(db, 'SELECT kun, COUNT(*) AS n FROM stat_qurilma WHERE kun >= ? AND kun <= ? GROUP BY kun', dan, gacha)).reduce((a, x) => a + x.n, 0), ovq = await evSum(db, 'ovqat_qoshildi', dan, gacha);
  kpi.ovqat_kun = dauJami ? Math.round(ovq / dauJami * 10) / 10 : null;
  const foydalanish = {}; for (const [k, q] of FUNK) foydalanish[k] = (await one(db, q, dan, gacha)).n || 0;
  const ok = await all(db, "SELECT kalit, SUM(son) AS n FROM stat_kun WHERE hodisa = 'ai_sorov' AND kalit LIKE '%.ok' AND kun >= ? AND kun <= ? GROUP BY kalit", dan, gacha), xarajat = { jami: 0, tur: {} };
  let raw = 0; ok.forEach((x) => { const t = x.kalit.split('.')[0], u = (NARX[t] || 0) * x.n; raw += u; xarajat.tur[t] = { soni: x.n, usd: Math.round(u * 10000) / 10000 }; }); xarajat.jami = Math.round(raw * 100) / 100;          // har tur — 4 xona, jami — sent (yaxlitlash xatosi yig'ilmaydi)
  let konversiya = null; try { const t0 = Date.parse(dan + 'T00:00:00Z') - 5 * 3600000, t1 = Date.parse(gacha + 'T00:00:00Z') - 5 * 3600000 + 86400000;
    const a = (await one(db, "SELECT COUNT(DISTINCT akkaunt_id) AS n FROM akkaunt_ilova WHERE ilova = 'kalkifit' AND ulangan >= ? AND ulangan < ?", t0, t1)).n || 0, jami = (await one(db, "SELECT COUNT(DISTINCT akkaunt_id) AS n FROM akkaunt_ilova WHERE ilova = 'kalkifit'")).n || 0;
    konversiya = { akkaunt: a, jami, yangi: kpi.yangi_davr = await yangiSum(db, dan, gacha), foiz: kpi.yangi_davr ? Math.round(Math.min(1, a / kpi.yangi_davr) * 1000) / 10 : null }; } catch (e) {}
  kpi.konversiya = konversiya ? konversiya.foiz : null;
  const guruh = async (col, extra) => all(db, 'SELECT ' + col + " AS k, COUNT(DISTINCT q) AS n FROM stat_qurilma WHERE kun >= ? AND kun <= ? AND " + col + " != ''" + (extra || '') + ' GROUP BY ' + col + ' ORDER BY n DESC LIMIT 20', dan, gacha);
  let qurilmalar = null; try { qurilmalar = { tur: await guruh('tur'), versiya: await guruh('ver', " AND tur = 'android-ilova'"), os: await guruh('os'), brauzer: await guruh('br'), model: await guruh('model'), ekran: await guruh('ekran'), til: await guruh('til'), aniqlanmagan: (await one(db, "SELECT COUNT(DISTINCT q) AS n FROM stat_qurilma WHERE kun >= ? AND kun <= ? AND tur = ''", dan, gacha)).n || 0 }; } catch (e) {}
  return { kpi, bolim: { kogorta: await kogortalar(db, dan, gacha, bugun), foydalanish, xarajat, narx: NARX, konversiya, qurilmalar, voronka: await voronka(db, dan, gacha), afsona: await afsona(db, dan, gacha), harakat: await harakat(db, dan, gacha), qaytish: await retPlat(db, dan, gacha, bugun), konv_kun: await konvKun(db, dan, gacha), manbalar: await manbalar(db, dan, gacha, bugun), sayt: await saytBloklar(db, dan, gacha), maslahatchi: await maslahatchi(db, dan, gacha), aktivatsiya: await aktivatsiya(db, dan, gacha, bugun), olchov: { voronka: await olchovBosh(db, 'voronka'), harakat: await olchovBosh(db, 'harakat'), afsona: await olchovBosh(db, 'afsona'), konv: await olchovBosh(db, 'konv') } } };
}
export async function hisobot(db, davr, now) {
  const bugun = tosh(now), d = [1, 7, 30, 90].includes(davr) ? davr : 0, dan = d ? addD(bugun, -(d - 1)) : '2000-01-01', gacha = bugun;
  const cur = await kpi(db, dan, gacha, bugun), prev = d ? await kpi(db, addD(dan, -d), addD(dan, -1), bugun) : null;
  let baliq = 0; try { baliq = (await one(db, 'SELECT COUNT(*) AS n FROM push_obuna')).n || 0; } catch (e) {}
  const s0 = addD(bugun, -29), seriya = []; const qd = await all(db, 'SELECT kun, COUNT(*) AS dau, SUM(yangi) AS yangi FROM stat_qurilma WHERE kun >= ? GROUP BY kun', s0), yg = await all(db, 'SELECT kun, SUM(dau) AS dau, SUM(yangi) AS yangi FROM stat_yig WHERE kun >= ? GROUP BY kun', s0), m = {};
  yg.forEach((x) => { m[x.kun] = x; }); qd.forEach((x) => { m[x.kun] = x; }); for (let i = 0; i < 30; i++) { const k = addD(s0, i), x = m[k] || {}; seriya.push({ kun: k, dau: x.dau || 0, yangi: x.yangi || 0 }); }
  const ulush = async (col) => { let r = await all(db, 'SELECT ' + col + ' AS k, COUNT(DISTINCT q) AS n FROM stat_qurilma WHERE kun >= ? AND kun <= ? GROUP BY ' + col, dan, gacha); if (!r.length) r = await all(db, 'SELECT ' + col + ' AS k, SUM(dau) AS n FROM stat_yig WHERE kun >= ? AND kun <= ? GROUP BY ' + col, dan, gacha); return r; };
  const funk = await all(db, "SELECT hodisa, kalit, SUM(son) AS son FROM stat_kun WHERE hodisa != 'rasm_srv' AND kun >= ? AND kun <= ? GROUP BY hodisa, kalit ORDER BY son DESC", dan, gacha);
  const pushY = await evSum(db, 'push_yuborildi', dan, gacha), pushB = await evSum(db, 'push_bosildi', dan, gacha);
  let topilmadi = []; try { topilmadi = yigMiqdorsiz(await all(db, 'SELECT soz, SUM(son) AS son FROM qidiruv_topilmadi WHERE sana >= ? AND sana <= ? GROUP BY soz ORDER BY son DESC LIMIT 500', dan, gacha), 20).map((x) => ({ soz: x.soz, son: x.son })); } catch (e) {}          // miqdorsiz yig'iladi: «рис 100 г» + «рис 90 г» = «рис»
  const ext = await kengaytma(db, dan, gacha, bugun, now);
  const hz = {}; try { (await all(db, "SELECT kalit, SUM(son) AS n FROM stat_kun WHERE hodisa = 'haftangiz' AND kun >= ? AND kun <= ? GROUP BY kalit", dan, gacha)).forEach((x) => { hz[x.kalit] = x.n; }); } catch (e) {}          // v76: Haftangiz: ochildi → oxirigacha (tugatildi) → ulashildi; slayd.N — qayergacha ko'rildi
  const hzX = (re) => Object.keys(hz).filter((k) => re.test(k)).reduce((a, k) => a + hz[k], 0), hzXato = {}; Object.keys(hz).forEach((k) => { const m = /^saqlash\.xato\.(.+)$/.exec(k); if (m) hzXato[m[1]] = hz[k]; });
  const haftangiz = { ochildi: hz.ochildi || 0, tugatildi: hz.tugatildi || 0, ulashildi: hz.ulashildi || 0, ulashildiBitta: hz['ulashildi.bitta'] || 0, ulashildiToplam: hz['ulashildi.toplam'] || 0, saqlashOk: hz['saqlash.ok'] || 0, saqlashXato: hzX(/^saqlash\.xato\./), saqlashXatoSabab: hzXato, saqlashUsul: { galereya: hz['saqlash.usul.galereya'] || 0, ulashish: hz['saqlash.usul.ulashish'] || 0, share: hz['saqlash.usul.share'] || 0, oyna: hz['saqlash.usul.oyna'] || 0, yuklab: hz['saqlash.usul.yuklab'] || 0 }, maqsad: hz.maqsad_qabul || 0, slayd: Array.from({ length: 14 }, (_, i) => hz['slayd.' + (i + 1)] || 0) };
  let rasmUmumiy = []; try { rasmUmumiy = (await all(db, "SELECT kun FROM stat_kun WHERE hodisa = 'rasm_umumiy_chegara' AND kun >= ? ORDER BY kun DESC", addD(bugun, -13))).map((x) => x.kun); } catch (e) {}          // v75: rasm so'rovlari kunlik umumiy chegaradan oshgan kunlar (oxirgi 14 kun)
  const rasmXato = await rasmXatoHisob(db, dan, gacha, bugun, now);          // v77: rasm AI server xatolari: sabab bo'yicha + oxirgi 24 soat ulushi
  const rasmLim = { mehmon: await evKey(db, 'ai_sorov', 'rasm.limit.mehmon', dan, gacha), akkaunt: await evKey(db, 'ai_sorov', 'rasm.limit.akkaunt', dan, gacha), bosildi: await evKey(db, 'ai_sorov', 'rasm.limit.akkaunt_bosildi', dan, gacha) };
  const bk = async (k) => (await one(db, "SELECT SUM(son) AS n FROM stat_kun WHERE hodisa = 'birinchi_karta' AND kalit = ? AND kun >= ? AND kun <= ?", k, dan, gacha)).n || 0;          // v75: birinchi ovqat kartasi: ko'rsatildi → tanlandi → ovqat qo'shildi
  const bkU = { rasm: await bk('rasm'), ovoz: await bk('ovoz'), qidiruv: await bk('qidiruv'), chip: await bk('chip') }, birinchiKarta = { korsatildi: await bk('korsatildi'), tanlandi: bkU.rasm + bkU.ovoz + bkU.qidiruv + bkU.chip, qoshildi: await bk('qoshildi'), yopildi: await bk('yopildi'), usul: bkU };
  const q7a = addD(bugun, -6), qj = await evSum(db, 'qidiruv_jami', q7a, bugun), qn = await evSum(db, 'qidiruv_natijasiz', q7a, bugun), qidiruv7 = { kun: 7, jami: qj, natijasiz: qn, foiz: qj ? Math.round(qn / qj * 1000) / 10 : null };          // v74: natijasiz qidiruv ulushi (so'zsiz hisoblagich; davrdan qat'i nazar 7 kun)
  const sx = {}; try { (await all(db, "SELECT kalit, SUM(son) AS n FROM stat_kun WHERE hodisa = 'shtrix' AND kun >= ? AND kun <= ? GROUP BY kalit", dan, gacha)).forEach((x) => { sx[x.kalit] = x.n; }); } catch (e) {}          // v79: shtrix-kod skaneri: ochildi → topildi (oz/off) / topilmadi → yorliqqa otdi → qo'shildi
  let sxTop = [], sxJad = 0; try { sxTop = (await all(db, 'SELECT kod, soni FROM shtrix_topilmadi WHERE oxirgi >= ? ORDER BY soni DESC LIMIT 15', dan)).map((x) => ({ kod: x.kod, soni: x.soni })); sxJad = (await one(db, 'SELECT COUNT(*) AS n FROM shtrix_mahsulot')).n || 0; } catch (e) {}
  const shtrix = { ochildi: sx.ochildi || 0, oz: sx['topildi.oz'] || 0, off: sx['topildi.off'] || 0, topilmadi: sx.topilmadi || 0, yorliqqa: sx.yorliqqa_otdi || 0, qoshildi: sx.qoshildi || 0, qolda: sx.qolda || 0, ruxsatRad: sx.ruxsat_rad || 0, top: sxTop, jadvalda: sxJad };
  return Object.assign({ shtrix, qidiruv7, birinchiKarta, haftangiz, rasmUmumiy, rasmXato, rasmLim, davr: d, dan, gacha, kpi: Object.assign(cur, { baliq }, ext.kpi), oldingi: prev, seriya, platforma: await ulush('platforma'), til: await ulush('til'), funksiyalar: funk, push: { yuborildi: pushY, bosildi: pushB, foiz: pushY ? Math.round(pushB / pushY * 1000) / 10 : null }, topilmadi }, ext.bolim);
}

/* v77: rasm AI server natijalari (stat_kun 'rasm_srv', kalit '<natija>.<soat>' Toshkent): sabab bo'yicha (tanlangan davr) + OXIRGI 24 SOAT xato ulushi. Ogohlantirish: ulush > 10 % (kamida 5 so'rovda). */
export const RASM_XATO_OGOH = 10, RASM_XATO_MIN = 5, RASM_SABAB = ['provayder', 'band', 'vaqt', 'hajm', 'format', 'ichki'];
export function rasmXatoYig(rows, bugun, soat, davrDan) {
  const emp = () => ({ jami: 0, xato: 0, sabab: Object.fromEntries(RASM_SABAB.map((k) => [k, 0])) }), d24 = emp(), dv = emp(), kecha = addD(bugun, -1);
  for (const r of rows || []) {
    const [nat, h] = String(r.kalit).split('.'), hh = parseInt(h, 10), n = r.n || 0, xato = nat !== 'ok';
    const put = (o) => { o.jami += n; if (xato) { o.xato += n; if (o.sabab[nat] != null) o.sabab[nat] += n; } };
    if (r.kun >= davrDan) put(dv);
    if ((r.kun === bugun && hh <= soat) || (r.kun === kecha && hh > soat)) put(d24);
  }
  const f = (o) => (o.jami ? Math.round(o.xato / o.jami * 1000) / 10 : null);
  return { soat24: Object.assign(d24, { foiz: f(d24) }), davr: Object.assign(dv, { foiz: f(dv) }), ogoh: d24.jami >= RASM_XATO_MIN && f(d24) > RASM_XATO_OGOH, chegara: RASM_XATO_OGOH };
}
async function rasmXatoHisob(db, dan, gacha, bugun, now) {
  try { const soat = parseInt(new Date(now + 5 * 3600 * 1000).toISOString().slice(11, 13), 10), from = dan < addD(bugun, -1) ? dan : addD(bugun, -1);
    const rows = await all(db, "SELECT kun, kalit, SUM(son) AS n FROM stat_kun WHERE hodisa = 'rasm_srv' AND kun >= ? AND kun <= ? GROUP BY kun, kalit", from, bugun);
    return rasmXatoYig(rows.map((r) => r), bugun, soat, dan); } catch (e) { return null; }
}

export async function onRequest({ request, env }) {
  const now = Date.now();
  if (request.method === 'POST') return qabul(request, env, now);
  if (request.method !== 'GET') return json(405, { xato: 'GET yoki POST.' }, Object.assign({ Allow: 'GET, POST' }, NC));
  const db = env.KALKIFIT_DB; if (!db || !env.KALKIFIT_ADMIN_PASSWORD) return json(503, { xato: 'Sozlanmagan.' }, NC);
  const deny = await adminAuth(request, env, { now }); if (deny) return deny;
  try { await tozalash(db, now); return json(200, await hisobot(db, parseInt(new URL(request.url).searchParams.get('davr'), 10) || 0, now), NC); } catch (e) { return json(503, { xato: 'Jadval yo\'q (migrations/stat.sql).' }, NC); }
}

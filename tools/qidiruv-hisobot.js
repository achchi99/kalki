#!/usr/bin/env node
/* kalki.uz — KalkiFit: qidiruvda topilmagan so'zlar hisoboti (GET /api/qidiruv, admin paroli).
 *   node tools/qidiruv-hisobot.js [--muhit production|preview] [--kun 30] [--host https://...] [--top 100]
 *   node tools/qidiruv-hisobot.js --telegram          — HAFTALIK: oxirgi 7 kunda eng ko'p qidirilib topilmagan 20 ta so'z → Telegram admin guruhi
 *     (cron: dushanba 04:00 UTC = 09:00 Toshkent; token: ~/infodigest-bot/.env BOT_TOKEN, DIGEST_ADMIN_GROUP_ID — kecha-toliq.sh bilan bir xil).
 * Parol: ~/.kalkifit-admin-pass (yoki KALKIFIT_ADMIN_PASSWORD) — ekranga chiqarilmaydi. Natija: so'z · necha marta · necha kun. */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
const HOST = { production: 'https://kalki.uz', preview: 'https://v20.kalki-10y.pages.dev' };
const ROOT = path.join(__dirname, '..');
/* v125: har so'z yonida — hozir ilovada foydalanuvchiga NIMA taklif qilinadi (ilovadagi qidiruv bilan bir xil: asosiy baza + do'kon qatlami).
 *   aniq  — endi to'g'ri topiladi (baza keyin to'ldirilgan yoki eski qurilmada eski baza bo'lgan)            ✅
 *   Balki — aniq natija yo'q, lekin «Похожие / O'xshashlari» ro'yxati chiqadi (nomlari bilan)               ≈
 *   do'kon — asosiy bazada yo'q, do'kon mahsulotlari qatlamida bor                                            🏬
 *   bo'sh — hech narsa taklif qilinmaydi (HAQIQIY bo'shliq: bazaga qo'shish kerak)                           ⭕
 *   Ko'p so'zli so'rov to'liq topilmasa — har qismi alohida («суп» ✅ · «хаш» ⭕). Hisoblab bo'lmasa (baza yuklanmadi) — ustun tushirib qoldiriladi. */
let _baza = null;
function baza() {
  if (_baza) return _baza;
  const S = require(path.join(ROOT, 'assets/kalkifit-core.js')), O = require('./dokon-natijasiz.js');
  _baza = { S, db: O.foods(), dk: O.dokonSync(path.join(ROOT, 'data/dokon')) }; return _baza;
}
const nomi = (f) => { const t = String(f.n || f.id).trim(); return t.length > 40 ? t.slice(0, 38) + '…' : t; };
function holat(q, B) {
  const r = B.S.search(B.db, q, { limit: 4, loose: true, simDrop: 1 }), d = B.dk(q) || [];
  const dn = d.slice(0, 2).map((x) => (x.brend ? x.brend + ' — ' : '') + x.nom);
  if (r.length && !r.sim && !r.fuzzy) return { k: 'aniq', t: '✅ aniq: ' + r.slice(0, 3).map(nomi).join(', ') };
  const p = [];
  if (r.length) p.push('≈ Balki: ' + r.slice(0, 3).map(nomi).join(', '));
  if (dn.length) p.push('🏬 do\'kon: ' + dn.join(', '));
  return p.length ? { k: r.length ? 'balki' : 'dokon', t: p.join(' · ') } : { k: 'bosh', t: '⭕ bo\'sh' };
}
function taklif(q, B) {
  B = B || baza(); const h = holat(q, B);
  if (h.k !== 'bosh') return h;
  const qism = B.S.splitParts ? B.S.splitParts(q).map((x) => String(x && x.text != null ? x.text : x).trim()).filter(Boolean) : [];
  if (qism.length > 1) { const hs = qism.map((x) => [x, holat(x, B)]); if (hs.some((z) => z[1].k !== 'bosh')) return { k: 'qism', t: 'qismlar: ' + hs.map((z) => '«' + z[0] + '» ' + z[1].t).join(' | ') }; }
  return h;
}
function taklifOl(soz) { try { return taklif(soz).t; } catch (e) { return ''; } }          // xato bo'lsa — jim (haftalik cron buzilmasin)
/* v126: so'rov qaysi baza versiyasi bilan qilingani (POST `b`). Hozirgi baza = data/ovqatlar.json `bv`; boshqasi — «eski baza bilan qidirilgan» */
let _bv; const joriyBv = () => { if (_bv === undefined) { try { _bv = (fs.readFileSync(path.join(ROOT, 'data/ovqatlar.json'), 'utf8').slice(0, 80).match(/"bv":"([0-9a-f]{8})"/) || [])[1] || ''; } catch (e) { _bv = ''; } } return _bv; };
function eskiMatn(x, joriy) {
  const b = x && x.bv; if (!b || typeof b !== 'object') return ''; joriy = joriy === undefined ? joriyBv() : joriy;
  const jami = Object.values(b).reduce((a, n) => a + n, 0), yoq = b.yoq || 0, yangi = joriy ? (b[joriy] || 0) : 0, eski = jami - yangi - yoq;
  return eski > 0 || yoq > 0 ? 'eski baza: ' + (eski + yoq) + '/' + jami : '';
}
function hisobot(j, kun, top, tk) {
  tk = tk || taklifOl;
  const l = ['KalkiFit — qidiruvda topilmagan so\'zlar (oxirgi ' + kun + ' kun)', ''], s = (j.sozlar || []).slice(0, top);
  if (!s.length) l.push('(hali yo\'q)');
  s.forEach((x, i) => { const t = tk(String(x.soz)); l.push(String(i + 1).padStart(3) + '. ' + String(x.soz).padEnd(32) + String(x.son).padStart(6) + '   (' + x.kun + ' kun)' + (t ? '   → ' + t : '') + (eskiMatn(x) ? '   [' + eskiMatn(x) + ']' : '')); });
  return l.join('\n');
}
/* Telegram matni (haftalik): «do'kon qatlami / bazaga qo'shish» uchun ish ro'yxati; har so'z yonida — ilovada nima taklif qilingani */
function tgMatn(j, kun, top, tk) {
  tk = tk || taklifOl;
  const s = (j.sozlar || []).slice(0, top), jami = (j.sozlar || []).reduce((a, x) => a + (+x.son || 0), 0);
  const l = ['🔎 KalkiFit — topilmagan qidiruvlar (oxirgi ' + kun + ' kun), top ' + top, 'Jami topilmagan so\'rovlar: ' + jami + ' (' + (j.sozlar || []).length + ' xil so\'z)', '✅ endi aniq topiladi · ≈ Balki ro\'yxati · 🏬 do\'kon qatlami · ⭕ bo\'sh (haqiqiy bo\'shliq) · 🕓 eski baza bilan qidirilgan', ''];
  if (!s.length) l.push('(hali yo\'q)');
  s.forEach((x, i) => { const t = tk(String(x.soz)); l.push((i + 1) + '. ' + x.soz + ' — ' + x.son + (x.kun > 1 ? ' (' + x.kun + ' kun)' : '') + (t ? '\n    ' + t : '') + (eskiMatn(x) ? '\n    🕓 ' + eskiMatn(x) : '')); });
  return l.join('\n').slice(0, 3900);
}
function envget(file, k) { try { const m = new RegExp('^' + k + '=(.*)$', 'm').exec(fs.readFileSync(file, 'utf8')); return m ? m[1].trim().replace(/^["']|["']$/g, '') : ''; } catch (e) { return ''; } }
async function telegram(text) {
  const env = process.env.DISK_ENV || path.join(os.homedir(), 'infodigest-bot/.env'), tok = envget(env, 'BOT_TOKEN'), chat = envget(env, 'DIGEST_ADMIN_GROUP_ID');
  if (!tok || !chat) throw new Error('Telegram token/chat topilmadi (' + env + ')');
  const r = await fetch('https://api.telegram.org/bot' + tok + '/sendMessage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }) });
  if (!r.ok) throw new Error('Telegram HTTP ' + r.status);
}
async function main(argv) {
  const arg = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : argv[i + 1]; }, tg = argv.includes('--telegram'), muhit = arg('--muhit', 'production'), kun = parseInt(arg('--kun', tg ? '7' : '30'), 10) || 30, top = parseInt(arg('--top', tg ? '20' : '100'), 10) || 100, host = arg('--host', HOST[muhit]);
  let pw = process.env.KALKIFIT_ADMIN_PASSWORD; if (!pw) pw = fs.readFileSync(path.join(os.homedir(), '.kalkifit-admin-pass'), 'utf8').trim();
  const r = await fetch(host + '/api/qidiruv?kun=' + kun, { headers: { 'X-Admin-Password': pw } });
  if (!r.ok) throw new Error('HTTP ' + r.status); const j = await r.json();
  if (tg) { const t = tgMatn(j, kun, top); if (argv.includes('--quruq')) console.log(t); else { await telegram(t); console.log('Telegram: yuborildi (' + Math.min(top, (j.sozlar || []).length) + ' so\'z)'); } return j; }
  console.log(hisobot(j, kun, top)); return j;
}
if (require.main === module) main(process.argv.slice(2)).catch((e) => { console.error('XATO:', e.message); process.exit(1); });
module.exports = { eskiMatn, joriyBv, hisobot, tgMatn, telegram, envget, taklif, holat, baza };

#!/usr/bin/env node
/* kalki.uz — KalkiFit: qidiruvda topilmagan so'zlar hisoboti (GET /api/qidiruv, admin paroli).
 *   node tools/qidiruv-hisobot.js [--muhit production|preview] [--kun 30] [--host https://...] [--top 100]
 *   node tools/qidiruv-hisobot.js --telegram          — HAFTALIK: oxirgi 7 kunda eng ko'p qidirilib topilmagan 20 ta so'z → Telegram admin guruhi
 *     (cron: dushanba 04:00 UTC = 09:00 Toshkent; token: ~/infodigest-bot/.env BOT_TOKEN, DIGEST_ADMIN_GROUP_ID — kecha-toliq.sh bilan bir xil).
 * Parol: ~/.kalkifit-admin-pass (yoki KALKIFIT_ADMIN_PASSWORD) — ekranga chiqarilmaydi. Natija: so'z · necha marta · necha kun. */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
const HOST = { production: 'https://kalki.uz', preview: 'https://v20.kalki-10y.pages.dev' };
function hisobot(j, kun, top) {
  const l = ['KalkiFit — qidiruvda topilmagan so\'zlar (oxirgi ' + kun + ' kun)', ''], s = (j.sozlar || []).slice(0, top);
  if (!s.length) l.push('(hali yo\'q)');
  s.forEach((x, i) => l.push(String(i + 1).padStart(3) + '. ' + String(x.soz).padEnd(32) + String(x.son).padStart(6) + '   (' + x.kun + ' kun)'));
  return l.join('\n');
}
/* Telegram matni (haftalik): «do'kon qatlami / bazaga qo'shish» uchun ish ro'yxati */
function tgMatn(j, kun, top) {
  const s = (j.sozlar || []).slice(0, top), jami = (j.sozlar || []).reduce((a, x) => a + (+x.son || 0), 0);
  const l = ['🔎 KalkiFit — topilmagan qidiruvlar (oxirgi ' + kun + ' kun), top ' + top, 'Jami topilmagan so\'rovlar: ' + jami + ' (' + (j.sozlar || []).length + ' xil so\'z)', ''];
  if (!s.length) l.push('(hali yo\'q)');
  s.forEach((x, i) => l.push((i + 1) + '. ' + x.soz + ' — ' + x.son + (x.kun > 1 ? ' (' + x.kun + ' kun)' : '')));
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
module.exports = { hisobot, tgMatn, telegram, envget };

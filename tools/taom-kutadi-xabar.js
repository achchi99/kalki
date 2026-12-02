#!/usr/bin/env node
/* kalki.uz — KalkiFit: «Tasdiq kutayotgan taomlar» (≥ 2 har xil Google akkaunt yuborgan shtrix-kodsiz taomlar) haqida Telegram admin guruhiga QISQA xabar — KUNIGA BIR MARTA, jamlab.
 *   node tools/taom-kutadi-xabar.js [--quruq] [--muhit production|preview]      (cron: har kuni 05:00 UTC = 10:00 Toshkent)
 * Yangi = hali xabar qilinmagan (h ro'yxati ~/.kalkifit-taom-xabar.json); yangi yo'q bo'lsa — jim. Bugun allaqachon yuborilgan bo'lsa — qayta yuborilmaydi.
 * Admin paroli ~/.kalkifit-admin-pass (chop etilmaydi), Telegram: tools/qidiruv-hisobot.js bilan bir xil (~/infodigest-bot/.env). */
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
const { telegram } = require('./qidiruv-hisobot.js');
const HOST = { production: 'https://kalki.uz', preview: 'https://v20.kalki-10y.pages.dev' };
const tosh = (now) => new Date((now || Date.now()) + 5 * 3600000).toISOString().slice(0, 10);
/* kutadi ro'yxati + holat → xabar matni yoki null. st = { oxirgi: 'YYYY-MM-DD' (xabar sanasi), korilgan: [h, …] (xabar qilingan taomlar) } */
function matn(list, st, bugun) {
  if (st && st.oxirgi === bugun) return null;
  const kor = new Set((st && st.korilgan) || []), yangi = list.filter((x) => !kor.has(x.h));          // yangi = hali xabar qilinmagan (h bo'yicha)
  if (!yangi.length) return null;
  const nom = (x) => String(x.nom_uz || x.nom).slice(0, 40) + ' (' + x.kcal + ' kkal)';
  const l = ['🍽 KalkiFit: tasdiq kutayotgan taomlar — yangi ' + yangi.length + ', jami ' + list.length];
  yangi.slice(0, 5).forEach((x) => l.push('• ' + nom(x))); if (yangi.length > 5) l.push('… va yana ' + (yangi.length - 5) + ' ta');
  l.push('Ko\'rish: https://kalki.uz/admin/kalkifit-takliflar?tur=kutadi');
  return l.join('\n');
}
async function main(argv) {
  const arg = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : argv[i + 1]; }, host = HOST[arg('--muhit', 'production')], quruq = argv.includes('--quruq'), bugun = tosh();
  const sf = path.join(os.homedir(), '.kalkifit-taom-xabar.json'); let st = null; try { st = JSON.parse(fs.readFileSync(sf, 'utf8')); } catch (e) {}
  let pw = process.env.KALKIFIT_ADMIN_PASSWORD; if (!pw) pw = fs.readFileSync(path.join(os.homedir(), '.kalkifit-admin-pass'), 'utf8').trim();
  const r = await fetch(host + '/api/kalkifit-admin?yorliq=kutadi', { headers: { 'X-Admin-Password': pw } }); if (!r.ok) throw new Error('HTTP ' + r.status);
  const list = ((await r.json()).yorliqlar || []), t = matn(list, st, bugun);
  if (!t) { console.log('xabar yo\'q (yangi taom yo\'q yoki bugun yuborilgan); kutayotgan: ' + list.length); return; }
  if (quruq) { console.log(t); return; }
  await telegram(t); fs.writeFileSync(sf, JSON.stringify({ oxirgi: bugun, korilgan: list.map((x) => x.h).concat((st && st.korilgan) || []).slice(0, 500) }), { mode: 0o600 });
  console.log('Telegram: yuborildi (' + list.length + ')');
}
if (require.main === module) main(process.argv.slice(2)).catch((e) => { console.error('XATO:', e.message); process.exit(1); });
module.exports = { matn };

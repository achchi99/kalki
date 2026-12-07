#!/usr/bin/env node
/* kalki.uz — «natijasiz qidiruv» o'lchovi: tools/dokon/sinov-200.txt (200 ta real MDH mahsulot nomi) — asosiy baza vs asosiy baza + do'kon qatlami.
 *   node tools/dokon-natijasiz.js [--batafsil]
 * «Topildi (aniq)» — ilova «Не нашли» ko'rsatmaydigan natija (fuzzy/«O'xshash» emas); «Balki» — faqat taxminiy o'xshash. */
'use strict';
const fs = require('fs'), path = require('path');
const S = require('../assets/kalkifit-core.js'), D = require('../assets/kalkifit-dokon.js');
const ROOT = path.join(__dirname, '..');
function foods() { const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/ovqatlar.json'), 'utf8')); const db = S.normFoods(j.foods); if (S.setUsul) S.setUsul(j.us || null); S.buildIndex(db); return db; }
function dokonSync(dir) {
  const ix = JSON.parse(fs.readFileSync(path.join(dir, 'idx.json'), 'utf8')); ix._b = {}; ix._s = {}; ix.b.forEach((p) => { ix._b[p] = 1; }); ix.s.forEach((p) => { ix._s[p] = 1; });
  const cache = {}, load = (s) => cache[s] || (cache[s] = JSON.parse(fs.readFileSync(path.join(dir, s + '.json'), 'utf8')).map(D.itemOf));
  return (q) => { const pl = D.plan(q, ix); return pl.length ? D.match([].concat(...pl.map(load)), q) : []; };
}
function olch(opts) {
  const names = fs.readFileSync(path.join(ROOT, 'tools/dokon/sinov-200.txt'), 'utf8').split('\n').map((s) => s.trim()).filter((s) => s && !s.startsWith('#'));
  const db = foods(), dk = dokonSync(path.join(ROOT, 'data/dokon')), res = [];
  for (const q of names) {
    const r = S.search(db, q, { limit: 5, loose: true, simDrop: 1 }), main = r.length && !r.sim && !r.fuzzy ? 'aniq' : (r.length ? 'balki' : 'yoq');
    const d = dk(q); res.push({ q, main, dokon: d.length, brand: !!d.brand, top: d[0] ? (d[0].brend ? d[0].brend + ' — ' : '') + d[0].nom : '', mtop: r[0] ? r[0].n : '' });
  }
  const n = res.length, c = (f) => res.filter(f).length;
  const oldin = { yoq: c((x) => x.main === 'yoq'), balki: c((x) => x.main === 'balki') };
  const keyin = { yoq: c((x) => x.main === 'yoq' && !x.dokon), balki: c((x) => x.main === 'balki' && !x.dokon) };
  return { n, oldin, keyin, natijasizOldin: oldin.yoq + oldin.balki, natijasizKeyin: keyin.yoq + keyin.balki, res };
}
if (require.main === module) {
  const o = olch(); const pct = (x) => Math.round((x / o.n) * 1000) / 10 + ' %';
  console.log('Sinov: ' + o.n + ' ta nom');
  console.log('OLDIN (faqat asosiy baza): aniq natija yo\'q — ' + o.natijasizOldin + ' (' + pct(o.natijasizOldin) + '; shundan butunlay bo\'sh ' + o.oldin.yoq + ', faqat «Balki» ' + o.oldin.balki + ')');
  console.log('KEYIN (+ do\'kon qatlami):  aniq natija yo\'q — ' + o.natijasizKeyin + ' (' + pct(o.natijasizKeyin) + '; bo\'sh ' + o.keyin.yoq + ', faqat «Balki» ' + o.keyin.balki + ')');
  if (process.argv.includes('--batafsil')) o.res.forEach((x) => console.log((x.main === 'aniq' ? 'A' : x.dokon ? (x.brand ? 'B' : 'D') : '-') + ' ' + x.q.padEnd(36) + ' | ' + (x.main === 'aniq' ? x.mtop : x.top)));
}
module.exports = { olch, foods, dokonSync };          // v125: foods/dokonSync — tools/qidiruv-hisobot.js (har so'z yonida «ilovada nima taklif qilinadi»)

// v123: LUG'AT — har tushunchaga bitta nom (docs/lugat.md jadvali). Eski nom ilova matnlarida qaytsa — YIQILADI.
//   Matnlar: assets/kalkifit-*.js dagi satr literallari (izohlar emas), data/maslahatchi-matn.json, data/hazillar.json, data/eslatmalar.json,
//   yangiliklarning v >= 123 yozuvlari.  ЎЗ ustuni = translit(UZ).  UZ va RU nomi kamida bir marta uchraydi.      node tools/test-lugat.js
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert'), espree = require('espree');
const ROOT = path.resolve(__dirname, '..'), TR = require(path.join(ROOT, 'assets/translit.js'));
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
/* jadval */
const md = fs.readFileSync(path.join(ROOT, 'docs/lugat.md'), 'utf8');
const rows = md.split('\n').filter((l) => /^\|/.test(l) && !/^\|\s*-/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim())).slice(1);
assert.ok(rows.length >= 15, 'jadval qatorlari: ' + rows.length);
const ban = []; rows.forEach(([t, uz, cy, ru, old]) => {
  assert.ok(uz && cy && ru, t + ': UZ/ЎЗ/RU bo\'sh');
  assert.equal(cy, TR.translit(uz), t + ': ЎЗ ustuni translit(UZ) emas — ' + cy + ' ≠ ' + TR.translit(uz));
  (old === '—' ? [] : old.split(';').map((s) => s.trim()).filter(Boolean)).forEach((o) => ban.push({ t, exact: o[0] === '=', s: o[0] === '=' ? o.slice(1) : o }));
});
ok(rows.length + ' tushuncha, ' + ban.length + ' eski nom; ЎЗ ustuni = translit(UZ)');
/* matnlar */
const lits = [];          // { f, line, s }
const files = fs.readdirSync(path.join(ROOT, 'assets')).filter((f) => /^kalkifit-.*\.js$/.test(f) && f !== 'kalkifit-maslahat-matn.js');
files.forEach((f) => {
  const src = fs.readFileSync(path.join(ROOT, 'assets', f), 'utf8');
  const toks = espree.tokenize(src, { ecmaVersion: 'latest', loc: true });
  toks.forEach((tk) => { if (tk.type === 'String') { let v; try { v = Function('return ' + tk.value)(); } catch (e) { v = tk.value; } lits.push({ f: 'assets/' + f, line: tk.loc.start.line, s: v }); } else if (tk.type === 'Template') lits.push({ f: 'assets/' + f, line: tk.loc.start.line, s: tk.value }); });
});
function walk(o, f, at) { if (typeof o === 'string') lits.push({ f, line: at, s: o }); else if (Array.isArray(o)) o.forEach((x, i) => walk(x, f, at + '[' + i + ']')); else if (o && typeof o === 'object') Object.keys(o).forEach((k) => walk(o[k], f, at + '.' + k)); }
['data/maslahatchi-matn.json', 'data/hazillar.json', 'data/eslatmalar.json'].forEach((f) => walk(JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), f, ''));
const NEWS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/yangiliklar-kalkifit.json'), 'utf8')); (NEWS.items || NEWS).filter((x) => x.v >= 123).forEach((x) => walk(x, 'data/yangiliklar-kalkifit.json', 'v' + x.v));
ok(lits.length + ' ta matn (' + files.length + ' JS + 3 JSON + yangiliklar v123+)');
/* eski nomlar */
const hits = []; ban.forEach((b) => lits.forEach((l) => { if (b.exact ? l.s.trim() === b.s : l.s.indexOf(b.s) > -1) hits.push(b.t + ' — «' + b.s + '»: ' + l.f + ':' + l.line + '  «' + l.s.slice(0, 90) + '»'); }));
if (hits.length) { console.log(hits.join('\n')); }
assert.equal(hits.length, 0, hits.length + ' ta eski nom topildi (yuqorida)');
ok('eski nomlar yo\'q');
/* yangi nomlar bor */
const all = lits.map((l) => l.s).join('\n'); const miss = [];
rows.forEach(([t, uz, , ru]) => { if (all.indexOf(uz) < 0 && all.toLowerCase().indexOf(uz.toLowerCase()) < 0) miss.push(t + ' (UZ «' + uz + '»)'); if (all.indexOf(ru) < 0 && all.toLowerCase().indexOf(ru.toLowerCase()) < 0) miss.push(t + ' (RU «' + ru + '»)'); });
assert.deepEqual(miss, [], 'ilovada uchramadi: ' + miss.join('; '));
ok('har tushunchaning UZ va RU nomi ilovada bor');
console.log('Hammasi o\'tdi (' + n + ').');

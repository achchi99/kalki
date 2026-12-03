#!/usr/bin/env node
/* Bir martalik (v122): mavjud ESLint topilmalariga (no-shadow / block-scoped-var) qatorida `eslint-disable-line` izohi — kod O'ZGARMAYDI.
 * Faqat var-yopilish.cjs «xato emas» degan joylarga; xato bo'lsa — to'xtaydi. Natija: docs/eslint.md uchun ro'yxat (stdout, JSON). */
'use strict';
const fs = require('fs'), path = require('path'), espree = require('espree');
const lint = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), WHY = { 'no-shadow': 'asos v122: ichki nom tashqarisida ishlatilmaydi', 'block-scoped-var': 'asos v122: funksiya doirasidagi var ataylab blokdan tashqarida' };
const list = [];
for (const f of lint) {
  if (!f.messages.length) continue; const src = fs.readFileSync(f.filePath, 'utf8'), lines = src.split('\n');
  const ast = espree.parse(src, { ecmaVersion: 2022, sourceType: 'script', comment: true, loc: true, range: true });
  const by = {}; f.messages.forEach((m) => { if (!WHY[m.ruleId]) throw new Error('kutilmagan qoida ' + m.ruleId); (by[m.line] = by[m.line] || []).push(m); });
  for (const ln of Object.keys(by).map(Number).sort((a, b) => b - a)) {
    const rules = [...new Set(by[ln].map((m) => m.ruleId))], dir = '/* eslint-disable-line ' + rules.join(', ') + ' -- ' + rules.map((r) => WHY[r]).join('; ') + ' */';
    const lc = ast.comments.find((c) => c.type === 'Line' && c.loc.start.line === ln), L = lines[ln - 1];
    const at = lc ? lc.loc.start.column : L.length; lines[ln - 1] = L.slice(0, at).replace(/\s*$/, '') + ' ' + dir + (lc ? '          ' + L.slice(at) : '');
    by[ln].forEach((m) => list.push({ f: path.basename(f.filePath), line: ln, rule: m.ruleId, msg: m.message }));
  }
  const out = lines.join('\n'); espree.parse(out, { ecmaVersion: 2022, sourceType: 'script' }); fs.writeFileSync(f.filePath, out);
}
console.log(JSON.stringify(list));

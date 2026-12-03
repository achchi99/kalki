#!/usr/bin/env node
/* kalki.uz — KalkiFit JS: o'zgaruvchi yopilishi / qayta e'lon (v122, eslint.config.cjs; docs/eslint.md). test:tez — HAR DOIM.
 *  1) ESLint (no-shadow, no-redeclare, no-case-declarations, block-scoped-var) — assets/kalkifit-*.js da 0 ta muammo (eski joylar — qatorida izoh bilan);
 *  2) var-yopilish.cjs — blok ichidagi `var` tashqi o'zgaruvchini yopib, blokdan TASHQARIDA ishlatilgan joy (v121 «fkqsave»/«pe» turi) — 0 ta, izoh bilan ham o'tkazilmaydi;
 *  3) o'z-o'zini tekshirish: ataylab kiritilgan xato (`pe`) ushlanadi.      node tools/test-eslint-kalkifit.js */
'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), FILES = fs.readdirSync(path.join(ROOT, 'assets')).filter((f) => /^kalkifit-.+\.js$/.test(f) && f !== 'kalkifit-maslahat-matn.js').map((f) => path.join('assets', f));
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const bin = path.join(ROOT, 'node_modules/.bin/eslint');
let out = ''; try { out = execFileSync(bin, ['-f', 'json', ...FILES], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64e6 }); } catch (e) { out = e.stdout || ''; if (!out) throw e; }
const res = JSON.parse(out), probs = []; res.forEach((f) => f.messages.forEach((m) => probs.push(path.relative(ROOT, f.filePath) + ':' + m.line + ' ' + m.ruleId + ' — ' + m.message)));
assert.deepEqual(probs, [], 'ESLint:\n' + probs.join('\n'));
const dis = res.reduce((a, f) => a + (fs.readFileSync(f.filePath, 'utf8').match(/eslint-disable-line/g) || []).length, 0);
ok('ESLint: ' + FILES.length + ' fayl, 0 muammo (no-shadow, no-redeclare, no-case-declarations, block-scoped-var); izohli eski joylar: ' + dis);
const tri = (files) => JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'var-yopilish.cjs'), ...files], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64e6 }));
const t = tri(FILES), bad = t.filter((x) => x.bug); assert.deepEqual(bad.map((x) => x.f + ':' + x.line + ' ' + x.name), [], 'var tashqi o\'zgaruvchini yopgan va blokdan tashqarida ishlatilgan');
ok('var-yopilish: ' + t.length + ' ta yopilish, xato 0 (blokdagi var blokdan tashqarida ishlatilmagan)');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vy-')); try {
  const f = path.join(tmp, 'kalkifit-app.js'); fs.writeFileSync(f, 'function h(a, el) { var pe = { act: 0 }; return function (b) { switch (b) { case 1: pe.act = 2; break; case 2: { var pe = el; pe.x = 1; break; } } }; }\n');
  const s = tri([f]).filter((x) => x.bug); assert.equal(s.length, 1, 'ataylab kiritilgan xato ushlanmadi'); assert.equal(s[0].name, 'pe');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
ok('o\'z-o\'zini tekshirish: «case 2 ichidagi var pe → case 1 dagi pe.act» xatosi ushlanadi');
console.log('\nHammasi o\'tdi: ' + n);

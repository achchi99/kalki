#!/usr/bin/env node
/* kalki.uz — /cyr/<sahifa> yo'naltirishlari (_redirects dagi «CYR-AUTO» bloki).
 * Tarix: 2026-09-10 kirill pilot (4 sahifaning statik /cyr/ nusxasi, 2c283127); 2026-10-12 ЎЗ — shu sahifaning o'zi brauzerda (ca2392cd);
 * 2026-10-22 qolgan /cyr/<sahifa> → /<sahifa>?lang=cyr 301 (5c0b086f). 2026-12: GSC «canonical variant» (77) va «переадресация» —
 * pilot nusxalari olib tashlandi, HAR /cyr/* BITTA hop bilan toza kanonik URL'ga: /cyr/<x> → /<x> (parametrsiz, zanjirsiz).
 * Splat — yangi sahifa qo'shilganda ham qoida o'zi ishlaydi (avval ro'yxatda yo'q /cyr/yoqilgi-kalkulyator 404 berardi).
 *   node tools/cyr-redirects.js [--write] */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const BOSH = '# CYR-AUTO:BOSH — tools/cyr-redirects.js yozadi (qo\'lda tahrir qilinmaydi)\n', OXIR = '# CYR-AUTO:OXIR\n';
const block = BOSH + '/cyr / 301\n/cyr/ / 301\n/cyr/index / 301\n/cyr/index.html / 301\n/cyr/* /:splat 301\n' + OXIR;
const P = path.join(ROOT, '_redirects'); const s = fs.readFileSync(P, 'utf8');
const i = s.indexOf('# CYR-AUTO:BOSH'), j = s.indexOf('# CYR-AUTO:OXIR');
const next = i > -1 && j > -1 ? s.slice(0, i) + block + s.slice(j + OXIR.length) : s.replace(/\n*$/, '\n\n') + block;
if (process.argv.includes('--write')) { fs.writeFileSync(P, next); console.log('cyr-redirects: /cyr/* → /:splat (301) → _redirects'); }
else console.log(next === s ? 'cyr-redirects: joyida' : 'cyr-redirects: _redirects eskirgan (node tools/cyr-redirects.js --write)');
process.exit(next === s || process.argv.includes('--write') ? 0 : 1);

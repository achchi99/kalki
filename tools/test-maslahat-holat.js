// v123: MASLAHAT — HOLAT MOSLIGI. Har bir maslahat shabloni «ovqat vaqti yozilganmi» va «hozir soat nechi» bilan tekshiriladi:
//   1) yozilgan ovqat vaqti «yozing / unutmang» deb eslatilmaydi; 2) o'tib ketgan yoki yozilgan ovqat vaqtiga taklif yo'q («Tushlikka non…» kechqurun);
//   3) vaqtga zid salom yo'q. Filtr: assets/kalkifit-maslahat.js holatOk + say({ ok }); ilova uni say/xulosa/ekstremal matnlariga ulaydi.
//   Barcha shablonlar × 3 uslub × 2 til × soatlar (7…23) × yozilgan ovqat vaqtlari to'plamlari.      node tools/test-maslahat-holat.js
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.resolve(__dirname, '..'), MS = require(path.join(ROOT, 'assets/kalkifit-maslahat.js')), J = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/maslahatchi-matn.json'), 'utf8'));
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
/* mustaqil qoidalar (filtrdan alohida yozilgan — tavtologiya bo'lmasin) */
const MEAL = { b: { end: 10.5, uz: /nonushta/, ru: /завтрак/ }, l: { end: 15.5, uz: /tushlik/, ru: /обед/ }, d: { end: 23, uz: /kechki (ovqat|taom)/, ru: /ужин/ } };
function buzilish(s, c) {
  const t = s.toLowerCase(), tom = /ertaga|завтра|har kuni|каждый день/.test(t), out = [];
  for (const k of Object.keys(MEAL)) {
    const m = MEAL[k], hit = m.uz.test(t) || m.ru.test(t); if (!hit) continue;
    const rem = /(yozishni|yozing|yozib|unutmang|o['’]tkazib yubormang|запишите|запиш|не забудьте|не пропускайте)/.test(t);
    const sug = new RegExp('(' + m.uz.source + ')(ga|ka|da|ni)\\b|(на|к|в|за)\\s+' + m.ru.source).test(t);
    if (c.meals[k] && rem) out.push('yozilgan ' + k + ' eslatildi');
    else if (c.meals[k] && /nima bo['’]ladi|bo['’]lsin|o['’]z vaqtida|что будет|что на |пусть/.test(t) && !tom) out.push('yozilgan ' + k + ' — kelajakdagidek');
    else if ((c.meals[k] || c.h >= m.end) && sug && !rem && !tom) out.push((c.meals[k] ? 'yozilgan ' : "o'tgan ") + k + 'ga taklif');
  }
  if (/xayrli tong|tongingiz xayrli|доброе утро/.test(t) && c.h >= 12) out.push('kechqurun «xayrli tong»');
  if (/xayrli kech|добрый вечер/.test(t) && c.h < 17) out.push('kunduzi «xayrli kech»');
  return out;
}
/* 1. filtrning o'zi — namunalar */
const C21 = { h: 21, meals: { b: 1, l: 1 } }, C14 = { h: 14, meals: { b: 1, l: 1 } }, C9 = { h: 9, meals: {} };
[["Kuningiz xayrli o'tsin! Tushlikni yozishni unutmang — men hisobchiman 😄", C14, false], ['Uglevod hali 230 g kam. Tushlikka non, grechka yoki meva 🙂', C21, false],
 ['Kechki ovqatga tovuq qo\'shing', C21, true], ['Ertaga nonushtaga tuxum va bir piyola choy', C21, true], ['Не забудьте записать обед', C14, false], ['Добавьте на обед гречку', C21, false],
 ['Xayrli tong!', C21, false], ['Xayrli tong!', C9, true], ['Tushlikka non yoki grechka', { h: 12, meals: { b: 1 } }, true], ['Tushlikni yozishni unutmang', { h: 16, meals: { b: 1 } }, true]
].forEach(([s, c, want]) => { assert.equal(MS.holatOk(s, c), want, JSON.stringify(c) + ' «' + s + '»'); assert.equal(buzilish(s, c).length === 0, want, 'mustaqil qoida: «' + s + '»'); });
ok('holatOk: 10 namuna (yozilgan ovqat eslatmasi, o\'tgan ovqatga taklif, «ertaga» istisnosi, salom vaqti) — mustaqil qoida bilan bir xil');
/* 2. barcha shablonlar × kontekstlar: say({ ok }) faqat mos matn qaytaradi; holatga tegadigan har shablon kamida bitta kontekstda yashaydi */
const SETS = [{}, { b: 1 }, { b: 1, l: 1 }, { b: 1, l: 1, d: 1 }, { l: 1 }, { s: 1 }], HOURS = [7, 9, 11, 13, 15, 17, 19, 21, 23];
const DATA = { n: 3, k: '870', p: 40, x: 25, left: 60, v: 50, g: 110, src: 'osh', Src: 'Osh', min: '1 200', l: '1 700', d: 2, sh: 30, name: 'osh', kcal: 400, day: 'dushanba', days: 5, ism: 'Lola' };
let keys = 0, sayN = 0, bad = [], timeKeys = 0; const dead = [];
/* salomlar ilovada soatga qarab tanlanadi (lolaGreet: 5–11 tong, 11–17 kun, 17–22 kech, qolgani tun) — shu oynada tekshiriladi */
const KH = { g_morning: (h) => h >= 5 && h < 11, g_day: (h) => h >= 11 && h < 17, g_evening: (h) => h >= 17 && h < 22, g_night: (h) => h >= 22 || h < 5 };
for (const L of ['uz', 'ru']) for (const mode of ['hazil', 'jiddiy', 'qattiq']) {
  const K = Object.keys(J[L][mode] || {});
  for (const key of K) {
    keys++; const raw = [].concat(J[L][mode][key]).filter((s) => typeof s === 'string'); const timed = raw.some((s) => buzilish(s, { h: 23, meals: { b: 1, l: 1, d: 1 } }).length || buzilish(s, { h: 9, meals: {} }).length);
    if (timed) timeKeys++; let alive = false;
    for (const meals of SETS) for (const h of HOURS) { if (KH[key] && !KH[key](h)) continue;
      const c = { h, meals }; for (let i = 0; i < raw.length; i++) {
        const out = MS.say(key, DATA, { lang: L, mode, i, ok: (s) => MS.holatOk(s, c) }); sayN++;
        if (out) { alive = true; const b = buzilish(out, c); if (b.length) bad.push(L + '/' + mode + '/' + key + ' ' + JSON.stringify(c) + ': ' + b.join(', ') + ' — «' + out.slice(0, 80) + '»'); }
      }
    }
    if (timed && !alive) dead.push(L + '/' + mode + '/' + key);
  }
}
if (bad.length) console.log(bad.slice(0, 20).join('\n'));
assert.equal(bad.length, 0, bad.length + ' ta zid matn');
assert.deepEqual(dead, [], 'hech bir kontekstda chiqmaydigan shablonlar');
ok(keys + ' shablon (' + timeKeys + ' tasi ovqat vaqti/soatga bog\'liq) × ' + SETS.length + ' yozuv to\'plami × ' + HOURS.length + ' soat — ' + sayN + ' ta say(): zid matn yo\'q, hech bir shablon o\'lik emas');
/* 2b. v124: zaxira matnlar (TX — JSON kaliti bo'lmasa, XT — kun xulosasi) ham filtrdan o'tadi: matn(q, …, ok) va xulosa({ ok }) zid gap qaytarmaydi */
{ let nTx = 0, badTx = [], emptyTx = 0; const ids = Object.keys(MS.TX.uz).filter((k) => Array.isArray(MS.TX.uz[k]));
  for (const L of ['uz', 'ru']) for (const id of ids) for (const meals of SETS) for (const h of HOURS) { const c = { h, meals }, okf = (x) => MS.holatOk(x, c);
    for (let vi = 0; vi < MS.TX[L][id].length; vi++) { const r = MS.matn({ id, data: { x: 25, p: 40, sh: 45, k: 900, min: 1200, top: 'osh', src: [{ name: 'Osh' }] } }, L, 'jiddiy', vi, okf); nTx++; if (!r.b) { emptyTx++; continue; } const b = buzilish(r.b, c); if (b.length) badTx.push(L + '/' + id + '/' + vi + ' ' + JSON.stringify(c) + ': ' + b.join(', ') + ' — «' + r.b.slice(0, 80) + '»'); } }
  if (badTx.length) console.log(badTx.slice(0, 10).join('\n')); assert.equal(badTx.length, 0, badTx.length + ' ta zid zaxira matn');
  assert.equal(MS.fitOk('Oqsilga hali 40 g bor. Kechki ovqat — imkoniyat. Tushlikka tuxum qo\'shing.', (x) => MS.holatOk(x, { h: 21, meals: { b: 1, l: 1 } })), 'Oqsilga hali 40 g bor. Kechki ovqat — imkoniyat.', 'fitOk: faqat mos gaplar qoladi');
  ok('zaxira matnlar (TX): ' + ids.length + ' tur × 2 til × variantlar × ' + SETS.length + ' × ' + HOURS.length + ' — ' + nTx + ' ta matn(): zid gap yo\'q (' + emptyTx + ' tasida mos gap qolmagan — karta matnsiz emas, sarlavha qoladi); fitOk — zid gapni olib tashlaydi'); }
/* 3. kun xulosasi: minimumdan past kunda «Yaxshi tomoni» yo'q (zid gap) */
const xl = MS.xulosa({ tot: { kcal: 870, p: 27, f: 27, c: 125 }, goals: { p: 130, f: 55, c: 355 }, limit: 2436, floor: 1500, foods: [{ name: 'Osh', kcal: 650, p: 20, f: 25, c: 80 }], nameOf: (e) => e.name, water: 0, waterGoal: 2000, steps: 0, stepGoal: 8000 }, 'uz', 'hazil', () => 0);
assert.ok(xl.low && !xl.yaxshi, 'minimumdan past kun: yaxshi=' + xl.yaxshi);
ok('kun xulosasi: 870 kkal (minimum 1 500) — «Yaxshi tomoni» chiqmaydi, faqat «E\'tibor bering»');
/* 4. ilova filtrni ulagan */
const A = fs.readFileSync(path.join(ROOT, 'assets/kalkifit-app.js'), 'utf8');
assert.ok(/MS\.say\(key, data, \{[^}]*ok: mslOk\(slot\)/.test(A), 'say() → ok: mslOk(slot)'); assert.ok(A.includes('m.vi || 0, mslOk())'), 'matn() → ok: mslOk()'); assert.ok(/ok: t === todayStr\(\) \? mslOk\(\) : null/.test(A), 'kun xulosasi → ok'); assert.ok(/function mslHolat\(\)/.test(A) && /getHours\(\)/.test(A.slice(A.indexOf('function mslHolat()'), A.indexOf('function mslHolat()') + 400)), 'mslHolat: soat va bugungi ovqat vaqtlari');
ok('ilova: say(), matn() (zaxira matnlar bilan), kun xulosasi va ekstremal matnlari filtrdan o\'tadi (bugungi yozuvlar + soat)');
console.log('Hammasi o\'tdi (' + n + ').');

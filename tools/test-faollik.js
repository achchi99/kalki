#!/usr/bin/env node
/* kalki.uz — KalkiFit v121 «Faollik: aytilgan va haqiqiy» (assets/kalkifit-faollik.js; qoida — docs/faollik.md).
 * Senariylar: rejada ~7 500 qadam / haqiqiy 5 900 (2 hafta) → taklif; faollik oshgan → ko'tarish; bitta yomon hafta → taklif YO'Q; qadam manbai yo'q → savol (taxmin yo'q),
 * javobdan keyin — solishtiruv; telefon uyda qolgan kunlar — hisobdan chiqadi va aytiladi; adaptiv me'yor bor → faqat tushuntirish (ikki marta ayirmaslik);
 * qadam krediti yoqilgan → qadam uchun ko'tarish yo'q; minimum chegarasi va homiladorlik/emizish/18 yoshgacha → pasaytirish yo'q; ±150 kkal; maqsad muddatiga ta'sir.
 * Matnlar: har senariy × 3 uslub × uz/ЎЗ/ru — placeholder, raqam, til aralashmasi, uslub qoidalari (uyaltirmaslik).      node tools/test-faollik.js */
'use strict';
const assert = require('assert'), path = require('path'), fs = require('fs');
const F = require('../assets/kalkifit-faollik.js'), S = require('../assets/kalkifit-core.js'), MS = require('../assets/kalkifit-maslahat.js'), TR = require('../assets/translit.js'), U = require('./maslahat-uslub.cjs');
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const J = S.LIM.JOB, MET = S.REJA_MET;
const P = { sex: 'm', age: 35, height: 180, weight: 90 }, BMR = 10 * 90 + 6.25 * 180 - 5 * 35 + 5;
const REJA = { on: 1, neat: 'stand', ex: { t: 'kardio', n: 3, min: 45 }, def: 550 };
const say = (p, rj) => F.aytilgan(p, { reja: rj, jobOn: false, JOB: J, ACT: S.ACT, STEP_BASE: S.STEP_BASE });
const wk = (steps, ex, o) => F.hafta(steps.map((s, i) => ({ d: 'd' + i, steps: s, ex: ex[i] || 0 })), Object.assign({ hc: true }, o || {}));
const flat = (v) => [v, v, v, v, v, v, v], EX = (k) => [1, 0, 1, 0, 1, 0, 0].map((x, i) => (i < 7 && k > i ? 1 : 0)).slice(0, 7);
const exN = (k) => Array.from({ length: 7 }, (_, i) => (i < k ? 1 : 0));
const C = (o) => Object.assign({ bmr: BMR, kg: 90, credited: false, MET, limit: 2400, floor: 1500, keepOnly: false, adapt: false, reja: { def: 550, remKg: 8 }, last: null }, o || {});
const SC = {};
/* 1. aytilgan */
{ const s = say(P, REJA); assert.equal(s.src, 'reja'); assert.equal(s.steps, 7500); assert.equal(s.k, 1.6); assert.deepEqual(s.ex, { t: 'kardio', n: 3, min: 45 });
  assert.equal(say(Object.assign({ act: 3 }, P), null), null, 'umumiy daraja — aniq aytilmagan, solishtirilmaydi (savol ham yo\'q)');
  assert.ok(Math.abs(F.palOf(5900) - 1.44) < 0.001 && F.palOf(3000) === 1.35 && F.palOf(15000) === 1.85, 'qadam → PAL: 5 000 → 1,35; 7 500 → 1,60; 10 000 → 1,85');
  ok('aytilgan faollik: «Aniq maqsad» (turib/yurib — ~7 500 qadam, PAL 1,60, haftasiga 3 mashg\'ulot) umumiy daraja (1–5) — solishtirilmaydi; qadam → PAL chiziqli (LIM.JOB bandlari)'); }
/* 2. 7 500 aytilgan / 5 900 haqiqiy, 2 hafta */
{ const s = say(P, REJA), w1 = wk(flat(5900), exN(3)), w2 = wk(flat(5900), exN(3)), r = F.taklif(s, w1, w2, C());
  assert.equal(r.tur, 'taklif'); assert.equal(r.dir, 'down'); assert.equal(r.avg, 5900); assert.equal(r.q, 1500); assert.equal(r.m, 15);
  const X = Math.round(BMR * (1.6 - F.palOf(5900)) / 10) * 10; assert.equal(r.x, X, 'farq ' + r.x + ' ≈ ' + X); assert.equal(r.a, 150, '±150 chegara'); assert.ok(r.kun && r.kun.hozir > r.kun.a && r.kun.a > r.kun.reja, 'muddat: hozirgidek > −150 bilan > rejadagi: ' + JSON.stringify(r.kun));
  SC.past = { s, r }; ok('7 500 → 5 900 (−21 %), 2 hafta: taklif — me\'yor −150 kkal (farq ~' + r.x + ' kkal, chegara ±150) yoki +' + r.q + ' qadam (≈' + r.m + ' daqiqa); maqsadga: hozirgidek ' + r.kun.hozir + ' kun, −150 bilan ' + r.kun.a + ', +qadam bilan ' + r.kun.reja); }
/* 3. bitta yomon hafta — taklif YO'Q */
{ const s = say(P, REJA), r = F.taklif(s, wk(flat(7600), exN(3)), wk(flat(5900), exN(3)), C()); assert.equal(r.tur, 'bitta'); assert.ok(!r.a && !r.q);
  ok('bitta yomon hafta (7 600 → 5 900): taklif YO\'Q (2 hafta ketma-ket shart)'); }
/* 4. faollik oshgan — ko'tarish taklifi; qadam krediti yoqilgan bo'lsa — faqat mashg'ulot qismi */
{ const RS = { on: 1, neat: 'sit', ex: { t: 'kardio', n: 2, min: 45 }, def: 550 }, s = say(P, RS), w = () => wk(flat(8000), exN(4)), r = F.taklif(s, w(), w(), C());
  assert.equal(r.tur, 'taklif'); assert.equal(r.dir, 'up'); assert.equal(r.a, 150); assert.ok(r.kun && r.kun.hozir < r.kun.reja && r.kun.a <= r.kun.reja + 1, 'ko\'tarish: maqsad muddati rejadagidek: ' + JSON.stringify(r.kun));
  const rc = F.taklif(s, w(), w(), C({ credited: true })), exOnly = Math.round((F.exDay(RS.ex, 4, 90, MET) - F.exDay(RS.ex, 2, 90, MET)) / 10) * 10;
  assert.equal(rc.dir, 'up'); assert.equal(rc.x, exOnly, 'qadam krediti yoqilgan — qadam qismi QO\'SHILMAYDI, faqat mashg\'ulot: ' + rc.x + ' = ' + exOnly);
  const rq = F.taklif(say(P, Object.assign({}, RS, { ex: null })), wk(flat(8000), []), wk(flat(8000), []), C({ credited: true })); assert.equal(rq.tur, 'yoq', 'faqat qadam oshgan, kredit yoqilgan — taklif yo\'q (allaqachon me\'yorda)');
  SC.up = { s, r }; ok('faollik oshgan (5 000 → 8 000 qadam, 2 → 4 mashg\'ulot): me\'yor +150 kkal taklifi; qadam krediti yoqilgan bo\'lsa — faqat mashg\'ulot (+' + rc.x + ' kkal), faqat qadam — taklif yo\'q'); }
/* 5. qadam manbai yo'q — savol; javobdan keyin solishtiruv */
{ const s = say(P, REJA), e = flat(0), r = F.taklif(s, F.hafta(e.map((x) => ({ steps: x, ex: 0 })), { hc: false }), F.hafta(e.map((x) => ({ steps: x, ex: 0 })), { hc: false }), C());
  assert.equal(r.tur, 'savol', 'manba yo\'q — taxmin emas, savol'); assert.equal(r.w2.steps, null);
  const A = { ex: 1, steps: 4000 }, h = (a) => F.hafta(e.map((x) => ({ steps: x, ex: 0 })), { hc: false, ans: a }), r2 = F.taklif(s, h(A), h(A), C());
  assert.equal(r2.tur, 'taklif'); assert.equal(r2.w2.src, 'savol'); assert.equal(r2.dir, 'down'); assert.equal(r2.q, 3500); assert.equal(r2.exA, 3); assert.equal(r2.exH, 1);
  SC.savol = { s, r: r2 }; ok('qadam manbai yo\'q (iPhone PWA): savol kartasi; 2 hafta javob (1 mashg\'ulot, ~4 000 qadam) → taklif: −' + r2.a + ' kkal yoki +' + r2.q + ' qadam'); }
/* 6. telefon uyda qolgan kunlar */
{ const s = say(P, REJA), d = [5800, 0, 6000, 300, 5900, 0, 6100], w = wk(d, exN(3)); assert.equal(w.valid, 4); assert.equal(w.gaps, 3); assert.equal(w.steps, 5950, 'faqat ishonchli kunlar o\'rtachasi');
  const r = F.taklif(s, w, w, C()); assert.equal(r.tur, 'taklif'); assert.equal(r.gaps, 6, 'xabarda aytiladi: 2 haftada 6 kun');
  const w5 = wk([5800, 0, 0, 300, 5900, 0, 100], exN(3)); assert.ok(w5.few); assert.equal(F.taklif(s, w5, w5, C()).tur, 'kam', '< 4 ishonchli kun — xulosa yo\'q');
  SC.uy = { s, r }; ok('telefon uyda (< 500 qadam / ma\'lumot yo\'q): 3 kun hisobdan chiqdi (o\'rtacha 5 950 — 4 kundan), xabarda «6 kun»; 4+ kun bo\'lsa — xulosa yo\'q'); }
/* 7. adaptiv me'yor bor — faqat tushuntirish */
{ const rows = Array.from({ length: 28 }, (_, i) => ({ full: i % 10 !== 0 })); assert.ok(F.adaptTayyor(rows, 40, 5)); assert.ok(!F.adaptTayyor(rows, 20, 5) && !F.adaptTayyor(rows, 40, 3) && !F.adaptTayyor(rows.map((r, i) => ({ full: i % 3 !== 0 })), 40, 5));
  const s = say(P, REJA), w = () => wk(flat(5900), exN(3)), r = F.taklif(s, w(), w(), C({ adapt: true })); assert.equal(r.tur, 'taklif'); assert.ok(r.explain); assert.equal(r.a, 0, 'adaptiv bor — alohida ayirilmaydi');
  SC.adapt = { s, r }; ok('adaptiv me\'yor (≥ 28 kun, ≥ 80 % to\'liq, ≥ 4 vazn): faqat sabab — me\'yor o\'zgarmaydi (ikki marta hisoblanmaydi)'); }
/* 8. minimum chegarasi va pasaytirish taqiqlangan holatlar */
{ const s = say(P, REJA), w = () => wk(flat(5900), exN(3));
  const rf = F.taklif(s, w(), w(), C({ limit: 1500, floor: 1500 })); assert.equal(rf.a, 0); assert.ok(rf.floorHit && rf.q, 'minimumda — faqat qadam yo\'li');
  const r2 = F.taklif(s, w(), w(), C({ limit: 1560, floor: 1500 })); assert.equal(r2.a, 60, 'minimumgacha 60 kkal — faqat 60');
  const rk = F.taklif(s, w(), w(), C({ keepOnly: true })); assert.equal(rk.a, 0); assert.ok(rk.keep);
  const rc = F.taklif(s, w(), w(), C({ last: 7 })); assert.equal(rc.a, 0, '14 kun ichida ikkinchi o\'zgarish yo\'q');
  SC.min = { s, r: rf }; ok('minimum (1 500): pasaytirish 0, faqat +qadam; 60 kkal qolgan — faqat 60; homiladorlik/emizish/18 yoshgacha — pasaytirish yo\'q; 14 kunda bir martadan ko\'p emas'); }
/* 9. matnlar — 3 uslub × uz/ЎЗ/ru (ilovadagi fkText bilan bir xil kalit tanlash) */
{ const src = fs.readFileSync(path.join(__dirname, '../assets/kalkifit-app.js'), 'utf8');
  const T = {}; for (const L of ['uz', 'ru']) { T[L] = {}; const m = src.match(new RegExp("Object\\.assign\\(D\\." + L + ", \\{ fkT_down:[\\s\\S]*?\\}\\);")); assert.ok(m, 'lug\'at ' + L); for (const k of ['fkT_down', 'fkT_downEx', 'fkT_up']) { const x = m[0].match(new RegExp(k + ": ([\"'])((?:\\\\.|(?!\\1).)*)\\1")); T[L][k] = x[2].replace(/\\'/g, "'"); } }
  const fmt = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), fill = (s, d) => s.replace(/\{(\w+)\}/g, (m, k) => d[k] != null ? d[k] : m);
  const LAT = /[a-z]{2,}/i, CYR = /[а-яёўқғҳ]/i, SHAME = /dangasa|yalqov|ayb|uyat|ленив|стыд|позор|винова|kamroq ye|ешь(те)? меньше|голод/i;
  let cnt = 0; const OUT = [];
  for (const [nm, { s, r }] of Object.entries(SC)) for (const mode of ['hazil', 'jiddiy', 'qattiq']) for (const L of ['uz', 'cyr', 'ru']) {
    const Lq = L === 'cyr' ? 'uz' : L, D0 = { s: fmt(s.steps), h: fmt(r.avg || 0), x: fmt(r.x || 0), a: fmt(r.a || 0), q: fmt(r.q || 0), m: r.m || 0, ea: s.ex ? s.ex.n : 0, eh: String(r.exH == null ? 0 : r.exH).replace('.', ',') };
    let key = r.explain ? 'fk_tushun' : r.dir === 'up' ? 'fk_yuqori' : (r.a > 0 ? (r.q ? 'fk_past' : 'fk_past_ex') : 'fk_min'); if (key === 'fk_min' && !r.q) key = 'fk_min_ex';
    const tk = r.dir === 'up' ? 'fkT_up' : r.q ? 'fkT_down' : 'fkT_downEx';
    for (let i = 0; i < 3; i++) { let t = fill(T[Lq][tk], D0), b = MS.say(key, D0, { lang: Lq, mode, i }); assert.ok(b && b.length > 20, nm + '/' + key + '/' + mode + '/' + L);
      if (L === 'cyr') { t = TR.translit(t); b = TR.translit(b); } const all = t + ' ' + b;
      assert.ok(!/\{\w+\}/.test(all), 'placeholder: ' + all); assert.ok(/\d/.test(all), 'raqam: ' + all); assert.ok(!SHAME.test(all), 'uyaltirish / «kamroq ye»: ' + all);
      if (L !== 'uz') assert.ok(!LAT.test(all), L + ' da lotin: ' + all); else assert.ok(!CYR.test(all), 'uz da kirill: ' + all);
      if (L !== 'cyr') assert.deepEqual(U.check(b, L, mode), [], 'uslub: ' + b);
      if (key === 'fk_past' || key === 'fk_min') assert.ok(all.includes(D0.q) || new RegExp('(^|\\D)' + D0.m + ' (daqiqa|минут|дақиқа)').test(all), 'qadam yo\'li raqami: ' + all);
      if (r.a > 0 && key !== 'fk_tushun') assert.ok(all.includes(D0.a), 'kkal raqami: ' + all);
      cnt++; if (i === 0) OUT.push(nm + '|' + mode + '|' + L + '|' + key + ' — ' + t + '. ' + b); }
  }
  if (process.env.FK_MATN) fs.writeFileSync(process.env.FK_MATN, OUT.join('\n'));
  ok('matnlar: ' + cnt + ' ta (' + Object.keys(SC).length + ' senariy × 3 uslub × uz/ЎЗ/ru × 3 variant) — raqam bilan, til aralashmasiz, uyaltirmasdan, uslub qoidalari'); }
console.log('\nHammasi o\'tdi: ' + n + ' ta tekshiruv.');

#!/usr/bin/env node
/* v112: Tahlil grafiklari va HAFTALIK BYUDJET (assets/kalkifit-grafik.js) — hisob-kitob, xavfsiz minimum va grafik ma'lumotining to'g'riligi.
 *   node tools/test-grafik.js */
'use strict';
const assert = require('node:assert/strict');
const G = require('../assets/kalkifit-grafik.js');
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const WEEK = ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'];
const wk = (rows) => WEEK.map((d, i) => Object.assign({ d, lim: 1800, kcal: 0, n: 0, complete: false }, rows[i] || {}));

/* 1. foydalanuvchi misoli: +320 kkal → 3 kun × ~110 kkal; piyoda — jami va kuniga */
{ const p = G.reja(320, 1800, 1200, (k) => k / 4);
  assert.equal(p.k, 3); assert.equal(p.per, 110); assert.equal(p.rest, 0); assert.equal(p.walk, 80); assert.equal(p.walkDay, 25); ok('+320 kkal → keyingi 3 kunda kuniga ~110 kkal yoki jami ~80 daqiqa (kuniga ~25)'); }

/* 2. xavfsiz minimum va 15 % chegarasi: hech qachon reja − per < floor, per ≤ 15 % reja; k ∈ [3, 7] */
{ let cnt = 0;
  for (const lim of [1200, 1250, 1350, 1500, 1700, 1800, 2100, 2500, 3200]) for (const floor of [1200, 1500]) for (let N = 1; N <= 6000; N += 37) {
    const p = G.reja(N, lim, floor, (k) => k / 5); cnt++;
    assert.ok(p.per <= lim * G.CAP + 1e-9, `per ${p.per} > 15 % (${lim})`);
    assert.ok(p.per === 0 || lim - p.per >= floor, `reja ${lim} − ${p.per} < minimum ${floor}`);
    assert.ok(p.k >= G.K_MIN && p.k <= G.K_MAX, 'k ' + p.k);
    assert.ok(p.per % 10 === 0, 'per 10 ga yaxlit: ' + p.per);
    assert.ok(p.per * p.k + p.rest >= N, 'qoplangan + qoldiq ≥ N');
    if (lim <= floor) assert.equal(p.per, 0, 'reja minimumda — kamaytirish yo\'q (faqat piyoda)');
  }
  ok('xavfsiz minimum: ' + cnt + ' holatda reja − kamaytirish ≥ minimum, kamaytirish ≤ 15 %, 3–7 kun'); }

/* 3. reja allaqachon minimumda — faqat piyoda varianti */
{ const p = G.reja(400, 1200, 1200, (k) => k / 4); assert.equal(p.per, 0); assert.ok(p.walk > 0); ok('reja = minimum → kamroq yeyish taklif qilinmaydi (per = 0), faqat piyoda'); }

/* 4. haftalik byudjet: B = Σ reja (kelgusi kun — bugungi reja), used, sofar, net; qisman o'tgan kun hisobga olinmaydi */
{ const b = G.byudjet({ today: WEEK[3], floor: 1200, burn: (k) => k / 4, days: wk([{ kcal: 1800, n: 3, complete: true }, { kcal: 2400, n: 3, complete: true }, { kcal: 600, n: 1, complete: false }, { kcal: 2120, n: 3, lim: 1800 }, { lim: 0 }, { lim: 0 }, { lim: 0 }]) });
  assert.equal(b.B, 1800 * 7); assert.equal(b.used, 1800 + 2400 + 600 + 2120); assert.equal(b.sofar, 1800 * 3, 'qisman kun «shu kungacha» rejaga kirmaydi');
  assert.equal(b.net, 0 + 600 + 0 + 320); assert.equal(b.todayOver, 320); assert.equal(b.plan.N, 920);
  assert.deepEqual(b.days.map((x) => x.st), ['ok', 'hi', 'part', 'hi', 'fut', 'fut', 'fut']); ok('hafta: B = Σ reja, qisman kun 0 deb olinadi, net = +920, holatlar to\'g\'ri'); }

/* 5. kam yeyilgan kun «tejam» emas: −10 % dan past va minimumdan kam kun haftalik farqqa 0 bo'lib kiradi (ortiqchani «yopmaydi») */
{ const b = G.byudjet({ today: WEEK[2], floor: 1200, days: wk([{ kcal: 500, n: 2, complete: true }, { kcal: 2400, n: 3, complete: true }, { kcal: 1800, n: 3 }]) });
  assert.equal(b.days[0].delta, 0, 'minimumdan kam kun: Δ = 0'); assert.equal(b.net, 600); assert.equal(b.plan.N, 600); assert.equal(b.days.filter((x) => x.st === 'kam').length, 1);
  const b2 = G.byudjet({ today: WEEK[1], floor: 1200, days: wk([{ kcal: 300, n: 1, complete: true }, { kcal: 2700, n: 3 }]) });
  assert.equal(b2.net, 900); assert.equal(b2.plan.N, 900, 'och qolingan kun ortiqchani kamaytirmaydi');
  const b3 = G.byudjet({ today: WEEK[2], floor: 1200, days: wk([{ kcal: 1500, n: 3, complete: true }, { kcal: 1550, n: 3, complete: true }, { kcal: 2000, n: 3 }]) });
  assert.deepEqual(b3.days.slice(0, 2).map((x) => x.delta), [0, 0], '−10 % dan past kun ham tejam emas'); assert.equal(b3.net, 200); assert.ok(b3.plan && b3.plan.N === 200);
  ok('kam yeyilgan kun (minimumdan va −10 % dan past) «tejam» emas — ortiqchani yopmaydi'); }

/* 6. me'yordagi kunlar (±10 %) bir-birini to'ldiradi; kichik farq (≤ 10 % reja) uchun tiklash rejasi yo'q; bugun (tugamagan) kamligi hisobga olinmaydi */
{ const b = G.byudjet({ today: WEEK[2], floor: 1200, days: wk([{ kcal: 1700, n: 3, complete: true }, { kcal: 1750, n: 3, complete: true }, { kcal: 2000, n: 3 }]) });
  assert.equal(b.net, -100 - 50 + 200); assert.equal(b.plan, null, '+50 — me\'yor chegarasida');
  const b2 = G.byudjet({ today: WEEK[1], floor: 1200, days: wk([{ kcal: 2400, n: 3, complete: true }, { kcal: 500, n: 1 }]) });
  assert.equal(b2.days[1].delta, 0, 'bugun hali tugamagan — kamligi «tejam» emas'); assert.equal(b2.net, 600); assert.equal(b2.plan.N, 600);
  ok('me\'yordagi kunlar ±10 % ichida to\'ldiradi; tugamagan bugungi kamlik hisobga olinmaydi'); }

/* 7. bugun minimumdan kam (kun tugamagan) — «kam» deb belgilanmaydi; tugagan kun — belgilanadi */
{ const b = G.byudjet({ today: WEEK[0], floor: 1200, days: wk([{ kcal: 700, n: 2, complete: false }]) }); assert.notEqual(b.days[0].st, 'kam'); assert.equal(b.low, false);
  const b2 = G.byudjet({ today: WEEK[0], floor: 1200, days: wk([{ kcal: 700, n: 2, complete: true }]) }); assert.equal(b2.low, true); ok('kun tugamaguncha «minimumdan kam» ogohlantirishi yo\'q, tugagach — yumshoq ogohlantirish'); }

/* 8. kun holati: ±10 % — me'yorda; to'liq bo'lmagan — part; yozilmagan — none; minimumdan past — kam */
{ const h = (k, o = {}) => G.holat(Object.assign({ n: 2, kcal: k, lim: 2000, floor: 1200, complete: true }, o));
  assert.equal(h(1800), 'ok'); assert.equal(h(2200), 'ok'); assert.equal(h(1799), 'lo'); assert.equal(h(2201), 'hi'); assert.equal(h(1100), 'kam'); assert.equal(h(1900, { complete: false }), 'part'); assert.equal(h(0, { n: 0 }), 'none');
  ok('kun holati: ±10 % me\'yorda, kam/ko\'p, minimumdan past, qisman, yozilmagan'); }

/* 9. grafik ma'lumoti: ustun balandligi = kkal / o'q tepasi, maqsad chizig'i = reja / tepa, makro ulushlari yig'indisi 1 */
{ const rows = [{ d: WEEK[0], kcal: 2000, lim: 2000, n: 3, complete: true, p: 100, f: 70, c: 225, gp: 120, gf: 60, gc: 230, q: 82 }, { d: WEEK[1], kcal: 3100, lim: 2000, n: 3, complete: true, p: 60, f: 140, c: 300, gp: 120, gf: 60, gc: 230, q: 40 }, { d: WEEK[2], n: 0 }];
  const m = G.model(rows); assert.equal(m.top, 4000); assert.equal(m.step, 1000);          // 3100 × 1,08 = 3348 → 1000 qadam
  assert.ok(Math.abs(m.rows[0].h - 2000 / 4000) < 1e-9 && Math.abs(m.rows[0].gl - 2000 / 4000) < 1e-9); assert.equal(m.rows[1].st, 'hi'); assert.equal(m.rows[2].st, 'none'); assert.equal(m.rows[2].q, null);
  const mk = m.rows[0].mk; assert.ok(Math.abs(mk.p + mk.f + mk.c - 1) < 1e-9); assert.ok(Math.abs(mk.p - 400 / (400 + 630 + 900)) < 1e-9);
  const svg = G.ustunSvg(m, { id: 't', t: (k) => k, fmt: String }); assert.equal((svg.match(/class="yg-b /g) || []).length, 3); assert.equal((svg.match(/data-act="ygday"/g) || []).length, 3);
  assert.match(svg, /yg-b yg-hi[^>]*><rect class="bar"[^>]*fill:url\(#tHi\)/, 'ortiq — naqsh bilan (rang-ko\'r)'); assert.match(svg, /class="cap"/, 'ortiq — uchburchak qalpoq');
  assert.equal((G.makroSvg(m, { id: 't' }).match(/class="yg-mg"/g) || []).length, 2, 'me\'yor belgilari — har yozilgan kunda'); ok('grafik: balandlik, maqsad chizig\'i, makro ulushlari, naqsh va qalpoq to\'g\'ri'); }

/* 10. sifat chizig'i: yozilmagan kunda uziladi; shakllar 80+ doira / 50–79 kvadrat / <50 uchburchak; silliq egri nuqtalardan o'tadi */
{ const rows = [80, 60, null, 30, 90].map((q, i) => ({ d: WEEK[i], kcal: q == null ? 0 : 1800, lim: 1800, n: q == null ? 0 : 2, complete: true, q }));
  const s = G.sifatSvg(G.model(rows)); assert.equal((s.match(/class="yg-ql"/g) || []).length, 2, 'bo\'sh kunda chiziq uziladi'); assert.equal((s.match(/<circle class="yg-qd qh"/g) || []).length, 2); assert.equal((s.match(/<rect class="yg-qd qm"/g) || []).length, 1); assert.equal((s.match(/<path class="yg-qd ql"/g) || []).length, 1);
  const P = [[0, 10], [10, 30], [20, 5], [30, 40]], d = G.egri(P); P.forEach(([x, y]) => assert.ok(d.includes(x + ' ' + y), 'egri ' + x + ',' + y + ' nuqtadan o\'tadi'));
  ok('sifat chizig\'i: uzilish, uch xil shakl, egri nuqtalardan o\'tadi'); }

/* 11. «kaloriya joyida, sifat tushyapti» */
{ const mk = (qs, k = 1800) => qs.map((q, i) => ({ d: 'd' + i, kcal: k, lim: 1800, n: 3, complete: true, q }));
  assert.equal(G.tushum(mk([85, 82, 80, 70, 66, 64])).k, 'kq_down'); assert.equal(G.tushum(mk([50, 55, 60, 70, 75, 78])).k, 'kq_up'); assert.equal(G.tushum(mk([60, 61, 60, 62])), null); assert.equal(G.tushum(mk([85, 82])), null, 'kamida 4 kun');
  ok('xulosa: sifat tushishi/o\'sishi faqat yetarli kunda va kaloriya me\'yorda bo\'lganda'); }

/* 12. kalendar darajalari va yutuqlar */
{ assert.equal(G.daraja({ n: 0 }), 0); assert.equal(G.daraja({ n: 2, kcal: 2500, lim: 2000, complete: true }), 1); assert.equal(G.daraja({ n: 2, kcal: 2000, lim: 2000, complete: true, q: 60 }), 2); assert.equal(G.daraja({ n: 2, kcal: 2000, lim: 2000, complete: true, q: 75 }), 3);
  const h = G.kalendarHtml([{ d: 'a', n: 0 }, { d: 'b', n: 2, kcal: 2000, lim: 2000, complete: true, q: 90 }, { d: 'c', fut: true }], { today: 'b' }); assert.match(h, /lv0/); assert.match(h, /lv3 td/); assert.match(h, /lvf/);
  assert.deepEqual(G.yutuqlar({ best: 7, weeks: [{ q: 79 }], protRun: 4 }).map((x) => x.k), ['stk3', 'stk7']); assert.deepEqual(G.yutuqlar({ best: 30, weeks: [{ q: 81 }], protRun: 5 }).map((x) => x.k), ['stk3', 'stk7', 'stk14', 'stk30', 'q80', 'prot5']);
  assert.equal(G.eniRun([1, 1, 0, 1, 1, 1, 0]), 3); ok('kalendar: 4 daraja (+ kelgusi kunlar); yutuqlar: 3/7/14/30 seriya, sifat 80+, oqsil 5 kun'); }

/* 13. vazn: taxminiy yo'l faqat trend maqsad tomonga bo'lsa; diapazon (sekin ≥ tez), 12 haftadan oshmaydi */
{ const dn = (d) => +d.slice(-2), ws = [{ d: '2026-11-01', kg: 84, avg: 84 }, { d: '2026-11-15', kg: 83, avg: 83.2 }, { d: '2026-11-29', kg: 82.1, avg: 82.3 }];
  const vm = G.vaznModel(ws, { goal: 78, slope: -0.07, dn }); assert.ok(vm.proj); assert.ok(vm.proj.dB >= vm.proj.dA); assert.ok(vm.proj.to - vm.proj.from <= 84); assert.ok(vm.proj.a <= vm.proj.b && vm.proj.b < vm.last, 'pastga, diapazon');
  assert.equal(G.vaznModel(ws, { goal: 78, slope: +0.05, dn }).proj, null, 'trend teskari — yo\'l chizilmaydi'); assert.equal(G.vaznModel(ws, { goal: 0, slope: -0.07, dn }).proj, null); assert.equal(G.vaznModel(ws.slice(0, 1), { dn }), null);
  assert.match(G.vaznSvg(vm, {}), /class="yg-wp"/); ok('vazn: taxminiy yo\'l faqat maqsad tomonga, diapazon bilan, ≤ 12 hafta'); }

/* 14. A-tuzatish: xulosa matni grafik holatlariga zid emas (bitta manba — holat) */
{ const Q = require('../assets/kalkifit-sifat.js');
  for (let lim = 1200; lim <= 3000; lim += 300) for (let k = 0; k <= 4000; k += 37) for (const floor of [0, 1200, 1500]) { const r = { n: 1, complete: true, kcal: k, lim, floor }; assert.equal(Q.holat(r), G.holat(r), JSON.stringify(r)); }
  const day = (kcal) => ({ kcal, lim: 1800, floor: 1200, p: 100, gp: 90, f: 50, gf: 60 });
  const wkD = [1800, 1750, 1500, 1520, 1550, 1850, 1790].map(day);          // 3 kun −10 % dan past («мало»), 4 kun me'yorda
  const X = Q.xulosa(wkD, { holat: G.holat }), st = wkD.map((x) => G.holat(Object.assign({ n: 1, complete: true }, x)));
  assert.equal(X.ok, st.filter((s) => s === 'ok').length); assert.equal(X.lo, st.filter((s) => s === 'lo').length);
  assert.notEqual(X.keys[0].k, 'sw_ok', '«7/7 kun rejada» chiqmasligi kerak — grafikda 3 kun «kam»'); assert.equal(X.keys[0].k, 'sw_lo'); assert.equal(X.keys[0].d.n, 3);
  assert.equal(Q.xulosa(wkD).keys[0].k, 'sw_lo', 'zaxira holat ham xuddi shunday');
  const X2 = Q.xulosa([1800, 1750, 1850, 1790, 1700, 1820, 1500].map(day), { holat: G.holat }); assert.equal(X2.keys[0].k, 'sw_ok'); assert.equal(X2.keys[0].d.n, 6);
  ok('xulosa (sw_ok/sw_lo/sw_low/sw_over) grafik holatlari bilan bir xil chegarada'); }

/* 15. A-tuzatish: tugamagan kun sifat chizig'iga kirmaydi (ball yo'q, punktir bo'sh nuqta) */
{ const rows = [80, 70, 75].map((q, i) => ({ d: WEEK[i], kcal: 1800, lim: 1800, n: 3, complete: true, q })).concat([{ d: WEEK[3], kcal: 600, lim: 1800, n: 1, complete: false, q: null, qp: true }]);
  const m = G.model(rows), s = G.sifatSvg(m);
  assert.equal((s.match(/class="yg-qd /g) || []).length, 3, 'bugun ball nuqtasi yo\'q'); assert.equal((s.match(/class="yg-qp"/g) || []).length, 1); assert.equal((s.match(/class="yg-qpl"/g) || []).length, 1);
  assert.ok(!/>29</.test(s)); ok('tugamagan kun: ball yo\'q, chiziqqa kirmaydi — punktir bo\'sh nuqta'); }

console.log('\nHammasi o\'tdi: ' + n + ' ta tekshiruv');

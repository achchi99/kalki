/* KalkiFit v117 «Aniq maqsad» — hisob formulalari (MET, NEAT, reja), xavfsizlik chegaralari, adaptive TDEE (sintetik ma'lumot), nazorat tahlili holatlari, shovqinli vazn.
   node tools/test-reja.js */
'use strict';
const assert = require('assert');
const S = require('../assets/kalkifit-core.js'), R = require('../assets/kalkifit-reja.js'), PL = require('../assets/kalkifit-plato.js'), D = S.dates;
let n = 0; const ok = (m) => { n++; console.log('OK  ', m); };
function rnd(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const P = { sex: 'm', age: 32, height: 178, weight: 90, act: 2, goal: 'lose' };

/* 1. MET va NEAT */
assert.deepStrictEqual(S.REJA_MET, { kuch: 5.0, hiit: 8.0, kardio: 7.0, sport: 7.0 });
assert.strictEqual(S.rejaEx({ t: 'kuch', n: 3, min: 60 }, 90), Math.round(3 * 1 * 4 * 90 / 7 * 0.7));          // (MET − 1) × kg × soat, haftalikdan kunlikka, × 0,7
assert.strictEqual(S.rejaEx({ t: 'hiit', n: 2, min: 30 }, 70), Math.round(2 * 0.5 * 7 * 70 / 7 * 0.7));
assert.strictEqual(S.rejaEx(null, 90), 0); assert.strictEqual(S.rejaEx({ t: 'yoga', n: 3, min: 60 }, 90), 0);
const h = R.hisob(S, P, { s: '2026-12-02', d: '2027-03-02', w0: 90, wg: 80, neat: 'sit', ex: { t: 'kuch', n: 3, min: 60 } });
const bmr = 10 * 90 + 6.25 * 178 - 5 * 32 + 5;
assert.strictEqual(h.bmr, Math.round(bmr)); assert.strictEqual(h.pal, S.LIM.JOB.sit.k); assert.strictEqual(h.base, Math.round(bmr * 1.35));
assert.strictEqual(h.tdee, h.base + h.exK); assert.strictEqual(h.mode, 'lose');
assert.ok(Math.abs(h.rate - 10 / (90 / 7)) < 0.01, 'sur\'at = 10 kg / 12,9 hafta'); assert.strictEqual(h.def, Math.round(h.rate * 1100 / 10) * 10);
assert.strictEqual(h.target, h.tdee - h.def); assert.strictEqual(h.reja.d, '2027-03-02'); assert.ok(!h.tooFast);
const h2 = R.hisob(S, P, { s: '2026-12-02', d: '2027-03-02', w0: 90, wg: 80, neat: 'heavy' });
assert.strictEqual(h2.pal, 1.85); assert.ok(h2.target > h.target, 'ko\'p yurgan odamga me\'yor yuqori');
ok('MET (Compendium) va NEAT (o\'tirib / turib / ko\'p yurish) — mashg\'ulot sarfi alohida; reja = BMR × PAL + mashg\'ulot − defitsit');
/* oqsil: kuch mashg'ulotida 2,0 g/kg (tavsiya vazniga), aks holda 1,6 */
const pl1 = S.plan(Object.assign({}, P, { reja: h.reja }), {}), pl2 = S.plan(Object.assign({}, P, { reja: Object.assign({}, h.reja, { ex: { t: 'kardio', n: 3, min: 45 } }) }), {});
assert.strictEqual(pl1.protein.perKg, 2.0); assert.strictEqual(pl2.protein.perKg, 1.6); assert.ok(pl1.protein.g > pl2.protein.g);
assert.strictEqual(pl1.target, h.target); assert.strictEqual(pl1.exPlan, h.exK); assert.ok(pl1.reja);
ok('Oqsil: kuch/HIIT haftada ≥ 2 — 2,0 g/kg, kardio — 1,6 g/kg; ilova limiti = reja natijasi (bitta formula)');
/* yozilgan mashg'ulot krediti ikki marta qo'shilmaydi */
const st = S.emptyState ? null : null; void st;
const s0 = S.migrate({ v: S.VERSION || 1, setup: true, profile: Object.assign({}, P, { reja: h.reja }), days: { '2026-12-03': { food: [], ex: [{ id: 'e1', t: 'zal', min: 60, lv: 2 }] } }, weights: [{ d: '2026-12-02', kg: 90 }] });
assert.ok(s0 && s0.profile.reja && s0.profile.reja.on, 'migrate reja\'ni saqlaydi');
const dpx = S.dayPlan(s0, '2026-12-03'), dp0 = S.dayPlan(s0, '2026-12-04');
assert.strictEqual(dpx.exCredit, 0); assert.strictEqual(dpx.limit, dp0.limit); assert.ok(dpx.exIn);
ok('Rejadagi mashg\'ulot limitda bor — yozilgan mashg\'ulot krediti qo\'shilmaydi (ikki marta sanalmaydi)');

/* 2. Xavfsizlik */
assert.strictEqual(R.maxRate(90), 0.9); assert.strictEqual(R.maxRate(130), 1.0); assert.strictEqual(R.maxRate(60), 0.6);
const fast = R.hisob(S, P, { s: '2026-12-02', d: '2027-01-02', w0: 90, wg: 80, neat: 'sit' });
assert.ok(fast.tooFast); assert.ok(fast.rate <= 0.9 + 1e-9); assert.ok(fast.realDate > '2027-01-02'); assert.strictEqual(fast.reja.d, fast.realDate);
const fP = { sex: 'f', age: 40, height: 158, weight: 66, act: 1, goal: 'lose' }, ff = R.hisob(S, fP, { s: '2026-12-02', d: '2027-01-15', w0: 66, wg: 58, neat: 'sit' });
assert.ok(ff.target >= 1200, 'ayol: ≥ 1 200'); assert.strictEqual(ff.why, 'floor'); assert.ok(ff.tooFast && ff.realDate);
const big = R.hisob(S, Object.assign({}, P, { weight: 140 }), { s: '2026-12-02', d: '2027-01-02', w0: 140, wg: 120, neat: 'sit' });
assert.ok(big.rate <= 1.0 + 1e-9, 'katta vaznda ham ≤ 1 kg/hafta');
ok('Sur\'at ≤ 1 % vazn va ≤ 1 kg/hafta; juda tez maqsadga real sana; kaloriya pastki chegaradan past emas (erkak 1 500, ayol 1 200)');
let t1 = R.tekshir(S, P, 55); assert.strictEqual(t1.ok, false); assert.strictEqual(t1.code, 'bmi'); assert.strictEqual(t1.minKg, Math.ceil(18.5 * 1.78 * 1.78 * 2) / 2);
t1 = R.tekshir(S, P, 62); assert.ok(t1.ok && t1.soft, 'TVI 19,6 — yumshoq ogohlantirish');
t1 = R.tekshir(S, P, 75); assert.ok(t1.ok && !t1.soft);
t1 = R.tekshir(S, Object.assign({}, P, { age: 70 }), 66); assert.strictEqual(t1.code, 'bmi', '65+: TVI ≥ 22'); assert.ok(t1.old);
t1 = R.tekshir(S, Object.assign({}, P, { age: 16 }), 80); assert.strictEqual(t1.code, 'yosh');
t1 = R.tekshir(S, Object.assign({}, fP, { preg: true }), 60); assert.strictEqual(t1.code, 'preg');
t1 = R.tekshir(S, Object.assign({}, fP, { emiz: true }), 60); assert.strictEqual(t1.code, 'emiz');
t1 = R.tekshir(S, { sex: 'f', age: 30, height: 170, weight: 52 }, 50); assert.strictEqual(t1.code, 'lowBmi');
const em = R.hisob(S, Object.assign({}, fP, { emiz: true }), { s: '2026-12-02', d: '2027-03-02', w0: 66, wg: 60, neat: 'sit' });
assert.strictEqual(em.mode, 'keep'); assert.strictEqual(em.def, 0);
assert.strictEqual(S.plan(Object.assign({}, fP, { emiz: true, reja: h.reja }), {}).goal, 'keep', 'emizishda reja bo\'lsa ham — faqat saqlash');
ok('Maqsad TVI < 18,5 (65+: < 22) — qo\'yilmaydi; 20 dan past — yumshoq ogohlantirish; 18 yoshgacha, homiladorlik, emizish, past TVI — ozish rejimi yo\'q');

/* 3. Adaptive TDEE — sintetik: haqiqiy sarf 2 400, iste'mol ~1 900 ± 250, tortish shovqini σ 0,4 kg, 2 kun yozilmagan */
function synth(seed, sig, shift) {          // 28 kun, haqiqiy sarf 2 400; iste'mol ~1 900 ± 250 (shift — 2-yarmida iste'mol o'zgaradi); 2 kun yozilmagan; tortish shovqini sig
  const r = rnd(seed * 7919), TRUE = 2400, rows = [], weights = []; let w = 90;
  for (let i = 0; i < 28; i++) {
    const d = D.addDays('2026-11-01', i), k = Math.round(1900 + (i >= 14 ? shift || 0 : 0) + 250 * gauss(r)), miss = i === 9 || i === 20;
    weights.push({ d: d, kg: Math.round((w + sig * gauss(r)) * 10) / 10 }); w -= (TRUE - k) / 7700;
    rows.push({ d: d, kcal: miss ? 0 : k, n: miss ? 0 : 3, full: !miss, spend: 2300 });
  }
  return R.sarf(rows, weights, D);
}
const errs = []; for (let seed = 1; seed <= 200; seed++) { const a = synth(seed, 0.3, 0); assert.ok(a.reliable, 'ishonchli'); errs.push(Math.abs(a.real - 2400)); }
errs.sort((a, b) => a - b); const p90 = errs[Math.floor(errs.length * 0.9)], med = errs[errs.length >> 1], worst = errs[errs.length - 1];
assert.ok(p90 <= 100, '90 % holatda ±100 kkal (p90 ' + p90 + ')'); assert.ok(worst <= 200, 'eng yomoni ±200 (' + worst + ')');
for (let seed = 1; seed <= 20; seed++) { const a = synth(seed, 0.05, 0); assert.ok(Math.abs(a.real - 2400) <= 60, 'shovqin kam: ' + a.real); const b2 = synth(seed, 0.05, -400); assert.ok(Math.abs(b2.real - 2400) <= 60, 'iste\'mol o\'zgarsa ham: ' + b2.real); }
const bad = R.sarf([{ d: '2026-11-01', kcal: 1900, full: true, spend: 2300 }], [{ d: '2026-11-01', kg: 90 }], D); assert.strictEqual(bad.reliable, false);
ok('Adaptive TDEE (28 kun, 2 kun yozilmagan): tortish shovqini σ 0,3 kg — 200 sintetik oyning 90 % ida ±100 kkal (mediana ' + med + ', p90 ' + p90 + ', eng yomoni ' + worst + '); σ 0,05 kg — ±60 (yozilmagan 2 kun iste\'moli noma\'lum), iste\'mol o\'zgarsa ham ±60; ma\'lumot kam — ishonchsiz');

/* 4. Nazorat holatlari */
const REJA = { on: 1, s: '2026-11-04', d: '2027-02-03', w0: 90, wg: 80, neat: 'sit', def: 860, nz: 14, cp: [], q: {} };
function mk(opt) {          // 28 kun: iste'mol, yozilmagan kunlar, haqiqiy sarf
  const r = rnd(opt.seed || 3), rows = [], weights = []; let w = 90;
  for (let i = 0; i < 28; i++) {
    const d = D.addDays('2026-11-04', i), miss = (opt.miss || []).indexOf(i) >= 0, k = Math.round(opt.eat + 120 * gauss(r)), real = miss ? (opt.missEat || opt.eat) : k;
    w -= (opt.tdee - real) / 7700; weights.push({ d: d, kg: Math.round((w + (opt.noise || 0.25) * gauss(r)) * 10) / 10 });
    rows.push({ d: d, kcal: miss ? 0 : k, n: miss ? 0 : 3, lim: 1760, full: !miss, spend: 2620 });
  }
  const ser = PL.trend(weights, D), cur = ser[ser.length - 1].t;
  return R.nazorat({ rj: Object.assign({}, REJA, { q: opt.q || {} }), today: '2026-12-02', cur: cur, rowsP: rows.slice(-14), rows28: rows, weights: weights, target: 1760, tdee: 2620, floor: 1500, D: D });
}
let m = mk({ eat: 1760, tdee: 2950 }); assert.strictEqual(m.st, 'oldinda', m.gap); assert.ok(m.newTarget >= 1760 && m.newTarget - 1760 <= 150, 'oldinda — me\'yor ko\'tariladi, ≤ +150');
ok('Oldinda: ' + JSON.stringify({ exp: m.exp, cur: m.cur, gap: m.gap, newTarget: m.newTarget }));
m = mk({ eat: 1760, tdee: 2620 }); assert.strictEqual(m.st, 'rejada', String(m.gap)); assert.ok(Math.abs(m.dTarget) <= 150);
ok('Rejada: ' + JSON.stringify({ exp: m.exp, cur: m.cur, gap: m.gap, dTarget: m.dTarget }));
m = mk({ eat: 1760, tdee: 2620, miss: [16, 17, 18, 22, 23], missEat: 3800 });
assert.strictEqual(m.st, 'orqada'); assert.strictEqual(m.reasons[0].k, 'yozilmagan'); assert.strictEqual(m.reasons[0].n, 5); assert.deepStrictEqual(m.reasons[0].days, ['2026-11-20', '2026-11-21', '2026-11-22', '2026-11-26', '2026-11-27']);
ok('Orqada — yozilmagan kunlar: ' + m.reasons[0].n + ' kun (qaysilari aniq), sabab birinchi; gap ' + m.gap);
const mq = mk({ eat: 1760, tdee: 2620, miss: [16, 17, 18, 22, 23], missEat: 3800, q: { '2026-11-20': 'bayram', '2026-11-21': 'bayram', '2026-11-22': 'bayram', '2026-11-26': 'bayram', '2026-11-27': 'bayram' } });
assert.strictEqual(mq.reasons[0].ans.bayram, 5); assert.strictEqual(mq.adj, 0, 'yozilmagan kunlar — sarf tuzatilmaydi'); assert.ok(!mq.reasons.some((x) => x.k === 'faollik'), 'faollik xulosasi chiqarilmaydi'); assert.ok(mq.hold && mq.newTarget === 1760 && !mq.newDate, 'bayram — reja o\'zgarmaydi');
ok('Yozilmagan kunlarga javob (bayram) tahlilga ta\'sir qiladi: sarf tuzatilmaydi');
m = mk({ eat: 1760, tdee: 2150 });
assert.strictEqual(m.st, 'orqada'); const fa = m.reasons.filter((x) => x.k === 'faollik')[0]; assert.ok(fa, JSON.stringify(m.reasons)); assert.ok(Math.abs(fa.real - 2150) <= 150, 'haqiqiy sarf ~2 150: ' + fa.real);
assert.ok(m.adj < 0 && m.newTarget >= 1760 - 150 && m.newTarget < 1760, 'me\'yor ≤ 150 ga tushadi'); assert.ok(m.newTarget >= 1500);
ok('Orqada — faollik noto\'g\'ri: haqiqiy sarf ' + fa.real + ' vs reja ' + fa.formula + ', me\'yor ' + m.target + ' → ' + m.newTarget + ' (±150)');
m = mk({ eat: 2300, tdee: 2620 }); assert.strictEqual(m.st, 'orqada'); assert.strictEqual(m.reasons[0].k, 'ortiq'); assert.ok(m.reasons[0].avg > 2200);
ok('Orqada — me\'yordan ortiq: yozilgan kunlarda o\'rtacha ' + m.reasons[0].avg + ' kkal');
/* 4 hafta trend yo'q, yozuv to'liq, me'yor saqlangan → shifokor */
m = mk({ eat: 1760, tdee: 1760, seed: 9 }); assert.strictEqual(m.st, 'orqada'); assert.ok(m.flat); assert.ok(m.reasons.some((x) => x.k === 'shifokor'), JSON.stringify(m.reasons.map((x) => x.k)));
ok('4+ hafta trend yo\'q, yozuvlar to\'liq — shifokorga murojaat tavsiyasi (tashxis emas): ' + m.reasons.map((x) => x.k).join(', '));
/* maqsadga yetildi → saqlash */
const rch = R.nazorat({ rj: Object.assign({}, REJA, { d: '2026-12-10' }), today: '2026-12-02', cur: 80.1, rowsP: [], rows28: [], weights: [], target: 1760, tdee: 2600, floor: 1500, D: D });
assert.ok(rch.reached); assert.strictEqual(rch.def, 0); assert.strictEqual(rch.rate, 0);
ok('Maqsadga yetildi — saqlash rejimi (defitsit 0)');

/* 5. Shovqinli vazn: bitta og'ir tortish (+1,5 kg suv) holatni o'zgartirmaydi (trend) */
const ws = []; for (let i = 0; i < 28; i++) ws.push({ d: D.addDays('2026-11-04', i), kg: Math.round((90 - i * 0.11) * 10) / 10 }); ws.push({ d: '2026-12-02', kg: 88.4 });
const tr = PL.trend(ws, D), hl = R.holat(REJA, tr[tr.length - 1].t, '2026-12-02', D), hl1 = R.holat(REJA, 88.4, '2026-12-02', D);
assert.strictEqual(hl.st, 'rejada', 'trend: ' + tr[tr.length - 1].t); assert.strictEqual(hl1.st, 'orqada');
ok('Shovqin: bugungi tortish 88,4 (suv) — bitta o\'lchov «orqada» derdi, trend ' + tr[tr.length - 1].t + ' — «rejada»');
/* 6. Nazorat sanalari, prognoz chizig'i, grafik */
assert.strictEqual(R.nextCp(REJA, D), '2026-11-18'); assert.ok(R.due(REJA, '2026-11-18', D)); assert.ok(!R.due(REJA, '2026-11-17', D));
assert.ok(R.due(Object.assign({}, REJA, { cp: [{ d: '2026-11-18' }] }), '2026-12-02', D)); assert.ok(!R.due(Object.assign({}, REJA, { nz: 14, cp: [{ d: '2026-11-25' }] }), '2026-12-02', D));
assert.ok(!R.due(Object.assign({}, REJA, { keep: '2026-11-20' }), '2026-12-02', D), 'saqlash rejimida nazorat yo\'q');
assert.strictEqual(R.expAt(REJA, '2026-11-04', D), 90); assert.strictEqual(R.expAt(REJA, '2027-02-03', D), 80); assert.strictEqual(R.expAt(REJA, '2027-05-01', D), 80);
const cps = R.cps(REJA, D); assert.strictEqual(cps[0].d, '2026-11-18'); assert.strictEqual(cps[cps.length - 1].kg, 80);
const svg = R.chart(REJA, tr.map((x) => ({ d: x.d, kg: x.t })), '2026-12-02', { D: D, cps: cps, aria: 'x' });
assert.ok(/class="rj-pl"/.test(svg) && /class="rj-tr (ok|bh)"/.test(svg) && /rj-cp/.test(svg) && !/NaN/.test(svg));
ok('Nazorat sanalari (14/7 kun), prognoz chizig\'i, SVG (reja punktir, trend rangli, NaN yo\'q)');
/* 7. migrate / cleanReja */
const cr = S.cleanReja({ on: 1, s: '2026-11-04', d: '2027-02-03', w0: 90, wg: 80, neat: 'xx', def: 5000, nz: 3, ex: { t: 'kuch', n: 9, min: 500 }, q: { '2026-11-20': 'bayram', bad: 'x', '2026-11-21': 'yo' }, cp: [{ d: '2026-11-18', w: 88.6, exp: 88.5, t: 88.7, st: 'rejada', k: 1760 }] });
assert.strictEqual(cr.neat, 'sit'); assert.strictEqual(cr.def, 1100); assert.strictEqual(cr.nz, 14); assert.deepStrictEqual(cr.ex, { t: 'kuch', n: 7, min: 180 }); assert.deepStrictEqual(cr.q, { '2026-11-20': 'bayram' }); assert.strictEqual(cr.cp.length, 1);
assert.strictEqual(S.cleanReja({ on: 1, s: 'x' }), undefined);
ok('cleanReja / migrate: noto\'g\'ri qiymatlar cheklanadi');
console.log('\nHAMMASI OK (' + n + ')');

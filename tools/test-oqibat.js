#!/usr/bin/env node
/* «Bu menga nima qiladi?» (v117/118): KalkiOqibat formulalari, diapazonlar, fiziologik chegara, maqsadlar; matnlarda taqiqlangan vazn da'volari YO'Q.
 * Ishga tushirish: node tools/test-oqibat.js */
const assert = require('assert'), path = require('path'), fs = require('fs'); const O = require('../assets/kalkifit-oqibat.js'); let n = 0; const ok = (m) => { n++; console.log('  ✓ ' + m); };
const day = (i, o) => Object.assign({ d: O.addD('2026-11-01', i), kcal: 2000, sarf: 2400, p: 100, gp: 100, f: 60, gf: 70, fb: 25, fbGoal: 25, dinner: 600, lim: 2000, n: 3, full: true }, o || {});
const rows = (k, f) => Array.from({ length: k }, (_, i) => day(i, f && f(i)));

/* (a) balans va bashorat: −400 kkal/kun × 28 / 7700 = −1,45 kg */
{ const b = O.balans(rows(14)); assert.equal(b.avg, -400); assert.equal(b.n, 14); const p = O.bashorat(b, { w: 80 });
  assert.equal(p.dir, 'lose'); assert.ok(Math.abs(p.mid - (-400 * 28 / 7700)) < 0.06, 'mid ' + p.mid); assert.ok(p.lo < p.mid && p.hi > p.mid, 'diapazon mid atrofida'); assert.ok(p.hi < 0, 'oraliq ham ozish tomonda'); ok('balans −400 kkal → 4 hafta ≈ −1,5 kg, diapazon bilan'); }
{ const b = O.balans(rows(6)); assert.equal(b.ok, false); assert.equal(b.need, 1); assert.equal(O.bashorat(b, {}).ok, false); ok('7 kundan kam — bashorat YO\'Q («yana N kun»)'); }
{ const R = rows(14); R[0].full = false; R[1].n = 0; assert.equal(O.balans(R).n, 12); ok('chala kunlar (to\'liq emas / ovqatsiz) hisobga kirmaydi'); }
{ const p = O.bashorat(O.balans(rows(14, () => ({ kcal: 2400 }))), { w: 80 }); assert.equal(p.dir, 'keep'); assert.ok(Math.abs(p.mid) < 0.3); ok('balans ≈ 0 → «deyarli o\'zgarmaydi»'); }
{ const p = O.bashorat(O.balans(rows(14, () => ({ kcal: 2900 }))), { w: 80 }); assert.equal(p.dir, 'gain'); assert.ok(p.mid > 0 && p.lo > 0 === false || p.mid > 0); ok('ortiqcha balans → vazn ortishi'); }
/* fiziologik chegara: ≤ ~1 % vazn / hafta */
{ const p = O.bashorat(O.balans(rows(14, () => ({ kcal: 800 }))), { w: 60 }); assert.ok(p.capped); assert.ok(p.mid >= -0.01 * 60 * 4 - 0.051, 'kesildi: ' + p.mid); ok('haddan tez ozish kesiladi (≈ 1 %/hafta), «capped» belgisi'); }
/* tarozi trendi bilan yonma-yon */
{ const b = O.balans(rows(14)); const p = O.bashorat(b, { w: 80, dw28: 0.4 }); assert.equal(p.trend, 0.4); assert.equal(p.mix, true, 'farq > 1,5 → yozuvlar to\'liqmi?'); assert.equal(O.bashorat(b, { w: 80, dw28: -1.3 }).mix, false); ok('tarozi trendi: katta farq belgilanadi'); }

/* (b) tarkib: 25–30 % (oqsil kam) vs 10–15 % (me'yorda) */
{ const lowP = rows(14, () => ({ p: 40 })), okP = rows(14), pl = O.bashorat(O.balans(lowP), { w: 80 });
  assert.equal(O.oqsilOk(lowP).ok, false); assert.equal(O.oqsilOk(okP).ok, true);
  const t = O.tarkib(pl, O.oqsilOk(lowP)); assert.equal(t.protOk, false); assert.deepEqual(t.now.share, [25, 30]); assert.deepEqual(t.good.share, [10, 15]);
  assert.ok(Math.abs(t.now.lean.mid - t.loss * 0.275) < 0.06); assert.ok(Math.abs(t.good.lean.mid - t.loss * 0.125) < 0.06); assert.ok(t.save > 0 && t.good.lean.mid < t.now.lean.mid); assert.ok(t.now.lean.lo <= t.now.lean.mid && t.now.lean.hi >= t.now.lean.mid);
  const t2 = O.tarkib(pl, O.oqsilOk(okP)); assert.equal(t2.save, 0); assert.deepEqual(t2.now.share, [10, 15]);
  assert.equal(O.tarkib(O.bashorat(O.balans(rows(14, () => ({ kcal: 2900 }))), { w: 80 }), { ok: false }), null, 'vazn ortsa tarkib ko\'rsatilmaydi'); ok('mushak ulushi 25–30 % vs 10–15 %, kg oralig\'i; oqsil me\'yorda bo\'lsa «tejash» 0; faqat ozishda'); }
/* tarkib «yog\'» + mushak = jami */
{ const t = O.tarkib(O.bashorat(O.balans(rows(14, () => ({ p: 40 }))), { w: 80 }), { ok: false }); assert.ok(Math.abs(t.now.lean.mid + t.now.fat.mid - t.loss) < 0.11); ok('mushak + yog\' = jami yo\'qotish'); }

/* (c) oqibatlar */
{ const R = rows(14, (i) => i % 2 ? { f: 90, p: 40, fb: 10, dinner: 1000, kcal: 2400 } : {}); const q = O.oqibat(R); assert.equal(q.kombo, true); assert.equal(q.protL, 7); assert.ok(q.proof && q.proof.k === 'dinner' && q.proof.low > q.proof.ok); ok('yog\' ko\'p + oqsil/kletchatka kam kombinatsiyasi; kechki ovqat isboti o\'z kunlaridan'); }
{ const q = O.oqibat(rows(14)); assert.equal(q.kombo, false); assert.equal(q.proof, null); assert.equal(O.oqibat(rows(5)).ok, false); ok('naqsh yo\'q — oqibat va isbot YO\'Q (uydirma yo\'q); < 7 kun — ma\'lumot yo\'q'); }
{ const R = rows(14, (i) => i % 2 ? { p: 40, kcal: 2600, dinner: 700 } : { kcal: 1800, dinner: 650 }); const q = O.oqibat(R); assert.ok(!q.proof || q.proof.k === 'next'); ok('ertasi kuni isboti faqat farq ≥ 20 punkt'); }

/* (d) maqsadlar */
{ const c = { today: '2026-11-29', cur: 80, slope: -0.1, prev7: 80.8, last7: 80.1, rows7: rows(7), dir: 'lose' }; const g = O.maqsad({ kg: 76, date: '2027-01-15', p: 5, b: 5, f: 5 }, c); const w = g[0];
  assert.equal(w.k, 'w'); assert.equal(w.st, 'yaqin'); assert.equal(w.left, 4); assert.equal(w.eta.days, 40); assert.ok(w.eta.lo < 40 && w.eta.hi > 40); assert.equal(w.late, 0); ok('vazn maqsadi: qolgan kg, trend bo\'yicha sana diapazon bilan, «yaqinlashdi»'); }
{ const c = { today: '2026-11-29', cur: 80, slope: -0.05, prev7: 80, last7: 80.4, rows7: rows(7), dir: 'gain' }; const w = O.maqsad({ kg: 76, date: '2026-12-20' }, c)[0]; assert.equal(w.st, 'uzoq'); assert.ok(w.late > 0); ok('«uzoqlashdi» va kechikish kunlari'); }
{ const c = { today: '2026-11-29', cur: 80, slope: null, prev7: null, last7: null, rows7: rows(7, () => ({ p: 40 })), dir: 'lose' }; const g = O.maqsad({ p: 5 }, c); assert.equal(g[0].k, 'p'); assert.equal(g[0].st, 'uzoq'); assert.equal(g[0].need, 5); assert.equal(O.maqsad({ p: 5 }, { rows7: rows(7) , today: '2026-11-29' })[0].st, 'ok'); assert.ok(O.qadam(g)); ok('oqsil N kun/hafta: bajarildi / uzoq, keyingi qadam tanlanadi'); }
{ assert.deepEqual(O.maqsad({}, { rows7: rows(7) }), []); assert.deepEqual(O.maqsad(null, null), []); ok('maqsad qo\'yilmagan — bo\'sh'); }
/* yo'l: tarmoqlanish */
{ const pr = O.bashorat(O.balans(rows(14, () => ({ p: 40 }))), { w: 80 }), tk = O.tarkib(pr, { ok: false }), y = O.yol(pr, tk); assert.equal(y.pts.length, 5); assert.equal(y.pts[4].d, 28); assert.ok(y.now[4].v < y.good[4].v - 0.05 + 0.0001 || y.now[4].v <= y.good[4].v, 'hozirgidek yo\'l mushakni ko\'proq yo\'qotadi'); assert.equal(y.now[0].v, 0); ok('yo\'l: 0…28 kun, ikki shox (hozirgidek ≥ mushak yo\'qotish)'); }

/* TAQIQLANGAN DA'VOLAR: matnlarda «oqsil ko'p bo'lsa ko'proq ozasiz» / «X kg ko'proq ozasiz» yo'q; «prognoz» so'zi yo'q */
{ const X = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/maslahatchi-matn.json'), 'utf8')), keys = Object.keys(X.uz.hazil).filter((k) => /^(po_|mq_)/.test(k)); assert.ok(keys.length >= 18);
  const BADU = /ko'proq oz|tezroq oz|ko'p oz|kamroq oz|oqsil .{0,25}(ozdiradi|yog' yoqadi)|prognoz/i, BADR = /(больше|быстрее|сильнее) (похуд|сбро)|белок .{0,25}(сжига|худеть быстрее)|прогноз/i;
  let c = 0; for (const L of ['uz', 'ru']) for (const m of ['hazil', 'jiddiy', 'qattiq']) for (const k of keys) { const a = X[L][m][k]; assert.ok(a && a.length >= 3, `${L}/${m}/${k} ≥ 3 variant`); a.forEach((s) => { c++; assert.ok(!(L === 'uz' ? BADU : BADR).test(s), `taqiqlangan da'vo: «${s}»`); assert.ok(!/\bkg\b.*(ko'proq|kam)\s+oz/i.test(s)); }); }
  ok('yangi matnlar (' + c + ' variant, uz/ru × hazil/jiddiy/qattiq): vazn bo\'yicha taqiqlangan da\'vo va «prognoz» yo\'q'); }
console.log('test-oqibat: ' + n + ' tekshiruv OK');

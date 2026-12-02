// v117 «Aniq maqsad» — sinov holati: reja N kun oldin boshlangan, ovqat/vazn tarixi (test-maqsad-ui, test-sigmaslik).
import path from 'node:path'; import { createRequire } from 'node:module';
import { seed, S, D, T0, ROOT } from './sigmaslik-yadro.mjs';
const require = createRequire(import.meta.url); const RJ = require(path.join(ROOT, 'assets/kalkifit-reja.js'));
/* 28 kunlik tarix: reja 14 / 28 kun oldin boshlangan; ovqat — eat kkal, miss — yozilmagan kunlar (indeks, 0 = 28 kun oldin), tdee — «haqiqiy» sarf (vazn shundan) */
export function planState(o = {}) {
  const st = seed({ age: 40, profile: { sex: 'm', age: 32, height: 178, weight: 90, act: 2, goal: 'lose', goalWeight: 80 } });
  st.weights = []; st.days = {}; const start = D.addDays(T0, -(o.days || 28)), h = RJ.hisob(S, st.profile, { s: start, d: D.addDays(start, 91), w0: 90, wg: 80, neat: 'sit', ex: { t: 'kuch', n: 3, min: 60 } });
  st.profile.reja = Object.assign(h.reja, { cp: o.cp || [], q: {} }); st.profile.goalWeight = 80; st.prefs.rjOff = 'ha';
  let w = 90; const r = (i) => [0.2, -0.15, 0.1, -0.25, 0.15, -0.05, 0.05][i % 7];
  for (let i = 0; i < (o.days || 28); i++) {
    const d = D.addDays(start, i), miss = (o.miss || []).indexOf(i) >= 0, k = o.eat || 1760;
    if (!miss) { S.addFood(st, d, { fid: null, name: 'Nonushta', meal: 'b', unit: 'porsiya', qty: 1, g: 100, kcal: Math.round(k * 0.3), p: 40, f: 12, c: 50, ts: i * 10 + 1 }); S.addFood(st, d, { fid: null, name: 'Tushlik', meal: 'l', unit: 'porsiya', qty: 1, g: 100, kcal: Math.round(k * 0.4), p: 60, f: 15, c: 70, ts: i * 10 + 2 }); S.addFood(st, d, { fid: null, name: 'Kechki', meal: 'd', unit: 'porsiya', qty: 1, g: 100, kcal: k - Math.round(k * 0.3) - Math.round(k * 0.4), p: 50, f: 12, c: 60, ts: i * 10 + 3 }); }
    S.addWeight(st, d, Math.round((w + r(i)) * 10) / 10); w -= ((o.tdee || 2620) - (miss ? (o.missEat || k) : k)) / 7700;
  }
  return st;
}

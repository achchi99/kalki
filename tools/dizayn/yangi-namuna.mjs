// v112 (?yangi=1): Tahlil grafiklari / haftalik byudjet uchun BOY namuna — 35 kun ovqat (me'yorda, ko'p, kam, qisman, yozilmagan), vazn trendi, maqsad vazn.
// Bugun rejadan ~+320 kkal (haftalik byudjet kartasi). Deterministik (tasodifiy son yo'q). Testlar va skrinshotlar uchun.
import { S, D, T0 as TT, seed } from './sigmaslik-yadro.mjs';
export function boyNamuna(o = {}) {
  const T0 = o.t0 || TT;          // o.t0 — «bugun» (sahifada ?bugun=… bilan birga)
  const st = seed({ age: 40, profile: Object.assign({ sex: 'm', age: 30, height: 175, weight: 84, act: 3, goal: 'slow', goalWeight: 78 }, o.profile || {}) });
  st.weights = []; for (let i = 39; i >= 0; i -= 3) S.addWeight(st, D.addDays(T0, -i), Math.round((84 - (39 - i) * 0.055 + [0.3, -0.2, 0.1, -0.3, 0.2][i % 5]) * 10) / 10);
  const lim = (d) => S.dayPlan(st, d).limit;
  /* kun turi: k — kkal ulushi, q — sifat (oqsil/yog' nisbati), n — ovqatlar soni */
  const PAT = o.pat || ['ok', 'ok', 'hi', 'ok', 'lo', 'ok', 'ok', 'ok', 'skip', 'ok', 'hi', 'ok', 'ok', 'part', 'ok', 'ok', 'ok', 'hi', 'ok', 'ok', 'lo', 'ok', 'ok', 'ok', 'hi', 'ok', 'ok', 'kam', 'ok', 'ok', 'ok', 'ok', 'hi', 'ok'];
  for (let i = PAT.length; i >= 1; i--) {
    const d = D.addDays(T0, -i), kind = PAT[PAT.length - i], L = lim(d); if (kind === 'skip') continue;
    const share = { ok: 1.0, hi: 1.22, lo: 0.82, kam: 0.5, part: 0.35 }[kind], good = i > 14 ? (i % 3 !== 0) : (i % 4 === 0);          // so'nggi 2 haftada sifat pasayadi (kaloriya joyida)
    const K = Math.round(L * share), n = kind === 'part' ? 1 : 3, parts = n === 1 ? [1] : [0.28, 0.42, 0.30];
    parts.forEach((sh, j) => { const k = Math.round(K * sh), p = good ? k * 0.30 / 4 : k * 0.12 / 4, f = good ? k * 0.28 / 9 : k * 0.42 / 9, c = (k - p * 4 - f * 9) / 4;
      S.addFood(st, d, { fid: ['tuxum', 'osh', 'olma'][j] || 'osh', meal: ['b', 'l', 'd'][j] || 'l', unit: 'porsiya', qty: 1, g: 100, kcal: k, p: Math.round(p), f: Math.round(f), c: Math.round(c), ts: i * 10 + j }); });
  }
  const L0 = lim(T0), over = o.todayOver == null ? 320 : o.todayOver, K0 = L0 + over;
  [[0.3, 'b', 'tuxum'], [0.45, 'l', 'osh'], [0.25, 's', 'olma']].forEach(([sh, meal, fid], j) => { const k = Math.round(K0 * sh); S.addFood(st, T0, { fid, meal, unit: 'porsiya', qty: 1, g: 100, kcal: k, p: Math.round(k * 0.2 / 4), f: Math.round(k * 0.33 / 9), c: Math.round(k * 0.47 / 4), ts: 9000 + j }); });
  return st;
}

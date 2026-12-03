/* kalki.uz — KalkiFit v117 «ANIQ MAQSAD»: maqsad + muddat → reja (kunlik kkal, BJU, sur'at, prognoz chizig'i), xavfsizlik chegaralari, NAZORAT tortish tahlili.
 * DOM yo'q (UMD): window.KalkiReja / require(). Me'yor formulasi — ilovaning o'zidan (S.plan: Mifflin–St Jeor × kundalik faollik + rejadagi mashg'ulot − defitsit) — preview = haqiqiy limit.
 * Formulalar va manbalar: docs/aniq-maqsad.md.
 *  · Sur'at chegarasi: ozishda haftasiga ≤ 1 % vazn va ≤ 1 kg (katta vaznda ham); vazn olishda ≤ 0,25 kg. 1 kg ≈ 7 700 kkal → 1 kg/hafta = 1 100 kkal/kun.
 *  · Kaloriya hech qachon pastki chegaradan (erkak 1 500, ayol 1 200) past emas — tezroq bo'lmasa, real sana taklif qilinadi.
 *  · Maqsad vazn: TVI ≥ 18,5 (65+ yoshda ≥ 22 — keksalarda sog'lom oraliq yuqoriroq); 20 dan past (65+: 23) — yumshoq ogohlantirish (shifokor/dietolog).
 *  · 18 yoshgacha, homiladorlik, emizish, hozirgi TVI < 18,5 — ozish rejimi YO'Q (S.restrictions).
 *  · Haqiqiy sarf (adaptive TDEE): yozilgan iste'mol (to'liq kunlar) − vazn chizig'ining qiyaligi × 7 700. Qiyalik — oddiy eng kichik kvadratlar (OLS) butun oyna bo'yicha:
 *    bitta tortish emas, kunlik suv o'zgarishi o'rtachalanadi. Ishonchli: oyna ≥ 14 kun, to'liq yozilgan kunlar ≥ 70 %, tortish ≥ 4 ta va ≥ 10 kunlik oraliqda. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.KalkiReja = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var KG = 7700, DAY_PER_KG = 1100, MAX_PCT = 0.01, MAX_KG = 1.0, GAIN_MAX = 0.25, KEEP_BAND = 0.9, TOL = 0.4, STEP = 150, REACH = 0.2;
  var AD_MIN_DAYS = 14, AD_COVER = 0.7, AD_W = 4, AD_SPAN = 10, AD_DIFF = 150, LOWDAY = 0.6, FLAT_DAYS = 28, FLAT_KG = 0.4;          // 4 haftada ≤ 0,4 kg — «joyida» (tortish shovqinidan katta)
  var NEAT_STEPS = [[5000, 'sit'], [9000, 'stand'], [Infinity, 'heavy']];
  function num(x) { var n = typeof x === 'string' ? parseFloat(x.replace(',', '.')) : Number(x); return isFinite(n) ? n : 0; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function r10(x) { return Math.round(x / 10) * 10; }

  /* ---------- xavfsizlik ---------- */
  function maxRate(w) { return r2(Math.min(MAX_PCT * num(w), MAX_KG)); }
  function minGoal(p) {
    var h = num(p && p.height) / 100, old = num(p && p.age) >= 65, b = old ? 22 : 18.5, sb = old ? 23 : 20;
    return { bmi: b, kg: h > 0 ? Math.ceil(b * h * h * 2) / 2 : 0, softBmi: sb, softKg: h > 0 ? r1(sb * h * h) : 0, old: old };
  }
  /* maqsad vaznini tekshirish: { ok, code (blok sababi), soft (yumshoq ogohlantirish), minKg, bmi } */
  function tekshir(S, p, wg) {
    var r = S.restrictions(p), m = minGoal(p), h = num(p.height) / 100, b = h > 0 ? r1(num(wg) / (h * h)) : 0, w = num(p.weight), out = { ok: true, code: null, soft: false, minKg: m.kg, softKg: m.softKg, bmi: b, old: m.old };
    var lose = num(wg) < w - KEEP_BAND;
    if (r.under18) out.code = 'yosh'; else if (r.preg) out.code = 'preg'; else if (r.emiz) out.code = 'emiz';
    if (out.code && num(wg) !== w) { out.ok = false; return out; }          // faqat saqlash (vazn olish ham emas — shifokor nazoratida)
    if (r.lowBmi && num(wg) < w) { out.ok = false; out.code = 'lowBmi'; return out; }
    if (lose && num(wg) < m.kg) { out.ok = false; out.code = 'bmi'; return out; }
    if (lose && b < m.softBmi) out.soft = true;
    return out;
  }
  /* qadam o'rtachasidan kundalik faollik taklifi (o'tirib / turib / ko'p yurish) */
  function neatFromSteps(avg) { if (!(avg > 0)) return null; for (var i = 0; i < NEAT_STEPS.length; i++) if (avg < NEAT_STEPS[i][0]) return NEAT_STEPS[i][1]; return 'heavy'; }

  /* ---------- reja hisobi ----------
     p — profil (sex, age, height, weight = joriy vazn, corr), r — qoralama { s, d (maqsad sanasi) yoki pace (kg/hafta), w0, wg, neat, ex, nz }, o = { D (sanalar) }.
     Natija: mode (lose|gain|keep), bmr, pal, base (BMR × PAL), exK (mashg'ulot, kunlik o'rtacha), tdee, need (talab qilingan kg/hafta), maxR, rate (haqiqiy), tooFast, realDate,
             def (+ defitsit / − profitsit, kkal/kun), target, floorHit, macros, protein, reja (saqlanadigan obyekt), line (prognoz nuqtalari), cps (nazorat sanalari) */
  function hisob(S, p, r, o) {
    var D = (o && o.D) || S.dates, w0 = r1(num(r.w0) || num(p.weight)), wg = r1(num(r.wg)), sex = p.sex === 'f' ? 'f' : 'm', s = r.s || D.today(), neat = S.LIM.JOB[r.neat] ? r.neat : 'sit';
    var bmr = S.bmrRaw(sex, w0, num(p.height), num(p.age)), pal = S.LIM.JOB[neat].k, base = Math.round(bmr * pal), exK = S.rejaEx(r.ex, w0), corr = Math.max(-S.LIM.CORR_MAX, Math.min(S.LIM.CORR_MAX, Math.round(num(p.corr))));
    var tdee = base + exK + corr, dk = wg - w0, mode = dk < -KEEP_BAND ? 'lose' : dk > KEEP_BAND ? 'gain' : 'keep', floor = S.FLOOR[sex], keepOnly = S.restrictions(Object.assign({}, p, { weight: w0 })).keepOnly;
    if (keepOnly) mode = 'keep';
    var d = r.d, days = d ? D.daysBetween(s, d) : 0, need = 0, maxR = 0, eff = 0, rate = 0, tooFast = false, realDate = null, why = null;
    if (mode === 'lose') { maxR = maxRate(w0); var fr = Math.max(0, (tdee - floor) / DAY_PER_KG); eff = r2(Math.min(maxR, fr)); if (fr < maxR) why = 'floor'; }
    else if (mode === 'gain') { maxR = GAIN_MAX; eff = GAIN_MAX; }
    if (mode !== 'keep') {
      if (r.pace > 0 && !d) { need = r2(num(r.pace)); }
      else need = days > 0 ? r2(Math.abs(dk) / (days / 7)) : Infinity;
      rate = Math.min(need, eff); tooFast = need > eff + 0.005; if (tooFast) why = why || 'rate'; else why = null;
      if (!(rate > 0.04)) { rate = 0; mode = 'keep'; why = 'floor0'; }
      else { realDate = D.addDays(s, Math.ceil(Math.abs(dk) / rate * 7)); if (!d || tooFast) d = realDate; }          // juda tez — reja xavfsiz sur'atda, real sana bilan
    }
    if (!d) d = D.addDays(s, 84);
    var def = mode === 'lose' ? r10(rate * DAY_PER_KG) : mode === 'gain' ? -r10(rate * DAY_PER_KG) : 0;
    var rj = { on: 1, s: s, d: d, w0: w0, wg: wg, neat: neat, def: def, nz: r.nz === 7 ? 7 : 14, cp: [], q: {} };
    if (r.ex && S.REJA_MET[r.ex.t] && r.ex.n > 0) rj.ex = { t: r.ex.t, n: Math.round(r.ex.n), min: Math.round(r.ex.min) || 45 };
    var goal = mode === 'keep' ? 'keep' : mode === 'gain' ? 'gain' : 'lose', p2 = Object.assign({}, p, { weight: w0, goal: goal, reja: rj }), pl = S.plan(p2, {});
    var out = { mode: mode, bmr: Math.round(bmr), pal: pal, base: base, exK: exK, corr: corr, tdee: tdee, need: need, maxR: maxR, eff: eff, rate: r2(rate), tooFast: tooFast, why: why, realDate: realDate,
      def: def, target: pl.target, floorHit: pl.floorApplied, floor: floor, macros: pl.macros, protein: pl.protein, reja: rj, pctWeek: w0 > 0 ? r2(rate / w0 * 100) : 0, goal: goal };
    out.line = line(rj, D); out.cps = cps(rj, D); return out;
  }
  /* prognoz chizig'i: boshlanishdan maqsad sanasigacha (to'g'ri chiziq), har nazorat sanasida nuqta */
  function expAt(rj, d, D) { var tot = D.daysBetween(rj.s, rj.d), k = tot > 0 ? Math.max(0, Math.min(1, D.daysBetween(rj.s, d) / tot)) : 1; return r1(rj.w0 + (rj.wg - rj.w0) * k); }
  function cps(rj, D) { var out = [], tot = D.daysBetween(rj.s, rj.d); for (var i = rj.nz; i < tot; i += rj.nz) { var d = D.addDays(rj.s, i); out.push({ d: d, kg: expAt(rj, d, D) }); } out.push({ d: rj.d, kg: rj.wg }); return out; }
  function line(rj, D) { return [{ d: rj.s, kg: rj.w0 }].concat(cps(rj, D)); }
  function lastCp(rj) { return rj.cp && rj.cp.length ? rj.cp[rj.cp.length - 1].d : rj.s; }
  function nextCp(rj, D) { return D.addDays(lastCp(rj), rj.nz || 14); }
  function due(rj, today, D) { return !!(rj && rj.on && !rj.keep && today >= nextCp(rj, D)); }
  function dir(rj) { return rj.wg < rj.w0 ? 1 : rj.wg > rj.w0 ? -1 : 0; }          // 1 — ozish, −1 — vazn olish
  /* hozirgi holat rejaga nisbatan: gap > 0 — orqada (kg), < 0 — oldinda */
  function holat(rj, cur, today, D) {
    if (!rj || !(cur > 0)) return null; var exp = expAt(rj, today, D), sg = dir(rj) || 1, gap = r1((cur - exp) * sg);
    return { exp: exp, cur: r1(cur), gap: gap, st: gap <= -TOL ? 'oldinda' : gap >= TOL ? 'orqada' : 'rejada', left: r1(Math.max(0, (cur - rj.wg) * sg)), reached: sg > 0 ? cur <= rj.wg + REACH : sg < 0 ? cur >= rj.wg - REACH : true };
  }

  /* ---------- haqiqiy sarf (adaptive TDEE) ----------
     rows: [{ d, kcal, full (to'liq yozilgan kun), spend (ilova formulasi bo'yicha sarf) }] — oyna (bugun kirmaydi); weights: [{ d, kg }] */
  function ols(pts) {          // pts: [[x, y]] → qiyalik
    var n = pts.length; if (n < 2) return null; var sx = 0, sy = 0; pts.forEach(function (p) { sx += p[0]; sy += p[1]; }); var mx = sx / n, my = sy / n, a = 0, b = 0;
    pts.forEach(function (p) { a += (p[0] - mx) * (p[1] - my); b += (p[0] - mx) * (p[0] - mx); }); return b > 0 ? a / b : null;
  }
  function lsq(X, Y) {          // eng kichik kvadratlar (normal tenglamalar, Gauss); ustunlar chiziqli bog'liq bo'lsa (pog'onadan keyin tortish yo'q) — o'sha ustun tashlanadi
    var k = X[0] ? X[0].length : 0; if (!k || X.length < k + 1) return k > 2 && X.length >= 3 ? lsq(X.map(function (r) { return r.slice(0, k - 1); }), Y) : null;
    var A = [], i, j, r; for (i = 0; i < k; i++) { A.push([]); for (j = 0; j <= k; j++) { var sm = 0; for (r = 0; r < X.length; r++) sm += X[r][i] * (j < k ? X[r][j] : Y[r]); A[i].push(sm); } }
    for (i = 0; i < k; i++) { var pv = i; for (r = i + 1; r < k; r++) if (Math.abs(A[r][i]) > Math.abs(A[pv][i])) pv = r; if (Math.abs(A[pv][i]) < 1e-9) return k > 2 ? lsq(X.map(function (row) { return row.slice(0, k - 1); }), Y) : null; var tmp = A[i]; A[i] = A[pv]; A[pv] = tmp;
      for (r = 0; r < k; r++) if (r !== i) { var f = A[r][i] / A[i][i]; for (j = i; j <= k; j++) A[r][j] -= f * A[i][j]; } }
    return A.map(function (row, ix) { return row[k] / row[ix]; });
  }
  function sarf(rows, weights, D) {
    rows = rows || []; if (!rows.length) return { reliable: false, why: 'kam' }; var from = rows[0].d, to = rows[rows.length - 1].d;
    var full = rows.filter(function (r) { return r.full; }), cover = full.length / rows.length, ws = (weights || []).filter(function (w) { return w.d >= from && w.d <= D.addDays(to, 1) && w.kg > 0; });
    var span = ws.length ? D.daysBetween(ws[0].d, ws[ws.length - 1].d) : 0, slope = ols(ws.map(function (w) { return [D.daysBetween(from, w.d), w.kg]; }));
    var intake = full.length ? full.reduce(function (a, r) { return a + num(r.kcal); }, 0) / full.length : null, formula = full.length ? full.reduce(function (a, r) { return a + num(r.spend); }, 0) / full.length : null;
    /* energiya balansi modeli: vazn = v₀ + (yeyilgan kkal − sarf × kun) / 7 700 → y = vazn − (shu kungacha yeyilgan kkal) / 7 700, y ning qiyaligi = −sarf / 7 700. Yozilmagan / to'liq bo'lmagan kun — to'liq kunlar o'rtachasi.
       Kunlar orasida iste'mol o'zgarsa ham (masalan, birinchi hafta ko'p, keyin kam) to'g'ri chiziqqa majburlanmaydi. */
    if (intake != null && ws.length >= 2) {
      var cum = {}, c = 0; rows.forEach(function (r) { cum[r.d] = c; c += r.full ? num(r.kcal) : intake; }); cum[D.addDays(to, 1)] = c;
      /* yozilmagan kun iste'moli noma'lum — to'liq kunlar o'rtachasi bilan to'ldiriladi (sintetik sinovda alohida «pog'ona» o'zgaruvchisidan aniqroq chiqdi: σ 56 vs 163 kkal) */
      var X = [], Y = []; ws.forEach(function (w) { if (cum[w.d] == null) return; var x = D.daysBetween(from, w.d), row = [1, x]; X.push(row); Y.push(w.kg - cum[w.d] / KG); });
      var beta = lsq(X, Y); if (beta && isFinite(beta[1])) slope = beta[1] + intake / KG;          // ekvivalent qiyalik: sarf = −β₁ × 7 700
    }
    var out = { days: rows.length, full: full.length, cover: r2(cover), weighs: ws.length, span: span, slope: slope == null ? null : Math.round(slope * 7000) / 1000, intake: intake == null ? null : Math.round(intake), formula: formula == null ? null : Math.round(formula) };
    out.reliable = rows.length >= AD_MIN_DAYS && cover >= AD_COVER && ws.length >= AD_W && span >= AD_SPAN && slope != null;
    if (!out.reliable) out.why = rows.length < AD_MIN_DAYS ? 'kam' : cover < AD_COVER ? 'yozuv' : 'tortish';
    if (slope != null && intake != null) { out.real = Math.round(intake - slope * KG); out.diff = formula != null ? out.real - out.formula : null; }
    return out;
  }

  /* ---------- NAZORAT tahlili ----------
     o = { rj, today, cur (trend kg — bitta tortish emas), rowsP (davr kunlari: oxirgi nazoratdan kechagacha), rows28 (sarf oynasi), weights, target (hozirgi kunlik limit), tdee, floor, D, protManual }
     Natija: holat + sabablar (orqada bo'lsa) + yangi me'yor (±150 kkal dan ko'p sakramaydi). */
  function nazorat(o) {
    var D = o.D, rj = o.rj, t = o.today, h = holat(rj, o.cur, t, D), sg = dir(rj) || 1, rowsP = o.rowsP || [], q = rj.q || {};
    var unl = rowsP.filter(function (r) { return !(r.n > 0); }).map(function (r) { return r.d; }), full = rowsP.filter(function (r) { return r.full; });
    var avg = full.length ? Math.round(full.reduce(function (a, r) { return a + num(r.kcal); }, 0) / full.length) : null, over = full.filter(function (r) { return num(r.kcal) > num(r.lim || o.target) * 1.1; }).map(function (r) { return r.d; });
    var ad = sarf(o.rows28 || rowsP, o.weights, D), reasons = [], ans = { bayram: 0, kasal: 0, unutdim: 0, none: 0 };
    var unl28 = (o.rows28 || rowsP).filter(function (r) { return !(r.n > 0); }).length, adOk = ad.reliable && unl28 < 3;          // yozilmagan kunlar ≥ 3 — noma'lum kkal haqiqiy sarf bahosini buzadi: faollik xulosasi va tuzatish qilinmaydi
    unl.forEach(function (d) { ans[q[d] || 'none']++; });
    var since = D.daysBetween(rj.s, t), ws28 = (o.weights || []).filter(function (w) { return w.d >= D.addDays(t, -FLAT_DAYS) && w.d <= t; });
    var flat = since >= FLAT_DAYS && ws28.length >= AD_W && D.daysBetween(ws28[0].d, ws28[ws28.length - 1].d) >= 21 && ((ols(ws28.map(function (w) { return [D.daysBetween(t, w.d), w.kg]; })) || 0) * FLAT_DAYS) * sg > -FLAT_KG;
    if (h.st === 'orqada') {
      if (unl.length >= 3 || (rowsP.length && unl.length / rowsP.length >= 0.2)) reasons.push({ k: 'yozilmagan', n: unl.length, days: unl, ans: ans, of: rowsP.length });
      if (avg != null && sg > 0 && avg > num(o.target) + 100) reasons.push({ k: 'ortiq', avg: avg, target: Math.round(num(o.target)), over: over.length, n: full.length });
      if (avg != null && sg < 0 && avg < num(o.target) - 100) reasons.push({ k: 'kam', avg: avg, target: Math.round(num(o.target)), n: full.length });
      if (adOk && ad.diff != null && ad.diff * sg < -AD_DIFF) reasons.push({ k: 'faollik', real: ad.real, formula: ad.formula, diff: ad.diff });
      var clean = !reasons.some(function (r) { return r.k === 'yozilmagan' || r.k === 'ortiq'; });
      if (sg > 0 && flat && clean && adOk) reasons.push({ k: 'shifokor', days: since });
      if (!reasons.length) reasons.push({ k: 'erta' });
    }
    /* yangi me'yor: haqiqiy sarf ishonchli va farq ≥ 150 bo'lsa — rejadagi sarf shunga moslanadi (shaxsiy tuzatish); sur'at qolgan kg / qolgan haftalardan, chegaralar bilan */
    var tdee = num(o.tdee), adj = adOk && ad.diff != null && Math.abs(ad.diff) >= AD_DIFF ? r10(Math.max(-500, Math.min(500, ad.diff))) : 0, tdeeN = tdee + adj;
    var floor = num(o.floor), left = Math.max(0, (o.cur - rj.wg) * sg), dl = Math.max(7, D.daysBetween(t, rj.d)), need = left / (dl / 7), maxR = sg > 0 ? Math.min(maxRate(o.cur), Math.max(0, (tdeeN - floor) / DAY_PER_KG)) : GAIN_MAX;
    var hold = reasons.some(function (r) { return r.k === 'yozilmagan'; }) && ans.bayram + ans.kasal > 0 && ans.bayram + ans.kasal >= ans.unutdim + ans.none;          // bayram / kasallik — reja o'zgarmaydi (oddiy kunlar qaytaradi)
    var rate = h.reached ? 0 : Math.min(need, maxR), newDate = !h.reached && need > maxR + 0.005 && maxR > 0.04 ? D.addDays(t, Math.ceil(left / maxR * 7)) : null;
    var raw = tdeeN - sg * rate * DAY_PER_KG, cur = num(o.target), capped = !h.reached && Math.abs(raw - cur) > STEP + 5, tgt = h.reached ? r10(tdeeN) : Math.max(cur - STEP, Math.min(cur + STEP, r10(raw)));          // ±150 dan ko'p sakramaydi (yaxlitlash chegarani buzmasin)
    if (sg > 0 && tgt < floor) tgt = floor; tgt = Math.round(tgt);
    if (hold) { tgt = Math.round(cur); newDate = null; capped = false; }
    var def = h.reached ? 0 : Math.round(tdeeN - tgt);
    return { h: h, st: h.st, exp: h.exp, cur: h.cur, gap: h.gap, reached: h.reached, unlogged: unl, avg: avg, over: over, ad: ad, reasons: reasons, flat: flat,
      adj: adj, tdee: tdee, tdeeN: tdeeN, rate: r2(rate), need: r2(need), maxR: r2(maxR), newDate: newDate, capped: capped, hold: hold, target: cur, newTarget: tgt, dTarget: tgt - Math.round(cur), def: def };
  }

  /* ---------- prognoz grafigi (SVG): reja chizig'i (punktir) va haqiqiy trend (oldinda — yashil, orqada — iliq to'q sariq), nazorat nuqtalari, keyingi nazorat ---------- */
  function chart(rj, pts, today, o) {
    o = o || {}; var D = o.D, W = 320, H = 150, L = 34, R = 12, T = 14, B = 24, tot = Math.max(7, D.daysBetween(rj.s, rj.d)), x1 = Math.max(tot, pts.length ? D.daysBetween(rj.s, pts[pts.length - 1].d) : 0);
    var all = [rj.w0, rj.wg].concat(pts.map(function (p) { return p.kg; })), mn = Math.min.apply(null, all), mx = Math.max.apply(null, all); if (mx - mn < 2) { var c = (mx + mn) / 2; mn = c - 1; mx = c + 1; } mn -= 0.4; mx += 0.4;
    var X = function (d) { return L + (W - L - R) * Math.max(0, D.daysBetween(rj.s, d)) / x1; }, Y = function (kg) { return T + (H - T - B) * (mx - kg) / (mx - mn); }, f = function (v) { return (Math.round(v * 10) / 10).toString(); };
    var sg = dir(rj) || 1, s = '<svg class="rj-ch" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + String(o.aria || '').replace(/"/g, '&quot;') + '">';
    [mx - 0.4, (mx + mn) / 2, mn + 0.4].forEach(function (v) { s += '<line class="rj-gl" x1="' + L + '" x2="' + (W - R) + '" y1="' + f(Y(v)) + '" y2="' + f(Y(v)) + '"/><text class="rj-yl" x="' + (L - 4) + '" y="' + f(Y(v) + 3) + '">' + Math.round(v) + '</text>'; });
    s += '<path class="rj-pl" pathLength="100" d="M' + f(X(rj.s)) + ' ' + f(Y(rj.w0)) + 'L' + f(X(rj.d)) + ' ' + f(Y(rj.wg)) + '"/>';
    (o.cps || []).forEach(function (c, i) { var done = c.d <= today; s += '<circle class="rj-cp' + (done ? ' done' : '') + (c.next ? ' nx' : '') + '" cx="' + f(X(c.d)) + '" cy="' + f(Y(c.kg)) + '" r="' + (c.next ? 5 : 3.2) + '" style="--j:' + i + '"/>'; }); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    s += '<g class="rj-goal"><line x1="' + f(X(rj.d)) + '" x2="' + f(X(rj.d)) + '" y1="' + f(Y(rj.wg)) + '" y2="' + f(Y(rj.wg) - 16) + '"/><path d="M' + f(X(rj.d)) + ' ' + f(Y(rj.wg) - 16) + 'h9l-3 4 3 4h-9z"/></g>';
    if (pts.length >= 2) {
      var seg = '', prev = null;
      pts.forEach(function (p, i) { var ahead = (p.kg - expAt(rj, p.d, D)) * sg <= 0, c = ahead ? 'ok' : 'bh'; if (prev && prev.c === c) seg += 'L' + f(X(p.d)) + ' ' + f(Y(p.kg)); else { if (prev) seg += 'L' + f(X(p.d)) + ' ' + f(Y(p.kg)) + '"/>'; seg += '<path class="rj-tr ' + c + '" pathLength="100" d="M' + (prev ? f(X(prev.p.d)) + ' ' + f(Y(prev.p.kg)) + 'L' : '') + f(X(p.d)) + ' ' + f(Y(p.kg)); } prev = { c: c, p: p }; void i; }); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      s += seg + '"/>';
      var lp = pts[pts.length - 1], la = (lp.kg - expAt(rj, lp.d, D)) * sg <= 0; s += '<circle class="rj-now ' + (la ? 'ok' : 'bh') + '" cx="' + f(X(lp.d)) + '" cy="' + f(Y(lp.kg)) + '" r="4.5"/>';
    }
    s += '<line class="rj-td" x1="' + f(X(today)) + '" x2="' + f(X(today)) + '" y1="' + T + '" y2="' + (H - B) + '"/>';
    (o.xl || []).forEach(function (x) { s += '<text class="rj-xl" x="' + f(Math.min(W - R - 10, Math.max(L + 10, X(x.d)))) + '" y="' + (H - 6) + '">' + String(x.t).replace(/</g, '') + '</text>'; });
    return s + '</svg>';
  }
  return { KG: KG, DAY_PER_KG: DAY_PER_KG, MAX_PCT: MAX_PCT, MAX_KG: MAX_KG, GAIN_MAX: GAIN_MAX, TOL: TOL, STEP: STEP, AD_DIFF: AD_DIFF, LOWDAY: LOWDAY,
    maxRate: maxRate, minGoal: minGoal, tekshir: tekshir, neatFromSteps: neatFromSteps, hisob: hisob, expAt: expAt, cps: cps, line: line, lastCp: lastCp, nextCp: nextCp, due: due, dir: dir, holat: holat,
    ols: ols, sarf: sarf, nazorat: nazorat, chart: chart };
});

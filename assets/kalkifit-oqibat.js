/* kalki.uz — KalkiFit «BU MENGA NIMA QILADI?» (v117): natija va oqibatni ko'rsatish. Sof funksiyalar (UMD, kutubxonasiz, matnsiz — matnlar maslahatchidan).
 * Brauzer: window.KalkiOqibat; node: require (tools/test-oqibat.js).
 *
 * ILMIY CHEGARA: bir xil kaloriyada tarozidagi vazn deyarli bir xil — «oqsil ko'p bo'lsa ko'proq ozasiz» degan da'vo YO'Q.
 * Haqiqiy va ko'rsatiladigan narsalar: (a) kaloriya balansidan KUTILGAN vazn o'zgarishi (diapazon bilan), (b) o'sha vaznning TARKIBI (mushak/yog'),
 * (c) kundalik oqibatlar — foydalanuvchining o'z naqshlari bilan isbotlangan, (d) maqsadlar va taxminiy sana.
 *
 * (a) BASHORAT — oxirgi 14 kunning TO'LIQ kunlari (kamida 7): balans = o'rtacha(yeyilgan − sarf), sarf = S.dayPlan().sarf (BMR + faollik);
 *     4 hafta (28 kun): kg = balans × 28 / 7700 (≈ 7700 kkal = 1 kg). Diapazon: balans ± BIAS, BIAS = 5 % sarf + 5 % yeyilgan (hisob va yozuv xatosi).
 *     Fiziologik chegara: haftasiga vaznning ~1 % idan ortiq yo'qotish ko'rsatilmaydi (kesiladi, «haddan tez» belgisi). |kg| < 0,3 — «deyarli o'zgarmaydi».
 *     Tarozi trendi bo'lsa (≥ 4 o'lchov, ≥ 14 kun) — 28 kunga ko'chirilib yonma-yon qo'yiladi; farq > 1,5 kg — yozuvlar to'liqmi deb so'raladi.
 * (b) TARKIB — yo'qotiladigan vaznning mushak ulushi: oqsil yetishmasa ≈ 25–30 %, oqsil me'yorda (+ mashq) ≈ 10–15 % (Heymsfield 2011; Helms 2014; Cava 2017 — «taxminan»).
 *     «Oqsil yetarli» = to'liq kunlarning ≥ 60 % ida oqsil ≥ 90 % me'yor.
 * (c) OQIBATLAR — oxirgi 14 kun: yog' ≥ 115 % me'yor kunlari, oqsil < 90 %, kletchatka < 80 %; ketma-ket kombinatsiya → «tez och qolish, kechki ortiqcha, energiya pastligi» (EHTIMOL ohangida).
 *     Isbot — faqat O'Z ma'lumotidan: oqsil kam kunlarda kechki ovqat ulushi (kamida 3 + 3 kun, farq ≥ 8 punkt) va ertasi kuni reja oshishi (farq ≥ 20 punkt).
 * (d) MAQSADLAR — vazn (kg + sana), oqsil N kun/hafta, kletchatka N kun/hafta, yog' me'yori N kun/hafta; sana — trend bo'yicha (diapazon ± 35 %), «yaqinlashdingmi/uzoqlashdingmi»
 *     — oxirgi 7 vs oldingi 7 kunlik o'rtacha vazn (≥ 2 + 2 o'lchov) yoki, o'lchov bo'lmasa, balans yo'nalishi. */
(function (root, factory) { var api = factory(); if (typeof module === 'object' && module.exports) module.exports = api; else root.KalkiOqibat = api; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var KG = 7700, DAYS = 28, MIN_DAYS = 7, CAP_WEEK = 0.01, KEEP = 0.3, MIX = 1.5, LEAN_LOW = [0.25, 0.30], LEAN_OK = [0.10, 0.15], BIAS = 0.05;
  function num(x) { var n = Number(x); return isFinite(n) ? n : 0; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function r0(x) { return Math.round(x); }
  function r3(x) { return Math.round(x * 1000) / 1000; }          // chiziq silliq bo'lsin (0,1 kg zinapoyasiz); ekranga chiqadigan raqamlar r1

  /* rows: [{ d, kcal, sarf, p, gp, f, gf, fb, fbGoal, dinner, lim, n, full }] (oxirgi 14 kun; full — to'liq kun) */
  function toliq(rows) { return (rows || []).filter(function (r) { return r && r.full && num(r.n) > 0; }); }

  function balans(rows) {
    var L = toliq(rows), n = L.length; if (n < MIN_DAYS) return { ok: false, n: n, need: MIN_DAYS - n };
    var e = 0, s = 0; L.forEach(function (r) { e += num(r.kcal); s += num(r.sarf); }); e /= n; s /= n;
    return { ok: true, n: n, eaten: r0(e), sarf: r0(s), avg: r0(e - s), bias: r0(BIAS * s + BIAS * e) };
  }
  /* o = { w: hozirgi vazn (kg), dw28: tarozi trendi 28 kunga (kg) | null } */
  function bashorat(b, o) {
    o = o || {}; if (!b || !b.ok) return { ok: false, n: b ? b.n : 0, need: b ? b.need : MIN_DAYS };
    var w = num(o.w) > 0 ? num(o.w) : 70, f = function (a) { return a * DAYS / KG; }, mid = f(b.avg), lo = f(b.avg - b.bias), hi = f(b.avg + b.bias), cap = CAP_WEEK * w * (DAYS / 7), capped = false;
    if (mid < -cap) { mid = -cap; capped = true; } if (lo < -cap * 1.5) lo = -cap * 1.5; if (hi < mid) hi = mid;
    var dir = Math.abs(mid) < KEEP ? 'keep' : mid < 0 ? 'lose' : 'gain', t = o.dw28 != null && isFinite(o.dw28) ? Number(o.dw28) : null;
    return { ok: true, dir: dir, mid: r1(mid), lo: r1(Math.min(lo, hi)), hi: r1(Math.max(lo, hi)), capped: capped, n: b.n, avg: b.avg, bias: b.bias, trend: t == null ? null : r1(t), mix: t != null && Math.abs(t - mid) > MIX };
  }
  /* oqsil yetarlimi: to'liq kunlarning ≥ 60 % ida oqsil ≥ 90 % */
  function oqsilOk(rows) { var L = toliq(rows).filter(function (r) { return num(r.gp) > 0; }); if (!L.length) return null; var ok = L.filter(function (r) { return num(r.p) >= 0.9 * num(r.gp); }).length; return { ok: ok / L.length >= 0.6, days: ok, of: L.length }; }
  /* yo'qotilgan vazn tarkibi (faqat vazn YO'QOTISHDA): hozirgidek va oqsil me'yorda bo'lsa */
  function tarkib(pred, prot) {
    if (!pred || !pred.ok || pred.dir !== 'lose') return null; var L = -pred.mid, Llo = -pred.hi, Lhi = -pred.lo, ok = !!(prot && prot.ok);
    var mk = function (sh) { var m = L * (sh[0] + sh[1]) / 2; return { lean: { mid: r1(m), lo: r1(Math.max(0, Llo) * sh[0]), hi: r1(Lhi * sh[1]) }, fat: { mid: r1(L - m) }, share: [Math.round(sh[0] * 100), Math.round(sh[1] * 100)] }; };
    var now = mk(ok ? LEAN_OK : LEAN_LOW), good = mk(LEAN_OK);
    return { loss: r1(L), lossLo: r1(Llo), lossHi: r1(Lhi), protOk: ok, now: now, good: good, save: ok ? 0 : r1(now.lean.mid - good.lean.mid) };
  }
  /* kundalik oqibatlar + o'z naqshlari bilan isbot */
  function oqibat(rows) {
    var L = toliq(rows), n = L.length; if (n < 7) return { ok: false, n: n };
    var fatH = 0, protL = 0, fibL = 0, both = 0;
    var cls = L.map(function (r) { var f = num(r.gf) > 0 && num(r.f) >= 1.15 * num(r.gf), p = num(r.gp) > 0 && num(r.p) < 0.9 * num(r.gp), b = num(r.fbGoal) > 0 && num(r.fb) < 0.8 * num(r.fbGoal); if (f) fatH++; if (p) protL++; if (b) fibL++; if (p && b) both++; return { f: f, p: p, b: b, r: r }; });
    var kombo = fatH >= 3 && protL >= 3 && fibL >= 3, out = { ok: true, n: n, fatH: fatH, protL: protL, fibL: fibL, kombo: kombo, proof: null };
    var share = function (c) { var a = c.filter(function (x) { return x.r.dinner != null && num(x.r.kcal) > 0; }); return a.length >= 3 ? { n: a.length, v: r0(100 * a.reduce(function (s, x) { return s + num(x.r.dinner) / num(x.r.kcal); }, 0) / a.length) } : null; };
    var lo = share(cls.filter(function (x) { return x.p; })), hi = share(cls.filter(function (x) { return !x.p; }));
    if (lo && hi && lo.v - hi.v >= 8) out.proof = { k: 'dinner', low: lo.v, ok: hi.v, nLow: lo.n, nOk: hi.n };
    if (!out.proof) {          // ertasi kuni reja oshishi
      var byD = {}; L.forEach(function (r) { byD[r.d] = r; }); var nx = function (flag) { var a = []; cls.forEach(function (x) { if (x.p !== flag) return; var d2 = addD(x.r.d, 1), y = byD[d2]; if (y && num(y.lim) > 0) a.push(num(y.kcal) > 1.1 * num(y.lim)); }); return a.length >= 3 ? { n: a.length, v: r0(100 * a.filter(Boolean).length / a.length) } : null; };
      var a = nx(true), b = nx(false); if (a && b && a.v - b.v >= 20) out.proof = { k: 'next', low: a.v, ok: b.v, nLow: a.n, nOk: b.n };
    }
    return out;
  }
  function addD(d, k) { var t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); }

  /* maqsadlar. g = { kg, date, p, b, f } (0 / null — yo'q); c = { today, cur (hozirgi vazn kg), slope (kg/kun, trend) | null, prev7, last7 (o'rtacha vazn) | null, rows7, dir (balans yo'nalishi) } */
  function maqsad(g, c) {
    g = g || {}; c = c || {}; var out = [], rows = toliq(c.rows7 || []), N = rows.length;
    if (num(g.kg) > 0 && num(c.cur) > 0) {
      var d = num(g.kg) - num(c.cur), toward = c.slope != null && isFinite(c.slope) && c.slope * d > 0, st, eta = null;
      if (Math.abs(d) < 0.3) st = 'done';
      else if (c.last7 != null && c.prev7 != null) st = (Math.abs(g.kg - c.last7) < Math.abs(g.kg - c.prev7) - 0.05) ? 'yaqin' : (Math.abs(g.kg - c.last7) > Math.abs(g.kg - c.prev7) + 0.05 ? 'uzoq' : 'joyida');
      else st = c.dir === 'keep' ? 'joyida' : ((c.dir === 'lose') === (d < 0) ? 'yaqin' : 'uzoq');
      if (toward && Math.abs(c.slope) > 1e-4) { var days = Math.round(d / c.slope); if (days > 0 && days < 365 * 2) eta = { days: days, lo: Math.round(days * 0.65), hi: Math.round(days * 1.35), date: addD(c.today, days), dateLo: addD(c.today, Math.round(days * 0.65)), dateHi: addD(c.today, Math.round(days * 1.35)) }; }
      var late = null; if (g.date && eta) late = eta.date > g.date ? Math.ceil((Date.parse(eta.date) - Date.parse(g.date)) / 864e5) : 0;
      out.push({ k: 'w', st: st, cur: r1(c.cur), target: num(g.kg), left: r1(Math.abs(d)), eta: eta, date: g.date || null, late: late });
    }
    [['p', 'oqsil'], ['b', 'kletchatka'], ['f', 'yog\'']].forEach(function (a) {
      var t = Math.round(num(g[a[0]])); if (!(t > 0) || !N) return; var ok = 0;
      rows.forEach(function (r) { if (a[0] === 'p' ? (num(r.gp) > 0 && num(r.p) >= 0.9 * num(r.gp)) : a[0] === 'b' ? (num(r.fbGoal) > 0 && num(r.fb) >= 0.9 * num(r.fbGoal)) : (num(r.gf) > 0 && num(r.f) <= 1.1 * num(r.gf))) ok++; });
      out.push({ k: a[0], st: ok >= t ? 'ok' : (N >= 4 && ok + (7 - N) < t ? 'uzoq' : 'yaqin'), days: ok, of: Math.min(7, N), target: Math.min(7, t), need: Math.max(0, t - ok) });
    });
    return out;
  }
  /* bitta eng muhim keyingi qadam (maqsad qatorlaridan) */
  function qadam(goals) { var w = goals.filter(function (x) { return x.st === 'uzoq'; })[0] || goals.filter(function (x) { return x.st === 'yaqin' && x.k !== 'w'; })[0] || goals.filter(function (x) { return x.st !== 'ok' && x.st !== 'done' && x.st !== 'joyida'; })[0]; return w ? w.k : null; }
  /* yo'l ma'lumoti (tarmoqlangan chiziq): 0..28 kun, umumiy vazn o'zgarishi (diapazon) + mushak yo'qotish ikki yo'l (hozirgidek / oqsil me'yorda) */
  function yol(pred, tk) {
    if (!pred || !pred.ok) return null; var pts = [0, 7, 14, 21, 28].map(function (d) { var k = d / DAYS; return { d: d, mid: r1(pred.mid * k), lo: r1(pred.lo * k), hi: r1(pred.hi * k) }; });
    return { pts: pts, now: tk ? pts.map(function (p) { return { d: p.d, v: r3(-tk.now.lean.mid * p.d / DAYS) }; }) : null, good: tk ? pts.map(function (p) { return { d: p.d, v: r3(-tk.good.lean.mid * p.d / DAYS) }; }) : null };
  }
  return { KG: KG, DAYS: DAYS, MIN_DAYS: MIN_DAYS, toliq: toliq, balans: balans, bashorat: bashorat, oqsilOk: oqsilOk, tarkib: tarkib, oqibat: oqibat, maqsad: maqsad, qadam: qadam, yol: yol, addD: addD, LEAN_LOW: LEAN_LOW, LEAN_OK: LEAN_OK };
});

/* kalki.uz — KalkiFit v121: FAOLLIK — AYTILGAN va HAQIQIY (haftalik solishtiruv). Sof funksiyalar (brauzer: window.KalkiFaollik, node: require). Qoida: docs/faollik.md.
 * Aytilgan: «Aniq maqsad» rejasi (kundalik faollik bandi + haftalik mashg'ulotlar) yoki Android ish turi — me'yor shunga hisoblangan. Umumiy daraja (1–5) — solishtirilmaydi.
 * Haqiqiy: haftalik o'rtacha qadam (Health Connect yoki qo'lda; < 500 qadam / ma'lumot yo'q kunlar — «telefon uyda» — hisobdan chiqariladi), yozilgan mashg'ulotlar soni;
 *   qadam manbai yo'q bo'lsa — taxmin YO'Q, haftalik savol javobi.
 * Taklif (avtomatik emas): farq ≥ 20 % va 2 hafta KETMA-KET bir yo'nalishda. Bir o'zgarish ≤ 150 kkal; minimal kkal'dan past emas; homiladorlik / emizish / 18 yoshgacha — pasaytirish yo'q.
 * Ikki marta hisoblamaslik: adaptiv me'yor (≥ 28 kun, ≥ 80 % to'liq kun, ≥ 4 vazn) bor bo'lsa — faqat sababni tushuntiradi; qadam krediti yoqilgan bo'lsa (bazadan ortiq qadam
 *   allaqachon me'yorga qo'shiladi) — qadam uchun KO'TARISH taklifi yo'q; rejadagi mashg'ulot me'yor ichida, boshqa holatda yozilgan mashg'ulot krediti allaqachon qo'shiladi. */
(function (root, factory) { var api = factory(); if (typeof module === 'object' && module.exports) module.exports = api; else root.KalkiFaollik = api; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function num(x) { var n = Number(x); return isFinite(n) ? n : 0; }
  var O = { REL: 0.20, MIN_DAYS: 4, LOW: 500, STEP_MAX: 150, MIN_KCAL: 50, SPM: 100, COOL: 14, KCAL_KG: 7700, AD_DAYS: 28, AD_FULL: 0.8, AD_W: 4 };
  /* qadam → kundalik faollik koeffitsienti (PAL): LIM.JOB bandlari orasida chiziqli (5 000 → 1,35; 7 500 → 1,60; 10 000 → 1,85), chetlarda o'zgarmas */
  var PAL = [[5000, 1.35], [7500, 1.60], [10000, 1.85]];
  function palOf(steps) { var s = num(steps); if (s <= PAL[0][0]) return PAL[0][1]; for (var i = 1; i < PAL.length; i++) if (s <= PAL[i][0]) { var a = PAL[i - 1], b = PAL[i]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); } return PAL[PAL.length - 1][1]; }
  /* aytilgan faollik: o = { reja: profile.reja (rejaOn), job, act, JOB (S.LIM.JOB), ACT (S.ACT), STEP_BASE } → { src, steps, k, ex } */
  function aytilgan(p, o) {
    var J = o.JOB, rj = o.reja;
    if (rj && J[rj.neat]) return { src: 'reja', steps: J[rj.neat].base, k: J[rj.neat].k, neat: rj.neat, ex: rj.ex && rj.ex.n > 0 ? { t: rj.ex.t, n: rj.ex.n, min: rj.ex.min } : null };
    if (p && J[p.job] && o.jobOn) return { src: 'job', steps: J[p.job].base, k: J[p.job].k, neat: p.job, ex: null };
    return null;          // umumiy daraja (1–5) — qadam/mashg'ulot aniq aytilmagan: solishtirilmaydi (docs/faollik.md)
  }
  /* bir hafta: days — 7 kun [{ d, steps, ex (mashg'ulotlar soni) }], o = { hc: Health Connect ulangan, ans: haftalik savol javobi { ex, steps } } */
  function hafta(days, o) {
    o = o || {}; days = days || []; var hasSrc = !!o.hc || days.some(function (x) { return num(x.steps) > 0; });
    var ex = days.reduce(function (a, x) { return a + Math.max(0, Math.round(num(x.ex))); }, 0);
    if (!hasSrc) { if (o.ans) return { src: 'savol', steps: o.ans.steps != null ? num(o.ans.steps) : null, ex: o.ans.ex != null ? num(o.ans.ex) : ex, valid: 0, gaps: 0, days: days.length }; return { src: 'yoq', steps: null, ex: ex, valid: 0, gaps: 0, days: days.length }; }
    var val = days.filter(function (x) { return num(x.steps) >= O.LOW; }), gaps = o.hc ? days.length - val.length : days.filter(function (x) { return num(x.steps) > 0 && num(x.steps) < O.LOW; }).length;
    var avg = val.length >= O.MIN_DAYS ? Math.round(val.reduce(function (a, x) { return a + num(x.steps); }, 0) / val.length) : null;
    return { src: o.hc ? 'hc' : 'qolda', steps: avg, ex: ex, valid: val.length, gaps: gaps, days: days.length, few: avg == null };
  }
  function exDay(ex, n, kg, MET) { if (!ex || !MET[ex.t]) return 0; return num(n) * num(ex.min) / 60 * (MET[ex.t] - 1) * num(kg) / 7 * 0.7; }          // = kalkifit-core rejaEx (kunlik o'rtacha, ×0,7)
  /* haftaning farqi: s — aytilgan, w — hafta(), c = { bmr, kg, credited (qadam krediti yoqilgan), MET } → { rs, re, kcal (+: me'yor ortiq hisoblangan, −: kam), trig, dir } */
  function farq(s, w, c) {
    var kcal = 0, rs = null, re = null, bmr = num(c.bmr);
    if (w.steps != null && s.steps > 0) { rs = w.steps / s.steps - 1;
      if (rs <= -O.REL) kcal += Math.max(0, bmr * (s.k - palOf(w.steps)));
      else if (rs >= O.REL && !c.credited) kcal -= Math.max(0, bmr * (palOf(w.steps) - s.k)); }
    if (s.ex && w.ex != null) { re = w.ex / s.ex.n - 1;
      if (re <= -O.REL) kcal += exDay(s.ex, s.ex.n, c.kg, c.MET) - exDay(s.ex, w.ex, c.kg, c.MET);
      else if (re >= O.REL) kcal -= exDay(s.ex, w.ex, c.kg, c.MET) - exDay(s.ex, s.ex.n, c.kg, c.MET); }
    kcal = Math.round(kcal); var dir = kcal >= O.MIN_KCAL ? 'down' : kcal <= -O.MIN_KCAL ? 'up' : null;
    var trig = !!dir && ((rs != null && Math.abs(rs) >= O.REL) || (re != null && Math.abs(re) >= O.REL));
    return { rs: rs, re: re, kcal: kcal, dir: trig ? dir : null, trig: trig };
  }
  /* adaptiv me'yor uchun ma'lumot yetarlimi: rows — oxirgi 28 kun [{ full }], used — foydalanish kunlari, nW — shu davrdagi vazn yozuvlari */
  function adaptTayyor(rows, used, nW) { rows = rows || []; return used >= O.AD_DAYS && rows.length >= O.AD_DAYS && rows.filter(function (r) { return r.full; }).length >= rows.length * O.AD_FULL && nW >= O.AD_W; }
  function r10(x) { return Math.round(x / 10) * 10; }
  /* taklif: s — aytilgan, w1 (oldingi hafta), w2 (oxirgi tugagan hafta) — hafta(); c = { bmr, kg, credited, MET, limit, floor, keepOnly, adapt, reja: { def, remKg } | null, last (oxirgi o'zgarish sanasidan kunlar) }
     → { tur: 'savol' | 'kam' | 'bitta' | 'yoq' | 'taklif', ... } */
  function taklif(s, w1, w2, c) {
    if (w2.src === 'yoq') return { tur: 'savol', w2: w2 };
    var f2 = farq(s, w2, c), f1 = w1 ? farq(s, w1, c) : { dir: null }, gaps = (w1 ? w1.gaps : 0) + w2.gaps;
    if (w2.few && !(s.ex && w2.ex != null && f2.trig)) return { tur: 'kam', w2: w2, gaps: gaps };          // haftada < 4 ishonchli kun — xulosa yo'q
    if (!f2.dir) return { tur: 'yoq', w2: w2, f2: f2, gaps: gaps };
    if (f1.dir !== f2.dir) return { tur: 'bitta', w2: w2, f2: f2, gaps: gaps };          // bitta hafta — taklif YO'Q
    var X = r10(Math.abs(f1.kcal + f2.kcal) / 2), dir = f2.dir, out = { tur: 'taklif', dir: dir, x: X, w1: w1, w2: w2, f1: f1, f2: f2, gaps: gaps, explain: !!c.adapt };
    var room = Math.max(0, num(c.limit) - num(c.floor));
    if (c.adapt) out.a = 0;          // adaptiv me'yor asosiy manba — alohida ayirilmaydi/qo'shilmaydi
    else if (c.last != null && c.last < O.COOL) out.a = 0, out.cool = true;
    else if (dir === 'down') { out.a = c.keepOnly ? 0 : r10(Math.min(O.STEP_MAX, X, room)); out.keep = !!c.keepOnly; out.floorHit = !c.keepOnly && room < Math.min(O.STEP_MAX, X); }
    else out.a = r10(Math.min(O.STEP_MAX, X));
    /* ikkinchi yo'l — faollikni qaytarish: qadam (100 qadam ≈ 1 daqiqa) va/yoki mashg'ulot */
    if (dir === 'down') {
      var aw = [w1, w2].filter(function (w) { return w && w.steps != null; }), avg = aw.length ? aw.reduce(function (a, w) { return a + w.steps; }, 0) / aw.length : null;
      if (avg != null && avg < s.steps * (1 - O.REL)) { out.avg = Math.round(avg / 100) * 100; out.q = Math.max(500, Math.round((s.steps - avg) / 500) * 500); out.m = Math.round(out.q / O.SPM / 5) * 5; }
      if (s.ex && w2.ex != null && w2.ex < s.ex.n * (1 - O.REL)) { out.exA = s.ex.n; out.exH = Math.round(((w1 && w1.ex != null ? w1.ex : w2.ex) + w2.ex) / 2 * 10) / 10; }
    } else { var bw = [w1, w2].filter(function (w) { return w && w.steps != null; }); if (bw.length) out.avg = Math.round(bw.reduce(function (a, w) { return a + w.steps; }, 0) / bw.length / 100) * 100; if (s.ex && w2.ex != null) { out.exA = s.ex.n; out.exH = Math.round(((w1 && w1.ex != null ? w1.ex : w2.ex) + w2.ex) / 2 * 10) / 10; } }
    /* maqsad muddatiga ta'sir (faqat ozish rejasi): qolgan kkal / kunlik defitsit */
    var rj = c.reja; if (rj && num(rj.def) > 0 && num(rj.remKg) > 0) { var K = num(rj.remKg) * O.KCAL_KG, d = num(rj.def), sg = dir === 'down' ? -1 : 1;
      out.kun = { reja: Math.round(K / d), hozir: d + sg * X > 0 ? Math.round(K / (d + sg * X)) : null, a: out.a > 0 ? (d + sg * X - sg * out.a > 0 ? Math.round(K / (d + sg * X - sg * out.a)) : null) : null }; }
    return out;
  }
  return { O: O, PAL: PAL, palOf: palOf, aytilgan: aytilgan, hafta: hafta, farq: farq, taklif: taklif, adaptTayyor: adaptTayyor, exDay: exDay };
});

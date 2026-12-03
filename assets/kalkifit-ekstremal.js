/* kalki.uz — KalkiFit: EKSTREMAL HOLATLAR (v120). Kaloriya me'yorda bo'lsa ham tarkib keskin buzilganini ushlaydi: «1800 kkal — hammasi chips».
 * Sof funksiyalar (brauzer: window.KalkiEkstremal, node: require). Ostonalar va manbalar: docs/ekstremal.md (WHO, IOM DRI, DGA 2020–2025, Hall 2019).
 *
 * Signallar (id → ostona):
 *   bosh   — «bo'sh kaloriya» (shirinlik, chips/snek, shirin ichimlik, fastfud, alkogol) ≥ 40 % kunlik kkal va ≥ 400 kkal (to'liq kun); ≥ 60 % — kuchli.
 *            Kun hali tugamagan: ≥ 50 % va ≥ max(500, 30 % reja) — faqat «hozircha yozilgani» haqida.
 *   oqsil  — < 60 % maqsad va < 0,8 g/kg (RDA), to'liq kun; < 40 % — kuchli. Kun tugamagan: faqat qolgan kaloriya ichida 60 % ga yetib bo'lmasa (0,2 g oqsil / kkal — eng yog'siz oqsil).
 *   shakar — qo'shilgan (erkin) shakar ≥ 15 % reja kaloriyasi (WHO < 10 %); ≥ 20 % — kuchli. Reja bo'yicha hisob — ertalab yolg'on signal bermaydi (faqat haqiqatan oshganda).
 *   yog    — 3+ kun KETMA-KET (to'liq kunlar) yog' > 40 % energiya (AMDR 20–35 %) yoki qovurilgan + fastfud ≥ 50 % kkal; 5+ kun — kuchli.
 *   tola   — kletchatka < 40 % me'yor (14 g/1000 kkal, ≥ 25 g), to'liq kun, kkal ≥ 70 % reja, ma'lumot yarmidan ko'p taomda bor; < 25 % — kuchli.
 * Takror: shu signal 3 kun ketma-ket (bugun ham) — `seriya` ≥ 3 → jiddiyroq ohang (ilova: `_3` kalitlari). Kuniga har tur 1 marta (ilova holati). */
(function (root, factory) { var api = factory(root.KalkiToifa || (typeof require === 'function' ? require('./kalkifit-toifa.js') : null)); if (typeof module === 'object' && module.exports) module.exports = api; else root.KalkiEkstremal = api; })(typeof self !== 'undefined' ? self : this, function (TF) {
  'use strict';
  function num(x) { var n = Number(x); return isFinite(n) ? n : 0; }
  var O = {
    BOSH_SH: 0.40, BOSH_SH2: 0.60, BOSH_MIN: 400, BOSH_PART_SH: 0.50, BOSH_PART_MIN: 500, BOSH_PART_LIM: 0.30,
    P_LOW: 0.60, P_LOW2: 0.40, P_RDA: 0.8, P_PER_KCAL: 0.2,
    SUG_WHO: 0.10, SUG_SH: 0.15, SUG_SH2: 0.20,
    FAT_SH: 0.40, FRY_SH: 0.50, FAT_STREAK: 3, FAT_STREAK2: 5,
    FB_LOW: 0.40, FB_LOW2: 0.25, FB_KCAL: 0.70,
    FULL_N: 2, FULL_KCAL: 0.50, LATE_H: 21
  };
  var ORDER = ['bosh', 'oqsil', 'shakar', 'yog', 'tola'];
  /* x = { d, today, hour, closed, lim, gp, kg, fbGoal, items: [{ name, kcal, p, f, c, tf, shg, fb }] } → kunlik statistika */
  function kun(x) {
    x = x || {}; var it = x.items || [], s = { d: x.d, n: it.length, kcal: 0, p: 0, f: 0, c: 0, by: {}, bosh: 0, shg: 0, fb: 0, fbUnk: 0, fry: 0, unk: 0 };
    it.forEach(function (e) {
      var k = num(e.kcal), tf = e.tf || ''; s.kcal += k; s.p += num(e.p); s.f += num(e.f); s.c += num(e.c);
      s.by[tf || '-'] = (s.by[tf || '-'] || 0) + k; if (!tf) s.unk += k;
      if (TF && TF.bosh(tf)) s.bosh += k; if (tf === 'qovurilgan' || tf === 'fastfud') s.fry += k;
      s.shg += num(e.shg); if (e.fb == null) s.fbUnk++; else s.fb += num(e.fb);
    });
    var lim = num(x.lim), lateOrClosed = !x.today || x.closed || num(x.hour) >= O.LATE_H;
    s.lim = lim; s.full = s.n >= O.FULL_N && lim > 0 && s.kcal >= lim * O.FULL_KCAL && lateOrClosed;          // «butun kun» haqida faqat shunda gapiriladi
    s.part = !s.full;
    s.fatSh = s.kcal > 0 ? s.f * 9 / s.kcal : 0; s.fryShare = s.kcal > 0 ? s.fry / s.kcal : 0; s.boshSh = s.kcal > 0 ? s.bosh / s.kcal : 0;
    s.top = Object.keys(s.by).filter(function (k) { return k !== '-' && TF && TF.bosh(k); }).sort(function (a, b) { return s.by[b] - s.by[a]; });
    return s;
  }
  function r0(v) { return Math.round(v); }
  /* bitta kun signallari (trendsiz): s — kun(), x — kirish */
  function kunSignal(s, x) {
    var out = [], lim = num(x.lim), gp = num(x.gp), kg = num(x.kg), fbGoal = num(x.fbGoal);
    if (!s.n) return out;
    /* bo'sh kaloriya */
    if (s.full && s.boshSh >= O.BOSH_SH && s.bosh >= O.BOSH_MIN) out.push({ id: 'bosh', sev: s.boshSh >= O.BOSH_SH2 ? 2 : 1, part: false, data: { k: r0(s.kcal), b: r0(s.bosh), sh: r0(s.boshSh * 100), top: s.top.slice(0, 2) } });
    else if (!s.full && s.boshSh >= O.BOSH_PART_SH && s.bosh >= Math.max(O.BOSH_PART_MIN, lim * O.BOSH_PART_LIM)) out.push({ id: 'bosh', sev: s.boshSh >= O.BOSH_SH2 ? 2 : 1, part: true, data: { k: r0(s.kcal), b: r0(s.bosh), sh: r0(s.boshSh * 100), top: s.top.slice(0, 2) } });
    /* oqsil */
    if (gp > 0) {
      var low = gp * O.P_LOW, rda = kg > 0 ? kg * O.P_RDA : Infinity, line = Math.min(low, rda), left = Math.max(0, lim - s.kcal);
      var ok = s.full ? s.p < line : (s.kcal >= lim * 0.5 && line - s.p > left * O.P_PER_KCAL);          // kun tugamagan: qolgan kaloriyada ham yetib bo'lmaydi
      if (ok) out.push({ id: 'oqsil', sev: s.p < gp * O.P_LOW2 ? 2 : 1, part: !s.full, data: { p: r0(s.p), pg: r0(gp), gap: r0(gp - s.p), k: r0(s.kcal) } });
    }
    /* qo'shilgan shakar — reja kaloriyasiga nisbatan (monoton: ertalab oshmagan bo'lsa signal yo'q) */
    if (lim > 0) { var whoG = lim * O.SUG_WHO / 4, base = Math.max(s.kcal, lim); if (s.shg * 4 >= lim * O.SUG_SH) out.push({ id: 'shakar', sev: s.shg * 4 >= base * O.SUG_SH2 ? 2 : 1, part: !s.full, data: { g: r0(s.shg), lim: r0(whoG), sh: r0(s.shg * 4 / Math.max(1, s.kcal) * 100) } }); }
    /* kletchatka */
    if (s.full && fbGoal > 0 && s.fbUnk * 2 <= s.n && s.kcal >= lim * O.FB_KCAL && s.fb < fbGoal * O.FB_LOW) out.push({ id: 'tola', sev: s.fb < fbGoal * O.FB_LOW2 ? 2 : 1, part: false, data: { fb: Math.round(s.fb), fg: r0(fbGoal), gap: r0(fbGoal - s.fb) } });
    return out;
  }
  function fatDay(s) { return s.full && (s.fatSh > O.FAT_SH || s.fryShare >= O.FRY_SH); }
  /* days — eski → yangi tartibda, oxirgisi = bugun ({ s: kun(), x }) → { list: signallar (ORDER tartibida), stat } ; har signalga seriya (ketma-ket kunlar) */
  function tahlil(days) {
    days = days || []; if (!days.length) return { list: [], stat: null };
    var D = days.map(function (o) { return { s: o.s || kun(o.x), x: o.x }; }), last = D[D.length - 1], sig = kunSignal(last.s, last.x);
    var past = D.slice(0, -1).map(function (o) { return kunSignal(o.s, o.x).map(function (z) { return z.id; }); });
    sig.forEach(function (z) { var n = 1; for (var i = past.length - 1; i >= 0; i--) { if (!D[i].s.full || past[i].indexOf(z.id) < 0) break; n++; } z.seriya = n; });
    /* yog' — faqat trend: oxirgi to'liq kunlar ketma-ketligi (bugun to'liq bo'lmasa — kechagacha) */
    var streak = 0, sh = 0, from = last.s.full ? D.length - 1 : D.length - 2;
    for (var j = from; j >= 0; j--) { if (!fatDay(D[j].s)) break; streak++; sh += D[j].s.fatSh; }
    if (streak >= O.FAT_STREAK) sig.push({ id: 'yog', sev: streak >= O.FAT_STREAK2 ? 2 : 1, part: false, seriya: streak, data: { n: streak, sh: r0(sh / streak * 100) } });
    sig.sort(function (a, b) { return ORDER.indexOf(a.id) - ORDER.indexOf(b.id); });
    return { list: sig, stat: last.s };
  }
  /* haftalik: eng ko'p kkal bergan toifalar (kunlar ro'yxati — kun() natijalari) → [{ tf, kcal, sh }] + toifasiz ulushi */
  function toifalar(stats) {
    var by = {}, tot = 0; (stats || []).forEach(function (s) { Object.keys(s.by || {}).forEach(function (k) { by[k] = (by[k] || 0) + s.by[k]; tot += s.by[k]; }); });
    var list = Object.keys(by).filter(function (k) { return k !== '-' && by[k] > 0; }).sort(function (a, b) { return by[b] - by[a]; }).map(function (k) { return { tf: k, kcal: r0(by[k]), sh: tot ? by[k] / tot : 0, bosh: !!(TF && TF.bosh(k)) }; });
    var bosh = list.reduce(function (a, z) { return a + (z.bosh ? z.kcal : 0); }, 0);
    return { list: list, tot: r0(tot), unk: tot ? (by['-'] || 0) / tot : 0, boshSh: tot ? bosh / tot : 0 };
  }
  /* yozuvdan element: e — kundalik yozuvi, f — bazadagi taom (yoki null), nm — nomi, fb — kletchatka (g yoki null) */
  function item(e, f, nm, fb) {
    var tf = f && f.tf ? f.tf : (TF ? TF.ofName(nm || '') : ''), g = num(e.g), k100 = f ? num(f.k) : 0, grams = g > 0 ? g : (k100 > 0 ? num(e.kcal) / k100 * 100 : 0);
    var sh100 = f && f.sh != null ? num(f.sh) : (TF && tf ? TF.shakar({ i: '', n: nm, r: nm, c: grams > 0 ? num(e.c) / grams * 100 : 0 }, tf) : 0);
    return { name: nm, kcal: num(e.kcal), p: num(e.p), f: num(e.f), c: num(e.c), tf: tf, shg: sh100 * grams / 100, fb: fb };
  }
  return { O: O, ORDER: ORDER, kun: kun, kunSignal: kunSignal, tahlil: tahlil, toifalar: toifalar, item: item, fatDay: fatDay };
});

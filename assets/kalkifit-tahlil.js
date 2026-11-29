/* KalkiFit — Tahlil v114 (bayroq ostida: ?tahlil=a | ?tahlil=b). 3 blok: HAFTAM · TARKIB · YO'LIM.
 * Sof funksiyalar (model — testlanadi: tools/test-grafik.js) + yengil SVG/HTML (kutubxonasiz).
 *  a — «yumshoq halqalar» (ring/radial), b — «kapsulalar va to'lqin» (pill/wave).
 *  Holat chegaralari — KalkiGrafik.holat (bitta manba): ±10 % me'yorda, −10 % dan kam — «kam», +10 % dan ko'p — «ko'p», minimumdan kam — «juda kam».
 *  Rang-ko'r: sifat — rang + shakl (80+ doira, 50–79 kvadrat, < 50 uchburchak); ortiqcha — tashqi yoy/qalpoq + «+»; tugamagan kun — punktir.
 *  Matnlar ilovadan (o.t(kalit, parametr)). */
(function (root, factory) { var api = factory(); if (typeof module === 'object' && module.exports) module.exports = api; else root.KalkiTahlil = api; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function num(x) { var n = Number(x); return isFinite(n) ? n : 0; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function f1(x) { return (Math.round(x * 10) / 10).toString(); }
  function NEAR() { return 0.10; }

  /* ---------- model ---------- */
  function qlv(q) { return q == null ? 'n' : q >= 80 ? 'h' : q >= 50 ? 'm' : 'l'; }
  /* days: [{d, kcal, lim, floor, n, complete, q, fut}] (7 ta, dushanba…yakshanba); o: { holat, today, score } */
  function hafta(days, o) {
    o = o || {}; var H = o.holat, out = { days: [], okN: 0, loN: 0, hiN: 0, kamN: 0, logged: 0, full: 0, score: o.score == null ? null : Math.round(num(o.score)) };
    (days || []).forEach(function (x, i) {
      var fut = !!x.fut || (o.today && x.d > o.today), n = num(x.n), lim = num(x.lim), kcal = num(x.kcal), done = !!x.complete && n > 0;
      var st = fut ? 'fut' : !(n > 0) ? 'none' : H ? H({ n: n, kcal: kcal, lim: lim, floor: num(x.floor), complete: done }) : 'part';
      var q = done && x.q != null ? Math.round(num(x.q)) : null;
      if (n > 0 && !fut) out.logged++; if (done) out.full++;
      if (st === 'ok') out.okN++; else if (st === 'lo') out.loN++; else if (st === 'hi') out.hiN++; else if (st === 'kam') out.kamN++;
      out.days.push({ i: i, d: x.d, kcal: Math.round(kcal), lim: Math.round(lim), fill: lim > 0 ? kcal / lim : 0, st: st, q: q, ql: qlv(q), qp: n > 0 && !done && !fut, fut: fut, today: x.d === o.today, n: n, lbl: x.lbl || '' });
    });
    return out;
  }
  /* bitta jumla — holatlardan (matn grafikka zid bo'lolmaydi: o'sha sanoqlar) */
  function jumla(m, o) {
    o = o || {}; if (m.full < 2) return { k: 'ta_s_few', d: { n: Math.max(1, 2 - m.full) } };
    var t = m.okN + m.loN + m.hiN + m.kamN;
    if (o.qDown) return { k: 'ta_s_qdown', d: {} };
    if (m.okN >= Math.ceil(t * 0.7)) return { k: m.score != null && m.score >= 80 ? 'ta_s_star' : 'ta_s_ok', d: { n: m.okN, t: t } };
    if (m.kamN + m.loN > m.hiN) return { k: m.kamN ? 'ta_s_kam' : 'ta_s_lo', d: { n: m.kamN + m.loN, t: t } };
    return { k: 'ta_s_hi', d: { n: m.hiN, t: t } };
  }
  /* tarkib: o'rtacha gramm / me'yor → foiz va holat (oqsil, kletchatka — pastki chegara; yog' — yuqori; uglevod — ±) */
  function tarkib(a, g) {
    var row = function (k, v, goal) {
      var pct = goal > 0 ? Math.round(v / goal * 100) : 0, st = 'ok';
      if (k === 'p' || k === 'b') st = pct < 90 ? 'kam' : 'ok';
      else if (k === 'f') st = pct > 115 ? 'kop' : pct < 60 ? 'kam' : 'ok';
      else st = pct > 120 ? 'kop' : pct < 70 ? 'kam' : 'ok';
      return { k: k, v: Math.round(v), g: Math.round(goal), pct: pct, st: st };
    };
    return [row('p', num(a.p), num(g.p)), row('f', num(a.f), num(g.f)), row('c', num(a.c), num(g.c)), row('b', num(a.b), num(g.b))];
  }
  /* bitta tavsiya: eng muhim kamchilik (oqsil > kletchatka > yog' ko'p > uglevod) */
  function tavsiya(rows) {
    var by = {}; rows.forEach(function (r) { by[r.k] = r; });
    if (by.p && by.p.st === 'kam') return { k: 'p', need: Math.max(5, by.p.g - by.p.v) };
    if (by.b && by.b.st === 'kam') return { k: 'b', need: Math.max(3, by.b.g - by.b.v) };
    if (by.f && by.f.st === 'kop') return { k: 'f', need: Math.max(5, by.f.v - by.f.g) };
    if (by.c && by.c.st === 'kam') return { k: 'c', need: Math.max(10, by.c.g - by.c.v) };
    return { k: 'ok', need: 0 };
  }
  /* kun tafsiloti: eng yaxshi (oqsil+kletchatka zichligi) va eng og'ir (kkal) taom */
  function kunTaom(items) {
    var L = (items || []).filter(function (x) { return num(x.kcal) > 0; }); if (!L.length) return { best: null, heavy: null };
    var heavy = L.reduce(function (a, b) { return num(b.kcal) > num(a.kcal) ? b : a; });
    var sc = function (x) { return (num(x.p) * 4 + num(x.b) * 10) / Math.max(30, num(x.kcal)); };
    var best = L.reduce(function (a, b) { return sc(b) > sc(a) ? b : a; }); if (best === heavy && L.length > 1) { var r = L.filter(function (x) { return x !== heavy; }); best = r.reduce(function (a, b) { return sc(b) > sc(a) ? b : a; }); }
    return { best: L.length > 1 ? best : null, heavy: heavy };
  }

  /* ---------- SVG bo'laklari ---------- */
  function mark(ql, cx, cy, s) {          // sifat shakli (rang-ko'r uchun)
    s = s || 1; if (ql === 'h') return '<circle class="ta-mk" cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + f1(3.2 * s) + '"/>';
    if (ql === 'm') return '<rect class="ta-mk" x="' + f1(cx - 2.9 * s) + '" y="' + f1(cy - 2.9 * s) + '" width="' + f1(5.8 * s) + '" height="' + f1(5.8 * s) + '" rx="1"/>';
    if (ql === 'l') return '<path class="ta-mk" d="M' + f1(cx) + ' ' + f1(cy - 3.6 * s) + 'l' + f1(3.4 * s) + ' ' + f1(6 * s) + 'h' + f1(-6.8 * s) + 'z"/>';
    return '';
  }
  function dayAria(x, o) { var t = o.t; return x.fut ? (x.lbl + ': ' + t('ta_fut')) : !x.n ? (x.lbl + ': ' + t('ta_none')) : (x.lbl + ': ' + x.kcal + ' / ' + x.lim + ' ' + t('kcal') + ', ' + t('ta_st_' + x.st) + (x.q != null ? ', ' + t('ta_q') + ' ' + x.q : x.qp ? ', ' + t('ta_qp') : '')); }
  /* a: kun halqasi */
  function ringA(x, o) {
    var p = Math.max(0, Math.min(1, x.fill)) * 100, ov = x.st === 'hi' ? Math.min(45, (x.fill - 1) * 100) : 0, cls = 'ta-day ta-' + x.st + ' q' + x.ql + (x.today ? ' td' : '') + (x.qp ? ' qp' : '');
    var s = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="ta-tr" cx="24" cy="24" r="18" pathLength="100"/>';
    if (x.n > 0 && !x.fut) s += '<circle class="ta-arc" cx="24" cy="24" r="18" pathLength="100" transform="rotate(-90 24 24)" style="--v:' + f1(p) + ';--j:' + x.i + '"/>';
    if (ov > 0) s += '<circle class="ta-ov" cx="24" cy="24" r="22.5" pathLength="100" transform="rotate(-90 24 24)" style="--v:' + f1(ov) + ';--j:' + x.i + '"/>';
    s += mark(x.ql, 24, 24) + (x.qp ? '<circle class="ta-qp" cx="24" cy="24" r="3.4"/>' : '') + '</svg>';
    return '<button type="button" class="' + cls + ' ta-tap" data-act="taday" data-d="' + esc(x.d) + '"' + (x.fut ? ' disabled' : '') + ' aria-label="' + esc(dayAria(x, o)) + '">' + s + '<small>' + esc(x.lbl) + '</small></button>';
  }
  /* b: kun kapsulasi (pastdan to'ladi, tepasida to'lqin) */
  function capsB(x, o) {
    var id = (o.id || 'tb') + x.i, f = Math.max(0, Math.min(1, x.fill)), H = 100, h = f * (H - 8), y = H - 4 - h, cls = 'ta-day ta-' + x.st + ' q' + x.ql + (x.today ? ' td' : '') + (x.qp ? ' qp' : '');
    var s = '<svg viewBox="0 0 32 112" aria-hidden="true"><defs><clipPath id="' + id + '"><rect x="4" y="4" width="24" height="' + (H - 8) + '" rx="12"/></clipPath></defs><rect class="ta-tr" x="4" y="4" width="24" height="' + (H - 8) + '" rx="12"/>';
    if (x.n > 0 && !x.fut) s += '<g clip-path="url(#' + id + ')"><g class="ta-lq" style="--j:' + x.i + '"><path class="ta-wv" d="M-24 ' + f1(y) + 'q6 -3.2 12 0t12 0t12 0t12 0t12 0t12 0V' + H + 'H-24z"/></g></g>';
    if (x.st === 'hi') s += '<circle class="ta-ov" cx="16" cy="4" r="4"/><path class="ta-ovp" d="M14 4h4M16 2v4"/>';
    s += mark(x.ql, 16, H - 14) + (x.qp ? '<circle class="ta-qp" cx="16" cy="' + (H - 14) + '" r="3.4"/>' : '') + '</svg>';
    return '<button type="button" class="' + cls + ' ta-tap" data-act="taday" data-d="' + esc(x.d) + '"' + (x.fut ? ' disabled' : '') + ' aria-label="' + esc(dayAria(x, o)) + '">' + s + '<small>' + esc(x.lbl) + '</small></button>';
  }
  /* haftalik sifat bali: a — katta halqa, b — to'lqinli kapsula */
  function scoreA(m, o) {
    var v = m.score == null ? 0 : m.score, ql = qlv(m.score);
    return '<div class="ta-sc q' + ql + '"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="' + o.id + 'g" x1="0" y1="0" x2="1" y2="1"><stop class="s1" offset="0"/><stop class="s2" offset="1"/></linearGradient></defs><circle class="ta-tr" cx="50" cy="50" r="42" pathLength="100"/>'
      + (m.score == null ? '' : '<circle class="ta-sarc" cx="50" cy="50" r="42" pathLength="100" transform="rotate(-90 50 50)" style="stroke:url(#' + o.id + 'g);--v:' + v + '"/>') + '</svg>'
      + '<span class="ta-scn"><b data-cnt="' + (m.score == null ? '' : v) + '">' + (m.score == null ? '—' : v) + '</b><small>' + esc(o.t('ta_q')) + '</small></span></div>';
  }
  function scoreB(m, o) {
    var v = m.score == null ? 0 : m.score, ql = qlv(m.score), y = 56 - 52 * v / 100;
    return '<div class="ta-sc q' + ql + '"><span class="ta-scn"><b data-cnt="' + (m.score == null ? '' : v) + '">' + (m.score == null ? '—' : v) + '</b><small>' + esc(o.t('ta_q')) + '</small></span>'
      + '<svg viewBox="0 0 64 60" aria-hidden="true"><defs><clipPath id="' + o.id + 'c"><rect x="2" y="2" width="60" height="56" rx="28"/></clipPath><linearGradient id="' + o.id + 'g" x1="0" y1="1" x2="0" y2="0"><stop class="s1" offset="0"/><stop class="s2" offset="1"/></linearGradient></defs><rect class="ta-tr" x="2" y="2" width="60" height="56" rx="28"/>'
      + (m.score == null ? '' : '<g clip-path="url(#' + o.id + 'c)"><g class="ta-lq"><path class="ta-wv ta-wvs" style="fill:url(#' + o.id + 'g)" d="M-64 ' + f1(y) + 'q8 -4 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0V60H-64z"/></g></g>') + '</svg></div>';
  }
  /* bitta hafta sahifasi */
  function page(m, o) {
    var v = o.v === 'b' ? 'b' : 'a', j = o.jumla, goal = m.score != null && m.score >= 80 && m.okN >= 5;
    return '<div class="ta-pg' + (goal ? ' ta-goal' : '') + '" data-w="' + esc(o.w) + '"><div class="ta-top">' + (v === 'a' ? scoreA(m, o) : scoreB(m, o)) + '<div class="ta-tx"><span class="ta-wk">' + esc(o.wl) + '</span><b class="ta-j">' + esc(j) + '</b><span class="ta-cnt">' + esc(o.t('ta_okN', { n: m.okN, t: m.okN + m.loN + m.hiN + m.kamN })) + '</span></div></div>'
      + '<div class="ta-days">' + m.days.map(function (x) { return v === 'a' ? ringA(x, o) : capsB(x, o); }).join('') + '</div></div>';
  }
  /* 30 kun — kalendar (a: doiralar, b: kapsulalar); daraja: 0 yozilmagan · 1 yozilgan · 2 me'yorda · 3 me'yorda + sifat 70+ */
  function kalendar(cells, o) {
    var t = o.t, h = '<div class="ta-cal" role="img" aria-label="' + esc(t('ta_calA')) + '">';
    (o.wd || []).forEach(function (w) { h += '<span class="ta-cwd" aria-hidden="true">' + esc(w) + '</span>'; });
    cells.forEach(function (c, i) { h += '<button type="button" class="ta-c ' + (c.fut ? 'lvf' : 'lv' + c.lv) + (c.today ? ' td' : '') + ' ta-tap" data-act="taday" data-d="' + esc(c.d) + '" style="--j:' + i + '"' + (c.fut ? ' disabled tabindex="-1"' : '') + ' aria-label="' + esc(c.al || '') + '"></button>'; });
    return h + '</div><div class="ta-clg" aria-hidden="true">' + [0, 1, 2, 3].map(function (l) { return '<span><i class="ta-c lv' + l + '"></i>' + esc(t('ta_lv' + l)) + '</span>'; }).join('') + '</div>';
  }
  var ST = { ok: '✓', kam: '↓', kop: '↑' };          // holat belgisi (rang-ko'r uchun: rangsiz ham o'qiladi)
  /* tarkib: a — 4 radial, b — 4 kapsula */
  function tarkibHtml(rows, o) {
    var t = o.t, v = o.v === 'b' ? 'b' : 'a';
    return '<div class="ta-mx ta-mx' + v + '">' + rows.map(function (r, i) {
      var p = Math.max(0, Math.min(150, r.pct)), lbl = t('ta_m_' + r.k), al = lbl + ': ' + r.pct + ' % (' + r.v + ' / ' + r.g + ' ' + t('gram') + '), ' + t('ta_mst_' + r.st);
      if (v === 'a') return '<div class="ta-m ta-' + r.st + '" role="img" aria-label="' + esc(al) + '" style="--i:' + i + '"><span class="ta-mr"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="ta-tr" cx="32" cy="32" r="26" pathLength="100"/><circle class="ta-marc m' + r.k + '" cx="32" cy="32" r="26" pathLength="100" transform="rotate(-90 32 32)" style="--v:' + f1(Math.min(100, p)) + ';--j:' + i + '"/>' + (p > 100 ? '<circle class="ta-mov" cx="32" cy="32" r="30.5" pathLength="100" transform="rotate(-90 32 32)" style="--v:' + f1(p - 100) + ';--j:' + i + '"/>' : '') + '</svg><b data-cnt="' + r.pct + '">' + r.pct + '<small>%</small></b></span><span class="ta-ml">' + esc(lbl) + '<span class="ta-ms" aria-hidden="true">' + ST[r.st] + '</span></span><small>' + r.v + ' / ' + r.g + ' ' + esc(t('gram')) + '</small></div>';
      return '<div class="ta-m ta-' + r.st + '" role="img" aria-label="' + esc(al) + '" style="--i:' + i + '"><span class="ta-ml">' + esc(lbl) + '<span class="ta-ms" aria-hidden="true">' + ST[r.st] + '</span></span><span class="ta-pl m' + r.k + '"><i style="--w:' + f1(p / 150) + ';--j:' + i + '"></i><em style="--x:' + f1(100 / 150) + '"></em></span><b data-cnt="' + r.pct + '">' + r.pct + '<small>%</small></b></div>';
    }).join('') + '</div>';
  }
  /* vazn uchquni: nuqtalar → silliq chiziq + yumshoq maydon */
  function spark(pts, o) {
    if (!pts || pts.length < 2) return ''; var W = 160, H = 48, mn = Infinity, mx = -Infinity; pts.forEach(function (p) { mn = Math.min(mn, p[1]); mx = Math.max(mx, p[1]); }); if (mx - mn < 0.6) { var c = (mx + mn) / 2; mn = c - 0.3; mx = c + 0.3; }
    var x0 = pts[0][0], x1 = pts[pts.length - 1][0], X = function (x) { return 4 + (W - 8) * (x - x0) / Math.max(1, x1 - x0); }, Y = function (y) { return 6 + (H - 12) * (1 - (y - mn) / (mx - mn)); };
    var P = pts.map(function (p) { return [X(p[0]), Y(p[1])]; }), d = 'M' + P.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L'), last = P[P.length - 1];
    return '<svg class="ta-sp" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' + o.id + 'a" x1="0" y1="0" x2="0" y2="1"><stop class="s1" offset="0"/><stop class="s2" offset="1"/></linearGradient></defs><path class="ta-spa" style="fill:url(#' + o.id + 'a)" d="' + d + 'L' + f1(last[0]) + ' ' + H + 'L' + f1(P[0][0]) + ' ' + H + 'Z"/><path class="ta-spl" pathLength="1" d="' + d + '"/><circle class="ta-spd" cx="' + f1(last[0]) + '" cy="' + f1(last[1]) + '" r="3.5"/></svg>';
  }
  return { hafta: hafta, jumla: jumla, tarkib: tarkib, tavsiya: tavsiya, kunTaom: kunTaom, qlv: qlv, page: page, ringA: ringA, capsB: capsB, kalendar: kalendar, tarkibHtml: tarkibHtml, spark: spark, NEAR: NEAR };
});

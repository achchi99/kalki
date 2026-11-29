/* kalki.uz — KalkiFit «TAHLIL GRAFIKLARI» va «HAFTALIK BYUDJET» (v112, ?yangi=1 bayrog'i ostida). Sof funksiyalar + yengil SVG (kutubxonasiz).
 * Brauzer: window.KalkiGrafik, node: require. Matnlar chaqiruvchidan (o.t(key, data)) — bu faylda foydalanuvchiga ko'rinadigan matn YO'Q.
 *
 * HAFTALIK BYUDJET (byudjet()):
 *   hafta = dushanba…yakshanba; byudjet B = Σ kunlik reja (o'tgan kunlar — o'z rejasi, kelgusi kunlar — bugungi reja bilan taxmin);
 *   kun farqi Δ = yeyilgan − reja, FAQAT yozilgan kunlar (bugun — yozilgan bo'lsa; o'tgan kun — to'liq bo'lsa; qisman kun 0 deb olinadi, ma'lumot yetarli emas);
 *   xavfsiz minimumdan (floor) kam kun «tejam» bo'lib to'planmaydi: Δ = max(yeyilgan, floor) − reja (och qolish keyingi ortiqcha uchun «zaxira» emas);
 *   haftalik farq N = Σ Δ (dushanbadan bugungacha).
 *   N > 0 bo'lsa — tiklash rejasi: kunlik ko'pi bilan kesish cap = pastga10(min(15 % × reja, reja − floor)); kunlar k = min(7, max(3, ⌈N / cap⌉));
 *     kuniga per = min(cap, yuqoriga10(N / k)); qoplanmagan qoldiq rest = max(0, N − per × k) (uni quvmaymiz — matnda «qolgani muhim emas»);
 *     muqobil — piyoda: jami daqiqa = minutesToBurn(N) (5 ga yaxlit), kuniga = jami / k.
 *   cap ≤ 0 (reja allaqachon minimumda) — faqat piyoda varianti. Hech qachon reja − per < floor bo'lmaydi.
 * GRAFIK MA'LUMOTI (qatorlar): { d, kcal, lim, floor, n, complete, q (0–100|null), p, f, c, gp, gf, gc } → holat: ok (±10 %) | lo | hi | kam (< floor) | part | none. */
(function (root, factory) { var api = factory(); if (typeof module === 'object' && module.exports) module.exports = api; else root.KalkiGrafik = api; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function num(x) { var n = Number(x); return isFinite(n) ? n : 0; }
  function up10(x) { return Math.ceil(x / 10 - 1e-9) * 10; }
  function dn10(x) { return Math.floor(x / 10 + 1e-9) * 10; }
  function r5(x) { return Math.max(5, Math.round(x / 5) * 5); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var CAP = 0.15, NEAR = 0.10, K_MIN = 3, K_MAX = 7;

  /* ---------- kun holati ---------- */
  function holat(r) {
    if (!r || !(num(r.n) > 0)) return 'none';
    var k = num(r.kcal), lim = num(r.lim);
    if (!r.complete) return 'part';
    if (num(r.floor) > 0 && k < r.floor) return 'kam';
    if (!(lim > 0)) return 'part';
    var x = k / lim; return Math.abs(x - 1) <= NEAR + 1e-9 ? 'ok' : (x < 1 ? 'lo' : 'hi');
  }

  /* ---------- haftalik byudjet ---------- */
  /* o = { days: [{d, lim, kcal, n, complete}] (dushanba…yakshanba, 7 ta), today, floor, burn: function(kcal) → daqiqa } */
  function byudjet(o) {
    o = o || {}; var days = (o.days || []).slice(0, 7), t = o.today, floor = num(o.floor), tl = 0, out = { B: 0, used: 0, sofar: 0, net: 0, todayD: 0, todayOver: 0, low: false, days: [], plan: null };
    days.forEach(function (x) { if (x.d === t) tl = num(x.lim); });
    days.forEach(function (x) {
      var fut = t && x.d > t, lim = fut ? (num(x.lim) || tl) : num(x.lim), k = num(x.kcal), logged = !fut && num(x.n) > 0, counts = logged && (x.d === t || x.complete), d = 0;
      if (counts && lim > 0) {          // kam yeyilgan kun «tejam» emas: −10 % dan pastdagi (va minimumdan kam) kun 0; me'yordagi kun ±10 % ichida; bugun (tugamagan) — faqat ortiqchasi
        d = k - lim; var tugagan = x.d !== t || x.complete;
        if (d < 0 && (!tugagan || k < lim * (1 - NEAR) - 1e-9 || (floor > 0 && k < floor))) d = 0;
      }
      out.B += lim; if (logged) out.used += k; if (counts) out.sofar += lim; out.net += d;
      if (x.d === t) { out.todayD = counts ? k - lim : 0; out.todayOver = Math.max(0, out.todayD); out.low = !!(x.complete && floor > 0 && k > 0 && k < floor); }
      out.days.push({ d: x.d, lim: lim, kcal: logged ? k : 0, fut: !!fut, today: x.d === t, counts: counts, delta: Math.round(d), st: fut ? 'fut' : holat({ n: x.n, kcal: k, lim: lim, floor: x.d === t && k < floor ? 0 : floor, complete: x.complete || x.d === t }) });          // bugun — yeyilganiga qarab rang (kun hali tugamagan: minimumdan kam deb belgilanmaydi)
    });
    out.B = Math.round(out.B); out.used = Math.round(out.used); out.sofar = Math.round(out.sofar); out.net = Math.round(out.net);
    var pl = tl || (days[0] && num(days[0].lim)) || 0;
    if (out.net > Math.max(0, pl * NEAR)) out.plan = reja(out.net, pl, floor, o.burn);          // me'yor chegarasidagi (±10 %) kichik farq uchun tiklash rejasi yo'q
    return out;
  }
  /* tiklash: N kkal ortiqcha → k kun × per kkal (cap bilan), muqobil piyoda daqiqalari */
  function reja(N, lim, floor, burn) {
    N = Math.max(0, Math.round(num(N))); lim = num(lim); floor = num(floor);
    var cap = Math.max(0, dn10(Math.min(lim * CAP, floor > 0 ? lim - floor : lim * CAP))), k, per;
    if (cap > 0) { k = Math.min(K_MAX, Math.max(K_MIN, Math.ceil(N / cap))); per = Math.min(cap, up10(N / k)); }
    else { k = K_MIN; per = 0; }
    var walk = burn ? r5(num(burn(N))) : 0;
    return { N: N, cap: cap, k: k, per: per, rest: Math.max(0, N - per * k), walk: walk, walkDay: walk ? r5(walk / k) : 0, min: lim - per };
  }

  /* ---------- yordamchi: silliq egri (monoton kubik, chiziq nuqtalardan oshib ketmaydi) ---------- */
  function egri(P) {
    var n = P.length; if (!n) return ''; if (n === 1) return 'M' + f1(P[0][0]) + ' ' + f1(P[0][1]);
    var dx = [], s = [], m = [], i;
    for (i = 0; i < n - 1; i++) { dx[i] = P[i + 1][0] - P[i][0]; s[i] = dx[i] ? (P[i + 1][1] - P[i][1]) / dx[i] : 0; }
    m[0] = s[0]; m[n - 1] = s[n - 2]; for (i = 1; i < n - 1; i++) m[i] = s[i - 1] * s[i] <= 0 ? 0 : (s[i - 1] + s[i]) / 2;
    for (i = 0; i < n - 1; i++) { if (s[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; } var a = m[i] / s[i], b = m[i + 1] / s[i], h = a * a + b * b; if (h > 9) { var tt = 3 / Math.sqrt(h); m[i] = tt * a * s[i]; m[i + 1] = tt * b * s[i]; } }
    var d = 'M' + f1(P[0][0]) + ' ' + f1(P[0][1]);
    for (i = 0; i < n - 1; i++) { var h3 = dx[i] / 3; d += 'C' + f1(P[i][0] + h3) + ' ' + f1(P[i][1] + m[i] * h3) + ' ' + f1(P[i + 1][0] - h3) + ' ' + f1(P[i + 1][1] - m[i + 1] * h3) + ' ' + f1(P[i + 1][0]) + ' ' + f1(P[i + 1][1]); }
    return d;
  }
  function f1(x) { return (Math.round(x * 10) / 10).toString(); }
  function tick(mx) { var st = mx <= 1200 ? 250 : mx <= 2600 ? 500 : 1000, top = Math.ceil(mx / st) * st; return { top: top, step: st }; }

  /* ---------- grafik ma'lumoti ---------- */
  /* qatorlar → ko'rsatkichlar (testlanadi): holat, ustun balandligi ulushi, makro ulushlari, sifat chizig'i nuqtalari */
  function model(rows) {
    var mx = 0; (rows || []).forEach(function (r) { mx = Math.max(mx, num(r.kcal), num(r.lim)); });
    var tk = tick(Math.max(1, mx * 1.08)), out = { top: tk.top, step: tk.step, rows: [] };
    (rows || []).forEach(function (r) {
      var p4 = num(r.p) * 4, f9 = num(r.f) * 9, c4 = num(r.c) * 4, sm = p4 + f9 + c4, gp4 = num(r.gp) * 4, gf9 = num(r.gf) * 9, gc4 = num(r.gc) * 4, gs = gp4 + gf9 + gc4;
      out.rows.push({ d: r.d, st: holat(r), kcal: Math.round(num(r.kcal)), lim: Math.round(num(r.lim)), h: num(r.kcal) / tk.top, gl: num(r.lim) / tk.top, q: r.q == null || !(num(r.n) > 0) || r.complete === false ? null : Math.round(num(r.q)), qp: !!(num(r.n) > 0 && r.complete === false),          // tugamagan kun — ball yo'q
        mk: sm > 0 ? { p: p4 / sm, f: f9 / sm, c: c4 / sm } : null, mg: gs > 0 ? { p: gp4 / gs, f: gf9 / gs, c: gc4 / gs } : null, lbl: r.lbl || '' });
    });
    return out;
  }
  /* «kaloriya joyida, sifat tushyapti»: to'liq kunlarning ≥ 60 % me'yorda VA sifat ikkinchi yarmida birinchisidan ≥ 8 bal past → 'kq_down'; aksincha o'sish → 'kq_up' */
  function tushum(rows) {
    var L = (rows || []).filter(function (r) { return r.complete && num(r.n) > 0 && r.q != null; }); if (L.length < 4) return null;
    var ok = L.filter(function (r) { return holat(r) === 'ok'; }).length, h = Math.floor(L.length / 2), av = function (a) { return a.reduce(function (s, r) { return s + num(r.q); }, 0) / a.length; };
    var a = av(L.slice(0, h)), b = av(L.slice(L.length - h)), dq = Math.round(b - a);
    if (ok / L.length >= 0.6 && dq <= -8) return { k: 'kq_down', dq: dq, ok: ok, n: L.length };
    if (dq >= 8) return { k: 'kq_up', dq: dq, ok: ok, n: L.length };
    if (ok / L.length >= 0.6 && b >= 70) return { k: 'kq_ok', dq: dq, ok: ok, n: L.length };
    return null;
  }

  /* ---------- SVG: kaloriya ustunlari + maqsad chizig'i ---------- */
  var W = 300, PL = 30, PR = 6;          // viewBox kengligi: 320 px ekranda ham o'q yozuvlari ≥ 10 px
  function defs(id) {          // rang-ko'r uchun naqshlar: ortiq — qiya chiziq, kam — nuqtalar, minimumdan past — nuqta + chegara
    return '<defs><pattern id="' + id + 'Hi" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="g-hi"/><rect width="2.2" height="6" class="g-hi2"/></pattern>' +
      '<pattern id="' + id + 'Lo" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" class="g-lo"/><circle cx="2.5" cy="2.5" r="1.1" class="g-lo2"/></pattern>' +
      '<pattern id="' + id + 'F" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="5" height="5" class="g-mf"/><rect width="1.6" height="5" class="g-mf2"/></pattern></defs>';
  }
  function fill(st, id) { return st === 'hi' ? 'url(#' + id + 'Hi)' : (st === 'lo' || st === 'kam') ? 'url(#' + id + 'Lo)' : ''; }
  /* o = { id, H, t(k,d), fmt(n), sel (tanlangan kun), anim (true — o'sib chiqadi), today } */
  function ustunSvg(m, o) {
    o = o || {}; var id = o.id || 'yg', H = o.H || 170, PT = 10, PB = 22, n = m.rows.length, iw = W - PL - PR, bw = iw / Math.max(1, n), gap = n > 14 ? 1.2 : 5, ih = H - PT - PB, Y = function (v) { return PT + ih * (1 - v); };
    var h = '<svg class="yg-svg yg-kc" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="' + esc(o.label || '') + '">' + defs(id);
    for (var v = 0; v <= m.top + 1e-9; v += m.step) { var y = Y(v / m.top); h += '<line class="yg-grid" x1="' + PL + '" x2="' + (W - PR) + '" y1="' + f1(y) + '" y2="' + f1(y) + '"/><text class="yg-ax" x="' + (PL - 5) + '" y="' + f1(y + 3.5) + '" text-anchor="end">' + esc(o.fmt ? o.fmt(v) : v) + '</text>'; }
    var gl = []; m.rows.forEach(function (r, i) { if (r.lim > 0) { var x0 = PL + i * bw, x1 = x0 + bw; gl.push([x0, Y(r.gl)], [x1, Y(r.gl)]); } });
    m.rows.forEach(function (r, i) {
      var x = PL + i * bw + gap / 2, w = Math.max(1.5, bw - gap), hh = Math.max(r.kcal > 0 ? 2 : 0, ih * Math.min(1.08, r.h)), y = PT + ih - hh, cls = 'yg-b yg-' + r.st + (o.sel === r.d ? ' sel' : '') + (o.today === r.d ? ' td' : '');
      var fl = fill(r.st, id), lab = (o.dlab ? o.dlab(r.d) : r.d) + ': ' + (r.kcal ? (o.fmt ? o.fmt(r.kcal) : r.kcal) + (r.lim ? ' / ' + (o.fmt ? o.fmt(r.lim) : r.lim) : '') + ' ' + (o.t ? o.t('kcal') : '') + (o.t ? ' · ' + o.t('yg_st_' + r.st) : '') : (o.t ? o.t('yg_st_none') : ''));
      h += '<g class="' + cls + '" style="--i:' + i + '"><rect class="bar" x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(hh) + '" rx="' + (w > 6 ? 3 : 1) + '"' + (fl ? ' style="fill:' + fl + '"' : '') + '/>' +
        (r.st === 'hi' && hh > 0 ? '<path class="cap" d="M' + f1(x + w / 2 - 3.2) + ' ' + f1(y - 2.5) + 'l3.2 -4.5l3.2 4.5z"/>' : '') +
        '<rect class="hit" x="' + f1(PL + i * bw) + '" y="' + PT + '" width="' + f1(bw) + '" height="' + (ih + PB) + '" data-act="ygday" data-d="' + r.d + '" role="button" tabindex="0" aria-label="' + esc(lab) + '"/></g>';
      if (r.lbl) h += '<text class="yg-ax yg-xl' + (o.today === r.d ? ' td' : '') + '" x="' + f1(PL + i * bw + bw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(r.lbl) + '</text>';
    });
    if (gl.length) h += '<path class="yg-goal" d="' + gl.map(function (p, i) { return (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); }).join('') + '"/>';
    return h + '</svg>';
  }
  /* ---------- SVG: sifat bali chizig'i (0–100), shu x o'qida ---------- */
  function sifatSvg(m, o) {
    o = o || {}; var H = o.H || 92, PT = 8, PB = 8, n = m.rows.length, iw = W - PL - PR, bw = iw / Math.max(1, n), ih = H - PT - PB, Y = function (v) { return PT + ih * (1 - v / 100); };
    var h = '<svg class="yg-svg yg-q" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || '') + '">';
    [0, 50, 80, 100].forEach(function (v) { h += '<line class="yg-grid' + (v === 80 ? ' q80' : '') + '" x1="' + PL + '" x2="' + (W - PR) + '" y1="' + f1(Y(v)) + '" y2="' + f1(Y(v)) + '"/>' + (v === 100 ? '' : '<text class="yg-ax" x="' + (PL - 5) + '" y="' + f1(Y(v) + 3.5) + '" text-anchor="end">' + v + '</text>'); });
    var seg = [], cur = []; m.rows.forEach(function (r, i) { if (r.q == null) { if (cur.length) seg.push(cur); cur = []; return; } cur.push([PL + i * bw + bw / 2, Y(r.q), r]); }); if (cur.length) seg.push(cur);
    seg.forEach(function (s) { h += '<path class="yg-ql" d="' + egri(s) + '" pathLength="1"/>'; });
    seg.forEach(function (s) { s.forEach(function (p, j) { var r = p[2], lv = r.q >= 80 ? 'qh' : r.q >= 50 ? 'qm' : 'ql'; h += lv === 'qh' ? '<circle class="yg-qd ' + lv + '" cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + (n > 14 ? 2.6 : 3.6) + '" style="--i:' + j + '"/>' : lv === 'qm' ? '<rect class="yg-qd ' + lv + '" x="' + f1(p[0] - 3) + '" y="' + f1(p[1] - 3) + '" width="6" height="6" style="--i:' + j + '"/>' : '<path class="yg-qd ' + lv + '" d="M' + f1(p[0]) + ' ' + f1(p[1] - 3.8) + 'l3.6 6.4h-7.2z" style="--i:' + j + '"/>'; }); });
    var last = null; m.rows.forEach(function (r, i) {          // tugamagan kun (bugun): ball yo'q — oldingi baldan punktir va bo'sh nuqta («hali hisoblanmoqda»)
      if (r.q != null) { last = [PL + i * bw + bw / 2, Y(r.q)]; return; }
      if (!r.qp) return; var x = PL + i * bw + bw / 2, y = last ? last[1] : Y(50);
      if (last) h += '<path class="yg-qpl" d="M' + f1(last[0]) + ' ' + f1(y) + 'L' + f1(x) + ' ' + f1(y) + '"/>';
      h += '<circle class="yg-qp" cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + (n > 14 ? 2.6 : 3.6) + '"/>';
    });
    return h + '</svg>';
  }
  /* ---------- SVG: makro tarkibi (100 % ustun: oqsil · yog' · uglevod) + me'yor belgilari ---------- */
  function makroSvg(m, o) {
    o = o || {}; var id = o.id || 'yg', H = o.H || 120, PT = 6, PB = 20, n = m.rows.length, iw = W - PL - PR, bw = iw / Math.max(1, n), gap = n > 14 ? 1.2 : 6, ih = H - PT - PB;
    var h = '<svg class="yg-svg yg-mk" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || '') + '">' + defs(id);
    [0, 50, 100].forEach(function (v) { var y = PT + ih * (1 - v / 100); h += '<text class="yg-ax" x="' + (PL - 5) + '" y="' + f1(y + 3.5) + '" text-anchor="end">' + v + '%</text>'; });
    m.rows.forEach(function (r, i) {
      var x = PL + i * bw + gap / 2, w = Math.max(1.5, bw - gap);
      if (!r.mk) { h += '<rect class="yg-mk0" x="' + f1(x) + '" y="' + PT + '" width="' + f1(w) + '" height="' + ih + '" rx="2"/>'; }
      else { var y = PT; [['p', ''], ['f', 'url(#' + id + 'F)'], ['c', '']].forEach(function (k) { var hh = ih * r.mk[k[0]]; h += '<rect class="yg-m' + k[0] + '" x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(Math.max(0, hh - 0.6)) + '"' + ' style="--i:' + i + (k[1] ? ';fill:' + k[1] : '') + '"/>'; y += hh; }); }
      if (r.mg) { var y1 = PT + ih * r.mg.p, y2 = PT + ih * (r.mg.p + r.mg.f); h += '<path class="yg-mg" d="M' + f1(x - 1) + ' ' + f1(y1) + 'h' + f1(w + 2) + 'M' + f1(x - 1) + ' ' + f1(y2) + 'h' + f1(w + 2) + '"/>'; }
      if (r.lbl) h += '<text class="yg-ax yg-xl" x="' + f1(PL + i * bw + bw / 2) + '" y="' + (H - 5) + '" text-anchor="middle">' + esc(r.lbl) + '</text>';
    });
    return h + '</svg>';
  }
  /* ---------- odatlar kalendari (heatmap): oxirgi 5 hafta, dushanbadan ---------- */
  /* cells: [{d, st, q, n}] (eskidan yangiga, dushanbadan boshlanadi) → daraja: 0 yozilmagan · 1 yozilgan · 2 me'yorda · 3 me'yorda + sifat ≥ 70 */
  function daraja(c) { if (!c || !(num(c.n) > 0)) return 0; var s = holat(c); if (s !== 'ok') return 1; return c.q != null && c.q >= 70 ? 3 : 2; }
  function kalendarHtml(cells, o) {
    o = o || {}; var h = '<div class="yg-cal" role="list" aria-label="' + esc(o.label || '') + '">';
    (o.wd || []).forEach(function (w) { h += '<span class="yg-wd" aria-hidden="true">' + esc(w) + '</span>'; });
    cells.forEach(function (c) { var lv = c.fut ? -1 : daraja(c); h += '<span class="yg-c lv' + (lv < 0 ? 'f' : lv) + (c.d === o.today ? ' td' : '') + '" role="listitem" style="--i:' + (c.i || 0) + '" aria-label="' + esc(c.fut ? '' : (o.dlab ? o.dlab(c.d) : c.d) + ': ' + (o.t ? o.t('yg_lv' + lv) : lv)) + '"' + (c.fut ? ' aria-hidden="true"' : '') + '><i></i></span>'; });
    return h + '</div>';
  }
  /* ---------- vazn trendi: nuqtalar + silliq chiziq + maqsadga taxminiy yo'l (diapazon) ---------- */
  /* ws: [{d, kg, avg}] (eskidan), o: { goal, slope (kg/kun, trend), days (kun soni o'qda), dn: sana→kun raqami } */
  function vaznModel(ws, o) {
    o = o || {}; var L = (ws || []).filter(function (w) { return num(w.kg) > 0; }); if (L.length < 2) return null;
    var dn = o.dn, x0 = dn(L[0].d), x1 = dn(L[L.length - 1].d), last = num(L[L.length - 1].avg) || num(L[L.length - 1].kg), goal = num(o.goal), k = num(o.slope), proj = null;
    if (goal > 0 && k && (goal - last) * k > 0 && Math.abs(goal - last) >= 0.3) {
      var need = Math.abs(goal - last), fast = Math.abs(k) * 1.35, slow = Math.abs(k) * 0.65, hz = Math.min(84, Math.ceil(need / slow));          // diapazon: trend ±35 %; ko'pi bilan 12 hafta oldinga
      proj = { from: x1, to: x1 + hz, kg: last, a: last + Math.sign(k) * Math.min(need, fast * hz), b: last + Math.sign(k) * Math.min(need, slow * hz), dA: Math.ceil(need / fast), dB: Math.ceil(need / slow), reach: Math.ceil(need / slow) <= 84 };
    }
    var kg = []; L.forEach(function (w) { kg.push(num(w.kg), num(w.avg) || num(w.kg)); }); if (proj) kg.push(proj.a, proj.b); if (goal > 0) kg.push(goal);
    var mn = Math.min.apply(null, kg), mx = Math.max.apply(null, kg); if (mx - mn < 2) { var c = (mx + mn) / 2; mn = c - 1; mx = c + 1; }
    return { L: L, x0: x0, x1: proj ? proj.to : x1, mn: Math.floor(mn - 0.3), mx: Math.ceil(mx + 0.3), goal: goal > 0 ? goal : null, proj: proj, last: last, dn: dn };
  }
  function vaznSvg(vm, o) {
    o = o || {}; if (!vm) return ''; var H = o.H || 150, PT = 10, PB = 18, iw = W - PL - PR, ih = H - PT - PB, span = Math.max(1, vm.x1 - vm.x0);
    var X = function (x) { return PL + iw * (x - vm.x0) / span; }, Y = function (v) { return PT + ih * (1 - (v - vm.mn) / (vm.mx - vm.mn)); };
    var h = '<svg class="yg-svg yg-w" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || '') + '">', st = (vm.mx - vm.mn) > 8 ? 2 : 1;
    for (var v = vm.mn; v <= vm.mx + 1e-9; v += st) h += '<line class="yg-grid" x1="' + PL + '" x2="' + (W - PR) + '" y1="' + f1(Y(v)) + '" y2="' + f1(Y(v)) + '"/><text class="yg-ax" x="' + (PL - 5) + '" y="' + f1(Y(v) + 3.5) + '" text-anchor="end">' + v + '</text>';
    if (vm.goal) h += '<line class="yg-wg" x1="' + PL + '" x2="' + (W - PR) + '" y1="' + f1(Y(vm.goal)) + '" y2="' + f1(Y(vm.goal)) + '"/>';
    if (vm.proj) { var p = vm.proj; h += '<path class="yg-wp" d="M' + f1(X(p.from)) + ' ' + f1(Y(p.kg)) + 'L' + f1(X(p.to)) + ' ' + f1(Y(p.a)) + 'L' + f1(X(p.to)) + ' ' + f1(Y(p.b)) + 'Z"/><path class="yg-wpl" d="M' + f1(X(p.from)) + ' ' + f1(Y(p.kg)) + 'L' + f1(X(p.to)) + ' ' + f1(Y((p.a + p.b) / 2)) + '"/>'; }
    var pts = vm.L.map(function (w) { return [X(vm.dn(w.d)), Y(num(w.avg) || num(w.kg))]; });
    h += '<path class="yg-wl" d="' + egri(pts) + '" pathLength="1"/>';
    vm.L.forEach(function (w, i) { h += '<circle class="yg-wd2" cx="' + f1(X(vm.dn(w.d))) + '" cy="' + f1(Y(num(w.kg))) + '" r="2.8" style="--i:' + i + '"/>'; });
    if (o.xl) o.xl.forEach(function (a) { h += '<text class="yg-ax yg-xl" x="' + f1(X(a[0])) + '" y="' + (H - 4) + '" text-anchor="' + (a[2] || 'middle') + '">' + esc(a[1]) + '</text>'; });
    return h + '</svg>';
  }

  /* ---------- kichik g'alabalar (yutuqlar) ---------- */
  /* o = { logged: [d…] (tartiblangan), best (eng uzun seriya), weeks: [{end, q}] (to'liq haftalar sifati), protRun (eng uzun ketma-ket oqsil kunlari) } → [{k, n}] */
  var STREAKS = [3, 7, 14, 30];
  function yutuqlar(o) {
    o = o || {}; var out = [];
    STREAKS.forEach(function (n) { if (num(o.best) >= n) out.push({ k: 'stk' + n, n: n }); });
    if ((o.weeks || []).some(function (w) { return w && num(w.q) >= 80; })) out.push({ k: 'q80', n: 80 });
    if (num(o.protRun) >= 5) out.push({ k: 'prot5', n: 5 });
    return out;
  }
  function eniRun(flags) { var b = 0, r = 0; (flags || []).forEach(function (f) { r = f ? r + 1 : 0; if (r > b) b = r; }); return b; }
  var YUTUQ = ['stk3', 'stk7', 'stk14', 'stk30', 'q80', 'prot5'];

  return { holat: holat, byudjet: byudjet, reja: reja, egri: egri, model: model, tushum: tushum, ustunSvg: ustunSvg, sifatSvg: sifatSvg, makroSvg: makroSvg, daraja: daraja, kalendarHtml: kalendarHtml,
    vaznModel: vaznModel, vaznSvg: vaznSvg, yutuqlar: yutuqlar, eniRun: eniRun, YUTUQ: YUTUQ, CAP: CAP, K_MIN: K_MIN, K_MAX: K_MAX, tick: tick };
});

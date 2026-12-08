/* KalkiFit qayta dizayn — A «Dasturxon», Bugun ekrani PROTOTIPI (2-iteratsiya).
 * Harakat g'oyasi — dasturxon: halqa = piyola (canvas suyuqlik: quyilish, chayqalish, qiyshayish), raqam = hisoblagich g'ildiragi,
 * ovqat «+» dan uchib piyolaga tushadi, maqsadda bug', ortiqchada suyuqlik to'qlashadi, maslahatchi tirik.
 * Qoidalar: faqat transform/opacity + bitta kichik canvas (kutubxonasiz); ekran ko'rinmasa — hammasi to'xtaydi;
 * prefers-reduced-motion — statik holat; to'liq kirish — kuniga birinchi ochilishda, keyin qisqa. Haqiqiy ma'lumotga tegmaydi. */
(function () {
  'use strict';
  var Z = window.DZ, t = Z.t, fmt = Z.fmt, ic = Z.ic, R = Z.REDUCE, H = document.documentElement;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem('kfdz_' + k); localStorage.setItem('kfdz_' + k, v); } catch (e) { return null; } return null; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ---------- sozlamalar (faqat shu ko'ruvchining brauzerida; o'qib bo'lmasa — sukut) ---------- */
  var fon = ls('fon') || '1', theme = ls('theme') || 'light', nameI = +(ls('ism') || 0), moodSel = ls('mood') || 'auto';
  H.setAttribute('data-fon', fon); H.setAttribute('data-theme', theme);

  /* ---------- ma'lumot (namunaviy kun) ---------- */
  var FOOD = { non: { k: 257, p: 8.5, f: 1.2, c: 54 }, tvorog: { k: 155, p: 25, f: 7.5, c: 4.5 }, choy: { k: 2, p: 0, f: 0, c: .3 }, osh: { k: 475, p: 13, f: 23, c: 53 } };
  var GOAL = 1664, BASE = JSON.parse(JSON.stringify(Z.DAY));
  var now = new Date(), WD = (now.getDay() + 6) % 7;          // 0 = Dushanba
  var WEEK = []; for (var i = 0; i < 7; i++) WEEK.push(i < WD ? { e: i === WD - 1 ? 1610 : 1480 + i * 37, st: 'ok' } : i === WD ? { today: true } : { fu: true });
  var S;
  function reset() { S = { eaten: BASE.eaten, mac: { p: BASE.mac.p[0], f: BASE.mac.f[0], c: BASE.mac.c[0] }, meals: JSON.parse(JSON.stringify(BASE.meals)), sel: WD }; }
  reset();
  function dayEaten() { return S.sel === WD ? S.eaten : WEEK[S.sel].e; }
  function dayMac(k) { var e = dayEaten(); return S.sel === WD ? S.mac[k] : S.mac[k] * e / S.eaten; }

  /* ---------- illyustratsiyalar: chiziq (pathLength=1 — chizilib chiqadi) + rang dog'i (keyin to'ladi) ---------- */
  function L(d, cls) { return '<path class="ln' + (cls ? ' ' + cls : '') + '" pathLength="1" d="' + d + '"/>'; }
  var ILL = {
    non: '<circle class="fl" cx="25.5" cy="25.5" r="18" fill="var(--ill-b)"/><circle class="fl" cx="25" cy="25" r="9.5" fill="var(--ill-d)"/>' +
      L('M24 6.2c10.4-.3 18 7.6 17.8 17.9-.2 10.2-8 17.9-18 17.8C13.6 41.8 6 34 6.2 23.7 6.4 13.7 14 6.5 24 6.2z') + L('M24 14.6c5.3-.2 9.6 4 9.5 9.4-.1 5.3-4.3 9.3-9.6 9.3-5.2 0-9.3-4.3-9.2-9.5.1-5 4.2-9 9.3-9.2z') +
      '<g class="fl" fill="var(--ch-ink)"><circle cx="21" cy="21" r=".95"/><circle cx="27" cy="20.4" r=".95"/><circle cx="24" cy="25" r=".95"/><circle cx="20.4" cy="27.6" r=".95"/><circle cx="27.6" cy="27.4" r=".95"/></g>' +
      L('M11.5 17.5l2 .8M10 25.5h2.2M12.4 32.6l1.8-1.1M35.8 16.6l-1.9 1M37.8 25h-2.2M35.4 33l-1.7-1.3M24 9.6v2M24.4 36.4v2'),
    tvorog: '<path class="fl" d="M8.5 25.5h33a16.5 14 0 0 1-33 0z" fill="var(--ill-a)" transform="translate(1.5 1.5)"/>' +
      L('M7 24.5h34c-.6 8.6-7.6 14.7-17 14.7S7.6 33.1 7 24.5z') + L('M18 39l-.6 3.2h13.2L30 39') +
      L('M10 24.4c-.4-2.6 1.6-4.4 3.8-3.9.5-2.6 3.6-3.4 5.2-1.6 1.2-2.6 5-2.8 6.2-.2 1.6-1.8 4.8-1.2 5.2 1.3 2.4-.6 4.3 1.5 3.6 4.4') + L('M15.5 22.6c.6-.7 1.4-.8 2.2-.4M23.8 21.4c.7-.5 1.6-.4 2.2.2M30.6 22.4c.7-.4 1.5-.2 2 .4'),
    choy: '<path class="fl" d="M9.5 21.5h31c-.8 9-6.8 14.5-15.5 14.5S10.3 30.5 9.5 21.5z" fill="var(--ill-c)" transform="translate(1.4 1.4)"/>' +
      L('M8 20.5h32c-.8 9.3-7 15-16 15S8.8 29.8 8 20.5z') + L('M18.5 35.2l-.4 3.3h11.8l-.4-3.3') + L('M10.6 25.4c3.2 1.6 6.3-1.6 9.4 0s6.3 1.6 9.4 0 6.2-1.4 8.2 0', 'g') +
      L('M19 16c-1.6-2 1.6-3.4 0-5.6M24.4 16c-1.6-2.2 1.8-3.6 0-6.4M29.8 16c-1.6-2 1.6-3.4 0-5.6', 'sm'),
    osh: '<ellipse class="fl" cx="25.5" cy="30.8" rx="20" ry="8.6" fill="var(--ill-d)"/><path class="fl" d="M11 29c1.4-8 7.4-12.6 13-12.6S35.6 21 37 29z" fill="var(--ill-b)" transform="translate(1.2 1)"/>' +
      L('M4.5 29.4c.2 4.8 8.8 8.6 19.5 8.6s19.3-3.8 19.5-8.6M4.5 29.4c.6-2.4 3.4-3.4 6.4-4M43.5 29.4c-.6-2.4-3.4-3.4-6.4-4') +
      L('M10.5 29.6c1.2-8.4 7.5-13.4 13.5-13.4s12.3 5 13.5 13.4c-4.4 1.6-22.6 1.6-27 0z') + L('M18 22.4l3 1.8M24.6 20.4l.4 3.4M29.4 22.6l-2.6 2.2M20.6 26.4l2.8-.4M30.8 26.6l-2.6-1', 'a') + L('M22.4 14.6c.4-1.6 2.6-2.4 3.8-1 1.2-.4 2.4.6 2 1.8')
  };
  function ill(k, draw, dd) { var n = 0; return '<svg class="ill' + (draw ? ' draw' : '') + '" viewBox="0 0 48 48" aria-hidden="true"' + (dd ? ' style="--dd:' + dd + 'ms"' : '') + '>' + ILL[k].replace(/class="ln/g, function (m) { return 'style="--k:' + (n++) + '" ' + m; }) + '</svg>'; }

  /* ---------- maslahatchi: ismga bog'liq bo'lmagan neytral obraz, 5 holat ---------- */
  var INK = 'stroke="var(--ch-ink)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  var CH = '<svg class="ch" viewBox="0 0 80 84" aria-hidden="true" data-m="happy"><g class="body">' +
    '<path d="M43 15c21 0 33 16 33 37 0 20-14 30-33 30S10 72 10 52c0-21 12-37 33-37z" fill="var(--ch-blob)"/>' +
    '<path d="M40 12c21 0 33 16 33 37 0 20-14 30-33 30S7 69 7 49c0-21 12-37 33-37z" fill="var(--ch-body)" ' + INK.replace('fill="none" ', '') + '/>' +
    '<path d="M33 13.5c1-4 4.6-6.4 8.6-5.6" ' + INK + '/>' +
    '<circle cx="20" cy="53" r="4.4" fill="var(--ch-cheek)"/><circle cx="60" cy="53" r="4.4" fill="var(--ch-cheek)"/>' +
    '<g class="brows"><path class="brow l" d="M23.5 33.5q5-3.2 10-1.2" ' + INK + '/><path class="brow r" d="M46.5 32.3q5-2 10 1.2" ' + INK + '/></g>' +
    '<g class="look"><g class="eyes"><ellipse class="eye l" cx="29" cy="43" rx="3.3" ry="4.4" fill="var(--ch-ink)"/><ellipse class="eye r" cx="51" cy="43" rx="3.3" ry="4.4" fill="var(--ch-ink)"/></g></g>' +
    '<g class="st happy"><path class="mouth" d="M32 54.5q8 8 16 0" ' + INK + '/></g>' +
    '<g class="st think"><path class="mouth" d="M35 58q5-2 10 0" ' + INK + '/><g class="dots" fill="var(--ch-ink)"><circle cx="64" cy="22" r="1.6"/><circle cx="69" cy="16" r="2.1"/><circle cx="75" cy="9" r="2.6"/></g></g>' +
    '<g class="st joke"><path d="M24.5 44q4.5-4 9 0" ' + INK + '/><path class="mouth" d="M30 53h20q-1 10-10 10t-10-10z" fill="var(--ch-ink)"/><path d="M35.6 59.6q4.4 3.6 8.8 0" fill="var(--accent)"/></g>' +
    '<g class="st worry"><path class="mouth" d="M33 59q3.5-3 7 0t7 0" ' + INK + '/><path d="M67 27c2.2 3.2 3.2 5.2 3.2 6.6a3.2 3.2 0 0 1-6.4 0c0-1.4 1-3.4 3.2-6.6z" fill="var(--card)" stroke="var(--ch-ink)" stroke-width="1.4"/></g>' +
    '<g class="st sleep"><path d="M24.5 44.5q4.5 3.4 9 0M46.5 44.5q4.5 3.4 9 0" ' + INK + '/><ellipse class="mouth" cx="40" cy="58" rx="2.6" ry="2.1" fill="var(--ch-ink)"/><g class="zz"><text x="58" y="26">z</text><text x="65" y="17">z</text></g></g>' +
    '</g></svg>';

  /* ---------- sahifa ---------- */
  var MI = { b: 'sun', l: 'bowl', d: 'moon', s: 'apple' };
  function mealHtml(m) {
    var sum = m.items.reduce(function (a, x) { return a + FOOD[x[0]].k; }, 0);
    if (!m.items.length) return '<section class="ml" data-ml="' + m.k + '"><header>' + ic(MI[m.k]) + '<h3>' + t(m.k) + '<small>' + t('notYet') + '</small></h3><button class="chip" type="button">' + ic('redo') + t('yest') + '</button><button class="pl" type="button" data-add="' + m.k + '" aria-label="' + t('add') + '">' + ic('plus') + '</button></header></section>';
    return '<section class="ml" data-ml="' + m.k + '"><header>' + ic(MI[m.k]) + '<h3>' + t(m.k) + '</h3><span class="k num">' + fmt(sum) + '<small>' + t('kcal') + '</small></span><button class="pl" type="button" data-add="' + m.k + '" aria-label="' + t('add') + '">' + ic('plus') + '</button></header>' +
      m.items.map(function (x, j) { return itemHtml(x[0], x[2], j); }).join('') + '</section>';
  }
  function itemHtml(k, fresh, j) { return '<div class="it' + (fresh ? ' new' : '') + '" data-f="' + k + '">' + ill(k, false, (j || 0) * 140) + '<div><b>' + Z.tf('food', k) + '</b><small>' + Z.tf('unit', k) + '</small></div><span class="k num">' + fmt(FOOD[k].k) + '<small>' + t('kcal') + '</small></span></div>'; }
  function weekHtml() {
    var wk = Z.arr('wk'), h = '<span class="pill" id="pill"></span>';
    for (var i = 0; i < 7; i++) { var d = new Date(now); d.setDate(now.getDate() - WD + i); var w = WEEK[i];
      h += '<button type="button" data-day="' + i + '" class="' + (w.today ? 'td sel' : '') + (w.fu ? ' fu' : '') + '"' + (w.fu ? ' disabled' : '') + (w.today ? ' aria-current="date"' : '') + '><i>' + wk[i] + '</i><b>' + d.getDate() + '</b><u class="' + (w.st || '') + '"></u></button>'; }
    return '<div class="wk" id="wk">' + h + '</div>';
  }
  var cupHtml = '<div class="cupw"><div class="cup" id="cup" role="img" aria-label="">' +
    '<svg class="steam" id="steam" viewBox="0 0 100 70" aria-hidden="true"><path d="M30 64c-8-10 8-16 0-28s6-18 2-30"/><path d="M50 66c-8-12 8-18 0-30s6-18 2-32"/><path d="M70 64c-8-10 8-16 0-28s6-18 2-30"/></svg>' +
    '<canvas id="liq" aria-hidden="true"></canvas>' +
    '<svg class="rim" viewBox="0 0 200 200" aria-hidden="true"><defs><clipPath id="rh"><rect x="100" y="-10" width="110" height="220"/></clipPath><clipPath id="lh"><rect x="-10" y="-10" width="110" height="220"/></clipPath>' +
    '<mask id="rv"><g clip-path="url(#rh)"><rect class="msk" id="m1" x="-10" y="-10" width="110" height="220" fill="#fff"/></g><g clip-path="url(#lh)"><rect class="msk" id="m2" x="100" y="-10" width="110" height="220" fill="#fff"/></g></mask></defs>' +
    '<circle class="trk" cx="100" cy="100" r="92"/><circle id="cap0" cx="100" cy="8" r="4.5" fill="var(--accent)"/><g mask="url(#rv)"><circle class="arc" cx="100" cy="100" r="92" transform="rotate(-90 100 100)"/></g>' +
    '<circle id="cap1" cx="100" cy="8" r="4.5" fill="var(--accent)" style="transform-origin:100px 100px"/></svg>' +
    '<div class="txt"><small id="lbl">' + t('left') + '</small><span class="odo num" id="odo" aria-live="polite"></span><span>' + t('kcal') + '</span></div></div>' +
    '<button class="back" type="button" id="back">' + t('backToday') + '</button></div>';

  function render() {
    var nm = Z.arr('names')[nameI] || Z.arr('names')[0];
    $('#app').innerHTML =
      '<header class="hd"><div><small>' + Z.dateLine() + '</small><h1>' + t('title') + '</h1></div><button class="av" type="button" aria-label="' + t('prof') + '">' + ic('user') + '</button></header>' +
      weekHtml() +
      '<div class="card sum">' + cupHtml +
      '<div class="cupw"><div class="tot"><div><b class="num" id="eaten">' + fmt(S.eaten) + '</b><small>' + t('eaten') + '</small></div><hr><div><b class="num">' + fmt(GOAL) + '</b><small>' + t('goal') + '</small></div></div></div>' +
      '<div class="mac">' + ['p', 'f', 'c'].map(function (k) { return '<div class="' + k + '"><small>' + t(k) + '</small><b class="num" id="mv' + k + '">' + Math.round(S.mac[k]) + '</b> <em>/ ' + BASE.mac[k][1] + ' ' + t('g') + '</em><div class="bar"><i id="mb' + k + '"></i></div></div>'; }).join('') + '</div>' +
      '<div class="kv"><div><span>' + t('fib') + '</span><b class="num">' + Z.fmt1(BASE.fib[0]) + ' <em>/ ' + BASE.fib[1] + ' ' + t('g') + '</em></b></div><div><span>' + t('qual') + '</span><b class="num">' + BASE.qual + ' <em>/ 100</em></b></div></div></div>' +
      '<div class="qa sec"><button type="button" class="pri">' + ic('bowl') + ic('chev', 'go') + '<b>' + t('qa1') + '</b><small id="qa1h">' + t('qa1h', { n: fmt(Math.max(0, GOAL - S.eaten)) }) + '</small></button><button type="button">' + ic('ask') + ic('chev', 'go') + '<b>' + t('qa2') + '</b><small>' + t('qa2h') + '</small></button></div>' +
      '<div class="card adv sec" id="adv"><div class="face">' + CH + '</div><div class="bub"><p id="say"></p><div class="who"><span><b id="nm">' + nm + '</b> · ' + t('advRole') + '</span><a href="#">' + t('advMore') + ic('chev') + '</a></div></div></div>' +
      '<button class="card nt sec" type="button"><i></i><span>' + t('note') + '</span><em>' + t('open') + ic('chev') + '</em></button>' +
      '<div class="sec"><h2 class="h2">' + t('meals') + '<small><b class="num" id="eaten2">' + fmt(S.eaten) + '</b> / ' + fmt(GOAL) + ' ' + t('kcal') + '</small></h2><div class="card meals" id="meals">' + S.meals.map(mealHtml).join('') + '</div></div>' +
      '<div class="card de sec">' + ic('day') + '<div><b>' + t('dayEnd') + '</b><p>' + t('dayEndT') + '</p></div></div>' +
      '<div class="sec"><h2 class="h2">' + t('move') + '</h2><div class="card rows">' +
      '<div class="row">' + ic('step') + '<div><b>' + t('steps') + '</b><small>' + t('stepsH') + '</small></div><span class="v num">' + fmt(BASE.steps[0]) + ' <em>/ ' + fmt(BASE.steps[1]) + '</em></span><div class="bar"><i class="pb" data-v="' + (BASE.steps[0] / BASE.steps[1]).toFixed(3) + '"></i></div></div>' +
      '<div class="row">' + ic('dumb') + '<div><b>' + t('ex') + '</b><small>' + t('exH') + '</small></div><button class="btn-s" type="button">+ ' + t('add') + '</button></div>' +
      '<div class="row">' + ic('drop') + '<div><b>' + t('water') + '</b><small><span class="num" id="wv">' + fmt(BASE.water[0]) + '</span> / ' + fmt(BASE.water[1]) + ' ' + t('ml') + '</small></div><button class="btn-s" type="button" id="wadd">+250 ' + t('ml') + '</button><div class="bar"><i class="pb" id="wbar" data-v="' + (BASE.water[0] / BASE.water[1]).toFixed(3) + '"></i></div></div></div></div>';
    var nv = Z.arr('nav');
    $('#nav').innerHTML = '<div><button class="on" type="button">' + ic('home') + nv[0] + '</button><button type="button">' + ic('bars') + nv[1] + '</button><button class="add" type="button" id="navAdd" aria-label="' + nv[2] + '"><span>' + ic('plus') + '</span>' + nv[2] + '</button><button type="button">' + ic('spark') + nv[3] + '</button><button type="button">' + ic('grid') + nv[4] + '</button></div>';
    $('#sheet').innerHTML = '<div class="grab"></div><h3 id="qpT">' + t('qpT') + '</h3><p id="qpMeal"></p><div class="qp">' + ['non', 'osh', 'choy', 'tvorog'].map(function (k) { return '<button type="button" data-food="' + k + '">' + ill(k) + '<span><b>' + Z.tf('food', k) + '</b><small class="num">' + fmt(FOOD[k].k) + ' ' + t('kcal') + '</small></span></button>'; }).join('') + '</div>';
  }

  /* ---------- hisoblagich g'ildiragi ---------- */
  var ODO_P = 2.2, ODO_O = -.48;          // qadam > oyna (1.24em): aylanayotganda ustun oynasida faqat bitta raqam
  function ty(idx) { return 'translateY(' + (-idx * ODO_P + ODO_O).toFixed(3) + 'em)'; }
  function Odo(el) { this.el = el; this.s = null; this.v = 0; }
  Odo.prototype.build = function (s) {
    this.el.innerHTML = s.split('').map(function (ch) {
      if (!/\d/.test(ch)) return '<span class="sp" aria-hidden="true"></span>';
      var h = ''; for (var r = 0; r < 3; r++) for (var d = 0; d < 10; d++) h += '<i>' + d + '</i>';
      return '<span class="c" aria-hidden="true"><span>' + h + '</span></span>';
    }).join('');
    this.s = s;
  };
  Odo.prototype.pos = function (col, idx, on) { var st = col.firstChild; st.style.transform = ty(idx); $$('i', st).forEach(function (x, j) { x.className = j === idx ? 'on' : ''; }); col._i = idx; };
  Odo.prototype.set = function (v, mode) {
    var s = fmt(v), self = this, old = this.v, cols, dir = v >= old ? 1 : -1; this.el.setAttribute('aria-label', s); this.v = v;
    if (mode === 'instant' || R) { if (s !== this.s) this.build(s); cols = $$('.c', this.el); s.replace(/\D/g, '').split('').forEach(function (d, j) { self.pos(cols[j], 10 + +d); }); return; }
    var spin = mode === 'spin' || this.s === null || s.length !== this.s.length, prev = this.s;
    if (spin) this.build(s);
    cols = $$('.c', this.el); var digs = s.replace(/\D/g, '').split('').map(Number), pd = prev ? prev.replace(/\D/g, '').split('').map(Number) : [], n = digs.length;
    this.el.classList.add('roll'); var left = 0;
    digs.forEach(function (d, j) {
      var col = cols[j], from, to, dur, delay;
      if (spin) { from = 0; to = d + 10 * Math.min(2, n - 1 - j); dur = 640 + 150 * j; delay = 40 * j; }
      else { var o = pd[j]; if (o === d) { self.pos(col, 10 + d); return; } from = 10 + o; to = dir < 0 ? (d < o ? 10 + d : d) : (d > o ? 10 + d : 20 + d); dur = 520 + 90 * (n - 1 - j) * 0; delay = 50 * (n - 1 - j); }
      var st = col.firstChild; left++;
      var a = st.animate([{ transform: ty(from) }, { transform: ty(to) }], { duration: dur, delay: delay, easing: 'cubic-bezier(.2,1.18,.36,1)', fill: 'backwards' });
      st.style.transform = ty(to);
      a.onfinish = function () { self.pos(col, 10 + d); if (--left === 0) self.el.classList.remove('roll'); };
    });
    if (!left) this.el.classList.remove('roll');
  };

  /* ---------- piyola: canvas suyuqlik ---------- */
  var Cup = {
    lv: 0, vel: 0, tgt: 0, k: 22, z: .42, A: 0, A2: 0, ph: 0, tilt: 0, tv: 0, tiltT: 0, sensor: false, ov: 0, ovT: 0, pour: null, drops: [], dip: null, last: 0, run: false, vis: true, frame: 0, quiet: 0,
    init: function () {
      this.cv = $('#liq'); this.ctx = this.cv.getContext('2d'); this.size(); this.colors();
      var self = this;
      if (this.ro) this.ro.disconnect(); if (this.io) this.io.disconnect();          // qayta chizilganda eski elementlar kuzatuvi to'xtaydi
      if (window.ResizeObserver) (this.ro = new ResizeObserver(function () { self.size(); self.draw(performance.now() / 1000); })).observe(this.cv);
      if (window.IntersectionObserver) (this.io = new IntersectionObserver(function (es) { self.vis = es[es.length - 1].isIntersecting; self.wake(); })).observe($('#cup'));
    },
    size: function () { var r = this.cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); this.W = Math.max(10, r.width); this.cv.width = Math.round(this.W * d); this.cv.height = Math.round(this.W * d); this.ctx.setTransform(d, 0, 0, d, 0, 0); },
    colors: function () { var cs = getComputedStyle(H); this.cA = cs.getPropertyValue('--liq-a').trim().split(',').map(Number); this.cB = cs.getPropertyValue('--liq-b').trim().split(',').map(Number); this.cO = cs.getPropertyValue('--liq-over').trim().split(',').map(Number); this.bg = cs.getPropertyValue('--cup-in').trim(); this.dark = H.getAttribute('data-theme') === 'dark'; },
    set: function (ratio, o) { o = o || {}; this.tgt = clamp(ratio, 0, 1.2); this.ovT = ratio > 1 ? clamp((ratio - 1) * 5, .35, 1) : 0; this.k = o.k || 22; this.z = o.z || .42; if (o.jump) { this.lv = this.tgt; this.vel = 0; } this.wake(); },
    wake: function () { if (this.run || !this.vis || document.hidden) return; this.run = true; this.last = 0; var self = this; requestAnimationFrame(function f(ts) { if (!self.vis || document.hidden) { self.run = false; self.settle(); return; } self.step(ts); requestAnimationFrame(f); }); },
    settle: function () {          // to'xtatilsa (sahifa yashirindi/ekrandan chiqdi) — oqim, tomchi va to'lqin izsiz yakunlanadi
      if (!this.pour && !this.drops.length && !this.dip) return; this.pour = null; this.drops = []; this.dip = null; this.lv = this.tgt; this.vel = 0; this.draw(performance.now() / 1000); this.rim();
    },
    h: function () { return clamp(this.lv, 0, 1) * .86 + (this.lv > 1 ? .04 : 0); },          // to'la piyolada ham sirt ko'rinib tursin
    surf: function (x, tt, back) {
      var W = this.W, c = W / 2, base = W * (1 - this.h()) + (back ? -2.5 : 0), u = (x - c) / c;
      var y = base + Math.tan(this.tilt) * (x - c) + this.A * Math.sin(this.ph) * u + this.A2 * Math.sin(this.ph * 2.3 + 1) * Math.cos(Math.PI * u) * .6 +
        (back ? 1.3 : 1) * Math.sin(x * .045 + tt * (back ? -.9 : .7)) * W * .006;
      if (this.dip) { var dt = tt - this.dip.t, g = Math.exp(-Math.pow((x - this.dip.x) / (W * .09), 2)); y += this.dip.a * Math.exp(-dt * 4) * Math.cos(dt * 16) * g; }
      return y;
    },
    step: function (ts) {
      var tt = ts / 1000, dt = this.last ? Math.min(.05, tt - this.last) : .016; this.last = tt;
      if (this.pour) { var p = (tt - this.pour.t0) / this.pour.d; this.pour.p = p; this.goal = this.pour.to * clamp((p - .12) / .88, 0, 1); if (p >= 1.25) { this.pour = null; this.draw(tt); } this.A = Math.max(this.A, p < 1 ? this.W * .012 : this.A); }
      var target = this.pour ? Math.min(this.goal, this.tgt) : this.tgt;
      var w0 = Math.sqrt(this.k), acc = this.k * (target - this.lv) - 2 * this.z * w0 * this.vel, pv = this.vel;
      this.vel += acc * dt; this.lv += this.vel * dt;
      if (Math.abs(this.vel) < .02 && pv > .05 && !this.pour) this.A += this.W * .02 * Math.min(1, pv);          // sathga yetib to'xtaganda chayqaladi
      if (!this.sensor) this.tiltT = .03 * Math.sin(tt * .5) + .012 * Math.sin(tt * 1.27 + 2);          // ruxsat yo'q — juda sekin tebranish
      var ta = 38 * (this.tiltT - this.tilt) - 2 * .32 * Math.sqrt(38) * this.tv; this.tv += ta * dt; this.tilt += this.tv * dt;
      this.ph += dt * 7.2; this.A *= Math.exp(-dt * 1.15); this.A2 *= Math.exp(-dt * 1.6);
      this.ov += (this.ovT - this.ov) * Math.min(1, dt * .7);          // ortiqcha — rang sekin to'qlashadi
      for (var i = this.drops.length - 1; i >= 0; i--) { var d = this.drops[i]; d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.l -= dt; if (d.l <= 0 || d.y > this.surf(d.x, tt) + 6) this.drops.splice(i, 1); }
      if (this.dip && tt - this.dip.t > 1.4) this.dip = null;
      var busy = this.pour || this.drops.length || this.dip || this.A > .15 || Math.abs(this.vel) > .002 || Math.abs(target - this.lv) > .002 || this.sensor || Math.abs(this.ov - this.ovT) > .01;
      this.frame++; if (!busy && this.frame % 3) return;          // tinch holat — ~20 fps (sekin tebranish uchun yetarli, batareya tejaladi)
      this.draw(tt); this.rim();
    },
    mix: function (a, b, k) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(','); },
    draw: function (tt) {
      var c = this.ctx, W = this.W, r = W / 2, k = this.ov, x, N = 36;
      c.clearRect(0, 0, W, W); c.save(); c.beginPath(); c.arc(r, r, r, 0, Math.PI * 2); c.clip(); c.fillStyle = this.bg; c.fillRect(0, 0, W, W);
      var dk = this.dark ? 1.15 : 1;
      [[true, this.mix(this.cB, this.cO, k), .08 * dk + .1 * k], [false, this.mix(this.cA, this.cO, k), .11 * dk + .2 * k]].forEach(function (L) {
        c.beginPath(); c.moveTo(-2, W + 2); for (var i = 0; i <= N; i++) { x = W * i / N; c.lineTo(x, this.surf(x, tt, L[0])); } c.lineTo(W + 2, W + 2); c.closePath();
        c.fillStyle = 'rgba(' + L[1] + ',' + L[2].toFixed(3) + ')'; c.fill();
        if (!L[0]) { c.beginPath(); for (i = 0; i <= N; i++) { x = W * i / N; c[i ? 'lineTo' : 'moveTo'](x, this.surf(x, tt)); } c.strokeStyle = 'rgba(' + L[1] + ',' + (.42 + .2 * k).toFixed(3) + ')'; c.lineWidth = 1.4; c.stroke(); }
      }, this);
      if (this.pour && this.pour.p < 1.25) {          // choy oqimi: yuqoridan sirtgacha; oxirida yuqori uchi pastga tushib uziladi
        var p = this.pour.p, sx = r + r * .72, sy = this.surf(sx, tt), top = p < 1 ? 0 : sy * clamp((p - 1) / .25, 0, 1), head = p < .14 ? sy * p / .14 : sy;
        if (head > top + 1) { c.beginPath(); for (i = 0; i <= 12; i++) { var yy = top + (head - top) * i / 12; c[i ? 'lineTo' : 'moveTo'](sx + Math.sin(yy * .08 + tt * 9) * .8 + (yy / W) * 3, yy); }
          c.strokeStyle = 'rgba(' + this.mix(this.cA, this.cO, k) + ',' + (.5 * dk) + ')'; c.lineWidth = 4.2 * (p < 1 ? 1 : 1 - (p - 1) / .3); c.lineCap = 'round'; c.stroke(); }
      }
      c.fillStyle = 'rgba(' + this.mix(this.cA, this.cO, k) + ',' + (.5 * dk) + ')';
      this.drops.forEach(function (d) { c.beginPath(); c.arc(d.x, d.y, d.s, 0, Math.PI * 2); c.fill(); });
      c.restore();
    },
    rim: function () { var r = clamp(this.lv, 0, 1), a1 = Math.min(r, .5) * 360, a2 = Math.max(0, r - .5) * 360; this.m1.style.transform = 'rotate(' + a1 + 'deg)'; this.m2.style.transform = 'rotate(' + a2 + 'deg)'; this.c1.style.transform = 'rotate(' + (r * 360) + 'deg)'; this.c1.style.opacity = r > .01 ? 1 : 0; this.c0.style.opacity = r > .01 ? 1 : 0; },
    drop: function (xr) {          // ovqat tushdi: «chop» + tomchilar + chayqalish
      var W = this.W, x = W * (xr == null ? .5 : xr), y = this.surf(x, performance.now() / 1000);
      this.dip = { x: x, t: performance.now() / 1000, a: W * .05 }; this.A += W * .028; this.A2 += W * .018;
      for (var i = 0; i < 7; i++) { var a = -Math.PI / 2 + (i - 3) * .32 + (Math.random() - .5) * .2, sp = 120 + Math.random() * 90; this.drops.push({ x: x, y: y - 2, vx: Math.cos(a) * sp * .55, vy: Math.sin(a) * sp, l: .9, s: 1.4 + Math.random() * 1.6 }); }
      this.wake();
    },
    screenPt: function () { var r = this.cv.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + this.surf(this.W / 2, performance.now() / 1000) }; }
  };

  /* ---------- holat va yangilash ---------- */
  var odo, sayMood = '';
  function remain() { return GOAL - dayEaten(); }
  function bars(mode) {
    ['p', 'f', 'c'].forEach(function (k, j) { var el = $('#mb' + k), v = clamp(dayMac(k) / BASE.mac[k][1], 0, 1);
      el.style.transition = mode === 'instant' || R ? 'none' : 'transform ' + (mode === 'full' ? 1150 : 600) + 'ms var(--pour) ' + (mode === 'full' ? 420 + j * 130 : 0) + 'ms';
      if (mode === 'full') { el.style.transition = 'none'; el.style.setProperty('--v', 0); void el.offsetWidth; el.style.transition = 'transform 1150ms var(--pour) ' + (420 + j * 130) + 'ms'; }
      el.style.setProperty('--v', v.toFixed(3)); $('#mv' + k).textContent = Math.round(dayMac(k)); });
    $$('.pb').forEach(function (el) { el.style.transition = mode === 'full' && !R ? 'none' : el.style.transition; if (mode === 'full' && !R) { el.style.setProperty('--v', 0); void el.offsetWidth; el.style.transition = 'transform 1150ms var(--pour) 700ms'; } el.style.setProperty('--v', el.getAttribute('data-v')); });
  }
  function totals(mode) {
    var e = dayEaten(), rem = GOAL - e, over = rem < 0;
    $('#lbl').textContent = over ? t('overL') : t('left'); odo.set(Math.abs(rem), mode);
    $('#eaten').textContent = fmt(e); if (S.sel === WD) { $('#eaten2').textContent = fmt(S.eaten); $('#qa1h').textContent = t('qa1h', { n: fmt(Math.max(0, GOAL - S.eaten)) }); }
    $('#cup').setAttribute('aria-label', (over ? t('overL') : t('left')) + ' ' + fmt(Math.abs(rem)) + ' ' + t('kcal'));
    $('#steam').classList.toggle('on', !over && rem <= GOAL * .03);
    mood();
  }
  function mood(force) {
    var m = moodSel !== 'auto' ? moodSel : autoMood();
    var ch = $('.ch'); ch.setAttribute('data-m', m); $('#adv').classList.toggle('zz', m === 'sleep');
    if (m !== sayMood || force) { sayMood = m; var p = $('#say'); p.textContent = Z.tf('say', m); p.classList.remove('new'); void p.offsetWidth; p.classList.add('new'); talk(); }
  }
  /* Holat — ko'rsatilayotgan gapning ohangi (say.happy — maqtov, think — taklif/o'ylash, joke — hazil, worry — ogohlantirish).
   * «Uxlayotgan» — faqat tunda (23:00–06:00) va maslahat yo'q paytda: ogohlantirish bo'lsa, tunda ham tashvishli. */
  function autoMood() {
    var r = remain(), h = new Date().getHours();
    if (r < 0) return 'worry';
    if (h >= 23 || h < 6) return 'sleep';
    if (r <= GOAL * .03) return 'happy';
    return 'think';
  }
  function talk() { if (R) return; var m = $('.ch .st.' + $('.ch').getAttribute('data-m') + ' .mouth'); if (!m) return; m.classList.remove('talk'); void m.getBoundingClientRect(); m.classList.add('talk'); setTimeout(function () { m.classList.remove('talk'); }, 1300); }

  /* ---------- maslahatchi tirikligi: nafas (CSS), ko'z qisish, ko'z barmoqqa/ovqatga qaraydi ---------- */
  var lookT;
  function look(x, y, hold) {
    var ch = $('.ch'), r = ch.getBoundingClientRect(), cx = r.left + r.width * .5, cy = r.top + r.height * .52, dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, m = Math.min(2.6, d / 40);
    $('.ch .look').style.transform = 'translate(' + (dx / d * m).toFixed(2) + 'px,' + (dy / d * m * .8).toFixed(2) + 'px)';
    clearTimeout(lookT); lookT = setTimeout(function () { $('.ch .look').style.transform = ''; }, hold || 1600);
  }
  function blinkLoop() {
    if (R) return;
    setTimeout(function () { if (!document.hidden) { var e = $$('.ch .eye'); e.forEach(function (x) { x.classList.add('shut'); }); setTimeout(function () { e.forEach(function (x) { x.classList.remove('shut'); }); if (Math.random() < .25) setTimeout(function () { e.forEach(function (x) { x.classList.add('shut'); }); setTimeout(function () { e.forEach(function (x) { x.classList.remove('shut'); }); }, 120); }, 200); }, 130); } blinkLoop(); }, 2600 + Math.random() * 3600);
  }

  /* ---------- kirish: kuniga birinchi — to'liq; keyin — qisqa ---------- */
  function intro(full) {
    var ratio = dayEaten() / GOAL;
    if (R) { Cup.set(ratio, { jump: true }); Cup.draw(0); Cup.rim(); totals('instant'); bars('instant'); return; }
    if (full) {
      Cup.lv = 0; Cup.vel = 0; Cup.A = 0; Cup.set(ratio, { k: 26, z: .32 }); Cup.pour = { t0: performance.now() / 1000 + .15, d: 1.0, to: ratio, p: 0 }; clearTimeout(Cup.guard); Cup.guard = setTimeout(function () { if (Cup.pour) { Cup.pour = null; Cup.draw(performance.now() / 1000); } }, 1700);
      odo.v = 0; odo.s = null; setTimeout(function () { totals('spin'); }, 260);
      bars('full'); $$('.meals .ill').forEach(function (s) { s.classList.remove('draw'); void s.getBoundingClientRect(); });
      drawOnView(true); setTimeout(talk, 900);
    } else {
      Cup.lv = ratio * .82; Cup.vel = 0; Cup.set(ratio, { k: 30, z: .5 }); Cup.A = Cup.W * .01; totals('instant'); bars('short');
    }
  }
  var io;
  function drawOnView(force) {          // illyustratsiyalar ekranda birinchi ko'ringanda chizilib chiqadi
    if (R || !window.IntersectionObserver) return;
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('draw'); io.unobserve(e.target); } }); }, { threshold: .6 });
    $$('.meals .ill').forEach(function (s) { if (force) s.classList.remove('draw'); io.observe(s); });
  }

  /* ---------- kunlar: sath o'sha kunga oqib o'tadi, raqamlar aylanadi ---------- */
  function pill(i, inst) { var b = $('[data-day="' + i + '"]'), w = $('#wk'), p = $('#pill'); var x = b.offsetLeft + b.offsetWidth / 2 - 18; if (inst || R) p.style.transition = 'none'; p.style.transform = 'translateX(' + x + 'px)'; if (inst) { void p.offsetWidth; p.style.transition = ''; } $$('.wk button').forEach(function (x2) { x2.classList.toggle('sel', +x2.getAttribute('data-day') === i); }); void w; }
  function selDay(i) {
    if (WEEK[i].fu || i === S.sel) return; S.sel = i; pill(i);
    Cup.set(dayEaten() / GOAL, { k: 9, z: .85 }); totals('roll'); bars('short'); $('#back').classList.toggle('on', i !== WD);
  }

  /* ---------- ovqat qo'shish: «+» → taom (2 bosish) → piyolaga uchib tushadi ---------- */
  var addMeal = 'd';
  var shT;
  function sheet(on, meal) {          // yopiq oyna — hidden + inert: sahifa oxirida ham, ekran o'quvchida ham yo'q
    if (meal) { addMeal = meal; $('#qpMeal').textContent = t(meal); }
    var sh = $('#sheet'), sc = $('#scrim'); clearTimeout(shT);
    if (on) { sh.hidden = sc.hidden = false; sh.inert = false; void sh.offsetWidth; sh.classList.add('on'); sc.classList.add('on'); var f = $('[data-food]', sh); if (f) f.focus({ preventScroll: true }); }
    else { if (sh.contains(document.activeElement)) document.activeElement.blur(); sh.classList.remove('on'); sc.classList.remove('on'); sh.inert = true; shT = setTimeout(function () { sh.hidden = sc.hidden = true; }, R ? 0 : 420); }
  }
  function autoMeal() { var h = new Date().getHours() + new Date().getMinutes() / 60; return h >= 5 && h < 10.5 ? 'b' : h < 15.5 ? 'l' : h < 18 ? 's' : h < 23 ? 'd' : 's'; }
  function addFood(k, fromEl) {
    if (S.sel !== WD) { S.sel = WD; pill(WD); $('#back').classList.remove('on'); }
    var r0 = fromEl.getBoundingClientRect(); sheet(false);
    var cup = $('#cup').getBoundingClientRect();
    var go = function () { fly(k, r0, function () { land(k); }); };
    if (cup.bottom < 60 || cup.top > innerHeight - 120) { window.scrollTo({ top: 0, behavior: R ? 'auto' : 'smooth' }); setTimeout(go, R ? 0 : 420); } else go();
  }
  function fly(k, r0, done) {
    if (R) { done(); return; }
    var el = document.createElement('div'); el.className = 'fly'; el.innerHTML = ill(k); document.body.appendChild(el);
    var t0 = performance.now(), D = 760, sx = r0.left + r0.width / 2 - 24, sy = r0.top + r0.height / 2 - 24;
    (function f(ts) {
      var p = clamp((ts - t0) / D, 0, 1), e = p * p * (3 - 2 * p), q = Cup.screenPt(), tx = q.x - 24, ty = q.y - 30;
      var cx = (sx + tx) / 2, cy = Math.min(sy, ty) - 120, x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * tx, y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * ty;
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (p * 220).toFixed(0) + 'deg) scale(' + (1 - .45 * e).toFixed(3) + ')'; el.style.opacity = p > .9 ? (1 - p) * 10 : 1;
      if (p < .55) look(x + 24, y + 24, 900); else look(q.x, q.y, 1200);
      if (p < 1) requestAnimationFrame(f); else { el.remove(); done(); }
    })(t0);
  }
  function land(k) {
    var F = FOOD[k]; S.eaten += F.k; S.mac.p += F.p; S.mac.f += F.f; S.mac.c += F.c;
    var m = S.meals.filter(function (x) { return x.k === addMeal; })[0]; m.items.push([k, 0, 1]);
    Cup.drop(.5); Cup.set(S.eaten / GOAL, { k: 16, z: .45 }); totals('roll'); bars('short'); Z.haptic();
    var sec = $('[data-ml="' + addMeal + '"]'); sec.outerHTML = mealHtml(m); m.items[m.items.length - 1][2] = 0;
    var it = $('[data-ml="' + addMeal + '"] .it:last-child'); if (it) { var sv = $('svg', it); if (!R) sv.classList.add('draw'); }
    bindAdd(); talk(); toast(t('added') + ' · ' + Z.tf('food', k));
  }
  var tt;
  function toast(msg) { var el = $('#toast'); el.textContent = msg; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, 1700); }
  function bindAdd() { $$('[data-add]').forEach(function (b) { b.onclick = function () { sheet(true, b.getAttribute('data-add')); }; }); }

  /* ---------- telefon qiyshayishi (iOS: birinchi bosishda ruxsat) ---------- */
  var orientOK = false;
  function orient() {
    if (orientOK || R) return;
    var on = function () { orientOK = true; window.addEventListener('deviceorientation', function (e) { if (e.gamma == null) return; Cup.sensor = true; Cup.tiltT = clamp(-e.gamma, -32, 32) * Math.PI / 180; Cup.wake(); }); panelNote(); };
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then(function (s) { if (s === 'granted') on(); else panelNote('yoq'); }).catch(function () { panelNote('yoq'); });
    else if ('DeviceOrientationEvent' in window) on();
  }

  /* ---------- prototip paneli: fon, tun, ism, holat, «Qayta ko'rish» ---------- */
  function panel() {
    var cur = Z.LANG, b = document.createElement('div'); b.className = 'dz2'; b.setAttribute('data-cyr', 'skip');
    var P = function (a, v, lbl, on) { return '<button type="button" data-p="' + a + '" data-v="' + v + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + lbl + '</button>'; };
    b.innerHTML = '<div class="r"><div class="g"><a href="./">A</a>' + ['uz', 'cyr', 'ru'].map(function (l) { return '<a href="?lang=' + l + '"' + (l === cur ? ' aria-current="true"' : '') + '>' + (l === 'uz' ? 'UZ' : l === 'cyr' ? 'ЎЗ' : 'RU') + '</a>'; }).join('') + '</div>' +
      '<div class="g"><span class="lb">Fon</span>' + ['1', '2', '3'].map(function (f) { return P('fon', f, f, fon === f); }).join('') + P('tun', '1', 'Tun', theme === 'dark') + '<button type="button" class="more" data-p="more">Sinov ▾</button></div></div>' +
      '<div class="tools"><div class="g"><span class="lb">Qayta ko\'rish</span>' + [['open', 'Ochilish'], ['add', 'Ovqat qo\'shish'], ['days', 'Kunlar'], ['goal', 'Maqsadga yetish'], ['over', 'Me\'yordan oshish'], ['draw', 'Chizilish'], ['mac', 'Makro'], ['reset', 'Asl holat']].map(function (x) { return '<button type="button" data-p="re" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="g"><span class="lb">Maslahatchi</span>' + [['auto', 'Avto'], ['happy', 'Xursand'], ['think', 'O\'ychan'], ['joke', 'Hazilkash'], ['worry', 'Tashvishli'], ['sleep', 'Uxlayotgan']].map(function (x) { return P('mood', x[0], x[1], moodSel === x[0]); }).join('') + '</div>' +
      '<div class="g"><span class="lb">Ism</span>' + Z.arr('names').map(function (n, j) { return P('ism', j, n, j === nameI); }).join('') + '</div>' +
      '<div class="g"><span class="lb">Qiyshayish</span><button type="button" data-p="tilt">Ruxsat so\'rash</button><span class="lb" id="tiltNote">' + (R ? 'reduced-motion yoqilgan — animatsiya o\'chiq' : 'piyolani bosing') + '</span></div></div>';
    document.body.insertBefore(b, document.body.firstChild);
    b.addEventListener('click', function (e) {
      var x = e.target.closest('[data-p]'); if (!x) return; var p = x.getAttribute('data-p'), v = x.getAttribute('data-v');
      if (p === 'more') { b.classList.toggle('open'); return; }
      if (p === 'fon') { fon = v; ls('fon', v); H.setAttribute('data-fon', v); }
      if (p === 'tun') { theme = theme === 'dark' ? 'light' : 'dark'; ls('theme', theme); H.setAttribute('data-theme', theme); $('meta[name=theme-color]').setAttribute('content', theme === 'dark' ? '#1C1A18' : '#FAF8F5'); }
      if (p === 'mood') { moodSel = v; ls('mood', v); mood(true); }
      if (p === 'ism') { nameI = +v; ls('ism', v); $('#nm').textContent = Z.arr('names')[nameI]; talk(); }
      if (p === 'tilt') orient();
      if (p === 're') replay(v);
      $$('[data-p="' + p + '"]', b).forEach(function (y) { if (y.hasAttribute('aria-pressed')) y.setAttribute('aria-pressed', p === 'tun' ? String(theme === 'dark') : String(y === x)); });
      if (p === 'fon' || p === 'tun') { Cup.colors(); Cup.draw(performance.now() / 1000); }
    });
  }
  function panelNote(s) { var n = $('#tiltNote'); if (n) n.textContent = s === 'yoq' ? 'ruxsat berilmadi — sekin tebranish' : 'yoqildi — telefonni qiyshaytiring'; }
  function replay(v) {
    window.scrollTo({ top: 0, behavior: 'auto' }); var dz = $('.dz2'); if (dz) dz.classList.remove('open');
    if (v === 'open') { if (S.sel !== WD) { S.sel = WD; pill(WD, true); $('#back').classList.remove('on'); } intro(true); }
    if (v === 'add') { sheet(true, autoMeal()); setTimeout(function () { var b = $('[data-food="osh"]'); addFood('osh', b); }, 900); }
    if (v === 'days') { var p = WD > 0 ? WD - 1 : null; if (p == null) { toast('Bugun dushanba — o\'tgan kun yo\'q'); return; } selDay(p); setTimeout(function () { selDay(WD); }, 2000); }
    if (v === 'goal') { setEaten(GOAL - 18); }
    if (v === 'over') { setEaten(GOAL + 240); }
    if (v === 'draw') { var m = $('#meals'); m.scrollIntoView({ behavior: 'auto', block: 'center' }); $$('.meals .ill').forEach(function (s) { s.classList.remove('draw'); void s.getBoundingClientRect(); s.classList.add('draw'); }); }
    if (v === 'mac') bars('full');
    if (v === 'reset') { reset(); render(); boot(false); }
  }
  function setEaten(v) { if (S.sel !== WD) { S.sel = WD; pill(WD); $('#back').classList.remove('on'); } var k = v / S.eaten; S.eaten = v; ['p', 'f', 'c'].forEach(function (x) { S.mac[x] *= k; }); Cup.set(v / GOAL, { k: 10, z: .7 }); totals('roll'); bars('short'); }

  /* ---------- ishga tushirish ---------- */
  function boot(first) {
    odo = new Odo($('#odo'));
    Cup.init(); Cup.m1 = $('#m1'); Cup.m2 = $('#m2'); Cup.c0 = $('#cap0'); Cup.c1 = $('#cap1');
    pill(WD, true); bindAdd();
    $('#back').onclick = function () { selDay(WD); };
    $$('.wk button').forEach(function (b) { b.onclick = function () { selDay(+b.getAttribute('data-day')); }; });
    $('#navAdd').onclick = function () { sheet(true, autoMeal()); };
    $$('#sheet [data-food]').forEach(function (b) { b.onclick = function () { addFood(b.getAttribute('data-food'), $('svg', b)); }; });
    $('#cup').onclick = function (e) { orient(); if (!R) { Cup.A += Cup.W * .02; Cup.wake(); } look(e.clientX, e.clientY); };
    var water = BASE.water[0];
    $('#wadd').onclick = function () { water += 250; $('#wv').textContent = fmt(water); var w = $('#wbar'); w.style.transition = 'transform 600ms var(--pour)'; w.style.setProperty('--v', Math.min(1, water / BASE.water[1])); Z.haptic(); toast(t('added') + ' · +250 ' + t('ml')); };
    var day = new Date().toISOString().slice(0, 10), full = first && ls('intro') !== day; if (first) ls('intro', day);
    if (first === false) full = false;
    intro(full); if (!full) drawOnView(false);
    
  }
  render(); panel(); boot(true); blinkLoop();
  $('#scrim').onclick = function () { sheet(false); };
  document.addEventListener('pointerdown', function (e) { if (!e.target.closest('.dz2')) look(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener('pointermove', function (e) { if (e.buttons) look(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener('visibilitychange', function () { H.classList.toggle('paused', document.hidden); if (!document.hidden) Cup.wake(); });
  window.KFDZ = { replay: replay, Cup: Cup, S: S };          // ekran yozuvi (video) uchun
}());

/* kalki.uz — KalkiFit «Dasturxon» (A) Bugun ekrani: piyola (3/4 ko'rinish, ichida choy va bug'), raqam g'ildiragi, ovqat uchib tushishi, maslahatchi qiyofasi.
 * Faqat KO'RINISH: hech narsa hisoblamaydi va saqlamaydi — qiymatlarni ilova (assets/kalkifit-app.js renderToday) beradi.
 * Qoidalar: SVG + faqat transform/opacity (CSS); bug' piyola ko'rinib turganda doimiy, yaltiroq 20 s tinchlikdan keyin to'xtaydi; sahifa yashirilsa yoki piyola ekrandan chiqsa — hammasi to'xtaydi;
 * reduced-motion — statik; sensor/ruxsat YO'Q (v131) — bosishda yuzada halqa to'lqin. Prototip: /kalkifit-dz/a.html */
(function (root, f) { root.KalkiPiyola = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var R = false;
  try { R = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { R = false; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- hisoblagich g'ildiragi: har ustun — bitta raqam oynasi (1.24em); raqamlar orasidagi qadam 2.2em → aylanayotganda qo'shni raqam ko'rinmaydi.
     Raqamlar ::before matnida (DOM matni emas) — ekran o'quvchi va testlar haqiqiy sonni #kLeft dan o'qiydi. ---------- */
  var P = 2.2, O = -0.48;
  function ty(i) { return 'translateY(' + (-i * P + O).toFixed(3) + 'em)'; }
  function odoHtml(s, pre) {
    return (pre ? '<span class="pf"></span>' : '') + String(s).split('').map(function (ch) {
      return /\d/.test(ch) ? '<span class="c"><span class="s" style="transform:' + ty(10 + +ch) + '"></span></span>' : '<span class="sp"></span>';
    }).join('');
  }
  function Odo(el) { this.el = el; this.s = el ? el.getAttribute('data-s') : null; }
  Odo.prototype.set = function (s, mode, pre) {
    var el = this.el; if (!el) return; s = String(s); var prev = this.s, digs = s.replace(/\D/g, '').split('').map(Number), pd = prev ? prev.replace(/\D/g, '').split('').map(Number) : [], n = digs.length;
    var rebuild = prev == null || prev.length !== s.length || mode === 'spin' || !!pre !== el.classList.contains('pre');
    el.classList.toggle('pre', !!pre); el.setAttribute('data-s', s); this.s = s;
    if (rebuild) el.innerHTML = odoHtml(s, pre);
    var cols = $$('.c>.s', el);
    if (R || mode === 'instant') { $$('.c>.s', el).forEach(function (st, j) { st.getAnimations && st.getAnimations().forEach(function (a) { a.cancel(); }); st.style.transform = ty(10 + digs[j]); }); return; }
    var dir = mode === 'down' ? -1 : 1;
    digs.forEach(function (d, j) {
      var st = cols[j], from, to, dur, delay;
      if (mode === 'spin' || rebuild) { from = 0; to = 10 + d; dur = 700 + 140 * j; delay = 30 * j; }          // ochilish: chapdan o'ngga, birliklar eng ko'p aylanadi
      else { var o = pd[j]; if (o === d) return; from = 10 + o; to = dir < 0 ? (d < o ? 10 + d : d) : (d > o ? 10 + d : 20 + d); dur = 560; delay = 45 * (n - 1 - j); }
      if (st.getAnimations) st.getAnimations().forEach(function (a) { a.cancel(); });
      st.style.transform = ty(to);
      if (st.animate) { var a = st.animate([{ transform: ty(from) }, { transform: ty(to) }], { duration: dur, delay: delay, easing: 'cubic-bezier(.2,1.12,.36,1)', fill: 'backwards' }); a.onfinish = function () { st.style.transform = ty(10 + d); }; }
    });
  };

  /* ---------- piyola (v132): o'zbek piyolasi, biroz tepadan (3/4) — bitta izchil perspektiva; SVG + CSS (faqat transform/opacity, canvas va rAF sikli yo'q).
     Geometriya (viewBox 200 × 128): og'iz — to'liq ellips (rx 100, ry 24 — balandligi enining 24 %), umumiy balandlik ~118 (eni : balandlik ≈ 1,7 : 1), tag halqasi eni 40 %.
     Choy faqat og'iz ichida: yuzasi — og'iz ellipsi bilan bir xil nisbatdagi ellips; sath (yeyilgan ulush) uni pastdagi tubdan gardishgacha ko'taradi va kattalashtiradi (transform).
     Bug' — 4 ta CSS tola (raqam/«kkal» ustiga chiqmaydi — fit()), piyola ko'rinib turganda doimiy; ekran/piyola ko'rinmasa — to'xtaydi; reduced-motion — statik.
     Telefon qiyshayishi/sensor/ruxsat YO'Q (v131) — bosish nuqtasidan yuzada halqa to'lqin. ---------- */
  var NS = 'http://www.w3.org/2000/svg', IDLE = 20000, uid = 0;
  function lvl(t) { var e = clamp(t, 0, 1); return { s: (40 + 55 * e) / 95, y: 38 - 13.5 * e }; }          // sath → choy ellipsi masshtabi va markazi (tub: rx 40, y 38 — og'izning pastki-markaziy qismi · gardish: rx 95, y 24,5)
  var STM = [{ dx: -84, sx: -20 }, { dx: -27, sx: -6 }, { dx: 25, sx: 7 }, { dx: 84, sx: 20 }];          // bug' tolalari: choy markazidan og'ish (masshtab bilan) va yuqorida chetga siljish (viewBox birligida)
  function svgHtml() {
    var u = 'kp' + (++uid), body = 'M0,24C1,31 3,42 9,54C20,78 40,96 66,103Q100,111 134,103C160,96 180,78 191,54C197,42 199,31 200,24A100,24 0 0 1 0,24Z', inner = 'M5,25A95,21.5 0 1 0 195,25A95,21.5 0 1 0 5,25Z';
    var sd = 'M0,0c-4.5,-5 4.5,-10 0,-15c-4.5,-5 4.5,-10 0,-15', st = STM.map(function (a, i) { return '<g class="kp-sw"><g class="kp-s s' + i + '"><path class="h" d="' + sd + '" stroke="url(#' + u + 'g)"/><path class="c" d="' + sd + '" stroke="url(#' + u + 'g)"/></g></g>'; }).join('');
    return '<svg class="kp-liq" viewBox="0 0 200 128" focusable="false"><defs>'
      + '<linearGradient id="' + u + 'b" x1="0" x2="1"><stop offset="0" style="stop-color:var(--a-pc-sh)"/><stop offset=".3" style="stop-color:var(--a-pc-hi)"/><stop offset=".62" style="stop-color:var(--a-pc)"/><stop offset="1" style="stop-color:var(--a-pc-sh)"/></linearGradient>'
      + '<linearGradient id="' + u + 'i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--a-pc-in)"/><stop offset="1" style="stop-color:var(--a-pc-fl)"/></linearGradient>'
      + '<radialGradient id="' + u + 't" cx=".5" cy=".42" r=".62"><stop offset="0" style="stop-color:rgb(var(--a-tea-b))"/><stop offset=".55" style="stop-color:rgb(var(--a-tea-a))"/><stop offset="1" style="stop-color:rgb(var(--a-tea-d))"/></radialGradient>'
      + '<radialGradient id="' + u + 'h"><stop offset="0" style="stop-color:var(--a-cup-sha)"/><stop offset="1" style="stop-color:var(--a-cup-sha);stop-opacity:0"/></radialGradient>'
      + '<linearGradient id="' + u + 'g" x1="0" y1="1" x2="0" y2="0"><stop offset="0" style="stop-color:var(--a-stm);stop-opacity:0"/><stop offset=".28" style="stop-color:var(--a-stm)"/><stop offset=".7" style="stop-color:var(--a-stm);stop-opacity:.75"/><stop offset="1" style="stop-color:var(--a-stm);stop-opacity:0"/></linearGradient>'
      + '<radialGradient id="' + u + 'w"><stop offset=".8" style="stop-color:var(--a-tea-sh)"/><stop offset="1" style="stop-color:var(--a-tea-sh);stop-opacity:0"/></radialGradient>'
      + '<clipPath id="' + u + 's"><path d="M-120,-300H320V25H195A95,21.5 0 0 1 5,25H-120Z"/></clipPath>'
      + '<clipPath id="' + u + 'c"><path d="' + inner + '"/></clipPath><clipPath id="' + u + 'k"><path d="' + body + '"/></clipPath></defs>'
      + '<ellipse class="kp-sh" cx="100" cy="119" rx="70" ry="7" fill="url(#' + u + 'h)"/>'
      + '<path class="kp-ft" d="M63,103C63,108 64,111 67,112.5A33,6.5 0 0 0 133,112.5C136,111 137,108 137,103Z"/>'
      + '<path class="kp-bd" d="' + body + '" fill="url(#' + u + 'b)"/>'
      + '<g clip-path="url(#' + u + 'k)" class="kp-pat"><path class="l" d="M0,31A100,24 0 0 0 200,31"/><path class="m" d="M2,35.5A98,24 0 0 0 198,35.5"/><path class="l" d="M3,40A97,24 0 0 0 197,40"/></g>'
      + '<path class="kp-bo" d="' + body + '"/>'
      + '<ellipse class="kp-lip" cx="100" cy="24" rx="100" ry="24"/>'
      + '<g clip-path="url(#' + u + 'c)"><path d="' + inner + '" fill="url(#' + u + 'i)"/><ellipse class="kp-fl" cx="100" cy="38" rx="40" ry="9.6"/>'
      + '<g class="kp-tea"><ellipse class="kp-tsh" cy="1.6" rx="111" ry="28" fill="url(#' + u + 'w)"/><ellipse rx="95" ry="21.5" fill="url(#' + u + 't)"/><g class="kp-hl"><path d="M-60,-9Q-18,-18 28,-15"/></g><g class="kp-rp"></g></g></g>'
      + '<ellipse class="kp-dome" cx="100" cy="23.2" rx="97" ry="22.6" fill="url(#' + u + 't)"/>'
      + '<path class="kp-in" d="' + inner + '"/>'
      + '<g clip-path="url(#' + u + 's)"><g class="kp-stm">' + st + '</g></g></svg>';          // bug' old devor ortida qolmaydi: faqat gardish chizig'idan yuqorida va og'iz ichida ko'rinadi
  }
  var ALL = [];          // hamma piyola nusxalari (Bugun + tanishtiruv): sahifa yashirilsa/ochilsa — hammasi
  function CupC() { this.lv = 0; this.tgt = 0; this.ov = 0; this.pour = null; this.run = false; this.vis = true; this.W = 200; this.box = null; this.svg = null; this.t0 = 0; this.sd = 0; ALL.push(this); }
  CupC.prototype = {
    bind: function (box) {
      if (!box) return false; var sv = $('svg.kp-liq', box); if (!sv) return false;
      if (sv === this.svg) return true;
      this.svg = sv; this.box = box; this.tea = $('.kp-tea', sv); this.stm = $('.kp-stm', sv); this.rp = $('.kp-rp', sv); this.cup = sv.parentNode;
      this.place(this.tgt, false); getComputedStyle(this.tea).transform;          // qayta chizilgan SVG — avvalgi sathdan boshlanadi (o'tish noldan/to'liqdan emas)
      var self = this; if (this.io) this.io.disconnect();
      if (window.ResizeObserver) { if (this.ro) this.ro.disconnect(); (this.ro = new ResizeObserver(function () { if (self.rf) return; self.rf = requestAnimationFrame(function () { self.rf = 0; self.fit(); }); })).observe(box); }
      if (window.IntersectionObserver) (this.io = new IntersectionObserver(function (es) { self.vis = es[es.length - 1].isIntersecting; if (self.vis) self.wake(); else self.sleep(); })).observe(box);
      box.__kpC = this; if (!box.__kpT) { box.__kpT = 1; box.addEventListener('pointerdown', function (e) { touchAt(box, e); }, { passive: true }); }          // bosish — shu nuqtadan halqa to'lqin; hisob oynasini ham ochadi (ilova 'xkcal')
      return true;
    },
    place: function (t, anim) {          // choy sathi (transform) + bug' choy yuzasidan chiqadi
      if (!this.tea) return; var q = lvl(t), cl = this.cup.classList;
      cl.toggle('kp-anim', !!anim && !R);
      this.tea.style.transform = 'translate(100px,' + q.y.toFixed(2) + 'px) scale(' + q.s.toFixed(4) + ')'; this.tea.style.opacity = t > .004 ? 1 : 0;
      this.stm.style.transform = 'translate(0,' + (q.y - 3).toFixed(2) + 'px)'; this.fit(t);
      cl.toggle('kp-empty', t <= .004); cl.toggle('ovr', this.tgt > 1.0001);
    },
    fit: function (t) {          // har tola qancha ko'tarilishi mumkin: raqam/«kkal»/yorliq ustiga chiqmaydi (yonidan yoki ostidagi zonada), eng ko'pi ~60 % piyola balandligi
      if (!this.svg) return; var q = lvl(Math.min(1, t == null ? this.tgt : t)), sr = this.svg.getBoundingClientRect(), k = sr.width / 200; if (!k) return;
      var bx = [], txt = $('.kp-txt', this.box); if (txt) [].forEach.call(txt.querySelectorAll('small,.kp-n>b,.kp-txt>span:last-child'), function (e) { var r = document.createRange(); r.selectNodeContents(e); var b = r.getBoundingClientRect(); if (b.width) bx.push(b); });
      var ws = $$('.kp-sw', this.svg), y0 = sr.top + (q.y - 3) * k;
      STM.forEach(function (a, i) {
        var w = ws[i]; if (!w) return; var x0 = 100 + a.dx * q.s, l = sr.left + Math.min(x0, x0 + a.sx) * k - 9 * k, rr = sr.left + Math.max(x0, x0 + a.sx) * k + 9 * k, mr = 70;
        bx.forEach(function (b) { if (b.right + 4 > l && b.left - 4 < rr) mr = Math.min(mr, (y0 - b.bottom - 3) / k); });
        mr = Math.max(6, mr); var sy = Math.min(1.3, mr / 45), my = -(mr - 30 * sy);
        w.setAttribute('transform', 'translate(' + x0.toFixed(1) + ',0)'); var g = w.firstChild; g.style.setProperty('--sy', sy.toFixed(3)); g.style.setProperty('--ty', my.toFixed(1) + 'px'); g.style.setProperty('--sx', a.sx + 'px');
      });
    },
    set: function (ratio, o) {
      o = o || {}; this.tgt = clamp(ratio, 0, 1.2); this.ov = this.tgt > 1 ? 1 : 0; var self = this;
      if (o.from != null && !R) { this.place(o.from, false); this.svg.getBoundingClientRect(); requestAnimationFrame(function () { self.place(self.tgt, true); }); }          // ochilish: pastdan silliq ko'tariladi (700 ms)
      else this.place(this.tgt, !o.jump);
      this.lv = this.tgt; this.wake();
    },
    wake: function () {
      if (!this.cup) return; var cl = this.cup.classList;
      if (R || !this.vis || document.hidden || this.tgt <= .004) { this.sleep(); return; }
      if (this.sd > Date.now()) { var me = this; clearTimeout(this.tmS); this.tmS = setTimeout(function () { me.wake(); }, this.sd - Date.now()); return; }          // tanishtiruv: avval choy ko'tariladi, keyin bug'
      cl.remove('kp-off'); cl.add('kp-on', 'kp-hlon'); this.run = true;          // bug' — piyola ko'rinib turgan paytda doimiy (faqat CSS transform/opacity)
      clearTimeout(this.tmI); this.tmI = setTimeout(function () { cl.remove('kp-hlon'); }, IDLE);          // boshqa harakat (yaltiroq siljishi) — 20 s tinchlikdan keyin to'xtaydi (batareya)
    },
    sleep: function () { clearTimeout(this.tmI); clearTimeout(this.tmS); this.run = false; if (this.cup) { this.cup.classList.remove('kp-on', 'kp-hlon', 'kp-boost'); this.cup.classList.add('kp-off'); } },          // piyola ekrandan chiqdi / sahifa yashirildi / bo'sh — hammasi to'xtaydi
    settle: function () {},
    draw: function () {},
    boost: function () { if (R || !this.cup) return; var cl = this.cup.classList; cl.add('kp-boost'); clearTimeout(this.tmB); this.tmB = setTimeout(function () { cl.remove('kp-boost'); }, 2600); },          // ovqat qo'shildi — bug' 2–3 s kuchayadi
    ripple: function (x) {          // x — viewBox birligida (0…200)
      if (R || !this.rp || this.tgt <= .004) return; var q = lvl(Math.min(1, this.tgt)), lx = clamp((x - 100) / q.s, -60, 60), e = document.createElementNS(NS, 'ellipse');
      e.setAttribute('cx', lx.toFixed(1)); e.setAttribute('cy', '0'); e.setAttribute('rx', '34'); e.setAttribute('ry', '8.1'); this.rp.appendChild(e);
      while (this.rp.childNodes.length > 3) this.rp.removeChild(this.rp.firstChild);
      if (e.animate) { var a = e.animate([{ transform: 'scale(.12)', opacity: .9 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: 1300, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }); a.onfinish = function () { e.remove(); }; } else e.remove();
      this.wake();
    },
    drop: function () { this.ripple(100); this.boost(); this.wake(); },
    screenPt: function () { if (!this.svg || !this.svg.isConnected) return null; var r = this.svg.getBoundingClientRect(), k = r.width / 200; return { x: r.left + 100 * k, y: r.top + lvl(Math.min(1, this.tgt)).y * k }; },
    destroy: function () { if (this.io) this.io.disconnect(); if (this.ro) this.ro.disconnect(); this.sleep(); var i = ALL.indexOf(this); if (i >= 0) ALL.splice(i, 1); }          // nusxa olib tashlandi (tanishtiruv yopildi)
  };
  var Cup = new CupC();          // Bugun ekranidagi asosiy piyola

  /* ---------- piyola belgilanishi (#kcalBtn ichida). Raqam: ko'rinadigan g'ildirak (#kOdo, aria-hidden) + haqiqiy matn #kLeft (shaffof, ustida — o'qish va sanash uchun) ---------- */
  function cupHtml(o) {
    if (o.plain) return '<span class="kp-cup kp-off" aria-hidden="true">' + svgHtml() + '</span><span class="kv-ctr kp-txt">' + (o.a ? '<small>' + esc(o.a) + '</small>' : '') + '<span class="kp-n"><b>' + esc(o.b) + '</b></span><span>' + esc(o.c) + '</span></span>';          // tanishtiruv: o'sha piyola, oddiy raqam (g'ildiraksiz)
    return '<span class="kp-cup kp-off" aria-hidden="true">' + svgHtml() + '</span>'
      + '<span class="kv-ctr kp-txt"><small>' + esc(o.a) + '</small><span class="kp-n"><span class="kp-odo' + (o.pre ? ' pre' : '') + '" id="kOdo" aria-hidden="true" data-s="' + esc(o.s) + '">' + odoHtml(o.s, o.pre) + '</span><b id="kLeft" data-n="' + o.n + '"' + (o.pre ? ' data-pre="' + o.pre + '"' : '') + '>' + esc(o.b) + '</b></span><span>' + esc(o.c) + '</span></span>';
  }

  /* ---------- holatni ko'rsatish: ilova render'dan keyin chaqiradi ---------- */
  var odo = null;
  function show(o) {          // o: { ratio, s (formatlangan son), pre, mode: full|short|flow|add|same|instant }
    var box = $('#kcalBtn'); if (!box || !Cup.bind(box)) return;
    var el = $('#kOdo'); if (!odo || odo.el !== el) { odo = new Odo(el); odo.s = null; }
    var m = R ? 'instant' : o.mode, wasOver = Cup.tgt > 1.0001;
    if (m === 'full') { Cup.set(o.ratio, { from: 0 }); el.setAttribute('data-s', ''); odo.s = null; setTimeout(function () { odo.set(o.s, 'spin', o.pre); }, 240); }
    else if (m === 'short') { Cup.set(o.ratio, { from: o.ratio * .82 }); odo.set(o.s, 'instant', o.pre); }
    else if (m === 'flow' || m === 'add') { Cup.set(o.ratio); odo.set(o.s, o.dir < 0 ? 'down' : 'up', o.pre); }
    else if (m === 'instant') { Cup.set(o.ratio, { jump: true }); odo.set(o.s, 'instant', o.pre); }
    else { Cup.set(o.ratio); if (odo.s !== String(o.s)) odo.set(o.s, o.dir < 0 ? 'down' : 'up', o.pre); }
    if (o.ratio > 1 && !wasOver && (m === 'add' || m === 'flow' || m === 'same')) spill(box);          // me'yordan oshdi — bitta tomchi tashqi devor bo'ylab sekin oqadi (bir marta)
  }
  function spill(box) { var sv = $('svg.kp-liq', box); if (!sv || $('.kv-spill', sv)) return; var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'kv-spill kp-spill'); g.innerHTML = '<path d="M0,-3.6C1.6,-1 2.6,.6 2.6,1.9A2.6,2.6 0 0 1 -2.6,1.9C-2.6,.6 -1.6,-1 0,-3.6Z"/>'; sv.appendChild(g); }
  function colors() {}

  /* ---------- ovqat uchib tushadi: oxirgi bosilgan joydan (yoki «+» dan) piyola sirtiga ---------- */
  var tap = null;
  document.addEventListener('pointerdown', function (e) { tap = { x: e.clientX, y: e.clientY, t: Date.now() }; }, { passive: true, capture: true });
  function fly(html, from, done) {
    var q = Cup.screenPt(); if (R || !q || !html) { if (done) done(); return; }
    var s = from || (tap && Date.now() - tap.t < 6000 ? tap : null);
    if (!s) { var nb = $('.rz-tab.rz-add') || $('.rz-fab'); if (nb) { var b = nb.getBoundingClientRect(); s = { x: b.left + b.width / 2, y: b.top + b.height / 2 }; } else s = { x: innerWidth / 2, y: innerHeight - 60 }; }
    var el = document.createElement('div'); el.className = 'kp-fly'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = html; document.body.appendChild(el);
    var t0 = performance.now(), D = 760, sx = s.x - 24, sy = s.y - 24;
    (function f(ts) {
      var p = clamp((ts - t0) / D, 0, 1), e = p * p * (3 - 2 * p), qq = Cup.screenPt() || q, tx = qq.x - 24, tyy = qq.y - 30, cx = (sx + tx) / 2, cy = Math.min(sy, tyy) - 120;
      var x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * tx, y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * tyy;
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (p * 220).toFixed(0) + 'deg) scale(' + (1 - .45 * e).toFixed(3) + ')'; el.style.opacity = p > .9 ? (1 - p) * 10 : 1;
      look(p < .55 ? x + 24 : qq.x, p < .55 ? y + 24 : qq.y, 1100);
      if (p < 1) requestAnimationFrame(f); else { el.remove(); Cup.drop(); if (done) done(); }
    })(t0);
  }

  /* ---------- bosish/surish: shu nuqtadan prujinali to'lqin. DeviceOrientation/DeviceMotion va ruxsat so'rovi YO'Q (v131) ---------- */
  function touchAt(box, e) { var c = box.__kpC; if (R || !c || c.box !== box || !c.svg) return; var r = c.svg.getBoundingClientRect(); if (!r.width) return; c.ripple(clamp((e.clientX - r.left) * 200 / r.width, 0, 200)); }
  function poke() { Cup.wake(); }          // klaviatura (Enter) / bosish — bug' va yaltiroq qayta jonlanadi

  /* ---------- maslahatchi qiyofasi: neytral yuz + tanlangan qiyofa bezagi (soch/qulq/do'ppi…); 5 holat: happy · think · joke · worry · sleep ---------- */
  var INK = 'stroke="var(--a-ch-ink)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  function charSvg(md, deco) {
    return '<svg class="kp-ch" viewBox="0 0 80 84" aria-hidden="true" data-m="' + (md || 'happy') + '"><g class="body">'
      + '<path d="M43 15c21 0 33 16 33 37 0 20-14 30-33 30S10 72 10 52c0-21 12-37 33-37z" fill="var(--a-ch-blob)"/>'
      + '<path d="M40 12c21 0 33 16 33 37 0 20-14 30-33 30S7 69 7 49c0-21 12-37 33-37z" fill="var(--a-ch-body)" stroke="var(--a-ch-ink)" stroke-width="2"/>'
      + (deco ? '<g class="deco" transform="translate(-5.9 -2.8) scale(2.87)">' + deco + '</g>' : '<path d="M33 13.5c1-4 4.6-6.4 8.6-5.6" ' + INK + '/>')
      + '<circle cx="20" cy="53" r="4.4" fill="var(--a-ch-cheek)"/><circle cx="60" cy="53" r="4.4" fill="var(--a-ch-cheek)"/>'
      + '<g class="brows"><path class="brow l" d="M23.5 33.5q5-3.2 10-1.2" ' + INK + '/><path class="brow r" d="M46.5 32.3q5-2 10 1.2" ' + INK + '/></g>'
      + '<g class="look"><g class="eyes"><ellipse class="eye" cx="29" cy="43" rx="3.3" ry="4.4" fill="var(--a-ch-ink)"/><ellipse class="eye" cx="51" cy="43" rx="3.3" ry="4.4" fill="var(--a-ch-ink)"/></g></g>'
      + '<g class="st happy"><path class="mouth" d="M32 54.5q8 8 16 0" ' + INK + '/></g>'
      + '<g class="st think"><path class="mouth" d="M35 58q5-2 10 0" ' + INK + '/><g class="dots" fill="var(--a-ch-ink)"><circle cx="64" cy="22" r="1.6"/><circle cx="69" cy="16" r="2.1"/><circle cx="75" cy="9" r="2.6"/></g></g>'
      + '<g class="st joke"><path d="M24.5 44q4.5-4 9 0" ' + INK + '/><path class="mouth" d="M30 53h20q-1 10-10 10t-10-10z" fill="var(--a-ch-ink)"/><path d="M35.6 59.6q4.4 3.6 8.8 0" fill="var(--a-accent)"/></g>'
      + '<g class="st worry"><path class="mouth" d="M33 59q3.5-3 7 0t7 0" ' + INK + '/><path d="M67 27c2.2 3.2 3.2 5.2 3.2 6.6a3.2 3.2 0 0 1-6.4 0c0-1.4 1-3.4 3.2-6.6z" fill="var(--a-card)" stroke="var(--a-ch-ink)" stroke-width="1.4"/></g>'
      + '<g class="st sleep"><path d="M24.5 44.5q4.5 3.4 9 0M46.5 44.5q4.5 3.4 9 0" ' + INK + '/><ellipse class="mouth" cx="40" cy="58" rx="2.6" ry="2.1" fill="var(--a-ch-ink)"/><g class="zz"><text x="58" y="26">z</text><text x="65" y="17">z</text></g></g>'
      + '</g></svg>';
  }
  var lookT;
  function look(x, y, hold) {
    $$('.kp-ch').forEach(function (ch) {
      if (ch.getAttribute('data-m') === 'sleep') return; var r = ch.getBoundingClientRect(); if (!r.width) return;
      var dx = x - (r.left + r.width * .5), dy = y - (r.top + r.height * .52), d = Math.hypot(dx, dy) || 1, m = Math.min(2.6, d / 40), g = $('.look', ch);
      if (g) g.style.transform = 'translate(' + (dx / d * m).toFixed(2) + 'px,' + (dy / d * m * .8).toFixed(2) + 'px)';
    });
    clearTimeout(lookT); lookT = setTimeout(function () { $$('.kp-ch .look').forEach(function (g) { g.style.transform = ''; }); }, hold || 1600);
  }
  function talk() { if (R) return; $$('.kp-ch').forEach(function (ch) { var m = $('.st.' + ch.getAttribute('data-m') + ' .mouth', ch); if (!m) return; m.classList.remove('talk'); void m.getBoundingClientRect(); m.classList.add('talk'); setTimeout(function () { m.classList.remove('talk'); }, 1300); }); }
  function mood(m) { $$('.kp-ch').forEach(function (ch) { if (ch.getAttribute('data-m') !== m) { ch.setAttribute('data-m', m); } }); }
  var blinkOn = false;
  function blink() {
    if (R || blinkOn) return; blinkOn = true;
    (function loop() { setTimeout(function () { if (!document.hidden) { var e = $$('.kp-ch .eye'); e.forEach(function (x) { x.classList.add('shut'); }); setTimeout(function () { e.forEach(function (x) { x.classList.remove('shut'); }); }, 130); } loop(); }, 2600 + Math.random() * 3600); })();
  }
  document.addEventListener('pointerdown', function (e) { if (e.target && e.target.closest && e.target.closest('.kp-ch,.sl-adv')) look(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener('pointermove', function (e) { if (e.buttons && e.target && e.target.closest && e.target.closest('.sl-adv')) look(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener('visibilitychange', function () { ALL.forEach(function (c) { if (document.hidden) c.sleep(); else c.wake(); }); });

  /* ---------- bitta komponentning boshqa joylardagi nusxalari ----------
     mini(box, ratio): box ichida cupHtml({plain}) bo'lsa — alohida nusxa: choy pastdan ko'tariladi (700 ms), keyin bug' chiqadi. Qaytaradi: nusxa (destroy — olib tashlash).
     image(ratio, cb): kun kartasi (canvas) uchun — o'sha SVG ekrandan tashqarida chiziladi, hisoblangan ranglar/shakllar atributga ko'chiriladi va rasm (Image) bo'ladi. */
  function mini(box, ratio, o) {
    o = o || {}; var c = new CupC(); if (!c.bind(box)) { c.destroy(); return null; }
    c.sd = R ? 0 : Date.now() + (o.steamAfter == null ? 900 : o.steamAfter); c.set(ratio, { from: 0 }); return c;
  }
  var SP = ['fill', 'fill-opacity', 'stroke', 'stroke-opacity', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'opacity', 'stop-color', 'stop-opacity'];
  function image(ratio, cb, host) {
    var h = host || document.querySelector('.rz.sl') || document.querySelector('.sl') || document.body,          // tokenlar (--a-pc*, --a-tea*) .sl ichida
        w = document.createElement('span'); w.className = 'kp-img'; w.setAttribute('aria-hidden', 'true');
    w.style.cssText = 'position:fixed;left:-9999px;top:0;width:400px;height:256px;visibility:hidden;pointer-events:none';
    w.innerHTML = '<span class="kp-cup kp-off" style="position:absolute;inset:0;display:block">' + svgHtml() + '</span>'; h.appendChild(w);
    var c = new CupC(); c.box = w; c.svg = w.querySelector('svg'); c.tea = w.querySelector('.kp-tea'); c.stm = w.querySelector('.kp-stm'); c.rp = w.querySelector('.kp-rp'); c.cup = c.svg.parentNode;
    c.tgt = clamp(ratio, 0, 1.2); c.place(c.tgt, false); c.cup.classList.toggle('kp-empty', c.tgt <= .004);
    var all = [c.svg].concat($$('*', c.svg));
    var vals = all.map(function (e) { var cs = getComputedStyle(e); return SP.map(function (k) { return cs.getPropertyValue(k); }); });          // avval hammasi o'lchanadi (klasslar hali joyida), keyin atributga yoziladi
    all.forEach(function (e, ei) {
      SP.forEach(function (k, ki) { var v = vals[ei][ki]; if (/^url/.test(v) || /^url/.test(e.getAttribute(k) || '')) return; if (v && v !== 'none' || k === 'fill' || k === 'stroke') e.setAttribute(k, v); });
      if (e.classList && e.classList.contains('kp-s')) { e.setAttribute('opacity', .45); e.setAttribute('transform', 'translate(' + (parseFloat(e.style.getPropertyValue('--sx')) * .4 || 0) + ',' + (parseFloat(e.style.getPropertyValue('--ty')) * .5 || -14) + ') scale(1.1,' + (parseFloat(e.style.getPropertyValue('--sy')) || 1) + ')'); e.removeAttribute('style'); }          // bug' — bitta qotgan kadr
      var tf = e.style && e.style.transform; if (tf && /translate/.test(tf)) { var m = /translate\(([-\d.]+)(?:px)?,\s*([-\d.]+)px\)(?:\s*scale\(([-\d.]+)\))?/.exec(tf); if (m) e.setAttribute('transform', 'translate(' + m[1] + ',' + m[2] + ')' + (m[3] ? ' scale(' + m[3] + ')' : '')); }
      if (e.removeAttribute && e !== c.svg && !(e.classList && e.classList.contains('kp-s'))) e.removeAttribute('style');
      if (e.removeAttribute) e.removeAttribute('class');
    });
    var stm = c.svg.querySelector('g[clip-path] > g'); if (c.tgt <= .004 && stm) stm.setAttribute('opacity', 0);
    c.svg.setAttribute('xmlns', NS); c.svg.setAttribute('width', 400); c.svg.setAttribute('height', 256); c.svg.removeAttribute('style'); c.svg.removeAttribute('class');
    var src = new XMLSerializer().serializeToString(c.svg); c.destroy(); w.remove();
    var im = new Image(); im.onload = function () { cb(im); }; im.onerror = function () { cb(null); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  }

  return { cupHtml: cupHtml, mini: mini, image: image, svgHtml: function () { return svgHtml(); }, show: show, colors: colors, fly: fly, poke: poke, charSvg: charSvg, look: look, talk: talk, mood: mood, blink: blink, setReduce: function (v) { R = !!v; }, get reduce() { return R; }, _cup: Cup };
});

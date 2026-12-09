/* kalki.uz — KalkiFit «Dasturxon» (A) Bugun ekrani: piyola halqa, raqam g'ildiragi, ovqat uchib tushishi, maslahatchi qiyofasi.
 * Faqat KO'RINISH: hech narsa hisoblamaydi va saqlamaydi — qiymatlarni ilova (assets/kalkifit-app.js renderToday) beradi.
 * Qoidalar: faqat transform/opacity + bitta kichik canvas (kutubxonasiz); sahifa yashirilsa yoki piyola ekrandan chiqsa — to'xtaydi;
 * reduced-motion — statik; sensor/ruxsat YO'Q — bosish/surishda to'lqin. Ko'rinish: html[data-piyola] 1 «Haqiqiy piyola» | 2 «Toza halqa» (preview'da panel). Prototip: /kalkifit-dz/a.html */
(function (root, f) { root.KalkiPiyola = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var R = false;
  /* v131: piyola ko'rinishi (1 — «Haqiqiy piyola», 2 — «Toza halqa»); preview'da (…pages.dev yoki ?piyola=) almashtirish paneli */
  var PV = '2';
  try { var pm = /[?&]piyola=([12])/.exec(location.search); if (pm) localStorage.setItem('kalki_piyola', pm[1]); if (localStorage.getItem('kalki_piyola') === '1') PV = '1'; } catch (e) { PV = '2'; }
  try { document.documentElement.setAttribute('data-piyola', PV); } catch (e) {}
  function panel() {
    if (!/\.pages\.dev$/.test(location.hostname) && !/[?&]piyola=/.test(location.search)) return; if (document.getElementById('kpVar')) return;
    var d = document.createElement('div'); d.id = 'kpVar'; d.setAttribute('data-cyr', 'skip'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Piyola varianti');
    d.innerHTML = '<button type="button" data-v="1">1 · Piyola</button><button type="button" data-v="2">2 · Halqa</button>';
    Array.prototype.forEach.call(d.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === PV)); b.addEventListener('click', function () { var v = b.getAttribute('data-v'); try { localStorage.setItem('kalki_piyola', v); } catch (e) {} if (/[?&]piyola=/.test(location.search)) location.search = location.search.replace(/([?&]piyola=)[12]/, '$1' + v); else location.reload(); }); });
    (document.querySelector('.rz.sl') || document.body).appendChild(d);          // ilova ichida — A tokenlari (--a-*) ishlaydi
  }
  var pT = setInterval(function () { if (document.querySelector('.rz.sl') || document.readyState === 'complete') { clearInterval(pT); panel(); } }, 300);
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

  /* ---------- piyola: canvas suyuqlik. Ikki ko'rinish (html[data-piyola]): 1 — «Haqiqiy piyola» (yon tomondan kosa; to'lishi — progress),
     2 — «Toza halqa» (halqa + pastda past suyuqlik, raqam/yozuv zonasiga chiqmaydi). Sirt har doim deyarli gorizontal to'lqin: qiyalik ≤ 3° (cheklagich pts()).
     Telefon qiyshayishi/sensor/ruxsat YO'Q (iOS har ochilishda so'rardi) — o'rniga bosish/surish nuqtasidan prujinali to'lqin (~1,3 s). ---------- */
  var TAN3 = Math.tan(3 * Math.PI / 180), N = 40;
  var Cup = {
    lv: 0, vel: 0, tgt: 0, k: 22, z: .42, A: 0, A2: 0, ph: 0, ov: 0, ovT: 0, pour: null, drops: [], rip: [], cur: null, last: 0, run: false, vis: true, frame: 0, W: 0, v: 2, yB: 0, yTop: 0, yM: 0,
    bind: function (box) {
      if (!box) return false; var cv = $('canvas.kp-liq', box); if (!cv) return false;
      if (cv === this.cv) { this.colors(); return true; }
      this.cv = cv; this.ctx = cv.getContext('2d'); this.box = box; this.txt = $('.kp-txt', box); this.m1 = $('.kp-m1', box); this.m2 = $('.kp-m2', box); this.c0 = $('.kp-c0', box); this.c1 = $('.kp-c1', box);
      this.v = PV === '1' ? 1 : 2; this.rip = []; this.sl = null; this.cur = null;
      var self = this; if (this.ro) this.ro.disconnect(); if (this.io) this.io.disconnect();
      this.size(); this.colors();
      if (window.ResizeObserver) { this.ro = new ResizeObserver(function () { self.size(); self.draw(performance.now() / 1000); }); this.ro.observe(cv); if (this.txt) Array.prototype.forEach.call(this.txt.children, function (e) { self.ro.observe(e); }); }          // yozuv o'lchami (katta shrift, til) o'zgarsa — sath chegarasi qayta hisoblanadi
      if (window.IntersectionObserver) (this.io = new IntersectionObserver(function (es) { self.vis = es[es.length - 1].isIntersecting; self.wake(); })).observe(box);
      if (!box.__kpT) {          // bosish va barmoq bilan surish — shu nuqtadan to'lqin; bosish hisob oynasini ham ochadi (ilova 'xkcal')
        box.__kpT = 1; var mv = 0;
        box.addEventListener('pointerdown', function (e) { touchAt(box, e, 1, true); }, { passive: true });
        box.addEventListener('pointermove', function (e) { if (!e.buttons) return; var n = Date.now(); if (n - mv < 90) return; mv = n; touchAt(box, e, .55); }, { passive: true });
      }
      return true;
    },
    size: function () { if (!this.cv) return; var r = this.cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); this.W = Math.max(10, r.width); this.H = this.v === 1 ? Math.max(10, r.height) : this.W; this.cv.width = Math.round(this.W * d); this.cv.height = Math.round(this.H * d); this.ctx.setTransform(d, 0, 0, d, 0, 0); this.lim(); },          // 1: past canvas (faqat kosa; yozuv uning ustida oqimda)
    lim: function () {          // suyuqlik chegaralari (canvas koordinatasida): yB — tub, yTop — eng yuqori sath (bundan tepaga hech qachon chiqmaydi)
      var W = this.W; if (!W) return;
      if (this.v === 1) { this.yM = W * .186; this.yB = this.yM + W * .305; this.yTop = this.yM + W * .014; return; }
      var b = 0, cr = this.cv.getBoundingClientRect(), sc = cr.width ? W / cr.width : 1;
      if (this.txt) Array.prototype.forEach.call(this.txt.children, function (e) { var r = e.getBoundingClientRect(); if (r.height) b = Math.max(b, r.bottom); });
      this.yB = W; this.yTop = clamp(b ? (b - cr.top) * sc + W * .035 : W * .7, W * .55, W * .92);          // «kkal» yozuvining ostidan pastda
    },
    colors: function () {
      if (!this.cv) return; var cs = getComputedStyle(this.cv), g = function (k, d) { var v = cs.getPropertyValue(k).trim(); return v ? v.split(',').map(Number) : d; }, t = this.v === 1;
      this.cA = t ? g('--a-tea-a', [168, 98, 36]) : g('--a-liq-a', [200, 96, 58]); this.cB = t ? g('--a-tea-b', [206, 146, 74]) : g('--a-liq-b', [224, 150, 118]); this.cO = g('--a-liq-over', [122, 62, 34]);
      this.bg = cs.getPropertyValue('--a-cup-in').trim() || '#fff'; this.dk = +(cs.getPropertyValue(t ? '--a-tea-k' : '--a-liq-k').trim() || 1);
      this.ln = cs.getPropertyValue('--a-cup-line').trim() || '#695D53'; this.acc = cs.getPropertyValue('--a-accent').trim() || '#B4512C';
    },
    set: function (ratio, o) { o = o || {}; this.tgt = clamp(ratio, 0, 1.2); this.ovT = ratio > 1 ? clamp((ratio - 1) * 5, .35, 1) : 0; this.k = o.k || 22; this.z = o.z || .42; if (o.jump || R) { this.lv = this.tgt; this.vel = 0; this.ov = this.ovT; } this.wake(); if (R || o.jump) { this.draw(0); this.rim(); } },
    wake: function () {
      if (this.run) { this.halt = false; this.idle0 = 0; return; }          // sikl to'xtash arafasida bo'lsa ham — davom etadi
      if (!this.vis || document.hidden || !this.cv) return; if (R) { this.draw(0); this.rim(); return; }
      this.run = true; this.last = 0; this.idle0 = 0; this.halt = false; var self = this, gen = this.gen = (this.gen || 0) + 1;          // gen — bitta vaqtda faqat bitta sikl
      requestAnimationFrame(function f(ts) { if (gen !== self.gen) return; if (self.halt) { self.run = false; self.halt = false; return; } if (!self.vis || document.hidden || !self.cv || !self.cv.isConnected) { self.run = false; self.settle(); return; } self.step(ts); requestAnimationFrame(f); });
    },
    settle: function () { if (!this.pour && !this.drops.length && !this.rip.length && !this.sl) return; this.pour = null; this.drops = []; this.rip = []; this.sl = null; this.lv = this.tgt; this.vel = 0; if (this.cv && this.cv.isConnected) { this.draw(performance.now() / 1000); this.rim(); } },
    ly: function () {          // sath: yeyilgan ulush (0 — bo'sh, 1 — chegaraning 93 %, oshsa — chetigacha)
      var D = this.yB - this.yTop, l = clamp(this.lv, 0, 1.2); return this.yB - D * (l <= 1 ? l * .93 : .93 + Math.min(l - 1, .2) / .2 * .07);
    },
    pts: function (tt, back) {          // sirt nuqtalari; qiyalik ≤ 3° — og'ish katta bo'lsa butun to'lqin pasaytiriladi (hech qachon qiyshiq to'g'ri chiziq emas)
      var W = this.W, c = W / 2, base = this.ly() + (back ? -2.5 : 0), ys = [], i, j, x, u, y, mx = 0, q, d, dx;
      for (i = 0; i <= N; i++) {
        x = W * i / N; u = (x - c) / c;
        y = this.A * Math.sin(this.ph) * u * .5 + this.A2 * Math.sin(this.ph * 2.3 + 1) * Math.cos(Math.PI * u) * .6 + (back ? 1.3 : 1) * Math.sin(u * 4.2 + tt * (back ? -.9 : .7)) * W * .0035;          // sekin, uzun to'lqin (qiyalik ~1°)
        for (j = 0; j < this.rip.length; j++) { q = this.rip[j]; d = tt - q.t; if (d <= 0) continue; dx = Math.abs(x - q.x); y += q.a * Math.exp(-d * 2.7) * Math.min(1, d * 6) * Math.sin(dx * q.k - d * 7.5) * Math.exp(-dx / (W * .9)); }
        if (this.sl) { d = tt - this.sl.t; if (d > 0) y += this.sl.a * Math.exp(-d * 2.6) * Math.sin(d * 8.4) * Math.sin(Math.PI * u / 2); }          // chayqalish modasi: bir tomon ko'tariladi, qarshisi tushadi (egri, to'g'ri chiziq emas)
        ys.push(y); if (i) mx = Math.max(mx, Math.abs(y - ys[i - 1]) * N / W);
      }
      var sc = mx > TAN3 ? TAN3 / mx : 1, cap = this.yTop - (this.v === 1 ? W * .012 : 0);
      for (i = 0; i <= N; i++) ys[i] = Math.max(cap, base + ys[i] * sc);
      return ys;
    },
    surf: function (x) { var ys = this.cur; if (!ys || !this.W) return this.ly(); var f = clamp(x / this.W, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)); return ys[i] + (ys[i + 1] - ys[i]) * (f - i); },
    hw: function (y) { var t = clamp((y - this.yM) / (this.yB - this.yM), 0, 1); return this.W * (.44 - .28 * Math.pow(t, 1.7)); },          // piyola: shu balandlikdagi yarim kenglik
    ripple: function (x, s, kick) { if (R || !this.W) return; this.rip.push({ x: x, t: performance.now() / 1000, a: this.W * .0032 * s, k: 2 * Math.PI / (this.W * .9) }); /* uzun, past to'lqin — ±3° ichida ko'rinadi */ if (this.rip.length > 6) this.rip.shift(); if (!kick) { this.wake(); return; } var side = clamp((x - this.W / 2) / (this.W / 2), -1, 1), now = performance.now() / 1000, prev = this.sl && now - this.sl.t < 1.6 ? this.sl.a * Math.exp(-(now - this.sl.t) * 2.6) : 0; this.sl = { t: now, a: clamp(prev * .5 + this.W * .03 * s * (side < 0 ? -1 : 1) * Math.max(.6, Math.abs(side)), -this.W * .0165, this.W * .0165) }; /* ±3° ichidagi eng katta chayqalish (~±4 px) */ this.wake(); },
    step: function (ts) {
      var tt = ts / 1000, dt = this.last ? Math.min(.05, tt - this.last) : .016; this.last = tt;
      if (this.pour) { var p = (tt - this.pour.t0) / this.pour.d; this.pour.p = p; this.goal = this.pour.to * clamp((p - .12) / .88, 0, 1); if (p >= 1.25) { this.pour = null; } else if (p < 1) this.A = Math.max(this.A, this.W * .012); }
      var target = this.pour ? Math.min(this.goal, this.tgt) : this.tgt, w0 = Math.sqrt(this.k), acc = this.k * (target - this.lv) - 2 * this.z * w0 * this.vel, pv = this.vel;
      this.vel += acc * dt; this.lv += this.vel * dt;
      if (Math.abs(this.vel) < .02 && pv > .05 && !this.pour) this.A += this.W * .02 * Math.min(1, pv);          // sathga yetib to'xtaganda chayqaladi
      this.ph += dt * 7.2; this.A *= Math.exp(-dt * 1.15); this.A2 *= Math.exp(-dt * 1.6);
      this.ov += (this.ovT - this.ov) * Math.min(1, dt * .7);          // me'yordan oshsa — rang sekin to'qlashadi (qizil yo'q)
      for (var i = this.drops.length - 1; i >= 0; i--) { var d = this.drops[i]; d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.l -= dt; if (d.l <= 0 || (d.vy > 0 && d.y > this.surf(d.x) + 6)) this.drops.splice(i, 1); }
      this.rip = this.rip.filter(function (q) { return tt - q.t < 1.6; }); if (this.sl && tt - this.sl.t > 1.7) this.sl = null;
      var busy = this.pour || this.drops.length || this.rip.length || this.sl || this.A > .15 || Math.abs(this.vel) > .002 || Math.abs(target - this.lv) > .002 || Math.abs(this.ov - this.ovT) > .01;
      if (busy) this.idle0 = 0; else if (!this.idle0) this.idle0 = tt; else if (tt - this.idle0 > 6) { this.halt = true; this.A = this.A2 = 0; this.draw(tt); this.rim(); return; }          // 6 s tinch — sikl to'xtaydi (batareya); keyingi hodisa wake() qiladi
      this.frame++; if (!busy && this.frame % 3) return;          // tinch holat — ~20 kadr/s (arzon Android, batareya)
      this.draw(tt); this.rim();
    },
    mix: function (a, b, k) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(','); },
    bowl: function (c, W) { var m = this.yM, b = this.yB; c.beginPath(); c.moveTo(W * .06, m); c.bezierCurveTo(W * .07, m + (b - m) * .55, W * .2, b - W * .004, W * .34, b); c.lineTo(W * .66, b); c.bezierCurveTo(W * .8, b - W * .004, W * .93, m + (b - m) * .55, W * .94, m); c.closePath(); },
    draw: function (tt) {
      if (!this.ctx || !this.W) return; var c = this.ctx, W = this.W, k = this.ov, dk = this.dk || 1, i, one = this.v === 1;
      var fr = this.pts(tt, false), bk = this.pts(tt, true), ko = one ? k * .45 : k, lA = this.mix(this.cA, this.cO, ko), lB = this.mix(this.cB, this.cO, ko); this.cur = fr;
      var aB = one ? .34 * dk : .08 * dk + .1 * k, aF = one ? .5 * dk + .12 * k : .11 * dk + .2 * k;
      var H = this.H || W; c.clearRect(0, 0, W, H); c.save();
      if (one) { c.fillStyle = 'rgba(0,0,0,' + (.07 * dk) + ')'; c.beginPath(); c.ellipse(W / 2, this.yB + W * .056, W * .2, W * .014, 0, 0, Math.PI * 2); c.fill(); this.bowl(c, W); c.fillStyle = this.bg; c.fill(); c.clip(); }
      else { c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, Math.PI * 2); c.clip(); c.fillStyle = this.bg; c.fillRect(0, 0, W, W); }
      if (this.lv > .003) {
        [[bk, lB, aB], [fr, lA, aF]].forEach(function (L) { c.beginPath(); c.moveTo(-2, H + 2); for (i = 0; i <= N; i++) c.lineTo(W * i / N, L[0][i]); c.lineTo(W + 2, H + 2); c.closePath(); c.fillStyle = 'rgba(' + L[1] + ',' + L[2].toFixed(3) + ')'; c.fill(); });
        c.beginPath(); for (i = 0; i <= N; i++) c[i ? 'lineTo' : 'moveTo'](W * i / N, fr[i]); c.strokeStyle = 'rgba(' + lA + ',' + ((one ? .7 : .42) + .2 * k).toFixed(3) + ')'; c.lineWidth = one ? 1.6 : 1.4; c.stroke();
      }
      if (one) {          // nozik milliy naqsh: gardish ostidagi ingichka belbog' (ikki chiziq + kichik ravoqlar)
        var y1 = this.yM + W * .05, y2 = this.yM + W * .092; c.strokeStyle = this.acc; c.globalAlpha = .5; c.lineWidth = 1;
        c.beginPath(); c.moveTo(0, y1); c.lineTo(W, y1); c.moveTo(0, y2); c.lineTo(W, y2); c.stroke();
        c.beginPath(); for (var ax = W * .08; ax < W * .95; ax += W * .052) { c.moveTo(ax - W * .016, y2 - W * .004); c.quadraticCurveTo(ax, y1 + W * .004, ax + W * .016, y2 - W * .004); } c.stroke(); c.globalAlpha = 1;
      }
      if (!one) this.pourDrops(c, W, tt, lA, k, dk);
      c.restore();
      if (one) {          // kosa chizig'i (A uslubi — ingichka), orqa gardish (yengil), tagcha, gardish labi; oqim va tomchilar kosa ustida
        c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = this.ln;
        c.globalAlpha = .4; c.lineWidth = 1.2; c.beginPath(); c.ellipse(W / 2, this.yM, W * .445, W * .034, 0, Math.PI, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
        c.lineWidth = 1.8; this.bowl(c, W); c.stroke();
        var b = this.yB; c.beginPath(); c.moveTo(W * .37, b - W * .002); c.lineTo(W * .356, b + W * .05); c.lineTo(W * .644, b + W * .05); c.lineTo(W * .63, b - W * .002); c.stroke();
        c.lineWidth = 2.6; c.beginPath(); c.moveTo(W * .048, this.yM); c.lineTo(W * .952, this.yM); c.stroke();
        this.pourDrops(c, W, tt, lA, k, dk); c.restore();
      }
    },
    pourDrops: function (c, W, tt, lA, k, dk) {
      var i, one = this.v === 1, a = one ? .78 : .5 * dk;
      if (this.pour && this.pour.p < 1.25) {
        var p = this.pour.p, f0 = p < 1 ? 0 : clamp((p - 1) / .25, 0, 1), f1 = p < .14 ? Math.max(0, p) / .14 : 1, sx, sy, ex, ey, M = 16;
        if (one) { sx = W * 1.01; sy = this.yM - W * .12; ex = W / 2 + this.hw(this.ly()) * .5; }          // piyola: choynak jo'mragidan egri oqim (parabola) — o'ngdan, yozuvdan tashqarida
        else { sx = ex = W / 2 + W / 2 * .72; sy = 0; }          // halqa: raqamlardan o'ngda, yuqoridan tik
        ey = this.surf(ex);
        if (f1 > f0 + .01) { c.beginPath(); for (i = 0; i <= M; i++) { var f = f0 + (f1 - f0) * i / M, yy = sy + (ey - sy) * (one ? f * f : f); c[i ? 'lineTo' : 'moveTo'](sx + (ex - sx) * f + Math.sin(yy * .08 + tt * 9) * .7, yy); }
          c.strokeStyle = 'rgba(' + lA + ',' + a + ')'; c.lineWidth = (one ? 3.6 : 4.2) * (p < 1 ? 1 : 1 - (p - 1) / .3); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
      }
      c.fillStyle = 'rgba(' + lA + ',' + a + ')';
      this.drops.forEach(function (d) { c.beginPath(); c.arc(d.x, d.y, d.s, 0, Math.PI * 2); c.fill(); });
    },
    rim: function () { if (!this.m1 || this.v === 1) return; var r = clamp(this.lv, 0, 1); this.m1.style.transform = 'rotate(' + (Math.min(r, .5) * 360) + 'deg)'; this.m2.style.transform = 'rotate(' + (Math.max(0, r - .5) * 360) + 'deg)'; this.c1.style.transform = 'rotate(' + (r * 360) + 'deg)'; this.c1.style.opacity = this.c0.style.opacity = r > .01 ? 1 : 0; },
    drop: function () {          // ovqat tushdi: «chop» + tomchilar + chayqalish
      if (R || !this.W) return; var W = this.W, x = W * .5, y = this.surf(x), sp0 = this.v === 1 ? .7 : 1;
      this.ripple(x, 1.25, true); this.A += W * .02; this.A2 += W * .014;
      for (var i = 0; i < 7; i++) { var a = -Math.PI / 2 + (i - 3) * .32 + (Math.random() - .5) * .2, sp = (120 + Math.random() * 90) * sp0; this.drops.push({ x: x, y: y - 2, vx: Math.cos(a) * sp * .55, vy: Math.sin(a) * sp, l: .9, s: 1.4 + Math.random() * 1.6 }); }
      this.wake();
    },
    screenPt: function () { if (!this.cv || !this.cv.isConnected) return null; var r = this.cv.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + this.surf(this.W / 2) }; }
  };

  /* ---------- piyola belgilanishi (#kcalBtn ichida). Raqam: ko'rinadigan g'ildirak (#kOdo, aria-hidden) + haqiqiy matn #kLeft (shaffof, ustida — o'qish va sanash uchun) ---------- */
  function cupHtml(o) {
    return '<span class="kp-cup" aria-hidden="true"><svg class="kp-steam" viewBox="0 0 100 70"><path d="M30 64c-8-10 8-16 0-28s6-18 2-30"/><path d="M50 66c-8-12 8-18 0-30s6-18 2-32"/><path d="M70 64c-8-10 8-16 0-28s6-18 2-30"/></svg>'
      + '<canvas class="kp-liq"></canvas><svg class="kp-rim" viewBox="0 0 200 200"><defs><clipPath id="kpRh"><rect x="100" y="-10" width="110" height="220"/></clipPath><clipPath id="kpLh"><rect x="-10" y="-10" width="110" height="220"/></clipPath>'
      + '<mask id="kpRv"><g clip-path="url(#kpRh)"><rect class="kp-msk kp-m1" x="-10" y="-10" width="110" height="220" fill="#fff"/></g><g clip-path="url(#kpLh)"><rect class="kp-msk kp-m2" x="100" y="-10" width="110" height="220" fill="#fff"/></g></mask></defs>'
      + '<circle class="kp-trk" cx="100" cy="100" r="92"/><circle class="kp-cap kp-c0" cx="100" cy="8" r="4.5"/><g mask="url(#kpRv)"><circle class="kp-arc" cx="100" cy="100" r="92" transform="rotate(-90 100 100)"/></g><circle class="kp-cap kp-c1" cx="100" cy="8" r="4.5"/></svg></span>'
      + '<span class="kv-ctr kp-txt"><small>' + esc(o.a) + '</small><span class="kp-n"><span class="kp-odo' + (o.pre ? ' pre' : '') + '" id="kOdo" aria-hidden="true" data-s="' + esc(o.s) + '">' + odoHtml(o.s, o.pre) + '</span><b id="kLeft" data-n="' + o.n + '"' + (o.pre ? ' data-pre="' + o.pre + '"' : '') + '>' + esc(o.b) + '</b></span><span>' + esc(o.c) + '</span></span>';
  }

  /* ---------- holatni ko'rsatish: ilova render'dan keyin chaqiradi ---------- */
  var odo = null;
  function show(o) {          // o: { ratio, s (formatlangan son), pre, mode: full|short|flow|add|same|instant, steam }
    var box = $('#kcalBtn'); if (!box || !Cup.bind(box)) return;
    var el = $('#kOdo'); if (!odo || odo.el !== el) { odo = new Odo(el); odo.s = null; }
    var st = $('.kp-steam', box); if (st) st.classList.toggle('on', !!o.steam);
    var m = R ? 'instant' : o.mode, wasOver = Cup.tgt > 1.0001;
    if (m === 'full') { Cup.lv = 0; Cup.vel = 0; Cup.A = 0; Cup.set(o.ratio, { k: 26, z: .32 }); Cup.pour = { t0: performance.now() / 1000 + .15, d: 1, to: o.ratio, p: 0 }; clearTimeout(Cup.guard); Cup.guard = setTimeout(function () { if (Cup.pour) { Cup.pour = null; Cup.draw(performance.now() / 1000); } }, 1700); el.setAttribute('data-s', ''); odo.s = null; setTimeout(function () { odo.set(o.s, 'spin', o.pre); }, 240); }
    else if (m === 'short') { Cup.lv = o.ratio * .82; Cup.vel = 0; Cup.set(o.ratio, { k: 30, z: .5 }); Cup.A = Cup.W * .01; odo.set(o.s, 'instant', o.pre); }
    else if (m === 'flow') { Cup.set(o.ratio, { k: 9, z: .85 }); odo.set(o.s, o.dir < 0 ? 'down' : 'up', o.pre); }
    else if (m === 'add') { Cup.set(o.ratio, { k: 16, z: .45 }); odo.set(o.s, o.dir < 0 ? 'down' : 'up', o.pre); }
    else if (m === 'instant') { Cup.set(o.ratio, { jump: true }); odo.set(o.s, 'instant', o.pre); }
    else { Cup.set(o.ratio, { k: 14, z: .6 }); if (odo.s !== String(o.s)) odo.set(o.s, o.dir < 0 ? 'down' : 'up', o.pre); }
    if (o.ratio > 1 && !wasOver && (m === 'add' || m === 'flow' || m === 'same')) spill(box);          // me'yordan oshdi — chetdan bir marta toshadi
    Cup.draw(performance.now() / 1000); Cup.rim();
  }
  function spill(box) { var cup = $('.kp-cup', box); if (!cup || $('.kv-spill', cup)) return; var e = document.createElement('span'); e.className = 'kv-spill kp-spill'; e.innerHTML = '<i></i><i></i><i></i>'; cup.appendChild(e); }
  function colors() { Cup.colors(); Cup.draw(performance.now() / 1000); }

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
  var lastPt = 0;
  function touchAt(box, e, s, kick) { if (R || Cup.box !== box || !Cup.cv) return; var r = Cup.cv.getBoundingClientRect(); if (!r.width) return; Cup.ripple(clamp((e.clientX - r.left) * Cup.W / r.width, 0, Cup.W), s, kick); lastPt = Date.now(); }
  function poke() { if (R) return; if (Date.now() - lastPt > 600) Cup.ripple(Cup.W / 2, 1, true); Cup.wake(); }          // klaviatura (Enter) — markazdan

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
  document.addEventListener('visibilitychange', function () { if (!document.hidden) Cup.wake(); });

  return { cupHtml: cupHtml, show: show, colors: colors, fly: fly, poke: poke, charSvg: charSvg, look: look, talk: talk, mood: mood, blink: blink, setReduce: function (v) { R = !!v; }, get reduce() { return R; }, _cup: Cup };
});

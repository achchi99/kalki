/* kalki.uz — ilovalar uchun UMUMIY komponentlar (Ro'zg'or, KalkiFit): pastki panel (sheet; prujina, pastga tortib yopish), toast (+ yashil belgi),
 * raqam sanab o'tishi (count-up), raqam klaviaturasi, o'z sana tanlagichi (tizim <input type=date> YO'Q — til aralashmasin), birinchi marta yo'l-yo'riq,
 * ikonkalar va sana/raqam formatlari. DOM'da kutilgan elementlar: #rzSheet, #rzBg, #rzToast, #rzTips (shellHtml() beradi).
 * Foydalanish: var kit = RzKit.create({ root, K: KalkiRozgor (sana funksiyalari), t: ilova tarjimoni, lang: () => 'uz'|'ru', isCyr: () => bool }). */
(function () {
  'use strict';
  var KD = {
    uz: {
      today: 'Bugun', yesterday: 'Kecha', tomorrow: 'Ertaga', close: 'Yopish', cancel: 'Bekor qilish', dBoshqa: 'Boshqa sana', dNone: 'Sana tanlanmagan', dN: '{n}-sana', dEom: 'Oy oxiri', pickDate: 'Sana', tipOk: 'Tushunarli', tipOf: '{i} / {n}', sum: "so'm",
      wd: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], mon: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']
    },
    ru: {
      today: 'Сегодня', yesterday: 'Вчера', tomorrow: 'Завтра', close: 'Закрыть', cancel: 'Отмена', dBoshqa: 'Другая дата', dNone: 'Дата не выбрана', dN: '{n}-е число', dEom: 'Конец месяца', pickDate: 'Дата', tipOk: 'Понятно', tipOf: '{i} / {n}', sum: 'сум',
      wd: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], mon: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
      gen: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
    }
  };
  var MON_CYR = ['январ', 'феврал', 'март', 'апрел', 'май', 'июн', 'июл', 'август', 'сентябр', 'октябр', 'ноябр', 'декабр'];
  var IC = {
    check: 'M5 12l5 5 9-10', menu: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M9 8h6 M9 12h6 M9 16h4', bars: 'M5 20V10 M12 20V4 M19 20v-7', upload: 'M12 15V3 M7 8l5-5 5 5 M5 14v6h14v-6', qmark: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M9.5 9.5a2.5 2.5 0 1 1 3 2.4V14 M12 17.5v.01', download: 'M12 3v12 M7 10l5 5 5-5 M5 17v3h14v-3', trash: 'M4 7h16 M10 11v6 M14 11v6 M6 7l1 13h10l1-13 M9 7V4h6v3', apps: 'M4 4h6.5v6.5H4z M13.5 4H20v6.5h-6.5z M4 13.5h6.5V20H4z M13.5 13.5H20V20h-6.5z', back: 'M15 6l-6 6 6 6', x: 'M6 6l12 12 M18 6L6 18', chev: 'M9 6l6 6-6 6', plus: 'M12 5v14 M5 12h14', cal: 'M5 5h14v15H5z M5 10h14 M9 3v4 M15 3v4',
    lang: 'M3 5h12 M9 3v2 M5 5c1 4 4 7 8 8 M13 5c-1 4-3 7-7 9 M13 21l4-10 4 10 M14.5 17h5', help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.6 9.4a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1.9-1.1 1.7 M12 16.8h.01',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v5 M12 7.8h.01', set: 'M4 6h9 M17 6h3 M13 4v4 M4 12h3 M11 12h9 M7 10v4 M4 18h11 M19 18h1 M15 16v4', boshqa: 'M5 12h.01 M12 12h.01 M19 12h.01'
  };
  function digits(v) { return String(v == null ? '' : v).replace(/\D/g, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function fmt(n) { var r = Math.round(n), neg = r < 0; r = Math.abs(r); return (neg ? '−' : '') + String(r).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function spaced(v) { var d = digits(v).replace(/^0+(?=\d)/, '').slice(0, 12); return d.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function ico(name, cls, sw) { return '<svg class="rz-i ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (IC[name] || IC.boshqa) + '"/></svg>'; }

  function create(cfg) {
    var root = cfg.root, K = cfg.K, kit = { esc: esc, fmt: fmt, digits: digits, spaced: spaced, reduce: false };
    var sheetKind = null, undoTimer = null, sw = null;
    try { kit.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    function lang() { return cfg.lang(); }
    function cyr() { return cfg.isCyr ? cfg.isCyr() : false; }
    function t(k, o) { var s = (KD[lang()] && KD[lang()][k] != null) ? KD[lang()][k] : KD.uz[k]; if (typeof s === 'string' && o) s = s.replace(/\{(\w+)\}/g, function (m, x) { return o[x] != null ? o[x] : m; }); return s; }
    function $(s, r) { return (r || root).querySelector(s); }
    function $$(s, r) { return [].slice.call((r || root).querySelectorAll(s)); }
    kit.t = t; kit.$ = $; kit.$$ = $$;
    /* Service worker yangilanganda sw-boot.js sahifani qayta yuklaydi — FAQAT foydalanuvchi input/change'ga tegmagan bo'lsa. Ilovada maydonlar yo'q (o'z klaviaturasi, tugmalar),
       shuning uchun birinchi kirishda onboarding o'rtasida sahifa boshiga qaytardi. Haqiqiy (trusted) bosish/tugma = "tegdi": qayta yuklash o'rniga yangilanish chizig'i chiqadi. */
    var touched = false;
    try { if (window.KalkiSW && window.KalkiSW.quiet) window.KalkiSW.quiet(); } catch (x) {}          // ilova ochilganda avtomatik reload YO'Q (sw-boot.js)
    /* pastki menyu balandligi (katta shrift / Android tizim shrifti bilan o'sadi) → --navh: kontent menyu ostida qolmaydi (appkit.css .rz-main) */
    function navH() { var n = root.querySelector('.rz-nav'); if (n && n.offsetHeight) document.documentElement.style.setProperty('--navh', n.offsetHeight + 'px'); }
    try { navH(); if (window.ResizeObserver) { var nro = new ResizeObserver(navH), nn = root.querySelector('.rz-nav'); if (nn) nro.observe(nn); } window.addEventListener('resize', navH); setTimeout(navH, 300); } catch (x) {}
    function touch(e) { if (touched || !e.isTrusted) return; touched = true; try { if (window.KalkiSW && window.KalkiSW.hold) window.KalkiSW.hold(); } catch (x) {} }
    root.addEventListener('pointerdown', touch, true); root.addEventListener('keydown', touch, true);
    /* tez bosish (iPhone): klaviatura tugmasi pointerdown'da darrov bajariladi, keyingi click yutiladi — har bosish alohida raqam, 300 ms kechikish va ikki marta bosishda kattalashish yo'q */
    var padT = 0;
    root.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button > 0) return; var b = e.target.closest && e.target.closest('.rz-pad button[data-act=key]'); if (!b) return; padT = performance.now(); b.click(); }, true);
    root.addEventListener('click', function (e) { if (e.isTrusted && performance.now() - padT < 900 && e.target.closest && e.target.closest('.rz-pad button[data-act=key]')) { e.stopPropagation(); e.preventDefault(); } }, true);
    kit.vib = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 15); } catch (e) {} };
    kit.wait = function (fn, ms) { if (kit.reduce) fn(); else setTimeout(fn, ms); };
    kit.addIcons = function (o) { for (var k in o) IC[k] = o[k]; };
    kit.ico = ico;
    kit.okCheck = function () { return '<svg class="rz-okc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" class="c"/><path d="M7.5 12.5l3.2 3.2L16.8 9" pathLength="1" class="k"/></svg>'; };

    /* ---------- sana yorliqlari: doim sahifa tilida (30-oktabr / 30 октября / 30-октябр) ---------- */
    kit.monthName = function (m, nominative) { if (cyr()) return MON_CYR[m - 1]; if (lang() === 'ru') return (nominative ? KD.ru.mon : KD.ru.gen)[m - 1]; return KD.uz.mon[m - 1]; };
    kit.dLabel = function (d) {
      var p = K.parse(d); if (!p) return d;
      var y = p.y !== K.parse(K.today()).y ? ' ' + p.y : '';
      return lang() === 'ru' ? p.d + ' ' + kit.monthName(p.m) + y : p.d + '-' + kit.monthName(p.m) + y;
    };

    /* ---------- raqam sanab o'tishi (~400 ms) ---------- */
    kit.setNum = function (el, from, to, o) {
      if (!el) return; o = o || {};
      var f = o.fmt || function (v) { return fmt(Math.abs(v)); }, txt = f(to);
      if (from == null || from === to || kit.reduce) { el.textContent = txt; return; }
      el.textContent = f(from);
      var t0 = performance.now(), dur = o.dur || 400, tok = el._tok = {};
      (function step(now) { if (el._tok !== tok) return; var p = Math.max(0, Math.min(1, (now - t0) / dur))          /* rAF vaqti t0 dan oldin bo'lishi mumkin — sanash manfiydan boshlanmasin (0 → −46 → 300) */, e = 1 - Math.pow(1 - p, 3); el.textContent = p < 1 ? f(o.round === false ? from + (to - from) * e : Math.round(from + (to - from) * e)) : txt; if (p < 1) requestAnimationFrame(step); })(t0);
    };

    /* ---------- pastki panel (sheet) ---------- */
    kit.shellHtml = function () { return '<div class="rz-bg" id="rzBg" hidden data-act="sheetclose"></div><div class="rz-sheet" id="rzSheet" hidden role="dialog" aria-modal="true"></div><div class="rz-tips" id="rzTips" hidden></div><div class="rz-toast" id="rzToast" hidden role="status" aria-live="polite"></div>'; };
    kit.sheetKind = function () { return sheetKind; };
    kit.shHead = function (title) { return '<div class="rz-sh-h"><b>' + esc(title) + '</b><button type="button" class="rz-x" data-act="sheetclose" aria-label="' + esc(t('close')) + '">' + ico('x') + '</button></div>'; };
    kit.openSheet = function (kind, html, o) {
      o = o || {}; var sh = $('#rzSheet'), bg = $('#rzBg'); sheetKind = kind; sh.setAttribute('data-kind', kind);
      sh.style.transform = ''; sh.style.transition = ''; bg.style.transition = ''; bg.style.opacity = ''; sw = null; sh.classList.remove('rz-drag', 'rz-done');
      sh.innerHTML = '<div class="rz-grab" aria-hidden="true"><i></i></div>' + html; sh.hidden = false; bg.hidden = false; kit.dpInit(); void sh.offsetWidth; sh.classList.add('open'); bg.classList.add('open');
      var f = sh.querySelector('input:not([type=hidden]):not([type=checkbox]),textarea'); if (f && !o.noFocus) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) {} }, 260);
    };
    kit.closeSheet = function (dragged) {          // dragged — tortib yopildi: oyna allaqachon pastda, darhol yashiriladi
      var sh = $('#rzSheet'), bg = $('#rzBg'); if (sh.hidden) return; sw = null; sh.classList.remove('rz-drag');
      dragged = dragged === true; if (!dragged) { sh.style.transition = ''; sh.style.transform = ''; bg.style.transition = ''; bg.style.opacity = ''; }
      sh.classList.remove('open'); bg.classList.remove('open'); sheetKind = null;
      setTimeout(function () { if (!sheetKind) { sh.hidden = true; bg.hidden = true; sh.innerHTML = ''; sh.style.transition = ''; sh.style.transform = ''; bg.style.transition = ''; bg.style.opacity = ''; if (kit.onClose) kit.onClose(); } }, dragged || kit.reduce ? 0 : 260);
    };
    kit.fld = function (id, label, val, ph, extra) { return '<label class="rz-f" for="' + id + '"><span>' + esc(label) + '</span><input id="' + id + '" type="text" inputmode="numeric" autocomplete="off" data-fmt placeholder="' + esc(ph || '') + '" value="' + esc(val || '') + '"' + (extra || '') + '></label>'; };
    /* pastga tortib yopish — BARCHA pastki oynalar uchun bitta mexanizm (v44):
       tortqich / sarlavha (yoki ichki ro'yxat tepasida turganda — ro'yxatning o'zi) barmoqqa ergashadi; fon xiraligi masofaga qarab kamayadi;
       ~25% balandlik yoki tez siltash (≥0,5 px/ms) — yumshoq yopiladi (250 ms ease-out), aks holda prujina bilan joyiga qaytadi.
       Teginish — touch hodisalari (iOS: preventDefault → sahifa «rezina» aylanmaydi), sichqoncha — faqat tortqich/sarlavhadan. */
    var HANDLE = '.rz-grab,.rz-sh-h,.sl-ph,.sl-ph2,.sl-yh,.ny-top,.ny-hero,.ny-hd2,[data-drag]', NODRAG = 'input[type=range],.rz-x,[data-nodrag],.rz-cal';
    function scrollerOf(t, sh) { for (var e = t; e && e !== sh; e = e.parentElement) { var cs = getComputedStyle(e); if (/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 1) return e; } return sh.scrollHeight > sh.clientHeight + 1 ? sh : null; }
    function dStart(x, y, t, mouse) {
      var sh = $('#rzSheet'); if (!sheetKind || sh.hidden || !t || !t.closest || !sh.contains(t) || t.closest(NODRAG)) return;
      var hd = !!t.closest(HANDLE); if (mouse && !hd) return;
      sw = { x: x, y0: y, y: y, on: false, hd: hd, sc: hd ? null : scrollerOf(t, sh), h: sh.getBoundingClientRect().height, pts: [[y, performance.now()]] };
    }
    function dMove(x, y, ev) {
      if (!sw) return; var dy = y - sw.y0, dx = x - sw.x, sh = $('#rzSheet'), bg = $('#rzBg');
      if (!sw.on) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { sw = null; return; }          // gorizontal (chiplar, surish) — bizniki emas
        if (dy < 6) { if (dy < -6) sw = null; return; }                                         // yuqoriga — ichki aylantirish
        if (sw.sc && sw.sc.scrollTop > 0) { sw = null; return; }                                // ro'yxat tepasida emas — oddiy aylantirish
        sw.on = true; sw.y0 = y; dy = 0; sh.style.transition = 'none'; bg.style.transition = 'none'; sh.classList.add('rz-drag');
      }
      if (ev && ev.cancelable) ev.preventDefault();
      sw.y = y; sw.pts.push([y, performance.now()]); if (sw.pts.length > 6) sw.pts.shift();
      var d = Math.max(0, y - sw.y0), r = d > 0 ? d : d * 0; sh.style.transform = 'translateY(' + r + 'px)'; bg.style.opacity = String(Math.max(0, 1 - r / Math.max(1, sw.h)));
    }
    function dEnd() {
      if (!sw) return; var s = sw, sh = $('#rzSheet'), bg = $('#rzBg'); sw = null; if (!s.on) return; sh.classList.remove('rz-drag');
      var d = Math.max(0, s.y - s.y0), a = s.pts[0], z = s.pts[s.pts.length - 1], v = (z[0] - a[0]) / Math.max(1, z[1] - a[1]);
      if (d > s.h * 0.25 || (v > 0.5 && d > 24)) {
        sh.style.transition = kit.reduce ? 'none' : 'transform .25s cubic-bezier(0,0,.2,1)'; bg.style.transition = kit.reduce ? 'none' : 'opacity .25s ease-out'; sh.style.transform = 'translateY(' + (s.h + 24) + 'px)'; bg.style.opacity = '0';
        setTimeout(function () { kit.closeSheet(true); }, kit.reduce ? 0 : 250);
      } else {
        sh.style.transition = kit.reduce ? 'none' : 'transform .38s cubic-bezier(.34,1.45,.5,1)'; bg.style.transition = 'opacity .25s'; sh.style.transform = ''; bg.style.opacity = '';
        setTimeout(function () { if (!sw) { sh.style.transition = ''; bg.style.transition = ''; } }, 400);
      }
    }
    root.addEventListener('animationend', function (e) { if (e.target && e.target.id === 'rzSheet') e.target.classList.add('rz-done'); });          // ochilish animatsiyasi (fill: both) tugadi — endi tortishdagi transform'ni bosmaydi
    root.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) { sw = null; return; } dStart(e.touches[0].clientX, e.touches[0].clientY, e.target, false); }, { passive: true });
    root.addEventListener('touchmove', function (e) { if (sw) dMove(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
    root.addEventListener('touchend', dEnd); root.addEventListener('touchcancel', dEnd);
    root.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) dStart(e.clientX, e.clientY, e.target, true); });
    root.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && sw) dMove(e.clientX, e.clientY, null); });
    root.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') dEnd(); }); root.addEventListener('pointercancel', function (e) { if (e.pointerType === 'mouse') dEnd(); });

    /* ---------- toast ---------- */
    kit.toast = function (msg, undo, ok, ms) {
      var el = $('#rzToast'); clearTimeout(undoTimer);
      el.innerHTML = (ok ? kit.okCheck() : '') + '<span class="tm">' + esc(msg) + '</span>' + (undo ? '<button type="button" data-act="undo">' + esc(t('cancel')) + '</button>' : '');
      el._undo = undo || null; el.hidden = false; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
      undoTimer = setTimeout(kit.hideToast, ms || 5000);
    };
    kit.hideToast = function () { var el = $('#rzToast'); el.classList.remove('show'); setTimeout(function () { if (!el.classList.contains('show')) { el.hidden = true; el._undo = null; if (kit.onToastHide) kit.onToastHide(); } }, 220); };          // v133: toast yopildi → kutayotgan narsa (KalkiFit hazili) chiqishi mumkin

    /* ---------- raqam klaviaturasi: kind 'int000' (000 tugmali) | 'int' | 'dec' (kasr uchun vergul) ---------- */
    kit.padHtml = function (kind) {
      var k = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].concat(kind === 'dec' ? [',', '0'] : kind === 'int' ? ['', '0'] : ['000', '0']).concat(['del']);
      return '<div class="rz-pad">' + k.map(function (x) { return x === '' ? '<span></span>' : '<button type="button" data-act="key" data-k="' + x + '"' + (x === 'del' ? ' aria-label="⌫"' : '') + '>' + (x === 'del' ? '⌫' : x) + '</button>'; }).join('') + '</div>';
    };
    kit.padApply = function (val, k, o) {                 // o: {max (belgi soni), dec (kasr razryad soni, 0 = butun)}
      o = o || {}; var s = String(val || '');
      if (k === 'del') return s.slice(0, -1);
      if (k === ',') { if (!o.dec || s.indexOf(',') > -1) return s; return (s === '' ? '0' : s) + ','; }
      var next = s + k; if (s === '0' && k !== '000' && k !== ',') next = k; else if (s === '' && k === '000') return s;
      if (!o.dec) { next = next.replace(/^0+(?=\d)/, ''); if (next === '0') return ''; }
      var ip = next.split(',')[0], fp = next.split(',')[1];
      if (fp != null && fp.length > (o.dec || 0)) return s;
      if (ip.length > (o.max || 11)) return s;
      return next;
    };

    /* ---------- o'z sana tanlagichi ---------- */
    var DPQ = { inc: ['today', 'tomorrow', 'd5', 'd10', 'd15', 'd25', 'eom'], exp: ['today', 'yesterday'], past: ['today', 'yesterday'] };
    var qDate = kit.qDate = function (q) {
      var td = K.today(), p = K.parse(td);
      if (q === 'today') return td; if (q === 'tomorrow') return K.addDays(td, 1); if (q === 'yesterday') return K.addDays(td, -1);
      if (q === 'eom') return K.addDays(K.firstOfNextMonth(td), -1);
      var n = +q.slice(1), d = K.ymd(p.y, p.m, Math.min(n, K.dim(p.y, p.m)));
      return d >= td ? d : K.addMonthsDom(d, 1, n);
    };
    function qLabel(q) { return q === 'today' ? t('today') : q === 'tomorrow' ? t('tomorrow') : q === 'yesterday' ? t('yesterday') : q === 'eom' ? t('dEom') : t('dN', { n: q.slice(1) }); }
    kit.dpHtml = function (id, label, val, set, min, max) {
      return '<div class="rz-dpw"><span class="rz-fl">' + esc(label) + '</span><div class="rz-dp" id="' + id + '" data-v="' + esc(val || '') + '" data-set="' + set + '"' + (min ? ' data-min="' + min + '"' : '') + (max ? ' data-max="' + max + '"' : '') + '></div></div>';
    };
    kit.dpPaint = function (el) {
      var v = el.getAttribute('data-v'), min = el.getAttribute('data-min'), max = el.getAttribute('data-max'), cal = el._cal, h = '', td = K.today();
      h += '<div class="rz-dpv' + (v ? '' : ' none') + '" aria-live="polite">' + ico('cal') + '<b>' + esc(v ? kit.dLabel(v) : t('dNone')) + '</b></div><div class="rz-chips">';
      DPQ[el.getAttribute('data-set')].forEach(function (q) { var d = qDate(q); if ((min && d < min) || (max && d > max)) return; h += '<button type="button" class="rz-chip' + (v === d ? ' on' : '') + '" data-act="dpq" data-q="' + q + '">' + esc(qLabel(q)) + '</button>'; });
      h += '<button type="button" class="rz-chip alt' + (cal ? ' on' : '') + '" data-act="dpcal">' + esc(t('dBoshqa')) + '</button></div>';
      if (cal) {
        var wd0 = (new Date(Date.UTC(cal.y, cal.m - 1, 1)).getUTCDay() + 6) % 7, n = K.dim(cal.y, cal.m);
        h += '<div class="rz-cal"><div class="rz-calh"><button type="button" data-act="dpmon" data-s="-1" aria-label="‹">' + ico('back') + '</button><b>' + esc(kit.monthName(cal.m, true) + ' ' + cal.y) + '</b><button type="button" data-act="dpmon" data-s="1" aria-label="›">' + ico('chev') + '</button></div><div class="rz-calg">';
        KD[lang()].wd.forEach(function (w) { h += '<i>' + esc(w) + '</i>'; });
        for (var i = 0; i < wd0; i++) h += '<span></span>';
        for (var d = 1; d <= n; d++) { var ds = K.ymd(cal.y, cal.m, d), dis = (min && ds < min) || (max && ds > max); h += '<button type="button" data-act="dpday" data-d="' + ds + '"' + (dis ? ' disabled' : '') + (ds === v ? ' class="on"' : (ds === td ? ' class="td"' : '')) + '>' + d + '</button>'; }
        h += '</div></div>';
      }
      el.innerHTML = h;
    };
    kit.dpInit = function () { $$('.rz-dp').forEach(function (el) { if (!el._painted) { el._painted = true; kit.dpPaint(el); } }); };
    kit.dpGet = function (id) { var e = $('#' + id); return e ? e.getAttribute('data-v') || '' : ''; };
    kit.dpSet = function (el, v) { el.setAttribute('data-v', v); el._cal = null; kit.dpPaint(el); };

    /* ---------- umumiy harakatlar (sheet yopish, bekor qilish, sana tanlagich) ---------- */
    kit.act = function (a, el) {
      switch (a) {
        case 'sheetclose': kit.closeSheet(); return true;
        case 'undo': { var tt = $('#rzToast'), fn = tt._undo; kit.hideToast(); if (fn) { fn(); kit.vib(10); } return true; }
        case 'dpq': kit.dpSet(el.closest('.rz-dp'), qDate(el.getAttribute('data-q'))); return true;
        case 'dpday': kit.dpSet(el.closest('.rz-dp'), el.getAttribute('data-d')); return true;
        case 'dpcal': { var dp = el.closest('.rz-dp'), cv = K.parse(dp.getAttribute('data-v')) || K.parse(K.today()); dp._cal = dp._cal ? null : { y: cv.y, m: cv.m }; kit.dpPaint(dp); return true; }
        case 'dpmon': { var dq = el.closest('.rz-dp'), c = dq._cal, s = +el.getAttribute('data-s'); c.m += s; if (c.m < 1) { c.m = 12; c.y--; } if (c.m > 12) { c.m = 1; c.y++; } kit.dpPaint(dq); return true; }
        case 'tipnext': kit.tipsNext(); return true;
      }
      return false;
    };
    kit.flashEl = function (e) { if (!e) return; e.classList.add('err'); setTimeout(function () { e.classList.remove('err'); }, 600); try { if (e.focus && (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA')) e.focus({ preventScroll: true }); } catch (x) {} };

    /* ---------- birinchi marta yo'l-yo'riq: steps = [{ sel, key (ilova tarjimasi), pos: 'below'|'above', round: bool }] ---------- */
    var tip = { on: false, i: 0, steps: [], done: null };
    kit.tipsOn = function () { return tip.on; };
    kit.tipsStart = function (steps, done) { tip = { on: true, i: 0, steps: steps, done: done }; kit.tipsShow(); };
    /* Har bir qadam faqat nishon ko'rinib turganda ochiladi: yo'q / o'lchamsiz / ekrandan tashqarida bo'lsa — qadam o'tkazib yuboriladi.
       Karta ekran ichida qisiladi (safe-area bilan); parda bosilsa yoki Escape — yo'l-yo'riq yopiladi (hech qachon qotib qolmaydi). */
    function tipsEnd(fire) {
      var d = tip.done; tip.on = false; var l = $('#rzTips'); l.hidden = true; l.innerHTML = ''; var mn = $('#rzMain'); if (mn && tip.sc != null) mn.scrollTop = tip.sc;      /* yo'l-yo'riq skrollagan bo'lsa — joyiga qaytadi */
      if (fire && d) d();
    }
    kit.tipsEnd = function () { if (tip.on) tipsEnd(true); };
    function vp() { var v = window.visualViewport; return { w: Math.round(v ? v.width : window.innerWidth), h: Math.round(v ? v.height : window.innerHeight) }; }
    function safeIns() {
      var p = document.createElement('div'); p.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
      document.body.appendChild(p); var c = getComputedStyle(p), r = { t: parseFloat(c.paddingTop) || 0, b: parseFloat(c.paddingBottom) || 0 }; document.body.removeChild(p); return r;
    }
    kit.tipsShow = function () {
      var layer = $('#rzTips'), s, el, r, v = vp(), si = safeIns();
      for (;;) {
        s = tip.steps[tip.i]; el = s && $(s.sel);
        if (el) {
          try { r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && (r.top < si.t || r.bottom > v.h - si.b) && $('#rzMain')) { var mn = $('#rzMain'); if (tip.sc == null) tip.sc = mn.scrollTop; mn.scrollTop += Math.round(r.top + r.height / 2 - v.h / 2); r = el.getBoundingClientRect(); }      /* faqat #rzMain skrollanadi (scrollIntoView overflow:hidden ildizni ham siljitadi) */ } catch (e) { r = null; }
        }
        if (el && r && r.width > 0 && r.height > 0 && r.bottom > si.t && r.top < v.h - si.b && r.right > 0 && r.left < v.w) break;
        if (!s) { tipsEnd(true); return; }
        tip.i++; if (tip.i >= tip.steps.length) { tipsEnd(true); return; }
      }
      root.scrollTop = 0; root.scrollLeft = 0; r = el.getBoundingClientRect();
      var rr = root.getBoundingClientRect(), pad = 8, below = s.pos === 'below';
      var dots = tip.steps.map(function (x, i) { return '<i class="' + (i === tip.i ? 'on' : '') + '"></i>'; }).join('');
      layer.innerHTML = '<div class="rz-spot" style="left:' + Math.round(r.left - rr.left - pad) + 'px;top:' + Math.round(r.top - rr.top - pad) + 'px;width:' + Math.round(r.width + pad * 2) + 'px;height:' + Math.round(r.height + pad * 2) + 'px;border-radius:' + (s.round ? '50%' : '22px') + '"></div>' +
        '<div class="rz-tipcard" role="dialog" aria-modal="true"><p>' + esc(cfg.t(s.key)) + '</p><div class="f"><span class="rz-tdots" aria-label="' + esc(t('tipOf', { i: tip.i + 1, n: tip.steps.length })) + '">' + dots + '</span><button type="button" class="rz-btn primary sm" data-act="tipnext">' + esc(t('tipOk')) + '</button></div></div>';
      layer.hidden = false;
      var card = layer.querySelector('.rz-tipcard'), ch = card.offsetHeight, m = 12, rt = root.getBoundingClientRect();
      var top = below ? r.bottom + pad + 14 : r.top - pad - 14 - ch;
      top = Math.max(si.t + m, Math.min(top, v.h - si.b - m - ch));       // ekran ichida
      card.style.top = Math.round(top - rt.top) + 'px';
      layer.onclick = function (e) { if (!e.target.closest('.rz-tipcard')) kit.tipsEnd(); };
      var b = layer.querySelector('button'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {}
    };
    kit.tipsNext = function () {
      tip.i++;
      if (tip.i >= tip.steps.length) tipsEnd(true); else kit.tipsShow();
    };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tip.on) { e.preventDefault(); kit.tipsEnd(); } });
    return kit;
  }
  window.RzKit = { create: create, esc: esc, fmt: fmt, digits: digits, spaced: spaced, ico: ico };
})();

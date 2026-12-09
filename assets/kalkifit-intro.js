/* kalki.uz — KalkiFit: TANISHTIRUV (v123) — 2 ekran, har birida bitta rasm (CSS) va bitta jumla.
 * Birinchi ochilishda til tanlangandan KEYIN, profil savollaridan OLDIN (bir marta: localStorage kalki_intro_v2); Profil → «Tanishtiruvni qayta ko'rish»; ?demo=1&intro=1.
 *   1) ilova nima beradi — bitta jumla + Bugun ekranining kichik nusxasi (halqa, oqsil/yog'/uglevod, ovqat qatori)
 *   2) ovqatni qanday yozish — yozing · ayting · suratga oling
 * v123: «Choy suvga qo'shiladi» va «Hamma imkoniyat Yana'da» slaydlari olib tashlandi — ular kerakli joyda bir martalik maslahat (kalkifit-app.js hintOnce);
 *   maslahatchi tanlash ham kirishda YO'Q (standart maslahatchi; birinchi maslahat kartasida «Maslahatchini o'zgartirish»). Test: test-kalkifit-tanishtiruv (≤ 2 ekran).
 * Hech qachon qotib qolmaydi: «O'tkazib yuborish» doim ko'rinadi, Escape va tugmalar yopadi; prefers-reduced-motion — animatsiyasiz.
 * kalkifit-app.js dan OLDIN yuklanadi: window.KalkiIntroUI = { init, show, isOpen, act }. */
(function () {
  'use strict';
  var A = null, open = false, idx = 0, fin = null, last = null;
  var D = {
    uz: {
      inT0: "Kuniga qancha yeyish kerakligini hisoblaydi va har bir ovqatni sanab boradi", inT1: "Markazdagi «+»: yozing, ayting yoki suratga oling", inLeft: 'kkal qoldi', inP: 'Oqsil', inF: "Yog'", inC: 'Uglevod',
      inNext: 'Keyingi', inGo: 'Boshlash', inSkip: "O'tkazib yuborish", inOf: '{i}-ekran, {n} tadan',
      inM1: 'Osh · 1 kosa', inM1b: "Sho'rva · 1 kosa", inSay: "«bir kosa sho'rva va non»"
    },
    ru: {
      inT0: 'Считает, сколько вам нужно есть в день, и учитывает каждый приём пищи', inT1: 'Центральная «+»: напишите, скажите или сфотографируйте', inLeft: 'ккал осталось', inP: 'Белки', inF: 'Жиры', inC: 'Углеводы',
      inNext: 'Дальше', inGo: 'Начать', inSkip: 'Пропустить', inOf: 'Экран {i} из {n}',
      inM1: 'Плов · 1 тарелка', inM1b: 'Суп · 1 тарелка', inSay: '«тарелка супа и хлеб»'
    }
  };
  function T(k, o) { return A.T(k, o); }
  function esc(s) { return A.esc(s); }
  var N = 2;          // v123: 2 ekran (ilova nima beradi · ovqatni qanday yozish); maslahatchi tanlash kirishda yo'q
  function art(i) {
    if (i === 0) return '<div class="in-a in-a0" aria-hidden="true"><div class="in-scr"><div class="in-ring in-cup"><svg viewBox="0 0 120 120"><defs><clipPath id="inCupC"><circle cx="60" cy="60" r="46"/></clipPath></defs><circle cx="60" cy="60" r="46" class="cin"/><g clip-path="url(#inCupC)"><path class="liq" d="M-20 88Q0 82 20 88T60 88T100 88T140 88V130H-20Z"/></g><circle cx="60" cy="60" r="54" class="bg"/><circle cx="60" cy="60" r="54" class="fg" pathLength="100" transform="rotate(-90 60 60)"/></svg><b>1 240</b><small>' + esc(T('inLeft')) + '</small></div>' +
      '<div class="in-mac">' + [['inP', 0.62], ['inF', 0.48], ['inC', 0.55]].map(function (m) { return '<span><small>' + esc(T(m[0])) + '</small><i><em style="--w:' + m[1] + '"></em></i></span>'; }).join('') + '</div>' +
      '<div class="in-r r2"><b>' + esc(T('inM1')) + '</b><span>475 ' + esc(A.T('kcal')) + '</span></div></div></div>';
    return '<div class="in-a in-a1"><div class="in-trio"><span class="in-c">' + A.ico('pen') + '</span><span class="in-c mic">' + A.ico('mic') + '</span><span class="in-c">' + A.ico('cam') + '</span></div>' +
      '<div class="in-say"><span class="in-wv" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span>' + esc(T('inSay')) + '</span></div>' +
      '<div class="in-rows"><div class="in-r r1"><b>' + esc(T('inM1b')) + '</b><span>180 ' + esc(A.T('kcal')) + '</span></div></div></div>';
  }
  function title(i) { return T('inT' + i); }
  function html() {
    var dots = ''; for (var i = 0; i < N; i++) dots += '<i' + (i === idx ? ' class="on"' : '') + '></i>';
    var lastS = idx === N - 1;
    return '<div class="in-top"><button type="button" class="sl-txtbtn" data-act="inskip">' + esc(T('inSkip')) + '</button></div>' +
      '<div class="in-body" key="' + idx + '"><div class="in-art">' + art(idx) + '</div><h2 class="in-h" id="inH">' + esc(title(idx)) + '</h2></div>' +
      '<div class="in-foot"><span class="in-dots" role="img" aria-label="' + esc(T('inOf', { i: idx + 1, n: N })) + '">' + dots + '</span><button type="button" class="sl-main in-go" data-act="' + (lastS ? 'ingo' : 'innext') + '">' + esc(T(lastS ? 'inGo' : 'inNext')) + '</button></div>';
  }
  function lock(on) { ['#rzMain', '.rz-nav', '.rz-top', '#rzOnb'].forEach(function (s) { var e = A.$(s); if (e) { e.inert = on; if (on) e.setAttribute('aria-hidden', 'true'); else e.removeAttribute('aria-hidden'); } }); }
  function draw(first) {
    var el = A.$('#rzIntro'); if (!el) return; el.innerHTML = html(); el.hidden = false;
    if (first) { el.setAttribute('tabindex', '-1'); try { el.focus({ preventScroll: true }); } catch (e) {} }      // fokus oynaning o'ziga (tugmada halqa chiqmasin)
  }
  function show(done) {
    if (open) return; var el = A.$('#rzIntro'); if (!el) return; open = true; idx = 0; fin = done || null; last = document.activeElement;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'inH'); lock(true); draw(true);
  }
  function close() {
    if (!open) return; open = false; var el = A.$('#rzIntro'); if (el) { el.hidden = true; el.innerHTML = ''; } lock(false);
    var f = fin; fin = null; if (last && last.focus) try { last.focus({ preventScroll: true }); } catch (e) {} if (f) f();
  }
  function act(a) {
    if (a === 'innext') { if (idx < N - 1) { idx++; draw(false); } return true; }
    if (a === 'ingo' || a === 'inskip') { close(); return true; }
    if (a === 'intro') { show(null); return true; }
    return false;
  }
  function init(api) {
    A = api; Object.keys(D).forEach(function (l) { Object.keys(D[l]).forEach(function (k) { api.D[l][k] = D[l][k]; }); });
    document.addEventListener('keydown', function (e) { if (open && e.key === 'Escape') { e.preventDefault(); close(); } });
  }
  window.KalkiIntroUI = { init: init, show: show, isOpen: function () { return open; }, act: act, redraw: function () { if (open) draw(false); } };
})();

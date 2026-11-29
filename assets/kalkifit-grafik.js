/* kalki.uz — KalkiFit «TAHLIL GRAFIKLARI» va «HAFTALIK BYUDJET» (v112 → v115). Sof funksiyalar (SVG chizish — assets/kalkifit-tahlil.js).
 * Brauzer: window.KalkiGrafik, node: require. Matnlar chaqiruvchidan (o.t(key, data)) — bu faylda foydalanuvchiga ko'rinadigan matn YO'Q.
 *
 * HAFTALIK BYUDJET (byudjet()):
 *   hafta = dushanba…yakshanba; byudjet B = Σ kunlik reja (o'tgan kunlar — o'z rejasi, kelgusi kunlar — bugungi reja bilan taxmin);
 *   kun farqi Δ = yeyilgan − reja, FAQAT yozilgan kunlar (bugun — yozilgan bo'lsa; o'tgan kun — to'liq bo'lsa; qisman kun 0 deb olinadi, ma'lumot yetarli emas);
 *   kam yeyilgan kun «tejam» emas (v113): −10 % dan past yoki minimumdan (floor) kam tugagan kun — Δ = 0; me'yordagi (±10 %) — haqiqiy farq; bugun (tugamagan) — faqat ortiqchasi;
 *   haftalik farq N = Σ Δ (dushanbadan bugungacha).
 *   N > 10 % × reja bo'lsa — tiklash rejasi: kunlik ko'pi bilan kesish cap = pastga10(min(15 % × reja, reja − floor)); kunlar k = min(7, max(3, ⌈N / cap⌉));
 *     kuniga per = min(cap, yuqoriga10(N / k)); qoplanmagan qoldiq rest = max(0, N − per × k) (uni quvmaymiz — matnda «qolgani muhim emas»);
 *     muqobil — piyoda: jami daqiqa = minutesToBurn(N) (5 ga yaxlit), kuniga = jami / k.
 *   cap ≤ 0 (reja allaqachon minimumda) — faqat piyoda varianti. Hech qachon reja − per < floor bo'lmaydi.
 * KUN HOLATI (holat) — Tahlil, xulosa, maktub va «4 hafta» uchun BITTA manba: { kcal, lim, floor, n, complete } → ok (±10 %) | lo | hi | kam (< floor) | part | none. */
(function (root, factory) { var api = factory(); if (typeof module === 'object' && module.exports) module.exports = api; else root.KalkiGrafik = api; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function num(x) { var n = Number(x); return isFinite(n) ? n : 0; }
  function up10(x) { return Math.ceil(x / 10 - 1e-9) * 10; }
  function dn10(x) { return Math.floor(x / 10 + 1e-9) * 10; }
  function r5(x) { return Math.max(5, Math.round(x / 5) * 5); }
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

  /* o = { id, H, t(k,d), fmt(n), sel (tanlangan kun), anim (true — o'sib chiqadi), today } */
  /* ---------- odatlar kalendari (heatmap): oxirgi 5 hafta, dushanbadan ---------- */
  /* cells: [{d, st, q, n}] (eskidan yangiga, dushanbadan boshlanadi) → daraja: 0 yozilmagan · 1 yozilgan · 2 me'yorda · 3 me'yorda + sifat ≥ 70 */
  function daraja(c) { if (!c || !(num(c.n) > 0)) return 0; var s = holat(c); if (s !== 'ok') return 1; return c.q != null && c.q >= 70 ? 3 : 2; }
  /* ---------- vazn trendi: nuqtalar + silliq chiziq + maqsadga taxminiy yo'l (diapazon) ---------- */
  /* ws: [{d, kg, avg}] (eskidan), o: { goal, slope (kg/kun, trend), days (kun soni o'qda), dn: sana→kun raqami } */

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

  return { holat: holat, byudjet: byudjet, reja: reja, tushum: tushum, daraja: daraja, yutuqlar: yutuqlar, eniRun: eniRun, YUTUQ: YUTUQ, CAP: CAP, K_MIN: K_MIN, K_MAX: K_MAX };
});

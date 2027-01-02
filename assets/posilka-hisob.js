/* kalki.uz — posilka va shaxsiy tovar uchun bojxona to'lovi hisobi (/posilka-bojxona-kalkulyator).
 * Sof funksiya: DOM'ga tegmaydi, raqamlar tashqaridan (data/legal-constants.json → sahifadagi legalconst-data) keladi.
 * Sinov: node tools/test-posilka.js. Huquqiy asos va ochiq savollar: docs/posilka-bojxona.md
 *
 * hisobla(kirish, K):
 *   kirish = { yol: 'kuryer'|'pochta'|'havo'|'temir'|'avto', narx, yetkazish, vazn, oldin, normasiz, kurs, sana:'YYYY-MM-DD' }
 *     oldin    — shu oyda kuryer orqali kelgan boshqa posilkalar qiymati ($), faqat kuryer uchun
 *     normasiz — safar 3 (havo) / 2 (qolgan) kundan qisqa yoki oyda 3+ marta chiqilgan: to'liq qiymatdan olinadi
 *   K = { norma:{...}, stavka:0.2, kg:2, orderBhm:0.25, kuryerBhm:0.016, bhm:440000, orderImtiyoz:'2027-06-01' }
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KalkiPosilka = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var JONATMA = { kuryer: 1, pochta: 1 };
  function n(v) { v = Number(v); return isFinite(v) && v > 0 ? v : 0; }
  // Tiyin/sent ostidagi float qoldig'i (200.00000001) "normadan oshdi" bo'lib ketmasin
  function sent(v) { return Math.round(v * 100) / 100; }

  function hisobla(k, K) {
    var yol = k.yol, jonatma = !!JONATMA[yol];
    var narx = n(k.narx), yetkazish = jonatma ? n(k.yetkazish) : 0, vazn = n(k.vazn), kurs = n(k.kurs);
    var qiymat = sent(narx + yetkazish);
    var norma = K.norma[yol];
    var normasiz = !jonatma && !!k.normasiz;
    var oldin = yol === 'kuryer' ? n(k.oldin) : 0;
    var qolganNorma = normasiz ? 0 : Math.max(0, sent(norma - oldin));
    var ortiq = Math.max(0, sent(qiymat - qolganNorma));

    var foizUsd = ortiq * K.stavka;
    var vaznUsd = ortiq > 0 ? vazn * K.kg : 0;                                   // butun vazn bo'yicha eng kam to'lov
    var vaznQismUsd = ortiq > 0 && qiymat > 0 ? vaznUsd * (ortiq / qiymat) : 0;  // faqat ortiqcha qism vazni bo'yicha
    var tolovUsd = Math.max(foizUsd, vaznUsd);
    var tolovKamUsd = Math.max(foizUsd, vaznQismUsd);

    var tolovSom = Math.round(tolovUsd * kurs), tolovKamSom = Math.round(tolovKamUsd * kurs);
    var orderToliq = Math.round(K.orderBhm * K.bhm);
    function order(tolov) {
      if (!(ortiq > 0)) return 0;
      // PF-174, 3-band "g": 2027-06-01 dan yagona to'lov yig'imdan kam bo'lsa, yig'im olinmaydi
      if (k.sana && k.sana >= K.orderImtiyoz && tolov < orderToliq) return 0;
      return orderToliq;
    }
    var orderSom = order(tolovSom), orderKamSom = order(tolovKamSom);
    return {
      yol: yol, jonatma: jonatma, norma: norma, normasiz: normasiz, oldin: oldin, qolganNorma: qolganNorma,
      narx: narx, yetkazish: yetkazish, vazn: vazn, kurs: kurs, qiymat: qiymat, ortiq: ortiq,
      foizUsd: foizUsd, vaznUsd: vaznUsd, tolovUsd: tolovUsd, tolovSom: tolovSom,
      asos: ortiq > 0 ? (vaznUsd > foizUsd ? 'vazn' : 'foiz') : 'yoq',
      orderSom: orderSom, orderToliq: orderToliq,
      jamiSom: tolovSom + orderSom,
      jamiKamSom: tolovKamSom + orderKamSom,                                     // vazn faqat ortiqcha qismga olinsa
      kuryerYigimSom: yol === 'kuryer' ? Math.round(K.kuryerBhm * K.bhm * vazn) : 0,
      tovarSom: Math.round(qiymat * kurs)
    };
  }

  // legalconst-data dan K ni yig'adi; bittasi yo'q bo'lsa null (sahifa noto'g'ri raqam ko'rsatmaydi)
  function konst(L) {
    function q(id) { var e = L && L[id]; return e && e.qiymat != null ? e.qiymat : null; }
    var nr = L && L.posilka_bojsiz_norma, norma = {};
    if (!nr || !nr.bandlar) return null;
    nr.bandlar.forEach(function (b) { norma[b.yol] = b.usd; });
    var K = { norma: norma, stavka: q('posilka_yagona_stavka'), kg: q('posilka_yagona_kg_min_usd'), orderBhm: q('posilka_kirim_order_yigimi'),
      kuryerBhm: q('posilka_kuryer_yigimi_kg'), bhm: q('bhm_qiymati'), orderImtiyoz: q('posilka_yigim_imtiyoz_sana') };
    for (var i in K) if (K[i] == null) return null;
    return K;
  }
  return { hisobla: hisobla, konst: konst };
});

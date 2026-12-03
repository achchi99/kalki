/* kalki.uz — KalkiFit «Do'kon mahsulotlari» qatlami (Open Food Facts, ODbL; docs/dokon-qatlam.md).
 * Ma'lumot ilova bilan YUKLANMAYDI: qidiruvda so'rovning bitta so'ziga mos bitta bo'lak (/data/dokon/<prefiks>.json) talab bo'yicha olinadi
 * (birinchi marta — tarmoqdan, keyin — xotira/SW keshidan). Qidiruv: har so'rov so'zi (yoki uning o'zbekcha→ruscha sinonimi) nom/brend
 * so'zining boshiga mos bo'lishi shart; tartib: aniq so'z › brend mosligi › ko'p skanerlangan › qisqa nom.
 * Brauzerda window.KalkiDokon, Node'da require() (testlar: tools/test-dokon.js). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./kalkifit-core.js'));
  else root.KalkiDokon = factory(root.KalkiFit);
})(typeof self !== 'undefined' ? self : this, function (S) {
  'use strict';
  var BASE = '/data/dokon/', LIMIT = 12;
  /* o'zbekcha (va qisqa) so'z → ruscha mahsulot so'zlari boshi (key() shaklida hisoblanadi) */
  var SYN0 = { sut: 'молок молочн', qatiq: 'катык', pishloq: 'сыр', tvorog: 'творог', smetana: 'сметан', qaymoq: 'сливк сметан', yogurt: 'йогурт', shokolad: 'шоколад',
    pechene: 'печенье', pechenye: 'печенье', non: 'хлеб батон лаваш', kolbasa: 'колбас', sosiska: 'сосиск', muzqaymoq: 'морожен пломбир эскимо', sharbat: 'сок нектар', suv: 'вода',
    choy: 'чай', qahva: 'кофе', kofe: 'кофе', guruch: 'рис', makaron: 'макарон', yog: 'масло', tuxum: 'яйц', asal: 'мед', murabbo: 'варенье джем', gosht: 'мяс', tovuq: 'куриц курин',
    baliq: 'рыб', konfet: 'конфет', shirinlik: 'конфет', chips: 'чипс', limonad: 'лимонад газиров', kefir: 'кефир', ayron: 'айран', qurt: 'курт', sabzi: 'морков',
    kartoshka: 'картоф', pomidor: 'томат помидор', bodring: 'огурц', xantal: 'горчиц', ketchup: 'кетчуп', mayonez: 'майонез', unli: 'мук', un: 'мука', shakar: 'сахар', tuz: 'соль',
    kraker: 'крекер', vafli: 'вафл', bulochka: 'булочк', tort: 'торт', pirojniy: 'пирожн', yongoq: 'орех', pista: 'фисташ', yeryongoq: 'арахис', kungaboqar: 'семечк подсолнеч' };
  var SYN = {}; Object.keys(SYN0).forEach(function (k) { var v = SYN0[k].split(' ').filter(Boolean).map(function (w) { return S.key(w, true); }); if (v.length) SYN[S.key(k)] = v; });
  /* brend yozuvi: ruscha ↔ lotin (mahsulotda bitta yozuv, odam boshqasini yozadi): «Хайнц» ↔ Heinz, «Якобс» ↔ Jacobs … (ikki tomonlama; kalitlar S.key shaklida) */
  var BR0 = [['хайнц', 'heinz'], ['якобс', 'jacobs'], ['нести', 'nestea'], ['президент', 'president'], ['харрис', 'harrys'], ['корнетто', 'cornetto'], ['гринфилд', 'greenfield'], ['ахмад', 'ahmad'], ['морозко', 'morozko'], ['останкино', 'ostankino'], ['чудо', 'chudo'], ['бонаква', 'bonaqua'], ['мусаффо', 'musaffo'], ['блисс', 'bliss'], ['несвита', 'nesvita'], ['био макс', 'biomax']], ALT = {};
  BR0.forEach(function (p) { var a = S.key(p[0]), b = S.key(p[1]); if (a !== b) { (ALT[a] = ALT[a] || []).push(b); (ALT[b] = ALT[b] || []).push(a); } });
  /* umumiy tur so'zlari («сок», «чай», «молоко», …): aniq moslik bo'lmasa tashlab, BREND (qolgan so'z) bo'yicha qidiriladi — natija «brend mahsulotlari» (tur so'zi nomida bo'lganlar birinchi) */
  var SOFTW = {}; 'сок нектар чай кофе молоко лапша конфеты конфета шоколад батончик лимонад квас хлопья хлеб масло мороженое вареники творог кефир йогурт напиток холодный печенье крекер сыр колбаса пельмени sok choy kofe sut lapsha konfet shokolad batonchik limonad non yogurt pechenye'.split(' ').forEach(function (w) { SOFTW[S.key(w)] = 1; });
  /* tur so'zi → mahsulot turlari (data/dokon qatori 12-ustun, tools/dokon-yasa.js FAM): «Фруктовый сад сок» — brend mosligi + ichimlik; sous/pishloq emas. FAMW da yo'q so'z («холодный») — bepul tashlanadi */
  var FAMW = {}; [['d', 'сок нектар напиток лимонад квас sok'], ['t', 'чай кофе choy kofe'], ['m', 'молоко кефир творог йогурт сыр sut yogurt'], ['s', 'конфеты конфета шоколад батончик печенье крекер мороженое konfet shokolad batonchik pechenye'], ['b', 'хлеб non'], ['o', 'масло'], ['n', 'лапша lapsha'], ['r', 'вареники пельмени'], ['e', 'колбаса'], ['c', 'хлопья']].forEach(function (p) { p[1].split(' ').forEach(function (w) { FAMW[S.key(w)] = p[0]; }); });
  var FAMOK = { d: 'dt', t: 'td' };
  var idx = null, idxP = null, shards = {}, fetchFn = null;
  function setFetch(f) { fetchFn = f; }
  function getJson(u) { var f = fetchFn || (typeof fetch === 'function' ? fetch : null); if (!f) return Promise.reject(new Error('fetch')); return Promise.resolve(f(u)).then(function (r) { if (r && r.ok === false) throw new Error('HTTP'); return r && typeof r.json === 'function' ? r.json() : r; }); }
  function loadIdx() { if (idx) return Promise.resolve(idx); if (!idxP) idxP = getJson(BASE + 'idx.json').then(function (j) { idx = j; idx._b = {}; idx._s = {}; (j.b || []).forEach(function (p) { idx._b[p] = 1; }); (j.s || []).forEach(function (p) { idx._s[p] = 1; }); return idx; }, function (e) { idxP = null; throw e; }); return idxP; }
  function toks(q) { return S.key(q).split(' ').filter(function (w) { return w.length >= 2 && /^[a-z]/.test(w); }); }
  function alts(w) { return [w].concat(SYN[w] || [], ALT[w] || []); }
  /* so'z → bo'lak nomi (yoki null: hali yetarli harf yo'q / bunday bo'lak yo'q) */
  function shardOf(w, ix) {
    ix = ix || idx; if (!ix || w.length < 2) return null; var p2 = w.slice(0, 2);
    if (ix._s[p2]) { var p3 = w.length >= 3 ? w.slice(0, 3) : null; return p3 && ix._b[p3] ? p3 : null; }
    return ix._b[p2] ? p2 : null;
  }
  /* so'rov uchun kerakli bo'laklar: eng uzun so'z (sinonimlari bilan; ≤ 4 bo'lak) */
  function plan(q, ix) {
    var t = toks(q); if (!t.length) return []; var w = t.slice().sort(function (a, b) { return (SOFTW[a] ? 1 : 0) - (SOFTW[b] ? 1 : 0) || (SYN[a] ? 1 : 0) - (SYN[b] ? 1 : 0) || b.length - a.length; })[0];
    var out = []; alts(w).forEach(function (a) { var s = shardOf(a, ix); if (s && out.indexOf(s) < 0) out.push(s); }); return out.slice(0, 4);
  }
  function itemOf(a) { return { kod: a[0], nom: a[1], brend: a[2], k: a[3], p: a[4], f: a[5], c: a[6], qadoq: a[7], porsiya: a[8], birlik: a[9] ? 'ml' : 'g', pop: a[10] || 0, fam: a[11] || '', tf: a[12] || '', sh: +a[13] || 0, fb: a[14] === '' || a[14] == null ? null : +a[14], manba: 'off' }; }
  function itKeys(it) { if (!it._t) { it._t = S.key(it.nom).split(' ').filter(Boolean); it._bt = S.key(it.brend).split(' ').filter(Boolean); } return it; }
  /* sof qidiruv (testda ham): items — itemOf() natijalari. 1-o'tish: HAMMA so'z mos (aniq so'z › prefiks ≥ 4 harf); natija yo'q bo'lsa — 2-o'tish: tur so'zlari («сок», «чай»…) tashlanadi, qolgan
     (brend) so'zlari mos bo'lsa («Фруктовый сад сок» → Фруктовый Сад) — natijada .brand = true; 5 harfli o'zak ham mos («овсянка» ≈ «овсяная») */
  function matchPass(items, t, soft, limit) {
    var res = [], seen = {}, core = soft ? t.filter(function (w) { return !SOFTW[w]; }) : t; if (soft && (!core.length || core.every(function (w) { return w.length < 3; }))) return [];          /* tur so'zi yo'q bo'lsa ham 2-o'tish: 6 harfli o'zak moslik («овсянка» ≈ «овсяная») */
    items.forEach(function (it) {
      if (seen[it.kod]) return; itKeys(it); var all = it._t.concat(it._bt), sc = 0, br = 0, nameHit = 0, i, j, a;
      for (i = 0; i < core.length; i++) {
        var best = 0, al = alts(core[i]);
        for (j = 0; j < all.length && best < 3; j++) for (a = 0; a < al.length; a++) {
          var w = all[j], x = al[a]; if (w === x) { best = 3; if (j >= it._t.length) br = 1; else nameHit = 1; break; }
          if ((x.length >= 4 && w.indexOf(x) === 0) || (soft && x.length >= 6 && w.length >= 6 && w.slice(0, 6) === x.slice(0, 6))) { if (best < 2) best = 2; if (j >= it._t.length) br = 1; }
        }
        if (!best) return; sc += best;
      }
      if (soft) { var dr = t.filter(function (w) { return SOFTW[w]; }), okF = true; dr.forEach(function (w) { var inName = it._t.some(function (z) { return z === w || (w.length >= 4 && z.indexOf(w) === 0); }), f = FAMW[w]; if (inName) sc += 2; else if (f && (!it.fam || (FAMOK[f] || f).indexOf(it.fam) < 0)) okF = false; });          /* turi noma'lum mahsulot (fam yo'q) — «brend bo'yicha» natijaga kirmaydi (noto'g'ri tur xavfi) */ if (!okF) return; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */          // tashlangan tur so'zi mahsulot turiga mos bo'lsin (nomida yoki toifasida)
      seen[it.kod] = 1; res.push({ it: it, sc: sc + br, n: it.nom.length });
    });
    res.sort(function (a, b) { return b.sc - a.sc || (b.it.pop || 0) - (a.it.pop || 0) || a.n - b.n; });
    return res.slice(0, limit || LIMIT).map(function (r) { return r.it; });
  }
  function match(items, q, limit) {
    var t = toks(q); if (!t.length) return []; var r = matchPass(items, t, false, limit); if (r.length) return r;
    r = matchPass(items, t, true, limit); if (r.length) r.brand = true; return r;
  }
  function loadShard(s) { if (shards[s]) return shards[s]; shards[s] = getJson(BASE + s + '.json').then(function (a) { return (Array.isArray(a) ? a : []).map(itemOf); }, function (e) { delete shards[s]; throw e; }); return shards[s]; }
  var memo = {}, MEMO_N = 0;
  /* sinxron: tayyor natija (massiv) yoki undefined (hali yuklanmoqda / yuklanmagan) */
  function peek(q) { return memo[S.key(q)]; }
  /* asinxron: natija → Promise<massiv>; tarmoq xatosi — bo'sh massiv (qidiruv buzilmaydi) */
  function find(q) {
    var k = S.key(q); if (memo[k]) return Promise.resolve(memo[k]);
    return loadIdx().then(function (ix) { var pl = plan(q, ix); if (!pl.length) return []; return Promise.all(pl.map(loadShard)).then(function (arrs) { return match([].concat.apply([], arrs), q); }); })
      .then(function (r) { return r; }, function () { var e = []; e.err = 1; return e; })          // tarmoq xatosi — bo'sh (shu so'rov uchun eslab qolinadi: «yuklanmoqda» qotib qolmasin; boshqa so'rovda qayta uriniladi)
      .then(function (r) { if (++MEMO_N > 200) { memo = {}; MEMO_N = 0; } memo[k] = r; return r; });
  }
  /* ko'rinadigan nom: nomdagi brend takrori olib tashlanadi (brend alohida ko'rsatiladi), uzun nom so'z chegarasida qisqartiriladi; lat — UZ lotin interfeysi uchun kirill → lotin */
  var RL = { 'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'x', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '', 'ы': 'i', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya', 'ў': "o'", 'қ': 'q', 'ғ': "g'", 'ҳ': 'h' };
  function lat(s) { return String(s || '').replace(/[а-яёўқғҳ]/gi, function (c) { var l = c.toLowerCase(), v = RL[l]; if (v == null) return c; return c !== l && v ? v.charAt(0).toUpperCase() + v.slice(1) : v; }); }
  function disp(it, o) {
    o = o || {}; var nm = String(it.nom || '').replace(/[«»"]/g, ' ').replace(/\s+/g, ' ').trim(), br = String(it.brend || '').trim();
    if (br && !o.full) { var bk = S.key(br); if (bk) { var w = nm.split(' '), out = [], i = 0; while (i < w.length) { var n2 = bk.split(' ').length, chunk = w.slice(i, i + n2).join(' '); if (S.key(chunk) === bk) { i += n2; continue; } out.push(w[i]); i++; } if (out.join(' ').length >= 3) nm = out.join(' '); } }
    nm = nm.replace(/^[\s,.;:–—-]+|[\s,.;:–—-]+$/g, ''); nm = nm.charAt(0).toUpperCase() + nm.slice(1);
    var max = o.max || 0; if (max && nm.length > max) { var cut = nm.slice(0, max + 1); var sp = cut.lastIndexOf(' '); nm = (sp > max * 0.6 ? cut.slice(0, sp) : nm.slice(0, max)).replace(/[\s,.;:–—-]+$/, '') + '…'; }
    if (o.full && br && S.key(nm).indexOf(S.key(br)) < 0) nm = br + ' — ' + nm;
    return o.lat ? lat(nm) : nm;
  }
  function info() { return idx ? { v: idx.v, n: idx.n } : null; }
  return { SOFTW: SOFTW, ALT: ALT, disp: disp, lat: lat, find: find, peek: peek, match: match, plan: plan, shardOf: shardOf, itemOf: itemOf, toks: toks, info: info, loadIdx: loadIdx, setFetch: setFetch, SYN: SYN, _reset: function () { idx = idxP = null; shards = {}; memo = {}; }, _memoClear: function () { memo = {}; MEMO_N = 0; } };
});

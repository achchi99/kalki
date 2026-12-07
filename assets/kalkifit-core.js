/* kalki.uz — "KalkiFit" ilovasi hisob moduli. DOM'siz, sof funksiyalar (brauzerda window.KalkiFit, Node'da require()).
 * Sana funksiyalari (mahalliy kalendar, UTC'siz) — rozgor-core.js dan. Formulalar va qoidalar: docs/kalkifit.md.
 * Hamma natija "taxminiy hisob": tibbiy maslahat emas. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { var api0 = factory(require('./rozgor-core.js'), require('./meyor-core.js')); try { var fs0 = require('fs'), p0 = require('path'); api0.setSuv(JSON.parse(fs0.readFileSync(p0.join(__dirname, '..', 'data', 'suv-ulush.json'), 'utf8'))); } catch (e) {} module.exports = api0; }       // Node (testlar): suv ulushi jadvali o'zi yuklanadi
  else root.KalkiFit = factory(root.KalkiRozgor, root.KalkiMeyor);
})(typeof self !== 'undefined' ? self : this, function (D, M) {          // M — assets/meyor-core.js: kunlik me'yor formulasi (sayt kalkulyatorlari bilan BITTA)
  'use strict';

  var VERSION = 1;
  var ACT = M.ACT;                 // faollik koeffitsientlari — assets/meyor-core.js
  var KCAL_PER_KG = M.KCAL_PER_KG;
  var GOAL_DELTA = M.GOAL_DELTA;           // kcal/kun: −0,25 / −0,5 / +0,25 kg/hafta (assets/meyor-core.js)
  var FLOOR = M.FLOOR;                                          // kunlik maqsadning pastki chegarasi
  var PROTEIN_PER_KG = { keep: 1.6, slow: 1.8, lose: 2.0, gain: 1.8 };
  var PROTEIN_MAX_SHARE = 0.35, FAT_SHARE = 0.2;          // v50: yog' maqsadi — kunlik kkalning 20% i (pastki chegara, IOM AMDR 20–35%); uglevod — qolgani
  var WATER_ML_PER_KG = M.WATER_ML_PER_KG, GLASS_ML = M.GLASS_ML;
  var STRIDE_K = 0.414, MET_WALK = 3.5, WALK_KMH = 5, MET_NET = MET_WALK - 1;           // MET_NET: sof sarf (dam olish sarfisiz)
var STEP_BASE = { 1: 4000, 2: 4000, 3: 7000, 4: 10000, 5: 13000 };          // ESKI (v50 gacha) — faqat eski testlar/ko'rsatkich uchun; limitda ishlatilmaydi                    // faollik darajasiga odatiy kunlik qadam (kam harakat / o'rtacha / faol / juda faol) — me'yorga allaqachon kiritilgan
  var MEALS = ['b', 'l', 'd', 's'];                                          // nonushta, tushlik, kechki ovqat, gazak
  var LIMITS = { age: [10, 100], height: [120, 230], weight: [30, 250] };

  function round1(x) { return Math.round(x * 10) / 10; }
  function num(x) { var n = typeof x === 'string' ? parseFloat(x.replace(',', '.').replace(/[\s ]/g, '')) : Number(x); return isFinite(n) ? n : 0; }

  /* ---------- profil va me'yor ---------- */
  var bmrRaw = M.bmrRaw;       // Mifflin–St Jeor (assets/meyor-core.js)
  var bmi = M.bmi;
  function validate(p) {
    var err = {};
    if (!p || (p.sex !== 'm' && p.sex !== 'f')) err.sex = 1;
    [['age', 'age'], ['height', 'height'], ['weight', 'weight']].forEach(function (k) { var v = num(p && p[k[0]]), l = LIMITS[k[1]]; if (!(v >= l[0] && v <= l[1])) err[k[0]] = 1; });
    if (!p || !ACT[p.act]) err.act = 1;
    if (!p || GOAL_DELTA[p.goal] == null) err.goal = 1;
    return err;
  }
  var restrictions = M.restrictions;                        // dieta hisoblanmaydigan holatlar: faqat saqlash rejimi + shifokor izohi (assets/meyor-core.js)
  function macros(kcal, weight, goal, pg) {          // pg — oqsil maqsadi (protein()); berilmasa eski hisob (moslik uchun)
    var perKg = PROTEIN_PER_KG[goal] || PROTEIN_PER_KG.keep, p = pg > 0 ? pg : Math.min(perKg * weight, PROTEIN_MAX_SHARE * kcal / 4);
    p = Math.round(p); var f = Math.ceil(FAT_SHARE * kcal / 9),          /* ≥ 20% (pastga yaxlitlansa chegaradan tushardi) */ c = Math.max(0, Math.round((kcal - 4 * p - 9 * f) / 4));
    return { p: p, f: f, c: c, pKcal: 4 * p, fKcal: 9 * f, cKcal: 4 * c, pPerKg: round1(p / weight) };
  }
  /* ---------- oqsil maqsadi (v48): ozish/vazn olish 1,6 g/kg, saqlash 1,2 g/kg; kg — BMI > 27 bo'lsa bo'ydan tavsiya vazni (BMI 25), aks holda joriy (trend) vazn.
     Yuqori chegara 2,2 g/kg, 10 g ga yaxlitlanadi; qo'lda (profile.protG) 60–250 g. Plato tahlili ham AYNAN shu funksiyadan foydalanadi. Manbalar: docs/tartib.md */
  var PROT_K = { lose: 1.6, slow: 1.6, gain: 1.6, keep: 1.2 }, PROT_MAX = 2.2, PROT_MIN_G = 60, PROT_MAX_G = 250, REF_BMI = 27, REF_TO = 25;
  /* ---------- v117: «ANIQ MAQSAD» rejasi (profile.reja) — kunlik faollik (NEAT) va rejadagi mashg'ulotlar ALOHIDA (docs/aniq-maqsad.md; hisob/xavfsizlik/nazorat — assets/kalkifit-reja.js).
     reja = { on, s (boshlanish sanasi), w0 (boshlang'ich kg), wg (maqsad kg), d (maqsad sanasi), neat: sit|stand|heavy (LIM.JOB koeffitsienti), ex: { t: kuch|hiit|kardio|sport, n (haftada), min },
              def (kkal/kun: + defitsit / − profitsit), nz (nazorat oralig'i: 14|7 kun), cp: [nazoratlar], q: { sana: bayram|kasal|unutdim }, keep (maqsadga yetilgan sana — saqlash rejimi) }
     Mashg'ulot MET — 2024 Adult Compendium (Herrmann va boshq.): kuch 5,0 (02052, zal «og'ir» bilan bir xil), HIIT 8,0 (02040 aylanma, yuqori intensiv), kardio 7,0 (12020 yugurish, umumiy), sport o'yini 7,0 (15605 futbol, havaskor).
     Kunlik o'rtacha = n × min/60 × (MET − 1) × kg / 7 × 0,7 (ilovadagi mashg'ulot krediti bilan bir xil ehtiyot koeffitsienti). Rejadagi mashg'ulot limitda bor — yozilgan mashg'ulot krediti ikki marta qo'shilmaydi. */
  var REJA_MET = { kuch: 5.0, hiit: 8.0, kardio: 7.0, sport: 7.0 }, REJA_NZ = { 7: 1, 14: 1 }, REJA_Q = { bayram: 1, kasal: 1, unutdim: 1 }, PROT_KUCH = 2.0, PROT_KUCH_KEEP = 1.6;
  function rejaOn(p) { var r = p && p.reja; return r && r.on && r.w0 > 0 && r.wg > 0 && LIM.JOB[r.neat] ? r : null; }
  function rejaKuch(r) { return !!(r && r.ex && (r.ex.t === 'kuch' || r.ex.t === 'hiit') && r.ex.n >= 2); }
  function rejaEx(ex, kg) { if (!ex || !REJA_MET[ex.t] || !(ex.n > 0) || !(ex.min > 0)) return 0; return Math.round(num(ex.n) * num(ex.min) / 60 * (REJA_MET[ex.t] - 1) * num(kg) / 7 * LIM.CRED_K); }
  function cleanReja(x) {
    if (!x || typeof x !== 'object') return undefined; var o = { on: x.on ? 1 : 0 }, dt = function (v) { return typeof v === 'string' && D.parse(v) ? v : null; }, kg = function (v) { var n = Math.round(num(v) * 10) / 10; return n >= 30 && n <= 300 ? n : 0; };
    o.s = dt(x.s); o.d = dt(x.d); o.w0 = kg(x.w0); o.wg = kg(x.wg); if (!o.s || !o.d || !o.w0 || !o.wg) return undefined;
    o.neat = LIM.JOB[x.neat] ? x.neat : 'sit'; o.def = Math.max(-600, Math.min(1100, Math.round(num(x.def)))); o.nz = REJA_NZ[x.nz] ? +x.nz : 14;
    if (x.ex && REJA_MET[x.ex.t] && num(x.ex.n) > 0) o.ex = { t: x.ex.t, n: Math.max(1, Math.min(7, Math.round(num(x.ex.n)))), min: Math.max(10, Math.min(180, Math.round(num(x.ex.min)) || 45)) };
    if (dt(x.keep)) o.keep = x.keep; if (dt(x.d0)) o.d0 = x.d0;
    o.cp = (Array.isArray(x.cp) ? x.cp : []).filter(function (c) { return c && dt(c.d); }).slice(-26).map(function (c) { var y = { d: c.d, w: kg(c.w), exp: kg(c.exp), t: kg(c.t) }; ['st', 'r'].forEach(function (k) { if (typeof c[k] === 'string') y[k] = c[k].slice(0, 16); }); if (isFinite(num(c.k)) && num(c.k) > 0) y.k = Math.round(num(c.k)); return y; });
    o.q = {}; if (x.q && typeof x.q === 'object') Object.keys(x.q).forEach(function (k) { if (dt(k) && REJA_Q[x.q[k]]) o.q[k] = x.q[k]; });
    return o;
  }
  function refWeight(p, kg) { var h = num(p && p.height) / 100, w = num(kg) || num(p && p.weight); return h > 0 && w / (h * h) > REF_BMI ? Math.round(REF_TO * h * h * 10) / 10 : w; }
  function protein(p, kg) {
    var ref = refWeight(p, kg), goal = (restrictions(p).keepOnly ? 'keep' : p && p.goal) || 'keep', k = PROT_K[goal] || PROT_K.keep, rj = rejaOn(p);
    if (rj && rejaKuch(rj)) k = goal === 'keep' ? PROT_KUCH_KEEP : PROT_KUCH;          // v117: rejada kuch/HIIT (haftada ≥ 2) — mushakni saqlash uchun yuqoriroq (ISSN 2017: 1,6–2,2 g/kg)
    var auto = Math.round(Math.min(k, PROT_MAX) * ref / 10) * 10, man = num(p && p.protG), g = man >= PROT_MIN_G ? Math.min(PROT_MAX_G, Math.round(man)) : auto;
    return { g: g, auto: auto, manual: man >= PROT_MIN_G, ref: ref, perKg: k };
  }
  /* ---------- «Mening tartibim» (v48): kunlik limit ovqat vaqtlariga bo'linadi (limit o'zgarmaydi). Ulushlar: nonushta / tushlik / kechki / tamaddi ---------- */
  var TM50_FROM = 1793003413000, TM50_TO = 1793021775000;          // v48 va v50 relizlari (merge vaqti, UTC ms) — onboarding'da tartib savoli bo'lgan oraliq
  var TARTIB = { std: { b: 30, l: 35, d: 25, s: 10 }, kech: { b: 15, l: 30, d: 45, s: 10 }, nobf: { b: 0, l: 40, d: 45, s: 15 }, erkin: null }, TARTIB_DEF = 'erkin';          // v50: standart — «Farqi yo'q» (budjet ko'rinmaydi); tanlaganlarniki saqlanadi
  function tartibOf(p) { var t = p && p.tartib; return TARTIB.hasOwnProperty(t) ? t : TARTIB_DEF; }
  function mealSplit(limit, mode) {                // butun sonlar, yig'indisi AYNAN limitga teng (eng katta qoldiq usuli)
    var sh = TARTIB[mode]; limit = Math.max(0, Math.round(num(limit))); if (!sh) return null;
    var raw = MEALS.map(function (m) { return limit * sh[m] / 100; }), out = {}, fl = raw.map(Math.floor), left = limit - fl.reduce(function (a, b) { return a + b; }, 0);
    raw.map(function (v, i) { return [v - fl[i], i]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).slice(0, left).forEach(function (x) { fl[x[1]]++; });
    MEALS.forEach(function (m, i) { out[m] = fl[i]; }); return out;
  }
  /* ovqat vaqti budjetlari + qoldiq o'tkazish.  o = { limit, mode, eaten: {b,l,d,s}, min (kun daqiqasi, 0–1439) }
     Tartib vaqtda: nonushta (10:30 gacha) → tushlik (15:30 gacha) → kechki (23:00 gacha); tamaddi — butun kun (o'tib ketmaydi).
     O'tib ketgan ovqat vaqtining farqi (tejalgan +, oshgan −) keyingi, hali o'tmagan ovqatlarga ULUSHIGA qarab o'tadi; hozirgi/keyingi ovqatda oshgani darhol keyingilardan olinadi.
     Budjet hech qachon 0 dan past bo'lmaydi. Ulushi 0 bo'lgan ovqat (nonushtasiz tartibda nonushta) yozilsa — farq avval TUSHLIKdan olinadi. */
  var MEAL_END = { b: 630, l: 930, d: 1380 }, CARRY_ORD = ['b', 'l', 'd', 's'];
  function mealBudgets(o) {
    var mode = TARTIB[o.mode] ? o.mode : (o.mode === 'erkin' ? 'erkin' : TARTIB_DEF), sh = TARTIB[mode], limit = Math.max(0, Math.round(num(o.limit))), ea = o.eaten || {}, min = o.min == null ? 720 : o.min;
    if (!sh) return { mode: mode, meals: null };
    var base = mealSplit(limit, mode), bud = {}, st = {}, now = mealByHour(Math.floor(min / 60), min % 60), moves = [];
    MEALS.forEach(function (m) { bud[m] = base[m]; st[m] = m !== 's' && min >= MEAL_END[m] ? 'past' : (m === now ? 'now' : 'next'); });
    if (min >= MEAL_END.d) st.s = 'now';
    var give = function (from, amt) {                                    // amt > 0 — tejalgan, < 0 — oshgan; ulushiga qarab keyingilarga
      var idx = CARRY_ORD.indexOf(from), rcp = CARRY_ORD.slice(idx + 1).filter(function (m) { return st[m] !== 'past' && sh[m] > 0; });
      if (!rcp.length) return;
      if (amt < 0 && sh[from] === 0 && rcp.indexOf('l') > -1) {           // nonushtasiz tartibda yozilgan nonushta — avval tushlikdan
        var take = Math.min(bud.l, -amt); bud.l -= take; moves.push({ from: from, to: 'l', k: -take }); amt += take; if (amt >= 0) return; rcp = rcp.filter(function (m) { return m !== 'l'; }); if (!rcp.length) return;
      }
      var tot = rcp.reduce(function (a, m) { return a + sh[m]; }, 0), rest = amt;
      rcp.forEach(function (m, i) { var part = i === rcp.length - 1 ? rest : Math.round(amt * sh[m] / tot); rest -= part; var nb = Math.max(0, bud[m] + part); moves.push({ from: from, to: m, k: nb - bud[m] }); bud[m] = nb; });
    };
    CARRY_ORD.forEach(function (m) {
      var e = Math.round(num(ea[m]));
      if (st[m] === 'past') give(m, bud[m] - e);
      else if (e > bud[m]) give(m, bud[m] - e);
    });
    var meals = {}; MEALS.forEach(function (m) { var e = Math.round(num(ea[m])); meals[m] = { share: sh[m], base: base[m], budget: bud[m], eaten: e, left: Math.max(0, bud[m] - e), state: st[m], over: e > bud[m] ? e - bud[m] : 0 }; });
    var tgt = st[now] === 'past' ? null : now, got = moves.filter(function (x) { return x.to === tgt && x.k > 0; }), saved = got.reduce(function (a, x) { return a + x.k; }, 0);
    var tookFrom = {}; moves.forEach(function (x) { if (x.k < 0) { if (!tookFrom[x.from] || x.k < tookFrom[x.from].k) tookFrom[x.from] = { to: x.to, k: x.k }; } });
    var eatenAll = MEALS.reduce(function (a, m) { return a + Math.round(num(ea[m])); }, 0);
    return { mode: mode, meals: meals, now: tgt, note: saved >= 50 ? { k: saved, from: got.map(function (x) { return x.from; }).filter(function (v, i, a) { return a.indexOf(v) === i; }) } : null, took: tookFrom, dayOver: eatenAll > limit, limit: limit };
  }
  var water = M.water;
  var waterGoalMl = M.waterGoalMl;          // audit: suv MAQSADI hamma ekranda shu bitta funksiyadan — butun stakanga (250 ml) yaxlitlangan (assets/meyor-core.js)
  /* ---------- v51: KUNLIK ME'YOR — YAGONA MODEL (docs/limit.md) ----------
     limit = BMR (Mifflin–St Jeor) × koeff + shaxsiy tuzatish + qadam krediti ± maqsad, pastki chegaradan (S.FLOOR) past emas.
     Koeff: Android ilovada (ish turi tanlangan va qadam yoqilgan) — ISH TURI (yurishsiz, kundalik hayot; shu turga kiritilgan qadam bazasi bilan), aks holda — umumiy faollik (ACT, yurish ichida) va kredit 0.
     Qadam krediti: max(0, qadam − baza) × bo'y × 0,415 / 1000 km × vazn × 0,5 kkal/kg/km (ACSM sof) × 0,7, kuniga ≤ 500. Bazadan kam qadam ayirilmaydi. */
  var LIM = {
    JOB: { sit: { k: 1.35, base: 5000 }, stand: { k: 1.60, base: 7500 }, heavy: { k: 1.85, base: 10000 } },          // FAO/WHO/UNU 2004 PAL (sedentary/light 1,40–1,69, active 1,70–1,99) + Tudor-Locke qadam toifalari (<5 000 / 7 500 / 10 000); v62: sit 1,40 → 1,35 (IOM sedentary 1,0–1,39 va soat modeli o'rtasi; 3 000 qadamli kunda ham 1,40 berilardi — docs/limit.md)
    JOB_ACT: { sit: 2, stand: 3, heavy: 5 },          // qadam o'chsa — mos umumiy daraja (yurish ichida)
    STRIDE: 0.415, WALK: 0.5, CRED_K: 0.7, CRED_MAX: 500, SUM_MAX: 800,          // v55: qadam + mashg'ulot krediti birga kuniga ≤ 800 kkal
    TAPER: 12000, TAPER_K: 0.5,          // v62: 12 000 dan ortiq qadamga ×0,5 (Careau 2021: faollik energiyasining ~28% i, yog'i ko'p odamda ko'proq, BMR pasayishi bilan «qaytadi»; kundalik qisqa qadam uzunligi ham kichikroq)
    CORR_MAX: 1000,
    JOB_V61: { sit: { k: 1.40, base: 5000 }, stand: { k: 1.60, base: 7500 }, heavy: { k: 1.85, base: 10000 } }          // v62 gacha (limShift: eski foydalanuvchiga bir martalik izoh)
  };
  function jobOn(st) { var p = st && st.profile, q = st && st.prefs; return !!(p && (LIM.JOB[p.job] || rejaOn(p)) && q && (q.qa === 'on' || q.qm === 'on')); }          // v117: «Aniq maqsad» rejasidagi kundalik faollik ham ish turi kabi          // ish turi modeli: tasdiqlangan ish turi + qadam manbasi (Android avtomatik «qa» yoki v55: iPhone/veb qo'lda «qm»)
  /* v55: MASHG'ULOT — 2024 Adult Compendium of Physical Activities (Herrmann va boshq., J Sport Health Sci 2024; pacompendium.com), MET: [yengil, o'rtacha, og'ir] (kodlar — docs/limit.md).
     spm — mashg'ulotda taxminiy qadam/daqiqa (qadam hosil qiladigan turlar; qadam bilan ikki marta hisoblamaslik uchun). Kkal (NET) = (MET − 1) × vazn × soat (tinch holat BMR'da bor). */
  var EX = {
    yugurish: { met: [6.5, 7.5, 9.3], spm: 160, e: '🏃' }, zal: { met: [3.0, 3.5, 5.0], e: '🏋️' }, velosiped: { met: [4.0, 6.8, 8.0], e: '🚴' }, futbol: { met: [3.5, 7.0, 9.5], spm: 110, e: '⚽' },
    suzish: { met: [5.8, 8.0, 9.8], e: '🏊' }, uyda: { met: [2.8, 3.8, 7.5], e: '🤸' }, raqs: { met: [3.0, 5.0, 9.8], spm: 70, e: '💃' }, yoga: { met: [2.3, 2.7, 4.0], e: '🧘' },
    kurash: { met: [5.3, 7.8, 10.3], e: '🥊' }, voleybol: { met: [3.0, 6.0, 8.0], spm: 80, e: '🏐' }, ogir: { met: [3.8, 5.0, 7.8], e: '🧹' }, boshqa: { met: [3.0, 4.5, 7.0], e: '➕' }
  };
  var EX_ORDER = ['yugurish', 'zal', 'velosiped', 'futbol', 'suzish', 'uyda', 'raqs', 'yoga', 'kurash', 'voleybol', 'ogir', 'boshqa'];
  var EX_V61 = Object.assign({}, EX, { zal: { met: [3.5, 5.0, 6.0], e: '🏋️' } });          // v62 gacha (limShift solishtiruvi uchun)
  function exNet(e, w, tab) { var d = (tab || EX)[e && e.t]; if (!d) return 0; if (e.kc != null && isFinite(num(e.kc))) return Math.round(Math.max(0, num(e.kc))); var met = d.met[Math.max(0, Math.min(2, e.lv == null ? 1 : e.lv))]; return Math.round(Math.max(0, met - 1) * num(w) * Math.max(0, num(e.min)) / 60); }
  function walkNet(steps, height, weight) { return Math.max(0, num(steps)) * num(height) * LIM.STRIDE / 100 / 1000 * num(weight) * LIM.WALK; }          // qadam sof kkal (0,7 siz)
  var STEPS_SANE = 40000;          /* v52: kuniga 40 000 dan ko'p qadam — xato deb olinadi: kredit va plato hisobiga kirmaydi */
  function creditOf(steps, height, weight, base, taper) {
    var s = Math.round(num(steps)), extra = Math.max(0, s - base); if (!extra) return 0;
    var hi = Math.min(extra, Math.max(0, s - Math.max(base, taper == null ? LIM.TAPER : taper))), lo = extra - hi;          // v62: TAPER dan ortig'i ×0,5
    return Math.min(LIM.CRED_MAX, Math.round(walkNet(lo, height, weight) * LIM.CRED_K + walkNet(hi, height, weight) * LIM.TAPER_K));
  }
  function plan(p, o) {          // kunlik me'yor — assets/meyor-core.js meyor() (sayt kalkulyatori bilan BITTA formula) + ish turi, oqsil, makrolar, suv
    var w = num(p.weight), rj = rejaOn(p), jt = (o && o.jobT) || LIM.JOB, jk = rj ? rj.neat : p.job, job = !!(o && o.job) && LIM.JOB[jk] ? jk : null;
    var kk = job ? jt[job].k : rj ? jt[rj.neat].k : (ACT[p.act] || ACT[1]), corr = Math.max(-LIM.CORR_MAX, Math.min(LIM.CORR_MAX, Math.round(num(p.corr))));
    var rk = rj && !restrictions(p).keepOnly, exAdd = rk ? rejaEx(rj.ex, w) : 0, m = M.meyor(p, rk ? { kk: kk, corr: corr, add: exAdd, delta: rj.keep ? 0 : -rj.def } : { kk: kk, corr: corr }), r = m.restrictions;          // v117: reja — NEAT koeffitsienti + mashg'ulot + defitsit
    var out = { sex: m.sex, bmrRaw: m.bmrRaw, bmr: m.bmr, act: p.act, actK: kk, job: job, jobBase: job ? LIM.JOB[job].base : 0, base0: m.base0, corr: m.corr, tdee: m.tdee, goal: m.goal, goalAsked: p.goal, goalOverridden: m.goalOverridden, delta: m.delta, rawTarget: m.rawTarget,
      target: m.target, floorApplied: m.floorApplied, floorMin: m.floorMin, kgPerWeek: m.kgPerWeek, bmi: m.bmi, restrictions: r, doctor: r.keepOnly, notes: [], reja: !!rk, exPlan: exAdd };
    out.protein = protein(p, w); out.macros = macros(m.target, w, m.goal, out.protein.g); out.water = water(w);
    if (r.under18) out.notes.push('under18'); if (r.preg) out.notes.push('preg'); if (r.emiz) out.notes.push('emiz'); if (r.lowBmi) out.notes.push('lowBmi'); if (m.floorApplied) out.notes.push('floor');
    return out;
  }


  /* ---------- qadam ---------- */
  function strideM(height) { return height * STRIDE_K / 100; }
  function distanceKm(steps, height) { return Math.max(0, steps) * strideM(height) / 1000; }
  function stepKcal(steps, height, weight) { return Math.round(MET_WALK * weight * (distanceKm(steps, height) / WALK_KMH)); }
  function stepBase(act) { return STEP_BASE[act] || STEP_BASE[2]; }
  function extraSteps(steps, act) { return Math.max(0, Math.round(num(steps)) - stepBase(act)); }                      // odatiy chegaradan ORTIQ qadamlar
  function stepCredit(steps, height, weight, base) { return creditOf(steps, height, weight, base == null ? 0 : base); }          // v51: yagona kredit formulasi (creditOf)
  var ROUTES = [                                                            // taxminiy yo'l masofalari (km): taqqoslash uchun
    [35, 'Toshkent — Chirchiq', 'Ташкент — Чирчик'], [90, 'Qarshi — Shahrisabz', 'Карши — Шахрисабз'], [120, 'Toshkent — Guliston', 'Ташкент — Гулистан'],
    [190, 'Toshkent — Jizzax', 'Ташкент — Джизак'], [270, 'Samarqand — Buxoro', 'Самарканд — Бухара'], [300, 'Toshkent — Samarqand', 'Ташкент — Самарканд'], [450, 'Buxoro — Xiva', 'Бухара — Хива']
  ];
  function compareKm(km) {                          // eng katta sig'adigan yo'l; sig'maganda birinchisining ulushi
    var best = null; for (var i = 0; i < ROUTES.length; i++) if (km >= ROUTES[i][0]) best = i;
    if (best == null) return { idx: 0, uz: ROUTES[0][1], ru: ROUTES[0][2], km: ROUTES[0][0], share: Math.round(km / ROUTES[0][0] * 100), full: false };
    return { idx: best, uz: ROUTES[best][1], ru: ROUTES[best][2], km: ROUTES[best][0], share: 100, full: true };
  }

  /* ---------- kun balansi ---------- */
  function dayBalance(st, d, eaten) { var dp = dayPlan(st, d); return { target: dp.target, eaten: eaten, credit: Math.max(0, dp.limit - dp.target), base: dp.base, extraSteps: dp.extra, limit: dp.limit, remaining: dp.limit - eaten, dp: dp }; }          // v51: dayPlan ustida

  /* ---------- ovqat hisobi ---------- */
  var OB_DEF_W = { m: 75, f: 62 };          // onboarding «Keyinroq» namunaviy vazni (kalkifit-app.js OBDEF bilan bir xil)
  /* v68: NOANIQ MIQDOR — miqdor aytilmagan va 1 birligi katta (> AMB_KCAL kkal) taom avtomatik «1 butun» bo'lmaydi: «Qancha edi?» tanlovi.
     Faqat «dona» birligi. Non (t = n): 1 tilim (bo'lak bo'lsa) · chorak · yarim · butun; boshqalar: yarim · butun (1 birlik). def — tanlanmaguncha taxminiy miqdor: ≤ 350 kkal bo'lgan eng katta variant. */
  var AMB_KCAL = 250, AMB_DEF = 350;
  function ambOpts(food, unit) {
    if (!food || unit !== 'dona') return null;          // faqat DONA birligi (non, somsa, lavash, burger…): lagan/kosa/piyola/bo'lak — o'zi odatiy porsiya
    var ug = unitGrams(food, unit); if (!(ug > 0)) return null; var kc = portion(food, ug).kcal; if (!(kc > AMB_KCAL)) return null;
    var bread = food.t === 'n', o = [];
    if (bread && unit !== 'bolak' && unitGrams(food, 'bolak') > 0 && unitGrams(food, 'bolak') < ug / 3) o.push({ k: 'tilim', unit: 'bolak', qty: 1 });
    if (bread) o.push({ k: 'chorak', unit: unit, qty: 0.25 });
    o.push({ k: 'yarim', unit: unit, qty: 0.5 }, { k: 'butun', unit: unit, qty: 1 });
    var def = 0; o.forEach(function (x, i) { x.kcal = portion(food, unitGrams(food, x.unit) * x.qty).kcal; if (x.kcal <= AMB_DEF) def = i; });
    return { opts: o, def: def, kcal: kc };
  }
  function portion(food, grams) {                    // food: 100 g uchun k,p,f,c; grams → yozuv qiymatlari
    var m = grams / 100; return { g: round1(grams), kcal: Math.round(food.k * m), p: round1(food.p * m), f: round1(food.f * m), c: round1(food.c * m) };
  }
  function sumEntries(list) {
    var t = { kcal: 0, p: 0, f: 0, c: 0 }; (list || []).forEach(function (e) { t.kcal += e.kcal || 0; t.p += e.p || 0; t.f += e.f || 0; t.c += e.c || 0; });
    return { kcal: Math.round(t.kcal), p: Math.round(t.p), f: Math.round(t.f), c: Math.round(t.c) };
  }
  function mealByHour(h, mi) { var t = h * 60 + (mi || 0); return t >= 300 && t < 630 ? 'b' : (t >= 630 && t < 930 ? 'l' : (t >= 930 && t < 1080 ? 's' : (t >= 1080 && t < 1380 ? 'd' : 's'))); }       // 05:00–10:30 nonushta, 10:30–15:30 tushlik, 15:30–18:00 tamaddi, 18:00–23:00 kechki ovqat, qolgan vaqt tamaddi

  /* ---------- sana bo'yicha ma'lumot ---------- */
  function dayOf(st, d) { return st.days[d] || null; }
  function ensureDay(st, d) { if (!st.days[d]) st.days[d] = { food: [], water: 0, steps: 0 }; if (st.trackStart && d < st.trackStart) st.trackStart = d; return st.days[d]; }   // oldingi sanaga yozilsa, kuzatuv boshlanishi shu sanaga suriladi
  function dayTotals(st, d) { var x = dayOf(st, d); return sumEntries(x ? x.food : []); }
  function emptyState() { return { v: VERSION, setup: false, created: null, seq: 1, profile: null, days: {}, weights: [], customFoods: [], recents: [], favs: [], tpls: [], vessels: [], stepGoal: 8000, prefs: {}, lastBackup: null, trackStart: null }; }
  function addFood(st, d, e) {
    var x = ensureDay(st, d), it = { id: st.seq++, fid: e.fid || null, name: e.name || null, meal: MEALS.indexOf(e.meal) > -1 ? e.meal : 's', unit: e.unit || null, qty: e.qty || 1, g: e.g || 0, kcal: Math.round(e.kcal) || 0, p: round1(e.p || 0), f: round1(e.f || 0), c: round1(e.c || 0), est: !!e.est, ts: e.ts || 0 }; if (e.aq) it.aq = 1;          // v68: aq — miqdor aytilmagan («Qancha edi?» tanlanmagan), taxminiy miqdor
    if (e.vr) it.vr = String(e.vr).slice(0, 40); if (e.sz) it.sz = String(e.sz).slice(0, 20);
    if (e.pt && !it.fid) it.pt = String(e.pt).slice(0, 60);          // bazada yo'q yozuv (AI/rasm/matn): porsiya matni ALOHIDA — nomga qo'shilmaydi
    if (e.ifid) it.ifid = String(e.ifid).slice(0, 60); if (/^(salat|shorva|issiq|zakuska|desert)$/.test(e.ikat || '')) it.ikat = e.ikat;          // menyudan: ikonka uchun baza taomi va toifa (kkal'ga ta'sir yo'q)
    if (e.vn) { it.vn = String(e.vn).slice(0, 30); if (FILL[e.vf]) it.vf = e.vf; }                 // «Mening idishim»: idish nomi (snapshot) va to'ldirish
    var ad = it.fid ? adClean(e.ad) : null; if (ad) it.ad = ad;          // v87: choy/qahva qo'shimchasi (shakar, asal, sut…) — kkal yozuvga qo'shilgan, bu faqat nom/tahrir uchun
    x.food.push(it); if (it.fid) { st.recents = [it.fid].concat(st.recents.filter(function (r) { return r !== it.fid; })).slice(0, 12); }
    return it;
  }
  function removeFood(st, d, id) { var x = dayOf(st, d); if (!x) return null; for (var i = 0; i < x.food.length; i++) if (x.food[i].id === id) return { item: x.food.splice(i, 1)[0], index: i }; return null; }
  function restoreFood(st, d, rm) { if (!rm) return; ensureDay(st, d).food.splice(Math.min(rm.index, st.days[d].food.length), 0, rm.item); }
  function setWater(st, d, n) { ensureDay(st, d).water = Math.max(0, Math.min(40, Math.round(n))); return st.days[d].water; }
  function setSteps(st, d, n) { ensureDay(st, d).steps = Math.max(0, Math.min(200000, Math.round(num(n)))); return st.days[d].steps; }
  /* avtomatik qadam (Android: sensor / Health Connect — native qatlam har kun uchun KATTASINI beradi, bu JAMI qiymat).
     day.sa — shu kungacha ko'rilgan eng katta avtomatik jami (KAMAYMAYDI); day.steps = sa + (eski qo'lda qo'shilgan, o'zgarmas ustama).
     Idempotent: bir xil jami necha marta kelsa ham natija bir xil; kechikkan kichik qiymat kattasini bosmaydi.
     Manbasi noma'lum eski yozuv (sa yo'q, steps > 0 — qo'lda kiritilgan yoki boshqa qurilmadan) QO'SHILMAYDI: kun = max(eski, avtomatik). */
  function manualSteps(x) { return x && x.sa != null ? Math.max(0, Math.round(num(x.steps)) - Math.round(num(x.sa))) : 0; }
  function setAutoSteps(st, d, n) {
    n = Math.max(0, Math.min(200000, Math.round(num(n)))); var x = st.days[d];
    if (!x) { if (!n) return false; x = ensureDay(st, d); }
    var old = Math.round(num(x.steps)), a;
    if (x.sw != null) { var sw0 = Math.round(num(x.sw)), sa0 = Math.round(num(x.sa)), a0 = Math.max(sa0, n), s0 = Math.max(a0, sw0); if (a0 === sa0 && x.sa != null && old === s0) return false; x.sa = a0; x.steps = Math.min(200000, s0); return true; }          /* v98: soatdan qo'lda kiritilgan jami bor — kun = max(avtomatik, soat) */
    if (x.sa == null) { a = Math.max(old, n); if (!a) return false; x.sa = a; x.steps = a; return true; }          /* eski yozuv: kattasi, yig'ma emas */
    var sa = Math.round(num(x.sa)), m = Math.max(0, old - sa); a = Math.max(sa, n);
    if (a === sa && old === a + m) return false;
    x.sa = a; x.steps = Math.min(200000, a + m); return true;
  }
  /* v98: SOATDAN qo'lda kiritilgan JAMI (Honor/Huawei soati Health Connect'ga yozmaydi): day.sw — oxirgi kiritilgan son; kun = max(avtomatik, soat) — katta qiymat olinadi;
     manbasi: steps === sw (va sw > sa) — «soat». Qo'lda kiritilgan son avtomatikdan kichik bo'lsa — avtomatik qoladi (yo'qolmaydi). */
  function setWatchSteps(st, d, n) { var x = ensureDay(st, d); n = Math.max(0, Math.min(200000, Math.round(num(n)))); x.sw = n; x.steps = x.sa != null ? Math.max(Math.round(num(x.sa)), n) : n; return x.steps; }
  function stepSrc(x) { if (!x || !(x.steps > 0)) return ''; if (x.sw != null && x.sw > 0 && x.sw >= Math.round(num(x.sa))) return 'soat'; return x.sa > 0 ? 'auto' : 'qolda'; }
  function setManualSteps(st, d, n) { var x = ensureDay(st, d), a = Math.round(num(x.sa)); x.steps = Math.max(0, Math.min(200000, a + Math.max(0, Math.round(num(n))))); return x.steps; }
  function toggleFav(st, fid) { var i = st.favs.indexOf(fid); if (i > -1) st.favs.splice(i, 1); else st.favs.unshift(fid); return i === -1; }
  function addCustom(st, o) {
    var f = { id: 'c' + st.seq++, n: String(o.name || '').slice(0, 60), k: Math.round(num(o.k)), p: round1(num(o.p)), f: round1(num(o.f)), c: round1(num(o.c)), u: [['g100', 100]], e: 1, t: 'x', custom: 1 };
    if (o.pack > 0) f.u.unshift(['qadoq', Math.round(o.pack)]); if (o.g > 0) f.u.unshift(['porsiya', Math.round(o.g)]); if (!f.n || !(f.k >= 0)) return null;
    if (o.src) f.src = o.src;                         // v67: 'yorliq' (suratdan, AI o'qigan) | 'qolda'
    if (o.lbl) { f.e = 0; f.ms = { u: "Qadoq yorlig'i — o'zingiz " + (o.src === 'yorliq' ? 'tasdiqlagan' : 'kiritgan') + ' qiymat (100 g uchun)', r: 'Этикетка упаковки — значения ' + (o.src === 'yorliq' ? 'проверены' : 'введены') + ' вами (на 100 г)' }; }
    st.customFoods.push(f); return f;
  }

  /* v79: SHTRIX-KOD. normKod: EAN-13 / EAN-8 / UPC-A (12 → oldiga 0) + GS1 nazorat raqami. addScanned: server mahsuloti (/api/shtrix) → «Mening taomlarim» (custom, src 'shtrix', bc = kod);
     bir kod — bitta yozuv (qayta skanerlanganda yangisi yaratilmaydi). Open Food Facts (off:1) ma'lumoti faqat foydalanuvchining shaxsiy ro'yxatida — bizning tekshirilgan bazaga aralashmaydi (ODbL). */
  function normKod(s) {
    var k = String(s == null ? '' : s).trim(); if (!/^\d{8}$|^\d{12,13}$/.test(k)) return null;
    if (k.length === 12) k = '0' + k;
    var sum = 0, i; for (i = 0; i < k.length - 1; i++) sum += +k[k.length - 2 - i] * (i % 2 === 0 ? 3 : 1);
    return (10 - (sum % 10)) % 10 === +k[k.length - 1] ? k : null;
  }
  function addScanned(st, m) {
    var kod = m && (normKod(m.kod) || (m.dk && m.manba === 'off' && /^\d{8,14}$/.test(String(m.kod)) ? String(m.kod) : null)); if (!kod || !m.nom || !(num(m.k) >= 0)) return null;          // dk: «Do'kon mahsulotlari» qatlami — OFF kodi GS1 bo'lmasligi mumkin (do'kon ichki kodi)
    var ex = st.customFoods.filter(function (x) { return x.bc === kod; })[0]; if (ex) return ex;
    var off = m.manba === 'off', ml = m.birlik === 'ml', pack = Math.round(num(m.qadoq)), sv = Math.round(num(m.porsiya));
    var f = { id: 'c' + st.seq++, n: String(m.nom).slice(0, 60), k: Math.round(num(m.k)), p: round1(num(m.p)), f: round1(num(m.f)), c: round1(num(m.c)), u: [], e: off ? 1 : 0, t: ml ? 'i' : 'x', custom: 1, src: 'shtrix', bc: kod };
    if (m.brend) { f.brand = String(m.brend).slice(0, 40); f.a = [f.brand]; }
    var pu = pack > 0 ? [!ml && pack <= 300 ? 'dona' : 'qadoq', pack] : null, su = sv > 0 && (!pu || Math.abs(sv - pack) > pack * 0.1) ? ['porsiya', sv] : null;
    if (su && pu && pack > 150 && sv < pack * 0.6) f.u.push(su, pu);          // katta banka/paket (masalan 400 g pasta): odatiy porsiya — yorliqdagi 1 porsiya, butun qadoq — keyingi birlik
    else { if (pu) f.u.push(pu); if (su) f.u.push(su); }
    f.u.push(['g100', 100]); if (off) f.off = 1;
    var TFm = (typeof self !== 'undefined' && self.KalkiToifa) || null, tf = m.tf && /^[a-z_]{3,16}$/.test(m.tf) ? m.tf : (TFm && m.kt != null ? TFm.ofOff({ categories_tags: m.kt, pnns_groups_2: m.pn, nova_group: m.nova, sugars_100g: m.shk, product_name: m.nom, fat_100g: m.f, carbohydrates_100g: m.c }) : '');          // v120: toifa (do'kon qatlami — tayyor; skaner — OFF toifalaridan)
    if (tf) { f.tf = tf; var sh = num(m.sh) > 0 ? num(m.sh) : (TFm ? TFm.shakar({ i: '', n: f.n, r: f.n, c: f.c }, tf, m.shk != null && num(m.shk) <= f.c + 0.5 ? num(m.shk) : null) : 0); if (sh > 0) f.sh = round1(sh); }
    if (m.fb != null && m.fb !== '' && isFinite(+m.fb) && +m.fb >= 0 && +m.fb <= 60) f.fb = round1(+m.fb);
    f.ms = off ? { u: "Ma'lumot: Open Food Facts (ODbL litsenziyasi), shtrix-kod " + kod + '. Foydalanuvchilar kiritgan ochiq ma\'lumot — tekshirilmagan, ±15 % farq bo\'lishi mumkin. 100 ' + (ml ? 'ml' : 'g') + ' uchun.', r: 'Данные: Open Food Facts (лицензия ODbL), штрихкод ' + kod + '. Открытые данные, внесённые пользователями — не проверены, возможно отклонение ±15 %. На 100 ' + (ml ? 'мл' : 'г') + '.' }
      : { u: "Ma'lumot: KalkiFit shtrix-kod jadvali (yorliqdan), shtrix-kod " + kod + '. 100 ' + (ml ? 'ml' : 'g') + ' uchun.', r: 'Данные: таблица штрихкодов KalkiFit (по этикетке), штрихкод ' + kod + '. На 100 ' + (ml ? 'мл' : 'г') + '.' };
    st.customFoods.push(f); return f;
  }

  /* ---------- kun limiti, holat, ketma-ket kunlar, taqvim ---------- */
  function planSt(st, o) { return plan(st.profile, { job: jobOn(st), jobT: o && o.jobT }); }
  /* v62: SOAT MA'LUMOTI (docs/limit.md).
     • iPhone/veb — «Aktiv energiya» (Apple Health «Активная энергия», kkal, qo'lda; x.ae): kiritilsa qadam + mashg'ulot kreditining O'RNIGA:
       kredit = max(0, ae − kundalik bazaviy harakat) × 0,7 (≤ 800); bazaviy harakat = BMR × (k × 0,9 − 1) — k ichidagi harakat (k ning 10% i — hazm energiyasi, TEF). Ikki marta hisoblanmaydi.
     • Android — Health Connect (soat/bilaguzuk, x.dev = { tot, totH, act, actH, src }): qurilma sarfi + TEF (÷ 0,9) formula sarfidan ≥ 10% kam bo'lsa — o'sha kun limiti qurilma sarfidan (kichigi).
       Faqat to'liq kun: o'tgan kun yoki bugun 20:00 dan keyin (bugungi qolgan soatlar — faqat tinch holat BMR'i); jami (tot) soat ≥ 20 soat taqilgan bo'lsa (bugun — o'tgan vaqtning ≥ 90%), aks holda BMR + aktiv (act); qurilma sarfi BMR × 1,2 dan past olinmaydi (soat yechib qo'yilgan / xato). */
  var AE_MAX = 5000, DEV_CUT = 0.9, DEV_TEF = 0.9, DEV_HOUR = 20, DEV_MIN_K = 1.2;
  function aeBase(bmr, k) { return Math.max(0, Math.round(num(bmr) * (num(k) * DEV_TEF - 1))); }
  function cleanDev(v) {
    if (!v || typeof v !== 'object') return null; var o = {}, ok = false;
    if (num(v.tot) > 0) { o.tot = Math.min(20000, Math.round(num(v.tot))); o.totH = Math.max(0, Math.min(24, Math.round(num(v.totH) * 10) / 10)); ok = true; }
    if (num(v.act) > 0) { o.act = Math.min(10000, Math.round(num(v.act))); ok = true; }
    if (!ok) return null; o.src = String(v.src || '').slice(0, 80); return o;
  }
  function setAe(st, d, n) { var x = ensureDay(st, d), v = Math.max(0, Math.min(AE_MAX, Math.round(num(n)))); if (v) x.ae = v; else delete x.ae; return v; }
  function setDev(st, d, v) { var c = cleanDev(v), x = c || dayOf(st, d) ? ensureDay(st, d) : null; if (!x) return null; if (c) x.dev = c; else delete x.dev; return c; }
  function devTotal(dv, d, bmr, now) {          // qurilma bo'yicha butun kun sarfi (TEF bilan) yoki null (hali to'liq emas / ishonchsiz)
    if (!dv) return null; var f = dayFrac(d, now); if (f < 1 && f < DEV_HOUR / 24) return null; var hrs = f * 24, rest = num(bmr) * (1 - f);
    var e = dv.tot > 0 && num(dv.totH) >= Math.min(DEV_HOUR, hrs * 0.9) ? dv.tot + rest : (dv.act > 0 ? num(bmr) + dv.act : 0);
    return e > 0 ? Math.max(Math.round(e / DEV_TEF), Math.round(num(bmr) * DEV_MIN_K)) : null;          // qurilma xatosidan himoya: BMR × 1,2 dan past olinmaydi
  }
  /* BITTA manba: shu kun uchun to'liq hisob (halqa, budjetlar, «Nima yesam», plato, Haftangiz, (i) — hammasi shundan) */
  /* v55: limit = BMR × k + qadam krediti + MASHG'ULOT krediti + shaxsiy tuzatish ± maqsad (ozishda pastki chegaradan past emas). Ikki marta hisoblamaslik:
     • qadam bazasidagi qadam — k ichida (kredit faqat bazadan ortig'iga);
     • qadam hosil qiladigan mashg'ulot (yugurish, futbol…): uning taxminiy qadami = daqiqa × spm (kunlik qadamdan oshmaydi); shundan bazadan ORTIQ qismga allaqachon qadam krediti berilgan bo'lishi mumkin —
       ustma-ust qism = min(mashg'ulot qadami, max(0, kunlik qadam − baza)); mashg'ulot NET = max(0, mashg'ulot kkal − ustma-ust qadamning sof kkal'i);
     • kreditlar: qadam — creditOf (×0,7, ≤ 500), mashg'ulot — NET × 0,7; ikkalasi birga ≤ 800. Ish turi modeli bo'lmasa (ACT, yurish va odatiy sport daraja ichida) — QADAM krediti 0; MASHG'ULOT krediti (NET × 0,7) HAR QANDAY platformada va ish turisiz ham beriladi (v72).
     Balans (ko'rsatish): sarf = BMR × k + tuzatish + qadam NET (bazadan ortig'i, to'liq) + mashg'ulot NET (to'liq); balans = iste'mol − sarf. */
  function dayPlan(st, d, stepsOver, o) {
    if (o && o.old) o = { jobT: LIM.JOB_V61, taper: Infinity, ex: EX_V61, noDev: true, noAe: true };          // v62 gacha formulasi (faqat solishtirish)
    var pl = planSt(st, o), exT = o && o.ex, x = d ? dayOf(st, d) : null, steps = stepsOver != null ? num(stepsOver) : (x ? x.steps || 0 : 0), suspect = steps > STEPS_SANE, h = num(st.profile.height), w = currentWeight(st) || num(st.profile.weight);
    var exs = x && Array.isArray(x.ex) ? x.ex : [], exRaw = 0, exMin = 0, exSteps = 0; exs.forEach(function (e) { exRaw += exNet(e, w, exT); exMin += Math.max(0, num(e.min)); exSteps += num(e.stp) > 0 ? Math.round(num(e.stp)) : Math.max(0, num(e.min)) * ((EX[e.t] || {}).spm || 0); });
    var okSteps = pl.job && !suspect, extra = okSteps ? Math.max(0, Math.round(steps) - pl.jobBase) : 0, overlap = okSteps ? Math.min(Math.min(exSteps, steps), extra) : 0;
    var overKcal = Math.round(walkNet(overlap, h, w)), exNetV = Math.max(0, exRaw - overKcal), stepNet = Math.round(walkNet(extra, h, w));
    var exIn = pl.exPlan > 0; if (exIn) exNetV = 0;          // v117: rejadagi mashg'ulot limitda bor (kunlik o'rtacha) — yozilgan mashg'ulot ikki marta qo'shilmaydi
    var stepCredit = okSteps ? creditOf(steps, h, w, pl.jobBase, o && o.taper) : 0, exCredit = Math.round(exNetV * LIM.CRED_K), credit = Math.min(LIM.SUM_MAX, stepCredit + exCredit); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    if (stepCredit + exCredit > LIM.SUM_MAX) exCredit = Math.max(0, LIM.SUM_MAX - stepCredit);
    var ae = x && num(x.ae) > 0 && pl.job && !(o && o.noAe) ? Math.round(num(x.ae)) : 0, aeB = ae ? aeBase(pl.bmrRaw, pl.actK) : 0, aeNet = ae ? Math.max(0, ae - aeB) : 0, aeCredit = 0;
    if (ae) { aeCredit = Math.min(LIM.SUM_MAX, Math.round(aeNet * LIM.CRED_K)); stepCredit = 0; exCredit = 0; credit = aeCredit; }          // v62: soat — qadam + mashg'ulot krediti O'RNIGA
    var spend = pl.tdee + credit, dev = null, dvT = x && !ae && !(o && o.noDev) ? devTotal(x.dev, d, pl.bmrRaw, o && o.now) : null;
    if (dvT != null && dvT <= spend * DEV_CUT) { dev = { total: dvT, formula: spend, cut: spend - dvT, src: x.dev.src || '' }; spend = dvT; }          // v62: soat formuladan ≥ 10% kam — kichigi
    var raw = spend + pl.delta, limit = raw, floorAdd = 0;
    if (pl.delta < 0 && raw < pl.floorMin) { floorAdd = pl.floorMin - raw; limit = pl.floorMin; }
    var sarf = dev ? dev.total : ae ? pl.tdee + aeNet : pl.tdee + (pl.job ? stepNet : 0) + exNetV;
    return { plan: pl, bmr: pl.bmr, k: pl.actK, life: pl.base0 - pl.bmr, corr: pl.corr, job: pl.job, base: pl.jobBase, steps: steps, extra: extra, suspect: suspect, stepCredit: stepCredit, stepNet: pl.job && !ae ? stepNet : 0,
      ae: ae, aeBase: aeB, aeNet: aeNet, aeCredit: aeCredit, dev: dev,
      ex: exs, exMin: exMin, exRaw: exRaw, exOverlap: overKcal, exNet: exNetV, exIn: exIn, exCredit: exCredit, credit: credit, spend: spend, sarf: sarf, delta: pl.delta, floorAdd: floorAdd, limit: limit, target: pl.target };
  }
  /* v56: balans — HOZIRGACHA. Bugun uchun kun ulushi f = (mahalliy soat + daqiqa/60) / 24 (00:00 dan, chiziqli; uyqu alohida emas); o'tgan kunlar — f = 1.
     hozirgacha sarf = (BMR × k + tuzatish) × f + qadam NET + mashg'ulot NET (to'liq — ular haqiqatda bo'lgan); balans = iste'mol − hozirgacha sarf; reja ulushi = delta × f.
     holat: bal > tol → «Hozircha ortiqcha» (ozish/saqlash), bal < rejaF − tol → «Ozish tomonda», aks holda «Rejaga mos» (tol = 100 kkal). Kun yakunida (f = 1) — to'liq sarf (dp.sarf). */
  var BAL_TOL = 100;
  function dayFrac(d, now) { now = now || new Date(); var t = D.today(now); if (d < t) return 1; if (d > t) return 0; return Math.max(0, Math.min(1, (now.getHours() + now.getMinutes() / 60) / 24)); }
  function dayBal(st, d, eaten, now) {
    var dp = dayPlan(st, d, null, { now: now }), e = Math.round(num(eaten)), f = dayFrac(d, now), mov = dp.dev ? 0 : dp.ae ? dp.aeNet : (dp.job ? dp.stepNet : 0) + dp.exNet, base = dp.sarf - mov, sarfNow = Math.round(base * f) + mov, bal = e - sarfNow, rejaF = Math.round(dp.delta * f);
    var st0 = dp.delta > 0 ? (bal < rejaF - BAL_TOL ? 'kam' : 'mos') : (bal > BAL_TOL ? 'ortiq' : (dp.delta < 0 && bal < rejaF - BAL_TOL ? 'ozish' : 'mos'));
    return { eaten: e, f: f, base: base, mov: mov, sarfNow: sarfNow, sarf: sarfNow, sarfDay: dp.sarf, bal: bal, balDay: e - dp.sarf, reja: dp.delta, rejaF: rejaF, holat: st0, dp: dp };
  }
  /* mashg'ulot yozuvlari (kun ichida) */
  /* v82: SOAT SKRINSHOTIDAN mashg'ulot. Yozuv qo'shimcha maydonlari (hammasi ixtiyoriy): kc — SOF kkal (tinch holat BMR'siz; exNet MET o'rniga shuni oladi), km — usul (faol|umumiy|puls|met|qolda),
     kr — skrinshotdagi kkal, kt — uning turi (faol|umumiy|nom), rs — ayirilgan tinch holat kkal, hr / hx — o'rtacha / maks puls, src — manba ilova, nm — soatdagi asl nom, dist — km, stp — qadam (qadam krediti bilan ustma-ust sanalmasin), t0 — boshlanish vaqti (ms). */
  var EX_KM = { faol: 1, umumiy: 1, puls: 1, met: 1, qolda: 1 }, EX_KT = { faol: 1, umumiy: 1, nom: 1 }, EX_XK = ['kc', 'km', 'kr', 'kt', 'rs', 'hr', 'hx', 'src', 'nm', 'dist', 'stp', 't0'];
  function exExtra(o) {
    var r = {}; if (!o) return r; var n = function (k, lo, hi, dp) { if (o[k] == null || o[k] === '' || !isFinite(num(o[k])) || num(o[k]) < lo || num(o[k]) > hi) return; var m = dp ? 100 : 1; r[k] = Math.round(num(o[k]) * m) / m; };
    n('kc', 0, 3000); if (EX_KM[o.km]) r.km = o.km; n('kr', 0, 5000); if (EX_KT[o.kt]) r.kt = o.kt; n('rs', 0, 2000); n('hr', 40, 220); n('hx', 60, 250); n('dist', 0.01, 500, 1); n('stp', 1, 80000); n('t0', 1e12, 4e12);
    var tx = function (k, L) { var v = String(o[k] == null ? '' : o[k]).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, L); if (v) r[k] = v; }; tx('src', 24); tx('nm', 40);
    if (r.hr && r.hx && r.hx < r.hr) delete r.hx; return r;
  }
  function addEx(st, d, o) { var x = ensureDay(st, d); x.ex = Array.isArray(x.ex) ? x.ex : []; var e = { id: 'e' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), t: EX[o.t] ? o.t : 'boshqa', min: Math.max(1, Math.min(600, Math.round(num(o.min)))), lv: Math.max(0, Math.min(2, Math.round(num(o.lv == null ? 1 : o.lv)))), ts: o.ts || Date.now() }; Object.assign(e, exExtra(o)); x.ex.push(e); return e; }
  function updEx(st, d, id, o) { var x = dayOf(st, d), e = x && x.ex && x.ex.filter(function (y) { return y.id === id; })[0]; if (!e) return null; if (o.t && EX[o.t]) e.t = o.t; if (o.min != null) e.min = Math.max(1, Math.min(600, Math.round(num(o.min)))); if (o.lv != null) e.lv = Math.max(0, Math.min(2, Math.round(num(o.lv))));
    if (o.shot) { EX_XK.forEach(function (k) { delete e[k]; }); Object.assign(e, exExtra(o)); } return e; }
  /* v82: skrinshotdagi mashg'ulot → bugungi me'yorga qo'shiladigan SOF kkal. Tinch holat sarfi (BMR/1440 × daqiqa) kunlik sarfda allaqachon bor — ikki marta sanalmaydi.
     1) kkal «faol» (Huawei/Samsung «Aktiv kkal», Apple «Active») — shu qiymat; 2) kkal «umumiy» yoki turi noma'lum — kkal − tinch holat; 3) kkal yo'q, o'rtacha puls bor — Keytel va boshq. (2005) formulasi,
     jami kkal − tinch holat («puls bo'yicha», taxminiy); 4) ikkalasi yo'q — MET usuli (tur + daqiqa, exNet). Keytel: erkak (−55,0969 + 0,6309·HR + 0,1988·W + 0,2017·A) / 4,184, ayol (−20,4022 + 0,4472·HR − 0,1263·W + 0,074·A) / 4,184 kkal/daq
     (J Sports Sci 2005;23:285–292; o'rtacha-o'rta intensivlik uchun — puls 80 dan past bo'lsa ishlatilmaydi). s: { t, min, lv, kcal, kt, hr }; p: profil; w: vazn (kg). */
  var KEYTEL = { m: [-55.0969, 0.6309, 0.1988, 0.2017], f: [-20.4022, 0.4472, -0.1263, 0.074] }, KEYTEL_HR = [80, 200], KEYTEL_MAX = 22;
  function restKcal(p, w, min) { var sex = p && p.sex === 'f' ? 'f' : 'm', a = num(p && p.age) || 30, h = num(p && p.height) || 170; return Math.round(bmrRaw(sex, num(w), h, a) / 1440 * Math.max(0, num(min))); }
  function keytelGross(sex, hr, w, age, min) { var k = KEYTEL[sex === 'f' ? 'f' : 'm'], kj = k[0] + k[1] * hr + k[2] * w + k[3] * age; return Math.max(0, Math.min(KEYTEL_MAX, kj / 4.184)) * min; }
  function shotKcal(s, p, w) {
    var min = Math.max(1, Math.min(600, Math.round(num(s && s.min)))), rest = restKcal(p, w, min), kr = Math.round(num(s && s.kcal)), hr = Math.round(num(s && s.hr)), sex = p && p.sex === 'f' ? 'f' : 'm', age = num(p && p.age) || 30;
    if (kr > 0 && kr <= 5000) { if (s.kt === 'faol') return { net: kr, method: 'faol', rest: 0, gross: kr, kr: kr }; return { net: Math.max(0, kr - rest), method: 'umumiy', rest: rest, gross: kr, kr: kr }; }
    if (hr >= KEYTEL_HR[0] && hr <= KEYTEL_HR[1] && num(w) > 0) { var g = Math.round(keytelGross(sex, hr, num(w), age, min)); return { net: Math.max(0, g - rest), method: 'puls', rest: rest, gross: g, kr: 0 }; }
    return { net: exNet({ t: s && s.t, min: min, lv: s && s.lv }, w), method: 'met', rest: 0, gross: 0, kr: 0 };
  }
  /* shu kunda shu mashg'ulot allaqachon bor ko'rinadimi (ogohlantirish): daqiqa farqi ≤ max(3, 8%) va (ikkalasida boshlanish vaqti bo'lsa ≤ 20 daq farq; bo'lmasa — bir xil tur). exceptId — tahrirlanayotgan yozuv */
  function exDup(st, d, c, exceptId) {
    var x = dayOf(st, d), l = x && x.ex || []; for (var i = 0; i < l.length; i++) { var e = l[i]; if (e.id === exceptId) continue; var tol = Math.max(3, Math.round(Math.max(e.min, c.min) * 0.08)); if (Math.abs(e.min - c.min) > tol) continue;
      if (e.t0 && c.t0 ? Math.abs(e.t0 - c.t0) <= 20 * 60000 : e.t === c.t) return e; } return null;
  }
  function removeEx(st, d, id) { var x = dayOf(st, d); if (!x || !x.ex) return null; for (var i = 0; i < x.ex.length; i++) if (x.ex[i].id === id) return { item: x.ex.splice(i, 1)[0], index: i }; return null; }
  function restoreEx(st, d, rm) { if (!rm) return; var x = ensureDay(st, d); x.ex = Array.isArray(x.ex) ? x.ex : []; x.ex.splice(Math.min(rm.index, x.ex.length), 0, rm.item); }
  function cleanEx(a) { return Array.isArray(a) ? a.filter(function (e) { return e && EX[e.t] && num(e.min) > 0; }).slice(0, 30).map(function (e) { return Object.assign({ id: String(e.id || ('e' + Math.random().toString(36).slice(2, 8))).slice(0, 24), t: e.t, min: Math.max(1, Math.min(600, Math.round(num(e.min)))), lv: Math.max(0, Math.min(2, Math.round(num(e.lv == null ? 1 : e.lv)))), ts: num(e.ts) || 0 }, exExtra(e)); }) : []; }
  function dayLimit(st, d) { return dayPlan(st, d).limit; }
  /* v62: formula o'zgarishi — oxirgi 7 kun (yozuvli kunlar; bo'lmasa bugun) o'rtacha limiti: eski (v61) va yangi formula, soat ma'lumotisiz. > 8% bo'lsa ilova bir marta izoh kartasini ko'rsatadi */
  function limShift(st, today) {
    var ds = []; for (var i = 6; i >= 0; i--) { var d = D.addDays(today, -i), x = dayOf(st, d); if (hasData(x)) ds.push(d); } if (!ds.length) ds = [today];
    var a = 0, b = 0; ds.forEach(function (d) { a += dayPlan(st, d, null, { old: true }).limit; b += dayPlan(st, d, null, { noDev: true, noAe: true }).limit; }); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    a = Math.round(a / ds.length); b = Math.round(b / ds.length); return { old: a, cur: b, pct: a ? (b - a) / a : 0, days: ds.length };
  }
  function logged(st, d) { var x = dayOf(st, d); return !!(x && (x.food.length || x.steps > 0)); }
  function hasData(x) { return !!(x && (x.food.length || x.steps > 0 || x.water > 0)); }
  function trackStart(st) {                        // kuzatuv boshlanishi: profil yaratilgan kun; eski foydalanuvchida — eng birinchi yozuv sanasi
    if (st.trackStart && D.parse(st.trackStart)) return st.trackStart;
    var first = null; Object.keys(st.days).forEach(function (d) { if (hasData(st.days[d]) && (!first || d < first)) first = d; });
    if (first) return first; return st.created ? D.today(new Date(st.created)) : null;
  }
  function isComplete(st, d, today) {              // to'liq kun: "Kunni yakunlash" bosilgan yoki kun o'tgan VA yozuv maqsadning ≥ 50% i
    var x = dayOf(st, d); if (!x || !x.food.length) return false; today = today || D.today();
    if (!(x.done || d < today)) return false;
    var lim = dayLimit(st, d); return lim > 0 && sumEntries(x.food).kcal >= 0.5 * lim;
  }
  function avgDay(st, d, today) { today = today || D.today(); return d < today && isComplete(st, d, today); }          // audit: o'rtacha FAQAT tugagan (o'tgan) to'liq kunlardan — bugun hech qachon kirmaydi
  function goalKind(g) { return g === 'slow' || g === 'lose' ? 'lose' : (g === 'gain' ? 'gain' : 'keep'); }          // audit: maqsad turi — matnlar shu bitta funksiyadan (slow = ozish, saqlash EMAS)
  function dayStatus(st, d, today) {               // pre | none | part | near (±10%) | low | high — faqat TO'LIQ kunlar maqsad bilan solishtiriladi; rang "yaxshi/yomon" ma'nosiz
    today = today || D.today(); var x = dayOf(st, d), start = trackStart(st);
    if (start && d < start) return { state: 'pre', eaten: 0, limit: 0, ratio: 0, complete: false, live: false };
    if (!x || !x.food.length) return { state: 'none', eaten: 0, limit: 0, ratio: 0, complete: false, live: false };
    var eaten = sumEntries(x.food).kcal, limit = dayLimit(st, d), ratio = limit > 0 ? eaten / limit : 0, live = d === today && !x.done;
    if (!isComplete(st, d, today)) return { state: 'part', eaten: eaten, limit: limit, ratio: ratio, complete: false, live: live };
    return { state: Math.abs(ratio - 1) <= 0.10 + 1e-9 ? 'near' : (ratio < 1 ? 'low' : 'high'), eaten: eaten, limit: limit, ratio: ratio, complete: true, live: false };
  }
  function finishDay(st, d, today) {               // "Kunni yakunlash": kun to'liq belgisi; yozuv < 50% bo'lsa kun "qisman" bo'lib qoladi (ok:false)
    var x = dayOf(st, d); if (!x || !x.food.length) return { ok: false, why: 'empty' };
    x.done = true; return { ok: isComplete(st, d, today), why: isComplete(st, d, today) ? '' : 'low' };
  }
  function streak(st, today) {                     // bugungi (yozilgan bo'lsa) yoki kechagi kundan orqaga ketma-ket yozilgan kunlar
    var d = logged(st, today) ? today : D.addDays(today, -1), n = 0;
    while (logged(st, d) && n < 3650) { n++; d = D.addDays(d, -1); }
    return n;
  }
  /* v63: eng uzun seriya (rekord) va oxirgi 7 kun (eskidan yangiga: shu kuni yozilganmi) */
  function bestStreak(st, today) {
    today = today || D.today(); var ds = Object.keys(st.days).filter(function (d) { return d <= today && logged(st, d); }).sort(), best = 0, run = 0, prev = null;
    ds.forEach(function (d) { run = prev && D.addDays(prev, 1) === d ? run + 1 : 1; if (run > best) best = run; prev = d; });
    return best;
  }
  function streakWeek(st, today) { var out = []; for (var i = 6; i >= 0; i--) out.push(logged(st, D.addDays(today, -i))); return out; }
  /* v63: oy xulosasi (Tarix plitkalari): yozilgan kun / kuzatuv boshlanganidan beri kunlar, to'liq kunlar o'rtacha kkal'i */
  function monthSummary(st, ym, today) {
    var g = monthGrid(st, ym, today), c = g.counts, logd = c.near + c.low + c.high + c.part, total = logd + c.none, s = 0, n = 0;
    g.days.forEach(function (d) { if ((d.state === 'near' || d.state === 'low' || d.state === 'high') && d.d < (today || D.today())) { s += d.eaten; n++; } });
    return { logged: logd, total: total, avg: n ? Math.round(s / n) : null, avgN: n, grid: g };
  }
  function monthGrid(st, ym, today) {              // ym = 'YYYY-MM': kunlar + hisob (baho/ball yo'q)
    var p = D.parse(ym + '-01'), n = D.dim(p.y, p.m), days = [], c = { near: 0, low: 0, high: 0, part: 0, none: 0, pre: 0 }; today = today || D.today();
    for (var i = 1; i <= n; i++) { var d = D.ymd(p.y, p.m, i), r = dayStatus(st, d, today); days.push({ d: d, n: i, state: r.state, eaten: r.eaten, limit: r.limit, live: r.live }); if (d <= today) c[r.state]++; }
    return { ym: ym, days: days, first: weekdayIdx(D.ymd(p.y, p.m, 1)), counts: c };
  }
  function minutesToBurn(kcal, weight) { var perMin = MET_WALK * weight / 60; return perMin > 0 ? Math.round(kcal / perMin) : 0; }

  /* ---------- retsept hisoblagich ---------- */
  function recipe(ings, portions) {                // ings: [{g, k, p, f, c (100 g uchun)}] → jami va bir porsiya
    var t = { g: 0, kcal: 0, p: 0, f: 0, c: 0 }; (ings || []).forEach(function (i) { var m = num(i.g) / 100; t.g += num(i.g); t.kcal += i.k * m; t.p += i.p * m; t.f += i.f * m; t.c += i.c * m; });
    var n = Math.max(1, Math.round(num(portions)) || 1);
    var per = { g: Math.round(t.g / n), kcal: Math.round(t.kcal / n), p: round1(t.p / n), f: round1(t.f / n), c: round1(t.c / n) };
    var k100 = t.g > 0 ? { k: Math.round(t.kcal / t.g * 100), p: round1(t.p / t.g * 100), f: round1(t.f / t.g * 100), c: round1(t.c / t.g * 100) } : { k: 0, p: 0, f: 0, c: 0 };
    return { portions: n, total: { g: Math.round(t.g), kcal: Math.round(t.kcal), p: round1(t.p), f: round1(t.f), c: round1(t.c) }, perPortion: per, per100: k100 };
  }
  function saveRecipe(st, o) {                     // shaxsiy taom sifatida saqlaydi (id berilsa — yangilaydi); keyin oddiy qidiruvda chiqadi
    var name = String(o.name || '').trim().slice(0, 60), ings = (o.ings || []).filter(function (i) { return num(i.g) > 0; });
    if (!name || !ings.length) return null;
    var r = recipe(ings, o.portions), f = null;
    if (o.id) f = st.customFoods.filter(function (x) { return x.id === o.id; })[0];
    var rec = { id: f ? f.id : 'c' + st.seq++, n: name, k: r.per100.k, p: r.per100.p, f: r.per100.f, c: r.per100.c, u: [['porsiya', Math.max(1, r.perPortion.g)], ['g100', 100]], e: 1, t: 'x', custom: 1, recipe: { portions: r.portions, ings: ings.map(function (i) { return { id: i.id || null, name: i.name || '', g: Math.round(num(i.g)), k: i.k, p: i.p, f: i.f, c: i.c }; }) } };
    if (f) st.customFoods[st.customFoods.indexOf(f)] = rec; else st.customFoods.push(rec);
    return rec;
  }
  function removeCustom(st, id) { var n = st.customFoods.length; st.customFoods = st.customFoods.filter(function (x) { return x.id !== id; }); st.favs = st.favs.filter(function (x) { return x !== id; }); st.recents = st.recents.filter(function (x) { return x !== id; }); return st.customFoods.length < n; }

  /* ---------- vazn ---------- */
  function addWeight(st, d, kg) {
    kg = Math.round(num(kg) * 10) / 10; if (!(kg >= LIMITS.weight[0] && kg <= LIMITS.weight[1]) || !D.parse(d)) return null;
    var w = st.weights.filter(function (x) { return x.d === d; })[0]; if (w) w.kg = kg; else st.weights.push({ d: d, kg: kg });
    st.weights.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; }); return { d: d, kg: kg };
  }
  function removeWeight(st, d) { var n = st.weights.length; st.weights = st.weights.filter(function (x) { return x.d !== d; }); if (st.weights.length < n) { if (!st.tomb) st.tomb = {}; st.tomb['w:' + d] = Date.now(); } return st.weights.length < n; }          // tomb — birlashtirishda o'chirilgan vazn qayta tirilmasin
  function avg7(weights, d) {                       // d va undan oldingi 6 kalendar kundagi yozuvlar o'rtachasi (bo'lmasa null)
    var from = D.addDays(d, -6), s = 0, n = 0;
    weights.forEach(function (w) { if (w.d >= from && w.d <= d) { s += w.kg; n++; } });
    return n ? Math.round(s / n * 10) / 10 : null;
  }
  function weightInfo(st, today) {                 // yorliq turi: first (1 ta o'lchov) | last | avg (2+ ta, tarix <7 kun) | trend (≥7 kunlik tarix)
    var w = st.weights; today = today || D.today(); if (!w.length) return { kind: 'none' };
    var cur = w[w.length - 1].kg, from = D.addDays(today, -6), n7 = w.filter(function (x) { return x.d >= from && x.d <= today; }).length;
    if (w.length === 1) return { kind: 'first', kg: cur };
    var span = D.daysBetween(w[0].d, w[w.length - 1].d);
    if (span >= 6) { var a = avg7(w, today), b = avg7(w, D.addDays(today, -7)); return { kind: 'trend', kg: a != null ? a : cur, avg: a, prev: b, delta: (a != null && b != null) ? Math.round((a - b) * 10) / 10 : null, n: n7 }; }
    if (n7 >= 2) return { kind: 'avg', kg: avg7(w, today), n: n7 };
    return { kind: 'last', kg: cur };
  }
  function weightSeries(weights) { return weights.map(function (w) { return { d: w.d, kg: w.kg, avg: avg7(weights, w.d) }; }); }
  function currentWeight(st) { return st.weights.length ? st.weights[st.weights.length - 1].kg : (st.profile ? num(st.profile.weight) : 0); }
  function goalProgress(st) {                        // maqsad vazn bo'lsa: boshlang'ich → hozirgi → maqsad (0..1)
    var p = st.profile; if (!p || !(num(p.goalWeight) > 0)) return null;
    var start = st.weights.length ? st.weights[0].kg : num(p.weight), cur = currentWeight(st), goal = num(p.goalWeight), tot = start - goal;
    if (tot === 0) return { start: start, cur: cur, goal: goal, share: 1, left: 0 };
    return { start: start, cur: cur, goal: goal, share: Math.max(0, Math.min(1, (start - cur) / tot)), left: round1(Math.abs(cur - goal)) };
  }

  /* ---------- qadam yig'indilari ---------- */
  function stepsSeries(st, end, n) { var out = []; for (var i = n - 1; i >= 0; i--) { var d = D.addDays(end, -i), x = dayOf(st, d); out.push({ d: d, steps: x ? x.steps || 0 : 0 }); } return out; }
  function stepsStats(st, steps) { var h = num(st.profile.height), w = currentWeight(st); return { steps: steps, km: Math.round(distanceKm(steps, h) * 10) / 10, kcal: stepKcal(steps, h, w) }; }
  function stepsTotal(st, list) { var s = 0; list.forEach(function (x) { s += x.steps; }); return stepsStats(st, s); }
  function monthSteps(st, ym) { var s = 0; Object.keys(st.days).forEach(function (d) { if (d.slice(0, 7) === ym) s += st.days[d].steps || 0; }); return stepsStats(st, s); }
  function weekdayIdx(d) { return ((D.daysBetween('1970-01-05', d) % 7) + 7) % 7; }          // 0 = dushanba

  /* ---------- haftalik xulosa (faqat faktlar) ---------- */
  function weekSummary(st, end, today) {            // end — haftaning oxirgi kuni (oxirgi 7 kun); o'rtacha FAQAT to'liq kunlardan (yozilmagan kun 0 kkal emas)
    var days = [], i; for (i = 6; i >= 0; i--) days.push(D.addDays(end, -i)); today = today || D.today();
    var kc = [], stp = [], logged = 0; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    days.forEach(function (d) { var x = dayOf(st, d); if (x && x.food.length) logged++; if (avgDay(st, d, today)) kc.push(sumEntries(x.food).kcal); if (x && x.steps > 0 && d < today) stp.push(x.steps); });
    var wFrom = avg7(st.weights, days[0]), wTo = avg7(st.weights, end);
    var avgK = kc.length ? Math.round(kc.reduce(function (a, b) { return a + b; }, 0) / kc.length) : null, avgS = stp.length ? Math.round(stp.reduce(function (a, b) { return a + b; }, 0) / stp.length) : null;
    return { days: days, fullDays: kc.length, loggedDays: logged, stepDays: stp.length, avgKcal: avgK, avgSteps: avgS, weightFrom: wFrom, weightTo: wTo, weightDelta: (wFrom != null && wTo != null) ? Math.round((wTo - wFrom) * 10) / 10 : null, empty: !logged && !stp.length && wTo == null };
  }

  /* ---------- migratsiya / eksport / import ---------- */
  function cleanAfsona(x) {                          // v54: «Afsona yoki haqiqat?» — javoblar (a/h), to'g'rilar, kunning savoli
    if (!x || typeof x !== 'object') return undefined; var o = { a: {}, ok: {} }, ID = /^a\d{2}$/;
    if (x.a && typeof x.a === 'object') Object.keys(x.a).forEach(function (k) { if (ID.test(k) && (x.a[k] === 'a' || x.a[k] === 'h')) o.a[k] = x.a[k]; });
    if (x.ok && typeof x.ok === 'object') Object.keys(x.ok).forEach(function (k) { if (o.a[k] && x.ok[k]) o.ok[k] = 1; });
    if (x.dq && typeof x.dq === 'object' && D.parse(String(x.dq.d || '')) && ID.test(String(x.dq.id || ''))) o.dq = { d: x.dq.d, id: x.dq.id, x: x.dq.x ? 1 : 0 };
    return o;
  }
  function migrate(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var v = raw.v == null ? 0 : raw.v; if (typeof v !== 'number' || v > VERSION || v < 0) return null;
    var s = emptyState(); if (v === 0 && !raw.profile && !raw.days && !raw.log) return null;
    s.setup = !!raw.setup || !!raw.profile; s.created = raw.created || null; s.seq = Math.max(1, Math.round(num(raw.seq)) || 1);
    s.profile = raw.profile && typeof raw.profile === 'object' ? { sex: raw.profile.sex === 'f' ? 'f' : 'm', preg: !!raw.profile.preg, age: num(raw.profile.age), height: num(raw.profile.height), weight: num(raw.profile.weight), act: ACT[raw.profile.act] ? +raw.profile.act : 2, goal: GOAL_DELTA[raw.profile.goal] != null ? raw.profile.goal : 'keep', goalWeight: num(raw.profile.goalWeight) || null } : null;
    if (s.profile && TARTIB.hasOwnProperty(raw.profile.tartib)) s.profile.tartib = raw.profile.tartib;          // v48: «Mening tartibim» va qo'lda oqsil maqsadi (yo'q bo'lsa — standart, avtomatik)
    if (s.profile && num(raw.profile.protG) >= PROT_MIN_G) s.profile.protG = Math.min(PROT_MAX_G, Math.round(num(raw.profile.protG)));
    if (s.profile && raw.profile.mq && typeof raw.profile.mq === 'object') { var mq = raw.profile.mq, mo = {}; if (typeof mq.date === 'string' && D.parse(mq.date)) mo.date = mq.date; ['p', 'b', 'f'].forEach(function (k) { var n = Math.round(num(mq[k])); if (n >= 1 && n <= 7) mo[k] = n; }); if (Object.keys(mo).length) s.profile.mq = mo; }          // v118: «Maqsadlarim» — vazn (kg — profile.goalWeight; bu yerda faqat sana), oqsil / kletchatka / yog' me'yori: haftada N kun (mergeStates: profil yangi nusxadan)
    if (s.profile && raw.profile.emiz && s.profile.sex === 'f') s.profile.emiz = true;          // v117: emizish — ozish rejimi taklif qilinmaydi
    if (s.profile && raw.profile.reja) { var rj0 = cleanReja(raw.profile.reja); if (rj0) s.profile.reja = rj0; }          // v117: «Aniq maqsad» (profil bilan birga birlashadi — yangi nusxadan)
    if (s.profile && LIM.JOB[raw.profile.job]) s.profile.job = raw.profile.job;          // v51: Android ish turi (tasdiqlangan) va shaxsiy tuzatish (adaptiv me'yor)
    if (s.profile && num(raw.profile.corr) && Math.abs(num(raw.profile.corr)) <= LIM.CORR_MAX) s.profile.corr = Math.round(num(raw.profile.corr));
    if (raw.days && typeof raw.days === 'object') Object.keys(raw.days).forEach(function (d) { if (!D.parse(d)) return; var x = raw.days[d] || {}; s.days[d] = { food: Array.isArray(x.food) ? x.food.filter(function (e) { return e && typeof e === 'object'; }) : [], water: Math.max(0, Math.round(num(x.water))), steps: Math.max(0, Math.round(num(x.steps))) }; if (Array.isArray(x.ex) && x.ex.length) { var cx = cleanEx(x.ex); if (cx.length) s.days[d].ex = cx; } if (num(x.sa) > 0) s.days[d].sa = Math.min(s.days[d].steps, Math.round(num(x.sa))); if (x.sw != null && num(x.sw) >= 0) { s.days[d].sw = Math.min(200000, Math.round(num(x.sw))); if (s.days[d].sw > s.days[d].steps) s.days[d].steps = s.days[d].sw; }          /* v98: soat (qo'lda) */ var dd = s.days[d]; if (dd.sa >= 500 && Math.abs(dd.steps - 2 * dd.sa) <= dd.sa * 0.02) dd.steps = dd.sa;          /* v52: eski xato (qo'lda yozilgan + sensor yig'ilgan) — ANIQ ikki barobar bo'lsa tuzatiladi */ if (num(x.ae) > 0) s.days[d].ae = Math.min(AE_MAX, Math.round(num(x.ae))); var dv0 = cleanDev(x.dev); if (dv0) s.days[d].dev = dv0; if (x.party) s.days[d].party = true; if (x.done) s.days[d].done = true; });
    Object.keys(s.days).forEach(function (d) { s.days[d].food.forEach(function (e) { if (!e.fid && typeof e.name === 'string' && !e.pt) { var sp = ptSplit(e.name); if (sp.pt) { e.name = sp.n; e.pt = sp.pt.slice(0, 60); } } }); });          // nomga yopishgan porsiya → `pt`
    if (v === 0 && Array.isArray(raw.log)) raw.log.forEach(function (e) { if (e && D.parse(e.d || e.date)) { var d = e.d || e.date; ensureDay(s, d).food.push({ id: s.seq++, fid: null, name: String(e.name || '?'), meal: 's', unit: null, qty: 1, g: 0, kcal: Math.round(num(e.kcal)), p: 0, f: 0, c: 0, est: true, ts: 0 }); } });   // eski v0: tekis "log"
    (Array.isArray(raw.weights) ? raw.weights : []).forEach(function (w) { if (w && D.parse(w.d)) addWeight(s, w.d, w.kg); });
    s.customFoods = Array.isArray(raw.customFoods) ? raw.customFoods.filter(function (f) { return f && f.id && f.n; }) : [];
    /* v68: «O'rtacha me'yor bilan boshlash» (Keyinroq) avval namunaviy vaznni vazn tarixiga «birinchi o'lchov» qilib yozardi. Hali aniqlashtirilmagan (prefs.taxminiy) holatda
       boshlang'ich kundagi namunaviy (75 / 62 kg) yozuv tarixdan YASHIRILADI — o'chirilmaydi: s.wHid ga ko'chadi (sabab 'ob'). Profil vazni hisob uchun qoladi. */
    s.wHid = Array.isArray(raw.wHid) ? raw.wHid.filter(function (w) { return w && D.parse(w.d); }) : [];
    var rp = raw.prefs && typeof raw.prefs === 'object' ? raw.prefs : {}, w0 = s.weights[0];
    if (rp.taxminiy && s.profile && w0 && w0.d === raw.trackStart && w0.kg === OB_DEF_W[s.profile.sex] && num(s.profile.weight) === w0.kg) { s.weights.shift(); s.wHid.push({ d: w0.d, kg: w0.kg, sabab: 'ob' }); }
    s.recents = Array.isArray(raw.recents) ? raw.recents.slice(0, 12) : []; s.favs = Array.isArray(raw.favs) ? raw.favs.slice() : [];
    s.tpls = cleanTpls(raw.tpls, s); s.vessels = cleanVessels(raw.vessels, s); s.afsona = cleanAfsona(raw.afsona);
    s.tomb = cleanTomb(raw.tomb); s.upd = Math.max(0, Math.round(num(raw.upd))) || 0;          // v70: o'chirish belgilari va oxirgi o'zgarish vaqti (qurilmalar birlashtirilishi uchun)
    s.stepGoal = Math.max(1000, Math.round(num(raw.stepGoal)) || 8000); s.prefs = raw.prefs && typeof raw.prefs === 'object' ? raw.prefs : {}; s.lastBackup = raw.lastBackup || null; s.trackStart = raw.trackStart && D.parse(raw.trackStart) ? raw.trackStart : null; if (s.setup && !s.trackStart) s.trackStart = trackStart(s);
    /* v50 bir martalik tuzatish (qurilmada): v48 onboarding'da «Kun tartibi» savoli bor edi — «O'tkazib yuborish» ham 'std' yozardi. v48 (2026-10-26 08:30 UTC) dan v50 (13:36 UTC) gacha YARATILGAN va tartibi 'std' qolganlar
       tanlamagan hisoblanadi → «Farqi yo'q». Tanlov belgisi yo'q (o'tkazib yuborish bilan tanlov bir xil yoziladi), shuning uchun sana bo'yicha. Oraliqdan oldingi/keyingilarga tegilmaydi. prefs.tm50 — bir marta (keyin 'std' ni o'zi tanlasa qaytarilmaydi). */
    if (s.profile && !s.prefs.tm50) { s.prefs.tm50 = 1; if (s.profile.tartib === 'std' && s.created >= TM50_FROM && s.created < TM50_TO) delete s.profile.tartib; }
    return s;
  }
  /* ---------- «Odatdagi ovqatlarim» (shablonlar) va «Kechagidek» ---------- */
  var TPL_MAX = 12;
  function r1(x) { return Math.round(num(x) * 10) / 10; }
  /* eski xato: AI/rasm yozuvida porsiya nomga qo'shilardi («Lotus Biscoff pechenye (1,5 porsiya)», ostida «1 porsiya»). Endi alohida `pt`; eski yozuvlar yuklanganda ajratiladi */
  var PT_RE = /\d|porsiya|порци|dona|шт|kosa|коса|миск|stakan|стакан|piyola|пиал|chashk|чашк|qoshiq|ложк|bo'lak|bolak|кус|tilim|ломт|lagan|likop|тарел|\bml\b|мл|\bg\b|\bг\b|\bl\b|\bл\b|yarim|пол/i;
  function ptSplit(n, pt) { if (pt) return { n: n, pt: String(pt) }; var m = /^(.+?)\s*\(([^()]{1,60})\)\s*$/.exec(n); return m && PT_RE.test(m[2]) ? { n: m[1], pt: m[2] } : { n: n, pt: '' }; }
  function cleanTplItem(e) {
    if (!e || typeof e !== 'object') return null; var k = Math.round(num(e.kcal)); if (!(k >= 0) || !(e.fid || e.n || e.name)) return null;
    var sp = e.fid ? null : ptSplit(String(e.n || e.name || ''), e.pt);
    return { fid: e.fid ? String(e.fid).slice(0, 60) : null, n: sp ? sp.n.slice(0, 80) : String(e.n || e.name || '').slice(0, 80), pt: sp && sp.pt ? sp.pt.slice(0, 60) : undefined, unit: e.unit ? String(e.unit).slice(0, 20) : null, qty: num(e.qty) > 0 ? Math.min(3000, Math.round(num(e.qty) * 100) / 100) : 1, g: Math.max(0, Math.round(num(e.g))), kcal: k, p: r1(e.p), f: r1(e.f), c: r1(e.c), est: !!e.est, vr: e.vr ? String(e.vr).slice(0, 40) : undefined, sz: e.sz ? String(e.sz).slice(0, 20) : undefined, vn: e.vn ? String(e.vn).slice(0, 30) : undefined, vf: FILL[e.vf] ? e.vf : undefined };
  }
  function cleanTpls(list, s) {
    var out = [], used = {}; (Array.isArray(list) ? list : []).forEach(function (t) {
      if (out.length >= TPL_MAX || !t || typeof t !== 'object') return; var name = String(t.name || '').trim().slice(0, 40), items = (Array.isArray(t.items) ? t.items : []).map(cleanTplItem).filter(Boolean).slice(0, 40); if (!name || !items.length) return;
      var id = Math.round(num(t.id)); if (!(id > 0) || used[id]) id = s.seq++; else if (id >= s.seq) s.seq = id + 1; used[id] = 1; out.push({ id: id, name: name, meal: MEALS.indexOf(t.meal) > -1 ? t.meal : null, items: items });
    }); return out;
  }
  function tplList(st) { return st.tpls || (st.tpls = []); }
  function addTemplate(st, name, entries, meal) {                 // entries: kunning shu ovqati yozuvlari ({fid,n,unit,qty,g,kcal,p,f,c,est}); to'lgan (12) yoki bo'sh bo'lsa — null
    var l = tplList(st); name = String(name || '').trim().slice(0, 40); var items = (entries || []).map(cleanTplItem).filter(Boolean).slice(0, 40);
    if (!name || !items.length || l.length >= TPL_MAX) return null; var t = { id: st.seq++, name: name, meal: MEALS.indexOf(meal) > -1 ? meal : null, items: items }; l.push(t); return t;
  }
  function tplById(st, id) { var l = tplList(st); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function renameTemplate(st, id, name) { var t = tplById(st, id); name = String(name || '').trim().slice(0, 40); if (!t || !name) return false; t.name = name; return true; }
  function removeTemplate(st, id) { var l = tplList(st); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l.splice(i, 1)[0]; return null; }
  function moveTemplate(st, id, dir) { var l = tplList(st), i = -1; for (var k = 0; k < l.length; k++) if (l[k].id === id) i = k; var j = i + (dir < 0 ? -1 : 1); if (i < 0 || j < 0 || j >= l.length) return false; var x = l[i]; l[i] = l[j]; l[j] = x; return true; }
  function tplKcal(t) { return t.items.reduce(function (a, e) { return a + e.kcal; }, 0); }
  function yesterdayEntries(st, date, meal) { var x = dayOf(st, D.addDays(date, -1)); return x ? x.food.filter(function (e) { return e.meal === meal; }) : []; }
  function suggestTemplate(st, today) {                          // oxirgi 14 kunda bir ovqatda 3+ kun birga yeyilgan taomlar to'plami (rad etilgan va allaqachon saqlanganlari — yo'q)
    var no = (st.prefs && st.prefs.tplNo) || [], best = null;
    MEALS.forEach(function (m) {
      var days = []; for (var i = 0; i < 14; i++) { var d = D.addDays(today, -i), x = dayOf(st, d); if (!x) continue; var l = x.food.filter(function (e) { return e.meal === m && e.fid; }); if (l.length) days.push({ d: d, list: l, set: l.map(function (e) { return e.fid; }) }); }
      var cnt = {}; days.forEach(function (y) { y.set.filter(function (v, i, a) { return a.indexOf(v) === i; }).forEach(function (f) { cnt[f] = (cnt[f] || 0) + 1; }); }); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      var fr = Object.keys(cnt).filter(function (f) { return cnt[f] >= 3; }).sort(function (a, b) { return cnt[b] - cnt[a] || (a < b ? -1 : 1); }); if (fr.length < 2) return;
      var core = [fr[0]], co = days.filter(function (y) { return y.set.indexOf(fr[0]) > -1; });
      for (var k = 1; k < fr.length && core.length < 6; k++) { var co2 = co.filter(function (y) { return y.set.indexOf(fr[k]) > -1; }); if (co2.length >= 3) { core.push(fr[k]); co = co2; } }
      if (core.length < 2) return; var ids = core.slice().sort(), key = m + '|' + ids.join(','); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      if (no.indexOf(key) > -1 || tplList(st).some(function (t) { return t.meal === m && t.items.length === ids.length && t.items.every(function (it) { return ids.indexOf(it.fid) > -1; }); })) return;
      var last = co[0], entries = last.list.filter(function (e) { return ids.indexOf(e.fid) > -1; });
      var c = { meal: m, key: key, ids: ids, days: co.length, entries: entries }; if (!best || c.days > best.days) best = c;
    }); return best;
  }
  function kechagidekOk(st, date, meal) {                         // shu kunda shu ovqat bo'sh va kecha unda yozuv bo'lgan
    var t = dayOf(st, date); if (t && t.food.some(function (e) { return e.meal === meal; })) return false; return yesterdayEntries(st, date, meal).length > 0;
  }

  /* ---------- «Mening idishim»: foydalanuvchining o'z kosasi/laganining grammi (idish × taom oilasi) ---------- */
  var VESSEL_MAX = 20, VKINDS = ['kosa', 'lagan', 'piyola', 'likopcha', 'custom'], FILL = { yarim: 0.5, tola: 1, kop: 1.25 }, SCALE = { kichik: 0.75, ohshash: 1, katta: 1.3 };
  var VUNIT = { kosa: 'kosa', lagan: 'likop', piyola: 'piyola', likopcha: 'likop', custom: null };      // idish turi → bazadagi standart birlik kaliti
  function cleanVessels(list, s) {
    var out = [], used = {}; (Array.isArray(list) ? list : []).forEach(function (v) {
      if (out.length >= VESSEL_MAX || !v || typeof v !== 'object') return; var kind = VKINDS.indexOf(v.kind) > -1 ? v.kind : 'custom', fam = {}, n = 0;
      if (v.fam && typeof v.fam === 'object') Object.keys(v.fam).slice(0, 60).forEach(function (k) { var g = Math.round(num(v.fam[k])); if (g >= 10 && g <= 3000 && k.length <= 60) { fam[k] = g; n++; } });
      var name = String(v.name || '').trim().slice(0, 30); if (!n || (kind === 'custom' && !name)) return;
      var id = Math.round(num(v.id)); if (!(id > 0) || used[id]) id = s.seq++; else if (id >= s.seq) s.seq = id + 1; used[id] = 1; out.push({ id: id, kind: kind, name: name || undefined, fam: fam });
    }); return out;
  }
  function vList(st) { return st.vessels || (st.vessels = []); }
  function vesselById(st, id) { var l = vList(st); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function vesselsFor(st, famKey) { return vList(st).filter(function (v) { return v.fam[famKey] > 0; }); } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  function addVessel(st, kind, name, famKey, g) { /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */          // yangi idish: boshqa idish bilan to'lgan (20) bo'lsa — null
    var l = vList(st); g = Math.round(num(g)); name = String(name || '').trim().slice(0, 30); kind = VKINDS.indexOf(kind) > -1 ? kind : 'custom';
    if (l.length >= VESSEL_MAX || !famKey || !(g >= 10 && g <= 3000) || (kind === 'custom' && !name)) return null;
    var v = { id: st.seq++, kind: kind, name: name || undefined, fam: {} }; v.fam[famKey] = g; l.push(v); return v;
  }
  function linkVessel(st, id, famKey, g) { var v = vesselById(st, id); g = Math.round(num(g)); if (!v || !famKey || !(g >= 10 && g <= 3000)) return false; v.fam[famKey] = g; return true; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  function removeVessel(st, id) { var l = vList(st); for (var i = 0; i < l.length; i++) if (l[i].id === id) return { v: l.splice(i, 1)[0], i: i }; return null; }
  function vessGrams(v, famKey, fill) { return v && v.fam[famKey] > 0 ? Math.round(v.fam[famKey] * (FILL[fill] || 1)) : 0; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */

  function exportState(st) { return JSON.stringify({ app: 'kalki-kalkifit', v: VERSION, exportedAt: Date.now(), state: st }); }
  function importState(text) {
    var o; try { o = JSON.parse(text); } catch (e) { return { ok: false }; }
    if (!o || o.app !== 'kalki-kalkifit' || !o.state) return { ok: false };
    var s = migrate(o.state); return s && s.profile ? { ok: true, state: s } : { ok: false };
  }

  function normFoods(list) { return list.map(function (f) { var o = {}; for (var k in f) o[k] = f[k]; o.id = f.id || f.i; return o; }); }   // JSON'dagi qisqa 'i' → 'id'

  /* ---------- qidiruv va matn tahlili ---------- */
  var CYR = { 'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'x', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '', 'ы': 'i', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya', 'ў': 'o', 'қ': 'q', 'ғ': 'g', 'ҳ': 'h' };
  function key(s, raw) {                             // lotin/kirill/rus + xato yozuvga chidamli kalit: o' o‘ oʻ o` o’ → o, g' → g, v110: x ≡ h ≡ kh (baxroma = bahroma, xolodets = holodets, baxor = bahor), ў қ ғ ҳ х ш ч ё ю я → lotin; raw — qo'sh harflar yig'ilmaydi (qatiq ≠ qattiq)
    var t = String(s || '').toLowerCase().replace(/[’'`‘ʻʼ´′]/g, ''), o = '';
    for (var i = 0; i < t.length; i++) o += CYR[t[i]] != null ? CYR[t[i]] : t[i];
    return o.replace(/w/g, 'v').replace(/kh|x/g, 'h').replace(/ph/g, 'f').replace(/ts/g, 's').replace(raw ? /$^/ : /([a-z])\1+/g, '$1').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  /* ---- v125: «FOLD» — o'zbek kirill / lotin / rus yozuvidagi odatiy farqlarni tenglashtirish (key() dan KEYIN, faqat aniq natija bo'lmaganda ishlaydi) ----
     Bir sinf harflar bitta harf: қ≡к≡q · ғ≡г≡g' · ҳ≡х≡x≡h · ў≡у≡o' · о≡а (шоколад≡шакалат) · е≡и≡э≡ы (расстегай≡растигай) · qo'sh undosh bitta (сс≡с) · so'z OXIRIDA д≡т (шоколад≡шоколат).
     Ruscha va o'zbekcha kirillga, lotinga birdek ishlaydi. Moslash qoidasi (matchFold): 5 harfgacha so'z — faqat AYNAN (fold bo'yicha) teng; 5 harfgacha so'z — faqat aynan (fold bo'yicha teng); so'z boshi — 6+ harfda; imlo xatosi (1 harf, butun so'z) — faqat 7+ harfda. Test: tools/test-qidiruv-kirill.js */
  var FOLD_C = (function () { var m = {}; for (var c in CYR) m[c] = CYR[c]; m['ў'] = 'u'; m['қ'] = 'k'; m['ғ'] = 'g'; m['ҳ'] = 'h'; m['х'] = 'h'; m['о'] = 'a'; m['е'] = 'i'; m['э'] = 'i'; m['ы'] = 'i'; m['ё'] = 'ya'; return m; })();
  function fkey(s) {
    var t = String(s || '').toLowerCase().replace(/[’‘ʻʼ´′`]/g, "'").replace(/o'/g, 'ў').replace(/g'/g, 'ғ'), o = '';
    for (var i = 0; i < t.length; i++) o += FOLD_C[t[i]] != null ? FOLD_C[t[i]] : t[i];
    o = o.replace(/'/g, '').replace(/w/g, 'v').replace(/kh|x/g, 'h').replace(/ph/g, 'f').replace(/ts/g, 's').replace(/q/g, 'k').replace(/o/g, 'a').replace(/e/g, 'i').replace(/([a-z])\1+/g, '$1').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    return o.split(' ').map(function (w) { return w.replace(/d$/, 't'); }).join(' ');
  }
  function dmax(len) { return len < 3 ? 0 : (len <= 5 ? 1 : 2); }            // xatoga chidamlilik: 3–5 harfda 1 ta, 6+ da 2 ta
  function osa(a, b, max) {                           // Damerau–Levenshtein (harf tushishi, ortiqcha harf, almashishi, ikki harf o'rin almashishi); max dan oshsa max+1
    var la = a.length, lb = b.length; if (Math.abs(la - lb) > max) return max + 1;
    var prev2 = null, prev = [], cur, i, j; for (j = 0; j <= lb; j++) prev[j] = j;
    for (i = 1; i <= la; i++) {
      cur = [i]; var rm = i;
      for (j = 1; j <= lb; j++) { var c = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1, v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + c); if (i > 1 && j > 1 && a.charCodeAt(i - 1) === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === b.charCodeAt(j - 1)) v = Math.min(v, prev2[j - 2] + 1); cur[j] = v; if (v < rm) rm = v; }
      if (rm > max) return max + 1; prev2 = prev; prev = cur;
    }
    return prev[lb];
  }
  /* ---- QIDIRUV (v34) ----
     Daraja (kichigi yaxshi): 0 — to'liq nom aynan · 1.2 — sinonim aynan · 1.3 — qavssiz nom aynan · 1.4 — guruh («osh/palov/плов/ош» → palov turlari) · 2 — nom so'rov bilan boshlanadi ·
     3 — nomdagi so'zlar so'rov so'zlari bilan boshlanadi · 4 — sinonim/boshqa yozuv (boshlanadi › so'z boshi) · 5 — imlo xatosi (faqat 5+ harfli so'rovda).
     3–4 harfli so'rovda faqat so'z boshidan mos keladi (so'z o'rtasidan va xato bilan — yo'q: «пло» → «пломбир» chiqmaydi).
     Bir darajada: sevimli/ko'p yeyilgan › ommaboplik (milliy taomlar, POP) › qisqa nom. */
  function foodKeys(f) {
    if (!f._nk) {
      var nm = [f.n, f.r].filter(Boolean), base = nm.map(function (x) { return String(x).replace(/\([^)]*\)/g, ' '); });
      var kc = function (x) { return key(x); };          // .map(key) emas: map indeksni 2-argument (raw) qilib yuboradi
      f._nk = nm.map(kc).concat(base.map(kc)).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
      f._nw = f._nk.map(function (k) { return k.split(' '); });
      f._ak = (f.a || []).map(kc).filter(Boolean); f._aw = f._ak.map(function (k) { return k.split(' '); });
      var kr = function (x) { return key(x, true); };
      f._full = nm.map(kr);
      f._nkr = nm.map(kr).concat(base.map(kr)).filter(function (x, i, a) { return x && a.indexOf(x) === i; }); f._nwr = f._nkr.map(function (k) { return k.split(' '); });
      f._cmp = f._nk.concat(f._ak).map(function (k) { return k.replace(/[ -]/g, ''); });          // probel/defissiz («sutlickofe» ~ «sutli kofe»)
      f._nl = f._nk[0] ? f._nk[0].length : 99;
    }
    return f;
  }
  function buildIndex(foods) { foods.forEach(foodKeys); return foods; }       // indeksni oldindan qurish (har harfda qayta hisoblanmaydi)
  /* guruhlar: so'rov → bir oila taomlari (nomi boshqacha bo'lsa ham) */
  var GROUP_Q = { osh: 'palov', palov: 'palov', plov: 'palov', pilov: 'palov', palav: 'palov', pilaf: 'palov', 'osh palov': 'palov', 'toy oshi': 'palov', qaymoq: 'qaymoq', kaymak: 'qaymoq', protein: 'protein' };
  var GROUP = { palov: ['osh', 'toy-oshi', 'samarqand-oshi', 'fargona-oshi', 'buxoro-oshi', 'buxoro-oshi-qazili', 'buxoro-oshi-bedana', 'choyxona-osh', 'osh-tovuq'], qaymoq: ['qaymoq', 'smetana', 'qaymoq-10', 'qaymoq-yogli'], protein: ['protein-kukun', 'protein-izolyat', 'protein-kazein'] };          // «protein» — avval kukunlar, keyin batonchik
  /* ommaboplik: mashhur milliy taomlar (bir darajada oldinda) */
  var POP = { 'roll-kaliforniya': 3, 'onigiri-tunets': 4, 'onigiri-losos': 3, 'onigiri-tovuq': 2, 'onigiri-oddiy': 1, osh: 10, non: 10, choy: 10, shurva: 9, lagmon: 9, somsa: 9, manti: 9, chuchvara: 8, norin: 8, shashlik: 8, 'qozon-kabob': 8, dimlama: 7, mastava: 7, chalop: 6, moshxorda: 6, xonim: 6, qatiq: 7, sut: 7, kefir: 6, 'choyxona-osh': 7, 'toy-oshi': 8, 'samarqand-oshi': 7, 'fargona-oshi': 7, 'buxoro-oshi': 6, 'osh-tovuq': 6, halim: 5, beshbarmoq: 5, 'mosh-xorda': 6, tuxum: 7, kabob: 7, ayron: 5, qaymoq: 5, suzma: 5, 'protein-kukun': 3, 'protein-izolyat': 2, 'protein-kazein': 1 };
  function popOf(f) { return (POP[f.id] || 0) + (f.top ? 2 : 0) + (f.t === 'o' ? 1 : 0) + (f.pp || 0); }          // v67: pp — tarmoq menyusidagi asosiy taom (lavash, pitsa…)
  function wordsStart(words, qt, fuzzy) {              // har bir so'rov so'zi nomdagi biror so'z BOSHIDA (fuzzy: 5+ harfda xato bilan) → {d} | null
    var d = 0;
    for (var i = 0; i < qt.length; i++) {
      var q = qt[i], ok = false, bd = 9;
      for (var j = 0; j < words.length; j++) { var w = words[j];
        if (w === q) { ok = true; bd = 0; break; } if (w.indexOf(q) === 0) { ok = true; if (bd > 0.1) bd = 0.1; continue; }          // butun so'z > so'z boshi
        if (fuzzy && q.length >= 5) { var tol = q.length >= 7 ? 2 : 1, dd = Math.abs(q.length - w.length) > tol ? tol + 1 : osa(q, w, tol); if (dd > tol && w.length > q.length && w.length - q.length <= 1) { var pd = osa(q, w.slice(0, q.length), 1); if (pd <= 1) dd = pd; } if (dd <= tol && dd < bd) { ok = true; bd = dd; } }          // v117: BUTUN so'z 1–2 harf xato; so'z BOSHIGA — faqat 1 harf va 1 harf qo'shimcha oxiri («курица» ~ «куриная»); «холодец» ≠ «холодный» (2 harf farq — boshqa so'z)
      }
      if (!ok) return null; d += bd;
    }
    return { d: d };
  }
  function nameTier(nk, nw, qt, whole) {
    var i; for (i = 0; i < nk.length; i++) if (nk[i] === whole) return 0;
    for (i = 0; i < nk.length; i++) if (nk[i].indexOf(whole) === 0 && (nk[i].length === whole.length || nk[i].charAt(whole.length) === ' ')) return 2;          // nom so'rov (butun so'z) bilan boshlanadi; «choy» → «Choyxona oshi» emas, u so'z boshi darajasida
    var b = -1; for (i = 0; i < nw.length; i++) { var w0 = wordsStart(nw[i], qt, false); if (w0 && (b < 0 || 3 + w0.d < b)) b = 3 + w0.d; } return b;          // 3 — butun so'z, 3.1 — so'z boshi
  }
  function matchFood(f, qt, whole, grp, fz, qtr, wholeR) {          // → null | {tier, d}; fz — imlo xatosi bilan qidirish (faqat aniq natija yo'q bo'lsa)
    foodKeys(f); var i, m, tr = nameTier(f._nkr, f._nwr, qtr, wholeR);
    if (f._full.indexOf(wholeR) > -1) return { tier: 0, d: 0 };          // to'liq nom aynan
    for (i = 0; i < f._ak.length; i++) if (f._ak[i] === whole) return { tier: 1.2, d: 0 };          // sinonim AYNAN («пельмени» → chuchvara, «govyadina» → mol go'shti)
    if (tr === 0) return { tier: 1.3, d: 0 };          // qavssiz nom aynan («Osh (palov)» ← osh)
    if (grp && GROUP[grp].indexOf(f.id) > -1) return { tier: 1.4, d: 0 };
    if (tr > 0) return { tier: tr, d: 0 };
    var collapsed = nameTier(f._nk, f._nw, qt, whole) > -1;          // faqat qo'sh harf yig'ilganda mos (qatiq ~ qattiq) — sinonimlardan keyin
    for (i = 0; i < f._ak.length; i++) if (f._ak[i].indexOf(whole) === 0) return { tier: 4.1, d: 0 };
    for (i = 0; i < f._aw.length; i++) if (wordsStart(f._aw[i], qt, false)) return { tier: 4.2, d: 0 };
    if (qt.length > 1) { if (!f._allw) f._allw = [].concat.apply([], f._nw.concat(f._aw)); if (wordsStart(f._allw, qt, false)) return { tier: 4.3, d: 0 }; }          // ko'p so'zli so'rov: so'zlar nom va sinonimlarda (masalan «sazan baliq»)
    if (collapsed) return { tier: 4.5, d: 0 };
    var wc = whole.replace(/[ -]/g, ''); if (wc.length >= 4 && f._cmp.indexOf(wc) > -1) return { tier: 4.6, d: 0 };          // probel/defissiz aynan
    if (!fz || wc.length < 5) return null;          // qisqa so'rov: xato bilan qidirilmaydi
    if (wc.length >= 8) for (i = 0; i < f._cmp.length; i++) { if (Math.abs(f._cmp[i].length - wc.length) <= 1 && osa(f._cmp[i], wc) <= 1) return { tier: 5, d: 0.5 }; }          // qo'shib yozilgan + 1 harf xato («sutlickofe»)
    var best = null; f._nw.concat(f._aw).forEach(function (ws) { m = wordsStart(ws, qt, true); if (m && (!best || m.d < best.d)) best = m; });
    return best ? { tier: 5, d: best.d } : null;
  }
  function foodFold(f) {
    if (!f._fn) {
      var nm = [f.n, f.r].filter(Boolean), base = nm.map(function (x) { return String(x).replace(/\([^)]*\)/g, ' '); }), fk = function (x) { return fkey(x); };          // .map(fkey) emas (indeks 2-argument bo'lib qolmasin)
      f._fn = nm.map(fk).concat(base.map(fk)).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
      f._fa = (f.a || []).map(fk).filter(Boolean);
      f._fws = f._fn.concat(f._fa).map(function (k) { return k.split(' '); });          // har nom/sinonim alohida so'zlar ro'yxati (imlo xatosi bilan moslash — FAQAT bitta nom/sinonim ichida)
      f._fw = [].concat.apply([], f._fws).filter(function (x, i, a) { return x && a.indexOf(x) === i; });          // nom + sinonim so'zlari birga (aniq moslash: so'zlar tartibsiz, bir taomning turli sinonimlaridan)
    }
    return f;
  }
  function foldWords(words, qf, fuzzy) {          // har bir so'rov so'zi shu taom so'zlaridan biriga fold bo'yicha mos: aynan | (5+ harf) so'z boshi | (fuzzy, 5+ harf) butun so'z, 5–6 harfda 1, 7+ da 2 harf xato
    var d = 0;
    for (var i = 0; i < qf.length; i++) {
      var q = qf[i], ok = false, bd = 9;
      for (var j = 0; j < words.length; j++) { var w = words[j];
        if (w === q) { ok = true; bd = 0; break; }
        if (q.length < 5) continue;          // qisqa so'z (≤ 4 harf): faqat aynan — yolg'on moslik yo'q
        if (q.length >= 6 && w.indexOf(q) === 0) { ok = true; if (bd > 0.1) bd = 0.1; continue; }          // so'z boshi — 6+ harfda (5 harfli: faqat aynan; fold unlilarni tenglashtirgani uchun «конти» ≠ «контейнер»)
        if (fuzzy && q.length >= 7 && Math.abs(q.length - w.length) <= 1 && w.charAt(0) === q.charAt(0) && osa(q, w, 1) <= 1) { ok = true; if (bd > 0.5) bd = 0.5; }          // butun so'z, 7+ harfda 1 harf xato (unlilar fold'da allaqachon tenglashgan — qisqa so'zda xato qo'shilsa yolg'on moslik: «шпроты» ≠ «sprite», «g'ilak» ≠ «gilos»)
      }
      if (!ok) return null; d += bd;
    }
    return { d: d };
  }
  function matchFold(f, qf, wholeF, fz) {          // → null | {tier, d}; tier 4.8 — nom/sinonim fold bo'yicha aynan · 4.85 — so'zlar (tartibsiz) · 5 — imlo xatosi bilan
    foodFold(f);
    if (f._fn.indexOf(wholeF) > -1 || f._fa.indexOf(wholeF) > -1) return { tier: 4.8, d: 0 };
    var m = foldWords(f._fw, qf, false); if (m) return { tier: 4.85, d: m.d };
    if (fz) for (var i = 0; i < f._fws.length; i++) { m = foldWords(f._fws[i], qf, true); if (m) return { tier: 5, d: m.d }; }          // xato bilan — FAQAT bitta nom/sinonim ichida (eski pass(true) kabi): aks holda «Roshen конфеты» ~ «ferero roshe» + «Конфеты Ferrero» bo'lib qoladi
    return null;
  }
  function freqMap(st, today, days, alias) {                  // oxirgi N kunda necha marta yeyilgan: { fid: son }
    var out = {}, from = D.addDays(today, -((days || 30) - 1));
    Object.keys(st.days).forEach(function (d) { if (d >= from && d <= today) st.days[d].food.forEach(function (e) { if (e.fid) { var id = (alias && alias[e.fid]) || e.fid; out[id] = (out[id] || 0) + 1; } }); });
    return out;
  }
  /* v52: telefonda o'zbek lotin yozuvi — aniq natija bo'lmasa (aniq moslik tartibi buzilmaydi): w → sh («ow», «qowiq»), yolg'iz c → ch («coy»), ruscha so'zlarning lotin yozuvi */
  var SPELL = { kurasan: 'kruassan', kurassan: 'kruassan', kruasan: 'kruassan', kruason: 'kruassan', molokoli: 'molochnoye', malokoli: 'molochnoye', molochniy: 'molochnoye', molochnoe: 'molochnoye', pecheniya: 'pechenye', pechenya: 'pechenye', pechene: 'pechenye', pechenie: 'pechenye', pechenyi: 'pechenye', sasiska: 'sosiska', sosiskalar: 'sosiska', qaynagan: 'qaynatilgan', qaynagani: 'qaynatilgan', kepakli: 'kepak' };
  function spellVar(q) {
    var t = String(q || '').toLowerCase().split(/\s+/).map(function (w) {
      if (!/^[a-z'’ʻ`0-9-]+$/.test(w)) return w; var k = key(w, true); if (SPELL[k]) return SPELL[k];
      var v = w.replace(/w/g, 'sh').replace(/c(?!h)/g, 'ch'); var kv = key(v, true); return SPELL[kv] || v;
    }).join(' ');
    return t !== String(q || '').toLowerCase() ? t : null;
  }
  /* v74: klaviatura odatlari — FAQAT natija bo'lmaganda ikkinchi urinish: w/6 → sh, ō / u' → o', x ↔ h (xotdog/hotdog) */
  function kbVariants(q) {
    var base = String(q || '').toLowerCase(), out = [], add = function (v) { if (v && v !== base && out.indexOf(v) < 0) out.push(v); };
    var fix = base.replace(/ō/g, "o'").replace(/u['’‘`ʻʼ]/g, "o'").replace(/w/g, 'sh').replace(/(^|[^\d])6(?=[a-zа-яё'’ʻ`])|([a-zа-яё'’ʻ`])6/g, function (m, a, b) { return b ? b + 'sh' : a + 'sh'; });
    var xh = function (v) { return v.replace(/x/g, 'h'); }, hx = function (v) { return v.replace(/(^|[^sc])h/g, '$1x'); };
    add(fix); add(xh(base)); add(hx(base)); add(xh(fix)); add(hx(fix));
    return out;
  }
  function search(foods, q, o) {                       // daraja › sevimli/ko'p yeyilgan › ommaboplik › qisqa nom
    o = o || {}; var qt = key(q).split(' ').filter(Boolean); if (!qt.length) return [];
    if (!o._sv && /^[a-z0-9 '’ʻ`-]+$/i.test(q) && /w|c(?!h)/i.test(q)) { var svf = spellVar(q); if (svf) { var rf = search(foods, svf, Object.assign({}, o, { _sv: 1, _nofz: 1 })); if (rf.length) return rf; } }          /* v52: «ow», «coy» — telefonda sh/ch; inglizcha nom (waffle) variantda topilmasa — o'zi qidiriladi */
    var whole = qt.join(' '), grp = GROUP_Q[whole] || null, qtr = key(q, true).split(' ').filter(Boolean), wholeR = qtr.join(' ');
    var rec = o.recents || [], fav = o.favs || [], freq = o.freq || {}, out = [], qf = fkey(q).split(' ').filter(Boolean), wholeF = qf.join(' ');
    var top = !o._sv && !o._kb && !o._loose && !o._drop && !o._soft && !o._ph, foldPass = function (fz) { if (!top) return; foods.forEach(function (f, ix) {          // v125: fold bo'yicha (қ/к, ў/у, о/а, е/и, сс/с, д/т) — pass() dan keyin; FAQAT asosiy so'rovda (imlo/klaviatura variantlarining ichki qidiruvlarida emas: «cola» → «chola» → «chalop»)
      if (f.h) return; var m = matchFold(f, qf, wholeF, fz); if (!m || (fz && m.tier < 5)) return; var r = rec.indexOf(f.id);
      out.push({ f: f, tier: m.tier, pref: (fav.indexOf(f.id) > -1 ? 1000 : 0) + (freq[f.id] || 0), pop: popOf(f), d: m.d, r: r > -1 ? r : 99, nl: f._nl || (foodKeys(f), f._nl), ix: ix });
    }); };
    var pass = function (fz) { foods.forEach(function (f, ix) {
      if (f.h) return;                                  // eski id (alias) — qidiruvda ko'rinmaydi, oila ko'rinadi
      var m = matchFood(f, qt, whole, grp, fz, qtr, wholeR); if (!m || (fz && m.tier < 5)) return; var r = rec.indexOf(f.id);
      out.push({ f: f, tier: m.tier, pref: (fav.indexOf(f.id) > -1 ? 1000 : 0) + (freq[f.id] || 0), pop: popOf(f), d: m.d, r: r > -1 ? r : 99, nl: f._nl, ix: ix });
    }); };
    pass(false); if (!out.length) { var soft = qt.filter(function (w) { return !SOFT[w]; }); if (!o._soft && soft.length && soft.length < qt.length) return search(foods, soft.join(' '), Object.assign({}, o, { _soft: 1 })); var sv = !o._sv && spellVar(q); if (sv) { var r2 = search(foods, sv, Object.assign({}, o, { _sv: 1, _soft: 0 })); if (r2.length) return r2; } if (!out.length && !o._kb && !o._loose) { var kvs = kbVariants(q); for (var ki = 0; ki < kvs.length; ki++) { var rk = search(foods, kvs[ki], Object.assign({}, o, { _kb: 1, _sv: 1, _nofz: 1 })); if (rk.length) return rk; } } if (!out.length) foldPass(false); if (!out.length && !o._nofz) pass(true); if (!out.length && !o._nofz) foldPass(true); }          // aniq natija yo'q: avval «вареный/отварной/пастеризованное/без масла»siz, keyin imlo xatosi bilan
    if (!out.length && !o._loose) {                    // v73: «-li/-lik» qo'shimchasi («sasiskali», «ovsyankali»); qidiruv oynasida (o.loose) ko'p so'zli yozuv — har so'zning eng yaqin taomi
      var dl = function (w) { return w.length > 5 ? w.replace(/(lik|li)$/, '') : w; }, lt = qt.map(dl);
      if (lt.join(' ') !== whole) { var rl = search(foods, lt.join(' '), Object.assign({}, o, { _loose: 1 })); if (rl.length) return rl; }
      if (o.simDrop && !o._drop && qt.length > 1 && qt.length <= 4) {          // v117: qidiruv oynasi — to'liq so'rov topilmadi, lekin bir so'zsiz topiladi («куриные сердечки жареные» → «куриные сердечки»): «O'xshash» (sim)
        var dr = null; [qt.slice(0, -1), qt.slice(1)].forEach(function (a2) { if (dr) return; var main = a2.filter(function (w) { return w.length >= 4 && !STOP[w] && !SOFT[w] && !UNITW[w] && WORDS[w] == null; }); if (!main.length) return;
          var r3 = search(foods, a2.join(' '), Object.assign({}, o, { _drop: 1, _nofz: 1, simDrop: 0, loose: false })); if (r3.length && !r3.fuzzy) dr = r3; });
        if (dr) { dr = dr.slice(); dr.fuzzy = true; dr.sim = true; return dr; }
      }
      if (o.loose && qt.length > 1) {
        var ws = qt.filter(function (w) { return w.length > 2 && !SOFT[w] && !STOP[w] && WORDS[w] == null && !UNITW[w] && qtyNum(w) == null; }), seen = {}, acc = [];
        if (ws.length > 1) { var all = ws.every(function (w) { var r = search(foods, dl(w), Object.assign({}, o, { _loose: 1, _nofz: 1, limit: 2 })); r.forEach(function (f) { if (!seen[f.id]) { seen[f.id] = 1; acc.push(f); } }); return r.length > 0; }); if (all && acc.length) { var ra = acc.slice(0, o.limit || 30); if (o.simDrop) { ra.fuzzy = true; ra.sim = true; } return ra; } }
      }
    }
    if (!out.length && !o._ph && !o._sv && !o._soft && !o._kb && !o._loose && !o._nofz && o.ph !== false) { var pr = phonSearch(foods, qt, o); if (pr.length) return pr; }          // v100: imlo xatosiga chidamli (fonetik) — FAQAT hech narsa topilmaganda
    out.sort(function (a, b) { return a.tier - b.tier || a.d - b.d || b.pref - a.pref || b.pop - a.pop || a.r - b.r || a.nl - b.nl || a.ix - b.ix; });
    return out.slice(0, o.limit || 30).map(function (x) { return x.f; });
  }
  /* ---- v100: XATOGA CHIDAMLI (fonetik) QIDIRUV — aniq moslik va oddiy fuzzy (osa) hech narsa bermaganda ----
     Har so'z «skelet»ga keltiriladi: -li/-liy/-lik/-lar qo'shimchasi tushadi; sh, ch bitta harf; unlilar (a e i o u y ʼ) tushadi, unlilar orasidagi v/w/y ham («suvak» = «suyak»);
     o'xshash undoshlar birlashadi: v w f · k q g · x h · b p · d t · z s («afisyanka» = «ovsyanka», «perok» = «pirog», «gushtliy» = «go'shtli», «bulak» = «bo'lak», «turub» = «turp»).
     Natija massivida .fuzzy = true (ilova «Balki: …» deb ko'rsatadi). Aniq so'z skeleti tengligi › so'z boshi (faqat oxirgi so'zda, ≥3 harf: «zaf» → zefir, «xrus» → xrustyashiy). */
  var PH_SUF = /(liyu|liy|lik|li|lar|ning|dan|ni|ga|da)$/;
  function skel(w) {
    w = String(w || ''); if (w.length > 5) w = w.replace(PH_SUF, ''); if (w.length > 3) w = w.replace(/(?:iy|yi|ii|y)$/, '');
    w = w.replace(/sh/g, 'S').replace(/ch/g, 'C').replace(/([aeiouy])[vwy](?=[aeiouy])/g, '$1').replace(/[aeiouy]/g, '');
    return w.replace(/[vwf]/g, 'f').replace(/[kqg]/g, 'k').replace(/[xh]/g, 'h').replace(/[bp]/g, 'p').replace(/[dt]/g, 't').replace(/[zs]/g, 's').replace(/j/g, 'C').replace(/(.)\1+/g, '$1');
  }
  function foodSkel(f) {
    if (!f._sk) { var seen = {}, out = []; f._nk.concat(f._ak).forEach(function (k) { k.split(' ').forEach(function (w) { if (w.length > 1 && !seen[w]) { seen[w] = 1; var sk = skel(w); if (sk.length > 0) out.push({ w: w, k: sk }); } }); }); f._sk = out; }
    return f._sk;
  }
  function ys(w) { return w.length > 3 ? w.replace(/^y(?=[aeiou])/, '') : w; }          // v125: so'z boshidagi y-glayd («яблоко» ≈ «абло»): faqat 4+ harfli so'zda, faqat «Balki» (fonetik) qidiruvda
  function phonSearch(foods, qt, o) {
    var qs = qt.filter(function (w) { return w.length >= 3 && !/\d/.test(w) && !STOP[w] && !UNITW[w] && WORDS[w] == null && !SZW[w] && !SOFT[w]; }).map(function (w) { return { w: w, k: skel(w) }; });
    if (!qs.length) return []; var exact = o.ph === 'exact', last = qs.length - 1, res = [];
    foods.forEach(function (f, ix) {
      if (f.h) return; foodKeys(f); var sk = foodSkel(f), score = 0, ok = true;
      for (var i = 0; i < qs.length && ok; i++) {
        var q = qs[i].k, qw = qs[i].w, best = 9, bd = 9;
        for (var j = 0; j < sk.length; j++) {
          if (q.length < 2) { if (sk[j].w === qw) { best = 0; bd = 0; } continue; }          // skeleti 1 harfli so'z («non») — aynan shu so'z bo'lishi shart
          var hit = sk[j].k === q ? 0 : (!exact && i === last && q.length >= 2 && sk[j].k.length > q.length && sk[j].k.indexOf(q) === 0 ? 1 : 9); if (hit === 9) continue;
          var nw = ys(sk[j].w), qy = ys(qw), d1 = osa(qy, hit ? nw.slice(0, qy.length) : nw, 9), cap = exact ? 2 : Math.max(2, Math.ceil(qw.length / 2));          // so'zning o'zi ham yaqin bo'lsin (zaf ≠ suv, labne ≠ alpen)
          if (d1 > cap || (!hit && (qw.length < 5 || (q.length < 3 && d1 > 1))) || (hit && (d1 > 1 || sk[j].k.charAt(0) !== q.charAt(0)))) continue;          // 3–4 harfli so'z: faqat so'z boshi (kefr ≠ kefir; zaf → zefir, xrus → xrustyashiy)
          var sc = d1 * 2 + hit; if (sc < best) { best = sc; bd = d1; }
        }
        if (best === 9) ok = false; else score += best;
      }
      if (ok) res.push({ f: f, s: score, pop: popOf(f), nl: f._nl, ix: ix });
    });
    res.sort(function (a, b) { return a.s - b.s || b.pop - a.pop || a.nl - b.nl || a.ix - b.ix; });
    var out = res.slice(0, o.limit || 30).map(function (x) { return x.f; }); if (out.length) { out.fuzzy = true; out.sim = true; } return out;          // v117: sim — «O'xshash» (aniq/prefiks/1–2 harf xato moslik YO'Q): ilova «Не нашли «…»» ni birinchi, bularni «Похожие:» ostida ko'rsatadi
  }
  var WORDS = { bir: 1, bitta: 1, ikki: 2, ikkita: 2, uch: 3, uchta: 3, tort: 4, tortta: 4, besh: 5, beshta: 5, olti: 6, yetti: 7, sakkiz: 8, tokkiz: 9, on: 10, yarim: 0.5, yarmi: 0.5, yarimta: 0.5, yarimtasi: 0.5, polovinka: 0.5, polovinu: 0.5, odin: 1, one: 1, dva: 2, tri: 3, chetire: 4, pyat: 5, pol: 0.5, polovina: 0.5 };
  var UNITW = { kosa: 'kosa', kosada: 'kosa', miska: 'kosa', miski: 'kosa', kosani: 'kosa', kosadan: 'kosa', likop: 'likop', likopda: 'likop', tarelka: 'likop', tarelkada: 'likop', tarelkadan: 'likop', tarelkasi: 'likop', lagan: 'likop', lagani: 'likop', laganda: 'likop', lagandan: 'likop', laganlik: 'likop', tarelki: 'likop', tarelku: 'likop', dona: 'dona', ta: 'dona', sht: 'dona', shtuk: 'dona', shtuki: 'dona', bolak: 'bolak', kusok: 'bolak', stakan: 'stakan', stakana: 'stakan', qoshiq: 'qoshiq', lojka: 'qoshiq', piyola: 'piyola', pialo: 'piyola', chashka: 'chashka', chashki: 'chashka', chashku: 'chashka', chashkada: 'chashka', chashkani: 'chashka', chashkalik: 'chashka', chashek: 'chashka', chaska: 'chashka', porsiya: 'porsiya', porsii: 'porsiya', portsiya: 'porsiya', portsiyu: 'porsiya', portsii: 'porsiya', portsiyasi: 'porsiya', porsiy: 'porsiya', portsiy: 'porsiya', hovuch: 'hovuch', gorst: 'hovuch', tilim: 'tilim', lomtik: 'tilim', set: 'set', seta: 'set', setlar: 'set', setni: 'set', сет: 'set', сета: 'set', сетов: 'set', сеты: 'set', сету: 'set', куска: 'bolak', кусочек: 'bolak', кусочка: 'bolak', кусочков: 'bolak', кусков: 'bolak',          /* v108: sushi «set» (8 dona) */ shisha: 'shisha', butilka: 'shisha', skup: 'skup', skupa: 'skup', skuplar: 'skup', skoop: 'skup', scoop: 'skup', shar: 'shar', shari: 'shar', sharik: 'shar', sharikov: 'shar', banka: 'banka', banki: 'banka', bankasi: 'banka', plitka: 'plitka', plitki: 'plitka', paket: 'paket', paketcha: 'paket', pachka: 'paket', g: 'g100', gr: 'g100', gramm: 'g100', gram: 'g100', gramma: 'g100', grammov: 'g100', ml: 'ml', millilitr: 'ml', mililitr: 'ml', pml: 'ml', qoshiqda: 'qoshiq', qoshiqdan: 'qoshiq', oshqoshiq: 'qoshiq', oshqoshiqda: 'qoshiq', piyolada: 'piyola', stakanda: 'stakan', bolagi: 'bolak', bulak: 'bolak', bulakcha: 'bolak', bolakcha: 'bolak', bulagi: 'bolak', bolaq: 'bolak', bulaq: 'bolak', kesak: 'bolak' };          // v100: «bulak» (bo'lak) — telefonda o/u xatosi          // v52: «30pml» (telefonda xato), «1 qoshiqda» («kesim non» — nom: oq non tilimi)
  var MYW = { laganim: 'lagan', laganimda: 'lagan', laganimdagi: 'lagan', laganimdan: 'lagan', tarelkam: 'lagan', tarelkamda: 'lagan', tarelkamdagi: 'lagan', tarelkamdan: 'lagan', kosam: 'kosa', kosamda: 'kosa', kosamdagi: 'kosa', kosamdan: 'kosa', piyolam: 'piyola', piyolamda: 'piyola', piyolamdagi: 'piyola', likopcham: 'likopcha', likopchamda: 'likopcha' };
  var SZW = { kichik: 'kichik', kichkina: 'kichik', mayda: 'kichik', malenkiy: 'kichik', malenkaya: 'kichik', malenkie: 'kichik', orta: 'orta', ortacha: 'orta', srednyaya: 'orta', sredniy: 'orta', katta: 'katta', yirik: 'katta', bolshoy: 'katta', bolshaya: 'katta', bolshie: 'katta' };
  var SLICEW = { kesim: 1, kesma: 1, kesilgan: 1, kesimi: 1 };
  var STOP = { bilan: 1, sho: 0, bugun: 1, tushlikda: 1, nonushtada: 1, kechqurun: 1, yedim: 1, ichdim: 1, men: 1, va: 1, i: 1, ya: 1, segodnya: 1, el: 1, pil: 1, s: 0 , bn: 1, bln: 1 };
  [WORDS, UNITW, STOP, SZW, MYW].forEach(function (m) { Object.keys(m).forEach(function (k) { var kk = key(k); if (kk !== k) { m[kk] = m[k]; delete m[k]; } }); });
  [WORDS, UNITW].forEach(function (m) { Object.keys(m).forEach(function (k) { var a = k.replace(/sh/g, 'v'), b = k.replace(/ch/g, 'c'); if (a !== k && m[a] == null) m[a] = m[k]; if (b !== k && m[b] == null) m[b] = m[k]; }); });          // v52: «qowiq» (w = sh → key: v), «piyola» … «c» = «ch»          // kalitlar key() shaklida (ikki → iki)
  /* qidiruvda YUMSHOQ so'zlar: aniq natija bo'lmasa tashlab qayta qidiriladi (sifat, pishirish usuli) — key() shaklida */
  var SOFT = {}; 'vareniy varyoniy varenniy varenaya varyonaya varenoe varyonoe varenie varyonie otvarnoy otvarnaya otvarnoe otvarnie otvarnoy pasterizovannoe pasterizovanniy pasterizovannaya pasterizovannie svejiy svejaya svejee domashniy domashnyaya domashnee bez masla maslom qaynatilgan qaynatma pishgan pishirgan pishirilgan suvda uy uyda s so'.split(' ').forEach(function (w) { SOFT[key(w)] = 1; });
  function qtyNum(t) { var m = /^(\d+(?:[.,]\d+)?)$/.exec(t); if (m) return parseFloat(m[1].replace(',', '.')); m = /^(\d+)\/(\d+)$/.exec(t); return m && +m[2] ? +m[1] / +m[2] : null; }
  function sixFix(fr) {                              // v74: «6urva» (6 = sh) → «shurva»; «go6t» → «gosht» (ammo «6ta», «6 kosa», «6g» — miqdor, tegilmaydi)
    return String(fr || '').split(/(\s+)/).map(function (w) {
      var m = /^6([a-z'’ʻ`]{3,})$/i.exec(w); if (m && !UNITW[key(m[1])] && key(m[1]) !== 'ta') return 'sh' + m[1];
      return w.replace(/([a-z'’ʻ`])6(?=[a-z'’ʻ`])/gi, '$1sh');
    }).join('');
  }
  function glueFix(t) {                              // v100: «kichikbulak» → «kichik bulak», «birbo'lak» → «bir bo'lak» (telefonda probel tushib qolishi)
    return String(t || '').replace(/(^|[\s,;+])(kichkina|kichik|katta|yirik|mayda|orta|ortacha|bir|yarim|ikki)(?=(?:bo['’ʻ`‘]?l|bu['’ʻ`‘]?l)(?:a[kq]|agi)(?:cha)?(?=$|[\s,;+]))/gi, '$1$2 ');
  }
  function qtyToks(fr) { fr = glueFix(sixFix(fr)); return String(fr || '').replace(/(\d)([^\d\s.,\/%])/g, '$1 $2').replace(/([a-zA-Zа-яА-ЯёЁ'ʻ’])(\d)/g, '$1 $2').split(/\s+/).filter(Boolean); }
  /* «рис вареный 100 г», «yarimta non», «2 шт котлета», «50 gram qaymoq» → { name, qty, unit ('g100' | 'ml' | birlik | null) }. Oxiridagi YOLG'IZ son miqdor emas («sut 1,5» — yog'lilik) */
  function isWordQ(w) { return WORDS[key(w || '')] != null && !/^\d/.test(w); }
  function splitQty(fr) {
    if (/^\s*48\s*(kopeek|kopeyka|kopek|kopeyek|\u043a\u043e\u043f\u0435\u0435\u043a|\u043a\u043e\u043f\u0435\u0439\u043a\u0438)/i.test(String(fr))) return { name: String(fr).trim(), qty: null, unit: null };          // «48 копеек» — muzqaymoq BRENDI (son miqdor emas)
    var t = qtyToks(fr), qty = null, unit = null, U = function (w) { return UNITW[key(w || '')] || null; };
    if (t.length > 1 && (qtyNum(t[0]) != null || isWordQ(t[0]))) { qty = qtyNum(t[0]) != null ? qtyNum(t[0]) : WORDS[key(t[0])]; t.shift(); if (t.length > 1 && U(t[0])) unit = U(t.shift()); }          // boshida
    if (qty == null && t.length > 2 && U(t[t.length - 1]) && qtyNum(t[t.length - 2]) != null) { unit = U(t[t.length - 1]); qty = qtyNum(t[t.length - 2]); t.length -= 2; }          // oxirida
    return { name: t.join(' '), qty: qty, unit: unit };
  }
  /* bir nechta taom: «, ; + va и» bo'yicha, so'ng o'rtadagi miqdor guruhi bo'yicha. Guruh chapdagi taomga tegishli, agar chapning o'z miqdori bo'lmasa («sut 200gr | qora»); bo'lsa — o'ngdagisiga («yarimta non | 50 gram qaymoq») */
  function splitParts(text) {
    var out = [];
    splitText(text).forEach(function (part) {
      var t = qtyToks(part), cur = { w: [], qn: 0 }, i = 0, U = function (j) { return j < t.length && !!UNITW[key(t[j])]; };
      while (i < t.length) {
        var g = (qtyNum(t[i]) != null || isWordQ(t[i])) ? (U(i + 1) ? 2 : (isWordQ(t[i]) || !cur.w.length ? 1 : 0)) : 0;          // v52: qism boshidagi yolg'iz son ham miqdor («4 non 2 piyola choy»)
        if (g && cur.w.slice(cur.qn).some(function (w) { return !STOP[key(w)]; }) && i + g < t.length) {          // chapda faqat «bugun», «men» — alohida qism emas
          if (cur.qn) { out.push(cur.w.join(' ')); cur = { w: [], qn: 0 }; }
          else { out.push(cur.w.concat(t.slice(i, i + g)).join(' ')); cur = { w: [], qn: 0 }; i += g; continue; }
        }
        if (g && !cur.w.length) cur.qn = g;
        cur.w = cur.w.concat(t.slice(i, i + (g || 1))); i += g || 1;
      }
      if (cur.w.length) out.push(cur.w.join(' '));
    });
    return out.map(teaFix);
  }
  function teaFix(fr) {                                // «qora», «ko'k quruq» (choy kontekstida) → «qora choy», «ko'k choy shakarsiz»
    var t = fr.split(/\s+/), kk = t.map(function (w) { return key(w); }), tea = { qora: 1, kok: 1, yashil: 1, chernyy: 0 };
    var core = kk.filter(function (w) { return !(qtyNum(w) != null || UNITW[w] || WORDS[w] != null); });
    if (core.length && core.every(function (w) { return tea[w] || w === 'quruq'; }) && core.some(function (w) { return tea[w]; })) { t = t.map(function (w) { return key(w) === 'quruq' ? 'shakarsiz' : w; }); t.splice(t.length - (key(t[t.length - 1]) === 'shakarsiz' ? 1 : 0), 0, 'choy'); return t.join(' '); }
    if (kk.indexOf('choy') > -1 || kk.indexOf('chay') > -1) return t.map(function (w) { return key(w) === 'quruq' ? 'shakarsiz' : w; }).join(' ');
    return fr;
  }
  function splitText(text) { return String(text || '').replace(/(\d),(\d)/g, '$1\u0001$2').split(/[,;\n+]|\sva\s|\sи\s/i).map(function (x) { return x.replace(/\u0001/g, ',').trim(); }).filter(Boolean); }          // «sut 1,5» — o'nlik vergul bo'luvchi emas
  function parseFragment(fr) {                        // "2 katta somsa" → {qty:2, unit:null, name:'somsa', sz:'katta', raw:'katta somsa'}
    var tq = splitQty(fr), tail = null; if (tq.qty != null && tq.unit && qtyToks(fr).length && !(qtyNum(qtyToks(fr)[0]) != null || isWordQ(qtyToks(fr)[0]))) { tail = tq; fr = tq.name; }          // oxiridagi «100 г» / «200 мл»
    var toks = fr.replace(/(\d)([a-zA-Zа-яА-Я])/g, '$1 $2').split(/\s+/), qty = null, unit = null, name = [], sz = null, raw = [], my = null, setTail = false;
    toks.forEach(function (t, i) {
      var k = key(t), m = /^(\d+(?:[.,]\d+)?)$/.exec(t), more = i < toks.length - 1;
      if (m && qty == null) { qty = parseFloat(m[1].replace(',', '.')); return; }
      if (WORDS[k] != null && qty == null && more && !name.length) { qty = WORDS[k]; return; }       // "to'rt" va "tort" (торт) farqi: so'zdan keyin nom bo'lsagina son
      if (MYW[k] && unit == null && more) { my = MYW[k]; unit = VUNIT[my] || 'likop'; if (qty == null) qty = 1; return; }       // «laganimda osh», «kosamda mastava»
      if (UNITW[k] && unit == null && (qty != null || !name.length) && more) { unit = UNITW[k]; if (qty == null) qty = 1; return; }
      if (!more && name.length && unit == null && (UNITW[k] === 'bolak' || UNITW[k] === 'tilim') && (sz != null || (i > 0 && (WORDS[key(toks[i - 1])] != null || SZW[key(toks[i - 1])])))) { unit = UNITW[k]; if (qty == null) { var pw = i > 0 && WORDS[key(toks[i - 1])]; if (pw != null && !/^\d/.test(toks[i - 1]) && name.length > 1 && key(name[name.length - 1]) === key(toks[i - 1])) { qty = pw; name.pop(); raw.pop(); } else qty = 1; } return; }          // v100: oxirida «… kichik bo'lak», «… bir bo'lak» (taom nomidan KEYIN)
      if (!more && name.length && unit == null && UNITW[k] === 'set') setTail = true;          // v108: «sushi set», «суши сет» — oxiridagi «set»: shu taomda «set» birligi bo'lsa — 1 set (parseText hal qiladi)
      if (STOP[k]) return; raw.push(t); if (SZW[k] && sz == null && more) { sz = SZW[k]; return; } if (SLICEW[k] && unit == null && more) { unit = 'tilim'; if (qty == null) qty = 1; } name.push(t);          // v52: «4 kesim non» — 4 tilim, nom «kesim non» (oq non)
    });
    if (qty == null && unit == null && name.length >= 3) {                      // "to'y oshidan bir lagan": oxirida «son + birlik»
      var u1 = UNITW[key(name[name.length - 1])], q1 = key(name[name.length - 2]), qv = /^\d+(?:[.,]\d+)?$/.test(q1) ? parseFloat(q1.replace(',', '.')) : WORDS[q1];
      if (u1 && qv != null) { unit = u1; qty = qv; name.length -= 2; raw.length = Math.max(0, raw.length - 2); }
    }
    if (tail) { qty = tail.qty; unit = tail.unit; }
    if (unit === 'ml') unit = 'g100';          // ichimlikda 100 ml ≈ 100 g
    return { qty: qty, unit: unit, name: name.join(' '), sz: sz, raw: raw.join(' '), my: my, st: setTail };
  }
  /* ---------- oilalar (ota-taom + omillar): baza v2 ---------- */
  function aliasMap(foods) { var m = {}; foods.forEach(function (f) { if (f.al) m[f.id] = f.al.f; }); return m; }      // eski id → oila id
  function famDef(f) { return f && f.fam || null; }
  function famKey(f, sel) { var fm = f.fam; return fm.ax.map(function (a) { return (sel && sel[a.i]) || a.d; }).join('.'); }
  function famSelOf(f, vr) { var fm = f.fam, o = {}, p = String(vr || '').split('.'); fm.ax.forEach(function (a, i) { o[a.i] = p[i] && a.o.some(function (x) { return x.i === p[i]; }) ? p[i] : a.d; }); return o; }
  function famDefault(f) { return famSelOf(f, null); }
  /* ---------- v87: choy/qahvaga QO'SHIMCHA (shakar, asal, navvot, sut, limon, murabbo) — kombinatsiyalar alohida taom bo'lmasin.
   * Qiymat USDA FDC SR Legacy: shakar 169655 (1 ch.q. 4,2 g), asal 169640 (1 ch.q. 7 g), navvot ≈ shakar (1 bo'lak 5 g), sut 3,2 % 171265 (30 ml), limon 167746 (1 tilim 10 g), murabbo 169641 (1 ch.q. 7 g).
   * Yozuvda: e.ad = { sh: 0–3, as, nv, su, li, mu: 1 } — porsiya birligi (piyola/chashka…) BOSHIGA; grammda — bir marta. */
  var ADDON = { sh: { g: 4.2, k: 387, p: 0, f: 0, c: 99.98, max: 3 }, as: { g: 7, k: 304, p: 0.3, f: 0, c: 82.4 }, nv: { g: 5, k: 387, p: 0, f: 0, c: 99.98 }, su: { g: 30, k: 61, p: 3.15, f: 3.25, c: 4.8 }, li: { g: 10, k: 29, p: 1.1, f: 0.3, c: 9.32 }, mu: { g: 7, k: 278, p: 0.37, f: 0.07, c: 68.86 } };
  var ADDON_K = ['sh', 'as', 'nv', 'su', 'li', 'mu'];
  var ADDON_T = { uz: { sh: 'shakar', as: 'asal', nv: 'navvot', su: 'sut', li: 'limon', mu: 'murabbo', q: 'q.' }, ru: { sh: 'сахар', as: 'мёд', nv: 'нават', su: 'молоко', li: 'лимон', mu: 'варенье', q: 'л.' } };
  function adOk(f) {                                      // qo'shimcha qatori: issiq/sovuq choy va qahva (shishadagi tayyor ichimlik, limonad, sharbat — yo'q)
    if (!f || f.t !== 'i') return false; var s = (f.id || f.i || '') + ' ' + (f.n || '') + ' ' + (f.r || '');
    if (/limonad|лимонад|sharbat|сок|smuzi|смузи|sheyk|шейк|kompot|компот|ayron|айран|energ|энерг|gazli|газир|kola|cola|pivo|vino|aroq|konyak|kvas|квас|suv\b|вода|kefir|кефир|ichimlik suv/i.test(s)) return false;
    if ((f.u || []).some(function (u) { var k = u[0] || u.k; return /^(shisha|banka)/.test(k); })) return false;
    return /choy|чай|qahva|kofe|кофе|kapuchino|капучино|latte|латте|amerikano|американо|espresso|эспрессо|doppio|kakao|какао|matcha|матча|masala|масала|mokk|мокк|\braf\b|\bраф\b|flet|флэт|shokolad \(issiq\)|issiq shokolad|горячий шоколад|karkade|каркаде|na'matak|шиповник|moychechak|ромашк/i.test(s);
  }
  function adClean(ad) {
    if (!ad || typeof ad !== 'object') return null; var o = {}, n = 0;
    ADDON_K.forEach(function (k) { var v = Math.round(+ad[k] || 0); v = Math.max(0, Math.min(ADDON[k].max || 1, v)); if (v) { o[k] = v; n++; } });
    return n ? o : null;
  }
  function adCalc(ad, n) {                                // n — porsiya soni (piyola/chashka); grammda 1
    var a = adClean(ad), r = { g: 0, kcal: 0, p: 0, f: 0, c: 0 }; if (!a) return r; n = n > 0 ? n : 1;
    ADDON_K.forEach(function (k) { if (!a[k]) return; var d = ADDON[k], g = d.g * a[k] * n; r.g += g; r.kcal += d.k * g / 100; r.p += d.p * g / 100; r.f += d.f * g / 100; r.c += d.c * g / 100; });
    return r;
  }
  function adText(ad, lang) {                             // «2 q. shakar, sut» / «2 л. сахара, молоко»
    var a = adClean(ad); if (!a) return ''; var T = ADDON_T[lang === 'ru' ? 'ru' : 'uz'];
    return ADDON_K.filter(function (k) { return a[k]; }).map(function (k) { return k === 'sh' ? a.sh + ' ' + T.q + ' ' + (lang === 'ru' ? 'сахара' : T.sh) : T[k]; }).join(', ');
  }
  /* ---------- v87: BIR XILLIK MASLAHATI (hisob FAQAT qurilmada; serverga shaxsiy ma'lumot ketmaydi)
   * Qoida 1: oxirgi 6 kunning (bugundan oldingi) kamida 5 kunida bir xil guruh (taomning gr tegi, 1–2 ta) yozilgan va BUGUN yana shu guruhdan qo'shildi → { k: 'guruh', g, n } (n — nechanchi kun).
   * Qoida 2: oxirgi 5 kun KETMA-KET (har kuni ovqat yozilgan) oqsil maqsadining 70 % idan kam → { k: 'oqsil' }.
   * Sabzavot, meva, «boshqa» (yog', sous) — foydali/neytral: karta chiqmaydi. Ichimlik — faqat ≥ 40 kkal yozuv sanaladi (shakarsiz choy/qahva, suv — yo'q).
   * Cheklov: o'chirilgan (bx.off), haftada ko'pi bilan 1 marta (bx.last), birinchi 7 kunlik yangi foydalanuvchiga — yo'q. */
  var BX_SKIP = { sabzavot: 1, meva: 1, boshqa: 1 }, BX_DAYS = 6, BX_MIN = 5, BX_PROT_DAYS = 5, BX_PROT_K = 0.7, BX_WEEK = 7;
  function bxGr(e, grOf) { var g = grOf(e) || []; if (g.indexOf('ichimlik') >= 0 && !((+e.kcal || 0) >= 40)) return g.filter(function (x) { return x !== 'ichimlik'; }); return g; }
  function bixil(st, t, o) {                              // o: { gr: qo'shilgan taom guruhlari, grOf(e) → guruhlar, protG: oqsil maqsadi (g), now }
    if (!st || !st.setup || !st.created) return null; var bx = (st.prefs && st.prefs.bx) || {};
    if (bx.off) return null;
    var cd = new Date(st.created), born = D.ymd(cd.getFullYear(), cd.getMonth() + 1, cd.getDate());
    if (D.daysBetween(born, t) < 7) return null;
    if (bx.last && D.daysBetween(bx.last, t) < BX_WEEK) return null;
    var grOf = o.grOf, cand = (o.gr || []).filter(function (g) { return !BX_SKIP[g]; });
    for (var i = 0; i < cand.length; i++) {
      var g = cand[i], n = 0;
      for (var k = 1; k <= BX_DAYS; k++) { var x = dayOf(st, D.addDays(t, -k)); if (x && x.food && x.food.some(function (e) { return bxGr(e, grOf).indexOf(g) >= 0; })) n++; }
      if (n >= BX_MIN) return { k: 'guruh', g: g, n: n + 1 };
    }
    if (o.protG > 0) {
      var low = 0;
      for (var j = 1; j <= BX_PROT_DAYS; j++) { var y = dayOf(st, D.addDays(t, -j)); if (!y || !y.food || !y.food.length) break; var p = sumEntries(y.food).p; if (p >= o.protG * BX_PROT_K) break; low++; }
      if (low >= BX_PROT_DAYS) return { k: 'oqsil', g: 'oqsil', n: low };
    }
    return null;
  }
  /* ---------- v88: OVQAT ESLATMALARI (sof mantiq; Android — lokal bildirishnoma, veb — tools/push-yubor.js --eslatma xuddi shu qoidalar bilan)
   * prefs.rem = { on, m: { b|l|s|d: { on, t (daqiqa, 0–1439) } }, sp: 1 — siyrak (faqat kechki), log: { 'YYYY-MM-DD': { s: yuborilgan soni, c: 1 — bosilgan } }, ask, … }
   * Qoidalar: shu ovqat yozilgan bo'lsa — eslatma yo'q; kechki eslatma o'tkazib yuborilgan ovqatni eslatadi; kuniga ≤ 3 ta;
   *           3 kun ketma-ket birorta ham bosilmasa — siyrak (kuniga 1 ta, kechki). */
  var REM_MEALS = ['b', 'l', 's', 'd'], REM_DEF = { b: 510, l: 810, s: 990, d: 1170 }, REM_MAX = 3, REM_SPARSE = 3, REM_PRI = ['d', 'b', 'l', 's'];
  function remCfg(r) {
    r = r && typeof r === 'object' ? r : {}; var m = {};
    REM_MEALS.forEach(function (k) { var x = (r.m && r.m[k]) || {}, t = Math.round(+x.t); m[k] = { on: x.on != null ? !!x.on : k !== 's', t: t >= 0 && t < 1440 ? t : REM_DEF[k] }; });
    return { on: !!r.on, m: m, sparse: !!r.sp };
  }
  function remLogged(st, d, meal) { var x = dayOf(st, d); return !!(x && x.food && x.food.some(function (e) { return e.meal === meal; })); }
  function remMiss(st, d, cfg) { var miss = null; ['b', 'l', 's'].forEach(function (k) { if (cfg.m[k].on && !remLogged(st, d, k)) miss = k; }); return miss; }          // oxirgi o'tkazib yuborilgan (kechki eslatmada)
  function remDay(st, d, cfg, nowMin, isToday) {      // → [{ meal, min, kind: 'm' (shu ovqat) | 'x' (o'tkazib yuborilgan), miss }] — vaqt bo'yicha
    if (!cfg.on) return []; var on = REM_MEALS.filter(function (k) { return cfg.m[k].on; });
    if (cfg.sparse) { var ev = cfg.m.d.on ? 'd' : on.slice().sort(function (a, b) { return cfg.m[b].t - cfg.m[a].t; })[0]; on = ev ? [ev] : []; }
    on = REM_PRI.filter(function (k) { return on.indexOf(k) >= 0; }).slice(0, REM_MAX);          // kuniga ≤ 3: kechki va asosiy ovqatlar ustun, tamaddi oxirida
    var out = [];
    on.forEach(function (k) {
      var it = { meal: k, min: cfg.m[k].t, kind: 'm', miss: null };
      if (isToday) {
        if (it.min <= nowMin) return;
        if (k === 'd' || cfg.sparse) { var ms = remMiss(st, d, cfg); if (ms) { it.kind = 'x'; it.miss = ms; } else if (remLogged(st, d, k)) return; }
        else if (remLogged(st, d, k)) return;
      }
      out.push(it);
    });
    return out.sort(function (a, b) { return a.min - b.min; });
  }
  function remPlan(st, cfg, now, days) {             // keyingi n kun (bugun ham) uchun aniq vaqtlar (qurilma vaqt mintaqasi)
    var t0 = new Date(now), today = D.ymd(t0.getFullYear(), t0.getMonth() + 1, t0.getDate()), nowMin = t0.getHours() * 60 + t0.getMinutes(), out = [];
    for (var i = 0; i < (days || 7); i++) {
      var d = D.addDays(today, i), p = D.parse(d);
      remDay(st, d, cfg, nowMin, i === 0).forEach(function (it, j) { out.push({ date: d, meal: it.meal, kind: it.kind, miss: it.miss, at: new Date(p.y, p.m - 1, p.d, Math.floor(it.min / 60), it.min % 60, 0, 0).getTime(), n: D.daysBetween('2024-01-01', d) + j }); });
    }
    return out;
  }
  function remSparseDue(log, today) {                 // oldingi 3 kunning har birida eslatma yuborilgan va birortasi bosilmagan
    log = log || {}; for (var i = 1; i <= REM_SPARSE; i++) { var x = log[D.addDays(today, -i)]; if (!x || !(x.s > 0) || x.c) return false; } return true;
  }
  function remText(tx, lang, it, uslub, ism) {          // v97: ism — maslahatchi ismi (sarlavha: «Lola · KalkiFit»)             // tx — data/eslatmalar.json; → { t, b }; v95: uslub 'hazil' — tx.matn_hazil (Lola maslahatchisi uslubi)
    var L = lang === 'ru' ? 'ru' : 'uz', M = uslub === 'hazil' && tx.matn_hazil && tx.matn_hazil[L] ? tx.matn_hazil : tx.matn, list = M[L][it.kind === 'x' ? 'x' : it.meal], b = list[Math.abs(it.n || 0) % list.length]; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    if (it.kind === 'x') { var nm = tx.ovqat[L][it.miss] || ''; b = b.replace('{m}', nm).replace('{M}', nm.charAt(0).toUpperCase() + nm.slice(1)); }
    return { t: ism ? String(ism).slice(0, 16) + ' · ' + tx.sarlavha[L] : tx.sarlavha[L], b: b };
  }
  function famVariant(f, sel, sz) {                      // oila + tanlov → oddiy taom ko'rinishi (k,p,f,c,u,e) — mavjud kod (portion/unitGrams) shu bilan ishlaydi
    var fm = f.fam; if (!fm) return f; var vr = famKey(f, sel), g = fm.g[vr] || fm.g[famKey(f, null)], o = {}, k;
    for (k in f) o[k] = f[k];
    o.k = g.k; o.p = g.p; o.f = g.f; o.c = g.c; o.e = g.x ? 1 : 0; o.x = o.e; o.rc = g.rc || null; o.vr = vr; o.us = g.us || null;          // v107: us — tayyorlash usuli bo'yicha hisoblangan (langar usuli)
    o.fb = g.fb !== undefined ? g.fb : (f.fb == null ? null : f.fb);          // v102: kletchatka (kombinatsiyaga xos; null — noma'lum)
    var uo = fm.uv && fm.uv[vr], u = f.u.map(function (x) { return [x[0], uo && uo[x[0]] != null ? uo[x[0]] : x[1]]; });
    if (uo) Object.keys(uo).forEach(function (kk) { if (!u.some(function (x) { return x[0] === kk; })) u.splice(u.length - 1, 0, [kk, uo[kk]]); });
    if (fm.sz) { var so = fm.sz.o.filter(function (x) { return x.i === (sz || fm.sz.d); })[0] || fm.sz.o[0]; u = u.map(function (x) { return x[0] === fm.sz.u ? [x[0], Math.round(x[1] * so.m)] : x; }); o.sz = so.i; }
    o.u = u; o.b = (f.b || []).map(function (b) { var q = {}, kk; for (kk in b) q[kk] = b[kk]; var m = u.filter(function (x) { return x[0] === b.k; })[0]; if (m) q.g = m[1]; return q; });
    var bd = o.b.filter(function (b) { return b.d; })[0], g0 = bd && (f.u.filter(function (x) { return x[0] === bd.k; })[0] || [])[1];          // v107: variant standart birlikni juda kichraytirsa («fri»: dona = 1 tayoqcha, 5 g) — standart shu variantning odatiy porsiyasi
    if (uo && bd && g0 && uo[bd.k] != null && uo[bd.k] < g0 * 0.2) { var alt = Object.keys(uo).filter(function (kk) { return kk !== bd.k && uo[kk] >= g0 * 0.5; })[0];
      if (alt) { o.b = o.b.map(function (b) { var q = {}, kk; for (kk in b) if (kk !== 'd') q[kk] = b[kk]; return q; }); var ex = o.b.filter(function (b) { return b.k === alt; })[0]; if (ex) ex.d = 1; else o.b.unshift({ k: alt, g: uo[alt], d: 1, s: bd.s }); } }
    return o;
  }
  /* ---- v102: KLETCHATKA. Taom: fb (g/100 g) yoki null (noma'lum — 0 emas). Me'yor: 14 g / 1000 kkal (maqsad kaloriyasidan), kamida 25 g.
     Yozuv kletchatkasi saqlanmaydi — taomdan hisoblanadi (fid + vr + gramm): eski yozuvlar ham ko'rinadi. look(fid, vr) → taom (oila varianti bilan) | null. */
  function tefBonus(p) { return Math.round(Math.max(0, num(p)) * 4 * (0.25 - 0.10)); }          // v102: oqsilning termik effekti (25 %) — formuladagi o'rtacha (10 %) dan ortig'i, faqat MA'LUMOT (Qoldi'ga qo'shilmaydi)
  function fiberGoal(kcal) { return Math.max(25, Math.round(14 * Math.max(0, num(kcal)) / 1000)); }
  function fiberOf(e, look) { var f = e && e.fid && look ? look(e.fid, e.vr) : null; if (!f || f.fb == null || !(num(e.g) > 0)) return null; return num(f.fb) * num(e.g) / 100; }
  function fiberDay(list, look) { var g = 0, unk = 0, n = 0; (list || []).forEach(function (e) { n++; var v = fiberOf(e, look); if (v == null) unk++; else g += v; }); return { g: Math.round(g * 10) / 10, unk: unk, n: n }; }
  function famLabel(f, vr, sz, lang) {                   // "qovoq, o'rta" — yozuv/qatorda ko'rsatiladigan omillar (faqat kkal'ga ta'sir qiladiganlar + o'lcham)
    var fm = f.fam, p = String(vr || '').split('.'), out = [];
    fm.ax.forEach(function (a, i) { if (!a.s) return; var o = a.o.filter(function (x) { return x.i === (p[i] || a.d); })[0]; if (o) out.push(lang === 'ru' ? (o.lr || o.r) : (o.l || o.n)); });          // v107: usul — qisqa yorliq («aerogril»)
    if (fm.sz && sz) { var so = fm.sz.o.filter(function (x) { return x.i === sz; })[0]; if (so && sz !== fm.sz.d) out.push(lang === 'ru' ? so.r : so.n); }
    return out.join(', ');
  }
  function famPick(f, q, exact) {                        // sinonim bo'yicha qidirilsa: oldindan tanlangan omillar (eng uzun mos kelgan) yoki null; exact — faqat AYNAN mos sinonim («tvorog 1» → 1%)
    var fm = f.fam; if (!fm || !fm.sy) return null; var qk = key(q).split(' ').filter(function (w) { return !STOP[w]; }).join(' '); if (!qk) return null;
    var best = null, bl = 0, qt = qk.split(' ');
    fm.sy.forEach(function (sy) {
      var st = key(sy.q).split(' ').filter(function (w) { return !STOP[w]; }), sk = st.join(' '), score = 0;
      if (sk === qk) score = 1000 + sk.length; else if (/\d$/.test(qk) && /\d$/.test(sk) && sk !== qk) score = 0; else if (qk.indexOf(sk) === 0 || (sk.indexOf(qk) === 0 && qk.length >= sk.length * 0.7)) score = 500 + Math.min(sk.length, qk.length);
      else if (st.length > 1 && st.every(function (w) { return qt.indexOf(w) > -1; })) score = 300 + sk.length;
      if (!score && st.length > 1 && st.every(function (w) { return qt.some(function (x) { return x === w || (w.length >= 5 && x.length >= 4 && osa(x, w, 1) <= 1); }); })) score = 200 + sk.length;
      if (score > bl) { bl = score; best = sy; }
    });
    return best && (!exact || bl >= 1000) ? best.p : null;
  }
  /* ---- v107: TAYYORLASH USULI. Lug'at (usul → sinonimlar) data/ovqatlar.json «us» dan: setUsul(). usulQ(matn) → { q: usul so'zisiz matn, u: usul | null };
     usulPick(taom, u) → { o'q: variant } (taom oilasida shu usul bo'lsa) | null. Qidiruv, matn/ovoz va AI natijasi shu orqali usulni tanlaydi («tovuq kotlet aerogril»). ---- */
  var USUL = null, USUL_L = null;
  function setUsul(d) { USUL = d && typeof d === 'object' ? d : null; USUL_L = null; }
  function usulList() {
    if (USUL_L || !USUL) return USUL_L || [];
    var l = []; Object.keys(USUL).forEach(function (u) { var d = USUL[u]; [d.n, d.r, d.l, d.lr].concat(d.sy || []).forEach(function (x) { var k = x ? key(x) : ''; if (k) l.push([k, u]); }); });
    l.sort(function (a, b) { return b[0].length - a[0].length; }); USUL_L = l; return l;
  }
  function usulQ(q) {
    var t = ' ' + key(q || '') + ' ', l = usulList();
    for (var i = 0; i < l.length; i++) { var w = ' ' + l[i][0] + ' ', j = t.indexOf(w); if (j < 0) continue; var rest = (t.slice(0, j) + ' ' + t.slice(j + w.length)).replace(/\s+/g, ' ').trim(); if (!rest) return { q: q, u: null }; return { q: rest, u: l[i][1] }; }
    return { q: q, u: null };
  }
  function usulPick(f, u) { var fm = f && f.fam; if (!fm || !u) return null; for (var i = 0; i < fm.ax.length; i++) { var a = fm.ax[i]; if (!a.m) continue; var o = a.o.filter(function (x) { return x.u === u; })[0]; if (o) { var r = {}; r[a.i] = o.i; return r; } } return null; }
  function exactName(f, q) { var k = key(q), strip = function (x) { return key(String(x).replace(/\([^)]*\)/g, ' ')); }; return [f.n, f.r].concat(f.a || []).some(function (x) { return x && (key(x) === k || strip(x) === k); }); }
  function usulAx(f) { var fm = f && f.fam; if (!fm) return null; for (var i = 0; i < fm.ax.length; i++) if (fm.ax[i].m) return fm.ax[i]; return null; }
  function unitGrams(food, unit) { for (var i = 0; i < food.u.length; i++) if (food.u[i][0] === unit) return food.u[i][1]; return null; }
  var CASE_SUF = /(ning|dan|ni|ga|da|ni|lari|ларни|ов|а|у|ы|и|ой|ом|е)$/;
  function bestHit(foods, name, o) {
    var h = search(foods, name, { limit: 1, recents: o && o.recents, favs: o && o.favs, freq: o && o.freq, ph: 'exact' })[0]; if (h) return h;
    var st = name.split(/\s+/).map(function (w) { return w.length > 4 ? w.replace(CASE_SUF, '') : w; }).join(' ');      // "osh-dan", "плов-а": kelishik/падеж qo'shimchasi
    return st !== name ? search(foods, st, { limit: 1, recents: o && o.recents, favs: o && o.favs, freq: o && o.freq, ph: 'exact' })[0] : null;
  }
  /* v55: matn/ovozdan mashg'ulot: «30 daqiqa futbol o'ynadim», «bir soat zal», «пробежка 20 минут». Kkal — formula (S.exNet), AI emas */
  var EXW = {}; [['yugurish', 'yugurish yugurdim yuguraman yugurib jogging jog run running бег бегал бегала побегал пробежка пробежал'], ['zal', 'zal zalda trenajor trenajyor kuch shtanga качалка зал зале залe тренажер тренажёр тренажерный силовая штанга'],
    ['velosiped', 'velosiped velosipedda velo велосипед велосипеде вело'], ['futbol', 'futbol futbolga futbolda футбол футбола мини-футбол'], ['suzish', 'suzish suzdim suzdik basseyn basseynda плавание плавал плавала бассейн бассейне'],
    ['uyda', 'zaryadka fitnes fitness mashq mashqlar зарядка фитнес отжимания приседания'], ['raqs', 'raqs raqsga raqsga tushdim zumba танцы танцевал танцевала зумба'], ['yoga', 'yoga chozilish йога растяжка'],
    ['kurash', 'kurash boks karate dzyudo judo kikboksing бокс борьба карате дзюдо кикбоксинг'], ['voleybol', 'voleybol basketbol волейбол баскетбол'], ['ogir', 'bogda qurilish ogir ish огород стройка ремонт'], ['boshqa', 'sport trenirovka тренировка спорт']].forEach(function (r) { r[1].split(' ').forEach(function (w) { EXW[key(w)] = r[0]; }); });
  function parseEx(fr) {
    var k = key(fr), ws = k.split(' '), t = null, i;
    for (i = 0; i < ws.length; i++) { var c = EXW[ws[i]] || (i < ws.length - 1 ? EXW[ws[i] + ' ' + ws[i + 1]] : null); if (c && (!t || t === 'boshqa')) t = c; }          // aniq tur «sport/тренировка» dan ustun
    if (!t) return null;
    var m = /(\d+(?:[.,]\d+)?)\s*(daqiqa|daq|min|minut|minuta|minutlik|мин|минут|минуты|минута)/i.exec(fr), h = /(\d+(?:[.,]\d+)?)\s*(soat|час|часа|часов)/i.exec(fr), min = null;
    if (m) min = parseFloat(m[1].replace(',', '.')); else if (h) min = parseFloat(h[1].replace(',', '.')) * 60; else if (/yarim soat|полчаса/i.test(fr)) min = 30; else if (/bir soat|(^|\s)час(\s|$)/i.test(fr)) min = 60;
    var lv = /yengil|sekin|легк|медлен/i.test(fr) ? 0 : (/qattiq|tez|og'?ir|kuchli|интенсив|тяжел|быстр/i.test(fr) ? 2 : 1);
    return { t: t, min: min ? Math.max(1, Math.min(600, Math.round(min))) : 30, lv: lv, guess: !min };
  }
  /* v74: vergulsiz ko'p taomli yozuv («tuxum grechka guruch non», «qatiq zig'ir»): chapdan eng uzun (≤3 so'z) taom bo'lagi topiladi; topilmagan so'zlar bitta bo'lak bo'lib qoladi.
   * Natija vergul bilan ajratilgan matn (parseText/AI uchun) — kamida bitta bo'lak topilgan va ≥ 2 bo'lak bo'lsagina; aks holda matn o'zgarmaydi. */
  function respace(text, foods, o) {
    var out = [], changed = false;
    splitParts(text).forEach(function (fr) {
      var ok = function (t) { try { var r = parseText(t, foods, o || {}); return r.items.length > 0 && !r.missing.length; } catch (e) { return false; } };
      var w = qtyToks(fr), isQ = function (t) { return qtyNum(t) != null || isWordQ(t) || !!UNITW[key(t)] || !!STOP[key(t)]; };
      if (w.length < 2 || ok(fr)) { out.push(fr); return; }
      var parts = [], bad = [], pend = [], i = 0, hit = 0;
      var flush = function () { if (bad.length) { parts.push(bad.join(' ')); bad = []; } };
      while (i < w.length) {
        if (isQ(w[i]) && i < w.length - 1) { pend.push(w[i]); i++; continue; }
        var got = 0;
        for (var len = Math.min(3, w.length - i); len >= 1 && !got; len--) { var span = pend.concat(w.slice(i, i + len)).join(' '); if (ok(span)) { if (bad.length) { parts.push(bad.concat(span).join(' ')); bad = []; } else { parts.push(span); hit++; } pend = []; i += len; got = 1; }          /* topilmagan so'z topilgan taomdan OLDIN bo'lsa — sifat («napoleon keki»): butun ibora topilmagan bo'lib qoladi (AI baholaydi) */ }
        if (!got) { bad = bad.concat(pend, [w[i]]); pend = []; i++; }
      }
      bad = bad.concat(pend); flush();
      if (hit && parts.length >= 2) { out = out.concat(parts); changed = true; } else out.push(fr);
    });
    return changed ? out.join(', ') : String(text || '');
  }
  function parseText(text, foods, o) {                // lokal tahlil: topilganlar va topilmaganlar (oila: omillar sinonimdan, o'lcham so'zdan)
    var items = [], miss = [], exs = [];
    var frs = []; splitParts(text).forEach(function (fr) {
      var ex = parseEx(fr); if (ex && !(parseFragment(fr).name && bestHit(foods, parseFragment(fr).name, o) && !/\d\s*(daqiqa|daq|min|minut|мин|минут|soat|час)/i.test(fr))) { ex.text = fr; exs.push(ex); return; }          // v55: mashg'ulot (ovqat emas)          // «non bilan choy», «чай с сахаром»: butun nom topilmasa — «bilan / с» bo'yicha bo'linadi
      var m = /^(.+?)\s+(?:bilan|с|со)\s+(.+)$/i.exec(fr), p0 = parseFragment(fr);
      if (m && !(p0.name && bestHit(foods, p0.name, o))) { var a1 = parseFragment(m[1]), b1 = parseFragment(m[2]); if (a1.name && b1.name && bestHit(foods, a1.name, o) && bestHit(foods, b1.name, o)) { frs.push(m[1], m[2]); return; } }
      frs.push(fr);
    });
    frs.forEach(function (fr) {
      var p = parseFragment(fr); if (!p.name) { miss.push(fr); return; }
      if (p.qty != null && !p.unit && /^\D\S*(?:\s+\D\S*)*\s+\d+(?:[.,]\d+)?\s*%?$/.test(fr.trim())) {          // v100: «tvorog 1», «kefir 2.5», «сметана 15» — oxiridagi yolg'iz son yog'lilik (oilada aynan sinonim bo'lsa), miqdor emas
        var fp0 = fr.trim().replace(/\s*%$/, ''), h0 = bestHit(foods, fp0.replace(/\s+\d+(?:[.,]\d+)?$/, ''), o); if (h0 && h0.fam && famPick(h0, fp0, true)) p = { qty: null, unit: null, name: fp0, sz: null, raw: fp0, my: null };
      }
      var um = USUL ? usulQ(p.name) : null, umHit = null;          // v107: «tovuq kotlet aerogril» — usul so'zisiz qidiriladi, oilada shu usul bo'lsa tanlanadi
      if (um && um.u) { var hU = bestHit(foods, um.q, o), hO = bestHit(foods, p.name, o); if (hU && !usulPick(hU, um.u)) hU = search(foods, um.q, { limit: 6, ph: 'exact' }).filter(function (f) { return usulPick(f, um.u); })[0] || hU;
        if (hU && usulPick(hU, um.u) && !(hO && hO !== hU && !hO.fam && exactName(hO, p.name))) umHit = hU; }          // iboraga AYNAN mos alohida taom (nomi/sinonimi, masalan «Qovurilgan sazan») — o'sha qoladi
      var hit = umHit || bestHit(foods, p.name, o), szid = p.sz;
      if (p.st && p.unit == null) { var hs = bestHit(foods, p.name.replace(/\s+\S+$/, ''), o); if (hs && !hs.fam && hs.u.some(function (u) { return u[0] === 'set'; })) { hit = hs; p = Object.assign({}, p, { unit: 'set', qty: p.qty == null ? 1 : p.qty, name: p.name.replace(/\s+\S+$/, '') }); } }          // v108: «sushi set» → sushi, 1 set (faqat «set» birligi bor taomda)
      if (hit && p.sz && !(hit.fam && hit.fam.sz)) { var h2 = bestHit(foods, p.raw, o); if (h2) { hit = h2; szid = null; } }      // "katta burger" — o'lcham omili yo'q, sinonim bo'lishi mumkin
      if (!hit) { var fr2 = fr.replace(/\s+\d+(?:[.,]\d+)?(?:\s+\S+)?$/, ''); if (fr2 !== fr && /\d/.test(fr2)) { var p2 = parseFragment(fr2), h2b = p2.name && bestHit(foods, p2.name, o); if (h2b) { p = p2; hit = h2b; fr = fr2; } } }          // v52: oxiridagi to'liq yozilmagan «… 2 piyola» (keyingi taom hali yozilmagan)
      if (!hit) { miss.push(fr); return; }
      var fam = null, food = hit, sel = null, qn = p.name;
      if (hit.fam) { fam = hit; sel = famDefault(hit); var pk = famPick(hit, p.sz && !hit.fam.sz ? p.raw : p.name) || famPick(hit, p.raw) || famPick(hit, p.name); if (pk) Object.keys(pk).forEach(function (a) { sel[a] = pk[a]; }); if (umHit === hit) { var up = usulPick(hit, um.u); Object.keys(up).forEach(function (a) { if (!(pk && pk[a])) sel[a] = up[a]; }); } if (!hit.fam.sz) szid = null; food = famVariant(hit, sel, szid); }
      if (fam && p.unit && p.unit !== 'g100' && unitGrams(food, p.unit) == null && fam.fam.uv) {          // v52: so'ralgan birlik shu variantda yo'q («2 tilim non» → obi non emas, tilimli variant)
        var vk2 = Object.keys(fam.fam.uv).filter(function (k) { return fam.fam.uv[k] && fam.fam.uv[k][p.unit] != null; })[0];
        if (vk2) { sel = famSelOf(fam, vk2); food = famVariant(fam, sel, szid); }
      }
      if (!fam && (p.sz === 'kichik' || p.sz === 'katta') && (p.unit == null || p.unit === 'dona')) { var zu = p.sz === 'kichik' ? 'dona_s' : 'dona_l'; if (unitGrams(food, zu) != null) p = Object.assign({}, p, { unit: zu }); }          // v108: «katta beze», «2 kichik qurt» — kichik/katta dona (dona_s/dona_l)
      var qty = p.qty > 0 ? p.qty : 1, u = p.unit, g;
      if (u === 'g100' && p.qty > 0) { g = p.qty; qty = p.qty; }                // "200 g tovuq"
      else { var bMiss = u === 'bolak' && unitGrams(food, 'bolak') == null; if (!u || unitGrams(food, u) == null) u = (food.b && food.b.filter(function (b) { return b.d; })[0] || { k: food.u[0][0] }).k; if (unitGrams(food, u) == null) u = food.u[0][0];
        if (bMiss && u !== 'g100') qty = qty * (p.sz === 'kichik' ? 0.3 : (p.sz === 'katta' ? 0.7 : 0.5));          // v100: «bir bo'lak tuxum» — bo'lak birligi yo'q taomda: asosiy birlikning bir qismi (kichik 0,3 · odatiy 0,5 · katta 0,7)
        g = unitGrams(food, u) * qty; if (u === 'g100') { g = qty * 100; } }
      var vk = fam ? fam.fam.id : hit.id, vs = o && o.vessels ? o.vessels.filter(function (v) { return v.fam[vk] > 0; }) : [];
      if (vs.length && u !== 'g100') {                                         // foydalanuvchining o'z idishi (shu oila uchun): «laganimda», «bir lagan osh», «2 osh»
        var want = p.my ? [p.my] : (u === 'kosa' ? ['kosa'] : (u === 'likop' ? ['lagan', 'likopcha'] : (u === 'piyola' ? ['piyola'] : null))), pickV = null;
        if (want) want.forEach(function (kd) { if (!pickV) pickV = vs.filter(function (v) { return v.kind === kd; })[0]; }); else if (!p.unit) pickV = vs[0];
        if (pickV) { u = 'v:' + pickV.id; g = pickV.fam[vk] * qty; }
      }
      var it = { text: fr, fid: hit.id, food: food, unit: u, qty: qty, g: g, est: !!food.e }; if (!(p.qty > 0) && !p.unit && u.indexOf('v:') !== 0) it.nq = true;          // v68: miqdor aytilmagan («non») — «Qancha edi?»
      if (u.indexOf('v:') === 0) { it.vfill = 'tola'; it.vessel = u; }
      if (fam) { it.fam = fam; it.sel = sel; it.szid = fam.fam.sz ? (szid || fam.fam.sz.d) : null; it.vr = food.vr; it.sz = fam.fam.sz ? it.szid : null; }
      items.push(it);
    });
    return { items: items, missing: miss, ex: exs };
  }

  /* ---------- suv hisobi: qo'lda stakanlar + ichimlik/suyuq taomlar (data/suv-ulush.json: id → 0…1) ----------
     Ichimlik/suyuq taom ml'i × ulush HISOBLANADI (saqlanmaydi): yozuv o'chirilsa/porsiya o'zgarsa suv ham o'zi o'zgaradi. Yangi qoida faqat st.prefs.suvFrom (bugundan) kunlar uchun — eski kunlar o'zgarmaydi.
     Yozuvning taomi: e.fid (baza) yoki e.sfid (rasm/AI/retsept yozuvi nomi bo'yicha topilgan baza taomi; ilova saqlaydi). ml ≈ g (suyuqlik zichligi ≈ 1). */
  var SUV = {};
  function setSuv(j) { SUV = (j && j.ulush) || {}; }
  function suvShare(e) { var v = SUV[(e && (e.fid || e.sfid)) || '']; return typeof v === 'number' ? v : 0; }
  function waterInfo(st, d) {
    var x = dayOf(st, d), manual = x && x.water > 0 ? x.water * GLASS_ML : 0, from = st && st.prefs && st.prefs.suvFrom, items = [], drink = 0;
    if (x && from && d >= from) x.food.forEach(function (e) { var sh = suvShare(e); if (sh > 0 && e.g > 0) { var ml = Math.round(e.g * sh); items.push({ e: e, ml: ml, share: sh }); drink += ml; } });
    var ml = manual + drink; return { manual: manual, drink: drink, ml: ml, glasses: Math.floor(ml / GLASS_ML + 1e-9), items: items };
  }


  /* ================= v70: QURILMALARNI BIRLASHTIRISH (yozuv darajasida; hech bir yozuv yo'qolmaydi) =================
     Har ovqat yozuvida: u (barqaror id, qurilmalar o'rtasida bir xil), m (oxirgi o'zgarish vaqti), h (mazmun xeshi). O'chirilgan yozuv — st.tomb[u] = o'chirilgan vaqt.
     stamp(st, now) — har saqlashda (kalkifit-app.js save): yangi yozuvga u/m beradi, o'zgarganda m ni yangilaydi, yo'qolganini (o'chirilganini) tomb ga yozadi, st.upd ni yangilaydi.
     mergeStates(L, R) — ikki holatni birlashtiradi: kunlar bo'yicha yozuvlar birlashmasi (bir yozuvning ikki nusxasi — m katta bo'lgani; tomb > m bo'lsa — o'chirilgan), suv/qadam — kattasi,
     profil/sozlamalar — upd yangisidan, vazn/o'z taomlari/shablon/idishlar — birlashma. Natija: yangi holat (L o'zgarmaydi). */
  function cleanTomb(t) { var o = {}; if (t && typeof t === 'object' && !Array.isArray(t)) Object.keys(t).slice(0, 5000).forEach(function (k) { var v = Math.round(num(t[k])); if (v > 0 && String(k).length <= 40) o[k] = v; }); return o; }
  function hash36(str) { var h = 0x811c9dc5; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
  function entryFp(e) { return [e.fid || '', e.name || '', e.meal || '', e.unit || '', e.qty, e.g, e.kcal, e.p, e.f, e.c, e.ts || 0, e.pt || '', e.vr || '', e.est ? 1 : 0, e.aq ? 1 : 0].join('|'); }
  var TOMB_KEEP = 120 * 86400000, stampSt = null, stampLive = null;
  function stamp(st, now) {
    now = now || Date.now(); if (!st || !st.days) return false;
    if (!st.tomb) st.tomb = {}; var live = {}, changed = false, prev = stampSt === st ? stampLive : null;
    Object.keys(st.days).forEach(function (d) {
      var seen = {}; (st.days[d].food || []).forEach(function (e) {
        var h = hash36(entryFp(e));
        if (!e.u) { var fp = h + '@' + d; seen[fp] = (seen[fp] || 0) + 1; e.u = 'L' + hash36(fp) + (seen[fp] > 1 ? '.' + seen[fp] : ''); e.m = e.m || 0; e.h = h; changed = changed || !prev; }     // eski yozuv: mazmun+sanadan barqaror id (ikki qurilmada bir xil), m = 0 (eng eski)
        else if (e.h !== h) { e.h = h; e.m = now; changed = true; }
        if (!e.m && prev && !prev[e.u]) { e.m = now; changed = true; }             // yangi yozuv
        live[e.u] = 1;
      });
    });
    if (prev) { Object.keys(prev).forEach(function (u) { if (!live[u] && !st.tomb[u]) { st.tomb[u] = now; changed = true; } }); }
    Object.keys(st.days).forEach(function (d) { (st.days[d].food || []).forEach(function (e) { if (st.tomb[e.u] && st.tomb[e.u] <= (e.m || 0)) delete st.tomb[e.u]; }); });           // qayta tiklangan (undo) — o'chirish bekor
    Object.keys(st.tomb).forEach(function (u) { if (now - st.tomb[u] > TOMB_KEEP) delete st.tomb[u]; });
    var gh = hash36(JSON.stringify(st, function (k, v) { return k === 'upd' || k === 'gh' ? undefined : v; }));
    if (st.gh !== gh) { st.gh = gh; if (prev || !st.upd) st.upd = now; changed = true; }
    stampSt = st; stampLive = live; return changed;
  }
  function stampReset() { stampSt = null; stampLive = null; }
  function jclone(x) { return JSON.parse(JSON.stringify(x)); }
  function mergeStates(L, R) {
    if (!R || !R.days) return L; if (!L || !L.days) return R;
    var l = jclone(L), r = jclone(R); stamp(l, 0 || (L.upd || 1)); stamp(r, R.upd || 1); stampReset();
    var newer = (r.upd || 0) > (l.upd || 0) ? r : l, older = newer === r ? l : r, out = jclone(newer), seq = Math.max(l.seq || 1, r.seq || 1);
    out.seq = seq; out.created = [l.created, r.created].filter(Boolean).sort()[0] || out.created; out.lastBackup = Math.max(l.lastBackup || 0, r.lastBackup || 0) || null; out.setup = true;
    if (l.trackStart && r.trackStart) out.trackStart = l.trackStart < r.trackStart ? l.trackStart : r.trackStart;
    out.upd = Math.max(l.upd || 0, r.upd || 0, 1);
    var tomb = {}; [l.tomb, r.tomb].forEach(function (t) { Object.keys(t || {}).forEach(function (u) { tomb[u] = Math.max(tomb[u] || 0, t[u]); }); });
    /* o'z taomlari: id to'qnashuvi (ikki qurilmada 'c5' har xil taom) — eskisining id si yangilanadi va yozuvlardagi fid ham */
    var cf = {}; (l.customFoods || []).forEach(function (f) { if (f && f.id) cf[f.id] = f; });
    (r.customFoods || []).forEach(function (f) {
      if (!f || !f.id) return; if (!cf[f.id]) { cf[f.id] = f; return; } if (cf[f.id].n === f.n) return;
      var nid = 'c' + (seq++), old = f.id, g = jclone(f); g.id = nid; cf[nid] = g;          // bir id — ikki xil taom: yangisiga id beriladi, yozuvlardagi fid ham
      Object.keys(r.days).forEach(function (d) { (r.days[d].food || []).forEach(function (e) { if (e.fid === old) e.fid = nid; }); });
    });
    out.customFoods = Object.keys(cf).map(function (k) { return cf[k]; });
    /* kunlar */
    var dates = {}; Object.keys(l.days).concat(Object.keys(r.days)).forEach(function (d) { dates[d] = 1; }); out.days = {}; var used = {};
    Object.keys(dates).sort().forEach(function (d) {
      var a = l.days[d] || { food: [], water: 0, steps: 0 }, b = r.days[d] || { food: [], water: 0, steps: 0 }, base = newer.days[d] || older.days[d] || a, day = jclone(base), best = {}, order = [];
      [a, b].forEach(function (x, side) { (x.food || []).forEach(function (e) { var cur = best[e.u]; if (!cur || (e.m || 0) > (cur.m || 0)) { if (!cur) order.push(e.u); best[e.u] = e; } }); });
      day.food = []; order.forEach(function (u) { var e = best[u]; if (tomb[u] && tomb[u] > (e.m || 0)) return; day.food.push(jclone(e)); });
      day.water = Math.max(a.water || 0, b.water || 0); day.steps = Math.max(a.steps || 0, b.steps || 0); if ((a.sa || 0) || (b.sa || 0)) day.sa = Math.max(a.sa || 0, b.sa || 0); if (a.sw != null || b.sw != null) { day.sw = Math.max(a.sw || 0, b.sw || 0); day.steps = Math.max(day.steps, day.sw); }          /* v98: soat qiymati — kattasi (kamaymaydi) */
      var ex = {}; (a.ex || []).concat(b.ex || []).forEach(function (e) { if (e && e.id && !ex[e.id]) ex[e.id] = e; }); var exl = Object.keys(ex).map(function (k) { return ex[k]; }); if (exl.length) day.ex = exl; else delete day.ex;
      day.food.forEach(function (e) { if (used[d + '#' + e.id]) e.id = seq++; used[d + '#' + e.id] = 1; });
      out.days[d] = day;
    });
    var ids = {}; Object.keys(out.days).forEach(function (d) { out.days[d].food.forEach(function (e) { if (ids[e.id]) e.id = seq++; ids[e.id] = 1; }); });          // id butun holatda yagona
    /* vazn: sana bo'yicha birlashma; bir sana ikkalasida — yangi tomonniki; boshqa tomon o'chirgan (tomb 'w:sana') va u eskirgan bo'lsa — tiklanmaydi */
    var wm = {}; [older, newer].forEach(function (x) { (x.weights || []).forEach(function (w) { var o = x === newer ? older : newer, t = (o.tomb || {})['w:' + w.d]; if (x !== newer && t && t > (x.upd || 0)) return; wm[w.d] = w; }); });
    out.weights = Object.keys(wm).sort().map(function (d) { return wm[d]; }); tomb = tomb;
    var wh = {}; (l.wHid || []).concat(r.wHid || []).forEach(function (w) { if (w && w.d) wh[w.d] = w; }); out.wHid = Object.keys(wh).map(function (d) { return wh[d]; });
    var rc = []; (newer.recents || []).concat(older.recents || []).forEach(function (x) { if (rc.indexOf(x) < 0) rc.push(x); }); out.recents = rc.slice(0, 12);
    var fv = []; (l.favs || []).concat(r.favs || []).forEach(function (x) { if (fv.indexOf(x) < 0) fv.push(x); }); out.favs = fv;
    var tp = {}, tpn = 1; [older, newer].forEach(function (x) { (x.tpls || []).forEach(function (t) { tp[String(t.name).toLowerCase()] = t; }); }); out.tpls = Object.keys(tp).map(function (k) { return tp[k]; }).slice(0, TPL_MAX); var tid = {}; out.tpls.forEach(function (t) { if (tid[t.id]) t.id = seq++; tid[t.id] = 1; });
    var vs = {}; [older, newer].forEach(function (x) { (x.vessels || []).forEach(function (v) { vs[(v.kind || '') + '|' + (v.name || '')] = v; }); }); out.vessels = Object.keys(vs).map(function (k) { return vs[k]; }); var vid = {}; out.vessels.forEach(function (v) { if (vid[v.id]) v.id = seq++; vid[v.id] = 1; });
    if (older.prefs && older.prefs.lola && typeof older.prefs.lola === 'object' && !(out.prefs && out.prefs.lola)) { out.prefs = out.prefs || {}; out.prefs.lola = jclone(older.prefs.lola); }          // v97: maslahatchi qiyofasi/ismi — yangisi ustun, yangida yo'q bo'lsa eskisi saqlanadi (yo'qolmaydi)
    out.seq = seq; out.tomb = tomb; stamp(out, out.upd); stampReset(); return out;
  }
  function sameState(a, b) {                          // mazmun tengligi (upd/gh/m e'tiborsiz — faqat qiymatlar); birlashtirishdan keyin ortiqcha yuborishning oldini oladi
    var strip = function (k, v) { return k === 'upd' || k === 'gh' ? undefined : v; }, plain = function (x) { var c = JSON.parse(JSON.stringify(x, strip)); if (c.tomb && !Object.keys(c.tomb).length) delete c.tomb; Object.keys(c.days || {}).forEach(function (d) { (c.days[d].food || []).forEach(function (e) { delete e.u; delete e.m; delete e.h; }); }); return c; }, sort = function (x) { if (Array.isArray(x)) return x.map(sort); if (x && typeof x === 'object') { var o = {}; Object.keys(x).sort().forEach(function (k) { o[k] = sort(x[k]); }); return o; } return x; };
    return JSON.stringify(sort(plain(a))) === JSON.stringify(sort(plain(b)));
  }
  /* yozuvlar soni (hisobot/himoya uchun): { days, food } */
  function countState(st) { var d = 0, f = 0; Object.keys((st && st.days) || {}).forEach(function (k) { var n = ((st.days[k].food) || []).length; if (n || st.days[k].steps || st.days[k].water) d++; f += n; }); return { days: d, food: f }; }

  return { VERSION: VERSION, ACT: ACT, setSuv: setSuv, suvShare: suvShare, waterInfo: waterInfo, GOAL_DELTA: GOAL_DELTA, FLOOR: FLOOR, MEALS: MEALS, LIMITS: LIMITS, KCAL_PER_KG: KCAL_PER_KG, GLASS_ML: GLASS_ML, waterGoalMl: waterGoalMl, STEP_BASE: STEP_BASE, MET_NET: MET_NET, ROUTES: ROUTES,
    bmrRaw: bmrRaw, bmi: bmi, refWeight: refWeight, protein: protein, PROT_K: PROT_K, TARTIB: TARTIB, TARTIB_DEF: TARTIB_DEF, tartibOf: tartibOf, mealSplit: mealSplit, mealBudgets: mealBudgets, MEAL_END: MEAL_END, validate: validate, restrictions: restrictions, macros: macros, water: water, plan: plan,
    strideM: strideM, distanceKm: distanceKm, stepKcal: stepKcal, stepCredit: stepCredit, stepBase: stepBase, extraSteps: extraSteps, compareKm: compareKm, dayBalance: dayBalance,
    portion: portion, sumEntries: sumEntries, mealByHour: mealByHour, emptyState: emptyState, dayOf: dayOf, ensureDay: ensureDay, dayTotals: dayTotals,
    addFood: addFood, ambOpts: ambOpts, AMB_KCAL: AMB_KCAL, OB_DEF_W: OB_DEF_W, removeFood: removeFood, restoreFood: restoreFood, setWater: setWater, setSteps: setSteps, setAutoSteps: setAutoSteps, setWatchSteps: setWatchSteps, stepSrc: stepSrc, setManualSteps: setManualSteps, manualSteps: manualSteps, toggleFav: toggleFav, addCustom: addCustom, addScanned: addScanned, normKod: normKod,
    addWeight: addWeight, removeWeight: removeWeight, avg7: avg7, weightInfo: weightInfo, weightSeries: weightSeries, currentWeight: currentWeight, goalProgress: goalProgress,
    stepsSeries: stepsSeries, stepsStats: stepsStats, stepsTotal: stepsTotal, monthSteps: monthSteps, weekdayIdx: weekdayIdx, weekSummary: weekSummary,
    dayLimit: dayLimit, dayPlan: dayPlan, REJA_MET: REJA_MET, rejaOn: rejaOn, rejaKuch: rejaKuch, rejaEx: rejaEx, cleanReja: cleanReja, PROT_KUCH: PROT_KUCH, bestStreak: bestStreak, streakWeek: streakWeek, monthSummary: monthSummary, limShift: limShift, setAe: setAe, setDev: setDev, aeBase: aeBase, devTotal: devTotal, AE_MAX: AE_MAX, STEPS_SANE: STEPS_SANE, dayBal: dayBal, dayFrac: dayFrac, parseEx: parseEx, EX: EX, EX_ORDER: EX_ORDER, exNet: exNet, walkNet: walkNet, addEx: addEx, shotKcal: shotKcal, restKcal: restKcal, exDup: exDup, exExtra: exExtra, EX_XK: EX_XK, updEx: updEx, removeEx: removeEx, restoreEx: restoreEx, planSt: planSt, jobOn: jobOn, creditOf: creditOf, LIM: LIM, dayStatus: dayStatus, isComplete: isComplete, avgDay: avgDay, goalKind: goalKind, finishDay: finishDay, trackStart: trackStart, streak: streak, monthGrid: monthGrid, minutesToBurn: minutesToBurn, recipe: recipe, saveRecipe: saveRecipe, removeCustom: removeCustom,
    migrate: migrate, fiberGoal: fiberGoal, tefBonus: tefBonus, fiberOf: fiberOf, fiberDay: fiberDay, famKey: famKey, setUsul: setUsul, usulQ: usulQ, usulPick: usulPick, usulAx: usulAx, exactName: exactName, sameState: sameState, stamp: stamp, stampReset: stampReset, mergeStates: mergeStates, countState: countState, ptSplit: ptSplit, respace: respace, kbVariants: kbVariants, exportState: exportState, importState: importState, key: key, normFoods: normFoods, buildIndex: buildIndex, freqMap: freqMap, osa: osa, search: search, fkey: fkey, foldWords: foldWords, parseText: parseText, splitQty: splitQty, splitParts: splitParts, parseFragment: parseFragment, splitText: splitText, unitGrams: unitGrams, VESSEL_MAX: VESSEL_MAX, VKINDS: VKINDS, FILL: FILL, SCALE: SCALE, VUNIT: VUNIT, vesselById: vesselById, vesselsFor: vesselsFor, addVessel: addVessel, linkVessel: linkVessel, removeVessel: removeVessel, vessGrams: vessGrams, cleanVessels: cleanVessels, aliasMap: aliasMap, famDef: famDef, famKey: famKey, famSelOf: famSelOf, famDefault: famDefault, famVariant: famVariant, famLabel: famLabel, ADDON: ADDON, ADDON_K: ADDON_K, adOk: adOk, adClean: adClean, adCalc: adCalc, adText: adText, bixil: bixil, REM_MEALS: REM_MEALS, REM_DEF: REM_DEF, remCfg: remCfg, remLogged: remLogged, remMiss: remMiss, remDay: remDay, remPlan: remPlan, remSparseDue: remSparseDue, remText: remText, BX_SKIP: BX_SKIP, famPick: famPick, TPL_MAX: TPL_MAX, cleanTpls: cleanTpls, addTemplate: addTemplate, tplById: tplById, renameTemplate: renameTemplate, removeTemplate: removeTemplate, moveTemplate: moveTemplate, tplKcal: tplKcal, yesterdayEntries: yesterdayEntries, kechagidekOk: kechagidekOk, suggestTemplate: suggestTemplate,
    dates: D, num: num };
});

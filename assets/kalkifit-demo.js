/* kalki.uz — KalkiFit TAQDIMOT rejimi: ?demo=1 (namunaviy profil + 3 haftalik ma'lumot, v123), ?demo=1&intro=1 (+ «Qanday ishlaydi?» slaydlari).
 * Haqiqiy ma'lumotga TEGMAYDI: barcha «kalki_*» kalitlari localStorage'da «kalkidemo_*» ga yo'naltiriladi (Storage.prototype orqali — Safari'da ham ishlaydi),
 * har yuklashda namuna qaytadan yoziladi (taqdimot har safar bir xil boshlanadi). /api/* so'rovlari tarmoqqa chiqmaydi (hisoblagich, push, akkaunt, AI — jim).
 * kalkifit-app.js dan OLDIN (kalkifit-core.js dan KEYIN) yuklanadi; window.KalkiDemo = { on, intro, mark }. */
(function () {
  'use strict';
  var q = {}; try { location.search.replace(/^\?/, '').split('&').forEach(function (p) { if (!p) return; var a = p.split('='); q[a[0]] = decodeURIComponent(a[1] || ''); }); } catch (e) {}
  var on = q.demo === '1', S = window.KalkiFit, API = { on: false, intro: q.intro === '1', mark: function () {} };
  window.KalkiDemo = API;
  /* ?bugun=YYYY-MM-DD — «bugun»ni almashtirish (baliq kuni va sana bilan bog'liq ko'rinishni sinash uchun): FAQAT preview/lokal yoki ?demo=1 da; production'da e'tiborsiz */
  if (S && S.dates && /^\d{4}-\d{2}-\d{2}$/.test(q.bugun || '') && (on || !/(^|\.)kalki\.uz$/.test(location.hostname))) { var fx = q.bugun; S.dates.today = function () { return fx; }; }
  /* v122: FAOLLIK NAMUNASI — ?maktub=demo&s=1…6: haftalik «aytilgan va haqiqiy» kartasining 6 senariysi (tools/test-faollik.js bilan bir xil).
     Foydalanuvchi ma'lumotiga TEGMAYDI: localStorage'ga HECH NARSA yozilmaydi (o'qish — haqiqiy kalitlardan: til, mavzu, shrift; yozish — faqat xotiraga),
     /api/* tarmoqqa chiqmaydi. Uslub (hazil/jiddiy/qattiq), maslahatchi qiyofasi va mavzu — foydalanuvchining joriy sozlamasidan. */
  if (q.maktub === 'demo' && S && window.Storage) { faollikDemo(Math.max(1, Math.min(6, parseInt(q.s, 10) || 1))); return; }
  function faollikDemo(n) {
    var SP = Storage.prototype, oGet = SP.getItem, ls = window.localStorage, mem = {}, del = {};
    var real = null; try { real = JSON.parse(oGet.call(ls, 'kalki_fit') || 'null'); } catch (e) { real = null; }
    var rp = real && real.prefs || {}, D = S.dates, today = D.today(), wd = S.weekdayIdx(today), end = wd === 6 ? today : D.addDays(D.addDays(today, -wd), -1);
    var st = S.emptyState(); st.setup = true; st.created = Date.now() - 45 * 86400000; st.trackStart = D.addDays(today, -45);
    st.prefs = { tipsDone: true, yemayK: 1, introDone: true, demo: true, jokes: false, lpTip: 1, ttAsked: 1, suvFrom: today, hwSeen: today, baliqOff: true, fc: { done: 1 }, crd: { ekran: { ok: 1 }, ilova: { ok: 1 }, akkaunt: { ok: 1 } }, fw: { x: [], d: today }, h_backup: Date.now(), h_hafta: Date.now(), h_tahlil: Date.now(), tlSeen: 1, bx: { off: 1 }, kx: today };
    ['mslMode', 'lola', 'theme'].forEach(function (k) { if (rp[k] != null) st.prefs[k] = rp[k]; });
    var P = { sex: 'm', age: 35, height: 180, weight: 90, act: 3, goal: 'lose' }, RJ = { on: 1, s: D.addDays(today, -30), d: D.addDays(today, 150), w0: 95, wg: 78, neat: 'stand', def: 550, nz: 14, ex: { t: 'kardio', n: 3, min: 45 }, cp: [{ d: D.addDays(today, -2), w: 90, exp: 90, t: 90 }], q: {} };
    var steps = function () { return 5900; }, exW = 3, hc = true;
    if (n === 2) { RJ.neat = 'sit'; RJ.ex = { t: 'kardio', n: 2, min: 45 }; steps = function () { return 8000; }; exW = 4; hc = false; }          // faollik oshgan (qo'lda qadam, kredit yo'q)
    if (n === 3) { steps = function () { return 0; }; hc = false; }          // qadam manbai yo'q — savol
    if (n === 4) steps = function (i) { return i % 7 === 1 || i % 7 === 4 ? 0 : i % 7 === 5 ? 300 : 5900; };          // telefon uyda qolgan kunlar
    if (n === 6) { P = { sex: 'f', age: 45, height: 155, weight: 60, act: 2, goal: 'lose' }; RJ.w0 = 63; RJ.wg = 54; RJ.def = 1100; RJ.cp = [{ d: D.addDays(today, -2), w: 60, exp: 60, t: 60 }]; }          // minimum chegarasi
    st.profile = Object.assign({}, P, { reja: RJ }); if (hc) st.prefs.qa = 'on';
    for (var w = 44; w >= 0; w -= 4) S.addWeight(st, D.addDays(today, -w), Math.round((P.weight + w * 0.04) * 10) / 10);
    for (var i = 0; i < 14; i++) { var d = D.addDays(end, -i), x = st.days[d] = st.days[d] || { food: [], water: 0, steps: 0 }, sv = steps(i); if (sv > 0) { x.steps = sv; if (hc) x.sa = sv; } if (i % 7 < exW) x.ex = [{ id: 'dx' + i, t: 'zal', min: 45, lv: 1, d: d }]; }
    if (n === 5) for (var j = 1; j <= 30; j++) { var dj = D.addDays(today, -j), L = S.dayPlan(st, dj).limit; S.addFood(st, dj, { fid: 'osh', meal: 'l', unit: 'porsiya', qty: 1, g: 100, kcal: Math.round(L * 0.95), p: 30, f: 20, c: 60, ts: j }); }          // adaptiv me'yor: 30 kun to'liq yozilgan
    mem.kalki_fit = JSON.stringify(st); mem.kalki_news_kalkifit = '{"shown":999,"read":999}'; mem.kalki_intro_v2 = '1'; mem.kalki_no_fc = '1';
    SP.getItem = function (k) { if (this !== ls) return oGet.call(this, k); if (del[k]) return null; return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : oGet.call(this, k); };
    var oSet = SP.setItem, oRem = SP.removeItem;
    SP.setItem = function (k, v) { if (this !== ls) return oSet.call(this, k, v); mem[k] = String(v); delete del[k]; };
    SP.removeItem = function (k) { if (this !== ls) return oRem.call(this, k); delete mem[k]; del[k] = 1; };
    SP.clear = (function (oc) { return function () { if (this !== ls) return oc.call(this); mem = {}; }; })(SP.clear);
    var oFetch = window.fetch; if (oFetch) window.fetch = function (u, o) { var url = typeof u === 'string' ? u : (u && u.url) || ''; if (/^(https?:\/\/[^/]+)?\/api\//.test(url)) return Promise.resolve(new Response(o && o.method && o.method !== 'GET' ? null : '{}', { status: o && o.method && o.method !== 'GET' ? 204 : 200, headers: { 'Content-Type': 'application/json' } })); return oFetch.apply(this, arguments); };
    if (navigator.sendBeacon) try { navigator.sendBeacon = function () { return true; }; } catch (e) {}
    API.on = true; API.fk = n;
    var LB = { uz: 'Namuna', ru: 'Образец' };
    API.mark = function (lang) { var t = document.getElementById('rzTitle') || document.querySelector('#rzMain .rz-h'); if (!t || !t.parentNode) return; var b = t.parentNode.querySelector('.rz-demo'); if (!b) { b = document.createElement('span'); b.className = 'rz-demo'; t.parentNode.insertBefore(b, t.nextSibling); } b.textContent = LB[lang === 'ru' ? 'ru' : 'uz'] + ' · ' + n + '/6'; };
  }
  if (!on || !S || !window.Storage) return;
  var P = 'kalkidemo_', SP = Storage.prototype, oGet = SP.getItem, oSet = SP.setItem, oRem = SP.removeItem, oKey = SP.key;
  var map = function (k) { return typeof k === 'string' && /^kalki_/.test(k) ? P + k : k; };
  SP.getItem = function (k) { return oGet.call(this, this === window.localStorage ? map(k) : k); };
  SP.setItem = function (k, v) { return oSet.call(this, this === window.localStorage ? map(k) : k, v); };
  SP.removeItem = function (k) { return oRem.call(this, this === window.localStorage ? map(k) : k); };
  /* oldingi namunani tozalash */
  try { var ls = window.localStorage, del = []; for (var i = 0; i < ls.length; i++) { var k = oKey.call(ls, i); if (k && k.indexOf(P) === 0) del.push(k); } del.forEach(function (k) { oRem.call(ls, k); }); } catch (e) {} /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  /* v123 namuna: ayol, 32 yosh, 165 sm; 3 hafta (21 kun) ishonarli ma'lumot — ovqat (haqiqiy taomlar), qadam, suv, vazn (70,4 → ~69,3 kg),
     1 ta ortiqcha kun (to'y), 1 ta chala kun va 1 ta yozilmagan kun; bugun — nonushta va tushlik. Tahlil, vazn trendi, hafta xulosasi va yutuqlar to'la ko'rinadi.
     Bugun'dagi kun tasmasi va Tahlil'dagi hafta — bir xil kunlar (dushanba…yakshanba). */
  var D = S.dates, today = D.today(), st = S.emptyState(), ND = 21;
  st.setup = true; st.created = Date.now() - (ND + 1) * 86400000; st.trackStart = D.addDays(today, -ND); st.profile = { sex: 'f', age: 32, height: 165, weight: 70, act: 2, goal: 'slow', goalWeight: 64 };
  st.prefs = { tipsDone: true, yemayK: 1, introDone: !API.intro, demo: true, lpTip: 1, hTea: 1, hYana: 1, lolaSeen: 1 };
  /* taomlar: [id, birlik, gramm, kkal/100, oqsil, yog', uglevod] (data/ovqatlar.json qiymatlari) */
  var F = { tuxum: ['tuxum', 'dona', 50, 155, 13, 11, 1], non: ['non', 'bolak', 88, 292, 8.3, 0.8, 61.1], osh: ['osh', 'kosa', 250, 190, 5.3, 9.1, 21.3], olma: ['olma', 'dona', 180, 52, 0.3, 0.2, 14],
    manti: ['manti', 'dona', 60, 226, 9.6, 10.3, 22.7], lagmon: ['lagmon', 'kosa', 400, 118, 4.5, 6.1, 11.3], tovuq: ['tovuq-kokrak', 'porsiya', 150, 150, 29.5, 3.2, 0], grechka: ['grechka', 'kosa', 200, 92, 3.4, 0.6, 19.9],
    qatiq: ['qatiq', 'stakan', 250, 60, 3, 3.2, 4], banan: ['banan', 'dona', 120, 89, 1.1, 0.3, 23], somsa: ['somsa', 'dona', 120, 296, 9.6, 14, 31.9], kefir: ['kefir', 'stakan', 250, 53, 3, 2.5, 4], mastava: ['mastava', 'kosa', 350, 83, 2.6, 4.6, 7.7], choy: ['choy', 'piyola', 200, 1, 0, 0, 0.3] };
  var ts = 1; function add(d, meal, fk, qty) { var f = F[fk], g = f[2] * (qty || 1), r = function (x) { return Math.round(x * g / 100 * 10) / 10; }; S.addFood(st, d, { fid: f[0], meal: meal, unit: f[1], qty: qty || 1, g: g, kcal: Math.round(f[3] * g / 100), p: r(f[4]), f: r(f[5]), c: r(f[6]), ts: ts++ }); }
  var MB = [[['tuxum', 2], ['non', 1], ['choy', 1]], [['qatiq', 1], ['banan', 1]], [['tuxum', 2], ['non', 1]]], ML = [[['osh', 1]], [['lagmon', 1]], [['mastava', 1], ['non', 1]], [['manti', 4]]], MK = [[['tovuq', 1], ['grechka', 1]], [['manti', 3]], [['tovuq', 1], ['grechka', 1], ['kefir', 1]]], MN = [[['olma', 1]], [['banan', 1]], [['kefir', 1]]];
  var put = function (d, meal, set) { set.forEach(function (x) { add(d, meal, x[0], x[1]); }); };
  for (var i9 = ND; i9 >= 1; i9--) {
    var d9 = D.addDays(today, -i9), k9 = i9 === 9 ? 'toy' : i9 === 5 ? 'chala' : i9 === 13 ? 'skip' : 'ok';
    if (k9 === 'skip') continue;
    S.setSteps(st, d9, [6200, 8400, 5100, 9600, 7300, 4300, 7800][i9 % 7]); S.setWater(st, d9, 6 + i9 % 3);
    if (k9 === 'chala') { put(d9, 'b', MB[i9 % 3]); continue; }
    put(d9, 'b', MB[i9 % 3]); put(d9, 'l', ML[i9 % 4]); put(d9, 'd', MK[i9 % 3]); if (i9 % 2) put(d9, 's', MN[i9 % 3]);
    if (k9 === 'toy') { put(d9, 'd', [['osh', 2], ['somsa', 2], ['non', 1]]); }          // to'y: me'yordan ancha ko'p
  }
  st.days[today] = st.days[today] || { food: [], water: 0, steps: 0 }; put(today, 'b', MB[0]); put(today, 'l', ML[0]); S.setSteps(st, today, 3900); S.setWater(st, today, 3);
  for (var w9 = ND; w9 >= 0; w9 -= 3) S.addWeight(st, D.addDays(today, -w9), Math.round((70.4 - (ND - w9) * 0.05 + [0.2, -0.15, 0.1, -0.2, 0.15, -0.1, 0.05, 0][(w9 / 3) % 8]) * 10) / 10);
  /* v112: ?demo=1&yangi=1 (faqat taqdimot rejimida: boy namuna; oddiy foydalanuvchi uchun bayroq yo'q) — Tahlil grafiklari uchun 5 haftalik namuna (me'yorda / ko'p / kam / qisman kunlar, vazn trendi, maqsad vazn); bugun rejadan ~+320 kkal */
  if (q.yangi === '1') {
    st.created = Date.now() - 40 * 86400000; st.trackStart = D.addDays(today, -40); st.profile.goal = 'slow'; st.profile.weight = 70; st.profile.goalWeight = 65; st.weights = []; st.days = {};
    for (var wi = 39; wi >= 0; wi -= 3) S.addWeight(st, D.addDays(today, -wi), Math.round((70 - (39 - wi) * 0.05 + [0.3, -0.2, 0.1, -0.3, 0.2][wi % 5]) * 10) / 10);
    st.days[today] = { food: [], water: 0, steps: 0 };
    var PAT = ['ok', 'ok', 'hi', 'ok', 'lo', 'ok', 'ok', 'ok', 'skip', 'ok', 'hi', 'ok', 'ok', 'part', 'ok', 'ok', 'ok', 'hi', 'ok', 'ok', 'lo', 'ok', 'ok', 'ok', 'hi', 'ok', 'ok', 'kam', 'ok', 'ok', 'ok', 'ok', 'hi', 'ok'], FD = [['tuxum', 'b'], ['osh', 'l'], ['olma', 's']];
    for (var di = PAT.length; di >= 1; di--) {
      var dd = D.addDays(today, -di), kind = PAT[PAT.length - di]; if (kind === 'skip') continue;
      var L = S.dayPlan(st, dd).limit, K = Math.round(L * { ok: 1, hi: 1.22, lo: 0.82, kam: 0.5, part: 0.35 }[kind]), good = di > 14 ? di % 3 !== 0 : di % 4 === 0, parts = kind === 'part' ? [1] : [0.28, 0.42, 0.3];
      parts.forEach(function (sh, j) { var k = Math.round(K * sh), pp = good ? k * 0.3 / 4 : k * 0.12 / 4, ff = good ? k * 0.28 / 9 : k * 0.42 / 9; S.addFood(st, dd, { fid: FD[j][0], meal: FD[j][1], unit: 'porsiya', qty: 1, g: 100, kcal: k, p: Math.round(pp), f: Math.round(ff), c: Math.round((k - pp * 4 - ff * 9) / 4), ts: di * 10 + j }); }); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    }
    var K0 = S.dayPlan(st, today).limit + 320;
    [[0.3, 'b', 'tuxum'], [0.45, 'l', 'osh'], [0.25, 's', 'olma']].forEach(function (a, j) { var k = Math.round(K0 * a[0]); S.addFood(st, today, { fid: a[2], meal: a[1], unit: 'porsiya', qty: 1, g: 100, kcal: k, p: Math.round(k * 0.2 / 4), f: Math.round(k * 0.33 / 9), c: Math.round(k * 0.47 / 4), ts: 9000 + j }); }); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  }
  try { window.localStorage.setItem('kalki_fit', JSON.stringify(st)); window.localStorage.setItem('kalki_news_kalkifit', '{"shown":999,"read":999}'); } catch (e) {}
  /* tarmoq: /api/* — jim */
  var oFetch = window.fetch;
  if (oFetch) window.fetch = function (u, o) {
    var url = typeof u === 'string' ? u : (u && u.url) || '';
    if (/^(https?:\/\/[^/]+)?\/api\//.test(url)) return Promise.resolve(new Response(o && o.method && o.method !== 'GET' ? null : '{}', { status: o && o.method && o.method !== 'GET' ? 204 : 200, headers: { 'Content-Type': 'application/json' } }));
    return oFetch.apply(this, arguments);
  };
  if (navigator.sendBeacon) try { navigator.sendBeacon = function () { return true; }; } catch (e) {}
  API.on = true;
  var LBL = { uz: 'Namuna', ru: 'Образец' };
  API.mark = function (lang) {                         // sarlavha yoniga «Namuna» belgisi (har render'da, bir marta qo'shiladi)
    var t = document.getElementById('rzTitle') || document.querySelector('#rzMain .rz-h'); if (!t || !t.parentNode) return; var b = t.parentNode.querySelector('.rz-demo');          // v69+: yuqori panel yo'q — «Namuna» belgisi sahifa sarlavhasi ostida
    if (!b) { b = document.createElement('span'); b.className = 'rz-demo'; t.parentNode.insertBefore(b, t.nextSibling); } b.textContent = LBL[lang === 'ru' ? 'ru' : 'uz'];
  };
})();

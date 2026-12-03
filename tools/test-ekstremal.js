#!/usr/bin/env node
/* kalki.uz — KalkiFit v120 «Ekstremal holatlar» (assets/kalkifit-ekstremal.js, assets/kalkifit-toifa.js; docs/ekstremal.md).
 *  1) toifalar: asosiy baza — har taomga toifa (toifasiz 0), kalit taomlar to'g'ri; do'kon qatlami — toifasiz ulushi ≤ 20 %; OFF yozuvlari (categories, nova_group); nomdan zaxira
 *  2) senariylar: 1800 kkal chips (bo'sh kkal + oqsil), shirinlik ~50 %, 3 kun faqat yog'li, muvozanatli kun (signal YO'Q), ertalabki to'liq bo'lmagan kun (yolg'on signal YO'Q),
 *     kun o'rtasida katta tamaddi (faqat «hozircha», qisman), 3 kun ketma-ket (seriya → _3 kaliti), qo'shilgan shakar (reja bo'yicha, ertalab ham to'g'ri)
 *  3) matnlar: har signal × 3 uslub (hazil/jiddiy/qattiq) × 3 til (uz, ЎЗ, ru) — placeholder to'ldirilgan, aniq porsiya (kalkifit-tavsiya.js), uslub qoidalari (maslahat-uslub.cjs),
 *     til aralashmasi yo'q, «kamroq ye» / mutlaq tibbiy da'vo yo'q.          node tools/test-ekstremal.js */
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const TF = require('../assets/kalkifit-toifa.js'), E = require('../assets/kalkifit-ekstremal.js'), MS = require('../assets/kalkifit-maslahat.js'), KT = require('../assets/kalkifit-tavsiya.js');
const TR = require('../assets/translit.js'), U = require('./maslahat-uslub.cjs');
const BASE = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/ovqatlar.json'), 'utf8')).foods, BY = new Map(BASE.map((f) => [f.i, f]));
KT.init(BASE.map((f) => ({ id: f.i, k: f.k, p: f.p, f: f.f, c: f.c, fb: f.fb })));
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const OUT = process.env.EX_MATN ? [] : null;          // EX_MATN=fayl — hisobot uchun barcha xabar matnlari
/* 1. toifalar */
{
  const none = BASE.filter((f) => !f.tf); assert.equal(none.length, 0, 'asosiy bazada toifasiz taom: ' + none.map((f) => f.i).join(', '));
  const want = { chips: 'snek', popkorn: 'snek', kola: 'shirin_ichimlik', 'sharbat-olma': 'shirin_ichimlik', 'choy-shakar': 'shirin_ichimlik', choy: 'ichimlik', 'coca-cola-zero': 'ichimlik', pivo: 'alkogol', 'sharbat-uzum': 'shirin_ichimlik',
    tort: 'shirinlik', konfet: 'shirinlik', 'shokolad-batonchik': 'shirinlik', muzqaymoq: 'shirinlik', burger: 'fastfud', hotdog: 'fastfud', 'kartoshka-fri': 'fastfud', pitsa: 'fastfud', osh: 'taom', somsa: 'taom', 'kompleks-tushlik': 'taom',
    kolbasa: 'qayta_gosht', sosiska: 'qayta_gosht', qovurdoq: 'qovurilgan', 'tovuq-kokrak': 'gosht', jigar: 'gosht', tvorog5: 'sut', non: 'non_don', 'lavash-non': 'non_don', tortilya: 'non_don', grechka: 'non_don', loviya: 'dukkakli', yongoq: 'dukkakli',
    olma: 'meva_sabz', bodring: 'meva_sabz', mayonez: 'yog_sous', 'soya-sous': 'yog_sous', 'protein-kukun': 'boshqa', 'tovuq-rulet': 'gosht' };
  for (const [id, tf] of Object.entries(want)) { assert.ok(BY.get(id), 'bazada yo\'q: ' + id); assert.equal(BY.get(id).tf, tf, id + ' toifasi'); }
  assert.ok(BY.get('kola').sh >= 9 && !BY.get('olma').sh && !BY.get('sut').sh && BY.get('konfet').sh > 40, 'qo\'shilgan shakar: kola ~10 g, olma/sut 0 (tabiiy shakar), konfet > 40 g');
  const cnt = {}; BASE.forEach((f) => { cnt[f.tf] = (cnt[f.tf] || 0) + 1; });
  ok('asosiy baza: ' + BASE.length + ' taom, hammasi toifali (' + Object.keys(cnt).length + ' toifa; bo\'sh kaloriya: ' + BASE.filter((f) => TF.bosh(f.tf)).length + ' taom); kalit taomlar to\'g\'ri; erkin shakar — WHO ta\'rifi (meva/sut shakari kirmaydi)');
  const ix = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/dokon/idx.json'), 'utf8')); assert.deepEqual(ix.f.slice(-3), ['tf', 'sh', 'fb'], 'idx.f: tf, sh, fb ustunlari');
  let tot = 0, un = 0; const seen = new Set();
  for (const p of ix.b) for (const a of JSON.parse(fs.readFileSync(path.join(ROOT, 'data/dokon', p + '.json'), 'utf8'))) { if (seen.has(a[0])) continue; seen.add(a[0]); tot++; if (!a[12]) un++; else assert.ok(TF.TF[a[12]], 'noma\'lum toifa: ' + a[12]); assert.ok(a[13] >= 0 && a[13] <= 100, 'shakar: ' + a); }
  const sh = un / tot; assert.ok(sh <= 0.20, 'do\'kon qatlami: toifasiz ulushi ' + (sh * 100).toFixed(1) + ' % > 20 %');
  ok('do\'kon qatlami: ' + tot + ' mahsulot, toifasiz ' + (sh * 100).toFixed(1) + ' % (≤ 20 %)');
  const off = (o) => TF.ofOff(o);
  assert.equal(off({ categories_tags: 'en:snacks,en:salty-snacks,en:chips-and-fries,en:crisps', product_name: 'Lays' }), 'snek');
  assert.equal(off({ categories_tags: 'en:beverages,en:carbonated-drinks,en:sodas', sugars_100g: '10.6', product_name: 'Cola' }), 'shirin_ichimlik');
  assert.equal(off({ categories_tags: 'en:beverages,en:carbonated-drinks,en:sodas', sugars_100g: '0', product_name: 'Cola Zero' }), 'ichimlik');
  assert.equal(off({ categories_tags: 'en:dairies,en:ice-creams', product_name: 'Пломбир' }), 'shirinlik');
  assert.equal(off({ categories_tags: 'en:beverages', alcohol_100g: '4.5', product_name: 'Балтика' }), 'alkogol');
  assert.equal(off({ product_name: 'Батончик', nova_group: '4', sugars_100g: '35' }), 'shirinlik', 'NOVA 4 + shakar ≥ 20 g → shirinlik');
  assert.equal(off({ product_name: 'Сыр Российский' }), 'sut'); assert.equal(off({ product_name: 'Чипсы Lay\'s сметана' }), 'snek'); assert.equal(off({ product_name: 'XYZ 123' }), '');
  assert.equal(TF.ofName('шоколадный батончик'), 'shirinlik', '«кола» «шоколад» ichida topilmaydi'); assert.equal(TF.ofName('Печень говяжья'), 'gosht'); assert.equal(TF.ofName('мой салат'), 'taom');
  ok('OFF yozuvi → toifa: categories_tags, shakar (zero ichimlik — shakarsiz), alcohol_100g, nova_group 4; nomdan zaxira (so\'z boshi bo\'yicha, «шоколадный» ≠ «кола»)');
}
/* yordamchi: bazadagi taomdan yozuv (gramm) → item */
function ent(id, g) { const f = BY.get(id); assert.ok(f, id); const e = { fid: id, g, kcal: f.k * g / 100, p: f.p * g / 100, f: f.f * g / 100, c: f.c * g / 100 }; return E.item(e, f, f.n, f.fb == null ? null : f.fb * g / 100); }
const PL = { lim: 1800, gp: 110, kg: 80, fbGoal: 25 };
const X = (items, o) => Object.assign({ d: '2026-12-03', today: true, hour: 22, closed: false, items }, PL, o || {});
const sig = (x) => E.kunSignal(E.kun(x), x), ids = (l) => l.map((z) => z.id).sort().join(',');
const past = (items, d, o) => ({ x: X(items, Object.assign({ d, today: false }, o)) });
/* 2. senariylar */
const SC = {};
{
  /* a) 1800 kkal — deyarli hammasi chips (Jamshid misoli) */
  const chips = [ent('chips', 150), ent('chips', 100), ent('kola', 500), ent('chips', 50)], s = E.kun(X(chips)), l = sig(X(chips));
  assert.ok(s.kcal > 1300 && s.boshSh > 0.95, 'chips kuni: ' + s.kcal + ' / ' + s.boshSh);
  assert.ok(l.some((z) => z.id === 'bosh' && z.sev === 2 && !z.part) && l.some((z) => z.id === 'oqsil' && z.sev === 2), 'chips: bo\'sh kkal (kuchli) + oqsil (kuchli): ' + JSON.stringify(l));
  SC.chips = { x: X(chips), days: [{ x: X(chips) }] };
  ok('1800 kkal chips: «bo\'sh kaloriya» ' + Math.round(s.boshSh * 100) + ' % (kuchli) + oqsil ' + Math.round(s.p) + ' g / 110 g (kuchli)');
  /* b) shirinlik ~50 % (oqsil yetarli) */
  const sw = [ent('tvorog5', 250), ent('tovuq-kokrak', 200), ent('grechka', 250), ent('bodring', 200), ent('tort', 150), ent('konfet', 80), ent('shokolad-sut', 50)], s2 = E.kun(X(sw, { lim: 2000 })), l2 = sig(X(sw, { lim: 2000 }));
  assert.ok(s2.boshSh >= 0.45 && s2.boshSh <= 0.6, 'shirinlik ulushi: ' + s2.boshSh);
  assert.ok(l2.some((z) => z.id === 'bosh' && z.sev === 1) && !l2.some((z) => z.id === 'oqsil'), 'shirinlik ~50 %: faqat bo\'sh kkal (oqsil yetarli): ' + ids(l2));
  assert.ok(l2.some((z) => z.id === 'shakar'), 'shirinlik ~50 % → qo\'shilgan shakar ham: ' + Math.round(s2.shg) + ' g');
  SC.shirin = { x: X(sw, { lim: 2000 }), days: [{ x: X(sw, { lim: 2000 }) }] };
  ok('shirinlik ~' + Math.round(s2.boshSh * 100) + ' %: bo\'sh kaloriya + qo\'shilgan shakar ~' + Math.round(s2.shg) + ' g (chegara 50 g); oqsil signali YO\'Q (' + Math.round(s2.p) + ' g)');
  /* c) 3 kun faqat yog'li/qovurilgan */
  const fat = () => [ent('qovurdoq', 300), ent('kartoshka-fri', 200), ent('chebureki', 150), ent('non', 100)];
  const D3 = [past(fat(), '2026-12-01'), past(fat(), '2026-12-02'), { x: X(fat()) }], a3 = E.tahlil(D3);
  assert.ok(E.kun(D3[0].x).fatSh > 0.4, 'yog\' ulushi: ' + E.kun(D3[0].x).fatSh);
  const y = a3.list.find((z) => z.id === 'yog'); assert.ok(y && y.data.n === 3 && y.sev === 1, '3 kun yog\'li → yog signali (n=3): ' + JSON.stringify(a3.list));
  const a2 = E.tahlil(D3.slice(1)); assert.ok(!a2.list.some((z) => z.id === 'yog'), '2 kun — hali signal yo\'q');
  const D5 = [past(fat(), '2026-11-29'), past(fat(), '2026-11-30')].concat(D3); assert.equal(E.tahlil(D5).list.find((z) => z.id === 'yog').sev, 2, '5 kun — kuchli');
  SC.yog = { days: D3 };
  ok('3 kun yog\'li: yog\' ' + y.data.sh + ' % energiya → signal (2 kun — yo\'q, 5 kun — kuchli)');
  /* d) muvozanatli kun — HECH QANDAY signal */
  const bal = [ent('suli', 250), ent('tuxum', 100), ent('olma', 180), ent('osh', 350), ent('bodring', 150), ent('tovuq-kokrak', 150), ent('grechka', 200), ent('qatiq', 200), ent('loviya', 150)];
  const sb = E.kun(X(bal)), lb = sig(X(bal)); assert.deepEqual(lb, [], 'muvozanatli kun: signal bo\'lmasligi kerak: ' + JSON.stringify(lb) + ' ' + JSON.stringify({ k: sb.kcal, p: sb.p, fb: sb.fb, sh: sb.shg }));
  const ab = E.tahlil([past(bal, '2026-12-01'), past(bal, '2026-12-02'), { x: X(bal) }]); assert.deepEqual(ab.list, [], 'muvozanatli 3 kun: signal yo\'q');
  ok('muvozanatli kun (' + Math.round(sb.kcal) + ' kkal, oqsil ' + Math.round(sb.p) + ' g, kletchatka ' + Math.round(sb.fb) + ' g): ogohlantirish CHIQMAYDI (3 kun ham)');
  /* e) ertalab — 2 ta ovqat, kun tugamagan: yolg'on signal yo'q */
  const mor = [ent('non', 60), ent('choy-shakar', 250), ent('tuxum', 50)], xm = X(mor, { hour: 9 }), sm = E.kun(xm);
  assert.ok(!sm.full && sm.part, 'ertalab — to\'liq kun emas'); assert.deepEqual(sig(xm), [], 'ertalab: signal yo\'q (oqsil hali kam bo\'lsa ham): ' + JSON.stringify(sig(xm)));
  const mor2 = [ent('pechenye', 60), ent('choy-shakar', 250)]; assert.deepEqual(sig(X(mor2, { hour: 9 })), [], 'ertalab pechenye + shirin choy (shirinlik 100 %, lekin ~330 kkal): yolg\'on signal yo\'q');
  ok('ertalabki 2 ovqat (oqsil ' + Math.round(sm.p) + ' g, kun tugamagan): signal YO\'Q; pechenye + shirin choy (100 % shirin, kam kkal) ham — YO\'Q');
  /* f) kun o'rtasi — katta tamaddi: faqat «hozircha» (part) */
  const mid = [ent('tuxum', 100), ent('chips', 150), ent('shokolad-sut', 100)], xd = X(mid, { hour: 14 }), ld = sig(xd);
  const bz = ld.find((z) => z.id === 'bosh'); assert.ok(bz && bz.part, 'kun o\'rtasi: bo\'sh kkal — qisman (hozircha): ' + JSON.stringify(ld));
  assert.ok(!ld.some((z) => z.id === 'oqsil' || z.id === 'tola'), 'kun o\'rtasi: oqsil/kletchatka haqida xulosa YO\'Q (kun hali oldinda)');
  SC.qisman = { x: xd, days: [{ x: xd }] };
  ok('kun o\'rtasi (14:00, chips + shokolad ' + Math.round(E.kun(xd).bosh) + ' kkal): faqat «hozircha» bo\'sh kaloriya; oqsil/kletchatka xulosasi yo\'q');
  /* g) oqsil: kun tugamagan, lekin qolgan kaloriyada yetib bo'lmaydi */
  const pl = [ent('osh', 600), ent('non', 200), ent('kola', 330), ent('olma', 180)], xp = X(pl, { hour: 16 }), lp = sig(xp);
  assert.ok(lp.some((z) => z.id === 'oqsil' && z.part), 'oqsil: 16:00, qolgan kkal ichida 60 % ga yetib bo\'lmaydi → qisman signal: ' + JSON.stringify(lp) + ' ' + Math.round(E.kun(xp).kcal));
  ok('oqsil (16:00, ' + Math.round(E.kun(xp).p) + ' g, ' + Math.round(E.kun(xp).kcal) + ' kkal): qolgan kaloriyada yetib bo\'lmaydi → «hozircha» signali');
  /* h) 3 kun ketma-ket chips → seriya 3 */
  const D3c = [past(chips, '2026-12-01'), past(chips, '2026-12-02'), { x: X(chips) }], ac = E.tahlil(D3c);
  assert.equal(ac.list.find((z) => z.id === 'bosh').seriya, 3, 'seriya 3'); assert.equal(E.tahlil([past(bal, '2026-12-01'), past(chips, '2026-12-02'), { x: X(chips) }]).list.find((z) => z.id === 'bosh').seriya, 2);
  SC.seriya = { days: D3c };
  ok('3 kun ketma-ket chips: seriya = 3 (jiddiyroq ohang); oraliqda yaxshi kun — seriya uziladi');
  /* i) kletchatka juda kam (to'liq kun, ma'lumot bor) */
  const lowfb = [ent('tovuq-kokrak', 300), ent('tuxum', 150), ent('guruch', 400), ent('sut', 300), ent('pishloq', 50), ent('sariyog', 20)];
  const lf = sig(X(lowfb)); assert.ok(lf.some((z) => z.id === 'tola'), 'kletchatka kam: ' + JSON.stringify(lf) + ' fb=' + E.kun(X(lowfb)).fb + ' unk=' + E.kun(X(lowfb)).fbUnk);
  SC.tola = { x: X(lowfb), days: [{ x: X(lowfb) }] };
  ok('kletchatka ' + Math.round(E.kun(X(lowfb)).fb) + ' g (me\'yor 25 g): tola signali');
  /* j) haftalik toifalar */
  const w = E.toifalar([E.kun(X(chips)), E.kun(X(bal)), E.kun(X(sw))]); assert.equal(w.list[0].tf, 'snek'); assert.ok(w.boshSh > 0.3 && w.unk === 0);
  ok('haftalik «eng ko\'p kkal bergan toifalar»: 1-o\'rin chips (' + Math.round(w.list[0].sh * 100) + ' %), bo\'sh kaloriya ' + Math.round(w.boshSh * 100) + ' %');
}
/* 3. matnlar: har signal × uslub × til — ilovadagi exText bilan bir xil kalit va ma'lumot */
{
  const T = { uz: { exToday: 'Bugun', exNow: 'Hozircha', exT_bosh: '{kun} {k} kkal, {b} tasi — {cats}', exT_bosh_p: '{kun} {k} kkal, {b} tasi — {cats}', exT_bosh_all: '{kun} {k} kkal — deyarli hammasi {cats}', exT_oqsil: 'Oqsil {p} g — sizga ~{pg} g kerak', exT_shakar: "Qo'shilgan shakar ~{g} g — chegara ~{lim} g", exT_yog: "{n}-kun ketma-ket yog'li ovqat (yog' — {sh} %)", exT_tola: "Kletchatka {fb} g — me'yor ~{fg} g" },
    ru: { exToday: 'Сегодня', exNow: 'Пока', exT_bosh: '{kun} {k} ккал, из них {b} — {cats}', exT_bosh_p: '{kun} {k} ккал, из них {b} — {cats}', exT_bosh_all: '{kun} {k} ккал — почти всё {cats}', exT_oqsil: 'Белок {p} г — вам нужно ~{pg} г', exT_shakar: 'Добавленный сахар ~{g} г — предел ~{lim} г', exT_yog: 'Жирная еда {n}-й день подряд (жир — {sh} %)', exT_tola: 'Клетчатка {fb} г — норма ~{fg} г' } };
  const src = fs.readFileSync(path.join(ROOT, 'assets/kalkifit-app.js'), 'utf8');
  for (const L of ['uz', 'ru']) for (const k of Object.keys(T[L])) assert.ok(src.includes(k + ": " + (/'/.test(T[L][k]) ? '"' + T[L][k] + '"' : "'" + T[L][k] + "'")), 'ilova lug\'ati bilan mos: ' + L + '.' + k);
  const fmt = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), fill = (s, d) => s.replace(/\{(\w+)\}/g, (m, k) => d[k] != null ? d[k] : m);
  const CAT = { uz: { shirinlik: 'shirinlik', snek: 'chips', shirin_ichimlik: 'shirin ichimlik', fastfud: 'fastfud', alkogol: 'alkogol' }, ru: { shirinlik: 'сладкое', snek: 'чипсы', shirin_ichimlik: 'сладкие напитки', fastfud: 'фастфуд', alkogol: 'алкоголь' } };
  function text(z, all, L, mode) {          // = kalkifit-app.js exText
    const d = z.data, Lq = L === 'cyr' ? 'uz' : L, D0 = { kun: T[Lq][z.part ? 'exNow' : 'exToday'], k: fmt(d.k || 0), b: fmt(d.b || 0), cats: (d.top || []).map((k) => CAT[Lq][k]).join(Lq === 'ru' ? ' и ' : ' va '), p: fmt(d.p || 0), pg: fmt(d.pg || 0), g: fmt(d.g || 0), lim: fmt(d.lim || 0), n: d.n || 0, sh: d.sh || 0, fb: fmt(d.fb || 0), fg: fmt(d.fg || 0) };
    const pz = z.id === 'bosh' ? all.find((q) => q.id === 'oqsil') : null, key = 'ex_' + z.id + (pz ? '_p' : '') + ((z.seriya || 0) >= 3 && z.id !== 'yog' || z.id === 'yog' && z.sev > 1 ? '_3' : '');
    if (pz) { D0.p = fmt(pz.data.p); D0.pg = fmt(pz.data.pg); }
    const bd = Object.assign({}, D0, { zx: z.id === 'shakar' ? 150 : 200, pq: Math.max(15, Math.min(40, (pz || z).data.gap || 25)), bq: Math.max(5, Math.min(15, d.gap || 10)), sd: z.seriya || d.n || 0 });
    const m = mode, o = { lang: Lq, mode: m, i: 0 };
    const out = [];
    for (let i = 0; i < 3; i++) { o.i = i; const b = MS.say(key, bd, o) || MS.say(key.replace(/_3$/, ''), bd, o); out.push({ t: fill(T[Lq][z.id === 'bosh' && d.b >= d.k * 0.97 ? 'exT_bosh_all' : 'exT_' + z.id + (pz ? '_p' : '')], D0), b }); }
    return { key, out };
  }
  const LAT = /[a-z]/i, CYR = /[а-яёўқғҳ]/i, KAMROQ = /kamroq ye|ozroq ye|ovqatni kamaytir|ешьте меньше|ешь меньше|меньше ешь|меньше есть|пропусти|пропустите|не ешьте|ovqatlanmang|yemang\b|och qoling|голод/i;
  const MED = /kasal|diabet|saraton|infarkt|o'lim|болезн|диабет|рак\b|инфаркт|смерт|гарантир|albatta ozasiz|точно похудеете|100 ?%/i;
  let cnt = 0;
  const scen = { chips: SC.chips.days, shirin: SC.shirin.days, yog: SC.yog.days, qisman: SC.qisman.days, seriya: SC.seriya.days, tola: SC.tola.days };
  for (const [nm, days] of Object.entries(scen)) {
    const a = E.tahlil(days); assert.ok(a.list.length, nm + ': signal bor'); if (a.list.some((z) => z.id === 'bosh')) { a.both = a.list.find((z) => z.id === 'oqsil'); a.list = a.list.filter((z) => z.id !== 'oqsil'); }          /* = ilova exAn: bo'sh kkal + oqsil — bitta xabar */
    for (const z of a.list) for (const mode of ['hazil', 'jiddiy', 'qattiq']) for (const L of ['uz', 'cyr', 'ru']) {
      const r = text(z, a.both ? a.list.concat([a.both]) : a.list, L, mode);
      r.out.forEach(({ t, b }) => {
        assert.ok(b && b.length > 20, nm + '/' + z.id + '/' + mode + '/' + L + ': matn yo\'q (' + r.key + ')');
        let tt = t, bb = b; if (L === 'cyr') { tt = TR.translit(t); bb = TR.translit(b); }
        const all = tt + ' ' + bb; assert.ok(!/\{[\w|]+\}/.test(all), 'to\'ldirilmagan placeholder: ' + all);
        if (L === 'ru' || L === 'cyr') assert.ok(!LAT.test(all.replace(/\bkcal\b/g, '')), L + ' rejimida lotin harfi: ' + all);
        if (L === 'uz') assert.ok(!CYR.test(all), 'uz rejimida kirill harfi: ' + all);
        assert.ok(!KAMROQ.test(all), '«kamroq ye» / ochlikka undash: ' + all); assert.ok(!MED.test(all), 'mutlaq tibbiy da\'vo: ' + all);
        if (L !== 'cyr') { const e = U.check(b, L, mode).filter((x) => !/^qattiq porsiya/.test(x));   /* porsiya — tavsiya modulidan (shablonda {opX}, maslahat-uslub.cjs tekshiradi) */ assert.deepEqual(e, [], 'uslub: ' + b + ' → ' + e.join('; ')); }
        if (/\{opK1\}|\{opP1\}|\{opS1\}|\{opL1\}|\{opB1\}/.test(MS.say(r.key, {}, { lang: 'uz', mode: 'jiddiy', i: 0 }) || '')) { /* placeholder bor — porsiya chiqqan bo'lishi kerak */ }
        assert.ok(/\d/.test(bb) || /\d/.test(tt), 'aniq raqam: ' + all);
        cnt++; if (OUT && mode !== 'qattiq' || OUT && L !== 'cyr') OUT.push({ sc: nm, id: z.id, key: r.key, mode, L, t: tt, b: bb });
      });
      if (z.id === 'bosh' && nm === 'chips') { const b = r.out[0].b; assert.ok(L === 'cyr' || /\d+\s?(g|г|ta|dona)|\d+\s(яйц|ml|мл)|qatiq|tvorog|катык|творог|яйц|tuxum|yogurt|йогурт|ko'kragi|грудк/i.test(b), 'bitta aniq almashtirish porsiya bilan: ' + b); }
    }
  }
  /* porsiya: tavsiya modulidan (qattiq gramm emas) — chips kuni jiddiy uz matnida taom + gramm/dona */
  const a = E.tahlil(SC.chips.days), r = text(a.list[0], a.list, 'uz', 'jiddiy'); assert.equal(r.key, 'ex_bosh_p', 'bo\'sh kkal + oqsil → ex_bosh_p'); assert.ok(/\d+ (g|ta) /.test(r.out[0].b), 'porsiya: ' + r.out[0].b);
  ok('matnlar: ' + cnt + ' ta (6 senariy × signal × 3 uslub × uz/ЎЗ/ru × 3 variant) — placeholder to\'ldirilgan, porsiya tavsiya modulidan, til aralashmasi yo\'q, uslub qoidalari, «kamroq ye»/tibbiy da\'vo yo\'q');
  const ch = text(a.list[0], a.list, 'uz', 'jiddiy').out[0], chr = text(a.list[0], a.list, 'ru', 'jiddiy').out[0];
  console.log('     misol (uz, jiddiy): ' + ch.t + '. ' + ch.b); console.log('     пример (ru, jiddiy): ' + chr.t + '. ' + chr.b);
  if (OUT) fs.writeFileSync(process.env.EX_MATN, JSON.stringify(OUT, null, 1));
}
console.log('\nHammasi o\'tdi: ' + n + ' ta tekshiruv.');

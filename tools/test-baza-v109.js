/* v109: TOVUQ to'plami, RUS UY TAOMLARI, GURUCH+SABZAVOT, XOLODETS (tools/ovqatlar-kengaytma10.js + tools/retsept-v109.js) va QIDIRUV tuzatishi (yolg'on moslik yo'q).
 *   node tools/test-baza-v109.js */
'use strict';
const assert = require('assert'); const S = require('../assets/kalkifit-core.js'), RH = require('./retsept-hisob.js'), RA = require('./retsept-v109.js'), K10 = require('./ovqatlar-kengaytma10.js');
const foods = S.normFoods(require('../data/ovqatlar.json').foods), idx = S.buildIndex(foods), by = Object.fromEntries(foods.map((f) => [f.id, f]));
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const NEW = K10.map((r) => r[0]);
/* 1. manba va nomlar */
assert.ok(NEW.length >= 21, 'yangi taomlar soni: ' + NEW.length);
for (const r of K10) { const [id, nu, nr, al, t, un, src] = r; const f = by[id]; assert.ok(f, 'bazada yo\'q: ' + id); assert.ok(nu && nr && /[А-Яа-яЁё]/.test(nr) && !/[А-Яа-яЁё]/.test(nu), 'uz/ru nom: ' + id);
  assert.ok(al.split(',').length >= 4, 'sinonimlar kam: ' + id); assert.ok(/USDA|Retsept hisobi/.test(f.m || ''), 'manba (USDA / retsept hisobi): ' + id); assert.ok(f.ms && f.ms.u && f.ms.r, 'manba bayoni uz+ru: ' + id);
  const g = (f.u || []).filter((x) => x[0] !== 'g100'); assert.ok(g.length >= 1 && g.every((x) => x[1] >= 20 && x[1] <= 450), 'birliklar: ' + id + ' ' + JSON.stringify(f.u)); }
ok(NEW.length + ' ta yangi taom: uz+ru nom, ≥ 4 sinonim, manba USDA (retsept hisobi) uz+ru, birliklar (20–450 g)');
/* 2. makro yig'indisi kkal bilan mos (Atwater ±10 %) */
const bad = []; for (const id of NEW) { const f = by[id], at = 4 * f.p + 4 * f.c + 9 * f.f; if (Math.abs(at - f.k) / f.k > 0.10) bad.push(id + ' k=' + f.k + ' atwater=' + Math.round(at)); }
assert.deepEqual(bad, [], 'makro ↔ kkal ±10 %: ' + bad.join('; '));
ok('makro yig\'indisi (4·oqsil + 4·uglevod + 9·yog\') kkal bilan ±10 % ichida — ' + NEW.length + ' taomning hammasi');
/* 3. retsept hisobi bazadagi qiymat bilan bir xil; jami 100 g */
for (const id of Object.keys(RA)) { const h = RH.hisob(RA[id]), f = by[id]; assert.ok(f, id); assert.ok(Math.abs(h.k - f.k) <= 1, id + ' retsept ' + Math.round(h.k) + ' ↔ baza ' + f.k); assert.ok(Math.abs(h.sum - 100) < 0.01, id + ': masalliqlar yig\'indisi 100 g emas: ' + h.sum); }
ok('retsept (USDA) hisobi = bazadagi qiymat (±1 kkal); masalliqlar yig\'indisi 100 g');
/* 4. qidiruv: kerakli taom 1-o'rinda */
const first = (q) => (S.search(idx, q, { limit: 5, loose: true, simDrop: 1 })[0] || {}).id;
const Q1 = { 'куриная печень': ['tovuq-jigar'], 'куриную печёнку': ['tovuq-jigar'], 'куриная печёнка': ['tovuq-jigar'], 'печёнка': ['jigar', 'tovuq-jigar'], 'печенка': ['jigar', 'tovuq-jigar'], 'печень куриная жареная': ['tovuq-jigar-qov'], 'куриная печень тушёная': ['tovuq-jigar-dimlama'],
  'котлета по-киевски': ['kotleta-kiyev'], 'котлеты по киевски': ['kotleta-kiyev'], 'по киевски': ['kotleta-kiyev'], 'отбивная из курицы': ['tovuq-otbivnoy'], 'отбивная куриная': ['tovuq-otbivnoy'], 'куриные отбивные': ['tovuq-otbivnoy'],
  'рис с овощами': ['guruch-sabzavot'], 'рис с горошком': ['guruch-sabzavot'], 'рис с курицей': ['tovuq-guruch'], 'рис отварной': ['guruch'], 'борщ': ['borsch'], 'пельмени': ['chuchvara', 'pelmeni'],
  'холодец': ['xolodets-mol'], 'студень': ['xolodets-mol'], 'заливная рыба': ['zalivnoe-baliq'], 'голубцы': ['golubtsi', 'dolma'], 'жаркое': ['jarkoe', 'jarkop'], 'вареники с творогом': ['vareniki-tvorog'], 'вареники с вишней': ['vareniki-olcha'],
  'тефтели куриные': ['tovuq-tefteli'], 'макароны с курицей': ['tovuq-makaron'], 'курица запеченная': ['tovuq-grill'], 'куриные сердечки': ['tovuq-yurak'],
  'сельдь под шубой': ['selyodka-shuba'], 'соленые огурцы': ['tuzlangan-bodring'], 'квашеная капуста': ['karam-tuzlangan'], 'капуста тушеная': ['kapusta-tushyonaya'], 'уха': ['qaynatma-baliq'], 'овощное рагу': ['sabzavot-ragu'],
  'xolodets': ['xolodets-mol'], 'holodets': ['xolodets-mol'], 'tovuq jigari': ['tovuq-jigar'], 'kotleta po kievski': ['kotleta-kiyev'], 'guruch sabzavot bilan': ['guruch-sabzavot'], 'plov': ['osh'], 'плов': ['osh'], 'котлета': ['kotlet'], 'грчка': ['grechka'], 'гречка': ['grechka'], 'кутлета': ['kotlet'] };
for (const q in Q1) assert.ok(Q1[q].includes(first(q)), q + ' → ' + first(q) + ' (kutilgan: ' + Q1[q].join('|') + ')');
ok(Object.keys(Q1).length + ' ta so\'rov (куриная печень, печёнка, по-киевски, отбивная из курицы, рис с овощами, борщ, пельмени, холодец, студень …): kerakli taom 1-o\'rinda; плов / котлета / грчка — avvalgidek');
/* 5. har bir yangi taomning o'z sinonimi uni topadi (1–3-o'rinda) */
const miss = []; for (const [id, , , al] of K10) for (const a of al.split(',')) { const r = S.search(idx, a, { limit: 3, loose: true, simDrop: 1 }).map((x) => x.id); if (!r.includes(id)) miss.push(a + ' → ' + r.join(',')); }
assert.deepEqual(miss, [], 'sinonim topilmadi: ' + miss.slice(0, 8).join(' | '));
ok('yangi taomlarning hamma sinonimi (' + K10.reduce((a, r) => a + r[3].split(',').length, 0) + ' ta) o\'z taomini birinchi 3 natijada topadi');
/* 6. YOLG'ON MOSLIK YO'Q: «холодец» ≠ «холодный», boshqa so'zning boshiga o'xshashlik moslik emas */
const names = (q) => S.search(idx, q, { limit: 30, loose: true, simDrop: 1 }).map((x) => x.r);
assert.ok(!names('холодец').some((x) => /холодн/i.test(x)), 'холодец → холодный: ' + names('холодец').join(' | '));
assert.ok(!names('холодец').some((x) => /кукси/i.test(x)) && !names('студень').some((x) => /холодн|Кукси/i.test(x)));
for (const q of ['фуагра', 'гаспачо', 'фрикасе', 'страчателла']) { const r = S.search(idx, q, { limit: 8, loose: true, simDrop: 1 }); assert.ok(!r.length || r.sim || r.fuzzy, q + ': aniq moslik deb ko\'rsatilmasin: ' + r.map((x) => x.id).join(',')); }
const fz = S.search(idx, 'фуагра', { limit: 8, loose: true, simDrop: 1 }); assert.equal(fz.length, 0, 'фуагра → hech narsa (Угра-ош — yolg\'on): ' + fz.map((x) => x.id));
ok('«холодец» / «студень» → холодный чай / Кукси / боshқа so\'z boshi chiqmaydi; «фуагра» → bo\'sh (avval «Угра-ош»)');
/* 7. «O'xshash» (sim): to'liq so'rov topilmasa, bir so'zsiz topilganlar sim bilan belgilanadi — ilova «Не нашли» ni birinchi ko'rsatadi, «Похожие:» pastda */
const sm = S.search(idx, 'куриные сердечки жареные', { limit: 8, loose: true, simDrop: 1 }); assert.ok(sm.sim && sm.length && sm.every((x) => /yurak/.test(x.id)), 'куриные сердечки жареные → sim: ' + sm.map((x) => x.id));
const sm2 = S.search(idx, 'холодец рыбный', { limit: 8, loose: true, simDrop: 1 }); assert.ok(sm2.sim && sm2[0].id === 'xolodets-mol', 'холодец рыбный → sim, xolodets');
for (const q of ['холодец', 'борщ', 'плов', 'грчка', 'рис с овощами', 'студень']) assert.ok(!S.search(idx, q, { limit: 8, loose: true, simDrop: 1 }).sim, q + ': aniq moslik — sim emas');
assert.ok(!S.search(idx, 'холодец рыбный', { limit: 8 }).sim, 'simDrop faqat qidiruv oynasida (parseText/ovoz o\'zgarmaydi)');
ok('sim: «куриные сердечки жареные», «холодец рыбный» — belgilanadi; aniq moslik (холодец, борщ, плов, грчка, студень) — sim emas; parseText o\'zgarmaydi');
/* 8. teglar: cho'chqa tegi YO'Q (bazada cho'chqa go'shtli taom yo'q); baliqli — baliq; tuxum/sut */
const TG = require('../data/cheklov-teglar.json').taom; const tg = (id) => TG[id] || [];
for (const id of NEW) assert.ok(!tg(id).includes('choshqa'), id + ' cho\'chqa tegi bo\'lmasligi kerak');
assert.ok(tg('zalivnoe-baliq').includes('baliq') && tg('vareniki-tvorog').includes('sut'));
ok('Yemaydiganlarim teglari: yangi taomlarda cho\'chqa tegi yo\'q (bazada cho\'chqa go\'shtli taom yo\'q — qoida); zalivnoe — baliq; vareniki — sut; kotlet — tuxum');
/* 9. mavjud qiymatlar o'zgarmagan (regressiya): oldingi taomlar kkal/makro bir xil */
for (const id of ['borsch', 'pelmeni', 'kotleta-kiyev', 'tovuq-otbivnoy', 'tovuq-jigar', 'tovuq-jigar-qov', 'grechka', 'osh']) assert.ok(by[id] && by[id].k > 0, id);
assert.equal(by['kotleta-kiyev'].k, 281); assert.equal(by['tovuq-otbivnoy'].k, 260); assert.equal(by.borsch.k, 55); assert.equal(by.pelmeni.k, 234);
ok('mavjud taomlar o\'zgarmagan (borsh 55, pelmeni 234, po-kiyevski 281, otbivnoy 260)');
console.log('baza-v109: ' + n + ' guruh OK; yangi taomlar: ' + NEW.length);

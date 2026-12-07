/* KalkiFit v126: «Nega vazn tushmayapti?» — kartalar bir-biriga ZID maslahat bermasin + ulashish kartasi modeli (maxfiylik).
 *   node tools/test-tahlil-mantiq.js
 * 1) oqsil kam (2/14) + izolyat eng ko'p kkal → «kamaytir» nishoni izolyat EMAS, zefir; izolyat «oqsilli» deb belgilanadi
 * 2) ziddiyat: 400 tasodifiy holat — nishon hech qachon oqsilga boy emas; yog' manbalari ro'yxatida oqsilga boy taom yo'q; asosiy sabab «top» faqat nishon bo'lsa
 * 3) ulashish modeli: vazn / aniq kaloriya / taom nomlari SUKUT bo'yicha yo'q (kaloriya o'rniga ulush %); belgilar yoqilganda chiqadi */
'use strict';
const assert = require('assert'), path = require('path');
const MS = require(path.join(__dirname, '..', 'assets/kalkifit-maslahat.js')), KH = require(path.join(__dirname, '..', 'assets/kalkifit-hikoya.js'));
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const F = { izolyat: { kcal: 120, p: 27, f: 0.5 }, zefir: { kcal: 160, p: 0.4, f: 0 }, tovuq: { kcal: 165, p: 31, f: 3.6 }, tvorog: { kcal: 120, p: 18, f: 5 }, osh: { kcal: 650, p: 18, f: 30 }, chips: { kcal: 280, p: 3, f: 18 }, non: { kcal: 260, p: 8, f: 1.5 }, kola: { kcal: 140, p: 0, f: 0, drink: 1 }, kolbasa: { kcal: 300, p: 12, f: 27 } };
const NM = { izolyat: 'Изолят сывороточного протеина', zefir: 'Зефир' };
function row(i, list, pgoal) { const foods = list.map(([k, m, mult]) => { const b = F[k]; return { name: NM[k] || k, kcal: b.kcal * mult, p: b.p * mult, f: b.f * mult, meal: m, drink: !!b.drink }; }); const s = (key) => foods.reduce((a, e) => a + e[key], 0); return { d: '2026-11-' + String(10 + i).padStart(2, '0'), wd: i % 7, kcal: s('kcal'), p: s('p'), f: s('f'), limit: 1900, pgoal: pgoal || 130, foods }; }
/* 1. Jamshid holati */
{
  const rows = []; for (let i = 0; i < 14; i++) rows.push(row(i, [['izolyat', 'b', 4], ['zefir', 's', i % 2 ? 2.2 : 2], ['non', 'l', 0.8], ['osh', 'd', i < 2 ? 1.4 : 0.3]], i < 2 ? 60 : 130));
  const an = MS.tahlil(rows, { window: 14 }), top = an.findings.find((f) => f.k === 'top'), oq = an.findings.find((f) => f.k === 'oqsil');
  assert.equal(top.top[0].name, NM.izolyat, 'izolyat — eng ko\'p kkal (sharti)'); assert.ok(oq.ok / oq.n <= 0.4, 'oqsil kam: ' + oq.ok + '/' + oq.n);
  assert.equal(top.top[0].oq, true, 'izolyat oqsilga boy'); assert.notEqual(top.nishon, NM.izolyat, 'izolyat «kamaytir» nishoni EMAS'); assert.equal(top.nishon, NM.zefir, 'nishon — zefir'); assert.equal(top.birinchi, false);
  const yog = an.findings.find((f) => f.k === 'yog'); assert.ok(!yog.top.some((x) => x.name === NM.izolyat), 'yog\' manbalarida izolyat yo\'q');
  ok('Oqsil kam (' + oq.ok + '/' + oq.n + ') + izolyat eng ko\'p kkal → nishon: ' + top.nishon + ' (izolyat «oqsilli», kamaytirilmaydi)');
  assert.ok(MS.oqsilBoy(27, 120) && MS.oqsilBoy(31, 165) && MS.oqsilBoy(18, 120) && !MS.oqsilBoy(0.4, 160) && !MS.oqsilBoy(3, 280) && !MS.oqsilBoy(12, 300), 'chegara 10 g / 100 kkal');
  ok('Oqsilga boy chegarasi ≥ ' + MS.OQ_BOY + ' g / 100 kkal: izolyat, tovuq ko\'kragi, tvorog — ha; zefir, chips, kolbasa — yo\'q');
  /* faqat oqsilli taomlar → nishon yo'q, asosiy sabab «top» emas */
  const r2 = []; for (let i = 0; i < 10; i++) r2.push(row(i, [['tovuq', 'l', 4], ['tvorog', 'b', 3], ['izolyat', 's', 2]]));
  const a2 = MS.tahlil(r2, { window: 10 }), t2 = a2.findings.find((f) => f.k === 'top'); assert.equal(t2.nishon, null); assert.equal(t2.score, 0); assert.notEqual(a2.main, 'top');
  ok('Hamma eng ko\'p kkal taom oqsilli → nishon yo\'q, «asosiy sabab» bo\'lmaydi');
}
/* 2. ziddiyat — tasodifiy holatlar */
{
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648; const keys = Object.keys(F); let cnt = 0, nishonli = 0;
  for (let t = 0; t < 400; t++) {
    const days = 4 + Math.floor(rnd() * 11), rows = [];
    for (let i = 0; i < days; i++) { const list = []; const m = 2 + Math.floor(rnd() * 4); for (let j = 0; j < m; j++) list.push([keys[Math.floor(rnd() * keys.length)], 'bls d'.split('')[Math.floor(rnd() * 4)] || 'd', 0.5 + rnd() * 3]); rows.push(row(i, list, 60 + rnd() * 100)); }
    const an = MS.tahlil(rows, { window: 14 }); if (an.need) continue; cnt++;
    const top = an.findings.find((f) => f.k === 'top'), yog = an.findings.find((f) => f.k === 'yog'), boy = (nm) => { const e = rows.flatMap((r) => r.foods).filter((x) => x.name === nm); return MS.oqsilBoy(e.reduce((a, x) => a + x.p, 0), e.reduce((a, x) => a + x.kcal, 0)); };
    if (top.nishon) { nishonli++; assert.ok(!boy(top.nishon), 'nishon oqsilga boy: ' + top.nishon); }
    assert.ok(!yog.top.some((x) => boy(x.name)), 'yog\' manbalarida oqsilga boy taom: ' + JSON.stringify(yog.top));
    if (an.main === 'top') assert.ok(top.nishon, 'asosiy sabab «top», lekin nishon yo\'q');
    top.top.forEach((x) => assert.equal(x.oq, boy(x.name), 'oq belgisi: ' + x.name));
  }
  assert.ok(cnt > 300 && nishonli > 100, cnt + ' / ' + nishonli); ok('Ziddiyat: ' + cnt + ' holat — «kamaytir» nishoni hech qachon oqsilga boy emas (' + nishonli + ' nishonli), yog\' ro\'yxati va asosiy sabab bilan mos');
}
/* 3. ulashish modeli — maxfiylik */
{
  const rows = []; for (let i = 0; i < 14; i++) rows.push(row(i, [['izolyat', 'b', 3], ['zefir', 's', 0.8], ['kola', 's', 1], ['osh', 'd', 0.7]], 130));
  const an = MS.tahlil(rows, { window: 14 }), w = { exp: -0.9, act: -0.6 };
  const d0 = KH.tahlilModel(an, { win: 14, weight: w });
  const ks = d0.tiles.map((x) => x.k); assert.ok(!ks.includes('vazn') && !ks.includes('avg'), 'sukut: vazn va o\'rtacha kkal yo\'q: ' + ks); assert.equal(d0.topLine, null, 'sukut: taom nomi yo\'q'); assert.notEqual(d0.mainKey, 'tsM_topN');
  const ich = d0.tiles.find((x) => x.k === 'ich'); assert.equal(ich.u, '%', 'sukut: ichimlik — ulush %, kkal emas');
  const js = JSON.stringify(d0); assert.ok(!/Изолят|Зефир|osh|0[.,]6|0[.,]9/.test(js), 'sukut modelida nom/vazn yo\'q: ' + js); assert.ok(!d0.tiles.some((x) => x.u === 'kcal' || x.u === 'kg'));
  assert.equal(d0.title, 'tsT14'); assert.ok(d0.tiles.length >= 3 && d0.tiles.length <= 4); assert.equal(d0.tiles[0].k, 'yoz');
  ok('Ulashish modeli sukut bo\'yicha: ' + ks.join(', ') + ' — vazn, aniq kkal, taom nomlari YO\'Q (ichimlik — %)');
  const d1 = KH.tahlilModel(an, { win: 14, weight: w, showW: true, showK: true, showN: true });
  assert.ok(d1.tiles.some((x) => x.k === 'vazn' && x.u === 'kg' && x.v === '−0,6'), 'vazn yoqilganda'); assert.ok(d1.tiles.some((x) => x.k === 'avg' && x.u === 'kcal')); assert.equal(d1.topLine, an.findings.find((f) => f.k === 'top').top[0].name); assert.ok(d1.tiles.length <= 4);
  ok('Belgilar yoqilganda: vazn (−0,6 kg), o\'rtacha kkal, eng ko\'p kkal taom nomi — karta 4 ko\'rsatkichdan oshmaydi');
}
console.log('tahlil-mantiq: ' + n + ' OK');

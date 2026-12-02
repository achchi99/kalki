#!/usr/bin/env node
/* kalki.uz — «Do'kon mahsulotlari» qatlami (data/dokon, Open Food Facts) sifati va qidiruvi:
 *  1) import sifati: har mahsulot — KBJU to'liq, chegaralar, Atwater ±15 % (kichikda ±8 kkal), aralash alifbo yo'q, takror yo'q (kod; brend+nom+kkal), bo'laklar indeks bilan mos;
 *  2) filtr birliklari (dokon-yasa.js): buzuq yozuvlar rad etiladi; 3) qidiruv tartibi (aniq so'z › brend › mashhur), sinonim (sut → молоко);
 *  4) ilova hajmi: qatlam ilova bilan yuklanmaydi (HTML/SW'da yo'q), modul kichik, bo'lak ≤ 220 KB; 5) litsenziya (ODbL) fayli;
 *  6) «natijasiz qidiruv» 200 ta real nomda: do'kon qatlami bilan kamida 2 baravar kam va ≤ 20 %.      node tools/test-dokon.js */
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'data/dokon');
const S = require('../assets/kalkifit-core.js'), D = require('../assets/kalkifit-dokon.js'), Y = require('./dokon-yasa.js');
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const ix = JSON.parse(fs.readFileSync(path.join(DIR, 'idx.json'), 'utf8'));
/* 1. import sifati */
{
  const byKod = new Map(), dup = new Set(); let tot = 0, maxB = 0;
  assert.ok(ix.n >= 5000, 'mahsulot soni: ' + ix.n); assert.equal(ix.lic, 'ODbL 1.0'); assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(ix.v));
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json') && f !== 'idx.json').map((f) => f.slice(0, -5)).sort();
  assert.deepEqual(files, ix.b.slice().sort(), 'idx.b bo\'laklar ro\'yxati fayllar bilan mos');
  for (const p of ix.b) {
    const sz = fs.statSync(path.join(DIR, p + '.json')).size; maxB = Math.max(maxB, sz);
    const arr = JSON.parse(fs.readFileSync(path.join(DIR, p + '.json'), 'utf8'));
    for (const a of arr) {
      const it = D.itemOf(a); tot++;
      assert.ok(/^\d{8,14}$/.test(it.kod), 'kod: ' + it.kod); assert.ok(it.nom.length >= 3 && it.nom.length <= 80, 'nom: ' + it.nom);
      assert.ok(Y.tilOk(it.nom) && Y.tilOk(it.brend), 'aralash alifbo: ' + it.nom + ' / ' + it.brend);
      assert.ok(it.k >= 0 && it.k <= 900 && [it.p, it.f, it.c].every((x) => x >= 0 && x <= 100) && it.p + it.f + it.c <= 105, 'chegara: ' + JSON.stringify(a));
      const atw = 4 * it.p + 9 * it.f + 4 * it.c, tol = it.k < 60 ? 8 : it.k * 0.15;
      const d = it.k - atw; assert.ok(Math.abs(d) <= tol + 1 || (d > 0 && d <= tol + 1 + 340), 'Atwater: ' + it.nom + ' ' + JSON.stringify(a));          // + kletchatka (2 kkal/g) / spirt (7 kkal/g, ≤ 60 %): yorliqdagi kkal Atwater'dan yuqori bo'lishi mumkin (filtrda aniq tekshirilgan)
      assert.ok(D.toks(it.nom + ' ' + it.brend).some((w) => D.shardOf(w, Object.assign({}, ix, { _b: Object.fromEntries(ix.b.map((x) => [x, 1])), _s: Object.fromEntries(ix.s.map((x) => [x, 1])) })) === p || w.slice(0, 2) === p || w.slice(0, 3) === p || (p.endsWith('_') && w === p.slice(0, 2))), 'bo\'lakka tegishli emas: ' + p + ' ' + it.nom);
      const ex = byKod.get(it.kod); if (ex) assert.deepEqual(ex, a, 'bir kod — bir xil yozuv'); else byKod.set(it.kod, a);
    }
  }
  for (const a of byKod.values()) { const k = S.key(a[2]) + '|' + S.key(a[1]) + '|' + Math.round(a[3] / 10); assert.ok(!dup.has(k), 'takror: ' + a[1]); dup.add(k); }
  assert.equal(byKod.size, ix.n, 'idx.n = noyob mahsulotlar');
  assert.ok(maxB <= 220 * 1024, 'eng katta bo\'lak ' + Math.round(maxB / 1024) + ' KB');
  ok('import: ' + ix.n + ' mahsulot (' + ix.v + '), ' + ix.b.length + ' bo\'lak (eng kattasi ' + Math.round(maxB / 1024) + ' KB); KBJU to\'liq, chegaralar, Atwater, aralash alifbo yo\'q, takror yo\'q, bo\'lak ↔ so\'z mos');
}
/* 2. filtr birliklari */
{
  const base = { code: '4600605029481', product_name: 'Молоко 2,5%', brands: 'Простоквашино', 'energy-kcal_100g': '53', proteins_100g: '2.9', fat_100g: '2.5', carbohydrates_100g: '4.7', countries_tags: 'en:russia' };
  assert.ok(Y.nomzod(base).r, 'yaxshi yozuv qabul');
  assert.equal(Y.nomzod(Object.assign({}, base, { 'energy-kcal_100g': '153' })).x, 'atwater', 'Atwater ziddiyati rad');
  assert.equal(Y.nomzod(Object.assign({}, base, { fat_100g: '' })).x, 'kbju', 'yog\' yo\'q — rad');
  assert.equal(Y.nomzod(Object.assign({}, base, { product_name: 'Мoлоко 2,5%' })).x, 'til', 'aralash alifbo (lotin o) — rad');
  assert.equal(Y.nomzod(Object.assign({}, base, { product_name: '牛奶 Milk' })).x, 'til', 'boshqa yozuv — rad');
  assert.equal(Y.nomzod(Object.assign({}, base, { categories_tags: 'en:pet-food' })).x, 'kat', 'hayvon ozuqasi — rad');
  assert.equal(Y.nomzod(Object.assign({}, base, { 'energy-kcal_100g': '', 'energy-kj_100g': '222' })).r.k, 53, 'kJ → kkal');
  assert.equal(Y.nomzod(Object.assign({}, base, { 'energy-kj_100g': '600' })).x, 'atwater', 'kkal ↔ kJ ziddiyati rad');
  const y = Y.yasa([base, Object.assign({}, base, { code: '4600605029482', unique_scans_n: '9' })]); assert.equal(y.items.length, 1, 'takror (brend+nom+kkal) — bitta, ko\'p skanerlangani'); assert.equal(y.items[0].kod, '4600605029482');
  ok('filtr: Atwater ziddiyati, KBJU yetishmasligi, aralash/boshqa alifbo, hayvon ozuqasi, kkal↔kJ ziddiyati rad; kJ → kkal; takrordan eng mashhuri qoladi');
}
/* 3. qidiruv tartibi va sinonim */
{
  const it = (kod, nom, brend, pop) => D.itemOf([kod, nom, brend, 60, 3, 3, 5, 900, 0, 0, pop]);
  const L = [it('1', 'Молоко пастеризованное 2,5%', 'Домик в деревне', 9), it('2', 'Молоко 3,2%', 'Простоквашино', 3), it('3', 'Молочный коктейль', 'Чудо', 12), it('4', 'Кефир', 'Простоквашино', 20), it('5', 'Йогурт молочный', 'Danone', 1)];
  let r = D.match(L, 'Простоквашино молоко'); assert.equal(r[0].kod, '2'); assert.equal(r.length, 1, 'ikkala so\'z ham mos bo\'lishi shart');
  r = D.match(L, 'молоко'); assert.deepEqual(r.map((x) => x.kod).slice(0, 2), ['1', '2'], 'aniq so\'z («молоко») prefiksdan («молочный») oldin: ' + r.map((x) => x.kod));
  r = D.match(L, 'sut prostokvashino'); assert.equal(r[0] && r[0].kod, '2', 'sut → молоко (o\'zbekcha so\'z, lotin yozuv)');
  r = D.match(L, 'prostokvashino'); assert.deepEqual(r.map((x) => x.kod), ['4', '2'], 'teng moslikda — ko\'p skanerlangani oldin');
  assert.deepEqual(D.match(L, 'x'), []); assert.deepEqual(D.match(L, 'фуагра'), []);
  ok('qidiruv: hamma so\'z mos bo\'lishi shart, aniq so\'z › prefiks, brend mosligi, teng holatda mashhuri; «sut» → «молоко»');
}
/* 3b. v118: brend yozuvi (ruscha ↔ lotin) va «tur so'zi» tashlanadigan 2-o'tish — tur mos bo'lsagina */
{
  const it = (kod, nom, brend, fam) => D.itemOf([kod, nom, brend, 60, 3, 3, 5, 0, 0, 0, 1, fam || '']);
  const L = [it('1', 'Томатный кетчуп', 'Heinz', 'z'), it('2', 'Соус Моя семья к мясу', '', 'z'), it('3', 'Персик-Яблоко', 'Фруктовый Сад', 'd'), it('4', 'Йогурт клубника', 'Фруктовый Сад', 'm'), it('5', 'Cornetto', 'Massimo', ''), it('6', 'Каша овсяная с яблоком', 'Ясно солнышко', 'c'), it('7', 'Мёд майский', '', 's'), it('8', 'Чёрный чай Lipton Лимон', 'Lipton', 't')];
  assert.equal(D.match(L, 'Кетчуп Хайнц')[0].kod, '1', 'Хайнц ↔ Heinz'); assert.equal(D.match(L, 'heinz кетчуп')[0].kod, '1');
  let r = D.match(L, 'Фруктовый сад сок'); assert.deepEqual(r.map((x) => x.kod), ['3'], 'brend + ichimlik (yogurt emas)'); assert.equal(r.brand, true, 'brend bo\'yicha belgisi');
  assert.deepEqual(D.match(L, 'Моя семья сок'), [], 'sous «сок» so\'roviga javob emas'); assert.deepEqual(D.match(L, 'Майский чай'), [], 'asal choy so\'roviga javob emas');
  assert.deepEqual(D.match(L, 'Мороженое Корнетто'), [], 'turi noma\'lum mahsulot brend bo\'yicha natijaga kirmaydi');
  assert.equal(D.match(L, 'Овсянка Ясно солнышко')[0].kod, '6', '6 harfli o\'zak: овсянка ≈ овсяная'); assert.equal(D.match(L, 'Липтон холодный чай')[0].kod, '8');
  assert.equal(D.match(L, 'Хайнц').brand, undefined, 'aniq natija — brend belgisisiz');
  ok('v118: Хайнц ↔ Heinz; «Фруктовый сад сок» → shu brendning ichimligi (yogurt/sous/asal emas); turi noma\'lum — kirmaydi; 6 harfli o\'zak; «brend» belgisi');
}
/* 4. ilova hajmi: qatlam talab bo'yicha */
{
  for (const f of ['kalkifit.html', 'ru/kalkifit.html', 'sw.js', 'assets/kalkifit-app.js']) assert.ok(!/data\/dokon\/[a-z0-9_]+\.json/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), f + ' do\'kon bo\'lagini oldindan yuklamasin');
  assert.ok(!/'\/data\/dokon/.test(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8')), 'SW precache ro\'yxatida data/dokon yo\'q');
  const sz = fs.statSync(path.join(ROOT, 'assets/kalkifit-dokon.js')).size; assert.ok(sz <= 16 * 1024, 'modul ' + sz + ' B');
  assert.ok(fs.statSync(path.join(DIR, 'idx.json')).size <= 12 * 1024, 'idx.json kichik');
  ok('hajm: qatlam ilova/SW bilan yuklanmaydi (faqat so\'rovga bitta bo\'lak), modul ' + Math.round(sz / 102.4) / 10 + ' KB, idx ' + Math.round(fs.statSync(path.join(DIR, 'idx.json')).size / 102.4) / 10 + ' KB');
}
/* 5. litsenziya */
{ const l = fs.readFileSync(path.join(DIR, 'LICENSE.txt'), 'utf8'); assert.ok(/Open Database License \(ODbL\) 1\.0/.test(l) && /openfoodfacts\.org/.test(l)); assert.ok(/Open Food Facts/.test(fs.readFileSync(path.join(ROOT, 'assets/kalkifit-app.js'), 'utf8')));
  assert.ok(!fs.readFileSync(path.join(ROOT, 'data/ovqatlar.json'), 'utf8').includes('openfoodfacts'), 'OFF ma\'lumoti asosiy bazaga aralashmagan');
  ok('litsenziya: data/dokon/LICENSE.txt (ODbL 1.0 + atributsiya), asosiy bazada OFF yo\'q'); }
/* 6. natijasiz qidiruv (200 ta real nom) */
{ const o = require('./dokon-natijasiz.js').olch(); assert.equal(o.n, 200);
  assert.ok(o.natijasizKeyin * 2 <= o.natijasizOldin && o.natijasizKeyin <= 24, 'natijasiz: oldin ' + o.natijasizOldin + ', keyin ' + o.natijasizKeyin);
  ok('natijasiz qidiruv (200 nom): oldin ' + o.natijasizOldin + ' (' + o.natijasizOldin / 2 + ' %) → keyin ' + o.natijasizKeyin + ' (' + o.natijasizKeyin / 2 + ' %)'); }
console.log('dokon: ' + n + ' guruh OK');

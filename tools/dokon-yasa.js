#!/usr/bin/env node
/* kalki.uz — KalkiFit «Do'kon mahsulotlari» 2-qadam: xom OFF nomzodlaridan (tools/dokon-off-yukla.js) qatlam fayllarini yasaydi.
 *   node tools/dokon-yasa.js [--in ~/.cache/kalkifit-off/off-mdh.jsonl.gz] [--out data/dokon] [--quruq]
 * FILTR (aniqlik birinchi): to'liq KBJU (kkal, oqsil, yog', uglevod — 100 g/ml uchun), mantiqiy chegaralar, Atwater izchilligi
 *   (4·O + 9·Y + 4·U [+2·kletchatka] [+7·spirt] ≈ kkal, ±15 %; kichik qiymatda ±8 kkal), nom bor (brend — bo'lsa), bitta so'zda aralash alifbo yo'q,
 *   faqat kirill/lotin yozuv, hayvon ozuqasi / oziq-ovqat emas — yo'q. Takrorlar: bir xil (brend + nom + kkal) — eng ko'p skanerlangani qoladi.
 * NATIJA: data/dokon/idx.json (manifest: sana, soni, bo'laklar ro'yxati, litsenziya) + data/dokon/<prefiks>.json bo'laklar
 *   (har mahsulot nomi/brendining har so'zi boshidagi 2 harf bo'yicha; katta bo'lak 3 harfga bo'linadi). Mijoz faqat so'rovga kerakli bitta bo'lakni yuklaydi.
 * Litsenziya: Open Food Facts — ODbL 1.0; bu qatlam ham ODbL (docs/dokon-qatlam.md). Asosiy bazaga (data/ovqatlar.json) ARALASHTIRILMAYDI. */
'use strict';
const TF = require('../assets/kalkifit-toifa.js');
const fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib');
const S = require('../assets/kalkifit-core.js');
const SPLIT = 900;                                         // bo'lakdagi mahsulot soni bundan oshsa — 3 harfga bo'linadi
const fin = (x) => { if (x == null || x === '') return null; const v = parseFloat(String(x).replace(',', '.')); return isFinite(v) ? v : null; };
const r1 = (x) => Math.round(x * 10) / 10;
const clean = (s) => String(s == null ? '' : s).replace(/[<>"\u0000-\u001f]/g, ' ').replace(/&quot;|&amp;|&#39;/g, ' ').replace(/\s+/g, ' ').trim();
const CYR = /[а-яёўқғҳ]/i, LAT = /[a-z]/i;
/* bitta so'zda kirill va lotin harflari aralash bo'lmasin (gomoglif shovqini: «Мoлоко»); boshqa yozuvlar (xitoy, arab, …) — yo'q */
function tilOk(s) {
  if (/[^\u0000-ɏЀ-ӿ‐-‧°-¿№]/.test(s)) return false;
  return s.split(/[\s,.;:()\/-]+/).every((w) => !(CYR.test(w) && LAT.test(w)));
}
function brendOf(b) { const p = []; for (const x of String(b || '').split(',')) { const c = clean(x); if (c && !p.some((y) => y.toLowerCase() === c.toLowerCase())) p.push(c); if (p.length >= 2) break; } return p.join(', ').slice(0, 40); }          // «Бунге-СНГ, Олейна»: ikkala brend nomi qidiruvda ishlaydi
/* 100 g uchun qiymat + Atwater (±15 %; < 60 kkal — ±8 kkal) */
function makro(o) {
  let k = fin(o['energy-kcal_100g']); const kj = fin(o['energy-kj_100g']) ?? fin(o['energy_100g']);
  if (k == null && kj != null) k = kj / 4.184;
  if (k != null && kj != null && Math.abs(kj / 4.184 - k) > Math.max(10, k * 0.1)) return null;          // kkal ↔ kJ bir-biriga zid
  const p = fin(o.proteins_100g), f = fin(o.fat_100g), c = fin(o.carbohydrates_100g), fb = fin(o.fiber_100g) || 0, al = fin(o.alcohol_100g) || 0;
  if ([k, p, f, c].some((x) => x == null)) return null;
  if (k < 0 || k > 900 || [p, f, c].some((x) => x < 0 || x > 100) || p + f + c > 105 || fb > 60 || al > 60) return null;
  const tol = k < 60 ? 8 : k * 0.15, base = 4 * p + 9 * f + 4 * c + 7 * al * 0.789;
  if (!(Math.abs(base - k) <= tol || Math.abs(base + 2 * fb - k) <= tol)) return null;
  return { k: Math.round(k), p: r1(p), f: r1(f), c: r1(c) };
}
function qadoqOf(o) {
  let qty = fin(o.product_quantity), unit = '';
  const m = /(\d+(?:[.,]\d+)?)\s*(kg|кг|g|gr|г|гр|ml|мл|cl|сл|l|л)\b/i.exec(String(o.quantity || ''));
  if (m) { const v = parseFloat(m[1].replace(',', '.')), u = m[2].toLowerCase(); unit = /^(ml|мл|cl|сл|l|л)$/.test(u) ? 'ml' : 'g'; if (!(qty > 0)) qty = /^(kg|кг|l|л)$/.test(u) ? v * 1000 : (/^(cl|сл)$/.test(u) ? v * 10 : v); }
  const q = qty > 0 && qty <= 5000 ? Math.round(qty) : 0, sv = fin(o.serving_quantity);
  return { qadoq: q, birlik: unit === 'ml' ? 'ml' : 'g', porsiya: sv > 0 && sv <= 1000 ? Math.round(sv) : 0 };
}
const YOQ_KAT = /en:(pet-food|dog-food|cat-food|non-food|cosmetics|baby-milks|infant-formulas)\b/;
function nomzod(o) {
  const kod = String(o.code || '').trim(); if (!/^\d{8,14}$/.test(kod)) return { x: 'kod' };          // OFF kodi (GS1 yoki do'kon ichki kodi) — ilovada addScanned({ dk: 1 }) qabul qiladi
  if (o.no_nutrition_data === 'on') return { x: 'kbju' };
  if (YOQ_KAT.test(o.categories_tags || '')) return { x: 'kat' };
  const nom = clean(o.product_name || o.generic_name).slice(0, 80), brend = brendOf(o.brands);
  if (nom.length < 3 || !/[a-zа-яё]{3}/i.test(nom)) return { x: 'nom' };
  if (brend && !/[a-zа-яё0-9]/i.test(brend)) return { x: 'brend' };          // brendsiz mahsulot ham qabul (nom + og'irlik); brend bor bo'lsa — mazmunli bo'lsin
  if (!tilOk(nom) || !tilOk(brend)) return { x: 'til' };
  const tola = ['proteins_100g', 'fat_100g', 'carbohydrates_100g'].every((c) => fin(o[c]) != null) && (fin(o['energy-kcal_100g']) != null || fin(o['energy-kj_100g']) != null || fin(o['energy_100g']) != null);
  const m = makro(o); if (!m) return { x: tola ? 'atwater' : 'kbju' };
  const q = qadoqOf(o), pop = Math.max(0, Math.round(fin(o.unique_scans_n) || 0)), tam = fin(o.completeness) || 0;
  const fam0 = famOf(o), tf = TF.ofOff(Object.assign({}, o, { fam: fam0 })), sug = fin(o.sugars_100g), fbr = fin(o.fiber_100g), sh = tf ? TF.shakar({ i: '', n: nom, r: nom, c: m.c }, tf, sug != null && sug <= m.c + 0.5 ? sug : null) : 0;          // v120: toifa (OFF categories/pnns/nova_group), qo'shilgan shakar taxmini, kletchatka
  return { r: { kod, nom, brend, ...m, ...q, pop, tam, fam: fam0, tf, sh, fb: fbr != null && fbr >= 0 && fbr <= 60 ? Math.round(fbr * 10) / 10 : null, nova: +o.nova_group || 0, t: +o.last_modified_t || 0 } };
}
/* mahsulot TURI (bitta harf) — «brend bo'yicha» qidiruvda («Фруктовый сад сок» → shu brendning ICHIMLIGI, sousi emas): OFF toifalari + nom so'zlaridan.
   d ichimlik · t choy/qahva · m sut mahsuloti · s shirinlik/pechenye/muzqaymoq · b non · o yog'/moy · n lapsha/makaron · r tayyor (pelmen, vareniki) · e go'sht/kolbasa · c yorma/xlopya · z sous · '' noma'lum */
const FAM = [['o', /\b(oil|fats?|butter|margarine)\b|масл|маргарин/], ['t', /\b(teas?|coffees?|чай|чаи|кофе|tea)\b|en:(teas?|coffees?)|чай|кофе|\bchoy\b|qahva/], ['d', /en:(beverages|juices|nectars|sodas|waters|fruit-juices|fruit-nectars|carbonated-drinks|non-alcoholic-beverages|sweetened-beverages|unsweetened-beverages|fruit-based-beverages)(,|\s|$)|sweetened beverages|fruit juices|waters and|напит|\bсок|нектар|лимонад|квас|\bкола|минерал|питьева/], ['s', /confection|chocolate|candy|sweet|biscuit|cookie|cake|wafer|ice-cream|dessert|snack|конфет|шоколад|печень|вафл|морожен|торт|пряник|зефир|мармелад|батончик|халв|пирожн|крекер|cracker|мёд|мед\b|honey|варень|джем|\bjam|moroj|muzqaym|ice cream|shokolad|pechen/],
  ['m', /dairy|milk|yogh?urt|cheese|kefir|cream|curd|молок|кефир|йогурт|творог|сыр|сливк|сметан|ряженк|простокваш|айран|\bsut\b|qatiq|qaymoq/], ['b', /bread|\bbun|loaf|хлеб|батон|лаваш|булк|сушки/],
  ['n', /pasta|noodle|макарон|лапш|спагетти|вермишел/], ['r', /dumpling|ravioli|пельмен|вареник|manti/], ['e', /meat|sausage|ham|fish|колбас|сосис|мясо|ветчин|рыб|тушен|консерв|котлет|наггетс/], ['c', /cereal|grain|flour|rice|buckwheat|oat|крупа|каша|хлопья|гречк|рис\b|мука|овсян/], ['z', /sauce|ketchup|mayonnaise|dressing|соус|кетчуп|майонез|заправк|горчиц/]];
function famOf(o) { const t = String(o.categories_tags || '') + ' ' + String(o.pnns_groups_2 || '') + ' ' + String(o.pnns_groups_1 || '') + ' ' + String(o.product_name || '') + ' ' + String(o.main_category || ''); const l = t.toLowerCase(); for (const [c, re] of FAM) if (re.test(l)) return c; return ''; }
/* tartib: ko'proq skanerlangan › to'liqroq › yangiroq */
const better = (a, b) => (b.pop - a.pop) || ((b.brend ? 1 : 0) - (a.brend ? 1 : 0)) || (b.tam - a.tam) || (b.t - a.t);
function tokens(r) { return S.key(r.nom + ' ' + r.brend).split(' ').filter((w) => w.length >= 2 && /^[a-z]/.test(w)); }
async function oqi(file) {
  const lines = zlib.gunzipSync(fs.readFileSync(file)).toString('utf8').split('\n').filter(Boolean);
  return lines.map((l) => JSON.parse(l));
}
function yasa(xom) {
  const sabab = {}, byKod = new Map();
  for (const o of xom) { const z = nomzod(o); if (z.x) { sabab[z.x] = (sabab[z.x] || 0) + 1; continue; } const ex = byKod.get(z.r.kod); if (!ex || better(z.r, ex) < 0) byKod.set(z.r.kod, z.r); }
  const grp = new Map();          // takror: brend + nom + kkal (10 ga yaxlit)
  for (const r of byKod.values()) { const k = S.key(r.brend) + '|' + S.key(r.nom) + '|' + Math.round(r.k / 10); const ex = grp.get(k); if (!ex || better(r, ex) < 0) grp.set(k, r); else sabab.takror = (sabab.takror || 0) + 1; }
  const items = [...grp.values()].sort(better);
  return { items, sabab, xom: xom.length };
}
/* pop — skanerlar sonining log2 darajasi (haftalik yangilanishda bo'laklar keraksiz o'zgarmasin) */
const row = (r) => [r.kod, r.nom, r.brend, r.k, r.p, r.f, r.c, r.qadoq, r.porsiya, r.birlik === 'ml' ? 1 : 0, r.pop > 0 ? Math.round(Math.log2(r.pop + 1)) : 0, r.fam || '', r.tf || '', r.sh || 0, r.fb == null ? '' : r.fb];          // 13–15: toifa, qo'shilgan shakar (g/100), kletchatka (g/100, '' — noma'lum)
function bolakla(items) {
  const sh = new Map(), add = (p, i) => { if (!sh.has(p)) sh.set(p, new Set()); sh.get(p).add(i); };
  items.forEach((r, i) => { tokens(r).forEach((w) => add(w.slice(0, 2), i)); });
  const out = {}, split = [];
  for (const [p, set] of sh) {
    if (set.size <= SPLIT) { out[p] = [...set]; continue; }
    split.push(p);
    for (const i of set) tokens(items[i]).forEach((w) => { if (w.slice(0, 2) === p) { const p3 = w.length >= 3 ? w.slice(0, 3) : p + '_'; (out[p3] = out[p3] || []); if (out[p3][out[p3].length - 1] !== i && !out[p3].includes(i)) out[p3].push(i); } });
  }
  return { out, split: split.sort() };
}
async function main(argv) {
  const arg = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : argv[i + 1]; };
  const inp = arg('--in', path.join(os.homedir(), '.cache/kalkifit-off/off-mdh.jsonl.gz')), outDir = path.resolve(arg('--out', path.join(__dirname, '../data/dokon')));
  const { items, sabab, xom } = yasa(await oqi(inp));
  const { out, split } = bolakla(items);
  const tfc = {}; items.forEach((r) => { tfc[r.tf || '-'] = (tfc[r.tf || '-'] || 0) + 1; });
  const stat = { xom, qabul: items.length, rad: sabab, toifa: tfc, toifasiz: Math.round((tfc['-'] || 0) / items.length * 1000) / 10 };
  console.log(JSON.stringify(stat));
  if (argv.includes('--quruq')) return stat;
  if (items.length < 1000) throw new Error('Juda kam mahsulot (' + items.length + ') — dump buzilganmi? Fayllar yozilmadi.');
  const tmp = outDir + '.tmp'; fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  const names = Object.keys(out).sort();
  for (const p of names) fs.writeFileSync(path.join(tmp, p + '.json'), JSON.stringify(out[p].sort((a, b) => a - b).map((i) => row(items[i]))));
  const d = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
  fs.writeFileSync(path.join(tmp, 'idx.json'), JSON.stringify({ v: d, n: items.length, b: names, s: split, manba: 'Open Food Facts', lic: 'ODbL 1.0', url: 'https://world.openfoodfacts.org', f: ['kod', 'nom', 'brend', 'k', 'p', 'f', 'c', 'qadoq', 'porsiya', 'ml', 'pop', 'fam', 'tf', 'sh', 'fb'] }));
  fs.writeFileSync(path.join(tmp, 'LICENSE.txt'), 'KalkiFit «Do\'kon mahsulotlari» qatlami — Open Food Facts (https://world.openfoodfacts.org) ma\'lumotlaridan filtrlangan qism.\n' +
    'Ma\'lumotlar bazasi Open Database License (ODbL) 1.0 asosida tarqatiladi: https://opendatacommons.org/licenses/odbl/1-0/\n' +
    'Alohida mazmun (individual contents) — Database Contents License (DbCL) 1.0: https://opendatacommons.org/licenses/dbcl/1-0/\n' +
    'Filtr va o\'zgartirishlar: tools/dokon-yasa.js (kalki.uz). Sana: ' + d + '. Mahsulotlar soni: ' + items.length + '.\n');
  fs.rmSync(outDir, { recursive: true, force: true }); fs.renameSync(tmp, outDir);
  const bytes = names.reduce((s, p) => s + fs.statSync(path.join(outDir, p + '.json')).size, 0);
  console.log('Yozildi: ' + outDir + ' — ' + names.length + ' bo\'lak, ' + Math.round(bytes / 1024) + ' KB, eng kattasi ' + Math.round(Math.max(...names.map((p) => fs.statSync(path.join(outDir, p + '.json')).size)) / 1024) + ' KB');
  return stat;
}
if (require.main === module) main(process.argv.slice(2)).catch((e) => { console.error('XATO:', e.message); process.exit(1); });
module.exports = { nomzod, makro, tilOk, yasa, bolakla, tokens, row };

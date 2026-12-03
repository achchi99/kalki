#!/usr/bin/env node
/* kalki.uz — KalkiFit «Do'kon mahsulotlari» 1-qadam: Open Food Facts to'liq CSV dumpini (≈1,5 GB gz) OQIM bilan o'qib,
 * faqat O'zbekiston / Rossiya / Qozog'iston mahsulotlarini (countries_tags) va kerakli ustunlarni ajratadi.
 * Dump diskka yozilmaydi (curl | gunzip | shu skript) — natija: ~/.cache/kalkifit-off/off-mdh.jsonl.gz (xom nomzodlar).
 *   node tools/dokon-off-yukla.js [--url <csv.gz>] [--out <fayl>]
 * Keyingi qadam: node tools/dokon-yasa.js (filtr, tekshiruv, qatlam fayllari). Haftalik: tools/dokon-haftalik.sh
 * Litsenziya: OFF — ODbL 1.0 (docs/dokon-qatlam.md). */
'use strict';
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib'), readline = require('readline');
const URL0 = 'https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz';
const UA = 'KalkiFit/1.0 (+https://kalki.uz/biz-haqimizda)';
const MAML = /(^|[,\t])en:(russia|uzbekistan|kazakhstan)(?=[,\t]|$)/;
const COLS = ['code', 'product_name', 'generic_name', 'quantity', 'brands', 'categories_tags', 'countries_tags', 'serving_quantity', 'pnns_groups_2',
  'states_tags', 'product_quantity', 'unique_scans_n', 'completeness', 'main_category', 'energy-kj_100g', 'energy-kcal_100g', 'energy_100g', 'fat_100g',
  'carbohydrates_100g', 'sugars_100g', 'fiber_100g', 'proteins_100g', 'salt_100g', 'alcohol_100g', 'nova_group', 'saturated-fat_100g', 'pnns_groups_1', 'last_modified_t', 'no_nutrition_data', 'data_quality_errors_tags'];
function main(argv) {
  const arg = (k, d) => { const i = argv.indexOf(k); return i < 0 ? d : argv[i + 1]; };
  const url = arg('--url', URL0), out = arg('--out', path.join(os.homedir(), '.cache/kalkifit-off/off-mdh.jsonl.gz')), tmp = out + '.tmp';
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const curl = spawn('curl', ['-sSL', '--fail', '-A', UA, url], { stdio: ['ignore', 'pipe', 'inherit'] });
  const gun = zlib.createGunzip(); curl.stdout.pipe(gun);
  const w = zlib.createGzip(); w.pipe(fs.createWriteStream(tmp));
  const rl = readline.createInterface({ input: gun, crlfDelay: Infinity });
  let idx = null, n = 0, k = 0;
  const t0 = Date.now();
  rl.on('line', (line) => {
    if (!idx) { const h = line.split('\t'); idx = COLS.map((c) => h.indexOf(c)); if (idx.some((i) => i < 0)) { console.error('Ustun yo\'q:', COLS.filter((c, j) => idx[j] < 0)); process.exit(2); } return; }
    n++; if (n % 500000 === 0) console.error(n + ' qator, ' + k + ' MDH, ' + Math.round((Date.now() - t0) / 1000) + ' s');
    if (!MAML.test(line)) return;
    const f = line.split('\t'), o = {}; COLS.forEach((c, j) => { const v = f[idx[j]]; if (v !== undefined && v !== '') o[c] = v; });
    if (!MAML.test(o.countries_tags || '')) return;
    k++; w.write(JSON.stringify(o) + '\n');
  });
  rl.on('close', () => { w.end(); w.on('finish', () => setTimeout(() => {
    if (n < 1000000) { console.error('XATO: dump to\'liq o\'qilmadi (' + n + ' qator)'); fs.rmSync(tmp, { force: true }); process.exit(1); }
    fs.renameSync(tmp, out); console.log('Tayyor: ' + n + ' qator, MDH: ' + k + ' → ' + out + ' (' + Math.round((Date.now() - t0) / 1000) + ' s)');
  }, 200)); });
  curl.on('exit', (c) => { if (c) { console.error('curl xato: ' + c); fs.rmSync(tmp, { force: true }); process.exit(1); } });
}
main(process.argv.slice(2));

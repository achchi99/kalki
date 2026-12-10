#!/usr/bin/env node
/* kalki.uz — test ishga tushirgich (CLAUDE.md "Testlar" bo'limi).
 *
 *   npm run test:tez     o'zgargan fayllarga qarab kerakli testlarni tanlaydi (maqsad < 15 daqiqa)
 *   npm run test:toliq   to'liq to'plam (parallel, 3 ta bir vaqtda)
 *   node tools/testlar.js tez --list        faqat nima tanlanishini ko'rsatadi
 *   node tools/testlar.js tez --base main   o'zgarishlarni main bilan solishtiradi (standart: origin/main bilan merge-base)
 *   node tools/testlar.js toliq --only pages,katta     (to'plamdan tanlab)
 *   TEST_JOBS=N — kafolatlangan ishchilar soni (standart: yadrolar − 1); TEST_JOBS_MAX — yuk ruxsat bersa ko'pi bilan (standart: 3 × ishchi)
 *   TEST_RETRY=0 — yiqilgan testni qayta urinmaslik (standart: 1 marta, natijada «qayta urinib o'tdi» deb belgilanadi)
 *
 * Tezlik (docs/testlar.md): og'ir sahifa testlari (pages, kontrast, katta, golden, qadam) slug bo'yicha, katta ilova testlari (kalkifit, verify-all)
 *   mustaqil bo'limlar bo'yicha (`bolak`, TEST_BOLAK=i/n) BO'LAKLARGA bo'linadi; eng uzunlari birinchi boshlanadi.
 *   Ishga tushirish YUKGA qarab: kamida TEST_JOBS, ko'pi bilan TEST_JOBS_MAX jarayon — bo'sh CPU ≥ 20 % va bo'sh xotira ≥ 1500 MB bo'lsa yangisi qo'shiladi
 *   (testlarning ~75 % vaqti kutish — CPU kam ishlatadi, shuning uchun jarayonlar yadrodan ko'p bo'lishi mumkin).
 *   Har ishga alohida vaqtinchalik papka (TMPDIR) va skrinshot papkasi (SKRINSHOT_DIR) — testlar bir-biriga va repoga yozmaydi.
 *   Yurish paytida kod o'zgarsa (tools/kod-kuzat.cjs) — yurish to'xtatiladi: eski kod natijasi kerak emas.
 *   Har test uchun CPU vaqti ham o'lchanadi; eng sekin 15 ta: node tools/testlar.js sekin   (oxirgi yurish: <tmp>/kalki-test-vaqt.json)
 *
 * QOIDALAR: bitta test yiqilsa — tuzat va FAQAT shuni qayta yurgiz (`--only <id>`); to'liq to'plamni qayta boshlama.
 * 15b (prerender: ru/oila-byudjet random demo soni) e'tiborga olinmaydi. Golden farqi faqat qadam matni yoki sanaga bog'liq
 * bo'lsa — xato emas ("ogohlantirish" sifatida chiqadi; qayta yozish: node tools/dizayn/oltin.mjs record . <slug>). */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { spawn, execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
if (args[0] === 'sekin') {                           // oxirgi yurishdagi eng sekin 15 ta test
  try { const j = JSON.parse(fs.readFileSync(path.join(os.tmpdir(), 'kalki-test-vaqt.json'), 'utf8')); console.log('Oxirgi yurish (' + j.mode + '), devor vaqti ' + (j.wall / 60).toFixed(1) + ' daqiqa');
    j.results.slice().sort((a, b) => b.s - a.s).slice(0, 15).forEach((r, i) => console.log(String(i + 1).padStart(2) + '. ' + r.id.padEnd(20) + String(r.s.toFixed(0)).padStart(6) + 's' + (r.cpu != null ? '  cpu ' + r.cpu.toFixed(0) + 's' : '') + (r.parts > 1 ? '  [' + r.parts + ' bo\'lak]' : ''))); } catch (e) { console.log('Hali yurish yo\'q: avval node tools/testlar.js tez|toliq'); }
  process.exit(0);
}
const MODE = args[0] === 'toliq' ? 'toliq' : 'tez';
const flag = (n) => { const i = args.indexOf('--' + n); return i < 0 ? null : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const CORES = os.cpus().length;
const JOBS_N = Math.max(1, Number(process.env.TEST_JOBS) || 3);          // kafolatlangan ishchilar (yuk/og'irlikka qaramay); undan keyin — og'irlik byudjeti (LOAD_CAP) va xotira/CPU bo'shligi bo'yicha
const JOBS_MAX = Math.max(JOBS_N, Number(process.env.TEST_JOBS_MAX) || 24);        // mutlaq yuqori chegara (kutish-bog'liq yengil testlar ko'p bo'lishi mumkin)
const LOAD_CAP = CORES * (Number(process.env.TEST_LOAD) || 1.2);          // v116: bir vaqtdagi ishlarning «CPU og'irligi» yig'indisi shundan oshmaydi (yadro × 1,2): to'liq to'plamning 80 % i CPU'ga tiralgan — oshirib yuborish (yuk 30+) faqat beqarorlik beradi
const RETRY = process.env.TEST_RETRY === '0' ? 0 : 1;
const ONLY = flag('only') ? String(flag('only')).split(',') : null;
const LIST = !!flag('list');
const D = 'tools/dizayn/';

const readJson = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const V2 = readJson(D + 'v2-pages.json').map((f) => f.replace(/\.html$/, ''));
const PAGES = readJson(D + 'pages.json');
const GOLD = new Set(fs.readdirSync(path.join(ROOT, D + 'oltin')).map((f) => f.replace(/\.(uz|ru)\.json$/, '')));
const STEPS = readJson('data/qadamlar.json');
const TYPE = Object.fromEntries(PAGES.map((p) => [p.slug, p.tur]));

/* ---------- test ro'yxati (to'liq to'plam) ----------
   t: taxminiy vaqt (soniya) — katta tartibida boshlanadi; mutex: bir vaqtda ishlamasligi kerak bo'lganlar («ketma-ket» guruh: hozir bo'sh —
   ilgari sticky/v2/pwa docs/ ga yozardi, endi SKRINSHOT_DIR); shard: slug bo'laklari; bolak: bo'lim bo'laklari (TEST_BOLAK); noRetry: qayta urinilmaydi
   (deterministik: golden, verify-all). */
const nodeJs = ['tools/test-avto.js', 'tools/test-doc-checks.js', 'tools/test-doc-handoff.js', 'tools/test-elektr-tarif.js', 'tools/test-gaz-tarif.js', 'tools/test-konditsioner-tanlash.js', 'tools/test-prognoz.js', 'tools/translit-test.js', 'tools/test-baza-hisob.js'];
const T = (id, file, o) => Object.assign({ id, cmd: ['node', file], t: 60 }, o || {});
const ALL = [
  T('verify-all', 'tools/verify-all.js', { t: 560, note15b: true, bolak: 3, noRetry: true }),          // repo barmoq izi (24-band) — testlar repoga yozmaydi; bo'limlar bo'yicha 3 bo'lak
  T('pages', D + 'test-pages.mjs', { t: 900, slugs: 'args', shard: 4 }),
  T('kontrast', D + 'test-kontrast.mjs', { t: 900, slugs: 'comma', shard: 4 }),
  T('kontrast-katta', D + 'test-kontrast.mjs', { t: 900, slugs: 'comma', shard: 4, env: { KATTA: '1' } }),
  T('katta', D + 'test-katta.mjs', { t: 900, slugs: 'args', shard: 3 }),
  T('golden', D + 'oltin.mjs', { t: 900, golden: true, shard: 3, noRetry: true }),
  T('sticky', D + 'test-sticky.mjs', { t: 400, shots: true }),   // skrinshotlar SKRINSHOT_DIR ga (runner: vaqtinchalik papka) — repo o'zgarmaydi, verify-all bilan birga yura oladi
  T('mobil', D + 'test-mobil.mjs', { t: 240 }),
  T('qadam', D + 'test-qadam.mjs', { t: 200, slugs: 'args', shard: 2 }),
  T('modetip', D + 'test-modetip.mjs', { t: 40 }),
  T('sarlavha', D + 'test-sarlavha.mjs', { t: 90 }),
  T('v2', D + 'test-v2.mjs', { t: 150, shots: true }),
  T('cyr', D + 'test-cyr.mjs', { t: 60 }),
  T('sw', D + 'test-sw.mjs', { t: 40 }),
  T('baza-yangilanish', D + 'test-baza-yangilanish.mjs', { t: 60 }),
  T('tahlil-ulashish', D + 'test-tahlil-ulashish.mjs', { t: 90 }), T('tahlil-mantiq', 'tools/test-tahlil-mantiq.js', { t: 5 }),
  T('pwa', D + 'test-pwa.mjs', { t: 40, shots: true }),
  T('404', D + 'test-404.mjs', { t: 30 }),
  T('elektr', D + 'test-elektr.mjs'), T('gaz', D + 'test-gaz.mjs'), T('prognoz', D + 'test-prognoz.mjs', { t: 120 }),
  T('konditsioner', D + 'test-konditsioner.mjs'), T('quyosh', D + 'test-quyosh.mjs'), T('avto-elektro', D + 'test-avto-elektro.mjs'),
  T('ishonch', D + 'test-ishonch.mjs'), T('nasiya', D + 'test-nasiya.mjs', { t: 45 }),
  T('menyu-hover', D + 'test-menyu-hover.mjs', { t: 60 }),
  T('sodda', D + 'test-sodda.mjs', { t: 70 }),
  T('rozgor-core', D + 'test-rozgor-core.mjs', { t: 15 }), T('rozgor', D + 'test-rozgor.mjs', { t: 90 }),
  T('kalkifit-core', D + 'test-kalkifit-core.mjs', { t: 20 }), T('sayt-kalkifit', D + 'test-sayt-kalkifit.mjs', { t: 120, noRetry: true }), T('sayt-sogliq', D + 'test-sayt-sogliq.mjs', { t: 150 }), T('maslahat', D + 'test-maslahat.mjs', { t: 120 }), T('maslahatchi', D + 'test-maslahatchi.mjs', { t: 240 }), T('til-aralash', D + 'test-til-aralash.mjs', { t: 300 }), T('usul', 'tools/test-usul.js', { t: 30 }), T('sushi', 'tools/test-sushi.js', { t: 30 }), T('baza-v109', 'tools/test-baza-v109.js', { t: 20 }), T('reja', 'tools/test-reja.js', { t: 15 }), T('maqsad-ui', D + 'test-maqsad-ui.mjs', { t: 150 }), T('nazorat-push', D + 'test-nazorat-push.mjs', { t: 10 }), T('qidiruv-topilmadi-ui', D + 'test-qidiruv-topilmadi-ui.mjs', { t: 60 }), T('dokon', 'tools/test-dokon.js', { t: 20 }), T('dokon-ui', D + 'test-dokon-ui.mjs', { t: 90 }), T('taom-umumiy-api', D + 'test-taom-umumiy-api.mjs', { t: 20 }), T('manba-oyna', D + 'test-manba-oyna.mjs', { t: 120 }), T('taom-kutadi-ui', D + 'test-taom-kutadi-ui.mjs', { t: 60 }), T('sushi-ui', D + 'test-sushi-ui.mjs', { t: 240 }), T('usul-ui', D + 'test-usul-ui.mjs', { t: 180 }), T('qadam-qolda', D + 'test-qadam-qolda.mjs', { t: 120 }), T('zaxira-eslatma', D + 'test-zaxira-eslatma.mjs', { t: 120 }), T('sigmaslik', D + 'test-sigmaslik.mjs', { t: 600, bolak: 3, tezArgs: ['--tez'], tezCpu: 300 }), T('bosish', D + 'test-bosish.mjs', { t: 400 }), T('yangi-qurilma', D + 'test-yangi-qurilma.mjs', { t: 400 }), T('brend-muzqaymoq', 'tools/test-brend-muzqaymoq.js', { t: 30 }), T('brend-muzqaymoq-ui', D + 'test-brend-muzqaymoq-ui.mjs', { t: 200 }), T('shtrix-bahroma', D + 'test-shtrix-bahroma.mjs', { t: 20 }), T('qidiruv-xh', 'tools/test-qidiruv-xh.js', { t: 15 }), T('sw-data-versiya', 'tools/test-sw-data-versiya.js', { t: 10 }), T('grafik', 'tools/test-grafik.js', { t: 10 }), T('oqibat', 'tools/test-oqibat.js', { t: 10 }), T('ekstremal', 'tools/test-ekstremal.js', { t: 15 }), T('faollik', 'tools/test-faollik.js', { t: 10 }), T('eslint-kalkifit', 'tools/test-eslint-kalkifit.js', { t: 8 }), T('lugat', 'tools/test-lugat.js', { t: 10 }), T('maslahat-holat', 'tools/test-maslahat-holat.js', { t: 30 }), T('audit-v123', D + 'test-audit-v123.mjs', { t: 300 }), T('demo-til', D + 'test-demo-til.mjs', { t: 90 }), T('qidiruv-kirill', 'tools/test-qidiruv-kirill.js', { t: 60 }), T('hafta-holat', D + 'test-hafta-holat.mjs', { t: 120 }), T('faollik-demo', D + 'test-faollik-demo.mjs', { t: 120 }), T('faollik-ui', D + 'test-faollik-ui.mjs', { t: 60 }), T('ekstremal-ui', D + 'test-ekstremal-ui.mjs', { t: 70 }), T('oqibat-ui', D + 'test-oqibat-ui.mjs', { t: 60 }), T('yangi-grafik', D + 'test-yangi-grafik.mjs', { t: 300 }), T('tahlil-ab', D + 'test-tahlil-ab.mjs', { t: 300 }), T('gun-almash', D + 'test-gun-almash.mjs', { t: 600 }), T('audit-izoh', D + 'test-audit-izoh.mjs', { t: 90 }), T('kalkifit-api', D + 'test-kalkifit-api.mjs', { t: 5 }), T('orinbosar', D + 'test-orinbosar.mjs', { t: 5 }), T('baza-mantiq', D + 'test-baza-mantiq.mjs', { t: 5 }), T('kalkifit-v87', D + 'test-kalkifit-v87.mjs', { t: 90 }), T('eslatma', D + 'test-eslatma.mjs', { t: 5 }), T('eslatma-ui', D + 'test-eslatma-ui.mjs', { t: 120 }), T('baza-ishonch', D + 'test-baza-ishonch.mjs', { t: 60 }), T('shtrix-api', D + 'test-shtrix-api.mjs', { t: 15 }), T('shtrix-ui', D + 'test-shtrix-ui.mjs', { t: 90 }), T('yeymiz-malumot', D + 'test-yeymiz-malumot.mjs', { t: 10 }), T('hisob', D + 'test-hisob.mjs', { t: 30 }), T('onboarding2', D + 'test-onboarding2.mjs', { t: 300 }), T('onboarding-parda', D + 'test-onboarding-parda.mjs', { t: 20 }), T('retsept', D + 'test-retsept.mjs', { t: 150 }), T('retsept-core', 'tools/test-retsept-core.js', { t: 5 }), T('retsept-api', D + 'test-retsept-api.mjs', { t: 5 }), T('soddalik2', D + 'test-soddalik2.mjs', { t: 150, noRetry: true }), T('yemaydi', D + 'test-yemaydi.mjs', { t: 300 }), T('yeymiz', D + 'test-yeymiz.mjs', { t: 300 }), T('uyda-pp', D + 'test-uyda-pp.mjs', { t: 200 }), T('ux-v44', D + 'test-ux-v44.mjs', { t: 300 }), T('qator-bosish', D + 'test-qator-bosish.mjs', { t: 300 }), T('plato', D + 'test-plato.mjs', { t: 300 }), T('plato-core', 'tools/test-plato-core.js', { t: 10 }), T('tartib', D + 'test-tartib.mjs', { t: 300 }), T('tartib-core', 'tools/test-tartib-core.js', { t: 10 }), T('limit-v51', 'tools/test-limit-v51.js', { t: 10 }), T('limit-v62', 'tools/test-limit-v62.js', { t: 10 }), T('tarix2', 'tools/test-tarix2.js', { t: 10 }), T('baza1', D + 'test-baza1.mjs', { t: 15 }), T('baza2', D + 'test-baza2.mjs', { t: 15 }), T('baza3', D + 'test-baza3.mjs', { t: 15 }), T('baza4', D + 'test-baza4.mjs', { t: 15 }), T('kalkifit-topilmadi', D + 'test-kalkifit-topilmadi.mjs', { t: 15 }), T('ai-cheksiz', D + 'test-ai-cheksiz.mjs', { t: 5 }), T('birinchi-karta', D + 'test-birinchi-karta.mjs', { t: 15 }), T('rasm-limit', D + 'test-rasm-limit.mjs', { t: 5 }), T('rasm-xato', D + 'test-rasm-xato.mjs', { t: 15 }), T('rasm-xato-ui', D + 'test-rasm-xato-ui.mjs', { t: 20 }), T('haftangiz', D + 'test-haftangiz.mjs', { t: 15 }), T('haftangiz-ulash', D + 'test-haftangiz-ulash.mjs', { t: 40 }), T('rasm-limit-ui', D + 'test-rasm-limit-ui.mjs', { t: 10 }), T('qidiruv-v74', D + 'test-qidiruv-v74.mjs', { t: 5 }), T('yorliq-api', D + 'test-yorliq-api.mjs', { t: 10 }), T('aktivatsiya', D + 'test-aktivatsiya.mjs', { t: 10 }), T('birinchi-kun', D + 'test-birinchi-kun.mjs', { t: 150 }), T('maxfiylik-tuzatish', D + 'test-maxfiylik-tuzatish.mjs', { t: 120 }), T('aktivatsiya-ui', D + 'test-aktivatsiya-ui.mjs', { t: 120 }), T('yorliq', D + 'test-yorliq.mjs', { t: 150 }), T('tarmoq', D + 'test-tarmoq.mjs', { t: 20 }), T('tarix2-ui', D + 'test-tarix2.mjs', { t: 110 }), T('limit-v62-ui', D + 'test-limit-v62.mjs', { t: 60 }), T('qadam-idempotent', 'tools/test-qadam-idempotent.js', { t: 10 }), T('qidiruv-topilmadi', 'tools/test-qidiruv-topilmadi.js', { t: 10 }), T('qidiruv-xato', 'tools/test-qidiruv-xato.js', { t: 30 }), T('yoglilik-monoton', 'tools/test-yoglilik-monoton.js', { t: 10 }), T('kletchatka', 'tools/test-kletchatka.js', { t: 20 }), T('kletchatka-ui', D + 'test-kletchatka-ui.mjs', { t: 200 }), T('sifat', 'tools/test-sifat.js', { t: 20 }), T('tavsiya', 'tools/test-tavsiya.js', { t: 40 }), T('sifat-ui', D + 'test-sifat-ui.mjs', { t: 200 }), T('v52-ui', D + 'test-v52.mjs', { t: 250 }), T('afsona', D + 'test-afsona.mjs', { t: 300 }), T('mashq', 'tools/test-mashq.js', { t: 15 }), T('mashq-ui', D + 'test-mashq.mjs', { t: 300 }), T('tahrir', D + 'test-tahrir.mjs', { t: 120 }), T('batareya', D + 'test-batareya.mjs', { t: 60 }), T('mashq2', D + 'test-mashq2.mjs', { t: 90 }), T('mashq-skrinshot', D + 'test-mashq-skrinshot.mjs', { t: 200 }), T('qadam-ruxsat', D + 'test-qadam-ruxsat.mjs', { t: 150 }), T('qadam-idempotent-ui', D + 'test-qadam-idempotent.mjs', { t: 200 }), T('limit-v51-ui', D + 'test-limit-v51.mjs', { t: 300 }), T('qadam-karta', D + 'test-qadam-karta.mjs', { t: 300 }), T('profil-v50', D + 'test-profil-v50.mjs', { t: 300 }), T('orinbosar-ui', D + 'test-orinbosar-ui.mjs', { t: 120 }), T('push', D + 'test-push.mjs', { t: 5 }), T('kalkifit-dizayn2', D + 'test-kalkifit-dizayn2.mjs', { t: 200 }), T('push-ui', D + 'test-push-ui.mjs', { t: 150 }), T('kalkifit', D + 'test-kalkifit.mjs', { t: 250, bolak: 4 }), T('kalkifit-qidiruv', D + 'test-kalkifit-qidiruv.mjs', { t: 60 }), T('kalkifit-porsiya', D + 'test-kalkifit-porsiya.mjs', { t: 120 }), T('kalkifit-odatdagi', D + 'test-kalkifit-odatdagi.mjs', { t: 120 }), T('kalkifit-baza', D + 'test-kalkifit-baza.mjs', { t: 200 }), T('kalkifit-idish', D + 'test-kalkifit-idish.mjs', { t: 200 }), T('kalkifit-soddalik', D + 'test-kalkifit-soddalik.mjs', { t: 300 }), T('kalkifit-hazil', D + 'test-kalkifit-hazil.mjs', { t: 200, noRetry: true }), T('kalkifit-tuzatish', D + 'test-kalkifit-tuzatish.mjs', { t: 300 }), T('install', D + 'test-install.mjs', { t: 90 }), T('migrate', D + 'test-migrate.mjs', { t: 120, noRetry: true }), T('zaxira', D + 'test-zaxira.mjs', { t: 300 }), T('zaxira-api', D + 'test-zaxira-api.mjs', { t: 20 }), T('ilova', D + 'test-ilova.mjs', { t: 200 }), T('til', D + 'test-til.mjs', { t: 200 }), T('til-ekran', D + 'test-til-ekran.mjs', { t: 90 }), T('qadam-auto', D + 'test-qadam-auto.mjs', { t: 120 }), T('baza-kengaytma', D + 'test-baza-kengaytma.mjs', { t: 20 }), T('ai-limit', D + 'test-ai-limit.mjs', { t: 20 }), T('rasm-variant', D + 'test-rasm-variant.mjs', { t: 120 }), T('rasm-android', D + 'test-rasm-android.mjs', { t: 120 }), T('joylashuv', D + 'test-kalkifit-joylashuv.mjs', { t: 300 }), T('android-sifat', D + 'test-kalkifit-android-sifat.mjs', { t: 200 }), T('qadam-ulash', D + 'test-qadam-ulash.mjs', { t: 200 }), T('qadam-soat', D + 'test-qadam-soat.mjs', { t: 150 }), T('suv-ichimlik', D + 'test-suv-ichimlik.mjs', { t: 200 }), T('kun-karta', D + 'test-kun-karta.mjs', { t: 200 }), T('haftalik', D + 'test-haftalik.mjs', { t: 200 }), T('menyu', D + 'test-menyu.mjs', { t: 200 }), T('ovoz', D + 'test-ovoz.mjs', { t: 260 }), T('google', D + 'test-google.mjs', { t: 260 }), T('stat', D + 'test-stat.mjs', { t: 60 }), T('admin', D + 'test-admin.mjs', { t: 10 }), T('admin-ui', D + 'test-admin-ui.mjs', { t: 40 }), T('stat-ui', D + 'test-stat-ui.mjs', { t: 150 }), T('baza-turk', D + 'test-baza-turk.mjs', { t: 30 }), T('sut-sport', D + 'test-sut-sport.mjs', { t: 200 }), T('akkaunt-api', D + 'test-akkaunt-api.mjs', { t: 60 }), T('akkaunt-ui', D + 'test-akkaunt-ui.mjs', { t: 300 }), T('akkaunt-b-ui', D + 'test-akkaunt-b-ui.mjs', { t: 500 }), T('tema', D + 'test-tema.mjs', { t: 400 }), T('ilovalar-ui', D + 'test-ilovalar-ui.mjs', { t: 60 }), T('yangilik', D + 'test-yangilik.mjs', { t: 200 }), T('yangilik-qoida', D + 'test-yangilik-qoida.mjs', { t: 5 }), T('tanishtiruv', D + 'test-kalkifit-tanishtiruv.mjs', { t: 120 }), T('qidiruv-sifat', 'tools/test-qidiruv-sifat.js', { t: 10 }), T('qidiruv-miqdor', 'tools/test-qidiruv-miqdor.js', { t: 5 }), T('dizayn-tizim', D + 'test-kalkifit-dizayn-tizim.mjs', { t: 120 }), T('safe-top', D + 'test-kalkifit-safe-top.mjs', { t: 60 }), T('zaxira-himoya', D + 'test-kalkifit-zaxira-himoya.mjs', { t: 60 }), T('merge', D + 'test-kalkifit-merge.mjs', { t: 5 }), T('invariant', D + 'test-kalkifit-invariant.mjs', { t: 300 }), T('qadam-mashq', D + 'test-kalkifit-qadam-mashq.mjs', { t: 200 }), T('sinxron', D + 'test-kalkifit-sinxron.mjs', { t: 300 }), T('tozalash', D + 'test-kalkifit-tozalash.mjs', { t: 120 }), T('grafit', D + 'test-kalkifit-grafit.mjs', { t: 150 }), T('qoshish', D + 'test-kalkifit-qoshish.mjs', { t: 150 }),   // KalkiFit ilovasi: hisob (5 soat mintaqasi), AI endpoint, Playwright
    // Ro'zg'or ilovasi: hisob (5 soat mintaqasi) va Playwright   // oila-byudjet: sodda oqim (390px), saqlash/ulashish moslik   // yuqori menyu dropdown: kursor sekin tushganda yopilmasligi (nav.js / site.css)
  T('links-runtime', D + 'test-links-runtime.mjs'), T('download', D + 'test-download.mjs'),
  T('verify-404', 'tools/verify-404.js', { t: 20 }),
  T('cyr-aralash', 'tools/test-cyr-aralash.js', { t: 5 }),      // ЎЗ: bitta so'zda lotin+kirill yo'q; o'zbekcha matnda link/app/dark/TG/UZS yo'q
  { id: 'node-testlar', cmd: ['sh', '-c', nodeJs.map((f) => 'node ' + f).join(' && ')], t: 30 }
];
const byId = Object.fromEntries(ALL.map((j) => [j.id, j]));
/* rejalashtirish tartibi: oxirgi to'liq yurishdagi HAQIQIY vaqt (tools/testlar-vaqt.json) — eng uzun test birinchi boshlanadi */
try { const tv = readJson('tools/testlar-vaqt.json'), est = tv.vaqt, cp = tv.cpu || {}; ALL.forEach((j) => { if (est[j.id] > 0) j.t = est[j.id] * (j.shard || j.bolak || 1); if (cp[j.id] > 0 && est[j.id] > 0) j.w = Math.min(4, Math.max(0.25, cp[j.id] / est[j.id])); }); } catch (e) { /* eski taxminlar */ }          // w — og'irlik: bo'lak boshiga CPU-soniya / devor soniya (≈ o'rtacha band yadrolar)          // est — bo'lak boshiga; j.t — butun test

/* ---------- o'zgargan fayllar ---------- */
function git(...a) { try { return execFileSync('git', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); } catch (e) { return ''; } }
function changedFiles() {
  if (flag('files')) return { files: String(flag('files')).split(','), base: '--files' };   // sinov uchun: o'zgargan fayllar ro'yxatini qo'lda berish
  const set = new Set();
  let base = flag('base');
  if (!base || base === true) {
    const mb = git('merge-base', 'HEAD', 'origin/main').trim(), head = git('rev-parse', 'HEAD').trim(), br = git('rev-parse', '--abbrev-ref', 'HEAD').trim();
    // feature branch: main'dan ajralgandan beri; main'ning o'zida (yoki branch'da hali commit yo'q) — oxirgi commit + saqlanmagan o'zgarishlar
    base = mb && mb !== head ? mb : (br && br !== 'main' && mb ? head : 'HEAD~1');
  }
  git('diff', '--name-only', base).split('\n').forEach((f) => f && set.add(f));
  git('diff', '--name-only').split('\n').forEach((f) => f && set.add(f));               // saqlanmagan o'zgarishlar
  git('ls-files', '--others', '--exclude-standard').split('\n').forEach((f) => f && set.add(f));
  return { files: [...set], base };
}

/* assets/<modul>.js -> shu modulning testlari. Ro'yxatda YO'Q assets/*.js — umumiy hisoblanadi (to'liq to'plam). */
const MODULE_TESTS = {
  'tools/dizayn/test-shtrix-bahroma.mjs': ['shtrix-bahroma'], 'migrations/shtrix-bahroma-medovik.sql': ['shtrix-bahroma'],
  'assets/kalkifit-oqibat.js': ['oqibat', 'oqibat-ui', 'sigmaslik', 'til-aralash', 'merge'], 'tools/test-oqibat.js': ['oqibat'], 'tools/dizayn/test-oqibat-ui.mjs': ['oqibat-ui'], 'assets/kalkifit-grafik.js': ['grafik', 'yangi-grafik', 'sigmaslik', 'til-aralash', 'gun-almash'], 'assets/kalkifit-tahlil.js': ['grafik', 'tahlil-ab', 'sigmaslik', 'til-aralash'], 'tools/dizayn/test-tahlil-ab.mjs': ['tahlil-ab'], 'tools/test-grafik.js': ['grafik'], 'tools/dizayn/test-yangi-grafik.mjs': ['yangi-grafik'], 'tools/dizayn/yangi-namuna.mjs': ['yangi-grafik', 'sigmaslik', 'gun-almash'],
  'tools/test-qidiruv-xh.js': ['qidiruv-xh'], 'tools/dizayn/test-tahlil-ulashish.mjs': ['tahlil-ulashish'], 'tools/test-tahlil-mantiq.js': ['tahlil-mantiq'], 'tools/dizayn/test-baza-yangilanish.mjs': ['baza-yangilanish'], 'ilova/ovqatlar-versiya.json': ['baza-yangilanish'], 'tools/test-sw-data-versiya.js': ['sw-data-versiya'], 'tools/sw-version.js': ['sw-data-versiya', 'sw'],
  'tools/test-brend-muzqaymoq.js': ['brend-muzqaymoq'], 'tools/dizayn/test-brend-muzqaymoq-ui.mjs': ['brend-muzqaymoq-ui'], 'tools/ovqatlar-brend.js': ['brend-muzqaymoq'],
  'tools/dizayn/test-maslahatchi.mjs': ['maslahatchi'], 'tools/dizayn/test-qadam-qolda.mjs': ['qadam-qolda'], 'tools/dizayn/test-zaxira-eslatma.mjs': ['zaxira-eslatma'], 'assets/kalkifit-maslahat-matn.js': ['maslahatchi', 'maslahat', 'sifat', 'til-aralash'], 'data/baza-usul.json': ['usul', 'usul-ui', 'kalkifit-baza'], 'tools/ovqatlar-kengaytma9.js': ['sushi', 'sushi-ui', 'kalkifit-baza', 'baza-mantiq', 'yemaydi'], 'tools/retsept-v108.js': ['sushi'], 'tools/test-sushi.js': ['sushi'], 'tools/ovqatlar-kengaytma10.js': ['baza-v109', 'sushi', 'kalkifit-baza', 'baza-mantiq', 'yemaydi'], 'tools/retsept-v109.js': ['baza-v109'], 'assets/kalkifit-reja.js': ['reja', 'maqsad-ui', 'sigmaslik'], 'assets/kalkifit-maqsad.js': ['maqsad-ui', 'sigmaslik', 'til-aralash'], 'tools/test-reja.js': ['reja'], 'tools/dizayn/test-maqsad-ui.mjs': ['maqsad-ui'], 'tools/dizayn/reja-namuna.mjs': ['maqsad-ui', 'sigmaslik'], 'tools/dizayn/test-nazorat-push.mjs': ['nazorat-push'], 'tools/test-baza-v109.js': ['baza-v109'], 'tools/dizayn/test-qidiruv-topilmadi-ui.mjs': ['qidiruv-topilmadi-ui'], 'assets/kalkifit-dokon.js': ['dokon', 'dokon-ui', 'sw', 'ekstremal'], 'assets/kalkifit-toifa.js': ['ekstremal', 'ekstremal-ui', 'dokon', 'shtrix-ui', 'sw', 'sigmaslik'], 'assets/kalkifit-faollik.js': ['faollik', 'faollik-ui', 'faollik-demo', 'sigmaslik', 'til-aralash', 'sw'], 'tools/test-faollik.js': ['faollik'], 'tools/test-eslint-kalkifit.js': ['eslint-kalkifit'], 'tools/test-lugat.js': ['lugat'], 'docs/lugat.md': ['lugat'], 'tools/test-maslahat-holat.js': ['maslahat-holat'], 'tools/dizayn/test-audit-v123.mjs': ['audit-v123'], 'tools/dizayn/test-demo-til.mjs': ['demo-til'], 'tools/test-qidiruv-kirill.js': ['qidiruv-kirill'], 'tools/qidiruv-hisobot.js': ['qidiruv-kirill'], 'tools/dokon-natijasiz.js': ['qidiruv-kirill', 'dokon'], 'tools/dokon/sinov-200-asos.json': ['qidiruv-kirill'], 'tools/ovqatlar-kengaytma8b.js': ['qidiruv-kirill', 'baza-mantiq'], 'tools/ovqatlar-alias.json': ['qidiruv-kirill'], 'docs/qidiruv-kirill.md': [], 'tools/dizayn/test-hafta-holat.mjs': ['hafta-holat'], 'assets/kalkifit-intro.js': ['tanishtiruv', 'audit-v123', 'soddalik2'], 'assets/kalkifit-tahlil.js': ['audit-v123', 'tahlil-ab', 'yangi-grafik', 'grafik'], 'tools/var-yopilish.cjs': ['eslint-kalkifit'], 'eslint.config.cjs': ['eslint-kalkifit'], 'tools/dizayn/test-faollik-demo.mjs': ['faollik-demo'], 'assets/lang.js': ['faollik-demo', 'demo-til'], 'tools/dizayn/test-faollik-ui.mjs': ['faollik-ui'], 'assets/kalkifit-ekstremal.js': ['ekstremal', 'ekstremal-ui', 'sigmaslik', 'til-aralash', 'sw'], 'tools/test-ekstremal.js': ['ekstremal'], 'tools/dizayn/test-ekstremal-ui.mjs': ['ekstremal-ui'], 'tools/dokon-yasa.js': ['dokon', 'ekstremal'], 'docs/ekstremal.md': [], 'functions/api/kalkifit-yorliq.js': ['taom-umumiy-api', 'yorliq-api', 'shtrix-api'], 'functions/api/kalkifit-admin.js': ['taom-umumiy-api', 'yorliq-api', 'taom-kutadi-ui'], 'migrations/taom-umumiy.sql': ['taom-umumiy-api'], 'migrations/taom-umumiy-kutadi.sql': ['taom-umumiy-api'], 'tools/taom-kutadi-xabar.js': ['taom-umumiy-api'], 'admin/kalkifit-takliflar.html': ['taom-kutadi-ui', 'yorliq-api', 'admin', 'admin-ui'], 'assets/translit.js': ['manba-oyna', 'til-aralash', 'cyr-aralash'], 'tools/test-dokon.js': ['dokon'], 'tools/dizayn/test-sushi-ui.mjs': ['sushi-ui'], 'tools/usul-yasa.js': ['usul', 'usul-ui'], 'tools/test-usul.js': ['usul'], 'tools/dizayn/test-usul-ui.mjs': ['usul-ui'], 'tools/dizayn/test-til-aralash.mjs': ['til-aralash'], 'assets/kalkifit-ism.js': ['til-aralash', 'maslahatchi', 'eslatma'], 'tools/maslahat-uslub.cjs': ['maslahatchi', 'kalkifit-hazil', 'til-aralash', 'tavsiya'], 'data/eslatmalar.json': ['eslatma', 'maslahatchi', 'til-aralash'], 'assets/kalkifit-hafta.js': ['haftangiz', 'til-aralash', 'hafta-holat'], 'assets/kalkifit-hikoya.js': ['haftangiz', 'haftangiz-ulash', 'til-aralash', 'hafta-holat'], 'data/maslahatchi-matn.json': ['maslahatchi', 'sifat', 'tavsiya', 'oqibat', 'til-aralash', 'ekstremal', 'ekstremal-ui', 'faollik', 'faollik-ui', 'maslahat-holat'], 'tools/dizayn/test-sigmaslik.mjs': ['sigmaslik'], 'tools/dizayn/test-bosish.mjs': ['bosish'], 'tools/dizayn/test-gun-almash.mjs': ['gun-almash'], 'tools/dizayn/test-yangi-qurilma.mjs': ['yangi-qurilma'], 'tools/dizayn/sigmaslik-yadro.mjs': ['sigmaslik'], 'assets/kalkifit-shtrix.js': ['shtrix-ui', 'shtrix-api', 'sw'], 'assets/kalkifit-hikoya.js': ['haftangiz', 'haftangiz-ulash', 'audit-izoh'], 'assets/kalkifit-hafta.js': ['haftangiz', 'haftangiz-ulash', 'audit-izoh'], 'tools/dizayn/test-audit-izoh.mjs': ['audit-izoh'], 'tools/dizayn/test-sayt-kalkifit.mjs': ['sayt-kalkifit'], 'tools/dizayn/test-sayt-sogliq.mjs': ['sayt-sogliq'], 'tools/dizayn/test-maslahat.mjs': ['maslahat'], 'assets/kalkifit-maslahat.js': ['tahlil-ulashish', 'tahlil-mantiq', 'maslahat', 'kletchatka', 'sifat', 'sifat-ui', 'maslahat-holat', 'audit-v123'], 'assets/meyor-core.js': ['reja', 'sayt-sogliq', 'kalkifit-core', 'sayt-kalkifit'], 'tools/taom-sahifa-yasa.js': ['sayt-sogliq'], 'tools/sogliq-kalk-yasa.js': ['sayt-sogliq'], 'tvi-kalkulyator.html': ['sayt-sogliq'], 'ideal-vazn-kalkulyator.html': ['sayt-sogliq'], 'suv-meyori-kalkulyator.html': ['sayt-sogliq'], 'assets/kf-blok.js': ['sayt-kalkifit'], 'assets/nav.js': ['sayt-kalkifit'], 'assets/stat-kun.js': ['sayt-kalkifit'], 'functions/api/stat.js': ['sayt-kalkifit'], 'kaloriya-kalkulyator.html': ['sayt-kalkifit', 'kalkifit', 'sayt-sogliq'], 'alkogol-kalkulyator.html': ['sayt-kalkifit'], 'tools/ovqatlar-alias.json': ['sayt-kalkifit', 'qidiruv-xato', 'yoglilik-monoton'], 'functions/api/shtrix.js': ['shtrix-api', 'yorliq-api', 'shtrix-ui'], 'functions/api/push/[amal].js': ['push', 'eslatma', 'nazorat-push'], 'functions/_lib/eslatma-qoida.js': ['eslatma'], 'tools/push-yubor.js': ['push', 'eslatma', 'nazorat-push'], 'data/eslatmalar.json': ['eslatma', 'eslatma-ui'], 'functions/api/kalkifit-yorliq.js': ['yorliq-api', 'shtrix-api'], 'assets/vendor/zbar/zbar.js': ['shtrix-ui'], 'assets/nasiya-hisob.js': ['nasiya'], 'assets/orinbosar-core.js': ['orinbosar', 'orinbosar-ui'], 'assets/cheklov-core.js': ['yeymiz-malumot', 'yeymiz'], 'assets/yeymiz-core.js': ['yeymiz-malumot', 'yeymiz', 'uyda-pp'], 'assets/uyda-pp-core.js': ['uyda-pp'], 'data/uyda-pp.json': ['uyda-pp'], 'tools/uyda-pp-manba.js': ['uyda-pp'], 'tools/uyda-pp-yasa.js': ['uyda-pp'], 'data/yeymiz.json': ['yeymiz-malumot', 'yeymiz'], 'assets/kalkifit-retsept.js': ['retsept', 'soddalik2'], 'assets/retsept-core.js': ['retsept-core', 'retsept-api', 'retsept'], 'data/retsept-masalliq.json': ['retsept-core', 'retsept-api', 'retsept'], 'functions/api/retsept.js': ['rasm-limit', 'retsept-api'], 'tools/retsept-yasa.js': ['retsept-core'], 'assets/kalkifit-demo.js': ['soddalik2', 'faollik-demo', 'sigmaslik', 'audit-v123', 'demo-til'], 'assets/kalkifit-intro.js': ['soddalik2', 'tanishtiruv'], 'assets/kalkifit-yeymiz.js': ['tartib', 'uyda-pp', 'retsept', 'yemaydi', 'onboarding2', 'yeymiz', 'orinbosar-ui', 'push-ui', 'kalkifit-soddalik', 'menyu', 'stat-ui'], 'assets/hisob-kun.js': ['hisob', 'yeymiz', 'onboarding2'], 'assets/num-slider.js': ['onboarding2', 'kalkifit', 'kalkifit-soddalik'], 'tools/dizayn/ob-yordam.mjs': ['onboarding2', 'kalkifit', 'yeymiz'], 'functions/api/hisob.js': ['hisob', 'admin'], 'functions/_lib/admin-auth.js': ['admin', 'stat', 'hisob', 'akkaunt-api', 'push'], 'functions/_lib/qurilma-tur.js': ['admin', 'stat'], 'functions/api/admin/[amal].js': ['rasm-limit', 'ai-cheksiz', 'admin', 'admin-ui'], 'admin/kalkifit-statistika.html': ['admin', 'admin-ui', 'stat-ui', 'aktivatsiya-ui'], 'tools/dizayn/test-admin-ui.mjs': ['admin-ui'], 'admin/kalkifit-takliflar.html': ['admin'], 'migrations/admin-stat.sql': ['admin', 'stat'], 'migrations/manba.sql': ['admin', 'stat', 'admin-ui'], 'tools/hisob-hisobot.js': ['hisob'], 'migrations/hisob.sql': ['hisob'], 'migrations/push-yeymiz.sql': ['push'], 'assets/uyda-core.js': ['yeymiz-malumot', 'yeymiz'], 'data/cheklov-teglar.json': ['yeymiz-malumot', 'yeymiz', 'yemaydi'], 'data/uyda.json': ['yeymiz-malumot', 'yeymiz'], 'tools/cheklov-teglar.js': ['yeymiz-malumot'], 'tools/uyda-yasa.js': ['yeymiz-malumot'], 'assets/partners.json': ['yeymiz-malumot'], 'assets/rozgor-core.js': ['rozgor-core', 'rozgor'], 'assets/rozgor-app.js': ['rozgor'], 'assets/app-install.js': ['install', 'migrate', 'kalkifit', 'rozgor'], 'assets/app-backup.js': ['zaxira', 'zaxira-api', 'akkaunt-b-ui', 'kalkifit', 'rozgor', 'maxfiylik-tuzatish', 'zaxira-himoya', 'merge', 'sinxron', 'admin', 'invariant'], 'assets/app-yangilik.js': ['kalkifit-v87', 'yangilik', 'yangilik-qoida', 'kalkifit', 'rozgor', 'kalkifit-soddalik'], 'data/yangiliklar-kalkifit.json': ['yangilik', 'yangilik-qoida'], 'data/yangiliklar-rozgor.json': ['yangilik', 'yangilik-qoida'], 'assets/app-akkaunt.js': ['profil-v50', 'akkaunt-ui', 'akkaunt-b-ui', 'kalkifit', 'rozgor', 'google', 'maxfiylik-tuzatish', 'merge', 'sinxron', 'zaxira-himoya', 'zaxira-api', 'admin', 'invariant'], 'functions/api/akkaunt/[amal].js': ['akkaunt-api', 'akkaunt-ui', 'akkaunt-b-ui', 'google'], 'functions/_lib/akkaunt-konvert.js': ['akkaunt-api'], 'functions/_lib/akkaunt-store.js': ['akkaunt-api', 'maxfiylik-tuzatish'], 'functions/_lib/akkaunt-email.js': ['akkaunt-api'], 'functions/_lib/akkaunt-kalit.js': ['akkaunt-api'], 'tools/akkaunt-export.js': ['akkaunt-api'], 'tools/akkaunt-import.js': ['akkaunt-api'], 'tools/akkaunt-kalit.js': ['akkaunt-api'], 'tools/zaxira-muddat.js': ['maxfiylik-tuzatish'], 'functions/_lib/zaxira-muddat.js': ['maxfiylik-tuzatish'], 'migrations/zaxira-muddat.sql': ['maxfiylik-tuzatish'], 'maxfiylik.html': ['maxfiylik-tuzatish'], 'migrations/akkaunt.sql': ['akkaunt-api', 'akkaunt-ui', 'akkaunt-b-ui'], 'functions/api/zaxira.js': ['zaxira-api', 'maxfiylik-tuzatish'], 'functions/_lib/zaxira-store.js': ['zaxira-api', 'maxfiylik-tuzatish'], 'tools/zaxira-export.js': ['zaxira-api'], 'assets/css/appkit.css': ['rozgor', 'kalkifit', 'ilovalar-ui', 'tema', 'akkaunt-ui', 'akkaunt-b-ui'], 'assets/css/rozgor.css': ['rozgor', 'tema'], 'tools/dizayn/tema-istisno.json': ['tema'], 'tools/dizayn/test-qadam-ruxsat.mjs': ['qadam-ruxsat'], 'assets/kalkifit-core.js': ['reja', 'maqsad-ui', 'sushi', 'sushi-ui', 'maslahat', 'sigmaslik', 'bosish', 'gun-almash', 'sayt-sogliq', 'sayt-kalkifit', 'audit-izoh', 'eslatma', 'eslatma-ui', 'kalkifit-v87', 'mashq-skrinshot', 'haftangiz', 'qidiruv-v74', 'baza4', 'kalkifit-topilmadi', 'birinchi-kun', 'tarix2', 'tarix2-ui', 'qidiruv-sifat', 'qidiruv-miqdor', 'kalkifit-core', 'kalkifit', 'kalkifit-qidiruv', 'kalkifit-odatdagi', 'kalkifit-idish', 'tartib-core', 'plato-core', 'tartib', 'limit-v51', 'limit-v51-ui', 'qadam-idempotent', 'qadam-idempotent-ui', 'qidiruv-topilmadi', 'v52-ui', 'mashq', 'mashq-ui', 'limit-v62', 'limit-v62-ui', 'merge', 'sinxron', 'zaxira-himoya', 'zaxira-api', 'admin', 'invariant', 'qadam-mashq', 'qidiruv-xato', 'kletchatka', 'kletchatka-ui', 'sifat', 'usul', 'usul-ui', 'qidiruv-kirill'], 'assets/app-native.js': ['eslatma-ui', 'qadam-ruxsat', 'limit-v62-ui', 'qadam-karta', 'qadam-auto', 'ilova', 'push-ui', 'rasm-android', 'android-sifat', 'qadam-ulash', 'qadam-soat', 'haftalik', 'kun-karta'], 'assets/kalkifit-gaplar.js': ['kalkifit-hazil', 'kalkifit', 'suv-ichimlik', 'kun-karta'], 'assets/kalkifit-kunkarta.js': ['kun-karta'], 'assets/kalkifit-hafta.js': ['haftalik', 'haftangiz', 'limit-v51-ui', 'mashq-ui'], 'assets/kalkifit-menyu.js': ['menyu'], 'assets/kalkifit-ovoz.js': ['ovoz'], 'assets/kalkifit-hikoya.js': ['tahlil-ulashish', 'tahlil-mantiq', 'haftangiz', 'plato'], 'assets/kalkifit-plato.js': ['tarix2', 'mashq', 'limit-v51', 'limit-v62', 'limit-v51-ui', 'plato-core', 'plato', 'kalkifit', 'cyr-aralash', 'tartib-core'], 'tools/test-tartib-core.js': ['tartib-core'], 'tools/test-limit-v51.js': ['limit-v51'], 'tools/test-limit-v62.js': ['limit-v62'], 'tools/test-tarix2.js': ['tarix2'], 'tools/dizayn/test-baza1.mjs': ['baza1'], 'tools/dizayn/test-baza2.mjs': ['baza2'], 'tools/dizayn/test-baza3.mjs': ['baza3'], 'tools/dizayn/test-baza4.mjs': ['baza4'], 'tools/dizayn/test-kalkifit-topilmadi.mjs': ['kalkifit-topilmadi'], 'tools/dizayn/test-ai-cheksiz.mjs': ['ai-cheksiz'], 'tools/dizayn/test-birinchi-karta.mjs': ['birinchi-karta'], 'tools/dizayn/test-rasm-limit.mjs': ['rasm-limit'], 'tools/dizayn/test-haftangiz.mjs': ['haftangiz'], 'tools/dizayn/test-rasm-limit-ui.mjs': ['rasm-limit-ui'], 'tools/dizayn/test-qidiruv-v74.mjs': ['qidiruv-v74'], 'functions/_lib/ai-cheksiz.js': ['rasm-xato', 'rasm-limit', 'ai-cheksiz', 'ai-limit', 'admin'], 'migrations/ai-cheksiz.sql': ['ai-cheksiz'], 'tools/ovqatlar-kengaytma6.js': ['baza4', 'qidiruv-xato', 'yoglilik-monoton'],  'tools/ovqatlar-kengaytma4.js': ['baza3'], 'tools/ovqatlar-kengaytma5.js': ['tarmoq'], 'functions/api/kalkifit-yorliq.js': ['yorliq-api', 'yorliq'], 'functions/api/kalkifit-admin.js': ['yorliq-api'], 'migrations/yorliq.sql': ['yorliq-api'], 'admin/kalkifit-takliflar.html': ['yorliq-api'], 'tools/ovqatlar-kengaytma3.js': ['baza2'], 'tools/ikonka-toplam.js': ['baza2', 'baza3', 'baza4'], 'data/ikonka-reja.txt': ['baza2', 'baza3', 'baza4'], 'tools/ovqatlar-kengaytma2.js': ['baza1'], 'tools/ovqatlar-alias.json': ['baza1', 'baza4', 'qidiruv-kirill'], 'tools/dizayn/test-tarix2.mjs': ['tarix2-ui'], 'tools/dizayn/test-limit-v62.mjs': ['limit-v62-ui'], 'tools/limit-tahlil.js': ['limit-v62'], 'tools/test-qadam-idempotent.js': ['qadam-idempotent'], 'tools/test-qidiruv-topilmadi.js': ['qidiruv-topilmadi'], 'tools/test-qidiruv-xato.js': ['qidiruv-xato'], 'tools/test-yoglilik-monoton.js': ['yoglilik-monoton'], 'tools/test-kletchatka.js': ['kletchatka'], 'tools/test-sifat.js': ['sifat'], 'tools/test-tavsiya.js': ['tavsiya'], 'assets/kalkifit-tavsiya.js': ['ekstremal', 'tavsiya', 'maslahatchi', 'maslahat', 'sifat', 'til-aralash', 'qoshish', 'yemaydi'], 'assets/kalkifit-sifat.js': ['sifat', 'sifat-ui'], 'tools/dizayn/test-sifat-ui.mjs': ['sifat-ui'], 'tools/dizayn/test-kletchatka-ui.mjs': ['kletchatka-ui'], 'tools/kletchatka.js': ['kletchatka'], 'tools/kletchatka-usda.js': ['kletchatka'], 'tools/baza-bitta-variant.js': ['qidiruv-xato'], 'tools/dizayn/test-v52.mjs': ['v52-ui'], 'tools/dizayn/test-afsona.mjs': ['afsona'], 'tools/test-mashq.js': ['mashq'], 'tools/dizayn/test-mashq.mjs': ['mashq-ui'], 'assets/kalkifit-afsona.js': ['afsona', 'cyr-aralash'], 'data/afsonalar.json': ['afsona', 'cyr-aralash'], 'tools/afsona-yasa.py': ['afsona'], 'tools/dizayn/test-qadam-idempotent.mjs': ['qadam-idempotent-ui'], 'tools/dizayn/test-limit-v51.mjs': ['limit-v51-ui'], 'tools/dizayn/test-tartib.mjs': ['tartib'], 'tools/dizayn/plato-demo.cjs': ['plato-core', 'plato'], 'tools/test-plato-core.js': ['plato-core'], 'tools/dizayn/test-plato.mjs': ['plato'], 'functions/api/ovoz.js': ['ovoz'], 'functions/_lib/google-id.js': ['google'], 'migrations/push-hafta.sql': ['haftalik', 'push'], 'data/suv-ulush.json': ['suv-ichimlik'], 'functions/api/stat.js': ['rasm-xato', 'rasm-limit', 'ai-cheksiz', 'limit-v62-ui', 'stat', 'admin', 'admin-ui', 'aktivatsiya', 'aktivatsiya-ui'], 'migrations/aktivatsiya.sql': ['aktivatsiya', 'aktivatsiya-ui'], 'migrations/stat.sql': ['stat'], 'assets/stat-kun.js': ['stat', 'stat-ui', 'aktivatsiya-ui', 'maxfiylik-tuzatish'], 'assets/stat-pr.js': ['stat'], 'admin/kalkifit-statistika.html': ['stat'], 'tools/suv-yasa.js': ['suv-ichimlik'], 'data/hazillar.json': ['tarix2', 'kalkifit-hazil', 'cyr-aralash'], 'tools/ovqatlar-turk.js': ['baza-turk', 'baza-kengaytma', 'kalkifit-baza', 'yeymiz-malumot', 'orinbosar'], 'tools/ovqatlar-kengaytma.js': ['baza-kengaytma', 'kalkifit-baza', 'yeymiz-malumot', 'orinbosar'], 'data/manba/yorliq.json': ['baza-kengaytma', 'brend-muzqaymoq'], 'functions/api/kalkifit-mashq.js': ['mashq-skrinshot'], 'tools/dizayn/test-mashq-skrinshot.mjs': ['mashq-skrinshot'], 'functions/api/kalkifit-quota.js': ['mashq-skrinshot', 'rasm-xato', 'rasm-limit', 'ai-cheksiz', 'ai-limit', 'retsept-api', 'kalkifit-api'], 'functions/api/kalkifit-rasm.js': ['rasm-xato', 'rasm-xato-ui', 'rasm-limit', 'ai-limit', 'kalkifit-api', 'rasm-variant', 'menyu', 'yorliq-api', 'yorliq'], 'functions/api/kalkifit-menyu.js': ['rasm-limit', 'menyu', 'ai-limit'], 'functions/api/retsept.js': ['ai-limit', 'retsept-api'], 'functions/api/qidiruv.js': ['ai-limit', 'qidiruv-miqdor'], 'functions/_lib/soz-norm.js': ['qidiruv-miqdor', 'stat', 'admin-ui'], 'assets/kalkifit-app.js': ['tahlil-ulashish', 'tahlil-mantiq', 'baza-yangilanish', 'maslahat-holat', 'audit-v123', 'dokon-ui', 'qidiruv-topilmadi-ui', 'oqibat-ui', 'haftangiz-ulash', 'yangi-grafik', 'til-aralash', 'usul-ui', 'sushi-ui', 'maslahat', 'sigmaslik', 'bosish', 'gun-almash', 'sayt-sogliq', 'sayt-kalkifit', 'audit-izoh', 'qadam-ruxsat', 'mashq-skrinshot', 'rasm-xato-ui', 'haftangiz', 'rasm-limit-ui', 'birinchi-karta', 'kalkifit-topilmadi', 'grafit', 'tozalash', 'dizayn-tizim', 'birinchi-kun', 'tarix2-ui', 'limit-v62-ui', 'mashq2', 'batareya', 'tahrir', 'mashq-ui', 'afsona', 'v52-ui', 'qadam-idempotent-ui', 'limit-v51-ui', 'qator-bosish', 'plato', 'tartib', 'qadam-karta', 'profil-v50', 'tanishtiruv', 'qoshish', 'retsept', 'yemaydi', 'onboarding2', 'yeymiz', 'kalkifit', 'kalkifit-qidiruv', 'kalkifit-porsiya', 'kalkifit-odatdagi', 'kalkifit-baza', 'kalkifit-idish', 'kalkifit-soddalik', 'kalkifit-hazil', 'kalkifit-tuzatish', 'orinbosar-ui', 'push-ui', 'kalkifit-dizayn2', 'til', 'til-ekran', 'qadam-auto', 'rasm-variant', 'rasm-android', 'baza-turk', 'sut-sport', 'ilova', 'joylashuv', 'android-sifat', 'qadam-ulash', 'qadam-soat', 'suv-ichimlik', 'stat', 'stat-ui', 'kun-karta', 'haftalik', 'menyu', 'ovoz', 'haftangiz', 'invariant', 'qadam-mashq', 'kalkifit-v87', 'eslatma-ui', 'kletchatka', 'kletchatka-ui', 'sifat', 'sifat-ui'], 'assets/css/kalkifit.css': ['tahlil-ulashish', 'tahlil-mantiq', 'oqibat-ui', 'yangi-grafik', 'sigmaslik', 'bosish', 'gun-almash', 'qadam-ruxsat', 'mashq-skrinshot', 'grafit', 'tozalash', 'safe-top', 'dizayn-tizim', 'tarix2-ui', 'mashq2', 'batareya', 'tahrir', 'mashq-ui', 'afsona', 'v52-ui', 'plato', 'tartib', 'qadam-karta', 'profil-v50', 'qoshish', 'joylashuv', 'retsept', 'yemaydi', 'onboarding2', 'yeymiz', 'kalkifit', 'kalkifit-porsiya', 'kalkifit-soddalik', 'kalkifit-tuzatish', 'tema', 'qadam-mashq'], 'data/hazillar.json': ['tarix2', 'kalkifit', 'kalkifit-hazil'], 'assets/app-kit.js': ['rozgor', 'kalkifit', 'ux-v44'], 'assets/css/appkit.css': ['rozgor', 'kalkifit', 'kalkifit-soddalik', 'tema', 'akkaunt-ui', 'akkaunt-b-ui'], 'data/ovqatlar.json': ['baza-yangilanish', 'ekstremal', 'qidiruv-xh', 'brend-muzqaymoq', 'brend-muzqaymoq-ui', 'sushi', 'sushi-ui', 'kalkifit-v87', 'baza-mantiq', 'baza-ishonch', 'yemaydi', 'orinbosar', 'baza1', 'baza2', 'baza3', 'baza4', 'qidiruv-topilmadi', 'qidiruv-sifat', 'qidiruv-miqdor', 'kalkifit-core', 'kalkifit', 'kalkifit-qidiruv', 'node-testlar', 'kalkifit-baza', 'sut-sport', 'yeymiz-malumot', 'qidiruv-xato', 'yoglilik-monoton', 'kletchatka', 'sifat', 'qidiruv-kirill'], 'data/baza-oilalar.json': ['sut-sport', 'kalkifit-baza', 'node-testlar', 'yeymiz-malumot', 'yoglilik-monoton'], 'data/baza-retseptlar.json': ['sut-sport', 'kalkifit-baza', 'node-testlar', 'yeymiz-malumot', 'yoglilik-monoton'], 'data/baza-masalliq.json': ['sut-sport', 'node-testlar', 'yeymiz-malumot', 'yoglilik-monoton'], 'data/manba/usda-sr-legacy.json': ['sut-sport', 'node-testlar'], 'tools/ovqatlar-build.js': ['sut-sport', 'kalkifit-baza', 'node-testlar'], 'tools/ovqatlar-manba.json': ['sut-sport', 'node-testlar'], 'tools/baza-v2.js': ['sut-sport', 'kalkifit-baza', 'node-testlar'], 'tools/cheklov-teglar.js': ['sut-sport', 'yeymiz-malumot'], 'functions/api/kalkifit.js': ['kalkifit-api', 'kalkifit-baza', 'ovoz', 'ai-limit'], 'data/baza-retseptlar.json': ['node-testlar'], 'data/baza-masalliq.json': ['node-testlar'], 'tools/baza-hisob.js': ['node-testlar'], 'tools/baza-v2.js': ['node-testlar', 'kalkifit-core'], 'tools/ovqatlar-build.js': ['baza-yangilanish', 'kalkifit-core', 'kalkifit-qidiruv'], 'assets/mode-tip.js': ['modetip'], 'assets/elektr-tarif.js': ['elektr', 'node-testlar'], 'assets/gaz-tarif.js': ['gaz', 'node-testlar'],
  'assets/tier-bar.js': ['elektr', 'gaz'], 'assets/prognoz.js': ['prognoz', 'elektr', 'gaz', 'node-testlar'], 'assets/konditsioner.js': ['konditsioner', 'node-testlar'],
  'assets/translit.js': ['cyr', 'node-testlar', 'cyr-aralash'], 'assets/cyr.js': ['cyr'], 'assets/pwa-install.js': ['pwa'], 'assets/sw-boot.js': ['sw', 'pwa', 'merge', 'sinxron', 'zaxira-himoya', 'zaxira-api', 'admin'],
  'assets/avto-rasm.js': ['avto-elektro', 'node-testlar'], 'assets/hisobsiyosati.js': ['golden:hisob-siyosati-generatori'], 'assets/csvexport.js': ['download'],
  'assets/ai-ariza.js': ['ishonch'], 'assets/ai-promo.js': ['ishonch'], 'assets/doc-checks.js': ['node-testlar'], 'assets/doc-handoff.js': ['node-testlar'],
  'assets/datanote.js': [], 'assets/partners.js': [], 'assets/tgcta.js': [], 'assets/crosslink.js': ['links-runtime']
};
/* sahifaning o'ziga xos testi: sahifa o'zgarsa shu test ham tanlanadi */
const PAGE_TESTS = { 'index': ['ilovalar-ui'], 'rozgor': ['rozgor', 'rozgor-core'], 'kalkifit': ['kalkifit', 'kalkifit-core', 'kalkifit-qidiruv', 'kalkifit-porsiya', 'kalkifit-odatdagi', 'kalkifit-baza', 'kalkifit-idish', 'kalkifit-soddalik', 'kalkifit-hazil', 'kalkifit-tuzatish'], 'kaloriya-kalkulyator': ['kalkifit'], 'oila-byudjet-kalkulyator': ['sodda', 'rozgor'], 'naqd-nasiya-kredit-kalkulyator': ['nasiya'] };
/* Bularning birortasi o'zgarsa — umumiy ta'sir: test:toliq (CLAUDE.md) */
const UMUMIY = [/^tools\/site-chrome\.js$/, /^assets\/css\/(?!rozgor\.css|appkit\.css|kalkifit\.css)/, /^sw\.js$/, /^tools\/prerender\.js$/, /^assets\/tarif-core\.js$/, /^assets\/(nav|lang|footer-lang|calc-v2|answerbox|docgen|icons)\./, /^tools\/render\.js$/, /^tools\/chunked\.js$/, /^tools\/test-cleanup\.cjs$/, /^tools\/dizayn\/parallel\.mjs$/, /^package\.json$/];
const slugOf = (f) => { const m = /^(?:ru\/|cyr\/)?([a-z0-9-]+)\.html$/.exec(f); return m ? m[1] : null; };

/* sw.js: har relizda faqat SW_VERSION qatori avtomatik o'zgaradi (tools/sw-version.js) — bu sahifalar ko'rinishi/ishiga ta'sir qilmaydi.
   Boshqa har qanday sw.js o'zgarishi — umumiy (to'liq to'plam). */
function swFaqatVersiya(base) {
  const d = (git('diff', '-U0', base, '--', 'sw.js') + git('diff', '-U0', '--', 'sw.js')).split('\n').filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---) /.test(l));
  return d.length > 0 && d.every((l) => /^[+-]const SW_VERSION = '[0-9a-f]+';\s*\/\* sw-version:auto \*\/\s*$/.test(l));
}

/* v116: kundalik darvoza (test:tez) — ≤ TEZ_BUDGET soniya (devor, taxminiy). Umumiy fayl o'zgarsa — vakil sahifalar va tez testlar (to'liq to'plam: deploydan oldin va kechasi 03:00). */
const TEZ_BUDGET = Number(flag('budget')) || Number(process.env.TEZ_BUDGET) || 230;          // taxminiy devor s; o'lchangan haqiqiy vaqt ≈ 1,25 × (kritik yo'l: verify-all «render» bo'limi ~3 daqiqa)
const TV = (() => { try { return readJson('tools/testlar-vaqt.json'); } catch (e) { return { vaqt: {}, cpu: {} }; } })();
const TEZ_ALWAYS = new Set(['eslint-kalkifit', 'lugat', 'verify-all', 'baza-mantiq', 'cyr', 'cyr-aralash', 'yangilik-qoida', 'merge', 'invariant', 'zaxira-api']);          // ma'lumot xavfsizligi va arzon ishonch testlari — hech qachon kesilmaydi
const SMOKE_SLUGS = ['index', 'kaloriya-kalkulyator', 'oila-byudjet-kalkulyator', 'kalkifit', 'rozgor'];
function TEZ_UMUMIY(slugs) {
  const sm = [['sw', []], ['pwa', []], ['v2', []], ['ilovalar-ui', []], ['sayt-sogliq', []], ['dizayn-tizim', []]].filter((x) => byId[x[0]]);
  const vs = SMOKE_SLUGS.filter((x) => V2.includes(x)); if (vs.length) ['pages', 'kontrast', 'katta'].forEach((id) => sm.push([id, vs]));
  return sm;
}
function costOf(id, slugs) {          // taxminiy CPU-soniya (butun test); slug ro'yxati bor testlarda — ulushiga ko'ra
  const j = byId[id]; if (!j) return 0; const parts = j.shard || j.bolak || 1, c = (TV.cpu || {})[id]; let cpu = c > 0 ? c * parts : (((TV.vaqt || {})[id] || j.t) * 0.45 * parts);
  if (slugs && slugs.length && j.slugs) cpu *= Math.min(1, slugs.length / Math.max(1, V2.length));
  return cpu;
}
const WALL_PER_CPU = 1 / (CORES * 0.8);
function tezKes(pick, files) {          // tanlov bahosi > byudjet bo'lsa: eng ko'p fayl tegadigan va arzon testlar oldin; kesilganlar «kechaga» qoldiriladi
  const ui = (files || []).some((f) => /^assets\/(kalkifit-[^/]+\.js|css\/kalkifit\.css|app-kit\.js|css\/appkit\.css)$/.test(f)), css = (files || []).some((f) => /^assets\/css\//.test(f));
  const MUST = new Set([...TEZ_ALWAYS, ...(ui ? ['sigmaslik', 'dizayn-tizim'] : []), ...(css ? ['tema'] : [])]);          // KalkiFit interfeysi/CSS o'zgarsa: sig'dirish darvozasi (CLAUDE.md, yengil variant), dizayn tizimi, tema — kesilmaydi
  const rows = [...pick.entries()].map(([id, v]) => ({ id, v, cost: (byId[id].tezCpu > 0 ? byId[id].tezCpu : costOf(id, [...v.slugs])), always: MUST.has(id) }));
  const wall = (L) => L.reduce((a, r) => a + r.cost, 0) * WALL_PER_CPU; const total = wall(rows);
  if (flag('hammasi') || total <= TEZ_BUDGET) return { keep: pick, dropped: [], total, kept: total };
  const must = rows.filter((r) => r.always), rest = rows.filter((r) => !r.always).sort((a, b) => (b.v.hits - a.v.hits) || (a.cost - b.cost));
  const keep = new Map(must.map((r) => [r.id, r.v])); let used = wall(must); const dropped = [];
  for (const r of rest) { if (used + r.cost * WALL_PER_CPU <= TEZ_BUDGET) { keep.set(r.id, r.v); used += r.cost * WALL_PER_CPU; } else dropped.push(r.id); }
  return { keep, dropped, total, kept: used };
}
function selectTez() {
  const { files, base } = changedFiles();
  const why = [], pick = new Map(), slugs = new Set(), umumiy = []; let escalate = null;
  const add = (id, slugList) => { const cur = pick.get(id) || { slugs: new Set(), hits: 0 }; cur.hits++; (slugList || []).forEach((s) => cur.slugs.add(s)); pick.set(id, cur); };
  add('verify-all'); add('baza-mantiq'); add('cyr'); add('cyr-aralash'); add('yangilik-qoida'); add('merge'); add('invariant'); add('zaxira-api');          // MA'LUMOT XAVFSIZLIGI testlari har doim (CLAUDE.md)      // yangiliklar qoidasi: ilova kodi o'zgarsa yozuv shart (CLAUDE.md)
  for (const f of files) {
    if (f === 'sw.js' && swFaqatVersiya(base)) { add('sw'); add('pwa'); why.push('sw.js → sw, pwa (faqat SW_VERSION o\'zgargan — sahifalarga ta\'sir yo\'q; mos kelishini check:sw va verify-all 7-band tekshiradi)'); continue; }
    const um = UMUMIY.find((re) => re.test(f)); if (um) { umumiy.push(f); continue; }          // v116: kundalik darvoza to'liq to'plamga ko'chmaydi — tezkor tanlama (TEZ_UMUMIY); to'liq — deploydan oldin va kechasi
    if (/^ilova\//.test(f) || f === 'assets/css/ilova.css' || f === 'assets/app-native.js' || f === 'tools/ilova-yangila.js') { add('ilova'); if (f === 'assets/css/ilova.css') add('tema'); if (f === 'assets/app-native.js') { add('kalkifit'); add('haftangiz-ulash'); } continue; }
    const s = slugOf(f); if (s && !['404', 'offline'].includes(s)) { slugs.add(s); continue; }
    if (MODULE_TESTS[f]) { MODULE_TESTS[f].forEach((id) => { if (id.startsWith('golden:')) { slugs.add(id.slice(7)); } else add(id); }); why.push(f + ' → ' + (MODULE_TESTS[f].join(', ') || '—')); continue; }
    if (/^assets\/[^/]+\.js$/.test(f)) { umumiy.push(f); continue; }                    // ro'yxatda yo'q umumiy modul
    const tm = /^tools\/dizayn\/test-([a-z0-9-]+)\.mjs$/.exec(f); if (tm && byId[tm[1]]) { add(tm[1]); why.push(f + ' → ' + tm[1]); continue; }
    if (/^(tools\/(push-yubor|webpush)\.js|migrations\/push\.sql|functions\/api\/push\/|migrations\/push-hafta\.sql|data\/baliq-kuni\.json)/.test(f)) { add('push'); why.push(f + ' → push'); continue; }
    if (/^data\/(ovqatlar|oqsil-manba|orinbosar|baza-[a-z-]+)\.json$|^data\/manba\/|^tools\/(oqsil-teglar|orinbosar-yasa|baza-[a-z-]+|ovqatlar-[a-z-]+)\.(js|json|py)$/.test(f)) { add('kalkifit-baza'); add('orinbosar'); add('baza-mantiq'); add('baza-ishonch'); why.push(f + ' → kalkifit-baza, orinbosar, baza-mantiq'); continue; }
    if (/^data\/dokon\/|^tools\/dokon[-/]/.test(f)) { add('dokon'); add('dokon-ui'); why.push(f + ' → dokon, dokon-ui'); continue; }          // «Do'kon mahsulotlari» qatlami (OFF)
    if (f === 'data/qadamlar.json') { add('qadam'); add('modetip'); why.push(f + ' → qadam, modetip'); continue; }
    if (f === 'index.html' || f === 'sitemap.xml' || f === 'ru/index.html') { add('v2'); continue; }
    if (f === 'tools/verify-all.js') continue;
  }
  if (slugs.size > 25) { umumiy.push('>25 sahifa (' + slugs.size + ')'); [...slugs].slice(25).forEach((x) => slugs.delete(x)); }          // ko'p sahifa — birinchi 25 tasi; qolgani kechasi
  if (umumiy.length) { const sm = TEZ_UMUMIY(slugs); sm.forEach(([id, sl]) => add(id, sl)); why.push('umumiy fayl (' + umumiy.slice(0, 3).join(', ') + (umumiy.length > 3 ? ' …' : '') + ') → tezkor tanlama: ' + sm.map((x) => x[0]).join(', ') + ' (to\'liq to\'plam — deploydan oldin va kechasi)'); }
  const sl = [...slugs];
  const v2s = sl.filter((s) => V2.includes(s));
  if (v2s.length) { add('pages', v2s); add('kontrast', v2s); add('katta', v2s); }
  const gs = sl.filter((s) => GOLD.has(s)); if (gs.length) add('golden', gs);
  sl.forEach((s) => (PAGE_TESTS[s] || []).forEach((id) => add(id)));
  const qs = sl.filter((s) => STEPS.steps[s]); if (qs.length) add('qadam', qs);
  if (sl.includes('index')) add('v2');
  return { pick, slugs: sl, files, base, why };
}

/* ---------- ishga tushirish ---------- */
let jobSeq = 0, TMP_ROOT = null;
/* Sana/vaqt yordamchisi (tools/test-vaqt.cjs): KalkiFit/Ro'zg'or testlari (kod ichida kalkifit|rozgor|kalki_fit|push-yubor|eslatma) "bugun"ga bog'liq — soat qotiriladi.
   Kalkulyator/sahifa testlari haqiqiy soatda qoladi (tarif sanalari va golden "ogohlantirish" mexanizmi). Test `haqiqiy: true` bilan chiqarib tashlanadi; KF_VAQT=haqiqiy — hammasi uchun o'chirish. */
const VAQT_RE = /kalkifit|rozgor|kalki_fit|push-yubor|eslatma/i, VAQT_KESH = {};
function VAQT_ON(job) {
  if (process.env.KF_VAQT === 'haqiqiy' || job.haqiqiy || !job.cmd || job.cmd[0] !== 'node' || !job.cmd[1] || /^-/.test(job.cmd[1])) return false;
  const f = job.cmd[1]; if (!(f in VAQT_KESH)) { try { VAQT_KESH[f] = VAQT_RE.test(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch (e) { VAQT_KESH[f] = false; } }
  return VAQT_KESH[f];
}
function jobSpec(job, slugs, bolak) {
  if (!TMP_ROOT) TMP_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'kalki-test-'));
  const cmd = job.cmd.slice(); if (MODE === 'tez' && job.tezArgs) cmd.push(...job.tezArgs);          // kundalik darvoza: yengil variant (masalan sigmaslik --tez: faqat Chromium) — to'liq variant kechasi
  if (VAQT_ON(job)) cmd.splice(1, 0, '--require', path.join(ROOT, 'tools/test-vaqt.cjs'));          // soat QOTIRILADI (seshanba 11:00, vaqt oqadi) — tools/test-vaqt.cjs
  const tmp = path.join(TMP_ROOT, 'j' + (++jobSeq)); fs.mkdirSync(path.join(tmp, 'skrinshot'), { recursive: true });
  const env = Object.assign({}, process.env, job.env || {}, { TMPDIR: tmp, SKRINSHOT_DIR: path.join(tmp, 'skrinshot'), TEST_ISH: String(jobSeq), TEST_ID: job.id }, bolak ? { TEST_BOLAK: bolak } : {});          // har ish — o'z vaqtinchalik papkasi
  if (slugs && slugs.length) {
    if (job.slugs === 'args') cmd.push(...slugs);
    else if (job.slugs === 'comma') cmd.push(slugs.join(','));
    else if (job.golden) cmd.push('compare', '.', ...slugs);
  } else if (job.golden) cmd.push('compare', '.');
  return { cmd, env, tmp };
}
const strip = (s) => s.split('\n').filter((l) => !/INFO:CONSOLE|^\[pid=|^\s*$/.test(l));
const TIME_BIN = fs.existsSync('/usr/bin/time') ? '/usr/bin/time' : null;                  // CPU vaqtini o'lchash (bola jarayonlar bilan: Chromium ham)
const CPU_RE = /^@@CPU ([\d.]+) ([\d.]+)$/m, CG_RE = /^@@CG (\d+)$/m;
/* haqiqiy CPU (Chromium bolalari bilan — ular /usr/bin/time ga ko'rinmaydi): har ish alohida cgroup'da (systemd-run --user --scope) */
const CG_OK = process.env.TEST_CGROUP !== '0' && (() => { try { execFileSync('systemd-run', ['--user', '--scope', '-q', 'true'], { stdio: 'ignore', timeout: 5000 }); return true; } catch (e) { return false; } })();
const T_START = Date.now(); const el = () => { const t = Math.round((Date.now() - T_START) / 1000); return '[' + String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0') + '] '; };          // yurish boshidan o'tgan vaqt (jadval/kritik yo'lni tahlil qilish uchun)
function busyTicks() { try { const l = fs.readFileSync('/proc/stat', 'utf8').split('\n')[0].split(/\s+/).slice(1).map(Number); return { busy: l[0] + l[1] + l[2] + (l[5] || 0) + (l[6] || 0) + (l[7] || 0), total: l.reduce((x, y) => x + y, 0) }; } catch (e) { return null; } }
const BUSY0 = busyTicks();
const RUNNING = new Set();
function runJob(job, slugs, bolak) {
  let { cmd, env, tmp } = jobSpec(job, slugs, bolak); const t0 = Date.now();
  if (TIME_BIN) cmd = [TIME_BIN, '-f', '@@CPU %U %S', ...cmd];
  if (CG_OK) cmd = ['systemd-run', '--user', '--scope', '-q', '--collect', 'sh', '-c', '"$@"; rc=$?; f=/sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup)/cpu.stat; [ -r "$f" ] && echo "@@CG $(sed -n 1p "$f" | cut -d" " -f2)" >&2; exit $rc', 'sh', ...cmd];
  return new Promise((resolve) => {
    const p = spawn(cmd[0], cmd.slice(1), { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'], detached: true }); let out = ''; RUNNING.add(p);          // detached: guruh bilan o'ldirish (Chromium bolalari ham)
    const kill = setTimeout(() => { killTree(p); out += '\n[TIMEOUT]'; }, 55 * 60 * 1000);
    p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
    p.on('close', (rc) => { RUNNING.delete(p); clearTimeout(kill); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* */ } const m = CPU_RE.exec(out); if (m) out = out.replace(CPU_RE, ''); const cg = CG_RE.exec(out); if (cg) out = out.replace(CG_RE, ''); const bv = /^bo'limlar vaqti \(s\): (.*)$/m.exec(out); resolve({ job, slugs, rc: rc == null ? 1 : rc, ms: Date.now() - t0, cpu: cg ? Number(cg[1]) / 1e6 : (m ? Number(m[1]) + Number(m[2]) : null), cpuTo: !!cg, out, bolim: bv ? Object.fromEntries(bv[1].split(', ').map((x) => { const i = x.lastIndexOf(' '); return [x.slice(0, i), Number(x.slice(i + 1))]; })) : null }); });
  });
}
function killTree(p) { try { process.kill(-p.pid, 'SIGKILL'); } catch (e) { try { p.kill('SIGKILL'); } catch (e2) { /* */ } } }
function killAll() { RUNNING.forEach(killTree); }
['SIGINT', 'SIGTERM'].forEach((sg) => process.on(sg, () => { killAll(); process.exit(130); }));
const SKIP_PAGE_LINE = /^\s*(OK|ok)\b/;
/* Golden: farq faqat qadam matni / bugungi sanaga bog'liq bo'lsa — ogohlantirish (xato emas) */
function goldenVerdict(out) {
  const lines = out.split('\n'); let cur = null; const bad = [], warn = new Set();
  const words = (slug) => { const w = new Set(); const st = STEPS.steps[slug] || []; st.forEach((x) => { x.uz.split(/\s+/).concat(x.ru.split(/\s+/)).forEach((a) => w.add(a)); });
    (STEPS.modes[slug] || []).forEach((g) => g.tips.forEach((t) => t.uz.split(/\s+/).concat(t.ru.split(/\s+/)).forEach((a) => w.add(a)))); return w; };
  for (const l of lines) {
    const m = /^FARQ (\S+) (uz|ru)/.exec(l); if (m) { cur = m[1]; continue; }
    if (!cur || !l.startsWith('     ')) continue;
    if (/so'z farqi:/.test(l)) {
      const W = words(cur);
      for (const it of l.split('farqi:')[1].split('|')) { const mm = /\s*[+-]\d+ (.*)/.exec(it); if (!mm) continue; const w = mm[1].trim();
        if (W.has(w) || /^[^\wа-яёўқғҳ]*$/i.test(w) || /["×]$|\d/.test(w) || W.has(w.replace(/["”]+$/, ''))) continue;   // qadam so'zi / yopishgan belgi / son (sana)
        bad.push(cur + ': ' + w); }
      warn.add(cur); continue;
    }
    const mm = /eski=(.*?) \| yangi=(.*)$/.exec(l);                                      // hujjat matni: faqat raqam farqi (sana) bo'lsa — ogohlantirish
    if (mm && mm[1].replace(/\d+/g, '#') === mm[2].replace(/\d+/g, '#').slice(0, mm[1].length)) { warn.add(cur); continue; }
    if (/kirish @/.test(l)) { warn.add(cur); continue; }
    bad.push(cur + ': ' + l.trim().slice(0, 120));
  }
  return { bad, warn: [...warn] };
}
function verdict(r) {
  const out = strip(r.out);
  if (r.job.golden) { const g = goldenVerdict(r.out); if (r.rc !== 0 && !g.bad.length) return { ok: true, note: g.warn.length ? 'farq faqat qadam matni/sana: ' + g.warn.join(', ') : '' }; if (r.rc === 0) return { ok: true, note: '' }; return { ok: false, tail: g.bad.slice(0, 12) }; }
  if (r.job.note15b) { const fails = out.filter((l) => /^FAIL /.test(l)); const real = fails.filter((l) => !/^FAIL 15b\b/.test(l));
    if (r.rc === 0) return { ok: true, note: '' };
    if (fails.length && !real.length) return { ok: true, note: '15b (flaky) e\'tiborsiz' };
    return { ok: false, tail: (real.length ? real : out.slice(-8)).slice(0, 8).map((l) => l.slice(0, 220)) }; }
  if (r.rc === 0) return { ok: true, note: '' };
  const tail = out.filter((l) => !SKIP_PAGE_LINE.test(l)).slice(-14).map((l) => l.slice(0, 220));
  return { ok: false, tail };
}

/* ---------- bo'laklash: slug ro'yxati bor testlar N ta mustaqil jarayonga bo'linadi (interleaved — og'ir/yengil sahifalar aralash) ---------- */
function expand(items) {
  const out = [];
  for (const it of items) {
    const job = it.job, n = job.shard || 1;
    if (job.bolak > 1 && !(it.slugs && it.slugs.length)) { for (let i = 1; i <= job.bolak; i++) out.push({ job, slugs: null, bolak: i + '/' + job.bolak, part: i + '/' + job.bolak, t: Math.round(job.t / job.bolak) }); continue; }          // bo'lim bo'laklari (TEST_BOLAK)
    if (n < 2 || !(job.slugs || job.golden)) { out.push(it); continue; }
    const all = it.slugs && it.slugs.length ? it.slugs : (job.golden ? [...GOLD].sort() : V2);
    const k = Math.min(n, Math.ceil(all.length / 4));                                       // kamida 4 slug / bo'lak
    if (k < 2) { out.push({ job, slugs: it.slugs && it.slugs.length ? it.slugs : (job.golden ? null : all) }); continue; }
    for (let i = 0; i < k; i++) out.push({ job, slugs: all.filter((_, j) => j % k === i), part: (i + 1) + '/' + k, t: Math.round(job.t / k) });
  }
  return out;
}
/* ---------- yukga qarab ishga tushirish: /proc/stat dan CPU bo'shligi, /proc/meminfo dan xotira ---------- */
let cpuPrev = null, idleNow = 0; const idleHist = []; const LOAD = { n: 0, idle: 0, jobs: 0 };       // yurish davomida o'rtacha: bo'sh CPU va parallel jarayonlar
function cpuIdleSample() {
  try { const l = fs.readFileSync('/proc/stat', 'utf8').split('\n')[0].split(/\s+/).slice(1).map(Number); const idle = l[3] + (l[4] || 0), tot = l.reduce((a, b) => a + b, 0);
    if (cpuPrev) { const dt = tot - cpuPrev.tot; if (dt > 0) { idleHist.push((idle - cpuPrev.idle) / dt); if (idleHist.length > 3) idleHist.shift(); idleNow = Math.min(...idleHist); } } cpuPrev = { idle, tot }; } catch (e) { idleNow = 1; }          // oxirgi ~6 s ning ENG kami — qisqa bo'shliqqa aldanib ortiqcha jarayon qo'shilmasin
}
function memAvailMB() { try { const m = /MemAvailable:\s+(\d+)/.exec(fs.readFileSync('/proc/meminfo', 'utf8')); return m ? Number(m[1]) / 1024 : 9999; } catch (e) { return 9999; } }
const MEM_MIN = Number(process.env.TEST_MEM_MIN) || 1500, IDLE_MIN = Number(process.env.TEST_IDLE_MIN) || 0.06;
async function schedule(items) {                     // items: [{job, slugs, part?, t?}]
  const queue = items.slice().sort((a, b) => (b.t || b.job.t) - (a.t || a.job.t)); const running = new Set(); const results = []; let lastStart = 0, runW = 0;
  const wOf = (it) => it.job.w || 1;
  cpuIdleSample(); const tick = setInterval(() => { cpuIdleSample(); LOAD.n++; LOAD.idle += idleNow; LOAD.jobs += running.size; pump(); }, 2000);
  const label = (it) => it.job.id + (it.part ? '#' + it.part : '');
  let pump; await new Promise((resolveAll) => {
    pump = () => {
      for (let i = 0; i < queue.length; ) {
        const n = running.size, now = Date.now(), it = queue[i], mx = it.job.mutex, w = wOf(it);
        const sig = n < JOBS_N || (n < JOBS_MAX && runW + w <= LOAD_CAP && idleNow >= IDLE_MIN && memAvailMB() >= MEM_MIN && now - lastStart > 3000);          // v116: og'irlik byudjeti — katta ish sig'masa, kichigi sig'adigani oldinga o'tadi
        if (!sig) { if (n >= JOBS_N && (n >= JOBS_MAX || memAvailMB() < MEM_MIN || idleNow < IDLE_MIN || now - lastStart <= 3000)) break; i++; continue; }
        if (mx && [...running].some((r) => r.job.mutex === mx)) { i++; continue; }
        queue.splice(i, 1); running.add(it); runW += w; lastStart = now;
        console.log(el() + '▶ ' + label(it) + (it.slugs && it.slugs.length ? ' (' + it.slugs.length + ' sahifa)' : ''));
        runJob(it.job, it.slugs, it.bolak).then((r) => { const v = verdict(r); r.v = v; r.part = it.part; r.it = it; results.push(r); running.delete(it); runW -= w;
          console.log(el() + (v.ok ? '✔ ' : '✘ ') + label(it) + '  ' + (r.ms / 1000).toFixed(1) + 's' + (r.cpu != null ? ' (cpu ' + r.cpu.toFixed(0) + 's)' : '') + (v.note ? '  — ' + v.note : ''));
          if (!v.ok) (v.tail || []).forEach((l) => console.log('     ' + l));
          pump(); });
      }
      if (!queue.length && !running.size) resolveAll();
    };
    pump();
  });
  clearInterval(tick);
  return results;
}
/* bo'laklarni bitta testga birlashtirish (jadval/yiqilgan ro'yxati test id'si bo'yicha) */
function merge(results) {
  const by = new Map();
  for (const r of results) { const g = by.get(r.job.id) || { id: r.job.id, ms: 0, cpu: 0, hasCpu: false, ok: true, parts: 0, wall: 0, v: { ok: true }, retried: false }; g.ms += r.ms; g.parts++; if (r.retried) g.retried = true; g.wall = Math.max(g.wall, r.ms); if (r.cpu != null) { g.cpu += r.cpu; g.hasCpu = true; } if (!r.v.ok) { g.ok = false; g.v = r.v; } by.set(r.job.id, g); }
  return [...by.values()];
}
function cleanup() { git('checkout', '--', 'docs/dizayn-skrinshot'); }

(async () => {
  const t0 = Date.now(); let items = [];
  const stray = (() => { try { return execFileSync('sh', ['-c', 'pgrep -fa "[c]hromium|[c]hrome-headless|[w]orkerd|[w]rangler" | grep -v "pgrep" | wc -l']).toString().trim(); } catch (e) { return '?'; } })();
  try { const tot = Number(execFileSync('sh', ['-c', "ps -eo pcpu --no-headers | awk '{s+=$1} END{print s+0}'"]).toString()); if (tot > 150) { const top = execFileSync('sh', ['-c', "ps -eo pcpu,args --sort=-pcpu --no-headers | head -3 | cut -c1-90"]).toString().trim().split('\n').join(' | '); console.log('! Tashqi yuk: hozir ~' + (tot / 100).toFixed(1) + ' yadro band (boshqa sessiya/servis: ' + top + ') — to\'liq yurish odatdagidan (~25 daqiqa) sekinroq chiqishi mumkin; natija jadvalidagi «Mashina CPU» qatoriga qarang.'); } } catch (e) { /* ps yo'q */ }
  if (stray !== '0') console.log('! Ogohlantirish: osilib qolgan brauzer/wrangler jarayonlari: ' + stray + '  (tozalash: ps -eo pid,etimes,args | grep -E "[c]hrom|[w]orkerd" ; kill <pid>)');
  if (MODE === 'toliq') items = ALL.map((job) => ({ job, slugs: null }));
  else {
    const sel = selectTez();
    if (sel.escalate) { console.log('! Umumiy fayl o\'zgargan (' + sel.escalate + ') → to\'liq to\'plam (CLAUDE.md qoidasi).'); items = ALL.map((job) => ({ job, slugs: null })); }
    else {
      console.log('Asos: ' + sel.base + ' | o\'zgargan fayllar: ' + sel.files.length + ' | sahifalar: ' + (sel.slugs.join(', ') || '—'));
      sel.why.forEach((w) => console.log('  ' + w));
      const kes = tezKes(sel.pick, sel.files);
      if (kes.dropped.length) console.log('! Byudjet ' + TEZ_BUDGET + ' s (taxmin: tanlov ' + kes.total.toFixed(0) + ' s) — kechaga qoldi (to\'liq to\'plamda yuradi): ' + kes.dropped.join(', ') + '   [hammasini yurgizish: --hammasi; byudjet: --budget <s>]');
      else console.log('Taxminiy vaqt: ' + kes.total.toFixed(0) + ' s (byudjet ' + TEZ_BUDGET + ' s)');
      items = [...kes.keep.entries()].map(([id, v]) => ({ job: byId[id], slugs: [...v.slugs] }));
    }
  }
  if (ONLY) items = items.filter((it) => ONLY.includes(it.job.id));
  console.log('Tanlangan testlar (' + items.length + '): ' + items.map((it) => it.job.id + (it.slugs && it.slugs.length ? '[' + it.slugs.length + ']' : '')).join(', ') + '  | ishchilar: ' + JOBS_N + ' (yuk ruxsat bersa ' + JOBS_MAX + ' gacha)');
  if (LIST) return;
  const watch = require('./kod-kuzat.cjs').kuzat({ onChange: (f) => { console.log('\n! Kod o\'zgardi (' + f + ') — yurish to\'xtatildi: eski kod natijasi kerak emas. Yangi o\'zgarishlar bilan qayta boshlang.'); killAll(); cleanup(); if (TMP_ROOT) try { fs.rmSync(TMP_ROOT, { recursive: true, force: true }); } catch (e) { /* */ } process.exit(3); } });
  let results = await schedule(expand(items));
  /* yiqilganlar — bir marta qayta (yuk ostidagi beqarorlik); o'tsa «qayta urinib o'tdi» deb belgilanadi, ikkinchi marta ham yiqilsa — haqiqiy xato */
  const again = RETRY ? results.filter((r) => !r.v.ok && !r.job.noRetry) : [];
  if (again.length) {
    console.log('\n↻ Qayta urinish (1 marta): ' + again.map((r) => r.job.id + (r.part ? '#' + r.part : '')).join(', '));
    const re = await schedule(again.map((r) => r.it));
    results = results.filter((r) => !again.includes(r)).concat(re.map((r) => { r.retried = true; r.first = again.find((a) => a.it === r.it); return r; }));
  }
  watch.stop(); cleanup(); if (TMP_ROOT) try { fs.rmSync(TMP_ROOT, { recursive: true, force: true }); } catch (e) { /* */ }
  const wall = (Date.now() - t0) / 1000;
  const G = merge(results);
  console.log('\n=== NATIJA (' + MODE + ') ===  (soniya: yig\'indi vaqt | cpu = CPU-soniya | bo\'laklar)');
  G.sort((a, b) => b.ms - a.ms).forEach((g) => console.log((g.ok ? (g.retried ? 'OK*   ' : 'OK    ') : 'YIQILDI') + '  ' + String((g.ms / 1000).toFixed(1)).padStart(7) + 's  ' + (g.hasCpu ? 'cpu ' + String(g.cpu.toFixed(0)).padStart(5) + 's  ' : '') + g.id + (g.parts > 1 ? '  [' + g.parts + ' bo\'lak, eng uzuni ' + (g.wall / 1000).toFixed(0) + 's]' : '')));
  if (LOAD.n) console.log('Yuk: o\'rtacha parallel jarayon ' + (LOAD.jobs / LOAD.n).toFixed(1) + ', o\'rtacha bo\'sh CPU ' + (LOAD.idle / LOAD.n * 100).toFixed(0) + '% (boshqa servislar ham CPU ishlatadi: ps -eo pcpu,args --sort=-pcpu | head)');
  const sum = results.reduce((s, r) => s + r.ms, 0) / 1000, cpuSum = results.reduce((s, r) => s + (r.cpu || 0), 0); const failed = G.filter((g) => !g.ok);
  { const b1 = busyTicks(); if (BUSY0 && b1) { const ticks = b1.busy - BUSY0.busy, cpuT = results.reduce((x, r) => x + (r.cpu || 0), 0); console.log('Mashina CPU (/proc/stat, hamma jarayon): ' + (ticks / 100 / 60).toFixed(1) + ' daqiqa band (' + (100 * (b1.busy - BUSY0.busy) / Math.max(1, b1.total - BUSY0.total)).toFixed(0) + ' %), shundan testlar (cgroup): ' + (cpuT / 60).toFixed(1) + ' daqiqa — farq: boshqa servislar, yadro (kswapd), brauzer tozalash'); } }
  console.log('Jami devor vaqti: ' + (wall / 60).toFixed(1) + ' daqiqa (testlar yig\'indisi ' + (sum / 60).toFixed(1) + ' daqiqa, CPU ' + (cpuSum / 60).toFixed(1) + ' daqiqa)');
  const flaky = G.filter((g) => g.ok && g.retried); if (flaky.length) console.log('OK* — qayta urinib o\'tdi (birinchi urinishda yiqilgan, beqaror): ' + flaky.map((g) => g.id).join(', ') + '  — sababini tekshiring: ' + results.filter((r) => r.retried && r.first && r.v.ok).map((r) => r.job.id + ': ' + ((r.first.v.tail || []).find((l) => /Error|assert|Timeout|expected/i.test(l)) || (r.first.v.tail || [])[0] || '').trim().slice(0, 140)).join(' | '));
  if (failed.length) console.log('Yiqilgan: ' + failed.map((g) => g.id).join(', ') + '\nQayta yurgizish: node tools/testlar.js ' + MODE + ' --only ' + failed.map((g) => g.id).join(','));
  else console.log('Hammasi o\'tdi.');
  const bolimV = {}; results.forEach((r) => { if (r.bolim) bolimV[r.job.id] = Object.assign(bolimV[r.job.id] || {}, Object.fromEntries(Object.entries(r.bolim).map(([k, v]) => [k, Math.round(v)]))); });
  if (flag('yangila-vaqt') && !failed.length) {          // to'liq yurish: test vaqtlari; har yurish: bo'lim vaqtlari (bolak) — bo'laklar tenglashadi
    const old = readJson('tools/testlar-vaqt.json'), o = Object.assign({}, old.vaqt), oc = Object.assign({}, old.cpu); if (MODE === 'toliq' && !ONLY) G.forEach((g) => { o[g.id] = Math.round(g.ms / 1000 / g.parts); if (g.hasCpu) oc[g.id] = Math.round(g.cpu / g.parts); });
    fs.writeFileSync(path.join(ROOT, 'tools/testlar-vaqt.json'), JSON.stringify({ izoh: old.izoh, vaqt: o, cpu: oc, bolim: Object.assign({}, old.bolim, bolimV) }, null, 1) + '\n'); console.log('tools/testlar-vaqt.json yangilandi'); }
  try { fs.writeFileSync(path.join(os.tmpdir(), 'kalki-test-vaqt.json'), JSON.stringify({ mode: MODE, wall, results: G.map((g) => ({ id: g.id, s: g.ms / 1000, wall: g.wall / 1000, cpu: g.hasCpu ? g.cpu : null, parts: g.parts, ok: g.ok, retried: g.retried })), load: LOAD.n ? { jobs: LOAD.jobs / LOAD.n, idle: LOAD.idle / LOAD.n } : null }, null, 1)); } catch (e) { /* tmp */ }
  process.exit(failed.length ? 1 : 0);
})();

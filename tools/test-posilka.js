/* kalki.uz — assets/posilka-hisob.js (posilka va shaxsiy tovar bojxona to'lovi, 2027-01-01) sinovi.
 *   node tools/test-posilka.js
 * Kutilgan qiymatlar QO'LDA hisoblangan (funksiyadan olinmagan). Kurs 12 000, BHM 440 000:
 *   order yig'imi 25% × 440 000 = 110 000 | kuryer yig'imi 1,6% × 440 000 = 7 040 so'm/kg */
'use strict';
const fs = require('fs'), path = require('path');
const P = require('../assets/posilka-hisob.js');
const ROOT = path.resolve(__dirname, '..');
let bad = 0;
const T = (ok, name, extra) => { if (!ok) bad++; console.log((ok ? 'OK   ' : 'FAIL ') + name + (extra ? ' — ' + extra : '')); };

const all = {}; JSON.parse(fs.readFileSync(path.join(ROOT, 'data/legal-constants.json'), 'utf8')).constants.forEach((c) => { all[c.id] = c; });
const K = P.konst(all);
T(!!K && K.stavka === 0.2 && K.kg === 2 && K.orderBhm === 0.25 && K.kuryerBhm === 0.016 && K.bhm === 440000, 'konstantalar o\'qildi', JSON.stringify(K));
T(P.konst({}) === null && P.konst(Object.assign({}, all, { posilka_yagona_stavka: { qiymat: null } })) === null, 'konstanta yetishmasa null (noto\'g\'ri raqam chiqmaydi)');

// [nom, kirish, { kutilgan maydonlar }]
const C = [
  ['kuryer $250, 1 kg: 50 × 20% = $10 → 120 000 + 110 000', { yol: 'kuryer', narx: 250, vazn: 1 }, { ortiq: 50, tolovUsd: 10, tolovSom: 120000, orderSom: 110000, jamiSom: 230000, jamiKamSom: 230000, asos: 'foiz', kuryerYigimSom: 7040 }],
  ['kuryer aynan $200: to\'lov yo\'q', { yol: 'kuryer', narx: 200, vazn: 5 }, { ortiq: 0, tolovSom: 0, orderSom: 0, jamiSom: 0, asos: 'yoq', kuryerYigimSom: 35200 }],
  ['kuryer $200,01: 1 sent oshdi, vazn 0,1 kg → $0,2 = 2 400 + 110 000', { yol: 'kuryer', narx: 200.01, vazn: 0.1 }, { ortiq: 0.01, tolovSom: 2400, jamiSom: 112400 }],
  ['kuryer $190 + yetkazish $20 = $210 → $10 oshdi, 20% = $2', { yol: 'kuryer', narx: 190, yetkazish: 20, vazn: 1 }, { qiymat: 210, ortiq: 10, tolovUsd: 2, tolovSom: 24000, jamiSom: 134000 }],
  // og'ir va arzon: 15 kg × $2 = $30 > 50 × 20% = $10; faqat oshgan qism vazni: 15 × 50/250 = 3 kg × 2 = $6 < $10
  ['kuryer $250, 15 kg: vazn yutadi $30 = 360 000', { yol: 'kuryer', narx: 250, vazn: 15 }, { tolovUsd: 30, asos: 'vazn', tolovSom: 360000, jamiSom: 470000, jamiKamSom: 230000 }],
  ['teng holat: $250, 5 kg: $10 = $10 → foiz', { yol: 'kuryer', narx: 250, vazn: 5 }, { tolovUsd: 10, asos: 'foiz', jamiSom: 230000, jamiKamSom: 230000 }],
  ['oyda oldin $150: $100 lik posilkada $50 norma qoladi', { yol: 'kuryer', narx: 100, vazn: 1, oldin: 150 }, { qolganNorma: 50, ortiq: 50, tolovUsd: 10, jamiSom: 230000 }],
  ['oyda oldin $300: norma tugagan, hammasi oshiq', { yol: 'kuryer', narx: 100, vazn: 1, oldin: 300 }, { qolganNorma: 0, ortiq: 100, tolovUsd: 20, jamiSom: 350000 }],
  ['pochta aynan $100', { yol: 'pochta', narx: 100, vazn: 1 }, { ortiq: 0, jamiSom: 0, kuryerYigimSom: 0 }],
  ['pochta $150: oldin/normasiz ta\'sir qilmaydi', { yol: 'pochta', narx: 150, vazn: 1, oldin: 500, normasiz: true }, { qolganNorma: 100, ortiq: 50, normasiz: false, jamiSom: 230000 }],
  // Gazeta.uz misoli: $1 300 telefon samolyotda → $60
  ['samolyot $1 300: $300 × 20% = $60 = 720 000', { yol: 'havo', narx: 1300, vazn: 0.5 }, { ortiq: 300, tolovUsd: 60, tolovSom: 720000, jamiSom: 830000 }],
  ['samolyot $1 300, safar qisqa: to\'liq qiymat 20% = $260', { yol: 'havo', narx: 1300, vazn: 0.5, normasiz: true }, { ortiq: 1300, tolovUsd: 260, tolovSom: 3120000, jamiSom: 3230000, jamiKamSom: 3230000 }],
  ['samolyotda yetkazish va oldin hisobga kirmaydi', { yol: 'havo', narx: 1000, yetkazish: 500, oldin: 500, vazn: 1 }, { qiymat: 1000, ortiq: 0, jamiSom: 0 }],
  ['poyezd $500 aynan', { yol: 'temir', narx: 500, vazn: 30 }, { ortiq: 0, jamiSom: 0 }],
  // avto $400, 40 kg: 20% × 100 = $20; 40 × 2 = $80; qism: 40 × 100/400 = 10 kg × 2 = $20
  ['avto $400, 40 kg: $80 = 960 000; qism bo\'yicha $20', { yol: 'avto', narx: 400, vazn: 40 }, { tolovUsd: 80, asos: 'vazn', jamiSom: 1070000, jamiKamSom: 350000 }],
  ['vazn yozilmagan: faqat 20%', { yol: 'kuryer', narx: 250 }, { tolovUsd: 10, jamiSom: 230000 }],
  // 2027-06-01 dan: 120 000 ≥ 110 000 → yig'im olinadi; 24 000 < 110 000 → olinmaydi
  ['2027-05-31: kichik to\'lovda ham yig\'im bor', { yol: 'kuryer', narx: 210, vazn: 1, sana: '2027-05-31' }, { tolovSom: 24000, orderSom: 110000, jamiSom: 134000 }],
  ['2027-06-01: to\'lov yig\'imdan kam → yig\'im yo\'q', { yol: 'kuryer', narx: 210, vazn: 1, sana: '2027-06-01' }, { tolovSom: 24000, orderSom: 0, jamiSom: 24000 }],
  ['2027-06-01: to\'lov yig\'imdan ko\'p → yig\'im bor', { yol: 'kuryer', narx: 250, vazn: 1, sana: '2027-06-01' }, { tolovSom: 120000, orderSom: 110000, jamiSom: 230000 }],
  ['float: 199,99 + 0,01 = 200 → oshmadi', { yol: 'kuryer', narx: 199.99, yetkazish: 0.01, vazn: 1 }, { ortiq: 0, jamiSom: 0 }]
];
for (const [nom, k, exp] of C) {
  const r = P.hisobla(Object.assign({ kurs: 12000, sana: '2027-01-02' }, k), K);
  const why = Object.keys(exp).filter((x) => typeof exp[x] === 'number' ? Math.abs(r[x] - exp[x]) > 1e-9 : r[x] !== exp[x]).map((x) => x + ': ' + r[x] + ' ≠ ' + exp[x]);
  T(!why.length, nom, why.join('; '));
}
// sahifadagi legalconst-data markaziy reyestr bilan bir xil
for (const f of ['posilka-bojxona-kalkulyator.html', 'ru/posilka-bojxona-kalkulyator.html']) {
  const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const L = JSON.parse(s.match(/id="legalconst-data">([\s\S]*?)<\/script>/)[1]);
  const diff = Object.keys(L).filter((id) => JSON.stringify(L[id]) !== JSON.stringify(all[id]));
  T(!diff.length && Object.keys(L).length === 7, f + ': legalconst-data = data/legal-constants.json', diff.join(', '));
}
console.log(bad ? bad + ' ta xato' : 'HAMMASI OK'); process.exit(bad ? 1 : 0);

// KalkiFit v118: «Манба / Источник» oynasi — Open Food Facts (yorliq) mahsuloti uchun MANBAGA MOS matn: «mavjud jadvallarga asoslangan» jumlasi YO'Q; yorliq ma'lumoti + ishonch darajasi + OFF/ODbL atributsiyasi.
// UZ (lotin), ЎЗ (kirill), RU — tabiiy matn, til aralashmasi yo'q. Shtrix-kod skaneri mahsuloti ham xuddi shu oyna (addScanned, off:1). Asosiy baza taomi esa avvalgidek «tekshirilgan».   node tools/dizayn/test-manba-oyna.mjs
import assert from 'node:assert/strict';
import { server, brauzerlar, open, seed } from './sigmaslik-yadro.mjs';
const { srv, BASE } = await server(); const B = await brauzerlar(); const br = B.chromium; let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const CYR = /[А-Яа-яЁёЎўҚқҒғҲҳ]/, ALLOW = /Open Food Facts|ODbL|USDA|KalkiFit|Prostokvashino|\b(?:kkal|ml|g)\b/g;
const LANG = {
  uz: { lang: 'uz', old: /mavjud jadval/i, need: [/Yorliq/, /Open Food Facts/, /ODbL/, /Ishonch/], cyr: false },
  ru: { lang: 'ru', old: /существующих таблицах/i, need: [/Этикетка/, /Open Food Facts/, /ODbL/, /Надёжность/], latin: true },
  cyr: { lang: 'cyr', old: /мавжуд жадвал/i, need: [/Ёрлиқ|Этикетка/, /Open Food Facts/, /ODbL/, /Ишонч/], latin: true }
};
async function sheetText(p, how) {
  if (how === 'dk') { await p.click('#mainAdd'); await p.waitForSelector('#fdQ'); await p.fill('#fdQ', 'простоквашино молоко'); await p.waitForTimeout(500); await p.waitForFunction(() => document.querySelector('#fdRes [data-act=dkpick]'), null, { timeout: 8000 }); await p.click('#fdRes [data-act=dkpick] >> nth=0'); }
  await p.waitForSelector('#fdKcal'); await p.click('#rzSheet [data-act=pwsrc]'); await p.waitForSelector('#srcMore', { state: 'attached' }); await p.waitForTimeout(300);
  return p.evaluate(() => document.getElementById('rzSheet').innerText.replace(/\s+/g, ' '));
}
try {
  for (const k of ['uz', 'ru', 'cyr']) { const L = LANG[k];
    const p = await open(br, BASE, { w: 390, lang: L.lang, st: seed(), hour: 13, settle: 500 });
    const t = await sheetText(p, 'dk');
    assert.ok(!L.old.test(t), k + ': «mavjud jadvallarga asoslangan» jumlasi OFF mahsulotida bo\'lmasligi kerak: ' + t.slice(0, 200));
    for (const re of L.need) assert.ok(re.test(t), k + ': kerakli matn yo\'q ' + re + ' — ' + t.slice(0, 400));
    const rest = t.replace(ALLOW, ' ');
    if (k === 'uz') assert.ok(!CYR.test(rest), k + ': lotin sahifada kirill: ' + (rest.match(/\S*[А-Яа-яЁё]\S*/) || [''])[0]);
    else assert.ok(!/[A-Za-z]{3,}/.test(rest.replace(/штрихкод|\d+/g, '')), k + ': lotincha so\'z: ' + (rest.match(/[A-Za-z']{3,}/) || [''])[0]);
    assert.equal((t.match(/Open Food Facts/g) || []).length >= 1, true); assert.ok(await p.locator('#rzSheet a[href*="openfoodfacts.org"]').count() >= 1 && await p.locator('#rzSheet a[href*="opendatacommons.org"]').count() >= 1, k + ': OFF va ODbL havolalari');
    assert.deepEqual(p.errs, []); await p.context().close(); ok(k + ': OFF mahsuloti «Манба» oynasi — manbaga mos matn (yorliq, Open Food Facts, ODbL, ishonch), eski jumla yo\'q, til aralashmasi yo\'q'); }
  /* shtrix-kod skaneri: server javobi (manba 'off') → addScanned → xuddi shu oyna */
  { const p = await open(br, BASE, { w: 390, lang: 'ru', st: seed(), hour: 13, settle: 500 });
    await p.route('**/api/shtrix**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, manba: 'off', kod: '4600605026939', mahsulot: { kod: '4600605026939', nom: 'Молоко отборное', brend: 'Простоквашино', k: 71, p: 3.1, f: 3.5, c: 4.7, qadoq: 930, porsiya: 0, birlik: 'g', manba: 'off', tasdiqlangan: false } }) }));
    await p.click('#mainAdd'); await p.waitForSelector('#fdQ'); await p.click('[data-act=scopen]'); await p.waitForSelector('#scNum'); await p.fill('#scNum', '4600605026939'); await p.click('[data-act=scgo]');
    const t = await sheetText(p, 'scan'); assert.ok(!/существующих таблицах/.test(t), 'skaner: eski jumla yo\'q'); assert.ok(/Open Food Facts/.test(t) && /ODbL/.test(t) && /Этикетка/.test(t) && /Надёжность/.test(t), 'skaner: ' + t.slice(0, 300)); ok('shtrix-kod skaneri (ru): OFF mahsuloti — xuddi shu manbaga mos matn');
    await p.context().close(); }
  /* asosiy baza taomi — avvalgidek «tekshirilgan» */
  { const p = await open(br, BASE, { w: 390, lang: 'ru', st: seed(), hour: 13, settle: 500 }); await p.click('#mainAdd'); await p.waitForSelector('#fdQ'); await p.fill('#fdQ', 'плов'); await p.waitForTimeout(500); await p.click('#fdRes [data-act=pickfood] >> nth=0'); const t = await sheetText(p, 'base');
    assert.ok(/Проверено|Расчёт|Источник/.test(t) && !/Open Food Facts/.test(t), 'asosiy baza taomida OFF yo\'q: ' + t.slice(0, 200)); await p.context().close(); ok('asosiy baza taomi — OFF/«Этикетка» belgisisiz, oldingi manba matni'); }
  console.log('manba-oyna: ' + n + ' guruh OK');
} finally { await B.chromium.close(); if (B.webkit) await B.webkit.close(); srv.close(); }

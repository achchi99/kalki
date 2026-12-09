// v120: EKSTREMAL HOLATLAR — Bugun kartasi (chegaradan o'tganda), «hozircha» (kun tugamagan), kun xulosasi qatori, Tahlil → Tarkib «Eng ko'p kkal bergan toifalar»,
//   ✕ — bugun qaytmaydi, muvozanatli/ertalabki kun — karta YO'Q, 3 kun ketma-ket — jiddiyroq kalit, 3 til (uz, ЎЗ, ru) — til aralashmasiz, 320 px da sig'adi.
//   node tools/dizayn/test-ekstremal-ui.mjs
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { server, brauzerlar, open, S, D, T0, ROOT, seed } from './sigmaslik-yadro.mjs';
const BASEF = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/ovqatlar.json'), 'utf8')).foods.map((f) => [f.i, f]));
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const add = (st, d, id, g, meal, i) => { const f = BASEF.get(id); S.addFood(st, d, { fid: id, meal, unit: 'g100', qty: g, g, kcal: Math.round(f.k * g / 100), p: f.p * g / 100, f: f.f * g / 100, c: f.c * g / 100, ts: i }); };
const CHIPS = [['chips', 150, 'b'], ['kola', 500, 'l'], ['chips', 100, 'l'], ['chips', 60, 's']];
const BAL = [['suli', 250, 'b'], ['tuxum', 100, 'b'], ['olma', 180, 's'], ['osh', 350, 'l'], ['bodring', 150, 'l'], ['tovuq-kokrak', 150, 'd'], ['grechka', 200, 'd'], ['qatiq', 200, 's'], ['loviya', 150, 'd']];
const MOR = [['non', 60, 'b'], ['choy-shakar', 250, 'b'], ['tuxum', 50, 'b']];
const MID = [['tuxum', 100, 'b'], ['chips', 150, 's'], ['shokolad-sut', 100, 's']];
function mk(today, o = {}) {
  const st = seed({ age: 20, prefs: Object.assign({ mslMode: o.mode || 'jiddiy' }, o.prefs || {}) });
  let i = 1; (o.past || []).forEach(([k, day]) => day.forEach(([id, g, m]) => add(st, D.addDays(T0, -k), id, g, m, i++)));
  today.forEach(([id, g, m]) => add(st, T0, id, g, m, i++)); return st;
}
const CYR = /[А-Яа-яЁёЎўҚқҒғҲҳ]/, LAT = /[A-Za-z]{2,}/;
const { srv, BASE } = await server(); const B = await brauzerlar(); const br = B.chromium;
const card = async (p) => (await p.locator('#exCard').count()) ? { id: await p.getAttribute('#exCard', 'data-ex'), part: await p.getAttribute('#exCard', 'data-part'), k: await p.getAttribute('#exCard', 'data-k'), t: (await p.textContent('#exT')).trim(), b: (await p.textContent('#exB')).trim() } : null;
const MSG = {};
try {
  /* 1. 1800 kkal chips — 3 tilda, to'liq kun (22:00) */
  for (const lang of ['uz', 'cyr', 'ru']) {
    const p = await open(br, BASE, { w: 390, lang, st: mk(CHIPS), hour: 22, settle: 900, reduced: true });
    const c = await card(p); assert.ok(c && c.id === 'bosh' && c.part === '0', lang + ': bo\'sh kaloriya kartasi: ' + JSON.stringify(c));
    assert.equal(c.k, 'ex_bosh_p', 'oqsil ham kam → ex_bosh_p'); assert.ok(/\d/.test(c.t) && /\d/.test(c.b), 'aniq raqamlar');
    if (lang === 'uz') { assert.ok(/^Bugun 1 \d{3} kkal — deyarli hammasi chips/.test(c.t), 'sarlavha: ' + c.t); assert.ok(/oqsil.* \d+ g/i.test(c.b) && /~\d{2,3} g/.test(c.b), 'oqsil va me\'yor: ' + c.b); assert.ok(!CYR.test(c.t + c.b), 'uz da kirill: ' + c.t + c.b); }
    if (lang === 'ru') { assert.ok(/^Сегодня 1 \d{3} ккал — почти всё чипсы/.test(c.t), c.t); assert.ok(!LAT.test(c.t + c.b), 'ru da lotin: ' + c.t + c.b); }
    if (lang === 'cyr') { assert.ok(/^Бугун/.test(c.t), c.t); assert.ok(!LAT.test(c.t + c.b), 'ЎЗ da lotin: ' + c.t + ' ' + c.b); }
    MSG['chips.' + lang] = c.t + '. ' + c.b; assert.deepEqual(p.errs, []); await p.context().close();
  }
  ok('1800 kkal chips (22:00): karta «Bugun … kkal, … tasi — chips va shirin ichimlik» + oqsil va me\'yori + almashtirish — uz, ЎЗ, ru (til aralashmasiz)');
  /* 2. ✕ — bugun qaytmaydi (qayta yuklashda ham), Maslahat bo'limida ham yo'q */
  { const p = await open(br, BASE, { w: 390, lang: 'uz', st: mk(CHIPS), hour: 22, settle: 900, reduced: true });
    await p.click('#exCard [data-act=exx]'); await p.waitForTimeout(400); assert.equal(await p.locator('#exCard[data-ex=bosh]').count(), 0, 'yopildi'); const nx = await card(p); assert.ok(!nx || nx.id !== 'oqsil', 'oqsil bo\'sh kkal kartasida aytilgan — alohida oqsil kartasi yo\'q (boshqa tur — kletchatka — chiqishi mumkin): ' + JSON.stringify(nx));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await p.waitForTimeout(700); assert.equal(await p.locator('#exCard[data-ex=bosh]').count(), 0, 'qayta yuklangach ham yo\'q');
    const ex = await p.evaluate(() => JSON.parse(localStorage.getItem('kalki_fit')).prefs.ex); assert.deepEqual(ex.x, ['bosh']); assert.ok(ex.s.indexOf('bosh') >= 0);
    await p.click('[data-act=tab][data-v=advice]'); await p.waitForTimeout(700); assert.equal(await p.locator('#exCard[data-ex=bosh]').count(), 0, 'Maslahat\'da ham shu tur qaytmaydi');
    assert.deepEqual(p.errs, []); await p.context().close(); ok('✕ — shu tur bugun qaytmaydi (qayta yuklash, Maslahat bo\'limi); oqsil alohida takrorlanmaydi (bo\'sh kkal kartasida aytilgan)'); }
  /* 3. kun o'rtasi — faqat «hozircha» */
  { const p = await open(br, BASE, { w: 390, lang: 'uz', st: mk(MID), hour: 14, settle: 900, reduced: true }); const c = await card(p);
    assert.ok(c && c.part === '1' && /^Hozircha /.test(c.t), 'qisman: ' + JSON.stringify(c)); assert.ok(!/Bugun|butun kun/.test(c.t + c.b), '«butun kun» xulosasi yo\'q: ' + c.t + c.b); MSG['qisman.uz'] = c.t + '. ' + c.b;
    await p.context().close(); const r = await open(br, BASE, { w: 390, lang: 'ru', st: mk(MID), hour: 14, settle: 900, reduced: true }); const cr = await card(r); assert.ok(/^Пока /.test(cr.t), cr.t); MSG['qisman.ru'] = cr.t + '. ' + cr.b; await r.context().close();
    ok('kun o\'rtasi (14:00): «Hozircha … kkal» / «Пока …» — faqat yozilgan qism haqida'); }
  /* 4. muvozanatli kun va ertalab — karta YO'Q */
  for (const [nm, day, hour] of [['muvozanatli', BAL, 22], ['ertalab', MOR, 9]]) { const p = await open(br, BASE, { w: 390, lang: 'uz', st: mk(day), hour, settle: 900, reduced: true }); assert.equal(await p.locator('#exCard').count(), 0, nm + ': karta chiqmasligi kerak — ' + JSON.stringify(await card(p))); assert.equal(await p.locator('#advCard, #mslCard').count() >= 1, true, nm + ': odatdagi maslahat kartasi joyida'); await p.context().close(); }
  ok('muvozanatli kun (22:00) va ertalabki 2 ovqat (09:00): ekstremal karta CHIQMAYDI, odatdagi maslahat kartasi joyida');
  /* 5. kun xulosasi — ekstremal qator */
  { const p = await open(br, BASE, { w: 390, lang: 'uz', st: mk(CHIPS, { prefs: { kxShow: T0, kx: T0 } }), hour: 22, settle: 900, reduced: true });
    await p.waitForSelector('#kxCard'); const li = await p.$$eval('#kxList li.ex', (L) => L.map((e) => e.textContent)); assert.ok(li.length >= 1 && li.length <= 2, 'kun xulosasida 1–2 ekstremal qator: ' + li.length); assert.ok(!li.some((x) => /^Oqsil \d/.test(x)), 'oqsil ikki marta yo\'q: ' + li.join(' | ')); assert.ok(/chips/.test(li[0]) && /\d/.test(li[0]), li[0]);
    MSG['kx.uz'] = li.join(' | '); assert.deepEqual(p.errs, []); await p.context().close(); ok('kun xulosasi: «' + li[0].slice(0, 70) + '…»'); }
  /* 6. 3 kun ketma-ket (hazil) — jiddiyroq kalit (_3, jiddiy matn) */
  { const p = await open(br, BASE, { w: 390, lang: 'uz', st: mk(CHIPS, { mode: 'hazil', past: [[1, CHIPS], [2, CHIPS]] }), hour: 22, settle: 900, reduced: true }); const c = await card(p);
    assert.equal(c.k, 'ex_bosh_p_3', '3 kun → _3: ' + c.k); assert.ok(/3[- ]kun/.test(c.b), 'seriya soni matnda: ' + c.b);          /* variantlardan biri «{sd}-kun …» — tanlov sanaga bog'liq */ assert.ok(!/\p{Extended_Pictographic}/u.test(c.b), 'jiddiyroq ohang — emojisiz: ' + c.b); MSG['seriya.uz'] = c.t + '. ' + c.b; await p.context().close();
    const r = await open(br, BASE, { w: 390, lang: 'ru', st: mk(CHIPS, { mode: 'qattiq', past: [[1, CHIPS], [2, CHIPS]] }), hour: 22, settle: 900, reduced: true }); const cr = await card(r); assert.ok(/3 дня/.test(cr.b), cr.b); MSG['seriya.ru.qattiq'] = cr.t + '. ' + cr.b; await r.context().close();
    ok('3 kun ketma-ket: hazil uslubida ham jiddiyroq matn (ex_*_3: emojisiz, seriya kunlari bilan); ru qattiq — «3 дня»'); }
  /* 7. 3 kun yog'li — yog' signali */
  { const FAT = [['qovurdoq', 300, 'l'], ['kartoshka-fri', 200, 'l'], ['chebureki', 150, 'd'], ['non', 100, 'd']];
    const p = await open(br, BASE, { w: 390, lang: 'ru', st: mk(FAT, { past: [[1, FAT], [2, FAT]] }), hour: 22, settle: 900, reduced: true }); const c = await card(p);
    assert.ok(c, 'karta bor'); let c2 = c; for (let i = 0; i < 3 && c2 && c2.id !== 'yog'; i++) { await p.click('#exCard [data-act=exx]'); await p.waitForTimeout(400); c2 = await card(p); } /* oldingi turlar (bo'sh kkal, oqsil) yopilgach */ assert.ok(c2 && c2.id === 'yog' && /3-й день подряд/.test(c2.t), 'yog\': ' + JSON.stringify(c2)); MSG['yog.ru'] = c2.t + '. ' + c2.b; await p.context().close(); ok('3 kun yog\'li: «Жирная еда 3-й день подряд (жир — … %)» (oldingi turlar yopilgach — navbatdagi tur)'); }
  /* 8. Tahlil → Tarkib: eng ko'p kkal bergan toifalar */
  for (const lang of ['uz', 'ru']) { const p = await open(br, BASE, { w: 390, lang, st: mk(BAL, { past: [[1, CHIPS], [2, BAL], [3, CHIPS], [4, BAL], [5, BAL]] }), hour: 22, settle: 900, reduced: true });
    await p.click('[data-act=tab][data-v=history]'); await p.waitForTimeout(900); await p.waitForSelector('#exWk', { timeout: 4000 });
    const rows = await p.$$eval('#exWk li', (L) => L.map((e) => e.querySelector('.ex-wn').textContent + ' ' + e.querySelector('b').textContent)); assert.ok(rows.length >= 3 && rows.length <= 4, rows);
    assert.ok(await p.locator('#exWk li.bosh').count() >= 1, 'bo\'sh kaloriya toifasi ajratilgan'); const f = await p.textContent('.ex-wf'); assert.ok(/\d/.test(f), f);
    if (lang === 'ru') assert.ok(!LAT.test(rows.join(' ') + f), 'ru: ' + rows); else assert.ok(!CYR.test(rows.join(' ') + f), 'uz: ' + rows);
    MSG['tahlil.' + lang] = rows.join(' · ') + ' — ' + f; assert.deepEqual(p.errs, []); await p.context().close(); }
  ok('Tahlil → Tarkib: «Eng ko\'p kkal bergan toifalar · 7 kun» (3–4 qator, foiz, bo\'sh kaloriya ajratilgan) — uz, ru');
  /* 9. sig'dirish: 320 px, katta shrift, uz/ЎЗ/ru — karta va Tahlil bloki toshmaydi */
  for (const lang of ['uz', 'cyr', 'ru']) { const p = await open(br, BASE, { w: 320, lang, st: mk(CHIPS, { past: [[1, CHIPS], [2, BAL], [3, BAL]] }), hour: 22, settle: 900, reduced: true, big: true });
    const fit = async (sel) => { const bad = await p.evaluate((s) => { const out = []; document.querySelectorAll(s + ', ' + s + ' *').forEach((e) => { const b = e.getBoundingClientRect(); if (b.width > 0 && (b.right > innerWidth + 1 || b.left < -1)) out.push((e.id || e.className) + ':' + Math.round(b.right)); if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX !== 'visible' && e.clientWidth) out.push('scroll:' + (e.id || e.className)); }); return out; }, sel); assert.deepEqual(bad, [], lang + ' ' + sel); };
    await fit('#exCard'); await p.click('[data-act=tab][data-v=history]'); await p.waitForTimeout(900); await p.waitForSelector('#exWk'); await fit('#exWk'); assert.deepEqual(p.errs, []); await p.context().close(); }
  ok('320 px + katta shrift, uz/ЎЗ/ru: karta va toifalar bloki toshmaydi');
  if (process.env.EX_MATN) fs.writeFileSync(process.env.EX_MATN, JSON.stringify(MSG, null, 1)); else Object.entries(MSG).forEach(([k, v]) => console.log('   ', k + ': ' + v));
  console.log('OK ' + n + '/9 ekstremal-ui');
} finally { try { srv.close && srv.close(); } catch (e) { } try { await B.chromium.close(); B.webkit && await B.webkit.close(); } catch (e) { } }

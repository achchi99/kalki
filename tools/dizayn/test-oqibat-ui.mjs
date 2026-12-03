// v118: «BU MENGA NIMA QILADI?» — Tahlil chizig'i (Haftam), oyna (bashorat · sifat · oqibat · tarmoqlangan yo'l · maqsadlar), Yo'lim qatori, «Qattiq murabbiy» uslubi, maqsadlarni saqlash.
//   node tools/dizayn/test-oqibat-ui.mjs
import assert from 'node:assert/strict'; import path from 'node:path'; import { createRequire } from 'node:module';
import { server, brauzerlar, open, S, D, T0, ROOT } from './sigmaslik-yadro.mjs';
import { boyNamuna } from './yangi-namuna.mjs';
const require = createRequire(import.meta.url); const O = require(path.join(ROOT, 'assets/kalkifit-oqibat.js'));
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const SEEN = { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) };
const settle = (p, ms = 500) => p.waitForTimeout(ms);
const FORB = /ko'proq oz|tezroq oz|ko'p oz|kamroq oz|прогноз|prognoz|(больше|быстрее) (похуд|сбро)/i;
const { srv, BASE } = await server(); const B = await brauzerlar(); const br = B.chromium;
const mk = (mode) => { const st = boyNamuna(); st.prefs = Object.assign({}, st.prefs, mode ? { mslMode: mode } : {}); return st; };
const toTah = async (p) => { await p.click('[data-act=tab][data-v=history]'); await settle(p, 800); };
try {
  { const p = await open(br, BASE, { w: 390, lang: 'uz', st: mk('jiddiy'), ls: SEEN, settle: 800, reduced: true }); await toTah(p);
    assert.equal(await p.locator('#taHero #oqStrip').count(), 1, 'Haftam ichida «Bu menga nima qiladi?»'); const line = await p.textContent('#oqStrip'); assert.ok(/4 haftada/.test(line) && /kg/.test(line), 'chiziq: ' + line);
    assert.equal(await p.locator('#taYl #rjHero').count(), 1, 'Yo\'lim: bitta «Aniq maqsad» kartasi'); assert.ok(!/Maqsadlarim/.test(await p.textContent('#taYl')), 'Yo\'limda alohida «Maqsadlarim» qatori yo\'q (v118: bitta joy)');
    await p.click('#oqStrip'); await p.waitForSelector('#rzSheet[data-kind=oqibat]'); await settle(p, 400);
    const t = await p.textContent('#rzSheet'); assert.ok(/Shunday davom etsang, 4 haftada/.test(t), 'bashorat sarlavhasi'); assert.ok(/Taxminiy oraliq/.test(t), 'diapazon'); assert.ok(!FORB.test(t), 'taqiqlangan da\'vo yo\'q: ' + t.slice(0, 300));
    assert.equal(await p.locator('.oq-cols .oq-col').count(), 2, 'ikki ustun'); assert.ok(/Hozirgidek/.test(t) && /Oqsil me'yorda bo'lsa/.test(t) && /taxminan|~/.test(t));
    assert.equal(await p.locator('.oq-fork path').count(), 2, 'tarmoqlangan yo\'l: ikki chiziq'); assert.ok(/Kundalik oqibatlar/.test(t) && /Maqsadlarim/.test(t) && /taxminiy hisob/.test(t), 'oqibat, maqsad, izoh');
    const w = await p.evaluate(() => { const s = document.querySelector('#rzSheet'); return [s.scrollWidth, s.clientWidth]; }); assert.ok(w[0] <= w[1] + 1, 'gorizontal aylanish yo\'q ' + w);
    assert.deepEqual(p.errs, []); await p.context().close(); ok('Haftam chizig\'i → oyna: bashorat + diapazon, ikki ustun, ikki shoxli chiziq, oqibat, maqsad; taqiqlangan da\'vo yo\'q'); }

  { const st = mk('jiddiy'), p = await open(br, BASE, { w: 390, lang: 'uz', st, ls: SEEN, settle: 800, reduced: true }); await toTah(p); await p.click('#oqStrip'); await p.waitForSelector('#rzSheet[data-kind=oqibat]');
    const v = parseFloat((await p.textContent('.oq-big b')).replace(/[−+≈]/g, '').replace(',', '.')); assert.ok(v > 0 && v < 4, 'bashorat kg: ' + v);
    const rows = []; for (let i = 14; i >= 1; i--) { const d = D.addDays(T0, -i), x = S.dayOf(st, d), f = x ? x.food || [] : [], tot = S.sumEntries(f), info = S.dayStatus(st, d, T0); if (f.length) rows.push({ kcal: tot.kcal, sarf: S.dayPlan(st, d).sarf, full: !!info.complete, n: f.length }); }
    const b = O.balans(rows), pr = O.bashorat(b, { w: S.currentWeight(st) }); assert.ok(b.ok && Math.abs(Math.abs(pr.mid) - v) < 0.31, `model ${pr.mid} ≈ oyna ${v}`); await p.context().close(); ok('oyna raqami modelga mos (±0,3 kg)'); }

  { const p = await open(br, BASE, { w: 390, lang: 'uz', st: mk('jiddiy'), ls: SEEN, settle: 800, reduced: true }); await toTah(p); await p.click('#oqStrip'); await p.waitForSelector('#rzSheet[data-kind=oqibat]'); await p.click('[data-act=oqgoals]'); await p.waitForSelector('#oqW');
    await p.fill('#oqW', '76,5'); await p.selectOption('#oqp', '5'); await p.selectOption('#oqb', '4'); await p.click('[data-act=oqsave]'); await p.waitForSelector('#rzSheet[data-kind=oqibat] .oq-gl', { timeout: 4000 });
    const t = await p.textContent('#rzSheet'); assert.ok(/Maqsad|Oqsil|Kletchatka/.test(t), 'maqsad qatorlari'); await p.click('#rzSheet [data-act=sheetclose]'); await settle(p, 300);
    const pf = await p.evaluate(() => JSON.parse(localStorage.getItem('kalki_fit')).profile); assert.equal(pf.goalWeight, 76.5); assert.deepEqual(pf.mq, { p: 5, b: 4 }, 'profile.mq saqlandi');
    await p.click('[data-act=tab][data-v=advice]'); await settle(p, 700); assert.ok(await p.locator('.oq-rem').count(), 'Maslahat bo\'limida kunlik eslatma'); assert.ok(!FORB.test(await p.textContent('.oq-rem')));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); const pf2 = await p.evaluate(() => JSON.parse(localStorage.getItem('kalki_fit')).profile.mq); assert.deepEqual(pf2, { p: 5, b: 4 }, 'qayta yuklangach ham');
    assert.deepEqual(p.errs, []); await p.context().close(); ok('maqsadlar: sozlash → saqlash, oynada qatorlar, Maslahat\'da eslatma, qayta yuklashda saqlanadi'); }

  { const p = await open(br, BASE, { w: 390, lang: 'ru', st: mk('qattiq'), ls: SEEN, settle: 800, reduced: true }); await p.click('[data-act=tab][data-v=history]'); await settle(p, 800);
    await p.click('#oqStrip'); await p.waitForSelector('#rzSheet[data-kind=oqibat]'); await settle(p, 300); const lb = await p.$$eval('#rzSheet .oq-lb, #rzSheet .oq-cs', (L) => L.map((e) => e.textContent.trim())); assert.ok(lb.length >= 1, 'qattiq matnlar chiqdi');
    lb.forEach((s) => { assert.ok(!/[A-Za-z]{4,}/.test(s), 'ru da lotin: ' + s); assert.ok(!FORB.test(s) && !/толст|ленив|стыд|позор|обжор/i.test(s), 's: ' + s); });
    const t = await p.textContent('#rzSheet'); assert.ok(/Что будет, если так продолжать\?/.test(t) && /Если так пойдёт дальше, за 4 недели/.test(t)); console.log('  RU «Жёсткий тренер»:\n    - ' + lb.join('\n    - ')); assert.deepEqual(p.errs, []); await p.context().close(); ok('ru «Жёсткий тренер»: ' + lb.length + ' matn, haqoratsiz, lotinsiz'); }

  for (const [w, lang] of [[320, 'uz'], [320, 'ru'], [360, 'ru']]) { const p = await open(br, BASE, { w, lang, st: mk('qattiq'), ls: SEEN, settle: 700, reduced: true }); await p.click('[data-act=tab][data-v=history]'); await settle(p, 700);
    const fit = async (tag) => { const r = await p.evaluate(() => { const bad = []; document.querySelectorAll('#rzSheet *, #taHero *').forEach((e) => { const b = e.getBoundingClientRect(); if (b.width > 0 && (b.right > innerWidth + 1 || b.left < -1)) bad.push(e.className + ':' + Math.round(b.right)); }); return [bad.slice(0, 4), document.documentElement.scrollWidth <= innerWidth + 1]; }); assert.deepEqual(r[0], [], tag + ' toshadi'); assert.ok(r[1], tag + ': gorizontal aylanish'); };
    await fit(w + lang + ' Haftam'); await p.click('#oqStrip'); await p.waitForSelector('#rzSheet[data-kind=oqibat]'); await settle(p, 400); await fit(w + lang + ' oyna'); await p.click('[data-act=oqgoals]'); await p.waitForSelector('#oqW'); await fit(w + lang + ' tahrir'); assert.deepEqual(p.errs, []); await p.context().close(); }
  ok('sig\'dirish 320/360 px, UZ/RU, qattiq uslub: Haftam, oyna, tahrirlash — toshmaydi');

  { const p = await open(br, BASE, { w: 390, lang: 'uz', st: mk('hazil'), ls: SEEN, settle: 700 }); await toTah(p); await p.click('#oqStrip'); await p.waitForSelector('#rzSheet[data-kind=oqibat]'); await settle(p, 2000);
    const off = await p.$$eval('.oq-fork path', (L) => L.map((e) => parseFloat(getComputedStyle(e).strokeDashoffset))); assert.deepEqual(off.map((x) => Math.round(x)), [0, 0], 'chiziqlar chizilib bo\'ldi'); await p.context().close(); ok('animatsiya: shoxlar chizilib yakuniy holatga keladi'); }
  console.log('OK ' + n + '/6 oqibat-ui');
} finally { try { srv.close && srv.close(); } catch (e) { } try { await B.chromium.close(); B.webkit && await B.webkit.close(); } catch (e) { } }

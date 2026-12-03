// v121: FAOLLIK — aytilgan va haqiqiy: Bugun kartasi (yakshanba kechqurun – dushanba; sinovda ?maktub=1), taklif (−150 kkal yoki +qadam, maqsad sanalari),
//   telefon uyda qolgan kunlar izohi, bitta yomon hafta — karta yo'q, qadam manbai yo'q — savol (javob saqlanadi), qabul qilish — me'yor o'zgaradi, 3 til, 320 px.
//   node tools/dizayn/test-faollik-ui.mjs
import assert from 'node:assert/strict';
import { server, brauzerlar, open, S, D, T0, seed } from './sigmaslik-yadro.mjs';
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const wd = S.weekdayIdx(T0), END = wd === 6 ? T0 : D.addDays(D.addDays(T0, -wd), -1);          // = kalkifit-app mkEnd (?maktub=1)
function mk(o = {}) {
  const st = seed({ age: 40, prefs: Object.assign({ mslMode: o.mode || 'jiddiy' }, o.hc === false ? {} : { qa: 'on' }) });
  st.profile = Object.assign(st.profile, { sex: 'm', age: 35, height: 180, weight: 90, goal: 'lose' });
  st.profile.reja = { on: 1, s: D.addDays(T0, -30), d: D.addDays(T0, 120), w0: 92, wg: 70, neat: 'stand', def: 550, nz: 14, ex: { t: 'kardio', n: 3, min: 45 }, cp: [{ d: D.addDays(T0, -2), w: 80, exp: 80, t: 80 }], q: {} };
  for (let i = 0; i < 14; i++) { const d = D.addDays(END, -i), x = st.days[d] = st.days[d] || {}; const v = (o.steps || (() => 5900))(i); if (v != null) { x.steps = v; if (o.hc !== false) x.sa = v; } if (i % 7 < (o.ex == null ? 3 : o.ex)) x.ex = [{ id: 'e' + i, t: 'zal', min: 45, lv: 1, d }]; }
  return st;
}
const card = async (p) => (await p.locator('#fkCard').count()) ? { k: await p.getAttribute('#fkCard', 'data-fk'), a: await p.getAttribute('#fkCard', 'data-a'), q: await p.getAttribute('#fkCard', 'data-q'), key: await p.getAttribute('#fkCard', 'data-k'), t: (await p.textContent('#fkCard .fk-t')).trim(), b: (await p.locator('#fkB').count()) ? (await p.textContent('#fkB')).trim() : '', dl: (await p.locator('#fkDl li').count()) ? await p.locator('#fkDl li').allInnerTexts() : [] } : null;
const CYR = /[А-Яа-яЁёЎўҚқҒғҲҳ]/, LAT = /[A-Za-z]{2,}/, MSG = {};
const { srv, BASE } = await server(); const B = await brauzerlar(); const br = B.chromium;
try {
  for (const lang of ['uz', 'cyr', 'ru']) { const p = await open(br, BASE, { w: 390, lang, st: mk(), hour: 19, q: 'maktub=1', settle: 900, reduced: true });
    const c = await card(p); assert.ok(c && c.k === 'down' && c.a === '150' && c.q === '1500', lang + ': ' + JSON.stringify(c)); assert.equal(c.key, 'fk_past'); assert.equal(c.dl.length, 3, 'uchta sana: hozirgidek, −150, +qadam');
    const all = c.t + ' ' + c.b + ' ' + c.dl.join(' '); assert.ok(/7 500/.test(all) && /5 900/.test(all) && /150/.test(all), all);
    if (lang === 'uz') assert.ok(!CYR.test(all), all); else assert.ok(!LAT.test(all.replace(/maktub/g, '')), lang + ': ' + all);
    MSG['past.' + lang] = c.t + '. ' + c.b + ' [' + c.dl.join(' · ') + ']'; assert.deepEqual(p.errs, []); await p.context().close(); }
  ok('rejada ~7 500 / haqiqiy 5 900 (2 hafta): karta — «−150 kkal» va «+1 500 qadam», 3 ta maqsad sanasi; uz/ЎЗ/ru (til aralashmasiz)');
  { const p = await open(br, BASE, { w: 390, lang: 'uz', st: mk(), hour: 19, q: 'maktub=1', settle: 900, reduced: true });
    const before = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('kalki_fit')); return s.profile.corr || 0; });
    await p.click('#fkCard [data-act=fka]'); await p.waitForTimeout(500); assert.equal(await p.locator('#fkCard').count(), 0, 'qabul qilingach karta yo\'q');
    const s1 = await p.evaluate(() => JSON.parse(localStorage.getItem('kalki_fit'))); assert.equal((s1.profile.corr || 0) - before, -150, 'corr −150'); assert.equal(s1.prefs.fk.last, await p.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await p.waitForTimeout(600); assert.equal(await p.locator('#fkCard').count(), 0, 'shu hafta qaytmaydi'); await p.context().close();
    const q = await open(br, BASE, { w: 390, lang: 'uz', st: mk(), hour: 19, q: 'maktub=1', settle: 900, reduced: true }); await q.click('#fkCard [data-act=fkq]'); await q.waitForTimeout(400);
    const s2 = await q.evaluate(() => JSON.parse(localStorage.getItem('kalki_fit'))); assert.ok(s2.stepGoal >= 7500, 'qadam maqsadi ≥ 7 500: ' + s2.stepGoal); assert.ok(!s2.profile.corr, 'qadam yo\'li — me\'yor o\'zgarmaydi'); await q.context().close();
    ok('«Me\'yor −150 kkal» → corr −150, karta shu hafta qaytmaydi; «+1 500 qadam» → qadam maqsadi 7 500, me\'yor o\'zgarmaydi'); }
  { const p = await open(br, BASE, { w: 390, lang: 'ru', st: mk({ steps: (i) => (i % 7 === 1 || i % 7 === 3 ? 0 : i % 7 === 5 ? 300 : 5900) }), hour: 19, q: 'maktub=1', settle: 900, reduced: true });
    const g = await p.textContent('#fkGap'); assert.ok(/6/.test(g) && /телефон/.test(g), g); MSG['gaps.ru'] = g; await p.context().close(); ok('telefon uyda qolgan kunlar: «' + g.trim() + '»'); }
  { const p = await open(br, BASE, { w: 390, lang: 'uz', st: mk({ steps: (i) => (i < 7 ? 5900 : 7600) }), hour: 19, q: 'maktub=1', settle: 900, reduced: true }); assert.equal(await p.locator('#fkCard').count(), 0, 'bitta yomon hafta — karta yo\'q'); await p.context().close();
    const r = await open(br, BASE, { w: 390, lang: 'uz', st: mk({ steps: () => 7600 }), hour: 19, q: 'maktub=1', settle: 900, reduced: true }); assert.equal(await r.locator('#fkCard').count(), 0, 'rejadagidek — karta yo\'q'); await r.context().close();
    ok('bitta yomon hafta (7 600 → 5 900) va rejadagi faollik: karta CHIQMAYDI'); }
  for (const lang of ['uz', 'ru']) { const p = await open(br, BASE, { w: 390, lang, st: mk({ hc: false, steps: () => null }), hour: 19, q: 'maktub=1', settle: 900, reduced: true });
    assert.equal(await p.getAttribute('#fkCard', 'data-fk'), 'savol'); const t = await p.textContent('#fkCard'); MSG['savol.' + lang] = t.replace(/\s+/g, ' ').trim();
    assert.ok(await p.locator('#fkCard [data-act=fkqsave]').isDisabled(), 'ikkala javobsiz — saqlash o\'chiq');
    await p.click('#fkCard [data-g=ex] [data-v="1"]'); await p.click('#fkCard [data-g=st] [data-v="4000"]'); await p.click('#fkCard [data-act=fkqsave]'); await p.waitForTimeout(400);
    const a = await p.evaluate((e) => JSON.parse(localStorage.getItem('kalki_fit')).prefs.fk.ans[e], END); assert.deepEqual(a, { ex: 1, steps: 4000 }); assert.equal(await p.locator('#fkCard[data-fk=savol]').count(), 0, 'javobdan keyin savol qaytmaydi'); assert.deepEqual(p.errs, []); await p.context().close(); }
  ok('qadam manbai yo\'q (iPhone PWA): savol kartasi (taxmin yo\'q) — 2 ta javob → saqlanadi, savol qaytmaydi');
  for (const lang of ['uz', 'cyr', 'ru']) { const p = await open(br, BASE, { w: 320, lang, st: mk(), hour: 19, q: 'maktub=1', settle: 900, reduced: true, big: true });
    const bad = await p.evaluate(() => { const o = []; document.querySelectorAll('#fkCard, #fkCard *').forEach((e) => { const b = e.getBoundingClientRect(); if (b.width > 0 && (b.right > innerWidth + 1 || b.left < -1)) o.push((e.id || e.className) + ':' + Math.round(b.right)); }); return o; }); assert.deepEqual(bad, [], lang); await p.context().close(); }
  ok('320 px + katta shrift, uz/ЎЗ/ru: karta toshmaydi');
  Object.entries(MSG).forEach(([k, v]) => console.log('   ', k + ': ' + v)); console.log('OK ' + n + '/6 faollik-ui');
} finally { try { srv.close && srv.close(); } catch (e) { } try { await B.chromium.close(); B.webkit && await B.webkit.close(); } catch (e) { } }

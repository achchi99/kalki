// v114: Tahlil 3 blokda (?tahlil=a — halqalar, ?tahlil=b — kapsulalar) — brauzerda. WebKit + Chromium, 390 px.
//  1. bayroqsiz — eski Tahlil o'zgarmagan; ?tahlil=a|b — qurilmada eslab qolinadi, ?tahlil=0 — o'chadi
//  2. HAFTAM: 7 kun, holatlar KalkiGrafik.holat bilan bir xil (ma'lumot node'da hisoblangani bilan), «N/T kun me'yorda» = me'yordagi kunlar soni; tugamagan kun ballsiz
//  3. kun bosilsa — tafsilot varag'i (kkal, BJU, kletchatka); 7 ↔ 30 kun (kalendar 35 katak); oldingi hafta (surish o'rniga tugma)
//  4. TARKIB: 4 ko'rsatkich + bitta tavsiya; YO'LIM: seriya, yutuqlar, haftalik byudjet chizig'i → varaq
//  5. reduced-motion — animatsiyasiz yakuniy holat; C: Maslahat'da uzun paragraf qisqartiriladi va bosilsa ochiladi
import assert from 'node:assert/strict';
import path from 'node:path'; import { createRequire } from 'node:module';
import { server, brauzerlar, open, S, D, T0, ROOT } from './sigmaslik-yadro.mjs';
import { boyNamuna } from './yangi-namuna.mjs';
const require = createRequire(import.meta.url); const G = require(path.join(ROOT, 'assets/kalkifit-grafik.js'));
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const SEEN = { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) };
const FLOOR = (st) => S.FLOOR[st.profile.sex === 'f' ? 'f' : 'm'];
const settle = (p, ms = 600) => p.waitForTimeout(ms);
const { srv, BASE } = await server(); const B = await brauzerlar(); const ENG = [['chromium', B.chromium], ['webkit', B.webkit]].filter((e) => e[1]);
if (!B.webkit) console.log('OGOHLANTIRISH: WebKit yo\'q — faqat Chromium');
const mon = (d) => { const w = S.weekdayIdx(d); return D.addDays(d, -w); };
function nodeWeek(st) {          // joriy hafta: dushanba…bugun — holatlar
  const m0 = mon(T0), out = []; for (let i = 0; i < 7; i++) { const d = D.addDays(m0, i); if (d > T0) { out.push('fut'); continue; } const x = S.dayOf(st, d), f = x ? x.food || [] : [], tot = S.sumEntries(f), info = S.dayStatus(st, d, T0);
    out.push(!f.length ? 'none' : G.holat({ n: f.length, kcal: tot.kcal, lim: S.dayPlan(st, d).limit, floor: FLOOR(st), complete: !!info.complete })); }
  return out;
}
try {
  /* 1. bayroq */
  { const p = await open(B.chromium, BASE, { w: 390, lang: 'uz', st: boyNamuna(), ls: SEEN, settle: 900, reduced: true });
    await p.click('[data-act=tab][data-v=history]'); await settle(p);
    assert.equal(await p.locator('#taWrap').count(), 0, 'bayroqsiz — eski Tahlil'); assert.ok(await p.locator('#ygKc').count(), 'eski grafiklar joyida');
    for (const v of ['a', 'b']) {
      await p.goto(BASE + '/kalkifit?tahlil=' + v, { waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await p.click('[data-act=tab][data-v=history]'); await settle(p);
      assert.equal(await p.locator('#taWrap #taHero, #taWrap #taTk, #taWrap #taYl').count(), 3, v + ': 3 blok'); assert.equal(await p.locator('#ygKc, #tlSq, #ygMk, #bdCard').count(), 0, v + ': eski takror grafiklar yo\'q');
      assert.ok(await p.evaluate((v) => document.querySelector('.rz').classList.contains('ta-' + v) && localStorage.getItem('kalki_tahlil') === v, v)); }
    await p.goto(BASE + '/kalkifit', { waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await p.click('[data-act=tab][data-v=history]'); await settle(p); assert.ok(await p.locator('#taWrap').count(), 'qurilmada eslab qolinadi');
    await p.goto(BASE + '/kalkifit?tahlil=0', { waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await p.click('[data-act=tab][data-v=history]'); await settle(p); assert.equal(await p.locator('#taWrap').count(), 0, '?tahlil=0 — o\'chadi');
    assert.deepEqual(p.errs, []); await p.context().close(); ok('bayroq: bayroqsiz eski Tahlil; ?tahlil=a|b — 3 blok, eslab qolinadi; ?tahlil=0 — o\'chadi'); }

  for (const [en, br] of ENG) for (const v of ['a', 'b']) {
    const st = boyNamuna(), tag = en + ' ' + v, want = nodeWeek(st);
    const p = await open(br, BASE, { w: 390, lang: 'uz', st, ls: SEEN, q: 'tahlil=' + v, settle: 900, reduced: true });
    await p.click('[data-act=tab][data-v=history]'); await settle(p, 900);
    /* 2. Haftam: holatlar va sanoq */
    const days = await p.$$eval('#taHero .ta-day', (L) => L.map((e) => ({ st: (e.className.match(/\bta-(ok|lo|hi|kam|part|none|fut)\b/) || [])[1], mk: !!e.querySelector('.ta-mk'), qp: e.classList.contains('qp'), al: e.getAttribute('aria-label') })));
    assert.equal(days.length, 7, tag + ': 7 kun'); assert.deepEqual(days.map((x) => x.st), want, tag + ': holatlar = KalkiGrafik.holat (node)');
    const okN = want.filter((s) => s === 'ok').length, cnt = await p.locator('#taHero .ta-cnt').innerText(); assert.ok(cnt.startsWith(okN + '/'), tag + ': «' + cnt + '» — me\'yordagi kunlar ' + okN);
    days.filter((x) => x.qp).forEach((x) => assert.equal(x.mk, false, tag + ': tugamagan kun — sifat shakli yo\'q'));
    assert.ok(await p.evaluate(() => document.querySelector('#taWrap').classList.contains('ta-in')), tag + ': reduced — darhol yakuniy holat');
    const tr = await p.evaluate(() => { const a = document.querySelector('.ta-arc, .ta-lq'); return a ? getComputedStyle(a).transitionDuration : '0s'; }); assert.match(tr, /^0s/, tag + ': reduced-motion — o\'tish yo\'q');
    /* 3. kun varag'i, 30 kun, oldingi hafta */
    const i0 = days.findIndex((x) => x.st && x.st !== 'fut' && x.st !== 'none'); await p.locator('#taHero .ta-day').nth(i0).click(); await settle(p, 500);
    const k0 = Number((days[i0].al.match(/: ([\d]+) \//) || [])[1]), k1 = Number((await p.locator('#rzSheet .ta-dk b').innerText()).replace(/\D/g, ''));
    assert.equal(k1, k0, tag + ': varaqdagi kkal = halqa'); assert.equal(await p.locator('#rzSheet .ta-db').count(), 4, tag + ': BJU + kletchatka');
    await p.click('#rzSheet [data-act=sheetclose]'); await settle(p, 500);
    await p.click('[data-act=tarange][data-n="30"]'); await settle(p, 500); assert.equal(await p.locator('#taHero .ta-cal .ta-c').count(), 35, tag + ': 30 kun — 5 hafta kalendar');
    await p.click('[data-act=tarange][data-n="7"]'); await settle(p, 500); assert.equal(await p.locator('#taHero .ta-day').count(), 7);
    const w0 = await p.locator('#taHero .ta-wk').innerText(); await p.click('#taHero .ta-nav [data-act=tawk] >> nth=0'); await settle(p, 500); const w1 = await p.locator('#taHero .ta-wk').innerText();
    assert.notEqual(w1, w0, tag + ': oldingi hafta'); assert.match(w1, /O'tgan hafta/);
    /* 4. Tarkib, Yo'lim */
    assert.equal(await p.locator('#taTk .ta-m').count(), 4, tag + ': 4 ko\'rsatkich'); assert.equal(await p.locator('#taTk .ta-rec').count(), 1, tag + ': bitta tavsiya');
    assert.ok(/\d/.test(await p.locator('#taYl .ta-stk b').innerText()), tag + ': seriya'); assert.equal(await p.locator('#taYl .ta-bdg .yt-b').count(), G.YUTUQ.length);
    await p.click('#taYl [data-act=tabudget]'); await settle(p, 500); assert.ok(await p.locator('#rzSheet .bd-card').count(), tag + ': byudjet tafsiloti varaqda'); await p.click('#rzSheet [data-act=sheetclose]'); await settle(p, 400);
    assert.deepEqual(p.errs, []); await p.context().close(); ok(tag + ': Haftam (holatlar = node, sanoq, tugamagan kun), kun varag\'i, 7↔30, oldingi hafta, Tarkib, Yo\'lim, reduced-motion');
  }

  /* 5. C: Maslahat'da uzun paragraf 2–3 qatorga qisqaradi, bosilsa ochiladi (bayroqsiz — qisqarmaydi) */
  { const p = await open(B.chromium, BASE, { w: 390, lang: 'uz', st: boyNamuna(), ls: SEEN, q: 'tahlil=a', settle: 900, reduced: true });
    await p.click('[data-act=tab][data-v=advice]'); await settle(p, 900);
    const cl = p.locator('#rzMain .ta-cl:not([data-act] .ta-cl)'); assert.ok(await p.locator('#rzMain .ta-cl').count() >= 1, 'qisqartirilgan paragraf bor');
    const el = p.locator('#rzMain .ta-cl[role=button]').first(); if (await el.count()) { const h0 = (await el.boundingBox()).height; await el.click(); await settle(p, 300); const h1 = (await el.boundingBox()).height; assert.ok(h1 > h0, 'bosilsa to\'liq ochiladi'); assert.equal(await el.getAttribute('aria-expanded'), 'true'); }
    await p.goto(BASE + '/kalkifit?tahlil=0', { waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await p.click('[data-act=tab][data-v=advice]'); await settle(p, 900); assert.equal(await p.locator('#rzMain .ta-cl').count(), 0, 'bayroqsiz — o\'zgarmaydi');
    void cl; assert.deepEqual(p.errs, []); await p.context().close(); ok('C: Maslahat — uzun paragraf qisqa, bosilsa ochiladi; bayroqsiz o\'zgarmaydi'); }
} finally { srv.close(); for (const b of [B.chromium, B.webkit]) if (b) await b.close(); }
console.log('\nHammasi o\'tdi: ' + n);

// v112 → v115: haftalik byudjet, halqa «toshishi», yutuqlar, maktub — brauzerda (Tahlil grafiklari — test-tahlil-ab.mjs).
//  1. Tahlil hammaga 3 blokda (HAFTAM · TARKIB · YO'LIM), eski grafiklar yo'q; eski ?tahlil= bayrog'i ta'sirsiz
//  2–3. haftalik byudjet raqamlari (Bugun kartasi va Yo'lim chizig'i) = KalkiGrafik.byudjet (node), kesish ≤ 15 %; izoh, yutuqlar oynasi
//  4. rejadan chiqish: ovqat qo'shilganda halqa bir marta «toshadi», raqam «+N» (qizil emas), qayta chizishda takrorlanmaydi
//  5. yutuq bayrami bir marta; 6. maktub (hafta kapsulalari, eng yaxshi kun, bitta maqsad, ulashish).   WebKit + Chromium, 390 px.
import assert from 'node:assert/strict';
import path from 'node:path'; import { createRequire } from 'node:module';
import { server, brauzerlar, open, S, D, T0, ROOT } from './sigmaslik-yadro.mjs';
import { boyNamuna } from './yangi-namuna.mjs';
const require = createRequire(import.meta.url); const G = require(path.join(ROOT, 'assets/kalkifit-grafik.js'));          // v115: hisob funksiyalari (chizish — kalkifit-tahlil.js)
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const SEEN = { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) };
const FLOOR = (st) => S.FLOOR[st.profile.sex === 'f' ? 'f' : 'm'];
function nodeRows(st, n) { const out = []; for (let i = n - 1; i >= 0; i--) { const d = D.addDays(T0, -i), x = S.dayOf(st, d), f = x ? x.food : [], tot = S.sumEntries(f || []), info = S.dayStatus(st, d, T0); out.push({ d, kcal: tot.kcal, lim: S.dayPlan(st, d).limit, floor: FLOOR(st), n: (f || []).length, complete: !!info.complete }); } return out; }
const { srv, BASE } = await server(); const B = await brauzerlar(); const ENG = [['chromium', B.chromium], ['webkit', B.webkit]].filter((e) => e[1]);
if (!B.webkit) console.log('OGOHLANTIRISH: WebKit yo\'q — faqat Chromium');
const settle = (p, ms = 600) => p.waitForTimeout(ms);
try {
  /* 1. v115: Tahlil — 3 blok (HAFTAM · TARKIB · YO'LIM) hammaga; eski grafiklar (ustunlar, makro, kalendar, vazn, «4 hafta») olib tashlangan */
  { const p = await open(B.chromium, BASE, { w: 390, lang: 'uz', st: boyNamuna(), ls: SEEN, settle: 900, reduced: true });
    assert.ok(await p.locator('#bdCard').count(), 'Bugun: haftalik byudjet kartasi'); await p.click('[data-act=tab][data-v=history]'); await settle(p);
    assert.equal(await p.locator('#taHero, #taTk, #taYl').count(), 3, 'Tahlil: 3 blok'); assert.ok(await p.evaluate(() => document.querySelector('.rz').classList.contains('ta-b')));
    assert.equal(await p.locator('#ygKc, #ygMk, #ygCal, #ygW, #snCard, #tlSq, #tlMb, .yg-svg').count(), 0, 'eski grafiklar yo\'q');
    await p.goto(BASE + '/kalkifit?tahlil=0', { waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await p.click('[data-act=tab][data-v=history]'); await settle(p); assert.ok(await p.locator('#taWrap').count(), 'eski ?tahlil= bayrog\'i ta\'sirsiz');
    assert.deepEqual(p.errs, []); await p.context().close(); ok('Tahlil hammaga 3 blokda; eski grafiklar olib tashlangan; ?tahlil=0 ta\'sirsiz'); }

  for (const [en, br] of ENG) {
    const st = boyNamuna(), tag = en;
    /* 2–3. haftalik byudjet: Bugun kartasi va Yo'lim chizig'i raqamlari = node hisobi */
    { const p = await open(br, BASE, { w: 390, lang: 'uz', st, ls: SEEN, settle: 900, reduced: true });
      assert.ok(await p.locator('#bdCard.bd-over').count(), tag + ': Bugun\'da byudjet kartasi (ortiqcha)');
      const m0 = D.addDays(T0, -S.weekdayIdx(T0)), wdays = []; for (let i = 0; i < 7; i++) { const d = D.addDays(m0, i), r = d > T0 ? { d, lim: 0, kcal: 0, n: 0, complete: false } : nodeRows(st, 60).find((x) => x.d === d); wdays.push({ d, lim: r.lim, kcal: r.kcal, n: r.n, complete: r.complete }); }
      const bw = G.byudjet({ days: wdays, today: T0, floor: FLOOR(st), burn: (k) => S.minutesToBurn(k, S.currentWeight(st)) });
      const num = (s) => +String(s).replace(/[^\d]/g, ''); const bt = await p.locator('#bdCard .bd-num').innerText(); const [u, bb] = bt.split('/').map(num);
      assert.equal(u, bw.used, tag + ': byudjet — yeyilgan'); assert.equal(bb, bw.B, tag + ': byudjet — hafta');
      if (bw.plan && bw.plan.per) { const t = await p.locator('#bdCard .bd-fix').innerText(); assert.ok(t.includes(String(bw.plan.k)) && t.replace(/\s/g, '').includes(String(bw.plan.per)), tag + ': tiklash rejasi matni ' + t); assert.ok(bw.plan.per <= S.dayPlan(st, T0).limit * 0.15 + 10); }
      await p.click('[data-act=bdinfo]'); await settle(p, 400); assert.match(await p.locator('#rzSheet').innerText(), /15 %/); await p.keyboard.press('Escape'); await settle(p, 400);
      await p.click('[data-act=tab][data-v=history]'); await settle(p, 900);
      const yl = (await p.locator('#taYl .ta-bdl span').innerText()).split('/').map(num); assert.deepEqual(yl, [bw.used, bw.B], tag + ': Yo\'lim byudjet chizig\'i = node');
      await p.click('[data-act=ytopen]'); await settle(p, 400); assert.equal(await p.locator('#rzSheet .yt-it').count(), G.YUTUQ.length); await p.keyboard.press('Escape'); await settle(p, 400);
      assert.deepEqual(p.errs, [], tag + ': JS xato'); await p.context().close(); ok(tag + ': haftalik byudjet (Bugun kartasi, Yo\'lim chizig\'i) raqamlari node hisobi bilan bir xil, izoh, yutuqlar'); }

    /* 4. rejadan chiqish: halqa toshadi (bir marta), raqam «+N», rang qizil emas */
    { const s0 = boyNamuna({ todayOver: -150 }); const p = await open(br, BASE, { w: 390, lang: 'uz', st: s0, ls: SEEN, settle: 900 });
      assert.equal(await p.locator('.kv-spill').count(), 0); assert.ok(!(await p.locator('#kLeft').innerText()).startsWith('+'));
      await p.click('#mainAdd'); await p.waitForSelector('#fdQ'); await p.fill('#fdQ', 'osh'); await settle(p, 700); await p.click('#fdRes .sl-rw .sl-rr >> nth=0'); await settle(p, 500); await p.click('#fsave'); await settle(p, 1600);
      assert.equal(await p.locator('.sl-big.ovr .kv-spill').count(), 1, tag + ': toshish animatsiyasi'); const t = await p.locator('#kLeft').innerText(); assert.match(t, /^\+\d/, tag + ': raqam «+N»: ' + t);
      const col = await p.evaluate(() => getComputedStyle(document.querySelector('.sl-big.ovr')).getPropertyValue('--over').trim().toLowerCase()); assert.notEqual(col, '#c62f2f', 'qizil emas');
      await p.click('[data-act=tab][data-v=history]'); await settle(p, 500); await p.click('[data-act=tab][data-v=today]'); await settle(p, 600); assert.equal(await p.locator('.kv-spill').count(), 0, tag + ': qayta chizishda toshish takrorlanmaydi');
      assert.ok(await p.locator('#bdCard.bd-over .bd-cut, #bdCard.bd-over .bd-fix').count(), 'byudjet kartasida tiklash');
      assert.deepEqual(p.errs, []); await p.context().close(); ok(tag + ': rejadan chiqish — halqa bir marta toshadi, «+N», iliq rang, byudjet kartasi'); }
  }
  /* 5. yutuq bayrami — bir marta */
  { const st = boyNamuna(); const p = await open(B.chromium, BASE, { w: 390, lang: 'ru', st, settle: 2600 });
    assert.equal(await p.locator('.yt-cel').count(), 1, 'yangi yutuq bayrami'); const seen = await p.evaluate(() => JSON.parse(localStorage.getItem('kalki_yutuq') || '{}')); assert.ok(Object.keys(seen).length >= 3);
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await settle(p, 2600); assert.equal(await p.locator('.yt-cel').count(), 0, 'bayram takrorlanmaydi');
    assert.deepEqual(p.errs, []); await p.context().close(); ok('yutuq bayrami bir marta (keyin — jim)'); }
  /* 6. maktub: ?maktub=1 — karta, oyna (ism, grafik, eng yaxshi kun, bitta maqsad), ulashish */
  { const p = await open(B.chromium, BASE, { w: 390, lang: 'uz', st: boyNamuna(), ls: SEEN, q: 'maktub=1', settle: 900 });
    await p.evaluate(() => { window.__sh = null; navigator.share = (o) => { window.__sh = o; return Promise.resolve(); }; });
    await p.click('[data-act=tab][data-v=history]'); await settle(p); assert.ok(await p.locator('#mkCard.new').count(), 'maktub kartasi (yangi)');
    await p.click('#mkCard'); await settle(p, 500); const t = await p.locator('#rzSheet .mk-letter').innerText(); assert.match(t, /Eng yaxshi kun/); assert.match(t, /bitta maqsad/); assert.equal(await p.locator('#rzSheet .mk-days .ta-day').count(), 7, 'maktubda hafta kapsulalari');
    await p.click('[data-act=ygshare]'); await settle(p, 300); const sh = await p.evaluate(() => window.__sh); assert.ok(sh && /KalkiFit/.test(sh.text), 'ulashish matni');
    assert.deepEqual(p.errs, []); await p.context().close(); ok('haftalik maktub: karta, oyna, ulashish'); }
} finally { srv.close(); for (const [, b] of [['c', B.chromium], ['w', B.webkit]]) if (b) await b.close(); }
console.log('\nHammasi o\'tdi: ' + n);

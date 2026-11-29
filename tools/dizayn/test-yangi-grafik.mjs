// v112 (?yangi=1): Tahlil grafiklari, haftalik byudjet, yutuqlar, maktub, halqa «toshishi» — brauzerda.
//  1. bayroqsiz — hech narsa ko'rinmaydi (oddiy foydalanuvchi); ?yangi=1 — qurilmada eslab qolinadi, ?yangi=0 — o'chadi
//  2. grafik ma'lumoti: ustunlar soni (7/30), har kun holati va balandligi, maqsad chizig'i — node'da xuddi shu ma'lumotdan hisoblangani bilan bir xil
//  3. haftalik byudjet kartasi raqamlari = KalkiGrafik.byudjet (node), kesish ≤ 15 % va minimumdan past emas; ustun bosilsa kun xulosasi
//  4. rejadan chiqish: ovqat qo'shilganda halqa bir marta «toshadi», raqam «+N» (qizil emas), qayta chizishda takrorlanmaydi
//  5. yutuq bayrami bir marta; reduced-motion — o'sish animatsiyasi yo'q.   WebKit + Chromium, 390 px.   node tools/dizayn/test-yangi-grafik.mjs
import assert from 'node:assert/strict';
import path from 'node:path'; import { createRequire } from 'node:module';
import { server, brauzerlar, open, S, D, T0, ROOT } from './sigmaslik-yadro.mjs';
import { boyNamuna } from './yangi-namuna.mjs';
const require = createRequire(import.meta.url); const G = require(path.join(ROOT, 'assets/kalkifit-grafik.js'));
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const SEEN = { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) };
const FLOOR = (st) => S.FLOOR[st.profile.sex === 'f' ? 'f' : 'm'];
function nodeRows(st, n) { const out = []; for (let i = n - 1; i >= 0; i--) { const d = D.addDays(T0, -i), x = S.dayOf(st, d), f = x ? x.food : [], tot = S.sumEntries(f || []), info = S.dayStatus(st, d, T0); out.push({ d, kcal: tot.kcal, lim: S.dayPlan(st, d).limit, floor: FLOOR(st), n: (f || []).length, complete: !!info.complete }); } return out; }
const { srv, BASE } = await server(); const B = await brauzerlar(); const ENG = [['chromium', B.chromium], ['webkit', B.webkit]].filter((e) => e[1]);
if (!B.webkit) console.log('OGOHLANTIRISH: WebKit yo\'q — faqat Chromium');
const settle = (p, ms = 600) => p.waitForTimeout(ms);
try {
  /* 1. bayroq */
  { const p = await open(B.chromium, BASE, { w: 390, lang: 'uz', st: boyNamuna(), settle: 900, reduced: true });
    assert.equal(await p.locator('#bdCard, .kv-spill').count(), 0, 'bayroqsiz Bugun\'da yangi karta yo\'q'); await p.click('[data-act=tab][data-v=history]'); await settle(p);
    assert.equal(await p.locator('#ygKc, #ygMk, #ygCal, #ygW, #snCard, #bdCard, .yt-row').count(), 0, 'bayroqsiz Tahlil o\'zgarmagan'); assert.equal(await p.evaluate(() => document.querySelector('#rzApp, .rz').classList.contains('yn')), false);
    await p.goto(BASE + '/kalkifit?yangi=1', { waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); assert.equal(await p.evaluate(() => localStorage.getItem('kalki_yangi')), '1');
    await p.goto(BASE + '/kalkifit', { waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await settle(p); assert.ok(await p.locator('#bdCard').count(), '?yangi=1 qurilmada eslab qolinadi');
    await p.goto(BASE + '/kalkifit?yangi=0', { waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await settle(p); assert.equal(await p.locator('#bdCard').count(), 0, '?yangi=0 — o\'chadi');
    assert.deepEqual(p.errs, []); await p.context().close(); ok('bayroqsiz — hech narsa ko\'rinmaydi; ?yangi=1 eslab qolinadi, ?yangi=0 o\'chiradi'); }

  for (const [en, br] of ENG) {
    const st = boyNamuna(), tag = en;
    /* 2–3. Tahlil: grafik ma'lumoti va byudjet */
    { const p = await open(br, BASE, { w: 390, lang: 'uz', st, yangi: true, ls: SEEN, settle: 900, reduced: true });
      /* Bugun: byudjet kartasi (ortiqcha bor) */
      assert.ok(await p.locator('#bdCard.bd-over').count(), tag + ': Bugun\'da byudjet kartasi (ortiqcha)');
      await p.click('[data-act=tab][data-v=history]'); await settle(p, 900);
      for (const id of ['snCard', 'bdCard', 'ygKc', 'ygMk', 'ygCal', 'ygW']) assert.ok(await p.locator('#' + id).count(), tag + ': #' + id + ' yo\'q');
      const rows7 = nodeRows(st, 7), m7 = G.model(rows7);
      const dom = await p.evaluate(() => [...document.querySelectorAll('#ygKc .yg-b')].map((g) => { const b = g.querySelector('.bar'); return { cls: g.getAttribute('class'), d: g.querySelector('.hit').getAttribute('data-d'), h: +b.getAttribute('height'), y: +b.getAttribute('y') }; }));
      assert.equal(dom.length, 7, tag + ': 7 ustun');
      dom.forEach((x, i) => { assert.equal(x.d, rows7[i].d); assert.ok(x.cls.includes('yg-' + m7.rows[i].st), tag + ' ' + x.d + ': holat ' + m7.rows[i].st + ' kutilgan, ' + x.cls); });
      const hMax = Math.max(...dom.map((x) => x.h)), iMax = dom.findIndex((x) => x.h === hMax); assert.equal(rows7[iMax].kcal, Math.max(...rows7.map((r) => r.kcal)), tag + ': eng baland ustun — eng ko\'p kkal');
      dom.forEach((x, i) => { if (rows7[i].kcal > 0) assert.ok(Math.abs(x.h / dom[iMax].h - rows7[i].kcal / rows7[iMax].kcal) < 0.02, tag + ': ustun balandligi kkal ga mutanosib (' + x.d + ')'); });
      assert.equal(await p.locator('#ygKc .yg-goal').count(), 1, 'maqsad chizig\'i');
      /* kun bosish → xulosa */
      const di = rows7.findIndex((r, i) => i < 6 && r.n > 0); await p.locator('#ygKc .yg-b .hit').nth(di).click(); await settle(p, 300);
      const tip = await p.locator('#ygTip').innerText(); assert.match(tip, new RegExp(S.sumEntries(S.dayOf(st, rows7[di].d).food).kcal.toLocaleString('ru-RU').replace(/\s/g, '\\s?')), tag + ': kun xulosasida shu kunning kkal: ' + tip);
      assert.ok(await p.locator('#ygKc .yg-b.sel').count() === 1, 'tanlangan ustun belgilanadi');
      /* 30 kun */
      await p.click('[data-act=ygrange][data-n="30"]'); await settle(p, 400); assert.equal(await p.locator('#ygKc .yg-b').count(), 30, tag + ': 30 ustun');
      const cls30 = await p.evaluate(() => [...document.querySelectorAll('#ygKc .yg-b')].map((g) => g.getAttribute('class').match(/yg-(ok|lo|hi|kam|part|none)/)[1])); assert.deepEqual(cls30, G.model(nodeRows(st, 30)).rows.map((r) => r.st), tag + ': 30 kunlik holatlar');
      /* makro: 7 ustun, ulushlar yig'indisi = 100 % (balandliklar) */
      const mk = await p.evaluate(() => { const s = [...document.querySelectorAll('#ygMk .yg-mp, #ygMk .yg-mf, #ygMk .yg-mc')].map((r) => +r.getAttribute('height')); return s.length; }); assert.equal(mk, 3 * rows7.filter((r) => r.n > 0).length, tag + ': makro bo\'laklari');
      /* kalendar: 35 katak, bugun belgilangan, seriya raqami = S.streak */
      assert.equal(await p.locator('#ygCal .yg-c').count(), 35); assert.equal(await p.locator('#ygCal .yg-c.td').count(), 1); assert.match(await p.locator('#ygCal .yg-stk b').innerText(), new RegExp('\\b' + S.streak(st, T0) + '\\b'));
      /* byudjet = node hisobi */
      const m0 = D.addDays(T0, -S.weekdayIdx(T0)), wdays = []; for (let i = 0; i < 7; i++) { const d = D.addDays(m0, i), r = d > T0 ? { d, lim: 0, kcal: 0, n: 0, complete: false } : nodeRows(st, 60).find((x) => x.d === d); wdays.push({ d, lim: r.lim, kcal: r.kcal, n: r.n, complete: r.complete }); }
      const bw = G.byudjet({ days: wdays, today: T0, floor: FLOOR(st), burn: (k) => S.minutesToBurn(k, S.currentWeight(st)) });
      const num = (s) => +String(s).replace(/[^\d]/g, ''); const bt = await p.locator('#bdCard .bd-num').innerText(); const [u, bb] = bt.split('/').map(num);
      assert.equal(u, bw.used, tag + ': byudjet — yeyilgan'); assert.equal(bb, bw.B, tag + ': byudjet — hafta');
      if (bw.plan && bw.plan.per) { const t = await p.locator('#bdCard .bd-fix').innerText(); assert.ok(t.includes(String(bw.plan.k)) && t.replace(/\s/g, '').includes(String(bw.plan.per)), tag + ': tiklash rejasi matni ' + t); assert.ok(bw.plan.per <= S.dayPlan(st, T0).limit * 0.15 && S.dayPlan(st, T0).limit - bw.plan.per >= FLOOR(st)); }
      /* reduced-motion: o'sish animatsiyasi yo'q (transform none) */
      const tr = await p.evaluate(() => getComputedStyle(document.querySelector('#ygMk .yg-mp')).transform); assert.ok(tr === 'none' || tr === 'matrix(1, 0, 0, 1, 0, 0)', tag + ': reduced-motion transform ' + tr);
      /* oynalar */
      await p.click('[data-act=bdinfo]'); await settle(p, 400); assert.match(await p.locator('#rzSheet').innerText(), /15 %/); await p.keyboard.press('Escape'); await settle(p, 400);
      await p.click('[data-act=ytopen]'); await settle(p, 400); assert.equal(await p.locator('#rzSheet .yt-it').count(), G.YUTUQ.length); await p.keyboard.press('Escape'); await settle(p, 400);
      assert.deepEqual(p.errs, [], tag + ': JS xato'); await p.context().close(); ok(tag + ': grafik ma\'lumoti (7/30 kun, holat, balandlik), kun xulosasi, makro, kalendar, byudjet raqamlari node hisobi bilan bir xil'); }

    /* 4. rejadan chiqish: halqa toshadi (bir marta), raqam «+N», rang qizil emas */
    { const s0 = boyNamuna({ todayOver: -150 }); const p = await open(br, BASE, { w: 390, lang: 'uz', st: s0, yangi: true, ls: SEEN, settle: 900 });
      assert.equal(await p.locator('.kv-spill').count(), 0); assert.ok(!(await p.locator('#kLeft').innerText()).startsWith('+'));
      await p.click('#mainAdd'); await p.waitForSelector('#fdQ'); await p.fill('#fdQ', 'osh'); await settle(p, 700); await p.click('#fdRes .sl-rw .sl-rr >> nth=0'); await settle(p, 500); await p.click('#fsave'); await settle(p, 1600);
      assert.equal(await p.locator('.sl-big.ovr .kv-spill').count(), 1, tag + ': toshish animatsiyasi'); const t = await p.locator('#kLeft').innerText(); assert.match(t, /^\+\d/, tag + ': raqam «+N»: ' + t);
      const col = await p.evaluate(() => getComputedStyle(document.querySelector('.sl-big.ovr')).getPropertyValue('--over').trim().toLowerCase()); assert.notEqual(col, '#c62f2f', 'qizil emas');
      await p.click('[data-act=tab][data-v=history]'); await settle(p, 500); await p.click('[data-act=tab][data-v=today]'); await settle(p, 600); assert.equal(await p.locator('.kv-spill').count(), 0, tag + ': qayta chizishda toshish takrorlanmaydi');
      assert.ok(await p.locator('#bdCard.bd-over .bd-cut, #bdCard.bd-over .bd-fix').count(), 'byudjet kartasida tiklash');
      assert.deepEqual(p.errs, []); await p.context().close(); ok(tag + ': rejadan chiqish — halqa bir marta toshadi, «+N», iliq rang, byudjet kartasi'); }
  }
  /* 5. yutuq bayrami — bir marta */
  { const st = boyNamuna(); const p = await open(B.chromium, BASE, { w: 390, lang: 'ru', st, yangi: true, settle: 2600 });
    assert.equal(await p.locator('.yt-cel').count(), 1, 'yangi yutuq bayrami'); const seen = await p.evaluate(() => JSON.parse(localStorage.getItem('kalki_yutuq') || '{}')); assert.ok(Object.keys(seen).length >= 3);
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await settle(p, 2600); assert.equal(await p.locator('.yt-cel').count(), 0, 'bayram takrorlanmaydi');
    assert.deepEqual(p.errs, []); await p.context().close(); ok('yutuq bayrami bir marta (keyin — jim)'); }
  /* 6. maktub: ?maktub=1 — karta, oyna (ism, grafik, eng yaxshi kun, bitta maqsad), ulashish */
  { const p = await open(B.chromium, BASE, { w: 390, lang: 'uz', st: boyNamuna(), yangi: true, ls: SEEN, q: 'maktub=1', settle: 900 });
    await p.evaluate(() => { window.__sh = null; navigator.share = (o) => { window.__sh = o; return Promise.resolve(); }; });
    await p.click('[data-act=tab][data-v=history]'); await settle(p); assert.ok(await p.locator('#mkCard.new').count(), 'maktub kartasi (yangi)');
    await p.click('#mkCard'); await settle(p, 500); const t = await p.locator('#rzSheet .mk-letter').innerText(); assert.match(t, /Eng yaxshi kun/); assert.match(t, /bitta maqsad/); assert.ok(await p.locator('#rzSheet .yg-kc .yg-b').count() === 7);
    await p.click('[data-act=ygshare]'); await settle(p, 300); const sh = await p.evaluate(() => window.__sh); assert.ok(sh && /KalkiFit/.test(sh.text), 'ulashish matni');
    assert.deepEqual(p.errs, []); await p.context().close(); ok('haftalik maktub: karta, oyna, ulashish'); }
} finally { srv.close(); for (const [, b] of [['c', B.chromium], ['w', B.webkit]]) if (b) await b.close(); }
console.log('\nHammasi o\'tdi: ' + n);

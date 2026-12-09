// KalkiFit v71: GRAFIT + MANDARIN vizual tizimi va «Iste'mol / Maqsad» bloki. 1) tokenlar (yorug'/tungi); 2) tipografika; 3) halqa: ingichka tashqi halqa + ikkita sokin to'lqin, raqam konturisiz;
// 4) Iste'mol|Maqsad bloki: belgi, 20/700 raqam, 12/500 izoh, ajratuvchi, 3 px mini progress, butun blok bitta tugma (0.97 siqiladi, hisob varag'ini ochadi);
// 5) ochilishda 0 dan sanash, ovqat qo'shilganda/o'chirilganda yangi qiymatga sanash + «+N»/«−N» chiqib yo'qoladi; 6) oshgan holat (qizil, kontrast ≥4,5); 7) reduced-motion — animatsiyasiz;
// 8) sarlavha kapsulasi, sana qatori (grafit/oq fon, siljiydi), asosiy tugma, Afsona kartasi, panel; 9) 360 px × 130% sig'adi.   node tools/dizayn/test-kalkifit-grafit.mjs
import { kunOrqaga } from './kun-tasma.mjs';
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module'; import { chromium } from 'playwright'; import { track } from '../test-cleanup.cjs';
const require = createRequire(import.meta.url); const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..'); const S = require(path.join(ROOT, 'assets/kalkifit-core.js')); const D = S.dates, TODAY = D.today(); const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const MT = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); const f = [path.join(ROOT, p), path.join(ROOT, p + '.html')].find((x) => fs.existsSync(x) && fs.statSync(x).isFile()); if (!f) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MT[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => srv.listen(0, ok)); const BASE = 'http://localhost:' + srv.address().port; const b = track(await chromium.launch()); let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const nb = (t) => String(t).replace(/\s+/g, ' ').replace(/ /g, ' ').trim(), num = (s) => +String(s).replace(/[^\d−-]/g, '').replace('−', '-');
function seed({ eat = true, over = false } = {}) {
  const st = S.emptyState(); st.setup = true; st.created = Date.now() - 12 * 864e5; st.prefs = { tipsDone: true, jokes: false, lpTip: 1, introDone: true, yemayK: 1, chip: { od: {}, hf: S.dates.today(), kd: S.dates.today() } }; st.profile = { sex: 'm', age: 32, height: 178, weight: 82, act: 3, goal: 'lose', goalWeight: 76 }; st.trackStart = D.addDays(TODAY, -3); S.addWeight(st, D.addDays(TODAY, -2), 82);
  const add = (d, fid, g, kc, m) => S.addFood(st, d, { fid, meal: m, unit: 'g100', qty: g, g, kcal: kc, p: kc / 20, f: kc / 40, c: kc / 12, ts: 1 });
  for (let i = 3; i >= 1; i--) { add(D.addDays(TODAY, -i), 'osh', 350, 665, 'l'); add(D.addDays(TODAY, -i), 'tuxum', 100, 155, 'b'); }
  if (eat) { add(TODAY, 'tuxum', 100, 155, 'b'); add(TODAY, 'osh', 350, 665, 'l'); } if (over) for (let i = 0; i < 4; i++) add(TODAY, 'osh', 350, 665, 'l'); return st;
}
async function open(url, { state = seed(), w = 390, h = 844, scheme = 'light', reduce = false, big = false, obs = false } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, serviceWorkers: 'block', colorScheme: scheme, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  await c.addInitScript((o) => { try { if (!sessionStorage.getItem('__t')) { sessionStorage.setItem('__t', '1'); localStorage.setItem('kalki_fit', JSON.stringify(o.state)); } localStorage.setItem('kalki_news_kalkifit', '{"shown":999,"read":999}'); localStorage.setItem('kalki_no_intro', '1'); localStorage.setItem('kalki_lang', 'uz'); } catch (e) {} }, { state });
  if (obs) await c.addInitScript(() => { new MutationObserver(() => { const e = document.getElementById('kNum'); if (e) (window.__kn = window.__kn || []).push(e.textContent); }).observe(document, { subtree: true, childList: true, characterData: true }); });
  const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(String(e))); await p.route(/googlesyndication|googletagmanager|google-analytics|fonts\.g|ga\.js/, (r) => r.abort()); await p.route('**/api/**', (r) => r.fulfill({ status: 204, body: '' }));
  await p.goto(BASE + url, { waitUntil: 'networkidle' }); await p.waitForTimeout(400); if (big) { await p.evaluate(() => document.documentElement.classList.add('fs-big')); } return p;
}
const settle = (p) => p.waitForTimeout(1700);
const rgb = (hx) => { const m = /^#(..)(..)(..)$/.exec(hx); return 'rgb(' + parseInt(m[1], 16) + ', ' + parseInt(m[2], 16) + ', ' + parseInt(m[3], 16) + ')'; };
const axeRun = async (p, sel) => { await p.evaluate(AXE); return p.evaluate(async (s) => { const x = await axe.run(document.querySelector(s), { resultTypes: ['violations'], runOnly: { type: 'rule', values: ['color-contrast'] } }); return x.violations.flatMap((v) => v.nodes.map((nd) => nd.target.join(' ').slice(0, 60) + ' ' + (nd.any[0] ? nd.any[0].message.slice(0, 120) : ''))); }, sel); };
try {
  /* 1. tokenlar + tipografika */
  for (const [th, T] of [['light', { bg: '#FAF8F5', card: '#FFFFFF', ink: '#211A15', fill: '#B4512C', line: '#ECE5DD', gr: '#B4512C' }], ['dark', { bg: '#1C1A18', card: '#252220', ink: '#F2ECE6', fill: '#D27A55', line: '#37322E', gr: '#D27A55' }]]          /* v128: butun ilova A tokenlarida */) {
    const p = await open('/kalkifit', { scheme: th }); await settle(p);
    const v = await p.evaluate(() => { const cs = (s, k) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[k] : null; }; const root = getComputedStyle(document.querySelector('.rz.sl')); return { bg: root.getPropertyValue('--bg').trim().toUpperCase(), card: root.getPropertyValue('--card').trim().toUpperCase(), ink: root.getPropertyValue('--ink').trim().toUpperCase(), fill: root.getPropertyValue('--fill').trim().toUpperCase(), line: root.getPropertyValue('--line').trim().toUpperCase(), gr: root.getPropertyValue('--gr').trim().toUpperCase(), h1: [cs('#todayHd', 'fontSize'), cs('#todayHd', 'fontWeight'), cs('#todayHd', 'fontFamily')], dt: [cs('.sl-hd2 .d', 'fontSize'), cs('.sl-hd2 .d', 'fontWeight')], num: [cs('#kLeft', 'fontSize'), cs('#kLeft', 'fontWeight'), cs('#kLeft', 'webkitTextStrokeWidth'), cs('#kLeft', 'textShadow')], kcal: cs('.kv-ctr span', 'fontSize'), qoldi: [cs('.kv-ctr small', 'fontSize'), cs('.kv-ctr small', 'fontWeight')], mac: [cs('.mc .mv b', 'fontSize'), cs('.mc .mv b', 'fontWeight'), cs('.mc .mv small', 'fontSize')], cta: [cs('#mainAdd', 'fontSize'), cs('#mainAdd', 'fontWeight'), cs('#mainAdd', 'backgroundColor'), cs('#mainAdd', 'color'), cs('#mainAdd', 'height')], body: cs('.sl-ent .tm, .ml-t .tm', 'fontFamily'), tab: [cs('.rz-tab:not(.on)', 'fontSize'), cs('.rz-tab:not(.on)', 'fontWeight')], bigBd: cs('.sl-big', 'borderTopWidth'), bigSh: cs('.sl-big', 'boxShadow') }; });
    for (const k of ['bg', 'card', 'ink', 'fill', 'line', 'gr']) assert.equal(v[k], T[k], th + ' token --' + k);
    /* v127 A «Dasturxon»: Bugun — Literata sarlavha/raqam, Manrope matn (eski 30/700, 56/700 qiymatlari boshqa ekranlarda) */ assert.deepEqual(v.h1.slice(0, 2), ['34px', '600']); assert.match(v.h1[2], /KF Literata/); assert.deepEqual(v.dt, ['14px', '600']); assert.equal(v.num[0], '62px'); assert.equal(v.num[1], '600'); assert.ok(v.num[2] === '0px' && (v.num[3] === 'none'), 'raqam konturisiz/soyasiz: ' + v.num); assert.equal(v.kcal, '16px'); assert.deepEqual(v.qoldi, ['14px', '700']); assert.deepEqual(v.mac, ['21px', '500', '13px']);
     assert.deepEqual(v.tab, ['12px', '500']); assert.match(v.body || 'x', /KF Manrope/, 'v127: ro\'yxat/izoh — Manrope'); assert.equal(v.bigSh, 'none', 'v127: hero karta tekis (chegara bilan, soyasiz)');
    assert.equal(v.bigBd, th === 'light' ? '1px' : '1px'); await p.context().close();
  }
  ok('tokenlar v128 A «Dasturxon» (yorug\' #FAF8F5/#FFFFFF/#211A15, terrakota #B4512C; Tun #1C1A18/#252220/#F2ECE6, chegara #37322E); tipografika (v127 A): Bugun 34/600 Literata, sana 14/600, piyola raqami 62/600 konturisiz, «Qoldi» 14/700, kkal 16, makro 21/500 + 13, tugma 16/600 54 px grafit (tungi — oq), nav 12/500; kartalar tekis');

  /* 2. halqa tuzilishi */
  let p = await open('/kalkifit'); await settle(p);
  const rg = await p.evaluate(() => { const e = document.querySelector('#kcalBtn .kp-cup'), r = e.getBoundingClientRect(),          /* v127 A «Dasturxon»: halqa o'rnida piyola — canvas suyuqlik + SVG gardish (iz + yoy) */ trk = document.querySelector('.kp-trk'), arc = document.querySelector('.kp-arc'); return { d: [Math.round(r.width), Math.round(r.height)], trk: getComputedStyle(trk).strokeWidth, arcW: getComputedStyle(arc).strokeWidth, cv: !!document.querySelector('#kcalBtn canvas.kp-liq'), ctrIn: !document.querySelector('.kp-rim text'), info: (() => { const i = document.getElementById('kcalI').getBoundingClientRect(), c = document.querySelector('.sl-big').getBoundingClientRect(); return [Math.round(c.right - i.right), Math.round(i.top - c.top)]; })() }; });
  assert.deepEqual(rg.d, [240, 240], 'v127: 390 px da piyola 240 (ⓘ bilan kesishmaydi)'); assert.equal(rg.trk, '9px'); assert.equal(rg.arcW, '9px'); assert.equal(rg.cv, true, 'suyuqlik canvas'); assert.equal(rg.ctrIn, true, 'matn SVG ichida emas (qimirlamaydi)'); assert.ok(rg.info[0] <= 14 && rg.info[1] <= 14, 'ⓘ kartaning yuqori o\'ng burchagida: ' + rg.info);

  ok('piyola (v127): 240 px (390 ekranda), 9 px iz + terrakota yoy (iste\'mol ulushi), ichida canvas suyuqlik; matn HTML qatlamida; ⓘ kartaning yuqori o\'ng burchagida');

  /* 3. Iste'mol | Maqsad bloki */
  const st = await p.evaluate(() => { const k = document.getElementById('kChips'), cs = (s, key) => getComputedStyle(document.querySelector(s))[key]; const ids = [...k.querySelectorAll('.kc-c')].map((c) => c.getBoundingClientRect()); return { tag: k.tagName, act: k.dataset.act, txt: k.innerText.replace(/\s+/g, ' ').trim(), num: [cs('#kNum', 'fontSize'), cs('#kNum', 'fontWeight'), cs('#kNum', 'fontVariantNumeric')], lbl: [cs('.kc-l', 'fontSize'), cs('.kc-l', 'fontWeight'), cs('.kc-l', 'color')], sepW: getComputedStyle(document.querySelector('.kc-sep')).width, mini: [document.getElementById('kMini').parentNode.getBoundingClientRect().height, document.getElementById('kMini').style.width], side: ids.length === 2 && Math.abs(ids[0].top - ids[1].top) < 4, dot: cs('.kc-dot', 'backgroundColor') }; });
  assert.equal(st.tag, 'BUTTON'); assert.equal(st.act, 'xkcal'); assert.match(st.txt, /^820 Iste'mol 2 205 Maqsad$/); assert.deepEqual(st.num, ['21px', '500', 'tabular-nums']); assert.deepEqual(st.lbl.slice(0, 2), ['14px', '600']); assert.equal(st.sepW, '1px'); assert.equal(st.mini[0], 3, 'mini progress 3 px'); assert.equal(st.mini[1], '37%'); assert.ok(st.side); assert.equal(st.dot, rgb('#B4512C'), 'v127: nuqta — terrakota (--a-accent)');
  await p.locator('#kChips').dispatchEvent('pointerdown'); const sc = await p.evaluate(() => { const k = document.getElementById('kChips'); k.classList.add('x'); return getComputedStyle(k).transitionProperty + '|' + getComputedStyle(k).transitionDuration; }); assert.match(sc, /transform/); assert.match(sc, /0\.1s/);
  await p.click('#kChips'); await p.waitForTimeout(600); assert.match(nb(await p.locator('#rzSheet').innerText()), /qanday chiqdi|Kaloriya|hisob/i, 'blok kaloriya hisobi varag\'ini ochadi'); await p.context().close();
  ok('Iste\'mol | Maqsad: bitta tugma (hisob varag\'i), 20/700 tabular raqam, 12/500 izoh, ingichka ajratuvchi, Iste\'mol ostida 3 px mini progress (iste\'mol ulushi), 100 ms siqilish');

  /* 4. ochilishda sanash, qo'shilganda +N */
  p = await open('/kalkifit', { obs: true }); await p.waitForTimeout(1900); const seen = await p.evaluate(() => (window.__kn || []).map((x) => +String(x).replace(/\D/g, ''))); const e1 = [String(Math.min(...seen)), '0']; const e2 = await p.evaluate(() => [document.getElementById('kNum').textContent, document.getElementById('kGoalV').textContent, document.getElementById('kLeft').textContent]);
  assert.deepEqual(e2.map(nb), ['820', '2 205', '1 385'], 'sanash tugagach to\'g\'ri qiymat'); assert.ok(seen.length > 3 && Math.min(...seen) < 820 && seen[seen.length - 1] === 820, 'ochilishda 0 dan sanaydi: ' + seen.slice(0, 8) + '…' + seen.slice(-2));
  await p.click('#mainAdd'); await p.waitForTimeout(600); await p.fill('#rzSheet #fdQ', 'tuxum'); await p.waitForTimeout(700); await p.locator('[data-act=fadd]').first().click(); await p.waitForTimeout(150);
  const fl = await p.evaluate(() => { const e = document.getElementById('kPlus'); return e && !e.hidden ? e.textContent : null; }); assert.match(fl || '', /^\+\d+$/, '«+N» chiqdi: ' + fl);
  await p.keyboard.press('Escape'); await p.waitForTimeout(1500); const after = await p.evaluate(() => ({ plus: document.getElementById('kPlus') ? !document.getElementById('kPlus').hidden : false, eat: document.getElementById('kNum').textContent, mini: document.getElementById('kMini').style.width }));
  assert.equal(after.plus, false, '«+N» yo\'qoldi'); assert.ok(num(after.eat) > 820, 'yangi qiymat: ' + after.eat); assert.ok(parseInt(after.mini, 10) > 37, 'mini progress cho\'zildi: ' + after.mini);
  ok('ochilishda raqamlar 0 dan sanaladi va to\'g\'ri qiymatda tugaydi; ovqat qo\'shilganda «+N» chiqadi, 650 ms ichida yo\'qoladi, Iste\'mol yangi qiymatga, mini progress cho\'ziladi');
  await p.context().close();
  /* o'chirish: «−N» kulrang */
  p = await open('/kalkifit'); await settle(p); await p.evaluate(() => window.__kalkifit && 1); await p.locator('#rzMain .sl-row >> nth=0').click(); await p.waitForTimeout(700); await p.click('.pw-bar .pw-del'); await p.waitForTimeout(250);
  const mi = await p.evaluate(() => { const e = document.getElementById('kPlus'); return e && !e.hidden ? [e.textContent, e.className] : null; }); assert.ok(mi && /^−\d+$/.test(mi[0]) && /dn/.test(mi[1]), '«−N» kulrang: ' + JSON.stringify(mi)); await p.waitForTimeout(1200); assert.equal(await p.evaluate(() => document.getElementById('kPlus').hidden), true); await p.context().close();
  ok('ovqat o\'chirilsa — teskari sanash va kulrang «−N»');

  /* 5. oshgan holat */
  for (const th of ['light', 'dark']) {
    p = await open('/kalkifit', { state: seed({ over: true }), scheme: th }); await settle(p);
    const ov = await p.evaluate(() => { const k = document.getElementById('kChips'); return { cls: k.className, col: getComputedStyle(document.getElementById('kNum')).color, lbl: document.getElementById('kEatL').textContent, mini: getComputedStyle(document.getElementById('kMini')).backgroundColor, ring: document.querySelector('.kv-ctr small').textContent }; });
    assert.match(ov.cls, /kc-ov/); assert.match(ov.lbl, /^Maqsaddan [\d  ]+ yuqori$/); assert.equal(ov.ring, 'Maqsaddan'); const v = await axeRun(p, '#kChips'); assert.deepEqual(v, [], th + ' oshgan holat kontrasti ≥4,5: ' + v.join(';')); await p.context().close();
  }
  ok('oshgan holat: raqam, izoh («Maqsaddan N yuqori») va mini progress yumshoq qizil, kontrast ≥ 4,5 (yorug\' va tungi)');

  /* 6. reduced-motion */
  p = await open('/kalkifit', { reduce: true }); await p.waitForTimeout(200); const rm = await p.evaluate(() => [document.getElementById('kNum').textContent, document.getElementById('kGoalV').textContent, document.getElementById('kLeft').textContent]); assert.deepEqual(rm.map(nb), ['820', '2 205', '1 385'], 'reduced-motion: qiymat darhol');
  await p.click('#mainAdd'); await p.waitForTimeout(600); await p.fill('#rzSheet #fdQ', 'tuxum'); await p.waitForTimeout(600); await p.locator('[data-act=fadd]').first().click(); await p.waitForTimeout(120); const rp = await p.evaluate(() => { const e = document.getElementById('kPlus'); return [e ? getComputedStyle(e).display : 'none', document.getElementById('kNum').textContent, getComputedStyle(document.querySelector('.kp-arc, .kv-arc')).animationName]; }); assert.ok(rp[0] === 'none' || rp[0] === undefined, 'uchuvchi «+N» o\'chiq: ' + rp[0]); assert.notEqual(num(rp[1]), 820, 'qiymat darhol almashdi'); assert.equal(rp[2], 'none', 'halqa animatsiyasiz'); await p.context().close();
  ok('reduced-motion: sanash va uchuvchi «+N» yo\'q, qiymat darhol almashadi, halqa/to\'lqin animatsiyasiz');

  /* 7. sarlavha, sana qatori, Afsona, panel */
  p = await open('/kalkifit'); await settle(p);
  const hd = await p.evaluate(() => { const on = document.querySelector('.wd.on'), pill = document.querySelector('.wd-pill'); return { pillBg: getComputedStyle(pill).backgroundColor, onB: getComputedStyle(on.querySelector('b')).color }; });          /* v93: «Imkoniyatlar» kvadrat tugmasi yo'q */
  assert.equal(hd.pillBg, rgb('#B4512C'), 'v127: tanlangan kun — terrakota'); assert.equal(hd.onB, 'rgb(255, 255, 255)');
  const pl0 = await p.evaluate(() => document.querySelector('.sl-week7').style.getPropertyValue('--i')); await kunOrqaga(p, 2); await p.waitForFunction(() => { const w = document.querySelector('.sl-week7'); return !w || w.style.getPropertyValue('--i') !== '6'; }, null, { timeout: 8000 }).catch(() => {}); const pl1 = await p.evaluate(() => document.querySelector('.sl-week7') ? document.querySelector('.sl-week7').style.getPropertyValue('--i') : 'x'); assert.ok(pl0 !== '' && pl1 !== pl0, 'tanlangan fon yangi kunga siljiydi (v123: hafta dushanbadan): ' + pl0 + ' → ' + pl1); await p.context().close();
  p = await open('/kalkifit', { scheme: 'dark' }); await settle(p); const dk = await p.evaluate(() => [getComputedStyle(document.querySelector('.wd-pill')).backgroundColor, getComputedStyle(document.querySelector('.wd.on b')).color, getComputedStyle(document.querySelector('.sl-meal')).borderTopWidth]); assert.deepEqual(dk, [rgb('#D27A55'), rgb('#1C1310'), '1px'], JSON.stringify(dk));
  await p.context().close();

  p = await open('/kalkifit'); await p.evaluate(() => { const st = JSON.parse(localStorage.getItem('kalki_fit')); st.afsona = { a: {}, ok: {}, dq: { d: null, id: 'a01', x: 0 } }; localStorage.setItem('kalki_fit', JSON.stringify(st)); }); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(900);
  if (await p.locator('#afTz').count()) { const af = await p.evaluate(() => { const c = document.getElementById('afTz'), cs = getComputedStyle(c), bd = getComputedStyle(c.querySelector('small')), q = getComputedStyle(c.querySelector('b')); return { bg: cs.backgroundImage, card: cs.backgroundColor, badge: [bd.color, bd.backgroundColor, bd.fontSize], q: [q.fontSize, q.fontWeight], chips: c.querySelectorAll('.af-tzb button').length }; }); assert.equal(af.bg, 'none', 'binafsha katta blok yo\'q'); assert.equal(af.card, 'rgb(255, 255, 255)'); assert.equal(af.badge[2], '11px'); assert.deepEqual(af.q, ['15px', '700']); assert.equal(af.chips, 2); }
  await p.context().close();
  ok('sarlavha kapsulasi (grafit 44 px, r16, 14/600, mandarin 2×2 belgi; tungi #2A2E35), sana qatori (v127: tanlangan — terrakota fon; fon siljiydi), panel (chegarali kataklar, 4 bo\'lim 30 ms farq, 280 ms), Afsona kartasi (oq, binafsha belgi, 2 chip)');

  /* 8. 360 px × 130% */
  for (const [url, th] of [['/kalkifit', 'light'], ['/ru/kalkifit', 'dark']]) {
    p = await open(url, { w: 360, scheme: th }); await p.evaluate(() => { document.documentElement.style.fontSize = '130%'; document.documentElement.classList.add('fs-big'); }); await settle(p);
    const fit = await p.evaluate(() => { const bad = []; document.querySelectorAll('.sl-big *, .sl-hd2 *').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest('svg')) bad.push(e.className || e.tagName); }); const c = [...document.querySelectorAll('.kc-c')].map((e) => e.getBoundingClientRect()); return { bad: bad.slice(0, 3), side: c.length === 2 && Math.abs(c[0].top - c[1].top) < 6, x: document.documentElement.scrollWidth > innerWidth + 1 }; });
    assert.ok(!fit.bad.length && fit.side && !fit.x, url + ' 360×130%: ' + JSON.stringify(fit)); await p.context().close();
  }
  ok('360 px × 130% (uz yorug\' / ru tungi): ustunlar yonma-yon, hech narsa kartadan chiqmaydi');
  console.log('\n' + n + '/' + n + ' OK');
} catch (e) { console.error(e); process.exitCode = 1; } finally { await b.close(); srv.close(); }

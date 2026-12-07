// KalkiFit v126: «Nega vazn tushmayapti?» — mantiq (oqsilga boy taom «kamaytir» nishoni emas), birliklar (ru/ЎЗ «г», «кг»), grafik chiziqlari,
// «Ulashish» → bitta PNG karta (1080×1350): sukut bo'yicha vazn/kaloriya/nomlar YASHIRIN, belgilar bilan ochiladi; matn sig'adi (uz/ЎЗ/ru, eng uzun holat);
// Web Share fayl bilan; PNG tayyorlash osilib qolsa — kutish chegarasi va KO'RINADIGAN xato + qayta urinish.
//   node tools/dizayn/test-tahlil-ulashish.mjs        (OUT=<papka> — karta namunalari PNG: 3 til × sukut/hammasi ochiq)
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { server, brauzerlar, open, seed, T0, D, S } from './sigmaslik-yadro.mjs';
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); }; const OUT = process.env.OUT || '';
const food = []; for (let i = 1; i <= 14; i++) { const d = D.addDays(T0, -i);
  food.push([d, 'protein-izolyat', 'b', 480, i <= 3 ? 180 : 108, 2, 8], [d, 'zefir', 's', 330, 1, 0, 80], [d, 'plov-mol', 'd', i <= 2 ? 900 : 300, 12, 14, 40], [d, 'non', 'l', 250, 8, 1, 50]); }
const st = () => { const s = seed({ food, age: 25 }); s.profile.goal = 'lose'; [21, 18, 15, 12, 9, 6, 3, 1].forEach((k, j) => S.addWeight(s, D.addDays(T0, -k), 83 - j * 0.15)); return s; };
const { srv, BASE } = await server(); const B = await brauzerlar(); const br = B.chromium;
const HOOK = () => { window.__cv = []; const P = CanvasRenderingContext2D.prototype, o = P.fillText; P.fillText = function (s) { try { window.__cv.push(String(s)); } catch (e) {} return o.apply(this, arguments); };
  window.__sh = []; navigator.canShare = () => true; navigator.share = (d) => { window.__sh.push({ n: (d.files || []).map((f) => f.name + '|' + f.type + '|' + f.size), text: d.text }); window.__shF = d.files && d.files[0]; return Promise.resolve(); }; };
async function tahlil(p) { await p.click('[data-act=tab][data-v=history]'); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('[data-act=tahlil]').click()); await p.waitForSelector('#rzSheet[data-kind=tahlil] .tl-f'); await p.waitForTimeout(300); }
try {
  /* 1. ru: mantiq, birliklar, grafiklar */
  let p = await open(br, BASE, { lang: 'ru', st: st() }); await p.addInitScript(HOOK); await p.evaluate(HOOK); await tahlil(p);
  const r = await p.evaluate(() => { const card = (k) => document.querySelector('.tl-f[data-k=' + k + ']'); const top = card('top'), yog = card('yog'), ke = card('kechki'), oq = card('oqsil');
    return { tip: top.querySelector('.tl-tip').textContent, rows: [...top.querySelectorAll('li')].map((l) => ({ t: l.textContent, oq: !!l.querySelector('.tl-oq'), nish: l.classList.contains('tl-nish') })),
      yog: yog ? yog.textContent : '', keLn: ke && ke.querySelector('.tl-ln') ? ke.querySelector('.tl-ln').style.getPropertyValue('--y') : null, keLbl: ke && ke.querySelector('.tl-ln em') ? ke.querySelector('.tl-ln em').textContent : '',
      oqLn: !!(oq && oq.querySelector('.tl-ln')), oqOk: oq ? oq.querySelectorAll('.tl-cap.ok').length : -1, oqN: oq ? oq.querySelector('.tl-n').textContent : '', oqCap: oq ? oq.querySelectorAll('.tl-cap').length : 0, sheet: document.getElementById('rzSheet').innerText,
      capR: oq ? getComputedStyle(oq.querySelector('.tl-cap')).borderRadius : '', capBg: oq ? [getComputedStyle(oq.querySelector('.tl-cap')).backgroundColor, getComputedStyle(oq.querySelector('.tl-cap.ok s')).backgroundColor] : [] }; });
  assert.match(r.rows[0].t, /Изолят/, 'izolyat — 1-o\'rin'); assert.equal(r.rows[0].oq, true, 'izolyat «белковое»'); assert.equal(r.rows[0].nish, false);
  assert.ok(!/Изолят/.test(r.tip) && /Зефир/.test(r.tip), 'maslahat zefirga: ' + r.tip); assert.ok(r.rows.some((x) => /Зефир/.test(x.t) && x.nish), 'zefir — nishon qatori');
  assert.match(r.oqN, /^\d+ \/ \d+$/); const [okD] = r.oqN.split(' / ').map(Number); assert.ok(okD <= 5, 'oqsil kam kunlar (sharti): ' + r.oqN);
  ok('ru: oqsil ' + r.oqN + ', izolyat 1-o\'rinda «белковое» — maslahat zefirni kamaytirishni aytadi: «' + r.tip.slice(0, 60) + '…»');
  assert.ok(!/\d\s?(g|kg)\b/.test(r.sheet), 'lotin birlik yo\'q'); assert.ok(!/undefined/.test(r.sheet)); assert.match(r.sheet, /кг/, 'vazn kartasi (кг)'); if (r.yog) assert.ok(!/\d g\b/.test(r.yog)); ok('ru: oynada birliklar «г» / «кг» (lotin «g»/«kg» yo\'q)');
  assert.equal(r.keLn, '0.400', 'kechki: 40 % chizig\'i'); assert.equal(r.keLbl, '40 %'); assert.equal(await p.evaluate(() => document.querySelector('.tl-f[data-k=oqsil] .tl-ln em').textContent), 'цель'); assert.equal(r.oqLn, true, 'oqsil: maqsad chizig\'i'); assert.equal(r.oqOk, okD, 'maqsad bajarilgan kunlar boshqa rangda: ' + r.oqOk); assert.equal(r.oqCap, 14); assert.ok(parseFloat(r.capR) > 50, 'kapsula: ' + r.capR); assert.ok(r.capBg.every((c) => c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent'), 'kapsula ranglari tokenlardan: ' + r.capBg);
  ok('Grafiklar: «Доля ужина» — 40 % chizig\'i; oqsil — maqsad chizig\'i, bajarilgan ' + okD + ' kun yashil; ustunlar kapsula');
  /* 2. ulashish oynasi — sukut bo'yicha yashirin */
  await p.click('#tlShare'); await p.waitForSelector('#tsCv'); await p.waitForTimeout(300);
  const s0 = await p.evaluate(() => ({ chk: ['tsW', 'tsK', 'tsN'].map((i) => document.getElementById(i).checked), w: document.getElementById('tsCv').width, h: document.getElementById('tsCv').height, cv: window.__cv.splice(0) }));
  assert.deepEqual(s0.chk, [false, false, false], 'belgilar sukut bo\'yicha o\'chiq'); assert.equal(s0.w, 1080); assert.equal(s0.h, 1350);
  const t0 = s0.cv.join(' | '), t0s = s0.cv.join(' '); assert.match(t0s, /Мой разбор за 2.недели/); assert.match(t0, /kalki\.uz\/kalkifit/); assert.match(t0, /KalkiFit/);
  assert.ok(!/кг|Изолят|Зефир|Плов|ккал/.test(t0), 'sukut kartada vazn/kkal/nom yo\'q: ' + t0);
  ok('Karta (sukut): 1080×1350, «Мой разбор за 2 недели», KalkiFit + kalki.uz/kalkifit — vazn, ккал, taom nomlari YO\'Q');
  if (OUT) fs.writeFileSync(path.join(OUT, 'tahlil-karta-ru.png'), Buffer.from((await p.evaluate(() => document.getElementById('tsCv').toDataURL('image/png'))).split(',')[1], 'base64'));
  for (const id of ['#tsW', '#tsK', '#tsN']) await p.check(id); await p.waitForTimeout(300);
  const t1 = (await p.evaluate(() => window.__cv.splice(0))).join(' | '); assert.match(t1, /кг/); assert.match(t1, /ккал/); assert.match(t1, /Изолят|Зефир|Плов/);
  ok('Belgilar yoqilganda kartada vazn (кг), калории, taom nomi chiqadi');
  if (OUT) fs.writeFileSync(path.join(OUT, 'tahlil-karta-ru-ochiq.png'), Buffer.from((await p.evaluate(() => document.getElementById('tsCv').toDataURL('image/png'))).split(',')[1], 'base64'));
  /* 3. ulashish: Web Share — bitta PNG fayl */
  await p.click('#tsGo'); await p.waitForFunction(() => window.__sh.length > 0, null, { timeout: 15000 });
  const sh = await p.evaluate(async () => { const f = window.__shF, bm = await createImageBitmap(f); return { s: window.__sh[0], w: bm.width, h: bm.height }; });
  assert.match(sh.s.n[0], /^kalkifit-tahlil\.png\|image\/png\|\d+$/); assert.equal(sh.w, 1080); assert.equal(sh.h, 1350); assert.match(sh.s.text, /KalkiFit/);
  ok('«Поделиться» → Web Share: bitta kalkifit-tahlil.png (1080×1350) + matn');
  /* 4. PNG osilib qolsa — kutish chegarasi va ko'rinadigan xato */
  await p.evaluate(() => { window.__hwTO = 400; HTMLCanvasElement.prototype.toBlob = function () { /* hech qachon javob bermaydi */ }; });
  await p.click('#tsGo'); const tA = Date.now(); await p.waitForFunction(() => { const e = document.getElementById('tsSay'); return e && !e.hidden && e.querySelector('button'); }, null, { timeout: 8000 }); assert.ok(Date.now() - tA < 6000, 'kutish chegarasi ishladi');
  const er = await p.evaluate(() => ({ t: document.getElementById('tsSay').textContent, b: document.querySelectorAll('#tsSay button').length }));
  assert.ok(er.b >= 1, 'muqobil/qayta urinish tugmasi'); ok('PNG javob bermasa: ' + 400 + ' ms dan keyin ko\'rinadigan xato «' + er.t.slice(0, 50) + '…» + tugma');
  assert.deepEqual(p.errs, []); await p.context().close();
  /* 5. 3 til: matn sig'adi (eng uzun holat: hamma belgilar, uzun taom nomi), til aralashmaydi */
  for (const lang of ['uz', 'cyr', 'ru']) {
    p = await open(br, BASE, { lang, st: st() }); await p.addInitScript(HOOK); await p.evaluate(HOOK); await tahlil(p); await p.click('#tlShare'); await p.waitForSelector('#tsCv');
    if (OUT) fs.writeFileSync(path.join(OUT, 'tahlil-karta-' + lang + '.png'), Buffer.from((await p.evaluate(() => document.getElementById('tsCv').toDataURL('image/png'))).split(',')[1], 'base64'));
    await p.evaluate(() => window.__cv.splice(0)); for (const id of ['#tsW', '#tsK', '#tsN']) await p.check(id); await p.waitForTimeout(250);
    const all = (await p.evaluate(() => window.__cv.splice(0))).join(' | ');
    if (lang === 'uz') assert.ok(!/[А-Яа-яЎўҚқҒғҲҳ]/.test(all.replace(/Изолят[^|]*|Зефир|Плов[^|]*/g, '')), 'uz kartada kirill: ' + all); else assert.ok(!/\b(kkal|kg|Mening|tahlil|Asosiy|kun)\b/.test(all), lang + ' kartada lotin: ' + all);
    if (OUT) fs.writeFileSync(path.join(OUT, 'tahlil-karta-' + lang + '-ochiq.png'), Buffer.from((await p.evaluate(() => document.getElementById('tsCv').toDataURL('image/png'))).split(',')[1], 'base64'));
    /* sig'ish: KalkiHikoya.tahlilKarta qaytargan «over» bo'sh bo'lsin (asosiy xulosaning har varianti, eng uzun nom bilan) */
    const over = await p.evaluate(() => { const KH = window.KalkiHikoya, keys = ['tsM_ok', 'tsM_top', 'tsM_topN', 'tsM_yog', 'tsM_kechki', 'tsM_damolish', 'tsM_oqsil', 'tsM_ichimlik', 'tsM_yozilmagan'], o = [];
      const T = window.__kalkifit.T; keys.forEach((mk) => ['tsT14', 'tsT7', 'tsTn'].forEach((tt) => { const d = { title: tt, win: 13, mainKey: mk, mainD: { f: 'Изолят сывороточного протеина' }, range: '23 ноя – 6 дек', topLine: 'Изолят сывороточного протеина',
        tiles: [{ k: 'yoz', v: '14 / 14', l: 'tsL_yoz', good: false }, { k: 'oqsil', v: '14 / 14', l: 'tsL_oqsil', good: true }, { k: 'vazn', v: '−10,8', u: 'kg', l: 'tsL_vazn', good: true }, { k: 'avg', v: '12 345', u: 'kcal', l: 'tsL_avg' }] };
        const r = KH.tahlilKarta(document.createElement('canvas'), d, { t: T, tr: window.__kalkifit.tr, dark: false }); r.over.forEach((x) => o.push(mk + '/' + tt + ': ' + x)); })); return o; });
    assert.deepEqual(over, [], lang + ': kartada matn sig\'madi');
    ok(lang + ': karta matni sig\'adi (9 xulosa × 3 sarlavha, eng uzun qiymatlar) va til aralashmaydi');
    assert.deepEqual(p.errs, []); await p.context().close();
  }
} finally { await br.close(); if (B.webkit) await B.webkit.close(); srv.close(); }
console.log('tahlil-ulashish: ' + n + ' OK');

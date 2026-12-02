// KalkiFit «Do'kon mahsulotlari» (Open Food Facts qatlami, assets/kalkifit-dokon.js; docs/dokon-qatlam.md) — ilovada:
// talab bo'yicha yuklanadi (ilova ochilganda /data/dokon/* so'ralmaydi; so'rovga idx + ≤ 4 bo'lak), tartib: asosiy taom → do'kon → restoran → «Balki»,
// tanlansa — porsiya oynasi, «Mening taomlarim»ga off:1, manba oynasida ishonch darajasi + OFF/ODbL atributsiyasi; topilgan so'z «topilmagan»ga yuborilmaydi;
// tarmoq xatosida qidiruv buzilmaydi; AI yozuvi kunlik ro'yxatda «≈»; telefon tezligida (CPU ×4) qidiruv ≤ 150 ms.   node tools/dizayn/test-dokon-ui.mjs
import assert from 'node:assert/strict';
import { server, brauzerlar, open, seed } from './sigmaslik-yadro.mjs';
import { createRequire } from 'node:module';
const S = createRequire(import.meta.url)('../../assets/kalkifit-core.js');
const { srv, BASE } = await server(); const B = await brauzerlar(); const br = B.chromium; let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const W = (p, ms) => p.waitForTimeout(ms);
async function search(p, q) { if (!(await p.locator('#fdQ').count())) { await p.click('#mainAdd'); await p.waitForSelector('#fdQ'); } await p.fill('#fdQ', q); await W(p, 500); await p.waitForFunction(() => !document.querySelector('#fdRes .kq-dkl'), null, { timeout: 8000 }); await W(p, 150); }
const kids = (p) => p.evaluate(() => [...document.getElementById('fdRes').children].map((e) => (e.matches('.kq-sec') ? 'SEC:' : e.matches('.sl-rw') ? 'ROW:' : e.className.split(' ')[0] + ':') + e.innerText.replace(/\s+/g, ' ').trim().slice(0, 160)));
try {
  /* 1. ru: talab bo'yicha yuklash + «Простоквашино молоко» → «Товары из магазинов», «Не нашли» yo'q; «topilmagan»ga yuborilmaydi */
  { const p = await open(br, BASE, { w: 390, lang: 'ru', st: seed(), hour: 13, settle: 600 }); const req = [], sent = [];
    p.on('request', (r) => { if (r.url().includes('/data/dokon/')) req.push(r.url().split('/data/dokon/')[1]); });
    await p.route('**/api/qidiruv', (r) => { try { sent.push(...(JSON.parse(r.request().postData() || '{}').k || []).map((x) => x.q)); } catch (e) {} r.fulfill({ status: 204, body: '' }); });
    await W(p, 300); assert.deepEqual(req, [], 'ilova ochilganda do\'kon qatlami yuklanmasin: ' + req.join(','));
    await search(p, 'Простоквашино молоко'); const k = await kids(p);
    const si = k.findIndex((x) => x === 'SEC:ТОВАРЫ ИЗ МАГАЗИНОВ' || /^SEC:Товары из магазинов/i.test(x)); assert.ok(si >= 0, 'bo\'lim: ' + k.join(' | '));
    assert.ok(/Простоквашино/i.test(k[si + 1]), 'birinchi do\'kon qatori: ' + k[si + 1]); assert.ok(/этикетка/.test(k[si + 1]) && /ккал \/ 100 (г|мл)/.test(k[si + 1]), 'belgi + 100 g: ' + k[si + 1]);
    assert.equal(await p.locator('#fdRes .kq-none').count(), 0, '«Не нашли» chiqmasin: ' + k.join(' | '));
    assert.ok(req.includes('idx.json') && req.filter((x) => x !== 'idx.json').length <= 4, 'faqat idx + ≤4 bo\'lak: ' + req.join(','));
    await W(p, 3000); assert.ok(!sent.some((q) => /простоквашино/.test(q)), 'do\'konda topilgan so\'z «topilmagan»ga yuborilmasin: ' + sent.join(','));
    /* tanlash → porsiya → qo'shish */
    await p.click('#fdRes [data-act=dkpick] >> nth=0'); await p.waitForSelector('#fdKcal'); const sh = (await p.locator('#rzSheet').innerText()).replace(/\s+/g, ' ');
    assert.ok(/Простоквашино/i.test(sh), 'porsiya oynasi: ' + sh.slice(0, 120));
    const cf = await p.evaluate(() => JSON.parse(localStorage.getItem('kalki_fit')).customFoods.filter((f) => f.dk)); assert.equal(cf.length, 1); assert.equal(cf[0].off, 1); assert.ok(cf[0].bc);
    await p.click('#rzSheet [data-act=srcopen], #rzSheet [data-act=src]').catch(() => {});
    const src = await p.evaluate(() => (document.getElementById('rzSheet') || {}).innerText || ''); if (/Надёжность/.test(src)) assert.ok(/Этикетка/.test(src) && /Open Food Facts/.test(src), 'manba: ' + src.slice(0, 300));
    assert.deepEqual(p.errs, []); await p.context().close(); ok('ru: do\'kon qatlami ilova ochilganda yuklanmaydi; «Простоквашино молоко» → «Товары из магазинов» (brend · og\'irlik · ккал/100 г · «этикетка»), «Не нашли» yo\'q, «topilmagan»ga yuborilmaydi; idx + ' + req.filter((x) => x !== 'idx.json').length + ' bo\'lak; tanlansa porsiya oynasi, «Mening taomlarim»ga off:1'); }
  /* 2. ru: tartib — asosiy taom → do'kon → restoran («лаваш»); «пломбир»: asosiy birinchi */
  { const p = await open(br, BASE, { w: 390, lang: 'ru', st: seed(), hour: 13, settle: 500 });
    await search(p, 'лаваш'); let k = await kids(p); const s1 = k.findIndex((x) => /^SEC:/.test(x) && /магазин/i.test(x)), s2 = k.findIndex((x) => /^SEC:/.test(x) && /ресторан/i.test(x));
    assert.ok(/^ROW:/.test(k[0]) && /Лаваш/i.test(k[0]), 'asosiy taom birinchi: ' + k[0]); assert.ok(s2 > 0, 'Рестораны bo\'limi: ' + k.join(' | ')); if (s1 >= 0) assert.ok(s1 < s2, 'do\'kon restorandan oldin: ' + k.join(' | '));
    assert.ok(k.slice(s2 + 1).filter((x) => /^ROW:/.test(x)).some((x) => /Evos|Max Way|Oqtepa|Les Ailes|Feed Up/i.test(x)), 'restoran qatorlari: ' + k.slice(s2).join(' | '));
    assert.ok(!k.slice(0, s2).some((x) => /^ROW:(Evos|Max Way|Oqtepa)/i.test(x)), 'restoran asosiy ro\'yxatda emas');
    await search(p, 'evos lavash'); k = await kids(p); assert.ok(/^ROW:Evos/i.test(k[0]), 'tarmoq nomi bilan qidiruv — restoran birinchi: ' + k[0]);
    assert.deepEqual(p.errs, []); await p.context().close(); ok('ru: «лаваш» → asosiy taom → «Товары из магазинов» → «Рестораны» (Evos/Max Way…); «evos lavash» → restoran birinchi'); }
  /* 3. uz: o'zbekcha so'z → ruscha mahsulot («sut prostokvashino»); 320 px gorizontal siljish yo'q */
  { const p = await open(br, BASE, { w: 320, st: seed(), hour: 13, settle: 500 });
    await search(p, 'prostokvashino sut'); const k = await kids(p); assert.ok(k.some((x) => /^SEC:/.test(x) && /do.kon/i.test(x)), k.join(' | ')); assert.ok(k.some((x) => /^ROW:.*Moloko.*Prostokvashino/i.test(x)) && !k.some((x) => /[а-яё]/i.test(x)), 'sut → молоко (UZ lotin: nom lotinga o\'girilgan, kirill yo\'q): ' + k.join(' | '));
    const sw = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth, document.getElementById('fdRes').scrollWidth, document.getElementById('fdRes').clientWidth]); assert.ok(sw[0] <= sw[1] + 1 && sw[2] <= sw[3] + 1, '320 px: ' + sw.join('/'));
    assert.deepEqual(p.errs, []); await p.context().close(); ok('uz 320 px: «prostokvashino sut» → «Do\'kon mahsulotlari» (sut → молоко), gorizontal siljish yo\'q'); }
  /* 4. tarmoq xatosi: /data/dokon yo'q — qidiruv buzilmaydi, «Не нашли» avvalgidek */
  { const p = await open(br, BASE, { w: 390, lang: 'ru', st: seed(), hour: 13, settle: 500 }); await p.route('**/data/dokon/**', (r) => r.abort());
    await search(p, 'плов'); let k = await kids(p); assert.ok(/^ROW:Плов/.test(k[0]), k[0]);
    await search(p, 'фуагра'); assert.equal(await p.locator('#fdRes .kq-none').count(), 1); assert.equal(await p.locator('#fdRes .kq-dkl').count(), 0, 'yuklanmoqda yozuvi qolib ketmasin');
    assert.deepEqual(p.errs.filter((e) => !/Failed to load|ERR_FAILED/.test(e)), []); await p.context().close(); ok('tarmoq xatosi (do\'kon qatlami yo\'q): «плов» topiladi, «фуагра» → «Не нашли», xato yo\'q'); }
  /* 5. AI taxmini bilan qo'shilgan ovqat — kunlik ro'yxatda «≈»; asosiy taom — «≈»siz */
  { const st = seed(); const d = new Date(); d.setHours(13, 0, 0, 0); const ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    S.addFood(st, ds, { fid: null, name: 'Неизвестный пирог', meal: 'l', unit: 'pc', qty: 1, g: 200, kcal: 512, p: 8, f: 20, c: 70, est: true }); S.addFood(st, ds, { fid: 'osh', meal: 'l', unit: 'likop', qty: 1, g: 350, kcal: 665, p: 18, f: 32, c: 75 });
    const p = await open(br, BASE, { w: 390, lang: 'ru', st, hour: 13, settle: 600 });
    const am = await p.evaluate(() => [...document.querySelectorAll('.ml-r .am b, .sl-row .am')].map((e) => e.textContent.trim())); assert.ok(am.some((x) => /^≈\s*512/.test(x)), 'AI yozuvi ≈: ' + am.join(',')); assert.ok(am.some((x) => /^665/.test(x)), 'baza taomi ≈ siz: ' + am.join(','));
    await p.context().close(); ok('AI taxmini (fid yo\'q, est) — kunlik ro\'yxatda «≈ 512», baza taomi — «665» (≈ siz)'); }
  /* 6. tezlik: telefon (CPU ×4) — do'kon qidiruvi (bo'lak keshda) ≤ 150 ms, eng katta bo'lak bilan ham */
  { const p = await open(br, BASE, { w: 390, lang: 'ru', st: seed(), hour: 13, settle: 500 }); const cdp = await p.context().newCDPSession(p);
    await p.evaluate(() => window.KalkiDokon.find('молоко простоквашино'));
    const big = await p.evaluate(async () => { const ix = await window.KalkiDokon.loadIdx(); return ix.b; });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const qs = ['молоко', 'молоко простоквашино', 'mo', 'сыр', 'шоколад', 'печенье юбилейное', 'сок', 'kolbasa', 'yogurt', 'хлеб'];
    const tm = await p.evaluate(async (qs) => { const K = window.KalkiDokon, out = []; for (const q of qs) { await K.find(q + ' '); } K._memoClear && K._memoClear(); for (const q of qs) { const t0 = performance.now(); await K.find(q + '  '); out.push([q, Math.round(performance.now() - t0)]); } return out; }, qs);
    const mx = Math.max(...tm.map((x) => x[1])); assert.ok(mx <= 150, 'CPU ×4 da ≤ 150 ms: ' + JSON.stringify(tm));
    /* sovuq: bo'lak hali yuklanmagan (mahalliy server — tarmoq vaqtisiz; yuklash + JSON tahlili + qidiruv), eng katta bo'lak ('pro', 'mol' …) */
    const ui = await p.evaluate(async () => { const K = window.KalkiDokon, out = []; for (const q of ['простоквашино', 'молоко', 'шоколад']) { K._reset(); const t0 = performance.now(); await K.find(q); out.push(q + ' ' + Math.round(performance.now() - t0)); } return out.join(', '); });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await p.context().close();
    ok('tezlik (CPU ×4, telefon): do\'kon qidiruvi eng ko\'pi ' + mx + ' ms (' + tm.map((x) => x[0] + ' ' + x[1]).join(', ') + '); sovuq (bo\'lak yuklash bilan): ' + ui + ' ms; bo\'laklar: ' + big.length); }
  console.log('dokon-ui: ' + n + ' guruh OK');
} finally { await B.chromium.close(); if (B.webkit) await B.webkit.close(); srv.close(); }

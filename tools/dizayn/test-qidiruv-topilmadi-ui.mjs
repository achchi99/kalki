// KalkiFit v117: QIDIRUV — yolg'on moslik yo'q. Aniq/prefiks/1–2 harf xato moslik bo'lmasa: avval «Не нашли „…"» qatori (+ «AI bilan baholash» / «Добавить своё блюдо»), o'xshashlar undan PASTDA «Похожие:» ostida;
// bunday so'rov admin «topilmagan» ro'yxatiga yuboriladi (/api/qidiruv). «холодец» → холодный чай / Кукси chiqmaydi. UZ + RU.   node tools/dizayn/test-qidiruv-topilmadi-ui.mjs
import assert from 'node:assert/strict';
import { server, brauzerlar, open, seed } from './sigmaslik-yadro.mjs';
const { srv, BASE } = await server(); const B = await brauzerlar(); const br = B.chromium; let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const W = (p, ms = 450) => p.waitForTimeout(ms);
async function search(p, q) { if (!(await p.locator('#fdQ').count())) { await p.click('#mainAdd'); await p.waitForSelector('#fdQ'); } await p.fill('#fdQ', q); await W(p, 800); }
const rows = (p) => p.evaluate(() => [...document.querySelectorAll('#fdRes .sl-rw')].map((r) => r.innerText.replace(/\s+/g, ' ').trim()));
const order = (p) => p.evaluate(() => { const ch = [...document.getElementById('fdRes').children]; const at = (sel) => ch.findIndex((e) => e.matches(sel) || e.querySelector(sel)); return { nf: at('.kq-nf, .kq-none'), sim: at('.kq-sim'), row: ch.findIndex((e) => e.matches('.sl-rw') || e.querySelector('.sl-rw')), n: ch.length, cls: ch.map((e) => e.className.split(' ')[0] + ':' + e.innerText.replace(/\s+/g, ' ').slice(0, 25)) }; });
const nfText = (p) => p.evaluate(() => (document.querySelector('#fdRes .kq-none > b') || {}).textContent || '');
async function posts(p, q, ms = 3300) { const got = []; await p.route('**/api/qidiruv', (r) => { try { got.push(JSON.parse(r.request().postData() || '{}')); } catch (e) {} r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); }); await search(p, q); await W(p, ms); return got.flatMap((g) => (g.k || []).map((x) => x.q)); }
try {
  /* 1. ru: «холодец» / «студень» → xolodets 1-o'rinda, «Не нашли» yo'q, yolg'on moslik (холодный чай, кукси) yo'q */
  { const p = await open(br, BASE, { w: 390, lang: 'ru', st: seed(), hour: 13, settle: 500 });
    for (const q of ['холодец', 'студень']) { await search(p, q); const r = await rows(p); assert.ok(/^Холодец/.test(r[0]), q + ' → ' + r[0]); assert.ok(!r.some((x) => /Холодный|Кукси/i.test(x)), q + ': yolg\'on moslik: ' + r.join(' | ')); assert.equal(await p.locator('#fdRes .kq-none, #fdRes .kq-sim').count(), 0, q + ': «Не нашли» chiqmasligi kerak'); }
    for (const [q, re] of [['плов', /^Плов/], ['котлета', /^Котлета/], ['грчка', /^Гречка/], ['рис с овощами', /^Рис с овощами/], ['куриная печёнка', /^Куриная печень/], ['котлета по киевски', /^Котлета по-киевски/]]) { await search(p, q); const r = await rows(p); assert.ok(re.test(r[0]), q + ' → ' + r[0]); assert.equal(await p.locator('#fdRes .kq-none').count(), 0, q); }
    for (const q of ['куриная грудка на пару', 'куриная грудка жареная', 'грудка гриль', 'куриные котлеты паровые', 'картофельное пюре', 'курица запечённая в духовке', 'соленые огурцы', 'квашеная капуста']) { await search(p, q); assert.equal(await p.locator('#fdRes .kq-none').count(), 0, q + ': tayyorlash usuli / sinonim — «Не нашли» chiqmasligi kerak'); assert.ok((await rows(p)).length >= 1, q); }
    assert.deepEqual(p.errs, []); await p.context().close(); ok('ru: «холодец», «студень» → Холодец 1-o\'rinda (холодный чай / Кукси yo\'q, «Не нашли» yo\'q); «плов», «котлета», «грчка» (xato), «рис с овощами», «куриная печёнка», «котлета по киевски» — to\'g\'ri taom 1-o\'rinda'); }
  /* 2. ru: bazada yo'q so'z — «Не нашли» birinchi + AI + o'z taomi; o'xshashi yo'q; admin «topilmagan»ga yuboriladi */
  { const p = await open(br, BASE, { w: 390, lang: 'ru', st: seed(), hour: 13, settle: 500 });
    const sent = await posts(p, 'зюзюкля'); assert.equal(await nfText(p), 'Не нашли «зюзюкля»'); assert.equal((await rows(p)).length, 0, 'foagra: yolg\'on natija yo\'q: ' + (await rows(p)).join('|'));
    assert.equal(await p.locator('#fdRes [data-act=qnai]').count(), 1, 'AI tugmasi'); assert.ok(await p.locator('#fdRes [data-act=lbman], #fdRes [data-act=fcustom]').count() >= 1, 'o\'z taomi tugmasi');
    assert.ok(sent.includes('зюзюкля'), '«topilmagan» ro\'yxatiga yuborildi: ' + JSON.stringify(sent));
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT }); assert.deepEqual(p.errs, []); await p.context().close(); ok('ru: «зюзюкля» → «Не нашли «зюзюкля»» + «Оценить с помощью ИИ» + «Добавить своё блюдо», natija ro\'yxati bo\'sh; admin «topilmagan» (/api/qidiruv) ga yuboriladi'); }
  /* 3. ru: qisman — «холодец рыбный»: «Не нашли» BIRINCHI, «Похожие:» undan keyin, keyin o'xshash taomlar; «куриные сердечки жареные» */
  { const p = await open(br, BASE, { w: 390, lang: 'ru', st: seed(), hour: 13, settle: 500 });
    const sent = await posts(p, 'холодец из свинины'); const o = await order(p); assert.ok(o.nf === 0 && o.sim > o.nf && o.row > o.sim, 'tartib: «Не нашли» → «Похожие:» → natijalar: ' + JSON.stringify(o));
    assert.equal(await nfText(p), 'Не нашли «холодец из свинины»'); assert.equal(await p.locator('#fdRes .kq-sim').innerText(), 'Похожие:'); const r = await rows(p); assert.ok(/^Холодец/.test(r[0]), r[0]);
    assert.ok(sent.includes('холодец из свинины'), 'topilmagan: ' + JSON.stringify(sent));
    await search(p, 'куриные сердечки жареные'); assert.ok(/сердечки/i.test((await rows(p))[0]), 'ko\'p so\'zli gap: natijalar saqlanadi (Hammasini qo\'shish + taomlar)');
    assert.deepEqual(p.errs, []); await p.context().close(); ok('ru: «холодец из свинины» (bazada yo\'q) → «Не нашли «…»» (birinchi) · «Похожие:» · Холодец говяжий/куриный (pastda); «topilmagan» ga yuboriladi; ko\'p taomli gap («куриные сердечки жареные») — avvalgidek'); }
  /* 4. uz: «xolodets» → xolodets; «foagra» → «Topilmadi: «foagra»»; «xolodets baliqli» → Topilmadi + O'xshashlari */
  { const p = await open(br, BASE, { w: 390, st: seed(), hour: 13, settle: 500 });
    await search(p, 'xolodets'); let r = await rows(p); assert.ok(/^Xolodets/.test(r[0]), r[0]); assert.equal(await p.locator('#fdRes .kq-none').count(), 0);
    await search(p, 'holodets'); r = await rows(p); assert.ok(/^Xolodets/.test(r[0]), r[0]);
    await search(p, 'foagra'); assert.equal(await nfText(p), 'Topilmadi: «foagra»'); assert.equal((await rows(p)).length, 0);
    await search(p, 'xolodets cho\'chqali'); const o = await order(p); assert.ok(o.nf === 0 && o.sim > 0 && o.row > o.sim, JSON.stringify(o)); assert.equal(await p.locator('#fdRes .kq-sim').innerText(), "O'xshashlari:");
    assert.deepEqual(p.errs, []); await p.context().close(); ok('uz: «xolodets»/«holodets» → Xolodets; «foagra» → «Topilmadi: «foagra»»; «xolodets cho\'chqali» → Topilmadi, keyin «O\'xshashlari:» va Xolodets'); }
  /* 5. 320 px: «Не нашли» bloki gorizontal aylanmaydi */
  { const p = await open(br, BASE, { w: 320, lang: 'ru', st: seed(), hour: 13, settle: 500 });
    await search(p, 'холодец из свинины'); const sw = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth, document.getElementById('fdRes').scrollWidth, document.getElementById('fdRes').clientWidth]); assert.ok(sw[0] <= sw[1] + 1 && sw[2] <= sw[3] + 1, '320 px: gorizontal siljish: ' + sw.join('/'));
    await p.context().close(); ok('320 px: «Не нашли» bloki va «Похожие:» gorizontal aylanmaydi'); }
  console.log('qidiruv-topilmadi-ui: ' + n + ' guruh OK');
} finally { await B.chromium.close(); if (B.webkit) await B.webkit.close(); srv.close(); }

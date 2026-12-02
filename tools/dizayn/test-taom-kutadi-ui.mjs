// KalkiFit v118: admin «Tasdiq kutayotgan taomlar» sahifasi (/admin/kalkifit-takliflar?tur=kutadi) — API soxta (page.route): ro'yxat, tahrirlash (qiymatlar + nom), tasdiqlash, rad etish;
// 320–430 px: gorizontal aylanish yo'q, tugmalar sig'adi.   node tools/dizayn/test-taom-kutadi-ui.mjs
import assert from 'node:assert/strict';
import { server, brauzerlar } from './sigmaslik-yadro.mjs';
const { srv, BASE } = await server(); const B = await brauzerlar(); const br = B.chromium; let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const ITEMS = [{ h: 'a'.repeat(16), nom: 'Uy oshi (mening retseptim) juda uzun nom bilan sinov uchun', til: 'uz', kcal: 190, o: 5.3, y: 9.1, u: 21.3, g: 300, birlik: 'g', jami: 6, rasm: 0, kod: '', nom_son: 1, holat: 'kutadi', kat: null, nom_uz: null, nom_ru: null, birinchi: '2026-12-01', oxirgi: '2026-12-02', akk: 2, kutadi_kun: '2026-12-02' },
  { h: 'b'.repeat(16), nom: 'Somsa', til: 'ru', kcal: 300, o: 9, y: 17, u: 28, g: 120, birlik: 'g', jami: 3, rasm: 0, kod: '', nom_son: 1, holat: 'kutadi', kat: 'o', nom_uz: 'Somsa', nom_ru: 'Самса', birinchi: '2026-12-01', oxirgi: '2026-12-02', akk: 3, kutadi_kun: '2026-12-02' }];
try {
  for (const w of [320, 390, 430]) {
    const c = await br.newContext({ viewport: { width: w, height: 800 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); const p = await c.newPage(); const posts = [], errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    await p.route('**/api/kalkifit-admin**', async (r) => { const rq = r.request(); if (rq.method() === 'POST') { posts.push(JSON.parse(rq.postData() || '{}')); return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); } const u = new URL(rq.url()); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(u.searchParams.get('yorliq') === 'kutadi' ? { yorliqlar: ITEMS } : { yorliqlar: [], takliflar: [], xatolar: [] }) }); });
    await p.goto(BASE + '/admin/kalkifit-takliflar?tur=kutadi', { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.c[data-y]');
    assert.equal(await p.locator('.c[data-y]').count(), 2); assert.equal(await p.locator('#tur').inputValue(), 'kutadi'); assert.equal(await p.locator('#kh').isVisible(), true, 'izoh ko\'rinadi'); assert.equal(await p.locator('#holat').isVisible(), false, 'holat tanlovi yashirin');
    const c0 = p.locator('.c[data-y]').first(); assert.match(await c0.innerText(), /Tasdiqlash — umumiy bazaga/); assert.equal(await c0.locator('.mk').inputValue(), '190'); assert.equal(await c0.locator('.mo').inputValue(), '5.3');
    const sw = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]); assert.ok(sw[0] <= sw[1] + 1, w + ' px gorizontal siljish: ' + sw.join('/'));
    if (w === 390) {
      /* tahrirlash: qiymat + nom → POST tahrirlash */
      await c0.locator('.nu').fill('Uy oshi'); await c0.locator('.nr').fill('Домашний плов'); await c0.locator('.mk').fill('200'); await c0.locator('.mo').fill('5.5'); await c0.locator('[data-a=tahrirlash]').click(); await p.waitForTimeout(300);
      let b = posts.pop(); assert.equal(b.tur, 'yorliq'); assert.equal(b.amal, 'tahrirlash'); assert.equal(b.h, 'a'.repeat(16)); assert.equal(b.nom_uz, 'Uy oshi'); assert.equal(b.nom_ru, 'Домашний плов'); assert.equal(Number(b.kcal), 200); assert.equal(Number(b.o), 5.5);
      await p.locator('.c[data-y]').first().locator('[data-a=qoshish]').click(); await p.waitForTimeout(300); b = posts.pop(); assert.equal(b.amal, 'qoshish'); assert.equal(b.h, 'a'.repeat(16));
      await p.locator('.c[data-y]').nth(1).locator('[data-a=rad]').click(); await p.waitForTimeout(300); b = posts.pop(); assert.equal(b.amal, 'rad'); assert.equal(b.h, 'b'.repeat(16));
    }
    assert.deepEqual(errs, []); await c.close();
  }
  ok('admin «Tasdiq kutayotgan taomlar»: ro\'yxat, tahrirlash (nom + qiymat), tasdiqlash, rad etish POST\'lari; 320/390/430 px gorizontal aylanish yo\'q');
  console.log('taom-kutadi-ui: ' + n + ' guruh OK');
} finally { await B.chromium.close(); if (B.webkit) await B.webkit.close(); srv.close(); }

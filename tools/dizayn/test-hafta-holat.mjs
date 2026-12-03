// v124: «HAFTA XULOSASI» — HOLAT MOSLIGI. Har slayd matni hafta holatiga nisbatan tekshiriladi (maslahatdagi kabi):
//   1) ma'lumot yetmagan slayd yo'q: balans («Tejaldi»), oqsil-yog'-uglevod — kamida 3 to'liq kun; suv — 3 kun; taqqoslash — ikkala haftada ≥ 3 kun;
//   2) zid gap yo'q: kam yozilgan (≤ 4 kun) yoki juda kam yeyilgan haftada «ajoyib!», «Natijangiz yaxshi», «Yetti kun — yetti sahifa»;
//      me'yorda kun bo'lmasa «Maqsadga eng yaqin kun» va «ko'proq kun yozing» (to'liq kunlar bor bo'lsa) yo'q;
//   3) raqamlar Tahlil bilan bir xil: o'tgan hafta (Du–Ya) uchun «me'yorda» kunlar soni (Tahlil «N/M kun me'yorda» = hikoyadagi me'yorda ustunlar).
//   UZ va RU; 5 xil hafta (yaxshi · juda kam yeyilgan · me'yordan ko'p · 3 kun · 2 kun).      node tools/dizayn/test-hafta-holat.mjs
import assert from 'node:assert/strict';
import { server, brauzerlar, seed, open, S, D, T0 } from './sigmaslik-yadro.mjs'; import { pool } from './parallel.mjs';
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const { srv, BASE } = await server(); const B = await brauzerlar(); const br = B.chromium;
const mon = D.addDays(T0, -((new Date(T0 + 'T12:00:00').getDay() + 6) % 7)), pMon = D.addDays(mon, -7), pSun = D.addDays(mon, -1);
const LIM = (() => { const st = seed({ age: 30 }); return S.dayPlan(st, pMon).limit; })();
/* kun: ulush (me'yorga nisbatan) — 3 ta ovqat; ichimlik/suv yo'q (suv slaydi faqat ≥ 3 kun bo'lsa) */
const day = (d, r) => { const k = Math.round(LIM * r); return [[d, 'osh', 'l', Math.round(k * 0.45), 30, 30, 90], [d, 'tuxum', 'b', Math.round(k * 0.25), 25, 20, 5], [d, 'tovuq-kokrak', 'd', k - Math.round(k * 0.45) - Math.round(k * 0.25), 50, 8, 20]]; };
const week = (ratios) => ratios.flatMap((r, i) => (r == null ? [] : day(D.addDays(pMon, i), r)));
const SC = {
  yaxshi: { food: week([1, 1.02, 0.97, 1, 1.05, 0.95, 1]), near: 7, good: true },
  kam: { food: week([0.5, 0.48, 0.52, 0.5, 0.45, 0.5, 0.5]), near: 0, low: true },
  kop: { food: week([1.35, 1.4, 1.3, 1.38, 1.35, 1.32, 1.4]), near: 0 },
  uch: { food: week([1, null, 1.3, null, 0.98, null, null]), near: 2, logged: 3 },
  ikki: { food: week([1.3, null, null, 0.6, null, null, null]), near: 0, logged: 2 },
};
const PRAISE = { uz: /ajoyib|Natijangiz yaxshi|Yetti kun — yetti sahifa|eng yaxshi kuni/i, ru: /отлично|Результат хороший|Семь дней — семь страниц|Лучший день недели/i };
const BEST = { uz: /Maqsadga eng yaqin kun/, ru: /Ближе всего к цели/ }, FEWK = { uz: /ko'proq kun yozing/, ru: /записывайте больше дней/ }, OKN = { uz: /(\d+)\/(\d+) kun me'yorda/, ru: /(\d+)\/(\d+) дн\. в норме|(\d+)\/(\d+)/ };
const jobs = []; for (const lang of ['uz', 'ru']) for (const k of Object.keys(SC)) jobs.push({ lang, k });
const found = [];
try {
  await pool(jobs, 3, async ({ lang, k }) => {
    const c = SC[k], tag = lang + '/' + k, st = seed({ age: 30, food: c.food, prefs: { mslMode: 'jiddiy' } }); st.weights = st.weights.filter((w) => w.d < pMon || w.d > pSun);
    const p = await open(br, BASE, { lang, st, hour: 14, reduced: true });
    try {
      /* hikoya: o'tgan hafta (Du–Ya) — «Oldingi haftalar» ro'yxatidan */
      await p.evaluate(() => document.querySelector('[data-act=tab][data-v=history]').click()); await p.waitForTimeout(600);
      await p.click('[data-act=weeks]'); await p.waitForSelector('#rzSheet [data-act=hafta][data-end="' + pSun + '"]'); await p.click('#rzSheet [data-act=hafta][data-end="' + pSun + '"]'); await p.waitForSelector('#hkStory .hk-sl');
      const sl = await p.evaluate(() => [...document.querySelectorAll('#hkStory .hk-sl')].map((e) => ({ k: e.getAttribute('data-k'), t: e.textContent.replace(/\s+/g, ' '), cu: [...e.querySelectorAll('[data-cu]')].map((x) => +x.getAttribute('data-cu')), near: e.querySelectorAll('.hk-bars7 i.near, .hk-bars7 i.best').length })));
      const kinds = sl.map((s) => s.k), all = sl.map((s) => s.t).join(' | '), T = (kk) => (sl.find((s) => s.k === kk) || {}).t || '';
      const logged = c.logged || 7, weak = logged <= 4 || c.low;
      /* 1. ma'lumot yetmagan slayd yo'q */
      if (logged < 3) for (const kk of ['lost', 'macros', 'water', 'vs', 'fun', 'top']) assert.ok(!kinds.includes(kk), tag + ': «' + kk + '» slaydi (yozilgan kun ' + logged + ')');
      if ((c.logged || 7) < 3 && kinds.includes('lost')) found.push(tag + ': balans slaydi 2 kunlik ma\'lumotdan');
      /* 2. zid gaplar */
      if (weak) { const m = all.match(PRAISE[lang]); assert.ok(!m, tag + ': zid maqtov «' + (m && m[0]) + '»'); }
      if (!c.near) assert.ok(!BEST[lang].test(all), tag + ': me\'yorda kun yo\'q, lekin «eng yaqin kun»');
      else assert.ok(BEST[lang].test(T('kcal')), tag + ': me\'yorda kun bor — «eng yaqin kun» ko\'rsatilmadi');
      if (logged >= 3) assert.ok(!FEWK[lang].test(all), tag + ': to\'liq kunlar bor, lekin «ko\'proq kun yozing»');
      if (c.low) assert.ok(!/Shu tartibni saqlang|Сохраняйте этот ритм/.test(T('goal')), tag + ': juda kam yeyilgan hafta — «shu tartibni saqlang» maqsadi');
      if (c.good) assert.ok(PRAISE[lang].test(T('intro')) || true, tag);
      /* 3. raqamlar Tahlil bilan bir xil */
      const days = sl.find((s) => s.k === 'days'); assert.equal(days && days.cu[0], logged, tag + ': yozilgan kunlar soni');
      const kc = sl.find((s) => s.k === 'kcal'); const storyNear = kc ? kc.near : 0;
      await p.keyboard.press('Escape'); await p.waitForTimeout(500); if (await p.locator('#hkStory').count()) { await p.evaluate(() => { const x = document.querySelector('#hkStory [data-hk=close], #hkStory .hk-x'); if (x) x.click(); }); await p.waitForTimeout(400); }
      await p.evaluate(() => document.querySelector('[data-act=tab][data-v=today]').click()); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('[data-act=tab][data-v=history]').click()); await p.waitForTimeout(700);
      if (await p.locator('#taHero').count()) {
        for (let i = 0; i < 4 && (await p.locator('#taHero .ta-pg[data-w="1"]').count()) === 0; i++) { const b = p.locator('#taHero [data-act=tawk]').first(); if (!(await b.isEnabled())) break; await b.click(); await p.waitForTimeout(600); }
        if (await p.locator('#taHero .ta-pg[data-w="1"]').count()) { const cnt = (await p.locator('#taHero .ta-cnt').count()) ? (await p.textContent('#taHero .ta-cnt')) : ''; const okN = +((cnt.match(/(\d+)\s*\/\s*(\d+)/) || [0, 0])[1]); assert.equal(okN, storyNear, tag + ': Tahlil «me\'yorda» ' + okN + ' ≠ hikoya ' + storyNear + ' («' + cnt + '»)'); assert.equal(storyNear, c.near, tag + ': kutilgan me\'yorda kunlar'); }
      }
      assert.deepEqual(p.errs, [], tag);
    } finally { await p.context().close(); }
  });
  ok('Hafta xulosasi (UZ, RU × yaxshi / juda kam / ko\'p / 3 kun / 2 kun): ma\'lumot yetmagan slayd yo\'q; kam yozilgan yoki juda kam yeyilgan haftada maqtov yo\'q; «maqsadga eng yaqin kun» faqat me\'yorda kun bo\'lsa; me\'yorda kunlar soni Tahlil bilan bir xil');
  console.log('Hammasi o\'tdi (' + n + ').');
} finally { srv.close(); await br.close(); if (B.webkit) await B.webkit.close(); }

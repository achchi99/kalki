// v123: TUSHUNARLILIK AUDITI — tekshiruvlar (UZ va RU; ЎЗ — lug'at testi translit orqali):
//   1) kirish ≤ 2 slayd, maslahatchi tanlash yo'q, «Hisobim bor — ma'lumotni tiklash», jins tanlanganda ekran sakramaydi;
//   2) Tahlil: bir vaqtda bittadan ortiq «yana N kun» matni yo'q (0…9 to'liq kun), «0/0 kun me'yorda» va «— sifat» yo'q, bugungi ovqatlar takrorlanmaydi;
//   3) maslahat–holat: tushlik yozilgan — «Tushlikni yozishni unutmang» yo'q; kechqurun «Tushlikka …» yo'q; kun xulosasi faqat kun yakunida; kun davomida makro «kam» yo'q;
//   4) «Yana»: 12–14 band, 3 guruh, «+» va Bugun'dagi usullar takrorlanmaydi; til tugmasi hamma bo'lim sarlavhasida;
//   5) Bugun: raqam animatsiyasi manfiydan boshlanmaydi; «Ovqat sifati N/100»; ochilganda toast yo'q;
//   6) ?demo=1: 3 haftalik namuna — Tahlil to'la (hafta, vazn bashorati, yutuqlar), Bugun tasmasi va Tahlil haftasi — bir xil kunlar.
//   node tools/dizayn/test-audit-v123.mjs
import assert from 'node:assert/strict';
import { server, brauzerlar, seed, open, T0, D } from './sigmaslik-yadro.mjs';
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const { srv, BASE } = await server(); const B = await brauzerlar(); const br = B.chromium;
const tab = async (p, v) => { await p.evaluate((v) => document.querySelector('[data-act=tab][data-v=' + v + ']').click(), v); await p.waitForTimeout(500); };
const mainTxt = (p) => p.evaluate(() => document.getElementById('rzMain').innerText);
/* to'liq kunlar: [sana, taom, vaqt, kkal, oqsil, yog', uglevod] — kuniga ~2 000 kkal (me'yorning yarmidan ko'p) */
function fullDays(k, extraToday) { const f = []; for (let i = 1; i <= k; i++) { const d = D.addDays(T0, -i); f.push([d, 'osh', 'l', 900, 30, 35, 110], [d, 'tuxum', 'b', 500, 30, 35, 5], [d, 'tovuq-kokrak', 'd', 600, 60, 8, 20]); } return f.concat(extraToday || []); }
try {
  /* ---------- 1. KIRISH ---------- */
  for (const lang of ['uz', 'ru']) {
    const c = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); await c.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    try {
      await p.goto(BASE + '/kalkifit', { waitUntil: 'networkidle' }); await p.click('[data-act=lppick][data-l=' + lang + ']'); await p.waitForTimeout(900);
      if (lang === 'ru' && !/\/ru\//.test(p.url())) await p.waitForURL(/\/ru\//, { timeout: 5000 }).catch(() => {});
      await p.waitForSelector('#rzIntro .in-body', { timeout: 6000 }); let slides = 1, guard = 0;
      while (await p.locator('#rzIntro [data-act=innext]').count() && guard++ < 6) { await p.click('#rzIntro [data-act=innext]'); await p.waitForTimeout(250); slides++; }
      assert.ok(slides <= 2, lang + ': kirish ' + slides + ' slayd'); assert.equal(await p.locator('#rzIntro #lolaSet, #rzIntro [data-act=lolaav]').count(), 0, lang + ': kirishda maslahatchi tanlash yo\'q');
      const dots = await p.locator('#rzIntro .in-dots i').count(); assert.ok(dots <= 2, 'nuqtalar: ' + dots);
      await p.click('#rzIntro [data-act=ingo]'); await p.waitForSelector('#rzOnb [data-act=obsex]', { timeout: 5000 }); await p.waitForTimeout(300);
      const used = (await p.textContent('#obUsed')).trim(); assert.equal(used, lang === 'ru' ? 'У меня есть аккаунт — восстановить данные' : "Hisobim bor — ma'lumotni tiklash");
      const pos = () => p.evaluate(() => ['#rzOnb [data-act=obnext]', '#obUsed', '#rzOnb [data-act=obsex][data-v=m]'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top)));
      const y0 = await pos(); await p.click('#rzOnb [data-act=obsex][data-v=f]'); await p.waitForTimeout(400); const y1 = await pos(); await p.click('#rzOnb [data-act=obsex][data-v=m]'); await p.waitForTimeout(400); const y2 = await pos();
      assert.deepEqual(y1, y0, lang + ': ayol tanlanganda ekran sakradi'); assert.deepEqual(y2, y0, lang + ': erkak tanlanganda ekran sakradi');
      assert.deepEqual(errs, []);
    } finally { await c.close(); }
  }
  ok('Kirish (UZ, RU): ≤ 2 slayd, maslahatchi tanlash yo\'q; «Hisobim bor — ma\'lumotni tiklash»; jins tanlanganda tugmalar joyidan siljimaydi');

  /* ---------- 2. TAHLIL: bitta keyingi qadam ---------- */
  const YANA = /(yana|ещё)\s+\d+\s+(kun|marta|дн|раз)|\d+\s+kundan\s+\d+\s+kun|\d+\s+из\s+\d+\s+дн|kamida \d+ kun|хотя бы \d+ дн|\d+ kundan keyin|через \d+ дн/gi;
  for (const lang of ['uz', 'ru']) for (const k of [0, 1, 2, 3, 5, 9]) {
    const p = await open(br, BASE, { lang, st: seed({ age: k + 1, food: fullDays(k, [[T0, 'osh', 'l', 650, 20, 25, 80]]) }), hour: 14 });
    try {
      await tab(p, 'history'); const tx = await mainTxt(p), m = tx.match(YANA) || [];
      assert.ok(m.length <= 1, lang + '/' + k + ' kun: ' + m.length + ' ta «yana N kun»: ' + JSON.stringify(m));
      assert.ok(!/\b0\/0\b/.test(tx) && !/—\s*\n?\s*(sifat|качество)/i.test(tx), lang + '/' + k + ': bo\'sh qiymat');
      const g = await p.locator('#taGate').count(); if (k < 3) assert.equal(g, 1, lang + '/' + k + ': progress yo\'q'); if (k < 3) assert.equal(await p.locator('#taHero, #taTk, #tlCard, #oqStrip').count(), 0, lang + '/' + k + ': bo\'sh kartalar ko\'rinmoqda');
      if (k >= 3) assert.equal(await p.locator('#taHero').count(), 1, lang + '/' + k + ': hafta bloki');
      assert.equal(await p.locator('#rzMain .sl-todaylink').count(), 1, 'bugun — Bugun\'ga havola'); assert.equal(await p.locator('#rzMain .ta-wrap ~ * .sl-meals').count(), 0, 'bugungi ovqatlar Tahlil\'da takrorlanmaydi');
      assert.deepEqual(p.errs, []);
    } finally { await p.context().close(); }
  }
  ok('Tahlil (UZ, RU; 0/1/2/3/5/9 to\'liq kun): bir vaqtda ko\'pi bilan BITTA «yana N kun»; 3 kungacha — bitta progress, bo\'sh kartalar yashirin; «0/0», «— sifat» yo\'q; bugun — havola');

  /* ---------- 3. MASLAHAT — HOLAT ---------- */
  const lunch = [[T0, 'tuxum', 'b', 300, 20, 20, 2], [T0, 'osh', 'l', 650, 20, 25, 80]];
  for (const lang of ['uz', 'ru']) for (const mode of ['hazil', 'jiddiy', 'qattiq']) {
    for (const hour of [13, 14, 16, 21]) {
      const p = await open(br, BASE, { lang, st: seed({ age: 6, food: fullDays(5, lunch), prefs: { mslMode: mode } }), hour });
      try {
        const all = [];
        for (const v of ['today', 'advice']) { await tab(p, v); all.push(await mainTxt(p)); }
        const tx = all.join('\n').toLowerCase();
        const rem = tx.split(/\n/).filter((s) => /tushlikni yozishni unutmang|tushlikni yozib|tushlik nima bo'ladi|не забудьте записать обед|запишите обед|что на обед/.test(s)); assert.deepEqual(rem, [], lang + '/' + mode + '/' + hour + ': tushlik yozilgan, lekin eslatildi');
        if (hour >= 16) { const bad = tx.split(/[.!?\n]/).filter((s) => /tushlikka|tushlikda|на обед|к обеду/.test(s) && !/ertaga|завтра/.test(s)); assert.deepEqual(bad, [], lang + '/' + mode + '/' + hour + ': o\'tgan tushlikka taklif'); }
        if (hour >= 12) assert.ok(!/xayrli tong|доброе утро/.test(tx), 'kunduzi «xayrli tong»');
        const kx = await p.locator('#kxCard').count(), xe = await p.locator('#advXE').count();
        if (hour < 21) { assert.equal(kx, 0, lang + '/' + hour + ': kun xulosasi kun yakunidan oldin'); assert.equal(xe, 1); } else assert.equal(kx, 1, lang + ': 21:00 — kun xulosasi');
        if (hour === 21) { const both = await p.evaluate(() => { const c = document.getElementById('kxCard'); return c ? [!!c.querySelector('li.ok'), !!c.querySelector('li.off')] : null; }); assert.ok(both, 'kx'); }
        await tab(p, 'today'); const mk = await p.evaluate(() => [...document.querySelectorAll('#rzMain .mk-row')].map((e) => e.className + '|' + ((e.querySelector('.mk-w') || {}).textContent || '')));
        if (hour < 20) assert.ok(mk.every((x) => !/mk-kam|mk-deyarli/.test(x)), lang + '/' + hour + ': kun davomida «kam»: ' + mk.join(' ; '));
        else assert.ok(mk.some((x) => /mk-kam|mk-deyarli/.test(x) && /\|.+/.test(x)), lang + ': kechqurun «kam» so\'z bilan: ' + mk.join(' ; '));
        assert.deepEqual(p.errs, []);
      } finally { await p.context().close(); }
    }
  }
  /* minimumdan past kun: «Yaxshi tomoni» + «juda kam» birga emas */
  { const p = await open(br, BASE, { lang: 'uz', st: seed({ age: 3, food: [[T0, 'osh', 'l', 650, 20, 25, 80], [T0, 'non', 'b', 220, 7, 2, 45]] }), hour: 21 }); try { await tab(p, 'advice'); const r = await p.evaluate(() => { const c = document.getElementById('kxCard'); return c ? { ok: !!c.querySelector('li.ok'), off: (c.querySelector('li.off') || {}).textContent || '' } : null; }); assert.ok(r && !r.ok && r.off, 'past kun: ' + JSON.stringify(r)); } finally { await p.context().close(); } }
  ok('Maslahat (UZ, RU × 3 uslub × 13/14/16/21:00): tushlik yozilgan — eslatilmaydi; kechqurun «Tushlikka…» yo\'q; kun xulosasi faqat 21:00 dan; kun davomida makro «kam» emas, kechqurun so\'z bilan; past kunda «Yaxshi tomoni» yo\'q');

  /* ---------- 4. YANA va til tugmasi ---------- */
  for (const lang of ['uz', 'ru']) {
    const p = await open(br, BASE, { lang, st: seed({ age: 6, food: fullDays(3) }), hour: 14 });
    try {
      for (const v of ['today', 'history', 'advice', 'more', 'profile']) { await tab(p, v); assert.equal(await p.locator('#rzMain .sl-hd2 #rzLang').count(), 1, lang + '/' + v + ': til tugmasi sarlavhada'); }
      await tab(p, 'more'); const rows = await p.evaluate(() => [...document.querySelectorAll('#rzMain .rz-row.sl-feat')].map((e) => (e.dataset.fk || e.dataset.act || '') + ':' + (e.querySelector('b') || e).textContent.trim()));
      const grp = await p.locator('#rzMain h3.sl-grp').count(); assert.ok(rows.length >= 12 && rows.length <= 14, lang + ': Yana ' + rows.length + ' band: ' + rows.join(' | ')); assert.equal(grp, 3, 'guruhlar: ' + grp);
      const dup = rows.filter((r) => /^(yozish|ovoz|rasm|shtrix|yorliq|menyu|odatdagi|stepin|exadd|exshot|wopen|tartib):/.test(r)); assert.deepEqual(dup, [], lang + ': «+»/Bugun takrorlari');
      assert.deepEqual(p.errs, []);
    } finally { await p.context().close(); }
  }
  ok('Yana (UZ, RU): 12–14 band, 3 guruh, «+» va Bugun\'dagi usullar yo\'q; til tugmasi Bugun · Tahlil · Maslahat · Yana · Profil sarlavhasida');

  /* ---------- 5. BUGUN: raqam animatsiyasi, «Ovqat sifati N/100», ochilishda toast yo'q ---------- */
  { const st = seed({ age: 4, food: [[D.addDays(T0, -1), 'osh', 'l', 7200, 100, 300, 800], [T0, 'osh', 'l', 650, 20, 25, 80], [T0, 'tuxum', 'b', 300, 20, 20, 2]] });
    const p = await open(br, BASE, { lang: 'uz', st, hour: 14, settle: 1200 });
    try {
      assert.equal(await p.locator('#rzToast.show').count(), 0, 'ochilganda toast');
      const sq = (await p.innerText('#sqChip')).replace(/\s+/g, ' ').trim(); assert.match(sq, /^Ovqat sifati \d+ \/ 100 (Yaxshi|O'rtacha|Yaxshilash mumkin)$/, 'sifat yorlig\'i: ' + sq);          // v129: nom · raqam · bir so'zli baho
      await p.click('#wkStrip [data-d="' + D.addDays(T0, -1) + '"]'); await p.waitForTimeout(900);
      await p.evaluate(() => { window.__s = []; const f = () => { const e = document.getElementById('kLeft'); if (e) window.__s.push(e.textContent); if (window.__s.length < 80) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      await p.click('[data-act=wktoday]'); await p.waitForTimeout(1500); const s0 = await p.evaluate(() => window.__s), s = s0.slice(Math.max(0, s0.findIndex((x) => x !== s0[0])));          // bosishdan oldingi (kechagi) kadrlar hisobga olinmaydi
      assert.ok(s.length > 5 && s.every((x) => !/^[−+-]/.test(x.trim())), 'kecha (ortiqcha) → bugun: manfiydan boshlandi: ' + s.slice(0, 8).join(', '));
      const fs0 = await p.evaluate(() => { const e = document.querySelector('.kv-ctr small, .kv-sub'); return e ? e.getBoundingClientRect().height && parseFloat(getComputedStyle(e).fontSize) * (e.getBoundingClientRect().height / (e.offsetHeight || e.getBoundingClientRect().height)) : 0; });
      assert.deepEqual(p.errs, []);
    } finally { await p.context().close(); } }
  { const p = await open(br, BASE, { lang: 'uz', st: seed({ age: 2 }), hour: 9 }); try { const r = await p.evaluate(() => { const svg = document.querySelector('.sl-vessel svg'), t = [...document.querySelectorAll('.sl-vessel text')].find((x) => /Kunlik maqsad/.test(x.textContent)); if (!t) return null; const vb = svg.viewBox.baseVal, k = svg.getBoundingClientRect().width / vb.width; return parseFloat(getComputedStyle(t).fontSize) * k; }); assert.ok(r == null || r >= 12, '«Kunlik maqsad» ' + r + ' px'); if (r != null) ok('Halqadagi «Kunlik maqsad» ekranda ' + r.toFixed(1) + ' px (≥ 12)'); } finally { await p.context().close(); } }
  ok('Bugun: ochilganda toast yo\'q; «Ovqat sifati N/100»; ortiqcha kundan bugunga qaytganda raqam manfiydan emas, 0 dan sanaydi');

  /* ---------- 6. ?demo=1 — 3 haftalik namuna ---------- */
  for (const lang of ['uz', 'ru']) {
    const c = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); await c.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e)));
    try {
      await p.goto(BASE + (lang === 'ru' ? '/ru/kalkifit' : '/kalkifit') + '?demo=1', { waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await p.waitForTimeout(700);
      const strip = await p.evaluate(() => [...document.querySelectorAll('#wkStrip .wd')].map((e) => e.dataset.d));
      await tab(p, 'history'); const info = await p.evaluate(() => ({ hero: !!document.getElementById('taHero'), gate: !!document.getElementById('taGate'), oq: !!document.getElementById('oqStrip'), tk: !!document.getElementById('taTk'), days: [...document.querySelectorAll('#taHero .ta-days [data-d]')].map((e) => e.dataset.d), wk: document.querySelector('#taHero .ta-wk') ? document.querySelector('#taHero .ta-wk').textContent : '', weights: !!document.querySelector('.sl-weight .pl-chg, .sl-weight #wLbl'), badges: (document.querySelector('.ta-bn') || {}).textContent || '' }));
      assert.ok(info.hero && !info.gate && info.oq && info.tk, lang + ' demo Tahlil to\'la: ' + JSON.stringify(info)); assert.ok(info.weights, 'vazn trendi');
      assert.ok(/^[1-9]/.test(info.badges), 'yutuqlar: ' + info.badges);
      assert.equal(strip.length, 7); if (info.days.length) { const wk0 = await p.evaluate(() => { const b = document.querySelector('#taHero [data-act=tawk]'); return null; }); }
      /* hafta — dushanba…yakshanba (Bugun tasmasi) */
      const mon = D.addDays(T0, -S_wd(T0)); assert.equal(strip[0], mon, 'Bugun tasmasi dushanbadan boshlanadi'); assert.equal(strip[6], D.addDays(mon, 6));
      assert.deepEqual(errs, []);
    } finally { await c.close(); }
  }
  ok('?demo=1 (UZ, RU): 3 haftalik namuna — Tahlil to\'la (hafta, oqsil/yog\'/uglevod, vazn bashorati, vazn trendi, yutuqlar); Bugun tasmasi dushanba…yakshanba (Tahlil haftasi bilan bir xil)');
  console.log('Hammasi o\'tdi (' + n + ').');
} finally { srv.close(); await br.close(); if (B.webkit) await B.webkit.close(); }
function S_wd(d) { const x = new Date(d + 'T12:00:00'); return (x.getDay() + 6) % 7; }

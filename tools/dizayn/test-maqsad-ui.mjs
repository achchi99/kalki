// v117 «ANIQ MAQSAD»: chek-list (6 qadam) → reja (kkal, BJU, sur'at, prognoz, nazorat nuqtalari); xavfsizlik (TVI, juda tez — real sana, emizish);
// Bugun «Nazorat tortish» kartasi → tahlil (oldinda / orqada: yozilmagan kunlar + javob / faollik), yangi me'yor ±150; Yo'lim grafigi; profil; maktub; bir martalik taklif.
//   node tools/dizayn/test-maqsad-ui.mjs        (SHOT=<papka> — skrinshotlar)
import assert from 'node:assert/strict'; import path from 'node:path'; import fs from 'node:fs'; import { createRequire } from 'node:module';
import { server, brauzerlar, open, seed, S, D, T0, ROOT } from './sigmaslik-yadro.mjs'; import { planState } from './reja-namuna.mjs';
const require = createRequire(import.meta.url); const RJ = require(path.join(ROOT, 'assets/kalkifit-reja.js'));
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const SHOT = process.env.SHOT || process.env.SKRINSHOT_DIR || null; if (SHOT) fs.mkdirSync(SHOT, { recursive: true });
const shot = async (p, nm, sel) => { if (!SHOT) return; await p.waitForTimeout(250); if (sel) await p.locator(sel).screenshot({ path: path.join(SHOT, nm + '.png') }); else await p.screenshot({ path: path.join(SHOT, nm + '.png') }); };
const settle = (p, ms = 400) => p.waitForTimeout(ms);
const LS = { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) };
const lsGet = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('kalki_fit')));
const { srv, BASE } = await server(); const B = await brauzerlar(); const br = B.chromium;
try {
  /* 1. Chek-list: Profil → «Aniq maqsad» → 6 qadam → reja */
  { const st = seed({ age: 30, profile: { sex: 'm', age: 32, height: 178, weight: 90, act: 2, goal: 'lose', goalWeight: 85 } }); st.weights = []; S.addWeight(st, T0, 90); st.prefs.rjOff = 'ha';
    const p = await open(br, BASE, { w: 390, lang: 'ru', st, ls: LS, settle: 700 });
    await p.click('[data-act=tab][data-v=history]'); await settle(p, 900);
    assert.equal(await p.locator('#taYl #rjHero').count(), 1, 'v118: Yo\'lim markazida bitta «Aniq maqsad» kartasi'); assert.equal(await p.locator('#taYl .ta-yb > #oqYol, #taYl .ta-yb > .ta-oq, #taYl .ta-w').count(), 0, 'alohida «Мои цели» / vazn kartasi yo\'q (maqsad qatori faqat karta ichida)'); assert.equal(await p.locator('#taYl .ta-yc .ta-yi').count(), 3, 'ixcham qator: tortish · seriya · yutuqlar');
    await p.click('#rjYolSet'); await p.waitForSelector('#rzSheet[data-kind=rjset]');
    assert.equal(await p.locator('.rj-steps li').count(), 6, '6 qadam'); await shot(p, '01-ru-qadam1');
    await p.fill('#rjW', '90'); await p.click('[data-act=rjnext]'); await settle(p);
    await p.fill('#rjG', '55'); await settle(p); let t = await p.textContent('#rjInfo'); assert.ok(/слишком низкий/.test(t) && /Минимум — 59 кг/.test(t), 'TVI blok: ' + t); assert.ok(await p.locator('[data-act=rjnext]').isDisabled(), 'keyingisi yopiq');
    await p.fill('#rjG', '80'); await p.click('[data-act=rjpace][data-v="0"]'); await settle(p); await p.fill('#rjD', D.addDays(T0, 30)); await p.dispatchEvent('#rjD', 'input'); await settle(p);
    t = await p.textContent('#rjInfo'); assert.ok(/безопасно не успеть/.test(t) && /Реальная дата/.test(t), 'juda tez: ' + t); await shot(p, '02-ru-tez');
    await p.click('[data-act=rjtake]'); await settle(p); t = await p.textContent('#rjInfo'); assert.ok(!/безопасно не успеть/.test(t), 'real sana olindi');
    await p.fill('#rjD', D.addDays(T0, 91)); await p.dispatchEvent('#rjD', 'input'); await settle(p); t = await p.textContent('#rjInfo'); assert.ok(/−10 кг · 13 нед/.test(t), 'xulosa: ' + t);
    await p.click('[data-act=rjnext]'); await settle(p); await p.click('[data-act=rjneat][data-v=sit]'); await shot(p, '03-ru-faollik'); await p.click('[data-act=rjnext]'); await settle(p);
    await p.click('[data-act=rjext][data-v=kuch]'); await p.click('[data-act=rjexn][data-v="3"]'); await p.click('[data-act=rjexm][data-v="60"]'); t = await p.textContent('#rjExK'); assert.ok(/\+108 ккал/.test(t), 'MET: ' + t); await shot(p, '04-ru-mashq');
    await p.click('[data-act=rjnext]'); await settle(p); await p.click('[data-act=rjnz][data-v="14"]'); await p.click('[data-act=rjnext]'); await settle(p, 900);
    t = await p.textContent('#rzSheet'); const exp = RJ.hisob(S, { sex: 'm', age: 32, height: 178, weight: 90 }, { s: T0, d: D.addDays(T0, 91), w0: 90, wg: 80, neat: 'sit', ex: { t: 'kuch', n: 3, min: 60 } });
    assert.ok(t.replace(/\s/g, '').includes(String(exp.target)), 'kunlik me\'yor ' + exp.target); assert.ok(/Белки \d+ · Жиры \d+ · Углеводы \d+ г/.test(t)); assert.ok(await p.locator('#rzSheet .rj-ch .rj-pl').count() === 1, 'prognoz chizig\'i'); assert.ok(/Точки контроля/.test(t));
    await shot(p, '05-ru-hisob');
    await p.click('[data-act=rjsave]'); await settle(p, 700); const s2 = await lsGet(p); assert.ok(s2.profile.reja && s2.profile.reja.on, 'reja saqlandi'); assert.equal(s2.profile.reja.def, exp.def); assert.equal(s2.profile.goal, 'lose'); assert.deepEqual(s2.profile.reja.ex, { t: 'kuch', n: 3, min: 60 });
    const lim = await p.evaluate(() => document.querySelector('#bjuCard') && 1); void lim;
    await p.click('[data-act=tab][data-v=history]'); await settle(p, 1200); assert.equal(await p.locator('#taYl #rjYol .rj-ch').count(), 1, 'Yo\'lim — reja grafigi'); t = await p.textContent('#rjYol'); assert.ok(/Следующий контроль/.test(t) && /До цели: 10 кг/.test(t), 'Yo\'lim: ' + t);
    assert.deepEqual(p.errs, []); await p.context().close(); ok('Chek-list (RU): 6 qadam, TVI bloki, juda tez → real sana, MET +108 kkal, natija = KalkiReja.hisob (' + exp.target + ' kkal), saqlandi; Yo\'lim — reja grafigi'); }

  /* 2. Nazorat: oldinda */
  { const st = planState({ eat: 1760, tdee: 2950 }); const p = await open(br, BASE, { w: 390, lang: 'ru', st, ls: LS, settle: 800 });
    assert.equal(await p.locator('#rjCard').count(), 1, 'Bugun: nazorat kartasi'); let t = await p.textContent('#rjCard'); assert.ok(/По плану вы должны весить ~\d+,\d кг/.test(t), t); await shot(p, '06-ru-karta', '#rjCard');
    await p.click('#rjCard [data-act=rjnzopen]'); await p.waitForSelector('#rjNzW'); await p.fill('#rjNzW', '85,6'); await p.click('[data-act=rjnzgo]'); await p.waitForSelector('.rj-verd'); await settle(p, 900);
    t = await p.textContent('#rzSheet'); assert.ok(/Опережаете на/.test(t), 'oldinda: ' + t.slice(0, 300)); assert.ok(/Новая норма|Норма не изменилась/.test(t)); console.log('   RU oldinda:', (await p.textContent('.rj-verd')).trim(), '|', (await p.textContent('.oq-lb')).trim(), '|', (await p.textContent('.rj-new')).trim());
    await shot(p, '07-ru-oldinda'); const s2 = await lsGet(p); assert.equal(s2.profile.reja.cp.length, 1); assert.equal(s2.profile.reja.cp[0].st, 'oldinda');
    await p.click('#rzSheet [data-act=sheetclose]'); await settle(p, 500); assert.equal(await p.locator('#rjCard').count(), 0, 'nazoratdan keyin karta yo\'qoladi'); assert.deepEqual(p.errs, []); await p.context().close(); ok('Nazorat — oldinda (RU): karta → tortish → «Опережаете», yangi me\'yor, karta yo\'qoladi'); }

  /* 3. Nazorat: orqada — yozilmagan kunlar + javob */
  { const st = planState({ eat: 1760, tdee: 2620, miss: [16, 17, 18, 22, 23], missEat: 3800 }); const p = await open(br, BASE, { w: 390, lang: 'ru', st, ls: LS, settle: 800 });
    await p.click('#rjCard [data-act=rjnzopen]'); await p.waitForSelector('#rjNzW'); await p.fill('#rjNzW', '88,2'); await p.click('[data-act=rjnzgo]'); await p.waitForSelector('.rj-verd'); await settle(p, 700);
    let t = await p.textContent('#rzSheet'); assert.ok(/Отстаёте на/.test(t) && /Не записано 5 дн/.test(t) && /Что было в эти дни\?/.test(t), 'orqada/yozilmagan: ' + t.slice(0, 400));
    await p.click('[data-act=rjans][data-v=bayram]'); await settle(p, 500); t = await p.textContent('#rzSheet'); assert.ok(/застолий/.test(t), 'bayram javobi'); assert.ok(/Норма не изменилась/.test(t), 'bayram — me\'yor o\'zgarmaydi'); const s2 = await lsGet(p); assert.equal(Object.values(s2.profile.reja.q).filter((x) => x === 'bayram').length, 5);
    console.log('   RU orqada/yozilmagan:', (await p.textContent('.rj-verd')).trim(), '|', (await p.$$eval('.rj-r p', (L) => L.map((e) => e.textContent.trim()).join(' / '))), '|', (await p.textContent('.rj-new')).trim());
    await shot(p, '08-ru-orqada-yozilmagan'); assert.deepEqual(p.errs, []); await p.context().close(); ok('Nazorat — orqada, yozilmagan kunlar (RU): ro\'yxat, «Что было в эти дни?», javob saqlanadi va matn o\'zgaradi'); }

  /* 4. Nazorat: orqada — faollik noto'g'ri (haqiqiy sarf past) → me'yor ≤ 150 ga tushadi */
  { const st = planState({ eat: 1760, tdee: 2150 }); const before = S.plan(st.profile, {}).target; const p = await open(br, BASE, { w: 390, lang: 'ru', st, ls: LS, settle: 800 });
    await p.click('#rjCard [data-act=rjnzopen]'); await p.waitForSelector('#rjNzW'); const last = st.weights[st.weights.length - 1].kg; await p.fill('#rjNzW', String(last).replace('.', ',')); await p.click('[data-act=rjnzgo]'); await p.waitForSelector('.rj-verd'); await settle(p, 700);
    const t = await p.textContent('#rzSheet'); assert.ok(/Отстаёте на/.test(t) && /реальный расход ~[\d\s ]+ккал/.test(t) && /Активность ниже/.test(t), 'faollik: ' + t.slice(0, 500));
    const s2 = await lsGet(p); const after = S.plan(s2.profile, {}).target; assert.ok(after < before && before - after <= 150, `me'yor ${before} → ${after}`); assert.ok(s2.profile.corr < 0, 'shaxsiy tuzatish');
    console.log('   RU orqada/faollik:', (await p.textContent('.rj-verd')).trim(), '|', (await p.$$eval('.rj-r p', (L) => L.map((e) => e.textContent.trim()).join(' / '))), '|', (await p.textContent('.rj-new')).trim());
    await shot(p, '09-ru-orqada-faollik'); assert.deepEqual(p.errs, []); await p.context().close(); ok(`Nazorat — orqada, faollik noto'g'ri (RU): haqiqiy sarf, me'yor ${before} → ${after} (≤ 150)`); }

  /* 5. UZ: Yo'lim (orqada — to'q sariq), maktub qatori, profil qatori */
  { const st = planState({ eat: 2100, tdee: 2620, cp: [{ d: D.addDays(T0, -7), w: 88.8, exp: 88.5, t: 88.7, st: 'rejada', k: 1756 }] }); const p = await open(br, BASE, { w: 390, lang: 'uz', st, ls: LS, settle: 800 });
    assert.equal(await p.locator('#rjCard').count(), 0, 'nazorat hali emas'); await p.click('[data-act=tab][data-v=history]'); await settle(p, 1400);
    const t = await p.textContent('#rjYol'); assert.ok(/orqadasiz|oldindasiz|Rejadasiz/.test(t) && /Keyingi nazorat/.test(t), 'Yo\'lim UZ: ' + t); await shot(p, '10-uz-yolim', '#taYl');
    const stroke = await p.$$eval('#rjYol .rj-tr', (L) => L.map((e) => getComputedStyle(e).stroke)); assert.ok(stroke.length >= 1, 'trend chizig\'i');
    await p.click('#rjYol [data-act=rjplan]'); await p.waitForSelector('#rzSheet[data-kind=rjplan]'); assert.ok(/Rejani o'zgartirish/.test(await p.textContent('#rzSheet')));
    assert.ok(/Haftalik maqsadlar/.test(await p.textContent('#rzSheet')), 'v118: haftalik maqsadlar reja varag\'ida'); await p.click('#rzSheet [data-act=oqgoals]'); await p.waitForSelector('#rzSheet[data-kind=oqge]'); assert.equal(await p.locator('#oqW, #oqD').count(), 0, 'reja bo\'lsa vazn/sana maydoni yo\'q (rejaniki)');
    await p.selectOption('#oqp', '5'); await p.click('[data-act=oqsave]'); await p.waitForSelector('#rzSheet[data-kind=rjplan]'); await settle(p, 400); { const s2 = await lsGet(p); assert.equal(s2.profile.goalWeight, 80, 'maqsad vazn saqlanib qoldi'); assert.equal(s2.profile.mq.p, 5); assert.equal(s2.profile.mq.date, s2.profile.reja.d, 'maqsad sanasi = reja sanasi'); assert.ok(s2.profile.reja.on); }
    assert.ok(/Oqsil/.test(await p.textContent('#rzSheet .oq-gl')), 'haftalik oqsil maqsadi ko\'rinadi'); await p.click('#rzSheet [data-act=rjsetopen]'); await p.waitForSelector('#rzSheet[data-kind=rjset]');
    assert.ok(await p.locator('[data-act=rjstop]').count(), 'to\'xtatish tugmasi'); assert.deepEqual(p.errs, []); await p.context().close(); ok('UZ: Yo\'lim — holat chipi, grafik, keyingi nazorat; reja oynasi → o\'zgartirish'); }

  /* 6. Xavfsizlik UI: emizish — ozish rejimi yo'q; 18 yoshgacha */
  { const st = seed({ profile: { sex: 'f', age: 29, height: 165, weight: 72, act: 2, goal: 'lose', emiz: true } }); st.prefs.rjOff = 'ha'; const p = await open(br, BASE, { w: 360, lang: 'uz', st, ls: LS, settle: 700 });
    await p.evaluate(() => { document.querySelector('#rzMain').scrollTop = 0; }); await p.click('[data-act=tab][data-v=history]'); await settle(p, 900);
    assert.equal(await p.locator('#rjYolSet').count(), 0, 'emizishda «Aniq maqsad qo\'yish» yo\'q'); await p.context().close();
    const st2 = seed({ profile: { sex: 'm', age: 30, height: 178, weight: 90, act: 2, goal: 'lose' } }); st2.prefs.rjOff = 'ha'; const p2 = await open(br, BASE, { w: 360, lang: 'uz', st: st2, ls: LS, settle: 700 });
    await p2.click('[data-act=tab][data-v=history]'); await settle(p2, 900); await p2.click('#rjYolSet'); await p2.waitForSelector('#rjA'); await p2.fill('#rjA', '16'); await p2.click('[data-act=rjnext]'); await settle(p2);
    const t = await p2.textContent('#rzSheet'); assert.ok(/18 yoshgacha ozish rejasi taklif qilinmaydi/.test(t), '18 yoshgacha: ' + t.slice(0, 300)); assert.equal(await p2.locator('[data-act=rjpace]').count(), 0, 'sur\'at tanlovi yo\'q');
    assert.deepEqual(p2.errs, []); await p2.context().close(); ok('Xavfsizlik UI: emizish — taklif yo\'q; 16 yosh — ozish rejasi taklif qilinmaydi'); }

  /* 7. Bir martalik taklif (mavjud foydalanuvchi) */
  { const st = seed({ age: 30, profile: { sex: 'm', age: 32, height: 178, weight: 90, act: 2, goal: 'lose' } }); delete st.prefs.rjOff; const p = await open(br, BASE, { w: 390, lang: 'uz', st, ls: LS, settle: 700 });
    assert.equal(await p.locator('#rjOffer').count(), 1, 'taklif kartasi'); await shot(p, '11-uz-taklif', '#rjOffer'); await p.click('[data-act=rjoffno]'); await settle(p); assert.equal(await p.locator('#rjOffer').count(), 0);
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForSelector('#bjuCard'); await settle(p, 600); assert.equal(await p.locator('#rjOffer').count(), 0, 'qayta chiqmaydi'); assert.deepEqual(p.errs, []); await p.context().close(); ok('Bir martalik «Aniq maqsad qo\'yamizmi?» — «Keyinroq» dan keyin qaytmaydi'); }
  /* 8. Maqsadga yetildi (nazoratni kutmasdan) → saqlash rejimi */
  { const st = planState({ eat: 1760, tdee: 2620, cp: [{ d: D.addDays(T0, -3), w: 81, exp: 86, t: 81, st: 'oldinda', k: 1760 }] }); st.profile.reja.wg = 88; st.profile.goalWeight = 88; const p = await open(br, BASE, { w: 390, lang: 'uz', st, ls: LS, settle: 800 });
    assert.equal(await p.locator('#rjReach').count(), 1, 'tabrik kartasi'); await p.click('[data-act=rjreach]'); await p.waitForSelector('#rzSheet[data-kind=rjreach]'); const t = await p.textContent('#rzSheet');
    assert.ok(/Maqsadga yetdingiz/.test(t) && /saqlash rejimi/.test(t) && /pastga tushish shart emas/.test(t), t.slice(0, 300)); const s2 = await lsGet(p); assert.equal(s2.profile.reja.keep, T0); assert.equal(s2.profile.reja.def, 0); assert.equal(s2.profile.goal, 'keep');
    await shot(p, '12-uz-yetdi'); await p.click('#rzSheet [data-act=sheetclose]'); await settle(p, 400); assert.equal(await p.locator('#rjReach, #rjCard').count(), 0, 'karta yo\'qoldi'); assert.deepEqual(p.errs, []); await p.context().close(); ok('Maqsadga yetildi: tabrik, saqlash rejimi (defitsit 0, goal keep), «pastga tushish shart emas»'); }
  console.log('OK ' + n + '/8 maqsad-ui');
} finally { try { srv.close && srv.close(); } catch (e) { } try { await B.chromium.close(); B.webkit && await B.webkit.close(); } catch (e) { } }

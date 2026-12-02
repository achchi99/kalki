// KalkiFit «sig'dirish» darvozasi (v93): matnlar ustma-ust tushmaydi, tugmalar matnni kesmaydi, gorizontal aylanish yo'q.
// Brauzer: Chromium + WebKit (Safari; yo'q bo'lsa o'tkazib yuboriladi — `source ~/wk-env.sh`). Kenglik 320 (iPhone SE) · 375 · 390 · 430; til UZ + RU (+ЎЗ kichik kenglikda);
// matn kattalashtirish ×1 va ×1,3 (tor kengliklarda); holatlar: bo'sh kun, to'la kun, makro «много», qadam 0 / 12 000, mashq 0 / 90 daqiqa;
// ekranlar: Bugun, kun xulosasi, maslahat kartasi, makro oynasi, qo'shish oynasi, Tarix, Tahlil, Profil.   Tekshiruv: tools/dizayn/sigmaslik-yadro.mjs (::before/::after matni ham).
//   node tools/dizayn/test-sigmaslik.mjs [--tez]     (--tez: faqat Chromium, 375/320, UZ+RU)      SKRINSHOT_DIR=<papka> — buzilganlarning rasmi
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { server, brauzerlar, open, seed, CHECK, nat, T0, D } from './sigmaslik-yadro.mjs'; import { pool } from './parallel.mjs'; import { guruhla, birlik } from './sigmaslik-guruh.mjs'; import { boyNamuna } from './yangi-namuna.mjs'; import { planState } from './reja-namuna.mjs';
const TEZ = process.argv.includes('--tez'), OUT = process.env.SKRINSHOT_DIR || '';
const day = (n, rows) => rows.map(([fid, meal, kcal, p, f, c]) => [D.addDays(T0, -n), fid, meal, kcal, p, f, c]);
const bugun = (rows) => rows.map(([fid, meal, kcal, p, f, c]) => [T0, fid, meal, kcal, p, f, c]);
const FULL = bugun([['non', 'b', 500, 15, 2, 100], ['osh', 'l', 800, 25, 35, 110], ['somsa', 'd', 700, 20, 40, 60]]);
const OVER = bugun([['somsa', 'b', 900, 20, 70, 90], ['osh', 'l', 1000, 25, 50, 140], ['kola', 'd', 700, 10, 40, 120]]);          // yog' va uglevod oshgan, oqsil kam
let hist = []; for (let i = 1; i <= 6; i++) hist = hist.concat(day(i, [['osh', 'l', 900, 25, 35, 110], ['kola', 'l', 300, 0, 0, 75], ['somsa', 'd', 900, 25, 50, 80]]));
const click = async (p, sel) => { await p.click(sel); await p.waitForTimeout(450); };
const closeSh = async (p) => { await p.evaluate(() => { const x = document.querySelector('#rzSheet [data-act=sheetclose], #rzSheet .rz-x'); if (x) x.click(); }); await p.waitForTimeout(250); };
/* «Мой путь» (v118): 31 kun to'liq yozuv, 2 ta tortish, yutuqlar; gap — kartalar orasidagi bo'shliq (tegib turish ham xato, hammasi bir xil qadam) */
const YB = '#taYl .ta-yb > *', YLS = { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) };
function maqsadsiz() { const food = []; for (let i = 0; i < 31; i++) { const d = D.addDays(T0, -i); food.push([d, null, 'b', 600, 40, 15, 60], [d, null, 'l', 700, 45, 20, 70], [d, null, 'd', 600, 40, 15, 60]); } const st = seed({ age: 40, food }); st.prefs.rjOff = 'ha'; return st; }
const GAP_MIN = 8;
const BADGE = () => [...document.querySelectorAll('.yt-b')].filter((e) => e.getClientRects().length).map((e) => {          // yutuq nishoni: raqam shakl ichiga sig'adi (yulduz — matn diagonali ichki doiradan ≤ 46 %, doira/olti burchak ~78 %)
  const r = e.getBoundingClientRect(), t = e.querySelector('b'), q = document.createRange(); q.selectNodeContents(t); const tr = q.getBoundingClientRect(), k = e.classList.contains('yt-s') ? 0.52 : 0.78;
  const cx = r.left + r.width / 2, cy = r.top + r.height * (e.classList.contains('yt-s') ? 0.53 : 0.5), ok = (e.classList.contains('yt-s') ? Math.hypot(tr.width, tr.height) <= r.width * 0.46 : tr.width <= r.width * k && tr.height <= r.height * k) && Math.abs(tr.left + tr.width / 2 - cx) < r.width * 0.12 && Math.abs(tr.top + tr.height / 2 - cy) < r.height * 0.14;
  return ok ? null : '«' + t.textContent + '» ' + Math.round(tr.width) + '×' + Math.round(tr.height) + ' shakl ' + Math.round(r.width) + ' px dan chiqdi'; }).filter(Boolean);
const GAP = (sel, min) => {          // ketma-ket (ustma-ust joylashgan) kartalar: bo'shliq ≥ min va hammasi bir xil (±1 px)
  const L = [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).map((e) => [e, e.getBoundingClientRect()]); const out = []; let g0 = null;
  for (let i = 1; i < L.length; i++) { const a = L[i - 1][1], b = L[i][1], g = Math.round((b.top - a.bottom) * 10) / 10, nm = (e) => (e.id ? '#' + e.id : '.' + String(e.className).split(' ')[0]);
    if (g < min) out.push(nm(L[i - 1][0]) + '→' + nm(L[i][0]) + ' ' + g + 'px' + (g <= 0 ? ' (tegib/ustma-ust)' : ''));
    else if (g0 == null) g0 = g; else if (Math.abs(g - g0) > 1) out.push(nm(L[i - 1][0]) + '→' + nm(L[i][0]) + ' ' + g + 'px ≠ ' + g0 + 'px (bir xil qadam emas)'); }
  return L.length < 2 ? ['kartalar topilmadi: ' + sel] : out;
};
/* senariy: {n, st, hour, w? (faqat shu kengliklar), act(p) -> scope, scope, gap? (kartalar selektori — bo'shliq tekshiruvi)} */
const SC = [
  { n: 'bugun-bosh', st: () => seed({}), scope: '#rzMain' },
  { n: 'bugun-to\'la', st: () => seed({ food: FULL, steps: 12000, ex: 90, water: 6 }), scope: '#rzMain' },
  { n: 'bugun-makro-oshdi', st: () => seed({ food: OVER, steps: 0, ex: 0 }), scope: '#rzMain' },
  { n: 'bugun-qadam0-mashq90', st: () => seed({ food: FULL, steps: 0, ex: 90 }), scope: '#rzMain' },
  { n: 'bugun-qadam12000-mashq0', st: () => seed({ food: FULL, steps: 12000, ex: 0 }), scope: '#rzMain' },
  /* v94: iPhone web — qo'lda qadam rejimi («Введите шаги» tugmasi) va mashq 0 («Добавить тренировку»): karta ekran tagida (sticky tugma ishga tushadi) va ekranning o'rtasida; 390 px */
  { n: 'iphone-qadam0-mashq0-pastda', w: [390], st: () => seed({ food: FULL, steps: 0, ex: 0 }), scope: '.sl-act' },
  { n: 'iphone-qadam0-mashq0-ekranda', w: [390], st: () => seed({ food: FULL, steps: 0, ex: 0 }), act: async (p) => { await p.evaluate(() => document.querySelector('.sl-act').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); return '.sl-act'; } },
  { n: 'iphone-qadam0-mashq0-bosh-kun', w: [390], st: () => seed({}), scope: '#rzMain' },
  { n: 'maslahat-kartasi', st: () => seed({ food: OVER }), hour: 15, scope: '#rzMain', need: '#mslCard' },
  { n: 'kun-xulosasi', st: () => seed({ food: OVER }), hour: 22, scope: '#rzMain', need: '#kxCard' },
  { n: 'makro-oynasi', st: () => seed({ food: OVER }), act: async (p) => { await click(p, '#bjuCard .mk-row[data-m=f]'); await p.waitForSelector('#mkTop'); return '#rzSheet'; } },
  { n: 'qoshish-oynasi', mut: true, st: () => seed({ food: FULL }), act: async (p) => { await click(p, '#mainAdd'); await p.waitForTimeout(500); return '#rzSheet'; } },
  { n: 'qoshish-natijalar', mut: true, st: () => seed({ food: FULL }), act: async (p) => { await click(p, '#mainAdd'); await p.fill('#fdQ', 'osh'); await p.waitForTimeout(700); return '#rzSheet'; } },
  { n: 'usul-chiplar', mut: true, st: () => seed({ food: FULL }), act: async (p) => { await click(p, '#mainAdd'); await p.fill('#fdQ', "tovuq ko'kragi"); await p.waitForTimeout(700); await click(p, '#rzSheet .sl-rw [data-act=pickfood]'); await p.waitForTimeout(500); await p.waitForSelector('#fdUsul'); return '#rzSheet'; } },          // v107: 6 ta usul chipi — o'raladi, sig'adi
  { n: 'qoshish-porsiya', mut: true, st: () => seed({ food: FULL }), act: async (p) => { await click(p, '#mainAdd'); await p.fill('#fdQ', 'osh'); await p.waitForTimeout(700); await click(p, '#rzSheet .sl-rw [data-act], #rzSheet .sl-rw'); await p.waitForTimeout(500); return '#rzSheet'; } },
  { n: 'yana-bolimi', st: () => seed({ food: FULL }), act: async (p) => { await click(p, '[data-act=tab][data-v=more]'); return '#rzMain'; } },
  { n: 'maslahat-bolimi', st: () => seed({ food: OVER }), hour: 15, act: async (p) => { await click(p, '[data-act=tab][data-v=advice]'); await p.waitForTimeout(500); return '#rzMain'; } },
  { n: 'maslahat-kutish', st: () => seed({ food: bugun([['non', 'b', 500, 15, 2, 100]]) }), scope: '#rzMain', need: '#advCard[data-s=wait]' },
  { n: 'kun-tanlangan', mut: true, st: () => seed({ food: day(2, [['osh', 'l', 900, 25, 45, 110], ['somsa', 'd', 700, 20, 40, 60]]).concat(FULL) }), act: async (p) => { await click(p, '#wkStrip .wd:nth-of-type(5)'); await p.waitForTimeout(500); return '#rzMain'; } },
  { n: 'pastki-panel', st: () => seed({ food: FULL }), scope: '.rz-nav' },
  { n: 'tarix', st: () => seed({ food: hist.concat(FULL) }), act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await p.waitForSelector('#tlCard'); return '#rzMain'; } },
  { n: 'tahlil-oynasi', mut: true, st: () => seed({ food: hist }), act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await click(p, '#tlCard'); await p.waitForSelector('.tl-main'); return '#rzSheet'; } },
  /* v97: bo'sh o'tgan kun, karta ekran tagida (pastga aylantirilgan), Tahlil bo'limi pasti */
  { n: 'kun-tanlangan-bosh', mut: true, st: () => seed({ food: FULL }), act: async (p) => { await click(p, '#wkStrip .wd:nth-of-type(3)'); await p.waitForTimeout(600); return '#rzMain'; } },
  /* v95: Lola — savol (3 javob tugmasi), javob pufakchasi, «Maslahat» suhbati (salom + xotira + kartadagi so'z) */
  { n: 'lola-savol', st: () => seed({ food: bugun([['non', 'b', 300, 8, 2, 60], ['osh', 'l', 500, 15, 20, 60]]) }), hour: 16, scope: '#rzMain', need: '.lola-ans' },
  { n: 'lola-javob', mut: true, st: () => seed({ food: bugun([['non', 'b', 300, 8, 2, 60], ['osh', 'l', 500, 15, 20, 60]]) }), hour: 16, act: async (p) => { await click(p, '.lola-ans [data-act=lolaans]'); await p.waitForTimeout(400); return '#rzMain'; } },
  { n: 'lola-sovet', st: () => seed({ food: hist.concat(FULL) }), hour: 10, act: async (p) => { await click(p, '[data-act=tab][data-v=advice]'); await p.waitForTimeout(500); return '#rzMain'; } },
  { n: 'lola-tanlash', mut: true, st: () => seed({ food: FULL }), act: async (p) => { await click(p, '[data-act=tab][data-v=advice]'); await p.waitForTimeout(400); await p.evaluate(() => { const e = document.getElementById('lolaSetC'); if (e) e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(300); return '#lolaSetC'; } },
  /* v98: «Анализ» — haftalik makrolar me'yorga nisbatan; qadamni soatdan qo'lda kiritish oynasi (oxirgilar bilan) */
  { n: 'tahlil-makro', st: () => seed({ food: hist.concat(FULL) }), act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await p.waitForTimeout(500); await p.evaluate(() => { const e = document.getElementById('taTk'); if (e) e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(1500); return '#taTk'; } },
  { n: 'zaxira-eslatma', mut: true, st: () => { const st = seed({ food: FULL }); delete st.prefs.h_backup; for (let i = 1; i <= 4; i++) st.days[D.addDays(T0, -i)] = Object.assign(st.days[D.addDays(T0, -i)] || {}, { steps: 1000 * i }); return st; }, act: async (p) => { await p.waitForSelector('[data-nudge=backup]', { timeout: 4000 }).catch(() => {}); return '[data-nudge=backup]'; } },
  { n: 'sifat-chip', st: () => seed({ food: FULL }), scope: '.sl-big' },
  { n: 'sifat-oyna', st: () => seed({ food: FULL }), act: async (p) => { await click(p, '#sqChip'); await p.waitForTimeout(500); return '#rzSheet'; } },
  { n: 'tahlil-sifat', st: () => { const f = []; for (let i = 0; i <= 20; i++) { const d = D.addDays(T0, -i); f.push([d, 'qozon-kabob', 'l', 1100, 40, 80, 50], [d, 'non', 'b', 500, 15, 2, 100], [d, 'choy', 'd', 300, 5, 5, 60]); } return seed({ food: f }); }, act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await p.waitForTimeout(700); return '#taHero'; } },
  { n: 'kletchatka-qator', st: () => seed({ food: FULL }), scope: '#bjuCard' },
  { n: 'kletchatka-oyna', st: () => seed({ food: FULL }), act: async (p) => { await click(p, '#fbRow'); await p.waitForTimeout(500); return '#rzSheet'; } },
  { n: 'qadam-soat-oyna', mut: true, st: () => seed({ food: FULL, prefs: { sman: 1 } }), act: async (p) => { await p.evaluate(() => { try { localStorage.setItem('kalki_sw_rec', '[12450,9800,7300]'); } catch (e) { } }); await click(p, '[data-act=stepin], [data-act=stepwatch]'); await p.waitForTimeout(600); return '#rzSheet'; } },
  { n: 'karta-ekran-tagida', st: () => seed({ food: OVER, steps: 0, ex: 0, water: 3 }), hour: 15, act: async (p) => { await p.evaluate(() => { const m = document.getElementById('rzMain'); m.scrollTop = m.scrollHeight; }); await p.waitForTimeout(300); return '#rzMain'; } },
  { n: 'profil', st: () => seed({ food: FULL }), act: async (p) => { await click(p, '[data-act=tab][data-v=profile]'); return '#rzMain'; } },
  /* v112: haftalik byudjet, yutuqlar, maktub; halqa «+N» */
  { n: 'yangi-bugun-byudjet', ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => boyNamuna(), act: async (p) => { await p.evaluate(() => document.getElementById('bdCard').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); return '#bdCard'; } },
  { n: 'yangi-halqa-ortiq', ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => boyNamuna(), scope: '.sl-big' },
  { n: 'yangi-yutuqlar', badge: true, ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => boyNamuna(), act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await click(p, '[data-act=ytopen]'); return '#rzSheet'; } },
  { n: 'yangi-maktub', mut: true, ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, q: 'maktub=1', st: () => boyNamuna(), act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await click(p, '#mkCard'); return '#rzSheet'; } },
  { n: 'yangi-byudjet-izoh', ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => boyNamuna(), act: async (p) => { await click(p, '[data-act=bdinfo]'); return '#rzSheet'; } },
  /* v115: Tahlil 3 blokda (HAFTAM · TARKIB · YO'LIM); C — Bugun/Maslahat qisqa matn */
  { n: 'ta-tahlil', ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => boyNamuna(), act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); return '#rzMain'; } },
  { n: 'ta-30-kun', mut: true, ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => boyNamuna(), act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await click(p, '[data-act=tarange][data-n="30"]'); return '#taHero'; } },
  { n: 'ta-kun-varaq', ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => boyNamuna(), act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await click(p, '#taHero .ta-day:not([disabled]) >> nth=0'); return '#rzSheet'; } },
  { n: 'ta-byudjet-varaq', ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => boyNamuna(), act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await click(p, '[data-act=tabudget]'); return '#rzSheet'; } },
  { n: 'maqsad-chek-maqsad', st: () => { const st = seed({ age: 30, profile: { sex: 'm', age: 32, height: 178, weight: 90, act: 2, goal: 'lose' } }); st.prefs.rjOff = 'ha'; return st; }, act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await click(p, '#rjYolSet'); await click(p, '[data-act=rjnext]'); await p.fill('#rjG', '80'); await click(p, '[data-act=rjpace][data-v="0"]'); await p.fill('#rjD', D.addDays(T0, 30)); await p.dispatchEvent('#rjD', 'input'); await p.waitForTimeout(300); return '#rzSheet'; } },          // v117: «Aniq maqsad» — juda tez → real sana
  { n: 'maqsad-chek-hisob', st: () => { const st = seed({ age: 30, profile: { sex: 'f', age: 41, height: 160, weight: 78, act: 2, goal: 'lose' } }); st.prefs.rjOff = 'ha'; return st; }, act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await click(p, '#rjYolSet'); await click(p, '[data-act=rjnext]'); await p.fill('#rjG', '66'); await click(p, '[data-act=rjpace][data-v="0.5"]'); await click(p, '[data-act=rjnext]'); await click(p, '[data-act=rjnext]'); await click(p, '[data-act=rjext][data-v=hiit]'); await click(p, '[data-act=rjnext]'); await click(p, '[data-act=rjnext]'); return '#rzSheet'; } },
  { n: 'maqsad-chek-mashq', st: () => { const st = seed({ age: 30, profile: { sex: 'm', age: 32, height: 178, weight: 90, act: 2, goal: 'lose', goalWeight: 80 } }); st.prefs.rjOff = 'ha'; return st; }, act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await click(p, '#rjYolSet'); await click(p, '[data-act=rjnext]'); await click(p, '[data-act=rjpace][data-v="0.5"]'); await click(p, '[data-act=rjnext]'); await click(p, '[data-act=rjnext]'); await click(p, '[data-act=rjext][data-v=sport]'); return '#rzSheet'; } },
  { n: 'maqsad-karta', st: () => planState({ eat: 1760, tdee: 2620 }), act: async () => '#rjCard' },
  { n: 'maqsad-nazorat-orqada', st: () => planState({ eat: 1760, tdee: 2620, miss: [16, 17, 18, 22, 23], missEat: 3800 }), act: async (p) => { await click(p, '#rjCard [data-act=rjnzopen]'); await p.fill('#rjNzW', '88,2'); await click(p, '[data-act=rjnzgo]'); await click(p, '[data-act=rjans][data-v=unutdim]'); return '#rzSheet'; } },
  { n: 'maqsad-nazorat-faollik', st: () => planState({ eat: 1760, tdee: 2150 }), act: async (p) => { await click(p, '#rjCard [data-act=rjnzopen]'); await p.fill('#rjNzW', '88,6'); await click(p, '[data-act=rjnzgo]'); return '#rzSheet'; } },
  { n: 'maqsad-yolim', gap: YB, ls: YLS, st: () => planState({ eat: 2000, tdee: 2620, cp: [{ d: D.addDays(T0, -7), w: 88.8, exp: 88.5, t: 88.7, st: 'rejada', k: 1756 }] }), act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); return '#taYl'; } },
  /* v118: «Мой путь» maqsadsiz — markazda bitta «Aniq maqsad» kartasi (+ haftalik maqsad qatori), ostida ixcham qator (2/4 tortish · seriya 31 · yutuqlar), byudjet; kartalar orasida bir xil bo'shliq */
  { n: 'yolim-maqsadsiz', gap: YB, ls: YLS, st: () => { const st = maqsadsiz(); st.profile.mq = { p: 5 }; return st; }, need: '#taYl #rjHero', act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); return '#taYl'; } },
  { n: 'oqibat-varaq', ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => { const st = boyNamuna(); st.prefs = Object.assign({}, st.prefs, { mslMode: 'qattiq' }); return st; }, act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await click(p, '[data-act=oqopen]'); return '#rzSheet'; } },          // v118: «Bu menga nima qiladi?» (bashorat, ikki ustun, shox, oqibat, maqsad)
  { n: 'oqibat-maqsad-tahrir', ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => boyNamuna(), act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await click(p, '[data-act=oqopen]'); await click(p, '[data-act=oqgoals]'); return '#rzSheet'; } },
  { n: 'oqibat-haftam-chiziq', ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => boyNamuna(), act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); return '#taHero'; } },
  { n: 'ta-batafsil', ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => boyNamuna(), act: async (p) => { await click(p, '[data-act=tab][data-v=history]'); await p.evaluate(() => { const m = document.querySelector('#rzMain'); if (m) m.scrollTop = m.scrollHeight; window.scrollTo(0, 1e6); }); return '#rzMain'; } },
  { n: 'ta-bugun', ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => boyNamuna(), scope: '#rzMain' },
  { n: 'ta-maslahat', ls: { kalki_yutuq: JSON.stringify({ stk3: 1, stk7: 1, stk14: 1, stk30: 1, q80: 1, prot5: 1 }) }, st: () => boyNamuna(), act: async (p) => { await click(p, '[data-act=tab][data-v=advice]'); return '#rzMain'; } },
];
/* matritsa: WebKit (Safari) — 4 kenglik; Chromium (Android WebView) — tanlab. z = matn kattalashtirish (tor kengliklarda ×1,3) */
const CFG = { webkit: [[320, ['uz', 'ru', 'cyr'], [1, 1.3]], [375, ['uz', 'ru', 'cyr'], [1, 1.3]], [390, ['uz', 'ru'], [1]], [430, ['uz', 'ru'], [1]]], chromium: [[320, ['uz', 'ru', 'cyr'], [1]], [320, ['ru'], [1.3]], [390, ['uz', 'ru'], [1]], [430, ['uz'], [1]]] };
const CFG_TEZ = { chromium: [[320, ['uz', 'ru'], [1, 1.3]], [375, ['uz', 'ru'], [1, 1.3]], [390, ['uz', 'ru'], [1]]] };
const GURUH = guruhla(process.env.SIG_N ? SC.filter((s) => new RegExp(process.env.SIG_N).test(s.n)) : SC);          // SIG_N=<regex> — faqat shu senariylar (qo'lda tekshirish)
          // v116: bir xil boshlang'ich holat — bitta sahifa yuklashi (sigmaslik-guruh.mjs)
const units = []; for (const eng of TEZ ? ['chromium'] : ['chromium', 'webkit']) for (const g of GURUH) for (const [w, langs, zs] of (TEZ ? CFG_TEZ : CFG)[eng]) for (const lang of langs) for (const z of zs) { const scs = g.scs.filter((sc) => !sc.w || sc.w.includes(w)); if (scs.length) units.push({ eng, w, lang, z, scs }); }
const { srv, BASE } = await server(); const B = await brauzerlar(); if (!B.webkit && !TEZ) console.log('OGOHLANTIRISH: WebKit ishga tushmadi — faqat Chromium (' + (B.wkXato || '') + ')');
/* 0. kalibrlash: tekshiruv o'zi buzilgan maketni TOPA OLISHI shart (v92 xatosi: ::after matni «Жиры · выше нормы» qo'shni ustunga chiqqan, eski tekshiruv ko'rmagan) */
{ const p = await open(B.chromium, BASE, { w: 320, lang: 'ru', st: seed({}), reduced: true, settle: 200 });
  const r = await p.evaluate((chk) => { document.getElementById('rzMain').insertAdjacentHTML('afterbegin', '<style>.xb-r{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;font-size:13px}.xb-r span{white-space:nowrap}.xb-r span::after{content:" · " attr(data-st)}</style><div id="xb" class="xb-r"><span data-st="мало">Белки</span><span data-st="выше нормы">Жиры</span><span data-st="мало">Углеводы</span></div><div id="xb2" style="position:relative;height:40px"><button style="position:absolute;left:0;top:0;width:120px;height:30px">Введите шаги</button><b style="position:absolute;left:20px;top:8px">0 / 8 000</b></div>');
    return (0, eval)('(' + chk + ')')('#xb'); }, CHECK.toString()); const r2 = await p.evaluate((chk) => (0, eval)('(' + chk + ')')('#xb2'), CHECK.toString());
  assert.ok(r.bad.length + r.clip.length + r.esc.length > 0, "kalibrlash: ::after matnining qo'shni ustunga chiqishi topilmadi — tekshiruv ko'r"); assert.ok(r2.bad.length > 0, "kalibrlash: ustma-ust tushgan tugma + matn topilmadi"); await p.context().close(); }
{ const p = await open(B.chromium, BASE, { w: 390, lang: 'ru', st: seed({}), reduced: true, settle: 200 });
  const r3 = await p.evaluate((chk) => { document.getElementById('rzMain').insertAdjacentHTML('afterbegin', '<div id="xc" style="height:22px;overflow:hidden;width:150px;font-size:16px"><span>Добавить тренировку сегодня вечером</span></div><div id="xd" style="position:relative;height:90px"><button style="display:block;width:100%;height:40px;position:sticky;bottom:0">Введите шаги</button><button id="xe" style="position:absolute;top:10px;left:0;width:60px;height:30px">0 минут</button></div>'); return [(0, eval)('(' + chk + ')')('#xc'), (0, eval)('(' + chk + ')')('#xd')]; }, CHECK.toString());
  assert.ok(r3[0].cut.length > 0, 'kalibrlash: ota overflow:hidden kesgan matn topilmadi'); assert.ok(r3[1].blk.length > 0, 'kalibrlash: ustma-ust tugmalar (blk) topilmadi'); await p.context().close(); }
{ const p = await open(B.chromium, BASE, { w: 390, lang: 'ru', st: seed({}), reduced: true, settle: 200 });          // kalibrlash: bo'shliq tekshiruvi tegib turgan va har xil oraliqli kartalarni topadi
  const r4 = await p.evaluate(([fn, min]) => { document.getElementById('rzMain').insertAdjacentHTML('afterbegin', '<div id="xg"><div style="height:30px"></div><div style="height:30px"></div></div><div id="xh" style="display:flex;flex-direction:column"><div style="height:30px;margin-bottom:12px"></div><div style="height:30px;margin-bottom:24px"></div><div style="height:30px"></div></div><div id="xi" style="display:flex;flex-direction:column;gap:12px"><div style="height:30px"></div><div style="height:30px"></div><div style="height:30px"></div></div>'); const f = (0, eval)('(' + fn + ')'); return [f('#xg > *', min), f('#xh > *', min), f('#xi > *', min)]; }, [GAP.toString(), GAP_MIN]);
  assert.ok(r4[0].length && /tegib/.test(r4[0][0]), 'kalibrlash: tegib turgan kartalar topilmadi'); assert.ok(r4[1].length && /bir xil/.test(r4[1][0]), 'kalibrlash: har xil oraliq topilmadi'); assert.deepEqual(r4[2], [], 'kalibrlash: to\'g\'ri oraliq xato deb topildi'); await p.context().close(); }
{ const p = await open(B.chromium, BASE, { w: 390, lang: 'ru', st: seed({}), reduced: true, settle: 200 });          // kalibrlash: v117 dagi «80» (34 px yulduz, 13 px shrift) — chiqib ketgan deb topiladi
  const r5 = await p.evaluate((fn) => { document.getElementById('rzMain').insertAdjacentHTML('afterbegin', '<span class="yt-b yt-s on" style="width:34px;height:34px;font-size:13px"><svg viewBox="0 0 48 48"><path d="M24 3l5.6 12.7 13.8 1.3-10.4 9.2 3.1 13.6L24 32.6l-12.1 7.2 3.1-13.6L4.6 17l13.8-1.3z"/></svg><b style="font-size:13px;line-height:normal">80</b></span>'); return (0, eval)('(' + fn + ')')(); }, BADGE.toString());
  assert.ok(r5.some((x) => /«80»/.test(x)), 'kalibrlash: yulduzdan chiqqan «80» topilmadi'); await p.context().close(); }
const fails = []; let n = 0;
const [BI, BN] = String(process.env.TEST_BOLAK || '1/1').split('/').map(Number);          // runner (bolak: 3) — birliklarning har BN-chisi shu jarayonga: kritik yo'l qisqaradi, CPU o'zgarmaydi
await pool(units.filter((u) => B[u.eng]).filter((_, k) => k % BN === BI - 1), 4, (u) => birlik(B[u.eng], BASE, u, async (sc, p) => {          // attempt: tekshiradi, hech narsa yozmaydi
  const j = { eng: u.eng, w: u.w, lang: u.lang, z: u.z }, pre = [j.eng, sc.n, j.w, j.lang]; const res = { fail: null, lines: [], broke: false, shot: null };
  try {
    let scope = sc.scope;
    if (sc.act) scope = await sc.act(p); if (sc.need) { await p.waitForTimeout(900); if (!(await p.locator(sc.need).count())) { res.fail = true; res.lines.push([...pre, 'z' + j.z, 'kutilgan karta yo\'q: ' + sc.need].join(' ')); return res; } }
    const r = await p.evaluate(CHECK, scope); const t = r.err || nat(r); res.n = 1;
    if (t) { res.fail = true; res.lines.push([...pre, 'z' + j.z, t.slice(0, 260)].join(' ')); res.shot = true; }
    if (sc.gap || sc.badge) { const bq = await p.evaluate(BADGE); if (bq.length) { res.fail = true; res.lines.push([...pre, 'z' + j.z, 'nishon: ' + bq.slice(0, 3).join(' | ')].join(' ')); res.shot = true; } }
    if (sc.gap) { const g = await p.evaluate(([fn, sel, min]) => (0, eval)('(' + fn + ')')(sel, min), [GAP.toString(), sc.gap, GAP_MIN]); if (g.length) { res.fail = true; res.lines.push([...pre, 'z' + j.z, 'bo\'shliq: ' + g.slice(0, 3).join(' | ')].join(' ')); res.shot = true; } }
    if (p.errs.length) { res.fail = true; res.lines.push([...pre, 'JS xato: ' + p.errs[0].slice(0, 120)].join(' ')); }
    if (res.shot && OUT) { fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: path.join(OUT, ['xato', j.eng, sc.n, j.w, j.lang, 'z' + j.z].join('-').replace(/[^\w.-]/g, '_') + '.png'), fullPage: false }).catch(() => {}); }
  } catch (e) { res.fail = true; res.broke = true; res.lines.push([...pre, 'z' + j.z, 'ISTISNO ' + String(e.message).split('\n')[0].slice(0, 160)].join(' ')); }
  return res;
}, (sc, r) => { if (r.n) n += r.n; r.lines.forEach((l) => fails.push(l)); }));
await B.chromium.close(); if (B.webkit) await B.webkit.close(); srv.close();
if (fails.length) { console.log(fails.sort().join('\n')); assert.fail(fails.length + ' ta sig\'maslik / ustma-ust tushish (' + n + ' tekshirildi)'); }
console.log('OK   sig\'dirish: ' + n + ' kombinatsiya (' + (TEZ ? 'Chromium' : 'Chromium + ' + (B.webkit ? 'WebKit' : 'WebKit YO\'Q')) + ') — kesishish, chiqish, kesilish, gorizontal aylanish yo\'q');

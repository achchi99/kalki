// sigmaslik: bir xil boshlang'ich holatdagi senariylar BITTA sahifa yuklashida ketma-ket tekshiriladi (v116, tezlik).
// Sahifa yuklash — testning asosiy narxi (WebKit ~2–3 CPU-s, Chromium ~1,2): 49 senariy → 20 ta turli holat → yuklash ~2,5 baravar kam.
// Xavfsizlik: har senariydan keyin interfeys boshlang'ich holatga qaytariladi (oyna yopiladi, «Bugun», tepaga) va #rzMain/pastki panel/oyna belgisi
// YANGI yuklangan sahifa bilan solishtiriladi — farq bo'lsa (yoki senariy `mut` — saqlanadigan holatni o'zgartiradigan bo'lsa) sahifa qayta yuklanadi.
// Shuning uchun natija «har senariy o'z sahifasida» bilan bir xil; qamrov (holat × kenglik × til × shrift × ekran) o'zgarmaydi.
import { open } from './sigmaslik-yadro.mjs';

const strip = (s) => { const c = JSON.parse(JSON.stringify(s)); delete c.created; if (c.prefs) { delete c.prefs.h_backup; delete c.prefs.h_hafta; delete c.prefs.h_tahlil; } return c; };          // Date.now() ga bog'liq maydonlar
export const holatKaliti = (sc) => JSON.stringify([strip(sc.st()), sc.hour == null ? 14 : sc.hour, sc.ls || null, sc.q || null]);

/* senariylarni guruhlash: [{ key, scs:[...] }] — guruh ichida avval act'siz (sahifa toza), keyin act'li (ro'yxat tartibida), saqlanadigan holatni o'zgartirganlar (mut) oxirida */
export function guruhla(SC) {
  const G = new Map(); for (const sc of SC) { const k = holatKaliti(sc); if (!G.has(k)) G.set(k, []); G.get(k).push(sc); }
  return [...G.entries()].map(([key, scs]) => ({ key, scs: scs.map((s, i) => [s, i]).sort((a, b) => (a[0].mut ? 1 : 0) - (b[0].mut ? 1 : 0) || (a[0].act ? 1 : 0) - (b[0].act ? 1 : 0) || a[1] - b[1]).map((x) => x[0]) }));
}

/* sahifa belgisi: yangi yuklangan bilan bir xil bo'lishi shart */
const BELGI = () => { const m = document.getElementById('rzMain'), nav = document.querySelector('.rz-nav'), on = nav ? [...nav.querySelectorAll('.on, [aria-current], [aria-selected=true]')].map((e) => e.getAttribute('data-v')).join(',') : '';
  return [document.body.className, document.documentElement.className, on, !!document.getElementById('rzSheet') && document.getElementById('rzSheet').children.length, m ? m.scrollTop : 0, m ? m.innerHTML.replace(/\s+/g, ' ') : ''].join('§'); };
export const belgi = (p) => p.evaluate(BELGI);

/* boshlang'ich holatga qaytarish (saqlanadigan holatga tegmaydi): oyna yopiladi, «Bugun» bo'limi, bugungi kun, tepaga */
export async function qaytar(p) {
  for (let i = 0; i < 2; i++) { await p.evaluate(() => { const x = document.querySelector('#rzSheet [data-act=sheetclose], #rzSheet .rz-x'); if (x) x.click(); }); await p.keyboard.press('Escape').catch(() => {}); await p.waitForTimeout(220); }
  await p.evaluate(() => { const t = document.querySelector('[data-act=tab][data-v=today]'); if (t) t.click(); }); await p.waitForTimeout(200);
  await p.evaluate(() => { const b = document.querySelector('.wk-back, [data-act=wkback], [data-act=daytoday]'); if (b) b.click(); }); await p.waitForTimeout(200);
  await p.evaluate(() => { const m = document.getElementById('rzMain'); if (m) m.scrollTop = 0; window.scrollTo(0, 0); }); await p.waitForTimeout(250);
}

/* bitta birlik: (dvijok, kenglik, til, shrift) × bitta holat guruhi.
   attempt(sc, p) → { fail: matn|null } — tekshiruv natijasi (hech narsa yozmaydi); report(sc, natija) — yakuniy natija.
   QAYTA ISHLATILGAN sahifada xato chiqsa (yoki sahifa buzilsa) — o'sha senariy YANGI sahifada qayta tekshiriladi: yakuniy hukm faqat toza sahifadan. */
export async function birlik(b, BASE, u, attempt, report) {
  const first = u.scs[0]; let p = null, toza = null, qayta = false, ishlatilgan = false;
  const yangi = async () => { if (p) await p.context().close().catch(() => {}); p = await open(b, BASE, { w: u.w, lang: u.lang, st: first.st(), hour: first.hour, zoom: u.z, reduced: true, settle: 300, scheme: u.w % 2 ? 'light' : 'dark', ls: first.ls, q: first.q }); toza = await belgi(p); qayta = false; ishlatilgan = false; return p; };
  try {
    await yangi();
    for (let i = 0; i < u.scs.length; i++) {
      const sc = u.scs[i];
      if (i > 0) { await qaytar(p).catch(() => { qayta = true; }); if (qayta || (await belgi(p).catch(() => null)) !== toza) await yangi(); else p.errs.length = 0; }          // qayta ishlatilgan sahifada oldingi senariyning JS xatolari yuvib tashlanadi
      let r = await attempt(sc, p); const buzilgan = !!(r.fail || r.broke);
      if (buzilgan && ishlatilgan) { await yangi(); r = await attempt(sc, p); }          // yakuniy hukm — faqat YANGI sahifadan
      report(sc, r);
      ishlatilgan = true; qayta = !!sc.mut || !!(r.fail || r.broke);
    }
  } finally { if (p) await p.context().close().catch(() => {}); }
}

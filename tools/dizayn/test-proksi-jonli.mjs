// KalkiFood proksisi — JONLI tekshiruv (kalki.uz yoki preview): kalki.uz/kalkifit alohida «kalkifit» Pages loyihasidan proksi orqali keladi, origin o'zgarmagan.
//   BASE=https://kalki.uz node tools/dizayn/test-proksi-jonli.mjs            (production; ma'lumot yozmaydi, statistika so'rovlari to'xtatiladi)
//   BASE=https://ajratish.kalki-10y.pages.dev DEV_LOGIN=1 node tools/dizayn/test-proksi-jonli.mjs   (preview: + dev kod bilan akkaunt sessiyasi)
//   DVIGATEL=chromium (faqat bittasi) — standart: chromium + webkit.
// Tekshiradi: 1) HTTP — sahifalar/aktivlar/SW/eski yo'llar/API proksidan (x-kalkifit), akkaunt va sayt — kalki.uz'ning o'zi;
// 2) brauzer (Chromium + WebKit × UZ/RU): avvaldan bor localStorage ma'lumoti bilan ochiladi — joyida; KalkiFood SW scope /kalkifit, keyingi ochilishda boshqaradi,
//    kesh kalkifit-static-<versiya> = serverdagi SW versiyasi; oflayn — ilova ochiladi, ma'lumot joyida; sayt SW'si (/) KalkiFood'ni keshlamaydi;
// 3) kaloriya kalkulyatoridan KalkiFood'ga uzatish (localStorage kalki_fit_import — bir origin); 4) DEV_LOGIN: akkaunt sessiyasi KalkiFood sahifasidan ko'rinadi.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { chromium, webkit } from 'playwright'; import { createRequire } from 'node:module'; import { track } from '../test-cleanup.cjs'; import { wkEnv } from './wk-env.mjs';
const BASE = (process.env.BASE || 'https://kalki.uz').replace(/\/$/, ''), DEV = process.env.DEV_LOGIN === '1';
const ENG = (process.env.DVIGATEL || 'chromium,webkit').split(',');
let bad = 0; const T = (ok, name, info) => { console.log((ok ? 'OK   ' : 'XATO ') + name + (ok || info == null ? '' : ' — ' + String(info).slice(0, 200))); if (!ok) bad++; };
const get = async (p, o = {}) => { const r = await fetch(BASE + p, Object.assign({ redirect: 'manual', headers: { 'User-Agent': 'kalki-proksi-tekshiruv' } }, o)); const t = /json|text|javascript|html/.test(r.headers.get('content-type') || '') ? await r.text() : ''; return { s: r.status, h: r.headers, t }; };
const KF = (r) => r.h.get('x-kalkifit') === '1';

/* ---- 1. HTTP ---- */
{
  let r = await get('/kalkifit'); T(r.s === 200 && KF(r) && /kalkifit-sozlama\.js/.test(r.t), '/kalkifit — 200, KalkiFood loyihasidan (x-kalkifit)', r.s + ' ' + KF(r));
  r = await get('/ru/kalkifit'); T(r.s === 200 && KF(r) && /<html[^>]+lang="ru"/.test(r.t), '/ru/kalkifit — 200, RU', r.s);
  const sw = await get('/kalkifit-sw.js'); const swv = (/SW_VERSION\s*=\s*'([0-9a-f]+)'/.exec(sw.t) || [])[1];
  T(sw.s === 200 && KF(sw) && /javascript/.test(sw.h.get('content-type') || '') && !!swv, '/kalkifit-sw.js — 200, JS, versiya ' + swv, sw.s);
  globalThis.SWV = swv;
  for (const p of ['/kalkifit/assets/kalkifit-app.js', '/kalkifit/assets/css/kalkifit.css', '/kalkifit/assets/fonts/manrope-latin.woff2', '/kalkifit/data/ovqatlar.json', '/kalkifit.webmanifest', '/ilova/versiya.json']) {
    r = await get(p); T(r.s === 200 && KF(r), p + ' — 200 (proksi)', r.s + ' ' + KF(r)); }
  r = await get('/assets/kalkifit-app.js'); T(r.s === 200 && KF(r), 'eski yo\'l /assets/kalkifit-app.js — 200 (eski keshdagi sahifa uchun)', r.s);
  r = await get('/ilova'); T((r.s === 200 || r.s === 301 || r.s === 302 || r.s === 308) && KF(r), '/ilova — KalkiFood loyihasidan', r.s);
  r = await get('/api/push/kalit'); T(r.s === 200 && KF(r) && /"yoqilgan"/.test(r.t), '/api/push/kalit — KalkiFood API (proksi)', r.s + ' ' + r.t.slice(0, 80));
  r = await get('/api/akkaunt/sessiya', { headers: { Origin: BASE } });
  T(r.s === 200 && !KF(r) && /"yoqilgan"/.test(r.t), '/api/akkaunt/sessiya — kalki.uz\'ning o\'zi (proksisiz, umumiy akkaunt)', r.s + ' ' + KF(r));
  r = await get('/'); T(r.s === 200 && !KF(r), 'bosh sahifa — kalki.uz (proksisiz)', r.s);
  r = await get('/sw.js'); T(r.s === 200 && !KF(r) && !/'\/kalkifit\/assets\//.test(r.t) && /kalkifit-/.test(r.t), 'sayt sw.js — KalkiFood fayllarini precache qilmaydi, kalkifit-* keshlariga tegmaydi', r.s);
  r = await get('/kaloriya-kalkulyator'); T(r.s === 200 && !KF(r) && /btnKalkiFit/.test(r.t), 'kaloriya kalkulyatori — kalki.uz, KalkiFood tugmasi bor', r.s);
}

/* ---- 4 (tayyorlov). DEV_LOGIN: dev kod bilan sessiya cookie (faqat preview: AKKAUNT_DEV) ---- */
let cookie = null;
if (DEV) {
  const pw = fs.readFileSync(path.join(os.homedir(), '.kalkifit-admin-pass'), 'utf8').trim(), email = 'proksi-sinov@kalki.uz';
  const H = { 'Content-Type': 'application/json', Origin: BASE };
  let r = await get('/api/akkaunt/kod', { method: 'POST', headers: H, body: JSON.stringify({ email }) }); T(r.s === 200 && /"dev":true/.test(r.t), 'DEV: kod so\'raldi (preview, dev rejim)', r.s + ' ' + r.t.slice(0, 80));
  r = await get('/api/akkaunt/dev-kod?email=' + encodeURIComponent(email), { headers: { 'X-Admin-Password': pw, Origin: BASE } }); const kod = (/"kod":"?(\d{6})/.exec(r.t) || [])[1];
  r = await get('/api/akkaunt/kirish', { method: 'POST', headers: H, body: JSON.stringify({ email, kod }) }); const sc = r.h.get('set-cookie') || '';
  const m = /(__Host-[^=]+|kalki_s[^=]*)=([^;]+)/.exec(sc); T(r.s === 200 && !!m, 'DEV: kirish — sessiya cookie olindi', r.s);
  if (m) cookie = { name: m[1], value: m[2] };
}

/* ---- 2. brauzer ---- */
const D = new Date(), TODAY = D.getFullYear() + '-' + String(D.getMonth() + 1).padStart(2, '0') + '-' + String(D.getDate()).padStart(2, '0');
const KFR = createRequire(import.meta.url)('../kalkifit-repo.cjs'); const S = createRequire(import.meta.url)(KFR.kf('kalkifit/assets/kalkifit-core.js'));          /* namunaviy holat — KalkiFood yadrosi bilan */
const ST = (() => { const st = S.emptyState(); st.setup = true; st.created = Date.now() - 30 * 864e5; st.prefs = { fc: { done: 1 }, tipsDone: true, jokes: false }; st.profile = { sex: 'm', age: 34, height: 178, weight: 80, act: 3, goal: 'keep' }; S.addWeight(st, TODAY, 80); S.addFood(st, TODAY, { fid: 'osh', meal: 'l', unit: 'g100', qty: 100, g: 100, kcal: 180, p: 5, f: 8, c: 22, ts: 1 }); return st; })();
const BLOK = /googlesyndication|googletagmanager|google-analytics|yandex|\/api\/(stat|qidiruv|kalkifit-stat)\b/;
const host = new URL(BASE).hostname;
for (const en of ENG) {
  const b = track(en === 'webkit' ? await webkit.launch({ env: wkEnv() }) : await chromium.launch());
  try {
    for (const L of ['uz', 'ru']) {
      const tag = en + '/' + L, sahifa = L === 'ru' ? '/ru/kalkifit' : '/kalkifit';
      const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: L === 'ru' ? 'ru-RU' : 'uz-UZ' });
      await c.route(BLOK, (r) => r.abort());
      if (cookie) await c.addCookies([{ name: cookie.name, value: cookie.value, domain: host, path: '/', secure: true, httpOnly: true, sameSite: 'Lax' }]);
      await c.addInitScript(([st, l]) => { try { if (!localStorage.getItem('kalki_fit')) { localStorage.setItem('kalki_fit', st); localStorage.setItem('kalki_lang', l); localStorage.setItem('kalki_intro_v2', '1'); localStorage.setItem('kalki_no_fc', '1'); localStorage.setItem('kalki_news_kalkifit', '{"shown":999,"read":999}'); } } catch (e) {} }, [JSON.stringify(ST), L]);
      const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 140)));
      await p.goto(BASE + '/', { waitUntil: 'load' }); await p.waitForTimeout(1500);          // sayt (ildiz SW) — odatdagi foydalanuvchi kabi
      await p.goto(BASE + sahifa, { waitUntil: 'load' });
      const ren = await p.waitForFunction(() => { const a = document.getElementById('rzApp'); return a && a.children.length > 0; }, null, { timeout: 30000 }).then(() => true, () => false);
      const dat = () => p.evaluate((d) => { const j = JSON.parse(localStorage.getItem('kalki_fit') || '{}'); return !!(j.profile && j.profile.weight === 80 && j.days && j.days[d] && (j.days[d].food || []).some((f) => f.fid === 'osh')); }, TODAY);
      T(ren && await dat(), tag + ': ilova ochildi, avvalgi ma\'lumot (profil, bugungi ovqat) joyida');
      T((await p.evaluate(() => document.documentElement.lang)) === (L === 'ru' ? 'ru' : 'uz') || L === 'uz', tag + ': til ' + L);
      const hasSW = await p.evaluate(() => 'serviceWorker' in navigator);
      if (!hasSW) { console.log('     ' + tag + ': bu dvigatelda service worker yo\'q (Playwright WebKit) — SW/oflayn bandlari o\'tkazildi'); }
      else {
        const reg = await p.evaluate(async (s) => { for (let i = 0; i < 100; i++) { const r = await navigator.serviceWorker.getRegistration(s); if (r && new URL(r.scope).pathname === s && r.active && /\/kalkifit-sw\.js$/.test(r.active.scriptURL)) return true; await new Promise((o) => setTimeout(o, 300)); } return false; }, sahifa);          // waitForFunction async predikatni kutmaydi
        T(reg, tag + ': KalkiFood SW — /kalkifit-sw.js, scope ' + sahifa + ', faol');
        const root = await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration('/'); return r ? new URL(r.scope).pathname + ' ' + (r.active || r.waiting || r.installing || {}).scriptURL : ''; });
        T(/^\/ .*\/sw\.js$/.test(root), tag + ': sayt SW (/) alohida turadi', root);
        await p.reload({ waitUntil: 'load' });
        const ctl = await p.waitForFunction(() => navigator.serviceWorker.controller && navigator.serviceWorker.controller.scriptURL, null, { timeout: 15000 }).then((h) => h.jsonValue(), () => '');
        T(/\/kalkifit-sw\.js$/.test(ctl), tag + ': qayta ochilganda sahifani KalkiFood SW boshqaradi', ctl);
        await p.evaluate(async (v) => { for (let i = 0; i < 60; i++) { if ((await caches.keys()).includes('kalkifit-static-' + v)) return; await new Promise((o) => setTimeout(o, 500)); } }, globalThis.SWV);
        const ks = await p.evaluate(() => caches.keys());
        const swv = ks.find((k) => /^kalkifit-static-/.test(k)); T(ks.includes('kalkifit-static-' + globalThis.SWV), tag + ': kesh versiyasi = serverdagi SW versiyasi (yangilanish yetib keldi)', swv);
        await p.waitForTimeout(2500);          // precache tugashi
        await c.setOffline(true);
        await p.reload({ waitUntil: 'load' }).catch(() => {});
        const off = await p.waitForFunction(() => { const a = document.getElementById('rzApp'); return a && a.children.length > 0; }, null, { timeout: 20000 }).then(() => true, () => false);
        T(off && await dat(), tag + ': oflayn — ilova ochiladi, ma\'lumot joyida');
        await c.setOffline(false);
      }
      if (cookie) { const s = await p.evaluate(async () => (await (await fetch('/api/akkaunt/sessiya', { credentials: 'same-origin' })).json())); T(s.kirgan === true, tag + ': akkaunt sessiyasi KalkiFood sahifasidan ko\'rinadi (cookie bir origin)', JSON.stringify(s).slice(0, 100)); }
      T(errs.length === 0, tag + ': sahifa xatosiz', errs.join(' | '));
      await c.close();
    }
    /* ---- 3. kalkulyator → KalkiFood ---- */
    { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.route(BLOK, (r) => r.abort());
      await c.addInitScript(() => { try { if (!sessionStorage.getItem('__t')) { sessionStorage.setItem('__t', '1'); localStorage.setItem('kalki_intro_v2', '1'); localStorage.setItem('kalki_lang', 'uz'); } } catch (e) {} });          // til/tanishtiruv ekranlarisiz — uzatilgan ma'lumot ko'rinadigan qadamga
      const p = await c.newPage(); await p.goto(BASE + '/kaloriya-kalkulyator', { waitUntil: 'load' });
      await p.fill('#weight', '75'); await p.click('#calcBtn'); await p.waitForSelector('#kfBlok:not([hidden]) #btnKalkiFit', { timeout: 15000 });
      await Promise.all([p.waitForURL(/\/kalkifit\?utm_source=sayt-kaloriya#boshlash$/, { timeout: 30000 }), p.click('#btnKalkiFit')]);
      const ob = await p.waitForSelector('#obImp', { timeout: 30000 }).then(() => true, () => false);
      const txt = ob ? await p.locator('#obImp').innerText() : ''; const imp = await p.evaluate(() => localStorage.getItem('kalki_fit_import'));
      T(ob && /Kalkulyatordagi ma'lumotlaringiz olindi/.test(txt) && imp === null, en + ': kalkulyator → KalkiFood — ma\'lumot uzatildi (bir origin localStorage), tanishtiruvda «olindi», import bir marta o\'qildi', txt.slice(0, 80) + ' / ' + imp);
      await c.close(); }
  } finally { await b.close(); }
}
console.log(bad ? '\nYIQILDI: ' + bad + ' ta' : '\nHAMMASI OK — ' + BASE);
process.exit(bad ? 1 : 0);

// ЎЗ (kirill) almashtirgich — 2026-12 (GSC: ?lang=cyr «canonical variant» 77 ta, /cyr/ «переадресация»): ЎЗ ham UZ/RU kabi <button>,
// tanlov localStorage'da, URL O'ZGARMAYDI (?lang= qo'shilmaydi). Tekshiriladi: (1) statik HTML va JS'dan keyingi DOM'da ?lang= va /cyr/ havolasi yo'q (UZ, RU, ЎЗ);
// (2) /kredit-kalkulyator → ЎЗ: manzil o'sha, matn kirillda; → UZ: lotinga qaytadi; (3) /ru/… → ЎЗ: lotin juftiga, parametrsiz; ЎЗ → RU: /ru/…;
// (4) eski ?lang=cyr havolasi hali ishlaydi (orqaga moslik); (5) ЎЗ rejimida 320/390 px toshmaydi, konsol xatosi yo'q.   node tools/dizayn/test-cyr.mjs
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
import { track } from '../test-cleanup.cjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const MT = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index'; const f = [path.join(ROOT, p), path.join(ROOT, p + '.html')].find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
  if (!f) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MT[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((o) => srv.listen(0, o)); const BASE = 'http://localhost:' + srv.address().port; const b = track(await chromium.launch());
let bad = 0; const T = (ok, name, extra) => { console.log((ok ? 'OK   ' : 'FAIL ') + name + (ok || !extra ? '' : ' — ' + extra)); if (!ok) bad++; };
const CYR = /[Ѐ-ӿ]/, LAT_H1 = /[a-z]/i;
async function page(w = 390, st) {
  const c = await b.newContext({ viewport: { width: w, height: 800 }, serviceWorkers: 'block', isMobile: w < 500 });
  if (st) await c.addInitScript((v) => { try { if (!sessionStorage.getItem('__t')) { sessionStorage.setItem('__t', '1'); localStorage.setItem('kalki_lang', v); } } catch (e) {} }, st);
  const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(String(e).slice(0, 120)));
  await p.route(/googlesyndication|googletagmanager|google-analytics|fonts\.g|yandex/, (r) => r.abort()); return p;
}
const links = (p) => p.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')).filter((h) => /[?&]lang=|(^|\/\/kalki\.uz)\/cyr(\/|$)/.test(h)));
const st = (p) => p.evaluate(() => ({ url: location.pathname + location.search, cyr: document.documentElement.getAttribute('data-script') === 'cyr', h1: (document.querySelector('h1') || {}).textContent || '', sw: document.documentElement.scrollWidth, iw: innerWidth }));
const settle = (p) => p.waitForFunction(() => document.documentElement.hasAttribute('data-lang-ready'), null, { timeout: 15000 }).then(() => p.waitForTimeout(500));
try {
  /* 1. statik HTML: ЎЗ — <button>, ?lang= va /cyr/ havolasi yo'q */
  const files = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html') && !/^(yandex|404)/.test(f)).concat(fs.readdirSync(path.join(ROOT, 'ru')).filter((f) => f.endsWith('.html')).map((f) => 'ru/' + f));
  const st1 = files.filter((f) => { const h = fs.readFileSync(path.join(ROOT, f), 'utf8'); return /<a id="langCyr"/.test(h) || (/id="langCyr"/.test(h) && !/<button type="button" id="langCyr"/.test(h)); });
  T(st1.length === 0 && !fs.existsSync(path.join(ROOT, 'cyr')), files.length + ' sahifa: ЎЗ — <button> (havola emas), cyr/ papkasi yo\'q', st1.slice(0, 4).join(', '));
  /* 2. UZ → ЎЗ → UZ: manzil o'zgarmaydi */
  { const p = await page(390); await p.goto(BASE + '/kredit-kalkulyator', { waitUntil: 'networkidle' }); await settle(p);
    T((await links(p)).length === 0, 'UZ (JS\'dan keyin): ?lang= / /cyr/ havolasi yo\'q', (await links(p)).slice(0, 3).join(' '));
    await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle' }), p.click('#langCyr')]); await settle(p); let s = await st(p);
    T(s.url === '/kredit-kalkulyator' && s.cyr && CYR.test(s.h1), 'UZ → ЎЗ: manzil o\'sha (' + s.url + '), matn kirillda: ' + s.h1.slice(0, 40), JSON.stringify(s));
    T((await links(p)).length === 0, 'ЎЗ (JS\'dan keyin): ?lang= / /cyr/ havolasi yo\'q', (await links(p)).slice(0, 3).join(' '));
    T(s.sw <= s.iw + 1 && !p.errs.length, 'ЎЗ 390 px: toshmaydi, JS xatosi yo\'q', JSON.stringify({ sw: s.sw, iw: s.iw, e: p.errs[0] }));
    await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle' }), p.click('#langUz')]); await settle(p); s = await st(p);
    T(s.url === '/kredit-kalkulyator' && !s.cyr && !CYR.test(s.h1) && LAT_H1.test(s.h1), 'ЎЗ → UZ: manzil o\'sha, matn lotinda', JSON.stringify(s));
    await p.context().close(); }
  /* 3. RU → ЎЗ (lotin juftiga, parametrsiz) → RU */
  { const p = await page(390); await p.goto(BASE + '/ru/ijara-shartnomasi-namunasi', { waitUntil: 'networkidle' }); await settle(p);
    T((await links(p)).length === 0, 'RU (JS\'dan keyin): ?lang= / /cyr/ havolasi yo\'q', (await links(p)).slice(0, 3).join(' '));
    await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle' }), p.click('#langCyr')]); await settle(p); let s = await st(p);
    T(s.url === '/ijara-shartnomasi-namunasi' && s.cyr && CYR.test(s.h1), 'RU → ЎЗ: /ijara-shartnomasi-namunasi (parametrsiz), kirill', JSON.stringify(s));
    await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle' }), p.click('#langRu')]); await settle(p); s = await st(p);
    T(s.url === '/ru/ijara-shartnomasi-namunasi' && !s.cyr, 'ЎЗ → RU: /ru/ijara-shartnomasi-namunasi', JSON.stringify(s));
    await p.context().close(); }
  /* 4. saqlangan ЎЗ: boshqa sahifa ham kirillda ochiladi; eski ?lang=cyr havolasi ishlaydi; 320 px */
  { const p = await page(320, 'cyr'); await p.goto(BASE + '/omonat-kalkulyator', { waitUntil: 'networkidle' }); await settle(p); let s = await st(p);
    T(s.cyr && CYR.test(s.h1) && s.sw <= s.iw + 1 && (await links(p)).length === 0, 'saqlangan ЎЗ: /omonat-kalkulyator kirillda, 320 px sig\'adi, ?lang= havolasi yo\'q', JSON.stringify(s));
    await p.context().close(); }
  { const p = await page(390); await p.goto(BASE + '/beton-kalkulyator?lang=cyr', { waitUntil: 'networkidle' }); await settle(p); const s = await st(p);
    T(s.cyr && CYR.test(s.h1) && !p.errs.length, 'eski /beton-kalkulyator?lang=cyr havolasi ishlaydi (orqaga moslik)', JSON.stringify(s)); await p.context().close(); }
} finally { await b.close(); srv.close(); }
console.log(bad ? bad + ' ta muammo' : 'cyr: hammasi joyida'); process.exit(bad ? 1 : 0);

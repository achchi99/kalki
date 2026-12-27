/* kalki.uz — ichki (sayt bo'lmagan) fayllarni tarqatmaslik.
 *
 * Cloudflare Pages repo ildizini to'liq tarqatadi (build papkasi yo'q), shuning uchun tools/, docs/,
 * CLAUDE.md, package*.json, fix.py ochiq turgan edi. Bu middleware ularga 404 qaytaradi.
 *
 * MUHIM: yangi ichki fayl/papka qo'shilsa, ikkala joyga: GIZLI (shu fayl) va _routes.json "include".
 * _routes.json middleware'ni FAQAT shu yo'llar va /api/* uchun ishga tushiradi — oddiy sahifalar
 * Functions kvotasiga tushmaydi. tools/verify-all.js (band 36) ikkalasi mosligini tekshiradi. */
const GIZLI = /^\/(tools|docs|functions|migrations)(\/|$)|^\/(CLAUDE\.md|package(-lock)?\.json|fix\.py|_routes\.json|eslint\.config\.cjs)$|^\/404(\.html)?$|^\/\.(?!well-known(\/|$))/i;   // nuqtali fayllar (.nvmrc, .gitignore...) ham yopiq; .well-known ochiq

/* Yopiq yo'llarga ham saytning o'z 404 sahifasi beriladi (ASSETS dan). /404.html Pages'da /404 ga
   yo'naltiriladi, shuning uchun 2 martagacha qo'lda kuzatamiz. Topilmasa oddiy matn. */
async function sahifa404(ctx, url) {
  try {
    let res = await ctx.env.ASSETS.fetch(new URL('/404.html', url));
    for (let i = 0; i < 2 && res.status >= 300 && res.status < 400; i++) {
      const loc = res.headers.get('Location');
      if (!loc) break;
      res = await ctx.env.ASSETS.fetch(new URL(loc, url));
    }
    const html = await res.text();
    if (html.indexOf('<title>Sahifa topilmadi') > -1) {
      return new Response(html, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' } });
    }
  } catch (e) { /* oddiy matnga tushamiz */ }
  return new Response('Not found', {
    status: 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' }
  });
}

/* ---------- KalkiFood proksisi (v134: KalkiFood alohida repo + alohida Pages loyihasi «kalkifit») ----------
   Foydalanuvchi manzili O'ZGARMAYDI: kalki.uz/kalkifit, /ru/kalkifit va KalkiFood ishlatadigan /api/... shu yerdan kalkifit loyihasiga uzatiladi.
   Origin bir xil qoladi → localStorage, IndexedDB, SW, o'rnatilgan PWA, push obunasi, Google login, APK — avvalgidek.
   Nega Pages Function (Worker route emas): kod bilan birga versiyalanadi va orqaga qaytarish = kalki loyihasining oldingi deploy'iga rollback
   (docs/kalkifit-ajratish.md); Worker route uchun zona huquqi ham kerak bo'lardi.
   Maqsad: env.KF_ORIGIN (production: https://kalkifit.pages.dev; preview: https://preview.kalkifit.pages.dev).
   Ishonch: x-kf-proksi = env.KF_PROKSI_KALIT (ikkala loyihada bir xil sir) — kalkifit funksiyalari faqat shunda x-kf-ip/x-kf-host ga ishonadi
   (Cloudflare ichki so'rovda CF-Connecting-IP ni o'zgartiradi: hamma foydalanuvchi bitta IP bo'lib qolmasin — limitlar). */
const KF_YOL = /^\/(ru\/)?kalkifit|^\/(admin|ilova)(\/|$)|^\/ru\/ilova\/?$/;
const KF_API = /^\/api\/(admin\/|hisob$|kalkifit(-[a-z]+)?$|ovoz$|push\/|qidiruv$|retsept$|shtrix$|stat$)/;
/* Eski (ajratishdan oldingi) KalkiFood fayl yo'llari: ochiq turgan eski sahifa yoki eski keshdagi HTML so'rasa — /kalkifit/... dan beriladi */
const KF_ESKI = /^\/assets\/(kalkifit-[^/]+|ovqat\/.+|splash\/.+|vendor\/.+|app-native\.js|app-(kit|backup|akkaunt|install|yangilik)\.js|cheklov-core\.js|css\/(ilova|kalkifit|appkit)\.css|fonts\/literata-latin\.woff2|hisob-kun\.js|icons\/kalkifit-(512|apple-180|maskable-512)\.png|num-slider\.js|og\/kalkifit\.png|orinbosar-core\.js|retsept-core\.js|stat-kun\.js|stat-pr\.js|uyda-core\.js|uyda-pp-core\.js|yeymiz-core\.js)$|^\/data\/.+/;

export function kfYol(p) { return KF_YOL.test(p) || KF_API.test(p) ? p : KF_ESKI.test(p) ? '/kalkifit' + p : null; }

async function kfProksi(ctx, url, yol) {
  const env = ctx.env, req = ctx.request;
  const base = String(env.KF_ORIGIN || 'https://kalkifit.pages.dev').replace(/\/+$/, '');
  const h = new Headers(req.headers);
  h.delete('host'); h.delete('cf-connecting-ip'); h.delete('x-forwarded-for'); h.delete('x-real-ip');
  for (const k of ['x-kf-proksi', 'x-kf-ip', 'x-kf-host']) h.delete(k);          // mijoz soxtalashtira olmasin
  if (env.KF_PROKSI_KALIT) {
    h.set('x-kf-proksi', env.KF_PROKSI_KALIT);
    h.set('x-kf-ip', req.headers.get('cf-connecting-ip') || '');
    h.set('x-kf-host', url.host);
  }
  const init = { method: req.method, headers: h, redirect: 'manual' };
  if (req.method !== 'GET' && req.method !== 'HEAD') init.body = req.body;
  let r;
  try { r = await fetch(base + yol + url.search, init); }
  catch (e) { return new Response('KalkiFood vaqtincha ochilmadi', { status: 502, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } }); }
  const out = new Headers(r.headers);
  const loc = out.get('Location');
  if (loc) { try { const l = new URL(loc, base); if (l.origin === new URL(base).origin) out.set('Location', l.pathname + l.search + l.hash); } catch (e) { /* o'zgarishsiz */ } }
  out.set('x-kalkifit', '1');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: out });
}

export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  if (GIZLI.test(url.pathname)) return sahifa404(ctx, url);
  const yol = kfYol(url.pathname);
  if (yol) {
    /* /data/* — sayt fayllari ham shu yerda: avval kalki'ning o'zi, topilmasa (eski KalkiFood fayli) — kalkifit loyihasidan */
    if (/^\/data\//.test(url.pathname)) { const r = await ctx.next(); if (r.status !== 404) return r; }
    return kfProksi(ctx, url, yol);
  }
  return ctx.next();
}

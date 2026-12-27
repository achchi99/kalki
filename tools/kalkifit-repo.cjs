/* KalkiFood repo'si (github.com/achchi99/kalkifit) — kalki.uz testlari/vositalari KalkiFood fayllarini shu yerdan oladi:
 *   - sayt testlari (kalkulyator → KalkiFood uzatish, taom sahifalari) KalkiFood sahifasini ochadi: test serveri proksini taqlid qiladi
 *     (kfFayl: /kalkifit*, /ru/kalkifit*, /ilova, /admin va eski /assets/kalkifit-*, /data/* yo'llari → KalkiFood repo'si);
 *   - taom sahifalari generatori (taom-sahifa-yasa.js) KalkiFood bazasini o'qiydi (kalkifit/data/ovqatlar.json).
 * Joy: KALKIFIT_REPO yoki ../kalkifit yoki ~/projects/kalkifit. Topilmasa — xato (test nima yetishmayotganini aytadi). */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { proksida } = require('./kalkifit-proksi.cjs');
function kfRoot() {
  const c = [process.env.KALKIFIT_REPO, path.resolve(__dirname, '..', '..', 'kalkifit'), path.join(os.homedir(), 'projects', 'kalkifit')].filter(Boolean);
  const r = c.find((d) => fs.existsSync(path.join(d, 'kalkifit.html')));
  if (!r) throw new Error('KalkiFood repo\'si topilmadi (KALKIFIT_REPO=<papka> yoki ~/projects/kalkifit): git clone git@github.com:achchi99/kalkifit');
  return r;
}
const kf = (rel) => path.join(kfRoot(), rel);
/* Test serveri uchun: kalki.uz'da yo'q yo'l → KalkiFood fayli (proksi + eski yo'llar xaritasi, functions/_middleware.js bilan bir xil ma'no) */
function kfFayl(p) {
  const R = kfRoot(), ok = (f) => f.startsWith(R) && fs.existsSync(f) && fs.statSync(f).isFile() ? f : null;
  const tries = proksida(p) || /^\/(kalkifit-sw\.js|kalkifit\.webmanifest)$/.test(p) ? [p, p + '.html', p.replace(/\/$/, '') + '.html', p + 'index.html']
    : /^\/(assets|data)\//.test(p) ? ['/kalkifit' + p] : [];
  for (const t of tries) { const f = ok(path.join(R, t)); if (f) return f; }
  return null;
}
module.exports = { kfRoot, kf, kfFayl };

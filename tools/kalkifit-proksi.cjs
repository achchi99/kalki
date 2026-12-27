/* KalkiFood yo'llari — alohida repo (github.com/achchi99/kalkifit) va alohida Pages loyihasi «kalkifit»; kalki.uz'da functions/_middleware.js
 * proksisi orqali beriladi (manzil o'zgarmagan). Sayt tekshiruvlari (verify-404, verify-sw, sitemap) bu yo'llarni «diskda yo'q» deb hisoblamaydi.
 * Middleware va sw.js dagi KF_YOL bilan bir xil bo'lishi shart (verify-all 44-band tekshiradi). */
'use strict';
const KF_SAHIFA = /^\/(ru\/)?kalkifit(\/|$|-sw\.js$|\.webmanifest$|-dz\/)|^\/(admin|ilova)(\/|$)/;          // /ru/ilova — faqat 302 (KalkiFood _redirects), sahifa emas
module.exports = { KF_SAHIFA, proksida: (p) => KF_SAHIFA.test(String(p).split('?')[0].split('#')[0]) };

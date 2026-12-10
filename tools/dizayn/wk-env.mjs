// WebKit (Playwright) bu mashinada ~/wk-libs (foydalanuvchi kutubxonalari + Mesa + glib-networking) bilan ishlaydi — `source ~/wk-env.sh` siz ham.
// GIO_MODULE_DIR — glib-networking (libgiognutls.so): u bo'lmasa WebKit HTTPS ochmaydi («TLS support is not available»), jonli tekshiruv faqat Chromium'da qolardi.
//   import { wkEnv } from './wk-env.mjs'; const b = track(await webkit.launch({ env: wkEnv() }));
// ~/wk-libs yo'q mashinada (CI, boshqa server) — process.env o'zgarishsiz.
import fs from 'node:fs';
export function wkEnv(base = process.env) {
  const wk = (base.HOME || '') + '/wk-libs'; if (!fs.existsSync(wk)) return base;
  const L = wk + '/usr/lib/x86_64-linux-gnu';
  process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = '1';
  return Object.assign({}, base, {
    PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS: '1', LD_LIBRARY_PATH: L + ':' + wk + '/lib/x86_64-linux-gnu:' + (base.LD_LIBRARY_PATH || ''),
    GST_PLUGIN_SYSTEM_PATH: L + '/gstreamer-1.0', __EGL_VENDOR_LIBRARY_DIRS: wk + '/usr/share/glvnd/egl_vendor.d', LIBGL_DRIVERS_PATH: L + '/dri',
    LIBGL_ALWAYS_SOFTWARE: '1', GALLIUM_DRIVER: 'llvmpipe', EGL_PLATFORM: 'surfaceless', WPE_BACKEND_FDO_DISABLE: '',
    GIO_MODULE_DIR: wk + '/gio-tls'          // faqat libgiognutls.so (proxy modullari GSettings sxemasisiz WebKit'ni yiqitadi)
  });
}

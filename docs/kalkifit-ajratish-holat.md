# KalkiFit ajratish — holat va orqaga qaytarish id'lari

| Nima | Qiymat |
|---|---|
| Ajratishdan OLDINGI kalki production deploy (rollback nishoni) | `944070cb-604c-4ca8-b6fe-db6cc9dcd224` (commit 527fd0c3, 2026-12-10) |
| kalki env (prod/preview) | `KF_ORIGIN` = `https://kalkifit.pages.dev` / `https://preview.kalkifit.pages.dev`; `KF_PROKSI_KALIT` (sir) |
| Ajratilgan kalki production deploy (2026-12-10) | `94551e52-07b8-411c-84ee-873843073a5d` (commit 4fca260d) |
| kalkifit Pages loyihasi | `kalkifit.pages.dev`, D1 `KALKIFIT_DB` umumiy, KV `KALKI_AI_KV` umumiy |

Orqaga qaytarish buyrug'i — `docs/kalkifit-ajratish.md` «Orqaga qaytarish».

## Sinovlar (2026-12-10)

- D1 nusxasi: `~/backups/kalkifit-d1-2026-12-10-1350-ajratish-oldidan.sql` (yo'naltirishdan oldin).
- Preview (ajratish.kalki-10y.pages.dev → preview.kalkifit.pages.dev): `test-proksi-jonli` DEV_LOGIN=1 — 56/56 OK.
- Production (kalki.uz): `BASE=https://kalki.uz node tools/dizayn/test-proksi-jonli.mjs` — 50/50 OK; kalkifit repo'sidagi `jonli-tekshir.mjs --sw 28248f09` — OK.
- **Orqaga qaytarish sinovi:** 14:19 rollback → `944070cb` — 43 s da kuchga kirdi (`/kalkifit` kalki'ning o'zidan, `kalkifit-sw.js` 404, ilova ochiladi, eski umumiy SW);
  14:20 qayta oldinga → `94551e52` — 58 s da kuchga kirdi. Deploydan keyingi 1 daqiqa ichida edge'lar aralash javob berishi mumkin (eski/yangi) — kutish kifoya.

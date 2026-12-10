# KalkiFit — alohida repo va alohida deploy (v134, 2026-12)

KalkiFit endi alohida: repo **github.com/achchi99/kalkifit** (private), Cloudflare Pages loyihasi **kalkifit** (`kalkifit.pages.dev`).
Foydalanuvchi uchun manzil **o'zgarmagan**: `kalki.uz/kalkifit`, `kalki.uz/ru/kalkifit`. Ro'zg'or va sayt — shu repo'da (kalki.uz).

## Qanday ishlaydi

`functions/_middleware.js` (kalki loyihasi) — **Pages Function proksi**:

| Yo'l | Qayerga |
|---|---|
| `/kalkifit*`, `/ru/kalkifit*` (sahifa, `/kalkifit/assets/…`, `/kalkifit-sw.js`, `/kalkifit.webmanifest`, `/kalkifit-dz/…`) | `KF_ORIGIN` + o'sha yo'l |
| `/admin*`, `/ilova*`, `/ru/ilova` | `KF_ORIGIN` |
| `/api/admin/*`, `/api/hisob`, `/api/kalkifit*`, `/api/ovoz`, `/api/push/*`, `/api/qidiruv`, `/api/retsept`, `/api/shtrix`, `/api/stat` | `KF_ORIGIN` |
| Eski KalkiFit fayl yo'llari (`/assets/kalkifit-*`, `/assets/ovqat/*`, `/data/<KalkiFit fayli>` …) — ochiq turgan eski sahifa/kesh uchun | `KF_ORIGIN/kalkifit/…` (`/data/*` — avval kalki'ning o'zi) |
| `/api/akkaunt/*`, `/api/zaxira`, `/api/ariza` | **kalki.uz'da qoladi** (Ro'zg'or ham ishlatadi; D1 umumiy) |

* `KF_ORIGIN` — kalki loyihasi muhit o'zgaruvchisi (production: `https://kalkifit.pages.dev`; preview: `https://preview.kalkifit.pages.dev`).
* `KF_PROKSI_KALIT` — ikkala loyihada bir xil sir (qiymat: `~/.kalkifit-sirlar`). Proksi `x-kf-proksi`, `x-kf-ip` (CF-Connecting-IP), `x-kf-host` yuboradi;
  kalkifit funksiyalari mijoz IP'siga faqat kalit to'g'ri bo'lsa ishonadi (`functions/_lib/proksi.js`) — aks holda Cloudflare ichki so'rovda IP'ni almashtiradi va limitlar hammaga bitta bo'lib qolardi.
* Javob o'zgarishsiz uzatiladi (status, sarlavhalar, `Set-Cookie`, tana oqimi); `Location` KalkiFit hostiga ishora qilsa — nisbiy yo'lga o'giriladi.
* `_routes.json` — proksi yo'llari `include` da (qolgan sayt sahifalari Function'siz, statik).
* Nega Worker route emas: Cloudflare tokenida zona huquqi yo'q; Pages Function esa kod bilan birga versiyalanadi va **orqaga qaytarish = kalki deploy rollback**.
* Kvota: Functions bepul rejasi 100 000 so'rov/kun; KalkiFit trafigi ~10–15 qurilma/kun (har ochilish ~50–150 so'rov, keyin SW keshi) — chegaradan ancha past.

## Origin bir xil — nima saqlanadi

localStorage/IndexedDB (ma'lumot, akkaunt), Cache Storage, o'rnatilgan PWA (manifest `id: /kalkifit`, `scope: /` o'zgarmagan), cookie (`__Host-kalki_s`),
Google login (redirect/origin o'sha), push ruxsati, APK (`server.url` = `https://kalki.uz/kalkifit` — o'zgarmagan, qayta yig'ish shart emas).

## Service worker

* kalki.uz `sw.js` (scope `/`): KalkiFit fayllarini **precache qilmaydi**, KalkiFit yo'llarini (`KF_YOL`) **keshlamaydi** — to'g'ri tarmoqqa
  (tarmoq yo'q bo'lsa — KalkiFit SW keshidan); `activate` `kalkifit-*` keshlarini o'chirmaydi. Push/notificationclick ishlovchilari **qoldirilgan** —
  eski obunalar shu registratsiyada (o'tish davri).
* KalkiFit SW: `/kalkifit-sw.js`, scope `/kalkifit` (RU — `/ru/kalkifit`), keshlar `kalkifit-static-*`/`kalkifit-runtime-*` (kalki-* ga tegmaydi).
  Aniqroq scope ustun — ro'yxatdan o'tgach `/kalkifit` sahifalarini faqat u boshqaradi.
* Push ko'chishi: ilova ochilganda (ruxsat bor, eski obuna ildiz SW'da, yangisida yo'q) — so'rovsiz yangi obuna → `/api/push/obuna` → eskisi bekor + `/api/push/ochir`.
* v126 baza yangilanishi saqlangan: `/ilova/ovqatlar-versiya.json` + `kalkifit-static-*` keshidagi `/kalkifit/data/ovqatlar.json` yangilanadi.

Tekshiruvlar: `tools/verify-all.js` 44-band (middleware/sw.js/tekshiruvlar yo'llari mos), kalkifit repo'sida `test-sw`, `test-pwa`, `baza-yangilanish`.

## Orqaga qaytarish (bitta qadam)

Ajratishdan oldingi kalki deploy'iga rollback — u KalkiFit'ni o'zi beradi (eski kod, eski SW):

```bash
T=$(cat ~/.cf-token); A=bf90d092fb22440ba355ad117ed4291a
curl -s -X POST -H "Authorization: Bearer $T" "https://api.cloudflare.com/client/v4/accounts/$A/pages/projects/kalki/deployments/<OLDINGI_ID>/rollback"
```

`<OLDINGI_ID>` — `docs/kalkifit-ajratish-holat.md` da (ajratishdan oldingi production deploy). Qaytgach yana oldinga: o'sha buyruq ajratishdagi deploy id bilan
(yoki main'ga oddiy push). D1 o'zgarmaydi (sxema bir xil), shuning uchun ma'lumot ikki yo'nalishda ham joyida.

## KalkiFit'ni o'zgartirish / deploy

kalkifit repo'sida: `npm run test:tez` → `npm run test:toliq` → `node tools/deploy.js --branch main` (production) yoki `--branch preview`.
kalki.uz'ni qayta deploy qilish shart emas. Domen/manzil sozlamasi: kalkifit repo'sidagi `kalkifit.config.json` + `docs/domen.md`.

## Server cron'lari

KalkiFit ishlari (`push-yubor.js` ×3, `qidiruv-hisobot.js`, `taom-kutadi-xabar.js`, `dokon-haftalik.sh`) — `~/projects/kalkifit` dan.
Umumiy (disk, cf-token, log, kecha-toliq, `zaxira-muddat.js` — akkaunt/zaxira) — shu repo'dan. Eski crontab nusxasi: `~/backups/crontab-*.txt`.

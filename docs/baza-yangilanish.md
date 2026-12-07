# Ovqat bazasi yangilanishi foydalanuvchiga qanday yetadi (v126)

## Eski holat (v125 gacha) — kodda tasdiqlangan
`/data/ovqatlar.json` `sw.js` da precache ro'yxatida (STATIC kesh), so'rovlar esa `staleWhileRevalidate` orqali ketadi:
1. **Keshdagi nusxa DARHOL beriladi**, yangisi fonda olinadi → har ochilishda ilova bir qadam orqada.
2. Fondagi yangilanish RUNTIME keshga yozilardi, `caches.match` esa avval **STATIC** (eski precache) ni topardi → **yangilanish aslida hech qachon ko'rinmasdi**; baza faqat yangi SW o'rnatilib, eski kesh o'chirilganda yangilanardi.
3. SW versiyasi `/data/*.json` mazmuniga bog'liq (`tools/sw-version.js`), shuning uchun deploydan keyin yangi SW yaratiladi — lekin u faqat brauzer `sw.js` ni tekshirganda (ochilishda/`visibilitychange`da `reg.update()`) o'rnatiladi, o'rnatish 1,7 MB bazani ham yuklaydi, va ilovalarda (`quiet`) sahifa qayta yuklanmaydi.

**Ssenariy (eski SW + deploy):** foydalanuvchi ilovani ochadi → eski SW eski bazani beradi (shu seansda yangi taom YO'Q) → fonda yangi SW o'rnatiladi → **keyingi ochilishda** yangi baza. Tarmoq sekin/uzilsa yoki ilova kunlab ochiq tursa (PWA) — undan ham kech. 1-dekabrdagi «холодец» shunday holat bo'lgan degan taxmin kodga mos keladi (so'rovlar anonim — aniq qurilmani ko'rib bo'lmaydi).

## Yangi holat
- `data/ovqatlar.json` da `bv` (mazmun hash'i, `tools/ovqatlar-build.js` yozadi) va SW'ga TEGMAYDIGAN kichik fayl `ilova/ovqatlar-versiya.json` (`{"bv":…}`, `Cache-Control: no-store`; `/ilova/*.json` — eski SW ham keshlamaydi, shuning uchun eski qurilmalarda ham ishlaydi).
- Ilova bazani yuklagach (1,5 s) va tabga qaytganda (≥10 daqiqa oralig'i) versiya faylini so'raydi. Farq bo'lsa yangi bazani FONDA oladi (`?bv=…`, `cache:reload`), indeksni almashtiradi (`dbApply`), SW keshidagi nusxani yangilaydi (keyingi ochilishda qayta yuklanmaydi). Kutish va qayta ochish yo'q; oflayn/demo rejimda jim.
- SW: `/data/*` yangilanishi STATIC'ga yoziladi (yuqoridagi 2-band tuzatildi).
- **Admin:** topilmagan so'rov yozuviga `b` (baza hash'i) qo'shiladi → D1 `qidiruv_baza` (`migrations/qidiruv-baza.sql`); `GET /api/qidiruv` har so'zga `bv:{hash:son}` beradi; hisobot joriy `bv` bilan solishtirib «🕓 eski baza: N/M» chiqaradi. Jadval yo'q bo'lsa asosiy yozuv baribir saqlanadi.
- Test: `tools/dizayn/test-baza-yangilanish.mjs` (haqiqiy SW: eski SW+eski baza → deploy → ochish → yangi taom topiladi; qayta ochish; `b` yuboriladi; oflayn).
- Baza qurilganda (`node tools/ovqatlar-build.js`) `bv` va `ilova/ovqatlar-versiya.json` birga yoziladi — ikkalasini birga commit qiling.

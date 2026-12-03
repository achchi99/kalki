# «Do'kon mahsulotlari» qatlami (v118) — Open Food Facts, MDH

Maqsad: qidiruvni «qidirdim — topdim» darajasiga chiqarish, aniqlikni yo'qotmasdan. Asosiy baza (`data/ovqatlar.json`, tekshirilgan) o'zgarmaydi; do'kon mahsulotlari — ALOHIDA qatlam.

## Manba va filtr
- **Manba:** Open Food Facts to'liq CSV dumpi (≈1,5 GB gz) — `countries_tags` ∋ Rossiya / O'zbekiston / Qozog'iston (2026-12-02: 40 397 nomzod).
- **Yuklash:** `node tools/dokon-off-yukla.js` — dump diskka yozilmaydi (curl | gunzip | oqim), natija `~/.cache/kalkifit-off/off-mdh.jsonl.gz`. OFF API'ga ommaviy so'rov YO'Q (API faqat shtrix-kod skaneri uchun, `docs/shtrix-skaner.md`).
- **Yasash:** `node tools/dokon-yasa.js` → `data/dokon/`. Qabul qilinadi faqat:
  - to'liq KBJU (kkal yoki kJ, oqsil, yog', uglevod — 100 g/ml); chegaralar (kkal 0–900, makro 0–100, yig'indi ≤ 105); kkal ↔ kJ zid emas;
  - **Atwater izchilligi:** 4·O + 9·Y + 4·U (+2·kletchatka) (+7·spirt) ≈ kkal, ±15 % (60 kkal dan kam — ±8 kkal);
  - nom ≥ 3 harf; bitta so'zda kirill + lotin aralash emas (gomoglif), boshqa yozuvlar yo'q; hayvon ozuqasi / oziq-ovqat emas — yo'q;
  - takror (brend + nom + kkal) — eng ko'p skanerlangani qoladi.
  - 2026-12-02: 40 397 → **15 294** qabul (rad: KBJU to'liq emas 17 392, nom yo'q 4 946, Atwater 1 721, alifbo 239, kod 213, takror 80, toifa 37).
- **Tuzilma:** `idx.json` (sana, soni, bo'laklar ro'yxati, litsenziya) + `<prefiks>.json` bo'laklar: har mahsulot nomi/brendi so'zining boshidagi 2 harf (`S.key` — kirill → lotin), katta bo'lak (> 900) — 3 harf. Qator: `[kod, nom, brend, k, p, f, c, qadoq, porsiya, ml, pop]` (pop — skanerlar sonining log2 darajasi). 607 bo'lak, eng kattasi 170 KB (gzip ≈ 40 KB).

## Ilovada (`assets/kalkifit-dokon.js`, `kalkifit-app.js` `dkRes/dkHtml/dkPick`)
- Ilova bilan YUKLANMAYDI (SW precache'da yo'q): so'rov yozilganda `idx.json` (3,5 KB, bir marta) + so'rovning eng uzun so'ziga mos 1 bo'lak (sinonimlar bilan ≤ 4). SW — runtime kesh (stale-while-revalidate).
- Moslik: har so'rov so'zi (yoki o'zbekcha→ruscha sinonimi: sut → молоко, pishloq → сыр, …) nom/brend so'zining boshiga mos; tartib: aniq so'z › prefiks › brend › mashhur › qisqa nom.
- **Natijalar tartibi (ishonch bo'yicha):** asosiy taom → «Do'kon mahsulotlari» → «Restoranlar» (`tm-*`, tarkib bo'yicha taxmin) → «Balki» (fuzzy) → «Topilmadi» (AI baholash · yorliq rasmi). Tarmoq nomi bilan qidiruvda («evos lavash») restoran birinchi.
- Qator: nom + «yorliq» belgisi, ostida brend · og'irlik · kkal / 100 g. Tanlansa — mahsulot «Mening taomlarim»ga (`src: 'shtrix'`, `bc`, `off: 1`, `dk: 1`) va odatiy porsiya oynasi; «Manba» oynasida OFF + ODbL havolalari.
- Do'konda topilgan so'z «topilmagan» jurnaliga yuborilmaydi. Tarmoq xatosi — qidiruv buzilmaydi (do'kon bo'limi chiqmaydi).
- Tezlik (CPU ×4, telefon taqlidi): bo'lak keshda ≤ 10 ms; sovuq (yuklash + tahlil, mahalliy server) ≈ 70–80 ms.

## Ishonch darajasi (`trustOf`, «Manba» oynasida)
| Daraja | Qaysi yozuvlar |
|---|---|
| Tekshirilgan | asosiy baza (USDA, Skurixin, retsept hisobi — `ms` matnida manba va ±15 %) |
| Yorliq | Open Food Facts (do'kon qatlami, shtrix-kod skaneri `off: 1`) |
| Jamoatchilik | o'z jadvalimiz `shtrix_mahsulot`: admin yoki **≥ 2 mustaqil Google akkaunt** bir xil (kod + nom + kkal) yorliq yuborgan |
| Taxmin | restoran taomlari (`tm`, tarkib bo'yicha hisob) |
| AI taxmini | rasm/matn AI baholash (`est`, `fid` yo'q) — kunlik ro'yxatda «≈» |

Cheklov: «≥ 2 tasdiq → umumiy baza» qoidasi hozir shtrix-kodli mahsulotlar uchun (v79). Shtrix-kodsiz «O'z taomim»larni ham shu yo'l bilan umumiy bazaga olish — yangi D1 jadvali kerak (Cloudflare token yangilangach).

## Litsenziya (ODbL 1.0)
- `data/dokon/` — OFF ma'lumotlar bazasining filtrlangan qismi (Derivative Database) → **ODbL 1.0** ostida ochiq: `data/dokon/LICENSE.txt` (+ DbCL 1.0 alohida mazmun uchun); filtr kodi ochiq (`tools/dokon-yasa.js`).
- Asosiy baza bilan ARALASHTIRILMAYDI (alohida fayllar — «Collective Database»), shuning uchun share-alike `data/ovqatlar.json`ga tegmaydi (`test-dokon` tekshiradi).
- Atributsiya: har mahsulot kartasida «Ma'lumot: Open Food Facts (ODbL)» havolalari, «Ilova haqida» bo'limida.

## Yangilanish va hisobot
- **Haftalik:** `tools/dokon-haftalik.sh` (cron yakshanba 01:30 UTC): origin/main toza nusxasida yuklash → yasash → `tools/test-dokon.js` → o'zgargan bo'lsa commit `data: …` + push; test yiqilsa yoki soni > 20 % kamaysa — push yo'q; natija Telegram admin guruhiga.
- **Topilmagan qidiruvlar:** `node tools/qidiruv-hisobot.js --telegram` (cron dushanba 04:00 UTC = 09:00 Toshkent) — oxirgi 7 kunning eng ko'p 20 tasi Telegram'ga. `--quruq` — yubormasdan ko'rsatadi.
- **O'lchov:** `node tools/dokon-natijasiz.js [--batafsil]` — `tools/dokon/sinov-200.txt` (200 ta real MDH nom): aniq natijasiz 110 (55 %) → 29 (14,5 %).

## Testlar
`dokon` (`tools/test-dokon.js`: import sifati, filtr, qidiruv tartibi, hajm, litsenziya, natijasiz o'lchov), `dokon-ui` (`tools/dizayn/test-dokon-ui.mjs`: talab bo'yicha yuklash, tartib, sinonim, 320 px, tarmoq xatosi, «≈», tezlik CPU ×4), `sigmaslik` senariysi `qidiruv-dokon`.

## v120: toifa, qo'shilgan shakar, kletchatka
Qatorga 13–15-ustunlar qo'shildi: `tf` (toifa — `assets/kalkifit-toifa.js` `ofOff`: OFF categories/pnns, `nova_group`, nom o'zaklari, `fam`), `sh` (qo'shilgan shakar taxmini, g/100 g), `fb` (kletchatka, g/100 g yoki bo'sh). `dokon-off-yukla.js` endi `nova_group`, `saturated-fat_100g`, `pnns_groups_1` ustunlarini ham oladi. Toifasiz ulushi — `dokon-yasa.js` natijasida (`toifasiz`, v120: 12,5 %). Batafsil: `docs/ekstremal.md`.

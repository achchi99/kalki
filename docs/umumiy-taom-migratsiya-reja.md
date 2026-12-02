# «≥ 2 mustaqil tasdiq → umumiy baza»: shtrix-kodsiz «O'z taomim» (REJA — HALI QILINMAGAN)

Hozir (v79) bu qoida faqat shtrix-kodli mahsulotlarda: `shtrix_taklif_akk` (≥ 2 har xil Google akkaunt, bir xil kod + nom + kkal) → `shtrix_mahsulot`. Shtrix-kodsiz «O'z taomim» (uy taomi, kafe taomi) umumiy bazaga HECH QACHON tushmaydi.

## Jadvallar (migrations/taom-umumiy.sql — yangi; shtrix.sql uslubida)
- `taom_taklif (h TEXT PRIMARY KEY, nom, kcal, oqsil, yog, uglevod, birlik, sana)` — `h` = xesh(nom_kalit + 100 g/ml uchun yaxlitlangan kkal(±5 %) + birlik). Mijoz FAQAT nom + 100 g raqamlarini yuboradi (rasm yo'q, qurilma id yo'q).
- `taom_taklif_akk (h, akkaunt_id, PRIMARY KEY (h, akkaunt_id))` — bitta akkaunt = bitta ovoz; akkaunt o'chirilsa ovozlari ham o'chadi (`ON DELETE CASCADE` yoki akkaunt-o'chirish yo'lida).
- `taom_umumiy (h PRIMARY KEY, nom, nom_ru, kcal, oqsil, yog, uglevod, birlik, tasdiq_sana, holat)` — holat: `kutadi | faol | rad`. Alohida qatlam (asosiy `data/ovqatlar.json` ga yozilmaydi), qidiruvda «Jamoatchilik» ishonch darajasi bilan.

## Qoidalar
1. Faqat Google akkaunt (`akkaunt.usul` = google | ikkalasi, sessiya serverda tekshiriladi); mehmon/email-kod ovozi sanalmaydi (shtrix qoidasi bilan bir xil).
2. Ikkinchi mustaqil ovoz kelganda: 4/9/4 izchilligi (±15 %), chegaralar (kkal ≤ 900, makro ≤ 100), `soz-norm` tozalash (telefon/email/havola yo'q), asosiy bazada shu nom bor bo'lsa — qo'shilmaydi; hammasi o'tsa `taom_umumiy` ga `kutadi`; admin navbatida bir bosishda «faol» (birinchi bosqichda qo'lda tasdiq, kerak bo'lsa keyin avtomatik).
3. Mijoz: `GET /api/taom-umumiy?v=<sana>` (delta, keshlanadi) → talab bo'yicha qidiruv qatlami (do'kon qatlami kabi, ilova hajmi oshmaydi).
4. Limit: akkaunt boshiga kuniga ≤ 10 taklif; takror yuborish — jim.

## Tartib
1. `~/backups` ga D1 eksport (`wrangler d1 export kalkifit --remote`) — shundan keyin migratsiya (preview DB'da oldin).
2. `migrations/taom-umumiy.sql` → preview, keyin production (jadvallar yangi — mavjud jadvallarga tegmaydi, orqaga qaytarish: `DROP TABLE` uchtasi).
3. `functions/api/taom-umumiy.js` + `kalkifit-yorliq.js` ga akkauntli taklif yo'li; admin sahifa `admin/kalkifit-takliflar.html` ga «Jamoatchilik» ro'yxati.
4. Mijoz: «O'z taomim»ni saqlaganda mavjud rozilik oynasi (`prefs.lbShare`) orqali; ishonch darajasi «Jamoatchilik».
5. Testlar: `taom-umumiy-api` (≥2 akkaunt, 1 akkaunt 2 marta = 1 ovoz, mehmon sanalmaydi, Atwater rad, o'chirilgan akkaunt ovozi ketadi), `merge`/`invariant` o'zgarmasligi (foydalanuvchi ma'lumotiga tegmaydi).
6. Tasdiq: bu reja amalga oshirilishidan OLDIN foydalanuvchi tasdiqlaydi.

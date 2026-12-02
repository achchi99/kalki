-- KalkiFit v118: shtrix-kodsiz «O'z taomim» — ≥ 2 HAR XIL Google akkaunt bir xil (nom + kkal) taklif yuborsa → admin «Tasdiq kutayotgan taomlar» → tasdiqlansa umumiy baza (docs/umumiy-taom-migratsiya-reja.md).
-- Qo'llash (avval ~/backups ga production zaxirasi; avval PREVIEW, keyin production):
--   npx wrangler d1 execute kalkifit[-preview] --remote --file=migrations/taom-umumiy.sql
--   keyin BIR MARTA (takroriy ishga tushirilsa «duplicate column» — zararsiz):  --file=migrations/taom-umumiy-kutadi.sql
-- Taklif ma'lumoti yorliq_taklif jadvalida (nom + 100 g qiymatlar, rasm yo'q; holat: yangi | kutadi | qoshildi | rad). Bu jadval — faqat ovozlar: tasodifiy akkaunt id (email emas); akkaunt o'chirilsa qatorlar ham o'chadi.
CREATE TABLE IF NOT EXISTS taom_taklif_akk (
  h TEXT NOT NULL, akkaunt_id TEXT NOT NULL, kun TEXT,
  PRIMARY KEY (h, akkaunt_id)
);
CREATE INDEX IF NOT EXISTS taom_taklif_akk_h ON taom_taklif_akk (h);

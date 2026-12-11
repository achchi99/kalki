-- Zaxira API limit hisoblagichlari (IP / id / yangi yozuvlar, kunlik) — avval KV'da edi (kalki-ai KV kunlik yozish limitini yeyardi).
-- Qo'llash (AVVAL production zaxirasi ~/backups/ ga):  npx wrangler d1 execute kalkifit --remote --file migrations/zaxira-hisob.sql
-- Jadval yo'q bo'lsa kod eski KV yo'liga qaytadi (xizmat to'xtamaydi). Eski qatorlar (3 kundan eski) kodning o'zi ba'zan o'chiradi.
CREATE TABLE IF NOT EXISTS zaxira_hisob (kun TEXT NOT NULL, kalit TEXT NOT NULL, son INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (kun, kalit));

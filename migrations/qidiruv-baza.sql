-- KalkiFit: topilmagan qidiruv qaysi BAZA VERSIYASI bilan qilingani (v126). Qayta yurgizish xavfsiz (IF NOT EXISTS).
-- Maqsad: admin hisobotida «eski baza bilan qidirilgan» so'rovlarni ajratish. FAQAT kun + so'z + baza hash'i (data/ovqatlar.json `bv`) + son. Foydalanuvchi id/IP/qurilma — YO'Q.
CREATE TABLE IF NOT EXISTS qidiruv_baza (
  sana TEXT NOT NULL,
  soz TEXT NOT NULL,
  bv TEXT NOT NULL,              -- 8 ta hex (baza mazmuni hash'i); eski ilova versiyasi yubormasa — 'yoq'
  son INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (sana, soz, bv)
);

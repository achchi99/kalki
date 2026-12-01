/* kalki.uz — v109 (2026-12-01): RUS UY TAOMLARI + TOVUQ TO'PLAMI uchun STANDART RETSEPTLAR (tools/ovqatlar-kengaytma10.js shu yerdan hisoblanadi).
 * Format — tools/retsept-hisob.js: mas — NETTO gramm (jami ≈ 100 g tayyor taom); chiqish — tayyor taom grammi (qovurish/dimlash yo'qotishidan keyin; berilmasa — masalliqlar yig'indisi).
 * Masalliq qiymati FAQAT USDA FDC SR Legacy (data/manba/usda-sr-legacy.json); qo'lda yozilgan raqam yo'q. Suv — 'suv' (0 kkal). Hujjat: docs/baza-kengaytma-v109.md */
'use strict';
const RICE = 'u:168878', PASTA = 'u:169737', BUCKW = 'u:170686', POTB = 'u:170440', POT = 'u:170026', ONION = 'u:170000', CARROT = 'u:170393', CARROTB = 'u:170394', OIL = 'u:171025', SOUR = 'u:171257',
  EGG = 'u:171287', BREAD = 'u:174924', MILK = 'u:171265', FLOUR = 'u:168894', SUGAR = 'u:169655', BUTTER = 'u:173410', PASTE = 'u:170459', CABB = 'u:169975', CABBB = 'u:169976',
  CH_BR = 'u:171478', CH_MEAT = 'u:171451', CH_THIGH = 'u:172388', CH_GR = 'u:171116', CH_LIVER = 'u:171061', CH_HEART = 'u:171059', CH_GIZ = 'u:171457', BEEF_GR = 'u:171796', BEEF_BR = 'u:168667',
  GEL = 'u:169599', SHANK = 'u:169442', PIKE = 'u:175127', PEAS = 'u:170017', CORN = 'u:169214', DILL = 'u:172233', ZUCC = 'u:169292', MUSH = 'u:169252', CHERRY = 'u:167769', COTT = 'u:172179',
  CARP = 'u:171952', BARLEY = 'u:170285';

module.exports = {
  /* ── TOVUQ ── */
  'tovuq-jigar-dimlama': { porsiya: 'likop 200 g', chiqish: 90, izoh: 'tovuq jigari (pishgan) piyoz va smetanada dimlangan; piyozning namligi bug\'lanadi',
    mas: [[CH_LIVER, 70, 'tovuq jigari (qaynatilgan)'], [ONION, 17, 'piyoz'], [SOUR, 10, 'smetana'], [OIL, 3, 'o\'simlik moyi']] },
  'tovuq-yurak-dimlama': { porsiya: 'likop 200 g', chiqish: 92, izoh: 'tovuq yuragi (pishgan) piyoz va smetanada dimlangan',
    mas: [[CH_HEART, 70, 'tovuq yuragi (qaynatilgan)'], [ONION, 15, 'piyoz'], [SOUR, 12, 'smetana'], [OIL, 3, 'o\'simlik moyi']] },
  'tovuq-oshqozon-dimlama': { porsiya: 'likop 200 g', chiqish: 92, izoh: 'tovuq oshqozoni (pishgan) piyoz, sabzi va smetanada dimlangan',
    mas: [[CH_GIZ, 70, 'tovuq oshqozoni (qaynatilgan)'], [ONION, 15, 'piyoz'], [CARROT, 8, 'sabzi'], [SOUR, 5, 'smetana'], [OIL, 2, 'o\'simlik moyi']] },
  'tovuq-tefteli': { porsiya: 'likop 250 g (5–6 dona)', izoh: 'tovuq teftelchalari guruch bilan, pomidor sousida dimlangan: qiyma 42 %, guruch (pishgan) 12 %, sous va suv',
    mas: [[CH_GR, 42, 'tovuq qiymasi (xom)'], [RICE, 12, 'pishgan guruch'], [ONION, 6, 'piyoz'], [EGG, 3, 'tuxum'], [PASTE, 5, 'tomat pastasi'], [CARROT, 5, 'sabzi'], [OIL, 2, 'o\'simlik moyi'], ['suv', 25, 'suv (sous)']] },
  'tovuq-makaron': { porsiya: 'likop 300 g', chiqish: 95, izoh: 'makaron (pishgan) + tovuq go\'shti (qaynatilgan) piyoz, sabzi va pomidor sousida',
    mas: [[PASTA, 55, 'pishgan makaron'], [CH_MEAT, 25, 'tovuq go\'shti (qaynatilgan)'], [ONION, 8, 'piyoz'], ['u:170054', 8, 'pomidor sousi'], [OIL, 3, 'o\'simlik moyi'], [CARROT, 1, 'sabzi']] },
  'tovuq-guruch': { porsiya: 'likop 300 g', chiqish: 97, izoh: 'osh EMAS: guruch (pishgan) + tovuq go\'shti (qaynatilgan) + dimlangan sabzi va piyoz; guruch ko\'p, go\'sht oz',
    mas: [[RICE, 62, 'pishgan guruch'], [CH_MEAT, 23, 'tovuq go\'shti (qaynatilgan)'], [CARROT, 6, 'sabzi'], [ONION, 6, 'piyoz'], [OIL, 3, 'o\'simlik moyi']] },
  'kartoshka-tovuq': { porsiya: 'likop 300 g', chiqish: 96, izoh: 'tovuq (son, pishgan) bilan dimlangan kartoshka, piyoz va sabzi',
    mas: [[POTB, 52, 'qaynatilgan kartoshka'], [CH_THIGH, 25, 'tovuq soni (pishgan)'], [ONION, 8, 'piyoz'], [CARROT, 5, 'sabzi'], [PASTE, 2, 'tomat pastasi'], [OIL, 3, 'o\'simlik moyi'], ['suv', 5, 'suv']] },
  'grechka-tovuq': { porsiya: 'likop 300 g', izoh: 'grechka (pishgan) + tovuq go\'shti (qaynatilgan) + piyoz-sabzi qovurmasi',
    mas: [[BUCKW, 62, 'pishgan grechka'], [CH_MEAT, 24, 'tovuq go\'shti (qaynatilgan)'], [ONION, 6, 'piyoz'], [CARROT, 5, 'sabzi'], [OIL, 3, 'o\'simlik moyi']] },
  'tovuq-sabzavot': { porsiya: 'likop 300 g', izoh: 'tovuq (son, pishgan) kabachok, sabzi, piyoz va pomidor sousida dimlangan',
    mas: [[CH_THIGH, 35, 'tovuq soni (pishgan)'], [ZUCC, 30, 'kabachok (qaynatilgan)'], [CARROT, 10, 'sabzi'], [ONION, 8, 'piyoz'], ['u:170054', 7, 'pomidor sousi'], [OIL, 2, 'o\'simlik moyi'], ['suv', 8, 'suv']] },
  'tovuq-smetana': { porsiya: 'likop 250 g', izoh: 'tovuq ko\'kragi (pishgan) smetanali sousda; smetana 15 %',
    mas: [[CH_BR, 55, 'tovuq ko\'kragi (qaynatilgan)'], [SOUR, 15, 'smetana'], [ONION, 8, 'piyoz'], [OIL, 2, 'o\'simlik moyi'], ['suv', 20, 'suv']] },
  'tovuq-qoziqorin': { porsiya: 'likop 250 g', izoh: 'tovuq ko\'kragi (pishgan) qo\'ziqorin va smetanali sousda',
    mas: [[CH_BR, 45, 'tovuq ko\'kragi (qaynatilgan)'], [MUSH, 28, 'qo\'ziqorin (qaynatilgan)'], [SOUR, 12, 'smetana'], [ONION, 6, 'piyoz'], [OIL, 2, 'o\'simlik moyi'], ['suv', 7, 'suv']] },

  /* ── GURUCH + SABZAVOT ── */
  'guruch-sabzavot': { porsiya: 'likop 250 g', izoh: 'guruch (pishgan) ko\'p — 75 %, sabzavot oz: ko\'k no\'xat 8 %, sabzi 7 %, makkajo\'xori 6 %, ukrop 1,5 %; 2,5 % o\'simlik moyi',
    mas: [[RICE, 75, 'pishgan guruch'], [PEAS, 8, 'ko\'k no\'xat (qaynatilgan)'], [CARROTB, 7, 'sabzi (qaynatilgan)'], [CORN, 6, 'makkajo\'xori (konserva)'], [DILL, 1.5, 'ukrop'], [OIL, 2.5, 'o\'simlik moyi']] },

  /* ── RUS UY TAOMLARI ── */
  'golubtsi': { porsiya: 'likop 250 g (2 dona)', izoh: 'karam bargida go\'sht va guruch, pomidor sousida dimlangan: karam (qaynatilgan) 38 %, mol qiymasi 25 %, guruch 10 %',
    mas: [[CABBB, 38, 'karam (qaynatilgan)'], [BEEF_GR, 25, 'mol qiymasi (xom)'], [RICE, 10, 'pishgan guruch'], [ONION, 6, 'piyoz'], [CARROT, 5, 'sabzi'], [PASTE, 3, 'tomat pastasi'], [OIL, 3, 'o\'simlik moyi'], ['suv', 10, 'suv (sous)']] },
  'golubtsi-yalqov': { porsiya: 'likop 250 g', izoh: 'dangasa golubtsi: maydalangan karam + qiyma + guruch kotlet shaklida, pomidor sousida',
    mas: [[BEEF_GR, 28, 'mol qiymasi (xom)'], [CABBB, 32, 'karam (qaynatilgan)'], [RICE, 12, 'pishgan guruch'], [ONION, 6, 'piyoz'], [CARROT, 4, 'sabzi'], [EGG, 3, 'tuxum'], [PASTE, 3, 'tomat pastasi'], [OIL, 3, 'o\'simlik moyi'], ['suv', 9, 'suv (sous)']] },
  'jarkoe': { porsiya: 'likop 300 g', izoh: 'uy jarkoyesi: mol go\'shti (dimlangan) 20 %, kartoshka 52 %, piyoz, sabzi, pomidor pastasi',
    mas: [[BEEF_BR, 20, 'mol go\'shti (dimlangan)'], [POTB, 52, 'qaynatilgan kartoshka'], [ONION, 8, 'piyoz'], [CARROT, 5, 'sabzi'], [PASTE, 3, 'tomat pastasi'], [OIL, 3, 'o\'simlik moyi'], ['suv', 9, 'suv']] },
  'vareniki-tvorog': { porsiya: 'porsiya 200 g (8–9 dona)', izoh: 'xamir (un 28 %, suv 12 %, tuxum 2 %) + suzma (45 %, 9 % yog\'li emas — USDA «creamed») shakar 6 % + sariyog 4 %; qaynatish suvini qabul qilishi hisobga olinmagan — taxminiy',
    mas: [[FLOUR, 28, 'bug\'doy uni'], ['suv', 12, 'suv (xamir)'], [EGG, 2, 'tuxum (xamir)'], [COTT, 45, 'suzma'], [SUGAR, 6, 'shakar'], [EGG, 3, 'tuxum (to\'ldirma)'], [BUTTER, 4, 'sariyog']] },
  'vareniki-olcha': { porsiya: 'porsiya 200 g (8–9 dona)', izoh: 'xamir (un 30 %, suv 14 %, tuxum 2 %) + gilos to\'ldirmasi (konserva, suvli) 44 % + shakar 8 % + sariyog 2 %',
    mas: [[FLOUR, 30, 'bug\'doy uni'], ['suv', 14, 'suv (xamir)'], [EGG, 2, 'tuxum (xamir)'], [CHERRY, 44, 'olcha (konserva, suvli)'], [SUGAR, 8, 'shakar'], [BUTTER, 2, 'sariyog']] },
  'xolodets-mol': { porsiya: 'porsiya 150 g', izoh: 'mol shinasi (qaynatilgan) 42 % + jelatin 1 % + go\'sht sho\'rvasi (≈ suv); qotgan sho\'rva',
    mas: [[SHANK, 42, 'mol shinasi (qaynatilgan)'], [GEL, 1, 'jelatin (quruq)'], ['suv', 57, 'sho\'rva (suv)']] },
  'xolodets-tovuq': { porsiya: 'porsiya 150 g', izoh: 'tovuq go\'shti (qaynatilgan) 40 % + jelatin 1 % + sho\'rva (≈ suv)',
    mas: [[CH_MEAT, 40, 'tovuq go\'shti (qaynatilgan)'], [GEL, 1, 'jelatin (quruq)'], ['suv', 59, 'sho\'rva (suv)']] },
  'zalivnoe-baliq': { porsiya: 'porsiya 150 g', izoh: 'baliqli jele: cho\'rtan baliq (pishgan) 40 %, sabzi 4 %, jelatin 2,5 %, baliq sho\'rvasi (≈ suv)',
    mas: [[PIKE, 40, 'cho\'rtan baliq (pishgan)'], [CARROTB, 4, 'sabzi (qaynatilgan)'], [GEL, 2.5, 'jelatin (quruq)'], ['suv', 53.5, 'sho\'rva (suv)']] },
  'kapusta-tushyonaya': { porsiya: 'likop 250 g', chiqish: 96, izoh: 'dimlangan karam: karam 80 %, sabzi, piyoz, tomat pastasi, o\'simlik moyi; bug\'lanish ≈ 4 %',
    mas: [[CABB, 80, 'karam (xom)'], [CARROT, 5, 'sabzi'], [ONION, 5, 'piyoz'], [PASTE, 3, 'tomat pastasi'], [OIL, 4, 'o\'simlik moyi'], ['suv', 3, 'suv']] },
};

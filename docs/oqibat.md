# «Bu menga nima qiladi?» (v118) — natija va oqibatni ko'rsatish

Fayllar: `assets/kalkifit-oqibat.js` (sof formulalar), glue — `kalkifit-app.js` (`oq*` funksiyalari), matnlar — maslahatchi (`po_*`, `mq_*`), testlar — `tools/test-oqibat.js`, `tools/dizayn/test-oqibat-ui.mjs`.

**ILMIY CHEGARA:** bir xil kaloriyada tarozidagi vazn deyarli bir xil. «Oqsil ko'p bo'lsa ko'proq ozasiz» yoki «X kg kam ozdingiz» degan da'vo HECH QAYERDA yo'q (testlar matnlarni skanerlaydi).

## Formulalar
- **Balans** = o'rtacha(yeyilgan − sarf), oxirgi 14 kunning to'liq kunlari (kamida 7). Sarf = `S.dayPlan().sarf`.
- **Bashorat (4 hafta)** = balans × 28 / 7700 kg. Diapazon: balans ± (5 % sarf + 5 % yeyilgan). Cheklov: haftasiga vaznning ~1 % idan ortiq ko'rsatilmaydi. |kg| < 0,3 → «deyarli o'zgarmaydi». Tarozi trendi (≥ 4 o'lchov, ≥ 14 kun) 28 kunga ko'chirilib yonma-yon; farq > 1,5 kg → «hamma ovqat yozilganmi?».
- **Tarkib** (faqat vazn yo'qotishda): yo'qotilgan vaznning mushak ulushi — oqsil yetishmasa ≈ 25–30 %, me'yorda ≈ 10–15 % (taxminiy; Heymsfield 2011, Helms 2014, Cava 2017). «Oqsil yetarli» = to'liq kunlarning ≥ 60 % ida oqsil ≥ 90 % me'yor.
- **Oqibat**: yog' ≥ 115 %, oqsil < 90 %, kletchatka < 80 % kunlar (≥ 3 ta har biri) → «tez och qolish, kechki ortiqcha» (ehtimol ohangida). Isbot — faqat o'z ma'lumotidan: oqsil kam kunlarda kechki ovqat ulushi (kamida 3 + 3 kun, farq ≥ 8 punkt) yoki ertasi kuni reja oshishi (farq ≥ 20 punkt). Isbot yo'q — gap yo'q.
- **Maqsadlar** (`profile.goalWeight` + `profile.mq = { date, p, b, f }`; `S.migrate` tozalaydi, `mergeStates` profilni yangi nusxadan oladi): sana — trend bo'yicha (± 35 %), «yaqinlashdingiz/uzoqlashdingiz» — oxirgi 7 vs oldingi 7 kunlik o'rtacha vazn (≥ 2 + 2) yoki balans yo'nalishi.

## Joylashuv
Tahlil → Haftam (chiziq → oyna), Yo'lim (maqsad qatori), Maslahat (kunlik qadam, faqat maqsad qo'yilgan bo'lsa), haftalik maktub (1 abzas), «Ваша неделя» (slayd `oqibat`, goal'dan oldin).

# Ekstremal holatlar (v120) — «kaloriyaga sig'ish yetarli emas»

Kaloriya me'yorda bo'lsa ham tarkib keskin buzilgan kunlarni ushlaymiz: «1800 kkal — hammasi chips». Xabar aniq raqam bilan aytiladi: nima yeyildi, bu nimaga olib kelishi mumkin va bitta aniq almashtirish (porsiya bilan).

Fayllar:
- `assets/kalkifit-toifa.js` — taom toifalari va qo'shilgan shakar taxmini.
- `assets/kalkifit-ekstremal.js` — signallar, seriya va haftalik toifalar (sof funksiyalar).
- Ilovaga ulash: `kalkifit-app.js` (`ex*` funksiyalari).
- Matnlar: `data/maslahatchi-matn.json` (`ex_*` kalitlari). Sarlavhalar ilova lug'atida (`exT_*`).
- Testlar: `tools/test-ekstremal.js` (senariylar, matnlar) va `tools/dizayn/test-ekstremal-ui.mjs` (ekranlar).

## Toifalar

Har taomning bitta toifasi bor.

**«Bo'sh kaloriya» toifalari** (signal shular bo'yicha hisoblanadi):
- shirinlik
- chips va sneklar
- shirin ichimlik (sharbat ham kiradi — JSST ta'rifida sharbatdagi shakar ham «erkin shakar»)
- fastfud
- alkogol

**Oddiy toifalar:** qovurilgan · kolbasa va sosiska · uy va kafe taomlari · go'sht, baliq, tuxum · sut mahsulotlari · non, don · meva va sabzavot · dukkakli va yong'oq · shakarsiz ichimlik · moy va souslar · boshqa.

**Asosiy baza** — `tools/ovqatlar-build.js` har taomga `tf` (toifa) va `sh` (qo'shilgan shakar, g/100 g) maydonlarini yozadi. Toifa taom turidan (`t`) va nom o'zaklaridan aniqlanadi. Natija: 1 387 taom, toifasiz 0.

**Do'kon qatlami** (`tools/dokon-yasa.js`; qatorga uchta ustun qo'shildi: `tf`, `sh`, `fb`). Toifa quyidagi tartibda aniqlanadi:
1. OFF `categories_tags` / `pnns_groups`.
2. Shakar ≥ 4 g/100 ml bo'lgan ichimlik — shirin ichimlik, shakarsiz «zero» — oddiy ichimlik.
3. Nom so'zlari (ruscha va o'zbekcha o'zaklar, so'z boshi bo'yicha: «шоколадный» ichida «кола» topilmaydi).
4. Mahsulot turi belgisi (`fam`).
5. NOVA 4 (ultra qayta ishlangan) va turi noma'lum bo'lsa — tarkibdan: shakar ≥ 20 g → shirinlik; yog' ≥ 20 g va uglevod ≥ 35 g → snek.

Natija (15 289 mahsulot): toifasiz **12,5 %** (faqat OFF toifalari bilan 53,5 % edi).

Shtrix-kod skaneri: `/api/shtrix` OFF'dan `categories_tags`, `pnns_groups_2`, `nova_group`, shakar va kletchatkani qaytaradi, toifani ilova aniqlaydi. O'z taomi va AI yozuvida toifa nomdan aniqlanadi; topilmasa — toifasiz.

**Qo'shilgan (erkin) shakar** — JSST ta'rifi: qo'shilgan shakar, asal, sirop va sharbat. Meva va sutdagi tabiiy shakar kirmaydi (laktoza ≈ 4,7 g/100 g ayiriladi). Yorliqda shakar bo'lsa — o'sha qiymat, bo'lmasa toifa bo'yicha uglevod ulushi:
- konfet, shokolad, murabbo — 85 %;
- muzqaymoq — 70 %;
- pishiriq — 45 %.
Bu taxmin — matnda «~» bilan ko'rsatiladi.

## Ostonalar va manbalar

| Signal | Ostona | Manba |
|---|---|---|
| **Bo'sh kaloriya** (`bosh`) | To'liq kun: ≥ 40 % kunlik kkal va ≥ 400 kkal; ≥ 60 % — kuchli. | DGA 2020–2025: energiyaning ~85 % i ozuqaga boy ovqatdan, qo'shilgan shakar, to'yingan yog' va alkogolga ~15 % qoladi. 40 % — shuning 2,5 baravari. Hall va boshq. 2019 (*Cell Metab* 30:67): ultra qayta ishlangan ovqatda odamlar kuniga ~500 kkal ko'p yeydi. |
| **Oqsil** (`oqsil`) | To'liq kun: < 60 % shaxsiy maqsad va < 0,8 g/kg; < 40 % — kuchli. | IOM DRI 2005 — RDA 0,8 g/kg (minimal ehtiyoj). Kaloriya tanqisligida yo'qotilgan vazn tarkibi: Weinheimer 2010, Krieger 2006, Pasiakos 2013 (`docs/ovqat-sifati.md`). |
| **Qo'shilgan shakar** (`shakar`) | ≥ 15 % reja kaloriyasi; ≥ 20 % — kuchli. JSST chegarasi grammda ko'rsatiladi (10 % reja / 4 kkal). | JSST 2015, *Guideline: Sugars intake for adults and children* — erkin shakar < 10 % energiya (kuchli tavsiya), < 5 % (shartli). |
| **Yog'li kunlar** (`yog`) | **3+ kun ketma-ket** (to'liq kunlar): yog' > 40 % energiya yoki qovurilgan + fastfud ≥ 50 % kkal; 5+ kun — kuchli. Bitta kun uchun signal yo'q. | IOM AMDR: yog' 20–35 % energiya. JSST 2023: to'yingan yog' < 10 %. Hall & Guo 2017: bir xil kaloriyada vazn deyarli bir xil — shuning uchun matnda «X kg» yo'q, faqat kaloriya zichligi (1 g yog' = 9 kkal) va to'yingan yog'. |
| **Kletchatka** (`tola`) | To'liq kun, kkal ≥ 70 % reja, taomlarning yarmidan ko'pida ma'lumot bor: < 40 % me'yor; < 25 % — kuchli. | IOM DRI 2005: 14 g / 1000 kkal (kamida 25 g). Reynolds 2019 (*Lancet* 393:434). |

Qo'shimcha qoidalar:
- **To'liq kun** = kamida 2 yozuv va reja kaloriyasining ≥ 50 %. Bugungi kun uchun bundan tashqari soat 21:00 dan keyin bo'lishi yoki «Kunni yakunlash» bosilgan bo'lishi kerak.
- **Kun tugamagan** — ilova faqat yozilgan qism haqida gapiradi (sarlavha «Hozircha …»). Signal faqat kunning qolgani natijani o'zgartira olmasa chiqadi:
  - **Bo'sh kaloriya:** ≥ 50 % va ≥ max(500 kkal, 30 % reja). Ertalabki pechenye va shirin choy (~330 kkal) signal bermaydi.
  - **Oqsil:** 60 % ga qolgan kaloriya ichida ham yetib bo'lmasa (eng yog'siz oqsil ≈ 0,2 g/kkal). Masalan, 16:00 da 1 950 kkal va 49 g oqsil.
  - **Shakar:** reja kaloriyasiga nisbatan hisoblanadi, shuning uchun ertalab faqat haqiqatan oshganda chiqadi.
  - **Kletchatka va yog'li kunlar:** faqat to'liq kun bo'yicha.
- **Seriya:** shu signal bugun va oldingi 2 to'liq kunda ham bo'lsa (≥ 3 kun) — jiddiyroq ohang (`ex_*_3` kalitlari). Hazil uslubida ham alohida `_3` matnlar bor: emojisiz va jiddiyroq.
- **Spam yo'q:**
  - Bugun ko'pi bilan bitta karta (eng muhimi: bo'sh kaloriya › oqsil › shakar › yog' › kletchatka).
  - ✕ bosilsa, shu tur bugun qaytmaydi (`prefs.ex = { d, s, x }`).
  - Bo'sh kaloriya va oqsil birga bo'lsa — bitta xabar (`ex_bosh_p`).
  - Kun xulosasida ko'pi bilan 2 qator.

## Xabar

- **Sarlavha** — aniq raqamlar, masalan:
  - «Bugun 1 830 kkal — deyarli hammasi chips va shirin ichimlik»;
  - «Hozircha 1 500 kkal, 1 345 tasi — chips va shirinlik»;
  - «Oqsil 19 g — sizga ~130 g kerak».
- **Matn** — oqibat («ehtimol / mumkin» ohangida) va bitta almashtirish. Porsiya `kalkifit-tavsiya.js` dan (`{opK1}` tamaddi ≤ 200 kkal, `{opP1}`, `{opS1}`, `{opL1}`, `{opB1}`).
- **Taqiqlangan:**
  - «kamroq ye» va xavfsiz minimumdan pastga undash;
  - uyaltirish, tana yoki vazn haqida hazil;
  - mutlaq tibbiy da'vo («albatta», «kasallik»);
  - `docs/maslahatchi-uslub.md` dagi iboralar.
  Testlar tekshiradi.
- **Qayerda chiqadi:**
  - Bugun — Maslahat kartasi o'rnida (oddiy qoida kartasidan oldin, yangi karta qo'shilmaydi);
  - kun xulosasi (`#kxList li.ex`);
  - Tahlil → Tarkib: «Eng ko'p kkal bergan toifalar · 7 kun» (top 4, bo'sh kaloriya ulushi, toifasiz ulushi ≥ 5 % bo'lsa).
- Statistika: `ekstremal.korsatildi.<tur>[.qisman][.3kun]`, `ekstremal.yopildi.<tur>`.

## Manbalar
- WHO. *Guideline: Sugars intake for adults and children.* Geneva, 2015.
- WHO. *Saturated fatty acid and trans-fatty acid intake for adults and children.* 2023.
- Institute of Medicine. *Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids.* 2005 (RDA 0,8 g/kg; AMDR yog' 20–35 %; kletchatka 14 g/1000 kkal).
- U.S. Department of Agriculture, HHS. *Dietary Guidelines for Americans, 2020–2025* (≈ 85 % / 15 % energiya chegarasi).
- Hall KD va boshq. Ultra-processed diets cause excess calorie intake and weight gain. *Cell Metab.* 2019;30(1):67–77.
- Monteiro CA va boshq. The UN Decade of Nutrition, the NOVA food classification and the trouble with ultra-processing. *Public Health Nutr.* 2018;21(1):5–17.
- Hall KD, Guo J. Obesity energetics. *Gastroenterology.* 2017;152(7):1718–1727.
- Reynolds A va boshq. Carbohydrate quality and human health. *Lancet.* 2019;393(10170):434–445.
- Weinheimer EM va boshq. *Nutr Rev.* 2010;68(7):375–388; Krieger JW va boshq. *Am J Clin Nutr.* 2006;83(2):260–274; Pasiakos SM va boshq. *FASEB J.* 2013;27(9):3837–3847.

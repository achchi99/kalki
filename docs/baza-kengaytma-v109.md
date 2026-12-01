# KalkiFit v116 — tovuq to'plami, rus uy taomlari, xolodets; qidiruv tuzatishi (2026-12-01)

So'rov (Jamshid, rus tilida): «Русской кухни мало. Курицы очень мало: куриную печёнку не находит, отбивной из курицы нет, котлет по-киевски нет… Рис с овощами — тоже нет»; keyin «холодец» qidirilganda yolg'on moslik («Холодный чай», «Кукси»).

## 1. Avval mavjud bazani tekshirish (dublikat yo'q)

«Нет» deyilganlarning ko'pi **bazada bor edi** — topilmagani sinonim/so'z shakli bo'shlig'i edi:
`kotleta-kiyev` (Котлета по-киевски), `tovuq-otbivnoy`, `tovuq-jigar`, `tovuq-jigar-qov`, `jigar-pashtet`, `tovuq-yurak`, `tovuq-oshqozon`, `tovuq-teriyaki`… Ular **o'zgartirilmadi**; `tools/ovqatlar-alias.json` ga ~300 ta sinonim va so'z shakli qo'shildi
(«куриную печёнку/печенка/печень», «по киевски», «отбивная из курицы/куриная/отбивные», «соленые огурцы», «квашеная капуста», «по-флотски», «жареная картошка», «картофельное пюре»…).
Tayyorlash usuli (qaynatilgan / bug'da / gril / qovurilgan / pechda) — mavjud `usul` oilalarida (`tovuq-kokrak`, `tovuq-kotlet`, `kartoshka`…); alohida taom qilib takrorlanmadi.
Mavjud edi va dublikat qilinmadi: borsh, shi, solyanka, rassolnik, okroshka, pelmeni, makaron po-flotski, grechka (oddiy va go'shtli), gulyash, bliny, sirniki, tvorog zapekankasi, olivye, vinegret, selyodka pod shuboy, mimoza, krabovyy salat, pirojki (kartoshka/karam/go'sht), belyashi, chebureki, kvashenaya kapusta, solyonyy ogurets, suli, manna, osh-tovuq, frikadelli-shurva (suv bilan), sabzavot-ragu, qaynatma-baliq (uxa).

## 2. Yangi taomlar (21 ta)

Qiymat — **USDA FDC SR Legacy** komponentlari bo'yicha standart retsept (`tools/retsept-v109.js`, hisob `tools/retsept-hisob.js`); qo'lda yozilgan raqam yo'q; hammasi ✓ «taxminiy» (±15 %), 100 g tayyor taom uchun. Retseptning o'zi bazadagi `m`/`ms` maydonida (uz+ru) ko'rinadi.

| Taom (id) | kkal/100 g | oqsil / yog' / uglevod | Birliklar |
|---|---|---|---|
| Куриная печень тушёная (со сметаной и луком) (`tovuq-jigar-dimlama`) | 189 | 19.5 / 10.6 / 3 | likop 200 g, porsiya 150 g |
| Куриные сердечки тушёные (со сметаной и луком) (`tovuq-yurak-dimlama`) | 202 | 20.6 / 11.8 / 2.2 | likop 200 g, porsiya 150 g |
| Куриные желудки тушёные (с луком и морковью) (`tovuq-oshqozon-dimlama`) | 157 | 23.5 / 5.3 / 2.6 | likop 200 g, porsiya 150 g |
| Тефтели куриные с рисом (в томатном соусе) (`tovuq-tefteli`) | 106 | 8.4 / 5.8 / 5.4 | likop 250 g, porsiya 200 g, dona 45 g |
| Макароны с курицей (`tovuq-makaron`) | 172 | 10.7 / 5.5 / 19.2 | likop 300 g, porsiya 250 g |
| Рис с курицей (`tovuq-guruch`) | 157 | 8.3 / 4.9 / 19.2 | likop 300 g, porsiya 250 g |
| Картофель с курицей (тушёный) (`kartoshka-tovuq`) | 128 | 7.6 / 5.3 / 12.5 | likop 300 g, porsiya 300 g |
| Гречка с курицей (`grechka-tovuq`) | 130 | 8.8 / 5 / 13.4 | likop 300 g, porsiya 250 g |
| Курица тушёная с овощами (`tovuq-sabzavot`) | 94 | 9.3 / 5 / 2.9 | likop 300 g, porsiya 250 g |
| Курица в сметанном соусе (`tovuq-smetana`) | 134 | 16.4 / 6.6 / 1.4 | likop 250 g, porsiya 200 g |
| Курица с грибами в сметанном соусе (`tovuq-qoziqorin`) | 120 | 14 / 5.8 / 2.6 | likop 250 g, porsiya 200 g |
| Рис с овощами (горошек, морковь, кукуруза, зелень) (`guruch-sabzavot`) | 133 | 2.7 / 2.8 / 23.8 | likop 250 g, porsiya 200 g, kosa 200 g |
| Голубцы с мясом и рисом (в томатном соусе) (`golubtsi`) | 109 | 5.6 / 6.8 / 6.5 | likop 250 g, porsiya 250 g, dona 120 g |
| Ленивые голубцы (`golubtsi-yalqov`) | 120 | 6.5 / 7.6 / 6.7 | likop 250 g, porsiya 250 g |
| Жаркое по-домашнему (мясо с картофелем) (`jarkoe`) | 139 | 7.2 / 6.9 / 12.2 | likop 300 g, porsiya 300 g |
| Вареники с творогом (`vareniki-tvorog`) | 205 | 8.6 / 5.9 / 28.9 | porsiya 200 g, dona 25 g, likop 250 g |
| Вареники с вишней (`vareniki-olcha`) | 176 | 3.7 / 2.2 / 35.5 | porsiya 200 g, dona 25 g, likop 250 g |
| Холодец говяжий (`xolodets-mol`) | 88 | 15 / 2.7 / 0 | porsiya 150 g, likop 200 g, dona 100 g |
| Холодец куриный (`xolodets-tovuq`) | 74 | 11.8 / 2.7 / 0 | porsiya 150 g, likop 200 g, dona 100 g |
| Заливная рыба (заливное из рыбы) (`zalivnoe-baliq`) | 55 | 12 / 0.4 / 0.3 | porsiya 150 g, likop 200 g |
| Капуста тушёная (`kapusta-tushyonaya`) | 64 | 1.3 / 4.3 / 6.4 | likop 250 g, porsiya 200 g |

- **Guruch + sabzavot:** «Рис с овощами» — guruch (pishgan) 75 %, ko'k no'xat 8 %, sabzi 7 %, makkajo'xori 6 %, ukrop 1,5 %, moy 2,5 % (guruch ko'p, sabzavot oz).
- **Xolodets:** mol shinasi (qaynatilgan) 42 % yoki tovuq go'shti 40 % + jelatin 1 % + sho'rva (suv). Health-diet.ru foydalanuvchi yozuvlari bir-biriga zid (40–300 kkal) — ishonchli manba sifatida olinmadi, USDA komponentlaridan hisoblandi.
- **Cho'chqa go'shtli xolodets (an'anaviy) QO'SHILMADI:** bazada cho'chqa go'shtli taom yo'q (qoida: `tools/cheklov-teglar.js`, faqat bekon va pepperoni). «Холодец из свинины» qidirilsa — «Не нашли», o'xshash sifatida mol/tovuq xolodetsi ko'rsatiladi.
- **Makro ↔ kkal:** `tools/test-baza-v109.js` hamma yangi taomda 4·oqsil + 4·uglevod + 9·yog' ni kkal bilan ±10 % ichida tekshiradi.
- Teglar (Yemaydiganlarim): sut (smetana/sariyog), tuxum, glyuten (makaron, vareniki), baliq (zalivnoe); oqsil manbasi — retseptdan. Ikonkalar — `data/ikonka-reja.txt` (`v109-*`, rasm keyin chiziladi).

## 3. Qidiruv tuzatishi (yolg'on moslik yo'q)

Sabab: xatoga chidamli (fuzzy) moslik so'zning **boshiga** ham ishlardi: «холодец» (7 harf) ~ «холодный» ning birinchi 7 harfi (2 harf farq) → «Холодный чай», «Кукси (холодный суп)».

1. `wordsStart` (assets/kalkifit-core.js): fuzzy — faqat **butun so'z** (7+ harfda 2 harfgacha, 5–6 harfda 1 harf). So'z boshiga yaqinlik — faqat 1 harf xato va oxirida 1 harf ortiq («курица» ~ «куриная»). «холодец» ≠ «холодный».
2. `phonSearch` va «bir so'zsiz topiladi» natijalari `.sim = true` bilan belgilanadi (aniq/prefiks/1–2 harf xato moslik YO'Q).
3. Ilova (`resultsHtml`): `.sim` bo'lsa — **birinchi** «Не нашли «…»» qatori (+ «Оценить с помощью ИИ» + «Добавить своё блюдо»), undan **pastda** «Похожие:» / «O'xshashlari:» va o'xshash taomlar. Natija umuman yo'q bo'lsa — «Не нашли «фуагра»» (avval umumiy «Topilmadi»).
4. Admin: shunday so'rov (`.sim` yoki bo'sh) `qtNote` orqali `/api/qidiruv` («topilmagan») va `qidiruv_natijasiz` hisobiga tushadi (avval yolg'on moslik uni yashirardi).
5. Ko'p taomli gap to'liq tanilsa («osh va choy», «холодец и чай») — «Hammasini qo'shish» yetarli, «Не нашли» chiqmaydi (avvalgidek).

## 4. Testlar

`tools/test-baza-v109.js` (manba, Atwater ±10 %, retsept = baza, 47 so'rov 1-o'rinda, 233 sinonim, yolg'on moslik yo'q, sim, teglar, regressiya), `tools/dizayn/test-qidiruv-topilmadi-ui.mjs` (ilova: UZ+RU, tartib «Не нашли» → «Похожие:» → natijalar, /api/qidiruv, 320 px).
Yangilangan: `test-kalkifit` / `test-kalkifit-qoshish` («Topilmadi: «…»»), `test-orinbosar` (1386 taom), `tools/ovqatlar-alias.json`.

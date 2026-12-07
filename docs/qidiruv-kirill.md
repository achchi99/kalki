# KalkiFit qidiruvi — o'zbek kirill / unli normalizatsiyasi (v125)

**Sabab (haftalik «topilmagan qidiruvlar» hisoboti, 2026-12-01…07):** `lego полиэстер`, `medavet tort`, `абло`, `ковок`, `магизли шакалат`, `растигай`, `суп хаш`, `холодец`.

## «холодец» — nega topilmadi
Qidiruv yadrosi ham, bazadagi yozuv ham to'g'ri edi: `xolodets-mol` va `xolodets-tovuq` (v116, 2026-12-01) ru nomi «Холодец говяжий/куриный» va `холодец, студень, заливное…` sinonimlari bilan; hozirgi qurilishda «холодец» ilovada 1-o'rinda chiqadi (ru va uz interfeys, «Yemaydiganlarim: qizil go'sht» bilan ham).
So'rov hisobotda **faqat 2026-12-01 kuni** qayd etilgan (hisobot API'si so'rovlarni kun bo'yicha beradi — `--kun 1…7` bilan aniqlandi) — bu v116 chiqqan kun va aynan «холодец нет» deb shikoyat qilingan sinov kuni. Eng ehtimoliy sabab: qurilmada hali eski baza edi (`/data/ovqatlar.json` SW bilan oldindan keshlanadi, yangi SW keyingi ochilishda faollashadi). Aniq qurilmani ko'rib bo'lmaydi (so'rovlar anonim) — bu taxmin; lekin kod/indeks xatosi emas: boshqa kun qaydlari yo'q, hozirgi qurilishda hammasi topiladi. v116+ barcha taomlar (25 ta) uz / ЎЗ (translit) / ru nomi va sinonimlari bo'yicha tekshirildi — hammasi topiladi (`tools/test-qidiruv-kirill.js`, 6-bo'lim).

## «fold» — ikkinchi urinish
`assets/kalkifit-core.js` → `fkey()` (key() dan alohida). **Faqat aniq natija bo'lmaganda** va faqat asosiy so'rovda (imlo/klaviatura variantlarining ichki qidiruvlarida emas) ishlaydi; imlo xatosi (`pass(true)`) dan OLDIN.

| Qoida | Misol |
|---|---|
| қ ≡ к ≡ q | қовоқ = ковок = qovoq |
| ғ ≡ г ≡ g' | мағиз = магиз = mag'iz |
| ҳ ≡ х ≡ x ≡ h | ҳаш = хаш = xash |
| ў ≡ у ≡ o' | ўрик = урик = o'rik |
| о ≡ а | шоколад = шакалат |
| е ≡ и (э, ы) | расстегай = растигай |
| qo'sh undosh bitta | расстегай = растегай |
| so'z OXIRIDA д ≡ т | шоколад = шоколат |
| so'z tartibi | суп хаш = хаш суп = хаш |

**Yolg'on moslik yo'q:** 5 harfgacha so'z — faqat butun so'z fold bo'yicha teng; so'z boshi — 6+ harfda; 1 harf imlo xatosi — 7+ harfda (butun so'z, birinchi harf bir xil, faqat BITTA nom/sinonim ichida). `шпроты ≠ sprite`, `конти ≠ konteyner`, `g'ilak ≠ gilos`, `Roshen конфеты ≠ Ferrero`.
`абло` — aniq moslik emas: fonetik («Balki») qidiruvda so'z boshidagi y-glayd (`яблоко ≈ абло`) e'tiborga olinadi → «Не нашли» + olma/яблоко o'xshashlari.

## Baza
Yangi: `xash` (Хаш), `rasstegay-baliq`, `rasstegay-goshtli` (`tools/ovqatlar-kengaytma8b.js`, USDA SR Legacy komponentlaridan retsept hisobi, «taxminiy»; xash — mol shinasi + qorni, oyoq (USDA'da yo'q) hisobga olinmagan). Sinonimlar: «medovik tort», «mag'izli shokolad» (`tools/ovqatlar-alias.json`).

## Haftalik hisobot
`tools/qidiruv-hisobot.js` har so'z yonida ilovada nima taklif qilinishini ko'rsatadi: ✅ aniq · ≈ Balki (nomlari bilan) · 🏬 do'kon qatlami · ⭕ bo'sh (haqiqiy bo'shliq). Ko'p so'zli so'rov to'liq topilmasa — qismlar alohida.

## Testlar
`tools/test-qidiruv-kirill.js` (qoidalar ± yolg'on moslik, 8 so'z, v116+ taomlar, 200 nomli sinov oldin/keyin — `tools/dokon/sinov-200-asos.json`, hisobot). 200 nomli sinov: aniq natijasiz — asosiy baza 107 (53,5 %) → do'kon qatlami bilan 12 (6 %) — o'zgarmadi; 200 nomning natijalari 200/200 bir xil; 10 714 ta nom/sinonim so'rovidan o'zgargani yo'q (yangi taomlar qo'shilgan 12 tasidan tashqari).

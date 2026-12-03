# KalkiFit lug'ati (v123)

Har tushuncha uchun BITTA nom — ilovaning hamma joyida (tugma, sarlavha, izoh, maslahat, yangilik) shu nom ishlatiladi.
ЎЗ ustuni UZ dan avtomatik (`assets/translit.js`) olinadi — alohida yozilmaydi.

**Test:** `tools/test-lugat.js` (`npm run test:tez` da har doim). U shu jadvalni o'qiydi:
- «Eski nomlar» ustunidagi har bir so'z (`=` bilan boshlangani — faqat butun satr bo'lib kelganda, ya'ni holat yorlig'i sifatida) ilova matnlarida (`assets/kalkifit-*.js` dagi satrlar, `data/maslahatchi-matn.json`,
  `data/hazillar.json`, `data/eslatmalar.json`, yangiliklarning v123 dan keyingi yozuvlari) uchrasa — YIQILADI;
- UZ va RU nomi ilovada kamida bir marta uchrashi shart.

Yangi nom qo'shsangiz yoki o'zgartirsangiz — avval shu jadvalni yangilang. Ustunlar `|` bilan ajratiladi, eski nomlar `;` bilan.

| Tushuncha | UZ | ЎЗ | RU | Eski nomlar (endi ishlatilmaydi) |
|---|---|---|---|---|
| Rasmdan ovqat qo'shish | Rasmga olish | Расмга олиш | Сфотографировать | Rasm bilan qo'shish; Rasmdan (AI); Taom rasmi; Добавить по фото; По фото (ИИ); Фото блюда; Сделать фото |
| Ovoz bilan qo'shish | Aytib berish | Айтиб бериш | Сказать голосом | Ovoz bilan qo'shish; Ovoz bilan aytish; Ovoz bilan qo'shing; Добавить голосом; Добавляйте голосом |
| Tez-tez yeyiladigan ovqatlar | Odatdagi ovqatlarim | Одатдаги овқатларим | Привычная еда | Kechagidek / tez-tez; Как вчера / часто; Мои обычные приёмы пищи |
| Kafe menyusidan tanlash | Kafe menyusi | Кафе менюси | Меню кафе | Menyudan tanlash; Выбор по меню |
| Kun holati: me'yorda | me'yorda | меъёрда | в норме | =Maqsadda; =Maqsadga yaqin; =В цель; =Близко к цели |
| Kun holati: kam | kam | кам | мало | =Kamroq; =Pastroq; =Ниже цели |
| Kun holati: ko'p | ko'p | кўп | много | =Ko'proq; =Yuqoriroq; =Выше цели |
| Kun holati: minimumdan kam | juda kam | жуда кам | очень мало | =minimumdan kam; =ниже минимума |
| Kun holati: chala yozilgan | to'liq emas | тўлиқ эмас | не полностью | =Qisman; =Частично; =записано не всё; =Qisman yozilgan; =Частично записано; =Qisman / davom etmoqda; =Частично / день идёт |
| Kun holati: yozuv yo'q | yozilmagan | ёзилмаган | не записано | =Ma'lumot yo'q; =Нет данных |
| Hafta: Tahlil'dagi kunlar bloki (sarlavha; ichida «Shu hafta» / «O'tgan hafta») | Hafta | Ҳафта | Неделя | =Haftam; =Моя неделя |
| Hafta: kadrma-kadr hafta xulosasi (yakshanba) | Hafta xulosasi | Ҳафта хулосаси | Итоги недели | Haftangiz; Hafta hikoyasi; Ваша неделя; История недели |
| Hafta: 7 kunlik kaloriya chegarasi | Haftalik me'yor | Ҳафталик меъёр | Недельная норма | Haftalik byudjet; Hafta byudjeti; Бюджет недели; бюджет недели; бюджета недели |
| Ketma-ket yozilgan kunlar | ketma-ket kun | кетма-кет кун | дней подряд | Seriya; seriya; Серия; серия; Серии |
| Oqsil, yog', uglevod (birga) | Oqsil, yog', uglevod | Оқсил, ёғ, углевод | Белки, жиры, углеводы | Makrolar; makrolar; Макросы; макросы; Tarkib uchun; Для состава; =Tarkib; =Состав |
| Maslahat nimaga asoslangani | Hisobga olindi | Ҳисобга олинди | Учтено | Asos:; Основа: |
| Kun yakunida — nimaga e'tibor berish | E'tibor bering | Эътибор беринг | Обратите внимание | Og'di; Отклонение |
| Vazn bashorati | Shunday davom etsam nima bo'ladi? | Шундай давом этсам нима бўлади? | Что будет, если так продолжать? | Bu menga nima qiladi; Что это даёт мне |
| «Nega ozolmayapman» tahlili | Nega vazn tushmayapti? | Нега вазн тушмаяпти? | Почему вес не снижается? | Nega ozolmayapman; Почему я не худею; Почему не худею |
| Ovqat sifati (0–100) | Ovqat sifati | Овқат сифати | Качество еды | Ovqatlanish sifati; Качество питания |
| Kunni yakunlash tugmasi | Kun yakuni | Кун якуни | Завершить день | — |
| Kun oxiridagi xulosa kartasi | Kun xulosasi | Кун хулосаси | Итог дня | Kun yakuni kartasi |
| Maslahatchi sozlamasiga havola | Maslahatchini sozlash | Маслаҳатчини созлаш | Настроить советника | — |

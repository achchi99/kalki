# KalkiFit v123 — tushunarlilik auditi bo'yicha tuzatish

Yangi funksiya qo'shilmadi: faqat birlashtirish, qayta nomlash, olib tashlash, tartiblash. «Iliq» uslubi o'zgarmadi.
Lug'at — `docs/lugat.md` (test: `tools/test-lugat.js`).

## Nima o'zgardi (sabab — kodda topilgani)

| Band | Kodda topilgan sabab | Tuzatish |
|---|---|---|
| Lug'at | Bir tushuncha uchun 2–5 ta kalit (`ft_rasm`, `phT`, `qPhoto`, `adP_ras`…), ba'zilari ikki marta e'lon qilingan (`ft_ovozH` 158- va 351-qatorlarda) | Hammasi `docs/lugat.md` dagi bitta nomga; test eski nomni ushlaydi |
| Kirish | `kalkifit-intro.js`: 3 slayd + 4-chi `lolaPick` (maslahatchi) | 2 slayd; maslahatchi — standart, birinchi maslahat kartasida «Maslahatchini o'zgartirish» |
| Jins ekrani sakrashi | Homiladorlik qatori va «Keyinroq» tugmasi faqat jins tanlangach qo'shilardi | Ikkalasi doim chiziladi (`visibility:hidden`), joy oldindan band |
| «Hafta xulosasi»ga ikki kirish | Hafta blokida «Hafta hikoyasi» tugmasi va pastda «Haftangiz» kartasi — bitta narsa | Bitta kirish: «Hafta xulosasi» kartasi (tugma olib tashlandi) |
| Tahlil «yana N kun» | 6 ta mustaqil chegara: hafta (2), tarkib (2/7), bashorat (7), «Nega…» (tlAn), oqsil manbalari (3), omillar (vazn) | Bitta qoida: 28 kunda 3 to'liq kun → tepada bitta progress; keyin faqat eng yaqin bitta keyingi qadam; ma'lumoti yo'q kartalar yashirin |
| «0/0», «— sifat» | `KalkiTahlil.page` ball yo'q bo'lsa ham chizardi | Bo'sh qiymat chizilmaydi; kalendardagi «O'rtacha —» ham |
| Bugungi ovqatlar takrori | `diaryHtml` bugun uchun ham `mealsHtml` | Bugun — «Bugungi ovqatlar» havolasi; kunlar orasida yurish qoldi |
| «Qo'lda kiritiladi…» | Veb rejimida `stepsHtml()` faqat izoh bloki chiqarardi | Tahlil'dan olib tashlandi (Bugun'da qadam kartasi bor) |
| Namuna (?demo=1) | 1 kunlik holat | 21 kun: haqiqiy taomlar, qadam, suv, vazn, to'y kuni, chala kun, yozilmagan kun |
| Kun tasmasi ≠ hafta | Bugun: oxirgi 7 kun; Tahlil: dushanba–yakshanba | Bugun ham dushanba–yakshanba («Shu hafta»), kelajak kunlar xira |
| −5 540 → 2 336 | `startN = prev.n` — oldingi kun ortiqcha bo'lsa ishora boshqa | Ishora o'zgarsa 0 dan |
| Ochilishdagi toast | `lpTipOnce` birinchi render'da | `hintOnce`: karta to'liq ko'ringanda, surilganda, seansda bittadan |
| «47 Sifat» | Mitti yorliq halqa burchagida, raqam medal ichida | «Ovqat sifati 47/100» — BJU kartasining kletchatka qatorida (burchakda 320–375 px da sig'masdi; alohida qator bosh ekranni uzaytirardi); bosilsa — nima ekani va hisobi |
| Makro ▾ | Rangli uchburchak, izohsiz | So'z (kam · me'yorda · ko'p); kun davomida (20:00 gacha) so'zsiz — «kam» deyilmaydi |
| «Tushlikni yozishni unutmang» | Shablonlar soat/yozuvni tekshirmasdi | `MS.holatOk` filtr + `say({ ok })`; 760 shablon testda |
| Kun xulosasi | Maslahat bo'limi uni har doim majburan chizardi | Faqat 21:00 dan yoki «Kun yakuni» bosilgach; past kunda «Yaxshi tomoni» yo'q |
| Maslahatchi sozlamalari | Maslahat'da qiyofa + uslub, Profil'da yana uslub | Hammasi Profil → «Maslahatchi»; Maslahat'da bitta havola |
| «Yana» 27 band | `moreHtml` 5 guruh, «+» va Bugun takrorlari | 14 band, 3 guruh |
| Til tugmasi | Bugun sarlavhasida `hdLangHtml()` yo'q edi | Qo'shildi |

| Maslahatchi avatari rangi | Avatar foni karta ohangidan (`--tn1`: ko'k/yashil/sariq) olinardi | Hamma joyda brend gradienti (`--lola-a1/a2`) |

## Shubhalanib tegmagan joylar

- `kalkifit-maslahat.js` ichidagi zaxira `TX` matnlari (JSON kalit bo'lmasa ishlatiladi) — holat filtridan o'tmaydi.
- «Hafta xulosasi» hikoyasi slaydlari ichidagi matnlar — faqat nom almashtirildi, mazmuni tekshirilmadi.
- Afsona o'yinidagi «qisman» (to'g'ri / qisman / afsona) — boshqa tushuncha, kun holati emas; qoldirildi.
- Eski yangiliklar yozuvlari (v122 gacha) — tarix, eski nomlar o'zgartirilmadi (lug'at testi faqat v123 dan keyingilarni tekshiradi).
- «Yo'lim» bloki nomi va halqadagi «Kunlik maqsad» (13 px — talab ≥12 px allaqachon bajarilgan) o'zgartirilmadi.
- Kun tasmasi dushanbadan boshlangani uchun dushanba kuni kechagi kunga o'tish ‹ bilan (2 bosish).
- RU: «Макросы» o'rniga «Белки, жиры, углеводы» (uzunroq; «БЖУ» qisqartmasi tanlanmadi).
- Bir martalik maslahatlar faqat foydalanuvchi o'zi surganda chiqadi — umuman surmasa, ko'rinmaydi.

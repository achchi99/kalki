# Faollik: aytilgan va haqiqiy (v121)

Jamshid: «Odam "8 000 qadam, haftada 3 mashg'ulot" deydi, aslida 5 000 yuradi — me'yor esa 8 000 ga hisoblangan, natija bo'lmaydi. Har hafta solishtirib, me'yorni haqiqatga moslash kerak.»

Fayllar:
- `assets/kalkifit-faollik.js` — sof hisob;
- `kalkifit-app.js` — `fk*` funksiyalari (Bugun kartasi, savol, qabul);
- matnlar — `data/maslahatchi-matn.json` (`fk_*` kalitlari), sarlavha va tugmalar — ilova lug'atida (`fkT_*`, `fkOpt*`, `fkD*`);
- testlar — `tools/test-faollik.js` (senariylar, 162 matn), `tools/dizayn/test-faollik-ui.mjs`, `test-sigmaslik` (`faollik-karta`).

## Aytilgan faollik
Me'yor shu faollikka hisoblangan. Umumiy faollik darajasi (1–5) qadam va mashg'ulotni aniq aytmaydi — bunday foydalanuvchi solishtirilmaydi (savol ham berilmaydi). Aniq solishtiruv uchun «Aniq maqsad» rejasi kerak.

| Manba | Qadam (aytilgan) | Koeffitsient | Mashg'ulot |
|---|---|---|---|
| «Aniq maqsad» rejasi | band bazasi: o'tirib 5 000 · turib/yurib 7 500 · ko'p yurish 10 000 | 1,35 / 1,60 / 1,85 | `reja.ex` (haftasiga n × daqiqa) — me'yor ichida |
| Android ish turi | xuddi shu bandlar | xuddi shu | yozilgan mashg'ulot krediti alohida |

## Haqiqiy faollik
Haftasi — dushanbadan yakshanbagacha.

- **Qadam** — kunlik qadam: Health Connect (`prefs.qa = 'on'`) yoki qo'lda kiritilgan.
  - **Telefon uyda qolgan kunlar** (qadam < 500 yoki ma'lumot yo'q, Health Connect ulangan bo'lsa) hisobdan chiqariladi va xabarda soni aytiladi.
  - Haftada < 4 ishonchli kun bo'lsa — qadam bo'yicha xulosa yo'q.
- **Mashg'ulot** — haftada yozilgan mashg'ulotlar soni.
- **Qadam manbai yo'q** (iPhone PWA, ruxsat berilmagan, qo'lda ham kiritilmagan) — **taxmin qilinmaydi**. Haftada bir marta qisqa savol beriladi: mashg'ulotlar soni (0–5+) va o'rtacha qadam (5 band: 2 500 / 4 000 / 6 000 / 8 500 / 11 000). Javob shu hafta uchun haqiqiy qiymat bo'ladi (`prefs.fk.ans`).

## Farq va taklif
- **Kkal farqi** (taxmin):
  - qadam — `BMR × (aytilgan koeffitsient − PAL(haqiqiy qadam))`. PAL bandlar orasida chiziqli: 5 000 → 1,35; 7 500 → 1,60; 10 000 → 1,85 (FAO/WHO/UNU 2004 PAL, Tudor-Locke qadam toifalari);
  - mashg'ulot — `n × daqiqa / 60 × (MET − 1) × kg / 7 × 0,7` (reja bilan bir xil formula).
- **Shart:** qadam yoki mashg'ulot bo'yicha farq **≥ 20 %**, kkal farqi ≥ 50, va **2 hafta ketma-ket** bir yo'nalishda. Bitta yomon hafta bo'lsa — hech narsa chiqmaydi.
- **Taklif** — avtomatik emas, ikki yo'l:
  1. Me'yorni −N kkal qilish (shaxsiy tuzatish `profile.corr`). Faollik oshgan bo'lsa — me'yorni KO'TARISH.
  2. Faollikni qaytarish: kuniga +Q qadam (500 ga yaxlitlanadi, 100 qadam ≈ 1 daqiqa yurish) yoki rejadagi mashg'ulotlar soni. Bu yo'l qadam maqsadini oshiradi, me'yorni o'zgartirmaydi.
- **Maqsad muddatiga ta'sir** (ozish rejasi): qolgan kg × 7 700 / kunlik defitsit — «hozirgidek», «−N kkal bilan», «+Q qadam bilan (rejadagidek)» sanalari.

## Ikki marta hisoblamaslik (QAT'IY)
1. **Adaptiv me'yor** ma'lumoti yetarli bo'lsa (foydalanish ≥ 28 kun, oxirgi 28 kunning ≥ 80 % i to'liq yozilgan, ≥ 4 vazn) — u **asosiy manba**. Haqiqiy sarf ovqat va vazn trendidan olinadi, faollik farqi u yerda allaqachon bor. Shuning uchun faollik solishtiruvi faqat sababni tushuntiradi (`fk_tushun`), me'yor alohida o'zgartirilmaydi.
2. **Qadam krediti** yoqilgan bo'lsa (ish turi / reja + qadam manbai, `S.jobOn`), bazadan ortiq qadam har kuni me'yorga allaqachon qo'shiladi. Shuning uchun qadam uchun KO'TARISH taklifi yo'q. Bazadan kam qadam kreditda ayirilmaydi — pasaytirish faqat shu taklif orqali.
3. **Mashg'ulot:**
   - reja bo'lsa — mashg'ulot me'yor ichida (yozilgan mashg'ulot krediti qo'shilmaydi), shuning uchun solishtiriladi;
   - reja bo'lmasa — yozilgan har mashg'ulot krediti allaqachon qo'shiladi, solishtirilmaydi.

## Xavfsizlik
- Bir o'zgarish **≤ 150 kkal**. 14 kunda bir martadan ko'p emas (`prefs.fk.last`).
- **Minimal kkal'dan past emas** (erkak 1 500, ayol 1 200). Minimumgacha 60 kkal qolgan bo'lsa — faqat 60. Minimumda — faqat faollik yo'li (`fk_min`).
- **Homiladorlik, emizish, 18 yoshgacha (va TVI < 18,5)** — pasaytirish yo'q, faqat faollik yo'li.
- Karta yakshanba 18:00 dan dushanba oxirigacha chiqadi (haftalik xulosa bilan birga, `mkEnd`). Bugun'dagi yagona kartalar uyasida — «Nazorat tortish» kartasidan keyin turadi. ✕ yoki tanlov — shu hafta qaytmaydi.

## Matnlar
- Uslublar: hazil / jiddiy / qattiq; tillar: uz, ru (ЎЗ — avtomatik translit).
- Har xabarda aniq raqam bor: aytilgan va haqiqiy qadam, kkal, daqiqa.
- Uyaltirish va «kamroq ye» yo'q — testda tekshiriladi.
- Statistika: `faollik.taklif.<down|up>[.adaptiv]`, `faollik.savol.*`, `faollik.qabul.*`, `faollik.yopildi`.

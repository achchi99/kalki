# KalkiFit v117 — «Aniq maqsad» (reja, nazorat tortish, xavfsizlik)

Tester fikri (Jamshid): «Tez/sekin ozish — noaniq. Aniq maqsad va muddat: 90 kg → 3 oyda 80 kg. Faollik batafsil. Har 2 haftada nazorat:
"88 bo'lishing kerak edi — necha?" Orqada bo'lsa — sababini topsin. Qayerda to'xtashni bilay».

## Fayllar

| Fayl | Nima |
|---|---|
| `assets/kalkifit-reja.js` | Sof hisob (DOM yo'q): reja, xavfsizlik, haqiqiy sarf (adaptive TDEE), nazorat tahlili, SVG grafik |
| `assets/kalkifit-maqsad.js` | Interfeys: chek-list (6 qadam), nazorat oynasi, Bugun kartasi, Yo'lim bloki, taklif, haftalik jumla |
| `assets/kalkifit-core.js` | `profile.reja` → `plan()`: NEAT koeffitsienti + mashg'ulot + defitsit; `cleanReja`, oqsil 2,0 g/kg |
| `assets/meyor-core.js` | `meyor(p, {add, delta})`, `restrictions` → `emiz` (emizish) |
| `functions/api/push/[amal].js` | `POST /api/push/nazorat` — keyingi nazorat sanasi (`push_holat`, kalit `nz:<id>`, migratsiyasiz) |
| `tools/push-yubor.js` | `nazoratYubor` — `--eslatma` cron (har 5 daqiqa) ichida, mahalliy 09:00 dan |

## Formulalar

- **BMR** — Mifflin–St Jeor (ilovaning o'zi, `S.bmrRaw`).
- **Kundalik faollik (NEAT)** — PAL koeffitsienti, Android «ish turi» bilan bir xil (`LIM.JOB`, FAO/WHO/UNU 2004 + Tudor-Locke qadam toifalari):
  o'tirib ishlash 1,35 (< 5 000 qadam) · turib/yurib 1,60 (5–9 ming) · ko'p yurish/og'ir ish 1,85 (9 000+). Oxirgi 14 kunda ≥ 5 kun qadam bo'lsa — o'rtachasidan taklif.
  Qadam manbasi yoqilgan bo'lsa (Android/qo'lda) — shu darajaning qadam bazasidan ortig'iga odatdagi qadam krediti.
- **Mashg'ulot** — 2024 Adult Compendium MET: kuch 5,0 (02052) · HIIT 8,0 (02040) · kardio 7,0 (12020) · sport o'yini 7,0 (15605).
  Kunlik o'rtacha = n × daqiqa/60 × (MET − 1) × kg / 7 × 0,7 (ilovadagi mashg'ulot krediti bilan bir xil ehtiyot koeffitsienti).
  Reja bo'lsa yozilgan mashg'ulot krediti qo'shilmaydi (mashg'ulot allaqachon limitda).
- **Sarf** = BMR × PAL + mashg'ulot + shaxsiy tuzatish (`corr`).
- **Defitsit** = sur'at (kg/hafta) × 1 100 kkal/kun (1 kg ≈ 7 700 kkal). Limit = sarf − defitsit, pastki chegaradan past emas.
- **Oqsil**: rejada kuch yoki HIIT haftada ≥ 2 → 2,0 g/kg (ISSN 2017: 1,6–2,2), aks holda 1,6; vazn — tavsiya vazni (TVI > 27 bo'lsa TVI 25 vazni).
- **Prognoz chizig'i** — boshlanishdan maqsad sanasigacha to'g'ri chiziq; nazorat nuqtalari har 14 (yoki 7) kunda.

## Xavfsizlik

| Qoida | Qiymat |
|---|---|
| Sur'at | ozishda ≤ 1 % vazn/hafta va ≤ 1 kg/hafta; vazn olishda ≤ 0,25 kg/hafta |
| Juda tez maqsad | rad emas: xavfsiz sur'atdagi **real sana** taklif qilinadi («Shu sanani olish»), reja shu sana bilan |
| Kaloriya | erkak ≥ 1 500, ayol ≥ 1 200 kkal; shu sabab sekinroq bo'lsa — real sana shunga ko'ra |
| Maqsad vazn | TVI ≥ 18,5 (65+ yosh: ≥ 22) — pastroq qo'yilmaydi, tushuntirish bilan |
| Yumshoq ogohlantirish | maqsad TVI < 20 (65+: < 23) — shifokor/dietolog bilan maslahat |
| Ozish rejimi yo'q | 18 yoshgacha, homiladorlik, emizish, hozirgi TVI < 18,5 |
| Maqsadga yetildi | trend ≤ maqsad + 0,2 kg → tabrik, **saqlash rejimi** (defitsit 0), nazoratlar to'xtaydi, «bundan pastga tushish shart emas» |

## Nazorat tortish

Har 14 kun (foydalanuvchi 7 ga o'zgartira oladi). Bugun'da karta (eng yuqori ustuvorlik), push (veb) / lokal bildirishnoma (Android, 09:00).

Javobdan keyin — **trend** (Holt, `KalkiPlato.trend`), bitta tortish emas. `gap = (trend − rejadagi) × yo'nalish`: ≤ −0,4 kg oldinda, ≥ +0,4 kg orqada.

Orqada bo'lsa — sabablar (aniq ma'lumot bilan):

1. **Yozilmagan kunlar** (≥ 3 yoki ≥ 20 %): qaysi kunlar; «O'sha kunlari nima bo'ldi?» — bayram/mehmondorchilik · kasal · unutdim.
   Bayram yoki kasal — reja o'zgarmaydi; yozilmagan kunlar ≥ 3 bo'lsa haqiqiy sarf xulosasi qilinmaydi (noma'lum kkal).
2. **Me'yordan ortiq**: yozilgan to'liq kunlarda o'rtacha kkal > reja + 100; necha kun +10 % dan ko'p.
3. **Faollik noto'g'ri** — haqiqiy sarf (adaptive TDEE) rejadagidan ≥ 150 kkal kam: reja shunga moslanadi (`corr`).
4. **Shifokor**: yozuvlar to'liq, me'yor saqlangan, lekin 28+ kun trend ≤ 0,4 kg — murojaat tavsiyasi (tashxis emas).
5. Aks holda — «suv sababli 1–2 hafta kechikish oddiy».

Har nazoratdan keyin me'yor qayta hisoblanadi: qolgan kg / qolgan haftalar → sur'at (chegaralar bilan), limit **±150 kkal dan ko'p o'zgarmaydi**,
xavfsiz sur'atda ulgurmasa — yangi maqsad sanasi. Qo'lda oqsil qo'yilgan bo'lsa — tavsiya sifatida.

### Haqiqiy sarf (adaptive TDEE)

Energiya balansi: `vazn = v₀ + (yeyilgan − sarf × kun) / 7 700`. Oyna 28 kun (bugun kirmaydi), to'liq kunlar ≥ 70 %, tortish ≥ 4 ta va ≥ 10 kunlik oraliq.
`y = vazn − (shu kungacha yeyilgan kkal)/7 700` ga eng kichik kvadratlar bilan to'g'ri chiziq → sarf = −qiyalik × 7 700.
Yozilmagan kun iste'moli to'liq kunlar o'rtachasi bilan to'ldiriladi (alohida «pog'ona» o'zgaruvchisi sinovda yomonroq: σ 163 vs 56 kkal).

Sinov (`tools/test-reja.js`): 200 sintetik oy, haqiqiy sarf 2 400, iste'mol 1 900 ± 250, 2 kun yozilmagan, tortish shovqini σ 0,3 kg →
mediana xato 38 kkal, 90 % holatda ±95 kkal ichida, eng yomoni 178. Bu 28 kunlik oynaning statistik chegarasi: σ 0,3 kg tortishda ±100 kkal faqat ~90 % holatda kafolatlanadi.

## Ko'rinish

- **Chek-list** (Profil, Tahlil «Yo'lim», bir martalik taklif): Men → Maqsad (sana yoki sur'at: sekin 0,25 / o'rtacha 0,5 / tezroq ≈1 % — eski tez/sekin tanlovi shu yerda) →
  Faollik → Mashg'ulot (tur, haftada necha, davomiyligi) → Nazorat (14/7, eslatma) → Hisob (kkal, BJU, sur'at, sarf tarkibi, prognoz grafigi, nazorat nuqtalari).
- **Tahlil «Yo'lim»** — asosiy element: holat chipi (oldinda — yalpiz, orqada — iliq to'q sariq), reja (punktir) vs trend (rangli, chiziladi), nazorat nuqtalari, keyingi nazorat (sariq, pulsatsiya), maqsadgacha qolgan.
- **Haftangiz** (maqsad slaydi) va **maktub**: «Rejadan 0,4 kg oldindasiz / 0,6 kg orqadasiz» + qisqa sabab (yozilmagan kunlar yoki o'rtacha kkal).
- Profil: reja bo'lsa faollik/maqsad chiplari o'rniga «Aniq maqsad: 80 kg · 3-mart» qatori; «Emizyapman» belgisi.

## Statistika (`stEv('maqsad', …)`)

`chek_ochildi.<manba>`, `boshlandi` / `ozgartirildi` / `toxtatildi`, `mashq.<tur>`, `neat.<daraja>`, `nazorat_ochildi`, `nazorat.<oldinda|rejada|orqada>`, `sabab.<k>`, `javob.<k>`, `yetdi`, `taklif.*`; push — `push_bosildi/nazorat`, server `eslatma/nazorat.yuborildi`.

## Testlar

`reja` (formulalar, xavfsizlik, adaptive TDEE, nazorat holatlari, shovqin), `maqsad-ui` (chek-list, 3 nazorat holati, Yo'lim, xavfsizlik UI, taklif), `nazorat-push` (API + cron),
`sigmaslik` (7 yangi senariy `maqsad-*`), `til-aralash` (chek-list 6 qadam, 3 rejim).

## v121: faollik — aytilgan va haqiqiy
Har yakshanba rejadagi faollik (qadam bandi, mashg'ulotlar) haqiqiy bilan solishtiriladi; 2 hafta ketma-ket ≥ 20 % farq — taklif (≤ 150 kkal yoki faollikni qaytarish). Batafsil: `docs/faollik.md`.

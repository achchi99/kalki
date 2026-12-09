/* kalki.uz — "KalkiFit" ilovasi (vanilla JS): kaloriya, ovqat va qadam. Hisob: assets/kalkifit-core.js, umumiy komponentlar: assets/app-kit.js.
 * Saqlash: localStorage "kalki_fit". Yozuvlar qurilmada saqlanadi (AI, statistika, takliflar va zaxira uchun nima yuborilishi — docs/maxfiylik-audit.md). Baza: data/ovqatlar.json (lazy). */
(function () {
  'use strict';
  if (/jsdom/i.test(navigator.userAgent || '')) return;      // prerender (jsdom) ilova DOM'ini HTML'ga pishirmasin
  var S = window.KalkiFit, Dt = S && S.dates; if (!S || !window.RzKit) return;
  var LS = 'kalki_fit', LS_IMPORT = 'kalki_fit_import', LS_CID = 'kalki_fit_cid', DAY_MS = 86400000;
  var OLD = { 'kalki_fit': 'kalki_salomat', 'kalki_fit_import': 'kalki_salomat_import', 'kalki_fit_cid': 'kalki_salomat_cid' };   // eski nom (Salomat): preview foydalanuvchilari ma'lumoti yo'qolmasin
  function lsGet(k) { try { var v = localStorage.getItem(k); if (v == null && OLD[k]) { v = localStorage.getItem(OLD[k]); if (v != null && k !== 'kalki_fit_import') localStorage.setItem(k, v); } return v; } catch (e) { return null; } }
  var D = {
    uz: {
      obLater: 'Keyinroq', obLater2: "Keyinroq — o'rtacha me'yor bilan boshlash", txChip: "Hisobni sizga moslaymiz · Profilni to'ldirish", txP: "Me'yoringiz taxminiy", obYq2: "Yemaydigan narsangiz bormi?", obYh2: 'Belgilangan taomlar sizga taklif qilinmaydi. Hech narsa tanlamasangiz ham bo\'ladi.', obYno: "Yo'q, hammasini yeyman", obYgo: 'Davom etish', txT: "Me'yoringiz taxminiy — 30 soniyada aniqlashtiring", txBtn: 'Aniqlashtirish', sldMinus: 'Kamaytirish', sldPlus: "Ko'paytirish", sldEdit: 'Aniq qiymatni yozish',
      appName: 'KalkiFit', navToday: 'Bugun', navFood: 'Ovqat', navSteps: 'Qadam', navMe: 'Men', add: "Ovqat qo'shish", kcal: 'kkal', gram: 'g', km: 'km',
      today: 'Bugun', apkT: 'Android ilovasini yuklab olish', apkH: "Telefoningizga o'rnatiladigan ilova (APK)", jClose: 'Yopish (bugun uchun)', yesterday: 'Kecha', back: 'Orqaga', next: 'Keyingi', start: 'Boshlash', save: 'Saqlash', cancel: 'Bekor qilish', del: "O'chirish", close: 'Yopish', confirm: 'Tasdiqlash', later: 'Keyinroq', saved: 'Saqlandi', del1: "Yozuv o'chirildi",
      mealb: 'Nonushta', meall: 'Tushlik', mealds: 'Kechki ovqat', mealss: 'Tamaddi', meald: 'Kechki ovqat', meals: 'Tamaddi',
      o1q: 'Jinsingiz?', male: 'Erkak', female: 'Ayol', preg: 'Homiladorman yoki emizikli onaman', o2q: 'Yoshingiz nechida?', o2h: "Faqat kunlik me'yorni hisoblash uchun.", o3q: "Bo'yingiz necha sm?", o4q: 'Vazningiz necha kg?', o4h: 'Lineykani suring yoki − / + bosing. Taxminiy qiymat ham bo\'ladi.', o3h: 'Lineykani suring yoki − / + bosing.',
      o5q: "Kuningiz qanday o'tadi?", o6q: 'Maqsadingiz?', errAge: '10 dan 100 gacha yozing', errHeight: '120 dan 230 gacha yozing', errWeight: '30 dan 250 gacha yozing',
      a1: "Ko'proq o'tiraman", a1h: "Ofis yoki uyda ishlayman, kam yuraman", a2: 'Yengil faol', a2h: "Ozgina yuraman yoki haftada 1–2 mashq", a3: "O'rtacha faol", a3h: 'Haftada 3–5 mashq', a4: 'Juda faol', a4h: 'Deyarli har kuni mashq', a5: "Og'ir jismoniy mehnat", a5h: "Kun bo'yi oyoqda, og'ir ish",
      gkeep: 'Vaznni saqlash', gkeepH: "Hozirgi vaznni ushlab turish", gslow: 'Sekin kamaytirish', gslowH: 'Haftasiga ≈ 0,25 kg', glose: 'Kamaytirish', gloseH: 'Haftasiga ≈ 0,5 kg', ggain: "Ko'paytirish", ggainH: 'Haftasiga ≈ 0,25 kg', gLocked: "Sizning holatingizda faqat vaznni saqlash rejimi hisoblanadi.",
      rT: "Sizning kunlik me'yoringiz", rWhyKeep: 'Siz kuniga taxminan {tdee} kkal sarflaysiz. Vaznni saqlash uchun shuncha yeyish kifoya.', rWhyLose: 'Siz kuniga taxminan {tdee} kkal sarflaysiz. Haftasiga ≈ {kg} kg kamaytirish uchun {d} kkal kam yeysiz.', rWhyGain: "Siz kuniga taxminan {tdee} kkal sarflaysiz. Haftasiga ≈ {kg} kg ko'paytirish uchun {d} kkal ko'p yeysiz.",
      rFloor: "Kamaytirish tezligi xavfsiz chegaraga ({min} kkal) moslandi, shuning uchun haftasiga ≈ {kg} kg.", rDoc: "Shifokor bilan maslahatlashing. Bu hisob faqat vaznni saqlash uchun.", under18: "18 yoshdan kichiklar uchun dieta hisoblanmaydi.", pregN: "Homiladorlik va emizish davrida dieta hisoblanmaydi.", lowBmi: "Vazningiz me'yordan past (BMI < 18,5): dieta hisoblanmaydi.",
      disc: "Taxminiy hisob — tibbiy maslahat emas.", rMacro: 'Oqsil {p} g · yog\' {f} g · uglevod {c} g', rWater: 'Suv: {n} stakan ({ml} ml)',
      ringOf: '/ {t} kkal', remLbl: 'Yana yeyish mumkin', overLbl: "Me'yordan ko'p", stepPlus: 'Qadamlar hisobiga +{c} kkal', hHow: 'Bu raqam qanday hisoblanadi?', limitParts: "{t} me'yor + {c} qadamlardan", tAiSite: "AI bugun juda band — ovqatni qidiruv orqali qo'shing (u internetsiz ham ishlaydi). Ertaga AI yana ishlaydi.", phSite: "Rasm tahlili bugun juda band — ovqatni matn yoki qidiruv bilan qo'shing. Ertaga yana ishlaydi.", hEmpty: "Birinchi ovqatni yozing — «Yedingiz» va «Qoldi» shu yerda yangilanadi.", stEmpty: "Qadamlar avtomatik sanalgach, ustunlar shu yerda o'sadi.",
      mP: 'Oqsil', mF: "Yog'", mC: 'Uglevod', wT: 'Suv', wOf: '{n} / {m} stakan', wSplit: 'Suv {w} · Ichimliklar {d}', wDrinkNote: 'Choy, qahva, sut va sharbat ham suv hisobiga kiradi.', wListT: 'Ichimliklar va suyuq taomlar', wHint: 'Stakanga bosing', wDone: "Suv me'yori bajarildi", sT: 'Qadam', sAdd: 'Qadam kiritish', sNone: "Bugun hali qadam yo'q", sGoalDone: 'Qadam maqsadi bajarildi',
      addMeal: "+ Qo'shish", emptyMeal: "Hali yozilmagan",
      aT: "Ovqat qo'shish", aFav: 'Sevimli', aPop: 'Mashhur', aNone: 'Topilmadi', aText: 'Nima yedingiz?', aLoading: 'Baza yuklanmoqda…', aEst: 'taxminiy', per100: '{k} kkal / 100 g', all: 'Hammasi',
      tkBadge: 'Tekshirilgan', tkTarozi: 'Tarozida tekshirilgan', tkSrc_rc: 'Retsept bo\'yicha hisoblangan', tkSrc_us: 'Tayyorlash usuli bo\'yicha hisoblangan', tkSrc_u: 'Manba: USDA', tkSrc_s: 'Manba: Skurixin', tkSrc_y: 'Manba: yorliq', tkChk: "Manba va hisob ko'rib chiqilgan. Qiymat uyda tayyorlanishiga qarab ±15 % farq qilishi mumkin.", xtLink: 'Xato topdingizmi?', xtT: "Nima noto'g'ri?", xtK: 'Kkal', xtP: 'Porsiya', xtN: 'Nom', xtNote: 'Izoh (ixtiyoriy)', xtSend: 'Yuborish', xtOk: 'Rahmat! Tekshirib chiqamiz.', xtFail: "Yuborilmadi. Keyinroq urinib ko'ring.", xtAnon: "Anonim: ismingiz va boshqa ma'lumotlaringiz yuborilmaydi.", xtPick: 'Kamida bittasini tanlang', bcT: 'Shtrix-kod', bcH: "Qadoqdagi shtrix-kodni ramkaga to'g'rilang", bcMan: "Raqamni qo'lda kiritish", bcManPh: 'Raqam (8–13 xona)', bcGo: 'Qidirish', bcBad: "Raqam noto'g'ri. Qadoqdagi 8, 12 yoki 13 raqamni tekshiring.", bcPerm: "Kameraga ruxsat berilmagan. Telefon yoki brauzer sozlamasidan ruxsat bering, yoki raqamni qo'lda kiriting.", bcNoCam: "Kamera ochilmadi. Raqamni qo'lda kiriting yoki suratga oling.", bcLoad: 'Mahsulot qidirilmoqda…', bcNF: "Bu mahsulot hali bazada yo'q.", bcNFH: 'Yorliqni suratga oling — 10 soniya.', bcNFBtn: 'Yorliqni suratga olish', bcAgain: 'Qayta skanerlash', bcPhoto: "Suratdan o'qish", bcPhotoFail: "Suratdan shtrix-kod topilmadi. Yaqinroq va tekis suratga oling.", bcTemp: "Hozir tekshirib bo'lmadi (tarmoq yoki limit). Keyinroq urinib ko'ring yoki yorliqdan qo'shing.", bcOffT: "Ma'lumot", bcOffLink: 'Open Food Facts', bcOffLic: 'ODbL', bcAbT: "Ma'lumot manbalari", bcAbP: "Shtrix-kod va «Do'kon mahsulotlari» qidiruvidagi qadoqli mahsulot ma'lumoti — Open Food Facts (ODbL litsenziyasi; qatlam: /data/dokon/LICENSE.txt) hamda foydalanuvchilar yuborgan yorliqlar. Skanerda faqat shtrix-kod raqami yuboriladi, shaxsiy ma'lumot yuborilmaydi.", bcZb: "Shtrix-kodni o'qish (kamerada o'qiy olmaydigan brauzerlarda): ZBar — litsenziya LGPL-2.1+, o'zgartirilmagan WebAssembly nusxasi. Litsenziya matni va manba kodi:", qShtrix: 'Shtrix-kod skaneri', ft_shtrix: 'Shtrix-kod', ft_shtrixH: 'Qadoqdagi shtrix-kodni skanerlang — kkal chiqadi', pwGramm: 'gramm', pwEq: '1 {u} ≈ {g} g', pwNow: 'hozir {g} g', pwQty: 'Miqdor', pwQuick: 'Tez tanlash', pwSwap: 'Taomni almashtirish', pwSwapT: "O'xshash taomlar", pwNoSim: "O'xshash taom topilmadi", pwDone: 'Tayyor', pwApprox: "Taxminiy qiymat — porsiyani o'zingizga moslang.", pwAll: "{n} ta taomni qo'shish", pwEditRow: "{x} — porsiyani o'zgartirish", tplMore: 'Ovqat amallari', tplSave1: 'Shu ovqatni saqlash', tplSaveH: 'Odatdagi ovqat sifatida', tplNameT: 'Nomi', tplNameIn: "Yoki o'zingiz yozing", tplSaved: 'Saqlandi: {x}', tplFull: "12 ta to'ldi — Men → «Odatdagi ovqatlarim»dan keraksizini o'chiring.", tplMine: 'Odatdagi ovqatlarim', tplMineH: 'Tez-tez yeydiganlaringiz', tplEmpty: "Tez-tez yeydigan ovqatingizni bir marta saqlang — keyin bir bosishda qo'shiladi.", tplYest: 'Kechagidek', tplYestT: 'Kecha yegan ovqatlar', tplAdd: "Qo'shish ({n})", tplRen: "Nomini o'zgartirish", tplDel1: "Odatdagi ovqat o'chirildi", tplUp: 'Yuqoriga', tplDown: 'Pastga', tplCnt: '{n} ta · {k} kkal', tplChk: 'Tanlash', tplS0: 'Uy nonushtasi', tplS1: 'Ishdagi nonushta', tplS2: 'Mashqdan keyin', tplL0: 'Uy tushligi', tplL1: 'Ishdagi tushlik', tplD0: 'Uy kechki ovqati', tplD1: 'Yengil kechki ovqat', tplT0: 'Tamaddi', tplT1: 'Ishdagi tamaddi', tplSaveS: 'Saqlash', tplToday: 'Bugun yozilganlar', tplTodayRow: '{n} ta taom · {k} kkal', tplNoToday: 'Avval ovqat yozing, keyin uni shu yerda bir bosishda saqlaysiz.', tplAddFood: "Ovqat qo'shish", tplSugT: 'Siz tez-tez yeysiz: {x} — saqlaymi?', tplNo: "Yo'q", tplHint: "Bir marta saqlang — keyin bir bosishda qo'shiladi.", famN: '{n} xil', famDef: 'odatiy tanlov', srcBtn: 'Manba', srcNone: "Bu taom uchun manba yozuvi yo'q.", srcApprox: "Retsept o'rtacha uy taomiga asoslangan, ±15% farq bo'lishi mumkin.", srcApprox2: "Qiymat mavjud jadvallarga asoslangan, ±15% farq bo'lishi mumkin.", srcAi: "Bu qiymatni AI taxmin qildi — aniq emas.", srcUnitB: "birlik grammi mavjud baza qiymati (tarozida hali tekshirilmagan)", srcUnitA: "birlik grammi o'xshash taomdan olingan taxmin", vNew: 'Mening idishim', vfT: "Ichiga to'ldirish", vf_yarim: 'Yarim', vf_tola: "To'la", vf_kop: "Ko'p", vk_kosa: 'Kosa', vk_lagan: 'Tarelka', vk_piyola: 'Piyola', vk_likopcha: 'Likopcha', vk_custom: "O'zim yozaman", vn_kosa: 'Mening kosam', vn_lagan: 'Mening tarelkam', vn_piyola: 'Mening piyolam', vn_likopcha: 'Mening likopcham', vn_custom: 'Mening idishim', vs_kosa: 'Odatiy kosa', vs_lagan: 'Odatiy tarelka', vs_piyola: 'Odatiy piyola', vs_likopcha: 'Odatiy likopcha', vs_custom: 'Odatiy porsiya', vcT: 'Mening idishim', vcFor: '«{x}» uchun', vcLink: 'Boshqa idishlaringiz', vcKind: 'Idish turi', vcName: 'Idish nomi', vcHow: 'Hajmini qanday aniqlaymiz?', vcScaleOn: 'Tarozida tortdim', vcScaleOff: "Tarozim yo'q", vcHint: "Idishni bo'sh torting, keyin ovqat bilan — farqi ovqatingiz.", vcFull: 'Ovqat bilan vazn (g)', vcEmpty: "Bo'sh idish vazni (g)", vcDirect: "Yoki to'g'ridan-to'g'ri ovqat grammi", vcRes: 'Ovqat: {g} g', vcStd: '{k} ≈ {g} g', vcCompare: 'Sizning idishingiz standartga nisbatan?', vc_kichik: 'Kichikroq (×0,75)', vc_ohshash: "Shunga o'xshash (×1)", vc_katta: 'Kattaroq (×1,3)', vcSave: 'Saqlash', vcBad: "Gramm 10 dan 3000 gacha bo'lsin", vcMax: "Ko'pi bilan 20 ta idish. Keraksizini Men → «Mening idishlarim»dan o'chiring.", vSaved: 'Saqlandi: {x}', vmT: 'Mening idishlarim', vmH: "O'z kosa va tarelkalaringiz", vmEmpty: "O'z kosangizni bir marta belgilang — keyin hisob aniqroq bo'ladi.", vmGuide: "Ovqat qo'shayotganda porsiya oynasida «+ Mening idishim» ni bosing.", vmMax: "Ko'pi bilan {n} ta idish.", vmDel1: "Idish o'chirildi", vmEdit: 'Tahrirlash', vmName: 'Nomi', vmFam: 'Taomlar', vsugL: 'Har safar tarelkangizdan yeysizmi? Uni bir marta belgilang.', vsugK: 'Har safar kosangizdan yeysizmi? Uni bir marta belgilang.', vsugYes: 'Belgilash', vsugNo: 'Keyin', navDiary: 'Kundalik', navResults: 'Natijalar', navProfile: 'Profil', navAdd: "Ovqat qo'shish", diaryT: 'Kundalik', resT: 'Natijalar', profT: 'Profil', todayDate: 'Bugun, {d}', cEaten: 'Yedingiz', cGoal: 'Maqsad', cLeft: 'Qoldi', cOver: '{x} kkal ortiqcha yedingiz', cNote: "Kiritilgan ovqatlar bo'yicha", mainAdd: "Ovqat qo'shish", wCard: '{a} / {b} ml', wAdd: '+250', sCard: '{n} qadam', sEnter: 'Kiritish', sNoneC: 'Bugun kiritilmagan', macroRow: "Oqsil · Yog' · Uglevod", fabMenuT: "Nimani qo'shamiz?", fabFood: 'Ovqat', fabWater: 'Suv', fabSteps: 'Qadam', fabWeight: 'Vazn', wOpenT: 'Suv', themeT: "Ko'rinish", thAuto: 'Avto', thLight: "Yorug'", thDark: "Qorong'i", profData: "Maqsad va ma'lumotlar", resWeekT: 'Hafta xulosasi', resMore: 'Batafsil', diaryAdd: "Shu kunga ovqat qo'shish", profBackup: 'Zaxira va ko\'chirish', calInfoT: 'Taqvim qanday hisoblanadi?', hStreak: '{n} kun', cBurn: 'Yoqildi', vLeft: 'Qoldi', vAria: '{k} kkal yana yeyishingiz mumkin', vAriaO: '{k} kkal ortiqcha yedingiz', wAdd2: '+250 ml', sTap: 'Qadam kiriting', wRowT: 'Vazn: {x} kg', wRowW: 'Haftada {d} kg', avL: 'K',
      mlPct: '{n} ta · kunning {p}%', mlMore: 'Yana {n} ta · {x}', mlEmpty: "Hali yozilmagan — qo'shish uchun bosing",
      mealAdd_b: "Nonushtani qo'shish", mealAdd_l: "Tushlikni qo'shish", mealAdd_d: "Kechki ovqatni qo'shish", mealAdd_s: "Tamaddini qo'shish", mealS_b: 'Nonushta', mealS_l: 'Tushlik', mealS_d: 'Kechki', mealS_s: 'Tamaddi',
      pCta_b: "Nonushtaga qo'shish · {k} kkal", pCta_l: "Tushlikka qo'shish · {k} kkal", pCta_d: "Kechki ovqatga qo'shish · {k} kkal", pCta_s: "Tamaddiga qo'shish · {k} kkal", pCtaE: 'Saqlash · {k} kkal',
      aCnt: '{n} taom · {k} kkal', pTypeT: 'Turi va hajmi', pChange: "O'zgartirish", pCloseL: 'Yopish', pMealT: 'Ovqat vaqti', aDone: "Qo'shildi", pManba: 'Manba',
      aDefOne: '{x} ≈ {k} kkal', aQuickAdd: "Qo'shish", aAdded: "Qo'shildi: {x}", pAddBtn: "Qo'shish", pMoreT: "Turi va hajmini aniqlashtirish", pMore2T: 'Boshqa sozlamalar', srcPer100: '{k} kkal / 100 g', nbSee: "Ko'rish", nbClose: 'Yopish', pUnit: 'Qancha?', pMeal: 'Qaysi ovqat?', pSave: 'Saqlash', pEstNote: "Taxminiy qiymat: aniq retsept va porsiyaga qarab o'zgaradi.", pEdit: 'Ovqatni tahrirlash', pMacro: "oqsil {p} · yog' {f} · uglevod {c}", favOn: 'Sevimlilarga qo\'shildi', favOff: 'Sevimlilardan olindi',
      cT: "O'z taomim", cName: 'Nomi', cKcal: 'Necha kkal? (bir porsiyada)', cG: "Porsiya og'irligi, g (ixtiyoriy)", cP: 'Oqsil, g (ixtiyoriy)', cF: "Yog', g (ixtiyoriy)", cC: 'Uglevod, g (ixtiyoriy)',
      tT: "Nima yedingiz?", tPh: 'Masalan: 1 kosa osh, 2 somsa, choy shakar bilan', tGo: 'Aniqlash', tMiss: 'Topilmadi: {x}', tAi: 'AI bilan aniqlash', tAiNote: "Bu matn AI xizmatiga yuboriladi (profil, vazn va tarix yuborilmaydi).", tAiBusy: 'Aniqlanmoqda…', tAiErr: "AI hozir ishlamayapti. Qo'lda qo'shing.", tOffline: "Internet yo'q — AI ishlamaydi. Topilganlarini saqlashingiz mumkin.", tSave: '{n} ta ovqatni saqlash', tAiTag: 'AI taxmini', tHelp: "Faqat siz tasdiqlaganingizda saqlanadi.", tEmpty: 'Hech narsa topilmadi',
      fT: 'Ovqat', fDay: 'Kun', fAddText: "Nima yedingiz?", fFavs: 'Sevimlilar', fNoFavs: "Sevimli ovqatlar yo'q. Ovqat qo'shayotganda yurakchani bosing.",
      stT: 'Qadam', stGoal: 'Maqsad: {x}', stEnter: 'Telefondagi jami qadamni yozing', stWhere: 'Qadam sonini qayerdan topaman?', stWeek: 'Oxirgi 7 kun', stCmp: "Bu {km} km — {route} yo'lining {pct}%", stCmpFull: 'Bu taxminan {route} masofasi ({km} km) dan ko\'proq', stMonth: 'Shu oy', stGoalSet: 'Kunlik qadam maqsadi', stDayEdit: '{d} kuni qadami', stTotal: 'Jami: {n} qadam · {km} km · {k} kkal', stNoRank: 'Bu faqat o\'zingiz uchun — reyting yo\'q.',
      hT: 'Qadam sonini qayerdan topaman?', hIos: "iPhone: «Salomatlik» (Health) ilovasi → Ko'rish → Qadamlar", hSam: 'Samsung: Samsung Health → bosh sahifa → Qadamlar', hGoo: 'Android: Google Fit → bosh sahifa → Qadamlar', hNote: "Jami qadamni yozing — ilova masofa va kaloriyani o'zi hisoblaydi.",
      meT: 'Men', meProf: 'Profil', meEdit: 'Tahrirlash', meW: 'Vazn', meAddW: "Vazn qo'shish", meAvg: '7 kunlik o\'rtacha: {x} kg', meAvgH: "Bir kunlik tebranish muhim emas — o'rtacha chiziqqa qarang.", meNoW: "Vazn yozilmagan", meGoalW: "Maqsad vazni, kg (ixtiyoriy)", meProg: "Maqsadgacha {x} kg qoldi", meDelta: 'Boshlanishdan {x} kg', meShare: 'Natijamni ulashish',
      pfAge: 'Yosh', pfH: "Bo'y, sm", pfW: 'Vazn, kg', pfAct: 'Faollik', pfGoal: 'Maqsad', pfSex: 'Jins', pfSaved: "Me'yor yangilandi: {x} kkal",
      wtT: 'Vaznni yozish', wDay: 'Qaysi kun?',
      kcBtn: 'Kunni ulashish', kcT: 'Kun kartasi', kcH: "Rasmda faqat kun natijasi bor — vazn va shaxsiy ma'lumot yo'q.", kcGo: 'Ulashish', kcGoal: 'maqsad', kcKcal: 'kkal', kcSteps: 'Qadam', kcTop: 'Kunning asosiy taomi', shT: 'Natijamni ulashish', shH: "Faqat o'zingiz tanlagan raqamlar rasmga tushadi.", shDays: 'Kunlar', shSteps: 'Qadam', shKm: 'Masofa', shWeight: "Vazn o'zgarishi", shGo: 'Rasmni ulashish', shDl: 'Rasmni yuklab olish', shTitle: 'Mening natijam', shWin: 'Oxirgi 30 kun', shDaysV: 'kun yozdim', shStepsV: 'qadam', shKmV: 'km yurdim', shWV: 'kg', shNone: 'Hech narsa tanlanmagan',
      sExp: 'Zaxira nusxa olish', sImp: 'Zaxira nusxadan tiklash', sDel: "Hammasini o'chirish", sLang: 'Til', sFont: "Shrift o'lchami", fN: 'Oddiy', fB: 'Katta', sTips: "Yo'l-yo'riqni qayta ko'rish", sAbout: 'Ilova haqida', priv: "Ma'lumotlaringiz faqat shu qurilmada saqlanadi.", med: "Bu tibbiy maslahat emas. Taxminiy hisob: sog'liq masalasida shifokor bilan maslahatlashing.",
      expDone: 'Zaxira nusxa saqlandi', impT: 'Zaxira nusxadan tiklash', impAsk: "Hozirgi ma'lumot zaxira nusxadagi bilan almashtiriladi. Davom etasizmi?", impOk: 'Tiklandi', impBad: "Zaxira nusxa fayli noto'g'ri", delAsk1: "Hamma ma'lumot o'chiriladi.", delAsk2: "Aniq o'chiraymi? Qaytarib bo'lmaydi.", deleted: "Hammasi o'chirildi",
      xKcalT: "Bu raqam qanday hisoblanadi?", xTarget: "Kunlik me'yor", xLimit: "Bugungi me'yor", xEaten: 'Yeyilgan', xSteps: 'Odatiydan ortiq qadamlar', xRem: 'Yana yeyish mumkin', xWhyStep: "Faollik darajangizdagi odatiy qadam soni ({base}) me'yorga allaqachon kiritilgan. Faqat undan ORTIQ qadamlar uchun to'liq sof kaloriya qo'shiladi: (3,5 − 1) × vazn × (masofa ÷ 5 km/soat). Chegaradan kam bo'lsa 0 qo'shiladi — me'yor kamaymaydi.", xHowT: "Me'yor qanday chiqdi?", xBmr: 'Tinch holatdagi sarf (BMR)', xBmrN: 'Mifflin–St Jeor formulasi', xAct: 'Faollik koeffitsienti', xTdee: 'Kunlik sarf (TDEE)', xGoal: 'Maqsad uchun farq', xFloor: "Pastki xavfsiz chegara", xTargetR: "Kunlik me'yor",
      xMacroT: 'Qanday hisoblangan?', xProt: 'Oqsil: {pk} g/kg × {w} kg = {p} g', xFat: "Yog': kaloriyaning 27,5% i ÷ 9 = {f} g", xCarb: "Uglevod: qolgan kaloriya ÷ 4 = {c} g", xMacroN: 'Oqsil mushaklarni saqlaydi, yog\' va uglevod energiya beradi.',
      xWaterT: 'Suv me\'yori', xWater: '33 ml × {w} kg = {ml} ml ÷ 250 ml = {n} stakan → maqsad {g} ml', xWaterN: 'Issiq kunlarda va mashq qilganda ko\'proq ichsangiz bo\'ladi.',
      xStepT: 'Qadam qanday hisoblanadi?', xStride: "Qadam uzunligi: bo'y × 0,414 = {s} sm", xDist: 'Masofa: {n} qadam × {s} sm = {km} km', xKc: 'Kaloriya: 3,5 × {w} kg × ({km} km ÷ 5 km/soat) = {k} kkal', xKcN: "Yurish tezligi 5 km/soat deb olingan (oddiy yurish). Hisob taxminiy.",
      xWeightT: "Vazn yorlig'i nimani bildiradi?", xWeightN: "1 ta o'lchov — «Birinchi o'lchov». 2–6 ta bo'lsa — oxirgi 7 kundagi o'lchovlar o'rtachasi. 7 kundan ko'p tarix bo'lsa — 7 kunlik o'rtacha va oldingi 7 kunga nisbatan trend. Vazn kun davomida 1–2 kg tebranadi, shu sababli bitta o'lchovga qarab xulosa qilmang.",
      tip1: "Bu yerda bugun nechta kkal yeganingiz va qancha qolgani ko'rinadi. Ovqat yozsangiz «Qoldi» kamayadi.", tip2: "«Ovqat qo'shish» tugmasi — qidiring, porsiyani tanlang, qo'shing. Odatda 3 ta bosish yetadi.", tip3: "«Tarix»da kunlar, taqvim, vazn, hafta xulosasi va qadam tarixi bor — ilova qadamdan masofa va kaloriyani o'zi hisoblaydi.",
      wkT: "O'tgan hafta", wkAvgK: "To'liq kunlarda o'rtacha: {x} kkal/kun", wkAvgS: "O'rtacha qadam: {x}", wkW: "Vazn (7 kunlik o'rtacha): {a} → {b} kg", wkDays: "7 kundan {n} tasi to'liq", wkNone: "Ma'lumot kam",
      nudgeInstall: "Ilovani bosh ekranga qo'shing — tezroq ochiladi va ma'lumot saqlanadi.", nudgeInstallBtn: "O'rnatish", nudgeIos: "iPhone'da: Safari'da «Ulashish» → «Bosh ekranga qo'shish». Aks holda Safari ma'lumotni o'chirib yuborishi mumkin.", nudgeBackupT: "Ma'lumotlaringizni yo'qotmang", nudgeBackupS: "Hozir yozuvlaringiz faqat shu telefonda. Google orqali kirsangiz, har kuni avtomatik saqlanadi.", nudgeBackupG: 'Google orqali kirish', nudgeBackupF: 'Faylga saqlash', nudgeBackup: "Haftalik zaxira vaqti — ma'lumot faqat shu qurilmada.", nudgeBackupBtn: 'Telegramga yuborish',
      qtyMinus: 'Kamaytirish', qtyPlus: "Ko'paytirish", aboutBack: 'Orqaga', errAmt: 'Raqamni kiriting', stepsT: 'Bugungi qadam', stepsOf: '{d} kuni qadami',
      units: { g100: 'g', dona_s: 'kichik', dona_l: 'katta', kosa: 'kosa', likop: 'tarelka', dona: 'dona', bolak: "bo'lak", set: 'set (8 dona)', rulet: 'butun rulet', stakan: 'stakan', qoshiq: 'osh qoshiq', choyq: 'choy qoshiq', piyola: 'piyola', chashka: 'chashka', porsiya: 'porsiya', hovuch: 'hovuch', tilim: 'tilim', shisha: 'shisha', six: 'six', skup: 'skup', shisha05: 'shisha (0,5 l)', shisha1: 'shisha (1 l)', shisha15: 'shisha (1,5 l)', banka: 'banka', shar: 'shar', paket: 'paket', plitka: 'plitka', ryumka: 'ryumka', bokal: 'bokal', bog: "bog'", barg: 'barg', qadoq: 'qadoq', hajm_s: 'kichik (250 ml)', hajm_m: "o'rta (350 ml)", hajm_l: 'katta (450 ml)', l03: 'stakan (0,3 l)', l04: 'stakan (0,4 l)', l05: 'stakan (0,5 l)' }
    },
    ru: {
      obLater: 'Позже', obLater2: 'Позже — начать со средней нормой', txChip: 'Подстроим расчёт под вас · Заполнить профиль', txP: 'Норма примерная', obYq2: 'Есть что-то, что вы не едите?', obYh2: 'Отмеченное вам предлагаться не будет. Можно ничего не выбирать.', obYno: 'Нет, ем всё', obYgo: 'Продолжить', txT: 'Ваша норма примерная — уточните за 30 секунд', txBtn: 'Уточнить', sldMinus: 'Уменьшить', sldPlus: 'Увеличить', sldEdit: 'Ввести точное значение',
      appName: 'KalkiFit', navToday: 'Сегодня', navFood: 'Еда', navSteps: 'Шаги', navMe: 'Я', add: 'Добавить еду', kcal: 'ккал', gram: 'г', km: 'км',
      today: 'Сегодня', apkT: 'Скачать приложение для Android', apkH: 'Приложение для установки на телефон (APK)', jClose: 'Закрыть (на сегодня)', yesterday: 'Вчера', back: 'Назад', next: 'Далее', start: 'Начать', save: 'Сохранить', cancel: 'Отмена', del: 'Удалить', close: 'Закрыть', confirm: 'Подтвердить', later: 'Позже', saved: 'Сохранено', del1: 'Запись удалена',
      mealb: 'Завтрак', meall: 'Обед', mealds: 'Ужин', mealss: 'Перекус', meald: 'Ужин', meals: 'Перекус',
      o1q: 'Ваш пол?', male: 'Мужской', female: 'Женский', preg: 'Я беременна или кормлю грудью', o2q: 'Сколько вам лет?', o2h: 'Только для расчёта дневной нормы.', o3q: 'Ваш рост в сантиметрах?', o4q: 'Ваш вес в килограммах?', o4h: 'Двигайте линейку или нажимайте − / +. Примерное значение тоже подойдёт.', o3h: 'Двигайте линейку или нажимайте − / +.',
      o5q: 'Как проходит ваш день?', o6q: 'Ваша цель?', errAge: 'Введите от 10 до 100', errHeight: 'Введите от 120 до 230', errWeight: 'Введите от 30 до 250',
      a1: 'Больше сижу', a1h: 'Работаю в офисе или дома, мало хожу', a2: 'Слегка активный', a2h: 'Немного хожу или 1–2 тренировки в неделю', a3: 'Умеренно активный', a3h: '3–5 тренировок в неделю', a4: 'Очень активный', a4h: 'Тренировки почти каждый день', a5: 'Тяжёлый физический труд', a5h: 'Весь день на ногах, тяжёлая работа',
      gkeep: 'Сохранить вес', gkeepH: 'Удерживать текущий вес', gslow: 'Медленно снижать', gslowH: '≈ 0,25 кг в неделю', glose: 'Снижать', gloseH: '≈ 0,5 кг в неделю', ggain: 'Набирать', ggainH: '≈ 0,25 кг в неделю', gLocked: 'В вашем случае считается только режим сохранения веса.',
      rT: 'Ваша дневная норма', rWhyKeep: 'Вы тратите примерно {tdee} ккал в день. Чтобы сохранить вес, достаточно столько и есть.', rWhyLose: 'Вы тратите примерно {tdee} ккал в день. Чтобы терять ≈ {kg} кг в неделю, нужно есть на {d} ккал меньше.', rWhyGain: 'Вы тратите примерно {tdee} ккал в день. Чтобы набирать ≈ {kg} кг в неделю, нужно есть на {d} ккал больше.',
      rFloor: 'Темп снижения приведён к безопасной границе ({min} ккал), поэтому ≈ {kg} кг в неделю.', rDoc: 'Проконсультируйтесь с врачом. Этот расчёт только для сохранения веса.', under18: 'Для лиц младше 18 лет диета не рассчитывается.', pregN: 'Во время беременности и кормления диета не рассчитывается.', lowBmi: 'Ваш вес ниже нормы (ИМТ < 18,5): диета не рассчитывается.',
      disc: 'Приблизительный расчёт — не медицинская рекомендация.', rMacro: 'Белки {p} г · жиры {f} г · углеводы {c} г', rWater: 'Вода: {n} стаканов ({ml} мл)',
      ringOf: '/ {t} ккал', remLbl: 'Ещё можно съесть', overLbl: 'Больше нормы', stepPlus: 'За счёт шагов +{c} ккал', hHow: 'Как считается это число?', limitParts: '{t} норма + {c} за шаги', tAiSite: 'ИИ сегодня перегружен — добавьте еду через поиск (он работает и без интернета). Завтра ИИ снова заработает.', phSite: 'Анализ фото сегодня перегружен — добавьте еду текстом или через поиск. Завтра снова заработает.', hEmpty: 'Запишите первую еду — «Съели» и «Осталось» обновятся здесь.', stEmpty: 'Когда шаги посчитаются автоматически, столбики вырастут здесь.',
      mP: 'Белки', mF: 'Жиры', mC: 'Углеводы', wT: 'Вода', wOf: '{n} / {m} стаканов', wSplit: 'Вода {w} · Напитки {d}', wDrinkNote: 'Чай, кофе, молоко и сок тоже входят в дневной счёт воды.', wListT: 'Напитки и жидкие блюда', wHint: 'Нажимайте на стакан', wDone: 'Норма воды выполнена', sT: 'Шаги', sAdd: 'Ввести шаги', sNone: 'Сегодня шагов ещё нет', sGoalDone: 'Цель по шагам выполнена',
      addMeal: '+ Добавить', emptyMeal: 'Пока пусто',
      aT: 'Добавить еду', aFav: 'Избранное', aPop: 'Популярное', aNone: 'Не найдено', aText: 'Что вы съели?', aLoading: 'Загрузка базы…', aEst: 'примерно', per100: '{k} ккал / 100 г', all: 'Все',
      tkBadge: 'Проверено', tkTarozi: 'Проверено на весах', tkSrc_rc: 'Расчёт по рецепту', tkSrc_us: 'Расчёт по способу приготовления', tkSrc_u: 'Источник: USDA', tkSrc_s: 'Источник: Скурихин', tkSrc_y: 'Источник: этикетка', tkChk: 'Источник и расчёт проверены. Значение может отличаться на ±15 % в зависимости от приготовления.', xtLink: 'Нашли ошибку?', xtT: 'Что не так?', xtK: 'Ккал', xtP: 'Порция', xtN: 'Название', xtNote: 'Комментарий (необязательно)', xtSend: 'Отправить', xtOk: 'Спасибо! Проверим.', xtFail: 'Не отправлено. Попробуйте позже.', xtAnon: 'Анонимно: ваше имя и другие данные не отправляются.', xtPick: 'Выберите хотя бы одно', bcT: 'Штрихкод', bcH: 'Наведите штрихкод с упаковки в рамку', bcMan: 'Ввести номер вручную', bcManPh: 'Номер (8–13 цифр)', bcGo: 'Найти', bcBad: 'Номер неверный. Проверьте 8, 12 или 13 цифр на упаковке.', bcPerm: 'Нет доступа к камере. Разрешите в настройках телефона или браузера, либо введите номер вручную.', bcNoCam: 'Камера не открылась. Введите номер вручную или сделайте фото.', bcLoad: 'Ищем продукт…', bcNF: 'Этого продукта пока нет в базе.', bcNFH: 'Сфотографируйте этикетку — 10 секунд.', bcNFBtn: 'Сфотографировать этикетку', bcAgain: 'Сканировать снова', bcPhoto: 'Прочитать с фото', bcPhotoFail: 'На фото штрихкод не найден. Снимите ближе и ровно.', bcTemp: 'Сейчас не удалось проверить (сеть или лимит). Попробуйте позже или добавьте по этикетке.', bcOffT: 'Данные', bcOffLink: 'Open Food Facts', bcOffLic: 'ODbL', bcAbT: 'Источники данных', bcAbP: 'Данные об упакованных продуктах по штрихкоду и в поиске «Товары из магазинов» — Open Food Facts (лицензия ODbL; слой: /data/dokon/LICENSE.txt) и этикетки, присланные пользователями. При сканировании отправляется только номер штрихкода, личные данные не отправляются.', bcZb: 'Чтение штрихкода (в браузерах без встроенного сканера): ZBar — лицензия LGPL-2.1+, неизменённая WebAssembly-сборка. Текст лицензии и исходный код:', qShtrix: 'Сканер штрихкода', ft_shtrix: 'Штрихкод', ft_shtrixH: 'Отсканируйте штрихкод на упаковке — покажем ккал', pwGramm: 'грамм', pwEq: '1 {u} ≈ {g} г', pwNow: 'сейчас {g} г', pwQty: 'Количество', pwQuick: 'Быстрый выбор', pwSwap: 'Заменить блюдо', pwSwapT: 'Похожие блюда', pwNoSim: 'Похожих блюд не найдено', pwDone: 'Готово', pwApprox: 'Примерное значение — подгоните порцию под себя.', pwAll: 'Добавить блюд: {n}', pwEditRow: '{x} — изменить порцию', tplMore: 'Действия с приёмом пищи', tplSave1: 'Сохранить этот приём', tplSaveH: 'Как привычную еду', tplNameT: 'Название', tplNameIn: 'Или впишите своё', tplSaved: 'Сохранено: {x}', tplFull: 'Заполнено 12 — удалите ненужное в «Я» → «Привычная еда».', tplMine: 'Привычная еда', tplMineH: 'То, что вы едите часто', tplEmpty: 'Сохраните то, что часто едите, один раз — потом добавляйте в одно касание.', tplYest: 'Как вчера', tplYestT: 'Что вы ели вчера', tplAdd: 'Добавить ({n})', tplRen: 'Переименовать', tplDel1: 'Привычная еда удалена', tplUp: 'Выше', tplDown: 'Ниже', tplCnt: '{n} шт. · {k} ккал', tplChk: 'Выбрать', tplS0: 'Домашний завтрак', tplS1: 'Завтрак на работе', tplS2: 'После тренировки', tplL0: 'Домашний обед', tplL1: 'Обед на работе', tplD0: 'Домашний ужин', tplD1: 'Лёгкий ужин', tplT0: 'Перекус', tplT1: 'Перекус на работе', tplSaveS: 'Сохранить', tplToday: 'Записано сегодня', tplTodayRow: '{n} шт. · {k} ккал', tplNoToday: 'Сначала запишите еду — потом здесь её можно сохранить в одно касание.', tplAddFood: 'Добавить еду', tplSugT: 'Вы часто едите: {x} — сохранить?', tplNo: 'Нет', tplHint: 'Сохраните один раз — потом добавляйте в одно касание.', famN: '{n} вид.', famDef: 'обычный вариант', srcBtn: 'Источник', srcNone: 'Для этого блюда нет записи об источнике.', srcApprox: 'Рецепт основан на среднем домашнем блюде, возможно отклонение ±15%.', srcApprox2: 'Значение основано на существующих таблицах, возможно отклонение ±15%.', srcAi: 'Это значение оценил ИИ — оно неточное.', srcUnitB: 'граммы единицы — существующее значение базы (на весах пока не проверено)', srcUnitA: 'граммы единицы — оценка по похожему блюду', vNew: 'Моя посуда', vfT: 'Насколько наполнена', vf_yarim: 'Половина', vf_tola: 'Полная', vf_kop: 'С горкой', vk_kosa: 'Коса', vk_lagan: 'Тарелка', vk_piyola: 'Пиала', vk_likopcha: 'Тарелочка', vk_custom: 'Своя (впишу название)', vn_kosa: 'Моя коса', vn_lagan: 'Моя тарелка', vn_piyola: 'Моя пиала', vn_likopcha: 'Моя тарелочка', vn_custom: 'Моя посуда', vs_kosa: 'Обычная коса', vs_lagan: 'Обычная тарелка', vs_piyola: 'Обычная пиала', vs_likopcha: 'Обычная тарелочка', vs_custom: 'Обычная порция', vcT: 'Моя посуда', vcFor: 'для «{x}»', vcLink: 'Другая ваша посуда', vcKind: 'Вид посуды', vcName: 'Название', vcHow: 'Как определим объём?', vcScaleOn: 'Взвесил(а)', vcScaleOff: 'Весов нет', vcHint: 'Взвесьте пустую посуду, затем с едой — разница и есть ваша еда.', vcFull: 'Вес с едой (г)', vcEmpty: 'Вес пустой посуды (г)', vcDirect: 'Или сразу вес еды (г)', vcRes: 'Еда: {g} г', vcStd: '{k} ≈ {g} г', vcCompare: 'Ваша посуда по сравнению со стандартной?', vc_kichik: 'Меньше (×0,75)', vc_ohshash: 'Такая же (×1)', vc_katta: 'Больше (×1,3)', vcSave: 'Сохранить', vcBad: 'Вес от 10 до 3000 г', vcMax: 'Не больше 20 штук. Удалите лишнее в «Я» → «Моя посуда».', vSaved: 'Сохранено: {x}', vmT: 'Моя посуда', vmH: 'Ваши косы и тарелки', vmEmpty: 'Отметьте свою посуду (коса, тарелка) один раз — и расчёт станет точнее.', vmGuide: 'При добавлении еды в окне порции нажмите «+ Моя посуда».', vmMax: 'Не больше {n} штук.', vmDel1: 'Посуда удалена', vmEdit: 'Изменить', vmName: 'Название', vmFam: 'Блюда', vsugL: 'Вы всегда едите из своей тарелки? Отметьте её один раз.', vsugK: 'Вы всегда едите из своей посуды (коса, тарелка)? Отметьте её один раз.', vsugYes: 'Отметить', vsugNo: 'Позже', navDiary: 'Дневник', navResults: 'Итоги', navProfile: 'Профиль', navAdd: 'Добавить еду', diaryT: 'Дневник', resT: 'Итоги', profT: 'Профиль', todayDate: 'Сегодня, {d}', cEaten: 'Съели', cGoal: 'Цель', cLeft: 'Осталось', cOver: '{x} ккал сверх нормы', cNote: 'По внесённым блюдам', mainAdd: 'Добавить еду', wCard: '{a} / {b} мл', wAdd: '+250', sCard: '{n} шагов', sEnter: 'Ввести', sNoneC: 'Сегодня не введено', macroRow: 'Белки · Жиры · Углеводы', fabMenuT: 'Что добавим?', fabFood: 'Еда', fabWater: 'Вода', fabSteps: 'Шаги', fabWeight: 'Вес', wOpenT: 'Вода', themeT: 'Тема', thAuto: 'Авто', thLight: 'Светлая', thDark: 'Тёмная', profData: 'Цель и данные', resWeekT: 'Итоги недели', resMore: 'Подробнее', diaryAdd: 'Добавить еду на этот день', profBackup: 'Резервная копия и перенос', calInfoT: 'Как считается календарь?', hStreak: '{n} дн.', cBurn: 'Сожжено', vLeft: 'Осталось', vAria: 'Ещё можно съесть {k} ккал', vAriaO: 'Съедено на {k} ккал сверх нормы', wAdd2: '+250 мл', sTap: 'Введите шаги', wRowT: 'Вес: {x} кг', wRowW: 'За неделю {d} кг', avL: 'К',
      mlPct: '{n} шт. · {p}% дня', mlMore: 'Ещё {n} · {x}', mlEmpty: 'Пока пусто — нажмите, чтобы добавить',
      mealAdd_b: 'Добавить завтрак', mealAdd_l: 'Добавить обед', mealAdd_d: 'Добавить ужин', mealAdd_s: 'Добавить перекус', mealS_b: 'Завтрак', mealS_l: 'Обед', mealS_d: 'Ужин', mealS_s: 'Перекус',
      pCta_b: 'Добавить в завтрак · {k} ккал', pCta_l: 'Добавить в обед · {k} ккал', pCta_d: 'Добавить в ужин · {k} ккал', pCta_s: 'Добавить в перекус · {k} ккал', pCtaE: 'Сохранить · {k} ккал',
      aCnt: '{n} блюд · {k} ккал', pTypeT: 'Вид и размер', pChange: 'Изменить', pCloseL: 'Закрыть', pMealT: 'Приём пищи', aDone: 'Добавлено', pManba: 'Источник',
      aDefOne: '{x} ≈ {k} ккал', aQuickAdd: 'Добавить', aAdded: 'Добавлено: {x}', pAddBtn: 'Добавить', pMoreT: 'Уточнить вид и размер', pMore2T: 'Другие настройки', srcPer100: '{k} ккал / 100 г', nbSee: 'Смотреть', nbClose: 'Закрыть', pUnit: 'Сколько?', pMeal: 'Какой приём пищи?', pSave: 'Сохранить', pEstNote: 'Значение примерное: зависит от рецепта и порции.', pEdit: 'Изменить запись', pMacro: 'белки {p} · жиры {f} · углеводы {c}', favOn: 'Добавлено в избранное', favOff: 'Убрано из избранного',
      cT: 'Моё блюдо', cName: 'Название', cKcal: 'Сколько ккал? (в одной порции)', cG: 'Вес порции, г (по желанию)', cP: 'Белки, г (по желанию)', cF: 'Жиры, г (по желанию)', cC: 'Углеводы, г (по желанию)',
      tT: 'Что вы съели?', tPh: 'Например: 1 коса плова, 2 самсы, чай с сахаром', tGo: 'Распознать', tMiss: 'Не найдено: {x}', tAi: 'Определить с помощью ИИ', tAiNote: 'Этот текст будет отправлен сервису ИИ (профиль, вес и история не отправляются).', tAiBusy: 'Определяю…', tAiErr: 'ИИ сейчас недоступен. Добавьте вручную.', tOffline: 'Нет интернета — ИИ не работает. Найденное можно сохранить.', tSave: 'Сохранить: {n}', tAiTag: 'оценка ИИ', tHelp: 'Сохраняется только после вашего подтверждения.', tEmpty: 'Ничего не найдено',
      fT: 'Еда', fDay: 'День', fAddText: 'Что вы съели?', fFavs: 'Избранное', fNoFavs: 'Избранного нет. Нажмите на сердечко при добавлении еды.',
      stT: 'Шаги', stGoal: 'Цель: {x}', stEnter: 'Введите общее число шагов с телефона', stWhere: 'Где посмотреть число шагов?', stWeek: 'Последние 7 дней', stCmp: 'Это {km} км — {pct}% пути {route}', stCmpFull: 'Это больше расстояния {route} (≈ {km} км)', stMonth: 'За этот месяц', stGoalSet: 'Дневная цель по шагам', stDayEdit: 'Шаги за {d}', stTotal: 'Всего: {n} шагов · {km} км · {k} ккал', stNoRank: 'Это только для вас — никаких рейтингов.',
      hT: 'Где посмотреть число шагов?', hIos: 'iPhone: приложение «Здоровье» → Обзор → Шаги', hSam: 'Samsung: Samsung Health → главная → Шаги', hGoo: 'Android: Google Fit → главная → Шаги', hNote: 'Введите общее число шагов — расстояние и калории приложение посчитает само.',
      meT: 'Я', meProf: 'Профиль', meEdit: 'Изменить', meW: 'Вес', meAddW: 'Записать вес', meAvg: 'Среднее за 7 дней: {x} кг', meAvgH: 'Колебания за один день не важны — смотрите на линию среднего.', meNoW: 'Вес не записан', meGoalW: 'Желаемый вес, кг (по желанию)', meProg: 'До цели осталось {x} кг', meDelta: 'С начала: {x} кг', meShare: 'Поделиться результатом',
      pfAge: 'Возраст', pfH: 'Рост, см', pfW: 'Вес, кг', pfAct: 'Активность', pfGoal: 'Цель', pfSex: 'Пол', pfSaved: 'Норма обновлена: {x} ккал',
      wtT: 'Записать вес', wDay: 'За какой день?',
      kcBtn: 'Поделиться днём', kcT: 'Карточка дня', kcH: 'На картинке только итог дня — без веса и личных данных.', kcGo: 'Поделиться', kcGoal: 'цель', kcKcal: 'ккал', kcSteps: 'Шаги', kcTop: 'Главное блюдо дня', shT: 'Поделиться результатом', shH: 'На картинку попадут только выбранные вами цифры.', shDays: 'Дни', shSteps: 'Шаги', shKm: 'Расстояние', shWeight: 'Изменение веса', shGo: 'Поделиться картинкой', shDl: 'Скачать картинку', shTitle: 'Мой результат', shWin: 'Последние 30 дней', shDaysV: 'дн. вёл записи', shStepsV: 'шагов', shKmV: 'км пройдено', shWV: 'кг', shNone: 'Ничего не выбрано',
      sExp: 'Сделать резервную копию', sImp: 'Восстановить из резервной копии', sDel: 'Удалить всё', sLang: 'Язык', sFont: 'Размер шрифта', fN: 'Обычный', fB: 'Крупный', sTips: 'Показать подсказки снова', sAbout: 'О приложении', priv: 'Ваши данные хранятся только на этом устройстве.', med: 'Это не медицинская рекомендация. Расчёт приблизительный: по вопросам здоровья консультируйтесь с врачом.',
      expDone: 'Резервная копия сохранена', impT: 'Восстановление из резервной копии', impAsk: 'Текущие данные будут заменены данными из резервной копии. Продолжить?', impOk: 'Восстановлено', impBad: 'Неверный файл резервной копии', delAsk1: 'Все данные будут удалены.', delAsk2: 'Точно удалить? Вернуть нельзя.', deleted: 'Всё удалено',
      xKcalT: 'Как считается это число?', xTarget: 'Дневная норма', xLimit: 'Норма на сегодня', xEaten: 'Съедено', xSteps: 'Шаги сверх обычного', xRem: 'Ещё можно съесть', xWhyStep: 'Обычное число шагов для вашего уровня активности ({base}) уже учтено в норме. Прибавляются калории только за шаги СВЕРХ этого порога, полностью и «чистыми»: (3,5 − 1) × вес × (расстояние ÷ 5 км/ч). Если шагов меньше порога — прибавляется 0, норма не уменьшается.', xHowT: 'Как получилась норма?', xBmr: 'Расход в покое (BMR)', xBmrN: 'формула Миффлина — Сан-Жеора', xAct: 'Коэффициент активности', xTdee: 'Дневной расход (TDEE)', xGoal: 'Разница для цели', xFloor: 'Нижняя безопасная граница', xTargetR: 'Дневная норма',
      xMacroT: 'Как посчитано?', xProt: 'Белки: {pk} г/кг × {w} кг = {p} г', xFat: 'Жиры: 27,5% калорий ÷ 9 = {f} г', xCarb: 'Углеводы: остаток калорий ÷ 4 = {c} г', xMacroN: 'Белок сохраняет мышцы, жиры и углеводы дают энергию.',
      xWaterT: 'Норма воды', xWater: '33 мл × {w} кг = {ml} мл ÷ 250 мл = {n} стаканов → цель {g} мл', xWaterN: 'В жару и при тренировках можно пить больше.',
      xStepT: 'Как считаются шаги?', xStride: 'Длина шага: рост × 0,414 = {s} см', xDist: 'Расстояние: {n} шагов × {s} см = {km} км', xKc: 'Калории: 3,5 × {w} кг × ({km} км ÷ 5 км/ч) = {k} ккал', xKcN: 'Скорость ходьбы принята 5 км/ч (обычная ходьба). Расчёт приблизительный.',
      xWeightT: 'Что означает подпись под весом?', xWeightN: 'Одно измерение — «Первое измерение». 2–6 измерений — среднее за последние 7 дней. Если истории больше 7 дней — среднее за 7 дней и тренд относительно предыдущих 7 дней. Вес в течение дня колеблется на 1–2 кг, поэтому не делайте выводов по одному измерению.',
      tip1: 'Здесь видно, сколько ккал вы съели сегодня и сколько осталось. Записываете еду — «Осталось» уменьшается.', tip2: 'Кнопка «Добавить еду» — найдите блюдо, выберите порцию, добавьте. Обычно хватает 3 нажатий.', tip3: 'В «Истории» — дни, календарь, вес, итоги недели и история шагов; по шагам приложение само считает расстояние и калории.',
      wkT: 'Прошлая неделя', wkAvgK: 'В полные дни в среднем: {x} ккал/день', wkAvgS: 'В среднем шагов: {x}', wkW: 'Вес (среднее за 7 дней): {a} → {b} кг', wkDays: '{n} из 7 дней полные', wkNone: 'Мало данных',
      nudgeInstall: 'Добавьте приложение на главный экран — открывается быстрее, данные надёжнее.', nudgeInstallBtn: 'Установить', nudgeIos: 'На iPhone: в Safari «Поделиться» → «На экран «Домой»». Иначе Safari может удалить данные.', nudgeBackupT: 'Не потеряйте свои записи', nudgeBackupS: 'Сейчас ваши записи только на этом телефоне. Если войдёте через Google, они будут сохраняться автоматически каждый день.', nudgeBackupG: 'Войти через Google', nudgeBackupF: 'Сохранить в файл', nudgeBackup: 'Пора сделать недельную копию — данные хранятся только на этом устройстве.', nudgeBackupBtn: 'Отправить в Telegram',
      qtyMinus: 'Меньше', qtyPlus: 'Больше', aboutBack: 'Назад', errAmt: 'Введите число', stepsT: 'Шаги за сегодня', stepsOf: 'Шаги за {d}',
      units: { g100: 'г', dona_s: 'малый', dona_l: 'большой', kosa: 'коса', likop: 'тарелка', dona: 'шт.', bolak: 'кусок', set: 'сет (8 шт.)', rulet: 'целый ролл', stakan: 'стакан', qoshiq: 'ст. ложка', choyq: 'ч. ложка', piyola: 'пиала', chashka: 'чашка', porsiya: 'порция', hovuch: 'горсть', tilim: 'ломтик', shisha: 'бутылка', six: 'шампур', skup: 'мерная ложка', shisha05: 'бутылка (0,5 л)', shisha1: 'бутылка (1 л)', shisha15: 'бутылка (1,5 л)', banka: 'банка', shar: 'шарик', paket: 'пачка', plitka: 'плитка', ryumka: 'рюмка', bokal: 'бокал', bog: 'пучок', barg: 'лист', qadoq: 'упаковка', hajm_s: 'малый (250 мл)', hajm_m: 'средний (350 мл)', hajm_l: 'большой (450 мл)', l03: 'стакан (0,3 л)', l04: 'стакан (0,4 л)', l05: 'стакан (0,5 л)' }
    }
  };
  /* ---------- 2-bosqich matnlari: hazillar, "Buni yesam-chi?", retsept, taqvim, rasm, qo'shimchalar ---------- */
  Object.assign(D.uz, {
    jkT: 'Maslahat va hazil', perPortion: 'kkal / porsiya', spUl: 'Yuqori chegara (UL)', jkOn: 'Yoqilgan', jkOff: "O'chirilgan", jkCity: 'Shahringiz', jkCityH: 'Masofa taqqoslashlari shu shahardan boshlanadi', jkParty: "Bugun to'y yoki bayram kuni", jkNote: "Qiziqarli gaplar faqat ovqat, qadam va kundalik hayot ustidan — vazn va tana haqida gap yo'q.",
    stRouteF: "Bu {km} km — {route} masofasi ({rk} km) dan ko'proq", stRouteP: "Bu {km} km — {route} yo'lining {pct}%", cityPick: 'Shaharni tanlang',
    yT: 'Buni yesam-chi?', yBtn: 'Buni yesam-chi?', yPh: 'Qaysi ovqat? (somsa, osh, kola…)', yPick: 'Ovqatni tanlang — nima bo\'lishini ko\'ring', yRem: "Bugun me'yordan qoladi: {x} kkal", yAfterOk: 'Yesangiz: {x} kkal qoladi', yAfterOver: "Yesangiz: me'yordan {x} kkal oshadi", yWalk: 'Yoqish uchun: ≈ {min} daqiqa yurish (≈ {steps} qadam)', yNoSave: "Hech narsa saqlanmaydi — faqat oqibatni ko'rsatadi.", yAdd: 'Yeyman — yozib qo\'yish',
    rcT: "O'z taomim (retsept)", rcName: 'Taom nomi', rcNamePh: "masalan, Onamning oshi", rcIng: 'Masalliqlar', rcAdd: "+ Masalliq qo'shish", rcNoIng: "Hali masalliq yo'q", rcPortions: 'Necha porsiya chiqadi?', rcPer: 'Bir porsiya: {k} kkal', rcPerMac: "oqsil {p} · yog' {f} · uglevod {c} · {g} g", rcTotal: 'Hammasi: {g} g · {k} kkal', rcSave: 'Saqlash', rcSaved: "«{n}» saqlandi — endi qidiruvda chiqadi", rcPickIng: 'Masalliqni tanlang', rcGrams: 'Necha gramm?', rcAddIng: "Qo'shish", rcMine: 'Mening taomlarim', rcNoMine: "Hali retsept yo'q", rcDelete: "Taomni o'chirish", rcDeleted: "Taom o'chirildi", rcEdit: 'Retseptni tahrirlash', rcNew: "+ Retsept qo'shish", rcMineH: "Masalliqlarni gramm bilan yozing — bir porsiya kkal va makro o'zi hisoblanadi.", rcQ: 'Masalliq nomi', aRecipe: 'Retsept',
    calT: 'Oylik taqvim', calNear: "Me'yorda", calLow: 'Kam', calHigh: "Ko'p", calPart: "To'liq emas / kun davom etmoqda", calNone: "Yozilmagan", calPre: 'Kuzatuv boshlanmagan', calStart: 'Kuzatuv boshlangan: {d}', stNone: "Yozilmagan", stLive: 'Kun davom etmoqda', stPart: "To'liq emas", stNear: "Me'yorda", stLow: 'Kam', stHigh: "Ko'p", stPre: 'Kuzatuv boshlanmagan', stFull: "To'liq kun", deBtn: 'Kun yakuni', deHint: "Hamma ovqatni yozgan bo'lsangiz, kunni yakunlang — statistika faqat to'liq kunlardan hisoblanadi.", deDone: 'Kun yakunlandi', deLow: "Kun yakunlandi, lekin yozuv maqsadning yarmidan kam — «qisman» bo'lib qoladi", deDoneL: 'Kun yakunlandi ✓', wFirst: "Birinchi o'lchov", wLast: "Oxirgi o'lchov", wAvgN: "Oxirgi 7 kundagi {n} ta o'lchov o'rtachasi: {x} kg", wTrend: "7 kunlik o'rtacha (trend): {x} kg", wTrendD: 'oldingi 7 kunga nisbatan {d} kg', wkNoFull: "To'liq kun yo'q — o'rtacha hisoblanmadi", xStepBase: "Odatiy chegara: {base} qadam. Bugun ortig'i: {n} qadam → +{k} kkal (sof)", calStreak: '{n} kun ketma-ket yozdingiz', calStreak0: "Ketma-ket kunlar hali yo'q — bugun yozsangiz boshlanadi", calNote: "Faqat to'liq kunlar (yakunlangan yoki o'tib ketgan, yozuv maqsadning ≥50% i) maqsad bilan solishtiriladi. Ranglar baho emas.", calDays: '{n} kun', calOpen: 'Kunni ochish',
    phPerm: "Kameraga ruxsat berilmadi. Telefon sozlamalarida KalkiFit uchun kamerani yoqing yoki rasmni galereyadan tanlang.", phErrPick: "Rasm olinmadi. Boshqa usulni sinab ko'ring.", phFile: 'Fayllardan', phWhy: "Rasm ovqat tanishga yuboriladi",
    aiLeft: "Bugungi AI so'rovlari: {n} tadan {q} ta qoldi.", aiLimit: "Bugungi {n} ta AI so'rov ishlatildi. Ertaga yana urinib ko'ring.", phNotIt: 'Bu emasmi?', phFind: 'Boshqasini qidirish', phFindPh: 'Taom nomini yozing', phFindT: 'Bazadan qidirish', phDb: 'bazadan', phAiKcal: 'AI taxmini ±30%',
    phErrFmt: "Rasm o'qilmadi. Boshqa rasm tanlang yoki qayta suratga oling.", phErrBig: "Rasm juda katta. Boshqa rasm tanlang.", phErrNet: "Internet yo'q yoki aloqa uzildi. Ulanishni tekshirib, qayta urinib ko'ring.", phErrTime: "Javob kechikdi. Qayta urinib ko'ring.", phErrSrv: "AI hozir javob bermadi. Qidiruv orqali qo'shing.", phErrBand: "AI hozir band, 1 daqiqadan keyin urinib ko'ring.", phToSearch: "Qidiruv orqali qo'shish",
    phBtn: 'Rasm', phGal: 'Galereyadan', phCam: 'Rasmga olish', phT: "Rasmga olish", phNote: 'Rasm AI xizmatiga yuboriladi va saqlanmaydi.', phBusy: 'Rasm tahlil qilinmoqda…', phErr: "Rasmni aniqlab bo'lmadi. Qo'lda qo'shing.", phLimit: "Bugungi rasm limiti tugadi (kuniga 10 ta). Ertaga urinib ko'ring.", phOffline: "Internet yo'q — rasm tugmasi o'chiq", phApprox: 'taxminiy ±30%', phScale: 'Porsiyani tuzating', phNone: 'Rasmda ovqat topilmadi. Boshqa rasm yoki matn bilan urinib ko\'ring.', phSave: '{n} ta ovqatni saqlash', phHint: 'Natijani ko\'rib, porsiyani tuzatib tasdiqlang.', phPick: 'Kamera yoki galereya', tkNote: "Saqlasangiz, ovqat nomi, porsiyasi va kkal/oqsil/yog'/uglevod (shaxsiy ma'lumotsiz) umumiy bazaga taklif sifatida yuboriladi va saqlanadi.",
    spT: 'Vitamin va qo\'shimchalar: kerakmi?', spCardT: 'Vitamin va BAD — kerakmi?', spH: "Ko'pchilikka kerak emas — avval ovqatni ko'ring.", spSearch: 'Qidirish (D vitamini, kreatin…)', spWhat: 'Nima va nima uchun kerak', spFood: 'Ovqatdan qayerdan olinadi', spWho: 'Kim uchun?', spNot: 'Qachon kerak emas?', spCare: "Ehtiyot bo'ling", spLvl: 'Dalil kuchi', spLvl_strong: 'Kuchli', spLvl_moderate: "O'rtacha", spLvl_low: 'Kam', spLvl_not: "Tavsiya etilmaydi", spEvL: 'Dalil: {t} {w}', spW_strong: 'kuchli', spW_moderate: "o'rtacha", spW_low: 'kam', spW_not: 'tavsiya etilmaydi', spTop: "Ro'yxatda — eng yuqori guruh bahosi; kartada hammasi.", spLvlH: "Foydasi haqidagi dalil kuchi (ma'lum guruhlar uchun).", spSrc: 'Manba: {s}', spChecked: 'Tekshirilgan: {d}', spProt: 'Bugun oqsil: {a} / {b} g', spNone: 'Topilmadi', spLoading: 'Yuklanmoqda…', spErr: "Ma'lumot yuklanmadi. Internetni tekshiring.", spRules: ["1. Avval ovqat.", "2. Tahlil bilan aniqlang.", "3. Ko'pi zararli bo'lishi mumkin."], spBack: 'Ro\'yxatga', srcNih: "NIH (AQSh Milliy sog'liqni saqlash institutlari), Qo'shimchalar idorasi", srcHarvard: "Harvard sog'liqni saqlash maktabi (Nutrition Source)"
  });
  Object.assign(D.ru, {
    jkT: 'Советы и шутки', perPortion: 'ккал / порция', spUl: 'Верхняя граница (UL)', jkOn: 'Включены', jkOff: 'Выключены', jkCity: 'Ваш город', jkCityH: 'Сравнения расстояний начинаются с этого города', jkParty: 'Сегодня свадьба или праздник', jkNote: 'Забавные фразы — только про еду, шаги и быт: про вес и тело — никогда.',
    stRouteF: 'Это {km} км — больше, чем путь {route} ({rk} км)', stRouteP: 'Это {km} км — {pct}% пути {route}', cityPick: 'Выберите город',
    yT: 'А если я это съем?', yBtn: 'А если я это съем?', yPh: 'Какая еда? (самса, плов, кола…)', yPick: 'Выберите еду — посмотрите, что будет', yRem: 'Сегодня до нормы остаётся: {x} ккал', yAfterOk: 'Если съесть: останется {x} ккал', yAfterOver: 'Если съесть: выше нормы на {x} ккал', yWalk: 'Чтобы сжечь: ≈ {min} мин ходьбы (≈ {steps} шагов)', yNoSave: 'Ничего не сохраняется — только показывает последствия.', yAdd: 'Съем — записать',
    rcT: 'Моё блюдо (рецепт)', rcName: 'Название блюда', rcNamePh: 'например, мамин плов', rcIng: 'Ингредиенты', rcAdd: '+ Добавить ингредиент', rcNoIng: 'Ингредиентов пока нет', rcPortions: 'Сколько порций получится?', rcPer: 'Одна порция: {k} ккал', rcPerMac: 'белки {p} · жиры {f} · углеводы {c} · {g} г', rcTotal: 'Всего: {g} г · {k} ккал', rcSave: 'Сохранить', rcSaved: '«{n}» сохранено — теперь найдётся в поиске', rcPickIng: 'Выберите ингредиент', rcGrams: 'Сколько граммов?', rcAddIng: 'Добавить', rcMine: 'Мои блюда', rcNoMine: 'Рецептов пока нет', rcDelete: 'Удалить блюдо', rcDeleted: 'Блюдо удалено', rcEdit: 'Изменить рецепт', rcNew: '+ Добавить рецепт', rcMineH: 'Впишите ингредиенты в граммах — ккал и БЖУ порции посчитаются сами.', rcQ: 'Название ингредиента', aRecipe: 'Рецепт',
    calT: 'Календарь месяца', calNear: 'В норме', calLow: 'Мало', calHigh: 'Много', calPart: 'Не полностью / день идёт', calNone: 'Не записано', calPre: 'Наблюдение не начато', calStart: 'Наблюдение начато: {d}', stNone: 'Не записано', stLive: 'День продолжается', stPart: 'Не полностью', stNear: 'В норме', stLow: 'Мало', stHigh: 'Много', stPre: 'Наблюдение не начато', stFull: 'Полный день', deBtn: 'Завершить день', deHint: 'Если записали всю еду — завершите день: статистика считается только по полным дням.', deDone: 'День завершён', deLow: 'День завершён, но записано меньше половины цели — он останется «частичным»', deDoneL: 'День завершён ✓', wFirst: 'Первое измерение', wLast: 'Последнее измерение', wAvgN: 'Среднее за последние 7 дней по {n} измерениям: {x} кг', wTrend: 'Среднее за 7 дней (тренд): {x} кг', wTrendD: 'по сравнению с предыдущими 7 днями {d} кг', wkNoFull: 'Нет полных дней — среднее не посчитано', xStepBase: 'Обычный порог: {base} шагов. Сегодня сверх него: {n} шагов → +{k} ккал (чистыми)', calStreak: 'Записи подряд: {n} дн.', calStreak0: 'Дней подряд пока нет — отсчёт начнётся с сегодняшней записи', calNote: 'Только полные дни (завершённые или прошедшие, записано ≥50% цели) сравниваются с целью. Цвета — не оценка.', calDays: '{n} дн.', calOpen: 'Открыть день',
    phPerm: 'Нет доступа к камере. Включите камеру для KalkiFit в настройках телефона или выберите фото из галереи.', phErrPick: 'Не удалось получить фото. Попробуйте другой способ.', phFile: 'Из файлов', phWhy: 'Фото отправляется для распознавания еды',
    aiLeft: 'AI-запросов на сегодня: осталось {q} из {n}.', aiLimit: 'Сегодняшние AI-запросы ({n}) использованы. Попробуйте завтра.', phNotIt: 'Не то?', phFind: 'Найти другое', phFindPh: 'Введите название блюда', phFindT: 'Поиск по базе', phDb: 'из базы', phAiKcal: 'оценка ИИ ±30%',
    phErrFmt: 'Фото не удалось прочитать. Выберите другое или снимите заново.', phErrBig: 'Фото слишком большое. Выберите другое.', phErrNet: 'Нет интернета или связь прервалась. Проверьте соединение и попробуйте снова.', phErrTime: 'Ответ задержался. Попробуйте ещё раз.', phErrSrv: 'ИИ сейчас не ответил. Добавьте через поиск.', phErrBand: 'ИИ сейчас занят, попробуйте через минуту.', phToSearch: 'Добавить через поиск',
    phBtn: 'Фото', phGal: 'Из галереи', phCam: 'Сфотографировать', phT: 'Сфотографировать', phNote: 'Фото отправляется сервису ИИ и не сохраняется.', phBusy: 'Анализирую фото…', phErr: 'Не удалось распознать фото. Добавьте вручную.', phLimit: 'Лимит фото на сегодня исчерпан (10 в день). Попробуйте завтра.', phOffline: 'Нет интернета — кнопка фото отключена', phApprox: 'примерно ±30%', phScale: 'Поправьте порцию', phNone: 'На фото не найдено еды. Попробуйте другое фото или текст.', phSave: 'Сохранить: {n}', phHint: 'Проверьте результат, поправьте порцию и подтвердите.', phPick: 'Камера или галерея', tkNote: 'При сохранении название блюда, порция и ккал/белки/жиры/углеводы (без личных данных) отправляются и хранятся как предложение для общей базы.',
    spT: 'Витамины и добавки: нужны ли?', spCardT: 'БАД и витамины — нужны ли?', spH: 'Большинству не нужны — сначала посмотрите на питание.', spSearch: 'Поиск (витамин D, креатин…)', spWhat: 'Что это и зачем', spFood: 'Где взять из еды', spWho: 'Для кого?', spNot: 'Когда не нужно?', spCare: 'Осторожно', spLvl: 'Сила доказательств', spLvl_strong: 'Сильная', spLvl_moderate: 'Средняя', spLvl_low: 'Слабая', spLvl_not: 'Не рекомендуется', spEvL: 'Доказательства {t}: {w}', spW_strong: 'сильные', spW_moderate: 'средние', spW_low: 'слабые', spW_not: 'не рекомендуется', spTop: 'В списке — оценка самой сильной группы; в карточке все.', spLvlH: 'Насколько доказана польза (для определённых групп).', spSrc: 'Источник: {s}', spChecked: 'Проверено: {d}', spProt: 'Белок сегодня: {a} / {b} г', spNone: 'Не найдено', spLoading: 'Загрузка…', spErr: 'Данные не загрузились. Проверьте интернет.', spRules: ['1. Сначала еда.', '2. Уточните анализом.', '3. Лишнее может навредить.'], spBack: 'К списку', srcNih: 'NIH (Национальные институты здоровья США), Управление по пищевым добавкам', srcHarvard: 'Гарвардская школа общественного здравоохранения (Nutrition Source)'
  });
  Object.assign(D.uz, {
    bkT: 'Baliq kuni eslatmasi', bkH: "Haftada bir marta — {d} kuni, 11:00 da. Boshqa xabar yuborilmaydi.", bkOn: 'Yoqish', bkOff: "O'chirish", bkIsOn: 'Yoqilgan: {d} kuni, 11:00 da.', bkIos: "Avval ilovani Bosh ekranga qo'shing (Safari: Ulashish → «Bosh ekranga qo'shish»), keyin eslatmani shu yerdan yoqing.", bkDenied: "Brauzerda bildirishnomalar o'chirilgan. Sayt sozlamalaridan ruxsat bering.", bkNA: "Bu brauzer yoki qurilmada bildirishnomalar mavjud emas. Baliq kuni ilova ichida eslatma ko'rsatiladi.", bkErr: "Yoqib bo'lmadi. Keyinroq urinib ko'ring.",
    fcT: 'Bugun baliq kuni', bkT2: 'Baliq kuni', bkLine: 'Haftada bir kun eslatamiz. Qaysi kun?', bkIos2: "Avval Bosh ekranga qo'shing: Ulashish → «Bosh ekranga»", bkDen2: "Bildirishnomalar o'chiq — brauzer sozlamasidan yoqing", bkDen3: "Bildirishnomalar o'chiq — telefon sozlamasidan yoqing", bkNA2: "Bu qurilmada eslatma yo'q — Bugun ekranida ko'rsatamiz", bkAsk: 'Haftalik baliq kuni eslatmasini yoqasizmi?', bkAskH: "Haftada bitta xabar, baliq kuni 11:00 da. Istalgan payt o'chirasiz.", bkNo: 'Hozir emas', bkOk: 'Tushunarli', bkMsg: "Bugun baliq kuni 🐟 — yaqin kafedan buyurtma qilasizmi yoki uyda pishirasizmi?", bkBtn: 'Baliq kuni', bkNever: "Bundan keyin ko'rsatma", bkDone: 'Yoqildi: baliq kuni 11:00 da eslatamiz.', bkDoneOff: "Eslatma o'chirildi.",  
    qaT: 'Qadamlaringizni avtomatik sanaymizmi?', qaH: "Qadamlar Health Connect (Google Fit va boshqalar) yoki telefon sensoridan olinadi. Joylashuv olinmaydi.", qaYes: 'Ruxsat berish', qaLater: 'Keyinroq', qaBadge: 'Avtomatik', qaRow: 'Qadamni avtomatik sanash', qaRowH: "Health Connect (Google Fit, Samsung Health va boshqalar) yoki telefon sensoridan. GPS ishlatilmaydi, ma'lumot telefoningizda qoladi.", qaSrc_hc: 'Manba: soat (Health Connect)', qaSrc_sensor: 'Manba: telefon', qaSrc_man: "Qo'lda", qaConnT: 'Qadamlarni ulash', qaConn1: "1/2 — Health Connect'ni o'rnating, keyin shu yerga qayting.", qaConn2: "2/2 — «Ruxsat berish»ni bosing.", qaConnOne: "«Ruxsat berish»ni bosing — qadamlar o'zi keladi.", qaSkipHc: "O'rnatmasdan — faqat telefon sensori", qaNone: 'Qadamlar hali kelmayapti', qaFit: "Google Fit'ni o'rnatish", qaFitH: "Google Fit qadamni sanaydi va Health Connect'ga yozadi.", qaNoSensor: "Telefoningizda qadam sensori yo'q — qadamni Google Fit sanaydi.", diagT: 'Diagnostika', diagCopy: 'Nusxalash', diagOk: 'Nusxa olindi', qaFix: "Qo'lda tuzatish", qaHcInst: "Health Connect'ni o'rnatish", qaHcInstH: "Google Fit va boshqa ilovalardagi qadamlar shu orqali keladi.", qaOnT: 'Qadam endi avtomatik sanaladi', qaDenied: "Ruxsat berilmadi. Health Connect yoki telefon sozlamalarida KalkiFit'ga qadamlarni o'qishga ruxsat bering.", qaExtra: "Telefonsiz yurgan qadamlaringizni qo'shing. Avtomatik sanalgani ({a}) o'zgarmaydi.", qaExtraNow: "Qo'shilgan: {m}", qaAdd: "Qo'shish", qaClear: "Qo'shilganini tozalash",
    mealAddS: "Qo'shish", cEaten2: "iste'mol", cGoal2: 'maqsad', cBurn2: 'yoqildi', stWrite: 'Yozish', stkQ: "Kun qanday hisoblanadi?", stkT: 'Ketma-ket kunlar', stkB: "Ketma-ket {n} kun ovqat yozdingiz. Kun hisobga olinishi uchun kamida bitta ovqat yozilgan bo'lishi kerak. Bugun hali yozilmagan bo'lsa ham, ketma-ket kunlar kechagacha saqlanadi.", wkTap: "Kunni ochish", mealRepT: 'Takrorlash', mealRepD: "Shu ovqatdagi hamma taomni bugunga yana qo'shadi.", mealRepH: "Taomni uzun bosing — «Takrorlash»", mealEmptyD: 'Hali yozilmadi', histT: 'Tarix', navHist: 'Tarix', histDays: 'Kunlar', histRes: 'Natijalar', orWord: "O'rniga:", orLine: "O'rniga: {n} — {d}", orMore: 'Boshqa variantlar', orLess: 'Yopish', orP_up: 'oqsil +{x} g', orP_down: 'oqsil −{x} g', orP_same: 'oqsil deyarli bir xil', orF: "yog' {x} g", orK: '{x} kkal',
    orSet: "Muqobil taomlar", orSetH: "Porsiya oynasida o'xshash, oqsilga boyroq yoki yog'i kamroq taom taklif qilinadi", orOn: 'Yoqilgan', orOff: "O'chirilgan",
    orbT: 'Oqsil manbalari', orbEmpty: "3 kun yozgandan keyin shu yerda oqsil qaysi manbadan kelayotgani ko'rinadi.", orbSent: 'Bu hafta oqsilning {x}% i {s}. Baliq {n}.', orbTimes: '{n} marta',
    orb_qizil: "Qizil go'sht", orb_tovuq: 'Tovuq', orb_baliq: 'Baliq', orb_sut: 'Tuxum va sut', orb_dukkak: 'Dukkaklilar',
    orbA_qizil: "qizil go'shtdan", orbA_tovuq: 'tovuqdan', orbA_baliq: 'baliqdan', orbA_sut: 'tuxum va sut mahsulotlaridan', orbA_dukkak: 'dukkaklilardan', orbAria: 'Oqsil manbalari: {x}'
  });
  Object.assign(D.ru, {
    bkT: 'Напоминание о рыбном дне', bkH: 'Раз в неделю — в {d}, в 11:00. Других уведомлений не будет.', bkOn: 'Включить', bkOff: 'Выключить', bkIsOn: 'Включено: в {d}, в 11:00.', bkIos: 'Сначала добавьте приложение на экран «Домой» (Safari: Поделиться → «На экран Домой»), затем включите напоминание здесь.', bkDenied: 'В браузере уведомления отключены. Разрешите их в настройках сайта.', bkNA: 'В этом браузере или на этом устройстве уведомления недоступны. В рыбный день напоминание покажем внутри приложения.', bkErr: 'Не удалось включить. Попробуйте позже.',
    fcT: 'Сегодня рыбный день', bkT2: 'Рыбный день', bkLine: 'Напомним раз в неделю. В какой день?', bkIos2: 'Сначала добавьте на экран «Домой»: Поделиться → «На экран Домой»', bkDen2: 'Уведомления выключены — включите в настройках браузера', bkDen3: 'Уведомления выключены — включите в настройках телефона', bkNA2: 'Здесь уведомлений нет — покажем на экране «Сегодня»', bkAsk: 'Включить еженедельное напоминание о рыбном дне?', bkAskH: 'Одно уведомление в неделю, в рыбный день в 11:00. Отключить можно в любой момент.', bkNo: 'Не сейчас', bkOk: 'Понятно', bkMsg: 'Сегодня рыбный день 🐟 — закажете в ближайшем кафе или приготовите дома?', bkBtn: 'Рыбный день', bkNever: 'Больше не показывать', bkDone: 'Включено: напомним в рыбный день в 11:00.', bkDoneOff: 'Напоминание выключено.',  
    qaT: 'Считать шаги автоматически?', qaH: 'Шаги берутся из Health Connect (Google Fit и другие) или датчика телефона. Местоположение не используется.', qaYes: 'Разрешить', qaLater: 'Позже', qaBadge: 'Авто', qaRow: 'Автоматический подсчёт шагов', qaRowH: 'Из Health Connect (Google Fit, Samsung Health и другие) или датчика телефона. Без GPS, данные остаются на телефоне.', qaSrc_hc: 'Источник: часы (Health Connect)', qaSrc_sensor: 'Источник: телефон', qaSrc_man: 'Вручную', qaConnT: 'Подключить шаги', qaConn1: '1/2 — Установите Health Connect и вернитесь сюда.', qaConn2: '2/2 — Нажмите «Разрешить».', qaConnOne: 'Нажмите «Разрешить» — шаги будут приходить сами.', qaSkipHc: 'Без установки — только датчик телефона', qaNone: 'Шаги пока не приходят', qaFit: 'Установить Google Fit', qaFitH: 'Google Fit считает шаги и записывает их в Health Connect.', qaNoSensor: 'В телефоне нет датчика шагов — шаги посчитает Google Fit.', diagT: 'Диагностика', diagCopy: 'Копировать', diagOk: 'Скопировано', qaFix: 'Исправить вручную', qaHcInst: 'Установить Health Connect', qaHcInstH: 'Через него приходят шаги из Google Fit и других приложений.', qaOnT: 'Теперь шаги считаются автоматически', qaDenied: 'Разрешение не дано. В Health Connect или настройках телефона разрешите KalkiFit читать шаги.', qaExtra: 'Добавьте шаги, пройденные без телефона. Автоматический счёт ({a}) не изменится.', qaExtraNow: 'Добавлено: {m}', qaAdd: 'Добавить', qaClear: 'Очистить добавленное',
    mealAddS: 'Добавить', cEaten2: 'съедено', cGoal2: 'цель', cBurn2: 'сожжено', stWrite: 'Ввести', stkQ: 'Как считаются дни?', stkT: 'Дни подряд', stkB: 'Вы записывали еду {n} дн. подряд. День засчитывается, если записано хотя бы одно блюдо. Если сегодня ещё нет записей, дни подряд считаются до вчерашнего дня.', wkTap: 'Открыть день', mealRepT: 'Повторить', mealRepD: 'Добавит на сегодня все блюда этого приёма пищи ещё раз.', mealRepH: 'Нажмите на приём пищи и удерживайте — «Повторить»', mealEmptyD: 'Пока не записано', histT: 'История', navHist: 'История', histDays: 'Дни', histRes: 'Итоги', orWord: 'Вместо:', orLine: 'Вместо: {n} — {d}', orMore: 'Другие варианты', orLess: 'Свернуть', orP_up: 'белка +{x} г', orP_down: 'белка −{x} г', orP_same: 'белка почти столько же', orF: 'жира {x} г', orK: '{x} ккал',
    orSet: 'Альтернативы', orSetH: 'В окне порции предлагается похожее блюдо с большим количеством белка или меньшим — жира', orOn: 'Включено', orOff: 'Выключено',
    orbT: 'Источники белка', orbEmpty: 'После 3 дней записей здесь будет видно, из чего складывается белок.', orbSent: 'На этой неделе {x}% белка — {s}. Рыба: {n}.', orbTimes: '{n}',
    orb_qizil: 'Красное мясо', orb_tovuq: 'Курица', orb_baliq: 'Рыба', orb_sut: 'Яйца и молочное', orb_dukkak: 'Бобовые',
    orbA_qizil: 'из красного мяса', orbA_tovuq: 'из курицы', orbA_baliq: 'из рыбы', orbA_sut: 'из яиц и молочных продуктов', orbA_dukkak: 'из бобовых', orbAria: 'Источники белка: {x}'
  });
  var root = document.getElementById('rzApp');
  var st = null, view = 'today', lang = langNow(), enterNext = true, foodDay = null, db = null, dbState = 0, heroPrev = null, seenFood = null, ob = null, reduce = false;
  function langNow() { return document.documentElement.lang === 'ru' ? 'ru' : 'uz'; }
  function isCyr() { return document.documentElement.getAttribute('data-script') === 'cyr'; }
  Object.assign(D.uz, { updT: 'Yangi versiya tayyor', updGo: 'Yangilash', updLater: 'Keyinroq', moreWays: 'Boshqa usullar', sMine: "Mening ma'lumotlarim", pFoot: "Yozuvlaringiz shu qurilmada saqlanadi. AI (matn, rasm, ovoz) uchun yuborilgani saqlanmaydi. Tibbiy maslahat emas.", pFootCl: "Yozuvlaringiz shu qurilmada va tiklash kodi bilan shifrlangan bulut zaxirasida saqlanadi (12 oy sinxronsiz qolsa o'chiriladi). AI uchun yuborilgani saqlanmaydi. Tibbiy maslahat emas.", pFootPv: 'Maxfiylik: nima yuboriladi', sRem: 'Eslatmalar', sLangT: "Til va ko'rinish", profBackup: "Ma'lumotlarni saqlash", sHow: 'Qanday ishlaydi?', hEmpty: "Birinchi ovqatni qo'shing",     fuT: 'Foydali' });
  Object.assign(D.ru, { updT: 'Готова новая версия', updGo: 'Обновить', updLater: 'Позже', moreWays: 'Другие способы', sMine: 'Мои данные', pFoot: 'Записи хранятся на этом устройстве. Отправленное на AI-анализ (текст, фото, голос) не сохраняется. Не медицинский совет.', pFootCl: 'Записи хранятся на этом устройстве и в облачной копии, зашифрованной кодом восстановления (удаляется, если 12 месяцев нет синхронизации). Отправленное на AI-анализ не сохраняется. Не медицинский совет.', pFootPv: 'Конфиденциальность: что отправляется', sRem: 'Напоминания', sLangT: 'Язык и вид', profBackup: 'Сохранение данных', sHow: 'Как это работает?', hEmpty: 'Добавьте первую еду',     fuT: 'Полезное' });
  Object.assign(D.uz, { hkTitle: 'Hafta xulosasi', hkCardS: "O'rtacha {k} kkal · {n} kun bo'yicha (bugun hisobga kirmaydi)", avgDaysN: "{n} kun bo'yicha (bugun hisobga kirmaydi)", avgToday: 'Bugun hozircha {k} kkal yozildi', cmAvgN: "{n} kun bo'yicha", hkCard0: "Hafta endi boshlanmoqda — ko'rib qo'ying", hkHi: 'Sizning haftangiz', hkDays: '7 kundan {n} kuni ovqat yozdingiz', hkEmpty: "Bu hafta yozuv yo'q. Ertaga bitta ovqat yozing — keyingi hafta chiroyli xulosa chiqadi.", hkKcalT: 'Kaloriya', hkNearT: "kun maqsadga yaqin bo'ldi", hkAvg: "O'rtacha {x} kkal/kun · maqsad {g}", hkFew: "Hali ma'lumot kam — har kuni bitta ovqat yozing, grafik to'ladi.",
    hkWaterU: "ml suv — kuniga o'rtacha", hkStepsU: 'qadam — jami', hkMoveT: 'Suv va harakat', hkBestT: 'Eng yaxshi kun', hkStreakU: 'kun ketma-ket yozdingiz', hkFoodT: "Eng ko'p yeyilgan", hkWt: 'Vazn (faqat sizga ko\'rinadi): {d} kg', hkTipT: 'Keyingi haftaga maslahat', hkShare: 'Ulashish', hkClose: 'Yopish', hkAvgT: "o'rtacha kkal/kun", hkNearS: 'maqsadga yaqin kunlar' });
  Object.assign(D.ru, { hkTitle: 'Итоги недели', hkCardS: 'В среднем {k} ккал · за {n} дн. (сегодня не учитывается)', avgDaysN: 'За {n} дн. (сегодня не учитывается)', avgToday: 'Сегодня пока записано {k} ккал', cmAvgN: 'за {n} дн.', hkCard0: 'Неделя только начинается — загляните', hkHi: 'Итоги недели', hkDays: 'Еда записана {n} из 7 дней', hkEmpty: 'На этой неделе записей нет. Запишите завтра одну еду — через неделю будет красивый итог.', hkKcalT: 'Калории', hkNearT: 'дн. около цели', hkAvg: 'В среднем {x} ккал/день · цель {g}', hkFew: 'Пока мало данных — записывайте хотя бы одну еду в день, и график заполнится.',
    hkWaterU: 'мл воды — в среднем в день', hkStepsU: 'шагов — всего', hkMoveT: 'Вода и движение', hkBestT: 'Лучший день', hkStreakU: 'дн. подряд с записями', hkFoodT: 'Чаще всего ели', hkWt: 'Вес (видите только вы): {d} кг', hkTipT: 'Совет на следующую неделю', hkShare: 'Поделиться', hkClose: 'Закрыть', hkAvgT: 'ккал/день в среднем', hkNearS: 'дней около цели' });
  Object.assign(D.uz, { advLinksT: 'Tahlil va maslahatlar' });
  Object.assign(D.uz, { kpMove: 'Harakat', kpQaLeft: 'Qolgan {n} kkal ichida', kpQaYesam: "Yeyishdan oldin ko'ring" });
  Object.assign(D.ru, { kpMove: 'Движение', kpQaLeft: 'В пределах {n} ккал', kpQaYesam: 'Проверьте до того, как съесть' });
  Object.assign(D.ru, { advLinksT: 'Разборы и подсказки' });
  Object.assign(D.uz, { pgMen: 'Men', pgSet: 'Sozlamalar', pgImk: 'Imkoniyatlar', pgApp: 'Ilova', pgAcc: 'Hisob va zaxira', sIntro: "Tanishtiruvni qayta ko'rish", ftOpen: 'Ochish',
    ft_ovoz: "Aytib berish", ft_ovozH: "Ayting — ro'yxat o'zi tuziladi", ft_rasm: "Rasmga olish", ft_rasmH: 'Taom va porsiya rasmdan aniqlanadi', ft_menyu: 'Kafe menyusi', ft_menyuH: 'Kafe menyusidan maqsadga mos taomlar',
    ft_yeymiz: 'Nima yesam ekan?', ft_yeymizH: "Uyda tez va sog'lom (60+ retsept), kafe yoki buyurtma", ft_retsept: 'Retseptni yengillashtirish', ft_retseptH: "Retseptning yengilroq varianti", ft_odatdagi: 'Odatdagi ovqatlarim', ft_odatdagiH: "Bir bosishda qo'shish",
    ft_idishlar: 'Mening idishlarim', ft_idishlarH: "O'z kosa va tarelkangiz bilan aniqroq", ft_yesam: 'Buni yesam-chi?', ft_yesamH: "Yeyishdan oldin kunga ta'sirini ko'ring", ft_hafta: 'Hafta xulosasi', ft_haftaH: 'Hafta xulosasi qisqa hikoyada',
    ftBtn: 'Imkoniyatlar', ftSub: 'KalkiFit nimalar qila oladi', ftNew: 'tayyor', ftIntro: "Tanishtiruvni qayta ko'rish", ftG_tez: "Tez qo'shish", ftG_natija: 'Natijalar', ftG_yemak: 'Ovqat tanlash', ftG_mening: 'Mening', ftG_soglik: "Sog'liq", ftS_ovoz: 'Ovoz', ftS_rasm: 'Rasm', ftS_menyu: 'Menyu', ft_kunkarta: 'Kun xulosasi kartasi', ft_kunkartaH: 'Natijani rasm qilib ulashing', ft_ulashish: 'Natijamni ulashish', ft_ulashishH: "Faqat o'zingiz tanlagan raqamlar", ft_supp: "Vitaminlar va qo'shimchalar", ft_suppH: 'Nima kerak, nima shart emas' });
  Object.assign(D.ru, { pgMen: 'Обо мне', pgSet: 'Настройки', pgImk: 'Возможности', pgApp: 'Приложение', pgAcc: 'Аккаунт и резервная копия', sIntro: 'Посмотреть знакомство снова', ftOpen: 'Открыть',
    ft_ovoz: 'Сказать голосом', ft_ovozH: 'Скажите — список составится сам', ft_rasm: 'Сфотографировать', ft_rasmH: 'Блюдо и порция определяются по фото', ft_menyu: 'Меню кафе', ft_menyuH: 'Блюда из меню кафе под вашу цель',
    ft_yeymiz: 'Что бы мне съесть?', ft_yeymizH: 'Дома быстро и полезно (60+ рецептов), кафе или заказ', ft_retsept: 'Облегчить рецепт', ft_retseptH: 'Более лёгкий вариант рецепта', ft_odatdagi: 'Привычная еда', ft_odatdagiH: 'Частое — в одно нажатие',
    ft_idishlar: 'Моя посуда', ft_idishlarH: 'Своя тарелка и ляган — точнее расчёт', ft_yesam: 'А если съесть это?', ft_yesamH: 'Посмотрите итог до того, как съесть', ft_hafta: 'Итоги недели', ft_haftaH: 'Итоги недели короткой историей',
    ftBtn: 'Возможности', ftSub: 'Что умеет KalkiFit', ftNew: 'готово', ftIntro: 'Посмотреть знакомство снова', ftG_tez: 'Быстро добавить', ftG_natija: 'Итоги', ftG_yemak: 'Выбор еды', ftG_mening: 'Моё', ftG_soglik: 'Здоровье', ftS_ovoz: 'Голос', ftS_rasm: 'Фото', ftS_menyu: 'Меню', ft_kunkarta: 'Карточка итога дня', ft_kunkartaH: 'Поделитесь итогом дня картинкой', ft_ulashish: 'Поделиться результатом', ft_ulashishH: 'Только выбранные вами цифры', ft_supp: 'Витамины и добавки', ft_suppH: 'Что нужно, а что необязательно' });
  Object.assign(D.uz, { apPh: 'Taom nomini yozing…',  tdMeals: 'Bugungi ovqatlar', tdEmpty: "Bugun hali ovqat yozilmagan. Pastdagi «Qo'shish» tugmasini bosing — nomini yozing, ayting yoki suratga oling.",
    fwTry: "Sinab ko'rish",
    fw_ovoz: "Aytib bering", fw_ovozH: "Ayting: «bir kosa sho'rva va non» — ro'yxat o'zi tuziladi.", fw_rasm: 'Taomni suratga oling', fw_rasmH: 'Rasmdan taom va porsiya aniqlanadi, kaloriya bazadan olinadi.', fw_menyu: 'Kafe menyusidan tanlang', fw_menyuH: 'Menyuni suratga oling — maqsadingizga mos taomlar ko\'rsatiladi.',
    fw_yeymiz: 'Nima yeyishni bilmayapsizmi?', fw_yeymizH: "«Nima yesam ekan?» uyda tez tayyorlanadigan, kafe yoki buyurtmadan mos taomni topadi.", fw_hafta: "Hafta xulosasini ko'ring", fw_haftaH: 'Har yakshanba hafta xulosasi qisqa hikoya bo\'lib chiqadi.', fw_kunkarta: 'Kuningizni ulashing', fw_kunkartaH: "Kun natijasi chiroyli rasm bo'ladi — vazn va shaxsiy ma'lumotsiz.", fw_google: "Ma'lumotingizni saqlang", fw_googleH: 'Google bilan kirsangiz, telefon almashsa ham hammasi qoladi.' });
  Object.assign(D.ru, { apPh: 'Название блюда…',  tdMeals: 'Еда за сегодня', tdEmpty: 'Сегодня еда ещё не записана. Нажмите «Добавить» внизу — напишите название, скажите или сфотографируйте.',
    fwTry: 'Попробовать',
    fw_ovoz: 'Скажите голосом', fw_ovozH: 'Скажите: «тарелка супа и хлеб» — список составится сам.', fw_rasm: 'Сфотографируйте блюдо', fw_rasmH: 'По фото определяются блюдо и порция, калории — из базы.', fw_menyu: 'Выбирайте по меню кафе', fw_menyuH: 'Сфотографируйте меню — покажем блюда под вашу цель.',
    fw_yeymiz: 'Не знаете, что поесть?', fw_yeymizH: '«Что бы мне съесть?» подберёт быстрое блюдо дома, в кафе или с доставкой.', fw_hafta: 'Посмотрите свою неделю', fw_haftaH: 'Каждое воскресенье — итоги недели короткой историей.', fw_kunkarta: 'Поделитесь днём', fw_kunkartaH: 'Итог дня станет красивой картинкой — без веса и личных данных.', fw_google: 'Сохраните данные', fw_googleH: 'Войдите через Google — при смене телефона всё сохранится.' });
  Object.assign(D.uz, { ovLeft: 'Bugun {q} ta ovozli kiritish qoldi ({n} tadan).', ovLimit: "Bugungi ovozli kiritish tugadi, yozib qo'shing" });
  Object.assign(D.ru, { ovLeft: 'Сегодня осталось голосовых вводов: {q} из {n}.', ovLimit: 'Сегодняшний голосовой ввод закончился, добавьте текстом' });
  Object.assign(D.uz, { qaOnPill: 'Yoqish', qaOnBtn: 'Qadamni yoqish', qaNoSensorS: "Bu telefonda qadam sensori yo'q", qaOldApp: 'Qadam uchun ilovani yangilang', qaSetHint: "Ruxsat so'ralmasa: Telefon sozlamalari → Ilovalar → KalkiFit → Ruxsatlar → Jismoniy faollik.", qaRowS: 'Telefon sensori orqali', qaRowHc: 'Health Connect orqali', stWeb: 'Qadam ilovada avtomatik sanaladi', stWebH: "Bugun → «Qadam» → «+» bilan yozing", smMan: "Qo'lda kiritiladi", smAuto: 'Avtomatik', smAutoAt: 'Avtomatik · oxirgi yangilanish {h}', smAutoOff: 'Avtomatik (hali ulanmagan)', qaWT: 'Soatdan qadam olish', qaWRow: "Soatdagi qadamlar telefonga Health Connect orqali keladi", qaWOk: "Health Connect ulangan.", qaWNone: "Bu telefonda Health Connect yo'q — qadam telefon sensoridan olinadi.", qaWInst: "Health Connect o'rnatilmagan. O'rnating, so'ng shu yerga qayting.", qaWPerm: "KalkiFit'ga Health Connect'dan qadam o'qishga ruxsat berilmagan.", qaWEmpty: "Soat ilovangiz Health Connect'ga yozmayapti: ruxsat bor, lekin bugun u yerda hech qaysi ilova qadam yozmagan.", qaWFrom: "Qadam yozayotgan ilovalar: {a}.", qaWNums: "Bugun: Health Connect {h} · telefon sensori {s}", qaWBtn: 'Ruxsat bering', qaWInstBtn: "Health Connect'ni o'rnatish", qaWOpen: "Health Connect'ni ochish", qaWG: "Qanday sozlanadi", qaWG1: 'Soat ilovasida Health Connect bilan sinxronlashni yoqing (Honor Health, Samsung Health, Mi Fitness, Google Fit va boshqalar).', qaWG3: "Soat ilovasini oching — qadamlar soatdan telefonga ba'zan faqat shunda o'tadi.", qaWPrio: "Health Connect → Ma'lumotlar va ruxsatlar → Ma'lumot manbalari va ustuvorlik: soat ilovasini telefondan yuqoriga qo'ying.", qaWLow: "Telefon bugun ko'proq qadam sanagan. Soat ilovasi hali sinxronlanmagan bo'lishi yoki ustuvorlik pastroq bo'lishi mumkin.", qaWWeb: 'Faqat Android ilovada', qaWBr1: "Honor Health: Sozlamalar → Health Connect (yoki «Ma'lumot almashish») → «Sync with Health Connect» ni yoqing. Ba'zi versiyalarda bu band yo'q bo'lishi mumkin — ilovani yangilang yoki pastdagi skrinshot usulidan foydalaning.", qaWBr2: "Huawei Health: Health Connect'ga odatda o'zi yozmaydi — skrinshot usulidan foydalaning.", qaWBr3: 'Samsung Health: Sozlamalar → Health Connect: qadamlarni yozishga ruxsat bering.', qaWBr4: "Mi Fitness: Profil → Sozlamalar → Health Connect (bor bo'lsa): qadamlarni yozishga ruxsat bering.", qaWBrN: 'Band nomlari ilova versiyasiga qarab farq qilishi mumkin.', qaWShot: 'Soat skrinshotidan qadam', qaWShotH: "Soat ilovasi Health Connect'ga yozmasa: ilovadagi bugungi qadam ekranining skrinshotini tanlang — son AI bilan o'qiladi.", xqT: 'Soat skrinshotidan qadam', xqHint: 'Soat ilovasidagi bugungi qadam ekranining skrinshotini tanlang (Honor Health, Huawei Health, Samsung Health, Mi Fitness…).', xqNote: "Rasm AI orqali o'qiladi va saqlanmaydi. Natijani o'zingiz tasdiqlaysiz.", xqNone: 'Skrinshotda kunlik qadam soni topilmadi. Soat ilovasidagi bugungi qadam ekranini tanlang.', xqConfT: 'Soatdagi qadam', xqConfH: "Raqamni tekshiring — kerak bo'lsa o'zgartiring.", xqSteps: 'Soatdagi bugungi qadam', xqAuto: 'Hozir avtomatik sanalgan: {a}', xqAdd: "Qo'lda qo'shiladi: +{m} · jami {t}. Avtomatik qiymat almashtirilmaydi.", xqKam: "Telefon allaqachon bunchalik yoki ko'proq sanagan — hech narsa qo'shilmaydi.", xqDate: 'Ekrandagi sana: {d}. Qadam shu kunga yoziladi.', xqSave: 'Saqlash', xqSaved: "Qadam qo'shildi" });
  Object.assign(D.uz, { "bx_kartoshka_0": "Kartoshka bilan {o} kun. Do'stligingiz mustahkam! Bugun baliq yoki tovuq bilan almashtirib ko'ramizmi?", "bx_kartoshka_1": "{O} kun kartoshka! U allaqachon oila a'zosi. Bugun boshqa mehmon chaqiramizmi?", "bx_kartoshka_2": "Kartoshka {o} kundirki dasturxonda. Ertaga unga dam beramizmi?", "bx_kartoshka_3": "Kartoshka — yaxshi do'st, lekin {o} kun ketma-ket… Bugun boshqa ta'm sinab ko'ring.", "bx_guruch_0": "Guruch bilan {o} kun. Qozon sizni taniydi! Bugun baliq yoki dukkakli-chi?", "bx_guruch_1": "{O} kun guruchli taom. Bugun xilma-xillik kuni bo'lsinmi?", "bx_guruch_2": "Guruch {o} kundirki dasturxon boshida. Bir kunga tovuq yoki tuxumga joy beraylikmi?", "bx_guruch_3": "Osh, shavla, guruch… {o} kun! Bugun boshqasini sinab ko'ramizmi?", "bx_xamir_0": "Xamirli taom bilan {o} kun. Bugun oqsilli biror narsa qo'shamizmi?", "bx_xamir_1": "{O} kun xamir! Somsa ham dam olishni yaxshi ko'radi. Bugun baliq yoki tuxum-chi?", "bx_xamir_2": "Xamir bilan do'stlik {o} kun davom etyapti. Bir kunga dukkakli taomga almashtiramizmi?", "bx_xamir_3": "Non, manti, lag'mon… {o} kun xamirli. Bugun boshqa ta'm qidiramizmi?", "bx_qizil_gosht_0": "Qizil go'sht bilan {o} kun. Bugun baliq yoki dukkakli taomga navbat beramizmi?", "bx_qizil_gosht_1": "{O} kun go'shtli taom. Qassob sizni taniydi! Bugun tovuq yoki baliq-chi?", "bx_qizil_gosht_2": "Go'sht {o} kundirki menyuda birinchi. Bir kun loviya yoki yasmiqni sinab ko'ring.", "bx_qizil_gosht_3": "{O} kun qizil go'sht. Xilma-xillik uchun bugun boshqa oqsil-chi?", "bx_tovuq_0": "Tovuq bilan {o} kun. Tovuq ham charchadi — bugun baliq yoki dukkakli?", "bx_tovuq_1": "{O} kun tovuqli taom. Bugun boshqa oqsil sinab ko'ramizmi?", "bx_tovuq_2": "Tovuq {o} kundirki sevimli. Bir kunga baliq yoki tuxumga almashtirsak-chi?", "bx_tovuq_3": "{O} kun tovuq! Bugun menyuga yangi mehmon taklif qilamizmi?", "bx_baliq_0": "Baliq bilan {o} kun — zo'r odat! Xilma-xillik uchun bugun tovuq yoki dukkakli?", "bx_baliq_1": "{O} kun baliq. Dengiz ham xursand! Bugun boshqa oqsil-chi?", "bx_baliq_2": "Baliq {o} kundirki menyuda. Bir kunga tuxum yoki tovuq bilan almashtiramizmi?", "bx_baliq_3": "{O} kun baliqli taom. Bugun yangi ta'm sinab ko'ramizmi?", "bx_tuxum_0": "Tuxum bilan {o} kun. Tovuqlar mamnun! Bugun baliq yoki dukkakli-chi?", "bx_tuxum_1": "{O} kun tuxum. Bugun boshqa nonushta sinab ko'ramizmi?", "bx_tuxum_2": "Tuxum {o} kundirki har kuni bor. Bir kunga boshqa oqsilga joy beraylikmi?", "bx_tuxum_3": "{O} kun tuxumli taom. Bugun xilma-xillik qo'shamizmi?", "bx_dukkakli_0": "Dukkakli taom bilan {o} kun — ajoyib! Xilma-xillik uchun bugun baliq yoki tuxum?", "bx_dukkakli_1": "{O} kun mosh, loviya, no'xat. Bugun boshqa oqsil-chi?", "bx_dukkakli_2": "Dukkakli {o} kundirki dasturxonda. Bir kunga tovuq yoki baliq qo'shamizmi?", "bx_dukkakli_3": "{O} kun dukkakli. Bugun yangi ta'm sinab ko'ramizmi?", "bx_sut_0": "Sut mahsuloti bilan {o} kun. Bugun boshqa guruhdan ham biror narsa qo'shamizmi?", "bx_sut_1": "{O} kun sutli taom. Sigir mamnun! Bugun baliq yoki tuxum-chi?", "bx_sut_2": "Sut mahsuloti {o} kundirki har kuni. Bir kunga dukkakli taomga joy beraylikmi?", "bx_sut_3": "{O} kun sut mahsuloti. Bugun xilma-xillik qo'shamizmi?", "bx_fastfud_0": "Fast-fud bilan {o} kun. Lavash xursand, lekin bugun uy taomi-chi?", "bx_fastfud_1": "{O} kun fast-fud! Bugun tovuq yoki baliqli uy taomini sinab ko'ramizmi?", "bx_fastfud_2": "Fast-fud {o} kundirki hamroh. Bir kunga oddiy taomga almashtiramizmi?", "bx_fastfud_3": "{O} kun ketma-ket fast-fud. Bugun yengilroq narsa tanlaymizmi?", "bx_ichimlik_0": "Shirin ichimlik {o} kundirki hamroh. Bugun bir stakanini suvga almashtirib ko'ring.", "bx_ichimlik_1": "{O} kun shirin ichimlik. Bugun choy yoki suv bilan sinab ko'ramizmi?", "bx_ichimlik_2": "Shirin ichimlik {o} kundan beri bor. Bir kunga mevali variant-chi?", "bx_ichimlik_3": "{O} kun shirin ichimlik. Bugun yengilrog'ini tanlaymizmi?", "bx_shirinlik_0": "Shirinlik {o} kundirki kuningizni bezayapti. Bugun mevali variant bilan sinab ko'ramizmi?", "bx_shirinlik_1": "{O} kun shirinlik. Bugun meva yoki qatiq-chi?", "bx_shirinlik_2": "Shirinlik {o} kundan beri bor — tushunarli! Bir kunga mevaga almashtiramizmi?", "bx_shirinlik_3": "{O} kun shirinlik. Bugun yengilroq shirinlik tanlaymizmi?", "bx_oqsil_0": "{n} kundirki oqsil maqsaddan kam. Bugun tovuq, baliq yoki tuxum qo'shamizmi?", "bx_oqsil_1": "Oqsil {n} kundirki kam. Mushaklar navbat kutyapti! Bugun oqsilli taom-chi?", "bx_oqsil_2": "{n} kun oqsil kam bo'ldi. Bugun tuxum yoki dukkakli bilan to'ldiramizmi?", "bx_oqsil_3": "Oqsil {n} kundirki ozroq. Bugun baliq yoki tovuq taklif qilamiz.", "grp_kartoshka": "Kartoshkali", "grp_guruch": "Guruch va yorma", "grp_xamir": "Xamirli", "grp_qizil_gosht": "Qizil go'sht", "grp_tovuq": "Tovuq", "grp_baliq": "Baliq", "grp_tuxum": "Tuxum", "grp_dukkakli": "Dukkakli", "grp_sabzavot": "Sabzavot", "grp_meva": "Meva", "grp_sut": "Sut mahsuloti", "grp_shirinlik": "Shirinlik", "grp_fastfud": "Fast-fud", "grp_ichimlik": "Ichimlik", "grp_oqsil": "Oqsil", "bxAlt": "Muqobil", "bxOff": "Bunday maslahat kerak emas", "bxOffT": "O'chirildi. Profil → Eslatmalar'da qayta yoqish mumkin.", "bxRow": "Bir xillik maslahati", "bxRowH": "Bir xil taom ko'p takrorlansa — muqobil taklif", "bxRes": "{g} — kunlik qoldiqqa sig'adiganlar" });
  Object.assign(D.ru, { "bx_kartoshka_0": "Картошка — {o} день подряд. Крепкая дружба! Может, сегодня рыба или курица?", "bx_kartoshka_1": "{O} день с картошкой! Она уже член семьи. Позовём сегодня другого гостя?", "bx_kartoshka_2": "Картошка на столе уже {o} день. Дадим ей завтра отдохнуть?", "bx_kartoshka_3": "Картошка — хороший друг, но {o} день подряд… Попробуйте сегодня что-то новое.", "bx_guruch_0": "Рис — {o} день подряд. Казан вас узнаёт! Может, сегодня рыба или бобовые?", "bx_guruch_1": "{O} день с рисом. Пусть сегодня будет день разнообразия?", "bx_guruch_2": "Рис уже {o} день во главе стола. Уступим место курице или яйцам?", "bx_guruch_3": "Плов, шавля, рис… {o} день! Попробуем сегодня что-то другое?", "bx_xamir_0": "Мучное — {o} день подряд. Добавим сегодня что-то белковое?", "bx_xamir_1": "{O} день мучного! Самса тоже любит отдыхать. Может, рыба или яйца?", "bx_xamir_2": "Дружба с тестом длится {o} день. Заменим сегодня на бобовые?", "bx_xamir_3": "Нон, манты, лагман… {o} день мучного. Поищем сегодня другой вкус?", "bx_qizil_gosht_0": "Красное мясо — {o} день подряд. Дадим сегодня очередь рыбе или бобовым?", "bx_qizil_gosht_1": "{O} день мясных блюд. Мясник вас узнаёт! Может, курица или рыба?", "bx_qizil_gosht_2": "Мясо уже {o} день первое в меню. Попробуйте фасоль или чечевицу.", "bx_qizil_gosht_3": "{O} день красного мяса. Для разнообразия — другой белок?", "bx_tovuq_0": "Курица — {o} день подряд. Курица тоже устала — может, рыба или бобовые?", "bx_tovuq_1": "{O} день с курицей. Попробуем сегодня другой белок?", "bx_tovuq_2": "Курица — любимица уже {o} день. Заменим сегодня на рыбу или яйца?", "bx_tovuq_3": "{O} день курицы! Пригласим в меню нового гостя?", "bx_baliq_0": "Рыба — {o} день подряд, отличная привычка! Для разнообразия — курица или бобовые?", "bx_baliq_1": "{O} день рыбы. Море довольно! Может, сегодня другой белок?", "bx_baliq_2": "Рыба в меню уже {o} день. Заменим сегодня на яйца или курицу?", "bx_baliq_3": "{O} день рыбных блюд. Попробуем новый вкус?", "bx_tuxum_0": "Яйца — {o} день подряд. Куры довольны! Может, рыба или бобовые?", "bx_tuxum_1": "{O} день с яйцами. Попробуем сегодня другой завтрак?", "bx_tuxum_2": "Яйца уже {o} день каждый день. Уступим место другому белку?", "bx_tuxum_3": "{O} день яичных блюд. Добавим разнообразия?", "bx_dukkakli_0": "Бобовые — {o} день подряд, здорово! Для разнообразия — рыба или яйца?", "bx_dukkakli_1": "{O} день маш, фасоль, нут. Может, сегодня другой белок?", "bx_dukkakli_2": "Бобовые на столе уже {o} день. Добавим курицу или рыбу?", "bx_dukkakli_3": "{O} день бобовых. Попробуем новый вкус?", "bx_sut_0": "Молочное — {o} день подряд. Добавим сегодня что-то из другой группы?", "bx_sut_1": "{O} день молочных блюд. Корова довольна! Может, рыба или яйца?", "bx_sut_2": "Молочное уже {o} день каждый день. Уступим место бобовым?", "bx_sut_3": "{O} день молочного. Добавим разнообразия?", "bx_fastfud_0": "Фастфуд — {o} день подряд. Лаваш рад, но может, сегодня домашняя еда?", "bx_fastfud_1": "{O} день фастфуда! Попробуем домашнее блюдо с курицей или рыбой?", "bx_fastfud_2": "Фастфуд рядом уже {o} день. Заменим сегодня на обычную еду?", "bx_fastfud_3": "{O} день фастфуда подряд. Выберем сегодня что-то полегче?", "bx_ichimlik_0": "Сладкие напитки рядом уже {o} день. Замените сегодня один стакан на воду.", "bx_ichimlik_1": "{O} день сладких напитков. Может, сегодня чай или вода?", "bx_ichimlik_2": "Сладкий напиток уже {o} день. Попробуем фруктовый вариант?", "bx_ichimlik_3": "{O} день сладких напитков. Выберем сегодня что-то полегче?", "bx_shirinlik_0": "Сладкое украшает ваш день уже {o} день. Попробуем сегодня фруктовый вариант?", "bx_shirinlik_1": "{O} день сладкого. Может, фрукты или катык?", "bx_shirinlik_2": "Сладкое уже {o} день — понимаем! Заменим сегодня на фрукты?", "bx_shirinlik_3": "{O} день сладкого. Выберем сегодня что-то полегче?", "bx_oqsil_0": "Уже {n} дн. белка меньше цели. Добавим сегодня курицу, рыбу или яйца?", "bx_oqsil_1": "Белка мало уже {n} дн. Мышцы ждут своей очереди! Может, белковое блюдо?", "bx_oqsil_2": "{n} дн. белка было мало. Дополним сегодня яйцами или бобовыми?", "bx_oqsil_3": "Белка маловато уже {n} дн. Предлагаем сегодня рыбу или курицу.", "grp_kartoshka": "Картофель", "grp_guruch": "Рис и крупы", "grp_xamir": "Мучное", "grp_qizil_gosht": "Красное мясо", "grp_tovuq": "Курица", "grp_baliq": "Рыба", "grp_tuxum": "Яйца", "grp_dukkakli": "Бобовые", "grp_sabzavot": "Овощи", "grp_meva": "Фрукты", "grp_sut": "Молочное", "grp_shirinlik": "Сладкое", "grp_fastfud": "Фастфуд", "grp_ichimlik": "Напитки", "grp_oqsil": "Белок", "bxAlt": "Альтернатива", "bxOff": "Такие советы не нужны", "bxOffT": "Отключено. Включить снова: Профиль → Напоминания.", "bxRow": "Совет о разнообразии", "bxRowH": "Если одно и то же часто повторяется — предложим замену", "bxRes": "{g} — помещается в остаток дня" });
  Object.assign(D.uz, { "remT": "Ovqat eslatmalari", "remS": "Ovqat vaqtida bitta qisqa eslatma; yozilgan ovqatga kelmaydi", "remTime": "vaqti", "remNote": "Kuniga ko'pi bilan 3 ta. Yozilgan ovqatga eslatma kelmaydi; kechqurun o'tkazib yuborilgan ovqatni eslatadi.", "remYday": "Kecha kabi", "remRecent": "Oxirgilar", "remOnT": "Ovqat eslatmalari yoqildi", "remOffT": "Ovqat eslatmalari o'chirildi", "remDen": "Bildirishnomaga ruxsat berilmadi — eslatma yoqilmadi", "remDenWeb": "Brauzer sozlamasida kalki.uz uchun bildirishnomaga ruxsat bering", "remLost": "Bildirishnoma ruxsati yo'q — eslatmalar kelmayapti", "remLostT": "Ovqat eslatmalari to'xtadi", "remLostD": "Telefon bildirishnoma ruxsatini o'chirgan. Qaytarsangiz, eslatmalar yana keladi.", "remIosS": "iPhone'da faqat Bosh ekranga qo'shilgan ilovada ishlaydi", "remTabS": "Bu brauzerda eslatma ishlamaydi", "remHowB": "Qanday yoqiladi?", "remHowT": "Eslatmani qanday yoqish mumkin", "remIosH": "iPhone'da eslatmalar faqat KalkiFit Bosh ekranga qo'shilganda ishlaydi (Safari'dagi oddiy sahifada — yo'q).", "remIos1": "Safari'da kalki.uz/kalkifit ni oching", "remIos2": "Pastdagi «Ulashish» tugmasi → «Bosh ekranga» (На экран «Домой»)", "remIos3": "Bosh ekrandagi KalkiFit'ni oching: Profil → Eslatmalar → «Ovqat eslatmalari»", "remTabH": "Bu brauzer bildirishnomani qo'llamaydi. Eslatma uchun:", "remTab1": "Android: KalkiFit ilovasini o'rnating (kalki.uz/ilova) yoki Chrome'da oching", "remTab2": "iPhone: Safari → «Ulashish» → «Bosh ekranga»", "remSpT": "Eslatmalar kamaytirildi", "remSpH": "3 kun birortasi ham bosilmadi — endi faqat kechki eslatma keladi.", "remSpB": "Hammasini qaytarish", "remAskT": "Ovqat vaqtida eslatib turaymi?", "remAskH": "Nonushta {b}, tushlik {l}, kechki {d}. Yozilgan ovqatga eslatma kelmaydi, bossangiz — darrov yozishga o'tasiz.", "remAskNo": "Hozir emas", "remAskYes": "Yoqish" });
  Object.assign(D.ru, { "remT": "Напоминания о еде", "remS": "Одно короткое напоминание во время еды; для записанной еды не приходит", "remTime": "время", "remNote": "Не больше 3 в день. Для записанной еды напоминания нет; вечером напомним о пропущенной.", "remYday": "Как вчера", "remRecent": "Недавние", "remOnT": "Напоминания о еде включены", "remOffT": "Напоминания о еде выключены", "remDen": "Разрешение на уведомления не дано — напоминания не включены", "remDenWeb": "Разрешите уведомления для kalki.uz в настройках браузера", "remLost": "Нет разрешения на уведомления — напоминания не приходят", "remLostT": "Напоминания о еде остановились", "remLostD": "Телефон отключил разрешение на уведомления. Верните его — и напоминания снова будут приходить.", "remIosS": "На iPhone работает только в приложении на экране «Домой»", "remTabS": "В этом браузере напоминания не работают", "remHowB": "Как включить?", "remHowT": "Как включить напоминания", "remIosH": "На iPhone напоминания работают, только если KalkiFit добавлен на экран «Домой» (в обычной вкладке Safari — нет).", "remIos1": "Откройте kalki.uz/ru/kalkifit в Safari", "remIos2": "Кнопка «Поделиться» внизу → «На экран „Домой“»", "remIos3": "Откройте KalkiFit с экрана «Домой»: Профиль → Напоминания → «Напоминания о еде»", "remTabH": "Этот браузер не поддерживает уведомления. Для напоминаний:", "remTab1": "Android: установите приложение KalkiFit (kalki.uz/ilova) или откройте в Chrome", "remTab2": "iPhone: Safari → «Поделиться» → «На экран „Домой“»", "remSpT": "Напоминаний стало меньше", "remSpH": "3 дня ни одно не открывали — теперь приходит только вечернее.", "remSpB": "Вернуть все", "remAskT": "Напоминать во время еды?", "remAskH": "Завтрак {b}, обед {l}, ужин {d}. Для записанной еды напоминания нет; нажмёте — сразу откроется запись.", "remAskNo": "Не сейчас", "remAskYes": "Включить" });
  Object.assign(D.uz, { sz_hajm_s: 'Kichik', sz_hajm_m: "O'rta", sz_hajm_l: 'Katta', sz_l03: '0,3 l', sz_l04: '0,4 l', sz_l05: '0,5 l' });
  Object.assign(D.ru, { sz_hajm_s: 'Малый', sz_hajm_m: 'Средний', sz_hajm_l: 'Большой', sz_l03: '0,3 л', sz_l04: '0,4 л', sz_l05: '0,5 л' });
  Object.assign(D.uz, { qsT: "Qo'shimcha", adPer: '1 {u}ga', adPerP: '1 porsiyaga', adSh0: 'Shakarsiz', adSh: '{n} q. shakar', ad_as: 'Asal', ad_nv: 'Navvot', ad_su: 'Sut', ad_li: 'Limon', ad_mu: 'Murabbo' });
  Object.assign(D.ru, { qsT: 'Добавки', adPer: 'на 1 {u}', adPerP: 'на порцию', adSh0: 'Без сахара', adSh: '{n} л. сахара', ad_as: 'Мёд', ad_nv: 'Нават', ad_su: 'Молоко', ad_li: 'Лимон', ad_mu: 'Варенье' });
  Object.assign(D.ru, { qaOnPill: 'Включить', qaOnBtn: 'Включить шаги', qaNoSensorS: 'В этом телефоне нет датчика шагов', qaOldApp: 'Для шагов обновите приложение', qaSetHint: 'Если запрос не появляется: Настройки телефона → Приложения → KalkiFit → Разрешения → Физическая активность.', qaRowS: 'Через датчик телефона', qaRowHc: 'Через Health Connect', stWeb: 'Шаги считаются автоматически в приложении', stWebH: 'впишите на экране «Сегодня» → «Шаги» → «+»', smMan: 'Вводится вручную', smAuto: 'Автоматически', smAutoAt: 'Автоматически · обновлено в {h}', smAutoOff: 'Автоматически (ещё не подключено)', qaWT: 'Шаги с часов', qaWRow: 'Шаги с часов приходят в телефон через Health Connect', qaWOk: 'Health Connect подключён.', qaWNone: 'В этом телефоне нет Health Connect — шаги берутся с датчика телефона.', qaWInst: 'Health Connect не установлен. Установите его и вернитесь сюда.', qaWPerm: 'У KalkiFit нет разрешения читать шаги из Health Connect.', qaWEmpty: 'Приложение ваших часов не пишет в Health Connect: разрешение есть, но сегодня никакое приложение шаги не записало.', qaWFrom: 'Приложения, которые пишут шаги: {a}.', qaWNums: 'Сегодня: Health Connect {h} · датчик телефона {s}', qaWBtn: 'Дать разрешение', qaWInstBtn: 'Установить Health Connect', qaWOpen: 'Открыть Health Connect', qaWG: 'Как настроить', qaWG1: 'В приложении часов включите синхронизацию с Health Connect (Honor Health, Samsung Health, Mi Fitness, Google Fit и другие).', qaWG3: 'Откройте приложение часов — шаги иногда переходят с часов на телефон только так.', qaWPrio: 'Health Connect → Данные и доступ → Источники данных и приоритет: поставьте приложение часов выше телефона.', qaWLow: 'Телефон насчитал больше шагов. Приложение часов могло ещё не синхронизироваться, или у него ниже приоритет.', qaWWeb: 'Только в приложении для Android', qaWBr1: 'Honor Health: Настройки → Health Connect (или «Обмен данными») → включите «Sync with Health Connect». В некоторых версиях этого пункта может не быть — обновите приложение или воспользуйтесь способом со скриншотом ниже.', qaWBr2: 'Huawei Health: в Health Connect обычно сам не пишет — воспользуйтесь способом со скриншотом.', qaWBr3: 'Samsung Health: Настройки → Health Connect: разрешите запись шагов.', qaWBr4: 'Mi Fitness: Профиль → Настройки → Health Connect (если есть): разрешите запись шагов.', qaWBrN: 'Названия пунктов могут отличаться в зависимости от версии приложения.', qaWShot: 'Шаги по скриншоту часов', qaWShotH: 'Если приложение часов не пишет в Health Connect: выберите скриншот экрана шагов за сегодня — число считает ИИ.', xqT: 'Шаги по скриншоту часов', xqHint: 'Выберите скриншот экрана шагов за сегодня в приложении часов (Honor Health, Huawei Health, Samsung Health, Mi Fitness…).', xqNote: 'Фото читает ИИ, оно не сохраняется. Результат вы подтверждаете сами.', xqNone: 'На скриншоте не найдено число шагов за день. Выберите экран шагов за сегодня в приложении часов.', xqConfT: 'Шаги с часов', xqConfH: 'Проверьте число — при необходимости измените.', xqSteps: 'Шаги за сегодня на часах', xqAuto: 'Сейчас посчитано автоматически: {a}', xqAdd: 'Добавится вручную: +{m} · всего {t}. Автоматическое значение не заменяется.', xqKam: 'Телефон уже насчитал столько же или больше — ничего не добавится.', xqDate: 'Дата на экране: {d}. Шаги запишутся на этот день.', xqSave: 'Сохранить', xqSaved: 'Шаги добавлены' });
  Object.assign(D.uz, { qaWPerm2: "Ruxsat hali berilmagan ko'rinadi. Health Connect sahifasida KalkiFit uchun «Qadamlar» yoqilganini tekshiring.", qaWRecheck: 'Holatni qayta tekshirish', qaWM1: "Health Connect → Ilova ruxsatlari → KalkiFit ni tanlang.", qaWM2: "«Qadamlar» ni yoqing (kaloriya ixtiyoriy).", qaWM3: "KalkiFit ga qaytib «Holatni qayta tekshirish» ni bosing.", qaWRecOk: 'Health Connect ulandi', qaWRecNo: 'Ruxsat hali berilmagan ko\'rinadi', qaTexT: "Texnik ma'lumot", qaTexAnd: 'Android', qaTexSdk: 'Health Connect', qaTexGr: 'Qadam ruxsati', qaTexYes: 'berilgan', qaTexNo: 'berilmagan', qaTexList: 'Berilgan ruxsatlar', qaTexNone: "yo'q", qaTexWay: 'Tekshiruv', qaTexSrc: 'Qadam yozgan ilovalar', qaTexNums: 'Bugun', qaTexPhone: 'telefon', qaTexTime: 'Oxirgi o\'qish' });
  Object.assign(D.ru, { qaWPerm2: 'Разрешение пока не выдано. В Health Connect проверьте, что для KalkiFit включены «Шаги».', qaWRecheck: 'Проверить ещё раз', qaWM1: 'Health Connect → Разрешения приложений → выберите KalkiFit.', qaWM2: 'Включите «Шаги» (калории — по желанию).', qaWM3: 'Вернитесь в KalkiFit и нажмите «Проверить ещё раз».', qaWRecOk: 'Health Connect подключён', qaWRecNo: 'Разрешение пока не выдано', qaTexT: 'Техническая информация', qaTexAnd: 'Android', qaTexSdk: 'Health Connect', qaTexGr: 'Разрешение на шаги', qaTexYes: 'выдано', qaTexNo: 'не выдано', qaTexList: 'Выданные разрешения', qaTexNone: 'нет', qaTexWay: 'Проверка', qaTexSrc: 'Приложения, записавшие шаги', qaTexNums: 'Сегодня', qaTexPhone: 'телефон', qaTexTime: 'Последнее чтение' });
  Object.assign(D.uz, { vMic: "Aytib berish", vT: "Aytib berish", vListen: 'Gapiring… Masalan: «bir piyola osh, ikki tilim non va choy»', vStop: "To'xtatish", vPriv: "Ovoz saqlanmaydi: uni telefon yoki brauzerning nutq xizmati (odatda Google) matnga aylantiradi, ilova faqat matnni oladi.", vAgain: 'Qayta gapirish', vText: 'Matn bilan yozish', vPrivS: 'Ovoz saqlanmaydi: qisqa yozuv faqat matnga aylantirish uchun yuboriladi.', vRec: 'Gapiring… tugatgach «Tayyor» yoki mikrofonni bosing (ko\'pi bilan 30 soniya).', vDone: 'Tayyor', vBusy: 'Ovoz tanilmoqda…', vErr_vaqt: "Ovoz tanilmadi. Qayta urinib ko'ring yoki yozib qo'shing.",
    vErr_ruxsat: 'Mikrofonga ruxsat berilmadi. Telefon sozlamalarida mikrofonni yoqing yoki matn bilan yozing.', vErr_jim: "Hech narsa eshitilmadi. Yana bir bor urinib ko'ring.", vErr_tarmoq: 'Ovozni tanish uchun internet kerak.', vErr_yoq: 'Bu qurilmada ovozni tanish ishlamayapti — matn bilan yozing.', vErr_xato: "Ovozni tanib bo'lmadi. Yana urinib ko'ring." });
  Object.assign(D.ru, { vMic: 'Сказать голосом', vT: 'Сказать голосом', vListen: 'Говорите… Например: «тарелка плова, два куска хлеба и чай»', vStop: 'Остановить', vPriv: 'Голос не сохраняется: его превращает в текст служба распознавания телефона или браузера (обычно Google), приложение получает только текст.', vAgain: 'Сказать ещё раз', vText: 'Написать текстом', vPrivS: 'Голос не сохраняется: короткая запись отправляется только для распознавания текста.', vRec: 'Говорите… затем нажмите «Готово» или микрофон (не дольше 30 секунд).', vDone: 'Готово', vBusy: 'Распознаём голос…', vErr_vaqt: 'Голос не распознан. Попробуйте ещё раз или добавьте текстом.',
    vErr_ruxsat: 'Нет доступа к микрофону. Включите микрофон в настройках телефона или напишите текстом.', vErr_jim: 'Ничего не слышно. Попробуйте ещё раз.', vErr_tarmoq: 'Для распознавания голоса нужен интернет.', vErr_yoq: 'На этом устройстве распознавание голоса не работает — напишите текстом.', vErr_xato: 'Не удалось распознать голос. Попробуйте ещё раз.' });
  /* ovqat qo'shish oqimi (maket: 3 ekran) */
  Object.assign(D.uz, { qT: 'Nima yedingiz?', qPhoto: 'Rasmga olish', qPhotoH: 'Suratga oling', qMenu: 'Kafe menyusi', qMenuH: 'Mosini tanlaymiz', qRecent: 'Yaqinda yeganlaringiz', qMine: 'meniki', qTpl: 'odatiy',
    qNone: 'Topilmadi', qNf: 'Topilmadi: «{x}»', qSim: "O'xshashlari:", qFz: "Balki: shularni nazarda tutdingizmi?", qOwn: "O'z taomimni qo'shish", qVoice: 'Aytib berish', qAll: "Hammasini qo'shish: {x}", pFootAcc: "Yozuvlaringiz shu qurilmada saqlanadi va hisobingizga shifrlangan zaxira bilan sinxronlanadi. AI uchun yuborilgani saqlanmaydi. Tibbiy maslahat emas.", qHalf: 'Yarim', qGram: 'Gramm', qProt: 'oqsil', qLeft: '{n} ta qoldi', qNoLeft: 'limit tugadi',
    pCta_b: "Nonushtaga qo'shish", pCta_l: "Tushlikka qo'shish", pCta_d: "Kechki ovqatga qo'shish", pCta_s: "Tamaddiga qo'shish", ft_taomlarim: 'Mening taomlarim', ft_taomlarimH: "O'zingiz qo'shgan taom va retseptlar" });
  Object.assign(D.ru, { qT: 'Что вы съели?', qPhoto: 'Сфотографировать', qPhotoH: 'Сфоткайте', qMenu: 'Меню кафе', qMenuH: 'Подберём блюдо', qRecent: 'Недавно ели', qMine: 'моё', qTpl: 'обычное',
    qNone: 'Ничего не найдено', qNf: 'Не нашли «{x}»', qSim: 'Похожие:', qFz: 'Возможно, вы имели в виду:', qOwn: 'Добавить своё блюдо', qVoice: 'Сказать голосом', qAll: 'Добавить всё: {x}', pFootAcc: 'Записи хранятся на этом устройстве и синхронизируются с аккаунтом через зашифрованную копию. Отправленное на AI-анализ не сохраняется. Не медицинский совет.', qHalf: '½', qGram: 'Грамм', qProt: 'белок', qLeft: 'осталось {n}', qNoLeft: 'лимит исчерпан',
    pCta_b: 'Добавить в завтрак', pCta_l: 'Добавить в обед', pCta_d: 'Добавить в ужин', pCta_s: 'Добавить в перекус', ft_taomlarim: 'Мои блюда', ft_taomlarimH: 'Блюда и рецепты, которые вы добавили' });
  Object.assign(D.uz, { wrTitle: "Hafta xulosasi", wrIntro: "Hafta xulosasi tayyor", wrIntroEmpty: "Yangi hafta — yangi boshlanish", wrIntroD: "{n} kun yozdingiz — ajoyib!", wrIntroE: "Bu hafta yozuv kam bo'ldi. Bitta ovqat yozish ham yaxshi boshlanish.", wrDaysK: "Yozilgan kunlar", wrStreak: "Eng uzun ketma-ketlik: {n} kun", wrFewDays: "Har bir yozilgan kun — yaxshi qadam. Davom eting!", wrNoDays: "Bu hafta hali yozuv yo'q — hammasi oldinda.", wrKcalK: "Kaloriya", wrAvgVs: "o'rtacha kunlik · maqsad {g}", wrBestDay: "Maqsadga eng yaqin kun: {d}", wrIntroD3: "{n} kun yozdingiz", wrIntroD1: "{n} kun yozdingiz — ko'proq kun yozilsa, xulosa aniqroq bo'ladi", wrGoal_near: "Haftada {n} kun me'yorda yeng", wrGoalD_near: "Me'yordan juda kam ham, ko'p ham emas — ±10 % atrofida.", wrFewK: "Maqsadga eng yaqin kun hali aniqlanmadi — ko'proq kun yozing", wrLostK: "Bu hafta yo'qotganingiz", wrNDays: "{n} kun bo'yicha", wrLostNote: "Taxminiy hisob: kiritilgan ovqat va sarf bo'yicha. Vaznda suv tufayli kunlik ±1 kg tebranish normal.", wrLow: "Juda kam yeyapsiz — bu sog'liqqa zarar, mo'tadil defitsit yaxshiroq", wrLowD: "O'rtacha {e} kkal/kun; tinch holatdagi sarfingiz ≈ {b} kkal.", wrEven: "Vazningizni ushlab turdingiz", wrEvenD: "Farq atigi ≈ {x} kkal — bu ham yutuq", wrEvenS: "sarf va iste'mol muvozanatda", wrSurplus: "Bu hafta ≈ {x} kkal ortiqcha. Kelasi hafta kichik qadamdan boshlaymiz", wrSavedLine: "tejaldingiz → ≈ {kg} kg yog'", wrSaved: "tejaldi", wrFat: "yog'", wrPacks: "bu {n} paket sariyog' (200 g)", wrKg: "kg", wrKm: "km", wrG: "g", wrFunK: "Qiziqarli taqqoslash", wrFunIs: "Bu taxminan", wrFunU_dona: "{n} ta {x}", wrFunU_kosa: "{n} kosa {x}", wrFunU_bolak: "{n} bo'lak {x}", wrTopK: "Sevimli taomlar", wrTopH: "Bu hafta {n} marta {x}", wrTimes: "marta", wrMacroK: "Oqsil, yog', uglevod", wrPerDay: "kkal/kun", wrProtDays: "Oqsil maqsadiga {n} kun yetdingiz", wrWaterK: "Suv", wrLiters: "litr", wrWaterDays: "{n} kun suv maqsadiga yetdingiz", wrWaterFew: "Suvni ko'proq ichishga harakat qiling", wrMoveK: "Harakat", wrSteps: "qadam", wrRoute: "{a} — {b} yo'lini {n} marta bosib o'tdingiz", wrRoutePart: "{a} — {b} yo'li: {p}% bosib o'tildi", wrMin: "daq mashg'ulot", wrBurn: "kkal kuydirildi", wrPulse: "o'rt. puls", wrWeightK: "Vazn", wrWChg: "bu haftadagi o'zgarish", wrWSame: "bu hafta o'zgarmadi", wrWNote: "Vazn ulashish rasmiga tushmaydi.", wrVsK: "O'tgan hafta bilan", wrVsH: "Bu hafta o'tgan haftadan qanday?", wrVs_days: "Yozilgan kunlar", wrVs_steps: "Qadam", wrVs_water: "Suv (litr)", wrVs_prot: "Oqsil kunlari", wrVs_ex: "Mashg'ulot (daq)", wrBadgeK: "Yutuqlar", wrBadgeNew: "Yangi nishon!", wrBadgeH: "Bu haftaning nishonlari", wrNew: "yangi", wrB_streak7: "7 kun ketma-ket", wrBd_streak7: "Har kuni yozdingiz", wrB_near4: "Aniq nishon", wrBd_near4: "Maqsadga yaqin 4+ kun", wrB_protein: "Oqsil ustasi", wrBd_protein: "Oqsil maqsadiga 5+ kun", wrB_water: "Suv chempioni", wrBd_water: "Suv maqsadiga 5+ kun", wrB_steps: "Qadam ustasi", wrBd_steps: "O'rtacha qadam maqsaddan yuqori", wrB_firstEx: "Birinchi mashg'ulot", wrBd_firstEx: "Mashg'ulotni boshladingiz", wrB_balance: "Muvozanat ustasi", wrBd_balance: "Vazningizni ushlab turdingiz", wrB_saver: "Tejamkor hafta", wrBd_saver: "Mo'tadil defitsit", wrGoalK: "Kelasi hafta maqsadi", wrGoalOk: "O'tgan hafta maqsadi bajarildi!", wrGoalNo: "O'tgan hafta maqsadiga yaqinlashdingiz", wrGoal_log: "Haftada {n} kun yozing", wrGoalD_log: "Ko'proq yozilgan kun — aniqroq natija.", wrGoal_water: "Kuniga {n} stakan suv", wrGoalD_water: "Kichik odat — katta farq.", wrGoal_dinner: "Kechki ovqatni {n} kkal kamaytiring", wrGoalD_dinner: "Yengilroq kechki ovqat — barqaror natija.", wrGoal_steps: "Kuniga {n} qadam", wrGoalD_steps: "Har kuni biroz ko'proq yuring.", wrGoal_prot: "Oqsil maqsadiga haftada {n} kun", wrGoalD_prot: "Oqsil to'qlik beradi va mushaklarni saqlaydi.", wrGoal_keep: "Shu tartibni saqlang", wrGoalD_keep: "Natijangiz yaxshi — shu ritmda davom eting.", wrAccept: "Qabul qilaman", wrAccepted: "Qabul qilindi — keyingi haftangizda natijasini ko'rsatamiz", wrFinalK: "Ulashing", wrShareA: "Hafta xulosasi kartasi", wrShare: "Ulashish", wrSave: "Saqlash", wrOther: "Boshqa hafta", wrShareT: "Hafta xulosasi", wrAvgK: "o'rtacha kkal/kun", wrWeeksT: "Hafta xulosasi", wrWeeksH: "Qaysi haftani ko'rasiz?", wrWeekNow: "Oxirgi 7 kun", wrWeekN: "{n} kun yozilgan", wrWeekEmpty: "yozuv yo'q", wrPrevWeeks: "Oldingi haftalar" });          // v76: «Haftangiz» (Wrapped uslubi)
  Object.assign(D.ru, { wrTitle: "Итоги недели", wrIntro: "Итоги недели готовы", wrIntroEmpty: "Новая неделя — новое начало", wrIntroD: "Вы записывали {n} дн. — отлично!", wrIntroE: "На этой неделе записей мало. Даже одна запись — хорошее начало.", wrDaysK: "Дни с записями", wrStreak: "Рекорд: {n} дн. подряд", wrFewDays: "Каждый день с записью — шаг вперёд. Продолжайте!", wrNoDays: "На этой неделе записей пока нет — всё впереди.", wrKcalK: "Калории", wrAvgVs: "в среднем за день · цель {g}", wrBestDay: "Ближе всего к цели: {d}", wrIntroD3: "Вы записывали {n} дн.", wrIntroD1: "Вы записывали {n} дн. — чем больше дней, тем точнее итог", wrGoal_near: "{n} дн. в неделю — в пределах нормы", wrGoalD_near: "Не слишком мало и не слишком много — около нормы (±10 %).", wrFewK: "Самый близкий к цели день пока не определён — записывайте больше дней", wrLostK: "Что вы потеряли за неделю", wrNDays: "по {n} дн.", wrLostNote: "Приблизительный расчёт по введённой еде и расходу. Колебания веса ±1 кг в день из-за воды — это нормально.", wrLow: "Вы едите слишком мало — это вредно для здоровья, умеренный дефицит лучше", wrLowD: "В среднем {e} ккал/день; расход в покое ≈ {b} ккал.", wrEven: "Вы удержали вес", wrEvenD: "Разница всего ≈ {x} ккал — это тоже успех", wrEvenS: "расход и питание в балансе", wrSurplus: "На этой неделе ≈ {x} ккал сверх. Со следующей недели начнём с маленького шага", wrSavedLine: "сэкономили → ≈ {kg} кг жира", wrSaved: "сэкономлено", wrFat: "жира", wrPacks: "это {n} пачки сливочного масла (200 г)", wrKg: "кг", wrKm: "км", wrG: "г", wrFunK: "Забавное сравнение", wrFunIs: "Это примерно", wrFunU_dona: "{n} шт. · {x}", wrFunU_kosa: "{n} коса · {x}", wrFunU_bolak: "{n} куск. · {x}", wrTopK: "Любимые блюда", wrTopH: "На этой неделе {n} раз — {x}", wrTimes: "раз", wrMacroK: "Макро", wrPerDay: "ккал/день", wrProtDays: "Цель по белку выполнена {n} дн.", wrWaterK: "Вода", wrLiters: "литров", wrWaterDays: "Норма воды выполнена {n} дн.", wrWaterFew: "Постарайтесь пить больше воды", wrMoveK: "Движение", wrSteps: "шагов", wrRoute: "Вы прошли путь {a} — {b} {n} раз", wrRoutePart: "Путь {a} — {b}: пройдено {p}%", wrMin: "мин тренировок", wrBurn: "ккал сожжено", wrPulse: "ср. пульс", wrWeightK: "Вес", wrWChg: "изменение за неделю", wrWSame: "без изменений за неделю", wrWNote: "Вес не попадает на картинку для публикации.", wrVsK: "К прошлой неделе", wrVsH: "Как эта неделя по сравнению с прошлой?", wrVs_days: "Дни с записями", wrVs_steps: "Шаги", wrVs_water: "Вода (л)", wrVs_prot: "Дни по белку", wrVs_ex: "Тренировки (мин)", wrBadgeK: "Достижения", wrBadgeNew: "Новый значок!", wrBadgeH: "Значки этой недели", wrNew: "новый", wrB_streak7: "7 дней подряд", wrBd_streak7: "Вы записывали каждый день", wrB_near4: "Точно в цель", wrBd_near4: "4+ дня близко к цели", wrB_protein: "Мастер белка", wrBd_protein: "Цель по белку 5+ дн.", wrB_water: "Чемпион воды", wrBd_water: "Норма воды 5+ дн.", wrB_steps: "Мастер шагов", wrBd_steps: "Средние шаги выше цели", wrB_firstEx: "Первая тренировка", wrBd_firstEx: "Вы начали тренироваться", wrB_balance: "Мастер баланса", wrBd_balance: "Вы удержали вес", wrB_saver: "Экономная неделя", wrBd_saver: "Умеренный дефицит", wrGoalK: "Цель на следующую неделю", wrGoalOk: "Цель прошлой недели выполнена!", wrGoalNo: "Вы приблизились к цели прошлой недели", wrGoal_log: "Записывайте {n} дн. в неделю", wrGoalD_log: "Больше дней с записями — точнее результат.", wrGoal_water: "{n} стаканов воды в день", wrGoalD_water: "Маленькая привычка — большая разница.", wrGoal_dinner: "Уменьшите ужин на {n} ккал", wrGoalD_dinner: "Лёгкий ужин — стабильный результат.", wrGoal_steps: "{n} шагов в день", wrGoalD_steps: "Каждый день немного больше ходьбы.", wrGoal_prot: "Цель по белку {n} дн. в неделю", wrGoalD_prot: "Белок даёт сытость и сохраняет мышцы.", wrGoal_keep: "Сохраняйте этот ритм", wrGoalD_keep: "Результат хороший — продолжайте в том же духе.", wrAccept: "Принимаю", wrAccepted: "Принято — на следующей неделе покажем результат", wrFinalK: "Поделитесь", wrShareA: "Карточка недели", wrShare: "Поделиться", wrSave: "Сохранить", wrOther: "Другая неделя", wrShareT: "Итоги недели", wrAvgK: "средн. ккал/день", wrWeeksT: "Итоги недели", wrWeeksH: "Какую неделю посмотреть?", wrWeekNow: "Последние 7 дней", wrWeekN: "{n} дн. с записями", wrWeekEmpty: "записей нет", wrPrevWeeks: "Прошлые недели" });
  Object.assign(D.uz, { wrModeOne: "Bitta karta", wrModeWeek: "Butun hafta (bitta rasm)", wrShareTxt: "Mening KalkiFit haftam 💪 kalki.uz/kalkifit", hwSavedOk: "Galereyaga saqlandi", hwSavedDl: "Rasm yuklab olindi (Yuklamalar papkasi)", hwSaveShare: "Ochilgan oynada «Galereyaga saqlash» yoki «Fayllar»ni tanlang", hwSaveIos: "Ochilgan oynada «Rasmni saqlash»ni tanlang", hwLongPress: "Rasmni uzun bosib saqlang", hwSaveFail: "Saqlab bo'lmadi. «Ulashish» orqali yuboring yoki qayta urinib ko'ring.", hwShareFail: "Ulashib bo'lmadi. Qayta urinib ko'ring." });
  Object.assign(D.uz, { swT: "Soatdagi qadamlar", swH: "Soatingiz (yoki bilaguzuk ilovasi) ko'rsatayotgan bugungi jami qadamni yozing.", swAuto: "Telefon sanagan: {n} — kattasi olinadi", swL: "Soatdagi qadamlar soni", swRec: "Oxirgilar", swShot: "Soat skrinshotidan o'qish", swBtn: "Soatdagi qadamni kiritish", swSrc: "soatdan (qo'lda)",
    swMan: "Qadamni qo'lda kiritaman", swManH: "Soatim Health Connect'ga ulanmaydi — ulanish so'rovlari va ogohlantirishlar chiqmaydi", swRemT: "Kechki eslatma", swRemH: "«Soatda bugun necha qadam?»", swRemB: "Soatda bugun necha qadam? Bosing — darrov kiritasiz", chSw: "Soatda bugun necha qadam?", chSwY: "Kechagi qadam kiritilmagan — kiritamizmi?" });
  Object.assign(D.ru, { swT: "Шаги с часов", swH: "Введите сегодняшнее число шагов, которое показывают часы (или приложение браслета).", swAuto: "Телефон насчитал: {n} — берётся большее", swL: "Шаги на часах", swRec: "Недавние", swShot: "Считать со скриншота часов", swBtn: "Ввести шаги с часов", swSrc: "с часов (вручную)",
    swMan: "Шаги ввожу вручную", swManH: "Часы не подключаются к Health Connect — запросы подключения и предупреждения не показываются", swRemT: "Вечернее напоминание", swRemH: "«Сколько шагов на часах сегодня?»", swRemB: "Сколько шагов на часах сегодня? Нажмите — и сразу введите", chSw: "Сколько шагов на часах сегодня?", chSwY: "Вчерашние шаги не внесены — ввести?" });
  Object.assign(D.uz, { hwUpd: "Ilovani yangilash", hwOneImg: "Bitta rasm bilan urinib ko'rish", hwPrep: "Rasm tayyorlanmoqda…", hwOldApk: "Ilovangiz eski versiyada — butun haftani saqlash uchun yangilang.", hwSaveFail2: "Saqlab bo'lmadi: {w}", hwShareFail2: "Ulashib bo'lmadi: {w}",
    hwWhy_javobsiz: "telefon vaqtida javob bermadi", hwWhy_xotira: "telefon xotirasiga yozib bo'lmadi", hwWhy_ruxsat: "galereyaga ruxsat berilmadi", hwWhy_canvas: "rasmni tayyorlab bo'lmadi (xotira kam)", hwWhy_yozish: "vaqtinchalik faylni yozib bo'lmadi", hwWhy_yoq: "bu telefonda ulashish oynasi topilmadi", hwWhy_xato: "noma'lum xato", hwWhy_band: "oldingi «Ulashish» oynasi hali ochiq — uni yoping", hwAltSave: "Galereyaga saqlash", hwAltShare: "Ulashish", hwShowImg: "Rasmni ochish", hwRetry: "Qayta urinish" });
  Object.assign(D.ru, { hwUpd: "Обновить приложение", hwOneImg: "Попробовать одним изображением", hwPrep: "Готовим картинку…", hwOldApk: "У вас старая версия приложения — обновите, чтобы сохранять всю неделю.", hwSaveFail2: "Не удалось сохранить: {w}", hwShareFail2: "Не удалось поделиться: {w}",
    hwWhy_javobsiz: "телефон не ответил вовремя", hwWhy_xotira: "не удалось записать в память телефона", hwWhy_ruxsat: "нет разрешения на галерею", hwWhy_canvas: "не удалось подготовить изображение (мало памяти)", hwWhy_yozish: "не удалось записать временный файл", hwWhy_yoq: "на телефоне не нашлось окна «Поделиться»", hwWhy_xato: "неизвестная ошибка", hwWhy_band: "предыдущее окно «Поделиться» ещё открыто — закройте его", hwAltSave: "Сохранить в галерею", hwAltShare: "Поделиться", hwShowImg: "Открыть картинку", hwRetry: "Попробовать ещё раз" });
  Object.assign(D.uz, { wrMbK: "Oqsil, yog', uglevod: me'yorga nisbatan", wrMbOf: "{v} / {g} g", wrMbDays_p: "Oqsil me'yori — {t} kundan {n} tasida", wrMbDays_f: "Yog' me'yorda — {t} kundan {n} tasida", wrMbDays_c: "Uglevod me'yorda — {t} kundan {n} tasida", tlMbT: "Haftalik oqsil, yog', uglevod", tlMbH: "Oxirgi 7 kun o'rtachasi kunlik me'yorga nisbatan" });
  Object.assign(D.ru, { wrMbK: "Белки, жиры, углеводы относительно нормы", wrMbOf: "{v} из {g} г", wrMbDays_p: "Норма по белку — {n} из {t} дней", wrMbDays_f: "Жиры в норме — {n} из {t} дней", wrMbDays_c: "Углеводы в норме — {n} из {t} дней", tlMbT: "Белки, жиры, углеводы за неделю", tlMbH: "Среднее за 7 дней относительно дневной нормы" });
  /* v112: Tahlil grafiklari, haftalik byudjet, yutuqlar, maktub */
  Object.assign(D.uz, { yg_kcT: 'Kunlik kaloriya', yg_kcH: "Ustun — yeyilgan, chiziq — kunlik maqsad. Kunni bosing.", yg_range: 'Davr', yg_r7: '7 kun', yg_r30: '30 kun', yg_goal: 'maqsad', yg_tap: "Ustunni bosing — o'sha kun xulosasi shu yerda chiqadi.",
    yg_st_ok: "me'yorda", yg_st_lo: 'kam', yg_st_hi: "ko'p", yg_st_kam: 'juda kam', yg_st_part: "to'liq emas", yg_st_none: 'yozilmagan', yg_st_fut: '',
    yg_qT: 'Ovqat sifati', yg_qH: "0–100 bal: oqsil, yog', kletchatka, reja va muntazamlik", yg_q80: '80+ — doira', yg_q50: '50–79 — kvadrat', yg_q0: '50 dan past — uchburchak',
    yg_kq_down: "Kaloriya joyida, lekin sifat {x} balga tushyapti — tarkibga qarang.", yg_kq_up: "Sifat {x} balga o'sdi — yaxshi yo'nalish.", yg_kq_ok: "Kaloriya ham, sifat ham joyida.",
    yg_mkT: 'Makro tarkibi', yg_mkH: "Har kun: oqsil, yog' va uglevod ulushi (kaloriya bo'yicha). Ingichka chiziqlar — me'yor.", yg_mP: 'Oqsil', yg_mF: "Yog'", yg_mC: 'Uglevod', yg_mNorm: "me'yor chegarasi",
    yg_calT: 'Odatlar kalendari', yg_calH: 'Oxirgi 5 hafta', yg_lv0: 'yozilmagan', yg_lv1: 'yozilgan', yg_lv2: "me'yorda", yg_lv3: "me'yorda, sifat 70+", 'yg_lv-1': '', yg_stk: 'Ketma-ket {n} kun', yg_stkBest: 'Rekord: {n} kun',
    yg_wT: 'Vazn trendi', yg_wH: "Nuqta — o'lchov, chiziq — silliqlangan trend", yg_wDot: "o'lchov", yg_wLine: 'trend', yg_wPath: "taxminiy yo'l", yg_wGoal: 'maqsad', yg_wk: 'hafta', yg_kg: 'kg', yg_now: 'bugun',
    yg_wProj: "Joriy trend saqlansa, {g} kg ga taxminan {a}–{b} haftada yetiladi. Bu taxmin, va'da emas.", yg_wProjL: "Joriy sur'atda {g} kg ga 12 haftadan ko'proq vaqt kerak. Bu taxmin, va'da emas.", yg_wNoProj: "Taxminiy yo'l uchun 2 hafta davomida kamida 4 marta tortiling.", yg_wFlat: "Trend hozircha maqsad tomonga emas — bu oddiy holat, haftalar bo'yicha qarang.", yg_wNoGoal: "Profilda maqsad vazn kiritilsa, unga taxminiy yo'l ham chiziladi.", yg_wEmpty: 'Vazn kamida 2 marta yozilsa, trend shu yerda chiqadi.',
    yg_dayK: '{k} / {l} kkal', yg_dayQ: 'Sifat: {q}', yg_dayM: "Oqsil {p} g · yog' {f} g · uglevod {c} g", yg_dayNone: "Bu kunga ovqat yozilmagan.", yg_open: 'Kunni ochish', yg_empty: 'Grafik uchun kamida 2 kun ovqat yozing.',
    bd_T: "Haftalik me'yor", bd_how: 'Qanday hisoblanadi?', bd_barA: "Haftada {u} / {b} kkal; shu kungacha rejada {s} kkal", bd_today: 'Bugun: +{x} kkal', bd_net: 'hafta bo\'yicha: +{x} kkal', bd_netIn: 'hafta hali reja ichida',
    bd_plan: 'Keyingi {k} kunda kuniga ~{p} kkal kamroq', bd_or: 'yoki', bd_walk: 'jami ~{m} daqiqa piyoda (kuniga ~{d} daqiqa)', bd_walkOnly: "Maqsad allaqachon xavfsiz minimumda — kamroq yemang: ~{m} daqiqa piyoda yetarli.",
    bd_rest: "Qolgan {r} kkal ni quvish shart emas — bitta kun haftani buzmaydi.", bd_safe: "Kunlik kamaytirish maqsadning 15 % idan oshmaydi va {f} kkal dan pastga tushmaydi.", bd_in: "Hafta reja ichida. Bugungi mo'ljal — kunlik me'yor: {l} kkal.",
    bd_lowT: "Bugun {f} kkal dan kam yeyildi. Juda kam yeyish ham natijani sekinlashtiradi — kechki ovqatni unutmang.", bd_lowW: "Bu hafta {n} kun {f} kkal dan kam yeyildi. Juda kam yeyish ham natijani sekinlashtiradi.",
    bd_infoT: "Haftalik me'yor qanday hisoblanadi", bd_info1: "Haftalik me'yor — dushanbadan yakshanbagacha kunlik maqsadlar yig'indisi.", bd_info2: "Ortiqcha bo'lsa, keyingi 3–7 kunga bo'linadi: kuniga maqsadning 15 % idan ko'p emas va xavfsiz minimumdan ({f} kkal) past emas.", bd_info3: "Minimumdan kam yeyilgan kun «tejam» bo'lib to'planmaydi — och qolish keyingi ortiqcha uchun zaxira emas.", bd_info4: "Piyoda varianti — sizning vazningiz bo'yicha taxminiy daqiqalar.",
    yt_T: 'Yutuqlarim', yt_H: "Kichik g'alabalar. Har biri bir marta nishonlanadi.", yt_n: '{n} / {t} ochildi', yt_new: 'Yangi yutuq!', yt_left: '{a} / {b}',
    yt_stk3: '3 kun ketma-ket', yt_stk3H: 'Uch kun ketma-ket ovqat yozdingiz', yt_stk7: '7 kun ketma-ket', yt_stk7H: 'Bir hafta uzluksiz', yt_stk14: '14 kun ketma-ket', yt_stk14H: 'Ikki hafta uzluksiz — odat shakllanyapti', yt_stk30: '30 kun ketma-ket', yt_stk30H: "Bir oy uzluksiz — bu endi odat",
    yt_q80: 'Sifat 80+ hafta', yt_q80H: 'Haftalik ovqatlanish sifati 80 baldan oshdi', yt_prot5: 'Oqsil 5 kun', yt_prot5H: "5 kun ketma-ket oqsil me'yori bajarildi",
    sn_T: 'Boshlaganingizdan beri', sn_days: 'kun birga', sn_food: 'ovqat yozildi', sn_w: 'vazn trendi',
    mk_T: 'Haftalik maktub', mk_sub: '{a} hafta yakunini yozdi', mk_hi: 'Salom, {n}!', mk_hi0: 'Salom!', mk_days: "Bu hafta {n} kun ovqat yozildi, shundan {o} kun me'yorda o'tdi.", mk_best: 'Eng yaxshi kun: {d} — {k} kkal', mk_goalL: 'Keyingi hafta uchun bitta maqsad:',
    mk_g_log: 'har kuni kamida 2 ta ovqat yozish', mk_g_prot: "oqsilni kamida 5 kun me'yorga yetkazish", mk_g_fat: "yog'li taomni haftada 2 kunga kamaytirish", mk_g_fb: "har kuni bitta sabzavot yoki meva qo'shish", mk_g_keep: 'shu ritmni yana bir hafta saqlash',
    mk_sign: '{a}, maslahatchingiz', mk_share: 'Ulashish', mk_copied: 'Matn nusxalandi' });
  Object.assign(D.ru, { yg_kcT: 'Калории по дням', yg_kcH: 'Столбец — съедено, линия — дневная цель. Нажмите на день.', yg_range: 'Период', yg_r7: '7 дней', yg_r30: '30 дней', yg_goal: 'цель', yg_tap: 'Нажмите на столбец — здесь появится итог дня.',
    yg_st_ok: 'в норме', yg_st_lo: 'мало', yg_st_hi: 'много', yg_st_kam: 'очень мало', yg_st_part: 'не полностью', yg_st_none: 'не записано', yg_st_fut: '',
    yg_qT: 'Качество еды', yg_qH: 'Балл 0–100: белок, жиры, клетчатка, план и регулярность', yg_q80: '80+ — круг', yg_q50: '50–79 — квадрат', yg_q0: 'ниже 50 — треугольник',
    yg_kq_down: 'Калории в норме, но качество снижается на {x} баллов — посмотрите на состав.', yg_kq_up: 'Качество выросло на {x} баллов — хорошая тенденция.', yg_kq_ok: 'И калории, и качество в порядке.',
    yg_mkT: 'Состав макросов', yg_mkH: 'Каждый день: доля белков, жиров и углеводов (по калориям). Тонкие линии — норма.', yg_mP: 'Белки', yg_mF: 'Жиры', yg_mC: 'Углеводы', yg_mNorm: 'граница нормы',
    yg_calT: 'Календарь привычек', yg_calH: 'Последние 5 недель', yg_lv0: 'не записано', yg_lv1: 'записано', yg_lv2: 'в норме', yg_lv3: 'в норме, качество 70+', 'yg_lv-1': '', yg_stk: '{n} дн. подряд', yg_stkBest: 'Рекорд: {n} дн.',
    yg_wT: 'Тренд веса', yg_wH: 'Точка — взвешивание, линия — сглаженный тренд', yg_wDot: 'взвешивание', yg_wLine: 'тренд', yg_wPath: 'примерный путь', yg_wGoal: 'цель', yg_wk: 'нед.', yg_kg: 'кг', yg_now: 'сегодня',
    yg_wProj: 'Если тренд сохранится, {g} кг — примерно через {a}–{b} нед. Это оценка, не обещание.', yg_wProjL: 'В текущем темпе до {g} кг больше 12 недель. Это оценка, не обещание.', yg_wNoProj: 'Для примерного пути взвесьтесь хотя бы 4 раза за 2 недели.', yg_wFlat: 'Тренд пока не в сторону цели — это нормально, смотрите по неделям.', yg_wNoGoal: 'Укажите целевой вес в профиле — появится и примерный путь к нему.', yg_wEmpty: 'Запишите вес хотя бы 2 раза — здесь появится тренд.',
    yg_dayK: '{k} / {l} ккал', yg_dayQ: 'Качество: {q}', yg_dayM: 'Белки {p} г · жиры {f} г · углеводы {c} г', yg_dayNone: 'За этот день еда не записана.', yg_open: 'Открыть день', yg_empty: 'Для графика запишите еду хотя бы за 2 дня.',
    bd_T: 'Недельная норма', bd_how: 'Как считается?', bd_barA: 'За неделю {u} из {b} ккал; по плану к этому дню — {s} ккал', bd_today: 'Сегодня: +{x} ккал', bd_net: 'за неделю: +{x} ккал', bd_netIn: 'неделя пока в рамках плана',
    bd_plan: 'Следующие {k} дн. — примерно на {p} ккал в день меньше', bd_or: 'или', bd_walk: 'всего ~{m} мин пешком (~{d} мин в день)', bd_walkOnly: 'Цель уже на безопасном минимуме — не ешьте меньше: хватит ~{m} мин пешком.',
    bd_rest: 'Остальные {r} ккал догонять не нужно — один день неделю не испортит.', bd_safe: 'Дневное снижение — не больше 15 % цели и не ниже {f} ккал.', bd_in: 'Неделя в рамках плана. Ориентир на сегодня — дневная норма: {l} ккал.',
    bd_lowT: 'Сегодня съедено меньше {f} ккал. Слишком мало еды тоже тормозит результат — не пропускайте ужин.', bd_lowW: 'На этой неделе {n} дн. было меньше {f} ккал. Слишком мало еды тоже тормозит результат.',
    bd_infoT: 'Как считается недельная норма', bd_info1: 'Недельная норма — сумма дневных целей с понедельника по воскресенье.', bd_info2: 'Излишек делится на следующие 3–7 дней: в день не больше 15 % цели и не ниже безопасного минимума ({f} ккал).', bd_info3: 'День ниже минимума не копится как «экономия» — недоедание не запас на потом.', bd_info4: 'Вариант с ходьбой — примерные минуты по вашему весу.',
    yt_T: 'Мои достижения', yt_H: 'Маленькие победы. Каждая отмечается один раз.', yt_n: 'открыто {n} из {t}', yt_new: 'Новое достижение!', yt_left: '{a} / {b}',
    yt_stk3: '3 дня подряд', yt_stk3H: 'Три дня подряд записывали еду', yt_stk7: '7 дней подряд', yt_stk7H: 'Неделя без пропусков', yt_stk14: '14 дней подряд', yt_stk14H: 'Две недели без пропусков — привычка складывается', yt_stk30: '30 дней подряд', yt_stk30H: 'Месяц без пропусков — это уже привычка',
    yt_q80: 'Неделя качества 80+', yt_q80H: 'Качество еды за неделю выше 80 баллов', yt_prot5: 'Белок 5 дней', yt_prot5H: 'Норма белка 5 дней подряд',
    sn_T: 'С тех пор как вы начали', sn_days: 'дней вместе', sn_food: 'блюд записано', sn_w: 'тренд веса',
    mk_T: 'Письмо недели', mk_sub: 'Итоги недели от {a}', mk_hi: 'Здравствуйте, {n}!', mk_hi0: 'Здравствуйте!', mk_days: 'На этой неделе еда записана за {n} дн., из них {o} — в норме.', mk_best: 'Лучший день: {d} — {k} ккал', mk_goalL: 'Одна цель на следующую неделю:',
    mk_g_log: 'записывать хотя бы 2 приёма пищи в день', mk_g_prot: 'добирать норму белка хотя бы 5 дней', mk_g_fat: 'жирные блюда — не чаще 2 дней в неделю', mk_g_fb: 'каждый день добавлять овощ или фрукт', mk_g_keep: 'сохранить этот ритм ещё неделю',
    mk_sign: '{a}, ваш советник', mk_share: 'Поделиться', mk_copied: 'Текст скопирован' });
  /* v114 (?tahlil=a|b): Tahlil 3 blokda */
  Object.assign(D.uz, { fkT_down: 'Qadam: rejada ~{s}, haqiqiy o\'rtacha {h}', fkT_downEx: "Mashg'ulot: rejada haftasiga {ea}, haqiqiy {eh}", fkT_up: 'Faollik rejadagidan yuqori', fkT_savol: 'Bu hafta qanday harakat qildingiz?', fkQ_h: "Qadam ma'lumoti yo'q — ikki savol.",
    fkQex: "Mashg'ulotlar soni", fkQst: "O'rtacha kuniga qadam", fkS1: '3 mingdan kam', fkS2: '3–5 ming', fkS3: '5–7 ming', fkS4: '7–10 ming', fkS5: "10 mingdan ko'p", fkQsave: 'Saqlash', fkQok: 'Rahmat! Keyingi haftada solishtiramiz.',
    fkOptA: "Me'yor −{a} kkal", fkOptUp: "Me'yor +{a} kkal", fkOptQ: 'Kuniga +{q} qadam', fkKeep: 'Hozircha shunday', fkOk: 'Tushunarli', fkNever: 'yetilmaydi',
    fkDnow: 'Hozirgidek davom etsa — maqsadga {d}', fkDnowUp: 'Hozirgidek — maqsadga {d} (rejadan tezroq)', fkDa: '−{a} kkal bilan — {d}', fkDup: '+{a} kkal bilan — {d} (rejadagidek)', fkDq: '+{q} qadam bilan — {d} (rejadagidek)',
    fkGaps: "{n} kun qadam yozilmagan yoki 500 dan kam (telefon uyda qolgan bo'lishi mumkin) — hisobga olinmadi.", fkKeepN: "Homiladorlik, emizish yoki 18 yoshgacha — me'yorni pasaytirmaymiz.", fkFloorN: "Me'yor xavfsiz minimumda — faqat faollik orqali.",
    fkOnA: "Me'yor: {n} kkal", fkOnQ: 'Qadam maqsadi: {n}', fkDemo: 'Namuna rejimi — saqlanmadi' });          // v121: faollik — aytilgan va haqiqiy
  Object.assign(D.ru, { fkT_down: 'Шаги: в плане ~{s}, на деле в среднем {h}', fkT_downEx: 'Тренировки: в плане {ea} в неделю, на деле {eh}', fkT_up: 'Активность выше плана', fkT_savol: 'Как вы двигались на этой неделе?', fkQ_h: 'Данных о шагах нет — два вопроса.',
    fkQex: 'Сколько было тренировок', fkQst: 'Шагов в день в среднем', fkS1: 'меньше 3 тысяч', fkS2: '3–5 тысяч', fkS3: '5–7 тысяч', fkS4: '7–10 тысяч', fkS5: 'больше 10 тысяч', fkQsave: 'Сохранить', fkQok: 'Спасибо! Сравним через неделю.',
    fkOptA: 'Норма −{a} ккал', fkOptUp: 'Норма +{a} ккал', fkOptQ: '+{q} шагов в день', fkKeep: 'Пока оставить', fkOk: 'Понятно', fkNever: 'не будет достигнута',
    fkDnow: 'Если оставить как есть — цель {d}', fkDnowUp: 'Как есть — цель {d} (быстрее плана)', fkDa: 'С −{a} ккал — {d}', fkDup: 'С +{a} ккал — {d} (по плану)', fkDq: 'С +{q} шагов — {d} (по плану)',
    fkGaps: 'Дней без шагов или меньше 500: {n} (телефон, возможно, оставался дома) — не учитывали.', fkKeepN: 'Беременность, кормление грудью или до 18 лет — норму не снижаем.', fkFloorN: 'Норма на безопасном минимуме — только через активность.',
    fkOnA: 'Норма: {n} ккал', fkOnQ: 'Цель по шагам: {n}', fkDemo: 'Режим образца — не сохранено' });
  Object.assign(D.uz, { exToday: 'Bugun', exNow: 'Hozircha', exT_bosh: '{kun} {k} kkal, {b} tasi — {cats}', exT_bosh_p: '{kun} {k} kkal, {b} tasi — {cats}', exT_bosh_all: '{kun} {k} kkal — deyarli hammasi {cats}', exT_oqsil: 'Oqsil {p} g — sizga ~{pg} g kerak', exT_shakar: "Qo'shilgan shakar ~{g} g — chegara ~{lim} g", exT_yog: "{n}-kun ketma-ket yog'li ovqat (yog' — {sh} %)", exT_tola: "Kletchatka {fb} g — me'yor ~{fg} g",
    exWkT: "Eng ko'p kkal bergan toifalar · 7 kun", exWkPer: 'kuniga ~{k} kkal', exWkHi: "Kaloriyaning {sh} foizi — shirinlik, sneklar, shirin ichimlik va fastfuddan. Bu ko'p: 15 foizdan oshmagani ma'qul.", exWkOk: "Shirinlik, sneklar, shirin ichimlik va fastfud — kaloriyaning {sh} foizi.", exWkUnk: '{sh} foiz taomning toifasi aniqlanmadi.' });          // v120: ekstremal holatlar
  Object.assign(D.ru, { exToday: 'Сегодня', exNow: 'Пока', exT_bosh: '{kun} {k} ккал, из них {b} — {cats}', exT_bosh_p: '{kun} {k} ккал, из них {b} — {cats}', exT_bosh_all: '{kun} {k} ккал — почти всё {cats}', exT_oqsil: 'Белок {p} г — вам нужно ~{pg} г', exT_shakar: 'Добавленный сахар ~{g} г — предел ~{lim} г', exT_yog: 'Жирная еда {n}-й день подряд (жир — {sh} %)', exT_tola: 'Клетчатка {fb} г — норма ~{fg} г',
    exWkT: 'Больше всего калорий · 7 дней', exWkPer: '~{k} ккал в день', exWkHi: '{sh} % калорий — сладкое, снеки, сладкие напитки и фастфуд. Это много: лучше не больше 15 %.', exWkOk: 'Сладкое, снеки, сладкие напитки и фастфуд — {sh} % калорий.', exWkUnk: 'Для {sh} % еды категория не определена.' });
  Object.assign(D.uz, { ta_haftam: 'Hafta', ta_tarkib: "Oqsil, yog', uglevod", ta_yol: "Yo'lim", ta_r7: '7 kun', ta_r30: '30 kun', ta_q: 'sifat', ta_wk0: 'Shu hafta', ta_wk1: "O'tgan hafta", ta_okN: "{n}/{t} kun me'yorda", ta_swipe: 'Haftalar: surib oldingisini ko\'ring', ta_prev: 'Oldingi hafta', ta_next: 'Keyingi hafta',
    ta_fut: 'hali oldinda', ta_none: 'yozilmagan', ta_qp: 'kun tugamagan — ball keyin', ta_st_ok: "me'yorda", ta_st_lo: 'kam', ta_st_hi: "ko'p", ta_st_kam: 'juda kam', ta_st_part: "to'liq emas", ta_st_none: 'yozilmagan', ta_st_fut: 'oldinda',
    ta_s_new: 'Hafta endi boshlandi', ta_g0: "Tahlil uchun {t} kundan {n} kun to'liq yozildi", ta_g0H: "Kun to'liq hisoblanadi, agar o'sha kuni me'yorning kamida yarmi yozilgan bo'lsa. Bugungi kun ertaga qo'shiladi.", ta_gNext: "Keyingi: {x} — yana {n} kun to'liq yozing", ta_gx_oq: 'vazn bashorati', ta_gx_tl: "«Nega vazn tushmayapti?» tahlili", ta_s_ok: 'Barqaror hafta — shu ritmda!', ta_s_star: "Zo'r hafta: me'yor ham, sifat ham joyida", ta_s_lo: "Ba'zi kunlar rejadan kam — kechki ovqatni o'tkazmang", ta_s_kam: "Juda kam yeyilgan kunlar bor — tana yoqilg'i so'raydi", ta_s_hi: "{n} kun ko'proq — keyingi kunlar biroz yengilroq", ta_s_qdown: 'Kaloriya joyida, sifat pasaymoqda',
    ta_30h: 'Oxirgi 5 hafta', ta_okD: "kun me'yorda", ta_s30: "{l} kun yozildi — har kuni bitta katak", ta_s30stk: "{n} kun ketma-ket — zanjirni uzmang!", ta_calA: 'Odatlar kalendari: oxirgi 5 hafta', ta_lv0: 'yozilmagan', ta_lv1: 'yozilgan', ta_lv2: "me'yorda", ta_lv3: "me'yor + sifat",
    ta_mkH: "7 kun o'rtachasi", ta_mk_few: "Kamida 2 kun to'liq yozing", ta_m_p: 'Oqsil', ta_m_f: "Yog'", ta_m_c: 'Uglevod', ta_m_b: 'Kletchatka', ta_mst_ok: "me'yorda", ta_mst_kam: 'kam', ta_mst_kop: "ko'p",
    ta_rec_p: "Oqsil kuniga ~{n} g kam. Qo'shing: {x}", ta_rec_pg: "tvorog yoki tovuq go'shti", ta_rec_b: "Kletchatka kuniga ~{n} g kam. Qo'shing: {x}", ta_rec_bg: 'sabzavot salati yoki olma', ta_rec_f: "Yog' kuniga ~{n} g ko'p: qovurilgan o'rniga dimlama yoki qaynatma tanlang", ta_rec_c: "Uglevod kam — energiya uchun qo'shing: {x}", ta_rec_cg: "yorma bo'tqa", ta_rec_ok: 'Tarkib muvozanatli — shu tanlovlarni takrorlang',
    ta_w4: '4 hafta trendi', ta_wneed: "Trend uchun 2 haftada 4 marta tortiling", ta_stk: 'kun ketma-ket', ta_wsm: 'tortish', ta_bdgL: 'yutuqlar', ta_stkB: 'rekord {n}', ta_bdfix: "Keyingi {k} kun: kuniga −{p} kkal", ta_bdwalk: '~{m} daqiqa piyoda kifoya', ta_bdlow: "Kam yeyilgan kunlar bor — me'yorga yaqin yeying", ta_bdok: 'Hafta reja ichida',
    ta_story: 'Hafta xulosasi', ta_letter: 'Maktub', ta_best: 'Eng foydali taom', ta_heavy: "Eng og'ir taom",
    ta_infoT: 'Qanday o\'qiladi', ta_info1: "Halqa (kapsula) — kunlik kaloriya rejasining to'lishi. Shaftoli rangli yoy — rejadan ko'pi.", ta_info2: "Rang va shakl — ovqat sifati: doira 80+, kvadrat 50–79, uchburchak 50 dan kam. Tugamagan kun ball olmaydi.", ta_info3: "Me'yorda — reja ±10 %. Kam yeyilgan kun «tejam» hisoblanmaydi.", ta_info4: 'Katta raqam — haftaning sifat bali (to\'liq kunlar bo\'yicha).' });
  Object.assign(D.ru, { ta_haftam: 'Неделя', ta_tarkib: 'Белки, жиры, углеводы', ta_yol: 'Мой путь', ta_r7: '7 дней', ta_r30: '30 дней', ta_q: 'качество', ta_wk0: 'Эта неделя', ta_wk1: 'Прошлая неделя', ta_okN: '{n}/{t} дн. в норме', ta_swipe: 'Недели: смахните, чтобы увидеть прошлые', ta_prev: 'Прошлая неделя', ta_next: 'Следующая неделя',
    ta_fut: 'ещё впереди', ta_none: 'не записано', ta_qp: 'день не завершён — балл позже', ta_st_ok: 'в норме', ta_st_lo: 'мало', ta_st_hi: 'много', ta_st_kam: 'очень мало', ta_st_part: 'не полностью', ta_st_none: 'не записано', ta_st_fut: 'впереди',
    ta_s_new: 'Неделя только началась', ta_g0: 'Для анализа полностью записано {n} из {t} дн.', ta_g0H: 'День считается полным, если записано хотя бы полнормы. Сегодняшний день добавится завтра.', ta_gNext: 'Дальше: {x} — запишите полностью ещё {n} дн.', ta_gx_oq: 'прогноз веса', ta_gx_tl: 'разбор «Почему вес не снижается?»', ta_s_ok: 'Ровная неделя — держим ритм!', ta_s_star: 'Отличная неделя: и норма, и качество', ta_s_lo: 'Некоторые дни ниже плана — не пропускайте ужин', ta_s_kam: 'Были дни почти без еды — организму нужно топливо', ta_s_hi: '{n} дн. с перебором — следующие чуть легче', ta_s_qdown: 'Калории в норме, качество снижается',
    ta_30h: 'Последние 5 недель', ta_okD: 'дн. в норме', ta_s30: 'Записано {l} дн. — каждый день одна клетка', ta_s30stk: '{n} дн. подряд — не прерывайте цепочку!', ta_calA: 'Календарь привычек: последние 5 недель', ta_lv0: 'не записано', ta_lv1: 'записано', ta_lv2: 'в норме', ta_lv3: 'норма + качество',
    ta_mkH: 'среднее за 7 дней', ta_mk_few: 'Запишите хотя бы 2 дня полностью', ta_m_p: 'Белки', ta_m_f: 'Жиры', ta_m_c: 'Углеводы', ta_m_b: 'Клетчатка', ta_mst_ok: 'в норме', ta_mst_kam: 'мало', ta_mst_kop: 'много',
    ta_rec_p: 'Белка не хватает ~{n} г в день. Добавьте: {x}', ta_rec_pg: 'творог или курицу', ta_rec_b: 'Клетчатки не хватает ~{n} г в день. Добавьте: {x}', ta_rec_bg: 'овощной салат или яблоко', ta_rec_f: 'Жиров ~{n} г в день больше нормы: вместо жареного выбирайте тушёное или варёное', ta_rec_c: 'Углеводов мало — для энергии добавьте: {x}', ta_rec_cg: 'кашу', ta_rec_ok: 'Состав сбалансирован — повторяйте эти блюда',
    ta_w4: 'тренд за 4 недели', ta_wneed: 'Для тренда — 4 взвешивания за 2 недели', ta_stk: 'дн. подряд', ta_wsm: 'на весах', ta_bdgL: 'награды', ta_stkB: 'рекорд {n}', ta_bdfix: 'Следующие {k} дн.: по −{p} ккал', ta_bdwalk: 'хватит ~{m} мин пешком', ta_bdlow: 'Были дни недоедания — ешьте ближе к норме', ta_bdok: 'Неделя в рамках плана',
    ta_story: 'Итоги недели', ta_letter: 'Письмо', ta_best: 'Самое полезное', ta_heavy: 'Самое калорийное',
    ta_infoT: 'Как читать', ta_info1: 'Кольцо (капсула) — заполнение дневного плана калорий. Персиковая дуга — сверх плана.', ta_info2: 'Цвет и форма — качество питания: круг 80+, квадрат 50–79, треугольник ниже 50. Незавершённый день балл не получает.', ta_info3: 'В норме — план ±10 %. День, когда вы ели мало, не считается «экономией».', ta_info4: 'Большое число — балл качества недели (по полным дням).' });
  Object.assign(D.ru, { wrModeOne: "Одна карточка", wrModeWeek: "Вся неделя (одной картинкой)", wrShareTxt: "Итоги недели в KalkiFit 💪 kalki.uz/kalkifit", hwSavedOk: "Сохранено в галерею", hwSavedDl: "Изображение скачано (папка «Загрузки»)", hwSaveShare: "В открывшемся окне выберите «Сохранить в галерею» или «Файлы»", hwSaveIos: "В открывшемся окне выберите «Сохранить изображение»", hwLongPress: "Нажмите и удерживайте изображение, чтобы сохранить", hwSaveFail: "Не удалось сохранить. Отправьте через «Поделиться» или попробуйте снова.", hwShareFail: "Не удалось поделиться. Попробуйте снова." });
  Object.assign(D.uz, { qaLostT: "Qadam sanash to'xtadi", qaLostD: "Ilova yangilangan yoki qayta o'rnatilgan — «Jismoniy faollik» ruxsati o'chib qolgan. Ruxsatni qayta bering, qadamlaringiz yana sanaladi.", qaLostBtn: "Ruxsatni qayta berish", qaLostPill: "Ruxsat kerak", qaSetT: "Ruxsat sozlamada", qaSetD: "Telefon bu ruxsatni qayta so'ramayapti. Uni sozlamadan qo'lda bering:", qaSet1: "«Sozlamani ochish» ni bosing → «Ruxsatlar».", qaSet2: "«Jismoniy faollik» → «Ruxsat berish».", qaSet3: "KalkiFit'ga qayting — qadamlar o'zi qayta o'qiladi.", qaSetHc: "Qadam Health Connect orqali bo'lsa: Health Connect → Ilova ruxsatlari → KalkiFit → «Qadamlar».", qaSetBtn: "Sozlamani ochish", pushFixBtn: "Yoqish" });
  Object.assign(D.ru, { qaLostT: "Подсчёт шагов остановился", qaLostD: "Приложение обновили или переустановили — разрешение «Физическая активность» сбросилось. Верните разрешение, и шаги снова считаются.", qaLostBtn: "Вернуть разрешение", qaLostPill: "Нужно разрешение", qaSetT: "Разрешение в настройках", qaSetD: "Телефон больше не запрашивает это разрешение. Включите его вручную:", qaSet1: "Нажмите «Открыть настройки» → «Разрешения».", qaSet2: "«Физическая активность» → «Разрешить».", qaSet3: "Вернитесь в KalkiFit — шаги подтянутся сами.", qaSetHc: "Если шаги идут через Health Connect: Health Connect → Разрешения приложений → KalkiFit → «Шаги».", qaSetBtn: "Открыть настройки", pushFixBtn: "Включить" });
  Object.assign(D.uz, { xsBtn: "Soat skrinshotidan", xsBtnH: "Natija ekranidan o'qiladi", xsT: "Soat skrinshotidan", xsHint: "Soat ilovasidagi mashg'ulot natijasi skrinshotini tanlang (Huawei Health, Samsung Health, Apple Fitness…). Bir mashg'ulotning 3 tagacha ekrani bo'lishi mumkin: umumiy, puls, kkal.", xsPick: "Skrinshot tanlash", xsMore: "Yana skrinshot qo'shish", xsRead: "O'qish", xsRm: "Olib tashlash", xsN: "{n} / 3 skrinshot", xsBusy: "Skrinshot o'qilmoqda…", xsNote: "Skrinshot AI xizmatiga yuboriladi va saqlanmaydi.", xsNone: "Bu mashg'ulot natijasiga o'xshamaydi. Soat ilovasidagi mashg'ulot natijasi ekranini tanlang. Bu urinish limitdan hisoblanmadi.", xsErr: "Skrinshot o'qilmadi. Qayta urinib ko'ring yoki mashg'ulotni qo'lda kiriting.", xsManual: "Qo'lda kiritish",
    xcT: "Mashg'ulotni tekshiring", xcFrom: "{x}'dan", xcWalk: "Yurish", xcDur: "Davomiyligi (daq)", xcDate: "Sana", xcHr: "O'rtacha puls", xcHx: "Maks puls", xcKr: "Soatdagi kkal", xcKrL: "Soatdagi kkal (skrinshotda)", xcKt: "Kkal turi", xcKt_faol: "Faol", xcKt_umumiy: "Umumiy", xcKt_nom: "Noma'lum", xcKc: "Me'yorga qo'shiladigan kkal", xcPulsTag: "taxminiy (puls bo'yicha)",
    xcM_faol: "Faol kkal: soat ko'rsatgan {k} kkal to'liq olindi.", xcM_umumiy: "Soat jami {k} kkal ko'rsatdi − shu vaqtdagi tinch holat sarfi {r} = {n} kkal. Tinch holat kunlik me'yorda bor, ikki marta sanalmaydi.", xcM_puls: "Taxminiy (puls bo'yicha): o'rtacha puls {h}, {m} daq → jami {g} kkal − tinch holat {r} = {n} kkal.", xcM_met: "MET usuli: tur va davomiylik bo'yicha taxmin — {n} kkal.", xcM_qolda: "Qo'lda kiritilgan qiymat.",
    xcDup: "Bu mashg'ulot qo'shilgan ko'rinadi: {x}. Baribir qo'shish mumkin.", xcStp: "Soatdagi qadamlar kunlik qadamga qo'shimcha sanalmaydi — me'yorda ikki marta hisoblanmaydi.", xcGain: "Me'yorga +{n} kkal qo'shiladi", xkShotT: "Soat skrinshotidan olingan mashg'ulotlar", xkShotN: "Soat bergan kkaldan tinch holat sarfi ayiriladi (u kunlik me'yorda bor), keyin ehtiyot uchun uning bir qismi qo'shiladi." });
  Object.assign(D.ru, { xsBtn: "По скриншоту часов", xsBtnH: "Данные считываются с экрана результата", xsT: "По скриншоту часов", xsHint: "Выберите скриншот результата тренировки из приложения часов (Huawei Health, Samsung Health, Apple Fitness…). У одной тренировки может быть до 3 экранов: общий, пульс, ккал.", xsPick: "Выбрать скриншот", xsMore: "Добавить ещё скриншот", xsRead: "Считать", xsRm: "Убрать", xsN: "Скриншотов: {n} / 3", xsBusy: "Считываем скриншот…", xsNote: "Скриншот отправляется AI-сервису и не сохраняется.", xsNone: "Это не похоже на результат тренировки. Выберите экран результата тренировки из приложения часов. Эта попытка не засчитана в лимит.", xsErr: "Не удалось считать скриншот. Попробуйте ещё раз или введите тренировку вручную.", xsManual: "Ввести вручную",
    xcT: "Проверьте тренировку", xcFrom: "из {x}", xcWalk: "Ходьба", xcDur: "Длительность (мин)", xcDate: "Дата", xcHr: "Средний пульс", xcHx: "Макс. пульс", xcKr: "Ккал на часах", xcKrL: "Ккал на часах (на скриншоте)", xcKt: "Тип ккал", xcKt_faol: "Активные", xcKt_umumiy: "Общие", xcKt_nom: "Неизвестно", xcKc: "Ккал к норме", xcPulsTag: "примерно (по пульсу)",
    xcM_faol: "Активные ккал: {k} ккал с часов учтены полностью.", xcM_umumiy: "Часы показали всего {k} ккал − расход покоя за это время {r} = {n} ккал. Покой уже есть в дневной норме, дважды не считается.", xcM_puls: "Примерно (по пульсу): средний пульс {h}, {m} мин → всего {g} ккал − покой {r} = {n} ккал.", xcM_met: "Метод MET: оценка по типу и длительности — {n} ккал.", xcM_qolda: "Значение введено вручную.",
    xcDup: "Похоже, эта тренировка уже добавлена: {x}. Всё равно можно добавить.", xcStp: "Шаги с часов не добавляются к дневным шагам — в норме они не считаются дважды.", xcGain: "К норме добавится +{n} ккал", xkShotT: "Тренировки по скриншоту часов", xkShotN: "Из ккал часов вычитается расход покоя (он уже есть в дневной норме), затем для надёжности добавляется только часть." });
  Object.assign(D.uz, { hwReady: 'Hafta xulosasi tayyor', hwOpen: "Ko'rish", hwT: 'Hafta xulosasi', hwRange: '{a} – {b}', hwAvg: "O'rtacha: {x} kkal/kun", hwAvgG: 'maqsad {x}', hwNear: 'Maqsadga yaqin kunlar: {n} / 7', hwWater: "Suv: kuniga o'rtacha {x} ml", hwSteps: "Qadam: kuniga o'rtacha {x}", hwBest: 'Eng yaxshi kun: {d}', hwStreak: 'Ketma-ket yozilgan kunlar: {n}', hwTipT: 'Keyingi haftaga bitta maslahat',
    hwTip_log: "Har kuni kamida bitta ovqatni yozing — xulosa aniqroq bo'ladi.", hwTip_water: 'Har ovqatdan oldin bir stakan suv iching.', hwTip_steps: "Har kuni 15 daqiqa piyoda yuring — bu taxminan 1 500 qadam.", hwTip_over: 'Kechki ovqatni kichikroq likopchaga soling.', hwTip_protein: "Har ovqatga oqsil qo'shing: tuxum, tvorog, tovuq yoki dukkakli.", hwTip_keep: 'Shu tartibni yana bir hafta saqlang.',
    hwEmpty: "Bu hafta yozuv yo'q. Hechqisi yo'q — ertaga bitta ovqat yozing, keyingi yakshanba xulosa tayyor bo'ladi.", hwN: 'Haftalik xulosa', hwNH: 'Yakshanba 19:00 da hafta xulosasi', hwMsg: 'Hafta xulosasi tayyor' });
  Object.assign(D.ru, { hwReady: 'Итоги недели готовы', hwOpen: 'Смотреть', hwT: 'Итоги недели', hwRange: '{a} – {b}', hwAvg: 'В среднем: {x} ккал/день', hwAvgG: 'цель {x}', hwNear: 'Дней около цели: {n} / 7', hwWater: 'Вода: в среднем {x} мл в день', hwSteps: 'Шаги: в среднем {x} в день', hwBest: 'Лучший день: {d}', hwStreak: 'Дней подряд с записями: {n}', hwTipT: 'Один совет на следующую неделю',
    hwTip_log: 'Записывайте хотя бы одну еду в день — итоги будут точнее.', hwTip_water: 'Выпивайте стакан воды перед каждым приёмом пищи.', hwTip_steps: 'Гуляйте 15 минут каждый день — это примерно 1 500 шагов.', hwTip_over: 'Кладите ужин на тарелку поменьше.', hwTip_protein: 'Добавляйте белок к каждой еде: яйцо, творог, курицу или бобовые.', hwTip_keep: 'Сохраните этот порядок ещё на неделю.',
    hwEmpty: 'На этой неделе записей нет. Ничего страшного — запишите завтра одну еду, и в следующее воскресенье итоги будут готовы.', hwN: 'Итоги недели', hwNH: 'В воскресенье в 19:00 — итоги недели', hwMsg: 'Итоги вашей недели готовы' });
  Object.assign(D.uz, { tlUnit: 'ta mahsulot', tlRes: '~{k} kkal qoldirilgan', tlNo: "Hali yozilmagan", tlOpen: 'Ochish', tlLess: "Yig'ish", tlGrpOpen: "alohida yozuvlarni ko'rish", tlGrpTot: 'Jami: {q} · {k} kkal', tlGrpDel: "O'chirish",
    cmDays: 'Yozilgan kun', cmAvg: "O'rtacha, kkal", cmWt: 'Vazn', cmNear: "Me'yorda", cmLow: 'Kam', cmHigh: "Ko'p", cmPart: "To'liq emas",
    stcN: '{n} kun ketma-ket', stcN1: 'Birinchi kun yozildi', stcN1s: 'Bugun 1-kun. Ertaga ham yozing!', stc0: "Ketma-ket kunlar hali yo'q", stcRec: 'Rekordingiz — {n} kun. Davom eting!', stcBest: 'Rekord: {n} kun', stc0b: 'Rekord: {n} kun. Bugun yozing — ketma-ket kunlar qayta boshlanadi', stc0s: 'Bugun yozing — ketma-ket kunlar boshlanadi', stcWk: 'Oxirgi 7 kun: {n} kun yozilgan' });
  Object.assign(D.ru, { tlUnit: 'продуктов', tlRes: '~{k} ккал отложено', tlNo: 'Пока нет', tlOpen: 'Открыть', tlLess: 'Свернуть', tlGrpOpen: 'показать отдельные записи', tlGrpTot: 'Всего: {q} · {k} ккал', tlGrpDel: 'Удалить',
    cmDays: 'Записано дней', cmAvg: 'В среднем, ккал', cmWt: 'Вес', cmNear: 'В норме', cmLow: 'Мало', cmHigh: 'Много', cmPart: 'Не полностью',
    stcN: '{n} дн. подряд', stcN1: 'Первый день записан', stcN1s: 'Сегодня 1-й день. Запишите и завтра!', stc0: 'Дней подряд пока нет', stcRec: 'Ваш рекорд — {n} дн. Продолжайте!', stcBest: 'Рекорд: {n} дн.', stc0b: 'Рекорд: {n} дн. Запишите сегодня — отсчёт дней подряд начнётся заново', stc0s: 'Запишите сегодня — начнётся отсчёт дней подряд', stcWk: 'Последние 7 дней: записано {n}' });
  /* v67: «Yorliqdan qo'shish» / «Qo'lda kiritish» */
  /* v68: «Birinchi kun ishonchi» — noaniq miqdor, halqa holatlari, bo'sh holatlar, aniq matnlar */
  Object.assign(D.uz, { amb_tilim: '1 tilim', amb_chorak: 'Chorak', amb_yarim: 'Yarim', amb_butun: 'Butun', ambQ: 'Qancha edi?', ambNote: 'Hozircha taxminiy miqdor — qanchasini tanlang', aqShort: 'miqdor taxminiy',
    pfNone: 'Kiritilmagan', hkFew: 'Haftalik xulosa uchun hali yozuv yetarli emas', pfEmptyT: 'Hisobni sizga moslaymiz', pfEmptyH: "Yosh, bo'y va vazningizni kiriting", pfEmptyB: "Profilni to'ldirish", rgGoal: 'Kunlik maqsad', rgFirst: 'Birinchi ovqatni yozing', rgLeft: 'kkal qoldi', rgRest: 'Qoldi', kcGoalW: 'Maqsad', kcEat: "Iste'mol", kcOverL: 'Maqsaddan {n} yuqori', kcExpl: "Halqa kiritilgan ovqatlar bo'yicha hisoblanadi: maqsad − yeyilgan.", kcTmpH: "Hisob vaqtinchalik: namunaviy yosh, bo'y va vazn bilan. Profilni to'ldirsangiz, aniqlashadi.", rgOverA: 'Maqsaddan', rgOverC: 'kkal yuqori',
    vAriaE: 'Kunlik maqsad: {k} kkal. Birinchi ovqatni yozing', kcNote: "kiritilgan ovqatlar bo'yicha", kcTmp: 'Vaqtinchalik hisob', actAdd: "qo'shish", qLeftPh: 'Bugun yana {n} ta rasm', qLeftAi: "Bugun yana {n} ta AI so'rov", qLeftOv: 'Bugun yana {n} ta ovozli kiritish', qLeftS: 'Bugun yana {n} ta', qNoLeft: 'Bugungi limit tugadi',
    kcHisob: 'Kaloriya hisobi', tt_erkin: "Ovqat vaqtlariga ajratilmagan", txChip: "Hisobni sizga moslaymiz · Profilni to'ldirish", txP: 'Hisob vaqtinchalik' });
  Object.assign(D.ru, { amb_tilim: '1 ломтик', amb_chorak: 'Четверть', amb_yarim: 'Половина', amb_butun: 'Целиком', ambQ: 'Сколько было?', ambNote: 'Пока примерное количество — выберите, сколько', aqShort: 'количество примерно',
    pfNone: 'Не указано', hkFew: 'Для итогов недели пока мало записей', pfEmptyT: 'Подстроим расчёт под вас', pfEmptyH: 'Укажите возраст, рост и вес', pfEmptyB: 'Заполнить профиль', rgGoal: 'Цель на день', rgFirst: 'Запишите первую еду', rgLeft: 'ккал осталось', rgRest: 'Осталось', kcGoalW: 'Цель', kcEat: 'Съедено', kcOverL: 'Выше цели на {n}', kcExpl: 'Кольцо считается по записанной еде: цель − съедено.', kcTmpH: 'Расчёт временный: по примерным возрасту, росту и весу. Заполните профиль — станет точнее.', rgOverA: 'Выше цели на', rgOverC: 'ккал',
    vAriaE: 'Цель на день: {k} ккал. Запишите первую еду', kcNote: 'по записанной еде', kcTmp: 'Предварительный расчёт', actAdd: 'добавить', qLeftPh: 'Сегодня ещё {n} фото', qLeftAi: 'Сегодня ещё {n} AI-запросов', qLeftOv: 'Сегодня ещё {n} голосовых вводов', qLeftS: 'Сегодня ещё {n}', qNoLeft: 'Лимит на сегодня исчерпан',
    kcHisob: 'Расчёт калорий', tt_erkin: 'Без деления на приёмы пищи', txChip: 'Подстроим расчёт под вас · Заполнить профиль', txP: 'Расчёт предварительный' });
  Object.assign(D.uz, { pwChain: "Taxminiy — tarmoq rasmiy qiymat e'lon qilmagan. Menyudagi og'irlik va tarkib bo'yicha hisoblandi.", qApprox: 'taxminiy' });
  /* «Do'kon mahsulotlari» qatlami (assets/kalkifit-dokon.js) va ishonch darajasi (docs/dokon-qatlam.md) */
  Object.assign(D.uz, { dkT: "Do'kon mahsulotlari", dkLoad: "Do'kon mahsulotlari qidirilmoqda…", tmT: 'Restoranlar', dkLbl: 'yorliq', dkMl: 'ml',
    isT: 'Ishonch', is_tek: "Tekshirilgan — ma'lumotnoma jadvallari (USDA va boshqalar) bo'yicha", is_yor: "Yorliq — qadoqdagi ma'lumot (Open Food Facts), tekshirilmagan", is_jam: 'Jamoatchilik — foydalanuvchilar yorlig\'idan, bir necha marta tasdiqlangan', is_tax: 'Taxmin — tarkib va og\'irlik bo\'yicha hisob', is_ai: 'AI taxmini — kunlik hisobda «≈» belgisi bilan' });
  Object.assign(D.ru, { dkT: 'Товары из магазинов', dkLoad: 'Ищем товары из магазинов…', tmT: 'Рестораны', dkLbl: 'этикетка', dkMl: 'мл',
    isT: 'Надёжность', is_tek: 'Проверено — по справочным таблицам (USDA и др.)', is_yor: 'Этикетка — данные с упаковки (Open Food Facts), не проверены', is_jam: 'Сообщество — с этикеток пользователей, подтверждено несколько раз', is_tax: 'Оценка — расчёт по составу и весу', is_ai: 'Оценка AI — в дневнике со знаком «≈»' });
  Object.assign(D.ru, { pwChain: 'Примерно — сеть не публикует официальные значения. Рассчитано по весу и составу из меню.', qApprox: 'примерно' });
  Object.assign(D.uz, { lbT: "Yorliqdan qo'shish", lbManT: "Qo'lda kiritish", lbPickH: "Qadoqdagi «Ozuqaviy qiymat» jadvalini suratga oling: kkal, oqsil, yog' va uglevod raqamlari aniq ko'rinsin. Raqamlarni o'qiymiz — siz tekshirasiz. Rasm AI tahliliga yuboriladi va saqlanmaydi.",
    lbShot: "Yorliqni suratga olish", lbMan: "Qo'lda kiritaman", lbLeft: "Bugun yana {q} ta surat (taom rasmi bilan umumiy, {n} tadan).", lbBusy: "Yorliq o'qilyapti…",
    lbNone: "Yorliqdagi raqamlarni o'qib bo'lmadi. Jadvalni yaqinroq va tekis suratga oling yoki qo'lda kiriting.", lbAiOk: "Yorliqdan o'qildi — raqamlarni qadoq bilan solishtirib chiqing.",
    lbNamePh: 'masalan, qulupnayli yogurt 2,5%', lbBasis: 'Qiymatlar', lbB100: '100 g uchun', lbBp: '1 porsiya uchun', lbKcal: 'Kkal (100 g da)', lbP: 'Oqsil, g', lbF: "Yog', g", lbC: 'Uglevod, g',
    lbPack: "Qadoq og'irligi, g (ixtiyoriy)", lbWarn: "Raqamlar bir-biriga mos emas: oqsil×4 + yog'×9 + uglevod×4 ≈ {a} kkal, yozilgani {k} kkal. Yorliqni qayta tekshiring.",
    lbShare: "Boshqalarga ham yordam bering: mahsulot nomi va raqamlarini (rasmsiz, anonim) umumiy bazaga taklif qilish",
    bkT: 'Birinchi ovqatingizni yozing', bkH: "1 daqiqa yetadi — qaysi usul qulay?", bkCam: 'Rasmga olish', bkMic: 'Aytib berish', bkSrch: 'Qidirish', bkQ: 'Tez tanlov', bkLater: 'Keyinroq', bkOk: "Zo'r boshlanish! Bugun yana {k} kkal", bkOk0: "Zo'r boshlanish!", rlMeh: "Bugungi rasm limiti tugadi. Google bilan kirsangiz — kuniga 15 ta rasm, ma'lumotlaringiz ham bulutda saqlanadi.", rlAkk: "Bugungi rasm limiti tugadi, ertaga yangilanadi.", rlGoogle: 'Google bilan kirish', rlSearch: "Qidiruv orqali qo'shish", cheksiz: 'Cheksiz', qPart: '{b} tadan {a} tasi topildi', qAiFor: 'AI baholaydi: {x}', qNoneAi: 'AI bilan baholash', qNoneAiH: "Yozganingizni AI taxminiy baholaydi — yuborishdan oldin so'raymiz.", qNoneLbl: "Topilmadimi? Qadoq yorlig'ini suratga oling", qNoneLblH: "Raqamlarni o'qiymiz, siz tekshirasiz — taom «Mening taomlarim»ga tushadi.", qLblTip: "Maslahat: bir marta qo'shgan taomingiz keyingi safar qidiruvda birinchi chiqadi.",
    qLblLink: "Qadoqli mahsulot? Yorlig'idan qo'shing", ft_yorliq: "Yorliqdan qo'shish", ft_yorliqH: "Qadoqli mahsulot: yorliqni suratga oling yoki raqamlarni yozing", rcLbl: "Yorliqdan qo'shish" });
  Object.assign(D.ru, { lbT: 'Добавить по этикетке', lbManT: 'Ввести вручную', lbPickH: 'Сфотографируйте таблицу «Пищевая ценность» на упаковке: чтобы были чётко видны ккал, белки, жиры и углеводы. Цифры прочитаем мы — проверите вы. Фото отправляется на AI-анализ и не сохраняется.',
    lbShot: 'Сфотографировать этикетку', lbMan: 'Введу вручную', lbLeft: 'Сегодня ещё {q} фото (общий лимит с фото блюда, из {n}).', lbBusy: 'Читаем этикетку…',
    lbNone: 'Не удалось прочитать цифры на этикетке. Сфотографируйте таблицу ближе и ровнее или введите вручную.', lbAiOk: 'Прочитано с этикетки — сверьте цифры с упаковкой.',
    lbNamePh: 'например, йогурт клубничный 2,5%', lbBasis: 'Значения', lbB100: 'на 100 г', lbBp: 'на 1 порцию', lbKcal: 'Ккал (на 100 г)', lbP: 'Белки, г', lbF: 'Жиры, г', lbC: 'Углеводы, г',
    lbPack: 'Вес упаковки, г (по желанию)', lbWarn: 'Цифры не сходятся: белки×4 + жиры×9 + углеводы×4 ≈ {a} ккал, а указано {k} ккал. Проверьте этикетку ещё раз.',
    lbShare: 'Помочь другим: отправить название и цифры продукта (без фото, анонимно) в общую базу',
    bkT: 'Запишите первый приём пищи', bkH: 'Хватит минуты — выберите удобный способ', bkCam: 'Фото', bkMic: 'Голосом', bkSrch: 'Найти', bkQ: 'Быстрый выбор', bkLater: 'Позже', bkOk: 'Отличное начало! Сегодня ещё {k} ккал', bkOk0: 'Отличное начало!', rlMeh: 'Лимит фото на сегодня исчерпан. Войдите через Google — 15 фото в день, а данные будут храниться в облаке.', rlAkk: 'Лимит фото на сегодня исчерпан, завтра обновится.', rlGoogle: 'Войти через Google', rlSearch: 'Добавить через поиск', cheksiz: 'Без лимита', qPart: 'Найдено {a} из {b}', qAiFor: 'ИИ оценит: {x}', qNoneAi: 'Оценить с помощью ИИ', qNoneAiH: 'ИИ приблизительно оценит написанное — перед отправкой спросим.', qNoneLbl: 'Не нашли? Сфотографируйте этикетку', qNoneLblH: 'Цифры прочитаем мы, проверите вы — продукт попадёт в «Мои блюда».', qLblTip: 'Совет: добавленный один раз продукт в следующий раз будет первым в поиске.',
    qLblLink: 'Продукт в упаковке? Добавьте по этикетке', ft_yorliq: 'Добавить по этикетке', ft_yorliqH: 'Продукт в упаковке: сфотографируйте этикетку или введите цифры', rcLbl: 'Добавить по этикетке' });
  /* v69: «Imkoniyatlar» — 4 yo'l; qisqa jumlali izohlar (kesilgan «…» yo'q) */
  Object.assign(D.uz, { jbCardTW: "Qadam me'yoringizga qo'shilmayapti — ish turingizni tasdiqlang", khStepJob: "Qadam me'yoringizga allaqachon kiritilgan — ish turingizni tasdiqlang", khJobBtn: 'Ish turini tasdiqlash', exAddC: "Mashg'ulot qo'shish",
    gcT: "Ma'lumotingiz faqat shu telefonda", gcS: "Ilova o'chirilsa yoki telefon almashsa yo'qoladi — Google bilan 1 bosishda saqlang.", gcBtn: 'Saqlash', gcNo: 'Keyinroq',
    chK: 'Mening kosam', chOd: 'Odatdagilarga saqlash', chKd: 'Kechki ovqat tanlash', chHf: 'Hafta xulosasi tayyor', ftB_supp: 'Vitaminlar', ftB_afsona: 'Afsona yoki haqiqat', ftP_yozish: 'Ovqat yozish', ftPS_yozish: 'Matn, ovoz, rasm, yorliq', ftP_yeyman: 'Nima yeyman?', ftPS_yeyman: 'Uyda, kafeda', ftP_mening: 'Mening taomlarim', ftPS_mening: 'Odatdagi, idish', ftP_natija: 'Natijalarim', ftPS_natija: 'Hafta, rivojlanish',
    ftQ_yozish: 'Matn', ftQ_ovoz: 'Ovoz', ftQ_rasm: 'Rasm', ftQ_yorliq: 'Yorliq', ft_yozish: 'Matn bilan yozish', ft_yozishH: 'Nima yeganingizni yozing', ft_yeymizH: 'Uyda, kafeda yoki buyurtma', ft_menyuH: 'Kafe menyusidan mos taom', ft_rasmH: 'Taom rasmdan aniqlanadi', ft_ovozH: "Ayting — ro'yxat tuziladi", ft_idishlarH: 'Kosa va tarelkangiz bilan aniqroq', ft_yesamH: "Yeyishdan oldin ta'sirini ko'ring", ft_odatdagiH: "Bir bosishda qo'shish", ft_retseptH: "Retseptning yengilroq varianti", ft_suppH: 'Nima kerak, nima shart emas', ft_haftaH: 'Hafta xulosasi qisqa hikoyada' });
  Object.assign(D.ru, { jbCardTW: 'Шаги не учтены в норме — укажите вид работы', khStepJob: 'Шаги учтены в норме — укажите вид работы', khJobBtn: 'Указать вид работы', exAddC: 'Добавить тренировку',
    gcT: 'Ваши данные только на этом телефоне', gcS: 'Если удалить приложение или сменить телефон, они пропадут — сохраните одним нажатием через Google.', gcBtn: 'Сохранить', gcNo: 'Позже',
    chK: 'Моя коса', chOd: 'Сохранить в привычные', chKd: 'Выбрать ужин', chHf: 'Итоги недели готовы', ftB_supp: 'Витамины', ftB_afsona: 'Миф или правда', ftP_yozish: 'Записать еду', ftPS_yozish: 'Текст, голос, фото, этикетка', ftP_yeyman: 'Что съесть?', ftPS_yeyman: 'Дома, в кафе', ftP_mening: 'Мои блюда', ftPS_mening: 'Привычное, посуда', ftP_natija: 'Мои результаты', ftPS_natija: 'Неделя, прогресс',
    ftQ_yozish: 'Текст', ftQ_ovoz: 'Голос', ftQ_rasm: 'Фото', ftQ_yorliq: 'Этикетка', ft_yozish: 'Записать текстом', ft_yozishH: 'Напишите, что вы съели', ft_yeymizH: 'Дома, в кафе или заказ', ft_menyuH: 'Блюдо из меню кафе', ft_rasmH: 'Блюдо определится по фото', ft_ovozH: 'Скажите — список составится', ft_idishlarH: 'Своя посуда — точнее расчёт', ft_yesamH: 'Посмотрите итог до того, как съесть', ft_odatdagiH: 'Частое — в одно нажатие', ft_retseptH: 'Более лёгкий вариант рецепта', ft_suppH: 'Что нужно, что нет', ft_haftaH: 'Итоги недели короткой историей' });
  var LM = {          // v51: yagona me'yor modeli — ish turi (Android), qadam krediti, adaptiv me'yor, (i) tushuntirish
    uz: { jobQ: 'Ishingiz qanday?', jobH: "Yurishni ilova o'zi sanaydi — bu yerda faqat ish turini tanlang.", job_sit: "O'tirib ishlayman", job_sitH: 'Ofis, uy, haydovchi', job_stand: 'Tik turib / yurib ishlayman', job_standH: "Sotuvchi, oshpaz, o'qituvchi", job_heavy: "Og'ir jismoniy mehnat", job_heavyH: "Qurilish, dala, yuk tashish", jobRow: 'Ish turi',
      jbCardT: "Qadamni ilova o'zi sanaydi — me'yoringizni aniqroq hisoblaylik", jbCardB: 'Hisoblash', jbOld: "Hozirgi me'yor", jbNew: "Yangi me'yor", jbNewS: "+ qadam: bugun +{c} kkal", jbOk: 'Tasdiqlash', jbDone: "Me'yor yangilandi: qadam endi ikki marta hisoblanmaydi",
      adT: "Kuzatuvlarga ko'ra kunlik sarfingiz ~{x} kkal. Me'yorni {n} kkal ga yangilaymizmi?", adYes: 'Ha', adNo: 'Hozir emas', adOn: "Me'yor yangilandi", pfCorr: 'Shaxsiy tuzatish {c} kkal', pfCorrOff: 'Standart hisobga qaytish', pfCorrDone: 'Standart hisobga qaytildi',
      xRest: 'Tinch holatda sarf', xLifeJ: 'Kundalik hayot · {j}', xLifeA: 'Kundalik hayot va faollik', xStepX: "Ortiqcha qadam ({s} qadam, bazangiz {b})", xCorrL: 'Shaxsiy tuzatish', xGoalL: 'Ozish uchun', xGoalG: 'Vazn olish uchun', xFloorA: 'Pastki chegaragacha', xLimitR: "Kunlik me'yor",
      xCredJob: "Qadam: faqat bugun haqiqatda qilingani, bazangizdan ({b}) ortig'i qo'shiladi — ehtiyot uchun 0,7 bilan, kuniga ko'pi bilan 500 kkal.", xCredOff: "Faollik darajangiz yurishni o'z ichiga oladi — qadam alohida qo'shilmaydi.", xCredAsk: "Qadam hozircha qo'shilmaydi: faollik darajangiz yurishni o'z ichiga oladi. Ish turini tanlasangiz, ortiqcha qadam qo'shiladi.", xNoCred: "Qadam me'yorga qo'shilmaydi (faollik darajangiz ichida)." },
    ru: { jobQ: 'Какая у вас работа?', jobH: 'Шаги приложение считает само — здесь выберите только тип работы.', job_sit: 'Сидячая работа', job_sitH: 'Офис, дом, водитель', job_stand: 'Стоя / на ногах', job_standH: 'Продавец, повар, учитель', job_heavy: 'Тяжёлый физический труд', job_heavyH: 'Стройка, поле, погрузка', jobRow: 'Тип работы',
      jbCardT: 'Шаги приложение считает само — давайте уточним вашу норму', jbCardB: 'Рассчитать', jbOld: 'Текущая норма', jbNew: 'Новая норма', jbNewS: '+ шаги: сегодня +{c} ккал', jbOk: 'Подтвердить', jbDone: 'Норма обновлена: шаги больше не считаются дважды',
      adT: 'По наблюдениям ваш дневной расход ~{x} ккал. Обновить норму до {n} ккал?', adYes: 'Да', adNo: 'Не сейчас', adOn: 'Норма обновлена', pfCorr: 'Личная поправка {c} ккал', pfCorrOff: 'Вернуть стандартный расчёт', pfCorrDone: 'Возвращён стандартный расчёт',
      xRest: 'Расход в покое', xLifeJ: 'Повседневная жизнь · {j}', xLifeA: 'Повседневная жизнь и активность', xStepX: 'Шаги сверх базы ({s} шагов, ваша база {b})', xCorrL: 'Личная поправка', xGoalL: 'Для похудения', xGoalG: 'Для набора', xFloorA: 'До нижней границы', xLimitR: 'Дневная норма',
      xCredJob: 'Шаги: учитываются только реально пройденные сегодня сверх вашей базы ({b}) — с осторожным коэффициентом 0,7, не больше 500 ккал в день.', xCredOff: 'Ваш уровень активности уже включает ходьбу — шаги отдельно не добавляются.', xCredAsk: 'Пока шаги не добавляются: ваш уровень активности включает ходьбу. Выберите тип работы — и шаги сверх базы будут учитываться.', xNoCred: 'Шаги не добавляются к норме (уже в уровне активности).' }
  };
  var LK = {          // v52: veb → ilova / bosh ekran, akkaunt kartalari (bir martalik, yopsa 14 kun)
    uz: { wcIlT: "Ilovani o'rnating — qadam avtomatik, eslatmalar", wcIlS: "Android ilovasida qadamni telefon o'zi sanaydi va eslatmalar keladi.", wcIlB: "O'rnatish", wcEkT: "Bosh ekranga qo'shing", wcEkS: "KalkiFit ilova kabi bir bosishda ochiladi.", wcEkB: "Qanday?", wcLater: 'Keyinroq',
      wcEkSh: "Bosh ekranga qo'shish", wcEk1: "Pastdagi «Ulashish» tugmasini bosing (kvadrat va yuqoriga strelka).", wcEk2: "«Bosh ekranga qo'shish» → «Qo'shish»ni bosing.", wcEkN: "Bosh ekrandagi ilova ma'lumotni alohida saqlaydi. Avval nusxalang — ilovani ochganda «Ko'chirish»ni bosasiz.", wcEkCp: "Ma'lumotlarimni nusxalash", wcEkOk: 'Tushunarli',
      vHeard: 'Siz aytdingiz:', vEditTx: 'Matnni tuzatish',
      ftG_bilim: 'Bilim', ft_afsona: 'Afsona yoki haqiqat?', ft_afsonaH: "1 daqiqalik o'yin: ozish haqidagi afsonalarni toping",
      akCT: "Ma'lumotlaringiz yo'qolmasin — Google bilan saqlang", akCS: "Telefon almashsa yoki brauzer tozalansa ham yozuvlaringiz qoladi.", akCB: 'Saqlash' },
    ru: { wcIlT: 'Установите приложение — шаги сами, напоминания', wcIlS: 'В приложении для Android шаги считает телефон и приходят напоминания.', wcIlB: 'Установить', wcEkT: 'Добавьте на главный экран', wcEkS: 'KalkiFit будет открываться в одно касание, как приложение.', wcEkB: 'Как?', wcLater: 'Позже',
      wcEkSh: 'Добавить на главный экран', wcEk1: 'Нажмите «Поделиться» внизу (квадрат со стрелкой вверх).', wcEk2: 'Выберите «На экран «Домой»» → «Добавить».', wcEkN: 'Приложение на главном экране хранит данные отдельно. Сначала скопируйте их — в приложении нажмёте «Перенести».', wcEkCp: 'Скопировать мои данные', wcEkOk: 'Понятно',
      vHeard: 'Вы сказали:', vEditTx: 'Исправить текст',
      ftG_bilim: 'Знания', ft_afsona: 'Миф или правда?', ft_afsonaH: 'Игра на минуту: найдите мифы о похудении',
      akCT: 'Чтобы данные не потерялись — сохраните через Google', akCS: 'Записи останутся, даже если смените телефон или очистите браузер.', akCB: 'Сохранить' }
  };
  var LX = {          // v55: mashg'ulot, qo'lda qadam (iPhone/veb), kunlik balans
    uz: { exT: "Mashg'ulot", exAdd: "+ Qo'shish", exQ: "Qanday mashg'ulot?", exDur: 'Qancha vaqt?', exLv: "Qanchalik og'ir?", lv0: 'Yengil', lv1: "O'rtacha", lv2: "Og'ir", exMin: '{n} daq', exMinA: '{n} daqiqa',
      exStepN: "Bu mashg'ulotdagi qadamlar ham sanalgan — kaloriya ikki marta qo'shilmaydi.",
      exHeavy: "Ishingiz og'ir jismoniy — ish vaqtidagi mehnat me'yoringizda bor. Faqat ishdan tashqari ishni qo'shing.", exSave: "Qo'shish", exUpd: 'Saqlash', exDel: "O'chirish", exDone: "Mashg'ulot qo'shildi", exGone: "Mashg'ulot o'chirildi", exNone: "Hali yozilmagan",
      ex_yugurish: 'Yugurish', ex_zal: 'Zal (kuch)', ex_velosiped: 'Velosiped', ex_futbol: 'Futbol', ex_suzish: 'Suzish', ex_uyda: 'Uyda mashq', ex_raqs: 'Raqs', ex_yoga: "Yoga, cho'zilish", ex_kurash: 'Kurash, boks', ex_voleybol: 'Voleybol, basketbol', ex_ogir: "Og'ir jismoniy ish", ex_boshqa: 'Boshqa',
      exS_yugurish: 'Yugurish', exS_zal: 'Zal', exS_velosiped: 'Velosiped', exS_futbol: 'Futbol', exS_suzish: 'Suzish', exS_uyda: 'Uyda', exS_raqs: 'Raqs', exS_yoga: 'Yoga', exS_kurash: 'Boks', exS_voleybol: 'Voleybol', exS_ogir: "Og'ir ish", exS_boshqa: 'Boshqa',
      stIn: "+ Qo'lda kiritish", stInT: 'Qadamni kiritish', stInH: "iPhone: «Salomatlik» (Health) ilovasi → «Qadamlar» bo'limidagi kunlik sonni yozing.", stInL: 'Qadam soni', stD0: 'Bugun', stD1: 'Kecha', stInSave: 'Saqlash', stNone: 'Bugun qadam kiritilmadi', stInDone: 'Qadam saqlandi', aeL: "Soatingiz bor bo'lsa — «Активная энергия», kkal (ixtiyoriy)", aeH: "Salomatlik → Faollik → «Активная энергия». Kiritsangiz, qadam va mashg'ulot o'rniga shu hisoblanadi.",
      khAe: 'Soat · aktiv {a}', khAeS: "kundalik harakatdan ({b}) ortig'i × 0,7; qadam va mashg'ulot shu ichida", khDev: "Soatingiz ma'lumoti bo'yicha", khDevS: "soat sarfi {d} kkal — hisobdan 10%+ kam, kamini oldik",
      hcEon: "⌚ Soatingiz bormi? Sarfini ulash", hcEok: "Soat ulandi: kun oxirida hisob bilan solishtiriladi", hcEno: 'Ruxsat berilmadi', hcEold: 'Buning uchun ilovani yangilang (1.0.7)', hcEis: "⌚ Soat ulangan: kun oxirida sarfi solishtiriladi",
      xAeX: 'Soat: aktiv energiya {a} − kundalik {b}, × 0,7', xDevX: "Soatingiz ma'lumoti bo'yicha (sarf {d})", kcAe: "soat bo'yicha",
      lmT: "Kunlik me'yoringiz yangilandi: {a} → {b} kkal", lmH: "Hisobni ehtiyotkorroq qildik: o'tirib ishlaydiganlar va juda ko'p qadamli kunlar uchun qo'shimcha biroz kamaydi. Maqsad — bilmasdan vazn olmaslik.", lmOk: 'Tushunarli',
      jobHw: "Qadamni o'zingiz kiritasiz — bu yerda faqat ish turini tanlang. Qadam kiritmagan kunlar yurish qo'shilmaydi.",
      blEat: 'yedingiz', blSpend: 'sarfladingiz', blBal: 'balans', blLose: 'Bugun ozish tomonda — reja: {p} kkal', blOver: 'Bugun ortiqcha: +{b} kkal', blGain: 'Bugun vazn olish tomonda — reja: +{p} kkal', blUnder: 'Bugun kamroq: {b} kkal', blKeep: 'Bugun muvozanatda — reja: 0',
      
      blNote: "Hisob taxminiy. Tinch holat va kundalik hayot — kunlik to'liq qiymat, qadam va mashg'ulot — hozirgacha kiritilgani.", blK70: "Sarf to'liq ko'rsatiladi, yeyish limitiga uning 70% i qo'shiladi — ehtiyot uchun.", 
      hkEx: "Mashg'ulot: {n} kun, {m} daqiqa · ~{k} kkal sarf",
      stEmptyW: 'Qadamni kiriting',
      kcHisob: 'Hisob', kcOpenA: 'Hisobni ochish', kcInfoA: 'Qanday hisoblangan?',
      exTurL: 'Tur', exDurL: 'Davomiyligi', exMinus: '5 daqiqa kamroq', exPlus: '5 daqiqa ko\'proq', lvD0: 'Bemalol gaplasha olasiz', lvD1: "Nafas tezlashadi, gaplashsa bo'ladi", lvD2: 'Gaplashish qiyin, terlaysiz', exBurnT: 'Yoqasiz', exMoreT: "Qo'shimcha yeyish",
      vL1: 'kkal yana', vL2: 'yeyishingiz mumkin', vO1: 'kkal ortiqcha', vO2: 'yedingiz', kcAte: 'Yeyildi', kcStep: 'Yurganingiz uchun', kcEx: "Mashg'ulot uchun", kcMove: 'Harakat uchun', 
      khT: '{k} kkal qanday chiqdi?', khTo: '{k} kkal ortiqcha — qanday chiqdi?', khSub: 'Bugun uchun hisob', khNorm: "Kunlik me'yoringiz", khNormGoal: 'maqsad: {g}', srcMoreL: "Batafsil: porsiyalar va variantlar (saytda)", obImpT: "Ma'lumotlaringiz kalkulyatordan olindi — tekshiring", obImpEdit: "O'zgartirish", obImpPart: "Kalkulyatordagi ma'lumotlaringiz olindi — qolganini to'ldiring", obUsed: "Hisobim bor — ma'lumotni tiklash", obUsedH: "Ma'lumotlaringizni qanday qaytaramiz?", obUsedAcc: 'Google yoki email bilan kirish', obUsedAccS: "Hisobingizga kirsangiz, ma'lumotlar qaytadi", obUsedCode: 'Tiklash kodi bilan', obUsedCodeS: 'KF-… bilan boshlanadigan kod', obUsedNo: 'Yo\'q, men yangiman', gN_keep: 'Vaznni saqlash', gN_slow: 'Sekin ozish', gN_lose: 'Ozish', gN_gain: 'Vazn olish',
      khGoalL: "{G} maqsadingiz — {k} kkal (saqlash me'yoridan {d} kkal kam). Bugun {r} kkal qoldi.", khGoalK: 'Vaznni saqlash maqsadingiz — {k} kkal. Shu raqamdan oshmasangiz — vazningiz saqlanadi. Bugun {r} kkal qoldi.',
      khGoalG: "Vazn olish maqsadingiz — {k} kkal (saqlash me'yoridan {d} kkal ko'p). Bugun yana {r} kkal yeyish mumkin.", khGoalO: '{G} maqsadingiz — {k} kkal. Bugun {r} kkal ortiq.',
      khStep: 'Qadam · {n}', khStepS: "yurganingiz uchun qo'shildi", khStep0: "bugun hali yo'q", khStepIn: "odatiy yurish me'yor ichida", khOff: "me'yorga qo'shilmadi", khEx: "Mashg'ulot", khExS: "{m} daqiqa — qo'shildi", khEx0: "bugun hali yo'q",
      khAte: 'Yedingiz', khAteS: '{n} ta ovqat', khAte0: 'hali hech narsa', khRem: 'Yana yeyishingiz mumkin', khOver: 'Ortiqcha yedingiz',
      khOverN: "Hech gap yo'q — ertaga odatdagidek davom eting.", khHow: "Me'yor qanday hisoblangan?",
      exMore0: "Me'yorga qo'shilishi uchun ish turini tanlang", exWhy: "Hisob taxminiy — ehtiyot uchun yoqilgan kaloriyaning bir qismigina qo'shiladi.", exWhyA: 'Nega shuncha?', exEmpty: 'Futbol, zal, yugurish…', exMinW: 'daqiqa', exTodayT: "Bugungi mashg'ulotlar",
      m4P: 'oqsil', m4F: "yog'", m4C: 'uglevod', tplSaveR: 'Odatdagilarga saqlash',
      
      
      xExX: "Mashg'ulot ({n} daq, 70%)", xCredQm: "Bugun qadam kiritilmadi — kundalik hayot ish turi bo'yicha, yurish qo'shilmagan." },
    ru: { exT: 'Тренировка', exAdd: '+ Добавить', exQ: 'Какая тренировка?', exDur: 'Сколько времени?', exLv: 'Насколько тяжело?', lv0: 'Легко', lv1: 'Средне', lv2: 'Тяжело', exMin: '{n} мин', exMinA: '{n} минут',
      exStepN: 'Шаги на этой тренировке тоже посчитаны — калории не добавятся дважды.',
      exHeavy: 'У вас тяжёлая физическая работа — труд в рабочее время уже в норме. Добавляйте только то, что вне работы.', exSave: 'Добавить', exUpd: 'Сохранить', exDel: 'Удалить', exDone: 'Тренировка добавлена', exGone: 'Тренировка удалена', exNone: 'Пока нет',
      ex_yugurish: 'Бег', ex_zal: 'Зал (силовая)', ex_velosiped: 'Велосипед', ex_futbol: 'Футбол', ex_suzish: 'Плавание', ex_uyda: 'Тренировка дома', ex_raqs: 'Танцы', ex_yoga: 'Йога, растяжка', ex_kurash: 'Борьба, бокс', ex_voleybol: 'Волейбол, баскетбол', ex_ogir: 'Тяжёлая физическая работа', ex_boshqa: 'Другое',
      exS_yugurish: 'Бег', exS_zal: 'Зал', exS_velosiped: 'Велосипед', exS_futbol: 'Футбол', exS_suzish: 'Плавание', exS_uyda: 'Дома', exS_raqs: 'Танцы', exS_yoga: 'Йога', exS_kurash: 'Бокс', exS_voleybol: 'Волейбол', exS_ogir: 'Тяжёлый труд', exS_boshqa: 'Другое',
      stIn: '+ Ввести вручную', stInT: 'Ввести шаги', stInH: 'iPhone: приложение «Здоровье» (Health) → «Шаги» — впишите число за день.', stInL: 'Количество шагов', stD0: 'Сегодня', stD1: 'Вчера', stInSave: 'Сохранить', stNone: 'Сегодня шаги не введены', stInDone: 'Шаги сохранены', aeL: 'Есть часы — «Активная энергия», ккал (необязательно)', aeH: 'Здоровье → Активность → «Активная энергия». Если введёте — считаем по ней вместо шагов и тренировок.',
      khAe: 'Часы · активная {a}', khAeS: 'сверх обычного движения ({b}) × 0,7; шаги и тренировки уже внутри', khDev: 'По данным ваших часов', khDevS: 'расход по часам {d} ккал — на 10%+ меньше расчёта, берём меньшее',
      hcEon: '⌚ Есть часы? Подключить расход', hcEok: 'Часы подключены: вечером сверим с расчётом', hcEno: 'Доступ не дан', hcEold: 'Для этого обновите приложение (1.0.7)', hcEis: '⌚ Часы подключены: вечером сверяем расход',
      xAeX: 'Часы: активная энергия {a} − обычная {b}, × 0,7', xDevX: 'По данным часов (расход {d})', kcAe: 'по часам',
      lmT: 'Дневная норма обновилась: {a} → {b} ккал', lmH: 'Расчёт стал осторожнее: для сидячей работы и для дней с очень большим числом шагов прибавка чуть меньше. Цель — не набирать вес незаметно.', lmOk: 'Понятно',
      jobHw: 'Шаги вы вводите сами — здесь выберите только тип работы. В дни без шагов ходьба не добавляется.',
      blEat: 'съели', blSpend: 'потратили', blBal: 'баланс', blLose: 'Сегодня вы в минусе — план: {p} ккал', blOver: 'Сегодня с избытком: +{b} ккал', blGain: 'Сегодня в плюсе для набора — план: +{p} ккал', blUnder: 'Сегодня меньше: {b} ккал', blKeep: 'Сегодня баланс — план: 0',
      
      blNote: 'Расчёт примерный. Покой и повседневная жизнь — за полный день, шаги и тренировки — внесённые на сейчас.', blK70: 'Расход показан полностью, а к лимиту еды добавляется 70% — для осторожности.', 
      hkEx: 'Тренировки: {n} дн., {m} мин · ~{k} ккал расхода',
      stEmptyW: 'Введите шаги',
      kcHisob: 'Расчёт', kcOpenA: 'Открыть расчёт', kcInfoA: 'Как это рассчитано?',
      exTurL: 'Тип', exDurL: 'Длительность', exMinus: 'На 5 минут меньше', exPlus: 'На 5 минут больше', lvD0: 'Можно свободно разговаривать', lvD1: 'Дыхание учащается, поговорить можно', lvD2: 'Говорить трудно, вспотеете', exBurnT: 'Сожжёте', exMoreT: 'Можно съесть ещё',
      vL1: 'ккал ещё', vL2: 'можно съесть', vO1: 'ккал сверх', vO2: 'нормы', kcAte: 'Съедено', kcStep: 'За ходьбу', kcEx: 'За тренировку', kcMove: 'За движение', 
      khT: 'Откуда {k} ккал?', khTo: 'Откуда {k} ккал сверх нормы?', khSub: 'Расчёт на сегодня', khNorm: 'Ваша дневная норма', khNormGoal: 'цель: {g}', srcMoreL: 'Подробнее: порции и варианты на сайте', obImpT: 'Данные взяты из калькулятора — проверьте', obImpEdit: 'Изменить', obImpPart: 'Данные из калькулятора взяты — заполните остальное', obUsed: 'У меня есть аккаунт — восстановить данные', obUsedH: 'Как вернуть ваши данные?', obUsedAcc: 'Войти через Google или email', obUsedAccS: 'Войдите в аккаунт — данные вернутся', obUsedCode: 'По коду восстановления', obUsedCodeS: 'Код, начинающийся с KF-…', obUsedNo: 'Нет, я впервые', gN_keep: 'Поддержание веса', gN_slow: 'Медленное похудение', gN_lose: 'Похудение', gN_gain: 'Набор веса',
      khGoalL: 'Цель «{G}» — {k} ккал (на {d} ккал меньше нормы поддержания). Сегодня осталось {r} ккал.', khGoalK: 'Цель «Поддержание веса» — {k} ккал. Если не превышать это число — вес сохранится. Сегодня осталось {r} ккал.',
      khGoalG: 'Цель «Набор веса» — {k} ккал (на {d} ккал больше нормы поддержания). Сегодня можно съесть ещё {r} ккал.', khGoalO: 'Цель «{G}» — {k} ккал. Сегодня на {r} ккал больше.',
      khStep: 'Шаги · {n}', khStepS: 'добавлено за ходьбу', khStep0: 'сегодня пока нет', khStepIn: 'обычная ходьба уже в норме', khOff: 'не добавлено к норме', khEx: 'Тренировка', khExS: '{m} мин — добавлено', khEx0: 'сегодня пока нет',
      khAte: 'Съели', khAteS: 'приёмов пищи: {n}', khAte0: 'пока ничего', khRem: 'Можно ещё съесть', khOver: 'Съедено сверх нормы',
      khOverN: 'Ничего страшного — завтра продолжайте как обычно.', khHow: 'Как рассчитана норма?',
      exMore0: 'Чтобы добавить к норме, выберите тип работы', exWhy: 'Расчёт примерный — для надёжности добавляется только часть сожжённых калорий.', exWhyA: 'Почему столько?', exEmpty: 'Футбол, зал, бег…', exMinW: 'минут', exTodayT: 'Тренировки за сегодня',
      m4P: 'белок', m4F: 'жиры', m4C: 'углеводы', tplSaveR: 'Сохранить в привычные',
      
      
      xExX: 'Тренировка ({n} мин, 70%)', xCredQm: 'Сегодня шаги не введены — повседневная жизнь по типу работы, ходьба не добавлена.' }
  };
  ['uz', 'ru'].forEach(function (l) { var x = LM[l]; for (var k in x) if (D[l][k] == null) D[l][k] = x[k]; x = LK[l]; for (k in x) if (D[l][k] == null) D[l][k] = x[k]; x = LX[l]; for (k in x) if (D[l][k] == null) D[l][k] = x[k]; }); /* eslint-disable-line block-scoped-var -- asos v122: funksiya doirasidagi var ataylab blokdan tashqarida */
  var TT = {          // v48: «Mening tartibim» + «Oqsil maqsadi» matnlari (ЎЗ — translit); «halol» so'zi yo'q
    uz: { ttQ: "Qachon ko'proq yeysiz?", ttSub: "Shunga qarab kaloriyangizni nonushta, tushlik va kechki ovqatga bo'lib beramiz.", tt_std: "Kun bo'yi teng", tt_kech: "Kechqurun ko'proq", tt_nobf: 'Nonushta qilmayman', tt_erkin: "Farqi yo'q — bo'lmasin",
      ttL_b: 'nonushta', ttL_l: 'tushlik', ttL_d: 'kechki', ttL_s: 'tamaddi', ttCardT: "Kechqurun ko'proq yeysizmi?", ttCardS: "Kaloriyani shunga moslab bo'lib beramiz",
      ttSave: 'Saqlash', ttHint: "Raqamlar — sizning kunlik {k} kkal me'yoringizdan", ttRow: 'Kun tartibi', ft_tartib: 'Kun tartibi', ft_tartibH: "Kaloriyani ovqatlarga bo'lish",
      mlD_b: 'nonushtaga', mlD_l: 'tushlikka', mlD_d: 'kechki ovqatga', mlD_s: 'tamaddiga', mlA_b: 'nonushta', mlA_l: 'tushlik', mlA_d: 'kechki ovqat', mlA_s: 'tamaddi',
      ttS_l: 'Tushlik', ttS_d: 'Kechki', mbOf: '{e} / {b} kkal', mbLeft: 'Sizga {k} kkal qoldirilgan', mbNow: 'hozir', mbNote: "{x}dan tejalgan {k} kkal {m} o'tdi", mbTook: '+{k} kkal {m}dan olindi', mbAnd: ' va ',
      prDone2: 'Oqsil maqsadi bajarildi ✓', prTipD: "Yana ~{p} g oqsil: {x}", prTipD0: 'Yana ~{p} g oqsil', xFatLow: "Bugun yog' kaloriyaning 20% idan kam — biroz yong'oq, yog' yoki baliq qo'shing.",
      prT: 'Oqsil', prTip: '{m} ~{p} g qoldi — masalan, {g} g {f}.', prTip0: '{m} ~{p} g qoldi.', prTipE: 'Bugun yana ~{p} g — masalan, {g} g {f}.', prTipE0: 'Bugun yana ~{p} g.', prDone: 'Bugungi oqsil maqsadiga yetdingiz ✓',
      prFat: "yog' · 20%+ ✓", prFatLow: "yog' · 20% dan kam — biroz qo'shing", prFat0: "yog'", prCarb: 'uglevod · erkin',
      pgRow: 'Oqsil maqsadi', pgAuto: 'avtomatik', pgT: 'Oqsil maqsadi', pgH: "Oqsil to'q tutadi va ozishda mushakni saqlaydi. Ozish va vazn olishda 1,6 g/kg, saqlashda 1,2 g/kg.", pgAutoV: 'Avtomatik: {g} g ({k} g/kg × {w} kg)', pgReset: 'Avtomatik',
      pfHi: 'Xush kelibsiz 👋', pfEditName: "Ismni o'zgartirish", pfYou: 'Profilingiz', pfAddName: 'Ismingizni yozing', pfGoalT: 'Maqsad: {g} kg gacha', pfNow: 'Hozir {w} kg', pfGoalAdd: "Maqsad vaznini qo'shing", pfSexM: 'Erkak', pfSexF: 'Ayol', pfSexL: 'jins', pfAgeL: 'yosh', pfHL: "bo'y, sm", pfWL: 'vazn, kg', pfNormS: "Kunlik me'yoringiz · {g}", pfDay: 'kun', pfGrpFood: 'Ovqatlanish', pfYmNone: "Yo'q", pfYmN: '{n} ta',
      gS_keep: 'saqlash', gS_slow: 'sekin ozish', gS_lose: 'ozish', gS_gain: 'vazn olish',
      hkProt: 'Bu hafta {n} kun oqsil maqsadiga yetdingiz', nyStMeal: '{m} {k} kkal va {p} g oqsil qoldi', nyStMealK: '{m} {k} kkal qoldi' },
    ru: { ttQ: 'Когда вы едите больше?', ttSub: 'Так мы разделим ваши калории на завтрак, обед и ужин.', tt_std: 'Ровно весь день', tt_kech: 'Вечером больше', tt_nobf: 'Не завтракаю', tt_erkin: 'Без разницы — не делить',
      ttL_b: 'завтрак', ttL_l: 'обед', ttL_d: 'ужин', ttL_s: 'перекус', ttCardT: 'Вечером едите больше?', ttCardS: 'Разделим калории под ваш режим',
      ttSave: 'Сохранить', ttHint: 'Цифры — от вашей дневной нормы {k} ккал', ttRow: 'Режим питания', ft_tartib: 'Режим питания', ft_tartibH: 'Деление калорий по приёмам пищи',
      mlD_b: 'на завтрак', mlD_l: 'на обед', mlD_d: 'на ужин', mlD_s: 'на перекус', mlA_b: 'завтрака', mlA_l: 'обеда', mlA_d: 'ужина', mlA_s: 'перекуса',
      ttS_l: 'Обед', ttS_d: 'Ужин', mbOf: '{e} / {b} ккал', mbLeft: 'Вам оставлено {k} ккал', mbNow: 'сейчас', mbNote: '{k} ккал, сэкономленные с {x}, перешли {m}', mbTook: '+{k} ккал взяли из {m}', mbAnd: ' и ',
      prDone2: 'Цель по белку выполнена ✓', prTipD: 'Ещё ~{p} г белка: {x}', prTipD0: 'Ещё ~{p} г белка', xFatLow: 'Сегодня жиров меньше 20% калорий — добавьте немного орехов, масла или рыбы.',
      prT: 'Белок', prTip: '{m} осталось ~{p} г — например, {g} г: {f}.', prTip0: '{m} осталось ~{p} г.', prTipE: 'Сегодня ещё ~{p} г — например, {g} г: {f}.', prTipE0: 'Сегодня ещё ~{p} г.', prDone: 'Цель по белку на сегодня выполнена ✓',
      prFat: 'жиры · 20%+ ✓', prFatLow: 'жиры · меньше 20% — добавьте немного', prFat0: 'жиры', prCarb: 'углеводы · свободно',
      pgRow: 'Цель по белку', pgAuto: 'авто', pgT: 'Цель по белку', pgH: 'Белок дольше насыщает и сохраняет мышцы при похудении. Для похудения и набора — 1,6 г/кг, для поддержания — 1,2 г/кг.', pgAutoV: 'Авто: {g} г ({k} г/кг × {w} кг)', pgReset: 'Авто',
      pfHi: 'Привет 👋', pfEditName: 'Изменить имя', pfYou: 'Ваш профиль', pfAddName: 'Напишите имя', pfGoalT: 'Цель: до {g} кг', pfNow: 'Сейчас {w} кг', pfGoalAdd: 'Добавьте целевой вес', pfSexM: 'Муж.', pfSexF: 'Жен.', pfSexL: 'пол', pfAgeL: 'возраст', pfHL: 'рост, см', pfWL: 'вес, кг', pfNormS: 'Ваша дневная норма · {g}', pfDay: 'день', pfGrpFood: 'Питание', pfYmNone: 'Нет', pfYmN: '{n}',
      gS_keep: 'поддержание', gS_slow: 'медленное похудение', gS_lose: 'похудение', gS_gain: 'набор веса',
      hkProt: 'На этой неделе вы {n} дн. добрали норму белка', nyStMeal: '{m} осталось {k} ккал и {p} г белка', nyStMealK: '{m} осталось {k} ккал' }
  };
  ['uz', 'ru'].forEach(function (l) { var x = TT[l]; for (var k in x) if (D[l][k] == null) D[l][k] = x[k]; });
  if (window.KalkiPlato) ['uz', 'ru'].forEach(function (l) { var x = KalkiPlato.TX[l]; for (var k in x) if (D[l][k] == null) D[l][k] = x[k]; });          // «Nega sekin ozyapman?» matnlari — modulda
  var LEFT_KEYS = /^(aiLeft|qLeftPh|qLeftAi|qLeftS|lbLeft|ovLeft)$/;          // v74: «Cheksiz AI» akkaunti — server qoldi = 9999 qaytaradi; «Bugun yana N ta» o'rniga «Cheksiz»
  Object.assign(D.uz, { lolaName: 'Lola', lolaRole: 'maslahatchingiz', lolaTyping: '{n} yozyapti…', lolaAvL: 'Maslahatchi qiyofasi', lolaIsmL: 'Ismi', lolaIsmS: 'Saqlash', lolaSetT: 'Maslahatchingiz', lolaSetH: 'Qiyofa va ismni tanlang — hamma joyda shunday ko\'rinadi', lolaOk: 'Saqlandi', lolaE_len: 'Ism 2–16 harfdan iborat bo\'lsin', lolaE_chr: 'Faqat harflar, bo\'shliq va chiziqcha', lolaE_bad: 'Boshqa ism tanlang', inT4: 'Maslahatchingizni tanlang', lolaAnsL: 'Javob', lolaQx: 'Hozir emas', lolaA_full_yes: "Ha, to'qman", lolaA_full_mid: "O'rtacha", lolaA_full_no: 'Ochman', lolaA_mood_good: 'Yaxshi', lolaA_mood_ok: "O'rtacha", lolaA_mood_bad: 'Unchalik emas' });
  Object.assign(D.ru, { lolaName: 'Лола', lolaRole: 'ваш советник', lolaTyping: '{n} печатает…', lolaAvL: 'Образ советника', lolaIsmL: 'Имя', lolaIsmS: 'Сохранить', lolaSetT: 'Ваш советник', lolaSetH: 'Выберите образ и имя — так советник будет выглядеть везде', lolaOk: 'Сохранено', lolaE_len: 'Имя — от 2 до 16 букв', lolaE_chr: 'Только буквы, пробел и дефис', lolaE_bad: 'Выберите другое имя', inT4: 'Выберите своего советника', lolaAnsL: 'Ответ', lolaQx: 'Не сейчас', lolaA_full_yes: 'Да, сыт(а)', lolaA_full_mid: 'Так себе', lolaA_full_no: 'Голоден(на)', lolaA_mood_good: 'Хорошо', lolaA_mood_ok: 'Нормально', lolaA_mood_bad: 'Не очень' });
  Object.assign(D.uz, { sqW_hi: 'Yaxshi', sqW_mid: "O'rtacha", sqW_lo: 'Yaxshilash mumkin', sqW_off: 'Ovqat yozing', fbW_lo: 'Kam', fbW_mid: "O'rtacha", fbW_hi: 'Yetarli', sqUp: "Oshirish uchun: har ovqatda oqsil bo'lsin, sabzavot yoki meva qo'shing va kunni kamida 3 ta ovqatga bo'ling.", mkTick: "Chiziqdagi kulrang belgi — kunlik me'yor. Rangli chiziq unga yetsa, me'yor bajarildi.", sqLbl: 'Ovqat sifati', sqT: 'Ovqat sifati', sqA: 'Ovqat sifati: {b} / 100', sqWhat: "Kaloriya — qancha yeganingiz, sifat — nima bilan to'ldirganingiz. Bal oqsil, yog', kletchatka, kaloriya rejasi va ovqat vaqtlaridan yig'iladi. U tarozidagi vaznni emas, tarkibni baholaydi.", sqToday: 'Bugun', sqSoFar: "Kun hali tugamagan — bal o'zgaradi.", sqWeek: "Haftalik o'rtacha: {b}", sq_p: "Oqsil (maqsaddan oshishi jarima emas)", sq_f: "Yog' (115 % gacha — to'liq ball)", sq_fb: 'Kletchatka', sq_kcal: 'Kaloriya rejasi (±10 % — to\'liq ball)', sq_mun: 'Ovqat vaqtlari (3 ta va undan ko\'p — to\'liq)', sqOff: "ma'lumot yetarli emas — hisobga olinmadi", sqHow: "Formula: oqsil 30 + yog' 20 + kletchatka 20 + kaloriya 20 + muntazamlik 10 = 100.", tlSqT: 'Kaloriya va sifat — 4 hafta', tlSqH: "Ustun — kaloriya rejasiga mos kunlar ulushi, nuqta — ovqatlanish sifati bali.", tlSqK: 'Kaloriya', tlSqQ: 'Sifat', tlSqDown: "Kaloriya joyida, lekin sifat tushyapti — endi gap tarkibda.", tlSqUp: "Sifat o'syapti — tarkib yaxshilanmoqda.", tlSqSame: "Sifat o'zgarmagan.", tlSqW: '−{n} hafta', tlSqNow: 'shu hafta', tlSwT: 'Hafta xulosasi', tlPtT: "Sizning ma'lumotingiz bo'yicha", fxAnd: ' va ' });
  Object.assign(D.ru, { sqW_hi: 'Хорошо', sqW_mid: 'Средне', sqW_lo: 'Можно лучше', sqW_off: 'Запишите еду', fbW_lo: 'Мало', fbW_mid: 'Средне', fbW_hi: 'Достаточно', sqUp: 'Как поднять: добавляйте белок в каждый приём пищи, овощи или фрукты и ешьте хотя бы 3 раза в день.', mkTick: 'Серая отметка на полосе — дневная норма. Когда цветная полоса дойдёт до неё, норма выполнена.', sqLbl: 'Качество еды', sqT: 'Качество еды', sqA: 'Качество еды: {b} / 100', sqWhat: 'Калории — сколько вы съели, качество — чем вы их набрали. Балл складывается из белка, жира, клетчатки, плана калорий и регулярности еды. Он оценивает состав, а не вес на весах.', sqToday: 'Сегодня', sqSoFar: 'День ещё не закончился — балл изменится.', sqWeek: 'В среднем за неделю: {b}', sq_p: 'Белок (превышение цели — не штраф)', sq_f: 'Жир (до 115 % — полный балл)', sq_fb: 'Клетчатка', sq_kcal: 'План калорий (±10 % — полный балл)', sq_mun: 'Приёмы пищи (3 и больше — полный балл)', sqOff: 'мало данных — не учтено', sqHow: 'Формула: белок 30 + жир 20 + клетчатка 20 + калории 20 + регулярность 10 = 100.', tlSqT: 'Калории и качество — 4 недели', tlSqH: 'Столбец — доля дней в плане калорий, точка — балл качества питания.', tlSqK: 'Калории', tlSqQ: 'Качество', tlSqDown: 'Калории в норме, но качество падает — теперь дело в составе.', tlSqUp: 'Качество растёт — состав улучшается.', tlSqSame: 'Качество без изменений.', tlSqW: '−{n} нед.', tlSqNow: 'эта нед.', tlSwT: 'Итог недели', tlPtT: 'По вашим данным', fxAnd: ' и ' });
  Object.assign(D.uz, { fbUp: "Oshirish uchun: har ovqatga sabzavot qo'shing, oq non o'rniga to'liq donli non, tamaddiga meva yoki yong'oq tanlang.", fbN: 'Kletchatka', fbT: 'Kletchatka (tola)', fbWhat: "Kletchatka — o'simlik mahsulotlaridagi hazm bo'lmaydigan tola: sabzavot, meva, yorma, dukkakli va to'liq donli nonda bo'ladi. U ichak ishini yaxshilaydi, uzoqroq to'q tutadi va qondagi shakarning keskin ko'tarilishini sekinlashtiradi.", fbToday: 'Bugun', fbGoalL: "Kunlik me'yor (har 1000 kkal uchun 14 g, kamida 25 g)", fbUnk: "{n} ta taomda kletchatka ma'lumoti yo'q — yig'indi taxminiy (≈).", fbIdeas: 'Kletchatkaga boy: {x}', fbPw: 'Kletchatka: {v} g', fbPwU: "Kletchatka: ma'lumot yo'q", fbDs: 'Kletchatka {v} / {g} g', fbWk: "Kletchatka: kuniga o'rtacha {v} / {g} g", fbSrc: "Manba: USDA va yorliqlar; retseptli taomlarda — masalliqlardan hisob. Ma'lumoti yo'q taomlar 0 deb olinmaydi.", xTef: "Termik effekt: ovqatni hazm qilishga ham energiya ketadi — u kunlik me'yor formulasida allaqachon hisobga olingan. Bugungi {p} g oqsilni hazm qilishga qo'shimcha taxminan +{b} kkal energiya ketadi. Bu bonus «Qoldi» raqamiga qo'shilmaydi.", prHi: "Oqsil yetarli: {pk} g/kg. Odatda 2,5 g/kg dan ko'pi shart emas — suv ichishni unutmang.", mkPHi: "Bugungi oqsil {pk} g/kg — bu juda ko'p emas, xavf ham emas, lekin 2,5 g/kg dan ortig'i odatda foyda bermaydi." });
  Object.assign(D.ru, { fbUp: 'Как поднять: добавляйте овощи к каждому приёму пищи, берите цельнозерновой хлеб вместо белого, на перекус — фрукты или орехи.', fbN: 'Клетчатка', fbT: 'Клетчатка (пищевые волокна)', fbWhat: 'Клетчатка — неперевариваемые волокна растительной пищи: овощей, фруктов, круп, бобовых и цельнозернового хлеба. Она помогает работе кишечника, дольше держит сытость и смягчает резкий подъём сахара в крови.', fbToday: 'Сегодня', fbGoalL: 'Дневная норма (14 г на каждые 1000 ккал, не меньше 25 г)', fbUnk: 'Для {n} блюд нет данных о клетчатке — сумма приблизительная (≈).', fbIdeas: 'Много клетчатки: {x}', fbPw: 'Клетчатка: {v} г', fbPwU: 'Клетчатка: нет данных', fbDs: 'Клетчатка {v} / {g} г', fbWk: 'Клетчатка: в среднем {v} / {g} г в день', fbSrc: 'Источник: USDA и этикетки; для блюд по рецепту — расчёт по ингредиентам. Блюда без данных не считаются нулём.', xTef: 'Термический эффект: на переваривание еды тоже уходит энергия — это уже учтено в формуле дневной нормы. Из-за сегодняшних {p} г белка дополнительно тратится примерно +{b} ккал. Этот бонус не прибавляется к «Осталось».', prHi: 'Белка достаточно: {pk} г/кг. Обычно больше 2,5 г/кг не нужно — не забывайте пить воду.', mkPHi: 'Сегодня белка {pk} г/кг — это не опасно, но больше 2,5 г/кг обычно пользы не добавляет.' });
  Object.assign(D.uz, {"mkSt_kam": "kam", "mkSt_jar": "kun davom etmoqda", "mkSt_deyarli": "deyarli", "mkSt_bajarildi": "bajarildi", "mkSt_oshdi": "ko'p", "mkSt_norma": "me'yorda", "mkTop": "Bugun bergan taomlar", "mkEx": "Masalan: {x}.", "mkNone": "Hali ovqat yozilmagan.", "mkHow": "Makro maqsadlari qanday hisoblanadi", "mkTip_p_joyida": "Oqsil maqsadi bajarildi — to'qlik uzoqroq saqlanadi.", "mkTip_p_oshdi": "Oqsil maqsaddan ko'p — bu odatda muammo emas, lekin kaloriyani ham kuzating.", "mkTip_f_kam": "Yog' hali kam — bu yaxshi; kun oxirigacha qolganlari o'zi to'ladi.", "mkTip_f_joyida": "Yog' me'yorida — shu tartib.", "mkTip_f_oshdi": "Keyingi ovqatda yog'sizroq tanlang: tovuq, baliq yoki sabzavot.", "mkTip_c_kam": "Uglevod hali kam — kun davomida non, yorma yoki meva bilan to'ladi.", "mkTip_c_joyida": "Uglevod me'yorida — yaxshi.", "mkTip_c_oshdi": "Uglevod ko'p: nonni yarim bo'lakka qisqartirish — eng oson qadam.", "kxT": "Kun xulosasi", "kxOk": "Yaxshi tomoni", "kxOff": "E'tibor bering", "kxNx": "Ertaga", "tlT": "Nega vazn tushmayapti?", "tlSub": "Oxirgi 14 kun, faqat to'liq yozilgan kunlar (bugun kirmaydi).", "tlNeed": "Tahlil uchun yana {n} kun to'liq yozing", "tlNeedH": "Kamida 4 ta to'liq kun kerak — shunda raqamlar ishonchli bo'ladi.", "tlMain": "Bu davrning asosiy sababi", "tlNoMain": "Katta og'ish topilmadi — tartib yaxshi.", "tlF_top": "Eng ko'p kaloriya bergan taomlar", "tlF_yog": "Yog'ning asosiy manbalari", "tlF_kechki": "Kechki ovqat ulushi", "tlF_damolish": "Ish va dam olish kunlari", "tlF_oqsil": "Oqsil maqsadi bajarilgan kunlar", "tlF_ichimlik": "Ichimliklardan kaloriya (kuniga)", "tlF_yozilmagan": "Yozilmagan kunlar", "tlTip_top": "{f} — eng katta ulush. Porsiyasini biroz kichraytirish eng tez natija beradi.", "tlTip_yog": "Yog' ulushi 45 % dan yuqori — tepadagi taomlardan birini haftada 1–2 marta yengilrog'iga almashtiring.", "tlTip_yogOk": "Yog' ulushi me'yorga yaqin.", "tlTip_kechki": "Kunning 40 % dan ko'pi kechki ovqatda — tushlikni to'yimliroq qilsangiz, kechqurun kamroq ochiqasiz.", "tlTip_kechkiOk": "Kechki ovqat ulushi me'yorida.", "tlTip_dam": "Dam olish kunlari ko'proq — shanba-yakshanba uchun bitta oddiy qoida (masalan, shirinlik bir marta) yetadi.", "tlTip_damOk": "Ish va dam olish kunlari farqi kichik — yaxshi.", "tlTip_oqsil": "Oqsil maqsadi kam kunlarda bajarildi — nonushtaga tuxum yoki qatiq qo'shish oson yo'l.", "tlTip_oqsilOk": "Oqsil maqsadi ko'p kunlarda bajarilgan.", "tlTip_ich": "Ichimliklar sezilarli kaloriya beryapti — shakarli ichimlikni suv yoki shakarsiz choyga almashtiring.", "tlTip_ichOk": "Ichimliklardan kaloriya kam.", "tlTip_yoz": "Bir necha kun yozilmagan yoki chala — hisob aniq bo'lishi uchun har kuni hech bo'lmasa asosiy ovqatlarni yozing.", "tlTip_yozOk": "Kunlar deyarli to'liq yozilgan.", "tlIsh": "Ish kunlari", "tlDam": "Dam olish kunlari", "tlW": "Vazn: kutilgan va haqiqiy", "tlWexp": "Kutilgan (yozilganlardan)", "tlWact": "Haqiqiy (trend)", "tlWok": "Kutilgan va haqiqiy deyarli bir xil — hisob to'g'ri ishlayapti.", "tlWless": "Haqiqiy natija kutilgandan sekinroq. Ko'pincha sabab — suv va tuz (vazn kunlar orasida 1–2 kg o'zgaradi) yoki yozilmagan ovqat.", "tlWmore": "Haqiqiy natija kutilgandan tezroq — ko'pincha suv yo'qotish hisobiga; keyingi haftalarda tenglashadi.", "tlWmore2": "Vazn tahlili batafsil", "tlCardMain": "Asosiy sabab: {x}", "tlCardOk": "Katta og'ish yo'q — batafsil ko'ring", "tlReady": "Tahlilingiz tayyor", "tlOpen2": "Ko'rish", "mslSetT": "Maslahatchi", "mslSetH": "Ovqat qo'shilgandan keyin bitta qisqa maslahat: oqsil, yog', uglevod va kaloriya bo'yicha. Kuniga ko'pi bilan 2 ta.", "mslM_hazil": "Hazil bilan", "mslM_jiddiy": "Jiddiy", "mslM_off": "O'chirilgan", "ft_tahlil": "Nega vazn tushmayapti?", "ft_tahlilH": "Asosiy sabab va maslahatlar"});          // Maslahatchi, makro paneli, kun xulosasi, Tahlil
  Object.assign(D.ru, {"mkSt_kam": "мало", "mkSt_jar": "день идёт", "mkSt_deyarli": "почти", "mkSt_bajarildi": "выполнено", "mkSt_oshdi": "много", "mkSt_norma": "в норме", "mkTop": "Сегодня дали", "mkEx": "Например: {x}.", "mkNone": "Еда ещё не записана.", "mkHow": "Как считаются цели по макросам", "mkTip_p_joyida": "Цель по белку выполнена — сытость держится дольше.", "mkTip_p_oshdi": "Белка больше цели — обычно это не проблема, но следите и за калориями.", "mkTip_f_kam": "Жиров пока мало — это хорошо; до конца дня остальное доберётся само.", "mkTip_f_joyida": "Жиры в норме — так держать.", "mkTip_f_oshdi": "В следующий приём пищи выберите понежирнее: курица, рыба или овощи.", "mkTip_c_kam": "Углеводов пока мало — в течение дня доберутся хлебом, кашей или фруктами.", "mkTip_c_joyida": "Углеводы в норме — хорошо.", "mkTip_c_oshdi": "Углеводов много: половина куска хлеба — самый простой шаг.", "kxT": "Итог дня", "kxOk": "Получилось", "kxOff": "Обратите внимание", "kxNx": "Завтра", "tlT": "Почему вес не снижается?", "tlSub": "Последние 14 дней, только полностью записанные (сегодня не учитывается).", "tlNeed": "Для анализа запишите полностью ещё {n} дн.", "tlNeedH": "Нужно минимум 4 полных дня — тогда цифры надёжны.", "tlMain": "Главная причина этого периода", "tlNoMain": "Больших отклонений нет — режим хороший.", "tlF_top": "Блюда, давшие больше всего калорий", "tlF_yog": "Главные источники жиров", "tlF_kechki": "Доля ужина", "tlF_damolish": "Будни и выходные", "tlF_oqsil": "Дни с выполненной целью по белку", "tlF_ichimlik": "Калории из напитков (в день)", "tlF_yozilmagan": "Незаписанные дни", "tlTip_top": "{f} — самая большая доля. Чуть меньшая порция даст самый быстрый результат.", "tlTip_yog": "Доля жиров выше 45 % — замените одно из блюд выше на более лёгкое 1–2 раза в неделю.", "tlTip_yogOk": "Доля жиров близка к норме.", "tlTip_kechki": "Больше 40 % дня — на ужин. Если обед сделать сытнее, вечером будет меньше голода.", "tlTip_kechkiOk": "Доля ужина в норме.", "tlTip_dam": "В выходные больше — на субботу и воскресенье хватит одного простого правила (например, сладкое один раз).", "tlTip_damOk": "Разница будней и выходных небольшая — хорошо.", "tlTip_oqsil": "Цель по белку выполнялась редко — добавить к завтраку яйцо или катык проще всего.", "tlTip_oqsilOk": "Цель по белку выполнялась в большинстве дней.", "tlTip_ich": "Напитки дают заметные калории — замените сладкие напитки водой или чаем без сахара.", "tlTip_ichOk": "Калорий из напитков мало.", "tlTip_yoz": "Несколько дней не записаны или записаны не полностью — для точного счёта записывайте хотя бы основные приёмы пищи.", "tlTip_yozOk": "Дни записаны почти полностью.", "tlIsh": "Будни", "tlDam": "Выходные", "tlW": "Вес: ожидаемый и фактический", "tlWexp": "Ожидаемый (по записям)", "tlWact": "Фактический (тренд)", "tlWok": "Ожидаемый и фактический почти совпадают — счёт работает верно.", "tlWless": "Фактический результат медленнее ожидаемого. Чаще всего причина — вода и соль (вес колеблется на 1–2 кг между днями) или незаписанная еда.", "tlWmore": "Фактический результат быстрее ожидаемого — чаще за счёт потери воды; в следующие недели выровняется.", "tlWmore2": "Подробный анализ веса", "tlCardMain": "Главная причина: {x}", "tlCardOk": "Больших отклонений нет — посмотрите подробнее", "tlReady": "Ваш анализ готов", "tlOpen2": "Смотреть", "mslSetT": "Советник", "mslSetH": "После добавления еды — один короткий совет по макросам и калориям. Не больше 2 в день.", "mslM_hazil": "С юмором", "mslM_jiddiy": "Серьёзно", "mslM_off": "Выключен", "ft_tahlil": "Почему вес не снижается?", "ft_tahlilH": "Главная причина и советы"});
  Object.assign(D.uz, { lolaCfgT: 'Maslahatchini sozlash', lolaCfgH: "Qiyofa, ism va uslub — Profilda", lolaChg: "Maslahatchini o'zgartirish", hintTea: "Choy, sharbat va sho'rva ham suvga o'zi qo'shiladi", hintYana: "Hamma imkoniyat pastdagi «Yana» bo'limida", tdLinkT: 'Bugungi ovqatlar', tdLinkH: "Bugun ekranida ko'rish va tahrirlash" });          // v123
  Object.assign(D.ru, { lolaCfgT: 'Настроить советника', lolaCfgH: 'Образ, имя и стиль — в профиле', lolaChg: 'Сменить советника', hintTea: 'Чай, сок и суп тоже сами добавляются к воде', hintYana: 'Все возможности — в разделе «Ещё» внизу', tdLinkT: 'Еда за сегодня', tdLinkH: 'Смотреть и править на экране «Сегодня»' });
  Object.assign(D.uz, {"navHist": "Tahlil", "histT": "Tahlil", "navAdvice": "Maslahat", "navMore": "Yana", "navAddL": "Qo'shish", "avT": "Profil", "advT": "Maslahat", "moreT": "Yana", "moreSub": "Hamma imkoniyat bir joyda — bosing va oching", "advOff": "Maslahatchi o'chirilgan", "advOffH": "Yoqsangiz, ovqatlaringizga qarab maslahat beraman", "advWait": "Yana {n} ta ovqat kiriting — maslahat beraman", "advWaitH": "Hozircha ma'lumot kam: maslahat kamida 2 ta ovqatdan keyin chiqadi", "advDay1": "Birinchi kun — maslahatlar ertadan", "advOk": "Hozircha hammasi joyida", "advOkL": "Kaloriya {k} / {l} · oqsil {p} %", "advBase": "Hisobga olindi: {n} ta ovqat · {k} kkal", "advMore": "Batafsil", "advMkT": "Oqsil, yog', uglevod: nima ko'p, nima kam", "advSetT": "Maslahatchi uslubi", "advT2": "Bugungi maslahat", "advXT": "Kun xulosasi", "advXE": "Kun xulosasi kechqurun (21:00 dan) yoki «Kun yakuni»ni bosganingizda chiqadi", "mrG_yoz": "Ovqat yozish", "mrG_har": "Kunlik ko'rsatkichlar", "mrG_yey": "Ovqat va retseptlar", "mrG_nat": "Natija va ulashish", "mrG_boshq": "Boshqalar", "mr_qadam": "Qadamlar", "mr_qadamH": "Bugungi qadamni yozing", "mr_mashq": "Mashg'ulot", "mr_mashqH": "Qo'lda qo'shing", "mr_soat": "Soat skrinshotidan mashg'ulot", "mr_soatH": "Soat ilovasi rasmidan daqiqa va kkal o'qiladi", "mr_suv": "Suv", "mr_suvH": "Bugungi suvni belgilang", "mr_vazn": "Vazn", "mr_waznH": "Yangi vaznni yozing", "mr_vaznH": "Yangi vaznni yozing", "mr_eslat": "Eslatmalar", "mr_eslatH": "Ovqat vaqtida eslatib turaman", "mr_yang": "Yangiliklar", "mr_yangH": "Ilovada nima yangi", "mr_prof": "Profil va sozlamalar", "mr_profH": "Ma'lumotlaringiz, til, mavzu, zaxira", "adP_qid": "Qidirish", "adP_qidH": "Nomini yozing yoki ayting", "adP_ras": "Rasmga olish", "adP_rasH": "Taomni suratga oling — o'zi aniqlaydi", "adP_sht": "Shtrix-kod", "adP_shtH": "Qadoqdagi kodni skanerlang", "adP_kech": "Odatdagi ovqatlarim", "adP_kechH": "Odatiy taomlaringizni bir bosishda qo'shing"});
  Object.assign(D.ru, {"navHist": "Анализ", "histT": "Анализ", "navAdvice": "Совет", "navMore": "Ещё", "navAddL": "Добавить", "avT": "Профиль", "advT": "Совет", "moreT": "Ещё", "moreSub": "Все возможности в одном месте — нажмите и откройте", "advOff": "Советник выключен", "advOffH": "Включите — буду подсказывать по вашей еде", "advWait": "Запишите ещё {n} — дам совет", "advWaitH": "Пока мало данных: совет появится после 2 приёмов", "advDay1": "Первый день — советы начнутся завтра", "advOk": "Пока всё в порядке", "advOkL": "Калории {k} / {l} · белки {p} %", "advBase": "Учтено: {n} приёма · {k} ккал", "advMore": "Подробнее", "advMkT": "Белки, жиры, углеводы: чего много, чего мало", "advSetT": "Стиль советника", "advT2": "Совет на сегодня", "advXT": "Итог дня", "advXE": "Итог дня появится вечером (после 21:00) или когда нажмёте «Завершить день»", "mrG_yoz": "Запись еды", "mrG_har": "Движение и здоровье", "mrG_yey": "Еда и рецепты", "mrG_nat": "Итоги и поделиться", "mrG_boshq": "Другое", "mr_qadam": "Шаги", "mr_qadamH": "Запишите шаги за сегодня", "mr_mashq": "Тренировка", "mr_mashqH": "Добавьте вручную", "mr_soat": "Тренировка со скриншота часов", "mr_soatH": "Минуты и ккал считываются со скриншота приложения часов", "mr_suv": "Вода", "mr_suvH": "Отметьте воду за сегодня", "mr_vazn": "Вес", "mr_vaznH": "Запишите новый вес", "mr_eslat": "Напоминания", "mr_eslatH": "Напомню о еде вовремя", "mr_yang": "Новости", "mr_yangH": "Что нового в приложении", "mr_prof": "Профиль и настройки", "mr_profH": "Ваши данные, язык, тема, копия", "adP_qid": "Поиск", "adP_qidH": "Напишите или скажите название", "adP_ras": "Сфотографировать", "adP_rasH": "Сфотографируйте блюдо — определится само", "adP_sht": "Штрих-код", "adP_shtH": "Сканируйте код на упаковке", "adP_kech": "Привычная еда", "adP_kechH": "Привычные блюда — в одно касание"});
  Object.assign(D.uz, {"tlTip_topZ": "«{f}» — kaloriyasi ko'p, to'q tutishi kam. Aynan shuni kamaytirish eng oson qadam; oqsilli taomlarni qoldiring.", "tlTip_top0": "Eng ko'p kaloriya oqsilli taomlardan kelyapti — bu yaxshi, ularni kamaytirmang. Porsiyani boshqa taomlardan kichraytiring.", "kg": "kg", "tlGoalL": "maqsad", "tlOqTag": "oqsilli", "tlShare": "Ulashish", "tsT": "Tahlilni ulashish", "tsH": "Rasmda vazn, aniq kaloriya va taom nomlari sukut bo'yicha ko'rinmaydi — xohlasangiz yoqing.", "tsShowW": "Vaznni ko'rsatish", "tsShowK": "Kaloriyani ko'rsatish", "tsShowN": "Taom nomlarini ko'rsatish", "tsGo": "Ulashish", "tsSave": "Saqlash", "tsBack": "Tahlilga qaytish", "tsShareTxt": "Mening KalkiFit tahlilim kalki.uz/kalkifit", "tsT14": "Mening 2\u00a0haftalik tahlilim", "tsT7": "Mening haftalik tahlilim", "tsTn": "Mening {n}\u00a0kunlik tahlilim", "tsMainK": "Asosiy xulosa", "tsM_ok": "Katta og'ish yo'q — tartib yaxshi, shunday davom etaman.", "tsM_top": "Eng ko'p kaloriya beradigan taomning porsiyasini biroz kichraytiraman.", "tsM_topN": "{f} — porsiyasini biroz kichraytiraman.", "tsM_yog": "Yog'li taomlarni haftada 1–2 marta yengilrog'iga almashtiraman.", "tsM_kechki": "Kechki ovqat katta — tushlikni to'yimliroq qilaman.", "tsM_damolish": "Dam olish kunlari uchun bitta oddiy qoida qo'yaman.", "tsM_oqsil": "Har ovqatga oqsilli taom qo'shaman.", "tsM_ichimlik": "Shirin ichimlik o'rniga suv yoki shakarsiz choy ichaman.", "tsM_yozilmagan": "Har kuni yozaman — shunda hisob aniq bo'ladi.", "tsL_yoz": "yozilmagan kun", "tsL_oqsil": "kun oqsil maqsadi bajarildi", "tsL_vazn": "vazn o'zgarishi (trend)", "tsL_avg": "kuniga o'rtacha", "tsL_ichK": "ichimliklardan, kuniga", "tsL_ichP": "kaloriya ichimliklardan", "tsL_kechki": "kechki ovqat ulushi", "tsTop": "Eng ko'p kaloriya: {f}"});          // v126: tahlil — «kamaytir» nishoni va ulashish kartasi
  Object.assign(D.ru, {"tlTip_topZ": "«{f}» — много калорий, а сытости мало. Уменьшить именно его — самый лёгкий шаг; белковые блюда оставьте.", "tlTip_top0": "Больше всего калорий дают белковые блюда — это хорошо, их не урезайте. Уменьшайте порции остального.", "kg": "кг", "tlGoalL": "цель", "tlOqTag": "белковое", "tlShare": "Поделиться", "tsT": "Поделиться разбором", "tsH": "Вес, точные калории и названия блюд на картинке по умолчанию скрыты — включите, если хотите.", "tsShowW": "Показать вес", "tsShowK": "Показать калории", "tsShowN": "Показать названия блюд", "tsGo": "Поделиться", "tsSave": "Сохранить", "tsBack": "Назад к разбору", "tsShareTxt": "Мой разбор в KalkiFit kalki.uz/kalkifit", "tsT14": "Мой разбор за 2\u00a0недели", "tsT7": "Мой разбор за неделю", "tsTn": "Мой разбор за {n}\u00a0дн.", "tsMainK": "Главный вывод", "tsM_ok": "Больших отклонений нет — режим хороший, продолжаю так же.", "tsM_top": "Сделаю чуть меньше порцию самого калорийного блюда.", "tsM_topN": "{f} — сделаю порцию чуть меньше.", "tsM_yog": "1–2 раза в неделю заменю жирное на более лёгкое.", "tsM_kechki": "Ужин большой — сделаю обед сытнее.", "tsM_damolish": "Заведу одно простое правило на выходные.", "tsM_oqsil": "Добавлю белок в каждый приём пищи.", "tsM_ichimlik": "Вместо сладких напитков — вода или чай без сахара.", "tsM_yozilmagan": "Буду записывать каждый день — так расчёт точнее.", "tsL_yoz": "незаписанных дней", "tsL_oqsil": "дней с целью по белку", "tsL_vazn": "изменение веса (тренд)", "tsL_avg": "в среднем за день", "tsL_ichK": "из напитков в день", "tsL_ichP": "калорий из напитков", "tsL_kechki": "доля ужина", "tsTop": "Больше всего калорий: {f}"});
  Object.assign(D.uz, {dsMeals: 'Ovqatlar'});
  Object.assign(D.ru, {dsMeals: 'Еда'});
  Object.assign(D.uz, {"wkBack": "Bugunga qaytish", "wkPrev": "Oldingi hafta", "wkNext": "Keyingi hafta", "wkThis": "Shu hafta", "wkLok": "me'yorda", "wkLlo": "kam", "wkLhi": "ko'p", "wkLno": "yozilmagan", "wkLok2": "Tushunarli", "dsT": "Kun xulosasi", "dsEmpty": "Bu kunga ovqat yozilmagan — «+» bilan qo'shing", "dsSteps": "Qadam: {n}", "dsEx": "mashg'ulot: {n} daqiqa", "dsNoAct": "Qadam va mashg'ulot yozilmagan", "dsTop": "Eng ko'p kkal", "dsOk": "Yaxshi kun: me'yorga yaqin.", "dsLow": "Me'yordan ancha kam — yozilmagan yoki kam yeyilgan kun.", "dsOver": "Me'yordan oshgan kun — ertaga bitta kichik qadam yetadi.", "dsFull": "To'liq tarix — Tahlilda"});
  Object.assign(D.ru, {"wkBack": "На сегодня", "wkPrev": "Предыдущая неделя", "wkNext": "Следующая неделя", "wkThis": "Эта неделя", "wkLok": "в норме", "wkLlo": "мало", "wkLhi": "много", "wkLno": "не записано", "wkLok2": "Понятно", "dsT": "Итог дня", "dsEmpty": "За этот день еда не записана — добавьте «+»", "dsSteps": "Шаги: {n}", "dsEx": "тренировка: {n} мин", "dsNoAct": "Шаги и тренировки не записаны", "dsTop": "Больше всего ккал", "dsOk": "Хороший день: близко к норме.", "dsLow": "Заметно меньше нормы — не записано или мало съедено.", "dsOver": "День выше нормы — завтра хватит одного маленького шага.", "dsFull": "Вся история — в Анализе"});
  function T(k, o) { var s = (D[lang] && D[lang][k] != null) ? D[lang][k] : D.uz[k]; if (o && (o.n === 9999 || o.q === 9999) && LEFT_KEYS.test(k)) return (D[lang] && D[lang].cheksiz) || D.uz.cheksiz; if (typeof s === 'string' && o) { s = s.replace(/\{(\w+)\}/g, function (m, x) { return o[x] != null ? o[x] : m; }); if (lang === 'ru') s = ruPl(s); s = s.replace(/(\([^()]*\))\s+\((\d[^()]*?(?:ккал|kkal|kcal))\)/g, '$1 — $2'); } return s; }          // v130: «нон (нон) (514 ккал)» → «… — 514 ккал»
  /* v130: ruscha son + ot — to'g'ri shakl (Intl.PluralRules: one/few/many; kasr — «1,5 куска»). Har matnga (T va esc) qo'llanadi; «из/больше/меньше…» dan keyin (qaratqich kelishigi) tegilmaydi. O'zbekchada son bilan ot birlikda turadi — o'zgartirish kerak emas */
  var RU_PL = [['приём', 'приёма', 'приёмов'], ['шаг', 'шага', 'шагов'], ['день', 'дня', 'дней'], ['раз', 'раза', 'раз'], ['балл', 'балла', 'баллов'], ['штука', 'штуки', 'штук'], ['пачка', 'пачки', 'пачек'], ['продукт', 'продукта', 'продуктов'], ['блюдо', 'блюда', 'блюд'], ['вариант', 'варианта', 'вариантов'], ['запись', 'записи', 'записей'], ['стакан', 'стакана', 'стаканов'], ['грамм', 'грамма', 'граммов'], ['минута', 'минуты', 'минут'], ['час', 'часа', 'часов'],
    ['кусок', 'куска', 'кусков'], ['коса', 'косы', 'кос'], ['тарелка', 'тарелки', 'тарелок'], ['сет', 'сета', 'сетов'], ['целый ролл', 'целых ролла', 'целых роллов'], ['ст. ложка', 'ст. ложки', 'ст. ложек'], ['ч. ложка', 'ч. ложки', 'ч. ложек'], ['мерная ложка', 'мерные ложки', 'мерных ложек'], ['ложка', 'ложки', 'ложек'], ['пиала', 'пиалы', 'пиал'], ['чашка', 'чашки', 'чашек'], ['порция', 'порции', 'порций'], ['горсть', 'горсти', 'горстей'], ['ломтик', 'ломтика', 'ломтиков'], ['бутылка', 'бутылки', 'бутылок'], ['шампур', 'шампура', 'шампуров'], ['банка', 'банки', 'банок'], ['шарик', 'шарика', 'шариков'], ['плитка', 'плитки', 'плиток'], ['рюмка', 'рюмки', 'рюмок'], ['бокал', 'бокала', 'бокалов'], ['пучок', 'пучка', 'пучков'], ['лист', 'листа', 'листов'], ['упаковка', 'упаковки', 'упаковок'], ['малый', 'малых', 'малых'], ['большой', 'больших', 'больших'], ['средний', 'средних', 'средних'], ['лепёшка', 'лепёшки', 'лепёшек'], ['яйцо', 'яйца', 'яиц'], ['ккал']];
  var RU_PLM = {}, RU_PLR = (function () { var all = []; RU_PL.forEach(function (f) { f.forEach(function (w) { RU_PLM[w] = f; all.push(w); }); }); all.sort(function (a, b) { return b.length - a.length; }); return new RegExp('(^|[^\\d,.])(\\d+(?:[,.]\\d+)?|½|¼|¾)([ \u00a0])(' + all.map(function (w) { return w.replace(/[.]/g, '\\.'); }).join('|') + ')(?![а-яёА-ЯЁ])', 'g'); })();
  var ruPR = (typeof Intl !== 'undefined' && Intl.PluralRules) ? new Intl.PluralRules('ru') : null;
  function ruForm(n) { if (Math.floor(n) !== n) return 1; if (ruPR) { var c = ruPR.select(n); return c === 'one' ? 0 : c === 'few' ? 1 : c === 'many' ? 2 : 1; } var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 0 : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 1 : 2; }
  function ruPl(str) { if (!RU_PLR || typeof str !== 'string' || !/\d|½|¼|¾/.test(str)) return str; return str.replace(RU_PLR, function (m, pre, nv, sp, w, off, all) { var f = RU_PLM[w]; if (!f || f.length < 3) return m; if (/(?:^|[\s(«])(?:из|от|до|около|более|менее|больше|меньше|свыше|без|для|после|кроме|не больше|не меньше)\s$/i.test(all.slice(Math.max(0, off - 24), off + pre.length))) return m; var n = nv === '½' ? 0.5 : nv === '¼' ? 0.25 : nv === '¾' ? 0.75 : parseFloat(nv.replace(',', '.')); return pre + nv + sp + f[ruForm(n)]; }); }
  var kit = RzKit.create({ root: root, K: Dt, t: function (k) { return T(k); }, lang: langNow, isCyr: isCyr });
  /* Funksiya oynasi (Ovqat qo'shish, Bugun nima yeymiz?, Retsept, Suv, Tez-tez, Idish, Mening taomlarim) yopilganda DOIM Bugun'ga qaytadi (o'tgan kunga yozilayotgan «Ovqat qo'shish» bundan mustasno) */
  var FUNC_KINDS = ['add', 'yeymiz', 'fish', 'retsept', 'tpls', 'vess', 'rcmine', 'recipe', 'water'], _cs0 = kit.closeSheet;
  kit.closeSheet = function () { try { if (typeof VO !== 'undefined' && VO && typeof fd !== 'undefined' && fd && fd.mode === 'voice') voiceCancel(); } catch (e) {} var k = kit.sheetKind(), past = k === 'add' && typeof fd !== 'undefined' && fd && fd.date && fd.date !== todayStr(); _cs0(); if (FUNC_KINDS.indexOf(k) > -1 && !past && view !== 'today') { view = 'today'; enterNext = true; var m0 = $('#rzMain'); if (m0) m0.scrollTop = 0; render(); } };
  var inst = KalkiInstall.create({ app: 'kalkifit', name: 'KalkiFit', nameAcc: "KalkiFit'ni", nameRu: 'KalkiFit', mark: 'KF', color: '#F5683A', kit: kit, lang: langNow, root: root, hasData: function () { return !!(st && st.setup); }, exportText: function () { return S.exportState(st); }, importText: function (t) { return S.importState(t); }, applyState: function (ns) { ns = safeApply(ns); ns.prefs = ns.prefs || {}; ns.setup = true; st = ns; try { S.stamp(st); } catch (e) {} seenFood = null; heroPrev = null; save(); }, onGate: function () { render(); }, rowIcon: 'sl-ci', setup: function () { return !!(st && st.setup); }, ready: function () { return !!(st && st.setup && Object.keys(st.days).some(function (d) { return st.days[d].food.length; })); }, onChange: function () { if (st && st.setup && !kit.tipsOn() && (view === 'today' || view === 'me') && (!kit.sheetKind() || kit.sheetKind() === 'install')) { if (!kit.sheetKind()) render(); } } });
  reduce = kit.reduce;
  var TA = 'b';          // v115: Tahlil 3 blokda (B — kapsulalar va to'lqin) hammaga; eski ?tahlil= bayrog'i endi ta'sirsiz
  try { localStorage.removeItem('kalki_tahlil'); } catch (e) { /* xotira yopiq */ }
  if (TA) root.classList.add('ta-on', 'ta-' + TA);
  var esc = function (x) { var r = kit.esc(x); return lang === 'ru' ? ruPl(r) : r; }, fmt = kit.fmt, digits = kit.digits, ico = kit.ico, toast = kit.toast, shHead = kit.shHead, flashEl = kit.flashEl, vib = kit.vib, wait = kit.wait;
  function $(s, r) { return (r || root).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || root).querySelectorAll(s)); }
  function nowTs() { return Math.floor(Date.now() / 1000); }
  function todayStr() { return Dt.today(); }
  function prefs() { return st.prefs || (st.prefs = {}); }
  function dec(n, d) { var s = (Math.round(n * Math.pow(10, d || 1)) / Math.pow(10, d || 1)).toString().replace('.', ','); return s; }
  function num(v) { return S.num(v); }
  function KG() { return lang === 'ru' ? 'кг' : 'kg'; }
  function ML() { return lang === 'ru' ? 'мл' : 'ml'; }
  function baseOf(f) { return f && f.al ? (foodById(f.al.f) || f) : f; }
  var nmIdx = null, nmIdxN = -1;
  function byNm(n) {          // v105: fid'siz yozuv (AI, ovoz, boshqa tilda qo'shilgan) — nomi bazadagi taomga aniq mos kelsa, o'sha taom (nom joriy tilda chiqishi uchun)
    if (!n || dbState !== 2 || !db) return null; if (nmIdxN !== db.length) { nmIdx = {}; nmIdxN = db.length; db.forEach(function (f) { if (f.custom || f.al) return; [f.n, f.r].forEach(function (x) { if (x) { var k = String(x).toLowerCase().trim(); if (!(k in nmIdx)) nmIdx[k] = f; } }); }); }
    return nmIdx[String(n).toLowerCase().replace(/\s+/g, ' ').trim()] || null;
  }
  function entNm(e) { var f = e.fid ? foodById(e.fid) : byNm(e.name), b = baseOf(f); return b ? nameOf(b) : (e.name || ''); }          // yozuv nomi — DOIM joriy tilda (bazadagi bo'lsa)
  function isLiq(f) { f = baseOf(f); return !!(f && f.t === 'i'); }          // ichimlik (bazada «i» turi): gramm o'rniga ml / l (1 ml ≈ 1 g)
  function amtG(g, f) { g = Math.round(num(g)); if (isLiq(f)) return g >= 1000 ? String(Math.round(g / 100) / 10).replace('.', ',') + ' ' + (lang === 'ru' ? 'л' : 'l') : fmt(g) + ' ' + ML(); return fmt(g) + ' ' + T('gram'); }
  function gWord(f) { return isLiq(f) ? ML() : T('gram'); }
  function openSheet(kind, html, o) { chipHide(); kit.openSheet(kind, html, o || { noFocus: true }); if (SL) SL.mount($('#rzSheet')); sheetFull(); }
  function sheetFull() { var sh = $('#rzSheet'); if (sh) sh.classList.toggle('kq-full', kit.sheetKind() === 'add' && !!fd && fd.mode === 'search' && !!fd.q.trim()); }          // qo'shish: 1-ekran — kontent balandligida, natijalar (2-ekran) — to'liq balandlik
  function setSheet(html) { var sh = $('#rzSheet'); sh.innerHTML = '<div class="rz-grab" aria-hidden="true"><i></i></div>' + html; kit.dpInit(); if (SL) SL.mount(sh); sheetFull(); }
  function mealName(m) { return T('meal' + (m === 'd' ? 'd' : m)); }
  function isNativeApp() { try { return !!(window.KalkiNative && KalkiNative.isApp()); } catch (e) { return false; } }
  function nameOf(f) { return lang === 'ru' && f.r ? f.r : f.n; }
  function unitName(u) { if (u === 'g') return T('gram'); return (D[lang].units && D[lang].units[u]) || D.uz.units[u] || u; }          // v126: «200 g» ru/ЎЗ da «200 г»
  function qtyStr(q) { return dec(q, 2).replace(/,00$/, ''); }
  function unitLabel(f, u) { var g = S.unitGrams(f, u); return u === 'g100' ? '100 ' + unitName('g100') : '1 ' + unitName(u) + ' · ' + g + ' ' + (f && f.t === 'i' ? ML() : T('gram')); }      // ichimlik: 1 ml ≈ 1 g
  /* v87: «lagan» shevalarda har xil tushuniladi — birlik «tarelka». Eski yozuvlar O'ZGARMAYDI, faqat ko'rsatishda almashtiriladi (AI porsiya matni, eski idish nomi) */
  function noLagan(x) { return typeof x !== 'string' ? x : x.replace(/Mening laganim/g, 'Mening tarelkam').replace(/Мой лаган/g, 'Моя тарелка').replace(/\b([Ll])agan(im|ingiz|i|da|dan|ga)?\b/g, function (m, l, sf) { return (l === 'L' ? 'T' : 't') + 'arelka' + ({ im: 'm', ingiz: 'ngiz', i: 'si', da: 'da', dan: 'dan', ga: 'ga' }[sf] || ''); }).replace(/([Лл])аган(а|е|ы|ов)?(?![а-яё])/g, function (m, l, sf) { return (l === 'Л' ? 'Т' : 'т') + 'арелк' + ({ а: 'и', е: 'е', ы: 'и', ов: '' }[sf] || 'а'); }); }
  function portionText(e) { if (e.pt && !e.fid) return noLagan(e.pt); if (e.unit && String(e.unit).indexOf('v:') === 0) return qtyStr(e.qty) + ' ' + noLagan(e.vn || T('vn_lagan')) + (e.vf && e.vf !== 'tola' ? ' · ' + T('vf_' + e.vf) : ''); if (e.unit === 'g100') return amtG(e.g, e.fid ? foodById(e.fid) : null); if (e.unit) return qtyStr(e.qty) + ' ' + unitName(e.unit); return e.g ? amtG(e.g, e.fid ? foodById(e.fid) : null) : ''; }

  /* ---------- baza (lazy) ---------- */
  var dbWaiters = [];
  var dbMr = {}, dbAlias = {}, dbBr = [];
  var dbBv = '', dbBvT = 0;                              // v126: yuklangan baza versiyasi (data/ovqatlar.json `bv`) va oxirgi tekshiruv vaqti
  /* v67: admin umumiy bazaga qo'shgan YORLIQ takliflari (GET /api/kalkifit-yorliq, manba «yorliq (foydalanuvchi)») — kesh localStorage'da (tarmoqsiz ham), bazaga qo'shiladi (id takrorlanmaydi) */
  var LS_YQ = 'kalki_fit_yq', yqDone = false;
  function yqCache() { try { var j = JSON.parse(localStorage.getItem(LS_YQ) || 'null'); return j && Array.isArray(j.t) ? j.t : []; } catch (e) { return []; } }
  function yqAdd(list) {
    if (!db || !list || !list.length) return 0; var have = {}, n = 0; db.forEach(function (f) { have[f.id] = 1; });
    S.normFoods(list).forEach(function (f) { if (!f.id || have[f.id] || !f.n || !(f.k >= 0) || !Array.isArray(f.u)) return; f.yq = 1; db.push(f); have[f.id] = 1; n++; }); return n;
  }
  function yqFetch() {
    if (yqDone || KD.on || !window.fetch || navigator.onLine === false) return; yqDone = true;
    fetch('/api/kalkifit-yorliq').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !Array.isArray(j.taomlar)) return; try { localStorage.setItem(LS_YQ, JSON.stringify({ t: j.taomlar.slice(0, 2000) })); } catch (e) {}
      if (yqAdd(j.taomlar)) { S.buildIndex(db); dbAlias = S.aliasMap(db); }
    }).catch(function () {});
  }
  /* v126: baza — foydalanuvchi eski nusxada qolib ketmasin. SW (stale-while-revalidate/precache) bazani eski holda bera oladi; shuning uchun ochilganda
     SW'ga TEGMAYDIGAN kichik fayl (/ilova/ovqatlar-versiya.json, no-store) bilan versiya solishtiriladi; farq bo'lsa yangisi FONDA olinadi, qidiruv indeksi
     almashtiriladi va keshdagi nusxa yangilanadi (keyingi ochilishda qayta yuklanmaydi). Foydalanuvchi kutmaydi, qayta ochish shart emas. docs/baza-yangilanish.md */
  function dbApply(j) { db = S.normFoods(j.foods); if (S.setUsul) S.setUsul(j.us || null); yqAdd(yqCache()); S.buildIndex(db); dbMr = j.mr || {}; dbBr = j.br || []; dbAlias = S.aliasMap(db); dbBv = String(j.bv || ''); }
  function bazaTekshir() {
    if (!KD || KD.on || !window.fetch || navigator.onLine === false || dbState !== 2) return; var t = Date.now(); if (t - dbBvT < 600000) return; dbBvT = t;
    fetch('/ilova/ovqatlar-versiya.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (v) {
      var bv = v && typeof v.bv === 'string' && /^[0-9a-f]{8}$/.test(v.bv) ? v.bv : ''; if (!bv || bv === dbBv) return;
      return fetch('/data/ovqatlar.json?bv=' + bv, { cache: 'reload' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (txt) {
        var j = JSON.parse(txt); if (!j || !Array.isArray(j.foods) || j.bv !== bv) return; dbApply(j); dbBvT = 0;
        if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) {         // SW keshi: keyingi ochilishda ham yangisi (eski nusxa STATIC'da qolmasin)
          if (/^kalki-static-/.test(k)) caches.open(k).then(function (c) { return c.put('/data/ovqatlar.json', new Response(txt, { headers: { 'Content-Type': 'application/json' } })); }).catch(function () {});
          else if (/^kalki-runtime-/.test(k)) caches.open(k).then(function (c) { return c.delete('/data/ovqatlar.json'); }).catch(function () {}); }); }).catch(function () {});
      });
    }).catch(function () { dbBvT = 0; });
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') bazaTekshir(); });          // uzoq ochiq turgan ilova (PWA): qaytganda ham
  function loadDb(cb) {
    if (dbState === 2) { cb && cb(); return; }
    if (cb) dbWaiters.push(cb);
    if (dbState === 1) return; dbState = 1;
    fetch('/data/ovqatlar.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { dbApply(j); yqFetch(); dbState = 2; setTimeout(bazaTekshir, 1500); var w = dbWaiters; dbWaiters = []; w.forEach(function (f) { f(); }); })
      .catch(function () { dbState = 0; var w = dbWaiters; dbWaiters = []; w.forEach(function (f) { f(true); }); });
  }
  var jokeBoot = false, qTimer = null;                                 // qidiruv: har harfda emas, 120 ms kutib
  function srchOpts(limit, loose) { return { loose: !!loose, recents: st.recents, favs: st.favs.concat(st.favs.map(function (i) { return dbAlias[i]; }).filter(Boolean)), freq: S.freqMap(st, todayStr(), 30, dbAlias), limit: limit }; }      // tenglikda: oxirgi 30 kunda ko'p yeyilgan + sevimlilar
  function allFoods() { return (db || []).concat(st.customFoods || []); }
  function foodById(id) { var l = allFoods(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }

  /* ---------- saqlash ---------- */
  /* ===== V71.1: YOZUV HIMOYASI — yedek nusxalar va «kamroq yozuv» invarianti ===== */
  var YEDEK = 'kalki_fit_yedek';          // oxirgi 3 ta mahalliy nusxa: [{ t, r (sabab), s (xom holat) }] — migratsiya/almashtirish/birlashtirishdan OLDIN
  function snap(reason, raw) { try { if (raw == null) raw = localStorage.getItem(LS); if (!raw) return; var l = []; try { l = JSON.parse(localStorage.getItem(YEDEK) || '[]'); } catch (e) { l = []; } if (!Array.isArray(l)) l = []; if (l[0] && l[0].s === raw) return; l.unshift({ t: Date.now(), r: reason, s: raw }); l = l.slice(0, 3); try { localStorage.setItem(YEDEK, JSON.stringify(l)); } catch (e) { l = l.slice(0, 1); try { localStorage.setItem(YEDEK, JSON.stringify(l)); } catch (e2) {} } } catch (e) {} }
  function foodN(x) { return S.countState(x).food; }
  function recoverYedek() {                        // joriy holatda yedekdagidan KAMROQ yozuv bo'lsa — yedek bilan birlashtiriladi (o'chirilganlar tomb bilan qayta tirilmaydi)
    try { var l = JSON.parse(localStorage.getItem(YEDEK) || '[]'), got = 0; if (!Array.isArray(l) || !st || !st.setup) return 0;
      l.forEach(function (y) { var r = S.importState(y.s); if (!r.ok || foodN(r.state) <= foodN(st)) return; var m = S.mergeStates(st, r.state); if (foodN(m) > foodN(st)) { got += foodN(m) - foodN(st); st = m; } });
      if (got) { st.prefs = st.prefs || {}; save(); } return got; } catch (e) { return 0; }
  }
  function safeApply(ns) {                          // almashtirish HECH QACHON yozuvni kamaytirmaydi: kamroq yozuvli yangi holat — joriy bilan birlashtiriladi
    if (st && st.setup && foodN(ns) < foodN(st)) { snap('almashtirish-oldidan'); ns = S.mergeStates(st, ns); } else snap('almashtirish-oldidan');
    return ns;
  }
  var loadDirty = false;                             // migratsiya yangi maydon (kuzatuv boshi) qo'shdi — bir marta saqlanadi (zaxira/ko'chirish kodi bilan bir xil bo'lsin)
  function load() {
    try { var raw = lsGet(LS); if (raw) { var o0 = JSON.parse(raw); if (!o0.upd) snap('v71-migratsiya', raw); var s = S.migrate(o0); if (s) { if (!s.prefs) s.prefs = {}; if ((s.setup && o0 && !o0.trackStart) || (s.profile && !(o0.prefs && o0.prefs.tm50))) loadDirty = true; return s; } } } catch (e) {}
    var s2 = S.emptyState(); s2.prefs = {}; return s2;
  }
  var persistAsked = false;
  function save() {
    try { S.stamp(st); } catch (e) {}          // v70: yozuv belgilari (u/m) va o'chirish belgilari — qurilmalar birlashtirilishi uchun
    try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {}
    if (typeof bk !== 'undefined' && bk) bk.touch();
    if (!persistAsked) { persistAsked = true; try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {} }
  }
  function commit() { save(); render(); remCheck(); }

  /* ---------- ikonkalar ---------- */
  kit.addIcons({
    trend: 'M3 17l5-5 4 4 8-8 M15 8h5v5', cake: 'M4 21h16 M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7 M5 16c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 M12 12V8 M12 5.5c.8-.8.8-1.7 0-2.5-.8.8-.8 1.7 0 2.5z', ruler: 'M4 16L16 4l4 4L8 20z M8 12l2 2 M11 9l1.5 1.5 M14 6l2 2', cup: 'M5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V9z M17 11h1.5a2.5 2.5 0 0 1 0 5H17 M9 3c-.8 1 .8 2 0 3 M13 3c-.8 1 .8 2 0 3', spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z', info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v6 M12 7.500v.500', grid: 'M6 4h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M15 4h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M6 13h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z M15 13h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z', today: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', food: 'M7 3v8 M4 3v5a3 3 0 0 0 6 0V3 M7 11v10 M17 21V3c-2.2 1.5-3.5 4-3.5 7.5 0 2 1.2 3 3.5 3', steps: 'M7 20c-1.5 0-2.5-1.2-2.5-3 0-2 1-3.5 2.5-3.5S9.5 15 9.5 17c0 1.8-1 3-2.5 3z M16 13c-1.5 0-2.5-1.2-2.5-3 0-2 1-3.5 2.5-3.5s2.5 1.5 2.5 3.5c0 1.8-1 3-2.5 3z',
    me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6', drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z', heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-5-5',
    minus: 'M5 12h14', pen: 'M4 20h4L19 9l-4-4L4 16v4z M13 7l4 4', share: 'M12 3v12 M7 8l5-5 5 5 M5 14v6h14v-6', text: 'M5 6h14 M5 12h14 M5 18h9', shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z', rep: 'M4 4v6h6 M20 20v-6h-6 M5 15a8 8 0 0 0 14 3 M19 9A8 8 0 0 0 5 6',
    chart: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
    scale: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M9 9a4 4 0 0 1 6 0 M12 12l1.5-2', phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z M11 18h2', flame: 'M12 22c4 0 7-3 7-7 0-3-2-5.5-3.5-7-.3 2-1.5 3.5-3 4 .5-3-1-6.5-4-8 .5 3-1.5 5-3 7S4 13.5 5 16c.8 3.5 3.5 6 7 6z'
  });
  function segHtml(label, items, extra) {            // BITTA segment komponenti (Til, Mavzu, Shrift, Hazil, Jins, Ovqat vaqti): tanlangani — accent fon; role=radiogroup/radio + aria-checked
    return '<div class="sl-seg" role="radiogroup" aria-label="' + esc(label) + '"' + (extra || '') + '>' + items.map(function (i) { return '<button type="button" role="radio" aria-checked="' + !!i.on + '" class="' + (i.on ? 'on' : '') + '" ' + i.attrs + '>' + esc(i.text) + '</button>'; }).join('') + '</div>';
  }
  function catIcon(c, big) { return '<span class="sl-ci' + (big ? ' big' : '') + '">' + ico(c) + '</span>'; }

  /* ---------- qobiq ---------- */
  function shell() {
    var tab = function (v, ic, k) { return '<button type="button" class="rz-tab" data-act="tab" data-v="' + v + '">' + ico(ic) + '<span class="l" data-k="' + k + '"></span><span class="s" data-k="' + k + '"></span></button>'; };
    root.innerHTML =
      '<main class="rz-main" id="rzMain" tabindex="-1"></main>' +
      '<nav class="rz-nav" aria-label="' + esc(T('appName')) + '">' + tab('today', 'today', 'navToday') + tab('history', 'bars', 'navHist') +
      '<button type="button" class="rz-tab rz-add" id="mainAdd" data-act="add" aria-label="' + esc(T('mainAdd')) + '"><span class="pl">' + ico('plus', '', 2.6) + '</span><span class="l" data-k="navAddL"></span></button>' +
      tab('advice', 'spark', 'navAdvice') + tab('more', 'dots', 'navMore') + '</nav>' +          // v93: 5 ta tugma — har biri ikonka + NOM; markazda katta ➕ (ovqat qo'shish); Profil — sarlavhadagi avatar
      kit.shellHtml() + '<input type="file" id="phIn" accept="image/*" hidden><input type="file" id="xsIn" accept="image/*" multiple hidden><div class="rz-onb" id="rzOnb" hidden></div><div class="rz-onb rz-intro" id="rzIntro" hidden></div>';
  }

  /* ---------- umumiy bo'laklar ---------- */
  function planNow() { var pl = S.planSt(st); if (st && st.weights && st.weights.length) { pl.protein = protNow(); pl.macros = S.macros(pl.target, S.currentWeight(st), pl.goal, pl.protein.g); } return pl; }          // oqsil maqsadi — trend vaznidan (Bugun kartasi va makro tafsiloti bir xil)
  /* ---------- taom rasmlari (assets/ovqat, 128/256 px WebP) va harfli tile ---------- */
  var IMGS = {};
  ['anor', 'ayron', 'banan', 'burger', 'chuchvara', 'dimlama', 'guruch', 'kartoshka-fri', 'lagmon', 'manti', 'mastava', 'moshxorda', 'navvot', 'norin', 'olivye', 'olma', 'osh', 'patir', 'pitsa', 'qatiq', 'qatlama', 'qovun', 'qovurdoq', 'qozon-kabob', 'shashlik', 'suzma', 'tarvuz', 'tuxum', 'uzum', 'xurmo'].forEach(function (k) { IMGS[k] = k; });
  var IMGMAP = { shurva: 'shorva', 'tovuq-shurva': 'shorva', choy: 'qora-choy', 'choy-shakar': 'qora-choy', 'choy-sut': 'qora-choy', 'yashil-choy': 'kok-choy', 'lavash-tovuq': 'lavash', 'lavash-mol': 'lavash', 'lavash-roll': 'lavash', hotdog: 'hot-dog', chakchak: 'chak-chak', achichuk: 'achchiq-chuchuk', 'tovuq-son': 'tovuq', 'tovuq-qov': 'tovuq', 'tuxum-qov': 'tuxum', 'tuxum-xom': 'tuxum', 'yengil-osh': 'osh', 'chuchvara-sho': 'chuchvara', 'shashlik-tovuq': 'shashlik', 'lagmon-qov': 'lagmon', 'kafe-tovuq-shashlik': 'shashlik', 'kafe-qoy-shashlik': 'shashlik', 'kafe-mol-shashlik': 'shashlik', 'kafe-lyulya': 'shashlik', 'kafe-baliq-shashlik': 'shashlik', 'kafe-jigar-kabob': 'shashlik', 'kafe-tandir-kabob': 'shashlik', 'kafe-jiz': 'shashlik', 'uy-tovuq-shashlik': 'shashlik', 'uy-lyulya': 'shashlik', 'kafe-tovuq-qanot': 'tovuq', 'kafe-tovuq-son-grill': 'tovuq', 'kafe-tandir-tovuq': 'tovuq', 'choyxona-osh': 'osh', 'mz-korovka-rojok': 'muzqaymoq-rojok', 'mz-korovka-eskimo-belgiya': 'eskimo', 'mz-korovka-eskimo': 'eskimo', 'mz-korovka-stakan-shokolad': 'plombir-vafli', 'mz-korovka-konteyner': 'muzqaymoq-briket', 'mz-bomba-konus': 'muzqaymoq-rojok', muzqaymoq: 'muzqaymoq-plombir', 'toy-oshi': 'osh', 'samarqand-oshi': 'osh', 'fargona-oshi': 'osh', 'buxoro-oshi': 'osh', 'kafe-lagmon-tovuq': 'lagmon', 'kafe-lagmon-qoy': 'lagmon', 'kafe-mastava': 'mastava', 'kafe-moshxorda': 'moshxorda', 'kafe-chuchvara-shorva': 'chuchvara', 'kafe-shurva': 'shorva', 'kafe-tovuq-shurva': 'shorva', 'uy-tovuq-shurva': 'shorva', 'doner': 'lavash', 'uy-lavash-tovuq': 'lavash', 'hotdog-mol': 'hot-dog', 'hotdog-tovuq': 'hot-dog', 'omlet-sabzavot': 'tuxum' };
  Object.keys(IMGMAP).forEach(function (k) { IMGS[k] = IMGMAP[k]; });
  /* rasmsiz edi (v44 tekshiruvi): yaqin mavjud rasm — variant/alias va o'xshash taom */
  var IMG2 = { 'amerikano': 'kofe', 'osh-qoy': 'osh', 'osh-mol': 'osh', 'osh-mevali': 'osh', 'chuchvara-qovurma': 'chuchvara', 'chuchvara-qatiq': 'chuchvara', 'shashlik-dumba': 'shashlik', 'shashlik-yurak': 'shashlik', 'chapati': 'lavash', 'gazli-limonad': 'limonad', 'mohito': 'limonad', 'mokka': 'kofe-latte', 'choy-qaymoqli': 'choy-sutli', 'ryajenka': 'kefir', 'prostokvasha': 'kefir', 'aktimel': 'yogurt', 'shokolad-batonchik': 'shokolad-plitka', 'sosiskali-bulochka': 'bulochka', 'kuksi': 'shurva-lapsha', 'tvister': 'lavash', 'tvister-grill': 'lavash', 'kesadilya': 'lavash', 'tovuq-burger-grill': 'burger', 'choy-limon': 'qora-choy', 'otli-choy': 'kok-choy', 'guruch-shurva': 'shorva', 'tovuq-bulon': 'shorva', 'besh-don-shurva': 'moshxorda', 'ganfan': 'guruch', 'tuxum-sarigi': 'tuxum', 'tuxum-oqi': 'tuxum', 'hotdog-shashlik': 'hot-dog', 'sezar-roll': 'lavash', 'toshkent-salat': 'olivye', 'kok-olma': 'olma', 'dolma-uzum': 'dolma', 'kartoshka-qov': 'kartoshka-qovurdoq', omlet: 'tuxum-boltunya', 'non-oq': 'baget', 'sut-yogsiz': 'sut', tvorog9: 'tvorog', tvorog0: 'tvorog', tvorog18: 'tvorog', 'yogurt-meva': 'yogurt-meva', 'qatiq-yogsiz': 'qatiq', 'tunets-suv': 'tunets', 'tuxum-qov-yogsiz': 'tuxum', 'kotleta-kiyev': 'kotlet', makaron: 'spagetti', 'makaron-xom': 'spagetti', 'makaron-pishgan2': 'spagetti', 'makaron-yangi': 'spagetti', 'lapsha-tuxum': 'spagetti', 'guruch-xom': 'guruch', 'guruch-jigarrang': 'guruch', 'guruch-yovvoyi': 'guruch', bulgur: 'turk-bulgur', 'kartoshka-duxovka': 'turk-kumpir', 'kofe-3in1': 'kofe-3v1', latte: 'kofe-latte', kapuchino: 'kofe-sutli', 'sharbat-apelsin': 'sharbat-meva', 'sharbat-anor': 'sharbat-meva', 'sharbat-uzum': 'sharbat-meva', 'burger-katta': 'burger', 'pitsa-pepperoni': 'pitsa', 'pitsa-4': 'pitsa-pishloq', 'shokolad-qora': 'shokolad-plitka', chizkeyk: 'chizkeyk', 'bulochka-shokolad': 'kruassan', napoleon: 'tort-shokolad', medovik: 'tort-shokolad' };
  Object.keys(IMG2).forEach(function (k) { if (!IMGS[k]) IMGS[k] = IMG2[k]; });
  /* IKONKA-VAQTINCHA:BOSH — tools/ikonka-v87.js yozadi: v87 yangi taomlariga o'z rasmi chizilguncha eng yaqin mavjud ikonka (IKX — o'z rasmi — ustun) */
  var IMGTMP = {"kok-choy-limon":"kok-choy","kok-choy-asal":"kok-choy","jasmin-choy":"kok-choy","yalpizli-choy":"qora-choy","yalpizli-kok-choy":"kok-choy","zanjabilli-choy":"qora-choy","zanjabil-limon-asal":"qora-choy","zanjabilli-kok-choy":"kok-choy","namatakli-choy":"qora-choy","moychechak-choy":"qora-choy","karkade":"qora-choy","mevali-choy":"qora-choy","dolchinli-choy":"qora-choy","sutli-choy":"choy-sutli","shirchoy-tuzli":"choy-sutli","shirchoy-qaymoqli":"choy-sutli","masala-choy":"choy-sutli","masala-choy-shakarsiz":"choy-sutli","matcha":"kok-choy","matcha-latte":"kok-choy","ays-matcha-latte":"choy-sovuq","muzli-choy-qora":"choy-sovuq","muzli-choy-kok":"choy-sovuq","muzli-choy-shakarsiz":"choy-sovuq","ays-ti-shaftoli":"choy-sovuq","ays-ti-malina":"choy-sovuq","kapuchino-kafe":"kofe-latte","kapuchino-shakar":"qora-choy","kapuchino-bodom":"kofe-latte","latte-kafe":"kofe-latte","latte-shakar":"qora-choy","latte-yogsiz":"kofe-latte","latte-bodom":"kofe-latte","latte-soya":"kofe-latte","flet-uayt":"kofe-latte","amerikano-kafe":"kofe","amerikano-sut":"kofe","mokko-kafe":"kofe-latte","raf-vanil":"kofe-latte","karamel-latte":"kofe-latte","vanil-latte":"kofe-latte","yongoq-latte":"kofe-latte","ays-kapuchino":"kofe-muzli","ays-latte":"kofe-muzli","ays-karamel-latte":"kofe-muzli","ays-amerikano":"kofe-muzli","frappe":"kofe-muzli","frappe-karamel":"kofe-muzli","kakao-kafe":"issiq-shokolad","kakao-shakarsiz":"issiq-shokolad","issiq-shokolad-kafe":"issiq-shokolad","limonad-kafe-klassik":"limonad","limonad-mango-marakuya":"limonad","limonad-malina":"limonad","limonad-qulupnay":"limonad","limonad-shaftoli":"limonad","limonad-tarxun-kafe":"limonad","moxito-kafe":"limonad","limonad-kivi":"limonad","limonad-apelsin":"limonad","limonad-tarvuz":"limonad","smuzi-qulupnay-banan":"smuzi","smuzi-yashil":"smuzi","smuzi-mango-banan":"smuzi","smuzi-rezavor":"smuzi","smuzi-banan-suli":"smuzi","milksheyk-vanil":"sut-kokteyl","milksheyk-shokolad":"sut-kokteyl","milksheyk-qulupnay":"sut-kokteyl","milksheyk-banan":"sut-kokteyl","milksheyk-karamel":"sut-kokteyl","fresh-apelsin":"sharbat-meva","fresh-olma":"sharbat-meva","fresh-anor":"sharbat-meva","fresh-sabzi":"sharbat-sabzi","fresh-greypfrut":"sharbat-meva","fresh-apelsin-sabzi":"sharbat-meva","kompot-quruq-shakarsiz":"kompot","kompot-olcha":"kompot","ayron-yalpiz":"ayron","energetik-shakarli":"energetik","energetik-shakarsiz":"energetik","shurva-mol-uy":"shorva","qovurma-shurva":"shorva","qaynatma-shurva":"shorva","kafe-mol-shurva":"shorva","kuza-shurva":"shorva","kifta-shurva":"shorva","frikadelli-shurva":"shorva","piyova":"shorva","mosh-shurva":"moshxorda","moshxorda-qatiq":"moshxorda","moshxorda-tovuq":"moshxorda","mastava-tovuq":"mastava","mastava-qatiq":"mastava","mastava-qoy":"mastava","umoch-oshi":"shirguruch","goja-oshi":"shirguruch","goja-gosht":"shirguruch","atala":"shirguruch","atala-sutli":"shirguruch","lagmon-mol-uy":"lagmon","tovuq-lapsha-uy":"shurva-lapsha","tovuq-guruch-shurva":"shorva","borsh-kafe":"borsch","yashil-borsh":"borsch","shchi":"shorva","shchi-kislye":"shorva","rassolnik":"shorva","solyanka-kafe":"shorva","solyanka-baliq":"baliq-uxa","xarcho":"shorva","okroshka-kvas":"salat-qatiq","uxa-qizil-baliq":"baliq-uxa","qoziqorin-krem-kafe":"shurva-qoziqorin","qovoq-krem":"shurva-pomidor","brokkoli-krem":"shurva-pomidor","qoziqorin-shurva":"shurva-qoziqorin","tom-yam":"ramen","ramen-tovuq-shurva":"ramen","fo-bo":"shurva-lapsha","gorox-shurva":"loviya-shurva","loviya-shurva-kafe":"loviya-shurva","kartoshka-shurva-uy":"kartoshka-shurva","sabzavotli-shurva":"shorva","pomidor-shurva-uy":"shurva-pomidor","yasmiq-mol":"yasmiq-shurva","grechka-shurva":"shorva","sutli-guruch-shurva":"shirguruch","minestrone":"shorva","yayla-shurva":"shorva","shirmoy-non":"obi-non","jizzali-non":"obi-non","piyozli-non":"obi-non","pirojki-duxovka-kartoshka":"pirojki","pirojki-duxovka-gosht":"pirojki","pirojki-duxovka-karam":"pirojki","pirojki-duxovka-olma":"pirojki","kruassan-pishloq":"kruassan","sushki":"obi-non","grenki":"tost","bulochka-mak":"obi-non","echki-suti":"sut","qatiq-zigir":"yogurt","tvorog-smetana":"tvorog","tvorog-asal":"tvorog","tvorog-massa":"tvorog","yogurt-yunon-2":"obi-non","sariyog-eritilgan":"pishloq-qattiq","pishloq-kosichka":"pishloq-qattiq","pishloq-kam-yogli":"pishloq-qattiq","mol-gosht-xom":"mol-gosht","mol-gosht-xom-yogli":"mol-gosht","mol-qiyma-xom":"mol-gosht","qoy-gosht-xom":"qoy-gosht","qoy-qiyma-xom":"qoy-gosht","tovuq-kokrak-xom":"tovuq","tovuq-son-xom":"tovuq","tovuq-butun-xom":"tovuq","kurka-kokrak-xom":"kurka","losos-xom":"losos-steyk","mol-jigar-xom":"jigar-mol","befstroganov":"mol-gosht","chaxoxbili":"tovuq","tovuq-otbivnoy":"kotlet","mol-otbivnoy":"kotlet","zrazy":"kotlet","kotlet-bug":"kotlet","kurka-kotlet":"kotlet","tovuq-rulet":"pishloq-qattiq","tovuq-boldir-duxovka":"tovuq","tovuq-qanot-duxovka":"tovuq","kurka-kolbasa":"kolbasa","tovuq-sosiska":"hot-dog","kurka-vetchina":"kolbasa","jigar-pashtet":"jigar-mol","kambala":"baliq-qovurilgan","sudak":"baliq-qovurilgan","sibas":"baliq-qovurilgan","laqqa-baliq":"baliq-qovurilgan","osetr":"baliq-qovurilgan","xek":"baliq-qovurilgan","skumbriya-tuzlangan":"skumbriya","guruch-garnir":"guruch","grechka-garnir":"grechka","makaron-garnir":"spagetti","makaron-pishloq":"spagetti","kartoshka-yosh":"kartoshka","kartoshka-derevenski":"kartoshka","suli-paketli":"suli-botqa","mimoza":"olivye","bahor-salati":"salat-sabzavot","olivye-tovuq":"olivye","mujskoy-kapriz":"olivye","tbilisi-salat":"olivye","obzhorka":"olivye","ananas-tovuq-salat":"olivye","qoziqorin-salat":"olivye","loviya-salat":"baliq-uxa","sabzi-sarimsoq-salat":"salat-sabzavot","lavlagi-chernosliv":"salat-sabzavot","sabzavot-salat-mayonez":"salat-sabzavot","sabzavot-salat-smetana":"salat-sabzavot","kaprese":"salat-sabzavot","sezar-krevetka":"sezar-salat","mevali-salat":"salat-sabzavot","xe-baliq":"salat-sabzavot","koreyscha-bodring":"koreys-sabzi","koreyscha-baqlajon":"koreys-sabzi","baqlajon-qovurilgan":"baqlajon","qovoqcha-qovurilgan":"qovoqcha","lecho":"salat-sabzavot","sabzavot-aralash":"sabzavot-ragu","rukkola":"salat-barg","aysberg":"salat-sabzavot","qalampir-yashil":"qalampir","qoziqorin-qovurilgan":"shampinon","qoziqorin-marinad":"shampinon","olma-duxovka":"olma","olma-pyure":"olma","tsukat":"sharbat-meva","bodom-shakarli":"bodom","bodom-asalli":"bodom","yeryongoq-shakarli":"yeryongoq","yeryongoq-shokolad":"yeryongoq","tiramisu":"chizkeyk","kartoshka-pirojnoe":"kartoshka","muraveynik":"tort-shokolad","trubochka-krem":"tort-shokolad","korzinochka":"tort-shokolad","rogalik":"kruassan","makarons":"spagetti","panna-kotta":"chizkeyk","puding-vanil":"chizkeyk","puding-shokolad":"chizkeyk","rulet-biskvit":"tort-shokolad","pirojnoe-krem":"tort-shokolad","oreshki":"pechenye-qumli","sharlotka":"tort-shokolad","smetannik":"tort-shokolad","vafli-trubochka":"tort-shokolad","savoyardi":"pechenye-qumli","xachapuri":"pitsa-pishloq","pasta-karbonara":"spagetti","pasta-alfredo":"spagetti","poke-losos":"guruch","tovuq-teriyaki":"guruch","maki-bodring":"losos-steyk","pishloqli-tost":"tost","buterbrod-kolbasa":"tost","buterbrod-pishloq":"tost","buterbrod-baliq":"tost","hotdog-fransuz":"hot-dog","ovsyanoblin":"blin","lenivie-vareniki":"vareniki","blinchik-gosht":"blin","blinchik-tvorog":"blin","adjika":"qalampir","mayonez-light":"mayonez","sezar-sous":"sezar-salat","teriyaki-sous":"tovuq","kunjut-yogi":"yog","kokos-yogi":"kokos","kokos-suti":"kokos","vafli-shakarsiz":"pechenye-qumli","tomat-pasta":"spagetti"};
  if (typeof NO_TMP === 'undefined' || !NO_TMP) Object.keys(IMGTMP).forEach(function (k) { if (!IMGS[k]) IMGS[k] = IMGTMP[k]; });
  /* IKONKA-VAQTINCHA:OXIR */
  /* rasmi hali yo'q mahsulotlar (sabzavot, meva, yorma, sous…) — harf o'rniga TURI bo'yicha ikonka (data/ovqatlar.json `t`) */
  var TYPE_ICO = { v: 'kVeg', f: 'kFruit', d: 'kFruit', g: 'kGrain', x: 'kSauce', s: 'kMilk', m: 'kGosht', i: 'kDrink', h: 'kDesert', q: 'kFast', o: 'kShorva', n: 'kBread' };
  /* IKONKA-XARITA:BOSH — tools/ikonka-ula.js yozadi (data/ikonka-reja.txt + assets/ovqat dagi fayllar bo'yicha); qo'lda tahrir qilinmaydi */
  var IKX = {"achchiq-qalampir":"achchiq-qalampir","achchiq-sous":"achchiq-sous","activia":"yogurt","adrenaline":"energetik","agusha-tvorog":"tvorog","alpen-gold":"shokolad-plitka","alpen-gold-maxfun":"shokolad-plitka","alpen-gold-oreo":"shokolad-plitka","aminokislota":"aminokislota","ananas":"ananas","ananas-konserva":"konserva-ananas","anjir":"anjir","apelsin":"apelsin","apelsin-gazli":"fanta","aralash-yongoq":"aralash-yongoq","aroq":"aroq","artishok":"artishok","asal":"asal","avokado":"avokado","bagel":"bagel","baget":"baget","baliq-dimlama":"baliq-dimlama","baliq-kotlet":"kotlet","baliq-panirovka":"baliq-panirovka","baliq-qov":"baliq-qovurilgan","baliq-shurva":"baliq-uxa","bamiya":"bamiya","banan-chips":"banan-chips","baqlajon":"baqlajon","baqlajon-qaynatilgan":"baqlajon","barni":"barni","batat":"batat","bbq-sous":"bbq-sous","bedana":"bedana","bedana-tuxum":"bedana-tuxum","behi":"behi","belvita":"pechenye-suli","belyashi":"chebureki","beshbarmoq":"beshbarmoq","big-mac":"big-mac","biskvit":"biskvit","biskvit-oq":"biskvit","blin":"blin","bodom":"bodom","bodom-qovurilgan":"bodom","bodom-sut":"bodom-sut","bodring":"bodring","boglirsoq":"chak-chak-ikki","borsch":"borsch","brauni":"brauni","braziliya-yongogi":"braziliya-yongogi","brokkoli":"brokkoli","brokkoli-qaynatilgan":"brokkoli","bryussel-karam":"bryussel-karam","bulgur-xom":"bulgur-quruq","bulochka":"bulochka","bulochka-darchin":"bulochka-darchin","burger-bulochka":"bulochka","burn":"energetik","burrito":"burrito","buzoq":"mol-tosh","buzoq-qiyma":"qiyma","chalop":"chalop","chalpak":"yupqa","chebureki":"chebureki","cheetos":"chips-nachos","chernika":"chernika","chernosliv":"chernosliv","chia":"chia","chili-konkarne":"burrito","chilonjiyda":"chilonjiyda","chips":"chips","chips-nachos":"chips-nachos","chizburger":"chizburger","choko-pie":"choko-pie","chortan":"chortan","choy-asal":"choy-shakarli","choy-limon-shakar":"choy-shakarli","choy-navvot":"choy-shakarli","choy-shakar1":"choy-shakarli","choy-shakar2":"choy-shakarli","choy-sut-shakar":"choy-sutli","chudo-tvorojok":"tvorog","chupa-chups":"ledenets","coca-cola":"kola","coca-cola-zero":"kola","danissimo":"tvorog","dimlama-tovuq":"dimlama-tovuq","dolma":"dolma","domik-qaymoq":"qaymoq","donut":"donut","donut-glazur":"donut","doshirak-pishloq":"ramen","dumba":"dumba","echki":"echki","edamame":"edamame","ehrmann-desert":"yogurt","ehrmann-kokteyl":"yogurt","ehrmann-protein":"yogurt","ejevika":"ejevika","ekler":"ekler","energetik":"energetik","espresso":"kofe","falafel":"falafel","fanta":"fanta","fanta-zero":"fanta","ferrero-rocher":"konfet","feyxoa":"feyxoa","finik":"finik","fitkit-cake":"protein-pechenye","flash-up":"energetik","forel":"forel","funduk":"funduk","funduk-qovurilgan":"funduk","fuze-tea":"choy-sovuq","geyner":"geyner","gilos":"gilos","gilos-konserva":"konserva-gilos","gorilla":"energetik","gosht-dimlangan-konserva":"dimlama-konserva","gosht-quritilgan":"jerki","goshtli-non":"goshtli-non","granola":"granola","granola-batonchik":"granola-batonchik","granola-uy":"granola","grechka":"grechka","grechka-gosht":"grechka-gosht","grechka-sutli":"grechka-sut","grechka-xom":"grechka","greypfrut":"greypfrut","grilyazh":"konfet","guava":"guava","gulkaram":"gulkaram","gulkaram-qaynatilgan":"gulkaram","gulyash":"jarkop","gumma":"pirojki","guruch-jigarrang-xom":"guruch-jigarrang-quruq","guruch-lapsha":"guruch-lapsha","guruch-qovurilgan":"qovurilgan-guruch","guruch-xlebets":"xlebets","halim":"halim","haribo":"jele-konfet","hasip":"hasip","holva-kunjut":"holva-tahin","ikra":"ikra","ikra-baqlajon":"ikra-sabzavot","ikra-qovoqcha":"ikra-sabzavot","inmarko-eskimo":"eskimo","iriska":"iriska","ismaloq":"ismaloq","ismaloq-qaynatilgan":"ismaloq","issiq-shokolad":"issiq-shokolad","j7-apelsin":"sharbat-meva","jarkop":"jarkop","jele-konfet":"jele-konfet","jigar":"jigar-mol","jigar-kabob":"jigar-kabob","jigar-qovurma":"jigar-qovurma","jiz":"jiz","jusay":"jusay","kafe-baliq-shurva":"baliq-uxa","kafe-kabob":"kabob-mol-qoy","kafe-kartoshka-shurva":"kartoshka-shurva","kafe-losos-steyk":"losos-steyk","kafe-qovurga":"qovurga-grill","kafe-sabzavot-shashlik":"sabzavot-shashlik","kafe-sazan-qovurma":"baliq-qovurma","kakao":"issiq-shokolad","kakao-kukun":"kakao-kukun","kalmar":"kalmar","karam":"karam","karam-qaynatilgan":"karam","karam-salat":"salat-sabzavot","karam-tuzlangan":"karam-tuzlangan","karamel":"ledenets","kartoshka":"kartoshka","kartoshka-qovurma":"kartoshka-qovurdoq","kartoshka-xom":"kartoshka","kashnich":"kashnich","kashtan":"kashtan","kedr-yongogi":"kedr","kefir":"kefir","kefir-qulupnay":"kefir","keks":"biskvit","keks-darchin":"biskvit","kepak":"kepak","kepak-non":"non-bugdoy","keshyu":"keshyu","kesma":"shurva-lapsha","ketchup":"ketchup","kinder-bueno":"kinder-bueno","kinder-shokolad":"shokolad-plitka","kinoa":"kinoa","kinoa-xom":"kinoa-quruq","kirieshki":"suxari","kitkat":"kitkat","kivi":"kivi","klyukva":"klyukva","klyukva-quruq":"quruq-klyukva","kofe":"kofe","kofe#3in1":"kofe-3v1","kofe#kapuchino":"kofe-latte","kofe#latte":"kofe-latte","kok-choy-shakar":"choy-kok-shakar","kok-chuchvara":"kok-chuchvara","kok-piyoz":"kok-piyoz","kok-pomidor":"kok-pomidor","kokat":"kokat","kokos":"kokos","kokos-batonchik":"kokos-batonchik","kokos-qirindi":"kokos-qirindi","kokos-suvi":"kokos-suvi","kola":"kola","kolbasa":"kolbasa","kolbasa-dudlangan":"kolbasa","kolrabi":"kolrabi","kompot":"kompot","konfet":"konfet","konyak":"konyak","koreys-sabzi":"koreys-sabzi","kornfleks":"kornfleks","kotlet":"kotlet","kozinak":"kozinak","krab":"krab","krab-salat":"krab-tayoq","krab-tayoq":"krab-tayoq","kraker":"kraker","krem-pishloq":"krem-pishloq","krendel":"krendel","krevetka":"krevetka","krevetka-panirovka":"krevetka-panirovka","krijovnik":"krijovnik","kruassan":"kruassan","kumkvat":"kumkvat","kungaboqar":"pista","kungaboqar-qovurilgan":"kungaboqar-yadro","kunjut":"kungaboqar-yadro","kunjut-qovurilgan":"kungaboqar-yadro","kurka":"kurka","kurka-kokrak":"kurka","kurka-qiyma":"qiyma","kuskus":"kuskus","kuskus-xom":"kuskus-quruq","kvas":"kvas","lapsha-xom":"makaron-quruq","lavash-non":"lavash-yupqa","lavlagi":"lavlagi","lavlagi-qaynatilgan":"lavlagi","lavlagi-salat":"vinegret","laym":"laym","lays":"chips","lazanya":"lazanya","ledenets":"ledenets","lichi":"lichi","limon":"limon","limon-sharbat":"limon-suvi","limonad":"limonad","limonad-limon":"limonad-uy","lion":"snickers","lipton-ice-tea":"choy-sovuq","losos":"losos-steyk","losos-dudlangan":"losos-dudlangan","lotus-biscoff":"pechenye-qumli","loviya":"loviya","loviya-konserva":"konserva-loviya","loviya-oq":"loviya","loviya-qora":"loviya-qora","loviya-shurva":"loviya-shurva","loviya-tomat":"loviya-tomat","loviya-xom":"loviya-quruq","lyulya":"lyulya","maffin":"maffin","makadamiya":"makadamiya","makaron-butun-don":"makaron-quruq","makaron-butun-don-xom":"makaron-quruq","makaron-gosht":"spagetti","makkajoxori":"makkajoxori","makkajoxori-botqa":"makkajoxori-botqa","makkajoxori-konserva":"konserva-makkajoxori","malina":"malina","mampar":"mampar","mandarin":"mandarin","mango":"mango","mango-quruq":"mango-quruq","manka":"manka","manka-xom":"manka-quruq","marakuya":"marakuya","margarin":"sariyog","marmelad":"marmelad","mars":"mars","marshmallow":"marshmallow","mayiz":"mayiz","mayiz-sariq":"mayiz","mayonez":"mayonez","merci":"konfet","mevali-ichimlik":"mevali-ichimlik","midiya":"midiya","milka":"shokolad-plitka","milka-funduk":"shokolad-plitka","milky-way":"mars","mintay":"baliq-qovurilgan","mirinda":"fanta","mishka-kosolapiy":"konfet","mms":"mms","mms-yongoq":"mms","mol-buyrak":"buyrak","mol-gosht":"mol-gosht","mol-jigar-dim":"jigar-mol","mol-jigar-qov":"jigar-mol","mol-kotlet-grill":"kotlet","mol-miya":"miya","mol-qaynatilgan":"mol-gosht","mol-qiyma":"qiyma","mol-til":"til","mol-tosh":"mol-tosh","mol-yurak":"yurak","monster":"energetik","mosh":"mosh","mosh-nihol":"mosh-nihol","mosh-xom":"mosh-quruq","moshkichiri":"moshkichiri","moshxorda-gostsiz":"moshxorda-goshtsiz","motsarella":"motsarella","murabbo":"murabbo","muzqaymoq":"muzqaymoq-plombir","muzqaymoq-eskimo":"eskimo","mz-eskimo-glazur":"eskimo","mz-eskimo-yongoq":"eskimo","mz-konus-shokolad":"muzqaymoq-rojok","mz-konus-sundae":"muzqaymoq-rojok-sous","mz-light":"muzqaymoq-plombir","mz-makflurri":"makflurri","mz-meva-bar":"muzli","mz-muzli":"muzli","mz-plombir-briket":"muzqaymoq-briket","mz-plombir-stakan":"muzqaymoq-plombir","mz-plombir-vafli":"plombir-vafli","mz-qulupnay":"muzqaymoq-qulupnay","mz-rojok":"muzqaymoq-rojok","mz-sendvich":"muzqaymoq-briket","mz-shakarsiz":"muzqaymoq-plombir","mz-shokolad":"muzqaymoq-shokolad","mz-shokolad-light":"muzqaymoq-shokolad","mz-shokolad-plombir":"muzqaymoq-shokolad","mz-sorbet":"sorbet","mz-stakancha":"plombir-vafli","mz-sundae":"sundae","mz-vafli-briket":"muzqaymoq-briket","mz-vafli-stakan":"vafli-stakancha","mz-vanil":"muzqaymoq-plombir","mz-yogurt":"muzlatilgan-yogurt","mz-yogurt-shokolad":"muzlatilgan-yogurt","mz-yumshoq":"muzqaymoq-yumshoq","nachos-pishloq":"nachos","naggets":"naggets","namatak":"namatak","nektar-mango":"nektar-mango","nektar-nok":"nektar-nok","nektar-orik":"nektar-shaftoli","nektar-shaftoli":"nektar-shaftoli","nektarin":"nektarin","nesquik":"issiq-shokolad","nok":"nok","non-bugdoy":"non-bugdoy","non-jovdar":"non-qora","non-pita":"pita","non-qora":"non-qora","noxat":"noxat","noxat-konserva":"konserva-noxat","noxat-pallali":"noxat","noxat-ragu":"noxat-ragu","noxat-xom":"noxat-quruq","nuga":"nuga","nutella":"nutella","okroshka":"chalop","okun":"chortan","olcha":"gilos","olcha-quruq":"olcha-quruq","olma-sirka":"olma-sirka","oluxori":"oluxori","on-whey":"sport-protein-kukun","ordak":"ordak","orik":"orik","osh-tovuq":"osh-tovuq","ot-gosht":"ot-gosht","pahta":"kefir","pak-choy":"pekin-karam","pankeyk":"pankeyk","papayya":"papayya","parvarda":"parvarda","pastila-meva":"pastila","patisson":"patisson","paxlava":"paxlava","pechenye":"pechenye-qumli","pechenye-anjir":"pechenye-anjir","pechenye-molochnoe":"pechenye-qumli","pechenye-oreo":"pechenye-oreo","pechenye-qumli":"pechenye-qumli","pechenye-sariyog":"pechenye-qumli","pechenye-shokolad":"pechenye-chip","pechenye-suli":"pechenye-suli","pechenye-zanjabil":"pechenye-zanjabil","pekan":"pekan","pekin-karam":"pekin-karam","pelmeni":"pelmeni","pepsi":"kola","pepsi-zero":"kola","perlovka":"perlovka","perlovka-xom":"perlovka-quruq","pesto":"pesto","petrushka":"petrushka","pirog-olcha":"pirog-olcha","pirog-olma":"pirog-olma","pirog-qovoq":"pirog-qovoq","pirojki":"pirojki","pirojnoe-pishloq":"sloyka","pishloq":"pishloq-qattiq","pishloq-chedder":"pishloq-qattiq","pishloq-echki":"pishloq-echki","pishloq-eritilgan":"krem-pishloq","pishloq-feta":"pishloq-brynza","pishloq-gauda":"pishloq-qattiq","pishloq-hochland":"krem-pishloq","pishloq-kok":"pishloq-kok","pishloq-parmezan":"parmezan","pishloq-rikotta":"rikotta","pishloq-shveytsar":"pishloq-qattiq","pishloq-yumshoq":"pishloq-brynza","pista":"pistachio","pista-pistachio-tuzli":"pistachio","pista-qovurilgan":"pista","pita-chips":"pita-chips","pitsa-pishloq":"pitsa-pishloq","pivo":"pivo","pivo-yengil":"pivo","piyoz":"piyoz","piyoz-halqa":"piyoz-halqa","pomelo":"greypfrut","pomidor":"pomidor","popkorn":"popkorn","popkorn-karamel":"popkorn-karamel","popkorn-sariyog":"popkorn","popkorn-yogsiz":"popkorn","porey":"porey","president-brinza":"pishloq-brynza","president-pishloq":"krem-pishloq","president-smetana":"smetana","pringles":"chips-pringles","protein-bar":"protein-batonchik","protein-bar-40":"protein-batonchik","protein-bar-60":"protein-batonchik","protein-izolyat":"sport-protein-kukun","protein-kazein":"sport-protein-kukun","protein-kokteyl-tayyor":"protein-kokteyl","protein-kukun":"sport-protein-kukun","protein-pechenye":"protein-pechenye","protein-rex":"protein-batonchik","protein-rex-tiramisu":"protein-batonchik","pryanik":"pryanik","qahva-shakar":"kofe","qahva-sovuq":"kofe-muzli","qahva-sutli":"kofe-sutli","qahva-sutli-shakar":"kofe-sutli","qalampir":"qalampir","qalampir-dolma":"qalampir-dolma","qalampir-qizil":"qalampir","qand":"qand","qatiq-salat":"salat-qatiq","qaymoq":"qaymoq","qaymoq-10":"qaymoq","qaymoq-kukun":"qaymoq","qaymoq-yogli":"qaymoq","qaynatma-baliq":"baliq-uxa","qazi":"qazi","qizil-baliq-konserva":"qizil-baliq-konserva","qizil-karam":"qizil-karam","qoqi":"qoqi","qorin":"qorin","qovoq":"qovoq","qovoq-qaynatilgan":"qovoq","qovoq-urugi":"kungaboqar-yadro","qovoq-urugi-qovurilgan":"kungaboqar-yadro","qovoqcha":"qovoqcha","qovun-kantalupa":"qovun-kantalupa","qoy-buyrak":"buyrak","qoy-gosht":"qoy-gosht","qoy-jigar-qov":"jigar-mol","qoy-kabob-bolak":"kabob-mol-qoy","qoy-kurak":"mol-tosh","qoy-miya":"miya","qoy-opka":"opka","qoy-qiyma":"qiyma","qoy-son":"qoy-gosht","qoy-til":"til","qoy-yogsiz-dim":"qoy-gosht","qoy-yurak":"yurak","qoymoq":"qoymoq","qoziqorin-qaynatilgan":"shampinon","qoziqorin-veshenka":"veshenka","qulupnay":"qulupnay","qurt":"qurt","quruq-anjir":"quruq-anjir","quruq-nok":"quruq-nok","quruq-olma":"quruq-olma","quruq-orik":"quruq-orik","qushtili":"qushtili","quyon":"quyon","raf":"kofe-latte","raffaello":"konfet","ramen":"ramen","rayhon":"rayhon","red-bull":"energetik","red-bull-zero":"energetik","rench":"rench","rich-sharbat":"sharbat-ananas","roshen-karamel":"ledenets","roshen-shokolad":"shokolad-plitka","rovoch":"rovoch","sabzavot-ragu":"sabzavot-ragu","sabzi":"sabzi","sabzi-qaynatilgan":"sabzi","sabzi-sharbat":"sharbat-sabzi","salat-barg":"salat-barg","salat-sabzavot":"salat-sabzavot","sardina":"sardina","sarimsoq":"sarimsoq","sariyog":"sariyog","sariyogli-sut":"sut","sazan-duxovka":"sazan-duxovka","sazan-grill":"sazan-duxovka","sazan-qovurma":"baliq-qovurma","sdoba":"bulochka","seld":"seld","seld-dudlangan":"seld","selderey":"selderey","selderey-ildiz":"selderey-ildiz","sendvich":"sendvich","sendvich-baget":"sendvich","sendvich-baliq":"sendvich-baliq","sendvich-mol":"sendvich","sendvich-tovuq":"sendvich","sendvich-tunets":"sendvich","sezar-salat":"sezar-salat","sgushyonka":"sgushyonka","shaftoli":"shaftoli","shaftoli-konserva":"konserva-shaftoli","shakar":"shakar","shampinon":"shampinon","sharbat-ananas":"sharbat-ananas","sharbat-greypfrut":"sharbat-greypfrut","sharbat-klyukva":"sharbat-olcha","sharbat-olcha":"sharbat-olcha","sharbat-olma":"sharbat-meva","sharbat-olxori":"sharbat-olxori","shirguruch":"shirguruch","shivit":"shivit","shivit-oshi":"shivit-oshi","shokolad-bodom":"shokolad-bodom","shokolad-oq":"shokolad-oq","shokolad-shirin":"shokolad-plitka","shokolad-sirop":"shokolad-sirop","shokolad-sut":"shokolad-plitka","shokoladli-sut":"shokoladli-sut","sholgom":"sholgom","sholgom-pishgan":"sholgom","shovla":"shovla","shtrudel":"shtrudel","shurva-mol-sabzavot":"shurva-mol","shurva-pomidor":"shurva-pomidor","shurva-qoziqorin":"shurva-qoziqorin","shurva-tovuq-lapsha":"shurva-lapsha","sirniki":"sirniki","sirok":"sirok","sirok-glazur2":"sirok","skumbriya":"skumbriya","sloyka":"sloyka","smetana":"smetana","smorodina-qizil":"smorodina","smorodina-qora":"smorodina","smuzi":"smuzi","smuzi-mango":"smuzi","snickers":"snickers","snickers-krisper":"snickers","snickers-oq":"snickers","solyanka":"shurva-mol","sosiska":"sosiska","sous-pishloqli":"sous-pishloq","sous-sarimsoqli":"sous-oq","sovuq-choy":"choy-sovuq","soya-pishgan":"loviya","soya-sous":"soya-sous","soya-sut":"bodom-sut","spagetti-bolonez":"spagetti","sparja":"sparja","sport-izotonik":"izotonik","sport-izotonik-zero":"izotonik","sport-snickers-marathon":"sport-batonchik","sprite":"limonad","sprite-zero":"limonad","steyk":"steyk","suli":"suli-botqa","suli-quruq":"suli-xom","suli-sutli":"shirguruch","suli-xom":"suli-xom","sumalak":"sumalak","sut":"sut","sut-kokteyl":"sut-kokteyl","sut-kukun":"sut-kukun","sut-oshi":"shurva-lapsha","sut-quyultirilgan":"sut-quyultirilgan","suv":"suv","suxari":"suxari","suzma-salat":"salat-qatiq","tahini":"tahini","tako":"tako","tandir-gosht":"tandir-gosht","tariq":"tariq","tariq-sutli":"shirguruch","tariq-xom":"tariq-quruq","tartar-sous":"tartar","tarxun":"limonad","tefteli":"tefteli","tilapiya":"baliq-qovurilgan","toblerone":"shokolad-plitka","toffifee":"konfet","tofu":"tofu","tofu-qov":"tofu-qovurilgan","tort":"tort-shokolad","tort#chizkeyk":"chizkeyk","tort-shokolad":"tort-shokolad","tortilya":"lavash-yupqa","tost":"tost","tovuq-boldir-qov":"tovuq-boldir","tovuq-boneless":"naggets","tovuq-grill":"tovuq-duxovka","tovuq-jigar":"jigar-tovuq","tovuq-jigar-qov":"jigar-tovuq","tovuq-kfc":"tovuq-kfc","tovuq-kokrak":"tovuq-kokrak","tovuq-kokrak-duxovka":"tovuq-kokrak-grill","tovuq-kokrak-qov":"tovuq-kokrak-grill","tovuq-kokrak-qozon":"tovuq-qozon","tovuq-kotlet":"kotlet","tovuq-oshqozon":"tovuq-oshqozon","tovuq-qanot":"tovuq-qanot","tovuq-qanot-qov":"tovuq-qanot","tovuq-qaynatilgan":"tovuq-kokrak","tovuq-shirin-nordon":"shirin-nordon-tovuq","tovuq-son-qozon":"tovuq-qozon","tovuq-soya":"shirin-nordon-tovuq","tovuq-yurak":"tovuq-yurak","tr-adana-kabob":"turk-adana","tr-asure":"turk-asure","tr-baklava":"turk-baklava","tr-bulgur-pilavi":"turk-bulgur","tr-cacik":"turk-cacik","tr-choy":"turk-choy","tr-choy-shakar":"turk-choy-shakar","tr-coban-salat":"turk-coban-salat","tr-doner-mol-lavash":"turk-doner-mol","tr-doner-mol-non":"turk-doner-non","tr-doner-tovuq-lavash":"turk-doner-tovuq","tr-ezogelin":"turk-ezogelin","tr-gozleme":"turk-gozleme","tr-irmik-helvasi":"turk-irmik-helvasi","tr-iskender":"turk-iskender","tr-kadayif":"turk-kadayif","tr-karniyarik":"turk-karniyarik","tr-kisir":"turk-kisir","tr-kofte":"turk-kofte","tr-kumpir":"turk-kumpir","tr-kunefe":"turk-kunefe","tr-kuru-fasulye":"turk-kuru-fasulye","tr-lahmajun":"turk-lahmajun","tr-lokma":"turk-lokma","tr-lokum":"turk-lokum","tr-manti":"turk-manti","tr-menemen":"turk-menemen","tr-mercimek":"turk-mercimek","tr-mucver":"turk-mucver","tr-patlican-salatasi":"turk-patlican","tr-pide-goshtli":"turk-pide-gosht","tr-pide-pishloqli":"turk-pide-pishloq","tr-pisi":"turk-pisi","tr-qahva":"turk-qahva","tr-qahva-shakar":"turk-qahva","tr-revani":"turk-revani","tr-sigara-boregi":"turk-sigara-boregi","tr-simit":"turk-simit","tr-su-boregi":"turk-su-boregi","tr-sutlac":"turk-sutlac","tr-tavuk-sis":"turk-tavuk-sis","tr-tulumba":"turk-tulumba","tr-urfa-kabob":"turk-urfa","treska":"baliq-qovurilgan","tuc":"kraker","tunets":"tunets","tunets-yog":"tunets","turp":"turp","turp-oq":"daykon","tushonka":"dimlama-konserva","tut":"tut","tuxum-barak":"tuxum-barak","tuxum-qov-aralash":"tuxum-boltunya","tuzlangan-bodring":"tuzlangan-bodring","tvorog-donador":"tvorog","tvorog-zapekanka":"sirniki","tvorog5":"tvorog","twix":"twix","ugra-osh":"ugra-osh","un":"un","unash":"unash","uy-qoy-duxovka":"qoy-duxovka","uy-tovuq-duxovka":"tovuq-duxovka","vafli":"vafli-belgiya","vafli-belgiya":"vafli-belgiya","vafli-vanil":"vafli-vanil","valio-tvorog":"tvorog","valio-yogurt":"yogurt","vareniki":"vareniki","vatrushka":"bulochka","vinegret":"vinegret","vino":"vino","vino-oq":"vino","vino-shirin":"vino","xalva":"holva-tahin","xantal":"xantal","xonim":"xonim","xummus":"xummus","xummus-uy":"xummus","xurmo-quruq":"xurmo-quruq","yalpiz":"yalpiz","yashil-loviya":"yashil-loviya","yashil-noxat":"yashil-noxat","yasmiq":"yasmiq","yasmiq-shurva":"yasmiq-shurva","yasmiq-tovuq":"yasmiq-shurva","yasmiq-xom":"yasmiq-quruq","yer-nok":"yer-nok","yerfistiq":"yeryongoq","yerfistiq-tuzli":"yeryongoq","yeryongoq-pasta":"yeryongoq-pasta","yog":"yog","yogurt-meva2":"yogurt-meva","yogurt-tabiiy":"yogurt","yogurt-vanil":"yogurt","yogurt-yunon":"yogurt","yongoq":"yongoq-grek","yongoq-mevali-aralash":"aralash-yongoq","yupqa":"yupqa","zanjabil":"zanjabil","zaytun":"zaytun","zaytun-yogi":"zaytun-yogi","zefir":"marshmallow","zigir":"zigir"};
  /* IKONKA-XARITA:OXIR */
  /* v67: fast-food TARMOG'I taomlari (id: tm-<tarmoq>-<tur>-…) — tur bo'yicha mavjud ikonka */
  var TM_ICO = { lavash: 'lavash', shaurma: 'lavash', tvister: 'lavash', donar: 'turk-doner-non', burger: 'burger', chizburger: 'chizburger', hotdog: 'hot-dog', sendvich: 'sendvich', fri: 'kartoshka-fri', naggets: 'naggets', strips: 'naggets', qanot: 'tovuq-qanot', pitsa: 'pitsa-pishloq' };
  function imgFile(fid, vr) {
    if (!fid) return null; var tmx = /^tm-[a-z]+-([a-z]+)-/.exec(fid); if (tmx && TM_ICO[tmx[1]]) return TM_ICO[tmx[1]]; var k = dbAlias[fid] || fid; var xv = vr && IKX[k + '#' + vr]; if (xv) return xv;
    if (String(fid).indexOf('somsa') === 0 || k === 'somsa') return (fid === 'somsa-qovoq' || /qovoq/.test(vr || '')) ? 'somsa-qovoq' : 'somsa-gosht';
    if (k === 'non') return vr === 'buxanka' ? null : (vr === 'patir' ? 'patir' : (vr === 'qatlama' ? 'qatlama' : 'obi-non'));
    if (fid === 'non-oq' || fid === 'non-qora') return IKX[fid] || null;
    return IMGS[fid] || IMGS[k] || IKX[fid] || IKX[k] || null;
  }
  var KAT_ICO = { salat: 'kSalat', shorva: 'kShorva', issiq: 'kGosht', zakuska: 'kZakuska', desert: 'kDesert' };          // ikonkasi yo'q taom: bosh harf o'rniga toifa ikonkasi (menyudan qo'shilganlar — e.ikat)
  function tileFile(file, name, px, hi) {             // rasm fayli nomi bo'yicha (retseptlar: data/uyda-pp.json `ic`); fayl bo'lmasa — oddiy tile
    if (!file) return tileHtml(null, null, name, px, hi); var sz = '--s:' + px + 'px';
    return '<span class="sl-tile" style="' + sz + '"><img src="/assets/ovqat/' + file + (hi ? '-256' : '-128') + '.webp"' + (hi ? '' : ' srcset="/assets/ovqat/' + file + '-128.webp 1x, /assets/ovqat/' + file + '-256.webp 2x"') + ' alt="" width="' + px + '" height="' + px + '" loading="lazy" decoding="async"></span>';
  }
  function tileHtml(fid, vr, name, px, hi, kat) {
    var f = imgFile(fid, vr), sz = '--s:' + px + 'px';
    if (f) return '<span class="sl-tile" style="' + sz + '"><img src="/assets/ovqat/' + f + (hi ? '-256' : '-128') + '.webp"' + (hi ? '' : ' srcset="/assets/ovqat/' + f + '-128.webp 1x, /assets/ovqat/' + f + '-256.webp 2x"') + ' alt="" width="' + px + '" height="' + px + '" loading="lazy" decoding="async"></span>';
    var ik = Y && fid ? Y.iconFor(fid) : null; if (!ik && kat && KAT_ICO[kat]) ik = KAT_ICO[kat];
    if (!ik) { var fo = baseOf(fid ? foodById(fid) : null); ik = (fo && TYPE_ICO[fo.t]) || 'bowl'; }          // harf-zaglushka YO'Q: turi bo'yicha (yoki umumiy idish) ikonka
    if (ik) return '<span class="sl-tile sl-ti2" style="' + sz + '" aria-hidden="true">' + ico(ik) + '</span>';
    var h = 0, n = String(name || '?'); for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 360;
    return '<span class="sl-tile sl-tl" style="' + sz + ';--h:' + h + '" aria-hidden="true"><b>' + esc(n.charAt(0).toUpperCase()) + '</b></span>';
  }
  var WDN = { uz: ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'], ru: ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'] };
  function entryRow(e, date) {
    var f = e.fid ? foodById(e.fid) : null, base = f && f.al ? (foodById(f.al.f) || f) : f, name = entNm(e) || '?', isNew = seenFood && !seenFood[e.id], lb = '';
    if (f && f.fam && e.vr) lb = S.famLabel(f, e.vr, e.sz, lang) || '';
    return '<button type="button" class="sl-row' + (isNew ? ' rz-new' : '') + '" data-act="editfood" data-d="' + date + '" data-id="' + e.id + '"><span class="m"><span class="nm">' + esc(name + adName(e)) + '</span><span class="tm">' + esc(portionText(e) + (lb ? ' · ' + lb : '')) + (e.est && !e.fid ? ' · ' + esc(T('aEst')) : '') + '</span></span><span class="am">' + (e.est && !e.fid ? '≈ ' : '') + fmt(e.kcal) + '</span></button>';
  }
  /* bazada yo'q (rasm/AI, matn) yozuvi uchun ikonka: nomi bazadagi taomga mos kelsa, o'sha taom id'si (ifid) — kkal o'zgarmaydi, faqat rasm.
     Yangi yozuvda saqlash paytida qo'yiladi; eskilarida baza yuklangach bir marta topilib saqlanadi. */
  function foldNm(x) { return String(x || '').toLowerCase().replace(/[ʻʼ'’`‘]/g, '').replace(/ё/g, 'е').replace(/[^a-zа-яўқғҳ0-9]+/g, ' ').trim(); }
  function iconMatch(nom) {
    if (dbState !== 2) return null; var q = String(nom || '').split(/[(·,]/)[0].trim(); if (q.length < 3) return null;
    try { var r = S.search(allFoods(), q, { limit: 3 }), b = foldNm(q); for (var i = 0; i < r.length; i++) { var f = r[i]; if (!f || f.custom || !imgFile(f.id, null)) continue; var a = foldNm(f.n), c = foldNm(f.r); if (a === b || c === b || a.indexOf(b + ' ') === 0 || c.indexOf(b + ' ') === 0 || b.indexOf(a + ' ') === 0 || (c && b.indexOf(c + ' ') === 0)) return f.id; } } catch (e) {}
    return null;
  }
  function lev1(a, b) { if (a === b) return 0; if (Math.abs(a.length - b.length) > 1) return 2; var i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return 2; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return d + (a.length - i) + (b.length - j); }
  function menuMatch(nom) {                         // «Menyudan tanlash»: menyu nomi → bazadagi taom. 1) to'liq/so'z boshi mosligi; 2) birinchi 1–2 so'z (rus menyusi: «Борщ с говядиной» → Borsh), bitta harf farqi (borsch/borsh). Bo'lim mosligini KalkiMenyu.plan tekshiradi.
    if (dbState !== 2) return null; var q = String(nom || '').split(/[(·,]/)[0].trim(); if (q.length < 3) return null;
    var foods = allFoods(), b = foldNm(q), firstW = function (x) { return foldNm(x).split(' ')[0] || ''; };
    var ok = function (f, bb) { var a = foldNm(f.n), c = foldNm(f.r); return a === bb || c === bb || a.indexOf(bb + ' ') === 0 || c.indexOf(bb + ' ') === 0 || bb.indexOf(a + ' ') === 0 || (c && bb.indexOf(c + ' ') === 0) || (f.a || []).some(function (x) { return foldNm(x) === bb; }); };
    try {
      var r = S.search(foods, q, { limit: 3 }); for (var i = 0; i < r.length; i++) if (r[i] && !r[i].custom && ok(r[i], b)) return r[i];
      var ws = b.split(' ').filter(function (w) { return w.length >= 3; });
      for (var n = Math.min(2, ws.length); n >= 1; n--) {
        var qq = ws.slice(0, n).join(' '); if (qq.length < 4) continue; var rr = S.search(foods, qq, { limit: 3 });
        for (var k = 0; k < rr.length; k++) { var f = rr[k]; if (!f || f.custom) continue; if (ok(f, qq)) return f;
          if (n === 1 && k === 0 && qq.length >= 5 && [f.n, f.r].concat(f.a || []).some(function (x) { return lev1(firstW(x), qq) <= 1; })) return f; }
      }
    } catch (e) {}
    return null;
  }
  function iconFid(e) { if (!e || e.fid) return null; if (e.ifid !== undefined) return e.ifid; if (dbState !== 2) return null; e.ifid = iconMatch(e.name) || ''; save(); return e.ifid; }

  /* ---------- «Mening tartibim» + «Oqsil maqsadi» (v48; maket ~/tartib-maket.html; hisob — S.mealBudgets / S.protein; manbalar — docs/tartib.md) ---------- */
  var TT_MODES = ['std', 'kech', 'nobf', 'erkin'], TT_IC = { std: 'mlBowl', kech: 'mlMoon', nobf: 'cup', erkin: 'spark' }, TT_C = { std: 'gr', kech: 'bl', nobf: 'ye', erkin: 'pu' };
  function ttMode() { return S.tartibOf(st && st.profile); }
  function ttName(m) { return T('tt_' + m); }
  function protKg() { var kg = S.currentWeight(st); try { if (window.KalkiPlato && st.weights.length) { var sm = KalkiPlato.summary(st.weights, todayStr(), 0, Dt); if (sm) kg = sm.kg; } } catch (e) {} return kg; }          // trend vazni (bor bo'lsa)
  function protNow() { return S.protein(st.profile, protKg()); }
  function nowMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function mbOf(date) {                               // bugungi ovqat budjetlari (o'tgan kunlarda — yo'q); kunlik limit: me'yor + ortiqcha qadam krediti (halqadagi bilan bir xil)
    var t = todayStr(); if (date !== t || ttMode() === 'erkin') return null;
    var x = S.dayOf(st, t) || { food: [], steps: 0 }, pl = planNow(), pr = st.profile, ea = {}; S.MEALS.forEach(function (m) { ea[m] = S.sumEntries(x.food.filter(function (e) { return e.meal === m; })).kcal; });
    var r = S.mealBudgets({ limit: S.dayPlan(st, t).limit, mode: ttMode(), eaten: ea, min: nowMin() });
    return r.meals && !r.dayOver ? r : null;          // kunlik jami oshsa — budjetlar ko'rsatilmaydi (oddiy holat)
  }
  function ttTilesHtml(m, lim) {                       // v50: foiz/chiziq o'rniga — shu odamning REAL kunlik me'yoridan kkal (nonushtasizda nonushta «—» xira)
    var x = S.mealSplit(lim, m); if (!x) return '';
    return '<span class="tt-ex">' + S.MEALS.map(function (k) { var z = S.TARTIB[m][k] === 0; return '<span class="' + (z ? 'z' : '') + '"><b>' + (z ? '—' : fmt(x[k])) + '</b>' + esc(T('ttL_' + k)) + '</span>'; }).join('') + '</span>';
  }
  function ttOptsHtml(sel, act) { /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    var lim = planNow().target;
    return '<div class="tt-opts" role="radiogroup" aria-label="' + esc(T('ttQ')) + '">' + TT_MODES.map(function (m) {
      var on = m === sel;
      return '<button type="button" class="tt-opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-act="' + act + '" data-k="' + m + '"><span class="tt-oh"><span class="sl-ci fc-' + TT_C[m] + '">' + ico(TT_IC[m]) + '</span><span class="m"><b>' + esc(ttName(m)) + '</b></span><span class="tt-rd" aria-hidden="true"></span></span>' + ttTilesHtml(m, lim) + '</button>';
    }).join('') + '</div>';
  }
  var tv = null;
  function ttSheetHtml() { return shHead(T('ttQ')) + '<p class="rz-p tt-sub">' + esc(T('ttSub')) + '</p>' + ttOptsHtml(tv.sel, 'ttpick') + '<div class="rz-actions"><button type="button" class="rz-btn primary" data-act="ttsave">' + esc(T('ttSave')) + '</button></div><p class="rz-mut sm tt-hint">' + esc(T('ttHint', { k: fmt(planNow().target) })) + '</p>'; }
  function openTartib() { tv = { sel: ttMode() }; if (ftOpenNow()) closeFeats(true); openSheet('tartib', ttSheetHtml()); }
  function ttSet(m, from) { if (!S.TARTIB.hasOwnProperty(m)) return; st.profile.tartib = m; prefs().ttAsked = 1; stEv('tartib_tanlandi', m); save(); }
  function ttCardHtml() {                              // mavjud foydalanuvchilarga BIR MARTA (yopsa qaytmaydi): «Qanday ovqatlanasiz?»
    if (!st || !st.setup || st.profile.tartib || prefs().ttAsked || appDays() < 5) return '';          // v50: faqat 5+ kun ishlatgan va kamida 3 kun ovqat yozganlarga
    var nd = 0; Object.keys(st.days).forEach(function (d) { var x = st.days[d]; if (x && x.food && x.food.length) nd++; }); if (nd < 3) return '';
    return '<section class="rz-card tt-card" id="ttCard"><button type="button" class="tt-cb" data-act="ttopen"><span class="sl-ci fc-bl">' + ico('mlMoon') + '</span><span class="m"><b>' + esc(T('ttCardT')) + '</b><span>' + esc(T('ttCardS')) + '</span></span>' + ico('chev', 'r') + '</button><button type="button" class="rz-x tt-cx" data-act="ttno" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></section>';
  }
  /* oqsil kartasi (BJU qatori shu yerga birlashdi): «Oqsil 62 / 110 g», ko'k chiziq, maslahat (hozirgi/keyingi ovqat vaqtiga qolgan oqsil + bazadan misol), yog' va uglevod plitkalari */
  function protEx(need) {          // v106: misol — farqdan HISOBLANGAN porsiya (assets/kalkifit-tavsiya.js: bazadagi qiymat bo'yicha farqning 80–150 %, «Yemaydiganlarim» hisobga olinadi)
    var KT = window.KalkiTavsiya; if (!KT || dbState !== 2 || !(need >= 5)) return null;
    var r = KT.opts('P', need, lang === 'ru' ? 'ru' : 'uz', { seed: Dt.daysBetween('2026-01-01', todayStr()), n: 1 }); return r.generic ? null : { x: r.first };
  }
  function protShare(tot, pg, mb) {                   // qolgan oqsil → hozirgi (yoki keyingi) ovqat vaqtiga, qolgan kkal budjeti ulushida; erkin tartibda — kunlik
    var left = Math.round(pg.g - tot.p), m = null, part = left; if (left <= 0 || !mb) return { m: null, part: Math.max(0, left), left: left };
    var now = mb.now || mealNow(), rest = S.MEALS.filter(function (k) { return mb.meals[k].state !== 'past' && mb.meals[k].budget > 0; }); m = rest.indexOf(now) > -1 ? now : rest[0];
    if (m) { var sum = rest.reduce(function (a, k) { return a + mb.meals[k].left; }, 0); part = sum > 0 ? Math.max(5, Math.round(left * mb.meals[m].left / sum / 5) * 5) : left; }
    return { m: m, part: part, left: left };
  }
  /* «Oqsil maqsadi» oynasi: avtomatik (1,6 / 1,2 g/kg) yoki qo'lda 60–250 g (10 g qadam) */
  var pgv = null;
  function pgSheetHtml() {
    var a = S.protein(Object.assign({}, st.profile, { protG: null }), protKg());
    return shHead(T('pgT')) + '<p class="rz-p">' + esc(T('pgH')) + '</p><div class="sl-stp pg-stp"><button type="button" class="sl-pill" data-act="pgm" data-d="-10" aria-label="−10 ' + esc(T('gram')) + '"' + (pgv.g <= 60 ? ' disabled' : '') + '>' + ico('minus') + '</button><b id="pgVal">' + pgv.g + ' ' + T('gram') + '</b><button type="button" class="sl-pill" data-act="pgm" data-d="10" aria-label="+10 ' + esc(T('gram')) + '"' + (pgv.g >= 250 ? ' disabled' : '') + '>' + ico('plus') + '</button></div>' +
      '<p class="rz-mut sm pg-auto">' + esc(T('pgAutoV', { g: a.auto, k: dec(a.perKg, 1), w: dec(a.ref, 1) })) + '</p><div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="pgauto">' + esc(T('pgReset')) + '</button><button type="button" class="rz-btn primary" data-act="pgsave">' + esc(T('ttSave')) + '</button></div>';
  }
  function openProtG() { pgv = { g: protNow().g }; openSheet('protg', pgSheetHtml()); }

  function protDays(days) { var n = 0; (days || []).forEach(function (d) { var x = S.dayOf(st, d); if (x && x.food && x.food.length >= 2 && S.sumEntries(x.food).p >= protNow().g) n++; }); return n; }
  function protStat() {                               // anonim: kecha oqsil maqsadiga yetildimi (kuniga bitta hodisa; faqat yozuv bo'lgan kun)
    var y = Dt.addDays(todayStr(), -1), pr = prefs(); if (!st || !st.setup || pr.oqK === y) return; var x = S.dayOf(st, y); pr.oqK = y; save(); if (!x || !x.food || x.food.length < 2) return;
    stEv('oqsil_kun', S.sumEntries(x.food).p >= protNow().g ? 'ha' : 'yoq'); stEv('tartib_kun', ttMode());
  }
  /* v63 (maket ~/tarix-maket.html): «Bugungi ovqatlar» — VAQT CHIZIG'I. Chapda gradient chiziq + ovqat vaqti nuqtasi; to'lgan karta: ikonka, nom, «08:10 · 4 ta mahsulot» (birinchi yozuv vaqti), o'ngda mini halqa (52 px, ichida kkal;
     to'lishi = shu ovqat budjeti — «Kun tartibi» bo'lmasa kunlik limitdan ulush) va «+»; mahsulot qatori: rasm, nom, miqdor (2-qator), kkal.
     BIR XIL mahsulot (taom + variant + o'lcham) bir ovqat vaqtida bitta qatorga birlashadi («Olma ×3», miqdor/kkal yig'indisi) — faqat KO'RINISH, yozuvlar o'zgarmaydi; bosilsa alohida yozuvlar ro'yxati (tahrir/o'chirish).
     > 4 qator — yig'ilgan (ustma-ust rasmlar + «Ochish ›»). Bo'sh ovqat vaqti — ixcham qator: ikonka, nom, «~900 kkal qoldirilgan» / «Hali yo'q», «↺ Kechagidek», «+». */
  var ML_IC = { b: 'mlSun', l: 'mlBowl', d: 'mlMoon', s: 'mlSnack' }, mlOpen = {}, ML_FULL = 4;
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function plRu(n, a, b, c) { var m = n % 100, k = n % 10; return m > 10 && m < 15 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c; }
  function cntTxt(n) { return n + ' ' + (lang === 'ru' ? plRu(n, 'продукт', 'продукта', 'продуктов') : T('tlUnit')); }
  function mealTime(list, date) {                    // birinchi yozuv vaqti: faqat shu kunning o'zida yozilgan bo'lsa (keyin qo'shilgan eski kun yozuvi soxta vaqt ko'rsatmasin)
    var t = 0; list.forEach(function (e) { var ts = +e.ts; if (ts > 1e11 && (!t || ts < t)) t = ts; }); if (!t) return '';
    var d = new Date(t); return Dt.ymd(d.getFullYear(), d.getMonth() + 1, d.getDate()) === date ? two(d.getHours()) + ':' + two(d.getMinutes()) : '';
  }
  function mlName(e) { return (entNm(e) || '?') + adName(e); }
  function mlQty(e) { var f = e.fid ? foodById(e.fid) : null, lb = f && f.fam && e.vr ? (S.famLabel(f, e.vr, e.sz, lang) || '') : '', q = portionText(e); return q + (lb ? ' · ' + lb : ''); }
  function mlGroups(list) {                          // bir xil mahsulotlar → bitta qator (birinchi paydo bo'lish tartibida)
    var out = [], idx = {};
    list.forEach(function (e) { var k = (e.fid || ('n:' + String(e.name || '').toLowerCase())) + '|' + (e.vr || '') + '|' + (e.sz || '') + '|' + (e.ad ? JSON.stringify(e.ad) : ''); if (idx[k] == null) { idx[k] = out.length; out.push({ es: [] }); } out[idx[k]].es.push(e); });
    return out;
  }
  function mlGroupQty(es) {                          // birlashgan miqdor: bir xil birlik — qty yig'indisi; aks holda gramm yig'indisi; matnli porsiya — «a + b»
    var e0 = es[0], g = 0, q = 0; es.forEach(function (e) { g += num(e.g); q += num(e.qty); });
    if (!e0.fid && e0.pt) return es.map(portionText).join(' + ');
    var same = e0.unit && e0.unit !== 'g100' && es.every(function (e) { return e.unit === e0.unit; });
    return mlQty(same ? Object.assign({}, e0, { qty: q, g: g }) : Object.assign({}, e0, { unit: 'g100', g: g, pt: null }));
  }
  var hlId = null;
  function mlRow(e, date) {
    var isNew = seenFood && !seenFood[e.id], q = mlQty(e), name = mlName(e);
    return '<div class="ml-sw" data-id="' + e.id + '"><span class="ml-del" aria-hidden="true">' + ico('trash') + '</span><button type="button" class="sl-row ml-r' + (isNew ? ' rz-new' : '') + (hlId === e.id ? ' ml-hl' : '') + '" data-act="editfood" data-d="' + date + '" data-id="' + e.id + '">' + tileHtml(e.fid || iconFid(e), e.vr, name, 38, false, e.ikat) +
      '<span class="ml-t"><span class="nm">' + esc(name) + '</span>' + (q || e.aq ? '<span class="tm">' + esc((q || '') + (e.aq ? (q ? ' · ' : '') + T('aqShort') : '')) + '</span>' : '') + '</span><span class="am"><b>' + ((e.est && !e.fid) || e.aq ? '≈ ' : '') + fmt(e.kcal) + '</b><small>' + esc(T('kcal')) + '</small></span></button></div>';
  }
  function mlGroupRow(g, date) {
    if (g.es.length === 1) return mlRow(g.es[0], date);
    var e0 = g.es[0], name = mlName(e0), kc = 0, est = false, isNew = false; g.es.forEach(function (e) { kc += num(e.kcal); if (e.est && !e.fid) est = true; if (seenFood && !seenFood[e.id]) isNew = true; });
    return '<div class="ml-gw"><button type="button" class="sl-row ml-r ml-g' + (isNew ? ' rz-new' : '') + '" data-act="mlgrp" data-d="' + date + '" data-ids="' + g.es.map(function (e) { return e.id; }).join(',') + '" aria-label="' + esc(name + ' ×' + g.es.length + '. ' + T('tlGrpOpen')) + '">' + tileHtml(e0.fid || iconFid(e0), e0.vr, name, 38, false, e0.ikat) +
      '<span class="ml-t"><span class="nm">' + esc(name) + '<span class="x2">×' + g.es.length + '</span></span><span class="tm">' + esc(mlGroupQty(g.es)) + '</span></span><span class="am"><b>' + (est ? '≈ ' : '') + fmt(kc) + '</b><small>' + esc(T('kcal')) + '</small></span></button></div>';
  }
  var ringPend = {};
  function mlRing(key, frac, kcal, m, label) {              // v71: ovqat vaqti — o'ngda katta kkal (halqa o'rniga)
    return '<span class="ml-k ml-' + m + '" role="img" aria-label="' + esc(label || (fmt(kcal) + ' ' + T('kcal'))) + '"><b class="k">' + fmt(Math.round(kcal)) + '</b><small>' + esc(T('kcal')) + '</small></span>';
  }
  function mealsHtml(date) {
    var x = S.dayOf(st, date) || { food: [] }, limit = Math.max(1, S.dayPlan(st, date).limit || 1), h = '<section class="sl-meals tl">', mb = mbOf(date), nobf = ttMode() === 'nobf', mx = 0;
    S.MEALS.forEach(function (m) {
      var list = x.food.filter(function (e) { return e.meal === m; }), sum = S.sumEntries(list).kcal, yb = S.kechagidekOk(st, date, m), ic = '<span class="ml-ic ml-' + m + '" aria-hidden="true">' + ico(ML_IC[m]) + '</span>', dot = '<span class="tl-dot ml-' + m + '" aria-hidden="true"></span>';
      var bm = mb ? mb.meals[m] : null, isNow = !!(mb && mb.now === m), tag = isNow ? '<span class="ml-now">' + esc(T('mbNow')) + '</span>' : '', nc = isNow ? ' now' : '', sty = ' style="--mx:' + (mx++) + '"';          // v48: ovqat vaqti budjeti («Mening tartibim»)
      if (!list.length && nobf && m === 'b') return;          // «Nonushta qilmayman»: bo'sh nonushta kartasi ham chiqmaydi
      if (!list.length) {
        var sub = bm ? T('tlRes', { k: fmt(Math.round((isNow && bm.left > 0 ? bm.left : bm.budget) / 50) * 50) }) : T('tlNo');
        h += '<section class="sl-meal ml tl-m empty' + nc + '" data-m="' + m + '"' + sty + '>' + dot + '<button type="button" class="ml-empty" data-act="addto" data-m="' + m + '" data-d="' + date + '" aria-label="' + esc(T('mealAdd_' + m)) + '">' + ic + '<span class="m"><b>' + esc(mealName(m)) + tag + '</b><span>' + esc(sub) + '</span></span></button>' +
          '<span class="ml-ac">' + (yb ? '<button type="button" class="ml-yb" data-act="yday" data-m="' + m + '" data-d="' + date + '">' + ico('undo') + '<span>' + esc(T('tplYest')) + '</span></button>' : '') + '<button type="button" class="ml-add" data-act="addto" data-m="' + m + '" data-d="' + date + '" aria-label="' + esc(T('add') + ': ' + mealName(m)) + '">' + ico('plus', '', 2.4) + '</button></span></section>'; return;
      }
      var gs = mlGroups(list), key = date + m, open = mlOpen[key] || gs.length <= ML_FULL, tm = mealTime(list, date), frac = bm ? (bm.budget > 0 ? bm.eaten / bm.budget : 1) : sum / limit;
      var subTxt = (tm ? '<span class="ti">' + esc(tm) + ' ·</span> ' : '') + '<span class="ct">' + esc(cntTxt(gs.length)) + '</span>', took = bm && bm.over > 0 && mb.took[m] ? '<span class="ml-bs">' + esc(T('mbTook', { k: fmt(bm.over), m: T('mlA_' + mb.took[m].to) })) + '</span>' : '';
      var body;
      if (open) body = '<div class="sl-ents ml-rows">' + gs.map(function (g) { return mlGroupRow(g, date); }).join('') + (gs.length > ML_FULL ? '<button type="button" class="ml-more ml-less" data-act="mlless" data-m="' + m + '" data-d="' + date + '"><span>' + esc(T('tlLess')) + '</span>' + ico('chev', 'u') + '</button>' : '') + '</div>';
      else body = '<button type="button" class="ml-stack" data-act="mlmore" data-m="' + m + '" data-d="' + date + '" aria-label="' + esc(mealName(m) + ': ' + T('tlOpen')) + '"><span class="stk" aria-hidden="true">' + gs.slice(0, 4).map(function (g) { var e = g.es[0]; return '<i>' + tileHtml(e.fid || iconFid(e), e.vr, mlName(e), 34, false, e.ikat) + '</i>'; }).join('') + (gs.length > 4 ? '<i class="mo">+' + (gs.length - 4) + '</i>' : '') + '</span><em>' + esc(T('tlOpen')) + ' ›</em></button>';
      h += '<section class="sl-meal ml tl-m' + nc + '" data-m="' + m + '"' + sty + '>' + dot + '<div class="sl-mh ml-h" data-m="' + m + '" data-d="' + date + '">' + ic + '<span class="m"><b>' + esc(mealName(m)) + tag + '</b><span class="ml-sub">' + subTxt + '</span>' + took + '</span>' +
        mlRing('ml:' + date + m, frac, sum, m, bm ? T('mbOf', { e: fmt(bm.eaten), b: fmt(bm.budget) }) : '') + '<button type="button" class="ml-add" data-act="addto" data-m="' + m + '" data-d="' + date + '" aria-label="' + esc(T('add') + ': ' + mealName(m)) + '">' + ico('plus', '', 2.4) + '</button></div>' + body + '</section>';
    });
    if (mb && mb.note && mb.now) { var fr = mb.note.from.map(function (k) { return T('mlA_' + k); }), xs = fr.join(T('mbAnd')); h += '<p class="ml-note" id="mbNote">' + esc(T('mbNote', { x: lang === 'ru' ? xs : xs.charAt(0).toUpperCase() + xs.slice(1), k: fmt(mb.note.k), m: T('mlD_' + mb.now) })) + '</p>'; }          // «Nonushta va tushlikdan tejalgan 100 kkal kechki ovqatga o'tdi» (≥ 50 kkal)
    return h + '</section>';
  }
  /* bir xil mahsulotlar ro'yxati (birlashgan qator bosilganda): har yozuv alohida — tahrirlash yoki o'chirish */
  function mlGrpHtml(date, ids) {
    var x = S.dayOf(st, date), es = (x ? x.food : []).filter(function (e) { return ids.indexOf(e.id) > -1; }); if (!es.length) return '';
    var kc = 0; es.forEach(function (e) { kc += num(e.kcal); });
    return shHead(mlName(es[0]) + ' ×' + es.length) + '<p class="rz-p sm rz-mut">' + esc(T('tlGrpTot', { q: mlGroupQty(es), k: fmt(kc) })) + '</p><div class="ml-gl" data-d="' + date + '" data-ids="' + es.map(function (e) { return e.id; }).join(',') + '">' + es.map(function (e) {
      var q = mlQty(e); return '<div class="ml-gr"><button type="button" class="sl-row ml-r" data-act="editfood" data-d="' + date + '" data-id="' + e.id + '">' + tileHtml(e.fid || iconFid(e), e.vr, mlName(e), 36, false, e.ikat) + '<span class="ml-t"><span class="nm">' + esc(q || mlName(e)) + '</span></span><span class="am">' + (e.est && !e.fid ? '≈ ' : '') + fmt(e.kcal) + '</span></button><button type="button" class="ml-gx" data-act="mlgdel" data-d="' + date + '" data-id="' + e.id + '" aria-label="' + esc(T('tlGrpDel') + ': ' + (q || mlName(e))) + '">' + ico('trash') + '</button></div>'; }).join('') + '</div>' + okBtn();
  }
  /* chapga surish → o'chirish (Bekor qilish bilan); vertikal aylantirish xalaqit bermaydi */
  (function () {
    var sw = null;
    root.addEventListener('touchstart', function (e) { var r = e.target.closest && e.target.closest('.ml-sw'); if (!r || e.touches.length !== 1) { sw = null; return; } sw = { el: r, b: r.querySelector('.ml-r'), x: e.touches[0].clientX, y: e.touches[0].clientY, on: false, dx: 0 }; }, { passive: true });
    root.addEventListener('touchmove', function (e) {
      if (!sw) return; var dx = e.touches[0].clientX - sw.x, dy = e.touches[0].clientY - sw.y;
      if (!sw.on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; } if (dx < -10 && Math.abs(dx) > Math.abs(dy)) { sw.on = true; sw.el.classList.add('drag'); } else return; }
      if (e.cancelable) e.preventDefault(); sw.dx = Math.min(0, dx); sw.b.style.transform = 'translateX(' + Math.max(-160, sw.dx) + 'px)'; sw.el.classList.toggle('arm', sw.dx < -80);
    }, { passive: false });
    var end = function () {
      if (!sw) return; var s0 = sw; sw = null; if (!s0.on) return; s0.el.classList.remove('drag', 'arm'); s0.b.addEventListener('click', function k(ev) { ev.stopPropagation(); ev.preventDefault(); s0.b.removeEventListener('click', k, true); }, true); setTimeout(function () { s0.b.style.transform = ''; }, 0);
      if (s0.dx < -80) { var id = +s0.el.getAttribute('data-id'), d = s0.b.getAttribute('data-d'); s0.el.classList.add('gone'); setTimeout(function () { var rm = S.removeFood(st, d, id); commit(); vib(); toast(T('del1'), function () { S.restoreFood(st, d, rm); commit(); }, true); }, reduce ? 0 : 200); }
    };
    root.addEventListener('touchend', end); root.addEventListener('touchcancel', end);
  })();
  function mealRepeatSheet(date, m) {
    var x = S.dayOf(st, date), n = x ? x.food.filter(function (e) { return e.meal === m; }).length : 0; if (!n) return;
    openSheet('mealrep', shHead(T('mealRepT') + ': ' + mealName(m)) + '<p class="rz-p">' + esc(T('mealRepD')) + '</p><div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="sheetclose">' + esc(T('cancel')) + '</button><button type="button" class="rz-btn primary" data-act="mealrep" data-m="' + m + '" data-d="' + date + '">' + esc(T('mealRepT')) + '</button></div>');
  }
  function mealRepeat(date, m) {
    var x = S.dayOf(st, date), t = todayStr(), added = []; if (!x) return;
    boFirst('kechagidek'); stEv('ovqat_qoshildi', 'odatdagi');
    x.food.filter(function (e) { return e.meal === m; }).forEach(function (e) { var c = {}; ['fid', 'name', 'pt', 'meal', 'unit', 'qty', 'g', 'kcal', 'p', 'f', 'c', 'est', 'vr', 'sz', 'vn', 'vf', 'ad'].forEach(function (k) { if (e[k] != null) c[k] = e[k]; }); c.ts = nowTs(); added.push(S.addFood(st, t, c)); });
    kit.closeSheet(); commit(); vib(); toast(T('saved'), function () { added.forEach(function (it) { S.removeFood(st, t, it.id); }); commit(); }, true);
  }
  /* Android ilovasi: yangi versiya (/ilova/versiya.json) — ilova tilida, mavzuga mos karta; «Keyinroq» → 3 kun ko'rinmaydi.
     Faqat ilova build ≥ 5 (1.0.3+) bo'lsa: eski ilovalarda native banner bor edi (ikki marta chiqmasin). */
  var upd = null, UPD_KEY = 'kalki_upd_later', UPD_DAYS = 3;
  function updLater() { try { return JSON.parse(localStorage.getItem(UPD_KEY) || 'null'); } catch (e) { return null; } }
  function updCheck() {
    var N = window.KalkiNative; if (!N || !N.isApp() || !N.appInfo) return;
    N.appInfo().then(function (a) {
      if (a && a.version) { var pv = lsGet('kalki_app_ver'); if (pv && pv !== a.version) stEv('ilova_yangilandi', a.version); try { localStorage.setItem('kalki_app_ver', a.version); } catch (e) {} appVer = a.version + ' (' + a.build + ')'; if (view === 'profile' && !kit.sheetKind()) render(); }
      if (!a || a.build < 5) return;
      fetch('/ilova/versiya.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (v) {
        if (!v || !(+v.versionCode > a.build) || !v.apk) return; var l = updLater(); if (l && l.c === +v.versionCode && Date.now() - (+l.t || 0) < UPD_DAYS * DAY_MS) return;
        upd = v; if (view === 'today' && !kit.sheetKind()) render();
      }).catch(function () {});
    });
  }
  function updCardHtml() { return upd ? '<section class="rz-card sl-upd" id="updCard"><b>' + esc(T('updT')) + '</b><span class="b"><button type="button" class="rz-btn sm primary" data-act="updgo">' + esc(T('updGo')) + '</button><button type="button" class="rz-btn sm ghost" data-act="updlater">' + esc(T('updLater')) + '</button></span></section>' : ''; }
  /* ---------- v69: KONTEKSTLI CHIPLAR — bitta ixcham chip, yopilsa shu holat uchun boshqa chiqmaydi ----------
     «Mening kosam» — porsiya oynasida (vSugHtml); pastdagilar Bugun'da asosiy tugma ustida (#rzChip): «Odatdagilarga saqlash» (2+ marta yozilgan taom, taom uchun bir marta),
     «Kechki ovqat tanlash» (17:00 dan keyin kechki ovqat bo'sh — kuniga bir marta), «Haftangiz tayyor» (haftada bir marta, 3+ kun yozuv; yakshanba kartasi bo'lsa chiqmaydi). Prefs: prefs().chip = { od: {fid:1}, kd: sana, hf: hafta } */
  var chipEl = null, chipKey = null, chipPend = null, chipSeen = {};
  function chipPf() { var p = prefs(); return p.chip || (p.chip = { od: {} }); }
  var chipInT = 0;
  function chipHide() { chipKey = null; if (chipEl) chipEl.hidden = true; clearTimeout(chipInT); var ci = $('#rzChipIn'); if (ci) ci.remove(); }
  /* v72: «Odatdagilarga saqlash» — KONTEKST chipi: saqlangan ovqat qatorining OSTIDA (oqimda, suzuvchi emas — hech narsani yopmaydi); 6 s dan keyin o'zi yo'qoladi */
  function inlineChipMount() {
    var old = $('#rzChipIn'); if (old) old.remove(); if (chipKey !== 'od' || !chipPend || !chipPend.e || view !== 'today') return false;
    var id = String(chipPend.e.id), row = $('#rzMain [data-act=editfood][data-id="' + id + '"]');
    if (!row) { var gs = $$('#rzMain [data-act=mlgrp]'); for (var i = 0; i < gs.length; i++) if (String(gs[i].getAttribute('data-ids') || '').split(',').indexOf(id) > -1) { row = gs[i]; break; } }
    if (!row) return false; var host = row.closest('.ml-gw') || row, el = document.createElement('div'); el.id = 'rzChipIn'; el.className = 'sl-chipi';
    el.innerHTML = '<button type="button" class="sl-chip" data-act="chipgo">' + ico('star') + '<span>' + esc(T('chOd')) + '</span></button><button type="button" class="sl-chip-x" data-act="chipx" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button>';
    host.after(el); return true;
  }
  function weekKey(t) { return Dt.addDays(t, -S.weekdayIdx(t)); }
  function chipShow(key, label, icon) {
    if (chipKey || kit.sheetKind() || view !== 'today' || fcVis || bxVis()) return false;          // v87: bir xillik kartasi ko'rinsa — chip yo'q          // v75: birinchi ovqat kartasi ko'rinsa — kontekst chip chiqmaydi (almashadi)
    if (key === 'od') { chipKey = 'od'; if (!inlineChipMount()) { chipKey = null; return false; } chipSeen.od = 1; clearTimeout(chipInT); chipInT = setTimeout(function () { if (chipKey === 'od') chipDone('od', true); }, 6000); return true; }
    if (!chipEl) { chipEl = document.createElement('div'); chipEl.id = 'rzChip'; chipEl.className = 'sl-chipf'; root.appendChild(chipEl); }
    chipEl.innerHTML = '<button type="button" class="sl-chip" data-act="chipgo">' + ico(icon) + '<span>' + esc(label) + '</span></button><button type="button" class="sl-chip-x" data-act="chipx" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button>';
    chipEl.hidden = false; chipKey = key; chipSeen[key] = 1; return true;
  }
  function chipSeenOd(fid) { var c = chipPf(); return !!(c.od && c.od[fid]); }
  function chipAfterAdd(it) {                          // taom yozilgach: shu taom 2+ marta yozilgan va hali «Odatdagi»da yo'q bo'lsa — keyin (oyna yopilgach) bitta chip
    if (!it || !it.fid || chipSeenOd(it.fid)) return; var n = 0;
    Object.keys(st.days).forEach(function (d) { st.days[d].food.forEach(function (e) { if (e.fid === it.fid) n++; }); });
    if (n < 2 || (st.tpls || []).some(function (t) { return (t.items || []).some(function (x) { return x.fid === it.fid; }); })) return;
    chipPend = { fid: it.fid, e: it }; chipTry(0);
  }
  function chipTry(k) {
    if (chipKey) return; if (view !== 'today') return;
    if (kit.sheetKind() || ($('#rzToast') && !$('#rzToast').hidden)) { if (k < 25) setTimeout(function () { chipTry(k + 1); }, 1000); return; }
    if (chipPend && !chipSeenOd(chipPend.fid) && chipShow('od', T('chOd'), 'star')) return;
    var t = todayStr(), c = chipPf(), x = S.dayOf(st, t) || { food: [] };
    var hwE = S.weekdayIdx(t) === 0 ? hwDue() : null;          // v76: «Haftangiz tayyor» — DUSHANBA kuni ilk ochilishda (o'tgan Du–Ya hafta, ≥ 3 kun yozuv); boshqa kontekst chiplar bilan ALMASHADI
    if (hwE && !chipSeen.hf && c.hf !== hwE && prefs().hwSeen !== hwE && st.setup && window.KalkiHafta && chipShow('hf', T('chHf'), 'bars')) return;
    var hm = new Date().getHours() * 60 + new Date().getMinutes(), xt = S.dayOf(st, t) || {}, yd = Dt.addDays(t, -1), xy = S.dayOf(st, yd);          // v98: soat qadami — kechqurun «bugun necha?»; ertalab — kechagi kiritilmagan bo'lsa
    if (sman() && st.setup && !chipSeen.sw && c.sw !== t && hm >= swRemC().t && xt.sw == null && chipShow('sw', T('chSw'), 'watch')) return;
    if (sman() && st.setup && !chipSeen.swy && c.swy !== t && hm < 14 * 60 && xy && (xy.food || []).length && xy.sw == null && chipShow('swy', T('chSwY'), 'watch')) return;
    if (!chipSeen.kd && c.kd !== t && st.setup && new Date().getHours() >= 17 && new Date().getHours() < 23 && x.food.length && !x.food.some(function (e) { return e.meal === 'd'; }) && Y && chipShow('kd', T('chKd'), 'mlMoon')) return;

  }
  function chipDone(key, quiet) {                      // yopildi yoki ishlatildi: shu holat uchun boshqa chiqmaydi
    var c = chipPf(), t = todayStr();
    if (key === 'od') { if (chipPend) { c.od = c.od || {}; c.od[chipPend.fid] = 1; } }
    else if (key === 'kd') c.kd = t; else if (key === 'hf') c.hf = hwDue() || weekKey(t); else if (key === 'sw') c.sw = t; else if (key === 'swy') c.swy = t;
    save(); chipHide(); if (!quiet) chipPend = key === 'od' ? null : chipPend;
  }
  function chipGo() {
    var key = chipKey; if (!key) return; var pend = chipPend; chipDone(key, true);
    if (key === 'od') {
      var e = pend && pend.e; if (!e) return; var f = e.fid ? foodById(e.fid) : null, nm = entNm(e); chipPend = null;
      if ((st.tpls || []).length >= S.TPL_MAX) { toast(T('tplFull')); return; }
      var tp = S.addTemplate(st, nm, [entryToTpl(e)], e.meal); if (!tp) { toast(T('tplFull')); return; } save(); vib(); toast(T('tplSaved', { x: tp.name }), null, true);
    } else if (key === 'kd') { if (Y) act('yedoor'); } else if (key === 'hf') openWeek(null); else if (key === 'sw') openStepIn(todayStr(), 'chip'); else if (key === 'swy') openStepIn(Dt.addDays(todayStr(), -1), 'kecha');
  }
  /* v123: BIR MARTALIK MASLAHATLAR — ochilganda emas, foydalanuvchi shu amalga yaqin kelganda (karta ekranga chiqqanda), bittadan, pastki panel ustida (toast).
     Bir seansda ko'pi bilan bitta; har biri bir marta (prefs: lpTip, hTea, hYana). Namuna rejimida va oyna ochiq bo'lsa — yo'q. */
  var hintSess = false, hintScr = null, hintUser = 0;
  function hintOnce(k, txt) {
    var p = prefs(); if (p[k] || hintSess || kit.sheetKind() || view !== 'today' || (KD && KD.on) || (IN && IN.isOpen && IN.isOpen())) return false;
    p[k] = 1; hintSess = true; save(); toast(txt); var el = $('#rzToast'), f = function () { kit.hideToast(); el.removeEventListener('click', f); }; if (el) { el.addEventListener('click', f); setTimeout(function () { el.removeEventListener('click', f); }, 5200); } return true;
  }
  function lpTipOnce(x) {                            // «uzun bosing — Takrorlash», «choy suvga qo'shiladi», «hamma imkoniyat Yana'da» — foydalanuvchi pastga surib, tegishli karta to'liq ko'ringanda
    var mn = $('#rzMain'); if (hintScr && mn) { mn.removeEventListener('scroll', hintScr); hintScr = null; } if (hintSess || !mn || (KD && KD.on)) return; var p = prefs(), L = [], nd = Object.keys(st.days || {}).filter(function (d) { return st.days[d].food && st.days[d].food.length; }).length;
    if (x.food.length && !p.lpTip) L.push(['.sl-meals .sl-mh[data-m]', 'lpTip', 'mealRepH']);
    if (!p.hTea && nd) L.push(['#wCard', 'hTea', 'hintTea']); else if (p.hTea && !p.hYana && nd >= 2) L.push(['#wCard', 'hYana', 'hintYana']);
    if (!L.length) return; var tm = 0;
    if (!mn.__hu) { mn.__hu = 1; ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { mn.addEventListener(ev, function () { hintUser = Date.now(); }, { passive: true }); }); }          // faqat foydalanuvchi o'zi surganda (dastur aylantirishi emas)
    hintScr = function () { if (tm || hintSess) return; tm = setTimeout(function () { tm = 0; var ts = $('#rzToast'); if (hintSess || view !== 'today' || Date.now() - hintUser > 1500 || (ts && ts.classList.contains('show'))) return; var vh = innerHeight - 120;
      for (var i = 0; i < L.length; i++) { var e = $(L[i][0]), r = e && e.getBoundingClientRect(); if (r && r.top >= 0 && r.bottom <= vh) { if (hintOnce(L[i][1], T(L[i][2]))) { mn.removeEventListener('scroll', hintScr); hintScr = null; } return; } } }, 400); };
    mn.addEventListener('scroll', hintScr, { passive: true });
  }
  var lpTimer = 0, lpFired = false;
  function lpBind() {                                // taom kartasini uzun bosish (550 ms) → «Takrorlash»
    root.addEventListener('pointerdown', function (ev) {
      var h = ev.target.closest && ev.target.closest('.sl-mh[data-m]'); if (!h || ev.target.closest('button')) return; lpFired = false; clearTimeout(lpTimer);
      lpTimer = setTimeout(function () { lpFired = true; vib(10); mealRepeatSheet(h.getAttribute('data-d'), h.getAttribute('data-m')); }, 550);
    });
    ['pointerup', 'pointercancel', 'pointerleave', 'pointermove', 'scroll'].forEach(function (t) { root.addEventListener(t, function () { clearTimeout(lpTimer); }, true); });
  }
  var wkOff = 0;          // tasma: necha hafta orqaga (0 — oxirgi 7 kun)
  function wkRange(t) { var e = Dt.addDays(Dt.addDays(t, 6 - S.weekdayIdx(t)), -7 * wkOff), a = Dt.addDays(e, -6); return kit.dLabel(a) + ' – ' + kit.dLabel(e); }
  function weekStripHtml(t) {                        // v93: kun bosilganda sahifa O'ZGARMAYDI — tanlov belgisi suriladi, halqa/raqamlar shu yerda yangilanadi; ‹ › yoki surish — oldingi haftalar
    var wd = lang === 'ru' ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] : ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], end = Dt.addDays(Dt.addDays(t, 6 - S.weekdayIdx(t)), -7 * wkOff), sel = selDay || t, si = -1, cells = '';          // v123: dushanba…yakshanba (Tahlil'dagi hafta bilan bir xil kunlar)
    for (var i = 6; i >= 0; i--) { var d = Dt.addDays(end, -i), fu = d > t, r = fu ? { state: '' } : S.dayStatus(st, d, t), cls = { near: 'ok', low: 'lo', high: 'hi', part: 'pt', none: '', pre: '' }[r.state] || '', on = d === sel; if (on) si = 6 - i;
      cells += '<button type="button" class="wd' + (on ? ' on' : '') + (fu ? ' fut' : '') + '" data-act="wkday" data-d="' + d + '"' + (d === t ? ' aria-current="date"' : '') + (fu ? ' disabled' : '') + ' aria-pressed="' + on + '" aria-label="' + esc(kit.dLabel(d)) + '"><span class="w">' + wd[S.weekdayIdx(d)] + '</span><b>' + Dt.parse(d).d + '</b><i class="' + cls + '"></i></button>'; }
    var h = '<div class="wk-hd"><button type="button" class="wk-ar" data-act="wkprev" aria-label="' + esc(T('wkPrev')) + '">' + ico('back') + '</button><span class="wk-mid" id="wkRng">' + (selDay || wkOff > 0 ? '<button type="button" class="wk-back" data-act="wktoday">' + ico('undo') + '<span>' + esc(T('wkBack')) + '</span></button>' : '<span class="wk-rng">' + esc(T('wkThis')) + '</span>') + '</span><button type="button" class="wk-ar" data-act="wknext" aria-label="' + esc(T('wkNext')) + '"' + (wkOff ? '' : ' disabled') + '>' + ico('chev') + '</button></div>';
    h += '<div class="sl-week7' + (si < 0 ? ' nopill' : '') + '" id="wkStrip" role="group" aria-label="' + esc(T('wkTap')) + '" style="--i:' + Math.max(0, si) + '"><i class="wd-pill" aria-hidden="true"></i>' + cells + '</div>';
    if (!prefs().wkLeg) h += '<p class="wk-leg" role="note"><span><i class="ok"></i>' + esc(T('wkLok')) + '</span><span><i class="lo"></i>' + esc(T('wkLlo')) + '</span><span><i class="hi"></i>' + esc(T('wkLhi')) + '</span><span><i></i>' + esc(T('wkLno')) + '</span><button type="button" class="sl-txtbtn wk-legx" data-act="wklegx" aria-label="' + esc(T('wkLok2')) + '" title="' + esc(T('wkLok2')) + '">' + ico('x') + '</button></p>';          // v130: «Tushunarli» — ixcham «×» (nomi aria-label'da), izoh bir qatorda qoladi
    return h;
  }
  function daySumHtml(t, x, tot, pl, info) {          // o'tgan kunning qisqa xulosasi (kun tasmasi ostida)
    var f = x.food || [], lim = S.dayPlan(st, t).limit, d = Math.round(tot.kcal - lim), mk = MS ? MS.makro(tot, pl.macros) : null, top = MS ? MS.manba(f, 'kcal', mslNm, 2) : [];
    if (!f.length) return '<section class="rz-card ds-card" id="dsCard"><div class="ds-h"><b>' + esc(T('dsT')) + '</b></div><p class="ds-v">' + esc(say('d_empty', {}, 'ds' + t) || T('dsEmpty')) + '</p></section>';
    var gl = mkGlyph;
    var mkH = mk ? '<div class="ds-mk">' + ['p', 'f', 'c'].map(function (k) { return '<span class="ds-m mk-' + mk[k].st + '">' + esc(T({ p: 'mP', f: 'mF', c: 'mC' }[k])) + gl(mk[k].st) + '<small>' + esc(mkStL(k, mk[k].st)) + '</small></span>'; }).join('') + '</div>' : '';
    var act = (x.steps ? T('dsSteps', { n: fmt(x.steps) }) : '') + ((x.ex || []).length ? (x.steps ? ' · ' : '') + T('dsEx', { n: (x.ex || []).reduce(function (a, e) { return a + e.min; }, 0) }) : ''), v = d > lim * 0.15 ? 'dsOver' : (lim - tot.kcal) > lim * 0.25 ? 'dsLow' : 'dsOk', vt = say({ dsOver: 'd_over', dsLow: 'd_low', dsOk: 'd_ok' }[v], { x: fmt(Math.abs(d)) }, 'ds' + t) || T(v); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    return '<section class="rz-card ds-card" id="dsCard"><div class="ds-h"><b>' + esc(T('dsT')) + '</b><span class="ds-k"><b>' + fmt(Math.round(tot.kcal)) + '</b> / ' + fmt(lim) + ' ' + esc(T('kcal')) + ' · <em class="' + (d > 0 ? 'up' : 'dn') + '">' + (d > 0 ? '+' : '−') + fmt(Math.abs(d)) + '</em></span></div>' + mkH
      + '<p class="ds-r">' + esc(act || T('dsNoAct')) + '</p><p class="ds-r ds-fb">' + esc(T('fbDs', { v: fbV(fbDay(t)), g: fbGoal() })) + '</p>' + (top.length ? '<p class="ds-r">' + esc(T('dsTop')) + ': ' + top.map(function (g) { return esc(g.name) + ' ' + fmt(Math.round(g.kcal)); }).join(', ') + '</p>' : '') + '<p class="ds-v">' + esc(vt) + '</p><button type="button" class="sl-adv-go" data-act="tab" data-v="history">' + esc(T('dsFull')) + ico('chev', 'r') + '</button></section>';
  }
  function markSeen() { seenFood = {}; Object.keys(st.days).forEach(function (d) { st.days[d].food.forEach(function (e) { seenFood[e.id] = 1; }); }); }
  var C = 2 * Math.PI * 86;
  function ringHtml(id, ratio0) { return '<svg class="sl-ring" viewBox="0 0 200 200" aria-hidden="true"><circle class="tr" cx="100" cy="100" r="86"/><circle class="pg" id="' + id + '" cx="100" cy="100" r="86" transform="rotate(-90 100 100)" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - ratio0)).toFixed(1) + '"/></svg>'; }
  function animRing(id, ratio) { var el = $('#' + id); if (!el) return; requestAnimationFrame(function () { requestAnimationFrame(function () { el.style.strokeDashoffset = (C * (1 - ratio)).toFixed(1); }); }); }
  function glassSvg() { return '<svg viewBox="0 0 24 28" aria-hidden="true"><path class="fill" d="M5.6 9h12.8l-1.3 14.6a1.6 1.6 0 0 1-1.6 1.4H8.5a1.6 1.6 0 0 1-1.6-1.4L5.6 9z"/><path class="ln" d="M4 4h16l-1.8 19.6A2.6 2.6 0 0 1 15.600 26H8.400a2.6 2.6 0 0 1-2.600-2.400L4 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'; }

  var bk = KalkiBackup.create({ app: 'kalkifit', autoSaved: function () { return akk.autoSaved(); }, loggedIn: function () { return !!(akk && akk.loggedIn && akk.loggedIn()); }, fileBase: 'kalkifit', name: 'KalkiFit', kit: kit, lang: langNow, rowIcon: 'sl-ci', hasData: function () { return !!(st && st.setup); }, exportText: function () { return S.exportState(st); }, today: function () { return todayStr(); }, getLast: function () { return st.lastBackup || 0; }, setLast: function (t) { st.lastBackup = t; save(); }, created: function () { return st.created; }, dayCount: function () { return Object.keys(st.days).filter(function (d) { var x = st.days[d]; return x && ((x.food && x.food.length) || x.steps || x.water); }).length; }, pickFile: function () { doImport(); }, sig: function () { return JSON.stringify(st); }, root: root, count: function () { return { f: foodN(st), tb: Object.keys(st.tomb || {}).length }; },
      merge: function (text) { var res = S.importState(text); if (!res || !res.ok) return false; var m = S.mergeStates(st, res.state); m.prefs = m.prefs || {}; m.setup = true; var same = S.sameState(m, res.state); if (!S.sameState(m, st)) { snap('birlashtirish-oldidan'); st = m; seenFood = null; heroPrev = null; save(); } return same ? 'same' : true; },          // 'same' — bulutdagi nusxa bilan bir xil: qayta yuborish shart emas
                // v70: bulutdagi nusxa yozuv darajasida birlashtiriladi (hech bir yozuv yo'qolmaydi)
       importText: function (t) { return S.importState(t); }, applyState: function (ns) { ns = safeApply(ns); ns.prefs = ns.prefs || {}; ns.setup = true; st = ns; try { S.stamp(st); } catch (e) {} seenFood = null; heroPrev = null; save(); }, onChange: function () { if (st && st.setup && !kit.sheetKind() && !kit.tipsOn()) render(); } });
  var akk = KalkiAkkaunt.create({ app: 'kalkifit', kit: kit, lang: langNow, bk: bk, rowIcon: 'sl-ci', hasData: function () { return !!(st && st.setup); }, isTrivial: function () { var e = function (x) { return !x || (Array.isArray(x) ? !x.length : !Object.keys(x).length); }; return !!(st && st.setup && !Object.keys(st.days || {}).some(function (d) { var x = st.days[d]; return x && ((x.food && x.food.length) || x.steps || x.water); }) && (st.weights || []).length <= 1 && e(st.customFoods) && e(st.favs) && e(st.tpls) && e(st.vessels)); }, onChange: function () { if (st && st.setup && !kit.sheetKind() && !kit.tipsOn()) render(); }, onOnb: function () { if (st && !st.setup && $('#rzOnb') && !$('#rzOnb').hidden && ob && ob.step === 1) showOnb(); } });
  var VIEW_ALIAS = { food: 'history', steps: 'history', me: 'profile', ovqat: 'history', qadam: 'history', men: 'profile', bugun: 'today', kundalik: 'history', natijalar: 'history', tarix: 'history', profil: 'profile', today: 'today', diary: 'history', results: 'history', history: 'history', profile: 'profile', maslahat: 'advice', advice: 'advice', yana: 'more', more: 'more', tahlil: 'history', sovet: 'advice' };
  function viewOf(v) { return VIEW_ALIAS[String(v || '').replace(/^#/, '').toLowerCase()] || null; }       // eski nomlar/manzillar (#ovqat, #qadam, #men …) yangi joyga
  function goTab(v0, fn) { var v = viewOf(v0) || v0; if (view !== v) { var tb = $('[data-act=tab][data-v=' + v + ']'); if (tb) tb.click(); } setTimeout(fn, 480); return true; }
  var news = KalkiNews.create({ app: 'kalkifit', banner: true, kit: kit, lang: langNow, root: root, rowIcon: 'sl-ci', isSetup: function () { return !!(st && st.setup); }, onChange: function () { if (st && st.setup && !kit.sheetKind() && !kit.tipsOn()) render(); }, targets: {
    akkaunt: function (n) { return goTab('profile', function () { akk.load(true, function () { if (akk.enabled()) akk.act('akk'); }); }); },
    daychip: function (n) { return goTab('today', function () { n.highlight($('.sl-infob') || $('#kcalBtn')); }); },
    stepcalc: function (n) { return goTab('today', function () { n.highlight($('#kcalBtn')); }); },
    maqsad: function (n) { return goTab('history', function () { var b = $('#rjYol') || $('#rjYolSet'); if (b) { try { b.scrollIntoView({ block: 'center' }); } catch (e) {} n.highlight(b); } }); },          // v117 «Aniq maqsad»
    qadam: function (n) { return goTab('today', function () { n.highlight($('.sl-s') || $('#kcalBtn')); }); },
    search: function (n) { return goTab('today', function () { openAdd(); setTimeout(function () { n.highlight($('#fdQ')); }, 450); }); },
    portion: function (n) { return goTab('today', function () { openAdd(); pickFood('olma'); setTimeout(function () { n.highlight($('.sl-qty')); }, 500); }); },
    units: function (n) { return goTab('today', function () { openAdd(); pickFood('osh'); setTimeout(function () { n.highlight($('#fdUnits')); }, 500); }); },
    variants: function (n) { return goTab('today', function () { openAdd(); pickFood('somsa'); fd.pmore = true; pwScreen(); setTimeout(function () { n.highlight($('#pwMore .rz-chips') || $('.sl-morebtn')); }, 500); }); },
    theme: function (n) { return goTab('profile', function () { var b = $('[data-act=theme]'); n.highlight(b && b.parentNode); }); },
    jokes: function (n) { return goTab('profile', function () { var b = $('[data-act=jktog]'); n.highlight(b && b.parentNode); }); },
    history: function (n) { return goTab('history', function () { n.highlight($('#hkCard') || $('.sl-sec2') || $('#rzMain')); }); },
    vazn: function (n) { return goTab('history', function () { n.highlight($('.pl-w') || $('#rzMain')); }); },
    profil: function (n) { return goTab('profile', function () { n.highlight($('#pfHero') || $('#rzMain')); }); },
    bju: function (n) { return goTab('today', function () { var c = $('#bjuCard'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'center' }); n.highlight(c); }); },
    week7: function (n) { return goTab('today', function () { n.highlight($('.sl-week7')); }); },
    yeymiz: function (n) { return goTab('more', function () { var b = $('[data-act=feat][data-fk=yeymiz]'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'center' }); n.highlight(b && b.closest('.sl-feat')); }); },          // Profil → Imkoniyatlar
    retsept: function (n) { return goTab('more', function () { var b = $('[data-act=feat][data-fk=retsept]'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'center' }); n.highlight(b && b.closest('.sl-feat')); }); },          // v32: Profil → Imkoniyatlar
    yorliq: function (n) { return goTab('today', function () { openAdd(); openLbl('rasm'); }); },          // v67: «Yorliqdan qo'shish»
    imkoniyatlar: function (n) { return goTab('today', function () { n.highlight($('.rz-tab[data-v=more]')); }); },
    maslahat: function (n) { return goTab('today', function () { n.highlight($('#advCard') || $('#mslCard') || $('.rz-tab[data-v=advice]')); }); },
    bugun: function (n) { return goTab('today', function () { n.highlight($('#mainAdd')); }); },
    yemaydi: function (n) { return goTab('profile', function () { n.highlight($('#ynCard')); }); },
    supp: function (n) { return goTab('today', function () { n.highlight($('.rz-tab[data-v=more]')); }); },          // v70: Vitaminlar — Imkoniyatlar → Bilim
    mashq: function (n) { return goTab('today', function () { var c = $('.sl-act'); if (c) { if (c.scrollIntoView) c.scrollIntoView({ block: 'center' }); n.highlight(c); } }); },          // v55
    afsona: function (n) { return goTab('today', function () { var t = $('#afTz'); if (t) { if (t.scrollIntoView) t.scrollIntoView({ block: 'center' }); n.highlight(t); } else if (AF) AF.open({ from: 'feat' }); }); },          // v54
    fishday: function (n) { return goTab('profile', function () { var r = $('#pushRow') || $('[data-act=jktog]'); n.highlight(r && (r.id === 'pushRow' ? r : r.parentNode)); }); },
    cats: function (n) { return goTab('today', function () { openAdd(); setTimeout(function () { n.highlight($('#fdQ')); }, 450); }); },
    simple: function (n) { return goTab('today', function () { n.highlight($('#mainAdd')); }); },
    ovoz: function (n) { return goTab('today', function () { openAdd(); setTimeout(function () { n.highlight($('#micBtn') || $('#fdQ')); }, 450); }); },
    source: function (n) { return goTab('today', function () { openAdd(); pickFood('somsa'); setTimeout(function () { n.highlight($('.sl-src')); }, 500); }); },
    vessel: function (n) { return goTab('today', function () { openAdd(); pickFood('osh'); setTimeout(function () { n.highlight($('.sl-vnew')); }, 500); }); },
    templates: function (n) { return goTab('today', function () { openAdd(); setTimeout(function () { n.highlight($('#tpBtn')); }, 450); }); },          // v123: «Odatdagi ovqatlarim» — «+» oynasida (Yana'da takrorlanmaydi)
    dayend: function (n) { return goTab('today', function () { var b = $('#dayEnd') || $('#dayEndDone'); if (b) n.highlight(b); else { kit.toast(n.t('hDayEnd')); n.highlight($('.sl-meal') || $('#kcalBtn')); } }); } } });
  function backupJoke() { var l = G && G.pickLine && prefs().jokes !== false && hazilState === 2 ? G.pickLine(jokeCtx(false), 'backup', {}, 'backup') : null; if (l) saveQuiet(); return l ? l.text : ''; }
  function nudges() {
    var out = [], p = prefs(), now = Date.now(), hid = function (k) { return p['h_' + k] && now - p['h_' + k] < 7 * DAY_MS; };
    var he = hwDue(); if (he && p.hwSeen !== he && !hid('hafta') && S.weekdayIdx(todayStr()) !== 0) out.push({ k: 'hafta', msg: T('hwReady'), btn: T('hwOpen'), act: 'hafta' });          // yakshanba 19:00 dan dushanba oxirigacha (vaqti cheklangan — birinchi)
    var bkHid = p.h_backup && now - p.h_backup < ((p.bkN || 0) >= 3 ? 30 : 7) * DAY_MS;          // v99: «Keyinroq» — 7 kun; 3 marta rad etilsa — 30 kun
    if (bk.remindDue() && !bkHid) out.push({ k: 'backup', title: T('nudgeBackupT'), msg: T('nudgeBackupS'), btn: T('nudgeBackupG'), act: 'bkgoogle', btn2: T('nudgeBackupF'), act2: 'bktg' });
    return out;
  }
  function nudgeHtml(n) { return '<div class="rz-card nudge" data-nudge="' + n.k + '">' + (n.title ? '<div class="t"><b>' + esc(n.title) + '</b></div><p class="inst-s">' + esc(n.msg) + '</p>' : '<div class="t">' + esc(n.msg) + '</div>') + '<div class="b">' + (n.btn ? '<button type="button" class="rz-btn sm' + (n.btn2 ? ' primary' : '') + '" data-act="' + n.act + '">' + esc(n.btn) + '</button>' : '') + (n.btn2 ? '<button type="button" class="rz-btn sm" data-act="' + n.act2 + '">' + esc(n.btn2) + '</button>' : '') + '<button type="button" class="rz-btn sm ghost" data-act="hide" data-k="' + n.k + '">' + esc(T('later')) + '</button>' + (n.never ? '<button type="button" class="rz-btn sm ghost" data-act="' + n.never.act + '">' + esc(n.never.label) + '</button>' : '') + '</div></div>'; }
  /* v51: ish turi (Android, qadam bor) — onboarding, migratsiya kartasi, Profil; adaptiv me'yor taklifi */
  var JOBS = ['sit', 'stand', 'heavy'];
  function jobUi() { return (isNativeApp() && !!qaDetect()) || !!(st && st.prefs && st.prefs.qm != null); }          // v55: iPhone/veb — qo'lda qadam kiritgandan keyin
  function jobOpts(sel, act) { return JOBS.map(function (j) { return optBtn(act, j, T('job_' + j), T('job_' + j + 'H'), sel === j); }).join(''); } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  /* v52: veb → ilova (Android: APK sahifasi) / bosh ekran (iPhone: 2 qadam) — brauzerda 3+ kun, 5+ ovqat; akkauntsizlarga 5+ kun — «Google bilan saqlang». Bir martalik: bosilsa qaytmaydi, yopilsa 14 kun (ko'pi bilan 2 marta) */
  var CRD_WAIT = 14 * DAY_MS, crdSeen = {};
  function usedDays() { var d = 0, f = 0; Object.keys(st.days || {}).forEach(function (k) { var x = st.days[k]; if (x && x.food && x.food.length) { d++; f += x.food.length; } }); return { d: d, f: f }; }
  function crdDue(k) { var c = (prefs().crd || {})[k]; return !c || (!c.ok && (c.n || 0) < 2 && Date.now() - (c.t || 0) >= CRD_WAIT); }
  function crdMark(k, ok) { var p = prefs(); p.crd = p.crd || {}; var c = p.crd[k] || { n: 0 }; c.t = Date.now(); if (ok) c.ok = 1; else c.n = (c.n || 0) + 1; p.crd[k] = c; save(); stEv('karta', k + (ok ? '.bosildi' : '.yopildi')); }
  function crdShown(k) { if (!crdSeen[k]) { crdSeen[k] = 1; stEv('karta', k + '.korsatildi'); } }
  function crdHtml(k, t, sub, b) { crdShown(k); return '<section class="rz-card nudge crd" id="crd_' + k + '"><div class="t">' + esc(T(t)) + '</div><p class="inst-s">' + esc(T(sub)) + '</p><div class="b"><button type="button" class="rz-btn sm primary" data-act="crdgo" data-k="' + k + '">' + esc(T(b)) + '</button><button type="button" class="rz-btn sm ghost" data-act="crdno" data-k="' + k + '">' + esc(T('wcLater')) + '</button></div></section>'; }
  function webAppCard() {
    if (!st || !st.setup || statPlat() !== 'veb' || !inst.env || inst.installed() || isNativeApp()) return ''; var k = inst.env.kind === 'android' ? 'ilova' : (inst.env.kind === 'ios' && inst.env.browser === 'safari' ? 'ekran' : ''); if (!k || !crdDue(k)) return '';
    var u = usedDays(); if (u.d < 3 || u.f < 5) return '';
    return k === 'ilova' ? crdHtml('ilova', 'wcIlT', 'wcIlS', 'wcIlB') : crdHtml('ekran', 'wcEkT', 'wcEkS', 'wcEkB');
  }
  var akkAsk = false;
  function akkCard() { if (!st || !st.setup || (akk.loggedIn && akk.loggedIn()) || !crdDue('akkaunt') || usedDays().d < 5) return ''; if (!akk.enabled()) { if (!akkAsk && navigator.onLine !== false) { akkAsk = true; akk.load(false, function () { if (akk.enabled() && view === 'today' && !kit.sheetKind()) render(); }); } return ''; } return crdHtml('akkaunt', 'akCT', 'akCS', 'akCB'); }          // holat noma'lum — bir marta so'raladi (TTL bilan)
  function iosAddHtml() { return shHead(T('wcEkSh')) + '<ol class="sl-rules crd-steps"><li>' + esc(T('wcEk1')) + '</li><li>' + esc(T('wcEk2')) + '</li></ol><p class="rz-p sm">' + esc(T('wcEkN')) + '</p><div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="crdcopy">' + esc(T('wcEkCp')) + '</button><button type="button" class="rz-btn primary" data-act="sheetclose">' + esc(T('wcEkOk')) + '</button></div>'; }
  function crdGo(k) {
    crdMark(k, k !== 'akkaunt'); render();          // akkaunt: bosilsa 14 kun (kirmasa qayta eslatiladi); ilova/ekran — qaytmaydi
    if (k === 'ilova') { try { location.href = '/ilova?from=kalkifit'; } catch (e) {} return; }
    if (k === 'ekran') { openSheet('iosadd', iosAddHtml()); return; }
    akk.load(true, function () { if (akk.enabled()) akk.act('akk'); });
  }
  function jobCardHtml() {                             // mavjud Android foydalanuvchisi (qadam yoqilgan, ish turi yo'q) — bir martalik; tasdiqlamaguncha kredit 0 (ikki marta hisoblanmaydi)
    var web = !isNativeApp() && !qaOn() && st && st.setup && !S.jobOn(st) && ((S.dayOf(st, todayStr()) || {}).steps > 0) && prefs().jbDay !== todayStr();          // v72: iPhone/veb — qo'lda qadam kiritilgan, ish turi tasdiqlanmagan: kredit 0 — karta (kuniga bir marta yopiladi)
    if (web) return '<section class="rz-card tt-card jb-card" id="jbCard"><button type="button" class="tt-cb" data-act="jbopen"><span class="sl-ci fc-gr">' + ico('steps') + '</span><span class="m"><b>' + esc(T('jbCardTW')) + '</b><span>' + esc(T('jbCardB')) + '</span></span></button><button type="button" class="rz-x tt-cx" data-act="jbno" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></section>';
    if (!st || !st.setup || st.profile.job || prefs().jobAsked || !jobUi() || !qaOn()) return '';
    return '<section class="rz-card tt-card jb-card" id="jbCard"><button type="button" class="tt-cb" data-act="jbopen"><span class="sl-ci fc-gr">' + ico('steps') + '</span><span class="m"><b>' + esc(T('jbCardT')) + '</b><span>' + esc(T('jbCardB')) + '</span></span></button><button type="button" class="rz-x tt-cx" data-act="jbno" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></section>';
  }
  var jv = null;
  function jobSheetHtml() {
    var t = todayStr(), old = S.dayPlan(st, t, 0).limit, st2 = { profile: Object.assign({}, st.profile, { job: jv.sel }), prefs: Object.assign({}, st.prefs, jv.web ? { qm: 'on' } : { qa: 'on' }), days: st.days, weights: st.weights }, nw = jv.sel ? S.dayPlan(st2, t) : null;
    return shHead(T('jobQ')) + '<p class="rz-p">' + esc(T(jv.web ? 'jobHw' : 'jobH')) + '</p><div class="jb-opts">' + jobOpts(jv.sel, 'jbpick') + '</div>' +
      (nw ? '<div class="rz-xrows jb-cmp">' + xr('', T('jbOld'), fmt(old)) + xr('→', T('jbNew'), fmt(nw.limit - nw.credit), 'sum') + '</div>' + (nw.credit ? '<p class="rz-p sm">' + esc(T('jbNewS', { c: fmt(nw.credit) })) + '</p>' : '') : '') +
      '<div class="rz-actions"><button type="button" class="rz-btn primary" data-act="jbok"' + (jv.sel ? '' : ' disabled') + '>' + esc(T('jbOk')) + '</button></div>';
  }
  function openJob(web) { jv = { sel: st.profile.job || null, web: web === true || !isNativeApp() }; openSheet('job', jobSheetHtml()); }          // v55: iPhone/veb — qo'lda qadam rejimi (qm)
  var adS = null;
  function adCardHtml() {                              // o'zini to'g'rilaydigan me'yor: taklif (avtomatik emas); 14 kunda bir marta
    if (!st || !st.setup || !window.KalkiPlato || !KalkiPlato.adapt) return ''; adS = KalkiPlato.adapt({ st: st, S: S, today: todayStr(), last: prefs().adT || 0 }); if (!adS) return '';
    return '<section class="rz-card ad-card" id="adCard"><p class="rz-p">' + esc(T('adT', { x: fmt(adS.actual), n: fmt(adS.limitNew) })) + '</p><div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="adno">' + esc(T('adNo')) + '</button><button type="button" class="rz-btn primary" data-act="adyes">' + esc(T('adYes')) + '</button></div></section>';
  }
  /* ===================== v55: mashg'ulot, qo'lda qadam (iPhone/veb), kunlik balans — hisob S.dayPlan da (docs/limit.md) ===================== */
  function exLabel(e) { return (e.nm || T('ex_' + e.t)) + ' · ' + T('exMin', { n: e.min }); }
  function sgn(v) { return (v < 0 ? '−' : '+') + fmt(Math.abs(v)); }
  function exNow(t) { var w = S.currentWeight(st) || num(st.profile.weight); return function (e) { return S.exNet(e, w); }; }
  function exListHtml(d) {                             // Bugun / Tarix: tur · daqiqa · kkal; bosib tahrirlash, chapga surib o'chirish (bekor qilish bilan)
    var x = S.dayOf(st, d), l = x && x.ex || []; if (!l.length) return ''; var kc = exNow(d);
    return '<section class="sl-card sl-exl" aria-label="' + esc(T('exT')) + '">' + l.map(function (e) { return '<div class="sl-exw"><button type="button" class="sl-exr" data-act="exedit" data-id="' + esc(e.id) + '" data-d="' + d + '"><span class="ic" aria-hidden="true">' + ico('exr_' + e.t) + '</span><span class="m">' + esc(exLabel(e)) + (e.km ? '<small class="xs-m">' + ico('watch', 'sl-inl') + ' ' + esc(xcMeta(e) || T('xsT')) + '</small>' : ' · ' + esc(T('lv' + e.lv))) + '</span><b>+' + fmt(kc(e)) + '<small> ' + T('kcal') + '</small></b></button><span class="sl-exdel" aria-hidden="true">' + esc(T('exDel')) + '</span></div>'; }).join('') + '</section>';
  }
  /* v56 (maket ~/harakat-maket.html, ~/balans-variant.html — A «Ikki chiziq»): kartalar — sarlavha + kichik rangli «+», mini doira (58 px, ichida emoji), katta raqam + maqsad, rangli kkal yorlig'i */
  var ringMem = {}, balFirst = true, exPulse = false;
  function miniRing(key, frac, icon, cls) {
    var C = 2 * Math.PI * 25, o1 = C * (1 - Math.max(0, Math.min(1, frac))), prev = ringMem[key], o0 = prev == null ? C : prev, anim = !reduce && Math.abs(o0 - o1) > 0.5; ringMem[key] = o1; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    return '<span class="mini ' + cls + '" aria-hidden="true"><svg viewBox="0 0 58 58"><circle cx="29" cy="29" r="25" class="bg"/><circle cx="29" cy="29" r="25" class="fg' + (anim ? ' anim' : '') + '" style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + o1.toFixed(1) + ';--o0:' + o0.toFixed(1) + ';--o1:' + o1.toFixed(1) + '"/></svg><i>' + icon + '</i></span>';
  }
  function stepWebHtml(x, dp) {                        // iPhone/veb: qo'lda kiritish (Salomatlik ilovasidan)
    var n = x.steps || 0, g = st.stepGoal || 8000, late = new Date().getHours() >= 18, kc = dp.stepCredit || 0;          // v58: limitga qo'shilgan kredit (halqa chiplari bilan bir xil raqam)
    var foot = kc ? '<span class="chip c-bl">+' + fmt(kc) + ' ' + T('kcal') + '</span>' : (!n ? '<button type="button" class="sl-cta c-bl" data-act="stepin">' + esc(T('stEmptyW')) + '</button>' : (!S.jobOn(st) ? '<button type="button" class="sl-cta c-bl sm" data-act="jbopen">' + esc(T('khJobBtn')) + '</button>' : '<span class="sl-abe">' + esc(T('khStepIn')) + '</span>'));          // v72: kredit — «+N kkal»; 0 bo'lsa sabab/tugma
    return '<section class="sl-card sl-ab2 sl-s' + (n ? '' : ' emp') + '" data-st="web"><div class="ah"><b>' + esc(T('sT')) + '</b><button type="button" class="pl c-bl" data-act="stepin" aria-label="' + esc(T('stInT')) + '"><span>+</span></button></div>' + stepModeHtml() + '<button type="button" class="mr' + (n >= 10000 ? ' w5' : '') + '" data-act="stepin" aria-label="' + esc(T('sT') + ': ' + fmt(n) + ' / ' + fmt(g)) + '">' + miniRing('s', n / g, ico('steps'), 'c-bl') + '<span class="mv"><b id="sNum"' + (n ? '' : ' class="z"') + '>' + fmt(n) + '</b> <small>/ ' + fmt(g) + '</small></span></button>' + foot + '</section>';
  }
  function actRowHtml() {                            // v68: qadam va mashg'ulot hali yo'q — ixcham BITTA qator (ikkala kirish saqlanadi)
    return '<section class="sl-card sl-actrow" id="actRow"><button type="button" data-act="' + (stepCard() ? 'xsteps' : 'stepin') + '"><span class="ai" aria-hidden="true">' + ico('steps') + '</span><b>' + esc(T('sT')) + '</b><small>' + esc(T('actAdd')) + '</small></button><i aria-hidden="true"></i><button type="button" data-act="exadd"><span class="ai" aria-hidden="true">' + ico('dumb') + '</span><b>' + esc(T('exT')) + '</b><small>' + esc(T('actAdd')) + '</small></button></section>';
  }
  function exCardHtml(x, dp) {
    var l = x.ex || [], m = l.reduce(function (a, e) { return a + e.min; }, 0), k = dp.exCredit || 0,          // v58: limitga qo'shilgan kredit (halqa chiplari bilan bir xil)
      ic = ico('dumb');          // v69: chiziqli ikonka (emoji — faqat hazil/afsona)
    var foot = k > 0 ? '<span class="chip c-pu">+' + fmt(k) + ' ' + T('kcal') + '</span>' : (!m ? '<button type="button" class="sl-cta c-pu" data-act="exadd">' + esc(T('exAddC')) + '</button>' : '<span class="sl-abe"></span>'), pu = exPulse && !reduce; exPulse = false;
    return '<section class="sl-card sl-ab2 sl-exc' + (pu ? ' pulse' : '') + (m ? '' : ' emp') + '"><div class="ah"><b>' + esc(T('exT')) + '</b><button type="button" class="pl c-pu" data-act="exadd" aria-label="' + esc(T('exQ')) + '"><span>+</span></button></div><button type="button" class="mr" data-act="exlist" aria-label="' + esc(T('exT') + ': ' + T('exMinA', { n: m })) + '">' + miniRing('e', m / EX_GOAL, ic, 'c-pu') + '<span class="mv"><b id="exNum"' + (m ? '' : ' class="z"') + '>' + m + '</b> <small>' + esc(T('exMinW')) + '</small></span></button>' + foot + '</section>';
  }
  var EX_GOAL = 60;          // kunlik mashg'ulot doirasi — 60 daqiqa (bizning tanlov; JSST: haftasiga 150–300 daqiqa o'rtacha — docs/limit.md)
  /* v58 (maket ~/sodda-maket.html): halqa ostida — oddiy chiplar (Yedingiz; limitga HAQIQATAN qo'shilgan harakat krediti), birinchi 3 ochilishda xira izoh. «Hozirgacha sarf»/balans Bugun'da yo'q (S.dayBal — plato/admin uchun core'da) */
  var kcPulseT0 = 0;
  function kcPulseAttr() {                             // «i» — birinchi 3 kunda ekran ochilganda 3 marta yumshoq «nafas oladi» (2,4 s × 3), keyin tinch; qayta chizishda o'z vaqtidan davom etadi
    if (reduce || appDays() >= 3) return ''; var now = performance.now(); if (!kcPulseT0) kcPulseT0 = now; var el = (now - kcPulseT0) / 1000;
    return el < 7.2 ? ' data-pl="1" style="--pd:-' + el.toFixed(2) + 's"' : '';
  }
  var statPrev = null, statRaf = {}, statTm = 0;
  function kcChipsHtml(eaten, t) {                     // v71: halqa osti — ikki ustun «Iste'mol | Maqsad» (butun blok bitta bosiladigan maydon → kaloriya hisobi varag'i); Iste'mol ostida 3 px mini progress
    var lim = S.dayPlan(st, t).limit, over = eaten > lim, pct = Math.round(Math.min(1, eaten / Math.max(1, lim)) * 100);
    return '<button type="button" class="kc-two' + (over ? ' kc-ov' : '') + '" id="kChips" data-act="xkcal" aria-label="' + esc(T('kcEat') + ' ' + fmt(eaten) + ' ' + T('kcal') + ', ' + T('kcGoalW') + ' ' + fmt(lim) + ' ' + T('kcal') + '. ' + T('kcOpenA')) + '"><span class="kc-c kc-e"><span class="kc-h"><i class="kc-dot" aria-hidden="true"></i><b id="kNum">' + fmt(eaten) + '</b><em class="kc-plus" id="kPlus" hidden aria-hidden="true"></em></span><span class="kc-l" id="kEatL">' + esc(over ? T('kcOverL', { n: fmt(eaten - lim) }) : T('kcEat')) + '</span><i class="kc-mini" aria-hidden="true"><u id="kMini" style="width:' + pct + '%"></u></i></span><i class="kc-sep" aria-hidden="true"></i><span class="kc-c kc-g"><span class="kc-h">' + ico('flag') + '<b id="kGoalV">' + fmt(lim) + '</b></span><span class="kc-l">' + esc(T('kcGoalW')) + '</span></span></button>';
  }
  function countEl(id, from, to, dur, delay, off) {   // raqam sanash (ease-out); reduced-motion'da chaqirilmaydi; off — allaqachon o'tgan vaqt (qayta chizilganda davom etadi)
    var el = $('#' + id); if (!el) return; cancelAnimationFrame(statRaf[id]); var t0 = performance.now() + delay - (off || 0);
    (function tick(t) { var k = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(from + (to - from) * e)); if (k < 1) statRaf[id] = requestAnimationFrame(tick); })(performance.now());
  }
  var statA = null;
  function statsRun(a, off) {
    countEl('kNum', a.from, a.eat, a.first ? 500 : 520, a.first ? 400 : 0, off); if (a.first) countEl('kGoalV', 0, a.lim, 420, 480, off);
    var bar = $('#kMini'); if (bar) { var w1 = bar.style.width, k = Math.min(1, off / (a.first ? 900 : 520)), w0 = a.w0 + (parseFloat(w1) - a.w0) * (1 - Math.pow(1 - k, 3)); bar.style.transition = 'none'; bar.style.width = w0 + '%'; void bar.offsetWidth; bar.style.transition = 'width ' + Math.max(80, (a.first ? 900 : 520) - off) + 'ms cubic-bezier(.22,1,.36,1)'; bar.style.width = w1; }
  }
  function statsAnim(eat, lim, first) {                // ochilganda 0 dan (Iste'mol 500 ms, Maqsad 80 ms keyin — halqa bilan birga tugaydi); ovqat qo'shilsa/o'chirilsa — yangi qiymatga 520 ms + «+134» / «−134»
    var prev = statPrev, now = performance.now(); statPrev = { eat: eat, lim: lim }; if (reduce || !$('#kNum')) return;
    if (statA && now - statA.t0 < 1000 && statA.eat === eat && statA.lim === lim) { statsRun(statA, now - statA.t0); return; }          // qayta chizildi — sanash davom etadi
    var d = prev ? eat - prev.eat : 0; if (!first && !(prev && d !== 0)) return;
    statA = { t0: now, first: first, from: first ? 0 : prev.eat, eat: eat, lim: lim, w0: first ? 0 : Math.round(Math.min(1, prev.eat / Math.max(1, prev.lim)) * 100) }; statsRun(statA, 0);
    var pl = $('#kPlus'); clearTimeout(statTm);
    if (!first && pl && d !== 0) { pl.textContent = (d > 0 ? '+' : '−') + fmt(Math.abs(d)); pl.className = 'kc-plus ' + (d > 0 ? 'up' : 'dn'); pl.hidden = false; statTm = setTimeout(function () { var q = $('#kPlus'); if (q) q.hidden = true; }, 650); }
  }
  function waterFx(w0) {                              // v71: suv qo'shilganda progress bir marta ravon to'ladi + qisqa «+250 ml» tasdig'i
    if (reduce) return; var bar = $('#wBar i'), tx = $('#wTxt'); if (!bar) return; var w1 = bar.style.width, wmax = S.waterGoalMl(planNow().water.glasses);
    bar.style.transition = 'none'; bar.style.width = Math.round(Math.min(1, w0 / Math.max(1, wmax)) * 100) + '%'; void bar.offsetWidth; bar.style.transition = 'width 520ms cubic-bezier(.22,1,.36,1)'; bar.style.width = w1;
    if (tx) { var f = document.createElement('em'); f.className = 'w-plus'; f.textContent = '+' + S.GLASS_ML + ' ' + ML(); f.setAttribute('aria-hidden', 'true'); tx.appendChild(f); setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 900); }
  }
  function goalInfo(pl) {                             // audit: maqsad nomi va unga bog'liq matnlar — BITTA joydan (halqa izohi, profil, onboarding yakuni). slow → ozish (saqlash EMAS)
    pl = pl || planNow(); var g = pl.goal || 'keep', k = S.goalKind(g), d = Math.abs(Math.round((pl.target || 0) - (pl.tdee || pl.target || 0)));
    return { g: g, kind: k, name: T('gN_' + g), short: T('gS_' + g), d: d,
      sub: function () { return T('khNormGoal', { g: T('gS_' + g) }); },
      tip: function (kcal, rem) { var o = { G: T('gN_' + g), k: fmt(kcal), d: fmt(d), r: fmt(Math.abs(rem)) }; return rem < 0 ? T('khGoalO', o) + ' ' + T('khOverN') : T(k === 'lose' ? 'khGoalL' : (k === 'gain' ? 'khGoalG' : 'khGoalK'), o); } };
  }
  function openKcalHow() {                             // halqa bosilganda: «N kkal qanday chiqdi?» — yig'indi = halqa raqami (S.dayPlan limiti − yeyilgan)
    var t = todayStr(), x = S.dayOf(st, t) || { food: [], ex: [], steps: 0 }, tot = S.sumEntries(x.food), dp = S.dayPlan(st, t), pl = planNow(), sc = dp.stepCredit || 0, ec = dp.exCredit || 0, ac = dp.aeCredit || 0, dc = dp.dev ? dp.dev.cut : 0, base = dp.limit - sc - ec - ac + dc, rem = dp.limit - tot.kcal, over = rem < 0;
    var gi = goalInfo(pl), exL = x.ex || [], exM = exL.reduce(function (a, e) { return a + e.min; }, 0), nf = (x.food || []).length;
    var row = function (ic, bg, lb, sub, v, cls) { return '<div class="hw-r"><span class="ic ' + bg + '" aria-hidden="true">' + ic + '</span><span class="m"><b>' + esc(lb) + '</b><small>' + esc(sub) + '</small></span><b class="v' + (cls ? ' ' + cls : '') + '">' + v + '</b></div>'; };
    var stepSub = !x.steps ? T('khStep0') : (sc > 0 ? T('khStepS') : (dp.job ? T('khStepIn') : T('khStepJob'))), exSub = !exL.length ? T('khEx0') : (ec > 0 ? T('khExS', { m: exM }) : T('khOff'));
    var h = shHead(T(over ? 'khTo' : 'khT', { k: fmt(Math.abs(rem)) })) + '<p class="rz-p sm rz-mut hw-sub">' + esc(T('khSub')) + '</p><p class="rz-p sm rz-mut" id="kcExpl">' + esc(T('kcExpl')) + (prefs().taxminiy ? ' ' + esc(T('kcTmpH')) : '') + '</p><div class="hw-rows" id="hwRows">' +
      row(ico('flag'), 'y', T('khNorm'), gi.sub(), fmt(base)) +
      (dp.ae ? row(ico('watch'), 'b', T('khAe', { a: fmt(dp.ae) }), T('khAeS', { b: fmt(dp.aeBase) }), ac > 0 ? '+' + fmt(ac) : '0', ac > 0 ? 'g' : 'z') :          // v62: soat — qadam + mashg'ulot o'rniga (ikki marta emas)
      row(ico('steps'), 'b', x.steps ? T('khStep', { n: fmt(x.steps) }) : T('sT'), stepSub, sc > 0 ? '+' + fmt(sc) : '0', sc > 0 ? 'g' : 'z') +
      row(ico('dumb'), 'p', T('khEx'), exSub, ec > 0 ? '+' + fmt(ec) : '0', ec > 0 ? 'g' : 'z')) +
      (dc ? row(ico('watch'), 'b', T('khDev'), T('khDevS', { d: fmt(dp.dev.total) }), '−' + fmt(dc)) : '') +
      row(ico('zfork'), 'o', T('khAte'), nf ? T('khAteS', { n: nf }) : T('khAte0'), tot.kcal ? '−' + fmt(tot.kcal) : '0') + '</div>' +
      '<div class="hw-res' + (over ? ' ov' : '') + '" id="hwRes"><span>' + esc(T(over ? 'khOver' : 'khRem')) + '</span><b>' + fmt(Math.abs(rem)) + '</b></div>' +
      (x.steps && !dp.job && !dp.ae ? '<button type="button" class="rz-btn sm hw-job" data-act="jbopen">' + esc(T('khJobBtn')) + '</button>' : '') +
      '<p class="rz-p sm hw-tip">' + esc(gi.tip(base, rem)) + '</p>' +
      (tot.p >= 1 ? '<p class="rz-p sm rz-mut hw-tef" id="xkTef">' + esc(T('xTef', { p: fmt(Math.round(tot.p)), b: fmt(S.tefBonus(tot.p)) })) + '</p>' : '') +          // v102: termik effekt — faqat ma'lumot (Qoldi'ga qo'shilmaydi)
      (QA && st.profile.job ? (prefs().hcE === 'on' ? '<p class="rz-p sm rz-mut hw-dv" id="hcEis">' + esc(T('hcEis')) + '</p>' : '<button type="button" class="rz-link hw-how" id="hcEon" data-act="hcEon">' + esc(T('hcEon')) + ' ›</button>') : '') +          // v62: Android — soat sarfi (Health Connect, ixtiyoriy)
      '<button type="button" class="rz-link hw-how" data-act="xkform">' + esc(T('khHow')) + ' ›</button>' + okBtn();
    stEv('balans_ochildi'); openSheet('xkcal', h);
  }
  function openExList(re) {                            // mashg'ulot kartasi bosilsa: bugungi ro'yxat (tahrir, surib o'chirish) + qo'shish; re — ochiq oynani yangilash
    var t = todayStr(), l = exListHtml(t);
    (re ? function (k, h) { setSheet(h); } : openSheet)('exlist', shHead(T('exTodayT')) + (l || '<p class="rz-p rz-mut">' + esc(T('exEmpty')) + '</p>') + '<div class="rz-actions"><button type="button" class="rz-btn primary" data-act="exadd">' + esc(T('exAdd')) + '</button></div>');
  }
  /* mashg'ulot oynasi (v59, maket ~/mashq2-maket.html): tur to'ri → davomiylik (− 30 + / 15…90) → og'irlik kartalari → 2 natija plitkasi → qotgan panel «Qo'shish · 30 daq yugurish». Hammasi joyida yangilanadi (qayta chizilmaydi) */
  var exv = null;
  function openEx(id, d) {
    d = d || todayStr(); var x = S.dayOf(st, d), e = id && x && x.ex ? x.ex.filter(function (y) { return y.id === id; })[0] : null; if (e && e.km) { openShotEdit(e, d); return; }
    exv = e ? { id: e.id, d: d, t: e.t, min: e.min, lv: e.lv } : { id: null, d: d, t: prefs().exLast || 'yugurish', min: 30, lv: 1 }; openSheet('mashq', exSheetHtml()); exApply();
  }
  function exSheetHtml() {
    var on = true, edit = !!exv.id;          // v72: mashg'ulot krediti HAR QANDAY platformada
    return shHead(T('exQ')) + (edit ? '' : '<button type="button" class="rz-btn ghost full xs-btn" data-act="exshot">' + ico('watch') + ' ' + esc(T('xsBtn')) + '<small>' + esc(T('xsBtnH')) + '</small></button>') + '<div class="rz-fl">' + esc(T('exTurL')) + '</div><div class="ex-grid" role="radiogroup" aria-label="' + esc(T('exTurL')) + '">' + S.EX_ORDER.map(function (k2) { return '<button type="button" class="ex-t" role="radio" aria-checked="false" data-act="ext" data-v="' + k2 + '"><span class="ic c-' + k2 + '" aria-hidden="true">' + ico('exr_' + k2) + '</span><span class="nm">' + esc(T('exS_' + k2)) + '</span><span class="ck" aria-hidden="true">✓</span></button>'; }).join('') + '</div>' +
      '<div class="rz-fl">' + esc(T('exDurL')) + '</div><div class="ex-dur2"><button type="button" class="ex-st" data-act="exstep" data-s="-5" aria-label="' + esc(T('exMinus')) + '">−</button><div class="v" role="status"><b id="exMinV">' + exv.min + '</b><small>' + esc(T('exMinW')) + '</small></div><button type="button" class="ex-st" data-act="exstep" data-s="5" aria-label="' + esc(T('exPlus')) + '">+</button></div>' +
      '<div class="rz-chips ex-dur">' + [15, 25, 30, 45, 60, 90].map(function (m) { return '<button type="button" class="rz-chip" data-act="exmin" data-v="' + m + '" aria-pressed="false">' + m + '</button>'; }).join('') + '</div>' +
      '<div class="rz-fl">' + esc(T('exLv')) + '</div><div class="ex-int" role="radiogroup" aria-label="' + esc(T('exLv')) + '">' + [0, 1, 2].map(function (l) { return '<button type="button" class="ex-in" role="radio" aria-checked="false" data-act="exlv" data-v="' + l + '"><span class="bars" aria-hidden="true">' + [0, 1, 2].map(function (b2) { return '<i' + (b2 <= l ? ' class="f"' : '') + ' style="height:' + [8, 14, 22][b2] + 'px"></i>'; }).join('') + '</span><span class="m"><b>' + esc(T('lv' + l)) + '</b><small>' + esc(T('lvD' + l)) + '</small></span></button>'; }).join('') + '</div>' +
      '<p class="rz-p sm warn" id="exHeavy" hidden>' + esc(T('exHeavy')) + '</p>' +
      '<div class="ex-res" id="exPrev"><div class="rs r1"><small>' + ico('flame', 'sl-inl') + ' ' + esc(T('exBurnT')) + '</small><b>~<i id="exBurnN">0</i> <span class="u">' + T('kcal') + '</span></b></div>' +
      (on ? '<div class="rs r2"><small>' + ico('zfork', 'sl-inl') + ' ' + esc(T('exMoreT')) + '</small><b>+<i id="exMoreN">0</i> <span class="u">' + T('kcal') + '</span></b><button type="button" class="ex-why" data-act="exwhy" aria-label="' + esc(T('exWhyA')) + '" aria-expanded="false">' + ico('info') + '</button></div>' : '<div class="rs r2"><small>' + ico('zfork', 'sl-inl') + ' ' + esc(T('exMoreT')) + '</small><span class="n0">' + esc(T('exMore0')) + '</span></div>') + '</div>' +
      (on ? '<p class="ex-whyt" id="exWhy" hidden>' + esc(T('exWhy')) + '</p>' : '') +
      '<p class="rz-p sm ex-note" id="exStepN" hidden>' + esc(T('exStepN')) + '</p>' +
      '<div class="pw-bar">' + (edit ? '<button type="button" class="pw-del" data-act="exdel" aria-label="' + esc(T('exDel')) + '">' + ico('trash') + '</button>' : '') + '<button type="button" class="sl-main" id="exSaveB" data-act="exsave"></button></div>';
  }
  function exGain() {                                  // v58: shu mashg'ulot bugungi me'yorga aniq qancha qo'shadi (u bilan va usiz S.dayPlan farqi — 0,7, 800 chegarasi, qadam bilan ustma-ustlik hisobda)
    var d = exv.d, d0 = (st.days && st.days[d]) || {}, l = (d0.ex || []).filter(function (e) { return e.id !== exv.id; }), mk = function (ex) { var days = Object.assign({}, st.days); days[d] = Object.assign({}, d0, { ex: ex }); return S.dayPlan(Object.assign({}, st, { days: days }), d).limit; };
    return Math.max(0, mk(l.concat([{ id: '_p', t: exv.t, min: exv.min, lv: exv.lv, ts: 0 }])) - mk(l));
  }
  function exNum(el, v) { if (!el) return; kit.setNum(el, el._v == null ? null : el._v, v, { dur: 350 }); el._v = v; }
  function exApply(popKey) {                           // tanlov o'zgardi: faqat o'zgargan qismlar yangilanadi (sahifa/aylantirish joyida qoladi)
    if (!exv || kit.sheetKind() !== 'mashq') return;
    var w = S.currentWeight(st) || num(st.profile.weight), k = S.exNet(exv, w), on = true, stepsOn = S.jobOn(st) && S.EX[exv.t].spm && (qaOn() || (S.dayOf(st, exv.d) || {}).steps > 0);
    $$('#rzSheet .ex-t').forEach(function (b) { var o = b.getAttribute('data-v') === exv.t; b.classList.toggle('on', o); b.setAttribute('aria-checked', o); if (o && popKey === exv.t) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } });
    $$('#rzSheet .ex-in').forEach(function (b) { var o = +b.getAttribute('data-v') === exv.lv; b.classList.toggle('on', o); b.setAttribute('aria-checked', o); });
    $$('#rzSheet .ex-dur .rz-chip').forEach(function (b) { var o = +b.getAttribute('data-v') === exv.min; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); });
    var mv = $('#exMinV'); if (mv) mv.textContent = exv.min; var st$ = $$('#rzSheet .ex-st'); if (st$[0]) st$[0].disabled = exv.min <= 5; if (st$[1]) st$[1].disabled = exv.min >= 180;
    exNum($('#exBurnN'), k); if (on) exNum($('#exMoreN'), exGain());
    var hv = $('#exHeavy'); if (hv) hv.hidden = !(exv.t === 'ogir' && st.profile.job === 'heavy'); var sn = $('#exStepN'); if (sn) sn.hidden = !stepsOn;
    var nm = T('exS_' + exv.t).toLowerCase(), bt = $('#exSaveB'); if (bt) { var a = T(exv.id ? 'exUpd' : 'exSave'), b2 = T('exMin', { n: exv.min }) + (exv.t === 'boshqa' ? '' : ' ' + nm); bt.innerHTML = '<span class="ct">' + esc(a) + '<span> · ' + esc(b2) + '</span></span>'; }
  }
  function exBucket(m) { return m <= 15 ? 'd15' : (m <= 30 ? 'd30' : (m <= 60 ? 'd60' : (m <= 90 ? 'd90' : 'dx'))); }
  function exSave() {
    if (!exv) return; var d = exv.d, isNew = !exv.id; if (isNew) { S.addEx(st, d, exv); stEv('mashq_qoshildi', exv.t + '.' + exBucket(exv.min)); } else S.updEx(st, d, exv.id, exv);
    prefs().exLast = exv.t; exv = null; exPulse = isNew; kit.closeSheet(); heroPrev = null; commit(); vib(); toast(T('exDone'), null, true); if (isNew) jobAskOnce();
  }
  function exDel(id, d) {
    var rm = S.removeEx(st, d, id), lr = function () { if (kit.sheetKind() === 'exlist') openExList(1); }; if (!rm) return; exv = null; if (kit.sheetKind() === 'mashq' || kit.sheetKind() === 'exshotc') kit.closeSheet(); xc = null; heroPrev = null; commit(); lr();          // ro'yxat oynasi ochiq bo'lsa — yangilanadi
    toast(T('exGone'), function () { S.restoreEx(st, d, rm); heroPrev = null; commit(); lr(); }, true);
  }
  /* v82: MASHG'ULOTNI SOAT SKRINSHOTIDAN QO'SHISH. «Mashg'ulot qo'shish» oynasidagi tugma → 1–3 skrinshot (galereya) → /api/kalkifit-mashq (AI FAQAT raqamlarni o'qiydi; alohida prompt) → tasdiqlash oynasi (hammasi tahrirlanadi).
     Kkal hisobi — S.shotKcal (faol → shu; umumiy/noma'lum → − tinch holat; kkal yo'q + puls → Keytel, − tinch holat; ikkalasi yo'q → MET). Soatdagi qadam krediti bilan ikki marta sanalmaydi (yozuvdagi stp → dayPlan ustma-ustligi). Skrinshot saqlanmaydi. */
  var xs = null, xc = null;
  function xsOpen(mode) { xs = { files: [], busy: false, err: '', lim: null, q: mode === 'qadam' }; stEv(xs.q ? 'qadam_skrinshot' : 'mashq_skrinshot', 'ochildi'); openSheet('exshot', xsHtml()); }
  function xsEv(k) { stEv(xs && xs.q ? 'qadam_skrinshot' : 'mashq_skrinshot', k); }
  function xsClean() { if (xs) xs.files.forEach(function (f) { try { URL.revokeObjectURL(f.u); } catch (e) {} }); }
  function xsHtml() {
    var h = shHead(T(xs.q ? 'xqT' : 'xsT')) + '<p class="rz-p sm">' + esc(T(xs.q ? 'xqHint' : 'xsHint')) + '</p>';
    if (xs.busy) return h + '<div class="rz-empty"><div class="sl-spin" aria-hidden="true"></div><b>' + esc(T('xsBusy')) + '</b></div>';
    if (xs.lim) return h + rlHtml(xs.lim.akk);
    if (xs.err) h += '<p class="rz-p warn" id="xsErr">' + esc(xs.err) + '</p>';
    var n = xs.files.length;
    if (n) h += '<div class="xs-th" id="xsTh">' + xs.files.map(function (f, i) { return '<div class="xs-i"><img alt="" src="' + f.u + '"><button type="button" class="rz-x" data-act="xsrm" data-i="' + i + '" aria-label="' + esc(T('xsRm')) + '">' + ico('x') + '</button></div>'; }).join('') + '</div><p class="rz-mut sm">' + esc(T('xsN', { n: n })) + '</p>';
    h += '<p class="rz-mut sm">' + esc(T(xs.q ? 'xqNote' : 'xsNote')) + '</p>';
    if (aiq && aiq.limit > 0) h += '<p class="rz-mut sm sl-aileft">' + esc(aiq.qoldi > 0 ? T('aiLeft', { q: aiq.qoldi, n: aiq.limit }) : T('aiLimit', { n: aiq.limit })) + '</p>';
    h += '<div class="rz-actions">' + (n < 3 ? '<button type="button" class="rz-btn ' + (n ? 'ghost' : 'primary') + '" data-act="xspick">' + ico('img') + ' ' + esc(T(n ? 'xsMore' : 'xsPick')) + '</button>' : '') + (n ? '<button type="button" class="rz-btn primary" data-act="xsgo">' + esc(T('xsRead')) + '</button>' : '') + '</div>';
    return xs.q ? h : h + '<button type="button" class="rz-btn ghost full" data-act="exadd">' + esc(T('xsManual')) + '</button>';
  }
  function xsRefresh() { if (xs && kit.sheetKind() === 'exshot') setSheet(xsHtml()); }
  function xsAdd(list) {
    if (!xs) return; (list || []).forEach(function (f) { if (f && xs.files.length < 3) xs.files.push({ file: f, u: URL.createObjectURL(f) }); }); xs.err = ''; xsRefresh();
  }
  function xsPick() {
    if (!xs || navigator.onLine === false) return;
    if (phNative()) { KalkiNative.pickPhotoFrom('PHOTOS').then(function (r) { if (r && r.file) xsAdd([r.file]); else if (r && !r.cancel) { xs.err = T('phErrPick'); xsRefresh(); setTimeout(function () { var i = $('#xsIn'); if (i) { i.value = ''; i.click(); } }, 200); } }); return; }
    var i = $('#xsIn'); if (i) { i.value = ''; i.click(); }
  }
  function xsGo() {
    if (!xs || !xs.files.length || xs.busy) return; var X = xs; X.busy = true; X.err = ''; X.lim = null; setSheet(xsHtml());
    var out = [], idx = 0, bad = function (key, q) { xsEv('xato'); X.busy = false; X.err = T(key); setSheet(xsHtml()); };
    (function next() {
      if (idx >= X.files.length) return send();
      imgPrep(X.files[idx].file, { px: 1600, maxBytes: 700000 }, function (b64, perr) { if (!b64) { bad(perr === 'hajm' ? 'phErrBig' : 'phErrFmt'); return; } out.push(b64); idx++; next(); });
    })();
    function send() {
      var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 55000);
      fetch('/api/kalkifit-mashq', { method: 'POST', signal: ctl ? ctl.signal : undefined, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ imgs: out, tur: X.q ? 'qadam' : undefined, til: isCyr() ? 'kirill' : lang, mijoz_id: cid(), platforma: aiPlat() || undefined }) })
        .then(function (r) { clearTimeout(tm); return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); }).then(function (res) {
          if (xs !== X) return; aiqSet(res.j); X.busy = false; var j = res.j || {};
          if (res.s === 429) { xsEv('xato'); if (j.sabab !== 'sayt' && j.limit > 0) X.lim = { akk: !!j.akkaunt }; else X.err = T(j.sabab === 'sayt' ? 'phSite' : 'phLimit'); setSheet(xsHtml()); }
          else if (res.s === 200 && X.q && j.qadam) { xsEv('oqildi'); xsClean(); xqFrom(j.qadam); }
          else if (res.s === 200 && (X.q ? j.qadam === null : j.mashq === null)) { xsEv('emas'); xsClean(); X.files = []; X.err = T(X.q ? 'xqNone' : 'xsNone'); setSheet(xsHtml()); }
          else if (res.s === 200 && j.mashq) { xsEv('oqildi'); xsClean(); xcFrom(j.mashq); }
          else { xsEv('xato'); var sb = j.sabab; X.err = T(res.s === 413 || sb === 'hajm' ? 'phErrBig' : (sb === 'format' ? 'phErrFmt' : (sb === 'band' ? 'phErrBand' : (sb === 'vaqt' ? 'phErrTime' : (res.s >= 500 ? 'phErrSrv' : 'xsErr'))))); setSheet(xsHtml()); }
        }).catch(function (e) { clearTimeout(tm); if (xs !== X) return; xsEv('xato'); var k = aiNetErr(e); X.busy = false; X.err = T(k === 'vaqt' ? 'phErrTime' : 'phErrNet'); setSheet(xsHtml()); });
    }
  }
  /* v85: soat ilovasining kunlik QADAM skrinshotidan bugungi qadam (Health Connect'ga yozilmasa zaxira yo'l). AI faqat sonni o'qiydi → tasdiqlash oynasi → QO'LDA qadam kabi saqlanadi: S.setManualSteps(soat jami − avtomatik) —
     avtomatik qiymat almashtirilmaydi (day.steps = sa + qo'lda), avtomatik keyin o'ssa ham qo'lda ustama o'zgarmaydi. Skrinshot saqlanmaydi; limit rasm AI hisobidan (xatoda qaytariladi). */
  var xq = null;
  function xqFrom(q) { var tod = todayStr(), d = q.sana && q.sana <= tod && q.sana >= Dt.addDays(tod, -60) ? q.sana : tod; xq = { d: d, n: String(q.qadam), src: q.manba || '' }; openSheet('qshotc', xqHtml()); }
  function xqNum() { return Math.max(0, Math.min(80000, Math.round(num(xq && xq.n)) || 0)); }
  function xqAuto() { var x = S.dayOf(st, xq.d); return x && x.sa > 0 ? Math.round(x.sa) : 0; }
  function xqPrev() {
    var n = xqNum(), a = xqAuto(), m = Math.max(0, n - a);
    return n < 1 ? '' : (m > 0 ? esc(T('xqAdd', { m: fmt(m), t: fmt(a + m) })) : esc(T('xqKam')));
  }
  function xqHtml() {
    var h = shHead(T('xqConfT')) + '<p class="rz-p sm">' + esc(T('xqConfH')) + '</p>' + (xq.src ? '<p class="rz-mut sm">' + esc(xq.src) + '</p>' : '');
    h += '<label class="rz-lbl" for="xqN">' + esc(T('xqSteps')) + '</label><input class="rz-in" id="xqN" type="text" inputmode="numeric" autocomplete="off" value="' + esc(xq.n) + '" aria-describedby="xqPrev">';
    if (xq.d !== todayStr()) h += '<p class="rz-p sm warn" id="xqDate">' + esc(T('xqDate', { d: xq.d.split('-').reverse().join('.') })) + '</p>';
    h += '<p class="rz-mut sm">' + esc(T('xqAuto', { a: fmt(xqAuto()) })) + '</p><p class="rz-p sm" id="xqPrev" aria-live="polite">' + xqPrev() + '</p>';
    return h + '<div class="rz-actions"><button type="button" class="rz-btn primary" id="xqSave" data-act="xqsave"' + (xqNum() > xqAuto() ? '' : ' disabled') + '>' + esc(T('xqSave')) + '</button></div>';
  }
  function xqUpd() { var a = $('#xqPrev'), b = $('#xqSave'); if (a) a.innerHTML = xqPrev(); if (b) b.disabled = !(xqNum() > xqAuto()); }
  function xqSave() {
    if (!xq) return; var n = xqNum(), a = xqAuto(); if (n <= a) { stEv('qadam_skrinshot', 'kam'); kit.closeSheet(); toast(T('xqKam')); xq = null; return; }
    S.setWatchSteps(st, xq.d, n); swRecentAdd(n); stEv('qadam_skrinshot', 'saqlandi'); xq = null; kit.closeSheet(); heroPrev = null; commit(); toast(T('xqSaved'), null, true);
  }
  function xcMin() { return Math.max(1, Math.min(600, Math.round(num(xc.min)) || 1)); }
  function xcT0() { if (!xc.tm || !/^\d{2}:\d{2}$/.test(xc.tm) || !/^\d{4}-\d{2}-\d{2}$/.test(xc.d)) return 0; var p = xc.d.split('-'), q = xc.tm.split(':'); return new Date(+p[0], +p[1] - 1, +p[2], +q[0], +q[1]).getTime() || 0; }
  function xcFrom(m) {
    var walk = m.tur === 'yurish', hiit = m.tur === 'hiit', t = walk ? 'boshqa' : (hiit ? 'uyda' : (S.EX[m.tur] ? m.tur : 'boshqa')), tod = todayStr(), d = m.sana && m.sana <= tod && m.sana >= Dt.addDays(tod, -60) ? m.sana : tod;
    xc = { id: null, d: d, d0: d, t: t, lv: walk ? 0 : (hiit ? 2 : 1), wk: walk, nm: m.nom || (walk ? T('xcWalk') : ''), min: m.daq || 30, minMiss: !m.daq, kcal: m.kkal ? String(m.kkal) : '', kt: m.kkal_turi === 'faol' || m.kkal_turi === 'umumiy' ? m.kkal_turi : 'nom',
      hr: m.puls ? String(m.puls) : '', hx: m.pulsMax ? String(m.pulsMax) : '', dist: m.masofa ? String(m.masofa) : '', stp: m.qadam ? String(m.qadam) : '', src: m.manba || '', tm: m.sana ? (m.vaqt || '') : '', manual: false, kc: 0 };
    xcCalc(); openSheet('exshotc', xcHtml()); xcApply();
  }
  function openShotEdit(e, d) {
    xc = { id: e.id, d: d, d0: d, t: e.t, lv: e.lv, wk: false, nm: e.nm || '', min: e.min, minMiss: false, kcal: e.kr ? String(e.kr) : '', kt: e.kt || 'nom', hr: e.hr ? String(e.hr) : '', hx: e.hx ? String(e.hx) : '', dist: e.dist ? String(e.dist) : '', stp: e.stp ? String(e.stp) : '', src: e.src || '', tm: e.t0 ? (function (x) { var z = new Date(x); return ('0' + z.getHours()).slice(-2) + ':' + ('0' + z.getMinutes()).slice(-2); })(e.t0) : '', manual: e.km === 'qolda', kc: e.kc || 0 };
    xcCalc(); if (xc.manual) xc.kc = e.kc || 0; openSheet('exshotc', xcHtml()); xcApply();
  }
  function xcCalc() {
    var w = S.currentWeight(st) || num(st.profile.weight); xc.res = S.shotKcal({ t: xc.t, min: xcMin(), lv: xc.lv, kcal: num(xc.kcal), kt: xc.kt, hr: num(xc.hr) }, st.profile, w); if (!xc.manual) xc.kc = xc.res.net;
    var c = { id: '_p', t: xc.t, min: xcMin(), lv: xc.lv, kc: xc.kc, ts: 0 }, st0 = num(xc.stp) > 0 ? Math.round(num(xc.stp)) : (xc.wk ? xcMin() * 100 : 0); if (st0) c.stp = st0;
    xc.cand = c; xc.dup = S.exDup(st, xc.d, { t: xc.t, min: xcMin(), t0: xcT0() }, xc.id);
  }
  function xcGain() { var d = xc.d, d0 = (st.days && st.days[d]) || {}, l = (d0.ex || []).filter(function (e) { return e.id !== xc.id; }), mk = function (ex) { var days = Object.assign({}, st.days); days[d] = Object.assign({}, d0, { ex: ex }); return S.dayPlan(Object.assign({}, st, { days: days }), d).limit; }; return Math.max(0, mk(l.concat([xc.cand])) - mk(l)); }
  function xcWhy(res, manual, hr, min) { var m = manual ? 'qolda' : res.method; return T('xcM_' + m, { k: fmt(res.kr), r: fmt(res.rest), n: fmt(res.net), h: hr, m: min, g: fmt(res.gross) }); }
  function xcHtml() {
    var r = xc.res, kts = ['faol', 'umumiy', 'nom'];
    var h = shHead(T('xcT')) + (xc.src ? '<p class="xc-src" data-cyr="skip">' + ico('watch', 'sl-inl') + ' ' + esc(T('xcFrom', { x: xc.src })) + (xc.nm ? ' · ' + esc(xc.nm) : '') + '</p>' : (xc.nm ? '<p class="xc-src">' + esc(xc.nm) + '</p>' : ''));
    h += '<div class="rz-fl">' + esc(T('exTurL')) + '</div><div class="ex-grid" role="radiogroup" aria-label="' + esc(T('exTurL')) + '">' + S.EX_ORDER.map(function (k2) { return '<button type="button" class="ex-t' + (k2 === xc.t ? ' on' : '') + '" role="radio" aria-checked="' + (k2 === xc.t) + '" data-act="xct" data-v="' + k2 + '"><span class="ic c-' + k2 + '" aria-hidden="true">' + ico('exr_' + k2) + '</span><span class="nm">' + esc(T('exS_' + k2)) + '</span><span class="ck" aria-hidden="true">✓</span></button>'; }).join('') + '</div>';
    h += '<div class="kq-lbg">' + numFld('xcMin', T('xcDur'), String(xc.minMiss ? '' : xc.min), '', 'numeric') + '<label class="rz-f" for="xcDate"><span>' + esc(T('xcDate')) + '</span><input id="xcDate" type="date" value="' + esc(xc.d) + '" max="' + esc(todayStr()) + '" min="' + esc(Dt.addDays(todayStr(), -60)) + '"></label>' + numFld('xcHr', T('xcHr'), xc.hr, '', 'numeric') + numFld('xcHx', T('xcHx'), xc.hx, '', 'numeric') + '</div>';
    h += '<div class="kq-lbg">' + numFld('xcKr', T('xcKrL'), xc.kcal, '', 'numeric') + '</div><div class="rz-chips" role="group" aria-label="' + esc(T('xcKt')) + '" id="xcKts">' + kts.map(function (k) { return '<button type="button" class="rz-chip' + (xc.kt === k ? ' on' : '') + '" data-act="xckt" data-v="' + k + '" aria-pressed="' + (xc.kt === k) + '">' + esc(T('xcKt_' + k)) + '</button>'; }).join('') + '</div>';
    h += '<div class="xc-res" id="xcRes"><label class="rz-f" for="xcKc"><span id="xcKcL"></span><input id="xcKc" type="text" inputmode="numeric" autocomplete="off" value="' + esc(String(xc.kc)) + '"></label><p class="rz-p sm xc-why" id="xcWhy"></p><p class="rz-p sm"><b id="xcGain"></b></p></div><div id="xcDup"></div><p class="rz-p sm" id="xcStpN" hidden>' + esc(T('xcStp')) + '</p>';
    h += '<div class="pw-bar">' + (xc.id ? '<button type="button" class="pw-del" data-act="xcdel" aria-label="' + esc(T('exDel')) + '">' + ico('trash') + '</button>' : '') + '<button type="button" class="sl-main" id="xcSaveB" data-act="xcsave"></button></div>';
    return h;
  }
  function xcApply() {
    if (!xc || kit.sheetKind() !== 'exshotc') return; var r = xc.res, m = xc.manual ? 'qolda' : r.method, g = xcGain();
    var kl = $('#xcKcL'); if (kl) kl.textContent = T('xcKc') + (m === 'puls' ? ' · ' + T('xcPulsTag') : ''); var ki = $('#xcKc'); if (ki && document.activeElement !== ki) ki.value = String(xc.kc);
    var wy = $('#xcWhy'); if (wy) wy.textContent = xcWhy(r, xc.manual, xc.hr, xcMin()); var gn = $('#xcGain'); if (gn) gn.textContent = T('xcGain', { n: fmt(g) });
    var du = $('#xcDup'); if (du) du.innerHTML = xc.dup ? '<p class="rz-p warn sm" id="xcDupT">' + esc(T('xcDup', { x: exLabel(xc.dup) })) + '</p>' : '';
    var sn = $('#xcStpN'); if (sn) sn.hidden = !(S.jobOn(st) && xc.cand && xc.cand.stp);
    var kts = $('#xcKts'); if (kts) kts.hidden = !(num(xc.kcal) > 0);
    var nm = xc.nm || T('exS_' + xc.t).toLowerCase(), bt = $('#xcSaveB'); if (bt) bt.innerHTML = '<span class="ct">' + esc(T(xc.id ? 'exUpd' : 'exSave')) + '<span> · ' + esc(T('exMin', { n: xcMin() }) + ' ' + nm) + '</span></span>';
    $$('#rzSheet .ex-t').forEach(function (b) { var o = b.getAttribute('data-v') === xc.t; b.classList.toggle('on', o); b.setAttribute('aria-checked', o); });
    $$('#xcKts .rz-chip').forEach(function (b) { var o = b.getAttribute('data-v') === xc.kt; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); });
  }
  function xcRead(id, v) {
    var k = { xcMin: 'min', xcHr: 'hr', xcHx: 'hx', xcKr: 'kcal', xcDate: 'd', xcKc: 'kc' }[id]; if (!k) return false;
    if (k === 'kc') { xc.manual = v.trim() !== ''; xcCalc(); if (xc.manual) xc.kc = Math.max(0, Math.round(num(v))); return true; }
    if (k === 'd') { if (/^\d{4}-\d{2}-\d{2}$/.test(v)) xc.d = v; } else if (k === 'min') { xc.min = num(v); xc.minMiss = !(num(v) > 0); } else xc[k] = v.replace(/[^\d.,]/g, '');
    if (k === 'min' || k === 'hr' || k === 'kcal') xc.manual = false;          // hisob kirishi o'zgardi — qo'lda kkal bekor, qayta hisoblanadi
    xcCalc(); return true;
  }
  function xcSave() {
    if (!xc) return; var min = xcMin(), c = xc.cand, isNew = !xc.id, r = xc.res;
    if (xc.minMiss) { var mi = $('#xcMin'); if (mi) mi.focus(); return; }
    var o = { shot: 1, t: xc.t, min: min, lv: xc.lv, kc: xc.kc, km: xc.manual ? 'qolda' : r.method, kr: num(xc.kcal) > 0 ? num(xc.kcal) : null, kt: num(xc.kcal) > 0 ? xc.kt : null, rs: r.rest, hr: num(xc.hr) || null, hx: num(xc.hx) || null, src: xc.src, nm: xc.nm, dist: num(xc.dist) || null, stp: c && c.stp || null, t0: xcT0() || null };
    if (!isNew && xc.d !== xc.d0) { S.removeEx(st, xc.d0, xc.id); isNew = true; xc.id = null; }
    if (isNew) { S.addEx(st, xc.d, o); stEv('mashq_qoshildi', xc.t + '.' + exBucket(min)); stEv('mashq_skrinshot', 'saqlandi'); stEv('mashq_skrinshot', 'kkal_usul.' + r.method); if (xc.dup) stEv('mashq_skrinshot', 'dublikat'); } else S.updEx(st, xc.d, xc.id, o);
    prefs().exLast = xc.t; xc = null; xs = null; exPulse = isNew; kit.closeSheet(); heroPrev = null; commit(); vib(); toast(T('exDone'), null, true); if (isNew) jobAskOnce();
  }
  function xcMeta(e) { var p = []; if (e.src) p.push(T('xcFrom', { x: e.src })); if (e.hr) p.push('♥ ' + e.hr); return p.join(' · '); }
  function xcKcalHtml(d) {          // «Kaloriya hisobi» oynasi: shu kundagi skrinshot mashg'ulotlari qaysi usulda hisoblangani
    var x = S.dayOf(st, d), l = (x && x.ex || []).filter(function (e) { return e.km; }); if (!l.length) return '';
    var w = S.currentWeight(st) || num(st.profile.weight);
    return '<div class="rz-fl">' + esc(T('xkShotT')) + '</div><div class="rz-xrows" id="xkShot">' + l.map(function (e) {
      var rs = S.shotKcal({ t: e.t, min: e.min, lv: e.lv, kcal: e.kr, kt: e.kt, hr: e.hr }, st.profile, w);
      return xr('', ((e.nm || T('ex_' + e.t)) + ' · ' + T('exMin', { n: e.min })) + ' — ' + xcWhy(rs, e.km === 'qolda', e.hr, e.min), fmt(e.kc != null ? e.kc : rs.net));
    }).join('') + '</div><p class="rz-p sm">' + esc(T('xkShotN')) + '</p>';
  }
  function jobAskOnce() {                              // birinchi qadam/mashg'ulot: ish turi modeli (iPhone/veb — qo'lda; Android — tasdiqlanmagan bo'lsa)
    if (st.profile.job && S.jobOn(st)) return; if (isNativeApp()) { if (!st.profile.job && !prefs().jobAsked && qaOn()) setTimeout(openJob, 420); return; }
    if (prefs().qm == null) setTimeout(function () { openJob(true); }, 420);
  }
  /* qo'lda qadam (iPhone/veb; Android'da yo'q — avtomatik): bugun yoki kecha (oxirgi 2 kun) */
  var siv = null;
  function openStepIn(d, from) { siv = { d: d || todayStr(), w: swMode() }; if (from) stEv('qadam_soat', 'ochildi.' + from); openSheet('stepin', stepInHtml(), { noFocus: false }); setTimeout(function () { var i = $('#siN'); if (i) try { i.focus(); } catch (e) {} }, 120); }
  function stepInHtml() {
    var t = todayStr(), y = Dt.addDays(t, -1), v = (S.dayOf(st, siv.d) || {}).steps || '';
    var rec = swRecent(), xd = S.dayOf(st, siv.d) || {}; if (siv.w) v = xd.sw != null ? xd.sw : '';
    return shHead(T(siv.w ? 'swT' : 'stInT')) + (siv.w ? '<p class="rz-p sm">' + esc(T('swH')) + '</p>' + (xd.sa > 0 ? '<p class="rz-mut sm" id="siAuto">' + esc(T('swAuto', { n: fmt(xd.sa) })) + '</p>' : '') : '<p class="rz-mut sm" id="siMode">' + esc(stepMode().t) + '</p><p class="rz-p sm">' + esc(T('stInH')) + '</p>') + '<p class="rz-p sm" id="siCred">' + esc(credNote()) + '</p><div class="rz-seg si-day" role="group">' + [[t, 'stD0'], [y, 'stD1']].map(function (o) { return '<button type="button" class="' + (siv.d === o[0] ? 'on' : '') + '" data-act="sid" data-v="' + o[0] + '" aria-pressed="' + (siv.d === o[0]) + '">' + esc(T(o[1])) + '</button>'; }).join('') + '</div>' +
      '<label class="rz-f" for="siN"><span>' + esc(T(siv.w ? 'swL' : 'stInL')) + '</span><input id="siN" type="number" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" min="0" max="60000" step="1" value="' + esc(v) + '" placeholder="8 000"></label>' +
      (rec.length ? '<div class="rz-chips si-rec" role="group" aria-label="' + esc(T('swRec')) + '"><span class="rz-mut sm">' + esc(T('swRec')) + ':</span>' + rec.map(function (n0) { return '<button type="button" class="rz-chip" data-act="sirec" data-v="' + n0 + '">' + fmt(n0) + '</button>'; }).join('') + '</div>' : '') +
      (prefs().qm === 'on' || st.profile.job ? '<label class="rz-f si-ae" for="siAe"><span>' + esc(T('aeL')) + '</span><input id="siAe" type="number" inputmode="numeric" min="0" max="' + S.AE_MAX + '" step="1" value="' + esc((S.dayOf(st, siv.d) || {}).ae || '') + '" placeholder="650"></label><p class="rz-p sm rz-mut si-aeh">' + esc(T('aeH')) + '</p>' : '') +          // v62: iPhone soat — qadam + mashg'ulot krediti o'rniga
      '<div class="rz-actions"><button type="button" class="rz-btn primary" data-act="sisave">' + esc(T('stInSave')) + '</button></div>' + (siv.w && isNativeApp() ? '<button type="button" class="rz-btn ghost full si-shot" data-act="xqopen">' + ico('img') + ' ' + esc(T('swShot')) + '</button>' : '');
  }
  /* v98: QO'LDA KIRITISH — birinchi darajali yo'l (Honor/Huawei soati Health Connect'ga yozmaydi). swMode — soatdan kiritish oynasi (Android ilova yoki «Qadamni qo'lda kiritaman» rejimi);
     qiymat — soatdagi JAMI (S.setWatchSteps: kun = max(avtomatik, soat), manbasi belgilanadi); oxirgi 3 ta kiritilgan son eslab qolinadi (faqat shu qurilmada) */
  function swMode() { return isNativeApp() || !!QA || !!prefs().sman; }
  function swRecent() { try { var a = JSON.parse(localStorage.getItem('kalki_sw_rec') || '[]'); return Array.isArray(a) ? a.filter(function (x) { return x > 0 && x <= 60000; }).slice(0, 3) : []; } catch (e) { return []; } }
  function swRecentAdd(n) { if (!(n > 0)) return; try { var a = swRecent().filter(function (x) { return x !== n; }); a.unshift(n); localStorage.setItem('kalki_sw_rec', JSON.stringify(a.slice(0, 3))); } catch (e) { } }
  function sman() { return !!prefs().sman; }          // «Qadamni qo'lda kiritaman»: Health Connect so'rovlari va «ulanmayapti» ogohlantirishlari chiqmaydi
  function swRemC() { var r = prefs().swRem || {}; return { on: r.on !== false, t: r.t != null ? +r.t : 21 * 60 }; }
  var SW_ID = 7003;
  function swSetHtml() {          // Profil: «Qadamni qo'lda kiritaman» + kechki eslatma vaqti
    var on = sman(), c = swRemC(), hh = function (m) { return (m < 600 ? '0' : '') + Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + (m % 60); };
    return '<div class="sl-remc sl-qarow sl-swrow"><div class="sl-remr" id="swRow"><div class="sl-remm"><span class="ic" aria-hidden="true">' + ico('watch') + '</span><span class="t"><b>' + esc(T('swMan')) + '</b><small>' + esc(T('swManH')) + '</small></span></div>' + swHtml(on, 'smantog', T('swMan'), false, ' data-v="' + (on ? '0' : '1') + '"') + '</div>'
      + (on ? '<div class="sl-remr sl-swrem"><div class="sl-remm"><span class="t"><b>' + esc(T('swRemT')) + '</b><small>' + esc(T('swRemH')) + '</small></span></div><input type="time" id="swRemT" value="' + hh(c.t) + '" aria-label="' + esc(T('swRemT')) + '"' + (c.on ? '' : ' disabled') + '>' + swHtml(c.on, 'swremtog', T('swRemT'), false, ' data-v="' + (c.on ? '0' : '1') + '"') + '</div>' : '') + '</div>';
  }
  function swNotifSync() {          // Android: har kuni (standart 21:00) «Soatda bugun necha qadam?» — bosilsa kiritish oynasi; rejim o'chsa — bekor
    if (!NAT || !NAT.notif || !NAT.notif.ok()) return; var c = swRemC();
    if (!sman() || !c.on || NS.perm !== 'granted') { NAT.notif.cancel([SW_ID]); return; }
    var C = window.KalkiNative; C.call('LocalNotifications', 'cancel', { notifications: [{ id: SW_ID }] }).catch(function () {}).then(function () { /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      return C.call('LocalNotifications', 'schedule', { notifications: [{ id: SW_ID, title: natTr(lolaCfg().ism + ' · KalkiFit'), body: natTr(T('swRemB')), smallIcon: 'ic_stat_kalkifit', iconColor: '#E8572F', extra: { qw: 1 }, schedule: { on: { hour: Math.floor(c.t / 60), minute: c.t % 60 }, allowWhileIdle: true } }] });
    }).catch(function () {});
  }
  function stepInSave() {
    var i = $('#siN'), n = Math.max(0, Math.min(60000, Math.round(num(i && i.value)))), d = siv.d, first = prefs().qm == null; if (siv.w) { S.setWatchSteps(st, d, n); swRecentAdd(n); stEv('qadam_soat', 'kiritildi.' + (d === todayStr() ? 'bugun' : 'kecha')); if (S.stepSrc(S.dayOf(st, d)) === 'soat') stEv('qadam_soat', 'manba_soat'); } else S.setSteps(st, d, n); var ae = $('#siAe'); if (ae) { S.setAe(st, d, ae.value); if (num(ae.value) > 0) stEv('aktiv_energiya'); } stEv('qadam_qolda', d === todayStr() ? 'bugun' : 'kecha');
    siv = null; kit.closeSheet(); heroPrev = null; commit(); vib(); toast(T('stInDone'), null, true); if (first && n > 0) jobAskOnce();
  }
  /* chapga surib o'chirish (mashg'ulot qatori) */
  (function () {
    var row = null, x0 = 0, y0 = 0, dx = 0, hz = null;
    document.addEventListener('pointerdown', function (e) { var b = e.target.closest && e.target.closest('.sl-exr'); if (!b) return; row = b; x0 = e.clientX; y0 = e.clientY; dx = 0; hz = null; row.style.transition = 'none'; }, true);
    document.addEventListener('pointermove', function (e) { if (!row) return; var mx = e.clientX - x0, my = e.clientY - y0; if (hz == null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) hz = Math.abs(mx) > Math.abs(my); if (!hz) return; dx = Math.min(0, mx); row.style.transform = 'translateX(' + dx + 'px)'; row.parentNode.classList.toggle('del', dx < -70); }, true);
    var end = function () { if (!row) return; var r = row; row = null; r.style.transition = ''; if (hz && dx < -90) { r.parentNode.classList.add('gone'); r.style.transform = 'translateX(-110%)'; r.__sw = 1; setTimeout(function () { exDel(r.getAttribute('data-id'), r.getAttribute('data-d')); }, reduce ? 0 : 180); } else { r.style.transform = ''; r.parentNode.classList.remove('del'); if (hz) r.__sw = 1; } };
    document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true);
  })();
  /* v54: «Afsona yoki haqiqat?» (assets/kalkifit-afsona.js, data/afsonalar.json) — Bugun'da «Kunning savoli» (ilovaning 3-kunidan), Imkoniyatlar → «Bilim» */
  var AF = window.KalkiAfsona ? KalkiAfsona.create({ root: root, lang: function () { return lang; }, state: function (v) { if (v !== undefined) st.afsona = v; return st.afsona; }, save: save, ev: stEv, go: afGo,
    share: function (cv, nm) { sharePng(cv, nm); }, reduce: function () { return !!reduce; }, today: todayStr, haptic: function (ok) { vib(ok ? 18 : 8); }, onClose: function () { if (view === 'today' && !kit.sheetKind()) render(); } }) : null;
  function afTeaser() {
    if (!AF || !st || !st.setup || !oneTimeOk() || Dt.daysBetween((function (d) { return Dt.ymd(d.getFullYear(), d.getMonth() + 1, d.getDate()); })(new Date(st.created || Date.now())), todayStr()) < 2) return '';          // birinchi 2 kunda yo'q
    if (!AF.ready()) { AF.load(function (d) { if (d && view === 'today' && !kit.sheetKind() && !AF.isOpen()) render(); }); return ''; }
    return AF.teaserHtml();
  }
  function afGo(k) {                                   // maslahat → ilovadagi joy
    if (k === 'tartib') return openTartib(); if (k === 'oqsil') return openProtG(); if (k === 'plato') return goTab('history', function () { openPlato(); });
    if (k === 'kcal') return goTab('today', function () { openExplainKcal(); }); if (k === 'search') return goTab('today', function () { openAdd({}); });
    if (k === 'suv') return goTab('today', function () { var w = $('#wCard'); if (w) { if (w.scrollIntoView) w.scrollIntoView({ block: 'center' }); flashEl(w); } });
    if (k === 'qadam') return goTab(stepCard() ? 'today' : 'history', function () { var c = $('.sl-s') || $('.sl-stepbig') || $('.sl-stepweb'); if (c) { if (c.scrollIntoView) c.scrollIntoView({ block: 'center' }); flashEl(c); } });
    if (k === 'vazn') return goTab('history', function () { var c = $('.pl-w') || $('#wtCard'); if (c) { if (c.scrollIntoView) c.scrollIntoView({ block: 'center' }); flashEl(c); } });
  }
  /* Bugun: halqa ostida ko'pi bilan BITTA karta — ilova yangilanishi › baliq kuni › (kun yakunida) eslatma taklifi › eslatma (zaxira, Haftangiz) › o'rnatish taklifi › «Yemaydigan narsangiz bormi?» › birinchi hafta maslahati */
  /* v62: me'yor formulasi ehtiyotkorroq bo'ldi — eski foydalanuvchida oxirgi 7 kun o'rtacha limiti > 8% o'zgarsa, bir martalik izoh (S.limShift) */
  function limChgHtml(t) {
    if (!st || !st.setup || (KD && KD.on)) return ''; var p = prefs();
    if (!p.limV62) { p.limV62 = 1; var r = S.limShift(st, t), old = !st.created || st.created < Date.now() - 864e5; if (old && Math.abs(r.pct) > 0.08) p.limShow = { a: r.old, b: r.cur }; save(); }
    var m = p.limShow; if (!m) return '';
    return '<section class="rz-card sl-lim" id="limCard"><b>' + esc(T('lmT', { a: fmt(m.a), b: fmt(m.b) })) + '</b><p class="rz-p sm">' + esc(T('lmH')) + '</p><div class="rz-actions"><button type="button" class="rz-btn sm ghost" data-act="xkcal">' + esc(T('kcHisob')) + '</button><button type="button" class="rz-btn sm primary" data-act="lmok">' + esc(T('lmOk')) + '</button></div></section>';
  }

  /* ---------- v75: BIRINCHI OVQAT KARTASI (aktivatsiya). Yangi foydalanuvchi (yaratilgandan 0–1 kun, hali bitta ham ovqat yozmagan): halqa ostida karta — 3 katta usul (rasm, ovoz, qidiruv) + soatga qarab 6 tez tanlov
     (bir bosishda standart porsiya). Birinchi ovqat qo'shilsa yo'qoladi («Zo'r boshlanish!»); «Keyinroq» — bugun qaytmaydi; birinchi kun yozilmagan bo'lsa — ertasi kuni birinchi ochilishda BIR marta. Eski foydalanuvchida (ovqati bor) chiqmaydi.
     Prefs: prefs().fc = { c: «Keyinroq» sanasi, d2: 2-kun ko'rsatilgan sana, sh: {sana:1} ko'rsatilgan kunlar, s: 1 — karta ko'rsatilgan, done: 1 — birinchi ovqat qo'shildi } ---------- */
  var fcVis = false, fcSess = false, fcCel = 0, fcCelAt = 0;
  var FC_CHIPS = {
    b: [['non', 'bolak', 2], ['choy', 'piyola', 1], ['tuxum', 'dona', 2], ['qaymoq', 'qoshiq', 2], ['sut', 'stakan', 1], ['olma', 'dona', 1]],
    l: [['osh', 'kosa', 1], ['shurva', 'kosa', 1], ['manti', 'dona', 5], ['lagmon', 'kosa', 1], ['somsa', 'dona', 1], ['salat-sabzavot', 'likop', 1]],
    s: [['choy', 'piyola', 1], ['olma', 'dona', 1], ['banan', 'dona', 1], ['yogurt-tabiiy', 'dona', 1], ['somsa', 'dona', 1], ['sut', 'stakan', 1]]
  };
  function fcAnyFood() { return Object.keys(st.days || {}).some(function (d) { var x = st.days[d]; return x && x.food && x.food.length; }); }
  function fcShow(t) {
    if (!st || !st.setup || (KD && KD.on) || !st.created || lsGet('kalki_no_fc') === '1') return false;          // kalki_no_fc — sinov/ichki o'chirgich (kalki_no_intro kabi)
    var p = prefs(), f = p.fc || (p.fc = {}); if (f.done || fcAnyFood()) return false;
    var cd = new Date(st.created), age = Dt.daysBetween(Dt.ymd(cd.getFullYear(), cd.getMonth() + 1, cd.getDate()), t);
    if (age < 0 || age > 1 || f.c === t) return false;
    if (age === 1) { if (f.d2 && f.d2 !== t) return false; if (!f.d2) { f.d2 = t; fcSess = true; save(); } else if (!fcSess) return false; }
    return true;
  }
  function fcMeal() { var m = mealNow(); return m === 'b' ? 'b' : (m === 'l' || m === 'd' ? 'l' : 's'); }
  function fcList() {
    return FC_CHIPS[fcMeal()].map(function (c) { var f = foodById(c[0]); return f ? { id: c[0], u: c[1], q: c[2], f: f } : null; }).filter(Boolean);
  }
  function fcHtml() {
    var p = prefs(), f = p.fc, t = todayStr(), first = !(f.sh && f.sh[t]);
    if (first) { (f.sh || (f.sh = {}))[t] = 1; f.s = 1; save(); stEv('birinchi_karta', 'korsatildi'); }
    var chips = fcList().map(function (c, i) { return '<button type="button" class="sl-chip fc-chip" data-act="fcchip" data-i="' + i + '" title="' + esc(c.q + ' ' + (unitName(c.u))) + '">' + esc(nameOf(c.f).replace(/\s*\(.*\)\s*$/, '')) + '</button>'; }).join('');
    return '<section class="rz-card sl-fc" id="fcCard" aria-labelledby="fcT"><h3 id="fcT">' + esc(T('bkT')) + '</h3><p class="rz-p sm">' + esc(T('bkH')) + '</p>' +
      '<div class="fc-big"><button type="button" class="fc-b" data-act="fcrasm"><i aria-hidden="true">' + ico('cam') + '</i><span>' + esc(T('bkCam')) + '</span></button>' +
      '<button type="button" class="fc-b" data-act="fcovoz"><i aria-hidden="true">' + ico('mic') + '</i><span>' + esc(T('bkMic')) + '</span></button>' +
      '<button type="button" class="fc-b" data-act="fcqid"><i aria-hidden="true">' + ico('search') + '</i><span>' + esc(T('bkSrch')) + '</span></button></div>' +
      '<div class="fc-chips" role="group" aria-label="' + esc(T('bkQ')) + '">' + chips + '</div>' +
      '<button type="button" class="sl-txtbtn fc-later" data-act="fcx">' + esc(T('bkLater')) + '</button></section>';
  }
  function fcUse(usul) { stEv('birinchi_karta', usul); }
  function fcLater() { var f = prefs().fc || (prefs().fc = {}); f.c = todayStr(); save(); stEv('birinchi_karta', 'yopildi'); render(); }
  function fcChipAdd(i) {
    var c = fcList()[i]; if (!c) return; var o = {}; if (!prepFood(o, c.id, null, null)) return;
    if (o.food && o.food.u && o.food.u.some(function (u) { return u[0] === c.u; })) { o.unit = c.u; o.qty = c.q; }
    o.aq = false; o.amb = false; var meal = fcMeal() === 'l' ? mealNow() : mealNow();
    var e = entryOf(o); e.meal = meal; var it = S.addFood(st, todayStr(), e); fcUse('chip'); stEv('ovqat_qoshildi', 'tavsiya'); vib(); fcLast = it.id; commit();
  }
  var fcLast = null;
  function fcAfter(t, x, n) {                          // birinchi ovqat qo'shildi: karta yo'qoladi, iliq tasdiq (halqa animatsiyasi bilan 1,5 s)
    var f = prefs().fc; if (!f || !f.s || f.done || !fcAnyFood()) return;
    f.done = 1; save(); stEv('birinchi_karta', 'qoshildi'); fcCel = n; fcCelAt = Date.now(); var k = 0;
    var go = function () { if (view !== 'today') return; if (kit.sheetKind() && k++ < 40) { setTimeout(go, 600); return; } var el = $('.sl-big'); if (el && !reduce) { el.classList.add('fc-pop'); setTimeout(function () { el.classList.remove('fc-pop'); }, 1500); } toast(n > 0 ? T('bkOk', { k: fmt(n) }) : T('bkOk0'), null, true, 1500); if (fcLast) { var row = $('#rzMain [data-act=editfood][data-id="' + fcLast + '"]'); if (row) flashEl(row); fcLast = null; } };
    setTimeout(go, 500);
  }
  /* ---------- v87: BIR XILLIK MASLAHATI (S.bixil): hazilomuz, aybdor qilmaydi; qo'shilgandan keyin Bugun'dagi yagona karta o'rnida (boshqa kartalar/chiplar bilan ALMASHADI).
     prefs().bx = { off: 1 — o'chirilgan (Profil → Eslatmalar'da qayta yoqiladi), last: oxirgi ko'rsatilgan sana (haftada 1), cur: { d, k, g, n, i, x }, u: { guruh: oxirgi matn raqami } } ---------- */
  var BX_ICO = { kartoshka: '🥔', guruch: '🍚', xamir: '🥟', qizil_gosht: '🥩', tovuq: '🍗', baliq: '🐟', tuxum: '🥚', dukkakli: '🫘', sut: '🥛', fastfud: '🍔', ichimlik: '🥤', shirinlik: '🍰', oqsil: '💪' };
  var BX_ALT = { ichimlik: ['meva', 'sut', 'sabzavot'], shirinlik: ['meva', 'sut', 'dukkakli'], oqsil: ['tovuq', 'baliq', 'tuxum', 'dukkakli'] };
  function bxPf() { var p = prefs(); return p.bx || (p.bx = {}); }
  function grOfE(e) { var f = e && e.fid ? foodById(e.fid) : null; if (f && f.al) f = foodById(f.al.f) || f; return f && f.gr ? f.gr : []; }
  function bxLeft(t) { return Math.round(S.dayPlan(st, t).limit - S.dayTotals(st, t).kcal); }
  function bxKc(f) { return S.portion(f, S.unitGrams(f, defUnit(f)) || 100).kcal; }
  function bxFoods(g, left) { var mx = Math.max(left, 150); return rSplit(allFoods().filter(function (f) { return !f.h && !f.custom && f.gr && f.gr.indexOf(g) >= 0 && bxKc(f) <= mx; }).sort(function (a, b) { return (b.top ? 1 : 0) - (a.top ? 1 : 0) || (S.POP && ((S.POP[b.id] || 0) - (S.POP[a.id] || 0))) || 0; })).show; }
  function bxAlts(c, left) { var l = (BX_ALT[c.g] || ['baliq', 'tovuq', 'dukkakli', 'tuxum']).filter(function (g) { return g !== c.g; }); return l.filter(function (g) { return bxFoods(g, left).length > 0; }).slice(0, 3); }
  function bxAfter(it) {                               // taom qo'shildi → maslahat kerakmi? (true — karta chiqdi: chip/hazil shu safar chiqmaydi)
    if (!it || !st || !st.setup || (KD && KD.on) || fcVis) return false; var t = todayStr(); if (fd && fd.date && fd.date !== t) return false;
    var c = S.bixil(st, t, { gr: grOfE(it), grOf: grOfE, protG: protNow().g }); if (!c) return false;
    var b = bxPf(), u = b.u || (b.u = {}), i = ((u[c.g] == null ? -1 : u[c.g]) + 1) % 4; u[c.g] = i; b.last = t; b.cur = { d: t, k: c.k, g: c.g, n: c.n, i: i }; save();
    stEv('bixil', 'korsatildi.' + c.g); return true;
  }
  function bxVis(t) { var c = bxPf().cur; return !!(c && c.d === (t || todayStr()) && !c.x && !bxPf().off); }
  function bxOrd(n) { var w = (lang === 'ru' ? { 6: 'шестой', 7: 'седьмой' } : { 6: 'oltinchi', 7: 'yettinchi' })[n]; return w || (n + (lang === 'ru' ? '-й' : '-')); }
  function bxCardHtml(t) {
    if (!bxVis(t)) return ''; var c = bxPf().cur, o = bxOrd(c.n), tx = T('bx_' + c.g + '_' + c.i, { o: o, O: o.charAt(0).toUpperCase() + o.slice(1), n: c.n }), alts = bxAlts(c, bxLeft(t));
    return '<section class="rz-card sl-bx" id="bxCard" role="status"><button type="button" class="rz-x sl-bxx" data-act="bxx" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button><p class="sl-bxt"><span aria-hidden="true">' + (BX_ICO[c.g] || '') + '</span> ' + esc(tx) + '</p>' +
      (alts.length ? '<div class="rz-chips sl-bxc" role="group" aria-label="' + esc(T('bxAlt')) + '">' + alts.map(function (g) { return '<button type="button" class="rz-chip" data-act="bxgo" data-g="' + g + '">' + (BX_ICO[g] ? '<span aria-hidden="true">' + BX_ICO[g] + '</span> ' : '') + esc(T('grp_' + g)) + '</button>'; }).join('') + '</div>' : '') +
      '<button type="button" class="sl-txtbtn sl-bxoff" data-act="bxoff">' + esc(T('bxOff')) + '</button></section>';
  }
  function bxGo(g) { stEv('bixil', 'chip_bosildi'); var c = bxPf().cur; if (c) c.x = 1; save(); render(); openAdd({ grp: g }); }
  function bxRowHtml() {                               // Profil → Eslatmalar: «Bir xillik maslahati» (sukut: yoqilgan)
    var on = !bxPf().off;
    return '<div class="sl-remr" id="bxRow"><div class="sl-remm"><span class="ic" aria-hidden="true">' + ico('star') + '</span><span class="t"><b class="sl-bkT2">' + esc(T('bxRow')) + '</b><small>' + esc(T('bxRowH')) + '</small></span></div>' + swHtml(on, 'bxtog', T('bxRow'), false, ' data-v="' + (on ? '0' : '1') + '"') + '</div>';
  }
  function grpHtml(g) {                                // «muqobil» chipi: shu guruhdan kunlik qoldiqqa sig'adigan taomlar
    var l = bxFoods(g, bxLeft(fd.date || todayStr())).slice(0, 12);
    return '<div class="sl-sech"><h3>' + esc(T('bxRes', { g: T('grp_' + g) })) + '</h3></div>' + (l.length ? l.map(function (f) { return foodRow(f, null, 'qidiruv'); }).join('') : '<div class="rz-mut">' + esc(T('aNone')) + '</div>');
  }
  /* ---------- MASLAHATCHI («jonli nutritsiolog»): ovqat qo'shilgandan keyin BITTA kontekstli karta — assets/kalkifit-maslahat.js qoidalari (AI yo'q) ---------- */
  var MS = window.KalkiMaslahat || null;
  var KP = window.KalkiPiyola || null, kpSt = { d: null, n: -1, key: null };          // A «Dasturxon»: Bugun ko'rinishi (assets/kalkifit-piyola.js) — faqat ko'rinish, hisob ilovada
  /* v95: makro holati belgisi — YAGONA manba MS.holat/MS.belgi (▾ kam/deyarli · ✓ bajarildi · ▴ oshdi) */
  /* v95: Lola matnlari — tanlangan uslubda (MS.say), variant: bir «slot» (kun yoki hodisa) ichida barqaror, ketma-ket takrorlanmaydi. Xotira — faqat shu qurilmada (kalki_lola) */
  var LOLA_LS = 'kalki_lola', lolaS = null;
  function lolaSt() { if (lolaS) return lolaS; try { lolaS = JSON.parse(localStorage.getItem(LOLA_LS) || '{}') || {}; } catch (e) { lolaS = {}; } if (!lolaS.m || typeof lolaS.m !== 'object') lolaS.m = {}; return lolaS; }
  function lolaSave() { try { localStorage.setItem(LOLA_LS, JSON.stringify(lolaSt())); } catch (e) { } }
  function hstr(x) { var h = 7; x = String(x); for (var i = 0; i < x.length; i++) h = (h * 31 + x.charCodeAt(i)) >>> 0; return h; }
  function lolaPick(key, n, slot) { var L = lolaSt(), id = slot != null ? String(slot) : todayStr(), m = L.m[key]; if (m && m.s === id && m.i < n) return m.i; var last = m ? m.i : -1, i = hstr(key + '|' + id) % n; if (i === last) i = (i + 1) % n; L.m[key] = { s: id, i: i }; lolaSave(); return i; }
  /* v123: maslahat matni hozirgi holatga mos (MS.holatOk): bugun yozilgan ovqat vaqtlari va soat. Faqat bugungi (yoki kunga bog'lanmagan) matnlarga; o'tgan kun — tekshiruvsiz */
  function mslHolat() { var x = S.dayOf(st, todayStr()) || { food: [] }, m = {}; (x.food || []).forEach(function (e) { if (e && e.meal) m[e.meal] = true; }); return { h: new Date().getHours() + new Date().getMinutes() / 60, meals: m }; }
  function mslOk(slot) { if (!MS || !MS.holatOk || (slot && /^\d{4}-\d{2}-\d{2}$/.test(String(slot)) && slot !== todayStr())) return null; var c = mslHolat(); return function (s) { return MS.holatOk(s, c); }; }
  function say(key, data, slot) { if (!MS || !MS.say) return ''; var c = lolaCfg(); return MS.say(key, data, { lang: lang, mode: mslMode(), g: c.g, ism: c.ism, ok: mslOk(slot), pick: function (k, n) { return lolaPick(k, n, slot); } }); }
  var TL_MAP = { tlTip_top: 't_top', tlTip_yog: 't_yog', tlTip_yogOk: 't_yogOk', tlTip_kechki: 't_kechki', tlTip_kechkiOk: 't_kechkiOk', tlTip_dam: 't_dam', tlTip_damOk: 't_damOk', tlTip_oqsil: 't_oqsil', tlTip_oqsilOk: 't_oqsilOk', tlTip_ich: 't_ich', tlTip_ichOk: 't_ichOk', tlTip_yoz: 't_yoz', tlTip_yozOk: 't_yozOk', tlNoMain: 't_noMain', tlWok: 't_wok', tlWless: 't_wless', tlWmore: 't_wmore' };
  function TL(k, o) { return (TL_MAP[k] && say(TL_MAP[k], o, 'tl' + tlWeek())) || T(k, o); }          // «Tahlil» — Lola uslubida (hafta ichida barqaror)
  function mkTip(k, m) {          // makro maslahati — holat bilan bir xil manba; oqsil kam/deyarli — aniq misol (bazadan)
    var t = say('mk_' + k + '_' + m.st, { left: fmt(m.left), x: fmt(m.x), v: fmt(Math.round(m.v)), g: fmt(m.g) });
    if (!t) t = m.left > 0 && k === 'p' ? T('prTipD0', { p: m.left }) : T('mkTip_' + k + '_' + (m.st === 'bajarildi' || m.st === 'deyarli' ? 'joyida' : m.st));
    if (k === 'p' && m.left > 0) { var ex = protEx(m.left); if (ex) t += ' ' + T('mkEx', { x: ex.x }); }
    return t;
  }
  function mkStL(k, st0) { return T(st0 === 'bajarildi' && k !== 'p' ? 'mkSt_norma' : 'mkSt_' + st0); }          // yorliq: oqsil — «bajarildi», yog'/uglevod — «me'yorda» (ikkalasi ham ≥ 100 %)
  function mkLive(t) { var x = S.dayOf(st, t); return t === todayStr() && !(x && x.done) && new Date().getHours() < 20; }          // v123: kun tugamaguncha (20:00 gacha, yakunlanmagan) «kam» belgilanmaydi — neytral
  function mkNow(st0, t) { return (st0 === 'kam' || st0 === 'deyarli') && mkLive(t) ? 'jar' : st0; }
  function mkGlyph(st0) { var b = MS ? MS.belgi(st0) : (st0 === 'oshdi' ? 'up' : 'dn'); return b === 'ok' ? '<b class="mk-st mk-ok" aria-hidden="true">✓</b>' : '<b class="mk-st mk-' + b + '" aria-hidden="true"></b>'; }
  function mslMode() { var m = prefs().mslMode; return m === 'jiddiy' || m === 'off' || m === 'qattiq' ? m : 'hazil'; }
  function mslP() { var p = prefs(), m = p.msl || (p.msl = {}), t = todayStr(); if (m.d !== t) { m.d = t; m.shown = []; m.dis = []; m.cur = null; m.n = -1; m.fx = 0; } m.lv = m.lv || {}; return m; }
  function mslNm(e) { return entNm(e); }
  function mslDay1() { var ts = S.trackStart(st); return !st.created || Date.now() - st.created < DAY_MS || ts === todayStr(); }
  function mslCtx(t) {
    var x = S.dayOf(st, t) || { food: [] }, f = x.food || [], pl = planNow(), m = mslP();
    var fbd = fbDay(t); fbd.goal = fbGoal(); fbd.top = fbTop(3, Dt.dayNum ? Dt.dayNum(t) : f.length);
    return { fb: fbd, tot: S.sumEntries(f), goals: pl.macros, limit: S.dayPlan(st, t).limit, floor: S.FLOOR[st.profile.sex === 'f' ? 'f' : 'm'], hour: new Date().getHours(), foods: f, nameOf: mslNm,
      firstMeal: f.length === 1, breakfastOnly: f.length > 0 && f.every(function (e) { return e.meal === 'b'; }), day1: mslDay1(), mode: mslMode(), shown: m.shown, dismissed: (function () { var fx = lolaFx0(t), d = m.dis.slice(); if (fx.soft) d.push('a', 'b', 'd', 'e'); if (fx.full) d.push('c'); return d; })() };          // v95: «kayfiyat yomon» — bugun tanbehsiz; «to'qman» — oqsilga undamaydi
  }
  function mslEval(t) {          // faqat ovqat soni o'zgarganda (qo'shildi / o'chirildi) — yangi qoida tanlanadi
    if (!MS || t !== todayStr()) return; var m = mslP(), n = ((S.dayOf(st, t) || {}).food || []).length; if (n === m.n) return; var grew = n > m.n; m.n = n;
    if (grew) lolaReact(t); var q = MS.qoida(mslCtx(t)); if (!q) { m.cur = null; return; } if (!grew && q.id !== m.cur) return;
    if (q.id !== m.cur) { m.cur = q.id; m.vi = MS.variant(q.id, mslMode(), m.lv[q.id], Date.now() + n); m.lv[q.id] = m.vi; m.fx = 0; if (m.shown.indexOf(q.id) < 0) m.shown.push(q.id); stEv('maslahat', 'korsatildi.' + q.id); }
  }
  var MSL_SVG = { yog: '<path d="M12 3c3.5 4.6 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.4 6-11z"/>', don: '<path d="M12 21V8M12 8c-3 0-4-3-4-5 2 0 4 1 4 5zm0 0c3 0 4-3 4-5-2 0-4 1-4 5zm0 5c-3 0-4-3-4-5 2 0 4 1 4 5zm0 0c3 0 4-3 4-5-2 0-4 1-4 5z"/>', mushak: '<path d="M6 9v6M18 9v6M3 11v2M21 11v2M6 12h12"/>', yulduz: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>', tarozi: '<path d="M12 4v16M5 20h14M6 8l-3 6a3 3 0 0 0 6 0zm12 0l-3 6a3 3 0 0 0 6 0zM6 8h12"/>', ogoh: '<path d="M12 4l9 16H3zM12 10v4M12 17v.5"/>' };
  function mslCardHtml(t, foot) {
    if (!MS || mslMode() === 'off') return ''; var m = mslP(); if (!m.cur) return '';
    var q = MS.qoida(mslCtx(t)); if (!q || q.id !== m.cur) return '';
    if (/^[abcd]$/.test(q.id)) q.data.fix = fixPlan(q.id, t);          // v103: «nimaga ta'sir» + «qanday to'g'irlash» (aniq taom va gramm)
    var tx = MS.matn(q, lang === 'ru' ? 'ru' : 'uz', mslMode(), m.vi || 0, mslOk()), left = bxLeft(t), chips = (q.chips || []).filter(function (g) { return bxFoods(g, left).length; }).slice(0, 3);
    var ev = lolaEv(t), wd = ev ? lolaWord(t, 9, true) : null;
    return '<section class="rz-card sl-msl sl-adv lola msl-' + q.id + '" id="mslCard" data-q="' + q.id + '" data-s="rule" data-tone="' + (q.id === 'f' ? 'good' : 'warn') + '" role="status">' + lolaHead(q.id === 'f' ? 'happy' : (wd && wd.typing ? 'think' : 'worry'), '<button type="button" class="rz-x sl-bxx" data-act="mslx" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button>') + lolaWordHtml(wd)
      + '<div class="msl-h lola-rb"><span class="msl-ic msl-' + q.icon + '" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (MSL_SVG[q.icon] || '') + '</svg></span><b class="msl-t">' + esc(tx.t) + '</b></div>'
      + '<p class="msl-b lola-b" id="mslB">' + esc(tx.b) + '</p>'
      + (chips.length ? '<div class="rz-chips sl-bxc" role="group" aria-label="' + esc(T('bxAlt')) + '">' + chips.map(function (g) { return '<button type="button" class="rz-chip" data-act="mslgo" data-g="' + g + '">' + (BX_ICO[g] ? '<span aria-hidden="true">' + BX_ICO[g] + '</span> ' : '') + esc(T('grp_' + g)) + '</button>'; }).join('') + '</div>' : '') + (foot || '') + '</section>';
  }
  function mslFx() { var m = mslP(); if (m.cur === 'f' && !m.fx && $('#mslCard.msl-f')) { m.fx = 1; saveQuiet(); if (!reduce) { var c = $('#mslCard'); c.classList.remove('msl-cf'); void c.offsetWidth; c.classList.add('msl-cf'); } } }
  /* ===================== v95 LOLA — jonli maslahatchi (qoidalar asosida, AI'siz; matnlar — MS.say, tanlangan uslubda) =====================
     Qiyofa: ism + avatar (xursand / o'ylanyapti / xavotirda), yengil «nafas»; ovqat qo'shilgach «yozyapti…» → aniq raqam va taom nomi bilan javob;
     kun vaqtiga qarab salom; xotira (kecha va so'nggi kunlar: yog'/kkal yaxshilandi, oqsil 3 kun kam, nonushta tashlangan, kechki ortiqcha, ketma-ket kunlar);
     g'amxo'rlik (tushgacha hech narsa yo'q), ba'zan savol (2 kunda ≤ 1; ✕ — 4 kun so'ramaydi), javob keyingi maslahatga ta'sir qiladi.
     Holat (kalki_lola, faqat shu qurilmada — sinxronga kirmaydi): { m: variant xotirasi, seq, ev: oxirgi javob, q: savol, qlast, qpause, fx: bugungi javob ta'siri } */
  /* v97: maslahatchi ismi va qiyofasi — foydalanuvchi tanlaydi (prefs.lola = { av, ism|null }; akkaunt zaxirasiga prefs bilan sinxronlanadi; mergeStates — qoidasi bor).
     6 qiyofa: ayol (lola, malika), erkak (timur, sardor), neytral (mushuk, robot); g — RU matnlarda fe'l/sifat rodi ({рада|рад}) */
  var LOLA_AV = [{ id: 'lola', g: 'f', n: { uz: 'Lola', ru: 'Лола' } }, { id: 'malika', g: 'f', n: { uz: 'Malika', ru: 'Малика' } }, { id: 'timur', g: 'm', n: { uz: 'Timur', ru: 'Тимур' } }, { id: 'sardor', g: 'm', n: { uz: 'Sardor', ru: 'Сардор' } }, { id: 'mushuk', g: 'm', n: { uz: 'Barsik', ru: 'Барсик' } }, { id: 'robot', g: 'm', n: { uz: 'Robi', ru: 'Роби' } }];
  var LOLA_DECO = {
    lola: '<path d="M16 5.6c.2-2.4 1.9-3.8 4.2-3.8-.1 2.4-1.9 3.8-4.2 3.8z" class="lv"/>',
    malika: '<path d="M4.6 18.5c-.6-7.6 4.6-13 11.4-13s12 5.4 11.4 13c-1.6-4.6-4.6-7-8.2-7.6-2.6 2.6-8 4.4-14.6 7.6z" class="lh"/><circle cx="23.6" cy="8" r="2.6" class="lh"/>',
    timur: '<path d="M5.6 14.2c.8-5.6 5-9 10.4-9s9.6 3.4 10.4 9c-2.8-2.6-6.4-3.8-10.4-3.8s-7.6 1.2-10.4 3.8z" class="lh"/><path d="M9.4 24.2c3.6 3.2 9.6 3.2 13.2 0" class="lb"/>',
    sardor: '<path d="M6.6 12.6c1.2-5 5-7.6 9.4-7.6s8.2 2.6 9.4 7.6z" class="ld"/><path d="M10 9.4h1.6M15.2 8.2h1.6M20.4 9.4h1.6" class="ldp"/>',
    mushuk: '<path d="M6.4 11.6L7.6 3.8l5.6 4.4M25.6 11.6l-1.2-7.8-5.6 4.4" class="le"/><path d="M3.4 19.2l4.4.4M3.8 22.4l4.2-1M28.6 19.2l-4.4.4M28.2 22.4l-4.2-1" class="lw"/>',
    robot: '<path d="M16 5.6V2.8" class="la"/><circle cx="16" cy="2.2" r="1.5" class="fl"/><circle cx="4.6" cy="17" r="1.6" class="fl"/><circle cx="27.4" cy="17" r="1.6" class="fl"/>'
  };
  function lolaCfg() {          // v105: ism JORIY yozuvda — tayyor ism (saqlangan bo'lsa ham) shu tilda; o'zi yozgan ism saqlangancha, ko'rsatishda yozuvga moslanadi (kalkifit-ism.js)
    var p = prefs().lola || {}, a = LOLA_AV.filter(function (x) { return x.id === p.av; })[0] || LOLA_AV[0], L = lang === 'ru' ? 'ru' : 'uz', bi = p.ism && LOLA_AV.filter(function (x) { return x.n.uz === p.ism || x.n.ru === p.ism; })[0];
    var own = p.ism && !bi ? p.ism : null, KI = window.KalkiIsm, ism = own ? (KI ? KI.yozuv(own, L === 'ru' ? 'ru' : (isCyr() ? 'cyr' : 'uz')) : own) : (bi ? bi.n[L] : a.n[L]);
    return { av: a.id, g: a.g, ism: ism, def: a.n[L], own: !!own, raw: own || '' };
  }
  var LOLA_BAD = /(ху[йеёия]|пизд|[её]б[аеиуы]|ебл|бля|сук[аи]|мудак|мудил|говн|жоп[аы]|пид[оа]р|шлюх|гандон|долбо|далба|dalba|daolba|qanjiq|jalab|haromi|siktir|sikay|fuck|shit|bitch|whore|nazi|hitler|гитлер|фашист|ahmoq|tentak|dalbayob|xunuk|semiz)/i;
  function lolaIsmOk(s) {          // 2–16 belgi, faqat harf (lotin/kirill, o' g' ʻ), bo'shliq va chiziqcha; haqoratli so'z — yo'q
    var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); if (t.length < 2 || t.length > 16) return { e: 'len' };
    if (!/^[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ'ʻ’ -]+$/.test(t) || !/[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ]{2}/.test(t)) return { e: 'chr' };
    if (LOLA_BAD.test(t.replace(/[^A-Za-zА-Яа-яЁё]/g, ''))) return { e: 'bad' }; return { ok: t };
  }
  function lolaPickHtml() {          // qiyofa + ism (Maslahat sozlamasi va tanishtiruvning 4-qadami)
    var c = lolaCfg(), L = lang === 'ru' ? 'ru' : 'uz';
    return '<div class="lola-set" id="lolaSet"><div class="lola-avs" role="radiogroup" aria-label="' + esc(T('lolaAvL')) + '">' + LOLA_AV.map(function (a) { var on = a.id === c.av; return '<button type="button" class="lola-avb' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-act="lolaav" data-id="' + a.id + '">' + lolaAv('happy', a.id) + '<small>' + esc(a.n[L]) + '</small></button>'; }).join('') + '</div>'
      + '<label class="lola-ism" for="lolaIsmIn"><span>' + esc(T('lolaIsmL')) + '</span><span class="lola-ir"><input type="text" id="lolaIsmIn" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" value="' + esc(c.raw || c.ism) + '"><button type="button" class="rz-btn sm" data-act="lolaism">' + esc(T('lolaIsmS')) + '</button></span></label><p class="lola-err" id="lolaIsmErr" role="alert" hidden></p></div>';
  }
  function lolaSet(av, ism) { var p = prefs(), o = p.lola || {}; if (av) { if (o.av !== av) stEv('lola', 'qiyofa.' + av); o.av = av; } if (ism !== undefined) o.ism = ism; p.lola = o; save(); remWebSync(true); try { remSchedule(); } catch (e) { } }
  var LOLA_FACE = {
    happy: '<path d="M10.3 14.2q1.9-2.3 3.8 0M17.9 14.2q1.9-2.3 3.8 0"/><path d="M11.6 19.2q4.4 4.6 8.8 0"/>',
    think: '<circle cx="12.2" cy="14" r="1.3" class="fl"/><circle cx="19.8" cy="13.4" r="1.3" class="fl"/><path d="M18 9.6l3.6-1"/><path d="M13.4 20.4h5.4"/>',
    worry: '<path d="M9.6 11.3l3.8 1.1M22.4 11.3l-3.8 1.1"/><circle cx="12.2" cy="14.8" r="1.3" class="fl"/><circle cx="19.8" cy="14.8" r="1.3" class="fl"/><path d="M12.8 21.2q3.2-2.4 6.4 0"/>'
  };
  function lolaAv(mood, av) {
    av = av || lolaCfg().av; if (KP) return '<span class="adv-av lola-av kp-av av-' + av + '" data-mood="' + (mood || 'happy') + '" aria-hidden="true">' + KP.charSvg(mood || 'happy', LOLA_DECO[av] || '') + '</span>';
    return '<span class="adv-av lola-av av-' + av + '" data-mood="' + (mood || 'happy') + '" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="17" r="11.5" class="lf"/>' + (LOLA_DECO[av] || '')
      + Object.keys(LOLA_FACE).map(function (k) { return '<g class="lfc lf-' + k + '">' + LOLA_FACE[k] + '</g>'; }).join('') + '<circle cx="10" cy="18.6" r="1.6" class="lch"/><circle cx="22" cy="18.6" r="1.6" class="lch"/></svg><i></i></span>';
  }
  var lolaPre = '';          // «Maslahat» bo'limida — suhbat: salom va xotira pufakchalari kartaning boshida
  function lolaHead(mood, close) { return '<div class="adv-h lola-h">' + lolaAv(mood) + '<span class="lola-n"><b>' + esc(lolaCfg().ism) + '</b><small>' + esc(T('lolaRole')) + '</small></span>' + (close || '') + '</div>' + lolaPre; }
  function lolaB(text, o) { o = o || {}; return '<p class="lola-b' + (o.cls ? ' ' + o.cls : '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + (o.typing ? ' data-typing="1"' : '') + '>' + (o.typing ? '<span class="lola-dots" aria-label="' + esc(T('lolaTyping', { n: lolaCfg().ism })) + '"><i></i><i></i><i></i></span>' : '') + '<span class="lola-tx">' + esc(text) + '</span></p>'; }
  function lolaHour() { return new Date().getHours(); }
  function lolaGreet() { var h = lolaHour(); return say(h >= 5 && h < 11 ? 'g_morning' : h >= 11 && h < 17 ? 'g_day' : h >= 17 && h < 22 ? 'g_evening' : 'g_night', {}, todayStr() + '.' + Math.floor(h / 6)); }
  function lolaFx0(t) { var L = lolaSt(); return L.fx && L.fx.d === t ? L.fx : {}; }
  /* ovqat qo'shildi → javob (mslEval'dan: faqat haqiqatan yangi yozuv — st.seq bo'yicha; sinxrondan kelgan eski yozuvga javob yo'q) */
  function lolaReact(t) {
    if (!MS || !MS.say || mslMode() === 'off' || t !== todayStr()) return; var L = lolaSt(), x = S.dayOf(st, t) || { food: [] }, f = x.food || [];
    if (L.seq == null || L.sc !== st.created) { L.seq = st.seq; L.sc = st.created; lolaSave(); return; }
    var nw = f.filter(function (e) { return e.id >= L.seq && (!e.ts || nowTs() - e.ts < 1800); }); L.seq = st.seq; if (!nw.length) { lolaSave(); return; }
    var e = nw[nw.length - 1], pl = planNow(), lim = S.dayPlan(st, t).limit, tot = S.sumEntries(f), b0 = S.sumEntries(f.filter(function (z) { return nw.indexOf(z) < 0; })), ad = S.sumEntries(nw);
    var mk = MS.makro(tot, pl.macros), mk0 = MS.makro(b0, pl.macros), nm = (function (z) { return /^[A-ZА-ЯЁ][a-zа-яё'’]/.test(z) ? z.charAt(0).toLowerCase() + z.slice(1) : z; })(String(mslNm(e) || e.name || '')), k = Math.round(ad.kcal), left = Math.round(lim - tot.kcal), key, d = { name: nm, k: fmt(k), left: fmt(Math.max(0, left)) }, mood = 'happy';
    if (b0.kcal <= lim && tot.kcal > lim) { key = 're_over'; d.x = fmt(Math.round(tot.kcal - lim)); mood = 'worry'; }
    else if (!MS.yetdi(mk0.p.st) && MS.yetdi(mk.p.st)) { key = 're_pgoal'; d.p = fmt(Math.round(tot.p)); }
    else if (tot.kcal >= lim * 0.9 && tot.kcal <= lim && b0.kcal < lim * 0.9) key = 're_goal';
    else if (nw.length === f.length) key = 're_first';
    else if (ad.f >= 15 && ad.kcal > 0 && ad.f * 9 / ad.kcal >= 0.45) { key = 're_fat'; d.fg = fmt(Math.round(ad.f)); mood = 'think'; }
    else if (ad.p >= 18 && mk.p.left > 0) { key = 're_prot'; d.pg = fmt(Math.round(ad.p)); d.pleft = fmt(mk.p.left); }
    else if (ad.kcal > 0 && ad.kcal <= 120) key = 're_light';
    else key = 're_ok';
    L.ev = { d: t, id: e.id, at: Date.now(), key: key, data: d, mood: mood, typed: false }; L.evn = (L.evn || 0) + 1; lolaSave(); stEv('lola', 'javob.' + key);
  }
  function lolaEv(t) { var L = lolaSt(); return L.ev && L.ev.d === t && Date.now() - L.ev.at < 40 * 60000 && S.dayOf(st, t) && (S.dayOf(st, t).food || []).some(function (e) { return e.id === L.ev.id; }) ? L.ev : null; }
  /* xotira: kecha va so'nggi kunlar (bugungi yozuvlar bilan solishtiriladi) */
  var lolaMemC = { k: '' };
  function lolaMem(t) { var ck = t + '|' + st.seq + '|' + lolaHour() + '|' + Object.keys(st.days).length; if (lolaMemC.k === ck) return lolaMemC.v; lolaMemC = { k: ck, v: lolaMem0(t) }; return lolaMemC.v; }          // render'da qayta hisoblanmaydi (yozuv/soat o'zgarmaguncha)
  function lolaMem0(t) {
    var pl = planNow(), h = lolaHour(), x = S.dayOf(st, t) || { food: [] }, f = x.food || [], tot = S.sumEntries(f), lim = S.dayPlan(st, t).limit, fl = S.FLOOR[st.profile.sex === 'f' ? 'f' : 'm'], days = []; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    for (var i = 1; i <= 14; i++) { var d = Dt.addDays(t, -i), y = S.dayOf(st, d); days.push(y && (y.food || []).length ? { d: d, f: y.food, tot: S.sumEntries(y.food), lim: S.dayPlan(st, d).limit } : null); }
    var run = function (ok) { var n = 0; for (var j = 0; j < days.length && days[j] && ok(days[j]); j++) n++; return n; };
    var y1 = days[0], c = [];
    if (y1 && y1.tot.kcal > y1.lim * 1.1 && f.length && tot.kcal <= lim && h >= 13) c.push({ key: 'm_kcal_better', d: { x: fmt(Math.round(y1.tot.kcal - y1.lim)) }, mood: 'happy' });
    if (y1 && f.length >= 2) { var my = MS.makro(y1.tot, pl.macros).f; if (my.st === 'oshdi' && MS.makro(tot, pl.macros).f.st !== 'oshdi') c.push({ key: 'm_fat_better', d: { x: fmt(my.x) }, mood: 'happy' }); }
    var ns = run(function (z) { return z.tot.kcal >= fl && z.tot.kcal <= z.lim * 1.05; }); if (ns >= 3) c.push({ key: 'm_streak', d: { n: ns }, mood: 'happy' });
    var np = run(function (z) { return MS.yetdi(MS.makro(z.tot, pl.macros).p.st); }); if (np >= 3) c.push({ key: 'm_pstreak', d: { n: np }, mood: 'happy' });
    var nq = run(function (z) { return !MS.yetdi(MS.makro(z.tot, pl.macros).p.st); }); if (nq >= 3 && !MS.yetdi(MS.makro(tot, pl.macros).p.st)) c.push({ key: 'm_prot3', d: { n: nq }, mood: 'think' });
    var last5 = days.slice(0, 5).filter(Boolean);
    if (h >= 5 && h < 11 && !f.some(function (e) { return e.meal === 'b'; })) { var nb = last5.filter(function (z) { return !z.f.some(function (e) { return e.meal === 'b'; }); }).length; if (nb >= 3) c.push({ key: 'm_skipbf', d: { n: nb }, mood: 'think' }); }
    if (h >= 13 && h < 19) { var ne = last5.filter(function (z) { var dk = z.f.filter(function (e) { return e.meal === 'd'; }).reduce(function (a, e) { return a + (+e.kcal || 0); }, 0); return z.tot.kcal > 0 && dk / z.tot.kcal > 0.45; }).length; if (ne >= 3) c.push({ key: 'm_eve', d: { n: ne }, mood: 'think' }); }
    return c.length ? c[hstr(t) % Math.min(2, c.length)] : null;          // kuniga bitta (eng muhim 1–2 dan biri — har kuni boshqasi)
  }
  /* savol: 2 kunda ≤ 1, 13:00–21:00, bugun ≥ 2 ovqat, javob/qoida/g'amxo'rlik yo'q paytda; ✕ — 4 kun so'ralmaydi */
  function lolaQ(t, busy) {
    var L = lolaSt(); if (L.q && L.q.d === t) return L.q.a ? null : L.q; if (busy || mslMode() === 'off') return null;
    var h = lolaHour(), n = ((S.dayOf(st, t) || {}).food || []).length; if (h < 13 || h >= 21 || n < 2 || mslDay1()) return null;
    if (L.qpause && L.qpause > t) return null; if (L.qlast && Dt.daysBetween(L.qlast, t) < 2) return null;
    var id = L.qprev === 'full' ? 'mood' : 'full'; L.q = { d: t, id: id, a: null }; L.qlast = t; L.qprev = id; lolaSave(); stEv('lola', 'savol.' + id); return L.q;
  }
  var LOLA_ANS = { full: ['yes', 'mid', 'no'], mood: ['good', 'ok', 'bad'] };
  function lolaQHtml(q) {
    return lolaB(say('q_' + q.id, {}, q.d)) + '<div class="rz-chips lola-ans" role="group" aria-label="' + esc(T('lolaAnsL')) + '">' + LOLA_ANS[q.id].map(function (a) { return '<button type="button" class="rz-chip" data-act="lolaans" data-a="' + a + '">' + esc(T('lolaA_' + q.id + '_' + a)) + '</button>'; }).join('') + '</div>';
  }
  /* bugungi so'z: javob › savol javobi › savol › g'amxo'rlik › kun tabrigi › xotira › oqsil tabrigi › holat */
  function lolaWord(t, n, busy) {
    var L = lolaSt(), ev = lolaEv(t), x = S.dayOf(st, t) || { food: [] }, f = x.food || [], tot = S.sumEntries(f), pl = planNow(), lim = S.dayPlan(st, t).limit, h = lolaHour();
    if (ev) return { kind: 'ev', key: ev.key, d: ev.data, mood: ev.mood, typing: !ev.typed && !reduce, slot: 'ev' + ev.id };
    if (L.q && L.q.d === t && L.q.a && L.q.a !== 'x' && Date.now() - (L.q.at || 0) < 2 * 3600000) return { kind: 'qr', key: 'qr_' + L.q.id + '_' + L.q.a, d: { left: fmt(Math.max(0, Math.round(lim - tot.kcal))) }, mood: L.q.a === 'bad' || L.q.a === 'no' ? 'think' : 'happy', slot: 'q' + t };
    var q = L.q && L.q.d === t && !L.q.a ? L.q : null; if (q) return { kind: 'q', q: q, mood: 'think' };
    if (!f.length && h >= 12 && h < 17 && [1, 2, 3].some(function (i) { var y = S.dayOf(st, Dt.addDays(t, -i)); return y && (y.food || []).length; })) return { kind: 'care', key: 'c_noon', d: {}, mood: 'worry' };
    if (h >= 19 && f.length >= 3 && tot.kcal >= lim * 0.9 && tot.kcal <= lim * 1.05) return { kind: 'cel', key: 'cel_day', d: { k: fmt(Math.round(tot.kcal)), l: fmt(lim) }, mood: 'happy' };
    var m = n >= 1 ? lolaMem(t) : null; if (m) return { kind: 'mem', key: m.key, d: m.d, mood: m.mood };
    var mp = MS.makro(tot, pl.macros).p; if (n >= 2 && MS.yetdi(mp.st)) return { kind: 'cel', key: 'cel_p', d: { p: fmt(Math.round(mp.v)), g: fmt(mp.g) }, mood: 'happy' };
    q = n >= 2 ? lolaQ(t, busy) : null; if (q) return { kind: 'q', q: q, mood: 'think' };
    return null;
  }
  function lolaWordHtml(w) { if (!w) return ''; var tx0 = say(w.kind === 'q' ? 'q_' + w.q.id : w.key, w.d || {}, w.kind === 'q' ? w.q.d : w.slot); if (!tx0) return ''; if (w.kind === 'q') return lolaQHtml(w.q) + '<button type="button" class="rz-link lola-qx" data-act="lolaqx">' + esc(T('lolaQx')) + '</button>'; return lolaB(tx0, { id: w.kind === 'ev' ? 'lolaB' : null, typing: w.typing, cls: w.kind === 'ev' ? 'lola-new' : '' }); }
  var lolaT = null;
  function lolaFx() {          // «yozyapti…» → matn (balandlik oldindan band — sahifa siljimaydi); varaq ochiq bo'lsa — yopilgach
    var b = $('#lolaB[data-typing]'); if (!b) return; var L = lolaSt(); if (kit.sheetKind()) return;
    var av = b.closest('.sl-adv') ? b.closest('.sl-adv').querySelector('.lola-av') : null, fin = function () { var bb = $('#lolaB[data-typing]'); if (bb) { bb.removeAttribute('data-typing'); bb.classList.add('lola-in'); } if (av && L.ev) av.setAttribute('data-mood', L.ev.mood || 'happy'); if (L.ev) { L.ev.typed = true; lolaSave(); } };
    if (av) av.setAttribute('data-mood', 'think');
    var r = b.getBoundingClientRect(), vh = window.innerHeight || 800; if (!jFlash && r.bottom > vh - 150 && b.scrollIntoView) b.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    clearTimeout(lolaT); lolaT = setTimeout(fin, reduce ? 0 : 1100);
  }
  /* KUN XULOSASI: «Kunni yakunlash» bosilganda va 21:00 dan keyin birinchi ochilishda (kuniga bir marta) */
  function kxRing(k, v, g) { var C = 2 * Math.PI * 22, q = g > 0 ? Math.min(1, v / g) : 0, ov = g > 0 && v > g * (MS ? MS.OVER : 1.15); return '<span class="kx-r kx-' + k + (ov ? ' ov' : '') + '"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" class="bg"/><circle cx="26" cy="26" r="22" class="fg" style="stroke-dasharray:' + C.toFixed(1) + ';--o0:' + C.toFixed(1) + ';--o1:' + (C * (1 - q)).toFixed(1) + ';stroke-dashoffset:' + (reduce || !kxAnim ? (C * (1 - q)).toFixed(1) : C.toFixed(1)) + '"/></svg><b>' + Math.round(v) + '</b><small>' + esc(T({ p: 'mP', f: 'mF', c: 'mC' }[k])) + '</small></span>'; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  var kxAnim = false;
  function kxCardHtml(t) {          // «Kun yakuni» KARTASI (oyna emas — boshqa oqimlarni to'smaydi): «Kunni yakunlash» bosilgach yoki 21:00 dan keyin bir marta; ✕ — shu kuni yopiladi
    var p = prefs(); if (!MS || p.kxShow !== t || p.kxClosed === t) return ''; var x = S.dayOf(st, t) || { food: [] }; if (!(x.food || []).length) return '';
    var tot = S.sumEntries(x.food), pl = planNow(), wi = wInfo(t), lim = S.dayPlan(st, t).limit;
    var r0 = MS.xulosa({ tot: tot, goals: pl.macros, limit: lim, floor: S.FLOOR[st.profile.sex === 'f' ? 'f' : 'm'], foods: x.food, nameOf: mslNm, water: wi.ml || 0, waterGoal: S.waterGoalMl(pl.water.glasses), steps: x.steps || 0, stepGoal: st.stepGoal || 8000, ok: t === todayStr() ? mslOk() : null }, lang === 'ru' ? 'ru' : 'uz', mslMode(), function (k, n) { return lolaPick(k, n, 'kx' + t); });
    return '<section class="rz-card kx-card" id="kxCard" role="status"><button type="button" class="rz-x sl-bxx" data-act="kxx" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button><b class="kx-t">' + esc(T('kxT')) + '</b><span class="kx-sub">' + esc(fmt(Math.round(tot.kcal)) + ' / ' + fmt(lim) + ' ' + T('kcal')) + '</span>'
      + '<div class="kx-rings" id="kxRings">' + kxRing('p', tot.p, pl.macros.p) + kxRing('f', tot.f, pl.macros.f) + kxRing('c', tot.c, pl.macros.c) + '</div>'
      + '<ul class="kx-list" id="kxList">' + (r0.yaxshi ? '<li class="ok"><b>' + esc(T('kxOk')) + '</b>' + esc(r0.yaxshi) + '</li>' : '') + '<li class="off"><b>' + esc(T('kxOff')) + '</b>' + esc(r0.ogdi) + '</li><li class="nx"><b>' + esc(T('kxNx')) + '</b>' + esc(r0.ertaga) + '</li>' + xtKxHtml(t) + '</ul></section>';
  }
  function kxShow(auto) { var t = todayStr(), p = prefs(); if (p.kxShow === t && p.kxClosed !== t) return; p.kxShow = t; delete p.kxClosed; p.kx = t; kxAnim = true; stEv('kun_xulosa', auto ? 'ochildi.avto' : 'ochildi'); save(); render(); setTimeout(function () { var c = $('#kxCard'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); }, 120); }
  function kxFx() { if (!kxAnim || !$('#kxRings')) return; kxAnim = false; if (reduce) { [].forEach.call(document.querySelectorAll('#kxRings .fg'), function (c) { c.style.strokeDashoffset = c.style.getPropertyValue('--o1'); }); return; } setTimeout(function () { [].forEach.call(document.querySelectorAll('#kxRings .fg'), function (c) { c.style.transition = 'stroke-dashoffset .9s cubic-bezier(.22,1,.36,1)'; c.style.strokeDashoffset = c.style.getPropertyValue('--o1'); }); }, 60); }
  function openKunXulosa(auto) { kxShow(auto); }

  function wd0(t) { var w = lang === 'ru' ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] : ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']; return w[S.weekdayIdx(t)] + ', ' + kit.dLabel(t); }
  function kxAuto() { var t = todayStr(), x = S.dayOf(st, t), p = prefs(); if (!MS || !st.setup || p.kx === t || new Date().getHours() < 21 || !(x && x.food && x.food.length >= 2) || mslDay1()) return; setTimeout(function () { if (view === 'today') kxShow(true); }, 600); }
  /* TAHLIL («Nega ozolmayapman?» yuzaga): oxirgi 14 kun, faqat tugagan to'liq kunlar (S.avgDay) */
  function tlRows() {
    var t = todayStr(), start = S.trackStart(st), rows = [], win = 0;
    for (var i = MS.WIN; i >= 1; i--) { var d = Dt.addDays(t, -i); if (start && d < start) continue; win++; if (!S.avgDay(st, d, t)) continue; var x = S.dayOf(st, d), tt = S.sumEntries(x.food), pg = S.planSt(st).macros.p;
      rows.push({ d: d, wd: S.weekdayIdx(d), kcal: tt.kcal, p: tt.p, f: tt.f, limit: S.dayLimit(st, d), pgoal: pg, foods: x.food.map(function (e) { var f0 = e.fid ? foodById(e.fid) : null; return { name: mslNm(e), kcal: e.kcal || 0, p: e.p || 0, f: e.f || 0, meal: e.meal, drink: !!(f0 && isLiq(f0) && (e.kcal || 0) > 5) }; }) }); }
    return { rows: rows, win: win };
  }
  function tlAn() { if (!MS) return null; var r0 = tlRows(); return MS.tahlil(r0.rows, { window: r0.win }); }
  /* v126: kapsula ustunlar + chegara chizig'i (o.line, % shkalada) va holat rangi: o.ok — x >= ok «bajarildi» (yashil), o.hi — x > hi «ortiq» (shaftoli) */
  function tlBars(v, mx, cls, o) {
    o = o || {}; mx = Math.max.apply(null, [mx || 1].concat(v)); var ln = o.line != null ? Math.min(1, o.line / mx) : null;
    return '<span class="tl-bars ' + (cls || '') + '" aria-hidden="true">' + v.map(function (x) { var cs = o.ok != null && x >= o.ok ? ' ok' : (o.hi != null && x > o.hi ? ' hi' : ''); return '<i class="tl-cap' + cs + '"><s style="--h:' + Math.max(0.06, Math.min(1, x / mx)).toFixed(3) + '"></s></i>'; }).join('')
      + (ln != null ? '<b class="tl-ln" style="--y:' + ln.toFixed(3) + '"><em>' + esc(o.lineL || '') + '</em></b>' : '') + '</span>';
  }
  function tlFind(f, main) {
    var b = '', num0 = '', tip = '';
    if (f.k === 'top') { num0 = f.top.length ? f.top[0].name : '—'; b = '<ol class="tl-ol">' + f.top.map(function (x) { return '<li' + (x.name === f.nishon ? ' class="tl-nish"' : '') + '><span>' + esc(x.name) + '</span>' + (x.oq ? '<em class="tl-oq">' + esc(T('tlOqTag')) + '</em>' : '') + '<b>' + fmt(x.kcal) + ' ' + T('kcal') + ' · ' + Math.round(x.sh * 100) + ' %</b></li>'; }).join('') + '</ol>'; tip = !f.nishon ? T('tlTip_top0') : (f.birinchi ? TL('tlTip_top', { f: f.nishon }) : T('tlTip_topZ', { f: f.nishon })); }          // v126: oqsilga boy taom «kamaytir» nishoni emas (MS.tahlil nishon)
    else if (f.k === 'yog') { num0 = f.sh + ' %'; b = '<ol class="tl-ol">' + f.top.map(function (x) { return '<li><span>' + esc(x.name) + '</span><b>' + fmt(x.g) + ' ' + esc(T('gram')) + '</b></li>'; }).join('') + '</ol>'; tip = TL(f.sh > 45 ? 'tlTip_yog' : 'tlTip_yogOk'); }
    else if (f.k === 'kechki') { num0 = f.sh + ' %'; b = tlBars(f.per, 100, '', { line: 40, hi: 40, lineL: '40 %' }); tip = TL(f.sh > 40 ? 'tlTip_kechki' : 'tlTip_kechkiOk'); }
    else if (f.k === 'damolish') { num0 = (f.diff > 0 ? '+' : '') + fmt(f.diff) + ' ' + T('kcal'); b = '<span class="tl-two"><span><small>' + esc(T('tlIsh')) + '</small><b>' + fmt(f.ish) + '</b></span><span><small>' + esc(T('tlDam')) + '</small><b>' + fmt(f.dam) + '</b></span></span>'; tip = TL(f.diff >= 200 ? 'tlTip_dam' : 'tlTip_damOk'); }
    else if (f.k === 'oqsil') { num0 = f.ok + ' / ' + f.n; b = tlBars(f.per, 100, 'p', { line: 100, ok: 100, lineL: T('tlGoalL') }); tip = TL(f.ok / f.n <= 0.4 ? 'tlTip_oqsil' : 'tlTip_oqsilOk'); }
    else if (f.k === 'ichimlik') { num0 = fmt(f.perDay) + ' ' + T('kcal'); tip = TL(f.perDay >= 100 ? 'tlTip_ich' : 'tlTip_ichOk'); }
    else if (f.k === 'yozilmagan') { num0 = f.n + ' / ' + f.of; tip = TL(f.n >= 3 ? 'tlTip_yoz' : 'tlTip_yozOk'); }
    return '<button type="button" class="rz-card tl-f' + (main ? ' tl-main' : '') + '" data-act="tlf" data-k="' + f.k + '">' + (main ? '<span class="tl-mk">' + esc(T('tlMain')) + '</span>' : '') + '<span class="tl-hd"><b>' + esc(T('tlF_' + f.k)) + '</b><span class="tl-n">' + esc(num0) + '</span></span>' + b + '<span class="tl-tip">' + esc(tip) + '</span></button>';
  }
  function tlWeightHtml() {
    var a = plAn(); if (!a || !a.show || a.expected == null || a.actual == null || a.state === 'need' || a.state === 'none') return '';
    var e = a.expected, r0 = a.actual, sgn = function (v) { return (v > 0 ? '+' : (v < 0 ? '−' : '')) + dec(Math.abs(v), 1); }; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    return '<section class="rz-card tl-w" id="tlW"><b>' + esc(T('tlW')) + '</b><span class="tl-two"><span><small>' + esc(T('tlWexp')) + '</small><b>' + sgn(e) + ' ' + esc(T('kg')) + '</b></span><span><small>' + esc(T('tlWact')) + '</small><b>' + sgn(r0) + ' ' + esc(T('kg')) + '</b></span></span><p class="rz-p sm">' + esc(TL(Math.abs(r0 - e) < 0.5 ? 'tlWok' : (r0 > e ? 'tlWless' : 'tlWmore'))) + '</p><button type="button" class="rz-link" data-act="plato">' + esc(T('tlWmore2')) + ' ›</button></section>';
  }
  function openTahlil() {
    if (!MS) return; var an = tlAn(); stEv('tahlil', 'ochildi'); try { prefs().tlSeen = tlWeek(); saveQuiet(); } catch (e) {}
    var h = shHead(T('tlT')) + '<p class="rz-p sm rz-mut">' + esc(T('tlSub')) + '</p>';
    if (an.need) h += '<section class="rz-card tl-need" id="tlNeed"><b>' + esc(T('tlNeed', { n: an.need })) + '</b><p class="rz-p sm">' + esc(T('tlNeedH')) + '</p></section>';
    else { var main = an.main ? an.findings.filter(function (f) { return f.k === an.main; })[0] : null; h += (main ? tlFind(main, true) : '<section class="rz-card tl-main"><b>' + esc(TL('tlNoMain')) + '</b></section>') + an.findings.filter(function (f) { return f !== main; }).map(function (f) { return tlFind(f, false); }).join(''); }
    h += tlWeightHtml() + (an.need ? okBtn() : '<div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="sheetclose">' + esc(T('close')) + '</button><button type="button" class="rz-btn primary" data-act="tlshare" id="tlShare">' + ico('share') + ' ' + esc(T('tlShare')) + '</button></div>');
    openSheet('tahlil', h);
  }
  function tlWeek() { var t = todayStr(); return Dt.addDays(t, -S.weekdayIdx(t)); }
  /* v126: tahlilni ULASHISH — bitta PNG karta (KalkiHikoya.tahlilKarta), «Haftangiz» bilan bir xil yo'l (hwRun: Galereya plagini / Web Share / yuklab olish, kutish chegarasi, ko'rinadigan xato).
     Vazn, aniq kaloriya, taom nomlari — SUKUT bo'yicha YASHIRIN (har ochilishda qayta o'chiq; saqlanmaydi). */
  var TS = null;
  function tsData() {
    var an = tlAn(), r0 = tlRows(), a = plAn(), w = a && a.show && a.actual != null && a.state !== 'need' && a.state !== 'none' ? { exp: a.expected, act: a.actual } : null, rows = r0.rows;
    var rg = rows.length ? kit.dLabel(Dt.addDays(todayStr(), -r0.win)) + ' – ' + kit.dLabel(Dt.addDays(todayStr(), -1)) : '';
    return window.KalkiHikoya.tahlilModel(an, { win: r0.win, avg: an.avg, weight: w, showW: TS.w, showK: TS.k, showN: TS.n, range: rg });
  }
  function tsDraw(cv) { return window.KalkiHikoya.tahlilKarta(cv || document.createElement('canvas'), tsData(), { t: function (k, o) { return T(k, o); }, tr: natTr, dark: isDarkNow() }); }
  function tsPaint() { var cv = $('#tsCv'); if (!cv || !TS) return; try { tsDraw(cv); } catch (e) { /* canvas yo'q */ } }
  function tsSay(msg, btn) { var p = $('#tsSay'); if (!p) return; p.textContent = msg || ''; p.hidden = !msg; var L = btn ? (btn.length != null && !btn.label ? [].slice.call(btn) : [btn]) : []; L.filter(function (b) { return b && b.label; }).forEach(function (bt) { var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'rz-btn ghost sm'; b2.textContent = bt.label; b2.addEventListener('click', function () { tsSay(''); bt.fn(); }); p.appendChild(document.createTextNode(' ')); p.appendChild(b2); }); }
  function openTlShare() {
    if (!MS || !window.KalkiHikoya || !window.KalkiHikoya.tahlilKarta) return; var an = tlAn(); if (!an || an.need) return; TS = { w: false, k: false, n: false }; stEv('tahlil', 'ulashish.ochildi');
    var chk = function (id, k) { return '<label class="rz-chk"><input type="checkbox" id="' + id + '"><span>' + esc(T(k)) + '</span></label>'; };
    openSheet('tlshare', shHead(T('tsT')) + '<p class="rz-p sm rz-mut">' + esc(T('tsH')) + '</p><div class="sl-cvw ts-cvw"><canvas id="tsCv" width="1080" height="1350" role="img" aria-label="' + esc(T('tsT')) + '"></canvas></div>'
      + '<div class="ts-opts" role="group" aria-label="' + esc(T('tsH')) + '">' + chk('tsW', 'tsShowW') + chk('tsK', 'tsShowK') + chk('tsN', 'tsShowN') + '</div>'
      + '<p class="rz-p sm ts-say" id="tsSay" role="status" aria-live="polite" hidden></p>'
      + '<div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="tssave" id="tsSave">' + esc(T('tsSave')) + '</button><button type="button" class="rz-btn primary" data-act="tsgo" id="tsGo">' + ico('share') + ' ' + esc(T('tsGo')) + '</button></div>'
      + '<button type="button" class="rz-link" data-act="tahlil">‹ ' + esc(T('tsBack')) + '</button>');
    tsPaint();
  }
  function tsRun(kind) { if (!TS) return; stEv('tahlil', 'ulashish.' + (kind === 'ulashish' ? 'bosildi' : 'saqlash') + (TS.w || TS.k || TS.n ? '.ochiq' : '.yopiq')); HW_EV = 'tahlil_karta'; HW_TXT = T('tsShareTxt'); hwRun(kind, [{ id: 'tahlil', file: 'kalkifit-tahlil.png', draw: function (cv) { tsDraw(cv); return cv; } }], 'one', tsSay); }
  function tlReady() { if (!MS || !st.setup) return false; var an = tlAn(); return an && !an.need; }
  function tlCardHtml() {          // Tarix — eng tepada
    if (!MS || !st.setup) return ''; var an = tlAn(), sub = an.need ? T('tlNeed', { n: an.need }) : (an.main ? T('tlCardMain', { x: T('tlF_' + an.main) }) : T('tlCardOk'));
    return '<button type="button" class="rz-card tl-card" id="tlCard" data-act="tahlil"><span class="tl-ic" aria-hidden="true">' + ico('bars') + '</span><span class="m"><b>' + esc(T('tlT')) + '</b><span>' + esc(sub) + '</span></span>' + ico('chev', 'r') + '</button>';
  }
  /* ---- v121: FAOLLIK — aytilgan va haqiqiy (assets/kalkifit-faollik.js; qoida — docs/faollik.md). Yakshanba 18:00 – dushanba (haftalik xulosa bilan birga) Bugun kartasi:
     qadam manbai yo'q — haftalik savol; 2 hafta ketma-ket ≥ 20 % farq — taklif (avtomatik emas): me'yor ±N kkal (≤ 150, minimumdan past emas) yoki faollikni qaytarish. ---- */
  var FK = window.KalkiFaollik || null;
  function fkP() { var p = prefs(), m = p.fk || (p.fk = {}); m.ans = m.ans || {}; return m; }
  function fkEnd() { return mkEnd(); }
  function fkWeek(end) { var d = [], i; for (i = 6; i >= 0; i--) { var dd = Dt.addDays(end, -i), x = S.dayOf(st, dd) || {}; d.push({ d: dd, steps: num(x.steps), ex: (x.ex || []).length }); } return d; }
  function fkCtx(t) {
    var p = st.profile, pl = planNow(), kg = S.currentWeight(st) || num(p.weight), rj = MQ ? MQ.rjNow() : null, PL = window.KalkiPlato, m = fkP();
    var since = S.trackStart(st) || t, used = Dt.daysBetween(since, t), rows = []; for (var i = 28; i >= 1; i--) { var d = Dt.addDays(t, -i), x = S.dayOf(st, d), k = x && x.food && x.food.length ? S.sumEntries(x.food).kcal : 0; rows.push({ full: k > 0 && k >= S.dayPlan(st, d).limit * 0.6 }); } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    var from = Dt.addDays(t, -28), nW = (st.weights || []).filter(function (w) { return w.d >= from && w.d <= t; }).length, rem = null;
    if (rj && !rj.keep && PL) { var ser = PL.trend(st.weights || [], Dt), tw = ser.length ? ser[ser.length - 1].t : kg; rem = Math.max(0, tw - rj.wg); }
    return { bmr: pl.bmr, kg: kg, credited: S.jobOn(st), MET: S.REJA_MET, limit: pl.target, floor: pl.floorMin || S.FLOOR[p.sex === 'f' ? 'f' : 'm'], keepOnly: !!S.restrictions(p).keepOnly, adapt: FK.adaptTayyor(rows, used, nW), reja: rj && !rj.keep ? { def: rj.def, remKg: rem } : null, last: m.last ? Dt.daysBetween(m.last, t) : null };
  }
  function fkAn(t) {
    if (!FK || !st || !st.setup) return null; var end = fkEnd(); if (!end) return null; var m = fkP(), hc = prefs().qa === 'on';
    var s0 = FK.aytilgan(st.profile, { reja: S.rejaOn(st.profile), jobOn: S.jobOn(st), JOB: S.LIM.JOB, ACT: S.ACT, STEP_BASE: S.STEP_BASE }), e1 = Dt.addDays(end, -7); if (!s0) return null;
    var w2 = FK.hafta(fkWeek(end), { hc: hc, ans: m.ans[end] }), w1 = FK.hafta(fkWeek(e1), { hc: hc, ans: m.ans[e1] }), c = fkCtx(t);
    return { end: end, s: s0, c: c, r: FK.taklif(s0, w1.src === 'yoq' ? null : w1, w2, c) };
  }
  function fkDate(n) { return n == null ? T('fkNever') : kit.dLabel(Dt.addDays(todayStr(), n)); }
  function fkSay(key, d) { if (!MS || !MS.say) return ''; var c = lolaCfg(), mo = mslMode() === 'off' ? 'jiddiy' : mslMode(); return MS.say(key, d, { lang: lang, mode: mo, g: c.g, ism: c.ism, pick: function (k, n) { return lolaPick(k, n, 'fk' + (fkEnd() || '')); } }); }
  function fkText(a) {          // → { t, b, key } — sarlavha (raqam), matn (uslubda)
    var r = a.r, s = a.s, D0 = { s: fmt(s.steps), h: fmt(r.avg || 0), x: fmt(r.x || 0), a: fmt(r.a || 0), q: fmt(r.q || 0), m: r.m || 0, ea: s.ex ? s.ex.n : 0, eh: String(r.exH == null ? 0 : r.exH).replace('.', lang === 'ru' ? ',' : ',') };
    var key = r.explain ? 'fk_tushun' : r.dir === 'up' ? 'fk_yuqori' : (r.a > 0 ? (r.q ? 'fk_past' : 'fk_past_ex') : 'fk_min');
    if (key === 'fk_min' && !r.q) key = 'fk_min_ex';
    var tk = r.dir === 'up' ? 'fkT_up' : r.q ? 'fkT_down' : 'fkT_downEx';
    return { t: T(tk, D0), b: fkSay(key, D0), key: key };
  }
  function fkCardHtml(t) {
    if (!FK || t !== todayStr()) return ''; var a = fkAn(t); if (!a) return ''; var m = fkP(); if (m.x === a.end) return '';
    var r = a.r, x = '<button type="button" class="rz-x sl-bxx" data-act="fkx" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button>';
    if (r.tur === 'savol') { if (m.ans[a.end]) return ''; var ch = function (g, l) { return '<div class="rz-chips fk-ch" role="radiogroup" data-g="' + g + '">' + l.map(function (o) { return '<button type="button" class="rz-chip" role="radio" aria-checked="false" data-act="fkpick" data-g="' + g + '" data-v="' + o[0] + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>'; };
      if (!fkCardHtml.q) { fkCardHtml.q = 1; stEv('faollik', 'savol.korsatildi'); }
      return '<section class="rz-card fk-card fk-q" id="fkCard" data-fk="savol">' + x + '<b class="fk-t">' + esc(T('fkT_savol')) + '</b><p class="rz-p sm">' + esc(fkSay('fk_savol', {}) || T('fkQ_h')) + '</p><div class="rz-fl">' + esc(T('fkQex')) + '</div>' + ch('ex', [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5+']]) + '<div class="rz-fl">' + esc(T('fkQst')) + '</div>' + ch('st', [[2500, T('fkS1')], [4000, T('fkS2')], [6000, T('fkS3')], [8500, T('fkS4')], [11000, T('fkS5')]]) + '<div class="rz-actions"><button type="button" class="rz-btn primary sm" data-act="fkqsave" disabled>' + esc(T('fkQsave')) + '</button></div></section>'; }
    if (r.tur !== 'taklif') return '';
    var tx = fkText(a), btn = '', dl = '';
    if (r.kun) { dl = '<li>' + esc(T(r.dir === 'up' ? 'fkDnowUp' : 'fkDnow', { d: fkDate(r.kun.hozir) })) + '</li>' + (r.a > 0 ? '<li>' + esc(T(r.dir === 'up' ? 'fkDup' : 'fkDa', { a: fmt(r.a), d: fkDate(r.kun.a) })) + '</li>' : '') + (r.dir === 'down' && r.q ? '<li>' + esc(T('fkDq', { q: fmt(r.q), d: fkDate(r.kun.reja) })) + '</li>' : ''); dl = '<ul class="fk-dl" id="fkDl">' + dl + '</ul>'; }
    if (r.a > 0) btn += '<button type="button" class="rz-btn ' + (r.dir === 'up' || !r.q ? 'primary' : 'ghost') + ' sm" data-act="fka">' + esc(T(r.dir === 'up' ? 'fkOptUp' : 'fkOptA', { a: fmt(r.a) })) + '</button>';
    if (r.dir === 'down' && r.q) btn += '<button type="button" class="rz-btn primary sm" data-act="fkq">' + esc(T('fkOptQ', { q: fmt(r.q) })) + '</button>';
    btn += '<button type="button" class="rz-btn ghost sm" data-act="fkx">' + esc(T(r.explain || !(r.a > 0 || r.q) ? 'fkOk' : 'fkKeep')) + '</button>';
    var note = (r.gaps ? '<p class="rz-p sm rz-mut fk-gap" id="fkGap">' + esc(T('fkGaps', { n: r.gaps })) + '</p>' : '') + (r.keep ? '<p class="rz-p sm rz-mut">' + esc(T('fkKeepN')) + '</p>' : r.floorHit && !(r.a > 0) ? '<p class="rz-p sm rz-mut">' + esc(T('fkFloorN')) + '</p>' : '');
    if (!fkCardHtml.s) { fkCardHtml.s = 1; stEv('faollik', 'taklif.' + r.dir + (r.explain ? '.adaptiv' : '')); }
    return '<section class="rz-card fk-card" id="fkCard" data-fk="' + r.dir + '" data-a="' + (r.a || 0) + '" data-q="' + (r.q || 0) + '" data-k="' + tx.key + '">' + x + '<b class="fk-t" id="fkT">' + esc(tx.t) + '</b><p class="rz-p sm" id="fkB">' + esc(tx.b) + '</p>' + dl + note + '<div class="rz-actions fk-act">' + btn + '</div></section>';
  }
  function fkDo(kind) {
    if (KD && KD.fk) { toast(T('fkDemo')); return; }          // v122: namuna rejimi — hech narsa saqlanmaydi
    var a = fkAn(todayStr()), m = fkP(); if (!a || a.r.tur !== 'taklif') return; var r = a.r, p = st.profile;
    if (kind === 'a' && r.a > 0) { var sg = r.dir === 'up' ? 1 : -1; p.corr = Math.max(-S.LIM.CORR_MAX, Math.min(S.LIM.CORR_MAX, Math.round(num(p.corr)) + sg * r.a)); if (!p.corr) delete p.corr; m.last = todayStr(); heroPrev = null; toast(T('fkOnA', { n: fmt(planNow().target) }), null, true); stEv('faollik', 'qabul.kkal.' + r.dir); }
    if (kind === 'q' && r.q) { st.stepGoal = Math.max(num(st.stepGoal), a.s.steps); toast(T('fkOnQ', { n: fmt(st.stepGoal) }), null, true); stEv('faollik', 'qabul.qadam'); }
    m.x = a.end; commit(); vib();
  }
  function slotHtml(t, x) {
    var u = updCardHtml(); if (u) return u; if (inst.isTop()) return '';
    var rjc = MQ ? MQ.cardHtml(t) : ''; if (rjc) return rjc;
    var fkc = fkCardHtml(t); if (fkc) return fkc;          // v121: faollik — aytilgan va haqiqiy (yakshanba kechqurun – dushanba)
    // v117: «Nazorat tortish» kuni — eng muhim (rejaga ko'ra ~88,0 kg — hozir nechada?)
    var bc = bxCardHtml(t); if (bc) return bc;
    var rl = remLostCardHtml(); if (rl) return rl;          // v88: ovqat eslatmalari ruxsati yo'qolgan          // v87: bir xillik maslahati — qo'shilgandan keyin, boshqa kartalar o'rnida (almashadi)
    var lm = limChgHtml(t); if (lm) return lm;          // ichki brauzer (Telegram va h.k.): o'rnatish kartasi ekran TEPASIDA (renderToday)
    if (fishDay(t)) return '<section class="rz-card sl-fishslot">' + fishChipHtml(t) + '</section>';          // baliq kuni — chip shu kartada (sarlavhada emas)
    if (x && x.done) { var po = pushOfferHtml(); if (po) return po; }          // kun yakunlangach — eslatma taklifi (bir marta, 30 kun so'ralmaydi)
    var nd = nudges(); if (nd.length) return nudgeHtml(nd[0]);
    var ro = remOfferHtml(t); if (ro) return ro;          // v88: «Ovqat vaqtida eslatib turaymi?» (bir marta)          // vaqtga bog'liq eslatmalar (zaxira, yakshanba «Haftangiz») — bir martalik savol va maslahatdan oldin
    var wc = webAppCard(); if (wc) return wc;          // v52: veb → ilova / bosh ekran (o'rnatish kartasidan oldin: Android'da APK)
    var cr0 = prefs().crd || {}, ic = cr0.ekran || cr0.ilova ? '' : inst.cardHtml(); if (ic) return ic;          // v52: yangi karta ko'rilgan bo'lsa — eski o'rnatish kartasi takror so'ramaydi
    var kc = oneTimeOk() ? akkCard() : ''; if (kc) return kc;          // v52: akkauntsizlarga 5+ kun          // ilovani o'rnatish taklifi (bir martalik, rad etilsa qaytmaydi)
    var ac = oneTimeOk() && !(MQ && MQ.rjNow()) ? adCardHtml() : ''; if (ac) return ac;          // v51: adaptiv me'yor taklifi
    var jc = oneTimeOk() ? jobCardHtml() : ''; if (jc) return jc;          // v51: Android — ish turi (ikki marta hisoblamaslik)
    var yq = Y && oneTimeOk() ? Y.yemayCard() : ''; if (yq) return yq;
    var tq = oneTimeOk() ? ttCardHtml() : ''; if (tq) return tq;          // «Qanday ovqatlanasiz?» — mavjud foydalanuvchiga bir marta
    var pf0 = prefs(); if (MS && pf0.tlSeen !== tlWeek() && !(pf0.h_tahlil && Date.now() - pf0.h_tahlil < 7 * DAY_MS) && tlReady()) return nudgeHtml({ k: 'tahlil', msg: T('tlReady'), btn: T('tlOpen2'), act: 'tahlil' });          // «Tahlilingiz tayyor» — haftada bir marta (kamida 4 to'liq kun)          // Maslahatchi — bir martalik muhim kartalardan keyin, birinchi hafta maslahatidan oldin; boshqa kartalar bilan almashadi (bittasi)
    var rjo = MQ && oneTimeOk() && st.created && Date.now() - st.created >= 7 * DAY_MS && (st.weights || []).length >= 2 ? MQ.offerHtml() : ''; if (rjo) return rjo;          // v117: «Aniq maqsad qo'yamizmi?» — mavjud foydalanuvchiga bir marta (birinchi haftadan keyin, vazn yozgan; boshqa kartalar o'rnini olmaydi)
    return fwHtml(t) || afTeaser();          // v54: «Kunning savoli» — eng past ustuvorlik
  }
  /* ---------- BIRINCHI HAFTA MASLAHATLARI: kuniga bitta, «Sinab ko'rish» bilan; yopilsa yoki funksiya ishlatilsa — qaytmaydi, keyingisi ertaga ---------- */
  var FW = ['ovoz', 'rasm', 'menyu', 'yeymiz', 'hafta', 'kunkarta', 'google'];
  function used(k) { var p = prefs(); if (!p.used) p.used = {}; if (!p.used[k]) { p.used[k] = 1; save(); } }
  function fwOk(k) {                                   // shu qurilmada ishlaydimi
    if (k === 'ovoz') return micOk(); if (k === 'menyu') return !!(Y && Y.menuOpen && window.KalkiMenyu); if (k === 'yeymiz') return !!Y;
    if (k === 'google') return !!(akk.enabled() && akk.google && akk.google()); return true;
  }
  function fwCur(t) {
    if (!st || !st.setup || (KD && KD.on) || appDays() > 21) return null;
    var p = prefs(), f = p.fw || (p.fw = { x: [] }), u = p.used || {}, left = FW.filter(function (k) { return f.x.indexOf(k) < 0 && !u[k] && fwOk(k); });
    if (f.k && left.indexOf(f.k) > -1) return f.k;
    if (!left.length || f.d === t) return null;          // kuniga bitta: bugungisi hal bo'lgan bo'lsa — keyingisi ertaga
    f.k = left[0]; f.d = t; save(); return f.k;
  }
  var FW_IC = { ovoz: 'mic', rasm: 'cam', menyu: 'img', yeymiz: 'zfork', hafta: 'rep', kunkarta: 'share', google: 'cloud' };
  function fwHtml(t) {
    var k = fwCur(t); if (!k) return '';
    return '<section class="rz-card sl-fw" id="fwCard" data-fk="' + k + '"><span class="sl-fw-ic" aria-hidden="true">' + ico(FW_IC[k] || 'spark') + '</span><div class="m"><b>' + esc(T('fw_' + k)) + '</b><span>' + esc(T('fw_' + k + 'H')) + '</span><button type="button" class="rz-btn sm primary" data-act="fwtry" data-fk="' + k + '">' + esc(T('fwTry')) + '</button></div><button type="button" class="rz-x" data-act="fwx" data-fk="' + k + '" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></section>';
  }
  function fwDone(k) { var f = prefs().fw || (prefs().fw = { x: [] }); if (f.x.indexOf(k) < 0) f.x.push(k); if (f.k === k) f.k = null; save(); }
  function fwTry(k) { fwDone(k); render(); feat(k); }
  /* funksiyani ochish — birinchi hafta maslahati va Profil → «Imkoniyatlar» uchun yagona joy */
  function feat(k) {
    switch (k) {
      case 'yozish': openAdd({}); return;
      case 'ovoz': openAdd({}); if (micOk()) voiceStart(); else ovBoot(function () { if (kit.sheetKind() === 'add' && fd && fd.mode === 'search') { if (micOk()) voiceStart(); else toast(T(navigator.onLine === false ? 'vErr_tarmoq' : 'vErr_yoq')); } }); return;          // iPhone veb: server kaliti javobini kutadi
      case 'rasm': openAdd({}); act('fphoto'); return;
      case 'menyu': openAdd({}); if (Y && Y.menuOpen) Y.menuOpen('add'); return;
      case 'yeymiz': act('yedoor'); return;
      case 'retsept': act('rtopen'); return;
      case 'odatdagi': tplsOpen(); return;
      case 'taomlarim': rcmineOpen(); return;
      case 'yorliq': openAdd({}); openLbl('rasm'); return;
      case 'shtrix': openAdd({}); scOpen(); return;
      case 'plato': openPlato(); return;
      case 'tahlil': openTahlil(); return;
      case 'tartib': openTartib(); return;
      case 'idishlar': vmOpen(); return;
      case 'hafta': openWeek(null); return;
      case 'kunkarta': openDayCard(); return;
      case 'ulashish': openShare(); return;
      case 'supp': openSupp(); return;
      case 'afsona': if (AF) AF.open({ from: 'feat' }); return;
      case 'yesam': openYesam(); return;
      case 'tarix': goTab('history', function () {}); return;
      case 'eslat': goTab('profile', function () { var g = $('#remCard'); if (g && g.scrollIntoView) g.scrollIntoView({ block: 'center' }); }); return;
      case 'google': goTab('profile', function () { var g = document.querySelector('[data-akkg], .akk-gnat, [data-act=akk]'); if (g && g.scrollIntoView) g.scrollIntoView({ block: 'center' }); }); return;
    }
  }
  function act(a, data) { var el = document.createElement('button'); el.setAttribute('data-act', a); Object.keys(data || {}).forEach(function (k) { el.setAttribute('data-' + k, data[k]); }); el.style.display = 'none'; root.appendChild(el); try { el.click(); } finally { if (el.parentNode) el.parentNode.removeChild(el); } }          // mavjud tugma amalini dasturiy chaqirish (bitta yo'l)
  function weekCard() {                              // dushanba: o'tgan hafta xulosasi (faqat faktlar)
    var t = todayStr(), p = prefs(); if (S.weekdayIdx(t) !== 0 || p.weekShown === t || p.weekHide === t) return '';
    var w = S.weekSummary(st, Dt.addDays(t, -1)); if (w.empty) return '';
    var rows = [];
    if (w.loggedDays) rows.push((w.fullDays ? T('wkAvgK', { x: fmt(w.avgKcal) }) : T('wkNoFull')) + ' · ' + T('wkDays', { n: w.fullDays }));
    if (w.avgSteps != null) rows.push(T('wkAvgS', { x: fmt(w.avgSteps) }));
    if (w.weightFrom != null && w.weightTo != null) rows.push(T('wkW', { a: dec(w.weightFrom, 1), b: dec(w.weightTo, 1) }));
    return '<section class="rz-card good sl-week"><span class="ic">' + ico('rep') + '</span><div class="m"><b>' + esc(T('wkT')) + '</b>' + rows.map(function (r) { return '<span>' + esc(r) + '</span>'; }).join('') + '</div><button type="button" class="rz-x" data-act="hideweek" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></section>';
  }

  /* ---------- BUGUN ---------- */
  function dayChip(t) {                              // kun holati (Kundalik'da): Ma'lumot yo'q / Kun davom etmoqda / To'liq · ...
    var i = S.dayStatus(st, t, todayStr()), lab = stLabel(i, t, todayStr()); if (i.complete) lab = T('stFull') + ' · ' + lab;
    return '<p class="sl-dst" id="dayChip" data-state="' + i.state + '"><i class="c ' + i.state + '" aria-hidden="true"></i>' + esc(lab) + '</p>';
  }
  function dayEndHtml(t, x) {                        // «Kunni yakunlash» — ovqatlar ro'yxati oxirida kichik matnli tugma (kun kartasi, eslatma taklifi — ikkinchi qavatda: Profil → Imkoniyatlar)
    if (!x.food.length) return ''; if (!x.done && x.food.length < 2 && new Date().getHours() < 19) return '';          // kechqurun (19:00 dan) yoki kamida 2 ta yozuvdan keyin
    if (x.done) return '<p class="sl-dayend done" id="dayEndDone">' + ico('check', 'sl-inl') + esc(T('deDoneL')) + '</p>';
    return '<p class="sl-dayend"><button type="button" class="sl-txtbtn sl-done" data-act="dayend" id="dayEnd" title="' + esc(T('deHint')) + '">' + ico('check', 'sl-inl') + esc(T('deBtn')) + '</button></p>';
  }

  /* v50: hazil — halqa kartasi ICHIDA, «iste'mol · maqsad» qatori OSTIDA (oqimda: kontentni suradi, halqani hech qachon yopmaydi); sariq fon, emoji, matn, ✕, ingichka vaqt chizig'i.
     8 s; barmoq tekkanda yoki ekranda ko'rinmasa — taymer to'xtaydi; ✕ — darhol. Paydo bo'lish: opacity + 8 px; yo'qolish: balandligi silliq yig'iladi. v41 qoidalari jokeAfter'da (kuniga ≤ 4, ≥ 60 s) */
  var jFlash = null, jT = 0, JK_MS = 8000, jkIO = null;
  function jkFrac() { return jFlash ? Math.max(0, Math.min(1, jFlash.rem / JK_MS)) : 0; }
  function jkRun() {
    var el = $('#jLine'); if (!jFlash || !el || jFlash.run || jFlash.hold) return; jFlash.run = true; jFlash.at = Date.now(); clearTimeout(jT); jT = setTimeout(jokeHide, jFlash.rem);
    var i = el.querySelector('.hz-bar i'); if (i) { i.style.transition = 'none'; i.style.transform = 'scaleX(' + jkFrac().toFixed(4) + ')'; void i.offsetWidth; i.style.transition = 'transform ' + jFlash.rem + 'ms linear'; i.style.transform = 'scaleX(0)'; }
  }
  function jkPause(why) {
    if (!jFlash) return; jFlash.hold = (jFlash.hold || 0) | why; if (!jFlash.run) return; jFlash.run = false; clearTimeout(jT); jFlash.rem = Math.max(0, jFlash.rem - (Date.now() - jFlash.at));
    var i = $('#jLine .hz-bar i'); if (i) { i.style.transition = 'none'; i.style.transform = 'scaleX(' + jkFrac().toFixed(4) + ')'; }
  }
  function jkResume(why) { if (!jFlash) return; jFlash.hold = (jFlash.hold || 0) & ~why; if (!jFlash.hold) jkRun(); }
  function jokeHide(now) {
    clearTimeout(jT); var e = $('#jLine'); jFlash = null; if (jkIO) { jkIO.disconnect(); jkIO = null; } if (!e) return;
    if (reduce || now) { if (e.parentNode) e.parentNode.removeChild(e); return; }
    e.style.height = e.offsetHeight + 'px'; void e.offsetWidth; e.classList.add('out'); e.style.height = '0px';          // balandligi silliq yig'iladi (sakramaydi)
    setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 320);
  }
  function jokeShow() {
    var big = $('.sl-big'), el = $('#jLine');
    if (jFlash && jFlash.pend) {                     // [+] bilan qo'shilganda varaq OCHIQ qoladi — hazil varaq yopilgach ko'rsatiladi (v35)
      if (kit.sheetKind() || ftOpenNow() || !big) { if (el && el.parentNode) el.parentNode.removeChild(el); if (Date.now() - jFlash.t0 > 180000) jFlash = null; return; }
      jFlash.pend = false; jFlash.rem = JK_MS;
    }
    if (!jFlash || jFlash.rem <= 0 || !big) { if (el && el.parentNode && !el.classList.contains('out')) el.parentNode.removeChild(el); return; }
    if (el && el.parentNode === big) return;          // allaqachon turibdi (qayta chizishda animatsiya takrorlanmaydi)
    if (el && el.parentNode) el.parentNode.removeChild(el);
    var fresh = !jFlash.seen; jFlash.seen = true;
    el = document.createElement('div'); el.className = 'hz-card' + (fresh && !reduce ? ' in' : ''); el.id = 'jLine'; el.setAttribute('role', 'status');
    el.innerHTML = '<span class="hz-e" aria-hidden="true"></span><span class="hz-m"><p class="hz-t">' + esc(jFlash.text) + '</p><span class="hz-bar" aria-hidden="true"><i></i></span></span><button type="button" class="hz-x" data-act="jkx" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button>';
    var bb = big.querySelector('#kChips'); if (bb && bb.parentNode === big) big.insertBefore(el, bb); else big.appendChild(el);          // v58: hazil — halqa ostida, chiplardan oldin (v50 joyi)
    var hold = function (e) { if (e.target.closest && e.target.closest('.hz-x')) return; jkPause(1); }, rel = function () { jkResume(1); };
    el.addEventListener('pointerdown', hold); el.addEventListener('pointerup', rel); el.addEventListener('pointercancel', rel); el.addEventListener('pointerleave', rel);
    el.addEventListener('touchstart', hold, { passive: true }); el.addEventListener('touchend', rel); el.addEventListener('touchcancel', rel);
    if (jkIO) jkIO.disconnect(); jkIO = null;
    if (window.IntersectionObserver) { jkIO = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.intersectionRatio >= 0.5) jkResume(2); else jkPause(2); }); }, { root: $('#rzMain'), threshold: [0, 0.5, 1] }); /* ko'rinish — aylantiriladigan maydon ichida (pastki panel ostida emas) */ jkIO.observe(el); }
    jFlash.run = false; jkRun();
  }
  kit.onClose = function () { aiFEnd(false); if (jv && jv.web && !jv.ok && prefs().qm == null && st && st.setup) { prefs().qm = 'off'; save(); } jv = null; if (jFlash && jFlash.pend && view === 'today') jokeShow(); if (view === 'today' || view === 'advice') setTimeout(lolaFx, 60); if (view === 'profile' && st && st.setup) setTimeout(function () { if (view === 'profile' && !kit.sheetKind()) render(); }, 0); };          // Profil: oynada o'zgargan qiymat (Yemaydiganlarim va h.k.) qatorda yangilansin
  function jkPrev() { var e = $('#jLine'); clearTimeout(jT); if (jkIO) { jkIO.disconnect(); jkIO = null; } if (e && e.parentNode) e.parentNode.removeChild(e); }          // yangi hazil — eskisi o'rniga          // varaq yopildi → kutayotgan hazil
  function jokeAfter(kind, p) {                     // hodisadan (ovqat/suv/qadam/vazn/kun yakuni) keyin hazil: toast YO'Q — oxirgi hazil Bugun'dagi qatorda keyingi hodisagacha (yoki kun almashguncha) turadi; kuniga ≤4 marta, oralig'i ≥60 s; hazil o'chirilgan bo'lsa — qator yo'q
    if (kind !== 'food' || !G || !G.eventLine || prefs().jokes === false) return;          // hazil FAQAT ovqat qo'shilgandan keyin, 4 soniya (doimiy qator yo'q)
    var pr = hazilStore(), t = todayStr(), now = Date.now(); if (!pr.jfl || pr.jfl.d !== t) pr.jfl = { d: t, n: 0, t: 0 }; if (pr.jfl.n >= 4 || now - (pr.jfl.t || 0) < 60000) return;
    if (kind === 'food') { var pf = prefs(); if (!pf.suvIntro && wInfo(t).drink > 0) { pf.suvIntro = 1; p = Object.assign({}, p || {}, { drink1: true }); save(); } }          // birinchi ichimlik → «ichimlik_suvga_qoshildi»
    var ctx = jokeCtx(true), l = G.eventLine(ctx, kind, p); if (!l || !l.text) return; pr.jfl.n++; pr.jfl.t = now; pr.last = { d: t, text: l.text }; saveQuiet();
    jkPrev(); jFlash = kit.sheetKind() ? { text: l.text, pend: true, t0: now, rem: 0 } : { text: l.text, rem: JK_MS }; if (view === 'today') jokeShow();          // varaq ochiq bo'lsa — yopilgach (kit.onClose)
  }
  function waveD(amp, ph) { var d = 'M0 ' + (amp * Math.sin(ph)).toFixed(1); for (var x = 6; x <= 480; x += 6) d += ' L' + x + ' ' + (amp * Math.sin(2 * Math.PI * x / 120 + ph)).toFixed(1); return d + ' L480 270 L0 270 Z'; }
  function tyOf(L) { return L <= 0 ? 200 : Math.round((186 - 28 * Math.min(1, L)) * 10) / 10; }          // to'lqin sathi 186 → 158: raqam va «Qoldi/Iste'mol» yozuvi doim to'lqindan yuqorida
  function vesselSvg(o) {                            // v71 GRAFIT+MANDARIN: tashqi halqa (ingichka iz + mandarin gradient yoy), ichida och doira va IKKITA sokin to'lqin; raqam/yozuvlar HTML qatlamida (qimirlamaydi, konturisiz)
    var ty = o.ty, ty2 = ty - 7, fy = o.fromTy, fy2 = fy - 7, d1 = o.upd ? '1.2s' : '.95s', d2 = o.upd ? '1.3s' : '1.05s', rd = reduce;
    /* to'lqin: ko'tarilish `translate` da, chayqalish `transform` da; chayqalish cheksiz emas (batareya) — sekinlashib ~10 s da to'xtaydi; ko'rinmasa pauza (kv-tin); reduced-motion — statik */
    var sw = o.swEl || 0, bg = o.begin || 0, cssA = function (r0, r1, rDur, w) {
      var a = 'translate:0 ' + r1 + 'px'; if (rd) return a;
      var an = ['kvRise ' + rDur + ' cubic-bezier(.22,1,.36,1) ' + (-bg).toFixed(2) + 's both'];
      if (sw < w.T) { if (w.n) an.push(w.a + ' ' + w.p + 's linear ' + (-sw).toFixed(2) + 's ' + w.n); an.push(w.b + ' ' + w.e + 's cubic-bezier(.33,.67,.67,1) ' + (w.p * w.n - sw).toFixed(2) + 's forwards'); }
      return a + ';--r0:' + r0 + 'px;--r1:' + r1 + 'px;animation:' + an.join(',');
    };
    var riseA = function (r0, r1, rDur) { var a = 'translate:0 ' + r1 + 'px'; return rd ? a : a + ';--r0:' + r0 + 'px;--r1:' + r1 + 'px;animation:kvRise ' + rDur + ' cubic-bezier(.22,1,.36,1) ' + (-bg).toFixed(2) + 's both'; };          // ko'tarilish va chayqalish — ALOHIDA elementlarda
    var swayA = function (w) { if (rd || sw >= w.T) return ''; var an = []; if (w.n) an.push(w.a + ' ' + w.p + 's linear ' + (-sw).toFixed(2) + 's ' + w.n); an.push(w.b + ' ' + w.e + 's cubic-bezier(.33,.67,.67,1) ' + (w.p * w.n - sw).toFixed(2) + 's forwards'); return 'animation:' + an.join(',') + ';'; };
    var W1 = { a: 'kvSw1', b: 'kvSw1z', p: 3.2, n: 1, e: 6.4, T: 9.6 }, W2 = { a: 'kvSw2', b: 'kvSw2z', p: 4.6, n: 0, e: 9.2, T: 9.2 };
    var LEN = 2 * Math.PI * 105, a1 = (LEN * Math.max(0, Math.min(1, o.ratio))).toFixed(1), a0 = (LEN * Math.max(0, Math.min(1, o.fromR || 0))).toFixed(1);
    var arc = (o.ratio > 0 ? '' : 'opacity:0;') + 'stroke-dasharray:' + a1 + ' 700' + (rd ? '' : ';--a0:' + a0 + 'px;--a1:' + a1 + 'px;animation:kvArc ' + d1 + ' cubic-bezier(.22,1,.36,1) ' + (-bg).toFixed(2) + 's both');
    return '<svg class="sl-vsvg" width="220" height="220" viewBox="0 0 220 220" aria-hidden="true" focusable="false"><defs><linearGradient id="kfArc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--man2)"/><stop offset="1" style="stop-color:var(--fill)"/></linearGradient><linearGradient id="kfLiq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--liq1)"/><stop offset="1" style="stop-color:var(--liq2)"/></linearGradient><clipPath id="kfVessel"><circle cx="110" cy="110" r="94"/></clipPath></defs>' +
      '<circle class="kv-trk" cx="110" cy="110" r="105" fill="none" stroke-width="4"/><circle class="kv-arc" cx="110" cy="110" r="105" fill="none" stroke="url(#kfArc)" stroke-width="4" stroke-linecap="round" transform="rotate(-90 110 110)" style="' + arc + '"/>' +
      '<circle class="kv-vessel" cx="110" cy="110" r="94"/><g clip-path="url(#kfVessel)"><g class="kv-lv" style="' + riseA(fy2, ty2, d2) + '"><path class="kv-w kv-w2" d="' + waveD(5, 1.6) + '" style="fill:var(--liq3);' + swayA(W2) + '"/></g><g class="kv-lv" style="' + riseA(fy, ty, d1) + '"><path class="kv-w" d="' + waveD(4, 0) + '" style="fill:url(#kfLiq);' + swayA(W1) + '"/></g></g></svg>' +
      (o.spill ? ygSpillSvg() : '') + '<span class="kv-ctr"><small>' + esc(o.a) + '</small><b id="kLeft" data-n="' + o.n + '"' + (o.pre ? ' data-pre="' + o.pre + '"' : '') + '>' + esc(o.b) + '</b><span>' + esc([].concat(o.c).join(' ')) + '</span></span>';
  }
  var animRaf = 0, heroAnim = null, swayKey = null, swayT0 = 0, swayHid = 0;
  document.addEventListener('visibilitychange', function () {          // v57: ko'rinmasa to'lqin to'liq to'xtaydi; qaytganda vaqt chizig'i surilib davom etadi
    var h = document.visibilityState === 'hidden'; root.classList.toggle('kv-tin', h);
    if (h) swayHid = performance.now(); else if (swayHid) { swayT0 += performance.now() - swayHid; swayHid = 0; }
  });
  function animNum(from, to, dur) {
    var els = function () { return [$('#kLeft')]; }, set = function (n) { els().forEach(function (e) { if (e) e.textContent = ygSignTxt(e, n); }); };
    cancelAnimationFrame(animRaf); if (reduce || !(dur > 0) || from === to) { set(to); return; }
    var t0 = performance.now(); set(from); (function tick(t) { var k = Math.max(0, Math.min(1, (t - t0) / dur)),          /* v123: rAF vaqti t0 dan oldin bo'lishi mumkin — manfiy qadam (0 → −16 → 97) bo'lmasin */ e = 1 - Math.pow(1 - k, 3); set(Math.round(from + (to - from) * e)); if (k < 1) animRaf = requestAnimationFrame(tick); })(t0);
  }
  function routeShort(km) {
    if (!G || !masofa || !(km >= 1)) return ''; var rt = G.routeFor(masofa, prefs().city || 'toshkent', km), dest = lang === 'ru' ? 'до ' + (rt.to.ruGen || rt.to.ru) : rt.to.uz + 'gacha';
    return rt.type === 'full' ? dest : rt.pct + '% · ' + dest;
  }
  /* ---------- suv: ichimlik/suyuq taomlar (data/suv-ulush.json) ---------- */
  var suvState = 0;
  function loadSuv() { if (suvState) return; suvState = 1; loadJson('/data/suv-ulush.json', function (j) { S.setSuv(j); suvState = 2; if ((view === 'today' || view === 'history') && !kit.sheetKind()) render(); }, function () { suvState = 0; }); }
  function suvResolve() {                           // bazada yo'q yozuv (rasm/AI/retsept) nomi bazadagi ichimlik/suyuq taomga mos kelsa — e.sfid saqlanadi (bir marta); faqat suvFrom dan keyingi kunlar
    if (suvState !== 2 || dbState !== 2) return; var from = prefs().suvFrom, ch = false;
    Object.keys(st.days).forEach(function (d) { if (!from || d < from) return; st.days[d].food.forEach(function (e) { if (e.fid || e.sfid !== undefined) return; e.sfid = suvMatch(e.name) || ''; ch = true; }); });
    if (ch) save();
  }
  function suvMatch(nom) {
    var q = String(nom || '').split(/[(·,]/)[0].trim(); if (q.length < 3) return null;
    try { var r = S.search(allFoods(), q, { limit: 3 }), b = foldNm(q); for (var i = 0; i < r.length; i++) { var f = r[i]; if (!f || f.custom || !(S.suvShare({ fid: f.id }) > 0)) continue; var a = foldNm(f.n), c = foldNm(f.r); if (a === b || c === b || a.indexOf(b + ' ') === 0 || c.indexOf(b + ' ') === 0 || b.indexOf(a + ' ') === 0 || (c && b.indexOf(c + ' ') === 0)) return f.id; } } catch (e) {}
    return null;
  }
  function wInfo(d) { return S.waterInfo(st, d || todayStr()); }
  function drinkRowsHtml(wi) {                      // karta oynasi: «Choy 2 piyola — 500 ml» (bir xil taom va birlik qo'shiladi)
    var g = {}, order = []; wi.items.forEach(function (it) { var e = it.e, f = e.fid ? foodById(e.fid) : (e.sfid ? foodById(e.sfid) : null), base = f && f.al ? (foodById(f.al.f) || f) : f, nm = base ? nameOf(base) : String(e.name || '?').split(/\s*\(/)[0], k = (e.fid || e.sfid || nm) + '|' + (e.unit || 'g') + '|' + (e.vr || '');
      if (!g[k]) { g[k] = { nm: nm, qty: 0, g: 0, e: e, ml: 0 }; order.push(k); } g[k].qty += e.qty || 1; g[k].g += e.g || 0; g[k].ml += it.ml; });
    return order.map(function (k) { var o = g[k], pt = o.e.unit && o.e.unit !== 'g100' && String(o.e.unit).indexOf('v:') !== 0 ? qtyStr(o.qty) + ' ' + unitName(o.e.unit) : amtG(o.g, o.e.fid ? foodById(o.e.fid) : null); return '<div class="sl-wlr"><span class="m">' + esc(o.nm) + ' <small>' + esc(pt) + '</small></span><b>' + fmt(o.ml) + ' ' + ML() + '</b></div>'; }).join('');
  }
  function ftSeen(set) { try { if (set) localStorage.setItem('kalki_ft_anim', '1'); return !!localStorage.getItem('kalki_ft_anim'); } catch (e) { return set; } }          // qurilma belgisi (hisob/zaxiraga yozilmaydi — bulutga keraksiz yozuv bo'lmasin)
  document.addEventListener('animationend', function (e) { var t = e.target; if (t && t.id === 'ftBtn') { ftSeen(true); t.classList.remove('shine'); } });
  function ftBtnHtml() {                             // v72: 54×54 kvadrat tugma (pastki qatorda, «Ovqat qo'shish» yonida): grafit, ichida mandarin 2×2 katak; ochilganda 45° burilib «×» ga aylanadi
    return '<button type="button" class="ft-btn" id="ftBtn" data-act="ftopen" aria-haspopup="dialog" aria-expanded="false" aria-label="' + esc(T('ftBtn')) + '"><svg class="ft-g" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2.5"/><rect x="13" y="3" width="8" height="8" rx="2.5"/><rect x="3" y="13" width="8" height="8" rx="2.5"/><rect x="13" y="13" width="8" height="8" rx="2.5"/></svg><svg class="ft-c" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  }

  /* v69 DIZAYN TIZIMI: BITTA ixcham sarlavha («Bugun · sana · Imkoniyatlar») — eski «Kalki.uz / KalkiFit» qatlami yo'q. Til tugmasi (faqat globus) — har ekran sarlavhasida; «Kalki.uz» havolasi — Profil pastida. */
  function hdLangHtml() {
    return '<div class="rz-langwrap"><button type="button" class="rz-lang sl-lang" id="rzLang" data-act="langmenu" aria-label="Til / Язык" aria-haspopup="true" aria-expanded="false" data-cyr="skip">' + ico('lang', '', 2) + '<span id="rzLangTxt" class="rz-sr" data-cyr="skip">' + (isCyr() ? 'ЎЗ' : lang.toUpperCase()) + '</span></button></div>';
  }
  function langMenuEl() {                            // v72: til tanlovi BITTA, ildizda (sarlavha/karta qatlamlaridan tashqarida) — har doim hamma narsa ustida
    var m = $('#rzLangMenu'); if (m) return m;
    m = document.createElement('div'); m.className = 'rz-langmenu'; m.id = 'rzLangMenu'; m.hidden = true; m.setAttribute('data-cyr', 'skip'); m.setAttribute('role', 'menu');
    m.innerHTML = '<button type="button" role="menuitem" data-act="lang" data-l="uz">UZ</button><button type="button" role="menuitem" data-act="lang" data-l="cyr">ЎЗ</button><button type="button" role="menuitem" data-act="lang" data-l="ru">RU</button>'; root.appendChild(m); return m;
  }
  function avHtml(close) { return '<button type="button" class="hd-av' + (close ? ' on' : '') + '" data-act="tab" data-v="' + (close ? 'today' : 'profile') + '" aria-label="' + esc(T(close ? 'close' : 'avT')) + '">' + ico(close ? 'x' : 'me', '', 2) + '</button>'; }          // v93: Profil — sarlavhaning o'ng tepasida avatar (pastki panelda emas); Profilda — yopish
  function pgHd(title, mode) { return '<div class="sl-hd2 sl-hd-s"><div class="t"><h2 class="rz-h sl-h1">' + esc(title) + '</h2></div><div class="r">' + hdLangHtml() + avHtml(mode === 'profile') + '</div></div>'; }
  /* v70: MA'LUMOT XAVFSIZLIGI — Bugun'da banner: (1) bulut 24 soatdan ko'p yuborilmagan / hal qilish kerak (sariq, sabab bilan); (2) akkauntsiz: 2+ kunlik yozuvdan keyin har 7 kunda yumshoq taklif */
  function bkBannerHtml() {
    var b = null; try { b = bk && bk.banner ? bk.banner() : null; } catch (e) { b = null; }
    if (b) return '<section class="sl-bkb" role="status"><b>' + esc(b.title) + '</b><p>' + esc(b.text) + '</p><button type="button" class="rz-btn sm" data-act="' + b.act + '">' + esc(b.btn) + '</button></section>';
    var g = guestCardOn(); if (!g) return '';
    return '<section class="sl-bkb sl-gc" role="note"><b>' + esc(T('gcT')) + '</b><p>' + esc(T('gcS')) + '</p><div class="gc-a"><button type="button" class="rz-btn sm primary" data-act="akk" data-akk="gc">' + esc(T('gcBtn')) + '</button><button type="button" class="sl-txtbtn" data-act="gcno">' + esc(T('gcNo')) + '</button></div></section>';
  }
  var gcAsked = false;
  function guestCardOn() {
    try { if (!akk || !st || !st.setup) return false; if (bk && bk.cloudOn && bk.cloudOn()) return false; } catch (e) { return false; }
    var n = Object.keys(st.days).filter(function (d) { var x = st.days[d]; return x && x.food && x.food.length; }).length; if (n < 2) return false;
    var last = 0; try { last = +localStorage.getItem('kalki_fit_gcard') || 0; } catch (e) {} if (Date.now() - last <= 7 * 86400000) return false;
    var g = akk.guestOk(); if (g === null) { if (!gcAsked) { gcAsked = true; setTimeout(function () { try { akk.load(false, function () { if (st && st.setup && !kit.sheetKind() && view === 'today') render(); }); } catch (e) {} }, 2500); } return false; }          // akkaunt holati hali noma'lum: ilova ochilgach 2,5 s o'tib BIR marta so'raladi
    return g;
  }
  /* ---------- A «Dasturxon»: tezkor kartalar va piyola hodisalari ---------- */
  function kpQaHtml(t, over, n) {          // «Nima yesam ekan?» (birinchi, to'q) · «Buni yesam-chi?» — Imkoniyatlardagi o'sha funksiyalar, 1 bosishda
    var kfl = featList(), has = function (k) { return kfl.some(function (z) { return z.k === k; }); }; if (!KP) return '';
    var b = function (k, ic, sub, pri) { return '<button type="button" class="kp-qb' + (pri ? ' pri' : '') + '" data-act="feat" data-fk="' + k + '"><span class="ic" aria-hidden="true">' + ico(ic) + '</span>' + ico('chev', 'go') + '<b>' + esc(T('ft_' + k)) + '</b><small>' + esc(sub) + '</small></button>'; };
    var h = (has('yeymiz') ? b('yeymiz', 'zfork', !over && n > 0 ? T('kpQaLeft', { n: fmt(n).replace(/ /g, '\u00a0') }) : T('ft_yeymizH'), true) : '') + (has('yesam') ? b('yesam', 'qmark', T('kpQaYesam'), !has('yeymiz')) : '');
    return h ? '<div class="kp-qa">' + h + '</div>' : '';
  }
  function kpFx(t, x, tot, limit, n, over, prev) {          // piyola: kuniga birinchi ochilish — to'liq quyilish; keyin qisqa; kun almashsa — sath oqadi; ovqat qo'shilsa — uchib tushadi
    if (!KP || !$('#kcalBtn')) return; KP.setReduce(reduce);
    var cnt = (x.food || []).length, ratio = tot.kcal / Math.max(1, limit), mode = 'same', key = t + '|' + n + '|' + over, dir = 1, steam = !over && cnt > 0 && n <= limit * 0.03, o0 = kpSt;
    if (!prev || o0.d == null) { var td = todayStr(), seen = null; try { seen = localStorage.getItem('kalki_piyola_kun'); localStorage.setItem('kalki_piyola_kun', td); } catch (e) {} mode = seen === td ? 'short' : 'full'; }
    else if (o0.d !== t) { mode = 'flow'; dir = n < (prev.ov === over ? prev.n : 0) ? -1 : 1; }
    else if (cnt > o0.n && o0.n >= 0) mode = 'add';
    else if (o0.key === key) mode = 'keep';
    if (prev && prev.ov === over) dir = n < prev.n ? -1 : 1;
    kpSt = { d: t, n: cnt, key: key };
    var pre = ygOn() && over ? '+' : '', o = { ratio: ratio, s: fmt(n), pre: pre, mode: mode === 'keep' ? 'same' : mode, dir: dir, steam: steam };
    if (mode === 'add') {
      var e = x.food[x.food.length - 1], img = e ? tileHtml(e.fid || iconFid(e), e.vr, mlName(e), 48, false, e.ikat) : '';
      o.mode = 'same'; KP.show({ ratio: prev ? Math.min(1.2, Math.max(0, prev.r)) : ratio, s: $('#kOdo') ? ($('#kOdo').getAttribute('data-s') || fmt(n)) : fmt(n), pre: pre, mode: 'instant', steam: false });
      var go = function () { KP.show({ ratio: ratio, s: fmt(n), pre: pre, mode: 'add', dir: dir, steam: steam }); KP.talk(); try { if (navigator.vibrate) navigator.vibrate(12); } catch (e2) {} };
      if (kit.sheetKind()) go(); else setTimeout(function () { if (kit.sheetKind()) { go(); return; } KP.fly(img, null, go); }, 60);          // oyna ochiq ([+] bir bosishda) — uchmaydi, sath darhol ko'tariladi
    } else KP.show(o);
    KP.blink();
  }
  function renderToday() {
    if (!prefs().suvFrom) { prefs().suvFrom = todayStr(); save(); }          // yangi qoida bugundan; eski kunlar o'zgarmaydi
    loadSuv(); suvResolve();
    var t0 = todayStr(); if (selDay && !(selDay < t0)) selDay = null; var t = selDay || t0, isPast = t !== t0, pr = st.profile, pl = planNow(), x = S.dayOf(st, t) || { food: [], water: 0, steps: 0 }, tot = S.sumEntries(x.food), h0 = num(pr.height), w0 = S.currentWeight(st), wi = wInfo(t);          // v93: tanlangan kun (o'tgan) — sahifa o'zgarmaydi, shu yerning o'zida
    var bal = S.dayBalance(st, t, tot.kcal), limit = bal.limit, ratio = Math.min(1, tot.kcal / Math.max(1, limit)), over = bal.remaining < 0, info = S.dayStatus(st, t, t0);
    var glasses = pl.water.glasses, wmax = S.waterGoalMl(glasses), note = info.complete ? T('stFull') + ' · ' + stLabel(info, t, t) : T('cNote');
    var prev = heroPrev, sqNew = !prev || enterNext, n = over ? -bal.remaining : bal.remaining, ty = tyOf(over ? 1 : ratio), now0 = performance.now(), swK = n + '|' + ty;
    if (swK !== swayKey) { swayKey = swK; swayT0 = now0; }          // v57: raqam/daraja o'zgardi — to'lqin yangidan jonlanadi
    var swEl = (now0 - swayT0) / 1000, cont = !!(heroAnim && !reduce && now0 - heroAnim.t0 < heroAnim.dur && heroAnim.to === n && heroAnim.ty === ty);
    var fromTy = cont ? heroAnim.fromTy : (prev ? prev.ty : 196), fromR = cont ? heroAnim.fromR : (prev ? prev.r : 0), upd = cont ? heroAnim.upd : (!!prev && prev.ty !== ty), el0 = cont ? (now0 - heroAnim.t0) / 1000 : 0, startN = prev && !!prev.ov === over ? prev.n : 0, curN = startN, durN = prev ? (startN !== n ? 650 : 0) : 900; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */          // v123: oldingi qiymat boshqa ishorada (ortiqcha ↔ qoldi) bo'lsa — 0 dan sanaladi (manfiydan emas)
    if (cont) { var kk = Math.min(1, (now0 - heroAnim.t0) / heroAnim.dur); curN = Math.round(heroAnim.from + (heroAnim.to - heroAnim.from) * (1 - Math.pow(1 - kk, 3))); durN = heroAnim.dur - (now0 - heroAnim.t0); startN = heroAnim.from; }
    var pct = Math.round(ratio * 100), wd = (WDN[lang === 'ru' ? 'ru' : 'uz'] || WDN.uz)[S.weekdayIdx(t)], sk = S.streak(st, t);
    fcVis = isPast ? false : fcShow(t);          // v75: birinchi ovqat kartasi ko'rinadimi (halqa ixchamlashadi, hafta chizig'i yashirinadi — karta ekranda to'liq ko'rinsin)
    var h = !isPast && inst.isTop() ? inst.cardHtml() : '';
    h += '<div class="sl-hd2"><div class="t"><h2 class="rz-h sl-h1" id="todayHd">' + esc(isPast ? kit.dLabel(t) : T('navToday')) + '</h2><span class="d">' + esc(isPast ? wd : wd + ', ' + kit.dLabel(t)) + '</span></div><div class="r">' + hdLangHtml() + avHtml(false) + '</div></div>';          // v123: til tugmasi hamma bo'lim sarlavhasida bir xil (Bugun'da ham). v69: Bugun sarlavhasida til tugmasi yo'q (joy tor; til — Tarix/Profil sarlavhasi va Profil → Sozlamalar)          // har ekranda sarlavha bir joyda (rz-h)
    h += isPast ? '' : bkBannerHtml();
    h += fcVis ? '' : weekStripHtml(t0);
    h += '<section class="sl-big' + (over ? ' ovr' : '') + (fcVis ? ' fc-on' : '') + '"><div class="kc-vw"><button type="button" class="sl-vessel" id="kcalBtn" data-act="xkcal" aria-label="' + esc(!x.food.length ? T('vAriaE', { k: fmt(n) }) : (over ? T('vAriaO', { k: fmt(n) }) : T('vAria', { p: pct, k: fmt(n) }))) + '">' + (KP ? KP.cupHtml({ n: n, s: fmt(n), a: !x.food.length ? T('rgGoal') : (over ? T('rgOverA') : T('rgRest')), b: (ygOn() && over ? '+' : '') + fmt(curN), pre: ygOn() && over ? '+' : '', c: over ? T('rgOverC') : T('kcal') }) : vesselSvg({ ratio: ratio, fromR: fromR, ty: ty, fromTy: fromTy, upd: upd, begin: el0, swEl: swEl, n: n, a: !x.food.length ? T('rgGoal') : (over ? T('rgOverA') : T('rgRest')), b: (ygOn() && over ? '+' : '') + fmt(curN), pre: ygOn() && over ? '+' : '', spill: ygSpill(over, isPast, t), c: over ? [T('rgOverC')] : [T('kcal')] })) + '</button></div><button type="button" class="kc-i" id="kcalI" data-act="xkcal" aria-label="' + esc(T('kcInfoA')) + '"><span aria-hidden="true">i</span></button>' + (over ? '<p class="sl-over rz-sr" id="kOver">' + esc(T('cOver', { x: fmt(n) })) + '</p>' : '') +
      kcChipsHtml(tot.kcal, t) + taxChipHtml() + bjuHtml(tot, pl, t) + '</section>';          // v123: «Ovqat sifati N/100» — halqa burchagida emas (320–375 px da sig'masdi): BJU kartasining kletchatka qatorida (bosh ekran uzaymaydi)
    if (!isPast) mslEval(t); h += fcVis || isPast ? '' : kpQaHtml(t, over, n); var advH = isPast ? daySumHtml(t, x, tot, pl, info) : advCardHtml(t);
    h += fcVis ? fcHtml() : ('<div class="cs" id="cardSlot">' + advH + '</div>' + (isPast ? '' : bdCardHtml('today')));          // A: tezkor kartalar halqadan keyin, maslahatchi ulardan keyin
    h += fcVis ? '' : slotHtml(t, x);          // A: bir qatorli bildirishnoma — maslahatchidan keyin (ovqatlar ro'yxatidan oldin)          // v93: halqadan keyin DOIM «Maslahat» kartasi; v75: birinchi ovqat kartasi (halqa ostida); ko'rinib tursa kontekst chiplar/karta o'rniga ALMASHADI          // v70: halqa + BJU — bitta ixcham blok          // v68: halqa ostida «kiritilgan ovqatlar bo'yicha»; «Keyinroq» — «Vaqtinchalik hisob»
    var stp = S.stepsStats(st, x.steps), rs = routeShort(stp.km), wiInfo = S.weightInfo(st, t);
    qaDetect(); var dpT = S.dayPlan(st, t);          // v68 TARTIB (birinchi kun ishonchi): halqa → BJU → bugungi ovqatlar → qadam/mashg'ulot (ma'lumot yo'q — ixcham bitta qator) → qolganlar (bitta karta, suv)
    // v70: BJU halqa kartasi ichida (yuqorida)          // v50: 3 ustunli BJU (oqsil birinchi, ko'k) + pastda bitta qator oqsil maslahati — suv/qadamdan keyin, ovqatlar ro'yxatidan oldin
    h += '<div class="sl-sec2 sl-sec2k"><h3>' + esc(isPast ? T('dsMeals') : T('tdMeals')) + '</h3><span class="sl-secv" id="mealTot"><b>' + fmt(tot.kcal) + '</b> / ' + fmt(dpT.limit) + ' ' + esc(T('kcal')) + '</span></div>' + (x.food.length || fcVis ? '' : '<div class="rz-empty sl-tdempty"><p>' + esc(isPast ? T('dsEmpty') : T('tdEmpty')) + '</p></div>') + mealsHtml(t) + (isPast ? '' : dayEndHtml(t, x));
    if (isPast) { setMain(h); root.classList.toggle('fc-card', false); animNum(curN, n, durN); sqFx(sqNew, t); fbFx(sqNew, t); mkAnim(); heroFx(prev, { n: n, ty: ty, r: ratio }); kpFx(t, x, tot, limit, n, over, prev); heroPrev = { n: n, ty: ty, r: ratio, ov: over }; dayPost(); return; }          // o'tgan kun: qadam/mashq/suv kartalari va bugungi kartalar yo'q (xulosada)
    h += fcVis ? '' : kxCardHtml(t);          // «Kun yakuni» kartasi (bo'lsa) — ovqatlardan keyin, harakatdan oldin
    h += '<h3 class="sl-grp kp-grp">' + esc(T('kpMove')) + '</h3>' + (stepCard() ? qaLostCardHtml() : '') + '<div class="sl-duo sl-act">' + (stepCard() ? stepCardHtml(x) : stepWebHtml(x, dpT)) + exCardHtml(x, dpT) + '</div>';          // v72: bo'sh holatda ham to'liq kartalar
    h += '<div class="sl-duo one"><section class="sl-card sl-w" id="wCard"><button type="button" class="sl-wb" data-act="wopen" aria-label="' + esc(T('wT')) + '"><span class="l">' + ico('drop') + esc(T('wT')) + '</span><span class="v" id="wTxt"><b>' + fmt(wi.ml) + '</b><small> / ' + fmt(wmax) + ' ' + ML() + '</small></span>' + (wi.drink > 0 ? '<span class="sl-wsplit" id="wSplit">' + esc(T('wSplit', { w: fmt(wi.manual), d: fmt(wi.drink) })) + '</span>' : '') + '</button><button type="button" class="sl-pill" data-act="wadd" aria-label="+250 ' + ML() + '">' + esc(T('wAdd2')) + '</button>' + ('<span class="sl-wbar" id="wBar" aria-hidden="true"><i style="width:' + Math.round(Math.min(1, wi.ml / Math.max(1, wmax)) * 100) + '%"></i></span>') + '</section>' +          // vebda (qadam kartasi yo'q) — ixcham bitta qator: ikonka · Suv · N / M ml · +250 ml, ostida ingichka progress
      '</div>';          // v55: suv — alohida ixcham qator (qadam va mashg'ulot yuqorida, ikki kichik karta)

    setMain(h); root.classList.toggle('fc-card', !!fcVis); fcAfter(t, x, n); markSeen(); fishSwim(t); lpTipOnce(x); jokeShow(); inlineChipMount(); setTimeout(function () { chipTry(0); }, 1800);
    goalFx(x, tot, limit); if (ygCross(prev, over, n)) { durN = 0; } else animNum(curN, n, durN); if (ygOn()) { bdFx(); setTimeout(ytCheck, reduce ? 300 : 1600); } sqFx(sqNew, t); fbFx(sqNew, t); heroFx(prev, { n: n, ty: ty, r: ratio }); kpFx(t, x, tot, limit, n, over, prev); dayPost(); statsAnim(tot.kcal, limit, !prev); mkAnim(); mslFx(); lolaFx(); kxFx(); kxAuto(); if (!cont) heroAnim = (!reduce && durN > 0) || (!reduce && fromTy !== ty) ? { t0: now0, dur: prev ? 650 : 900, from: startN, to: n, fromTy: fromTy, fromR: fromR, ty: ty, upd: upd } : null; heroPrev = { n: n, ty: ty, r: ratio, ov: over };
    if (G && !jokeBoot) { jokeBoot = true; loadHazil(); loadMasofa(); if (appDays() >= 3) loadPush(function () { pushSync(); if ((view === 'today' || view === 'profile') && !kit.sheetKind()) render(); }); loadDb(function () { if (view === 'today' && !kit.sheetKind()) render(); }); }
  }

  /* ---------- KUNDALIK ---------- */
  function diaryHtml() {
    var t = todayStr(), d = foodDay || t, x = S.dayOf(st, d), tot = S.sumEntries(x ? x.food : []), pl = planNow();
    var lab = d === t ? T('today') : (d === Dt.addDays(t, -1) ? T('yesterday') : kit.dLabel(d));
    var h = '<section class="rz-card"><div class="rz-monthnav"><button type="button" data-act="dprev" aria-label="‹">' + ico('back') + '</button><b>' + esc(lab) + '</b><button type="button" data-act="dnext" aria-label="›"' + (d >= t ? ' disabled' : '') + '>' + ico('chev') + '</button></div><div class="sl-daysum"><b>' + fmt(tot.kcal) + '</b><small> / ' + fmt(pl.target) + ' ' + T('kcal') + '</small></div>' + dayChip(d) + '</section>';
    // v58: Tarix'da balans («sarf») qatori yo'q (Bugun soddalashdi)
    if (d === t) return h + '<section class="rz-card sl-todaylink">' + moreRow('data-act="tab" data-v="today"', 'today', 'tdLinkT', 'tdLinkH') + '</section>' + calHtml();          // v123: bugungi ovqatlar Tahlil'da takrorlanmaydi — Bugun'ga havola (kunlar orasida yurish qoladi)
    return h + mealsHtml(d) + exListHtml(d) + calHtml();          // v55: shu kungi mashg'ulotlar (tahrirlash, surib o'chirish)
  }

  /* ---------- NATIJALAR ---------- */
  function rowBtn(act, ic, t1, t2) { return '<button type="button" class="rz-row" data-act="' + act + '">' + catIcon(ic) + '<span class="m"><b>' + esc(t1) + '</b>' + (t2 ? '<span>' + esc(t2) + '</span>' : '') + '</span>' + ico('chev', 'r') + '</button>'; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  function histResultsHtml() {
    loadMasofa(); var h = weightCardHtml();
    h += orbHtml() + (QA ? stepsHtml() : '') + '<section class="rz-card"><button type="button" class="rz-row" data-act="share"><span class="sl-ci">' + ico('share') + '</span><span class="m"><b>' + esc(T('meShare')) + '</b><span>' + esc(T('shH')) + '</span></span>' + ico('chev', 'r') + '</button></section>';
    return h;
  }
  function resultsAfter() {
    stepsAnim();
    var p = $('.sl-wchart .avg'); if (p && !reduce && !p.__a) { p.__a = 1; p.style.strokeDashoffset = '1'; requestAnimationFrame(function () { requestAnimationFrame(function () { p.style.strokeDashoffset = '0'; }); }); }
  }
  /* ---------- «Vazn trendi» + «Nega sekin ozyapman?» (assets/kalkifit-plato.js; maket ~/plato-maket.html). AI yo'q — hisob qurilmada, foydalanuvchining o'z yozuvlaridan ---------- */
  var PL = window.KalkiPlato || null, PL_ID = 7003, PL_PER = { p28: 28, p91: 91, all: 0 };
  function plPrefs() { var p = prefs(); if (!p.plato || typeof p.plato !== 'object') p.plato = {}; return p.plato; }          // yozish uchun (yaratadi)
  function plGet() { var p = prefs().plato; return p && typeof p === 'object' ? p : {}; }          // faqat o'qish — holatni o'zgartirmaydi
  function plSign(x, d) { return (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(d == null ? 1 : d).replace('.', ','); }          // «−2,0 kg» — doim belgilangan kasr
  function kg1(x) { return (Math.round(x * 10) / 10).toFixed(1).replace('.', ','); }          // «84,0» — trend vazni doim bitta kasr bilan
  function plAn() { return PL ? PL.analyze({ st: st, S: S, today: todayStr() }) : null; }
  function wTrendChart(sm) {
    var ser = sm.sub, all = sm.ser; if (ser.length < 2) return '';
    var W = 340, H = 150, pl = 10, pr = 10, pt = 14, pb = 22, d0 = ser[0].d, span = Math.max(1, Dt.daysBetween(d0, ser[ser.length - 1].d));
    var vs = ser.map(function (s) { return s.kg; }).concat(ser.map(function (s) { return s.t; })), mn = Math.min.apply(null, vs) - 0.4, mx = Math.max.apply(null, vs) + 0.4;
    var X = function (d) { return pl + (W - pl - pr) * Dt.daysBetween(d0, d) / span; }, Y = function (v) { return pt + (H - pt - pb) * (mx - v) / (mx - mn); };
    var line = ser.map(function (s, i) { return (i ? 'L' : 'M') + X(s.d).toFixed(1) + ' ' + Y(s.t).toFixed(1); }).join(' '), wa = sm.water, band = '';
    if (wa && wa.to >= d0 && !(prefs().plato && prefs().plato.water)) { var x1 = Math.max(0, X(wa.from < d0 ? d0 : wa.from) - 6), x2 = Math.min(W, X(wa.to) + 6); band = '<rect class="wb" x="' + x1.toFixed(1) + '" y="0" width="' + (x2 - x1).toFixed(1) + '" height="' + H + '"/><text class="wt" x="' + (x1 + 6).toFixed(1) + '" y="' + (H - 7) + '">' + esc(T('plWaterL')) + '</text>'; }
    var grid = [0.15, 0.5, 0.85].map(function (f) { var y = (pt + (H - pt - pb) * f).toFixed(1); return '<line x1="0" y1="' + y + '" x2="' + W + '" y2="' + y + '"/>'; }).join('');
    return '<svg class="sl-wchart pl-ch" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(T('plTrendT') + ': ' + dec(sm.kg, 1) + ' ' + KG()) + '">' + band + '<g class="gr">' + grid + '</g>' + ser.map(function (s) { return '<circle class="dot" cx="' + X(s.d).toFixed(1) + '" cy="' + Y(s.kg).toFixed(1) + '" r="3.5"/>'; }).join('') + (sm.span >= 6 ? '<path class="avg" d="' + line + '" pathLength="1"/>' : '') + '</svg>' + (all.length ? '' : '');
  }
  function weightCardHtml() {
    var cur = S.currentWeight(st), wi = S.weightInfo(st, todayStr()), gp = S.goalProgress(st), pk = plGet().per || 'p28', sm = PL && st.weights.length ? PL.summary(st.weights, todayStr(), PL_PER[pk], Dt) : null;
    var wjoke = G && prefs().jokes !== false ? G.weightLine(jokeCtx(false)) : null; if (wjoke) saveQuiet();
    var tr = !!(sm && sm.ser.length >= 2 && Dt.daysBetween(sm.ser[0].d, sm.ser[sm.ser.length - 1].d) >= 6), lose = PL && PL.isLose(st), good = sm && (lose ? sm.change < 0 : (st.profile.goal === 'gain' ? sm.change > 0 : Math.abs(sm.change) < 0.5));
    var per = st.weights.length > 1 ? '<div class="pl-per" role="group" aria-label="' + esc(T('plTrendT')) + '">' + ['p28', 'p91', 'all'].map(function (k) { return '<button type="button" class="pl-pc' + (k === pk ? ' on' : '') + '" data-act="wper" data-k="' + k + '" aria-pressed="' + (k === pk) + '">' + esc(T(k === 'p28' ? 'plP28' : k === 'p91' ? 'plP91' : 'plPAll')) + '</button>'; }).join('') + '</div>' : '';
    var h = '<section class="rz-card sl-weight pl-w"><div class="sl-wh"><b>' + ico('scale') + esc(tr ? T('plTrendT') : T('meW')) + '</b><button type="button" class="sl-wv" data-act="xweight">?</button></div>' + per;
    if (!st.weights.length) h += '<div class="rz-mut">' + esc(T('meNoW')) + '</div>';
    else if (tr) h += '<div class="sl-wbig"><b>' + kg1(sm.kg) + '</b><small> ' + KG() + ' · ' + esc(T('plTrend')) + '</small></div><div class="pl-chg' + (good ? ' ok' : '') + '" id="wLbl">' + esc(sm.perWeek != null ? T('plChg', { c: plSign(sm.change), w: plSign(sm.perWeek, 2) }) : T('plChg0', { c: plSign(sm.change) })) + '</div>';
    else h += '<div class="sl-wbig"><b>' + (cur > 0 ? dec(cur, 1) : '—') + '</b>' + (cur > 0 ? '<small> ' + KG() + '</small>' : '') + '</div><div class="rz-mut" id="wLbl">' + esc(weightLabel(wi)) + '</div>';
    if (wjoke) h += '<p class="rz-p sl-fact">' + esc(wjoke.text) + '</p>';
    if (sm) { h += wTrendChart(sm); if (sm.sub.length >= 2) h += '<div class="pl-lg" aria-hidden="true"><span><i class="d"></i>' + esc(T('plDots')) + '</span>' + (tr && sm.span >= 6 ? '<span><i class="t"></i>' + esc(T('plLine')) + '</span>' : '') + '</div>'; }
    if (sm && sm.water && !plGet().water) h += '<div class="pl-note bl" id="plWater">' + ico('drop', 'pl-ni') + '<span>' + esc(T('plWater')) + '</span><button type="button" class="rz-x pl-nx" data-act="plwater" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div>';
    else if (st.weights.length && PL && PL.fewWeighs(st.weights, todayStr(), Dt) && st.weights.length < 12) h += '<p class="rz-mut sm pl-tip">' + esc(T('plWeigh')) + '</p>';
    if (gp) h += '<div class="sl-gp"><div class="rz-bar thin" aria-hidden="true"><i style="transform:scaleX(' + gp.share + ')"></i></div><span>' + esc(gp.left > 0 ? T('meProg', { x: dec(gp.left, 1) }) : '✓') + '</span></div>';
    return h + '<button type="button" class="rz-btn primary full" data-act="addweight">' + esc(T('meAddW')) + '</button></section>' + platoCtaHtml();
  }
  function plCtaSub(a) {
    if (a.state === 'need') { var n = a.need; return n.weights ? T('plNeedW', { n: n.weights }) : n.food && n.food >= n.days ? T('plNeedF', { n: n.food }) : n.days ? T('plNeedD', { n: n.days }) : T('plNeedS', { n: n.span }); }
    if (a.state === 'fast') return T('plCtaFast'); if (a.state === 'fine') return T('plCtaOk');
    return a.reasons.length === 1 ? T('plCta1') : T('plCtaN', { n: a.reasons.length });
  }
  function platoCtaHtml() {
    var a = plAn(); if (!a || !a.show || (a.state === 'need' && view === 'history')) return '';          // v123: Tahlil'da ma'lumoti yetmagan karta yashiriladi (keyingi qadam — tepadagi bitta progressda)
    return '<button type="button" class="pl-cta' + (a.state === 'need' ? ' need' : '') + '" id="plCta" data-act="plato"><span class="ic" aria-hidden="true">?</span><span class="m"><b>' + esc(T('plQ')) + '</b><span>' + esc(plCtaSub(a)) + '</span></span>' + ico('chev', 'r') + '</button>';
  }
  function plReasonHtml(r, i) {
    var t, p, k, c = ['ac', 'ye', 'bl'][i] || 'bl';
    if (r.k === 'qadam') { t = T('plR_qadam'); p = T('plR_qadamP', { a: fmt(r.a), b: fmt(r.b) }); k = T('plKd', { k: fmt(r.kcal) }); }
    else if (r.k === 'yozilmagan') { t = r.m ? T('plR_yoz_' + r.m, { n: r.n }) : T('plR_yozLow', { n: r.low }); p = (r.m ? T('plR_yozP') + (r.low >= 3 ? T('plR_yozX', { n: r.low }) : '') : T('plR_yozPLow')); k = T('plDays', { n: r.m ? r.n : r.low, of: r.of }) + ' · ' + T('plKd', { k: fmt(r.kcal) }); }
    else if (r.k === 'mashq') { t = T('plR_mashq'); p = T('plR_mashqP', { d: fmt(r.diff), c: fmt(r.cred) }); k = T('plKd', { k: fmt(r.kcal) }); }
    else if (r.k === 'damolish') { t = T('plR_damolish'); p = T('plR_damolishP', { d: fmt(r.diff) }); k = T('plKd', { k: fmt(r.kcal) }); }
    else if (r.k === 'oqsil') { t = T('plR_oqsil', { g: r.g }); p = T('plR_oqsilP', { n: r.need }); k = T('plGr', { g: r.g, n: r.need }); }
    else if (r.k === 'porsiya') { t = T('plR_porsiya'); p = T('plR_porsiyaP'); k = T('plKd', { k: fmt(r.kcal) }); }
    else { t = T('plR_defitsit'); p = r.floor ? T('plR_defitsitF', { k: fmt(r.minK) }) : T('plR_defitsitP', { d: fmt(r.def) }); k = T('plR_defK', { d: fmt(r.def) }); }
    return '<div class="pl-cs" data-r="' + r.k + '"><span class="n c-' + c + '">' + (i + 1) + '</span><div><b>' + esc(t) + '</b><p>' + esc(p) + '</p><span class="k c-' + c + '">' + esc(k) + '</span></div></div>';
  }
  function plWeek() { return PL.weekKey(todayStr(), S); }
  function plChecks() { var pp = plGet(); return pp.wk === plWeek() && pp.c ? pp.c : {}; }          // o'qish: shu hafta belgilari
  function plCheckSet(k) { var pp = plPrefs(); if (pp.wk !== plWeek()) { pp.wk = plWeek(); pp.c = {}; } pp.c = pp.c || {}; pp.c[k] = !pp.c[k]; return pp.c[k]; }
  function platoHtml(a) {
    var h = shHead(T('plQ')), n = a.period ? a.period.days : PL.WIN;
    if (a.state === 'need') {
      var nd = a.need, L = []; if (nd.days) L.push(T('plNeedD', { n: nd.days })); if (nd.weights) L.push(T('plNeedW', { n: nd.weights })); else if (nd.span) L.push(T('plNeedS', { n: nd.span })); if (nd.food) L.push(T('plNeedF', { n: nd.food }));
      return h + '<p class="rz-p">' + esc(T('plNeedT')) + '</p><div class="pl-tr">' + L.map(function (x) { return '<div class="pl-ti">' + ico('cal2', 'pl-ni') + '<span>' + esc(x) + '</span></div>'; }).join('') + '</div><p class="rz-mut sm pl-ft">' + esc(T('plNeedH')) + '</p>' + plFoot() + okBtn();
    }
    h += '<p class="rz-mut pl-sub">' + esc(T('plSub', { n: n })) + '</p>';
    if (a.state === 'fast') return h + '<div class="pl-note ye">' + ico('scale', 'pl-ni') + '<span><b>' + esc(T('plFastT')) + '.</b> ' + esc(a.kind === 'low' ? T('plLow', { k: fmt(a.avgK) }) : T('plFast', { w: dec(a.rate, 1) })) + '</span></div><p class="rz-p sm">' + esc(T('plFastH')) + '</p><div class="rz-actions"><button type="button" class="rz-btn primary" data-act="plgoal">' + esc(T('plFastB')) + '</button></div>' + plFoot();
    var e = Math.abs(Math.min(0, a.expected)), r = Math.abs(Math.min(0, a.actual)), mx = Math.max(e, r, 0.1);
    h += '<div class="pl-cmp"><div><span class="rz-mut">' + esc(T('plExp')) + '</span><b>' + plSign(a.expected) + ' ' + KG() + '</b><div class="pl-bar"><i style="transform:scaleX(' + (e / mx).toFixed(3) + ')"></i></div></div><div><span class="rz-mut">' + esc(T('plAct')) + '</span><b class="ok">' + plSign(a.actual) + ' ' + KG() + '</b><div class="pl-bar ok"><i style="transform:scaleX(' + (r / mx).toFixed(3) + ')"></i></div></div></div>';
    if (a.state === 'fine') return h + '<div class="pl-note gr">' + ico('check', 'pl-ni') + '<span><b>' + esc(T('plOkT')) + '.</b> ' + esc(T('plOk')) + (a.perWeek != null ? ' ' + esc(T('plOkW', { w: plSign(a.perWeek, 2) })) : '') + '</span></div>' + plTriesHtml(a) + plFoot();
    h += '<div class="pl-note ye">' + ico('scale', 'pl-ni') + '<span>' + esc(a.gapKcal >= 50 ? T('plGap', { kg: dec(a.gapKg, 1), k: fmt(a.gapKcal) }) : T('plGap0')) + '</span></div>';
    h += '<h3 class="pl-lbl">' + esc(T('plRs')) + '</h3>' + a.reasons.map(plReasonHtml).join('');
    return h + plTriesHtml(a) + plFoot();
  }
  function plTriesHtml(a) {
    var c = plChecks(), on = !!plGet().rem;
    return '<h3 class="pl-lbl">' + esc(T('plTry')) + '</h3><div class="pl-tr">' + a.tries.map(function (k) { var v = !!c[k]; return '<button type="button" class="pl-ti' + (v ? ' on' : '') + '" data-act="pltry" data-k="' + k + '" role="checkbox" aria-checked="' + v + '"><span class="cb" aria-hidden="true">' + (v ? ico('check', '', 2.6) : '') + '</span><span>' + esc(T('plT_' + k)) + '</span></button>'; }).join('') + '</div>' +
      '<button type="button" class="rz-btn ' + (on ? 'ghost' : 'primary') + ' full pl-rem" data-act="plrem" aria-pressed="' + on + '">' + esc(on ? T('plRemOff') : T('plRem')) + '</button>';
  }
  function plFoot() {
    var o = !!(pv && pv.src);
    return '<p class="pl-ft">' + esc(T('plFoot')) + '</p><button type="button" class="pl-srcb" data-act="plsrc" aria-expanded="' + o + '">' + esc(T('plSrc')) + ' ' + ico('chev', o ? 'up' : 'dn') + '</button>' + (o ? '<ol class="pl-src">' + PL.SRC.map(function (k) { return '<li>' + esc(T(k)) + '</li>'; }).join('') + '</ol>' : '');
  }
  var pv = null, plA = null;
  function openPlato() {
    if (!PL) return; plA = plAn(); if (!plA || !plA.show) return; pv = { src: false };
    stEv('plato_ochildi', plA.state); if (plA.state === 'slow') plA.reasons.forEach(function (r) { stEv('plato_sabab', r.k); }); else if (plA.state === 'fast') stEv('plato_sabab', plA.kind); else if (plA.state === 'fine') stEv('plato_sabab', 'joyida');
    if (ftOpenNow()) closeFeats(true);
    openSheet('plato', platoHtml(plA));
  }
  function plRefresh() { if (kit.sheetKind() !== 'plato' || !plA) return; var sh = $('#rzSheet'), sc = sh.scrollTop; setSheet(platoHtml(plA)); sh.scrollTop = sc; }
  function plRemTxt() { var a = plA || plAn(); if (!a || !a.tries) return ''; var c = plChecks(), k = a.tries.filter(function (x) { return !c[x]; })[0]; return k ? T('plT_' + k) : ''; }
  function plResched() {
    if (!NAT || NS.perm !== 'granted') return; var pp = plGet(); if (!pp.rem) { NAT.notif.disable(PL_ID); return; }
    var x = plRemTxt(); if (!x) { NAT.notif.disable(PL_ID); return; }
    NAT.notif.schedule({ id: PL_ID, day: (S.weekdayIdx(todayStr()) + 1) % 7, hour: 12, title: 'KalkiFit', body: natTr(T('plRemToast', { x: x })), url: (lang === 'ru' ? '/ru/kalkifit' : '/kalkifit') + '?plato=1' }).catch(function () {});
  }
  function plBootRem() {                                // «Eslatib turilsin» (bildirishnoma bo'lmasa): ilova ochilganda kuniga bir marta — hali belgilanmagan birinchi ish
    if (!PL || !st.setup) return; var pp = plGet(); if (!pp.rem || pp.remD === todayStr() || !PL.isLose(st)) return; pp = plPrefs(); var x = plRemTxt(); if (!x) return;
    pp.remD = todayStr(); save(); setTimeout(function () { if (!kit.sheetKind()) toast(T('plRemToast', { x: x }), null, false, 6000); }, 1800);
  }
  function plHk() {                                    // «Haftangiz» ichida BIR MARTA: trend 14+ kun deyarli joyida yoki kutilganning yarmidan kam
    if (!PL || plGet().hk) return null; var a = plAn(); if (!a || !PL.stalled(a)) return null; return { t: T('plHk'), b: T('plHkB') };
  }
  /* ---------- TARIX (Kundalik + Natijalar birlashgan) ---------- */
  function secHead(k) { return '<div class="sl-sec2"><h3>' + esc(T(k)) + '</h3></div>'; }
  function cloudOn() { try { var o = JSON.parse(localStorage.getItem('kalki_zaxira_kalkifit') || 'null'); return !!(o && o.on); } catch (e) { return false; } }          // v68: bulut zaxirasi yoqilganmi (maxfiylik matni uchun)
  /* ================= v93: «Maslahat» doimiy kartasi, Maslahat va Yana bo'limlari ================= */
  /* ================= v96: kun almashish va ovqat qo'shish — YAGONA animatsiya qatlami (Web Animations; transform/opacity/stroke-dasharray; reduced-motion'da o'chadi) ================= */
  var FX = { dur: 450, ease: 'cubic-bezier(.22,1,.36,1)' }, fxPre = null;
  function canFx() { return !reduce && typeof Element !== 'undefined' && !!Element.prototype.animate; }
  function tweenNum(el, from, to, dur) { if (!el) return; var t0 = performance.now(); (function tick(t) { var k = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(from + (to - from) * e)); if (k < 1) requestAnimationFrame(tick); })(t0); }
  function ghostGone(g) { if (g && g.parentNode) g.parentNode.removeChild(g); }
  function dayPre() {          // render'dan OLDIN: eski sarlavha (ghost), kartalar o'rni balandligi, tasma belgisi
    var wk = $('#wkStrip'), cs = $('#cardSlot'); fxPre = { cs: cs ? cs.offsetHeight : null, pill: wk ? +wk.style.getPropertyValue('--i') || 0 : null };
    var hd = $('.sl-hd2'); if (canFx() && hd) { var r = hd.getBoundingClientRect(), g = hd.cloneNode(true); [].forEach.call(g.querySelectorAll('[id]'), function (e) { e.removeAttribute('id'); }); g.className += ' fx-ghost'; g.setAttribute('aria-hidden', 'true'); g.style.cssText = 'position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;margin:0;pointer-events:none;z-index:30'; root.appendChild(g); var a = g.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 200, easing: 'ease-out', fill: 'forwards' }); a.onfinish = function () { ghostGone(g); }; setTimeout(function () { ghostGone(g); }, 400); }
  }
  function dayPost() {          // render'dan KEYIN: yangi sarlavha kirib keladi, tanlov belgisi suriladi, karta joyi balandligi silliq o'zgaradi
    var pre = fxPre; fxPre = null; if (!pre || !canFx()) return; var E = FX.ease;
    var t = $('.sl-hd2 .t'); if (t) t.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 220, easing: E });
    var wk = $('#wkStrip'); if (pre.pill != null && wk && !wk.classList.contains('nopill')) { var pl = wk.querySelector('.wd-pill'), w = wk.clientWidth / 7, cur = +wk.style.getPropertyValue('--i') || 0; if (pl && cur !== pre.pill) pl.animate([{ transform: 'translateX(' + pre.pill * w + 'px)' }, { transform: 'translateX(' + cur * w + 'px)' }], { duration: 250, easing: E }); }
    var cs = $('#cardSlot'); if (cs) { var h1 = cs.offsetHeight; if (pre.cs != null && Math.abs(h1 - pre.cs) > 1) { cs.style.overflow = 'hidden'; var a = cs.animate([{ height: pre.cs + 'px' }, { height: h1 + 'px' }], { duration: 260, easing: E }); a.onfinish = a.oncancel = function () { cs.style.overflow = ''; }; } if (cs.firstElementChild) cs.firstElementChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }); }
  }
  function heroFx(prev, cur) {          // halqa yoyi, to'lqin sathi: eski qiymatdan yangisiga (≈450 ms, ease-out); raqam — animNum
    if (!canFx() || !prev) return; var D = FX.dur, E = FX.ease, L = 2 * Math.PI * 105; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    var arc = $('.sl-big .kv-arc'); if (arc && Math.abs(prev.r - cur.r) > 0.002) { arc.getAnimations().forEach(function (a) { a.cancel(); }); arc.animate([{ strokeDasharray: (L * prev.r).toFixed(1) + ' 700' }, { strokeDasharray: (L * cur.r).toFixed(1) + ' 700' }], { duration: D, easing: E }); }
    if (Math.abs(prev.ty - cur.ty) > 0.2) $$('.sl-big .kv-lv').forEach(function (g, i) { var o = i === 0 ? 7 : 0; g.getAnimations().forEach(function (a) { a.cancel(); }); g.animate([{ translate: '0 ' + (prev.ty - o) + 'px' }, { translate: '0 ' + (cur.ty - o) + 'px' }], { duration: D + 100, easing: E }); });
  }
  var gfN = null;          // oxirgi chizilgan bugungi ovqat soni (maqsadga yetganda kichik bayram)
  function goalFx(x, tot, limit) {
    var n = (x.food || []).length, was = gfN; gfN = n; if (reduce || was == null || n <= was || !(limit > 0)) return; var r = tot.kcal / limit, p = prefs(), t = todayStr(); if (r < 0.9 || r > 1.1 || p.gf === t) return; p.gf = t; save();
    var big = $('.sl-big'); if (!big) return; big.classList.add('gfx'); var c = document.createElement('div'); c.className = 'gf-conf'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>'; big.appendChild(c); setTimeout(function () { c.remove(); big.classList.remove('gfx'); }, 1500);
  }
  var selDay = null;          // Bugun'dagi kunlar tasmasida tanlangan kun (null — bugun); sahifa almashmaydi
  /* ---- v120: EKSTREMAL HOLATLAR — tarkib keskin buzilganda (assets/kalkifit-ekstremal.js + kalkifit-toifa.js; ostonalar va manbalar — docs/ekstremal.md) ----
     Bugun: maslahat kartasi o'rnida (eng muhim signal, ✕ — shu tur bugun qaytmaydi); kun tugamagan bo'lsa — faqat «hozircha yozilgani» haqida.
     Kun xulosasi: to'liq kun signallari (ko'pi bilan 2). Tahlil → Tarkib: «Eng ko'p kkal bergan toifalar» (7 kun). 3 kun ketma-ket — `_3` kalitlari (jiddiyroq ohang). */
  var XT = window.KalkiEkstremal || null, TFM = window.KalkiToifa || null;
  function xtFood(id) { if (!id) return null; fbLook(id); return fbIdx ? fbIdx[id] || null : foodById(id); }
  function xtIn(d, closed) {
    var x = S.dayOf(st, d) || { food: [] }, f = x.food || [], pl = planNow(), t = todayStr(), p = prefs();
    var items = f.map(function (e) { var f0 = e.fid ? xtFood(e.fid) : byNm(e.name), b = baseOf(f0) || f0; return XT.item(e, b && b.tf ? b : f0, entNm(e), S.fiberOf(e, fbLook)); });
    return { d: d, today: d === t, hour: new Date().getHours(), closed: !!closed || p.kxShow === d, lim: S.dayPlan(st, d).limit, gp: pl.macros.p, kg: S.currentWeight(st), fbGoal: fbGoal(), items: items };
  }
  function xtAn(t, closed) { if (!XT) return { list: [] }; var days = []; for (var i = 6; i >= 0; i--) days.push({ x: xtIn(Dt.addDays(t, -i), i === 0 && closed) }); var a = XT.tahlil(days), hasB = a.list.some(function (z) { return z.id === 'bosh'; }); if (hasB) { a.both = a.list.filter(function (z) { return z.id === 'oqsil'; })[0] || null; a.list = a.list.filter(function (z) { return z.id !== 'oqsil'; }).concat([]); } return a; }          // bo'sh kkal + oqsil — bitta xabar (ex_bosh_p)
  function xtP() { var p = prefs(), m = p.ex || (p.ex = {}), t = todayStr(); if (m.d !== t) { m.d = t; m.s = []; m.x = []; } return m; }
  function xtCats(top) { var L = lang === 'ru' ? 'ru' : 'uz', N = { uz: { shirinlik: 'shirinlik', snek: 'chips', shirin_ichimlik: 'shirin ichimlik', fastfud: 'fastfud', alkogol: 'alkogol' }, ru: { shirinlik: 'сладкое', snek: 'чипсы', shirin_ichimlik: 'сладкие напитки', fastfud: 'фастфуд', alkogol: 'алкоголь' } }[L]; return (top || []).map(function (k) { return N[k] || k; }).join(L === 'ru' ? ' и ' : ' va '); }
  function xtSay(key, d, sev) { if (!MS || !MS.say) return ''; var c = lolaCfg(), m = mslMode(); if (m === 'off') m = 'jiddiy'; return MS.say(key, d, { lang: lang, mode: m, g: c.g, ism: c.ism, ok: mslOk(), pick: function (k, n) { return lolaPick(k, n, 'ex' + todayStr()); } }); }
  function xtText(z, all) {          // → { t: sarlavha (aniq raqamlar), b: oqibat + bitta almashtirish (porsiya bilan) }
    var d = z.data, D0 = { kun: T(z.part ? 'exNow' : 'exToday'), k: fmt(d.k || 0), b: fmt(d.b || 0), cats: xtCats(d.top), p: fmt(d.p || 0), pg: fmt(d.pg || 0), g: fmt(d.g || 0), lim: fmt(d.lim || 0), n: d.n || 0, sh: d.sh || 0, fb: fmt(d.fb || 0), fg: fmt(d.fg || 0) };
    var pz = z.id === 'bosh' ? (all || []).filter(function (q) { return q.id === 'oqsil'; })[0] : null, key = 'ex_' + z.id + (pz ? '_p' : '') + ((z.seriya || 0) >= 3 && z.id !== 'yog' || z.id === 'yog' && z.sev > 1 ? '_3' : '');
    if (pz) { D0.p = fmt(pz.data.p); D0.pg = fmt(pz.data.pg); }
    var bd = Object.assign({}, D0, { zx: z.id === 'shakar' ? 150 : 200, pq: Math.max(15, Math.min(40, (pz || z).data.gap || 25)), bq: Math.max(5, Math.min(15, d.gap || 10)), sd: z.seriya || d.n || 0 });
    return { t: T(z.id === 'bosh' && d.b >= d.k * 0.97 ? 'exT_bosh_all' : 'exT_' + z.id + (pz ? '_p' : ''), D0), b: xtSay(key, bd) || xtSay(key.replace(/_3$/, ''), bd), key: key };
  }
  function xtCardHtml(t, foot) {
    if (!XT || !MS || mslMode() === 'off' || t !== todayStr()) return ''; var a = xtAn(t), m = xtP(), z = a.list.filter(function (q) { return m.x.indexOf(q.id) < 0; })[0]; if (!z) return '';
    if (m.s.indexOf(z.id) < 0) { m.s.push(z.id); stEv('ekstremal', 'korsatildi.' + z.id + (z.part ? '.qisman' : '') + ((z.seriya || 0) >= 3 ? '.3kun' : '')); saveQuiet(); }
    var tx = xtText(z, a.both ? a.list.concat([a.both]) : a.list);
    return '<section class="rz-card sl-msl sl-adv lola msl-ex" id="exCard" data-ex="' + z.id + '" data-part="' + (z.part ? 1 : 0) + '" data-sev="' + z.sev + '" data-k="' + esc(tx.key) + '" data-s="rule" data-tone="warn" role="status">' + lolaHead('worry', '<button type="button" class="rz-x sl-bxx" data-act="exx" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button>')
      + '<div class="msl-h lola-rb"><span class="msl-ic msl-ogoh" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + MSL_SVG.ogoh + '</svg></span><b class="msl-t" id="exT">' + esc(tx.t) + '</b></div>'
      + '<p class="msl-b lola-b" id="exB">' + esc(tx.b) + '</p>' + (foot || '') + '</section>';
  }
  function xtKxHtml(t) { if (!XT || !MS) return ''; var a = xtAn(t, true), l = a.list.filter(function (z) { return !z.part; }).slice(0, 2); return l.map(function (z) { var tx = xtText(z, a.both ? a.list.concat([a.both]) : a.list); return '<li class="ex" data-ex="' + z.id + '"><b>' + esc(tx.t) + '</b> ' + esc(tx.b) + '</li>'; }).join(''); }
  function xtWeekHtml() {          // Tahlil → Tarkib: 7 kunda eng ko'p kkal bergan toifalar (top 4) + «bo'sh kaloriya» ulushi
    if (!XT || !TFM) return ''; var t0 = todayStr(), stats = []; for (var i = 0; i < 7; i++) { var d = Dt.addDays(t0, -i), x = S.dayOf(st, d); if (x && (x.food || []).length) stats.push(XT.kun(xtIn(d))); }
    var w = XT.toifalar(stats); if (stats.length < 2 || !w.list.length) return ''; var L = lang === 'ru' ? 'ru' : 'uz', mx = w.list[0].sh || 1, per = function (k) { return fmt(Math.round(k / stats.length)); };
    return '<div class="ex-wk" id="exWk"><h3 class="ex-wh">' + esc(T('exWkT')) + '</h3><ol class="ex-wl">' + w.list.slice(0, 4).map(function (z) { return '<li class="' + (z.bosh ? 'bosh' : '') + '" data-tf="' + z.tf + '"><span class="ex-wn">' + esc(TFM.nom(z.tf, L)) + '</span><span class="ex-wb" aria-hidden="true"><i style="--w:' + (z.sh / mx).toFixed(3) + '"></i></span><b>' + Math.round(z.sh * 100) + ' %</b><small>' + esc(T('exWkPer', { k: per(z.kcal) })) + '</small></li>'; }).join('') + '</ol>'
      + '<p class="ex-wf">' + esc(T(w.boshSh >= 0.4 ? 'exWkHi' : 'exWkOk', { sh: Math.round(w.boshSh * 100) })) + (w.unk >= 0.05 ? ' ' + esc(T('exWkUnk', { sh: Math.round(w.unk * 100) })) : '') + '</p></div>';
  }
  function advFoot(t, full) { var x = S.dayOf(st, t) || { food: [] }, f = x.food || [], tot = S.sumEntries(f); return '<p class="msl-src">' + esc(T('advBase', { n: f.length, k: fmt(Math.round(tot.kcal)) })) + '</p>' + (full ? '' : '<button type="button" class="sl-adv-go" data-act="tab" data-v="advice">' + esc(T('advMore')) + ico('chev', 'r') + '</button>'); }
  function advShell(state, title, sub, foot, o) {          // v95: Lola — avatar (holatga qarab ifoda) + pufakcha(lar); off — oddiy karta
    o = o || {};
    if (state === 'off') return '<section class="rz-card sl-adv sl-adv-off" id="advCard" data-s="off" role="status"><div class="adv-h">' + lolaAv('think') + '<div class="adv-m"><b>' + esc(title) + '</b>' + (sub ? '<span class="adv-s">' + esc(sub) + '</span>' : '') + '</div></div>' + (foot || '') + '</section>';
    var chg = prefs().lolaSeen ? '' : '<button type="button" class="rz-link lola-chg" data-act="lolaset">' + esc(T('lolaChg')) + '</button>';          // v123: maslahatchi kirishda tanlanmaydi — birinchi maslahat kartalarida «Maslahatchini o'zgartirish» (sozlamani ochguncha)
    return '<section class="rz-card sl-adv lola sl-adv-' + state + '" id="advCard" data-s="' + state + '" data-tone="' + (o.tone || 'info') + '" role="status">' + lolaHead(o.mood || 'happy') + (o.body || lolaB(title)) + (foot || '') + chg + '</section>';
  }
  function advCardHtml(t, full) {
    if (!MS) return ''; var go = full ? '' : '<button type="button" class="sl-adv-go" data-act="tab" data-v="advice">' + esc(T('advMore')) + ico('chev', 'r') + '</button>';
    if (mslMode() === 'off') return advShell('off', T('advOff'), T('advOffH'), go);
    var exh = xtCardHtml(t, advFoot(t, full)); if (exh) return exh;          // v120: ekstremal holat — oddiy qoida kartasidan oldin
    var x = S.dayOf(st, t) || { food: [] }, f = x.food || [], n = f.length, tot = S.sumEntries(f), lim = S.dayPlan(st, t).limit, pl = planNow();
    var rc = mslP().cur ? mslCardHtml(t, advFoot(t, full)) : ''; if (rc) return rc;
    var w = lolaWord(t, n), TONE = { happy: 'good', think: 'info', worry: 'warn' }, st0 = n < 2 ? 'wait' : mslDay1() ? 'day1' : 'ok';
    var base = st0 === 'wait' ? say('s_wait', { n: 2 - n }) || T('advWait', { n: 2 - n }) : st0 === 'day1' ? say('s_day1', {}) || T('advDay1') : say('s_ok', { k: fmt(Math.round(tot.kcal)), l: fmt(lim), left: fmt(Math.max(0, Math.round(lim - tot.kcal))) }) || T('advOk');
    var body = w ? (w.kind === 'care' ? (say('c_noon', {}) ? lolaB(say('c_noon', {})) : '') : lolaWordHtml(w)) : ''; if (!body) { w = null; body = lolaB(((lolaPre ? '' : lolaGreet()) + ' ' + base).trim()); }
    if (w && w.kind === 'ev' && st0 === 'wait') body += lolaB(base, { cls: 'lola-b2' });
    var hr = new Date().getHours(), night = hr >= 23 || hr < 6;          // A: «uxlayotgan» — faqat tunda va maslahat matni yo'q paytda (kutish holati); maslahat ko'rsatilsa — o'ychan
    return advShell(st0, base, null, n ? advFoot(t, full) : go, { mood: w ? (w.typing ? 'think' : w.mood) : (night && !full && st0 === 'wait' ? 'sleep' : st0 === 'ok' ? 'happy' : 'think'), tone: TONE[w ? w.mood : 'think'], body: body });
  }
  function advMacroHtml(t) {
    var x = S.dayOf(st, t) || { food: [] }, f = x.food || [], tot = S.sumEntries(f), pl = planNow(), mk = MS.makro(tot, pl.macros), K = { p: 'mP', f: 'mF', c: 'mC' };
    return '<section class="rz-card adv-mk" id="advMk"><div class="rz-st">' + esc(T('advMkT')) + '</div>' + ['p', 'f', 'c'].map(function (k) {
      var m = mk[k], top = MS.manba(f, k, mslNm, 3), mx = Math.max(m.g * 1.3, m.v, 1), tip = mkTip(k, m);
      var sN = mkNow(m.st, t); return '<div class="mk-row adv-row mk-' + sN + '" data-m="' + k + '"><div class="adv-rh"><b>' + esc(T(K[k])) + '</b><span class="adv-st">' + esc(mkStL(k, sN)) + '</span></div><span class="mv"><b>' + fmt(Math.round(m.v)) + '</b><small>/ ' + fmt(m.g) + ' ' + T('gram') + '</small></span>'
        + '<span class="tr"><i class="mk-f" style="transform:scaleX(' + (m.v / mx).toFixed(4) + ')"></i><b class="mk-g" style="left:' + (m.g / mx * 100).toFixed(2) + '%"></b></span>'
        + (top.length ? '<ol class="adv-top">' + top.map(function (g) { return '<li><span>' + esc(g.name) + '</span><b>' + fmt(Math.round(g.g)) + ' ' + T('gram') + '</b></li>'; }).join('') + '</ol>' : '') + '<p class="adv-tip">' + esc(tip) + '</p></div>';
    }).join('') + '</section>';
  }
  function renderAdvice() {
    var t = todayStr(), x = S.dayOf(st, t) || { food: [] }, h = pgHd(T('advT'));
    mslEval(t); var n0 = (x.food || []).length, w0 = mslMode() !== 'off' && MS && MS.say ? lolaWord(t, n0, true) : null, mm = w0 && w0.kind === 'mem' || !n0 ? null : (MS && MS.say && mslMode() !== 'off' ? lolaMem(t) : null);
    var g0 = mslMode() !== 'off' && MS && MS.say ? lolaGreet() : '', m0 = mm ? say(mm.key, mm.d) : ''; lolaPre = (g0 ? lolaB(g0, { cls: 'lola-g' }) : '') + (m0 ? lolaB(m0, { cls: 'lola-m' }) : '');
    var ac = advCardHtml(t, true); lolaPre = '';
    h += '<div class="adv-sec lola-chat"><h3 class="sl-grp">' + esc(T('advT2')) + '</h3>' + ac + '</div><div class="adv-sec">' + advMacroHtml(t) + '</div>';          // v95: suhbat — tepada Lolaning bugungi so'zi, keyin makro tahlil
    var p9 = prefs(), xEnd = (x.food || []).length && ((p9.kxShow === t && p9.kxClosed !== t) || x.done || new Date().getHours() >= 21);          // v123: kun xulosasi FAQAT kun yakunida (21:00 dan) yoki «Kun yakuni» bosilganda
    if (xEnd) { kxAnim = true; var p0 = prefs(), sv = [p0.kxShow, p0.kxClosed]; p0.kxShow = t; delete p0.kxClosed; var kc = kxCardHtml(t); p0.kxShow = sv[0]; if (sv[1] != null) p0.kxClosed = sv[1]; if (sv[0] == null) delete p0.kxShow; h += '<div class="adv-sec"><h3 class="sl-grp">' + esc(T('advXT')) + '</h3>' + kc.replace(/<button type="button" class="rz-x sl-bxx" data-act="kxx"[^>]*>[\s\S]*?<\/button>/, '') + '</div>'; }
    else h += '<div class="adv-sec"><h3 class="sl-grp">' + esc(T('advXT')) + '</h3><section class="rz-card" id="advXE"><p class="rz-mut">' + esc(T('advXE')) + '</p>' + ((x.food || []).length && !x.done ? '<button type="button" class="rz-btn ghost sm" data-act="dayend">' + esc(T('deBtn')) + '</button>' : '') + '</section></div>';
    var LA = featList().filter(function (z) { return z.k === 'tahlil' || z.k === 'plato' || z.k === 'yesam' || z.k === 'hafta'; }); if (LA.length) h += '<div class="adv-sec"><h3 class="sl-grp">' + esc(T('advLinksT')) + '</h3><section class="rz-card sl-feats gc-nat">' + LA.map(function (z) { return featRow(z); }).join('') + '</section></div>';          // v97: tahlillar Maslahat'da ham 1 bosishda
    h += '<section class="rz-card" id="mslSetA">' + moreRow('data-act="lolaset"', 'me', 'lolaCfgT', 'lolaCfgH') + '</section>';          // v123: sozlamalar Profil'da (#mslSet)
    h += oqRemind(); setMain(h); kxFx();
  }
  function moreRow(attrs, ic, nameK, subK, cls) { return '<button type="button" class="rz-row sl-feat sl-more' + (cls ? ' ' + cls : '') + '" ' + attrs + ' aria-label="' + esc(T(nameK)) + '"><span class="sl-ci">' + ico(ic) + '</span><span class="m"><b>' + esc(T(nameK)) + '</b><span>' + esc(T(subK)) + '</span></span>' + ico('chev', 'r') + '</button>'; }
  function moreHtml() {
    var L = featList(), byK = {}; L.forEach(function (x) { byK[x.k] = x; }); var fr = function (k) { return byK[k] ? featRow(byK[k]) : ''; };
    var grp = function (g, rows) { rows = rows.filter(Boolean).join(''); return rows ? '<h3 class="sl-grp">' + esc(T('mrG_' + g)) + '</h3><section class="rz-card sl-feats sl-morec gc-' + g + '">' + rows + '</section>' : ''; };
    /* v123: 14 band, 3 guruh. «+» oynasida bor usullar (qidirish, aytib berish, rasmga olish, shtrix-kod, yorliq, kafe menyusi, odatdagi ovqatlarim) va Bugun'dagi
       qadam/mashg'ulot/suv bu yerda TAKRORLANMAYDI; kun tartibi va eslatmalar — Profil'da; «omillar» — Tahlil'dagi vazn kartasida. Test: test-bosish (Yana: 12–14 band, 3 guruh) */
    var h = grp('yey', [fr('yeymiz'), fr('yesam'), fr('retsept'), fr('taomlarim'), fr('idishlar')]);
    h += grp('nat', [fr('tahlil'), fr('hafta'), moreRow('data-act="addweight"', 'scale', 'mr_vazn', 'mr_vaznH'), fr('kunkarta'), fr('ulashish')]);
    h += grp('boshq', [fr('supp'), fr('afsona'), news.row().replace('class="rz-row yg-row"', 'class="rz-row yg-row sl-feat sl-more"'), moreRow('data-act="tab" data-v="profile"', 'me', 'mr_prof', 'mr_profH')]);
    return h;
  }
  function renderMore() { setMain(pgHd(T('moreT')) + '<p class="sl-mhint">' + esc(T('moreSub')) + '</p>' + moreHtml()); }
  function fbWeek(end) { var g = 0, n = 0, unk = 0; for (var i = 0; i < 7; i++) { var d = Dt.addDays(end, -i), x = S.dayOf(st, d); if (!x || !(x.food || []).length) continue; var r = fbDay(d); g += r.g; n++; if (r.unk) unk++; } return n ? { v: (unk ? '≈' : '') + dec(g / n, 0), g: fbGoal(), n: n } : null; }          // v102: oxirgi 7 kun o'rtacha (ovqat yozilgan kunlar)
  function renderHistory() {
    setMain(pgHd(T('histT')) + (taOn() ? taHistory() : taMore())); markSeen(); resultsAfter(); taAfter();          // v115: HAFTAM · TARKIB · YO'LIM + Kundalik/Natijalar (eski grafiklar olib tashlandi)
  }
  function stepsHtml() {
    var t = todayStr(), x = S.dayOf(st, t) || { steps: 0 }, stp = S.stepsStats(st, x.steps), ser = S.stepsSeries(st, t, 7), tot = S.stepsTotal(st, ser), mx = Math.max(st.stepGoal, Math.max.apply(null, ser.map(function (s) { return s.steps; })), 1), mon = S.monthSteps(st, Dt.monthOf(t));
    loadMasofa(); var dl = G && prefs().jokes !== false && masofa ? G.distLines(jokeCtx(false)) : null; if (dl && (dl.week || dl.month)) saveQuiet(); var jbox = function (l) { return '<p class="rz-p sl-fact">' + ico('flame', 'sl-inl') + esc(l.text) + '</p>'; }; var weekJoke = dl && dl.week ? jbox(dl.week) : routeFact(tot.km), monJoke = dl && dl.month ? jbox(dl.month) : routeFact(mon.km);
    if (!QA) return '<section class="rz-card sl-stepweb"><p class="rz-mut">' + ico('steps') + esc(stepMode().t + (stepCard() ? '' : ' — ' + T('stWebH'))) + '</p>' + (stepCard() ? '' : '<button type="button" class="rz-btn ghost sm" data-act="stepin">' + esc(T('stIn')) + '</button>') + '</section>';
    var h = '<section class="rz-card sl-stepbig"><button type="button" class="sl-sn" data-act="xsteps"><span class="l">' + ico('steps') + esc(T('stepsT')) + '</span><b id="sNum">' + fmt(x.steps) + '</b><span class="u">' + (x.steps ? esc(stp.km.toString().replace('.', ',') + ' ' + T('km') + ' · ' + fmt(stp.kcal) + ' ' + T('kcal')) : esc(T('sNone'))) + '</span>' + qaSrcHtml() + '</button><div class="rz-bar thin" aria-hidden="true"><i style="transform:scaleX(' + Math.min(1, x.steps / st.stepGoal) + ')"></i></div><div class="rz-mut sm">' + esc(T('stGoal', { x: fmt(st.stepGoal) })) + '</div></section>';
    h += '<section class="rz-card"><div class="rz-st">' + esc(T('stWeek')) + '</div><div class="sl-chart" style="--g:' + (st.stepGoal / mx).toFixed(3) + '" role="img" aria-label="' + esc(T('stWeek')) + '">' + ser.map(function (s) { var wd = S.weekdayIdx(s.d), nm = D[lang] && (lang === 'ru' ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] : ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'])[wd]; return '<span class="b' + (s.d === t ? ' td' : '') + '" data-d="' + s.d + '" role="img" aria-label="' + esc(kit.dLabel(s.d) + ': ' + fmt(s.steps)) + '"><span class="v">' + (s.steps ? fmt(s.steps) : '') + '</span><span class="col"><i style="transform:scaleY(' + (s.steps / mx) + ')"></i></span><span class="d">' + esc(nm) + '</span></span>'; }).join('') + '</div>' +
      '<div class="sl-wtot"><b>' + esc(tot.km.toString().replace('.', ',') + ' ' + T('km')) + '</b><span>' + fmt(tot.steps) + ' · ' + fmt(tot.kcal) + ' ' + T('kcal') + '</span></div>' +
      (tot.steps ? weekJoke : '<p class="rz-mut">' + esc(T('stEmpty')) + '</p>') + '</section>';
    h += '<section class="rz-card"><div class="rz-st">' + esc(T('stMonth')) + '</div><div class="sl-wtot"><b>' + fmt(mon.steps) + '</b><span>' + esc(mon.km.toString().replace('.', ',') + ' ' + T('km') + ' · ' + fmt(mon.kcal) + ' ' + T('kcal')) + '</span></div>' + monJoke + '<button type="button" class="rz-row" data-act="stepgoal"><span class="m"><b>' + esc(T('stGoalSet')) + '</b></span><span class="v">' + fmt(st.stepGoal) + '</span></button><p class="rz-priv">' + esc(T('stNoRank')) + '</p></section>';
    return h;
  }
  function stepsAnim() { $$('.sl-chart .col i').filter(function (e) { if (e.__a) return false; e.__a = 1; return true; }).forEach(function (e, i) { var f = e.style.transform; e.style.transform = 'scaleY(0)'; setTimeout(function () { e.style.transform = f; }, reduce ? 0 : 60 + i * 50); }); }


  /* ---------- MEN ---------- */
  function weightChart() {
    var ser = S.weightSeries(st.weights).slice(-30); if (ser.length < 2) return ''; var trend = S.weightInfo(st, todayStr()).kind === 'trend';
    var W = 320, H = 130, pd = 14, kg = ser.map(function (s) { return s.kg; }).concat(ser.map(function (s) { return s.avg; })), mn = Math.min.apply(null, kg) - 0.5, mxv = Math.max.apply(null, kg) + 0.5;
    var X = function (i) { return pd + (W - 2 * pd) * i / (ser.length - 1); }, Y = function (v) { return H - pd - (H - 2 * pd) * (v - mn) / (mxv - mn); };
    var line = ser.map(function (s, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(s.avg).toFixed(1); }).join(' ');
    return '<svg class="sl-wchart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(T('meW')) + '">' + ser.map(function (s, i) { return '<circle class="dot" cx="' + X(i).toFixed(1) + '" cy="' + Y(s.kg).toFixed(1) + '" r="3.2"/>'; }).join('') + (trend ? '<path class="avg" d="' + line + '" pathLength="1"/>' : '') + '</svg>';
  }
  function weightLabel(wi) {                         // 1 ta o'lchov / 2–6 ta o'rtacha / ≥7 kunlik tarix — trend
    if (wi.kind === 'first') return T('wFirst'); if (wi.kind === 'last') return T('wLast'); if (wi.kind === 'avg') return T('wAvgN', { n: wi.n, x: dec(wi.kg, 1) });
    if (wi.kind === 'trend') return T('wTrend', { x: dec(wi.kg, 1) }) + (wi.delta != null ? ' · ' + T('wTrendD', { d: (wi.delta > 0 ? '+' : '') + dec(wi.delta, 1) }) : ''); return '';
  }
  function themeNow() { var t = (prefs().theme || 'auto'); return t === 'light' || t === 'dark' ? t : 'auto'; }
  function applyTheme() { var t = themeNow(), h = document.documentElement; if (t === 'auto') h.removeAttribute('data-theme'); else h.setAttribute('data-theme', t); try { if (t === 'auto') localStorage.removeItem('kalki_theme'); else localStorage.setItem('kalki_theme', t); } catch (e) {} }
  /* BITTA ro'yxat konfiguratsiyasi (Bugun → «Imkoniyatlar» chap paneli va Profil → «Imkoniyatlar»): { k: kalit, ic: ikonka, g: guruh, c: ikonka rangi, ok: mavjudmi, lim: limit turi }.
     Guruhlar tartibi FT_G; «tez» guruhi — rangli kartalar (ovoz/rasm/menyu), qolganlari ro'yxat. Yangi imkoniyat — shu yerga bitta qator + ft_<kalit>/ft_<kalit>H matnlari + feat() dagi case.
     Mavjud bo'lmagani (masalan menyu moduli yuklanmagan) ro'yxatga KIRMAYDI — to'rda bo'sh joy qolmaydi (ustunlar soni kartalar soniga teng) */
  /* v69: «Imkoniyatlar» — 4 YO'L (p): yozish · yeyman · mening · natija. Har biri bosilganda ichidagilar; hech bir imkoniyat olib tashlanmagan. */
  var FT_P = ['yozish', 'yeyman', 'mening', 'natija'], FT_PI = { yozish: 'plus', yeyman: 'zfork', mening: 'book', natija: 'bars' }, FT_PC = { yozish: 'ac', yeyman: 'gr', mening: 'bl', natija: 'pu' };          // har yo'lning o'z rangi (yorug'/tungi — kalkifit.css «fc-*» tokenlari)
  function featList() {
    return [{ k: 'tahlil', ic: 'bars', p: 'natija', ok: !!MS }, { k: 'yozish', ic: 'pen', p: 'yozish', ok: true }, { k: 'ovoz', ic: 'mic', p: 'yozish', ok: micCan(), lim: 'ovoz' }, { k: 'rasm', ic: 'cam', p: 'yozish', ok: true, lim: 'ai' }, { k: 'yorliq', ic: 'lbl', p: 'yozish', ok: true }, { k: 'shtrix', ic: 'bcode', p: 'yozish', ok: !!window.KalkiShtrix && KalkiShtrix.kind() !== 'yoq' }, { k: 'menyu', ic: 'mlist', p: 'yozish', ok: !!(Y && Y.menuOpen && window.KalkiMenyu), lim: 'ai' },
      { k: 'yeymiz', ic: 'zfork', p: 'yeyman', ok: !!Y }, { k: 'yesam', ic: 'qmark', p: 'yeyman', ok: true }, { k: 'retsept', ic: 'rspark', p: 'yeyman', ok: !!R }, { k: 'supp', ic: 'pill', p: 'bilim', ok: true }, { k: 'afsona', ic: 'qmark', p: 'bilim', ok: !!AF },
      { k: 'odatdagi', ic: 'star', p: 'mening', ok: true }, { k: 'taomlarim', ic: 'book', p: 'mening', ok: true }, { k: 'idishlar', ic: 'bowl', p: 'mening', ok: true }, { k: 'tartib', ic: 'mlMoon', p: 'mening', ok: true },
      { k: 'hafta', ic: 'bars', p: 'natija', ok: true }, { k: 'plato', ic: 'qmark', p: 'natija', ok: !!(window.KalkiPlato && KalkiPlato.isLose(st)) }, { k: 'kunkarta', ic: 'upload', p: 'natija', ok: true }, { k: 'ulashish', ic: 'trend', p: 'natija', ok: true }].filter(function (x) { return x.ok; });
  }
  function featRow(x, cls) {                         // butun qator bosiladi, o'ngda «›»
    return '<button type="button" class="rz-row sl-feat' + (cls || '') + '" data-act="feat" data-fk="' + x.k + '" aria-label="' + esc(T('ft_' + x.k)) + '"><span class="sl-ci' + (x.c ? ' fc-' + x.c : '') + '">' + ico(x.ic) + '</span><span class="m"><b>' + esc(T('ft_' + x.k)) + (x.k === 'hafta' && hwDue() ? ' <i class="ft-new">' + esc(T('ftNew')) + '</i>' : '') + '</b><span>' + esc(T('ft_' + x.k + 'H')) + '</span></span>' + (x.lim ? '<small class="ft-lim"' + (ftLimTxt(x) ? '' : ' hidden') + '>' + esc(ftLimTxt(x)) + '</small>' : '') + ico('chev', 'r') + '</button>';
  }
  function featsHtml() { return '<section class="rz-card sl-feats">' + featList().map(function (x) { return featRow(x); }).join('') + '</section>'; }          // Profil → «Imkoniyatlar» (guruhlar tartibida)
  /* Bugun → «Imkoniyatlar»: CHAPDAN chiqadigan panel (maket: ~/imkoniyatlar-maket.html). Ochish/yopish: tugma, ✕, fon, chapga surish, Escape, Android «orqaga» (nativeBack) */
  function ftLimTxt(x) {
    var q = x.lim === 'ovoz' ? ovq : x.lim === 'ai' ? aiq : null; if (!q) return '';
    return q.qoldi > 0 ? T('qLeftS', { n: q.qoldi }) : T('qNoLeft');          // v68: aniq davr bilan («Bugun yana 5 ta»; tur — kartaning o'z nomi: Ovoz / Rasm / Menyu)
  }
  var ftPath = null;          // ochiq yo'l (null — 4 yo'l ko'rinishi)
  function ftDrawerHtml() {
    var L = featList(), h;
    if (ftPath) {
      var xs = L.filter(function (x) { return x.p === ftPath; }); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      h = '<div class="ft-dh"><button type="button" class="ft-bk" data-act="ftback" aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><h2 id="ftDrH">' + esc(T('ftP_' + ftPath)) + '</h2><button type="button" class="ft-x" data-act="ftclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div>' +
        '<div class="ft-grp">' + xs.map(function (x) { return featRow(Object.assign({}, x, { c: FT_PC[ftPath] })); }).join('') + '</div>';
      return h;
    }
    h = '<div class="ft-dh"><h2 id="ftDrH">' + esc(T('ftBtn')) + '</h2><button type="button" class="ft-x" data-act="ftclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div>';
    var qs = ['yozish', 'ovoz', 'rasm', 'yorliq'].filter(function (k) { return L.some(function (x) { return x.k === k; }); }), QI = { yozish: 'pen', ovoz: 'mic', rasm: 'cam', yorliq: 'lbl' };
    h += '<section class="ft-wide it"><button type="button" class="ft-wh" data-act="ftpath" data-p="yozish"><b>' + esc(T('ftP_yozish')) + '</b>' + ico('chev', 'r') + '</button><div class="ft-q" style="--n:' + qs.length + '">' + qs.map(function (k) { return '<button type="button" class="ft-qb ft-q-' + k + '" data-act="feat" data-fk="' + k + '"><span class="ic" aria-hidden="true">' + ico(QI[k]) + '</span><small>' + esc(T('ftQ_' + k)) + '</small></button>'; }).join('') + '</div></section><div class="ft-paths">';
    ['yeyman', 'mening', 'natija'].forEach(function (g) { if (!L.some(function (x) { return x.p === g; })) return; h += '<button type="button" class="ft-pt it ft-p-' + g + '" data-act="ftpath" data-p="' + g + '"><span class="ic" aria-hidden="true">' + ico(FT_PI[g]) + '</span><b>' + esc(T('ftP_' + g)) + '</b><small>' + esc(T('ftPS_' + g)) + '</small></button>'; });
    h += '</div>';
    var bl = L.filter(function (x) { return x.p === 'bilim'; });          // v69: «Bilim» — 4 yo'ldan tashqari alohida kichik qator
    if (bl.length) h += '<div class="ft-bil"><span class="ft-bl">' + esc(T('ftG_bilim')) + '</span>' + bl.map(function (x) { return '<button type="button" class="ft-bc" data-act="feat" data-fk="' + x.k + '">' + ico(x.ic) + esc(T('ftB_' + x.k)) + '</button>'; }).join('') + '</div>';
    return h;
  }
  var ftEl = null, ftTm = null, ftFocus = null;
  function ftOpenNow() { return !!(ftEl && ftEl.dr.classList.contains('op')); }
  function ftLimRefresh() { if (!ftOpenNow()) return; featList().forEach(function (x) { var el = ftEl.dr.querySelector('.sl-feat[data-fk=' + x.k + '] .ft-lim'); if (el) { var t = ftLimTxt(x); el.textContent = t; el.hidden = !t; } }); }
  function openFeats() {
    if (!ftEl) {
      var ov = document.createElement('div'), dr = document.createElement('aside'); ov.className = 'ft-ov'; ov.hidden = true; ov.setAttribute('data-act', 'ftclose');
      dr.className = 'ft-dr'; dr.id = 'ftDr'; dr.hidden = true; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-modal', 'true'); dr.setAttribute('aria-labelledby', 'ftDrH');
      root.appendChild(ov); root.appendChild(dr); ftEl = { ov: ov, dr: dr }; ftSwipe(dr);
    }
    clearTimeout(ftTm); var o = ftEl; ftPath = null; o.dr.innerHTML = ftDrawerHtml(); o.dr.scrollTop = 0; o.dr.style.transform = '';
    ftFocus = document.activeElement; o.ov.hidden = false; o.dr.hidden = false; void o.dr.offsetWidth; o.ov.classList.add('op'); o.dr.classList.add('op'); document.documentElement.classList.add('ft-lock'); var fb = $('#ftBtn'); if (fb) fb.setAttribute('aria-expanded', 'true');
    setTimeout(function () { var x = o.dr.querySelector('.ft-x'); if (x && ftOpenNow()) try { x.focus({ preventScroll: true }); } catch (e) {} }, 60);
    if (!(KD && KD.on) && navigator.onLine !== false) { if (!aiq) aiPeek(); ovBoot(function () { if (!ftOpenNow()) return; var had = !!o.dr.querySelector('.sl-feat[data-fk=ovoz]'); if (ftPath === 'yozish' && had !== micOk() && !micCan()) o.dr.innerHTML = ftDrawerHtml(); else ftLimRefresh(); }); }
  }
  function closeFeats(now) {
    if (!ftOpenNow()) return false; var o = ftEl; o.dr.classList.remove('op'); o.ov.classList.remove('op'); o.dr.style.transform = ''; document.documentElement.classList.remove('ft-lock'); var fb = $('#ftBtn'); if (fb) fb.setAttribute('aria-expanded', 'false');
    clearTimeout(ftTm); ftTm = setTimeout(function () { if (!ftOpenNow()) { o.dr.hidden = true; o.ov.hidden = true; o.dr.innerHTML = ''; } }, now || reduce ? 0 : 360);
    if (ftFocus && ftFocus.focus && document.contains(ftFocus) && !now) try { ftFocus.focus({ preventScroll: true }); } catch (e) {}
    return true;
  }
  function ftSwipe(dr) {                             // pastga surish: barmoqqa ergashadi; 80 px dan ko'p yoki tez surilsa — yopiladi (faqat tepada turganda). Vertikal aylantirish — brauzerniki
    var s = null;
    dr.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' || dr.scrollTop > 0) return; s = { x: e.clientX, y: e.clientY, t: Date.now(), on: false }; });
    dr.addEventListener('pointermove', function (e) { if (!s) return; var dx = e.clientX - s.x, dy = e.clientY - s.y; if (!s.on) { if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { s = null; return; } if (dy > 8 && dy > Math.abs(dx) && dr.scrollTop <= 0) s.on = true; else return; } dr.style.transition = 'none'; dr.style.transform = 'translateY(' + Math.max(0, dy) + 'px)'; });
    var end = function (e) { if (!s) return; var dy = (e.clientY || s.y) - s.y, on = s.on, v = dy / Math.max(1, Date.now() - s.t); s = null; dr.style.transition = ''; if (!on) return; if (dy > 80 || v > 0.5) closeFeats(); else dr.style.transform = ''; };
    dr.addEventListener('pointerup', end); dr.addEventListener('pointercancel', function () { if (s && s.on) { dr.style.transition = ''; dr.style.transform = ''; } s = null; });
  }
  /* v50: Profil (maket ~/profil-maket.html, 2-ekran): hero (gradient, avatar, «Salom 👋», maqsad progressi — trend vaznidan), 4 plitka (bosilsa — o'sha maydon), kunlik me'yor, «Ovqatlanish» guruhi.
     Animatsiyalar faqat ekran ochilganda bir marta (setMain o'zgarmagan bloklarni qayta qo'ymaydi); prefers-reduced-motion — o'chadi */
  /* v69: Profil — BITTA ixcham shaxsiy ma'lumot kartasi (avatar + ism + qalam; maqsad va me'yor bir qatorda; maqsad progressi; 4 plitka). Katta gradient banner yo'q. */
  function pfCardHtml() {
    var pr = st.profile, nm = akk.name ? akk.name() : '', kg = protKg(), gw = num(pr.goalWeight), start = st.weights.length ? st.weights[0].kg : num(pr.weight), lin = !!(akk.loggedIn && akk.loggedIn()), pl = planNow(), d = pl.target - pl.tdee;
    if (prefs().taxminiy) return '<section class="rz-card pf-card pf-empty" id="pfHero"><b class="pf-et">' + esc(T('pfEmptyT')) + '</b><p>' + esc(T('pfEmptyH')) + '</p><button type="button" class="rz-btn primary" data-act="taxgo">' + esc(T('pfEmptyB')) + '</button></section>';          // v70: bo'sh profil — bitta karta (4 ta tor katak o'rniga)
    var who = nm ? (lin ? '<button type="button" class="pf-nmv" id="pfNmV" data-act="akkname" data-cyr="skip" aria-label="' + esc(T('pfEditName') + ': ' + nm) + '">' + esc(nm) + '</button>' : '<b data-cyr="skip">' + esc(nm) + '</b>') : lin ? '<button type="button" class="pf-nmb" data-act="akkname">' + esc(T('pfAddName')) + '</button>' : '';
    var goalTxt = gw > 0 ? '<span class="pf-gl">' + ico('flag') + esc(T('pfGoalT', { g: dec(gw, 1) })) + '</span>' : '<button type="button" class="pf-gadd" data-act="pftile" data-k="goal">' + ico('plus') + '<span>' + esc(T('pfGoalAdd')) + '</span></button>';
    var normBtn = '<button type="button" class="pf-norm" data-act="xkcal" aria-label="' + esc(T('pfNormS', { g: goalInfo(pl).short })) + '"><span class="pf-nic" aria-hidden="true">' + ico('flame') + '</span><b>' + fmt(pl.target) + ' ' + esc(T('kcal')) + '</b>' + (d ? '<em class="' + (d < 0 ? 'neg' : 'pos') + '">' + (d < 0 ? '−' : '+') + fmt(Math.abs(d)) + '/' + esc(T('pfDay')) + '</em>' : '') + '</button>';
    var h = '<section class="rz-card pf-card" id="pfHero"><div class="pf-hr"><span class="pf-av" aria-hidden="true" data-cyr="skip">' + (nm ? esc(nm.trim().charAt(0).toUpperCase()) : ico('me')) + '</span><span class="pf-nm">' + (who || normBtn) + '</span><button type="button" class="pf-ed" data-act="editprof" aria-label="' + esc(T('meEdit')) + '">' + ico('pen') + '</button></div>' +
      '<div class="pf-one">' + goalTxt + (who ? normBtn : '') + '</div>';
    if (gw > 0) {
      var tot = start - gw, share = tot ? Math.max(0, Math.min(1, (start - kg) / tot)) : 1, ch = Math.round((kg - start) * 10) / 10, good = goalInfo().kind === 'gain' ? ch > 0 : ch < 0;
      h += '<div class="pf-goal"><div class="pf-gt"><span>' + dec(start, 1) + ' ' + KG() + '</span><b>' + plSign(ch) + ' ' + KG() + (good ? ' ✓' : '') + '</b><span>' + dec(gw, 1) + ' ' + KG() + '</span></div><div class="pf-gb" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(share * 100) + '"><i style="--w:' + (share * 100).toFixed(1) + '%"></i></div></div>';
    }
    var tx = !!prefs().taxminiy, nv = function (v, s0) { return tx ? T('pfNone') : (num(v) > 0 ? s0 : '—'); };          // «Keyinroq» — namunaviy yosh/bo'y/vazn «Kiritilmagan»; 0 — «—»
    h += '<div class="pf-tiles">' + [['sex', T(pr.sex === 'f' ? 'pfSexF' : 'pfSexM'), T('pfSexL')], ['age', nv(pr.age, String(pr.age)), T('pfAgeL')], ['height', nv(pr.height, String(pr.height)), T('pfHL')], ['weight', nv(kg, dec(kg, 1)), T('pfWL')]].map(function (x, i) {
      return '<button type="button" class="pf-ti" data-act="pftile" data-k="' + x[0] + '" style="--i:' + i + '"><b>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></button>';
    }).join('') + '</div>' + (pl.corr ? '<button type="button" class="pf-corr" data-act="corroff"><span>' + esc(T('pfCorr', { c: (pl.corr > 0 ? '+' : '−') + fmt(Math.abs(pl.corr)) })) + '</span><b>' + esc(T('pfCorrOff')) + '</b></button>' : '') + '</section>';
    return h;
  }
  var pfRO = null;
  function pfFit() {                                 // v70: 4 katak sig'masa (matn so'z bo'linmasdan) — 2×2; shrift o'zgarsa qayta o'lchanadi
    var ti = $('.pf-tiles'); if (!ti) return;
    var fit = function () { ti.classList.remove('two'); if ([].some.call(ti.children, function (c) { return c.scrollWidth > c.clientWidth + 1; })) ti.classList.add('two'); };
    fit(); if (window.ResizeObserver) { if (pfRO) pfRO.disconnect(); pfRO = new ResizeObserver(function () { var t = $('.pf-tiles'); if (t === ti) fit(); }); [].forEach.call(ti.querySelectorAll('.pf-ti b, .pf-ti span'), function (e) { pfRO.observe(e); }); }
  }
  function pfFoodHtml() {
    var pg = protNow(), ym = Array.isArray(prefs().yemay) ? prefs().yemay.length : 0, row = function (act, ic, c, t, v) { return '<button type="button" class="rz-row pf-r" data-act="' + act + '"><span class="sl-ci fc-' + c + '" aria-hidden="true">' + ico(ic) + '</span><span class="m"><b>' + esc(t) + '</b></span><span class="v">' + esc(v) + '</span>' + ico('chev', 'r') + '</button>'; }; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    return '<h3 class="sl-grp">' + esc(T('pfGrpFood')) + '</h3><section class="rz-card pf-grp">' + row('ttopen', 'mlMoon', 'bl', T('ttRow'), ttName(ttMode())) + row('protg', 'muscle', 'gr', T('pgRow'), pg.g + ' ' + T('gram')) + (Y ? row('yqbel', 'shield', 'ac', T('ynT'), ym ? T('pfYmN', { n: ym }) : T('pfYmNone')) : '') + '</section>';
  }
  function pfField(k) {                              // plitka bosilsa — profil oynasi o'sha maydonga aylanadi
    openProfile(); var sel = { sex: '.rz-seg', age: '#peA', height: '#peH', weight: '#peW', goal: '#peG' }[k];
    setTimeout(function () { var e = sel && $('#rzSheet ' + sel); if (!e) return; var box = e.closest('[data-sld], .rz-f, .rz-seg') || e; try { box.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); } catch (x) {} if (k === 'goal' && e.focus) try { e.focus({ preventScroll: true }); } catch (x) {} box.classList.add('pf-hl'); setTimeout(function () { box.classList.remove('pf-hl'); }, 1400); }, 380);
  }
  function renderProfile() {
    if (PS.state === 0) loadPush(function () { if (view === 'profile' && !kit.sheetKind()) render(); });          // yangi foydalanuvchida kalit so'rovi faqat Profil ochilganda (boshqa joyda tarmoq so'rovi yo'q)
    var pr = st.profile, pl = planNow(), big = document.documentElement.classList.contains('fs-big'), curL = isCyr() ? 'cyr' : lang, th = themeNow();
    var row = function (act, ic, t1, t2) { return '<button type="button" class="rz-row" data-act="' + act + '">' + catIcon(ic) + '<span class="m"><b>' + esc(t1) + '</b>' + (t2 ? '<span>' + esc(t2) + '</span>' : '') + '</span>' + ico('chev', 'r') + '</button>'; }; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    var seg = function (act, key, opts, cur, label) { return segHtml(label || '', opts.map(function (o) { return { attrs: 'data-act="' + act + '" data-' + key + '="' + o[0] + '"', on: cur === o[0], text: o[1] }; })); }; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    var grp = function (k) { return '<h3 class="sl-grp">' + esc(T(k)) + '</h3>'; };          // Profil (v50): hero (ism, maqsad, 4 plitka, me'yor) → Ovqatlanish → Sozlamalar → Imkoniyatlar → Ilova → (eng pastda) Hisob va zaxira
    var h = pgHd(T('profT'), 'profile') + pfCardHtml();          // v50: hero · plitkalar · me'yor          // ism: faqat kirgan foydalanuvchida (mehmonda blok yo'q)
    h += pfFoodHtml();          // «Ovqatlanish»: Kun tartibi · Oqsil maqsadi · Yemaydiganlarim
    h += grp('pgSet');
    h += '<section class="rz-card sl-remc" id="remCard" aria-label="' + esc(T('sRem')) + '"><div class="rz-st">' + esc(T('sRem')) + '</div>' + remRowsHtml() + pushRowHtml(true) + hwRowHtml() + bxRowHtml() + '</section>';
    var qr = sman() ? '' : qaRowHtml(); if (qr || isNativeApp() || QA) h += '<section class="rz-card sl-qacard">' + qr + swSetHtml() + (sman() ? '' : qaWatchRowHtml()) + '</section>';
    h += '<section class="rz-card"><div class="rz-st">' + esc(T('sLangT')) + '</div>' + segHtml(T('sLang'), [{ attrs: 'data-act="lang" data-l="uz"', on: curL === 'uz', text: 'UZ' }, { attrs: 'data-act="lang" data-l="cyr"', on: curL === 'cyr', text: 'ЎЗ' }, { attrs: 'data-act="lang" data-l="ru"', on: curL === 'ru', text: 'RU' }], ' data-cyr="skip"') +
      '<div class="rz-st" style="margin-top:14px">' + esc(T('themeT')) + '</div>' + seg('theme', 't', [['auto', T('thAuto')], ['light', T('thLight')], ['dark', T('thDark')]], th, T('themeT')) +
      '<div class="rz-st" style="margin-top:14px">' + esc(T('sFont')) + '</div>' + segHtml(T('sFont'), [{ attrs: 'data-act="font" data-f="n"', on: !big, text: T('fN') }, { attrs: 'data-act="font" data-f="b"', on: big, text: T('fB') }]) + '</section>';
    h += '<section class="rz-card">' + row('intro', 'help', T('sIntro'), '') + '</section>';          // v69: «Tanishtiruvni qayta ko'rish» — panel o'rniga Sozlamalar ichida
    h += jokesCardHtml();
    h += '<section class="rz-card" id="mslSet"><div class="rz-st">' + esc(T('lolaSetT')) + '</div><p class="rz-p sm rz-mut">' + esc(T('lolaSetH')) + '</p>' + (MS && MS.say ? lolaPickHtml() : '') + '<div class="rz-st" style="margin-top:14px">' + esc(T('mslSetT')) + '</div>' + seg('mslmode', 'v', [['hazil', T('mslM_hazil')], ['jiddiy', T('mslM_jiddiy')], ['qattiq', T('mslM_qattiq')], ['off', T('mslM_off')]], mslMode(), T('mslSetT')) + '</section>';          // v123: maslahatchi qiyofasi, ismi va uslubi — bitta joyda (Profil); Maslahat'da faqat «Maslahatchini sozlash» havolasi
    h += grp('pgApp');
    h += '<section class="rz-card">' + (window.KalkiNative && KalkiNative.isAndroidBrowser() ? row('apk', 'download', T('apkT'), T('apkH')) : '') + news.row() + '<span class="rz-aboutrow">' + row('about', 'info', T('sAbout'), '') + '</span></section>';
    h += grp('pgAcc');
    h += '<section class="rz-card"><div class="rz-st">' + esc(T('profBackup')) + '</div>' + (inst.row() ? inst.row().html : '') + (akk.enabled() ? akk.rowHtml() + akk.more(bk.tgRow() + bk.cloudHtml() + akk.strictRow() + row('export', 'upload', T('sExp'), '') + row('import', 'download', T('sImp'), '') + bk.lastHtml()) + row('wipe', 'trash', T('sDel'), '') : bk.tgRow() + bk.cloudHtml() + akk.rowHtml() + row('export', 'upload', T('sExp'), '') + row('import', 'download', T('sImp'), '') + row('wipe', 'trash', T('sDel'), '') + bk.lastHtml()) + '</section>';
    h += (isNativeApp() ? '' : '<a class="sl-site" href="./" data-cyr="skip">Kalki.uz</a>') + '<p class="rz-priv">' + esc(T(akk.loggedIn && akk.loggedIn() ? 'pFootAcc' : (cloudOn() ? 'pFootCl' : 'pFoot'))) + ' <a href="' + (lang === 'ru' ? '/ru/maxfiylik' : '/maxfiylik') + '#kalkifit-ai">' + esc(T('pFootPv')) + '</a></p>' + (appVer ? '<button type="button" class="sl-ver" data-act="vertap" data-cyr="skip">KalkiFit ' + esc(appVer) + '</button>' : '');
    setMain(h); pfFit();
  }

  /* #rzMain: qayta chizishda faqat O'ZGARGAN bloklar almashtiriladi (bir xil kartalar joyida qoladi — animatsiya qayta o'ynamaydi, rasm qayta yuklanmaydi, «sakrash» yo'q).
     Bo'lim almashganda — to'liq. Taqqoslash elementning qo'yilgandagi HTML'i bilan (__h): keyin JS qo'shgan style/class farq hisoblanmaydi. */
  var mainView = '';
  function setMain(h) {
    if (TA) setTimeout(taClamp, 0);          // v114 C: uzun paragraflar 2 qatorda
    var m = $('#rzMain'); if (!m) return;
    var tpl = document.createElement('template'); tpl.innerHTML = h; var nw = [].slice.call(tpl.content.children);
    nw.forEach(function (e) { e.__h = e.outerHTML; });
    if (mainView !== view || m.children.length === 0) { mainView = view; m.innerHTML = ''; nw.forEach(function (e) { m.appendChild(e); }); return; }
    var old = [].slice.call(m.children), j = 0;
    for (var i = 0; i < nw.length; i++) {
      var o = old[j];
      if (o && o.__h === nw[i].__h) { j++; continue; }
      var k = -1; for (var q = j + 1; q < Math.min(old.length, j + 4); q++) if (old[q].__h === nw[i].__h) { k = q; break; }
      if (k >= 0) { for (; j < k; j++) m.removeChild(old[j]); j++; continue; }          // eski blok(lar) yo'qoldi
      if (o && nw[i + 1] && o.__h === nw[i + 1].__h) { m.insertBefore(nw[i], o); continue; }          // yangi blok qo'shildi
      if (o) { m.replaceChild(nw[i], o); j++; } else m.appendChild(nw[i]);
    }
    for (; j < old.length; j++) if (old[j].parentNode === m) m.removeChild(old[j]);
    [].slice.call(m.childNodes).forEach(function (c) { if (c.nodeType !== 1) m.removeChild(c); });
  }
  function render() {
    lang = langNow();
    $$('[data-k]').forEach(function (e) { if (!e.closest('#rzMain, #rzSheet')) e.textContent = T(e.getAttribute('data-k')); });          // faqat statik qobiq (nav va h.k.); ekran ichidagi data-k (nudge, klaviatura) — boshqa ma'noda, morph'da saqlangan tugunlar buzilmasin
    var lt0 = isCyr() ? 'ЎЗ' : lang.toUpperCase(), lb0 = $('#rzLang'); if (lb0) lb0.setAttribute('aria-label', lt0 + ' · Til / Язык');
    var ab = document.getElementById('rzAboutBack'); if (ab) ab.textContent = T('aboutBack');
    var lockUi = function (on) { ['#rzMain', '.rz-nav'].forEach(function (q) { var e = $(q); if (e) { e.inert = on; if (on) e.setAttribute('aria-hidden', 'true'); else e.removeAttribute('aria-hidden'); } }); };
    if (!st.setup) lockUi(true);
    if (!st.setup) { lockUi(true); if (needLangPick()) showLangPick(); else if (needIntro()) introFirst(); else showOnb(); return; }          // til → tanishtiruv (3 ekran, bir marta) → profil savollari
    lockUi(false); akk.check();
    var onb = $('#rzOnb'); if (onb && !onb.classList.contains('out')) onb.hidden = true;
    $$('.rz-tab').forEach(function (b) { var on = b.getAttribute('data-v') === view; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
    var title = { today: T('appName'), history: T('histT'), profile: T('profT'), advice: T('advT'), more: T('moreT') }[view]; var rtl = $('#rzTitle'); if (rtl) rtl.textContent = title; root.setAttribute('data-view', view);
    KD.mark(lang);
    var lt = $('#rzLangTxt'); if (lt) lt.textContent = isCyr() ? 'ЎЗ' : lang.toUpperCase();
    var ma = $('#mainAdd'); if (ma) ma.setAttribute('aria-label', T('mainAdd'));
    var main = $('#rzMain'), sc = main.scrollTop;
    if (mainView !== view) { Object.keys(ringMem).forEach(function (k) { if (k.indexOf('ml:') === 0) delete ringMem[k]; }); ringPend = {}; calFresh = true; setTimeout(function () { calFresh = false; }, 2600); }          // v63: ekran ochilganda halqalar 0 dan to'ladi (qayta chizishda emas)
    ({ today: renderToday, history: renderHistory, profile: renderProfile, advice: renderAdvice, more: renderMore })[view]();
    KD.mark(lang);          // sarlavha qayta chizilgach «Namuna» belgisi (taqdimot rejimi)
    main.classList.toggle('enter', enterNext); enterNext = false; main.scrollTop = sc;
    if (view === 'today') { if (!todayIn) { todayIn = true; staggerToday(); } else upIdx(); }
  }


  /* ================= 2-bosqich: hazillar, "Buni yesam-chi?", retsept, taqvim, rasm, taklif, qo'shimchalar ================= */
  kit.addIcons({
    bowl: 'M3 11h18a8 8 0 0 1-8 8h-2a8 8 0 0 1-8-8z M8 7c0-1 1-1 1-2 M12 7c0-1 1-1 1-2 M16 7c0-1 1-1 1-2',
    bcode: 'M4 5v14 M7 5v14 M11 5v14 M14 5v14 M17 5v14 M20 5v14 M9 5v14',
    lbl: 'M3 8V5a2 2 0 0 1 2-2h3 M16 3h3a2 2 0 0 1 2 2v3 M21 16v3a2 2 0 0 1-2 2h-3 M8 21H5a2 2 0 0 1-2-2v-3 M7 8v8 M10 8v8 M13 8v8 M16.500 8v8',          // yorliq: skaner ramkasi + shtrix-kod
    mlist: 'M9 6h11 M9 12h11 M9 18h11 M4.500 6h.010 M4.500 12h.010 M4.500 18h.010',          // menyu: nuqtali ro'yxat
    steps: 'M2.500 15.500v-2.200c0-.600.400-1.100 1-1.300l3.200-1 2.100-3.300c.300-.500.900-.600 1.400-.300l1.600 1.100c.600.400 1.300.700 2 .800l3.600.600c1.800.300 3.100 1.900 3.100 3.700v.900c0 .600-.400 1-1 1H3.500c-.600 0-1-.400-1-1z M2.500 19h19 M10.500 9.800l1.700 1.700 M13 11.200l1.600 1.400',          // qadam: krossovka
    clock: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M12 7v5l3 2', fish: 'M3 12c3-5 8-6 12-3l5-3v12l-5-3c-4 3-9 2-12-3z M7.500 11.500h.010', play: 'M8 5l11 7-11 7z', swap: 'M7 7h11 M15 4l3 3-3 3 M17 17H6 M9 14l-3 3 3 3',
    exr_yugurish: 'M15 4a1.500 1.500 0 1 0 .010 0 M8 20.500l3-6 3 2 2 4.500 M11 14.500l1-5.500 3 3 3 .500 M12 9l-4 1.500', exr_zal: 'M6.500 7v10 M17.500 7v10 M3.500 9.500v5 M20.500 9.500v5 M6.500 12h11',
    exr_velosiped: 'M3 17.500a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M15 17.500a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M6 17.500l4-7h6l2 7 M10 10.500l-1-3H7 M14 7.500h3', exr_futbol: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M12 8l3.500 2.500-1.300 4h-4.400l-1.300-4z M12 8V3 M15.500 10.500L20 9 M14.200 14.500l2.800 3.500 M9.800 14.500L7 18 M8.500 10.500L4 9',
    exr_suzish: 'M3 17c1.500 1 3 1 4.500 0s3-1 4.500 0 3 1 4.500 0 3-1 4.500 0 M3 21c1.500 1 3 1 4.500 0s3-1 4.500 0 3 1 4.500 0 3-1 4.500 0 M16 5a1.500 1.500 0 1 0 .010 0 M7 14l4-4 3 1 3 3', exr_uyda: 'M4 11l8-7 8 7 M6 10v10h12V10 M10 20v-5h4v5',
    exr_raqs: 'M9 18V6l10-2v12 M6.500 18a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0 M16.500 16a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0', exr_yoga: 'M12 3.500a1.500 1.500 0 1 0 .010 0 M12 8v5 M7 10l5 1 5-1 M4 18c3-1 5-3 8-3s5 2 8 3 M8 18l4-3 4 3',
    exr_kurash: 'M7 10c0-3 2-5 5-5s5 2 5 5v4c0 3-2 5-5 5H9l-2-3z M7 13h4', exr_voleybol: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M12 3c3 3 4 8 0 12 M3 12c4-3 9-2 12 2 M12 21c0-4 3-8 8-9',
    exr_ogir: 'M16 3l-5 9 M6 12h10l2 3-2 6H8l-2-6z', exr_boshqa: 'M12 5v14 M5 12h14',
    dumb: 'M6.500 7v10 M17.500 7v10 M3.500 9.500v5 M20.500 9.500v5 M6.500 12h11',          // mashg'ulot: gantel
    flag: 'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7',          // v129: Lucide flag
    watch: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 10v2.200l1.500 1 M9 3.500h6l.6 2.500H8.400z M9 20.500h6l.6-2.500H8.400z',
    star: 'M12 3.500l2.700 5.500 6 .900-4.400 4.200 1 6-5.300-2.800-5.300 2.800 1-6L3.300 9.900l6-.900z',
    dots: 'M5.500 12h.010 M12 12h.010 M18.500 12h.010', undo: 'M4 12a8 8 0 1 0 2.500-5.800 M4 4v5h5', bm: 'M6 4h12v17l-6-4-6 4z',
    kVeg: 'M15 4c1.5-1.5 3.5-1 4 0 M17 6l2-2 M15 9l2-1 M14 7 4.5 19.5c-.6.8.2 1.6 1 1L17 10a2.1 2.1 0 0 0-3-3z', kFruit: 'M12 7c-2.200-2-6.500-1.500-7 2.500C4.500 13 6.800 19.500 10 20c1 .200 1.500-.500 2-.500s1 .700 2 .500c3.200-.500 5.500-7 5-10.500C18.500 5.500 14.200 5 12 7z M12 7c0-2 1-3.500 3-4', kGrain: 'M12 21V9 M12 9c-2.500-1-3.500-3-3.500-5.500 2.200.300 3.500 2.300 3.500 5.500 M12 9c2.500-1 3.500-3 3.500-5.500-2.200.300-3.500 2.300-3.500 5.500 M12 14c-2.500-1-3.500-3-3.500-5 M12 14c2.500-1 3.500-3 3.500-5 M12 19c-2.500-1-3.500-3-3.500-5 M12 19c2.500-1 3.500-3 3.500-5', kSauce: 'M10 3h4v3l1.500 2.500V20a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V8.500L10 6z M8.500 12.500h7', kMilk: 'M8 3h8v3l2 3v12H6V9l2-3z M6 9h12 M10 14h4', kDrink: 'M6 4h12l-1.500 16a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1z M6.500 9h11', kBread: 'M5 11a7 4 0 0 1 14 0v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z M9 11v4 M12 10v5 M15 11v4', kFast: 'M4 11a8 5 0 0 1 16 0z M4 14h16 M5 17h14a1 1 0 0 1-1 2H6a1 1 0 0 1-1-2',
    mlSun: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 2v2 M12 20v2 M4.900 4.900l1.400 1.400 M17.700 17.700l1.400 1.400 M2 12h2 M20 12h2 M4.900 19.100l1.400-1.400 M17.700 6.300l1.400-1.400', mlBowl: 'M3 11h18a9 9 0 0 1-18 0z M8 7c0-1 1-1 1-2 M12 7c0-1 1-1 1-2 M16 7c0-1 1-1 1-2', mlMoon: 'M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z', mlSnack: 'M12 7c-2.200-2-6.500-1.500-7 2.500C4.500 13 6.800 19.500 10 20c1 .200 1.500-.500 2-.500s1 .700 2 .500c3.200-.500 5.500-7 5-10.500C18.500 5.500 14.200 5 12 7z M12 7c0-2 1-3.500 3-4', trash: 'M4 7h16 M10 11v6 M14 11v6 M6 7l1 13h10l1-13 M9 7V4h6v3',
    mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z M5 11a7 7 0 0 0 14 0 M12 18v3 M9 21h6', kSalat: 'M3 12h18a9 9 0 0 1-18 0z M8 12c0-3 2-5 4-6 M12 12c0-2 1-4 3-5 M15.500 12c0-1.500 1-3 2.500-3.500', kShorva: 'M3 11h18a9 9 0 0 1-18 0z M9 7.500c-1-1 1-2 0-3.500 M13 7.500c-1-1 1-2 0-3.500 M17 7.500c-1-1 1-2 0-3.500', kGosht: 'M14.500 4a5.500 5.500 0 0 1 5.500 5.500c0 3.500-3.500 5.500-6.500 5.500l-2.500 2.500a2.200 2.200 0 1 1-3 3 2.200 2.200 0 1 1-3-3 2.200 2.200 0 1 1 3-3L10.500 12c0-3.500 1.500-8 4-8z', kZakuska: 'M3 15h18a9 4 0 0 1-18 0z M12 4v7 M9.500 4v3.500a2.500 2.500 0 0 0 5 0V4', kDesert: 'M4 20h16 M5 20v-7h14v7 M5 15.500c2.300 1.200 4.700 1.200 7 0s4.700-1.200 7 0 M12 13V9.500 M12 7v.01', chat: 'M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', img: 'M4 5h16v14H4z M4 16l5-5 4 4 3-3 4 4 M9 9.500h.01', cam: 'M4 8h3l2-3h6l2 3h3v11H4z M12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z', pill: 'M10.500 3.500l10 10a4.200 4.200 0 0 1-6 6l-10-10a4.200 4.200 0 0 1 6-6z M8 9l6 6',
    sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M4.900 4.900l1.400 1.400 M17.700 17.700l1.400 1.400 M4.900 19.100l1.400-1.400 M17.700 6.300l1.400-1.400', leaf: 'M5 19c0-8 5-13 14-14 0 9-5 14-13 14 M5 19c2-4 5-7 9-9', bolt: 'M13 3L5 13h6l-1 8 8-10h-6z',
    bone: 'M7 8.500a2.500 2.500 0 1 1 3.500-3L16 11l.5.500a2.500 2.500 0 1 1 3 3.500L13 20a2.500 2.500 0 1 1-3-3.500z', muscle: 'M5 15c0-4 3-7 7-7 2 0 3 1 3 3 0 1.500-1 2-2 2.500 3 0 5 1.500 5 4v1H8c-2 0-3-1.500-3-3.500z', book: 'M4 5h7a3 3 0 0 1 3 3v11a3 3 0 0 0-3-3H4z M20 5h-3a3 3 0 0 0-3 3v11a3 3 0 0 1 3-3h3z',
    cloud: 'M7 18h10a4 4 0 0 0 .5-7.970A6 6 0 0 0 6.100 9.100 4.500 4.500 0 0 0 7 18z',
    cal2: 'M7 5h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z M8 3v4 M16 3v4 M4 10h16', trash: 'M5 7h14 M9 7V4h6v3 M7 7l1 13h8l1-13', warn: 'M12 3l10 18H2z M12 10v5 M12 18h.01'
  });
  var MQ = window.KalkiMaqsadUI || null;          // v117 «Aniq maqsad» (assets/kalkifit-maqsad.js)
  var Y = window.KalkiYeymizUI, R = window.KalkiRetseptUI, IN = window.KalkiIntroUI, KD = window.KalkiDemo || { on: false, mark: function () {} }, G = window.KalkiFitGaplar, masofa = null, masofaState = 0, supp = null, suppState = 0;
  /* ---------- O'RNIGA (oqsilga boy o'rinbosar) va «Oqsil manbalari» ---------- */
  var OR = window.KalkiOrinbosar, orState = 0, orTable = null, orTags = null, orBy = null, orWait = [];
  function loadOr(cb) {
    if (!OR) return; if (orState === 2) { if (cb) cb(); return; } if (cb) orWait.push(cb); if (orState === 1) return; orState = 1;
    var left = Y ? 3 : 2, done = function () { if (--left) return; orState = 2; var w = orWait; orWait = []; w.forEach(function (f) { f(); }); }, fail = function () { orState = 0; orWait = []; };
    loadJson('/data/orinbosar.json', function (j) { orTable = j; done(); }, fail); loadJson('/data/oqsil-manba.json', function (j) { orTags = j; done(); }, fail); if (Y) Y.load(done);
  }
  function orIndex() { if (!orBy || orBy.__db !== db) { orBy = OR.index(db || []); orBy.__db = db; } return orBy; }
  function orKeyOf(f, vr) { if (!f) return null; var id = f.al ? f.al.f : f.id; var v = f.al ? f.al.v : vr; return v ? id + '#' + v : id; }
  function orSrc(o) {                                  // joriy taom + porsiya: { key, sp } (qoida: assets/orinbosar-core.js); karta ko'rinmasligi kerak bo'lsa null
    if (!OR || orState !== 2 || !db || prefs().orin === false || fd.mode !== 'portion' || fd.editId != null || fd.obFrom || !o.food || o.food.custom || o.base) return null;
    var key = o.fam ? o.fam.id + '#' + o.food.vr : o.food.id, by = orIndex(), sv = OR.valuesOf(by, key); if (!sv || !orTable.manba[sv.id]) return null;
    if (OR.tegOf(orTags, key) !== 'qizil' && !(sv.f >= 14)) return null;
    var vv = vOf(o.unit), sp = (vv || o.unit === 'g100') ? { u: null, g: pwGrams(o), n: 1 } : { u: o.unit, g: pwUg(o, o.unit), n: o.qty };
    return { key: key, sp: sp };
  }
  function orAlts(o) { var s = orSrc(o); if (!s) return []; var l = OR.alternatives(orIndex(), orTable, s.key, s.sp); return Y ? Y.filterAlts(l) : l; }       // «Yemaydiganlarim» cheklovi shu yerda qo'llanadi
  function yzRemaining() { var r = yzRemFull(); return r ? r.k : null; }          // v48: tartib bo'lsa — HOZIRGI ovqat vaqtining qolgan budjeti (kunlik qoldiq emas)
  function yzRemFull() {                            // «Nima yesam»: qolgan kkal va oqsil ({ k, p, m, lab }); tartib bo'lsa — hozirgi ovqat vaqti uchun; profil yo'q — null
    if (!st || !st.setup) return null; var t = todayStr(), pl = planNow(), x = S.dayOf(st, t) || { food: [], steps: 0 }, tot = S.sumEntries(x.food), k = S.dayBalance(st, t, tot.kcal).remaining, pg = protNow();
    var mb = mbOf(t); if (mb && mb.now && mb.meals[mb.now].left >= 100) { /* hozirgi ovqat budjeti deyarli tugagan bo'lsa — kunlik qoldiq (tavsiya ma'nosiz bo'lmasin) */ var m = mb.now, sh = protShare(tot, pg, mb), lb = T('mlD_' + m); return { k: Math.min(k, mb.meals[m].left), p: sh.m === m ? sh.part : 0, m: m, lab: lang === 'ru' ? lb.charAt(0).toUpperCase() + lb.slice(1) : lb.charAt(0).toUpperCase() + lb.slice(1) }; }
    return { k: k, p: Math.max(0, Math.round(pg.g - tot.p)) };
  }
  function ppLog(it) {                               // «Uyda» retsepti: «Yedim» — kundalikka bitta yozuv (kkal/BJU tarkibdan hisoblangan, «taxminiy»); varaq yopiladi, hazil shundan keyin ko'rinadi
    var t = todayStr(), ml = mealNow(), pa = prefs(), e = S.addFood(st, t, { fid: null, name: String(it.name).slice(0, 80), meal: ml, unit: 'porsiya', qty: it.qty, g: it.g, kcal: it.k, p: it.p, f: it.f, c: it.c, est: true, ifid: it.ifid || '', ts: nowTs() });
    var prev = pa.ppAte; pa.ppAte = (Array.isArray(prev) ? prev : []).concat([[t, it.id]]); var lim = Dt.addDays(t, -3); pa.ppAte = pa.ppAte.filter(function (z) { return z[0] >= lim; }).slice(-30);          // faqat bugun/kecha kerak (takrorlanmasin)
    kit.closeSheet(); commit(); vib(); toast(T('ppAteDone', { x: it.name }), function () { S.removeFood(st, t, e.id); pa.ppAte = (pa.ppAte || []).filter(function (z) { return !(z[0] === t && z[1] === it.id); }); commit(); }, true); jokeAfter('food', {});
  }
  /* «Nima yesam ekan?» [+]: bir bosishda 1 porsiya (qo'shish oqimidagi [+] kabi: ✓ bo'ladi, oyna ochiq qoladi, toast'da «Bekor qilish», qayta bosilsa — bekor; hazil oyna yopilgach) */
  var yzAdded = {};
  function yzAddToggle(key, nm, build) {
    var t = todayStr();
    if (yzAdded[key]) { S.removeFood(st, t, yzAdded[key]); delete yzAdded[key]; commit(); kit.hideToast(); if (Y) Y.redraw(); return; }
    var e = build(); if (!e) return; e.meal = mealNow(); if (!e.ts) e.ts = nowTs(); var it = S.addFood(st, t, e); yzAdded[key] = it.id; commit(); vib(); if (Y) Y.redraw();
    toast(T('aAdded', { x: nm }), function () { S.removeFood(st, t, it.id); delete yzAdded[key]; commit(); if (Y) Y.redraw(); }, true, 3000); afterWater(); jokeAfter('food', {});
  }
  function yzQuickRecipe(key, it) {
    yzAddToggle(key, it.name, function () { var pa = prefs(), t = todayStr(), lim = Dt.addDays(t, -3); pa.ppAte = (Array.isArray(pa.ppAte) ? pa.ppAte : []).concat([[t, it.id]]).filter(function (z) { return z[0] >= lim; }).slice(-30); return { fid: null, name: String(it.name).slice(0, 80), unit: 'porsiya', qty: 1, g: it.g, kcal: it.k, p: it.p, f: it.f, c: it.c, est: true, ifid: it.ifid || '' }; });
  }
  function yzQuickKey(key, fkey, por, half) {          // Kafeda / Buyurtma: ko'rsatilgan porsiya (yoki yarmi)
    var s = OR.split(fkey), f = foodById(s.id); if (!f) return; var b = f.al ? foodById(f.al.f) : f, o = {}; if (!prepFood(o, s.id, s.v && b && b.fam ? S.famSelOf(b, s.v) : null)) return;
    if (por) { if (por.u && o.food.u.some(function (u) { return u[0] === por.u; })) { o.unit = por.u; o.qty = por.n || 1; } else if (por.g > 0) { o.unit = 'g100'; o.qty = Math.max(10, Math.round(por.g / 10) * 10); } }
    if (half) o.qty = o.unit === 'g100' ? Math.max(10, Math.round(o.qty / 20) * 10) : o.qty / 2;
    yzAddToggle(key, nameOf(o.fam || o.food) + ' · ' + pwSumQ(o), function () { return entryOf(o); });
  }
  function ppSaveTpl(name, item) {                   // «Odatdagi ovqatlarim»ga: bitta qator (porsiya bilan)
    var t = S.addTemplate(st, name, [item], mealNow()); if (!t) { toast(T('tplFull')); return; } vib(); commit();
    toast(T('ppSaved', { x: t.name }), function () { S.removeTemplate(st, t.id); commit(); }, true);
  }
  function yzFd(key, por) {                           // taom oynasi: ko'rsatilgan porsiya (birlik + miqdor yoki gramm) oldindan tanlangan
    var s = OR.split(key), f = foodById(s.id); if (!f) return false; var b = f.al ? foodById(f.al.f) : f; pickFood(s.id, s.v && b && b.fam ? S.famSelOf(b, s.v) : null);
    if (por) { if (por.u && fd.food.u.some(function (u) { return u[0] === por.u; })) { fd.unit = por.u; fd.qty = por.n || 1; } else if (por.g > 0) { fd.unit = 'g100'; fd.qty = Math.max(10, Math.round(por.g / 10) * 10); } }
    return true;
  }
  function yzPick(key, back, por) { openAdd({}); fd.yBack = back; if (yzFd(key, por)) setSheet(portionHtml()); }                       // porsiya oynasi: Orqaga — chaqirgan oynaga (Bugun nima yeymiz? / Baliq kuni)
  function menuLog(c) {                                // «Menyudan tanlash»: kundalikka ASL menyu nomi bilan (kkal bazadan; tarkibdan yig'ilgan bo'lsa — «taxminiy»)
    var t = todayStr(), ml = mealNow();
    var e = S.addFood(st, t, { fid: null, name: String(c.asl || c.nom).slice(0, 80), meal: ml, unit: null, qty: 1, g: c.g || 0, kcal: Math.round(c.k), p: c.p || 0, f: c.f || 0, c: c.c || 0, est: !!c.est, ifid: c.ifid || '', ikat: c.bolim || '', src: 'menyu', ts: Date.now() });
    aiFEnd(true); kit.closeSheet(); commit(); vib(); stEv('ovqat_qoshildi', 'menyu'); toast(T('yzMeal_' + ml), function () { S.removeFood(st, t, e.id); commit(); }, true); jokeAfter('food');
  }
  function yzLog(key, por) { var ml = mealNow(); fd = { saveMsg: T('yzMeal_' + ml), date: todayStr(), meal: ml, mode: 'search', q: '', food: null, unit: null, qty: 1, editId: null, items: [], busy: false }; if (yzFd(key, por)) fSave(); }   // bir bosishda: ko'rsatilgan porsiya bilan yoziladi (Bekor qilish tugmasi bilan)
  function nativeBack() {                            // Android «Orqaga» (KalkiNative.back): oyna → ichki qadam orqaga / yopish; slayd, yo'l-yo'riq — yopiladi; boshqa bo'lim → Bugun; Bugun → 'home' (ilova ikki bosishda chiqadi)
    if (HK) { HK.close(); return 'overlay'; }
    if (AF && AF.isOpen()) { AF.close(); return 'overlay'; }          // v54: «Afsona yoki haqiqat?»          // «Haftangiz» hikoyasi
    if (ftOpenNow() && ftPath) { ftPath = null; ftEl.dr.innerHTML = ftDrawerHtml(); ftEl.dr.scrollTop = 0; return 'overlay'; }          // v69: yo'l ichida «orqaga» — 4 yo'lga qaytadi
    if (closeFeats()) return 'overlay';                // «Imkoniyatlar» paneli
    if (Y && Y.backStep && Y.backStep()) return 'step';          // «Nima yesam ekan?»: retsept sahifasi / «Uyda nima bor?» → ro'yxat
    if (IN && IN.isOpen && IN.isOpen()) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return 'overlay'; }
    if (kit.tipsOn()) { kit.tipsEnd(); return 'overlay'; }
    var yg = $('#ygOk'); if (yg) { yg.click(); return 'overlay'; }
    var mm2 = $('#kqMM'); if (mm2 && !mm2.hidden) { mealMenu(false); return 'step'; }
    if (kit.sheetKind() === 'add' && fd && !fd.yBack && fd.editId == null) { if (fd.mode === 'portion' || fd.mode === 'custom' || fd.mode === 'tpl') { backToSearch(); return 'step'; } if (fd.mode === 'search' && fd.q.trim()) { fd.q = ''; var qi = $('#fdQ'); if (qi) { qi.value = ''; qi.blur(); } refreshRes(); return 'step'; } }          // porsiya → qidiruv; natijalar → 1-ekran
    var sh = $('#rzSheet'); if (sh && !sh.hidden && kit.sheetKind()) { var b = sh.querySelector('.rz-sh-h > .rz-x:first-child:not([data-act=sheetclose]), .sl-yh > .sl-x'); if (b) { b.click(); return 'step'; } kit.closeSheet(); return 'sheet'; }
    var ob = $('#rzOnb'); if (ob && !ob.hidden) { var bb = ob.querySelector('[data-act=obback]'); if (bb) { bb.click(); return 'onb'; } return 'home'; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    if (view !== 'today') { var tb = $('[data-act=tab][data-v=today]'); if (tb) { tb.click(); return 'tab'; } }
    return 'home';
  }
  function openExternal(url) { try { if (window.KalkiNative && KalkiNative.openUrl(url)) return true; var C = window.Capacitor; if (C && C.Plugins && C.Plugins.Browser && C.Plugins.Browser.open) { C.Plugins.Browser.open({ url: url }); return true; } if (window.cordova && window.cordova.InAppBrowser) { window.cordova.InAppBrowser.open(url, '_system'); return true; } } catch (e) {} return false; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */          // APK (Capacitor/Cordova): tashqi brauzerda; veb/TWA: havolaning o'zi target=_blank rel=noopener
  function orFishKey(f, o) { if (!OR || orState !== 2 || !f) return false; var key = orKeyOf(f, o && o.fam ? f.vr : null); return OR.tegOf(orTags, key) === 'baliq'; }
  function orName(a) { var f = foodById(a.id); if (!f) return a.id; var lb = a.v && f.fam ? S.famLabel(f, a.v, null, lang) : ''; return nameOf(f) + (lb ? ' · ' + lb : ''); }
  function orSign(x) { return (x > 0 ? '+' : '−') + Math.abs(Math.round(x)); }
  function orDesc(a) {                                // faktik, baholamasdan: «oqsil +9 g, yog' −12 g» (|oqsil farqi| < 2 g bo'lsa «deyarli bir xil»)
    var parts = [OR.deyarli(a.dp) ? T('orP_same') : T(a.dp > 0 ? 'orP_up' : 'orP_down', { x: Math.abs(Math.round(a.dp)) })];
    if (Math.abs(a.df) >= 3) parts.push(T('orF', { x: orSign(a.df) })); else parts.push(T('orK', { x: orSign(a.dk) }));
    return parts.join(', ');
  }
  function orCardHtml() {
    var o = fd, l = orAlts(o); if (!l.length) return ''; if (Y && !fd.orSeen) { fd.orSeen = true; Y.count('orinbosar_korsatildi'); }
    var row = function (a, i, main) { return '<button type="button" class="sl-or-b' + (main ? ' main' : '') + '" data-act="orgo" data-i="' + i + '" aria-label="' + esc(T('orLine', { n: orName(a), d: orDesc(a) })) + '"><span class="m">' + (main ? '<small>' + esc(T('orLine', { n: '', d: '' }).replace(/\s*—\s*$/, '')) + '</small>' : '') + '<b>' + esc(orName(a)) + '</b><span>' + esc(orDesc(a)) + '</span></span>' + ico('chev', 'r') + '</button>'; };
    return '<div class="sl-or" id="orCard">' + row(l[0], 0, true) + (Y ? Y.varBtn() : (l.length > 1 ? '<button type="button" class="sl-txtbtn" data-act="ormore" aria-expanded="' + !!fd.orMore + '">' + esc(T(fd.orMore ? 'orLess' : 'orMore')) + '</button><div class="sl-or-more"' + (fd.orMore ? '' : ' hidden') + '>' + l.slice(1).map(function (a, i) { return row(a, i + 1, false); }).join('') + '</div>' : '')) + '</div>';
  }
  function orRefresh() { var b = $('#orBox'); if (b) b.innerHTML = orCardHtml(); }
  function orApply(a) {                              // o'rinbosarni tanlash: xuddi shu porsiya bilan portion oynasi (shu oynada, Orqaga yo'q)
    var meal = fd.meal, date = fd.date, f = foodById(a.id); if (!f) return;
    pickFood(a.id, a.v && f.fam ? S.famSelOf(f, a.v) : null);
    if (a.u && fd.food.u.some(function (u) { return u[0] === a.u; })) { fd.unit = a.u; fd.qty = a.n; } else { fd.unit = 'g100'; fd.qty = Math.max(10, Math.round(a.g / 10) * 10); }
    fd.meal = meal; fd.date = date; fd.obFrom = 1; setSheet(portionHtml());
  }
  function orGo(i) { var l = orAlts(fd), a = l[i]; if (!a) return; if (Y) Y.count('orinbosar_tanlandi'); orApply(a); }
  /* ---------- «BALIQ KUNI» eslatmasi (Web Push) ---------- */
  var PS = { state: 0, on: false, key: null, wait: [] };
  /* Android ilovasi ichida (KalkiNative): Web Push o'rniga LOKAL haftalik bildirishnoma (tanlangan kun, 11:00; server kerak emas) */
  var NAT = window.KalkiNative && KalkiNative.isApp() && KalkiNative.notif.ok() ? KalkiNative : null, NS = { perm: 'prompt' };
  function natTr(x) { return isCyr() && window.KalkiTranslit ? KalkiTranslit.translit(String(x).replace(/[‘’ʻ`´]/g, "'")) : x; }
  (function () {          // v105: ЎЗ rejimida HAR canvas matni (ulashish rasmlari: kun kartasi, natija, retsept, Haftangiz, afsona) kirillda; URL va kirill matn o'zgarmaydi
    var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype; if (!P || P.__kfTr) return; P.__kfTr = 1; var F = P.fillText, SF = P.strokeText, M = P.measureText;
    var tr = function (t) { t = String(t); return /^[\w.-]+\.(uz|com|org)(\/\S*)?$/i.test(t) || !/[A-Za-z]/.test(t) ? t : natTr(t); };
    P.fillText = function (t) { var a = [].slice.call(arguments); if (isCyr()) a[0] = tr(t); return F.apply(this, a); };
    P.strokeText = function (t) { var a = [].slice.call(arguments); if (isCyr()) a[0] = tr(t); return SF.apply(this, a); };
    P.measureText = function (t) { return M.call(this, isCyr() ? tr(t) : t); };
  })();
  function natOpts() { return { day: Y ? Y.kunBugun() : 3, hour: 11, title: 'KalkiFit', body: natTr(T('bkMsg')), url: (lang === 'ru' ? '/ru/kalkifit' : '/kalkifit') + '?baliq=1' }; }
  function natResched() { if (!NAT) return; var q = prefs().push; if (!q || !q.local) return; if (prefs().baliqOff || (Y && Y.avoids('baliq'))) { NAT.notif.disable(); return; } NAT.notif.schedule(natOpts()).catch(function () {}); }
  function loadPush(cb) {
    if (PS.state === 2) { if (cb) cb(); return; } if (cb) PS.wait.push(cb); if (PS.state === 1) return; PS.state = 1;
    var fin = function () { PS.state = 2; var w = PS.wait; PS.wait = []; w.forEach(function (f) { f(); }); };
    loadJson('/api/push/kalit', function (j) { PS.on = !!(j && j.yoqilgan && j.kalit); PS.key = j && j.kalit || null; fin(); }, function () { PS.on = false; fin(); });
  }
  function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  /* v122: isIOS() — bitta ta'rif (pastda, try bilan); bu yerdagi takror e'lon olib tashlandi (no-redeclare: ikkinchisi baribir birinchisini almashtirardi) */
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  function appDays() { if (/\.pages\.dev$/.test(location.hostname)) { if (/[?&]pushtest=1\b/.test(location.search) && !prefs().pushTest) { prefs().pushTest = true; save(); } return 99; } return st && st.created ? Math.floor((Date.now() - st.created) / DAY_MS) : 0; }          // FAQAT *.pages.dev preview'da: 3-kun sharti o'chiq (sinash oson; ?pushtest=1 bayrog'i ham yoziladi). kalki.uz'da e'tiborsiz
  function pushStatus() {                              // 'na' (server/brauzer qo'llamaydi) | 'ios' (avval Bosh ekran) | 'denied' | 'on' | 'off'
    if (NAT) { if (NS.perm === 'denied') return 'denied'; var q0 = prefs().push; if (q0 && q0.on && q0.local && NS.perm !== 'granted' && NS.loaded) return 'denied'; return q0 && q0.on && q0.local ? 'on' : 'off'; }          // v83: «yoqilgan» deb belgilangan, lekin tizim ruxsati yo'q (qayta o'rnatish) — jim ishlamaydi: ogohlantirish
    if (PS.state !== 2 || !PS.on) return 'na'; if (isIOS() && !standalone()) return 'ios'; if (!pushSupported()) return 'na';
    if (Notification.permission === 'denied') return 'denied'; var p = prefs().push; return p && p.on ? 'on' : 'off';
  }
  function urlB64(k) { var pad = '='.repeat((4 - k.length % 4) % 4), b = atob((k + pad).replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; }
  function pushPost(sub, bk) { /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */          // v88: obuna faqat ovqat eslatmasi uchun bo'lsa — «Baliq kuni» yuborilmaydi (baliqsiz)
    return fetch('/api/push/obuna', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ obuna: sub.toJSON(), til: isCyr() ? 'cyr' : lang, baliqsiz: !!(Y && Y.avoids('baliq')) || !(bk || (prefs().push && prefs().push.on && !prefs().push.local)), kun: Y ? Y.kunBugun() : 3, hafta: hwOn() }) }).then(function (r) { if (!r.ok) throw new Error('push ' + r.status); return r; }); }
  function pushEnable() {                              // FAQAT foydalanuvchi bosganda (ruxsat so'rash bosishga bog'langan)
    var fail = function () { toast(T('bkErr')); };
    if (NAT) { NAT.notif.enable(natOpts()).then(function (r) { if (r === 'on') { stEv('baliq_kuni_obuna'); NS.perm = 'granted'; prefs().push = { on: true, local: true, t: Date.now() }; delete prefs().pushNo; commit(); toast(T('bkDone')); } else { if (r === 'denied') NS.perm = 'denied'; prefs().pushNo = Date.now(); commit(); } }).catch(fail); return; }
    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') { prefs().pushNo = Date.now(); commit(); return; }
      return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64(PS.key) }); }); })
        .then(function (sub) { return pushPost(sub, true).then(function () { stEv('baliq_kuni_obuna'); prefs().push = { on: true, ep: sub.endpoint, t: Date.now() }; delete prefs().pushNo; commit(); toast(T('bkDone')); }); });
    }).catch(fail);
  }
  /* v83: bildirishnoma ruxsati ilova oldinga qaytganda qayta tekshiriladi; yoqilgan-lekin-ruxsatsiz holat bir marta hisobga olinadi, qaytsa eslatmalar qayta rejalanadi */
  function pushWatch() {
    var q0 = prefs().push, lost = !!(q0 && q0.on && q0.local && NS.perm !== 'granted');
    if (lost && !prefs().pushLost) { prefs().pushLost = todayStr(); save(); stEv('qadam_ruxsat', 'bildirishnoma_yoq'); }
    else if (!lost && prefs().pushLost) { delete prefs().pushLost; save(); stEv('qadam_ruxsat', 'bildirishnoma_qaytdi'); }
  }
  function pushFix() {
    if (!NAT) return; var t0 = Date.now();
    NAT.notif.enable(natOpts()).then(function (r) {
      if (r === 'on') { NS.perm = 'granted'; natResched(); hwResched(); plResched(); pushWatch(); toast(T('bkDone')); }
      else { NS.perm = r === 'denied' ? 'denied' : NS.perm; if (Date.now() - t0 < 900) { stEv('qadam_ruxsat', 'sozlamaga_otdi'); (KalkiNative.qadam.sozlama ? KalkiNative.qadam.sozlama() : Promise.resolve(false)).then(function (ok) { if (!ok) toast(T('bkDen3')); }); } }
      if (view === 'profile' && !kit.sheetKind()) render();
    }).catch(function () {});
  }
  function pushDisable() { stEv('baliq_kuni_bekor');
    if (NAT || (prefs().push && prefs().push.local)) { if (NAT) NAT.notif.disable(); prefs().push = null; commit(); toast(T('bkDoneOff')); return; }
    var ep = prefs().push && prefs().push.ep; prefs().push = null; commit(); toast(T('bkDoneOff'));
    /* v88: ovqat eslatmalari shu obunada bo'lsa — obuna qoladi, faqat baliq belgisi o'chadi */
    if (!pushSupported()) return; if (remC().on) { navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) { if (sub) return pushPost(sub); }).catch(function () {}); return; } navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) { if (!sub) return; ep = sub.endpoint; return sub.unsubscribe(); })
      .then(function () { if (ep) return fetch('/api/push/ochir', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: ep }) }); }).catch(function () {});
  }
  function pushSync() {                                // yoqilgan bo'lsa: haftada bir marta serverdagi obuna (til, akkaunt ulanishi) yangilanadi; brauzerda obuna yo'qolgan bo'lsa — o'chirilgan deb belgilanadi
    var p = prefs().push, til = isCyr() ? 'cyr' : lang; if (p && p.local) return; if (!p || !p.on || !pushSupported() || (Date.now() - (p.sync || 0) < 7 * DAY_MS && (p.til || til) === til)) return; p.sync = Date.now(); p.til = til;          // v105: til almashsa — darhol (push havolasi va matni yangi tilda)
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) { if (!sub) { prefs().push = null; commit(); return; } return pushPost(sub).then(function () { save(); }); }).catch(function () {});
  }
  function pushResync() {                              // «Baliq yoqtirmayman» / «Boshqa kun» o'zgarsa: serverdagi obuna belgisi darrov yangilanadi (jim; xato bo'lsa haftalik sinxron tuzatadi)
    if (NAT) { natResched(); return; }
    var p = prefs().push; if (!p || !p.on || !pushSupported()) return; p.sync = 0;
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) { if (sub) return pushPost(sub); }).catch(function () {});
  }
  function pushAskDue() { var no = prefs().pushNo; return !(no && Date.now() - no < 30 * DAY_MS); }
  function swHtml(on, act, label, off, extra) { return '<button type="button" class="sl-sw' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" aria-label="' + esc(label) + '" data-act="' + act + '"' + (extra || '') + (off ? ' disabled aria-disabled="true"' : '') + '><i aria-hidden="true"></i></button>'; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  function pushRowHtml(card) {                             // Profil → Eslatmalar: «🐟 Baliq kuni» qatori — o'ngda kun («Pay») va switch; qator bosilsa — kun tanlash oynasi
    var s0 = NAT || PS.state === 2 ? pushStatus() : 'load', on = s0 === 'on', can = s0 === 'on' || s0 === 'off';
    var line = { ios: 'bkIos2', denied: NAT ? 'bkDen3' : 'bkDen2', na: 'bkNA2' }[s0];          // faqat muammo bo'lsa — qator ostida qisqa izoh
    return '<div class="sl-remr" id="pushRow"><button type="button" class="sl-remm" data-act="fwdaysheet"><span class="ic" aria-hidden="true">' + ico('fish') + '</span><span class="t"><b class="sl-bkT">' + esc(T('bkT2')) + '</b>' + (line ? '<small class="sl-bkL">' + esc(T(line)) + '</small>' + (NAT && s0 === 'denied' ? '<span class="sl-bkfix" role="button" tabindex="0" data-act="pushfix">' + esc(T('pushFixBtn')) + '</span>' : '') : '') + '</span><span class="v" id="pushDay">' + esc(Y ? Y.kunQisqa() : '') + '</span>' + ico('chev', 'r') + '</button>' + swHtml(on, !can ? 'pushna' : (on ? 'pushoff' : 'pushon'), T('bkT2'), !can) + '</div>';
  }
  function pushOfferHtml() {                           // Kun yakuni: BITTA taklif; «Hozir emas» — 30 kun so'ramaydi
    if (appDays() < 3 || !pushAskDue()) return ''; var s0 = pushStatus(); if (s0 !== 'off' && s0 !== 'ios') return '';
    return '<section class="rz-card sl-poff" id="pushOffer"><b>' + esc(T('bkAsk')) + '</b><p class="rz-p sm">' + esc(T(s0 === 'ios' ? 'bkIos' : 'bkAskH')) + '</p><div class="rz-actions">' + (s0 === 'ios' ? '' : '<button type="button" class="rz-btn ghost sm" data-act="pushno">' + esc(T('bkNo')) + '</button><button type="button" class="rz-btn primary sm" data-act="pushon">' + esc(T('bkOn')) + '</button>') + (s0 === 'ios' ? '<button type="button" class="rz-btn primary sm" data-act="pushno">' + esc(T('bkOk')) + '</button>' : '') + '</div></section>';
  }
  function fishDay(t) { return !!(Y && st.setup && S.weekdayIdx(t) === Y.kunBugun() && !prefs().baliqOff && !Y.avoids('baliq')); }     // tanlangan kun (tanlanmagan bo'lsa payshanba); «Baliq yoqtirmayman» / Yemaydiganlarim → yo'q
  var FISH_SVG = '<svg viewBox="0 0 48 28" aria-hidden="true"><path d="M3 14c5-8 13-11 21-11 8 0 13 5 16 11-3 6-8 11-16 11C16 25 8 22 3 14z" fill="currentColor"/><path d="M38 14l9-8v16z" fill="currentColor" opacity=".8"/><circle cx="12" cy="12" r="2" fill="var(--bg,#fff)"/><path d="M20 8c2 3 2 9 0 12" stroke="var(--bg,#fff)" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".55"/></svg>';
  function fishChipHtml(t) { return fishDay(t) ? '<button type="button" class="sl-fishchip' + (fishSwimOn ? ' sw' : '') + '" id="fishChip" data-act="baliqgo"><span aria-hidden="true">' + ico('fish') + '</span>' + esc(T('fcT')) + '<i aria-hidden="true">›</i></button>' : ''; }
  var fishSwimOn = false;
  function infoTitle(title, text, attrs) { return '<div class="rz-st sl-sti"' + (attrs || '') + '><span>' + esc(title) + '</span><button type="button" class="sl-infob" data-cyr="skip" data-act="ibtog" aria-expanded="false" aria-label="ⓘ ' + esc(title) + '">i</button></div><p class="sl-ibx" hidden>' + esc(text) + '</p>'; }      // Profil: bo'lim sarlavhasi + «ⓘ» (izoh bosilganda ochiladi)
  function fishSwim(t) {                               // baliq kuni: ekran tepasidan BIR MARTA (kuniga) suzib o'tadi va chipga aylanadi; faqat transform/opacity; reduced-motion — faqat chip
    if (!fishDay(t) || prefs().fishSwim === t || fishSwimOn) return; prefs().fishSwim = t; save();
    var chip = $('#fishChip'); if (reduce || !chip || !document.body.animate) return;
    fishSwimOn = true; chip.classList.add('sw');
    setTimeout(function () {
      var c = $('#fishChip'); if (!c || view !== 'today') { fishSwimOn = false; if (c) c.classList.remove('sw'); return; }
      var r = c.getBoundingClientRect(), vw = window.innerWidth, f = document.createElement('div'); f.className = 'sl-fishswim'; f.innerHTML = FISH_SVG; (document.querySelector('.rz.sl') || document.body).appendChild(f);
      var x0 = vw + 20, x1 = r.left + 2, y = Math.max(8, r.top - 46), ks = [], n = 8;
      for (var i = 0; i <= n; i++) { var k = i / n, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, yy = i === n ? r.top + (r.height - 20) / 2 : y + Math.sin(k * Math.PI * 3) * 10 + k * k * (r.top - y); ks.push({ transform: 'translate(' + Math.round(x0 + (x1 - x0) * e) + 'px,' + Math.round(yy) + 'px) rotate(' + (i === n ? 0 : Math.round(Math.cos(k * Math.PI * 3) * -9)) + 'deg) scale(' + (i === n ? .62 : 1) + ')', opacity: i === 0 ? 0 : 1, offset: k }); }
      var a = f.animate(ks, { duration: 2500, easing: 'linear', fill: 'forwards' });
      var done = function () { var c2 = $('#fishChip'); if (c2) c2.classList.remove('sw'); f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).onfinish = function () { if (f.parentNode) f.parentNode.removeChild(f); }; fishSwimOn = false; };
      a.onfinish = done; a.oncancel = done;
    }, document.getElementById('kfSplash') ? 1000 : 400);
  }
  function pendingFish() {                              // eslatma bosilganda sw.js belgi qoldiradi (iOS'da openWindow manzili e'tiborsiz qolishi mumkin): ilova ochilganda/qaytganda 10 daqiqa ichida bo'lsa — Baliq guruhi
    if (!st || !st.setup || !window.caches) return;
    caches.open('kalkifit-pending').then(function (c) { return c.match('/__pending/baliq').then(function (r) { if (!r) return; return c.delete('/__pending/baliq').then(function () { return r.text(); }).then(function (t) { if (Date.now() - (+t || 0) < 600000) openFish(); }); }); }).catch(function () {});
    caches.open('kalkifit-pending').then(function (c) { return c.match('/__pending/hafta').then(function (r) { if (!r) return; return c.delete('/__pending/hafta').then(function () { return r.text(); }).then(function (t) { if (Date.now() - (+t || 0) < 600000) openWeek(); }); }); }).catch(function () {});          // «Haftalik xulosa» eslatmasi
    if (MQ) caches.open('kalkifit-pending').then(function (c) { return c.match('/__pending/nazorat').then(function (r) { if (!r) return; return c.delete('/__pending/nazorat').then(function () { return r.text(); }).then(function (t) { if (Date.now() - (+t || 0) < 600000) MQ.nzOpen('push'); }); }); }).catch(function () {});          // v117 «Nazorat tortish» eslatmasi
  }
  function openFish() { if (Y) { if (kit.sheetKind() !== 'fish') Y.openFish(); return; } openAdd(); }
  var ORB_TAGS = ['qizil', 'tovuq', 'baliq', 'sut', 'dukkak'];
  function orbStats() {                                // oxirgi 7 kun (bugun bilan): oqsil grammi manba bo'yicha, baliq marta, yozilgan kunlar
    var t = todayStr(), by = orIndex(), g = { qizil: 0, tovuq: 0, baliq: 0, sut: 0, dukkak: 0 }, fish = 0, days = 0, tot = 0;
    for (var i = 0; i < 7; i++) {
      var x = S.dayOf(st, Dt.addDays(t, -i)); if (!x || !x.food.length) continue; days++;
      x.food.forEach(function (e) {
        if (!e.fid) return; var f = foodById(e.fid); if (!f) return; var key = orKeyOf(f, e.vr), tg = OR.tegOf(orTags, key); if (tg === 'tuxum') tg = 'sut';
        if (g[tg] == null) return; g[tg] += e.p || 0; tot += e.p || 0; if (tg === 'baliq') fish++;
      });
    }
    return { g: g, fish: fish, days: days, tot: tot };
  }
  function orbHtml() {                                // «Oqsil manbalari»: bitta gorizontal ustma-ust chiziq + bitta faktik gap (Natijalar, Kun yakuni)
    if (!OR) return ''; if (orState !== 2) { loadOr(function () { if ((view === 'history' || view === 'today') && !kit.sheetKind()) render(); }); return ''; } if (!db) { loadDb(function () { if ((view === 'history' || view === 'today') && !kit.sheetKind()) render(); }); return ''; }
    var s0 = orbStats(); if (s0.days < 3 || s0.tot < 1) return '';          // v123: ma'lumot yetmasa karta yashiriladi
    var top = ORB_TAGS.slice().sort(function (a, b) { return s0.g[b] - s0.g[a]; })[0], pc = {}, sum = 0; ORB_TAGS.forEach(function (k) { pc[k] = Math.round(s0.g[k] / s0.tot * 100); sum += pc[k]; });
    var bar = ORB_TAGS.filter(function (k) { return s0.g[k] > 0; }).map(function (k) { return '<i class="orb-' + k + '" style="flex-grow:' + s0.g[k].toFixed(1) + '"></i>'; }).join('');
    var leg = ORB_TAGS.map(function (k) { return '<li><i class="orb-' + k + '" aria-hidden="true"></i>' + esc(T('orb_' + k)) + ' <b>' + pc[k] + '%</b></li>'; }).join('');
    var times = T('orbTimes', { n: s0.fish }); if (lang === 'ru') times = s0.fish + ' ' + ((s0.fish % 10 === 1 && s0.fish % 100 !== 11) ? 'раз' : (s0.fish % 10 >= 2 && s0.fish % 10 <= 4 && (s0.fish % 100 < 10 || s0.fish % 100 >= 20) ? 'раза' : 'раз'));
    var fj = s0.fish === 0 && G && G.pickLine && prefs().jokes !== false && hazilState === 2 ? G.pickLine(jokeCtx(false), 'fish_none_week', {}, 'fishweek') : null; if (fj) saveQuiet();
    return '<section class="rz-card sl-orb"><div class="rz-st">' + esc(T('orbT')) + '</div><div class="orb-bar" role="img" aria-label="' + esc(T('orbAria', { x: ORB_TAGS.map(function (k) { return T('orb_' + k) + ' ' + pc[k] + '%'; }).join(', ') })) + '">' + bar + '</div><ul class="orb-leg">' + leg + '</ul><p class="rz-p sl-fact">' + esc(T('orbSent', { x: pc[top], s: T('orbA_' + top), n: times })) + '</p>' + (fj ? '<p class="rz-p sm">' + esc(fj.text) + '</p>' : '') + '</section>';
  }
  function loadJson(url, ok, fail) { fetch(url).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(ok).catch(fail || function () {}); }
  var hz = null;                                    // hazil tanlovi holati (oxirgi variantlar, kunlik hisoblagich) — foydalanuvchi ma'lumoti EMAS: alohida kalit, zaxira/bulut/eksportga kirmaydi
  function hazilStore() { if (!hz) { try { hz = JSON.parse(localStorage.getItem('kalki_fit_hazil') || '{}') || {}; } catch (e) { hz = {}; } } return hz; }
  function saveQuiet() { try { localStorage.setItem('kalki_fit_hazil', JSON.stringify(hz || {})); } catch (e) {} }
  var hazilState = 0;
  var hzFail = false;
  function loadHazil() { if (!G || !G.setTexts || hazilState) return; hazilState = 1; loadJson('/data/hazillar.json', function (j) { G.setTexts(j); hazilState = 2; if ((view === 'today' || view === 'history') && !kit.sheetKind()) render(); }, function () { hazilState = 0; hzFail = true; if (view === 'today' && !kit.sheetKind()) render(); }); }
  function loadMasofa() { if (masofaState) return; masofaState = 1; loadJson('/data/masofalar.json', function (j) { masofa = j; masofaState = 2; if ((view === 'today' || view === 'history') && !kit.sheetKind()) render(); }, function () { masofaState = 0; }); }
  function loadSupp(cb) { if (suppState === 2) { cb(); return; } if (suppState === 1) return; suppState = 1; loadJson('/data/qoshimchalar.json', function (j) { j.items.forEach(function (it) { if (it.ev && it.ev.length) it.level = topLevel(it.ev); }); supp = j; suppState = 2; cb(); }, function () { suppState = 0; cb(true); }); }
  function jokeCtx(fresh) { var t = todayStr(); return { fresh: !!fresh, store: hazilStore(), S: S, st: st, today: t, lang: lang, hour: new Date().getHours(), masofa: masofa, city: prefs().city || 'toshkent', foods: db, jokesOn: prefs().jokes !== false, fishDay: fishDay(t) }; }
  function jokeBox(l, cls) { return l ? '<div class="rz-card sl-joke ' + (cls || '') + '" role="note">' + ico('chat') + '<p>' + esc(l.text) + '</p></div>' : ''; }
  function routeFact(km) {                          // hazil o'chiq bo'lganda ham haqiqiy taqqoslash (masofalar.json)
    if (!G || !masofa || !(km >= 1)) return ''; var rt = G.routeFor(masofa, prefs().city || 'toshkent', km);
    return '<p class="rz-p sl-fact">' + ico('flame', 'sl-inl') + esc(T(rt.type === 'full' ? 'stRouteF' : 'stRouteP', { km: G.fmtKm(km), route: G.routePhrase(rt, lang), rk: rt.km, pct: rt.pct })) + '</p>';
  }
  function stepsKmFor(n) { var t = todayStr(), ser = S.stepsSeries(st, t, n); return S.stepsTotal(st, ser).km; }

  /* ---------- "Buni yesam-chi?" (hech narsa saqlanmaydi) ---------- */
  var yd = null;
  function openYesam() { yd = { q: '', food: null, unit: null, qty: 1 }; openSheet('yesam', ySearchHtml()); loadDb(function () { if (yd && !yd.food) yRefresh(); }); }
  function ySearchHtml() { return shHead(T('yT')) + '<div class="sl-search">' + ico('search') + '<input id="ydQ" type="text" inputmode="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(T('yPh')) + '" value="' + esc(yd.q) + '" aria-label="' + esc(T('yT')) + '"></div><p class="rz-p sm">' + esc(T('yPick')) + '</p><div class="sl-res" id="ydRes">' + yResults() + '</div>'; }
  function yRow(f) { return '<button type="button" class="sl-rr" data-act="ypick" data-id="' + esc(f.id) + '"><span class="m"><span class="nm">' + esc(nameOf(f)) + '</span><span class="tm">' + esc(T('per100', { k: f.k })) + '</span></span>' + ico('chev', 'r') + '</button>'; }
  function yResults() {
    if (dbState !== 2) return '<div class="rz-mut">' + esc(T('aLoading')) + '</div>'; var q = yd.q.trim(), foods = allFoods(), list;
    if (q) list = S.search(foods, q, srchOpts(30));
    else { var rec = st.recents.map(foodById).filter(Boolean), pop = foods.filter(function (f) { return f.t === 'o' && !f.custom; }).slice(0, 10); list = rec.slice(0, 5).concat(pop.filter(function (f) { return rec.indexOf(f) < 0; })).slice(0, 12); }
    return list.length ? list.map(yRow).join('') : '<div class="rz-empty"><b>' + esc(T('aNone')) + '</b></div>';
  }
  function yRefresh() { var r = $('#ydRes'); if (r) r.innerHTML = yResults(); }
  function yGrams() { return yd.unit === 'g100' ? yd.qty : S.unitGrams(yd.food, yd.unit) * yd.qty; }
  function yPick(id) { var f = foodById(id); if (!f) return; yd.food = f; yd.unit = f.u[0][0]; yd.qty = yd.unit === 'g100' ? 100 : 1; setSheet(yHtml()); }
  function yHtml() {
    var f = yd.food;
    return '<div class="rz-sh-h sl-ph"><button type="button" class="rz-x" data-act="yback" aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><b>' + esc(nameOf(f)) + '</b><button type="button" class="rz-x" data-act="sheetclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div><div class="rz-chips">' + f.u.map(function (u) { return '<button type="button" class="rz-chip' + (yd.unit === u[0] ? ' on' : '') + '" data-act="yunit" data-u="' + u[0] + '" aria-pressed="' + (yd.unit === u[0]) + '">' + esc(unitLabel(f, u[0])) + '</button>'; }).join('') + '</div>' +
      '<div class="sl-qty"><button type="button" data-act="yqty" data-s="-1" aria-label="' + esc(T('qtyMinus')) + '">' + ico('minus', '', 2.4) + '</button><b id="ydQty">' + qtyStr(yd.qty) + (yd.unit === 'g100' ? ' ' + T('gram') : '') + '</b><button type="button" data-act="yqty" data-s="1" aria-label="' + esc(T('qtyPlus')) + '">' + ico('plus', '', 2.4) + '</button></div><div id="ydOut" aria-live="polite">' + yOutHtml() + '</div><p class="rz-p sm">' + esc(T('yNoSave')) + '</p>';
  }
  function yOutHtml() {
    var f = yd.food, g = yGrams(), pt = S.portion(f, g), t = todayStr(), pl = planNow(), x = S.dayOf(st, t) || { food: [], steps: 0 }, tot = S.sumEntries(x.food), bal = S.dayBalance(st, t, tot.kcal);
    var after = bal.remaining - pt.kcal, min = S.minutesToBurn(pt.kcal, S.currentWeight(st)), steps = Math.round(min / 60 * 5000 / S.strideM(num(st.profile.height)));
    var item = nameOf(f) + ' (' + (yd.unit === 'g100' ? amtG(g, f) : qtyStr(yd.qty) + ' ' + unitName(yd.unit)) + ')';
    var joke = G && prefs().jokes !== false ? G.pickLine(jokeCtx(), after >= 0 ? 'yesam_ok' : 'yesam_over', { item: item, kcal: pt.kcal, left: after, over: -after, min: min }, 'y|' + f.id + '|' + (after >= 0 ? 'ok' : 'over')) : null; if (joke) save();
    return '<div class="sl-kc"><b>' + fmt(pt.kcal) + '</b><small> ' + T('kcal') + '</small></div>' +
      '<div class="rz-xrows sl-yrows"><div class="rz-xr"><span class="lb">' + esc(T('yRem', { x: fmt(bal.remaining) })) + '</span></div><div class="rz-xr sum big' + (after < 0 ? ' warnr' : '') + '"><span class="lb">' + esc(after >= 0 ? T('yAfterOk', { x: fmt(after) }) : T('yAfterOver', { x: fmt(-after) })) + '</span></div><div class="rz-xr"><span class="lb">' + ico('steps', 'sl-inl') + esc(T('yWalk', { min: min, steps: fmt(steps) })) + '</span></div></div>' + (joke ? '<p class="rz-p sl-yj">' + esc(joke.text) + '</p>' : '');
  }
  function yUpdate() { var o = $('#ydOut'); if (o) o.innerHTML = yOutHtml(); var q = $('#ydQty'); if (q) q.textContent = qtyStr(yd.qty) + (yd.unit === 'g100' ? ' ' + T('gram') : ''); }

  /* ---------- retsept hisoblagich ---------- */
  var rc = null;
  function openRecipe(id) {
    var f = id ? foodById(id) : null;
    rc = { id: f ? f.id : null, name: f ? f.n : '', ings: f && f.recipe ? f.recipe.ings.map(function (i) { return Object.assign({}, i); }) : [], portions: f && f.recipe ? f.recipe.portions : 1, mode: 'main', q: '', pick: null, g: 100 };
    openSheet('recipe', rcHtml()); loadDb();
  }
  function rcIngName(i) { var f = i.id ? foodById(i.id) : null; return f ? nameOf(f) : i.name; }
  function rcOutHtml() {
    var r = S.recipe(rc.ings, rc.portions);
    return rc.ings.length ? '<div class="sl-kc"><b>' + fmt(r.perPortion.kcal) + '</b><small> ' + T('perPortion') + '</small></div><div class="sl-mc">' + esc(T('rcPerMac', { p: dec(r.perPortion.p, 0), f: dec(r.perPortion.f, 0), c: dec(r.perPortion.c, 0), g: fmt(r.perPortion.g) })) + '</div><div class="rz-mut sm" style="text-align:center">' + esc(T('rcTotal', { g: fmt(r.total.g), k: fmt(r.total.kcal) })) + '</div>' : '';
  }
  function rcHtml() {
    var h = shBack(rc.id ? T('rcEdit') : T('rcT'), 'data-act="rcmine"') + '<p class="rz-p sm">' + esc(T('rcMineH')) + '</p><label class="rz-f" for="rcName"><span>' + esc(T('rcName')) + '</span><input id="rcName" type="text" maxlength="60" placeholder="' + esc(T('rcNamePh')) + '" value="' + esc(rc.name) + '"></label>' +
      '<div class="rz-fl">' + esc(T('rcIng')) + '</div>' + (rc.ings.length ? rc.ings.map(function (i, k) { var kc = Math.round(i.k * i.g / 100); return '<div class="sl-ti"><span class="m"><span class="nm">' + esc(rcIngName(i)) + '</span><span class="tm">' + fmt(i.g) + ' ' + T('gram') + '</span></span><b>' + fmt(kc) + '<small> ' + T('kcal') + '</small></b><button type="button" class="rz-x" data-act="rcdel" data-i="' + k + '" aria-label="' + esc(T('del')) + '">' + ico('x') + '</button></div>'; }).join('') : '<div class="rz-mut">' + esc(T('rcNoIng')) + '</div>') +
      '<button type="button" class="rz-btn ghost full" data-act="rcadd">' + esc(T('rcAdd')) + '</button>' +
      '<div class="rz-fl" style="margin-top:12px">' + esc(T('rcPortions')) + '</div><div class="sl-qty"><button type="button" data-act="rcport" data-s="-1" aria-label="' + esc(T('qtyMinus')) + '">' + ico('minus', '', 2.4) + '</button><b id="rcPN">' + rc.portions + '</b><button type="button" data-act="rcport" data-s="1" aria-label="' + esc(T('qtyPlus')) + '">' + ico('plus', '', 2.4) + '</button></div>' +
      '<div id="rcOut" aria-live="polite">' + rcOutHtml() + '</div><div class="rz-actions">' + (rc.id ? '<button type="button" class="rz-btn ghost danger" data-act="rcremove">' + esc(T('del')) + '</button>' : '') + '<button type="button" class="rz-btn primary" id="rcSave" data-act="rcsave">' + esc(T('rcSave')) + '</button></div>';
    return h;
  }
  function rcSearchHtml() {
    return '<div class="rz-sh-h sl-ph"><button type="button" class="rz-x" data-act="rcback" aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><b>' + esc(T('rcPickIng')) + '</b><button type="button" class="rz-x" data-act="sheetclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div><div class="sl-search">' + ico('search') + '<input id="rcQ" type="text" inputmode="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(T('rcQ')) + '" value="' + esc(rc.q) + '" aria-label="' + esc(T('rcQ')) + '"></div><div class="sl-res" id="rcRes">' + rcResults() + '</div>';
  }
  function rcResults() {
    if (dbState !== 2) return '<div class="rz-mut">' + esc(T('aLoading')) + '</div>'; var q = rc.q.trim(), foods = (db || []), list;
    list = q ? S.search(foods, q, srchOpts(30)) : foods.filter(function (f) { return f.t !== 'q' && f.t !== 'h' && f.t !== 'i'; }).slice(0, 60);
    return list.length ? list.map(function (f) { return '<button type="button" class="sl-rr" data-act="rcpick" data-id="' + esc(f.id) + '"><span class="m"><span class="nm">' + esc(nameOf(f)) + '</span><span class="tm">' + esc(T('per100', { k: f.k })) + '</span></span>' + ico('chev', 'r') + '</button>'; }).join('') : '<div class="rz-empty"><b>' + esc(T('aNone')) + '</b></div>';
  }
  function rcGramsHtml() {
    var f = rc.pick, pt = S.portion(f, rc.g);
    return '<div class="rz-sh-h sl-ph"><button type="button" class="rz-x" data-act="rcsearch" aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><b>' + esc(nameOf(f)) + '</b><button type="button" class="rz-x" data-act="sheetclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div><div class="sl-kc"><b id="rcgK">' + fmt(pt.kcal) + '</b><small> ' + T('kcal') + '</small></div><div class="rz-fl">' + esc(T('rcGrams')) + '</div><div class="rz-chips">' + [50, 100, 150, 200, 250, 300, 500].map(function (g) { return '<button type="button" class="rz-chip' + (rc.g === g ? ' on' : '') + '" data-act="rcg" data-g="' + g + '">' + g + ' ' + T('gram') + '</button>'; }).join('') + f.u.filter(function (u) { return u[0] !== 'g100'; }).map(function (u) { return '<button type="button" class="rz-chip alt" data-act="rcg" data-g="' + u[1] + '">' + esc(unitLabel(f, u[0])) + '</button>'; }).join('') + '</div>' +
      '<div class="sl-qty"><button type="button" data-act="rcgq" data-s="-1" aria-label="' + esc(T('qtyMinus')) + '">' + ico('minus', '', 2.4) + '</button><b id="rcgN">' + fmt(rc.g) + ' ' + T('gram') + '</b><button type="button" data-act="rcgq" data-s="1" aria-label="' + esc(T('qtyPlus')) + '">' + ico('plus', '', 2.4) + '</button></div><div class="rz-actions"><button type="button" class="rz-btn primary" data-act="rcaddgo">' + esc(T('rcAddIng')) + '</button></div>';
  }
  function rcGUpdate() { var pt = S.portion(rc.pick, rc.g); var k = $('#rcgK'), n = $('#rcgN'); if (k) k.textContent = fmt(pt.kcal); if (n) n.textContent = fmt(rc.g) + ' ' + T('gram'); $$('[data-act=rcg]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-g') === rc.g && !b.classList.contains('alt')); }); }
  function rcSaveGo() {
    var nm = ($('#rcName') && $('#rcName').value || rc.name).trim(); rc.name = nm; if (!nm) { flashEl($('#rcName')); return; } if (!rc.ings.length) { flashEl($('#rcSave')); return; }
    var f = S.saveRecipe(st, { id: rc.id, name: nm, ings: rc.ings, portions: rc.portions }); if (!f) return; kit.closeSheet(); commit(); vib(); toast(T('rcSaved', { n: f.n }), null, true);
  }
  function rcMineHtml() {
    var mine = st.customFoods || [];
    return '<section class="rz-card"><div class="rz-st">' + esc(T('rcMine')) + '</div>' + (mine.length ? mine.map(function (f) { return '<div class="sl-rowx"><button type="button" class="sl-row" data-act="pickfav" data-id="' + esc(f.id) + '" data-d="' + (foodDay || todayStr()) + '"><span class="m"><span class="nm">' + esc(f.n) + '</span><span class="tm">' + esc(T('per100', { k: f.k })) + (f.recipe ? ' · ' + f.recipe.portions + ' ' + (lang === 'ru' ? 'порц.' : 'porsiya') : '') + '</span></span></button>' + (f.recipe ? '<button type="button" class="sl-edit" data-act="rcedit" data-id="' + esc(f.id) + '" aria-label="' + esc(T('rcEdit') + ': ' + f.n) + '">' + ico('pen') + '</button>' : '') + '</div>'; }).join('') : '<div class="rz-mut">' + esc(T('rcNoMine')) + '</div>') + '<button type="button" class="rz-btn ghost full" data-act="rcnew">' + esc(T('rcNew')) + '</button><button type="button" class="rz-btn ghost full" data-act="rclbl">' + ico('lbl') + ' ' + esc(T('rcLbl')) + '</button></section>';
  }

  /* ---------- oylik taqvim (Men) ---------- */
  var calYm = null;
  function stLabel(i, d, t) { return { pre: T('stPre'), none: T('stNone'), part: i.live ? T('stLive') : T('stPart'), near: T('stNear'), low: T('stLow'), high: T('stHigh') }[i.state]; }
  /* v63 (maket ~/tarix-maket.html): Tarix — OYLIK NATIJA. Kalendar ustida 3 plitka (yozilgan kun, o'rtacha kkal, vazn o'zgarishi), kun = halqa (to'lishi = iste'mol/limit ≤ 100%; maqsadda yashil, kamroq ko'k, ko'proq sariq;
     qisman — uzuq-uzuq kulrang; ma'lumotsiz — oddiy xira raqam; bugun — to'la aksent doira), ixcham izoh chiplari, seriya kartasi (gradient, 🔥, rekord, oxirgi 7 kun). Halqalar ekran ochilganda bir marta to'ladi. */
  var calFresh = false;
  function calHtml() {
    var t = todayStr(), ym = calYm || Dt.monthOf(t), ms = S.monthSummary(st, ym, t), g = ms.grid, p = Dt.parse(ym + '-01'), wd = lang === 'ru' ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] : ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], sk = S.streak(st, t), start = S.trackStart(st);
    var st2 = { near: T('calNear'), low: T('calLow'), high: T('calHigh'), part: T('calPart'), none: T('calNone'), pre: T('calPre') }, short = { near: T('cmNear'), low: T('cmLow'), high: T('cmHigh'), part: T('cmPart') };
    var wdl = null; try { if (window.KalkiPlato && KalkiPlato.monthDelta) wdl = KalkiPlato.monthDelta(st.weights, ym, t, Dt); } catch (e) {}
    var goal = goalInfo().kind, good = wdl != null && ((goal === 'lose' && wdl < 0) || (goal === 'gain' && wdl > 0) || (goal === 'keep' && Math.abs(wdl) < 0.5)), wtx = wdl == null ? '—' : (wdl > 0 ? '+' : wdl < 0 ? '−' : '') + dec(Math.abs(wdl), 1) + ' ' + KG();
    var h = '<div class="sl-cmt" id="calSum"><div class="s"><small>' + esc(T('cmDays')) + '</small><b>' + (ms.total ? ms.logged + ' / ' + ms.total : '—') + '</b></div>' + (ms.avg != null ? '<div class="s"><small>' + esc(T('cmAvg')) + '</small><b>' + fmt(ms.avg) + '</b><em class="sl-cmn">' + esc(T('cmAvgN', { n: ms.avgN })) + '</em></div>' : '') + '<div class="s"><small>' + esc(T('cmWt')) + '</small><b' + (good ? ' class="g"' : '') + '>' + esc(wtx) + '</b></div></div>';
    h += '<section class="rz-card sl-cal" id="calCard"><div class="sl-wh"><b>' + ico('cal2') + esc(T('calT')) + '</b><button type="button" class="rz-x sl-info" data-act="calinfo" aria-label="ⓘ ' + esc(T('calInfoT')) + '">ⓘ</button></div><div class="rz-monthnav"><button type="button" data-act="calprev" aria-label="‹">' + ico('back') + '</button><b>' + esc(kit.monthName(p.m, true) + ' ' + p.y) + '</b><button type="button" data-act="calnext" aria-label="›"' + (ym >= Dt.monthOf(t) ? ' disabled' : '') + '>' + ico('chev') + '</button></div><div class="sl-calg' + (calFresh && !reduce ? ' cin' : '') + '" role="grid">';
    wd.forEach(function (w) { h += '<i>' + esc(w) + '</i>'; }); for (var i = 0; i < g.first; i++) h += '<span></span>';
    g.days.forEach(function (d, i) { /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      var pre = d.state === 'pre', ring = d.state === 'near' || d.state === 'low' || d.state === 'high', pv = ring ? Math.max(1, Math.min(100, Math.round(d.limit > 0 ? d.eaten / d.limit * 100 : 100))) : 0; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      h += '<button type="button" class="c ' + d.state + (ring ? ' r' : '') + (d.d === t ? ' td' : '') + (d.d > t ? ' fut' : '') + '" data-act="calday" data-d="' + d.d + '"' + (ring ? ' style="--cp:' + pv + ';--ci:' + i + '"' : '') + ' aria-label="' + esc(kit.dLabel(d.d) + ': ' + (d.live ? T('stLive') : st2[d.state])) + '"' + (d.d > t || pre ? ' disabled' : '') + '><span>' + d.n + '</span></button>';
    });
    h += '</div><div class="sl-leg">' + ['near', 'low', 'high', 'part'].map(function (k) { return '<span><i class="c ' + k + '" aria-hidden="true"></i>' + esc(short[k]) + ' · ' + g.counts[k] + '</span>'; }).join('') + '</div>';
    if (start) h += '<p class="rz-mut sm sl-cstart">' + esc(T('calStart', { d: kit.dLabel(start) })) + '</p>';
    h += '</section>';
    var best = Math.max(S.bestStreak(st, t), sk), wk = S.streakWeek(st, t), wn = wk.filter(Boolean).length;
    h += '<section class="sl-stc' + (sk ? '' : ' z') + '" id="stkCard"><span class="fl" aria-hidden="true">' + ico('flame') + '</span><div class="m"><b>' + esc(sk >= 2 ? T('stcN', { n: sk }) : sk === 1 ? T('stcN1') : T('stc0')) + '</b><small>' + esc(sk >= 2 ? (sk >= best ? T('stcRec', { n: best }) : T('stcBest', { n: best })) : sk === 1 ? T('stcN1s') : (best > 0 ? T('stc0b', { n: best }) : T('stc0s'))) + '</small></div><span class="wk" role="img" aria-label="' + esc(T('stcWk', { n: wn })) + '">' + wk.map(function (v) { return '<i' + (v ? '' : ' class="n"') + '></i>'; }).join('') + '</span></section>';
    var sj = G ? G.streakLine(jokeCtx()) : null; if (sj) { h += '<p class="rz-p sl-fact">' + esc(sj.text) + '</p>'; }
    return h;
  }

  /* ---------- hazil sozlamalari, shahar ---------- */
  function setRow(id, ic, title, note, on, act) { /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */          // Profil: sozlama qatori — sarlavha + ⓘ qisqa izoh + switch (Eslatmalar kabi); bosilsa qiymat almashadi
    return '<div class="sl-remr" id="' + id + '"><div class="sl-remm"><span class="ic" aria-hidden="true">' + ic + '</span><span class="t"><b class="sl-bkT2">' + esc(title) + ' <button type="button" class="sl-infob" data-cyr="skip" data-act="ibtog" aria-expanded="false" aria-label="ⓘ ' + esc(title) + '">i</button></b><small class="sl-ibx" hidden>' + esc(note) + '</small></span></div>' + swHtml(on, act, title, false, ' data-v="' + (on ? '0' : '1') + '"') + '</div>';
  }
  function jokesCardHtml() {
    var on = prefs().jokes !== false, cityId = prefs().city || 'toshkent', cn = masofa && G ? G.nodeOf(masofa, cityId) : null, t = todayStr(), x = S.dayOf(st, t);
    return '<section class="rz-card sl-remc" id="jkCard">' + setRow('jkRow', '😄', T('jkT'), T('jkNote'), on, 'jktog') +
      '<button type="button" class="rz-row" data-act="city"><span class="m"><b>' + esc(T('jkCity')) + '</b></span><span class="v">' + esc(cn ? (lang === 'ru' ? cn.ru : cn.uz) : cityId) + '</span></button>' +
      '<label class="rz-chk"><input type="checkbox" id="jkParty"' + (x && x.party ? ' checked' : '') + '><span>' + esc(T('jkParty')) + '</span></label>' + (OR ? setRow('orRow', ico('swap'), T('orSet'), T('orSetH'), prefs().orin !== false, 'ortog') : '') + '</section>';
  }
  function openCity() {
    if (!masofa) { loadMasofa(); return; }
    var cur = prefs().city || 'toshkent';
    openSheet('city', shHead(T('cityPick')) + masofa.nodes.filter(function (n) { return n.region; }).map(function (n) { return '<button type="button" class="sl-row" data-act="citypick" data-id="' + n.id + '"><span class="m"><span class="nm">' + esc(lang === 'ru' ? n.ru : n.uz) + '</span></span>' + (n.id === cur ? ico('check', '', 2.6) : '') + '</button>'; }).join(''));
  }

  /* ---------- taklif (umumiy baza navbati): faqat nom, porsiya, kkal/makro, til — foydalanuvchi tasdiqlagandan keyin ---------- */
  function normKey(s) { return S.key(String(s || '')).replace(/\b(bitta|ta|dona|kosa|likop|porsiya|stakan|piyola|bolak|tilim|g|gr|ml)\b/g, '').replace(/\d+/g, '').replace(/\s+/g, ' ').trim(); }
  function sendTaklif(it) {
    if (!it || !it.ai || it.photo || navigator.onLine === false) return; var k = normKey(it.name), p = prefs(), sent = p.tkl || (p.tkl = {}); if (!k || sent[k] === todayStr()) return; sent[k] = todayStr();
    try { fetch('/api/kalkifit-taklif', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nom: it.name, porsiya: it.ptxt || '', kcal: it.kcal, o: it.p, y: it.f, u: it.c, til: isCyr() ? 'kirill' : lang, mijoz_id: cid() }), keepalive: true }).catch(function () {}); } catch (e) {}
  }

  /* ---------- rasm bilan qo'shish ---------- */
  /* v75: rasm limiti tugaganda oyna. Mehmon: Google bilan kirish (kuniga 15 ta + bulut zaxira) yoki qidiruv; akkaunt: ertaga yangilanadi + qidiruv. Hodisalar: rasm.limit.mehmon / .akkaunt / .akkaunt_bosildi */
  function rlHtml(akk) { /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    return '<div class="sl-rl"><i class="sl-rl-i" aria-hidden="true">' + ico('cam') + '</i><p class="rl-t">' + esc(T(akk ? 'rlAkk' : 'rlMeh')) + '</p><div class="rz-actions rl-b">' +
      (akk ? '' : '<button type="button" class="rz-btn primary full" data-act="rlgoogle">' + esc(T('rlGoogle')) + '</button>') +
      '<button type="button" class="rz-btn ' + (akk ? 'primary' : 'ghost') + ' full" data-act="rlqid">' + ico('search') + ' ' + esc(T('rlSearch')) + '</button></div></div>';
  }
  function phHtml() {
    var res = fd.items.length && !fd.busy, h = shHead(T('phT')) + (res ? '' : '<p class="rz-p sm">' + esc(T('phNote')) + '</p>');          // v52: natija chiqqach — izoh va limit qatori yo'q (360 px'da ikkinchi taom ko'rinsin)
    if (fd.busy) return h + '<div class="rz-empty"><div class="sl-spin" aria-hidden="true"></div><b>' + esc(T('phBusy')) + '</b></div>';
    var pl = !res && !fd.items.length && (fd.phLim || (aiq && aiq.qoldi <= 0 && aiq.limit > 0 ? { akk: aiq.akk } : null));          // v75: rasm limiti tugadi — mehmon / akkaunt oynasi
    if (pl) return h + rlHtml(pl.akk);
    if (fd.phErr) h += '<p class="rz-p warn">' + esc(fd.phErr) + '</p>';
    if (fd.phErr && fd.phQ && !fd.items.length) h += '<button type="button" class="rz-btn ghost full" id="phToSearch" data-act="rlqid">' + ico('search') + ' ' + esc(T('phToSearch')) + '</button>';          // v77: AI xatosida — qidiruv orqali qo'shish
    if (aiq && !fd.busy && !res) h += '<p class="rz-mut sm sl-aileft" id="phAiLeft">' + esc(aiq.qoldi > 0 ? T('aiLeft', { q: aiq.qoldi, n: aiq.limit }) : T('aiLimit', { n: aiq.limit })) + '</p>';
    if (!fd.items.length && phNative()) return h + '<div class="sl-phc"><button type="button" class="rz-btn primary full" data-act="fphotog">' + ico('img') + ' ' + esc(T('phGal')) + '</button><button type="button" class="rz-btn primary full" data-act="fphotoc">' + ico('cam') + ' ' + esc(T('phCam')) + '</button><button type="button" class="rz-btn ghost full" data-act="fphotof">' + esc(T('phFile')) + '</button></div><div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="fback">' + esc(T('back')) + '</button></div>';
    if (!fd.items.length) return h + '<div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="fback">' + esc(T('back')) + '</button><button type="button" class="rz-btn primary" data-act="fphoto">' + ico('cam') + ' ' + esc(T('phPick')) + '</button></div>';
    h += '<p class="rz-p sm">' + esc(T('phHint')) + '</p>' + itRows(fd.items);
    return h + '<div class="rz-fl">' + esc(T('pMeal')) + '</div>' + mealChips(fd.meal, 'fmeal3') + '<div class="rz-actions sl-sticky"><button type="button" class="rz-btn primary" data-act="txsave">' + esc(T('pwAll', { n: fd.items.length })) + '</button></div>';
  }
  /* AI so'rovlari hisoblagichi (retsept bilan UMUMIY: functions/api/kalkifit-quota.js AI_LIMIT — Android ilovasi 2, veb 5) */
  var aiq = null;
  function aiPlat() { var N = window.KalkiNative; try { return N && N.isApp() && N.platform() === 'android' ? 'android' : ''; } catch (e) { return ''; } }
  var ovq = null;          // ovoz limiti (AI hisobidan alohida): { limit, qoldi } — /api/ovoz va ovozdan keyingi taom ajratish javoblari
  function ovqSet(j) { if (!j || !(j.limit > 0) || typeof j.qoldi !== 'number') return; ovq = { limit: j.limit, qoldi: Math.max(0, j.qoldi) }; }
  function aiqSet(j) { if (!j || !(j.limit > 0) || typeof j.qoldi !== 'number') return; aiq = { limit: j.limit, qoldi: Math.max(0, j.qoldi), akk: !!j.akkaunt }; }
  function aiPeek() { try { fetch('/api/retsept', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sorov: 'qoldi', mijoz_id: cid(), platforma: aiPlat() || undefined }) }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { aiqSet(j); ftLimRefresh(); if (fd && fd.mode === 'search' && kit.sheetKind() === 'add') { repaintPick(); return; } if (!fd || !fd.busy) phRefresh(); }).catch(function () {}); } catch (e) {} }
  /* rasm natijasi → bazadagi taom (kkal bazadan); topilmasa AI qiymati «taxminiy ±30%». vs — AI variantlari (ehtimol bo'yicha): asosiysi + «Bu emasmi?» */
  function phItem(o, nom, vs) {
    var g = o.g > 0 ? o.g : 0, m = aiItem({ nom: nom, porsiya: g ? g + ' g' : o.porsiya, kcal: o.kcal }, true), it;
    if (m) { it = m; it.photo = true; it.dbk = true; }
    else it = { name: nom, fid: null, food: null, rHit: rGuess(nom), ptxt: o.porsiya || '', est: true, ai: true, photo: true, unit: 'pc', qty: 1, g: g, kcal: Math.round(o.kcal), p: o.o || 0, f: o.y || 0, c: o.u || 0, base: { g: g, kcal: Math.round(o.kcal), p: o.o || 0, f: o.y || 0, c: o.u || 0 } };
    it.ph = o; it.phNom = nom; it.alts = (vs || []).filter(function (v) { return v && v.nom && v.nom !== nom; }).slice(0, 2);
    return it;
  }
  function phAlt(i, k) { var it = fd.items[i]; if (!it || !it.alts || !it.alts[k]) return; var v = it.alts[k], all = [{ nom: it.phNom }].concat(it.alts); fd.items[i] = phItem(it.ph, v.nom, all); phRefresh(); }
  var phFq = '';
  function phFindHtml(i) {
    var q = phFq.trim(), list = q ? S.search(allFoods(), q, srchOpts(12)) : [];
    return '<div class="rz-sh-h sl-ph"><button type="button" class="rz-x" data-act="phfindx" aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><b>' + esc(T('phFindT')) + '</b><button type="button" class="rz-x" data-act="sheetclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div>' +
      '<div class="sl-search">' + ico('search') + '<input id="phFq" type="text" inputmode="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(T('phFindPh')) + '" value="' + esc(phFq) + '" aria-label="' + esc(T('phFindPh')) + '" data-i="' + i + '"></div><div id="phFl">' + phFindList(i, list) + '</div>';
  }
  function phFindList(i, list) { return list.map(function (f) { return '<button type="button" class="sl-row" data-act="phpick" data-i="' + i + '" data-id="' + esc(f.id) + '"><span class="m"><span class="nm">' + esc(nameOf(f)) + '</span><span class="tm">' + esc(defPortionTxt(f)) + '</span></span></button>'; }).join('') || (phFq.trim() ? '<div class="rz-mut">' + esc(T('aNone')) + '</div>' : ''); }
  function phFind(i) { var it = fd.items[i]; if (!it) return; fd.phI = i; fd.mode = 'phfind'; phFq = it.phNom || it.name || ''; loadDb(function () { setSheet(phFindHtml(i)); var e = $('#phFq'); if (e) { e.addEventListener('input', function () { phFq = e.value; var l = $('#phFl'); if (l) l.innerHTML = phFindList(i, phFq.trim() ? S.search(allFoods(), phFq.trim(), srchOpts(12)) : []); }); try { e.focus(); e.select(); } catch (x) {} } }); }
  function phPick(i, id) {
    var it = fd.items[i], f = foodById(id); if (!it || !f) return; var g = it.g > 0 ? it.g : (it.ph && it.ph.g) || 0;
    var m = aiItem({ nom: nameOf(f), porsiya: g ? g + ' g' : '', kcal: 0, fid: f.id }, true);
    if (!m) { m = { name: nameOf(f), fid: f.id, food: f, unit: g ? 'g100' : f.u[0][0], qty: g ? Math.round(g) : 1, est: !!f.e, ai: false, fromAi: true }; itSync(m); }
    m.photo = true; m.dbk = true; m.ph = it.ph; m.phNom = nameOf(f); m.alts = [{ nom: it.phNom }].concat(it.alts || []).filter(function (v) { return v.nom && v.nom !== m.phNom; }).slice(0, 2);
    fd.items[i] = m; fd.mode = 'photo'; setSheet(phHtml());
  }
  function phRefresh() { if (kit.sheetKind() === 'add' && fd && fd.mode === 'photo') setSheet(phHtml()); }
  /* Rasm tayyorlash (taom rasmi va menyu): iPhone HEIC/48 MP ham — createImageBitmap (EXIF aylanishi bilan) → bo'lmasa <img>; canvas orqali JPEG, uzun tomon ≤ px;
     hajm > maxBytes bo'lsa sifat 0,8 → 0,46 gacha, keyin o'lcham ×0,8 (3 marta). cb(b64) yoki cb(null, 'format' | 'hajm'). Rasm saqlanmaydi. */
  function imgPrep(file, o, cb) {
    var px0 = (o && o.px) || 1024, max = (o && o.maxBytes) || 600000, done = false, closer = null, guard = setTimeout(function () { fin(null, 'format'); }, 20000);
    function fin(b, e) { if (done) return; done = true; clearTimeout(guard); try { if (closer) closer(); } catch (x) {} cb(b, e); }
    function read(b) { var r = new FileReader(); r.onload = function () { var v = String(r.result).split(',')[1] || ''; if (v) fin(v); else fin(null, 'format'); }; r.onerror = function () { fin(null, 'format'); }; r.readAsDataURL(b); }
    function draw(src, w, h) {
      var px = px0, round = 0, QS = [0.8, 0.68, 0.56, 0.46];
      (function enc() {
        var sc = Math.min(1, px / Math.max(w, h)), cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc)), c = document.createElement('canvas'), qi = 0; c.width = cw; c.height = ch;
        try { var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cw, ch); x.drawImage(src, 0, 0, cw, ch); } catch (e) { fin(null, 'format'); return; }
        (function tryQ() { c.toBlob(function (b) {
          if (!b || !b.size) { fin(null, 'format'); return; }
          if (b.size <= max) { read(b); return; }
          if (qi < QS.length - 1) { qi++; tryQ(); return; }
          if (round < 3) { round++; px = Math.round(px * 0.8); enc(); return; }
          if (b.size <= max * 1.4) read(b); else fin(null, 'hajm');
        }, 'image/jpeg', QS[qi]); })();
      })();
    }
    function viaImg() {
      var url = URL.createObjectURL(file), img = new Image(); closer = function () { URL.revokeObjectURL(url); };
      img.onload = function () { var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height; if (!w || !h) { fin(null, 'format'); return; } draw(img, w, h); };
      img.onerror = function () { fin(null, 'format'); }; img.src = url;
    }
    if (window.createImageBitmap) { createImageBitmap(file).then(function (bm) { closer = function () { try { bm.close(); } catch (x) {} }; draw(bm, bm.width, bm.height); }, viaImg); } else viaImg();
  }
  function aiNetErr(e) { return navigator.onLine === false || (e && e.name === 'TypeError') ? 'tarmoq' : (e && e.name === 'AbortError' ? 'vaqt' : 'tarmoq'); }
  /* Android ilovasi (@capacitor/camera bor): sayt O'ZI tanlov oynasini ko'rsatadi (Galereyadan / Rasmga olish / Fayllardan) — native PROMPT oynasi ishlatilmaydi */
  function phNative() { return !!(window.KalkiNative && KalkiNative.canPickPhoto && KalkiNative.canPickPhoto() && KalkiNative.pickPhotoFrom); }
  function phChooser() { if (!fd || kit.sheetKind() !== 'add') openAdd({}); fd.mode = 'photo'; fd.items = []; fd.phErr = ''; fd.busy = false; setSheet(phHtml()); aiPeek(); }
  function phFromFile() { var pin = $('#phIn'); if (pin) { pin.value = ''; pin.click(); } }
  function phNativePick(src) {
    if (navigator.onLine === false) return; fd.phErr = '';
    KalkiNative.pickPhotoFrom(src).then(function (r) {
      if (r && r.file) { phFile(r.file); return; }
      if (!r || r.cancel) return;
      fd.phErr = r.error === 'camera' ? T('phPerm') : T('phErrPick') + (r.message ? ' (' + r.message + ')' : ''); if (fd.mode === 'photo') phRefresh();
      if (r.error !== 'camera' && src === 'PHOTOS') setTimeout(phFromFile, 200);        // galereya xatosi — WebView'ning o'z fayl tanlovi zaxira sifatida
    });
  }
  function phFile(file) {
    if (!file) return; if (!fd || kit.sheetKind() !== 'add') openAdd({}); fd.mode = 'photo'; fd.busy = true; fd.phErr = ''; fd.phQ = false; fd.phLim = null; fd.items = []; setSheet(phHtml()); aiPeek();
    var bad = function (kind, key, q) { stEv('ai_sorov', 'rasm.' + kind); fd.busy = false; fd.phErr = T(key); fd.phQ = !!q; phRefresh(); };
    imgPrep(file, { px: 1024, maxBytes: 600000 }, function (b64, perr) {
      if (!b64) { bad(perr === 'hajm' ? 'hajm' : 'format', perr === 'hajm' ? 'phErrBig' : 'phErrFmt'); return; }
      var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 50000);
      fetch('/api/kalkifit-rasm', { method: 'POST', signal: ctl ? ctl.signal : undefined, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ img: b64, til: isCyr() ? 'kirill' : lang, mijoz_id: cid(), platforma: aiPlat() || undefined }) }).then(function (r) { clearTimeout(tm); return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); }).then(function (res) {
        aiqSet(res.j);
        var done = function () { fd.busy = false; phRefresh(); };
        stEv('ai_sorov', 'rasm.' + (res.s === 429 ? 'limit' + (res.j && res.j.sabab !== 'sayt' ? (res.j.akkaunt ? '.akkaunt' : '.mehmon') : '') : (res.s >= 200 && res.s < 300 ? 'ok' : (res.s === 413 || (res.j && res.j.sabab === 'hajm') ? 'hajm' : (res.j && res.j.sabab === 'format' ? 'format' : (res.j && res.j.sabab === 'vaqt' ? 'vaqt' : (res.s >= 500 ? 'server' : 'xato')))))));
        if (res.s === 429) { if (res.j && res.j.sabab !== 'sayt' && res.j.limit > 0) { fd.phLim = { akk: !!res.j.akkaunt }; fd.phErr = ''; } else fd.phErr = T(res.j && res.j.sabab === 'sayt' ? 'phSite' : 'phLimit'); done(); }
        else if (res.s === 413 || (res.j && res.j.sabab === 'hajm')) { fd.phErr = T('phErrBig'); done(); }
        else if (res.j && res.j.sabab === 'format') { fd.phErr = T('phErrFmt'); done(); }
        else if (res.s >= 500) { var sb = res.j && res.j.sabab; fd.phErr = T(sb === 'band' ? 'phErrBand' : (sb === 'vaqt' ? 'phErrTime' : 'phErrSrv')); fd.phQ = true; done(); }
        else if (res.s !== 200 || !res.j || !res.j.ovqatlar) { fd.phErr = T('phErr'); done(); }
        else if (!res.j.ovqatlar.length) { fd.phErr = T('phNone'); stEv('ai_natija', 'rasm.bosh'); done(); }
        else loadDb(function () { fd.items = res.j.ovqatlar.map(function (o) { return phItem(o, o.nom, [{ nom: o.nom, ehtimol: o.ehtimol }].concat(o.boshqa || [])); }); done(); aiFOpen('rasm'); });
      }).catch(function (e) { clearTimeout(tm); var k = aiNetErr(e); bad(k, k === 'vaqt' ? 'phErrTime' : 'phErrNet', true); });
    });
  }
  function phSetOffline() { var off = navigator.onLine === false; $$('#phBtn').forEach(function (b) { b.disabled = off; b.title = off ? T('phOffline') : ''; b.setAttribute('aria-disabled', off); }); }

  /* ---------- vitamin va qo'shimchalar ---------- */
  var spQ = '';
  var LV_RANK = { strong: 3, moderate: 2, low: 1, not: 0 };
  function topLevel(ev) { return ev.reduce(function (a, e) { return LV_RANK[e.level] > LV_RANK[a] ? e.level : a; }, ev[0].level); }
  function spEvHtml(it) { var ev = it.ev && it.ev.length ? it.ev : [{ level: it.level }]; return '<div class="sl-evs" role="list">' + ev.map(function (e) { return '<div class="sl-ev" role="listitem">' + spLvl(e.level, e.tag && e.tag[lang]) + (e[lang] ? '<span>' + esc(e[lang]) + '</span>' : '') + '</div>'; }).join('') + '</div>'; }
  function spLvl(l, tag) { return '<span class="sl-lv ' + l + '"><i aria-hidden="true"></i>' + esc(T('spEvL', { t: tag || '', w: T('spW_' + l) })) + '</span>'; }       // «Dalil: yetishmovchilikda kuchli» kabi aniq yorliq
  function srcLabel(it) { return /harvard/i.test(it.srcName || it.src || '') ? T('srcHarvard') : T('srcNih'); }
  function spListHtml() {
    var h = shHead(T('spT')) + '<ol class="sl-rules">' + (supp && supp.rules && supp.rules[lang] ? supp.rules[lang] : T('spRules')).map(function (x) { return '<li>' + esc(x.replace(/^\d+\.\s*/, '')) + '</li>'; }).join('') + '</ol><p class="rz-p sm">' + esc(T('spH')) + ' ' + esc(T('spLvlH')) + ' ' + esc(T('spTop')) + '</p><div class="sl-search">' + ico('search') + '<input id="spQ" type="text" inputmode="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(T('spSearch')) + '" value="' + esc(spQ) + '" aria-label="' + esc(T('spSearch')) + '"></div><div class="sl-res" id="spRes">' + spRows() + '</div>';
    return h + spDisc();
  }
  function spDisc() { return '<p class="rz-p sm sl-disc">' + ico('warn', 'sl-inl') + esc(supp && supp.disclaimer ? supp.disclaimer[lang] : '') + '</p>'; }
  function spRows() {
    if (suppState !== 2) return '<div class="rz-mut">' + esc(T(suppState === 0 ? 'spErr' : 'spLoading')) + '</div>';
    var q = S.key(spQ), list = supp.items.filter(function (it) { return !q || S.key(it[lang].name + ' ' + it.id).indexOf(q) > -1; });
    return list.length ? list.map(function (it) { return '<button type="button" class="sl-sp" data-act="spitem" data-id="' + esc(it.id) + '">' + catIcon(it.ic) + '<span class="m"><span class="nm">' + esc(it[lang].name) + '</span><span class="tm">' + esc(it[lang].line) + '</span>' + (it.warn ? '<span class="sl-warn">' + ico('warn', 'sl-inl') + esc(it.warn[lang]) + '</span>' : '') + spLvl(it.level, (function () { var g = (it.ev || []).filter(function (e) { return e.level === it.level; })[0]; return g && g.tag && g.tag[lang]; })()) + '</span></button>'; }).join('') : '<div class="rz-empty"><b>' + esc(T('spNone')) + '</b></div>';
  }
  function openSupp() { spQ = ''; openSheet('supp', spListHtml()); loadSupp(function () { if (kit.sheetKind() === 'supp') setSheet(spListHtml()); }); }
  function spCardHtml(it) {
    var L = it[lang], part = function (k, key) { return L[key] ? '<div class="sl-sec"><div class="rz-fl">' + esc(T(k)) + '</div><p class="rz-p">' + esc(L[key]) + '</p></div>' : ''; };
    var prot = it.id === 'protein' ? '<p class="rz-p sl-fact">' + ico('muscle', 'sl-inl') + esc(T('spProt', { a: Math.round(S.sumEntries((S.dayOf(st, todayStr()) || { food: [] }).food).p), b: planNow().macros.p })) + '</p>' : '';
    return '<div class="rz-sh-h sl-ph"><button type="button" class="rz-x" data-act="spback" aria-label="' + esc(T('spBack')) + '">' + ico('back') + '</button><b>' + esc(L.name) + '</b><button type="button" class="rz-x" data-act="sheetclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div><div class="sl-lvrow"><span class="rz-mut sm">' + esc(T('spLvl')) + '</span></div>' + spEvHtml(it) + (it.warn ? '<p class="sl-warn big">' + ico('warn', 'sl-inl') + esc(it.warn[lang]) + '</p>' : '') + part('spWhat', 'what') + part('spFood', 'food') + part('spWho', 'who') + part('spNot', 'not') + part('spCare', 'care') +
      (it.ul && it.ul[lang] ? '<div class="sl-ul"><b>' + ico('warn', 'sl-inl') + esc(T('spUl')) + '</b><p>' + esc(it.ul[lang]) + '</p></div>' : '') + prot +
      '<p class="rz-p sm">' + (it.src ? '<a class="rz-link" href="' + esc(it.src) + '" target="_blank" rel="noopener noreferrer">' + esc(T('spSrc', { s: srcLabel(it) })) + '</a>' : esc(T('spSrc', { s: '—' }))) + (it.src2 ? ' · <a class="rz-link" href="' + esc(it.src2) + '" target="_blank" rel="noopener noreferrer">2</a>' : '') + (it.srcs ? it.srcs.map(function (x) { return ' · <a class="rz-link" href="' + esc(x.u) + '" target="_blank" rel="noopener noreferrer">' + esc(x.l) + '</a>'; }).join('') : '') + ' · ' + esc(T('spChecked', { d: it.checked || supp.checked })) + '</p>' + spDisc();
  }

  /* ---------- tushuntirish panellari ---------- */
  function xr(sg, label, val, cls, unit) { return '<div class="rz-xr ' + (cls || '') + '"><span class="sg" aria-hidden="true">' + sg + '</span><span class="lb">' + esc(label) + '</span>' + (val == null ? '' : '<b>' + val + (unit === false ? '' : '<small> ' + T('kcal') + '</small>') + '</b>') + '</div>'; }
  function okBtn() { return '<div class="rz-actions"><button type="button" class="rz-btn primary" data-act="sheetclose">' + esc(T('close')) + '</button></div>'; }
  function macrosHtml(tot, pl) { return '<section class="sl-card sl-macs"><button type="button" class="sl-mac3" data-act="xmacro" aria-label="' + esc(T('macroRow')) + '">' + [['mP', 'p'], ['mF', 'f'], ['mC', 'c']].map(function (m) { var goal = pl.macros[m[1]], v = Math.round(tot[m[1]]); return '<span class="mc"><b><i class="dt" style="background:var(--' + m[1] + ')"></i>' + esc(T(m[0])) + '</b><span class="mv">' + v + ' <small>/ ' + goal + ' ' + T('gram') + '</small></span><span class="tr"><i class="kf-bar2" style="width:' + Math.min(100, Math.round(v / Math.max(1, goal) * 100)) + '%;background:var(--' + m[1] + ')"></i></span></span>'; }).join('') + '</button></section>'; }          // oqsil · yog' · uglevod — halqa bosilganda (kaloriya tushuntirishi oynasi tepasida)
  var mkMem = {};          // makro paneli: oldingi ulush (silliq to'lish, ✓ chaqnash, oshganda bir marta silkinish)
  function bjuHtml(tot, pl, t) {                          // Bugun: oqsil · yog' · uglevod — jonli chiziqlar (yeyildi / maqsad, holat: kam · joyida · oshdi); bosilsa — shu makro oynasi
    var mk = MS ? MS.makro(tot, pl.macros) : null;
    var rows = [['mP', 'p'], ['mF', 'f'], ['mC', 'c']].map(function (m) {
      var k = m[1], goal = pl.macros[k], v = Math.round(tot[k]), st0 = mkNow(mk ? mk[k].st : (v > goal ? 'oshdi' : 'kam'), t), mx = Math.max(goal * 1.3, v, 1), w = v / mx, gm = goal / mx;
      return '<button type="button" class="mc mk-row mk-' + st0 + '" data-m="' + k + '" data-act="mkopen" data-w="' + w.toFixed(4) + '" aria-label="' + esc(T(m[0]) + ': ' + v + ' / ' + goal + ' ' + T('gram') + ', ' + mkStL(k, st0)) + '"><span class="mh">' + esc(T(m[0])) + '</span><span class="mv nu"><b>' + fmt(v) + '</b> <small>/ ' + fmt(goal) + ' ' + T('gram') + '</small></span>'
        + '<span class="tr"><i class="mk-f" style="transform:scaleX(' + (mkMem[k] != null ? mkMem[k] : w).toFixed(4) + ')"></i><b class="mk-g" style="left:' + (gm * 100).toFixed(2) + '%"></b></span>' + (st0 === 'jar' ? '' : '<span class="mk-w">' + esc(mkStL(k, st0)) + '</span>') + '</button>';          // v123: izohsiz ▾/▴ belgisi o'rniga so'z (kam · me'yorda · ko'p), kun davomida — so'zsiz. v93: holat — nom yonida rangli belgi (▾ kam · ✓ norma · ▴ oshdi; so'zi — aria-label va oynada): hech qanday matn qo'shni ustunga chiqmaydi, panel balandligi o'zgarmaydi
    }).join('');
    return '<div class="sl-bju bj3 mk3" id="bjuCard">' + rows + '<div class="bj-duo">' + ((S.dayOf(st, t || todayStr()) || { food: [] }).food.length ? sqChipHtml(t || todayStr()) : sqEmptyHtml()) + fbRowHtml(t || todayStr()) + '</div><p class="bj-tip" id="prTip">' + esc(protTipDay(tot, pl)) + '</p></div>';          // v102: kletchatka — makro chiziqlari ostida ixcham qator (ajratuvchi chiziq o'rnida: panel deyarli o'smaydi)
  }
  function mkAnim() {          // render'dan keyin: oldingi ulushdan yangisiga (transform 450 ms) + raqam sanaladi; maqsadga yetganda ✓, oshganda bir marta silkinish
    var els = document.querySelectorAll('#bjuCard .mk-row'); if (!els.length) return;
    [].forEach.call(els, function (el) {
      var k = el.getAttribute('data-m'), w = +el.getAttribute('data-w'), prev = mkMem[k], bar = el.querySelector('.mk-f'), st1 = (el.className.match(/\bmk-(kam|deyarli|bajarildi|oshdi)\b/) || [0, 'kam'])[1], pst = mkMem[k + 'st'], vb = el.querySelector('.mv b'), nv = vb ? parseFloat(vb.textContent.replace(/\s/g, '')) : 0, pv = mkMem[k + 'v']; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      mkMem[k] = w; mkMem[k + 'st'] = st1; mkMem[k + 'v'] = nv; if (!bar) return;
      if (!reduce && pv != null && pv !== nv && vb) tweenNum(vb, pv, nv, 600);
      if (reduce || prev == null || Math.abs(prev - w) < 0.0005) { bar.style.transform = 'scaleX(' + w.toFixed(4) + ')'; return; }
      void bar.offsetWidth; bar.style.transform = 'scaleX(' + w.toFixed(4) + ')';          // uslub tozalanadi (eski qiymat) → transition darhol boshlanadi (rAF'ga bog'liq emas)
      if (pst && pst !== st1) { if (st1 === 'bajarildi') { el.classList.remove('mk-flash'); void el.offsetWidth; el.classList.add('mk-flash'); } if (st1 === 'oshdi') { el.classList.remove('mk-shake'); void el.offsetWidth; el.classList.add('mk-shake'); } }
    });
  }
  function openMk(k) {          // makro oynasi: bugun shu makroni bergan taomlar (top-3, gramm) + bitta aniq maslahat
    var t = todayStr(), x = S.dayOf(st, t) || { food: [] }, tot = S.sumEntries(x.food || []), pl = planNow(), mk = MS.makro(tot, pl.macros)[k], top = MS.manba(x.food || [], k, mslNm, 3), K = { p: 'mP', f: 'mF', c: 'mC' }[k];
    stEv('makro', 'oyna_ochildi.' + k); var tick0 = !prefs().mkTick; if (tick0) { prefs().mkTick = 1; save(); }          // v129: chiziqdagi me'yor belgisi izohi — faqat birinchi marta
    var tip = mkTip(k, mk), kg0 = S.currentWeight(st); if (k === 'p' && MS && MS.oqsilYuqori && MS.oqsilYuqori(mk.v, kg0)) tip += ' ' + T('mkPHi', { pk: dec(mk.v / kg0, 1) });
    var h = shHead(T(K) + ': ' + fmt(Math.round(mk.v)) + ' / ' + fmt(mk.g) + ' ' + T('gram')) + '<p class="rz-p sm rz-mut" id="mkSt">' + esc(mkStL(k, mk.st)) + ' · ' + Math.round(mk.r * 100) + ' %</p>' + (tick0 ? '<p class="rz-p sm mk-tick" id="mkTick"><i aria-hidden="true"></i>' + esc(T('mkTick')) + '</p>' : '')
      + '<h3 class="sl-grp">' + esc(T('mkTop')) + '</h3>' + (top.length ? '<div class="rz-card mk-top" id="mkTop">' + top.map(function (f, i) { return '<div class="rz-row"><span class="m"><b>' + (i + 1) + '. ' + esc(f.name) + '</b></span><b class="v">' + fmt(Math.round(f.g)) + ' ' + T('gram') + '</b></div>'; }).join('') + '</div>' : '<p class="rz-mut">' + esc(T('mkNone')) + '</p>')
      + '<p class="rz-p mk-tip" id="mkTip">' + esc(tip) + '</p><button type="button" class="rz-link hw-how" data-act="xmacro">' + esc(T('mkHow')) + ' ›</button>' + okBtn();
    openSheet('makro', h);
  }

  /* ---- v103: OVQATLANISH SIFATI (assets/kalkifit-sifat.js; formulalar va manbalar — docs/ovqat-sifati.md) ---- */
  var Q = window.KalkiSifat || null;
  function sqIn(d) {          // kunlik kirish: kaloriya, makrolar, kletchatka, ovqat vaqtlari, reja
    var x = S.dayOf(st, d) || { food: [] }, f = x.food || [], tot = S.sumEntries(f), pl = planNow(), mm = {}; f.forEach(function (e) { if (e.meal) mm[e.meal] = 1; });
    var din = 0, hasD = false; f.forEach(function (e) { if (e.meal === 'd') { din += num(e.kcal); hasD = true; } });
    return { d: d, kcal: tot.kcal, p: tot.p, f: tot.f, c: tot.c, fb: fbDay(d), fbGoal: fbGoal(), meals: Object.keys(mm).length, n: f.length, lim: S.dayPlan(st, d).limit, floor: S.FLOOR[st.profile.sex === 'f' ? 'f' : 'm'], gp: pl.macros.p, gf: pl.macros.f, dinner: hasD ? din : null, food: f.map(function (e) { return { fid: e.fid, f: num(e.f) }; }) };
  }
  function sqDays(end, n) { var out = []; for (var i = n - 1; i >= 0; i--) { var d = Dt.addDays(end, -i), x = S.dayOf(st, d); if (x && (x.food || []).length) out.push(sqIn(d)); } return out; }
  function sqFull(l) { return l.filter(function (x) { return Q && Q.kun(x).full; }); }
  function sqCls(b) { return b >= 80 ? 'hi' : b >= 60 ? 'mid' : 'lo'; }          // v104: 80+ yashil, 60–79 sariq, < 60 to'q sariq (qizil emas)
  var SQ_D = 'M10 50A40 40 0 0 1 90 50';          // v129: yarim doira o'lchagich (0–100): markaz (50,50), r 40; pathLength 100
  function sqGauge(b) { var z = function (c, a, e) { return '<path class="sq-z ' + c + '" d="' + SQ_D + '" pathLength="100" style="stroke-dasharray:0 ' + a + ' ' + (e - a) + ' 200"/>'; };          // v130: uch zona (oraliq bilan aniq ajralgan), joriy zona to'liq rangda; strelka markazdan (50,50) chiqadi, uchi yumaloq, markazda kichik doira
    return '<svg viewBox="0 0 100 56" focusable="false">' + z('sq-zl', 0, 58.6) + z('sq-zm', 60.7, 78.6) + z('sq-zh', 80.7, 100) + '<g class="sq-nd" style="transform:rotate(' + ((b || 0) * 1.8 - 90).toFixed(1) + 'deg)"><line x1="50" y1="50" x2="50" y2="19"/></g><circle class="sq-hub" cx="50" cy="50" r="4.5"/><circle class="sq-hub2" cx="50" cy="50" r="1.7"/></svg>'; }
  function bjCell(o) { return '<button type="button" class="bj-cell ' + o.c + '" id="' + o.id + '" data-act="' + o.act + '" ' + o.data + ' aria-label="' + esc(o.aria) + '"><span class="bc-l">' + esc(o.lbl) + '</span>' + o.vis + '<span class="nu bj-v"><b' + (o.bc ? ' class="' + o.bc + '"' : '') + '>' + esc(o.v) + '</b> <small>/ ' + esc(o.g) + '</small></span><small class="bj-w">' + esc(o.w) + '</small></button>'; }          // v130: ikki ustun bitta qolipda — nom · rasm (bir xil balandlik) · qiymat (bir xil shrift, baseline) · baho so'zi
  function sqChipHtml(t) { if (!Q) return ''; var r = Q.kun(sqIn(t)); if (r.ball == null) return sqEmptyHtml(); var c = sqCls(r.ball);
    return bjCell({ c: 'kc-sq sq-' + c, id: 'sqChip', act: 'xsifat', data: 'data-b="' + r.ball + '"', aria: T('sqA', { b: r.ball }) + ' — ' + T('sqW_' + c), lbl: T('sqLbl'), vis: '<span class="sq-md" aria-hidden="true">' + sqGauge(r.ball) + '<i class="sq-sp"></i><i class="sq-st"></i></span>', bc: 'sq-n', v: String(r.ball), g: '100', w: T('sqW_' + c) }); }
  function sqEmptyHtml() { return bjCell({ c: 'kc-sq sq-off', id: 'sqChip', act: 'xsifat', data: 'data-b=""', aria: T('sqLbl') + ' — ' + T('sqW_off'), lbl: T('sqLbl'), vis: '<span class="sq-md" aria-hidden="true">' + sqGauge(0) + '</span>', bc: 'sq-n', v: '—', g: '100', w: T('sqW_off') }); }
  var sqPrev = null;
  function sqFx(fresh, t) {          // v104: ochilganda 0 → bal (~700 ms); o'zgarsa eski → yangi; oshsa — pulse + yaltirash; kun almashsa — silliq; 80 ga bugun birinchi yetganda — yulduzcha (kuniga 1)
    var el = $('#sqChip'), b = el ? +el.getAttribute('data-b') : 0, from = fresh || !sqPrev ? 0 : sqPrev.b, same = !!(sqPrev && sqPrev.d === t); sqPrev = { d: t, b: b };
    if (!el || reduce || from === b || !el.getAttribute('data-b')) return;
    var dur = fresh ? bjDur() : 600, nd = el.querySelector('.sq-nd'), tn = nd.style.transform;          // v130: strelka markaz atrofida 0 dan (yoki eski qiymatdan) buriladi, raqam sanaladi
    nd.style.transitionDuration = '0s'; nd.style.transform = 'rotate(' + (from * 1.8 - 90).toFixed(1) + 'deg)'; nd.getBoundingClientRect();
    nd.style.transitionDuration = dur + 'ms'; nd.style.transform = tn;
    kit.setNum(el.querySelector('.sq-n'), from, b, { dur: dur, fmt: String });
    if (same && !fresh && b > from) el.classList.add('sq-up');
    if (t === todayStr() && b >= 80 && from < 80) { var k = 'kalki_sq80', d0 = ''; try { d0 = localStorage.getItem(k) || ''; } catch (e) {} if (d0 !== t) { try { localStorage.setItem(k, t); } catch (e) {} el.classList.add('sq-star'); } }
  }
  function openSifat() {
    if (!Q) return; var t = viewDayStr(), x = sqIn(t), r = Q.kun(x), wk = Q.hafta(sqDays(t, 7)), U = { p: ' ' + T('gram'), f: ' ' + T('gram'), fb: ' ' + T('gram'), kcal: ' ' + T('kcal'), mun: '' };
    var rows = r.parts.map(function (p, i) { var w = p.o == null ? 0 : Math.max(0, Math.min(1, p.o / p.max)), bar = '<span class="sq-bar sq-' + (p.o == null ? 'off' : sqCls(w * 100)) + '" aria-hidden="true"><i style="--w:' + w.toFixed(2) + ';--i:' + i + '"></i></span>';          // v104: chiziqlar ketma-ket o'sadi
      var v = p.k === 'mun' ? p.v : fmt(Math.round(p.v)), g = p.k === 'mun' ? p.g : fmt(Math.round(p.g)); return '<div class="rz-xr sq-row"><span class="lb">' + esc(T('sq_' + p.k)) + '<small>' + esc(v + ' / ' + g + U[p.k]) + (p.o == null ? ' · ' + T('sqOff') : '') + '</small>' + bar + '</span><b>' + (p.o == null ? '—' : dec(p.o, 0)) + '<small> / ' + p.max + '</small></b></div>'; }).join('');
    openSheet('xsifat', shHead(T('sqT')) + '<div class="sq-big sq-' + (r.ball == null ? 'off' : sqCls(r.ball)) + '"><b id="sqBall">' + (r.ball == null ? '—' : r.ball) + '</b><small>/ 100</small></div>' + (t === todayStr() && !r.full ? '<p class="rz-p sm rz-mut">' + esc(T('sqSoFar')) + '</p>' : '') + '<p class="rz-p">' + esc(T('sqWhat')) + '</p><p class="rz-p x-up" id="sqUp">' + esc(T('sqUp')) + '</p><div class="rz-xrows" id="sqRows">' + rows + '</div><p class="rz-p sm">' + esc(T('sqHow')) + '</p>' + (wk.ball != null ? '<p class="rz-p sm" id="sqWk">' + esc(T('sqWeek', { b: wk.ball })) + '</p>' : '') + okBtn()); if (r.ball != null && !reduce) kit.setNum($('#sqBall'), 0, r.ball, { dur: 700, fmt: String });
  }
  function nmS(f) { return nameOf(f).replace(/\s*\([^)]*\)/g, '').toLowerCase(); }
  function fixPlan(id, t) {          // maslahatchi «kunning qolganini qanday to'g'irlash»: bazadagi aniq taom va gramm — farqdan hisoblangan (kalkifit-tavsiya.js); yog'/uglevod oshganda — nam-yog'siz oqsil (S), oqsil kam bo'lsa — oqsil (P)
    var tot = S.sumEntries((S.dayOf(st, t) || { food: [] }).food || []), pl = planNow(), left = Math.max(0, Math.round(pl.macros.p - tot.p)), need = id === 'c' ? left : Math.max(30, left), veg = foodById('bodring') || foodById('salat-sabzavot'), KT = window.KalkiTavsiya;
    var ex = KT && dbState === 2 && need >= 5 ? KT.opts(id === 'c' ? 'P' : 'S', need, lang === 'ru' ? 'ru' : 'uz', { seed: Dt.daysBetween('2026-01-01', todayStr()), n: 1 }) : null, pr = ex && !ex.generic ? ex.first : '';
    var v = veg ? (lang === 'ru' ? '150 г огурцов' : '150 g bodring') : ''; if (!pr) return v; return id === 'c' || !v ? pr : pr + T('fxAnd') + v;
  }
  function sayK(k, d, seed) { return MS && MS.say ? (mslMode() !== 'off' ? say(k, d, seed) : MS.say(k, d, { lang: lang, mode: 'jiddiy', i: 0 })) : ''; }
  /* ---- v112: TAHLIL GRAFIKLARI, HAFTALIK BYUDJET, YUTUQLAR, MAKTUB — assets/kalkifit-grafik.js (formulalar o'sha faylning boshida) ---- */
  var GR = window.KalkiGrafik || null;
  function ygOn() { return !!GR; }          // kutubxona yuklanmagan bo'lsa (tarmoq xatosi) — eski ko'rinish
  function ygLs(k, v) { try { if (v !== undefined) { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } return localStorage.getItem(k); } catch (e) { return null; } }          // qurilma belgilari (bulutga yozilmaydi)
  var YG_WD = { uz: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] };
  function ygWd(d) { return (YG_WD[lang === 'ru' ? 'ru' : 'uz'])[S.weekdayIdx(d)]; }
  function ygFloor() { return S.FLOOR[st.profile.sex === 'f' ? 'f' : 'm']; }
  function ygRow(d, t0) {
    var x = S.dayOf(st, d), f = x ? x.food || [] : [], tot = S.sumEntries(f), pl = planNow(), info = S.dayStatus(st, d, t0), q = null;
    if (Q && f.length && info.complete) { try { q = Q.kun(sqIn(d)).ball; } catch (e) { q = null; } }          // tugamagan kun ball olmaydi (chiziqqa kirmaydi)
    return { qp: !info.complete && f.length > 0, d: d, kcal: tot.kcal, lim: S.dayPlan(st, d).limit, floor: ygFloor(), n: f.length, complete: !!info.complete, q: q, p: tot.p, f: tot.f, c: tot.c, gp: pl.macros.p, gf: pl.macros.f, gc: pl.macros.c };
  }
  function ygRows(end, n) { var out = [], t0 = todayStr(); for (var i = n - 1; i >= 0; i--) { var d = Dt.addDays(end, -i), r = ygRow(d, t0); r.lbl = n <= 7 ? ygWd(d) : (i % 7 === 0 ? String(+d.slice(8)) : ''); out.push(r); } return out; }
  function ygMon(d) { return Dt.addDays(d, -S.weekdayIdx(d)); }
  /* --- haftalik byudjet --- */
  function bdModel(t) {
    t = t || todayStr(); var m0 = ygMon(t), days = [], t0 = todayStr();
    for (var i = 0; i < 7; i++) { var d = Dt.addDays(m0, i), r = d > t ? { d: d, lim: 0, kcal: 0, n: 0, complete: false } : ygRow(d, t0); days.push({ d: d, lim: r.lim, kcal: r.kcal, n: r.n, complete: r.complete }); }
    var w = S.currentWeight(st) || num(st.profile.weight) || 70, b = GR.byudjet({ days: days, today: t, floor: ygFloor(), burn: function (k) { return S.minutesToBurn(k, w); } });
    b.lowN = b.days.filter(function (x) { return x.st === 'kam'; }).length; return b;
  }
  function bdLola(b) {          // maslahatchi jumlasi (tanlangan uslubda; o'chiq bo'lsa — yo'q)
    if (mslMode() === 'off') return ''; var k = b.lowN ? 'bd_low' : b.plan ? 'bd_over' : 'bd_in', d = { l: fmt(ygToday(b)), x: fmt(b.plan ? b.plan.N : 0), k: b.plan ? b.plan.k : 0, p: b.plan ? fmt(b.plan.per) : 0, f: fmt(ygFloor()) };
    var s = say(k, d, 'bd' + ygMon(todayStr()) + k); return s ? '<p class="bd-lola">' + lolaAv('think') + '<span><b>' + esc(lolaCfg().ism) + '</b> ' + esc(s) + '</span></p>' : '';
  }
  function ygToday(b) { var x = (b.days || []).filter(function (y) { return y.today; })[0]; return x && x.lim > 0 ? x.lim : planNow().limit; }
  function bdShow(b) { return !!(b && (b.plan || b.todayOver > 0 || b.lowN)); }
  function bdCardHtml(where) {
    if (!ygOn() || !st || !st.setup) return ''; var t = todayStr(), b = bdModel(t); if (where === 'today' && !bdShow(b)) return '';
    var share = b.B > 0 ? Math.min(1, b.used / b.B) : 0, exp = b.B > 0 ? Math.min(1, b.sofar / b.B) : 0, p = b.plan, mx = Math.max.apply(null, b.days.map(function (x) { return Math.max(x.lim, x.kcal); }).concat([1]));
    var h = '<section class="rz-card bd-card' + (p ? ' bd-over' : '') + '" id="bdCard" data-n="' + (p ? p.k : 0) + '"><div class="bd-hd"><div class="rz-st">' + esc(T('bd_T')) + '</div><button type="button" class="bd-i" data-act="bdinfo" aria-label="' + esc(T('bd_how')) + '"><span aria-hidden="true">i</span></button></div>';
    h += '<div class="bd-num"><b>' + fmt(b.used) + '</b><span> / ' + fmt(b.B) + ' ' + esc(T('kcal')) + '</span></div>';
    h += '<div class="bd-bar" role="img" aria-label="' + esc(T('bd_barA', { u: fmt(b.used), b: fmt(b.B), s: fmt(b.sofar) })) + '"><i class="u" style="--w:' + share.toFixed(3) + '"></i><i class="e" style="--x:' + exp.toFixed(3) + '"></i></div>';
    var ti = b.days.map(function (x) { return x.today; }).indexOf(true);
    h += '<div class="bd-days" aria-hidden="true">' + b.days.map(function (x, i) { var hh = x.fut ? x.lim : x.kcal, ov = x.today && b.todayOver > 0 ? b.todayOver : 0, cut = p && p.per > 0 && ti >= 0 && i > ti && i <= ti + p.k;
      return '<span class="bd-d bd-' + x.st + (x.today ? ' td' : '') + (cut ? ' cut' : '') + '" style="--j:' + Math.max(0, i - ti - 1) + '"><span class="col"><i style="--h:' + Math.min(1, (hh - ov) / mx).toFixed(3) + '"></i>' + (ov ? '<b class="bd-ov" style="--h:' + Math.min(1, ov / mx).toFixed(3) + ';--b:' + Math.min(1, (hh - ov) / mx).toFixed(3) + '"></b>' : '') + '</span>' + (cut ? '<em class="bd-cut">−' + fmt(p.per) + '</em>' : '') + '<small>' + esc(ygWd(x.d)) + '</small></span>'; }).join('') + '</div>';
    if (b.todayOver > 0) h += '<p class="bd-l"><b>' + esc(T('bd_today', { x: fmt(b.todayOver) })) + '</b> · ' + esc(b.net > 0 ? T('bd_net', { x: fmt(b.net) }) : T('bd_netIn')) + '</p>';
    if (p) {
      h += '<div class="bd-fix"><p class="bd-l">' + (p.per > 0 ? esc(T('bd_plan', { k: p.k, p: fmt(p.per) })) + ' <span class="rz-mut">' + esc(T('bd_or')) + '</span> ' + esc(T('bd_walk', { m: p.walk, d: p.walkDay })) : esc(T('bd_walkOnly', { m: p.walk }))) + '</p>' +
        (p.rest > 0 ? '<p class="bd-s">' + esc(T('bd_rest', { r: fmt(p.rest) })) + '</p>' : '') + '<p class="bd-s">' + esc(T('bd_safe', { f: fmt(ygFloor()) })) + '</p></div>';
    } else if (!b.todayOver) h += '<p class="bd-l">' + esc(T('bd_in', { l: fmt(ygToday(b)) })) + '</p>';          // haftalik qoldiq hech qachon «bugun yesa bo'ladi» deb ko'rsatilmaydi — bugungi mo'ljal = kunlik me'yor
    if (b.lowN) h += '<p class="bd-low" role="note">' + esc(T(b.low ? 'bd_lowT' : 'bd_lowW', { n: b.lowN, f: fmt(ygFloor()) })) + '</p>';
    return h + bdLola(b) + '</section>';
  }
  function bdFx() {          // ortiqcha bo'lak keyingi kunlarga kichik bo'laklar bo'lib «tarqaladi» (bir marta; reduced-motion — darhol oxirgi holat)
    var c = $('#bdCard'); if (!c || !c.classList.contains('bd-over') || c.__fx) return; c.__fx = 1; var k = +c.getAttribute('data-n') || 0, ds = $$('.bd-d', c), ti = ds.map(function (e) { return e.classList.contains('td'); }).indexOf(true), ov = $('.bd-ov', c);
    if (ti < 0 || !ov || !k) return; var tg = []; for (var i = 1; i <= k; i++) tg.push(ds[ti + i] || null); var r0 = ov.getBoundingClientRect();
    tg.forEach(function (d, j) {
      var bit = document.createElement('em'); bit.className = 'bd-bit'; bit.setAttribute('aria-hidden', 'true'); c.appendChild(bit); var cr = c.getBoundingClientRect(), x0 = r0.left + r0.width / 2 - cr.left, y0 = r0.top + r0.height / 2 - cr.top, x1, y1;
      if (d) { var rr = $('.col', d).getBoundingClientRect(); x1 = rr.left + rr.width / 2 - cr.left; y1 = rr.top + 6 - cr.top; } else { x1 = cr.width - 14; y1 = y0 - 10 - j * 4; }
      bit.style.left = x0 + 'px'; bit.style.top = y0 + 'px'; bit.style.setProperty('--dx', (x1 - x0).toFixed(1) + 'px'); bit.style.setProperty('--dy', (y1 - y0).toFixed(1) + 'px'); bit.style.setProperty('--j', j);
      if (d) d.classList.add('bd-get');
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('go'); }); });
  }
  /* --- Tahlil grafiklari --- */
  function ygDn(d) { return Dt.daysBetween('2020-01-01', d); }
  /* --- «Boshlaganingizdan beri» --- */
  /* --- yutuqlar --- */
  var ytCache = null;
  function ytModel() {
    var t0 = todayStr(), key = t0 + '|' + Object.keys(st.days).length + '|' + (S.dayOf(st, t0) || { food: [] }).food.length; if (ytCache && ytCache.key === key) return ytCache;
    var best = S.bestStreak(st, t0), wk = [], sun = Dt.addDays(ygMon(t0), -1), fl = [], pl = planNow(); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    for (var w = 0; w < 8; w++) { var e = Dt.addDays(sun, -7 * w); if (Q) { var l = sqDays(e, 7); if (l.length >= 3) wk.push({ end: e, q: Q.hafta(l).ball }); } }
    for (var i = 59; i >= 0; i--) { var d = Dt.addDays(t0, -i), x = S.dayOf(st, d), tot = x ? S.sumEntries(x.food || []) : null; fl.push(!!(tot && pl.macros.p > 0 && tot.p >= pl.macros.p)); }
    var pr = GR.eniRun(fl), got = GR.yutuqlar({ best: best, weeks: wk, protRun: pr });
    ytCache = { key: key, got: got, best: best, prot: pr, q: wk.reduce(function (a, w) { return Math.max(a, w.q || 0); }, 0) }; return ytCache; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  }
  function ytSeen() { try { return JSON.parse(ygLs('kalki_yutuq') || '{}') || {}; } catch (e) { return {}; } }
  function ytBadge(k, on) { var n = { stk3: '3', stk7: '7', stk14: '14', stk30: '30', q80: '80', prot5: '5' }[k], sh = /^stk/.test(k) ? 'c' : k === 'q80' ? 's' : 'h'; return '<span class="yt-b yt-' + sh + (on ? ' on' : '') + '" aria-hidden="true"><svg viewBox="0 0 48 48">' + (sh === 'c' ? '<circle cx="24" cy="24" r="21"/>' : sh === 's' ? '<path stroke-linejoin="round" d="M24.0 4.0L31.1 15.8L44.4 18.9L35.4 29.2L36.6 42.9L24.0 37.5L11.4 42.9L12.6 29.2L3.6 18.9L16.9 15.8z"/>' : '<path d="M24 3l18.2 10.5v21L24 45 5.8 34.5v-21z"/>') + '</svg><b>' + n + '</b></span>'; }
  function ytSheet() {
    var m = ytModel(), on = {}; m.got.forEach(function (g) { on[g.k] = 1; });
    var prog = { stk3: [m.best, 3], stk7: [m.best, 7], stk14: [m.best, 14], stk30: [m.best, 30], q80: [m.q, 80], prot5: [m.prot, 5] };
    openSheet('yutuq', shHead(T('yt_T')) + '<p class="rz-p rz-mut">' + esc(T('yt_H')) + '</p><div class="yt-list">' + GR.YUTUQ.map(function (k) { var p = prog[k]; return '<div class="yt-it' + (on[k] ? ' on' : '') + '">' + ytBadge(k, on[k]) + '<span class="m"><b>' + esc(T('yt_' + k)) + '</b><span>' + esc(on[k] ? T('yt_' + k + 'H') : T('yt_left', { a: Math.min(p[0], p[1]), b: p[1] })) + '</span></span></div>'; }).join('') + '</div>' + okBtn());
  }
  function ytCheck() {          // yangi yutuq — bir marta kichik bayram (eng kattasi; qolganlari jim belgilanadi)
    if (!ygOn() || kit.sheetKind()) return; var m = ytModel(), seen = ytSeen(), nw = m.got.filter(function (g) { return !seen[g.k]; }); if (!nw.length) return;
    nw.forEach(function (g) { seen[g.k] = todayStr(); }); ygLs('kalki_yutuq', JSON.stringify(seen)); var g = nw[nw.length - 1];
    var el = document.createElement('div'); el.className = 'yt-cel' + (reduce ? ' rd' : ''); el.setAttribute('role', 'status'); el.innerHTML = '<div class="yt-cb">' + ytBadge(g.k, true) + '<i class="sp"></i><i class="sp"></i><i class="sp"></i><i class="sp"></i><i class="sp"></i><i class="sp"></i></div><b>' + esc(T('yt_new')) + '</b><span>' + esc(T('yt_' + g.k)) + '</span>';
    root.appendChild(el); el.addEventListener('click', function () { el.remove(); ytSheet(); }); setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 400); }, reduce ? 3200 : 2800);
  }
  /* --- haftalik maktub (yakshanba 18:00 dan dushanba oxirigacha; ?maktub=1 — sinov uchun har doim) --- */
  function mkEnd() { var t0 = todayStr(), wd = S.weekdayIdx(t0), h = new Date().getHours(); if (/[?&]maktub=(1|demo)\b/.test(location.search)) return wd === 6 ? t0 : Dt.addDays(ygMon(t0), -1); /* v122: maktub=demo — faollik namunasi (kalkifit-demo.js) */ if (wd === 6 && h >= 18) return t0; if (wd === 0) return Dt.addDays(t0, -1); return null; }
  function mkModel(end) {
    var rows = ygRows(end, 7), log = rows.filter(function (r) { return r.n > 0; }), ok = rows.filter(function (r) { return GR.holat(r) === 'ok'; }).length; if (log.length < 2) return null;
    var best = log.slice().sort(function (a, b) { var sa = (GR.holat(a) === 'ok' ? 100 : 0) + (a.q || 0), sb = (GR.holat(b) === 'ok' ? 100 : 0) + (b.q || 0); return sb - sa; })[0];
    var pK = log.filter(function (r) { return r.gp > 0 && r.p < r.gp * 0.9; }).length, fO = log.filter(function (r) { return r.gf > 0 && r.f >= r.gf * 1.15; }).length, few = rows.filter(function (r) { return r.n < 2; }).length;
    var goal = few >= 3 ? 'log' : pK >= 3 ? 'prot' : fO >= 3 ? 'fat' : (Q && Q.hafta(sqDays(end, 7)).ball < 70 ? 'fb' : 'keep');
    return { end: end, rows: rows, n: log.length, ok: ok, best: best, goal: goal };
  }
  function mkText(m) { var nm = akk.name ? akk.name() : '', b = m.best; return [nm ? T('mk_hi', { n: nm }) : T('mk_hi0'), T('mk_days', { n: m.n, o: m.ok }), T('mk_best', { d: kit.dLabel(b.d) + ', ' + ygWd(b.d), k: fmt(b.kcal) }) + (b.q != null ? ' · ' + T('yg_dayQ', { q: b.q }) : ''), T('mk_goalL') + ' ' + T('mk_g_' + m.goal)]; }
  function mkSheet() {
    var e = mkEnd() || Dt.addDays(ygMon(todayStr()), -1), m = mkModel(e); if (!m) return; ygLs('kalki_maktub', e); var L = mkText(m), c = lolaCfg(), mw = KTA ? KTA.hafta(m.rows.map(function (r) { return Object.assign({}, r, { lbl: ygWd(r.d) }); }), { holat: GR.holat }) : null;          // maktubdagi hafta — Tahlil kapsulalari
    openSheet('maktub', shHead(T('mk_T')) + '<article class="mk-letter"><p class="mk-hi">' + esc(L[0]) + '</p><p>' + esc(L[1]) + '</p>' + (mw ? '<div class="ta-days mk-days" role="img" aria-label="' + esc(T('mk_T')) + '">' + mw.days.map(function (x) { return KTA.capsB(x, { t: T, id: 'mkc' }).replace('<button type="button"', '<span').replace(/ data-act="taday" data-d="[^"]*"/, '').replace(' disabled', '').replace('</button>', '</span>'); }).join('') + '</div>' : '') + '<p>' + esc(L[2]) + '</p>' + oqLetterP() + (function () { var wl = MQ ? MQ.weekLine(e) : null; return wl ? '<p class="mk-rj ' + wl.st + '">' + esc(wl.text) + '</p>' : ''; })() + '<p class="mk-goal"><b>' + esc(T('mk_goalL')) + '</b> ' + esc(T('mk_g_' + m.goal)) + '</p>' + (mslMode() !== 'off' ? '<p class="mk-lola">' + lolaAv('happy') + '<span>' + esc(say('mk_lola', {}, 'mk' + e) || '') + '</span></p>' : '') + '<p class="mk-sign">— ' + esc(T('mk_sign', { a: c.ism })) + '</p></article>' +
      '<div class="rz-actions"><button type="button" class="rz-btn primary" data-act="ygshare">' + esc(T('mk_share')) + '</button><button type="button" class="rz-btn ghost" data-act="sheetclose">' + esc(T('close')) + '</button></div>');
    var cd = $('#mkCard'); if (cd) cd.classList.remove('new');
  }
  function mkShare() {
    var e = mkEnd() || Dt.addDays(ygMon(todayStr()), -1), m = mkModel(e); if (!m) return; var L = mkText(m), txt = L.join('\n') + '\n— ' + T('mk_sign', { a: lolaCfg().ism }) + ' · KalkiFit';
    if (navigator.share) { navigator.share({ title: T('mk_T'), text: txt }).catch(function () {}); return; }
    try { navigator.clipboard.writeText(txt).then(function () { toast(T('mk_copied')); }); } catch (x) { toast(T('mk_copied')); }
  }
  /* --- Tahlil yuqori bloki (bayroq ostida) --- */
  /* --- halqa maqsaddan oshganda (bayroq ostida): to'lqin bir marta yengil «toshadi», raqam «+N» ga silliq o'tadi; rang — iliq to'q sariq (qizil emas) --- */
  var ygOver = null;          // oldingi chizishda bugun maqsaddan oshganmidi (sessiya)
  function ygSpill(over, isPast, t) {
    if (!ygOn() || isPast || !over || reduce) { if (!isPast) ygOver = !!over; return false; }
    var was = ygOver, k = ygLs('kalki_spill'); ygOver = true; if (was === true && k === t) return false; if (was === null && k === t) return false; ygLs('kalki_spill', t); return true;
  }
  function ygSpillSvg() {          // halqa tepasida tashqariga chiqqan to'lqin qirrasi + ikki tomchi (1,6 s, bir marta)
    var P = [], i, a, r; for (i = 0; i <= 48; i++) { a = (-160 + 140 * i / 48) * Math.PI / 180; P.push((110 + 92 * Math.cos(a)).toFixed(1) + ' ' + (110 + 92 * Math.sin(a)).toFixed(1)); }
    var Q2 = []; for (i = 48; i >= 0; i--) { a = (-160 + 140 * i / 48) * Math.PI / 180; r = 101 + 3.2 * Math.sin(i / 48 * Math.PI * 6) * Math.sin(i / 48 * Math.PI); Q2.push((110 + r * Math.cos(a)).toFixed(1) + ' ' + (110 + r * Math.sin(a)).toFixed(1)); }
    return '<svg class="kv-spill" viewBox="0 0 220 220" aria-hidden="true" focusable="false"><path class="sp-w" d="M' + P.join('L') + 'L' + Q2.join('L') + 'Z"/><circle class="sp-d d1" cx="24" cy="70" r="3.4"/><circle class="sp-d d2" cx="196" cy="74" r="2.8"/></svg>';
  }
  function ygSignTxt(e, n) { if (e && e.__sg) return n >= 0 ? fmt(n) : '+' + fmt(-n); return (e && e.getAttribute('data-pre') || '') + fmt(n); }
  function ygCross(prev, over, n) {          // «qoldi N» → «+M»: qiymat N dan 0 orqali −M gacha (ko'rsatish: N … 0 … +M)
    if (!ygOn() || !over || !prev || reduce || prev.ov) { if (prev) prev.ov = over; return false; }
    var el = $('#kLeft'); if (!el) return false; el.__sg = true; var from = prev.n, to = -n, t0 = performance.now(), dur = 900; cancelAnimationFrame(animRaf);
    (function tk(tm) { var k = Math.max(0, Math.min(1, (tm - t0) / dur)), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, v = Math.round(from + (to - from) * e), x = $('#kLeft'); if (x) { x.__sg = true; x.textContent = ygSignTxt(x, v); } if (k < 1) animRaf = requestAnimationFrame(tk); else if (x) x.__sg = false; })(t0);
    return true;
  }
  function rejadami(x) { var r = { n: 1, complete: true, kcal: x.kcal, lim: x.lim, floor: x.floor }; return GR ? GR.holat(r) === 'ok' : Q.holat(r) === 'ok'; }          // «rejada» — grafik bilan BITTA chegara (±10 %, minimumdan kam emas)
  /* ---- v115: TAHLIL 3 blokda — HAFTAM · TARKIB · YO'LIM (assets/kalkifit-tahlil.js, B — kapsulalar va to'lqin) ---- */
  var KTA = window.KalkiTahlil || null, taRange = 7, taWk = 0, taDone = false, taWkSet = false;          // taWkSet: foydalanuvchi haftani o'zi tanladi (aks holda hafta boshida o'tgan hafta ko'rsatiladi)
  function taOn() { return !!(TA && KTA && GR && Q); }
  function taWeek(w) {          // w: 0 — joriy hafta (dushanba…yakshanba), 1…3 — oldingilar
    var t0 = todayStr(), m0 = Dt.addDays(ygMon(t0), -7 * w), e0 = Dt.addDays(m0, 6), end = e0 > t0 ? t0 : e0, days = [];
    for (var i = 0; i < 7; i++) { var d = Dt.addDays(m0, i), r = d > t0 ? { d: d, n: 0, fut: true } : ygRow(d, t0); r.lbl = ygWd(d); days.push(r); }
    var fd = sqFull(sqDays(end, 7)).filter(function (x) { return x.d >= m0; }), sc = null; if (fd.length >= 2) { try { sc = Q.hafta(fd).ball; } catch (e) { sc = null; } }
    var m = KTA.hafta(days, { holat: GR.holat, today: t0, score: sc }), ins = GR.tushum(days.filter(function (x) { return !x.fut; }));
    var j = KTA.jumla(m, { qDown: !!(ins && ins.k === 'kq_down') });
    return { m: m, m0: m0, w: w, j: T(j.k, j.d) };
  }
  function taWl(w, m0) { return w === 0 ? T('ta_wk0') : w === 1 ? T('ta_wk1') : kit.dLabel(m0) + ' – ' + kit.dLabel(Dt.addDays(m0, 6)); }
  function taSeg() { return '<div class="ta-seg" role="group" aria-label="' + esc(T('yg_range')) + '"><button type="button" class="ta-tap" data-act="tarange" data-n="7" aria-pressed="' + (taRange === 7) + '">' + esc(T('ta_r7')) + '</button><button type="button" class="ta-tap" data-act="tarange" data-n="30" aria-pressed="' + (taRange === 30) + '">' + esc(T('ta_r30')) + '</button></div>'; }
  function taCal() {
    var t0 = todayStr(), s0 = Dt.addDays(ygMon(t0), -28), cells = [], ok = 0, lg = 0;
    for (var i = 0; i < 35; i++) { var d = Dt.addDays(s0, i); if (d > t0) { cells.push({ d: d, fut: true }); continue; } var r = ygRow(d, t0), lv = GR.daraja(r); if (r.n > 0) lg++; if (lv >= 2) ok++; cells.push({ d: d, lv: lv, today: d === t0, al: kit.dLabel(d) + ': ' + T('ta_lv' + lv) }); }
    var sk = S.streak(st, t0);
    return '<div class="ta-pg ta-pg30"><div class="ta-top"><div class="ta-big"><b data-cnt="' + ok + '">' + ok + '</b><small>' + esc(T('ta_okD')) + '</small></div><div class="ta-tx"><span class="ta-wk">' + esc(T('ta_30h')) + '</span><b class="ta-j">' + esc(T(sk >= 3 ? 'ta_s30stk' : 'ta_s30', { n: sk, l: lg })) + '</b></div></div>'
      + KTA.kalendar(cells, { t: T, wd: YG_WD[lang === 'ru' ? 'ru' : 'uz'] }) + '</div>';
  }
  /* ---- v118: «BU MENGA NIMA QILADI?» — natija va oqibat (assets/kalkifit-oqibat.js: formulalar o'sha faylning boshida; matnlar — maslahatchi: po_* / mq_*) ----
     Tahlil: «Haftam» ichida ixcham chiziq → oyna (bashorat, vaznning sifati, kundalik oqibatlar, tarmoqlangan yo'l); «Yo'lim» ichida maqsadlar; Maslahat bo'limida kunlik eslatma; maktub va Haftangiz'da. */
  var OQ = window.KalkiOqibat || null;
  Object.assign(D.uz, { oq_kg: 'kg', oq_btn: "Shunday davom etsam nima bo'ladi?", oq_T: "Shunday davom etsam nima bo'ladi?", oq_few: 'Yana {n} kun to\'liq yozing — keyin hisoblayman', oq_l_lose: '4 haftada ≈ −{d} kg', oq_l_gain: '4 haftada ≈ +{d} kg', oq_l_keep: '4 haftada vazn deyarli o\'zgarmaydi', oq_l_mus: 'mushak ~{l} kg', oq_h1: 'Shunday davom etsang, 4 haftada', oq_rng: 'Taxminiy oraliq: {lo}–{hi} kg (hisob va yozuv xatosi bilan)', oq_cap: 'Bu tezlik haddan tez: hisob haftasiga vaznning ~1 % i bilan cheklandi.', oq_trend: 'Tarozi trendi: {t} kg (4 haftaga)', oq_mix: 'Tarozi va hisob farq qilmoqda — hamma ovqat yozilganmi?', oq_q: 'O\'sha vaznning sifati', oq_qH: 'Tarozi bir xil raqamni ko\'rsatadi, lekin ketayotgan narsa farq qiladi (taxminiy).', oq_colNow: 'Hozirgidek', oq_colGood: 'Oqsil me\'yorda bo\'lsa', oq_lean: 'Mushak', oq_fat: 'Yog\'', oq_share: 'mushak ulushi {a}–{b} %', oq_save: 'Farq: taxminan {x} kg mushak saqlanadi.', oq_protOk: 'Oqsilingiz me\'yorda — mushak ulushi kam. Shu tartibni saqlang.', oq_fork: 'Mushak yo\'qotish: ikki yo\'l', oq_forkNow: 'hozirgidek', oq_forkGood: 'to\'g\'ri ovqatlansa', oq_cT: 'Kundalik oqibatlar', oq_cNone: 'Oxirgi 14 kunda tez och qolishga olib keladigan takroriy naqsh topilmadi.', oq_cNeed: 'Oqibatlar uchun kamida 7 ta to\'liq kun kerak.', oq_gT: 'Maqsadlarim', oq_gSet: 'Maqsadlarni sozlash', oq_gEdit: 'O\'zgartirish', oq_gNone: 'Maqsad yo\'q', oq_next: 'Keyingi qadam', oq_w_done: 'Maqsad vaznga yetdingiz.', oq_w_hold: 'Vazn joyida turibdi — maqsad sari siljish yo\'q.', oq_g_ok: '{m}: {d} / {n} kun — bajarildi', oq_m_p: 'Oqsil', oq_m_b: 'Kletchatka', oq_m_f: 'Yog\' me\'yori', oq_dis: 'Bu taxminiy hisob (energiya balansi), tibbiy tavsiya emas. Aniq natijani tarozi va vaqt ko\'rsatadi.', oq_ge_T: 'Maqsadlarim', oq_ge_w: 'Maqsad vazn (kg)', oq_ge_d: 'Sana (ixtiyoriy)', oq_ge_p: 'Oqsil me\'yori: haftada necha kun', oq_ge_b: 'Kletchatka: haftada necha kun', oq_ge_f: 'Yog\' me\'yori: haftada necha kun', oq_ge_off: 'Yo\'q', oq_ge_save: 'Saqlash', oq_ge_clear: 'Hammasini o\'chirish', oq_ge_h: 'Men har kuni bitta qadamni eslataman. Haftalik holat — «yaqinlashdingiz yoki uzoqlashdingiz».', oq_ge_pa: '{n} kun', oq_hkK: 'Bu sizga nima qiladi', oq_hkB: 'Batafsil', oq_lt: 'Hozirgi ritm bo\'yicha 4 haftada: {l}.', mslM_qattiq: 'Qattiq murabbiy', mslM_qattiqH: 'Qisqa, aniq, bahonasiz — hurmat bilan.' });
  Object.assign(D.ru, { oq_kg: 'кг', oq_btn: 'Что будет, если так продолжать?', oq_T: 'Что будет, если так продолжать?', oq_few: 'Запишите полностью ещё {n} дн. — тогда посчитаю', oq_l_lose: 'За 4 недели ≈ −{d} кг', oq_l_gain: 'За 4 недели ≈ +{d} кг', oq_l_keep: 'За 4 недели вес почти не изменится', oq_l_mus: 'мышцы ~{l} кг', oq_h1: 'Если так пойдёт дальше, за 4 недели', oq_rng: 'Примерный диапазон: {lo}–{hi} кг (с учётом погрешности расчёта и записей)', oq_cap: 'Такая скорость слишком высока: расчёт ограничен ~1 % веса в неделю.', oq_trend: 'Тренд по весам: {t} кг (за 4 недели)', oq_mix: 'Весы и расчёт расходятся — вся ли еда записана?', oq_q: 'Качество этого веса', oq_qH: 'Весы покажут одно и то же число, но уходит разное (приблизительно).', oq_colNow: 'Как сейчас', oq_colGood: 'Если белок в норме', oq_lean: 'Мышцы', oq_fat: 'Жир', oq_share: 'доля мышц {a}–{b} %', oq_save: 'Разница: примерно {x} кг мышц сохранится.', oq_protOk: 'Белок у вас в норме — доля мышц невелика. Держите этот порядок.', oq_fork: 'Потеря мышц: два пути', oq_forkNow: 'как сейчас', oq_forkGood: 'если питаться правильно', oq_cT: 'Последствия по дням', oq_cNone: 'За последние 14 дней повторяющегося сценария, ведущего к быстрому аппетиту, не найдено.', oq_cNeed: 'Для вывода нужно минимум 7 полных дней.', oq_gT: 'Мои цели', oq_gSet: 'Настроить цели', oq_gEdit: 'Изменить', oq_gNone: 'Целей нет', oq_next: 'Следующий шаг', oq_w_done: 'Вы достигли целевого веса.', oq_w_hold: 'Вес на месте — движения к цели нет.', oq_g_ok: '{m}: {d} / {n} дн. — выполнено', oq_m_p: 'Белок', oq_m_b: 'Клетчатка', oq_m_f: 'Норма жира', oq_dis: 'Это приблизительный расчёт (энергетический баланс), не медицинская рекомендация. Точный результат покажут весы и время.', oq_ge_T: 'Мои цели', oq_ge_w: 'Целевой вес (кг)', oq_ge_d: 'Дата (по желанию)', oq_ge_p: 'Норма белка: сколько дней в неделю', oq_ge_b: 'Клетчатка: сколько дней в неделю', oq_ge_f: 'Норма жира: сколько дней в неделю', oq_ge_off: 'Нет', oq_ge_save: 'Сохранить', oq_ge_clear: 'Убрать все', oq_ge_h: 'Я буду каждый день напоминать один шаг. Недельный итог — «приблизились или отдалились».', oq_ge_pa: '{n} дн.', oq_hkK: 'Что это даёт вам', oq_hkB: 'Подробнее', oq_lt: 'При нынешнем ритме за 4 недели: {l}.', mslM_qattiq: 'Жёсткий тренер', mslM_qattiqH: 'Коротко, чётко, без отговорок — с уважением.' });
  function oqF(x) { return dec(Math.abs(x), 1); }
  function oqRows() {
    var t0 = todayStr(), out = [], fg = fbGoal();
    for (var i = 14; i >= 1; i--) {
      var d = Dt.addDays(t0, -i), r = ygRow(d, t0); if (!r.n) { out.push({ d: d, n: 0, full: false }); continue; }
      var din = 0, has = false; ((S.dayOf(st, d) || { food: [] }).food || []).forEach(function (e) { if (e.meal === 'd') { din += num(e.kcal); has = true; } });
      out.push({ d: d, kcal: r.kcal, sarf: S.dayPlan(st, d).sarf, p: r.p, gp: r.gp, f: r.f, gf: r.gf, fb: fbDay(d).g, fbGoal: fg, dinner: has ? din : null, lim: r.lim, n: r.n, full: !!r.complete });
    }
    return out;
  }
  function oqModel() {
    if (!OQ || !st.profile) return null; var t0 = todayStr(), rows = oqRows(), b = OQ.balans(rows), w = S.currentWeight(st) || num(st.profile.weight), tr = Q && Q.trend ? Q.trend(st.weights, t0, Dt.addDays) : null;
    var dw28 = tr && tr.dw != null && tr.span > 0 ? tr.dw * 28 / tr.span : null, pred = OQ.bashorat(b, { w: w, dw28: dw28 }), prot = OQ.oqsilOk(rows), tk = OQ.tarkib(pred, prot), oqb = OQ.oqibat(rows);
    var mq = st.profile.mq || {}, g = { kg: num(st.profile.goalWeight), date: mq.date || null, p: mq.p, b: mq.b, f: mq.f };
    var avg = function (a, z) { var s = 0, n = 0; (st.weights || []).forEach(function (x) { if (x.d >= Dt.addDays(t0, a) && x.d <= Dt.addDays(t0, z)) { s += x.kg; n++; } }); return n >= 2 ? s / n : null; };
    var goals = OQ.maqsad(g, { today: t0, cur: w, slope: tr && tr.slope != null ? tr.slope : null, prev7: avg(-13, -7), last7: avg(-6, 0), rows7: rows.slice(-7), dir: pred.ok ? pred.dir : null });
    return { rows: rows, b: b, pred: pred, prot: prot, tk: tk, oqb: oqb, g: g, goals: goals, w: w, tr: tr, has: !!(g.kg > 0 || g.p || g.b || g.f) };
  }
  function oqSay(k, d, slot) { return sayK(k, d, 'oq' + slot) || ''; }
  function oqLine(m) {          // ixcham chiziq: «4 haftada ≈ −1,4 kg · mushak ~0,4 kg»
    var p = m.pred; if (!p.ok) return T('oq_few', { n: p.need }); if (p.dir === 'keep') return T('oq_l_keep');
    return T(p.dir === 'lose' ? 'oq_l_lose' : 'oq_l_gain', { d: oqF(p.mid) }) + (m.tk ? ' · ' + T('oq_l_mus', { l: oqF(m.tk.now.lean.mid) }) : '');
  }
  function oqStrip() {
    var m = oqModel(); if (!m || !m.pred.ok) return ''; return '<button type="button" class="ta-oq ta-tap" data-act="oqopen" id="oqStrip"><span class="ta-oqx"><b>' + esc(T('oq_btn')) + '</b><span>' + esc(oqLine(m)) + '</span></span>' + ico('chev', 'r') + '</button>';
  }
  function oqPredKey(m) { var p = m.pred; return p.dir === 'keep' ? 'po_keep' : p.dir === 'gain' ? 'po_gain' : m.tk && m.tk.protOk ? 'po_lose_ok' : 'po_lose_low'; }
  function oqPredData(m) { var p = m.pred, d = { d: oqF(p.mid), lo: oqF(p.dir === 'lose' ? p.hi : p.lo), hi: oqF(p.dir === 'lose' ? p.lo : p.hi) }; if (m.tk) { d.l = oqF(m.tk.now.lean.mid); d.g = oqF(m.tk.good.lean.mid); } return d; }
  function oqFork(m) {          // ikki shox: mushak yo'qotish — hozirgidek va oqsil me'yorda (umumiy vazn bir xil, farq — tarkibda)
    var y = OQ.yol(m.pred, m.tk); if (!y || !y.now) return ''; var W = 300, H = 140, X0 = 24, X1 = 232, mx = Math.max(0.2, -y.now[4].v), Y0 = 22, Y1 = 118, X = function (d) { return X0 + (X1 - X0) * d / 28; }, Y = function (v) { return Y0 + (Y1 - Y0) * (-v) / mx; }; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    var pa = function (a) { return a.map(function (p, i) { return (i ? 'L' : 'M') + X(p.d).toFixed(1) + ' ' + Y(p.v).toFixed(1); }).join(''); };
    return '<figure class="oq-fork"><figcaption>' + esc(T('oq_fork')) + '</figcaption><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(T('oq_fork') + ': ' + T('oq_forkNow') + ' −' + oqF(m.tk.now.lean.mid) + ' ' + T('oq_kg') + ', ' + T('oq_forkGood') + ' −' + oqF(m.tk.good.lean.mid) + ' ' + T('oq_kg')) + '"><line class="ax" x1="' + X0 + '" y1="' + Y0 + '" x2="' + X1 + '" y2="' + Y0 + '"/>'
      + '<path class="pn" d="' + pa(y.now) + '" pathLength="100"/><path class="pg" d="' + pa(y.good) + '" pathLength="100"/><circle class="dn" cx="' + X(28) + '" cy="' + Y(y.now[4].v).toFixed(1) + '" r="4"/><circle class="dg" cx="' + X(28) + '" cy="' + Y(y.good[4].v).toFixed(1) + '" r="4"/>'
      + '<text x="' + (X1 + 8) + '" y="' + (Y(y.now[4].v) + 4).toFixed(1) + '" class="ln">−' + oqF(m.tk.now.lean.mid) + '</text><text x="' + (X1 + 8) + '" y="' + (Y(y.good[4].v) + 4).toFixed(1) + '" class="lg">−' + oqF(m.tk.good.lean.mid) + '</text></svg><div class="oq-leg"><span class="n">' + esc(T('oq_forkNow')) + '</span><span class="g">' + esc(T('oq_forkGood')) + '</span></div></figure>';
  }
  function oqCols(m) {
    var t = m.tk, col = function (k, c, cls) { var tot = Math.max(0.01, t.loss), lp = Math.max(4, Math.min(96, c.lean.mid / tot * 100)); return '<div class="oq-col ' + cls + '"><b class="oq-ct">' + esc(T(k)) + '</b><span class="oq-bar" aria-hidden="true"><i class="l" style="--w:' + lp.toFixed(1) + '"></i><i class="f" style="--w:' + (100 - lp).toFixed(1) + '"></i></span><span class="oq-lf"><em class="l"></em>' + esc(T('oq_lean')) + ' <b>~' + oqF(c.lean.mid) + ' ' + esc(T('oq_kg')) + '</b></span><span class="oq-lf"><em class="f"></em>' + esc(T('oq_fat')) + ' <b>~' + oqF(c.fat.mid) + ' ' + esc(T('oq_kg')) + '</b></span><small>' + esc(T('oq_share', { a: c.share[0], b: c.share[1] })) + '</small></div>'; };
    return '<div class="oq-cols">' + col('oq_colNow', t.now, 'now') + col('oq_colGood', t.good, 'good') + '</div>' + '<p class="rz-p sm oq-sv">' + esc(t.protOk ? T('oq_protOk') : T('oq_save', { x: oqF(t.save) })) + '</p>';
  }
  function oqCons(m) {          // kundalik oqibatlar — faqat o'z naqshlari bilan isbotlanadi
    var q = m.oqb, h = '', L = [], add = function (k, d) { var s = oqSay(k, d, k); if (s) L.push(s); };
    if (!q.ok) return '<p class="rz-p sm rz-mut">' + esc(T('oq_cNeed')) + '</p>';
    if (q.kombo) add('po_c_kombo', {}); else { if (q.protL >= 3) add('po_c_prot', { b: q.protL }); if (q.fibL >= 3) add('po_c_fib', { b: q.fibL }); }
    if (q.proof) add(q.proof.k === 'dinner' ? 'po_proof_dinner' : 'po_proof_next', { a: q.proof.low, b: q.proof.ok });
    if (!L.length) return '<p class="rz-p sm rz-mut">' + esc(T('oq_cNone')) + '</p>';
    return L.map(function (s, i) { return '<p class="oq-cs' + (i && q.proof && i === L.length - 1 ? ' pf' : '') + '">' + esc(s) + '</p>'; }).join('');
  }
  function oqGoalRows(m, list) {
    return (list || m.goals).map(function (g) {
      var s, cls = 'ok';
      if (g.k === 'w') { var wk = g.eta ? Math.max(1, Math.round(g.eta.days / 7)) : 0;
        if (g.st === 'done') s = T('oq_w_done'); else if (g.st === 'yaqin') s = oqSay('mq_w_yaqin', { left: oqF(g.left), w: wk, late: g.late || 0 }, 'wy'); else if (g.st === 'uzoq') { s = oqSay('mq_w_uzoq', { left: oqF(g.left) }, 'wu'); cls = 'bad'; } else { s = T('oq_w_hold'); cls = 'mid'; }
        if (g.late > 0 && g.st !== 'uzoq' && g.st !== 'done') { s = oqSay('mq_w_sekin', { late: g.late }, 'ws'); cls = 'mid'; } }
      else { var lb = T('oq_m_' + g.k); if (g.st === 'ok') s = T('oq_g_ok', { m: lb, d: g.days, n: g.target }); else { s = oqSay('mq_g_kam', { m: lb, n: g.need }, 'g' + g.k); cls = g.st === 'uzoq' ? 'bad' : 'mid'; } }
      return '<li class="oq-g ' + cls + '"><i aria-hidden="true"></i><span>' + esc(s) + '</span></li>';
    }).join('');
  }
  function oqStepLine(m, list) {
    var k = OQ.qadam(list || m.goals); if (!k) return ''; var key = { p: 'mq_step_p', b: 'mq_step_b', f: 'mq_step_f', w: 'mq_step_w' }[k]; return key ? oqSay(key, { gp: 30, gb: 10 }, 'st' + k) : '';
  }
  function oqGoalsHtml(m) {
    var h = '<h3 class="oq-h">' + esc(T('oq_gT')) + '</h3>';
    if (!m.has) return h + '<p class="rz-p sm">' + esc(oqSay('mq_set', {}, 'set')) + '</p><div class="rz-actions"><button type="button" class="rz-btn" data-act="oqgoals">' + esc(T('oq_gSet')) + '</button></div>';
    var step = oqStepLine(m); return h + '<ul class="oq-gl">' + (oqGoalRows(m) || '<li class="oq-g mid"><i aria-hidden="true"></i><span>' + esc(T('oq_cNeed')) + '</span></li>') + '</ul>' + (step ? '<p class="oq-st"><b>' + esc(T('oq_next')) + '</b> ' + esc(step) + '</p>' : (m.goals.length ? '<p class="oq-st">' + esc(oqSay('mq_ok', {}, 'ok')) + '</p>' : '')) + '<div class="rz-actions"><button type="button" class="rz-btn" data-act="oqgoals">' + esc(T('oq_gEdit')) + '</button></div>';
  }
  function oqSheet() {
    var m = oqModel(); if (!m) return; stEv('oqibat', 'ochildi'); var p = m.pred, h = shHead(T('oq_T'));
    if (!p.ok) h += lolaB(oqSay('po_few', { n: p.need }, 'few'), { cls: 'oq-lb' });
    else {
      var sg = p.dir === 'lose' ? '−' : p.dir === 'gain' ? '+' : '≈';
      h += '<p class="oq-k">' + esc(T('oq_h1')) + '</p><div class="oq-big"><b data-cnt="1">' + sg + (p.dir === 'keep' ? '0' : oqF(p.mid)) + '</b><small>' + esc(T('oq_kg')) + '</small></div>' + (p.dir !== 'keep' ? '<p class="oq-r">' + esc(T('oq_rng', { lo: oqF(p.dir === 'lose' ? p.hi : p.lo), hi: oqF(p.dir === 'lose' ? p.lo : p.hi) })) + '</p>' : '');
      if (p.capped) h += '<p class="oq-r">' + esc(T('oq_cap')) + '</p>';
      if (p.trend != null) h += '<p class="oq-r">' + esc(T('oq_trend', { t: (p.trend > 0 ? '+' : p.trend < 0 ? '−' : '') + oqF(p.trend) })) + (p.mix ? ' · ' + esc(T('oq_mix')) : '') + '</p>';
      h += lolaB(oqSay(oqPredKey(m), oqPredData(m), 'pred'), { cls: 'oq-lb' });
      if (m.tk) h += '<h3 class="oq-h">' + esc(T('oq_q')) + '</h3><p class="rz-p sm rz-mut">' + esc(T('oq_qH')) + '</p>' + oqCols(m) + oqFork(m);
      h += '<h3 class="oq-h">' + esc(T('oq_cT')) + '</h3>' + oqCons(m);
    }
    h += oqGoalsHtml(m) + '<p class="rz-p sm rz-mut oq-dis">' + esc(T('oq_dis')) + '</p>' + okBtn();
    openSheet('oqibat', h); var sh = $('#rzSheet'); if (sh) { sh.classList.remove('oq-go'); void sh.offsetWidth; sh.classList.add('oq-go'); }
  }
  function oqNum(v) { var n = parseFloat(String(v || '').replace(',', '.')); return isFinite(n) ? n : 0; }
  function oqGoalsEdit() {
    var mq = st.profile.mq || {}, gw = num(st.profile.goalWeight), opts = function (id, cur) { var o = '<option value=""' + (!cur ? ' selected' : '') + '>' + esc(T('oq_ge_off')) + '</option>'; for (var i = 1; i <= 7; i++) o += '<option value="' + i + '"' + (cur === i ? ' selected' : '') + '>' + esc(T('oq_ge_pa', { n: i })) + '</option>'; return '<label class="rz-lbl" for="' + id + '">' + esc(T('oq_ge_' + id.slice(2))) + '</label><select class="rz-in" id="' + id + '">' + o + '</select>'; };
    openSheet('oqge', shHead(T(rjOn() ? 'rj_wkG' : 'oq_ge_T')) + '<p class="rz-p sm rz-mut">' + esc(T('oq_ge_h')) + '</p>' + (rjOn() ? '' : '<label class="rz-lbl" for="oqW">' + esc(T('oq_ge_w')) + '</label><input class="rz-in" id="oqW" type="text" inputmode="decimal" autocomplete="off" value="' + (gw ? esc(dec(gw, 1)) : '') + '"><label class="rz-lbl" for="oqD">' + esc(T('oq_ge_d')) + '</label><input class="rz-in" id="oqD" type="date" min="' + todayStr() + '" value="' + esc(mq.date || '') + '">')
      + opts('oqp', mq.p) + opts('oqb', mq.b) + opts('oqf', mq.f) + '<div class="rz-actions"><button type="button" class="rz-btn primary" data-act="oqsave">' + esc(T('oq_ge_save')) + '</button><button type="button" class="rz-btn" data-act="oqclear">' + esc(T('oq_ge_clear')) + '</button></div>');
  }
  function oqGoalsSave(clear) {
    var rj = rjOn(), mq0 = st.profile.mq || {}, mq = {}, w = rj ? num(st.profile.goalWeight) : clear ? 0 : oqNum(($('#oqW') || {}).value), dt = rj ? (MQ.rjNow().d || mq0.date || '') : clear ? '' : (($('#oqD') || {}).value || '');          // reja bo'lsa vazn va sana — rejaniki (o'zgarmaydi)
    if (!clear) { ['p', 'b', 'f'].forEach(function (k) { var n = parseInt(($('#oq' + k) || {}).value, 10); if (n >= 1 && n <= 7) mq[k] = n; }); } if (dt && (rj || dt >= todayStr()) && /^\d{4}-\d\d-\d\d$/.test(dt)) mq.date = dt;
    if (w > 0 && (w < 30 || w > 300)) return flashEl($('#oqW'));
    st.profile.goalWeight = w > 0 ? Math.round(w * 10) / 10 : null; if (Object.keys(mq).length) st.profile.mq = mq; else delete st.profile.mq;
    stEv('oqibat', clear ? 'maqsad_ochirildi' : 'maqsad_saqlandi'); kit.closeSheet(); heroPrev = null; commit(); vib(); setTimeout(rj ? MQ.planSheet : oqSheet, 220);
  }
  function oqRemind() {          // Maslahat bo'limi: har kuni bitta qadam (qo'yilgan maqsad bo'lsa)
    var m = oqModel(); if (!m || !m.has) return ''; var s = oqStepLine(m) || (m.goals.length ? oqSay('mq_ok', {}, 'ok') : ''); if (!s) return '';
    return '<div class="adv-sec"><h3 class="sl-grp">' + esc(T('oq_gT')) + '</h3><button type="button" class="rz-card oq-rem ta-tap" data-act="oqopen"><span class="oq-rx">' + esc(s) + '</span>' + ico('chev', 'r') + '</button></div>';
  }
  function rjOn() { return !!(MQ && MQ.rjNow && MQ.rjNow()); }
  function oqWeek(sheet) {          // haftalik maqsadlar — «Aniq maqsad» bilan BITTA joyda (reja varag'i / maqsadsiz kartada qator); reja bo'lsa vazn maqsadi rejaniki
    var m = oqModel(); if (!m) return ''; var rj = rjOn(), list = m.goals.filter(function (g) { return !(rj && g.k === 'w'); }), has = !!(m.g.p || m.g.b || m.g.f || (!rj && m.g.kg > 0));
    if (!sheet) { if (!has) return ''; var s = oqStepLine(m, list) || (list.length ? oqSay('mq_ok', {}, 'ok') : T('oq_cNeed')); return '<button type="button" class="rj-hw ta-tap" data-act="oqopen" id="oqYol"><span class="rj-hwx"><b>' + esc(T('rj_wkG')) + '</b><span>' + esc(s) + '</span></span>' + ico('chev', 'r') + '</button>'; }
    var step = has ? oqStepLine(m, list) : '';
    return '<h3 class="oq-h">' + esc(T('rj_wkG')) + '</h3>' + (has && list.length ? '<ul class="oq-gl">' + oqGoalRows(m, list) + '</ul>' : '<p class="rz-p sm rz-mut">' + esc(T('oq_ge_h')) + '</p>') + (step ? '<p class="oq-st"><b>' + esc(T('oq_next')) + '</b> ' + esc(step) + '</p>' : '') + '<div class="rz-actions"><button type="button" class="rz-btn" data-act="oqgoals">' + esc(T(has ? 'oq_gEdit' : 'oq_gSet')) + '</button></div>';
  }
  function oqLetterP() { var m = oqModel(); if (!m || !m.pred.ok) return ''; var s = oqSay(oqPredKey(m), oqPredData(m), 'lt'); return s ? '<p class="mk-oq">' + esc(s) + '</p>' : ''; }
  function oqStory(m) {          // «Ваша неделя» — «Bu sizga nima qiladi» slaydi (goal'dan oldin)
    var o = oqModel(); if (!o || !o.pred.ok || !m || !m.kinds) return; var p = o.pred, ix = m.kinds.indexOf('goal'); if (ix < 0) return;
    m.oq = { big: (p.dir === 'lose' ? '−' : p.dir === 'gain' ? '+' : '≈') + (p.dir === 'keep' ? '0' : oqF(p.mid)), line: oqSay(oqPredKey(o), oqPredData(o), 'hk'), mus: o.tk ? oqF(o.tk.now.lean.mid) : null, good: o.tk ? oqF(o.tk.good.lean.mid) : null }; m.kinds.splice(ix, 0, 'oqibat');
  }
  function taHero() {
    var o = { t: T, v: TA }, h = '<section class="rz-card ta-blk ta-hero" id="taHero" style="--i:0"><div class="ta-hd"><h2 class="ta-h">' + esc(T('ta_haftam')) + '</h2><button type="button" class="ta-i ta-tap" data-act="tainfo" aria-label="' + esc(T('ta_infoT')) + '"><span aria-hidden="true">i</span></button>' + taSeg() + '</div>';
    if (taRange === 30) h += taCal();
    else {
      var ws = [0]; for (var w = 1; w <= 3; w++) if (taWeek(w).m.logged) ws.push(w); if (ws.indexOf(taWk) < 0) taWk = 0; var x = taWeek(taWk), at = ws.indexOf(taWk);
      h += '<div class="ta-pages" id="taPages" aria-label="' + esc(T('ta_swipe')) + '">' + KTA.page(x.m, Object.assign({}, o, { id: 'ta' + taWk, w: taWk, wl: taWl(taWk, x.m0), jumla: x.j })) + '</div>';
      if (ws.length > 1) h += '<div class="ta-nav"><button type="button" class="ta-ar ta-tap" data-act="tawk" data-n="' + (ws[at + 1] == null ? '' : ws[at + 1]) + '"' + (ws[at + 1] == null ? ' disabled' : '') + ' aria-label="' + esc(T('ta_prev')) + '">' + ico('back') + '</button><span class="ta-dots" aria-hidden="true">' + ws.slice().reverse().map(function (w) { return '<i' + (w === taWk ? ' class="on"' : '') + '></i>'; }).join('') + '</span><button type="button" class="ta-ar ta-tap" data-act="tawk" data-n="' + (at > 0 ? ws[at - 1] : '') + '"' + (at > 0 ? '' : ' disabled') + ' aria-label="' + esc(T('ta_next')) + '">' + ico('chev') + '</button></div>'; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    }
    var e = mkEnd(), mk = e ? mkModel(e) : null, seen = e && ygLs('kalki_maktub') === e;
    h += '<div class="ta-acts">' + (mk ? '<button type="button" class="ta-btn ta-tap' + (seen ? '' : ' new') + '" data-act="ygletter" id="mkCard">' + '<svg class="ta-env" viewBox="0 0 24 18" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="15" rx="3"/><path d="M3 3.5l9 7 9-7"/></svg>' + esc(T('ta_letter')) + '</button>' : '') + '</div>' + (taRange === 30 ? '' : oqStrip());
    return h + '</section>';
  }
  function taEx(kind, need) { var KT = window.KalkiTavsiya; if (!KT || dbState !== 2 || !(need > 0)) return null; try { var r = KT.opts(kind, need, lang === 'ru' ? 'ru' : 'uz', { seed: Dt.daysBetween('2026-01-01', todayStr()), n: 1 }); return r && !r.generic ? r.first : null; } catch (e) { return null; } }
  function taTarkibModel() {
    var t0 = todayStr(), a = { p: 0, f: 0, c: 0, b: 0 }, n = 0, pl = planNow();
    for (var i = 0; i < 7; i++) { var d = Dt.addDays(t0, -i), r = ygRow(d, t0); if (!r.complete || !r.n) continue; a.p += r.p; a.f += r.f; a.c += r.c; a.b += fbDay(d).g; n++; }
    if (n < 2) return null; ['p', 'f', 'c', 'b'].forEach(function (k) { a[k] /= n; });
    var rows = KTA.tarkib(a, { p: pl.macros.p, f: pl.macros.f, c: pl.macros.c, b: fbGoal() }); return { rows: rows, rec: KTA.tavsiya(rows), n: n };
  }
  function taRecText(rec) {
    if (rec.k === 'p') return T('ta_rec_p', { n: Math.round(rec.need), x: taEx('P', rec.need) || T('ta_rec_pg') });
    if (rec.k === 'b') return T('ta_rec_b', { n: Math.round(rec.need), x: taEx('B', rec.need) || T('ta_rec_bg') });
    if (rec.k === 'f') return T('ta_rec_f', { n: Math.round(rec.need) });
    if (rec.k === 'c') return T('ta_rec_c', { x: taEx('C', rec.need) || T('ta_rec_cg') });
    return T('ta_rec_ok');
  }
  function taTarkib() {
    var m = taTarkibModel(), h = '<section class="rz-card ta-blk ta-tk" id="taTk" style="--i:1"><div class="ta-hd"><h2 class="ta-h">' + esc(T('ta_tarkib')) + '</h2><span class="ta-hs">' + esc(T('ta_mkH')) + '</span></div>';
    if (!m) return '';          // v123: 7 kunda 2 to'liq kun bo'lmasa — blok yashiriladi
    return h + KTA.tarkibHtml(m.rows, { t: T, v: TA }) + '<p class="ta-rec">' + lolaAv(m.rec.k === 'ok' ? 'happy' : 'think') + '<span><b>' + esc(lolaCfg().ism) + '</b> ' + esc(taRecText(m.rec)) + '</span></p>' + xtWeekHtml() + '</section>';
  }
  function taYol() {          // v118: markazda BITTA asosiy element (reja grafigi yoki «Aniq maqsad» kartasi), ostida ixcham qator (tortish · seriya · nishonlar), pastda byudjet
    var t0 = todayStr(), tr = Q.trend(st.weights, t0, Dt.addDays), hero = MQ ? MQ.yolHtml() : '', nw = tr ? tr.n || 0 : 0;
    var h = '<section class="rz-card ta-blk ta-yl" id="taYl" style="--i:2"><div class="ta-hd"><h2 class="ta-h">' + esc(T('ta_yol')) + '</h2></div><div class="ta-yb">';
    if (!hero) { var ws = (st.weights || []).length ? S.weightSeries(st.weights) : [], from = Dt.addDays(t0, -56), pts = ws.filter(function (w) { return w.d >= from; }).map(function (w) { return [Dt.daysBetween(from, w.d), w.avg || w.kg]; });          // maqsad qo'yib bo'lmaydi (emizish va h.k.) — asosiy element vazn trendi
      if (tr && tr.dw != null) { var dw0 = Math.round(tr.dw * 10) / 10; hero = '<div class="ta-w"><div class="ta-big"><b>' + (dw0 > 0 ? '+' : dw0 < 0 ? '−' : '') + dec(Math.abs(dw0), 1) + '</b><small>' + esc(T('yg_kg') + ' · ' + T('ta_w4')) + '</small></div>' + KTA.spark(pts, { id: 'taw' }) + '</div>'; } }
    h += hero;
    var ym = ytModel(), on = {}; ym.got.forEach(function (g) { on[g.k] = 1; }); var sk = S.streak(st, t0), got = GR.YUTUQ.filter(function (k) { return on[k]; }), show = (got.length ? got.slice(-2) : GR.YUTUQ.slice(0, 1));
    h += '<div class="ta-yc">';
    if (tr && tr.dw != null) { var dw = Math.round(tr.dw * 10) / 10; h += '<div class="ta-yi ta-ywt"><span class="ta-yv"><b>' + (dw > 0 ? '+' : dw < 0 ? '−' : '') + dec(Math.abs(dw), 1) + '<small> ' + esc(T('yg_kg')) + '</small></b></span><span class="ta-yl2">' + esc(T('ta_w4')) + '</span></div>'; }
    else h += '<div class="ta-yi ta-ywn"><span class="ta-yv"><b>' + Math.min(nw, 4) + '<small>/4</small></b></span><span class="ta-wd" aria-hidden="true">' + [0, 1, 2, 3].map(function (i) { return '<i' + (i < nw ? ' class="on"' : '') + '></i>'; }).join('') + '</span><span class="ta-yl2">' + esc(T('ta_wsm')) + '</span></div>';
    h += '<button type="button" class="ta-yi ta-stk ta-tap" id="streakChip" data-act="streakinfo" aria-label="' + esc(T('hStreak', { n: sk }) + '. ' + T('stkQ')) + '"><span class="ta-yv"><span class="ta-fl" aria-hidden="true">' + ico('flame') + '</span><b data-cnt="' + sk + '">' + sk + '</b></span><span class="ta-yl2">' + esc(T('ta_stk')) + (ym.best > sk ? ' · ' + esc(T('ta_stkB', { n: ym.best })) : '') + '</span></button>';          // seriya — bosilsa «kun qanday hisoblanadi»
    h += '<button type="button" class="ta-yi ta-bdg ta-tap" data-act="ytopen" aria-label="' + esc(T('yt_T') + ': ' + T('yt_n', { n: ym.got.length, t: GR.YUTUQ.length })) + '"><span class="ta-yv ta-bdi">' + show.map(function (k) { return ytBadge(k, on[k]); }).join('') + '</span><span class="ta-yl2"><b class="ta-bn">' + ym.got.length + '/' + GR.YUTUQ.length + '</b> ' + esc(T('ta_bdgL')) + '</span></button></div>';          // yutuqlar — bosilsa ro'yxat
    var b = bdModel(t0), share = b.B > 0 ? Math.min(1, b.used / b.B) : 0, exp = b.B > 0 ? Math.min(1, b.sofar / b.B) : 0;
    h += '<button type="button" class="ta-bd ta-tap' + (b.plan ? ' fix' : '') + '" data-act="tabudget" aria-label="' + esc(T('bd_barA', { u: fmt(b.used), b: fmt(b.B), s: fmt(b.sofar) })) + '"><span class="ta-bdl"><b>' + esc(T('bd_T')) + '</b><span>' + fmt(b.used) + ' / ' + fmt(b.B) + ' ' + esc(T('kcal')) + '</span></span><span class="ta-bdb" aria-hidden="true"><i style="--w:' + share.toFixed(3) + '"></i><em style="--x:' + exp.toFixed(3) + '"></em></span>'
      + '<span class="ta-bdc">' + esc(b.plan ? (b.plan.per > 0 ? T('ta_bdfix', { k: b.plan.k, p: fmt(b.plan.per) }) : T('ta_bdwalk', { m: b.plan.walk })) : b.lowN ? T('ta_bdlow') : T('ta_bdok')) + '</span></button>';
    return h + '</div></section>';
  }
  function taMore(g) {          // grafik emas — avvalgidek ochiq: «Nega vazn tushmayapti?», «Hafta xulosasi» (yagona kirish — v123: Hafta blokidagi takroriy tugma olib tashlandi), Kundalik, Natijalar
    return (g ? (g.tlOk ? tlCardHtml() : '') : tlCardHtml()) + hkCardHtml() + secHead('histDays') + diaryHtml() + secHead('histRes') + histResultsHtml();
  }
  /* v123: TAHLIL OCHILISH QOIDASI — bitta: oxirgi 28 kunda (bugun kirmaydi) kamida TA_MIN to'liq kun. Tepada BITTA progress yoki BITTA keyingi qadam;
     ma'lumoti yetmagan kartalar (hafta, oqsil/yog'/uglevod, vazn bashorati, «Nega vazn tushmayapti?», oqsil manbalari, omillar) yashiriladi.
     Test: tools/dizayn/test-tahlil-qoida.mjs (bir vaqtda bittadan ortiq «yana N kun» yo'q). */
  var TA_MIN = 3;
  function taFull() { var t0 = todayStr(), n = 0; for (var i = 1; i <= 28; i++) { var r = ygRow(Dt.addDays(t0, -i), t0); if (r.complete && r.n) n++; } return n; }
  function taGate() {
    var full = taFull(); if (full < TA_MIN) return { open: false, n: full };
    var om = oqModel(), an = MS ? tlAn() : null, c = [];
    if (om && !om.pred.ok && om.pred.need > 0) c.push({ x: 'ta_gx_oq', n: om.pred.need });
    if (an && an.need) c.push({ x: 'ta_gx_tl', n: an.need });
    c.sort(function (a, b) { return a.n - b.n; }); return { open: true, n: full, next: c[0] || null, tlOk: !!(an && !an.need) };
  }
  function taGateHtml(g) {
    if (!g.open) return '<section class="rz-card ta-gate" id="taGate"><b>' + esc(T('ta_g0', { n: g.n, t: TA_MIN })) + '</b><span class="ta-gbar" aria-hidden="true"><i style="--w:' + (g.n / TA_MIN).toFixed(3) + '"></i></span><p class="rz-p sm rz-mut">' + esc(T('ta_g0H')) + '</p></section>';
    return g.next ? '<p class="ta-gnext" id="taGate">' + esc(T('ta_gNext', { x: T(g.next.x), n: g.next.n })) + '</p>' : '';
  }
  function taHistory() { var g = taGate(); return taGateHtml(g) + '<div class="ta-wrap' + (taDone || reduce ? ' ta-in' : '') + '" id="taWrap">' + (g.open ? taHero() + taTarkib() : '') + taYol() + '</div>' + taMore(g); }
  function taCount(scope) {          // raqamlar 0 dan sanaladi (bir marta; reduced-motion — darhol)
    if (reduce) return; $$('[data-cnt]', scope).forEach(function (b) { var v = +b.getAttribute('data-cnt'); if (!(v > 0) || b.__c) return; b.__c = 1; var t0 = performance.now(), d = 900, tx = b.firstChild; if (!tx || tx.nodeType !== 3) return; (function st(now) { var k = Math.max(0, Math.min(1, (now - t0) / d)), e = 1 - Math.pow(1 - k, 3); tx.nodeValue = String(Math.round(v * e)); if (k < 1) requestAnimationFrame(st); })(t0); }); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  }
  function taPagesInit() {          // surish: o'ngga — oldingi hafta, chapga — keyingi (tugmalar ham bor)
    var p = $('#taPages'); if (!p || p.__sw) return; p.__sw = 1; var x0 = null, y0 = 0;
    p.addEventListener('touchstart', function (e) { var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; }, { passive: true });
    p.addEventListener('touchend', function (e) { if (x0 == null) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null; if (Math.abs(dx) < 48 || Math.abs(dy) > Math.abs(dx)) return; var b = $$('.ta-nav [data-act=tawk]')[dx > 0 ? 0 : 1]; if (b && !b.disabled) b.click(); }, { passive: true });
  }
  function taAfter() {
    if (!taOn()) return; var w = $('#taWrap'); if (!w) return; taPagesInit();
    if (!w.classList.contains('ta-in')) requestAnimationFrame(function () { requestAnimationFrame(function () { w.classList.add('ta-in'); taCount(w); taDone = true; }); });
    setTimeout(ytCheck, reduce ? 300 : 1600);
  }
  function taMorph() {          // 7 ↔ 30 almashuvi: faqat Haftam bloki qayta chiziladi (morph)
    var c = $('#taHero'); if (!c) return; var tpl = document.createElement('template'); tpl.innerHTML = taHero(); var nw = tpl.content.firstElementChild; nw.classList.add('ta-sw'); c.parentNode.replaceChild(nw, c);
    taPagesInit(); requestAnimationFrame(function () { taCount(nw); });
  }
  function taDay(d) {
    var t0 = todayStr(), r = ygRow(d, t0), x = S.dayOf(st, d), f = x ? x.food || [] : [], pl = planNow(), stt = r.n ? GR.holat(r) : 'none', fb = fbDay(d);
    var items = f.map(function (e) { return { nm: entNm(e), kcal: e.kcal, p: e.p, b: S.fiberDay([e], fbLook).g }; }), tt = KTA.kunTaom(items);
    var bar = function (k, v, g) { var p = g > 0 ? Math.min(1.5, v / g) : 0; return '<div class="ta-db"><span>' + esc(T('ta_m_' + k)) + '</span><span class="ta-pl m' + k + '"><i style="--w:' + (p / 1.5).toFixed(3) + '"></i><em style="--x:' + (1 / 1.5).toFixed(3) + '"></em></span><b>' + Math.round(v) + '<small> / ' + Math.round(g) + ' ' + esc(T('gram')) + '</small></b></div>'; };
    var h = shHead(kit.dLabel(d) + ', ' + ygWd(d)) + '<div class="ta-dk"><b>' + fmt(r.kcal) + '</b><span>/ ' + fmt(r.lim) + ' ' + esc(T('kcal')) + '</span><em class="ta-chip ta-' + stt + '">' + esc(T('ta_st_' + stt)) + '</em></div>';
    if (!r.n) h += '<p class="ta-one">' + esc(T('yg_dayNone')) + '</p>';
    else {
      h += '<div class="ta-dq">' + (r.q != null ? '<span class="ta-qb q' + KTA.qlv(r.q) + '"><b>' + r.q + '</b> ' + esc(T('ta_q')) + '</span>' : '<span class="ta-qb qn">' + esc(T('ta_qp')) + '</span>') + '</div>';
      h += '<div class="ta-dbs">' + bar('p', r.p, pl.macros.p) + bar('f', r.f, pl.macros.f) + bar('c', r.c, pl.macros.c) + bar('b', fb.g, fbGoal()) + '</div>';
      if (tt.best || tt.heavy) h += '<div class="ta-dt">' + (tt.best ? '<div><small>' + esc(T('ta_best')) + '</small><b>' + esc(tt.best.nm) + '</b><span>' + fmt(tt.best.kcal) + ' ' + esc(T('kcal')) + '</span></div>' : '') + (tt.heavy ? '<div><small>' + esc(T('ta_heavy')) + '</small><b>' + esc(tt.heavy.nm) + '</b><span>' + fmt(tt.heavy.kcal) + ' ' + esc(T('kcal')) + '</span></div>' : '') + '</div>';
    }
    openSheet('taday', h + '<div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="ygopen" data-d="' + esc(d) + '">' + esc(T('yg_open')) + '</button><button type="button" class="rz-btn primary" data-act="sheetclose">' + esc(T('close')) + '</button></div>');
  }
  function taClamp() {          // C: uzun paragraflar — 2 qator, bosilsa ochiladi (Bugun, Maslahat)
    if (!TA || (view !== 'today' && view !== 'advice')) return;
    $$('#rzMain .rz-p, #rzMain .msl-b, #rzMain .lola-tx, #rzMain .adv-tip, #rzMain .kx-list li, #rzMain .bd-l, #rzMain .bd-lola > span').forEach(function (p) { if (p.__cl || p.closest('.rz-sheet') || p.closest('.fk-card')) return; p.__cl = 1; var cs = getComputedStyle(p), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.45; var L3 = p.classList.contains('msl-b') ? 3 : 2; if (p.offsetHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0) > lh * (L3 + 0.6)) {          /* matn balandligi (padding'siz): to'g'ri 3 qatorli matn yolg'on qisqartirilmasin */ if (L3 === 3) p.classList.add('ta-cl3'); var pb = parseFloat(cs.paddingBottom) || 0; if (pb > 0) p.style.setProperty('--pb', pb + 'px'); p.classList.add('ta-cl'); if (!p.closest('[data-act]')) { p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); p.setAttribute('aria-expanded', 'false'); } } });
  }
  function swLines(end) {          // haftalik xulosa jumlalari (Haftangiz + Tahlil)
    if (!Q) return []; var days = sqFull(sqDays(end, 7)); if (days.length < 3) return [];
    var X = Q.xulosa(days, { holat: GR ? GR.holat : null, weights: st.weights, end: end, addDays: Dt.addDays, lang: lang === 'ru' ? 'ru' : 'uz', trendDays: sqFull(sqDays(end, 28)) }),          // v104: vazn — 14+ kunlik trend, oqsil ulushi shu davr bo'yicha
      out = X.keys.map(function (k) { return sayK(k.k, k.d, 'sw' + end + k.k); }).filter(Boolean);
    var tk = Q.takror(days); if (tk) { var f0 = foodById(tk.fid), alt = Q.muqobil(f0, db || [], 3).map(nmS); if (f0 && alt.length) out.push(sayK('rep_dish', { dish: nameOf(f0).replace(/\s*\([^)]*\)/g, ''), n: tk.n, alt: alt.join(', ') }, 'rep' + end)); }
    return out;
  }
  /* ---- v102: KLETCHATKA — taom fb (g/100 g, null — noma'lum) dan; yozuvga saqlanmaydi (eski yozuvlar ham hisoblanadi). Me'yor: S.fiberGoal(maqsad kkal) ---- */
  var fbIdx = null, fbIdxN = -1;
  function fbLook(fid, vr) { var l = allFoods(); if (!fbIdx || fbIdxN !== l.length) { fbIdx = {}; l.forEach(function (f) { fbIdx[f.id] = f; }); fbIdxN = l.length; } var f = fbIdx[fid]; if (!f) return null;
    if (f.al) { var a = fbIdx[f.al.f]; if (a && a.fam) return S.famVariant(a, S.famSelOf(a, vr || f.al.v)); } if (f.fam) return S.famVariant(f, S.famSelOf(f, vr)); return f; }
  function viewDayStr() { return (typeof selDay !== 'undefined' && selDay) ? selDay : todayStr(); }
  function fbDay(t) { var x = S.dayOf(st, t); return S.fiberDay(x && x.food || [], fbLook); }
  function fbGoal() { return S.fiberGoal(planNow().target); }
  function fbV(d) { return (d.unk ? '≈' : '') + dec(d.g, d.g < 10 ? 1 : 0); }
  var FB_IDEAS = ['grechka', 'loviya', 'mosh', 'yasmiq', 'noxat', 'suli', 'non-bugdoy', 'olma', 'nok', 'sabzi', 'karam', 'brokkoli', 'yongoq', 'malina'];
  function fbTop(n, seed) { var l = FB_IDEAS.map(function (id) { return fbLook(id); }).filter(function (f) { return f && f.fb >= 2; }); if (!l.length) return ''; var s0 = Math.abs(seed || 0) % l.length, out = []; for (var i = 0; i < Math.min(n || 3, l.length); i++) out.push(l[(s0 + i * 5) % l.length]); return out.map(function (f) { return nameOf(f).replace(/\s*\([^)]*\)/g, '').toLowerCase(); }).join(', '); }
  function fbCls(r) { return r >= 1 ? 'hi' : r >= 0.5 ? 'mid' : 'lo'; }
  function fbRowHtml(t) { var d = fbDay(t), g = fbGoal(), r = Math.max(0, d.g / Math.max(1, g)), lv = '', w = T('fbW_' + fbCls(r));          // v129: 5 ta barg — me'yorga qarab birin-ketin to'ladi (har biri 20 %); v130: ostida «13,6 / 31 g» va baho so'zi
    for (var i = 0; i < 5; i++) lv += '<i class="lf"><u style="transform:scaleY(' + Math.max(0, Math.min(1, r * 5 - i)).toFixed(3) + ')"></u></i>';
    return bjCell({ c: 'bj-fb fb-' + fbCls(r) + (d.g >= g ? ' ok' : ''), id: 'fbRow', act: 'xfiber', data: 'data-r="' + r.toFixed(3) + '"', aria: T('fbN') + ': ' + fbV(d) + ' / ' + g + ' ' + T('gram') + ' — ' + w, lbl: T('fbN'), vis: '<span class="fb-lv" aria-hidden="true">' + lv + '</span>', bc: 'fbv', v: fbV(d), g: g + ' ' + T('gram'), w: w }); }
  var fbPrev = null;
  function bjDur() { var k = 'kalki_bj_fx', t = todayStr(), d0 = ''; try { d0 = localStorage.getItem(k) || ''; if (d0 !== t) localStorage.setItem(k, t); } catch (e) {} return d0 === t ? 420 : 700; }          // kuniga birinchi ochilishda to'liq (700 ms), keyin qisqa
  function fbFx(fresh, t) {          // v129: barglar ketma-ket o'sadi (60 ms oraliq); me'yorga yetganda — bitta yengil tebranish
    var el = $('#fbRow'), r = el ? +el.getAttribute('data-r') : 0, from = fresh || !fbPrev ? 0 : fbPrev.r; fbPrev = { d: t, r: r };
    if (!el || reduce || Math.abs(from - r) < 0.001 || !el.animate) return; var dur = fresh ? 560 : 420;
    [].forEach.call(el.querySelectorAll('.lf u'), function (u, i) { var a = Math.max(0, Math.min(1, from * 5 - i)), b = Math.max(0, Math.min(1, r * 5 - i)); if (a === b) return; u.animate([{ transform: 'scaleY(' + a + ')' }, { transform: 'scaleY(' + b + ')' }], { duration: dur, delay: i * 60, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); });
    if (from < 1 && r >= 1) { var lf = el.querySelectorAll('.lf'), last = lf[lf.length - 1]; if (last) last.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }], { duration: 520, delay: 4 * 60 + dur, easing: 'cubic-bezier(.22,1,.36,1)' }); }
  }
  function openExplainFiber() {
    var t = viewDayStr(), d = fbDay(t), g = fbGoal();
    openSheet('xfiber', shHead(T('fbT')) + '<p class="rz-p">' + esc(T('fbWhat')) + '</p><p class="rz-p x-up" id="fbUp">' + esc(T('fbUp')) + '</p><div class="rz-xrows">' + xr('', T('fbToday'), fbV(d) + ' ' + T('gram'), null, false) + xr('', T('fbGoalL'), g + ' ' + T('gram'), 'sum', false) + '</div>'
      + (d.unk ? '<p class="rz-p sm" id="fbUnk">' + esc(T('fbUnk', { n: d.unk })) + '</p>' : '') + '<p class="rz-p sm">' + esc(T('fbIdeas', { x: fbTop(5, 0) })) + '</p><p class="rz-p sm rz-mut">' + esc(T('fbSrc')) + '</p>' + okBtn());
  }
  function protTipDay(tot, pl) {                     // bitta qator: «Oqsilga yana ~67 g — masalan, 200 g mol go'shti» (kunlik qoldiq; misol bazadan, kunga qarab almashadi) | «Oqsil maqsadi bajarildi ✓»
    var left = MS ? MS.makro(tot, pl.macros).p.left : Math.round(pl.macros.p - tot.p), kg = S.currentWeight(st); if (left <= 0) return MS && MS.oqsilYuqori && MS.oqsilYuqori(tot.p, kg) ? T('prHi', { pk: dec(tot.p / kg, 1) }) : T('prDone2');          // v95: holat bilan bir xil yaxlitlash
    var ex = protEx(left); return ex ? T('prTipD', { p: left, x: ex.x }) : T('prTipD0', { p: left });
  }
  function openExplainKcal() {                       // v51: BITTA tushuntirish — S.dayPlan (yig'indi = kunlik me'yor)
    var t = todayStr(), pl = planNow(), x = S.dayOf(st, t) || { food: [], steps: 0 }, tot = S.sumEntries(x.food), dp = S.dayPlan(st, t), rem = dp.limit - tot.kcal;
    var di = S.dayStatus(st, t, t), dnote = di.complete ? T('stFull') + ' · ' + stLabel(di, t, t) : T('cNote'), sg = function (v) { return (v < 0 ? '−' : '+') + fmt(Math.abs(v)); };
    var parts = [fmt(dp.bmr), '+ ' + fmt(dp.life)].concat(dp.stepCredit ? ['+ ' + fmt(dp.stepCredit)] : [], dp.exCredit ? ['+ ' + fmt(dp.exCredit)] : [], dp.aeCredit ? ['+ ' + fmt(dp.aeCredit)] : [], dp.dev ? ['− ' + fmt(dp.dev.cut)] : [], dp.corr ? [(dp.corr < 0 ? '− ' : '+ ') + fmt(Math.abs(dp.corr))] : [], dp.delta ? [(dp.delta < 0 ? '− ' : '+ ') + fmt(Math.abs(dp.delta))] : [], dp.floorAdd ? ['+ ' + fmt(dp.floorAdd)] : []);
    var h = shHead(T('xKcalT')) + macrosHtml(tot, pl) + '<p class="rz-p sm" id="dayChip" data-state="' + di.state + '">' + esc(dnote) + '</p>' +
      '<p class="rz-p xk-f" id="xkFormula">' + esc(parts.join(' ') + ' = ' + fmt(dp.limit) + ' ' + T('kcal')) + '</p><div class="rz-xrows" id="xkRows">' +
      xr('', T('xRest') + ' · ' + T('xBmrN'), fmt(dp.bmr)) + xr('+', dp.job ? T('xLifeJ', { j: T('job_' + dp.job).toLowerCase() }) : T('xLifeA'), fmt(dp.life)) +
      (dp.stepCredit ? xr('+', T('xStepX', { s: fmt(dp.steps), b: fmt(dp.base) }), fmt(dp.stepCredit)) : '') + (dp.exCredit ? xr('+', T('xExX', { n: dp.exMin }), fmt(dp.exCredit)) : '') + (dp.aeCredit ? xr('+', T('xAeX', { a: fmt(dp.ae), b: fmt(dp.aeBase) }), fmt(dp.aeCredit)) : '') + (dp.dev ? xr('−', T('xDevX', { d: fmt(dp.dev.total) }), fmt(dp.dev.cut)) : '') + (dp.corr ? xr(dp.corr < 0 ? '−' : '+', T('xCorrL'), fmt(Math.abs(dp.corr))) : '') +
      (dp.delta ? xr(dp.delta < 0 ? '−' : '+', T(dp.delta < 0 ? 'xGoalL' : 'xGoalG') + ' (' + dec(Math.abs(pl.kgPerWeek), 2) + ' ' + KG() + '/' + (lang === 'ru' ? 'нед.' : 'hafta') + ')', fmt(Math.abs(dp.delta))) : '') +
      (dp.floorAdd ? xr('+', T('xFloorA') + ' (' + fmt(pl.floorMin) + ')', fmt(dp.floorAdd)) : '') + xr('=', T('xLimitR'), fmt(dp.limit), 'sum') + xr('−', T('xEaten'), fmt(tot.kcal)) + xr('=', T('xRem'), sg(rem).replace('+', ''), 'sum big') + '</div>' +
      '<p class="rz-p sm" id="xkCred">' + esc(credNote(dp)) + '</p>' + '<p class="rz-p sm">' + esc(T('disc')) + '</p>' + xcKcalHtml(t) + okBtn();
    openSheet('xkcal', h);
  }
  function openExplainMacro() {
    var pl = planNow(), m = pl.macros, pg = pl.protein || S.protein(st.profile, S.currentWeight(st));          // v48: oqsil — maqsad (1,6 / 1,2 g/kg × trend yoki tavsiya vazni)
    openSheet('xmacro', shHead(T('xMacroT')) + '<div class="rz-xrows">' + xr('', T('xProt', { pk: dec(pg.manual ? Math.round(pg.g / pg.ref * 10) / 10 : pg.perKg, 1), w: dec(pg.ref, 1), p: m.p }), null) + xr('', T('xFat', { f: m.f }), null) + xr('', T('xCarb', { c: m.c }), null) + '</div>' + (function () { var tt = S.dayTotals(st, todayStr()); return tt.kcal >= 300 && tt.f * 9 / tt.kcal < 0.2 ? '<p class="rz-p sm sl-fatlow">' + esc(T('xFatLow')) + '</p>' : ''; })() + '<p class="rz-p sm">' + esc(T('xMacroN')) + '</p><p class="rz-p sm">' + esc(T('rMacro', { p: m.p, f: m.f, c: m.c })) + '</p>' + okBtn());          // yog' 20% dan kam — yumshoq eslatma faqat tafsilotda
  }
  function openExplainWater() { var pl = planNow(); openSheet('xwater', shHead(T('xWaterT')) + '<div class="rz-xrows">' + xr('', T('xWater', { w: dec(S.currentWeight(st), 1), ml: fmt(pl.water.ml), n: pl.water.glasses, g: fmt(S.waterGoalMl(pl.water.glasses)) }), null) + '</div><p class="rz-p sm">' + esc(T('xWaterN')) + '</p>' + okBtn()); }
  function openExplainSteps() {
    var t = todayStr(), x = S.dayOf(st, t) || { steps: 0 }, h0 = num(st.profile.height), w = S.currentWeight(st), s = x.steps || 10000, km = S.distanceKm(s, h0), sc = Math.round(S.strideM(h0) * 1000) / 10;
    openSheet('xsteps', shHead(T('xStepT')) + '<div class="rz-xrows">' + xr('', T('xStride', { s: dec(sc, 1) }), null) + xr('', T('xDist', { n: fmt(s), s: dec(sc, 1), km: dec(km, 2) }), null) + xr('', T('xKc', { w: dec(w, 1), km: dec(km, 2), k: S.stepKcal(s, h0, w) }), null) + (function () { var dp = S.dayPlan(st, todayStr()); return dp.job ? xr('', T('xStepBase', { base: fmt(dp.base), n: fmt(dp.extra), k: fmt(dp.credit) }), null) : xr('', T('xNoCred'), null); })() + '</div><p class="rz-p sm">' + esc(T('xKcN')) + '</p><p class="rz-p sm">' + esc((function () { var dp = S.dayPlan(st, todayStr()); return dp.job ? T('xCredJob', { b: fmt(dp.base) }) : (jobUi() && qaOn() ? T('xCredAsk') : T('xCredOff')); })()) + '</p>' + okBtn());
  }
  function openExplainWeight() { openSheet('xweight', shHead(T('xWeightT')) + '<p class="rz-p">' + esc(T('xWeightN')) + '</p>' + okBtn()); }

  /* ---------- ovqat qo'shish: BITTA oqim (tasdiqlangan maket, 3 ekran) ----------
     1) «Nima yedingiz?» + ovqat vaqti chipi (soatga qarab o'zi), qidiruv (ichida mikrofon), «Taom rasmi» · «Kafe menyusi», «Yaqinda yeganlaringiz» ([+] — bir bosishda, varaq ochiq qoladi)
     2) yozilganda — faqat natijalar (o'z taomlari birinchi, «meniki»); bir nechta taom yozilsa — tepada «Hammasini qo'shish: …»
     3) qator bosilsa — porsiya oynasi (portionHtml). Barcha kirish nuqtalari (Qo'shish, ovqat vaqti «+», Tarix «+», maslahat kartalari) — openAdd() */
  var fd = null;
  function mealNow() { var d = new Date(); return S.mealByHour(d.getHours(), d.getMinutes()); }
  function openAdd(o) {
    o = o || {}; fd = { date: o.date || todayStr(), meal: o.meal || mealNow(), mode: 'search', q: '', food: null, unit: null, qty: 1, editId: null, items: [], busy: false, added: {}, grp: o.grp || null };
    if (dbState === 2) lmIndex();
    openSheet('add', searchHtml()); ovBoot();          // klaviatura o'zi chiqmaydi (openSheet — noFocus)
    loadDb(function (err) { if (fd && kit.sheetKind() === 'add' && fd.mode === 'search') refreshRes(err); });
    if (!aiq && !(KD && KD.on) && navigator.onLine !== false) aiPeek();          // «bugun N ta qoldi»: seansda bir marta so'raladi (sanamaydi), keyin javoblardan yangilanadi
    if (o.food) pickFood(o.food);
  }
  function entUnitTxt(e) { if (e.pt && !e.fid) return e.pt; var vv = vOf(e.unit); if (e.unit === 'g100') return amtG(e.g, e.fid ? foodById(e.fid) : null); if (vv) return qtyStr(e.qty) + ' ' + vName(vv); if (e.vn) return qtyStr(e.qty) + ' ' + e.vn; return qtyStr(e.qty) + ' ' + (e.unit && e.unit !== 'pc' ? unitName(e.unit) : unitName('porsiya')); }
  function lastEntries(limit) {                        // eng oxirgi yozuvlar (yangisi birinchi), har taomdan bittadan: [{e, d, k}]
    var out = [], seen = {}, days = Object.keys(st.days).sort().reverse(), from = Dt.addDays(todayStr(), -120);
    for (var i = 0; i < days.length && out.length < limit; i++) {
      if (days[i] < from) break; var l = st.days[days[i]].food;
      for (var j = l.length - 1; j >= 0 && out.length < limit; j--) { var e = l[j], k = e.fid ? (dbAlias[e.fid] || e.fid) : (e.name ? 'n:' + e.name : null); if (!k || seen[k]) continue; seen[k] = 1; out.push({ e: e, d: days[i], k: k }); }
    }
    return out;
  }
  var fdLM = {};
  function lmIndex() { fdLM = {}; lastEntries(200).forEach(function (r) { fdLM[r.k] = r; }); }
  function lastFor(key) { return key ? (fdLM[key] || null) : null; }
  function defPortionTxt(f, sel) {
    var v = f.fam ? S.famVariant(f, sel || S.famDefault(f), null) : f; if (!v || !v.u || !v.u.length) return ''; var u = defUnit(v), g = u === 'g100' ? 100 : (S.unitGrams(v, u) || 0); if (!(g > 0)) return '';
    return T('aDefOne', { x: u === 'g100' ? '100 ' + gWord(v) : '1 ' + unitName(u), k: fmt(S.portion(v, g).kcal) });
  }
  function isSentence(q) { q = String(q || '').trim(); if (q.length < 6) return false; return /\d/.test(q) || /[,;+]/.test(q) || /(^|\s)(va|bilan|и|ва|ta|та)(\s|$)/i.test(q) || q.split(/\s+/).length >= 2; }
  function shBack(title, attrs) { return '<div class="rz-sh-h sl-ph"><button type="button" class="rz-x" ' + attrs + ' aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><b>' + esc(title) + '</b><button type="button" class="rz-x" data-act="sheetclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div>'; }
  function rcmineOpen() { openSheet('rcmine', shHead(T('ft_taomlarim')) + rcMineHtml() + '<div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="sheetclose">' + esc(T('close')) + '</button></div>'); }
  /* ovqat vaqti chipi: «Tushlik ▾» → 4 variantli kichik ro'yxat */
  function mealPickHtml() {
    return '<div class="kq-mw"><button type="button" class="kq-meal" id="kqMeal" data-act="qmeal" aria-haspopup="true" aria-expanded="false" aria-controls="kqMM" aria-label="' + esc(T('pMealT') + ': ' + mealName(fd.meal)) + '"><span>' + esc(T('mealS_' + fd.meal)) + '</span>' + ico('chev', 'dn') + '</button>' +
      '<div class="kq-mm" id="kqMM" role="menu" hidden>' + S.MEALS.map(function (m) { var on = m === fd.meal; return '<button type="button" role="menuitemradio" aria-checked="' + on + '" data-act="qmealset" data-m="' + m + '"' + (on ? ' class="on"' : '') + '><span>' + esc(mealName(m)) + '</span>' + (on ? ico('check', '', 2.6) : '') + '</button>'; }).join('') + '</div></div>';
  }
  function mealMenu(open) { var mm = $('#kqMM'), b = $('#kqMeal'); if (!mm || !b) return; mm.hidden = !open; b.setAttribute('aria-expanded', String(!!open)); if (open) { var f = mm.querySelector('.on') || mm.querySelector('button'); if (f) try { f.focus({ preventScroll: true }); } catch (e) {} } }
  function mealSet(m) { fd.meal = m; var w = $('.kq-mw'); if (w) w.outerHTML = mealPickHtml(); var b = $('#kqMeal'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }
  /* «Taom rasmi» · «Kafe menyusi» — mavjud funksiyalar; AI limiti ma'lum bo'lsa — tugma ichida kichik yozuv */
  function twoHtml() {          // v93: ➕ — katta yo'llar: Qidirish (yuqoridagi maydon) · Rasmdan (AI) · Shtrix-kod · [Menyudan] · Kechagidek / tez-tez (har biri nom + 1 qatorlik izoh)
    var off = navigator.onLine === false, menu = !!(Y && Y.menuOpen && window.KalkiMenyu && fd.date === todayStr()), sc = !!(window.KalkiShtrix && KalkiShtrix.kind() !== 'yoq');
    var lim = aiq ? '<small class="kq-lim' + (aiq.qoldi > 0 ? '' : ' z') + '">' + esc(aiq.qoldi > 0 ? T('qLeftPh', { n: aiq.qoldi }) : T('qNoLeft')) + '</small>' : '';
    var tile = function (id, act, ic, k, dis, extra, attrs) { return '<button type="button" class="ad-t" id="' + id + '" data-act="' + act + '"' + (attrs || '') + (dis ? ' disabled aria-disabled="true"' : '') + '><i aria-hidden="true">' + ico(ic) + '</i><span class="m"><b>' + esc(T(k)) + '</b><small>' + esc(T(k + 'H')) + '</small>' + (extra || '') + '</span></button>'; }; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    return '<div class="ad-tiles">' + tile('phBtn', 'fphoto', 'cam', 'adP_ras', off, lim) + (sc ? tile('scBtn', 'scopen', 'bcode', 'adP_sht', false) : '') + (menu ? tile('mnAdd', 'mnopen', 'mlist', 'qMenu', off, '', ' data-f="add"') : '') + tile('tpBtn', 'tpls', 'star', 'adP_kech', false) + '</div>';
  }
  function repaintPick() { var w = $('.ad-tiles'); if (w && fd && kit.sheetKind() === 'add' && fd.mode === 'search') { w.outerHTML = twoHtml(); } }
  function searchHtml() {
    var off = navigator.onLine === false, q = fd.q.trim();
    return '<div class="kq-h"><h2 class="kq-t">' + esc(T('qT')) + '</h2>' + mealPickHtml() + '</div>' +
      '<div class="ad-q"><b>' + esc(T('adP_qid')) + '</b><small>' + esc(T('adP_qidH')) + '</small></div><div class="kq-srch' + (q ? ' on' : '') + '"><input id="fdQ" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(T('apPh')) + '" value="' + esc(fd.q) + '" aria-label="' + esc(T('qT')) + '">' +
        (micOk() ? '<button type="button" class="kq-mic" id="micBtn" data-act="fmic" aria-label="' + esc(T('vMic')) + '"' + (off ? ' disabled aria-disabled="true"' : '') + '>' + ico('mic') + '</button>' : '<span class="kq-mic z" aria-hidden="true">' + ico('search') + '</span>') + '</div>' +
      '<div id="fdPickW"' + (q ? ' hidden' : '') + '>' + remChipsHtml() + twoHtml() + '<button type="button" class="sl-txtbtn kq-lbl" data-act="lbphoto">' + ico('lbl', 'sl-inl') + esc(T('qLblLink')) + '</button>' + '<div id="fdRecent">' + (q ? '' : recentHtml()) + '</div></div>' +
      '<div class="sl-res" id="fdRes"' + (q ? '' : ' hidden') + '>' + (q ? resultsHtml() : '') + '</div>';
  }
  /* bitta qator: ikonka, nom (+ «meniki»/«odatiy» belgisi), porsiya · kkal, o'ngda [+] (✓ — qayta bosilsa bekor) */
  function rowHtml(o) {
    return '<div class="sl-rw' + (o.dim ? ' dim' : '') + '"><button type="button" class="sl-rr" ' + o.main + '>' + o.tile + '<span class="m"><span class="nm">' + esc(o.nm) + (o.tag ? ' <span class="sl-kb sl-mine">' + esc(o.tag) + '</span>' : '') + (o.bad ? ' <span class="sl-kb sl-rb">' + esc(T('rBadge')) + '</span>' : '') + (o.extra || '') + (o.fav ? ' ' + ico('heart', 'fv') : '') + '</span>' + (o.sub ? '<span class="tm">' + esc(o.sub) + '</span>' : '') + '</span></button>' +
      '<button type="button" class="sl-pl' + (o.done ? ' done' : '') + '" ' + o.plus + ' aria-label="' + esc((o.done ? T('aDone') : T('aQuickAdd')) + ': ' + o.nm) + '">' + (o.done ? ico('check', '', 2.6) : ico('plus', '', 2.4)) + '</button></div>';
  }
  function recRow(r) {                               // oxirgi yozuv: [+] — xuddi o'sha porsiya (AI/rasm yozuvi ham)
    var e = r.e, f = e.fid ? foodById(e.fid) : null, base = f && f.al ? (foodById(f.al.f) || f) : f, nm = (f && f.custom ? e.name : '') || entNm(e) || '?';          // v105: joriy tilda
    var plus = 'data-act="fquick" data-d="' + r.d + '" data-i="' + e.id + '" data-fk="' + esc(r.k) + '"';
    /* bazadagi taom — qator porsiya oynasini ochadi; fid'siz yozuv (AI/rasm/matn) yoki bazadan o'chgan taom — qator [+] bilan bir xil (xuddi o'sha porsiya qo'shiladi) */
    return rowHtml({ main: f ? 'data-act="pickfood" data-id="' + esc(e.fid) + '"' : plus, tile: tileHtml(e.fid || iconFid(e), e.vr, nm, 46, false, e.ikat), nm: nm, tag: base && base.custom ? T('qMine') : '', sub: entUnitTxt(e) + ' · ' + fmt(e.kcal) + ' ' + T('kcal'), plus: plus, done: !!fd.added[r.k] });
  }
  function foodKey(f, pk, pre) { return (f.fam ? f.fam.id : (dbAlias[f.id] || f.id)) + (pk ? '|' + JSON.stringify(pk) : '') + (pre ? '|' + pre.q + (pre.u || '') : ''); }
  function famFull(fm, vr) { var x = fm && fm.fam && fm.fam.fn && fm.fam.fn[vr]; return x ? (lang === 'ru' && x.r ? x.r : x.n) : ''; }          // v78: oilaning har varianti o'z TO'LIQ nomi bilan («Qahva (qora, shakarsiz)», «Latte (sutli, shakarsiz)»)
  function foodRow(f, pk, src, pre) {                     // baza/o'z taomi: [+] — oxirgi marta yegan porsiyasi, bo'lmasa odatiy porsiya (qatorda aynan shu yoziladi)
    var o = {}, ok = prepFood(o, f.id, pk, pre), key = foodKey(f, pk, pre), pt = ok ? pwCalc(o) : null, vl = ok && o.fam && (pk || o.food.vr !== S.famKey(o.fam, null)) ? S.famLabel(o.fam, o.food.vr, null, lang) : '', pj = (pk ? ' data-pick="' + esc(JSON.stringify(pk)) + '"' : '') + (pre ? ' data-pre="' + esc(JSON.stringify(pre)) + '"' : ''), nm = (ok && vl && famFull(o.fam, o.food.vr)) || (nameOf(f) + (vl ? ' · ' + vl : ''));
    return rowHtml({ main: 'data-act="pickfood" data-id="' + esc(f.id) + '"' + pj, tile: tileHtml(f.id, null, nameOf(f), 46), nm: nm, tag: f.custom ? T('qMine') : '', bad: rI(f).hit.length, fav: st.favs.indexOf(f.id) > -1, extra: f.kf && Y ? ' ' + Y.badge({ kafe: true }) : '',
      sub: pt ? pwSumQ(o) + ' · ' + fmt(pt.kcal) + ' ' + T('kcal') + (f.tm ? ' · ' + T('qApprox') : '') : '', plus: 'data-act="fadd" data-id="' + esc(f.id) + '"' + pj + ' data-fk="' + esc(key) + '" data-src="' + src + '"', done: !!fd.added[key] });
  }
  function tplRow(t) {                               // «Odatdagi» to'plam: qator — ro'yxat (belgilab qo'shish), [+] — hammasi bir bosishda
    var x = t.items[0] || {};
    return rowHtml({ main: 'data-act="tplopen" data-id="' + t.id + '"', tile: tileHtml(x.fid, x.vr, x.n || t.name, 46), nm: t.name, tag: T('qTpl'), sub: T('aCnt', { n: t.items.length, k: fmt(S.tplKcal(t)) }), plus: 'data-act="tpladd" data-id="' + t.id + '"', done: !!fd.added['t:' + t.id] });
  }
  function recentList() {                            // odatdagilar (≤2) → o'z taomlari (≤3, hali yeyilmaganlari ham) → oxirgi takrorlanmas taomlar; jami ≤ 8
    var le = lastEntries(40).filter(function (r) { var i = rEntInfo(r.e); return !i.pork && !i.hit.length; });
    var mine = function (r) { var f = r.e.fid ? foodById(r.e.fid) : null; return !!(f && f.custom); }, seen = {};
    var mr = le.filter(mine).slice(0, 3); mr.forEach(function (r) { seen[r.e.fid] = 1; });
    var mn = (st.customFoods || []).filter(function (f) { return !seen[f.id] && !le.some(function (r) { return r.e.fid === f.id; }); }).slice(-Math.max(0, 3 - mr.length)).reverse();
    return (st.tpls || []).slice(0, 2).map(function (t) { return { t: t }; }).concat(mr.map(function (r) { return { r: r }; }), mn.map(function (f) { return { f: f }; }), le.filter(function (r) { return !mine(r); }).map(function (r) { return { r: r }; })).slice(0, 8);
  }
  function recentHtml() {                            // «Yaqinda yeganlaringiz» (ochilgandagi ro'yxat saqlanadi — [+] bosilganda qatorlar siljimaydi); hali hech narsa yo'q — mashhur milliy taomlar
    if (dbState !== 2) return '';
    var l = fd.recSnap || (fd.recSnap = recentList());
    if (l.length) return '<div class="sl-sech"><h3>' + esc(T('qRecent')) + '</h3></div>' + l.map(function (x) { return x.t ? tplRow(x.t) : (x.r ? recRow(x.r) : foodRow(x.f, null, 'oxirgilar')); }).join('');
    var pop = rSplit(allFoods().filter(function (f) { return f.t === 'o' && f.top && !f.custom && !f.h; })).show.slice(0, 6);
    if (pop.length < 4) pop = rSplit(allFoods().filter(function (f) { return f.t === 'o' && !f.custom && !f.h; })).show.slice(0, 6);
    return '<div class="sl-sech"><h3>' + esc(T('aPop')) + '</h3></div>' + pop.map(function (f) { return foodRow(f, null, 'qidiruv'); }).join('');
  }
  /* ko'p taomli gap («osh va choy», «2 ta non, choy»): tepada BITTA qator — mavjud ajratish (lokal, topilmagani — AI, limit bilan) */
  var multiMiss = 0;                                  // «Hammasini qo'shish»da topilmagan qism bormi (hammasi topilsa — «topilmadi» deb yozilmaydi)
  function multiHtml(q, n) {
    multiMiss = 0; fd.qPart = 0; if (!isSentence(q)) return ''; var r; try { r = S.parseText(S.respace(q, allFoods(), {}), allFoods(), { recents: st.recents, favs: st.favs, freq: S.freqMap(st, todayStr(), 30, dbAlias), vessels: st.vessels }); } catch (e) { return ''; }
    multiMiss = r.missing.length; fd.qPart = r.items.length && r.missing.length ? 1 : 0;          // v74: qisman topilgan — «3 tadan 2 tasi», AI faqat topilmagan qism uchun
    var parts = r.items.map(function (x) {          // qisqa: «non ½ + qaymoq 50 g + qora choy»
      var nm = S.splitQty(x.text).name || x.text;     // gramm va yarimta — qisqa; qolgani yozilganidek («2 ta somsa», «1 kosa osh»)
      return x.unit === 'g100' ? nm + ' ' + fmt(Math.round(x.g)) + ' ' + unitName('g100') : (x.qty === 0.5 ? nm + ' ½' : x.text);
    }).concat(r.missing).map(function (s) { return String(s).trim(); }).filter(Boolean);
    if (parts.length < 2 && !(parts.length === 1 && !n && r.items.length)) return '';
    var off = navigator.onLine === false && r.missing.length, lim = r.missing.length && aiq ? '<small class="kq-lim' + (aiq.qoldi > 0 ? '' : ' z') + '">' + esc(aiq.qoldi > 0 ? T('qLeftAi', { n: aiq.qoldi }) : T('qNoLeft')) + '</small>' : '', part = fd.qPart ? '<p class="kq-part">' + esc(T('qPart', { a: r.items.length, b: r.items.length + r.missing.length })) + ' · ' + esc(T('qAiFor', { x: r.missing.join(', ') })) + '</p>' : '';
    return part + '<button type="button" class="kq-all" id="fdAi" data-act="fqai"' + (off ? ' disabled aria-disabled="true"' : '') + '><i aria-hidden="true">' + ico('plus', '', 2.4) + '</i><span class="m"><b>' + esc(T('qAll', { x: parts.join(' + ') })) + '</b>' + lim + '</span></button>';
  }
  function noneHtml() {                               // v67: «Topilmadimi? Qadoq yorlig'ini suratga oling» (karta) + «Qo'lda kiritish» + ovoz; birinchi «topilmadi»da — bir martalik maslahat
    var off = navigator.onLine === false, tip = fd.lbTip || !prefs().lbTip; if (!prefs().lbTip) { prefs().lbTip = 1; fd.lbTip = true; save(); }
    var nq = fd && fd.q ? String(S.splitQty(fd.q.trim()).name || fd.q.trim()) : '';          // v117: «Не нашли „фуагра"» — so'rov matni bilan
    return '<div class="kq-none"><b>' + esc(nq && nq.length <= 40 ? T('qNf', { x: nq }) : T('qNone')) + '</b>' + (fd && fd.q && fd.q.trim().length > 2 && !fd.qPart ? '<button type="button" class="kq-lbc" data-act="qnai"' + (off ? ' disabled aria-disabled="true"' : '') + '><i aria-hidden="true">' + ico('spark') + '</i><span class="m"><b>' + esc(T('qNoneAi')) + '</b><small>' + esc(T('qNoneAiH')) + '</small></span>' + ico('chev', 'r') + '</button>' : '') + '<button type="button" class="kq-lbc" data-act="lbphoto"' + (off ? ' disabled aria-disabled="true"' : '') + '><i aria-hidden="true">' + ico('lbl') + '</i><span class="m"><b>' + esc(T('qNoneLbl')) + '</b><small>' + esc(T('qNoneLblH')) + '</small></span>' + ico('chev', 'r') + '</button>' +
      '<div class="kq-nb"><button type="button" class="rz-btn" data-act="lbman">' + ico('pen') + '<span>' + esc(T('lbManT')) + '</span></button>' + (micOk() ? '<button type="button" class="rz-btn" data-act="fmic"' + (off ? ' disabled aria-disabled="true"' : '') + '>' + ico('mic') + '<span>' + esc(T('qVoice')) + '</span></button>' : '') + '</div>' +
      (tip ? '<p class="kq-tip">' + ico('spark', 'sl-inl') + esc(T('qLblTip')) + '</p>' : '') + '</div>';
  }
  function nfHtml(q) {                                  // v117: «Не нашли „холодец"» + «Добавить своё блюдо» / «Спросить AI» (o'xshash natijalar bu blokdan pastda)
    var off = navigator.onLine === false;
    return '<div class="kq-none kq-nf"><b>' + esc(T('qNf', { x: q })) + '</b>' + (fd && fd.q && fd.q.trim().length > 2 && !fd.qPart ? '<button type="button" class="kq-lbc" data-act="qnai"' + (off ? ' disabled aria-disabled="true"' : '') + '><i aria-hidden="true">' + ico('spark') + '</i><span class="m"><b>' + esc(T('qNoneAi')) + '</b><small>' + esc(T('qNoneAiH')) + '</small></span>' + ico('chev', 'r') + '</button>' : '') + '<button type="button" class="kq-lbc" data-act="fcustom"><i aria-hidden="true">' + ico('plus') + '</i><span class="m"><b>' + esc(T('qOwn')) + '</b></span>' + ico('chev', 'r') + '</button></div>';
  }
  function rI(f, vr) { return Y ? Y.rinfo(f, vr) : { pork: false, hit: [] }; }
  if (window.KalkiTavsiya) {          // v106: tavsiya porsiyalari — baza (foodById) va «Yemaydiganlarim» filtri
    KalkiTavsiya.init(function (id) { try { return foodById(id); } catch (e) { return null; } });
    KalkiTavsiya.setFilter(function (f) { var r = rI(f); return !(r.pork || r.hit.length); });
  }
  function rSplit(list, keepPork) { var o = { show: [], hid: [] }; list.forEach(function (f) { var i = rI(f); if (i.pork && !keepPork) return; (i.hit.length ? o.hid : o.show).push(f); }); return o; }
  function rNoPork(list) { return list.filter(function (f) { return !rI(f).pork; }); }
  function rEntInfo(e) { var f = e.fid ? foodById(e.fid) : null; return f ? rI(f.al ? (foodById(f.al.f) || f) : f, e.vr || null) : { pork: false, hit: [] }; }
  function rHits() { if (!Y || !fd || (fd.mode !== 'portion' && fd.mode !== 'item')) return []; var o = fd.mode === 'item' ? fd.items[fd.ix] : fd; if (!o) return []; if (!o.food && fd.mode === 'item') return o.rHit || []; if (!o.food || o.food.custom || (fd.mode === 'portion' && fd.editId != null)) return []; var f = o.fam || o.food; return rI(f, o.fam ? o.food.vr : null).hit; }      // AI matn / rasm natijasi (item) ham: taom tanilsa — o'sha yumshoq ogohlantirish
  function rWarnInner() { var h = rHits(); return h.length ? '<div class="sl-rwarn" role="note">' + ico('warn') + '<span>' + esc(T('rWarn', { x: Y.hitText(h) })) + '</span></div>' : ''; }
  /* v107: qidiruvda tayyorlash usuli so'zi («tovuq kotlet aerogril», «курица в духовке»): usul so'zisiz qidirilib, shu usuli bor oila taomlari birinchi; tanlovda usul oldindan belgilanadi */
  function usulFirst(all, um, qn0) {
    if (!um || !um.u) return all; var al2 = S.search(allFoods(), um.q, srchOpts(40, true)).filter(function (f) { return S.usulPick(f, um.u); }); if (!al2.length) return all;
    var top = all[0]; if (top && !top.fam && al2.indexOf(top) < 0 && S.exactName && S.exactName(top, qn0)) return all;          // iboraga AYNAN mos alohida taom («Qovurilgan sazan») — tartib o'zgarmaydi
    var seen = {}; var out = al2.concat(all).filter(function (f) { if (seen[f.id]) return false; seen[f.id] = 1; return true; }); out.fuzzy = all.fuzzy && !al2.length; return out;
  }
  function pickU(pk, f, um) { var up = um && um.u ? S.usulPick(f, um.u) : null; if (!up) return pk; return Object.assign({}, pk || {}, up); }
  function resultsHtml() {
    if (dbState !== 2 || (Y && !Y.chReady())) return '<div class="rz-mut">' + esc(T('aLoading')) + '</div>';
    var q = fd.q.trim(), sq = S.splitParts(q).length > 1 ? {} : S.splitQty(q), pre = sq.qty != null && sq.name ? { q: sq.qty, u: sq.unit } : null, qn = pre ? sq.name : q, um = S.usulQ ? S.usulQ(qn) : { u: null }, all = usulFirst(S.search(allFoods(), qn, Object.assign(srchOpts(40, true), { simDrop: 1 })), um, qn),          // «рис вареный 100 г» → «рис вареный» qidiriladi, natija 100 g bilan
        list = all.filter(function (f) { return f.custom; }).concat(all.filter(function (f) { return !f.custom; }));          // qidiruv: odam o'zi yozgan — HAMMASI (cheklangani belgi bilan); o'z taomlari birinchi
    var head = multiHtml(q, all.sim ? 0 : list.length);          // v117: faqat o'xshashlar — aniq natija yo'q (bir taomli gap: «Hammasini qo'shish» avvalgidek chiqadi)
    if (!all.length) { var brAll = brandRel(qn); if (brAll.length) { all = brAll; all.fuzzy = true; list = all.slice(); } }          // v109: brend nomi — natija yo'q bo'lsa umumiy taomlar «Balki: …» sifatida (raqam o'ylab topilmaydi)
    var simOn = !!all.sim && !(head && !multiMiss);          // v117: aniq moslik yo'q, faqat o'xshashlar (ko'p taomli gap to'liq tanilgan bo'lsa — emas: «Hammasini qo'shish» yetarli)
    qjNote(q, (!!list.length && !simOn) || !!(head && !multiMiss));          // faqat o'xshashlar bo'lsa — «natijasiz» va admin «topilmagan»
    var dk = dkRes(qn, q), dkH = dk && dk.length ? dkHtml(dk) : (dk === undefined && qn.length >= 2 ? '<p class="rz-mut sm kq-dkl">' + esc(T('dkLoad')) + '</p>' : '');          // «Do'kon mahsulotlari»: asosiy bazadan keyin (talab bo'yicha yuklanadi)
    if (simOn && list.length && !(dk && dk.length)) qtNote(q);
    if (!list.length) { if (dk && dk.length) return head + dkH + dkOwn(); if (!head || multiMiss) qtNote(q); return head && !multiMiss ? head : head + dkH + noneHtml(); }          // v68: gap to'liq tanilgan — faqat «Hammasini qo'shish» («Topilmadi» yo'q)
    var FATX = { sut: 1, kefir: 1, qatiq: 1, smetana: 1 }, noNum = !/\d/.test(qn);          // sut mahsulotlari: yog'liligi yozilmagan bo'lsa — har variant alohida qator (0,5% → 6%, tartib bilan)
    var own = '<button type="button" class="sl-txtbtn kq-own" data-act="fcustom">' + ico('plus', 'sl-inl') + esc(T('qOwn')) + '</button>';          // topilgani mos kelmasa — o'z taomi (ro'yxat oxirida, sokin havola)
    var rel = !all.fuzzy && list[0] && list[0].bl ? list[0].bl.map(foodById).filter(function (r) { return r && !r.h && list.indexOf(r) < 0; }) : [];
    rel = rel.concat(brandRel(qn).filter(function (r) { return list.indexOf(r) < 0 && rel.indexOf(r) < 0; }));          // v109: brend nomi («Bahrom», «48 копеек») — brend turi yorlig'i bo'lmasa, mos umumiy taom «Balki: …» da          // v108: yaqin taom («безе» → beze birinchi, zefir — «Balki: …» taklifida)
    var relHtml = rel.length ? '<p class="kq-tip kq-fz">' + ico('spark', 'sl-inl') + esc(T('qFz')) + '</p>' + rel.map(function (r) { return foodRow(r, null, 'qidiruv', pre); }).join('') : '';
    var fzNote = all.fuzzy ? '<p class="kq-tip kq-fz">' + ico('spark', 'sl-inl') + esc(T('qFz')) + '</p>' : '';
    var nfTop = '';
    if (simOn) { nfTop = dk && dk.length ? '' : nfHtml(qn); fzNote = '<p class="kq-tip kq-fz kq-sim">' + esc(T(dk && dk.length ? 'qFz' : 'qSim')) + '</p>'; } else if (all.sim) fzNote = '';          // v117: aniq moslik yo'q — avval «Не нашли», o'xshashlar pastda «Похожие:»          // v100: imlo xatosiga chidamli moslik — «Balki: …» (aniq natija bo'lmaganda)
    var rowOf = function (f) { if (noNum && f.fam && FATX[f.fam.id] && f.fam.ax && f.fam.ax[0] && f.fam.ax[0].i === 'yogliligi') { var ax = f.fam.ax[0]; return ax.o.map(function (o) { var pk = {}; pk[ax.i] = o.i; return foodRow(f, pk, 'qidiruv', pre); }).join(''); } return foodRow(f, f.fam ? pickU(S.famPick(f, qn), f, um) : null, 'qidiruv', pre); };
    /* tartib (ishonch bo'yicha): asosiy taom → do'kon mahsuloti → restoran → «Balki» (taxminiy o'xshash) → «Не нашли» (AI / yorliq rasmi) */
    var fz = all.fuzzy || all.sim, base = list.filter(function (f) { return !f.tm || f.custom; }), rest = list.filter(function (f) { return f.tm && !f.custom; });
    if (fz) return nfTop + head + dkH + fzNote + list.map(rowOf).join('') + relHtml + own;
    var restH = rest.length ? (base.length ? '<p class="kq-sec">' + esc(T('tmT')) + '</p>' : '') + rest.map(rowOf).join('') : '';
    return head + base.map(rowOf).join('') + dkH + restH + relHtml + own;
  }
  /* v109: brend → «Balki» (data/ovqatlar.json `br`, tools/ovqatlar-brend.js): so'rov brend nomini (so'z chegarasida) o'z ichiga olsa — shu brendning yorlig'i bo'lmagan turlariga mos umumiy taomlar */
  function brandRel(qn) {
    var s = ' ' + S.key(qn || '') + ' ', out = [];          // S.key: lotin/kirill, x ≡ h («baxroma» = «bahroma» = «бахрома»)
    dbBr.forEach(function (b) { if (!b.ak) b.ak = b.a.map(function (a) { return S.key(a); }); if (!b.ak.some(function (a) { return a && s.indexOf(' ' + a + ' ') >= 0; })) return; b.f.forEach(function (id) { var f = foodById(id); if (f && out.indexOf(f) < 0) out.push(f); }); });
    return out;
  }
  /* ---- «Do'kon mahsulotlari» qatlami (assets/kalkifit-dokon.js; ma'lumot: Open Food Facts, ODbL) — talab bo'yicha yuklanadi ----
     dkRes: tayyor natija (massiv), undefined — yuklanmoqda (tayyor bo'lgach natijalar yangilanadi). Ko'p so'zli gap / bir nechta taom — qidirilmaydi. */
  function dkRes(qn, q) {
    var K = window.KalkiDokon; if (!K || !qn || qn.length < 2 || (fd && fd.qPart) || S.splitParts(q).length > 1 || KD.on) return null;
    var r = K.peek(qn); if (r) return r;
    K.find(qn).then(function () { if (fd && kit.sheetKind() === 'add' && fd.mode === 'search' && fd.q.trim() === q) refreshRes(); });
    return navigator.onLine === false ? null : undefined;
  }
  function dkLat() { return lang !== 'ru' && !isCyr(); }          // UZ lotin interfeysi: ruscha nom lotinga o'giriladi (ЎЗ va RU — asl yozuv)
  function dkSub(it) { var u = T(it.birlik === 'ml' ? 'dkMl' : 'gram'); return [T('dkLbl'), dkLat() ? KalkiDokon.lat(it.brend) : it.brend, it.qadoq ? fmt(it.qadoq) + ' ' + u : '', fmt(it.k) + ' ' + T('kcal') + ' / 100 ' + u].filter(Boolean).join(' · '); }
  function dkHtml(arr) {
    return '<p class="kq-sec">' + esc(T('dkT')) + '</p>' + arr.slice(0, 8).map(function (it) {
      var a = 'data-act="dkpick" data-kod="' + esc(it.kod) + '"';
      var nm = KalkiDokon.disp(it, { max: 40, lat: dkLat() });
      return rowHtml({ main: a + ' aria-label="' + esc(KalkiDokon.disp(it, { full: 1, lat: dkLat() })) + '"', tile: tileHtml(null, null, nm, 46), nm: nm, sub: dkSub(it), plus: a + ' data-fk="dk:' + esc(it.kod) + '"', done: !!(fd && fd.added['dk:' + it.kod]) });
    }).join('');
  }
  function dkOwn() { return '<button type="button" class="sl-txtbtn kq-own" data-act="fcustom">' + ico('plus', 'sl-inl') + esc(T('qOwn')) + '</button>'; }
  function dkPick(kod) {          // do'kon mahsuloti → «Mening taomlarim»ga (shtrix-kod bilan, off:1 — manba va litsenziya kartada) → odatiy porsiya oynasi
    var K = window.KalkiDokon, q = fd && fd.q ? String(S.splitQty(fd.q.trim()).name || fd.q.trim()) : '', arr = (K && K.peek(q)) || [], it = arr.filter(function (x) { return x.kod === kod; })[0]; if (!it) return;
    var f = S.addScanned(st, { kod: it.kod, nom: KalkiDokon.disp(it, { full: 1, lat: dkLat() }), brend: it.brend, k: it.k, p: it.p, f: it.f, c: it.c, qadoq: it.qadoq, porsiya: it.porsiya, birlik: it.birlik, manba: 'off', dk: 1, tf: it.tf, sh: it.sh, fb: it.fb });
    if (!f) return; f.dk = 1; save(); stEv('dokon', 'tanlandi'); pickFood(f.id);
  }
  /* ishonch darajasi: tek (ma'lumotnoma) · yor (yorliq / Open Food Facts) · jam (jamoatchilik: ≥2 mustaqil tasdiq) · tax (tarkib bo'yicha hisob) · ai; o'z taomi — null */
  function trustOf(f) { if (!f) return 'ai'; if (f.off) return 'yor'; if (f.yq) return 'jam'; if (f.custom) return f.src === 'shtrix' ? 'jam' : null; if (f.tm) return 'tax'; return 'tek'; }
  /* v74: umumiy qidiruv hisobi (anonim, so'zsiz): har xil so'rov seansda bir marta — «qidiruv_jami»; natija chiqmasa qo'shimcha «qidiruv_natijasiz» (admin: natijasiz ulush) */
  var qjTm = null;
  function qjNote(q, found) {
    clearTimeout(qjTm);
    qjTm = setTimeout(function () {
      if (!fd || fd.q.trim() !== q || q.length < 2) return; var k = q.toLowerCase(); fd.qjSeen = fd.qjSeen || {}; if (fd.qjSeen[k]) return; fd.qjSeen[k] = 1;
      stEv('qidiruv_jami'); if (!found) stEv('qidiruv_natijasiz');
    }, 2500);
  }
  var QT_LS = 'kalki_fit_qt', qtTm = null;
  function qtNorm(q) {
    var s0 = String(q == null ? '' : q).toLowerCase().replace(/[\u2019\u2018\u02bb\u02bc`\u00b4]/g, "'").replace(/\s+/g, ' ').trim();
    if (s0.length < 2 || s0.length > 40 || /[@\/\\<>{}\[\]|=:;#$%^&*_~+]|https?|www\./.test(s0) || (s0.match(/\d/g) || []).length > 4 || !/[a-z\u0430-\u044f\u0451\u045e\u049b\u0493\u04b3]/i.test(s0)) return '';
    return /^[a-z0-9\u0430-\u044f\u0451\u045e\u049b\u0493\u04b3' ,.()%-]+$/i.test(s0) ? s0 : '';
  }
  function qtNote(q) {                               // topilmagan so'z: miqdorsiz («рис вареный 100 г» → «рис вареный»)
    if (KD.on || (navigator.doNotTrack === '1') || navigator.globalPrivacyControl === true || !window.fetch) return;
    clearTimeout(qtTm);
    qtTm = setTimeout(function () {
      if (!fd || fd.q.trim() !== q) return; var w = qtNorm(S.splitQty(q).name || q), d = todayStr(); if (!w) return;
      var dq = String(S.splitQty(q).name || q), dkr = window.KalkiDokon && KalkiDokon.peek(dq); if (dkr && dkr.length) return;          // do'kon qatlamida topildi — «topilmagan» emas
      var m = {}; try { m = JSON.parse(localStorage.getItem(QT_LS) || '{}') || {}; } catch (e) {}
      Object.keys(m).forEach(function (k) { if (k.slice(0, 10) !== d) delete m[k]; });
      if (m[d + '|' + w]) return; m[d + '|' + w] = 1; try { localStorage.setItem(QT_LS, JSON.stringify(m)); } catch (e) {}
      stEv('qidiruv_topilmadi');
      try { fetch('/api/qidiruv', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k: [{ s: d, q: w, n: 1, b: dbBv || undefined }] }), keepalive: true }).catch(function () {}); } catch (e) {}
    }, 2500);
  }
  /* v67: qaysi fast-food TARMOG'I qidirilgani (anonim, qat'iy ro'yxat — functions/api/stat.js tarmoq_qidiruv; seansda har tarmoq bir marta) */
  var TM_RE = { evos: /^(evos|эвос|evoc)/, maxway: /^(max ?way|maks ?vey|макс ?вей|maxvey)/, oqtepa: /^(oqtepa|oktepa|окт[еэ]па|ok tepa)/, bellissimo: /^(bel+is+imo|бел+ис+имо)/, kfc: /^(kfc|кфс|кфц|kafsi)/, feedup: /^(feed ?up|fid ?ap|фид ?ап)/, lesailes: /^(les ?ailes|лес ?аил|les ?ail)/, chopar: /^(chopar|чопар)/ };
  function tmNote(q) { var w = String(q || '').toLowerCase().trim(); Object.keys(TM_RE).forEach(function (k) { if (TM_RE[k].test(w) && !(fd.tmSeen || (fd.tmSeen = {}))[k]) { fd.tmSeen[k] = 1; stEv('tarmoq_qidiruv', k); } }); }
  function refreshRes(err) {                         // 1-ekran (bo'sh qidiruv) ↔ 2-ekran (natijalar): maydon DOM'i almashtirilmaydi — fokus/klaviatura saqlanadi
    if (!fd || kit.sheetKind() !== 'add' || fd.mode !== 'search') return;
    if (Y && !Y.chReady()) Y.loadCh(function () { if (fd && kit.sheetKind() === 'add' && fd.mode === 'search') refreshRes(); });
    if (dbState === 2) lmIndex();
    var q = fd.q.trim(), pw = $('#fdPickW'), rs = $('#fdRes'), rc = $('#fdRecent'), sr = $('.kq-srch'); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    if (sr) sr.classList.toggle('on', !!q); if (pw) pw.hidden = !!q; if (rs) rs.hidden = !q; sheetFull();
    if (q) { if (rc) rc.innerHTML = ''; if (rs) rs.innerHTML = err ? '<div class="rz-mut">' + esc(T('aNone')) + '</div>' : resultsHtml(); tmNote(q); }          // «Yaqinda» tozalanadi — natijalar bilan takrorlanmasin
    else { if (rc) rc.innerHTML = err ? '' : (fd.grp && dbState === 2 ? grpHtml(fd.grp) : recentHtml()); if (rs) rs.innerHTML = ''; }
  }
  function backToSearch() { fd.mode = 'search'; fd.food = null; fd.fam = null; fd.base = null; setSheet(searchHtml()); refreshRes(dbState === 0); }
  function mealChips(sel, act) { return '<div class="rz-chips" role="group" aria-label="' + esc(T('pMeal')) + '">' + S.MEALS.map(function (m) { return '<button type="button" class="rz-chip' + (sel === m ? ' on' : '') + '" data-act="' + act + '" data-m="' + m + '" aria-pressed="' + (sel === m) + '">' + esc(mealName(m)) + '</button>'; }).join('') + '</div>'; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  /* ---------- porsiya oynasi (bitta): qidiruvdan tanlash, saqlangan yozuv, AI matn/rasm qatorlari ---------- */
  function pwO() { return fd.mode === 'item' ? fd.items[fd.ix] : fd; }
  function pwBaseG(o) { return o.base ? (o.base.g || 0) : 0; }
  function vFillChips(o) {
    if (!vOf(o.unit)) return ''; var fl = o.vfill || 'tola'; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    return '<div class="rz-fl">' + esc(T('vfT')) + '</div><div class="rz-chips" id="fdFill" role="group" aria-label="' + esc(T('vfT')) + '">' + ['yarim', 'tola', 'kop'].map(function (k) { return '<button type="button" class="rz-chip sm' + (fl === k ? ' on' : '') + '" data-act="vfill" data-f="' + k + '" aria-pressed="' + (fl === k) + '">' + esc(T('vf_' + k)) + '</button>'; }).join('') + '</div>';
  }
  function vkey(o) { var f = o && (o.fam || o.food); if (!f) return null; return f.fam ? f.fam.id : (dbAlias[f.id] || f.id); }          // «taom oilasi» kaliti: oila id yoki yakka taom id
  function vOf(u) { return u && String(u).indexOf('v:') === 0 ? S.vesselById(st, +String(u).slice(2)) : null; }
  function vName(v) { return v.name || T('vn_' + v.kind); }
  function vLabel(v, key) { return vName(v) + ' · ' + fmt(v.fam[key]) + ' ' + T('gram'); }
  function pwUg(o, u) { var vv = vOf(u); if (vv) return S.vessGrams(vv, vkey(o), o.vfill); if (u === 'g100') return 1; return o.food ? (S.unitGrams(o.food, u) || 0) : pwBaseG(o); }   // 1 birlik necha gramm
  function pwUnits(o) { if (!o.food) return ['pc'].concat(pwBaseG(o) > 0 ? ['g100'] : []); var l = o.food.u.map(function (u) { return u[0]; }), d = defUnit(o.food), vs = S.vesselsFor(st, vkey(o)).map(function (v) { return 'v:' + v.id; }); return vs.concat([d], l.filter(function (k) { return k !== d; })); }
  function pwUName(u) { var vv = vOf(u); if (vv) return vName(vv); return u === 'pc' ? unitName('porsiya') : (u === 'g100' ? T('pwGramm') : unitName(u)); }
  function pwGrams(o) { return o.unit === 'g100' ? o.qty : pwUg(o, o.unit) * o.qty; }
  /* v68: NOANIQ MIQDOR («non», «somsa»… miqdorsiz): S.ambOpts — «Qancha edi?» (tilim · chorak · yarim · butun); tanlanmaguncha taxminiy miqdor (o.aq) */
  function ambSet(o) { var a = o && o.food && S.ambOpts(o.food, o.unit); if (!a) return false; var d = a.opts[a.def]; o.amb = true; o.aq = true; o.unit = d.unit; o.qty = d.qty; return true; }
  function ambList(o) { return o && o.amb && o.food ? S.ambOpts(o.food, 'dona') : null; }
  function ambCur(o) { var a = ambList(o); if (!a) return null; return a.opts.filter(function (x) { return x.unit === o.unit && Math.abs(x.qty - o.qty) < 1e-6; })[0] || null; }
  function ambTxt(o) { var c = ambCur(o); return '≈ ' + (c ? T('amb_' + c.k) : qtyStr(o.qty) + ' ' + pwUName(o.unit)); }
  function pwCalc(o) {
    var g = pwGrams(o); if (o.food) return adAdd(S.portion(o.food, g), o);
    var b = o.base, m = o.unit === 'g100' ? (b.g > 0 ? o.qty / b.g : 1) : o.qty, r1 = function (x) { return Math.round(x * m * 10) / 10; };
    return { g: Math.round(g), kcal: Math.round(b.kcal * m), p: r1(b.p), f: r1(b.f), c: r1(b.c) };
  }
  /* v87: choy/qahva QO'SHIMCHASI (shakar 0–3 q., asal, navvot, sut, limon, murabbo) — S.adCalc; birlik (piyola/chashka) boshiga, grammda bir marta */
  function adAdd(r, o) { if (!o.ad || !o.food || !S.adOk(o.food)) return r; var a = S.adCalc(o.ad, o.unit === 'g100' ? 1 : o.qty), r1 = function (x) { return Math.round(x * 10) / 10; }; return { g: r.g, kcal: Math.round(r.kcal + a.kcal), p: r1(r.p + a.p), f: r1(r.f + a.f), c: r1(r.c + a.c) }; }
  function adRow(o) {
    if (fd.mode !== 'portion' || !o.food || o.base || !S.adOk(o.food)) return '';
    var a = o.ad || {}, sh = a.sh || 0, kc = function (k, v) { var x = {}; x[k] = v; return Math.round(S.adCalc(x, 1).kcal); };
    var chip = function (k, v, lab, on) { var plus = v ? kc(k, v) : 0; return '<button type="button" class="rz-chip sm' + (on ? ' on' : '') + '" data-act="fad" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + on + '">' + esc(lab) + (plus ? ' <small>+' + plus + '</small>' : '') + '</button>'; };
    var h = chip('sh', 0, T('adSh0'), !sh) + [1, 2, 3].map(function (v) { return chip('sh', v, T('adSh', { n: v }), sh === v); }).join('') + ['as', 'nv', 'su', 'li', 'mu'].map(function (k) { return chip(k, 1, T('ad_' + k), !!a[k]); }).join('');
    return '<div id="fdAdW"><div class="rz-fl">' + esc(T('qsT')) + (o.unit !== 'g100' ? ' · ' + esc(lang !== 'ru' && /^(piyola|chashka|stakan|kosa)$/.test(o.unit) ? T('adPer', { u: pwUName(o.unit) }) : T('adPerP')) : '') + '</div><div class="rz-chips sl-ad" id="fdAd" role="group" aria-label="' + esc(T('qsT')) + '">' + h + '</div></div>';
  }
  function adName(e) { return e && e.ad ? ' + ' + S.adText(e.ad, lang) : ''; }
  function pwStep(o) { return o.unit === 'g100' ? 10 : 0.5; }
  function pwMax(o) { return o.unit === 'g100' ? 3000 : 50; }
  function pwInfo(o) {
    var g = pwGrams(o), ug = pwUg(o, o.unit); if (o.unit === 'g100') return T('pwNow', { g: fmt(g) });
    return (ug > 0 ? T('pwEq', { u: pwUName(o.unit), g: fmt(ug) }) + (g > 0 ? ' · ' : '') : '') + (g > 0 ? T('pwNow', { g: fmt(g) }) : '');
  }
  function pwChipU(o) { if (o.unit !== 'g100') return o.unit; var l = pwUnits(o).filter(function (u) { return u !== 'g100'; }); return l[0] || 'g100'; }          // tezkor tugmalar birligi: «Gramm» tanlangan bo'lsa ham — taomning odatiy birligi
  function pwKc(o, u, q) { return pwCalc({ food: o.food, fam: o.fam, base: o.base, unit: u, qty: q, vfill: o.vfill, ad: o.ad }).kcal; }
  function pwQuick(o) {                              // Yarim · 1 likopcha · 1,5 · Gramm (har birida kkal); faqat grammli taom — 50 · 100 · 150 · 200 g
    var am = ambList(o); if (am) { var gOn0 = o.unit === 'g100'; return am.opts.map(function (x) { var on = !o.aq && x.unit === o.unit && Math.abs(x.qty - o.qty) < 1e-6; return '<button type="button" class="kq-chip' + (on ? ' on' : '') + '" data-act="pwq" data-v="' + x.qty + '" data-u="' + x.unit + '" aria-pressed="' + on + '"><b>' + esc(T('amb_' + x.k)) + '</b><small>' + fmt(x.kcal) + '</small></button>'; }).join('') +
      '<button type="button" class="kq-chip' + (gOn0 ? ' on' : '') + '" data-act="pwgram" aria-pressed="' + gOn0 + '"><b>' + esc(T('qGram')) + '</b><small>' + (gOn0 ? fmt(pwGrams(o)) + ' ' + T('gram') : '…') + '</small></button>'; }          // v68: «Qancha edi?» — hech biri tanlanmagan (taxminiy) holatda boshlanadi
    var szu = o.food ? o.food.u.map(function (u) { return u[0]; }).filter(function (k) { return /^(hajm_[sml]|l0[345])$/.test(k); }).sort(function (a, b) { var O = ['hajm_s', 'hajm_m', 'hajm_l', 'l03', 'l04', 'l05']; return O.indexOf(a) - O.indexOf(b); }) : [];          // v87: ichimlik O'LCHAMI (kichik/o'rta/katta, 0,3/0,4/0,5 l) — tez tanlovda, bir bosishda
    if (szu.length >= 2) { var gOn1 = o.unit === 'g100'; return szu.map(function (k) { var on = o.unit === k && Math.abs(o.qty - 1) < 1e-6; return '<button type="button" class="kq-chip' + (on ? ' on' : '') + '" data-act="pwq" data-v="1" data-u="' + k + '" aria-pressed="' + on + '"><b>' + esc(T('sz_' + k)) + '</b><small>' + fmt(pwKc(o, k, 1)) + '</small></button>'; }).join('') +
      '<button type="button" class="kq-chip' + (gOn1 ? ' on' : '') + '" data-act="pwgram" aria-pressed="' + gOn1 + '"><b>' + esc(ML()) + '</b><small>' + (gOn1 ? fmt(pwGrams(o)) + ' ' + T('gram') : '…') + '</small></button>'; }
    var cu = pwChipU(o), gr = cu === 'g100', vals = gr ? [50, 100, 150, 200] : [0.5, 1, 1.5], gOn = o.unit === 'g100' && !gr;
    var lab = function (v, i) { return gr ? v + ' ' + gWord(o.food) : (i === 0 ? T('qHalf') : (i === 1 ? '1 ' + pwUName(cu) : '1,5')); };
    return vals.map(function (v, i) { var on = o.unit === cu && Math.abs(o.qty - v) < 1e-6; return '<button type="button" class="kq-chip' + (on ? ' on' : '') + '" data-act="pwq" data-v="' + v + '" data-u="' + esc(cu) + '" aria-pressed="' + on + '"><b>' + esc(lab(v, i)) + '</b><small>' + fmt(pwKc(o, cu, v)) + '</small></button>'; }).join('') +
      (gr ? '' : '<button type="button" class="kq-chip' + (gOn ? ' on' : '') + '" data-act="pwgram" aria-pressed="' + gOn + '"><b>' + esc(isLiq(o.food) ? ML() : T('qGram')) + '</b><small>' + (gOn ? fmt(pwGrams(o)) + ' ' + T('gram') : '…') + '</small></button>');
  }
  function pwFbTxt(o) { var f = o && o.food; if (!f || o.base || f.fb == null) return T('fbPwU'); var v = f.fb * pwGrams(o) / 100; return T('fbPw', { v: dec(v, v < 10 ? 1 : 0) }); }          // v102
  function pwSumQ(o) { if (o.aq) return ambTxt(o); return o.unit === 'g100' ? amtG(pwGrams(o), o.food) : qtyStr(o.qty) + ' ' + pwUName(o.unit); }
  function pwBody(o, noName) {
    var pt = pwCalc(o), tmF = !o.base && o.food && o.food.tm, approx = !!o.base || !!tmF;          // «taxminiy» faqat bazada yo'q (AI/rasm) taom va fast-food TARMOG'I taomi (v67: tarmoq rasmiy qiymat e'lon qilmagan) uchun; boshqa baza taomlariniki — faqat ⓘ Manba ichida
    var nm = o.fam ? (famFull(o.fam, o.food && o.food.vr) || nameOf(o.fam)) : (o.food ? nameOf(o.food) : (o.name || '')), lb = o.fam && o.food && !(famFull(o.fam, o.food.vr)) ? S.famLabel(o.fam, o.food.vr, o.szid, lang) : '', fidv = o.fam ? o.fam.id : (o.food ? o.food.id : null);
    var more = famChips(o) + '<div class="rz-fl">' + esc(T('pUnit')) + '</div><div class="rz-chips" id="fdUnits" role="group" aria-label="' + esc(T('pUnit')) + '">' + pwUnits(o).map(function (u) { var vv = vOf(u); return '<button type="button" class="rz-chip' + (vv ? ' sl-vc' : '') + (o.unit === u ? ' on' : '') + '" data-act="funit" data-u="' + u + '" aria-pressed="' + (o.unit === u) + '">' + esc(vv ? vLabel(vv, vkey(o)) : pwUName(u)) + '</button>'; }).join('') + (o.food ? '<button type="button" class="rz-chip sl-vnew" data-act="vnew">+ ' + esc(T('vNew')) + '</button>' : '') + '</div>' + vFillChips(o) +
      '<div class="sl-pwi" id="fdInfo">' + esc(pwInfo(o)) + '</div>' + (fd.mode === 'portion' || fd.mode === 'item' ? '<button type="button" class="rz-btn ghost sl-sw" data-act="pwswap">' + esc(T('pwSwap')) + '</button>' : '');
    return (noName ? '' : '<div class="kq-hero"><span class="kq-food kf-pop">' + tileHtml(fidv, o.food ? o.food.vr : null, nm, 110, true) + '</span><h2 class="sl-pn" id="fdName">' + esc(nm) + '</h2><span class="sl-pv" id="fdVar"' + (lb ? '' : ' hidden') + '>' + esc(lb) + '</span></div>') +
      '<div class="kq-m4" aria-live="polite"><span class="k1">' + (approx || o.aq ? '<small class="ap" id="fdAq">≈</small>' : '') + '<b id="fdKcal">' + fmt(pt.kcal) + '</b><small>' + esc(T('kcal')) + '</small></span><span><b><i id="fdMp">' + Math.round(pt.p) + '</i> ' + esc(T('gram')) + '</b><small>' + esc(T('m4P')) + '</small></span><span><b><i id="fdMf">' + Math.round(pt.f) + '</i> ' + esc(T('gram')) + '</b><small>' + esc(T('m4F')) + '</small></span><span><b><i id="fdMc">' + Math.round(pt.c) + '</i> ' + esc(T('gram')) + '</b><small>' + esc(T('m4C')) + '</small></span></div>' +          // v56: kkal · oqsil · yog' · uglevod — 4 plitka (kkal birinchi)
      '<p class="kq-fb" id="fdFb">' + esc(pwFbTxt(o)) + '</p>' +
      usulChips(o) +
      (approx ? '<p class="rz-p sm sl-ap' + (tmF ? ' sl-tm' : '') + '">' + esc(T(tmF ? 'pwChain' : 'pwApprox')) + '</p>' : '') +
      tzRow(o) +
      (ambList(o) ? '<div class="kq-ambq" id="fdAmb"><b>' + esc(T('ambQ')) + '</b>' + (o.aq ? '<span id="fdAmbN">' + esc(T('ambNote')) + '</span>' : '') + '</div>' : '') +
      '<div class="kq-chips kq-seg' + (ambList(o) ? ' kq-amb' : '') + '" id="fdQuick" role="group" aria-label="' + esc(ambList(o) ? T('ambQ') : T('pwQuick')) + '">' + pwQuick(o) + '</div>' +
      '<div class="sl-qty"><button type="button" data-act="fqty" data-s="-1" aria-label="' + esc(T('qtyMinus')) + '">' + ico('minus', '', 2.6) + '</button><span class="c"><span class="pw-in"><input id="fdQty" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" aria-label="' + esc(T('pwQty')) + '" value="' + esc(qtyStr(o.qty)) + '"><i id="fdQu">' + esc(o.unit === 'g100' ? gWord(o.food) : pwUName(o.unit)) + '</i></span><small id="fdGr"' + (o.unit === 'g100' ? ' hidden' : '') + '>≈ ' + esc(amtG(pwGrams(o), o.food)) + '</small></span><button type="button" data-act="fqty" data-s="1" aria-label="' + esc(T('qtyPlus')) + '">' + ico('plus', '', 2.6) + '</button></div>' + adRow(o) +
      '<div class="pw-rows"><button type="button" class="sl-type pw-row" data-act="pwmore" aria-expanded="' + !!o.pmore + '"><span class="ic" aria-hidden="true">' + ico('bowl') + '</span><b>' + esc(T('pTypeT')) + '</b><small id="fdTSum">' + esc(lb || pwUName(o.unit)) + '</small><span class="a" aria-hidden="true">›</span></button><div class="sl-pwmore" id="pwMore"' + (o.pmore ? '' : ' hidden') + '>' + more + '</div>' +
      (fd.mode === 'portion' ? '<button type="button" class="pw-row" data-act="pwmeal" aria-expanded="' + !!(fd.pmeal) + '"><span class="ic" aria-hidden="true">' + ico('clock') + '</span><b>' + esc(T('pMealT')) + '</b><small id="fdMealV">' + esc(mealName(fd.meal)) + '</small><span class="a" aria-hidden="true">›</span></button><div class="pw-meal" id="pwMeal"' + (fd.pmeal ? '' : ' hidden') + '>' + mealChips(fd.meal, 'fmeal') + '</div>' : '') +
      (fd.mode === 'portion' && fd.editId != null ? '<button type="button" class="pw-row" data-act="tplsave" data-m="' + fd.meal + '" data-d="' + fd.date + '"><span class="ic" aria-hidden="true">' + ico('star') + '</span><b>' + esc(T('tplSaveR')) + '</b><small></small><span class="a" aria-hidden="true">›</span></button>' : '') + '</div>';
  }
  function fl(x) { return lang === 'ru' ? x.r : x.n; }
  function famChips(o) {                              // omillar chiplari: faqat kkal'ga sezilarli ta'sir qiladiganlar (>15%) + o'lcham
    if (!o.fam) return ''; var fm = o.fam.fam, h = '';
    fm.ax.forEach(function (a) { if (!a.s || a.m) return; h += '<div class="rz-fl">' + esc(fl(a)) + '</div><div class="rz-chips" role="group" aria-label="' + esc(fl(a)) + '">' + a.o.map(function (x) { var on = (o.sel[a.i] || a.d) === x.i; return '<button type="button" class="rz-chip' + (on ? ' on' : '') + '" data-act="fax" data-a="' + a.i + '" data-o="' + x.i + '" aria-pressed="' + on + '">' + esc(fl(x)) + '</button>'; }).join('') + '</div>'; });
    if (fm.sz) h += '<div class="rz-fl">' + esc(fl(fm.sz)) + '</div><div class="rz-chips" role="group" aria-label="' + esc(fl(fm.sz)) + '">' + fm.sz.o.map(function (x) { var on = (o.szid || fm.sz.d) === x.i; return '<button type="button" class="rz-chip' + (on ? ' on' : '') + '" data-act="fsz" data-o="' + x.i + '" aria-pressed="' + on + '">' + esc(fl(x)) + '</button>'; }).join('') + '</div>';
    return h;
  }
  function usulChips(o) {                             // v107: tayyorlash usuli — porsiya oynasida KO'RINADIGAN chiplar (o'raladi); tanlov kkal/BJU ni darhol o'zgartiradi, yozuvda saqlanadi («· aerogril»)
    var a = o && o.fam && S.usulAx ? S.usulAx(o.fam) : null; if (!a) return '';
    return '<div class="pw-usul" id="fdUsul"><div class="rz-fl">' + esc(fl(a)) + '</div><div class="pw-uc" role="group" aria-label="' + esc(fl(a)) + '">' + a.o.map(function (x) { var on = (o.sel[a.i] || a.d) === x.i; return '<button type="button" class="rz-chip' + (on ? ' on' : '') + '" data-act="fax" data-a="' + a.i + '" data-o="' + x.i + '" aria-pressed="' + on + '">' + esc(fl(x)) + '</button>'; }).join('') + '</div></div>';
  }
  function famRefresh(o) {                            // omil/o'lcham o'zgardi: kombinatsiya qayta, birlik saqlanadi (yo'q bo'lsa — standart)
    var prevG = pwGrams(o), keep = o.unit; o.food = S.famVariant(o.fam, o.sel, o.szid);
    if (!o.food.u.some(function (u) { return u[0] === o.unit; })) { o.unit = defUnit(o.food); o.qty = o.unit === 'g100' ? Math.round(prevG) || 100 : 1; }
    if (fd.mode === 'item') { o.ed = true; o.est = !!o.food.e; var lb = S.famLabel(o.fam, o.food.vr, o.szid, lang); o.name = nameOf(o.fam) + (lb ? ' · ' + lb : ''); o.vr = o.food.vr; o.sz = o.szid; }
    pwScreen();
  }
  function tzRow(o) {                                  // v78: «✓ Tekshirilgan» (bosilsa — manba/hisob) va «Xato topdingizmi?» (faqat baza taomlari)
    var f = o.food; if (!f || (f.custom && !f.bc) || f.yq || !f.id || o.base) return '';
    var sk = srcKind(o), cu = pwChipU(o), ug = cu !== 'g100' && f.u ? (f.u.filter(function (u) { return u[0] === cu; })[0] || [])[1] : 0;
    return '<div class="sl-tz">' + (f.off ? offLine(f) : '') + (ug ? '<span class="sl-tzg" id="fdUg">' + esc('1 ' + pwUName(cu) + ' ≈ ' + fmt(ug) + ' ' + T('gram')) + '</span>' : '') +
      (f.tarozi ? '<button type="button" class="sl-tzb" data-act="pwsrc"><span aria-hidden="true">✓</span> ' + esc(T('tkTarozi')) + '</button>' : '') +
      (sk ? '<button type="button" class="sl-tzb" id="fdSrcB" data-act="pwsrc">' + esc(T('tkSrc_' + sk)) + '</button>' : '') + '<button type="button" class="sl-tzl" data-act="pwerr">' + esc(T('xtLink')) + '</button></div>';
  }
  function srcKind(o) {                                 // audit: belgi manba turiga qarab — rc (retsept bo'yicha hisob) · u (USDA) · s (Скурихин) · y (yorliq); aniqlanmasa — belgi yo'q
    var f = o && o.food; if (!f) return null; var m = String(f.manba || f.m || '');
    if (f.us) return 'us';          // v107: usul bo'yicha hisob (xom asos + pishirish hosili + yog' shimilishi)
    if (f.rc || /^(Retsept|Hisob|Расч)/i.test(m)) return 'rc'; if (/^(Yorliq|Этикет)/i.test(m)) return 'y'; if (/Скурихин|Skurix/i.test(m)) return 's'; if (/USDA/.test(m)) return 'u'; return null;
  }
  var xt = { k: {}, note: '' };
  function errHtml(o) {                                 // v78: «Xato topdingizmi?» — anonim qisqa forma (nima noto'g'ri: kkal / porsiya / nom + izoh)
    var f = o.food || {}, nm = nameOf(o.fam || f), chips = [['k', 'xtK'], ['p', 'xtP'], ['n', 'xtN']].map(function (c) { return '<button type="button" class="rz-chip' + (xt.k[c[0]] ? ' on' : '') + '" data-act="xtk" data-k="' + c[0] + '" aria-pressed="' + !!xt.k[c[0]] + '">' + esc(T(c[1])) + '</button>'; }).join('');
    return '<div class="rz-sh-h sl-ph"><button type="button" class="rz-x" data-act="pwswapx" aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><b>' + esc(T('xtLink')) + '</b><button type="button" class="rz-x" data-act="sheetclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div>' +
      '<p class="rz-p"><b>' + esc(nm) + '</b></p><div class="rz-fl">' + esc(T('xtT')) + '</div><div class="rz-chips" role="group" aria-label="' + esc(T('xtT')) + '">' + chips + '</div>' +
      '<div class="rz-fl">' + esc(T('xtNote')) + '</div><textarea id="xtNote" class="sl-xt" rows="3" maxlength="200" autocomplete="off">' + esc(xt.note) + '</textarea><p class="rz-p sm" id="xtMsg">' + esc(T('xtAnon')) + '</p>' +
      '<div class="rz-actions sl-sticky"><button type="button" class="rz-btn primary" data-act="xtsend">' + esc(T('xtSend')) + '</button></div>';
  }
  function errSend() {
    var o = pwO(), f = o.food || {}, ks = Object.keys(xt.k).filter(function (k) { return xt.k[k]; }), nt = ($('#xtNote') || {}).value || '';
    if (!ks.length) { var m = $('#xtMsg'); if (m) m.textContent = T('xtPick'); return; }
    fetch('/api/kalkifit-xato', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: String(o.fam ? o.fam.id : (f.bc ? 'bc-' + f.bc : f.id)).slice(0, 60), vr: f.vr || '', turi: ks.join(','), izoh: nt.slice(0, 200), til: isCyr() ? 'kirill' : lang }) })
      .then(function (r) { if (!r.ok) throw 0; xt = { k: {}, note: '' }; kit.closeSheet(); toast(T('xtOk')); }).catch(function () { var m = $('#xtMsg'); if (m) m.textContent = T('xtFail'); }); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  }
  function srcHtml(o) {                               // ⓘ Manba: masalliqlar, manba nomlari, «taxminiy» sababi
    var f = o.fam ? o.food : (o.food || null), rid = f && f.rc, ms = rid && dbMr[rid] ? dbMr[rid] : (f && f.ms) || null, un = f && f.b ? f.b : [];
    var t = ms ? (lang === 'ru' ? ms.r : ms.u) : T('srcNone'), us = un.length ? un.map(function (b) { return '1 ' + unitName(b.k) + ' ≈ ' + fmt(b.g) + ' ' + T('gram'); }).join(' · ') + ' — ' + T(un[0].s === 'a' ? 'srcUnitA' : 'srcUnitB') : '';
    return '<div class="rz-sh-h sl-ph"><button type="button" class="rz-x" data-act="pwswapx" aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><b>' + esc(T('srcBtn')) + '</b><button type="button" class="rz-x" data-act="sheetclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div>' +
      '<p class="rz-p"><b>' + esc(f ? nameOf(o.fam || f) : (o.name || '')) + '</b>' + ((o.fam && f.vr) ? ' · ' + esc(S.famLabel(o.fam, f.vr, o.szid, lang) || '') : '') + '</p>' +
      (!f ? '<p class="rz-p sl-ap">' + esc(T('srcAi')) + '</p>' : (f.e && !f.off ? '<p class="rz-p sl-ap">' + esc(T(f.rc ? 'srcApprox' : 'srcApprox2')) + '</p>' : '')          /* v118: Open Food Facts (yorliq) — «mavjud jadvallarga asoslangan» emas: manba matni (f.ms) + ishonch + ODbL atributsiyasi */) + (f && f.tekshirilgan && srcKind(o) ? '<p class="rz-p sl-tzp"><b>' + esc(T('tkSrc_' + srcKind(o))) + '</b> · ' + esc(T('tkChk')) + '</p>' : '') + '<p class="rz-p">' + esc(t) + '</p>' + (trustOf(f) ? '<p class="rz-p sm sl-is"><b>' + esc(T('isT')) + ':</b> ' + esc(T('is_' + trustOf(f))) + '</p>' : '') + (f && f.off ? '<p class="rz-p sm">' + offLine(f) + '</p>' : '') + (f && f.k ? '<p class="rz-p sm">' + esc(T('srcPer100', { k: f.k }) + (o.fam ? ' · ' + T('famN', { n: o.fam.fam.N }) + ' · ' + T('famDef') : '')) + '</p>' : '') + (us ? '<p class="rz-p sm">' + esc(us) + '</p>' : '') +
      '<p class="rz-p sm" id="srcMore"></p><div class="rz-actions sl-sticky"><button type="button" class="rz-btn primary" data-act="pwswapx">' + esc(T('back')) + '</button></div>';
  }
  function srcMore(o) { var fid = o && (o.fam ? o.fam.id : (o.food && o.food.id)); if (!fid) return; tsLoad(function (ids) { var el = $('#srcMore'); if (!el || ids.indexOf(fid) < 0) return; el.innerHTML = '<a class="rz-link" href="' + (lang === 'ru' ? '/ru' : '') + '/kaloriya/' + esc(fid) + '" target="_blank" rel="noopener">' + esc(T('srcMoreL')) + ' ›</a>'; }); }          // kalki.uz taom sahifasi: porsiyalar, variantlar, manba
  function itSync(it) {
    var pt = pwCalc(it); it.g = pt.g; it.kcal = pt.kcal; it.p = pt.p; it.f = pt.f; it.c = pt.c;
    if (it.ed || it.food) it.ptxt = it.aq ? ambTxt(it) : (it.unit === 'g100' ? amtG(pt.g, it.food) : qtyStr(it.qty) + ' ' + pwUName(it.unit));
  }
  function pwUpdate(fromInput) {
    var o = pwO(), pt = pwCalc(o); if (fd.mode === 'item') { o.ed = true; itSync(o); }
    if (!o.aq) { var an = $('#fdAmbN'); if (an) an.remove(); var aq0 = $('#fdAq'); if (aq0 && !(o.base || (o.food && o.food.tm))) aq0.remove(); }
    kit.setNum($('#fdKcal'), num($('#fdKcal').textContent.replace(/\s/g, '')), pt.kcal, { dur: 200 });
    var set = function (id, v) { var e = $(id); if (e) e.textContent = v; }; var rw = $('#rWarn'); if (rw) rw.innerHTML = rWarnInner();
    set('#fdMp', Math.round(pt.p));
    if (!fromInput) $('#fdQty').value = qtyStr(o.qty);
    set('#fdQu', o.unit === 'g100' ? gWord(o.food) : pwUName(o.unit)); set('#fdGr', '≈ ' + amtG(pwGrams(o), o.food)); set('#fdInfo', pwInfo(o)); (function () { var ue = $('#fdUg'), cu = pwChipU(o), ug = cu !== 'g100' && o.food && o.food.u ? (o.food.u.filter(function (u) { return u[0] === cu; })[0] || [])[1] : 0; if (ue && ug) ue.textContent = '1 ' + pwUName(cu) + ' ≈ ' + fmt(ug) + ' ' + T('gram'); })(); if (!o.fam) set('#fdTSum', pwUName(o.unit)); $('#fdQuick').innerHTML = pwQuick(o);
    $$('[data-act=funit]').forEach(function (b) { var on = b.getAttribute('data-u') === o.unit; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    var cb = $('#fsave'); if (cb && fd.mode === 'portion') cb.innerHTML = ctaHtml(pt.kcal); set('#fdMf', Math.round(pt.f)); set('#fdMc', Math.round(pt.c)); set('#fdFb', pwFbTxt(o)); var gr = $('#fdGr'); if (gr) gr.hidden = o.unit === 'g100';
    if (fd.mode === 'portion') { orRefresh(); var aw = $('#fdAdW'); if (aw) aw.outerHTML = adRow(o); }
  }
  function pwSetQty(o, q) { o.aq = false; o.qty = Math.max(pwStep(o), Math.min(pwMax(o), Math.round(q * 100) / 100)); }
  function pwSetUnit(o, nu) {                          // birlik almashganda gramm (demak kkal) o'zgarmaydi
    var g = pwGrams(o), ug = pwUg(o, nu); o.unit = nu; o.aq = false; if (vOf(nu)) { o.vfill = o.vfill || 'tola'; o.qty = 1; return; }
    if (g > 0 && ug > 0) o.qty = nu === 'g100' ? Math.round(g) : Math.round(g / ug * 100) / 100; else o.qty = nu === 'g100' ? 100 : 1;
    o.qty = Math.max(pwStep(o) / (nu === 'g100' ? 1 : 50), Math.min(pwMax(o), o.qty));
  }
  function pwSimilar(o) {
    var nm = o.food ? nameOf(o.food) : o.name, ws = S.key(nm).split(' ').filter(function (w) { return w.length >= 3; }), seen = {}, out = [];
    [nm].concat(ws).forEach(function (q) { if (q) S.search(allFoods(), q, srchOpts(12)).forEach(function (f) { if ((o.food && f.id === o.food.id) || seen[f.id]) return; seen[f.id] = 1; out.push(f); }); });
    if (out.length < 5 && o.food && o.food.t) {          // yetmasa — shu turdagi (meva, go'sht…) kaloriyasi yaqin taomlar
      allFoods().filter(function (f) { return f.t === o.food.t && f.id !== o.food.id && !seen[f.id]; }).sort(function (a, b) { return Math.abs(a.k - o.food.k) - Math.abs(b.k - o.food.k); }).forEach(function (f) { if (out.length < 5) { seen[f.id] = 1; out.push(f); } });
    }
    return rSplit(out).show.slice(0, 5);
  }
  function pwSwapHtml(o) {
    var l = pwSimilar(o);
    return '<div class="rz-sh-h sl-ph"><button type="button" class="rz-x" data-act="pwswapx" aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><b>' + esc(T('pwSwapT')) + '</b><button type="button" class="rz-x" data-act="sheetclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div>' +
      (l.length ? l.map(function (f) { return '<button type="button" class="sl-row" data-act="pwsw" data-id="' + esc(f.id) + '"><span class="m"><span class="nm">' + esc(nameOf(f)) + '</span><span class="tm">' + esc(defPortionTxt(f)) + '</span></span></button>'; }).join('') : '<div class="rz-mut">' + esc(T('pwNoSim')) + '</div>');
  }
  function pwSwapTo(id) {
    var o = pwO(), f = foodById(id); if (!f) return; var g = pwGrams(o), has = function (u) { return f.u.some(function (x) { return x[0] === u; }); };
    o.food = f; delete o.base; if (f.fam) famOpen(o, f, S.famDefault(f)); else { o.fam = null; o.sel = null; }
    if (!(o.unit && o.unit !== 'pc' && has(o.unit))) { if (g > 0 && has('g100')) { o.unit = 'g100'; o.qty = Math.round(g); } else { o.unit = f.u[0][0]; o.qty = o.unit === 'g100' ? 100 : 1; } }
    if (fd.mode === 'item') { o.fid = f.id; o.name = nameOf(f); if (f.fam) { o.vr = o.food.vr; o.sz = o.szid; } o.ai = false; o.photo = false; o.est = !!f.e; o.ed = true; itSync(o); }
    pwScreen();
  }
  function pwScreen() { setSheet(fd.mode === 'item' ? itemHtml() : portionHtml()); }
  function itemHtml() {
    var it = fd.items[fd.ix];
    return '<div class="rz-sh-h sl-ph"><button type="button" class="rz-x" data-act="pwdone" aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><b>' + esc(it.name) + '</b><button type="button" class="rz-x sl-src" data-act="pwsrc" aria-label="' + esc(T('pManba')) + '">' + ico('info') + '</button></div><div id="rWarn">' + rWarnInner() + '</div>' + pwBody(it, true) +
      '<div class="pw-bar"><button type="button" class="sl-main" id="fsave" data-act="pwdone">' + esc(T('pwDone')) + '</button></div>';          // v56: bir xil qotgan panel
  }
  function itemOpen(i, back) { fd.back = back; fd.ix = i; fd.mode = 'item'; var it = fd.items[i]; if (!it.unit) { it.unit = 'pc'; it.qty = 1; } setSheet(itemHtml()); }
  function itemBack() { var b = fd.back; fd.mode = b; if (b === 'photo') setSheet(phHtml()); else if (b === 'tpl') setSheet(tplHtml()); else setSheet(textHtml()); }

  /* ---------- «Odatdagi ovqatlarim» va «Kechagidek» ---------- */

  /* ---------- «Mening idishim»: o'z kosa/laganingiz (idish × taom oilasi) ---------- */
  var LIKOPCHA_G = 200;                                // likopcha (kichik likop) — alohida standart (lagan emas); tarozida hali tekshirilmagan (docs/tarozida-tekshirish.md, ixtiyoriy)
  function vStdG(o, kind) { if (kind === 'likopcha') return LIKOPCHA_G; var uk = S.VUNIT[kind] || defUnit(o.food), g = S.unitGrams(o.food, uk) || S.unitGrams(o.food, defUnit(o.food)) || 0; return g; }
  function vcGrams() {                                 // 2 yo'l: tarozida (ovqat bilan − bo'sh idish yoki to'g'ridan-to'g'ri ovqat grammi) / tarozisiz (standartga nisbatan)
    var vc = fd.vc, o = pwO(); if (vc.method === 'scale') { var d = num(vc.full) - num(vc.empty); return num(vc.full) > 0 && num(vc.empty) >= 0 && d > 0 ? Math.round(d) : Math.round(num(vc.direct)); }
    return Math.round(vStdG(o, vc.kind) * S.SCALE[vc.scale]);
  }
  function vcOpen(kind) {
    var o = pwO(); if (!o || !o.food) return; var du = defUnit(o.food), dk = kind || (du === 'kosa' ? 'kosa' : (du === 'piyola' ? 'piyola' : 'lagan'));
    fd.vcBack = fd.mode; fd.vc = { kind: dk, name: '', vid: null, method: 'scale', full: '', empty: '', direct: '', scale: 'ohshash' }; setSheet(vesselHtml());
  }
  function vesselHtml() {
    var vc = fd.vc, o = pwO(), key = vkey(o), kinds = S.VKINDS, h, link = vc.vid ? S.vesselById(st, vc.vid) : null;
    h = '<div class="rz-sh-h sl-ph"><button type="button" class="rz-x" data-act="vback" aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><b>' + esc(T('vcT')) + '</b><button type="button" class="rz-x" data-act="sheetclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div><p class="rz-p sm">' + esc(T('vcFor', { x: nameOf(o.fam || o.food) })) + '</p>';
    var ex = (st.vessels || []).filter(function (v) { return !(v.fam[key] > 0); });
    if (ex.length) h += '<div class="rz-fl">' + esc(T('vcLink')) + '</div><div class="rz-chips">' + ex.map(function (v) { return '<button type="button" class="rz-chip' + (vc.vid === v.id ? ' on' : '') + '" data-act="vlink" data-id="' + v.id + '" aria-pressed="' + (vc.vid === v.id) + '">' + esc(vName(v)) + '</button>'; }).join('') + '</div>';
    if (!link) h += '<div class="rz-fl">' + esc(T('vcKind')) + '</div><div class="rz-chips">' + kinds.map(function (k) { return '<button type="button" class="rz-chip' + (vc.kind === k ? ' on' : '') + '" data-act="vkind" data-k="' + k + '" aria-pressed="' + (vc.kind === k) + '">' + esc(T('vk_' + k)) + '</button>'; }).join('') + '</div>' +
      (vc.kind === 'custom' ? '<label class="rz-f" for="vcName"><span>' + esc(T('vcName')) + '</span><input id="vcName" type="text" maxlength="30" autocomplete="off" value="' + esc(vc.name) + '"></label>' : '');
    else h += '<p class="rz-p"><b>' + esc(vName(link)) + '</b></p>';
    h += '<div class="rz-fl">' + esc(T('vcHow')) + '</div><div class="rz-chips">' + ['scale', 'noscale'].map(function (m) { return '<button type="button" class="rz-chip' + (vc.method === m ? ' on' : '') + '" data-act="vmeth" data-m="' + m + '" aria-pressed="' + (vc.method === m) + '">' + esc(T(m === 'scale' ? 'vcScaleOn' : 'vcScaleOff')) + '</button>'; }).join('') + '</div>';
    if (vc.method === 'scale') h += '<p class="rz-p sm">' + esc(T('vcHint')) + '</p>' + numFld('vcFull', T('vcFull'), vc.full, '', 'decimal') + numFld('vcEmpty', T('vcEmpty'), vc.empty, '', 'decimal') + numFld('vcDirect', T('vcDirect'), vc.direct, '', 'decimal');
    else { var sg = vStdG(o, vc.kind); h += '<p class="rz-p">' + esc(T('vcStd', { k: T('vs_' + vc.kind), g: fmt(sg) })) + '</p><div class="rz-fl">' + esc(T('vcCompare')) + '</div><div class="rz-chips">' + ['kichik', 'ohshash', 'katta'].map(function (k) { return '<button type="button" class="rz-chip' + (vc.scale === k ? ' on' : '') + '" data-act="vscale" data-s="' + k + '" aria-pressed="' + (vc.scale === k) + '">' + esc(T('vc_' + k)) + '</button>'; }).join('') + '</div>'; }
    h += '<div class="sl-sticky sl-vbar"><div class="sl-vres" id="vcRes" aria-live="polite">' + vcResTxt() + '</div><div class="rz-actions"><button type="button" class="rz-btn primary" data-act="vsave">' + esc(T('vcSave')) + '</button></div></div>';
    return h;
  }
  function vcResTxt() { var g = vcGrams(); return g >= 10 ? T('vcRes', { g: fmt(g) }) : ''; }
  function vcSave() {
    var vc = fd.vc, o = pwO(), key = vkey(o), g = vcGrams(); if (!(g >= 10 && g <= 3000)) { toast(T('vcBad')); return; }
    var v; if (vc.vid) { if (!S.linkVessel(st, vc.vid, key, g)) { toast(T('vcBad')); return; } v = S.vesselById(st, vc.vid); }
    else { if (vc.kind === 'custom' && !String(vc.name).trim()) { flashEl($('#vcName')); return; } v = S.addVessel(st, vc.kind, vc.name, key, g); if (!v) { toast(T('vcMax')); return; } }
    save(); o.unit = 'v:' + v.id; o.qty = 1; o.vfill = 'tola'; fd.mode = fd.vcBack || 'portion'; fd.vc = null; pwScreen(); if (fd.mode === 'item') { o.ed = true; itSync(o); }
    toast(T('vSaved', { x: vLabel(v, key) }), null, true);
  }
  function vSugKind() { var du = fd.food ? defUnit(fd.food) : 'likop'; return du === 'kosa' ? 'kosa' : 'lagan'; }
  function vSugHtml() {                                // kashfiyot: idishli taomni 3-marta qo'shganda bir martalik taklif
    if (fd.editId != null || fd.mode !== 'portion' || !fd.food || fd.food.t !== 'o') return ''; var key = vkey(fd); if (!key || S.vesselsFor(st, key).length) return '';
    var du = defUnit(fd.food); if (du !== 'kosa' && du !== 'likop') return ''; var pr = prefs(); pr.vsug = pr.vsug || {};
    if (fd.vsugShown !== key) { if (pr.vsug[key]) return ''; var from = Dt.addDays(todayStr(), -60), cnt = 0; Object.keys(st.days).forEach(function (d) { if (d >= from) st.days[d].food.forEach(function (e) { if (e.fid && (dbAlias[e.fid] || e.fid) === key) cnt++; }); }); if (cnt < 2) return ''; pr.vsug[key] = 1; fd.vsugShown = key; save(); }
    return '<div class="sl-chrow" id="vSug"><button type="button" class="sl-chip" data-act="vsugyes">' + ico('bowl') + '<span>' + esc(T('chK')) + '</span></button><button type="button" class="sl-chip-x" data-act="vsugno" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div>';          // v69: kontekstli chip (bir marta; yopilsa shu taom uchun boshqa chiqmaydi)
  }
  var vm = null;
  function vFams(v) { return Object.keys(v.fam).map(function (k) { var f = foodById(k); return (f ? nameOf(f) : k) + ' ' + fmt(v.fam[k]) + ' ' + T('gram'); }).join(' · '); }
  function vmHtml() {
    var l = st.vessels || [];
    return shHead(T('ft_idishlar')) + (l.length ? l.map(function (v) {
      return '<div class="sl-tr"><span class="m"><b>' + esc(vName(v)) + '</b><span>' + esc(vFams(v)) + '</span></span><button type="button" class="rz-x" data-act="vedit" data-id="' + v.id + '" aria-label="' + esc(T('vmEdit') + ': ' + vName(v)) + '">' + ico('pen') + '</button><button type="button" class="rz-x" data-act="vdel" data-id="' + v.id + '" aria-label="' + esc(T('del') + ': ' + vName(v)) + '">' + ico('x') + '</button></div>';
    }).join('') + '<p class="rz-p sm">' + esc(T('vmMax', { n: S.VESSEL_MAX })) + '</p>' : '<p class="rz-p">' + esc(T('vmEmpty')) + '</p><p class="rz-p sm">' + esc(T('vmGuide')) + '</p><button type="button" class="rz-btn primary full" data-act="tplgoadd">' + esc(T('tplAddFood')) + '</button>') + '<div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="sheetclose">' + esc(T('close')) + '</button></div>';
  }
  function vmOpen() { openSheet('vess', vmHtml()); }
  function vmEdit(id) {
    var v = S.vesselById(st, id); if (!v) return; vm = { id: id };
    setSheet('<div class="rz-sh-h sl-ph"><button type="button" class="rz-x" data-act="vmback" aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><b>' + esc(T('vmEdit')) + '</b><button type="button" class="rz-x" data-act="sheetclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div>' +
      '<label class="rz-f" for="vmName"><span>' + esc(T('vmName')) + '</span><input id="vmName" type="text" maxlength="30" autocomplete="off" value="' + esc(vName(v)) + '"></label><div class="rz-fl">' + esc(T('vmFam')) + '</div>' +
      Object.keys(v.fam).map(function (k, i) { var f = foodById(k); return numFld('vmg' + i, (f ? nameOf(f) : k) + ' (' + T('gram') + ')', String(v.fam[k]), '', 'numeric'); }).join('') + '<div class="rz-actions sl-sticky"><button type="button" class="rz-btn ghost danger" data-act="vdel" data-id="' + id + '">' + esc(T('del')) + '</button><button type="button" class="rz-btn primary" data-act="vedsave">' + esc(T('vcSave')) + '</button></div>');
  }
  function vmSave() {
    var v = vm && S.vesselById(st, vm.id); if (!v) return; var nm = $('#vmName').value.trim(), keys = Object.keys(v.fam), ng = {}, bad = false;
    keys.forEach(function (k, i) { var g = Math.round(num($('#vmg' + i).value)); if (g >= 10 && g <= 3000) ng[k] = g; else { bad = true; flashEl($('#vmg' + i)); } });
    if (bad) { toast(T('vcBad')); return; } if (!nm) { flashEl($('#vmName')); return; }
    v.fam = ng; v.name = nm === T('vn_' + v.kind) ? undefined : nm; if (v.kind === 'custom' && !v.name) v.name = nm; save(); setSheet(vmHtml()); toast(T('saved'), null, true);
  }
  function vmDel(id) {
    var r = S.removeVessel(st, id); if (!r) return; save(); if (kit.sheetKind() === 'vess') setSheet(vmHtml());
    toast(T('vmDel1'), function () { var l = st.vessels || (st.vessels = []); l.splice(Math.min(r.i, l.length), 0, r.v); save(); if (kit.sheetKind() === 'vess') setSheet(vmHtml()); });
  }
  var tm = null;
  function tplSuggest(m) { var k = ({ b: 'S', l: 'L', d: 'D', s: 'T' })[m]; return [T('tpl' + k + '0'), T('tpl' + k + '1'), T('tplS2')]; }
  function entryToTpl(e) {
    var f = e.fid ? foodById(e.fid) : null; return { fid: e.fid || null, n: f ? nameOf(f) : (e.name || ''), pt: e.pt, unit: e.unit, qty: e.qty, g: e.g, kcal: e.kcal, p: e.p, f: e.f, c: e.c, est: !!e.est, vr: e.vr, sz: e.sz, vn: e.vn, vf: e.vf };
  }
  var MEAL_EM = { b: '🍳', l: '🍲', d: '🌙', s: '🍎' };
  function tplTodayHtml(date) {                      // bugungi yozilgan bo'limlar: bir bosishda saqlash
    var x = S.dayOf(st, date), rows = (x ? S.MEALS : []).map(function (m) {
      var l = x.food.filter(function (e) { return e.meal === m; }); if (!l.length) return '';
      return '<div class="sl-tr"><span class="m"><b>' + ico(ML_IC[m], 'sl-inl') + esc(mealName(m)) + '</b><span>' + esc(T('tplTodayRow', { n: l.length, k: fmt(S.sumEntries(l).kcal) })) + '</span></span><button type="button" class="rz-btn sm" data-act="tplsave" data-m="' + m + '" data-d="' + date + '">' + esc(T('tplSaveS')) + '</button></div>';
    }).join('');
    return rows ? '<div class="rz-fl">' + esc(T('tplToday')) + '</div>' + rows : '<p class="rz-p">' + esc(T('tplNoToday')) + '</p><button type="button" class="rz-btn primary full" data-act="tplgoadd">' + esc(T('tplAddFood')) + '</button>';
  }
  function tplSugHtml() {                            // avtomatik taklif: tez-tez birga yeyiladigan taomlar
    var g = S.suggestTemplate(st, todayStr()); if (!g) return ''; tmSug = g;
    var names = g.ids.map(function (id) { var f = foodById(id); return f ? nameOf(f) : id; }).join(', ');
    return '<div class="sl-sug" id="tplSug"><p>' + esc(T('tplSugT', { x: names })) + '</p><div class="rz-actions"><button type="button" class="rz-btn ghost sm" data-act="tplsugno">' + esc(T('tplNo')) + '</button><button type="button" class="rz-btn primary sm" data-act="tplsugsave">' + esc(T('tplSaveS')) + '</button></div></div>';
  }
  var tmSug = null;


  function tplToItems(list) {                       // shablon/kecha yozuvlari → porsiya oynasi qatorlari
    return list.map(function (x) {
      var f = x.fid ? foodById(x.fid) : null, vr = x.vr || null, fam = null;
      if (f && f.al) { var bf = foodById(f.al.f); if (bf) { vr = vr || f.al.v; f = bf; } }
      if (f && f.fam) { fam = f; f = S.famVariant(fam, S.famSelOf(fam, vr), x.sz || null); }
      var ux = x.unit, qty = x.qty > 0 ? x.qty : 1, vkx = f ? (fam ? fam.fam.id : f.id) : null;
      if (ux && String(ux).indexOf('v:') === 0) { var vv = S.vesselById(st, +String(ux).slice(2)); if (!(vv && vkx && vv.fam[vkx] > 0)) { ux = 'g100'; qty = x.g > 0 ? Math.round(x.g) : 100; } }       // idish o'chirilgan: saqlangan gramm bilan
      var ok = f && (vOf(ux) || f.u.some(function (u) { return u[0] === ux; }));
      if (ok) { if (ux === 'g100' && qty < 5 && x.g > 5) qty = x.g; var it = { name: nameOf(fam || f), fid: (fam || f).id, food: f, unit: ux, qty: qty, est: !!f.e, ai: false, vfill: vOf(ux) ? (x.vf || 'tola') : undefined }; if (fam) { it.fam = fam; it.sel = S.famSelOf(fam, vr); it.szid = x.sz || fam.fam.sz && fam.fam.sz.d || null; it.vr = f.vr; it.sz = f.sz; var lb = S.famLabel(fam, f.vr, it.szid, lang); if (lb) it.name += ' · ' + lb; } itSync(it); return it; }
      var sp = S.ptSplit(x.n || '?', x.pt), it2 = { name: sp.n, fid: null, food: null, unit: 'pc', qty: 1, est: true, ai: false, ptxt: sp.pt, base: { g: x.g || 0, kcal: x.kcal, p: x.p || 0, f: x.f || 0, c: x.c || 0 } };
      it2.g = x.g || 0; it2.kcal = x.kcal; it2.p = x.p || 0; it2.f = x.f || 0; it2.c = x.c || 0; return it2;
    });
  }
  function tplHtml() {
    var on = fd.items.filter(function (i) { return !i.off; }).length;
    return '<div class="rz-sh-h sl-ph"><button type="button" class="rz-x" data-act="fback" aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><b>' + esc(fd.tplT || '') + '</b><button type="button" class="rz-x" data-act="sheetclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div>' + itRows(fd.items, true) +
      '<div class="rz-fl">' + esc(T('pMeal')) + '</div>' + mealChips(fd.meal, 'fmeal3') + '<p class="rz-p sm">' + esc(T('tHelp')) + '</p>' +
      '<div class="rz-actions sl-sticky"><button type="button" class="rz-btn primary" data-act="txsave"' + (on ? '' : ' disabled') + '>' + esc(T('tplAdd', { n: on })) + '</button></div>';
  }
  function tplShow(title, raw) {
    fd.mode = 'tpl'; fd.tplT = title; var go = function () { fd.items = tplToItems(raw); setSheet(tplHtml()); };
    if (dbState === 2) go(); else loadDb(function () { if (fd && kit.sheetKind() === 'add') go(); });
  }
  function tplNameHtml() {
    return shHead(T('tplSave1')) + '<div class="rz-fl">' + esc(T('tplNameT')) + '</div><div class="rz-chips sl-tsg">' + tplSuggest(tm.m).map(function (n) { return '<button type="button" class="rz-chip" data-act="tplname" data-n="' + esc(n) + '">' + esc(n) + '</button>'; }).join('') + '</div>' +
      '<label class="rz-f" for="tplNm"><span>' + esc(T('tplNameIn')) + '</span><input id="tplNm" type="text" maxlength="40" autocomplete="off" enterkeyhint="done" value=""></label><div class="rz-actions sl-sticky"><button type="button" class="rz-btn primary" data-act="tplsave2">' + esc(T('save')) + '</button></div>';
  }
  function tplSaveAs(name) {
    var x = S.dayOf(st, tm.d), list = tm.items || (x ? x.food.filter(function (e) { return e.meal === tm.m; }) : []);
    var t = S.addTemplate(st, name, list.map(entryToTpl), tm.m); if (!t) { toast(T('tplFull')); return; }
    var back = tm.back; vib();
    if (back === 'tpls') { save(); setSheet(tplsHtml()); render(); }
    else if (back === 'add') { save(); render(); backToSearch(); }
    else { kit.closeSheet(); commit(); }
    toast(T('tplSaved', { x: t.name }), null, true);
  }
  function tplStartSave(m, d, items) {
    var ctx = kit.sheetKind() === 'tpls' ? 'tpls' : (kit.sheetKind() === 'add' && !(fd && fd.editId) ? 'add' : null);          // tahrirlash oynasidan (v44 ☆) — saqlab yopiladi
    if ((st.tpls || []).length >= S.TPL_MAX) { toast(T('tplFull')); return; }
    tm = { m: m, d: d, items: items || null, back: ctx }; if (ctx) setSheet(tplNameHtml()); else openSheet('mmenu', tplNameHtml());
  }
  function tplsHtml() {
    var l = st.tpls || [];
    return shHead(T('ft_odatdagi')) + (l.length ? l.map(function (t, i) {
      return '<div class="sl-tr"><span class="m"><b>' + esc(t.name) + '</b><span>' + esc(T('tplCnt', { n: t.items.length, k: fmt(S.tplKcal(t)) })) + '</span></span>' +
        '<button type="button" class="rz-x" data-act="tplup" data-id="' + t.id + '" aria-label="' + esc(T('tplUp') + ': ' + t.name) + '"' + (i === 0 ? ' disabled' : '') + '>' + ico('chev', 'up') + '</button>' +
        '<button type="button" class="rz-x" data-act="tpldn" data-id="' + t.id + '" aria-label="' + esc(T('tplDown') + ': ' + t.name) + '"' + (i === l.length - 1 ? ' disabled' : '') + '>' + ico('chev', 'dn') + '</button>' +
        '<button type="button" class="rz-x" data-act="tplren" data-id="' + t.id + '" aria-label="' + esc(T('tplRen') + ': ' + t.name) + '">' + ico('pen') + '</button>' +
        '<button type="button" class="rz-x" data-act="tpldel" data-id="' + t.id + '" aria-label="' + esc(T('del') + ': ' + t.name) + '">' + ico('x') + '</button></div>';
    }).join('') : '<p class="rz-p">' + esc(T('tplEmpty')) + '</p>') + tplSugHtml() + (l.length ? '' : tplTodayHtml(todayStr())) + '<div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="sheetclose">' + esc(T('close')) + '</button></div>';
  }
  function tplsOpen() { openSheet('tpls', tplsHtml()); }
  function famOpen(o, f, sel, szid) {                // oila: o.fam (oila taomi), o.sel (omillar), o.szid (o'lcham); o.food — tanlangan kombinatsiya (oddiy taom ko'rinishi)
    o.fam = f; o.sel = sel; o.szid = szid || (f.fam.sz ? f.fam.sz.d : null); o.food = S.famVariant(f, o.sel, o.szid);
  }
  function defUnit(food) { var d = (food.b || []).filter(function (x) { return x.d; })[0]; return d && food.u.some(function (u) { return u[0] === d.k; }) ? d.k : food.u[0][0]; }
  function prepFood(o, id, pick, pre) {                   // taom → boshlang'ich porsiya: «Mening idishim» › shu taomning OXIRGI porsiyasi (va omillari) › odatiy porsiya. Porsiya oynasi ham, [+] ham shu yerdan
    var f = foodById(id); if (!f) return false;
    o.fam = null; o.sel = null; o.szid = null; o.favId = null; o.base = null;
    if (f.al) { var bf = foodById(f.al.f); if (bf) { o.favId = f.id; pick = S.famSelOf(bf, f.al.v); f = bf; } }
    if (f.fam) famOpen(o, f, Object.assign(S.famDefault(f), pick || {})); else o.food = f;
    o.unit = defUnit(o.food); o.qty = o.unit === 'g100' ? 100 : 1; o.vfill = 'tola';
    var vs0 = S.vesselsFor(st, vkey(o)); if (vs0.length) { o.unit = 'v:' + vs0[0].id; o.qty = 1; }             // shu oila uchun «Mening idishim» bor — oldindan tanlangan
    var le = lastFor(vkey(o)); if (le) pwApplyLast(o, le.e, pick);
    if (pre && pre.q > 0) pwPre(o, pre);
    o.amb = false; o.aq = false; if (!vs0.length && !le && !(pre && pre.q > 0)) ambSet(o);          // v68: oxirgi porsiya / idish / yozilgan miqdor bo'lmasa — «Qancha edi?»
    return true;
  }
  function pwPre(o, pre) {                           // qidiruvda yozilgan miqdor: «100 г» / «200 мл» → gramm; «2 ta» — taom birligida; «yarimta non» — odatiy birlik × 0,5
    o.vfill = 'tola';
    if (pre.u === 'g100' || pre.u === 'ml') { o.unit = 'g100'; o.qty = Math.round(pre.q); return; }
    o.unit = pre.u && o.food.u.some(function (u) { return u[0] === pre.u; }) ? pre.u : defUnit(o.food); o.qty = o.unit === 'g100' ? Math.round(pre.q * 100) : pre.q;
  }
  function taomOch(id) { stEv('sayt_taom', 'ochildi'); openAdd(); pickFood(id); }          // sayt taom sahifasidan kelgan: qo'shish oynasi → shu taomning porsiyasi (baza yuklanmagan bo'lsa — yuklangach)
  var TS_IDS = null;          // kalki.uz/kaloriya/<taom> sahifasi bor taomlar (data/taom-sahifalar.json) — «Manba» oynasida «Batafsil»
  function tsLoad(cb) { if (TS_IDS) return cb(TS_IDS); loadJson('/data/taom-sahifalar.json', function (j) { TS_IDS = (j && j.ids) || []; cb(TS_IDS); }, function () { TS_IDS = []; cb(TS_IDS); }); }
  function pickFood(id, pick, pre) {
    if (!foodById(id)) { if (dbState !== 2) loadDb(function () { if (fd && foodById(id)) pickFood(id, pick, pre); }); return; }
    if (!Object.keys(fdLM).length) lmIndex();
    prepFood(fd, id, pick, pre); fd.obFrom = null; fd.orMore = false; fd.orSeen = false; fd.mode = 'portion'; fd.editId = null; fd.vsugShown = null; fd.pmore = false;
    setSheet(portionHtml()); var shp = $('#rzSheet'); if (shp) shp.scrollTop = 0;          // porsiya oynasi har doim tepadan (qidiruv ro'yxatidagi scroll saqlanmaydi)
    if (OR && orState !== 2) loadOr(function () { if (kit.sheetKind() === 'add' && fd.mode === 'portion') orRefresh(); });
  }
  function pwApplyLast(o, e, pick) {
    if (o.fam && !pick) famOpen(o, o.fam, S.famSelOf(o.fam, e.vr || null), e.sz || null);
    else if (o.fam && pick && S.usulAx) { var ua = S.usulAx(o.fam); if (ua && pick[ua.i] == null && e.vr) { var ls = S.famSelOf(o.fam, e.vr); o.sel[ua.i] = ls[ua.i]; famOpen(o, o.fam, o.sel, o.szid); } }          // v107: qidiruvda boshqa omil tanlangan bo'lsa ham — shu taomning oxirgi usuli eslab qolinadi
    var ok = vOf(e.unit) ? S.vesselsFor(st, vkey(o)).some(function (v) { return 'v:' + v.id === e.unit; }) : o.food.u.some(function (u) { return u[0] === e.unit; });
    if (e.ad && S.adOk(o.food)) o.ad = Object.assign({}, e.ad);          // v87: oxirgi marta qanday ichgan bo'lsa (shakar, sut…) — shunday
    if (!ok) return; o.unit = e.unit; o.qty = e.qty > 0 ? e.qty : 1; if (e.unit === 'g100' && e.qty < 5 && e.g > 5) o.qty = e.g; if (vOf(e.unit)) o.vfill = e.vf || 'tola';
  }
  function entryOf(o) {                              // porsiya → kundalik yozuvi (porsiya oynasi va [+] uchun bitta)
    var f = o.food, pt = pwCalc(o), vv = vOf(o.unit);
    return { fid: f.id, name: f.custom ? f.n : null, meal: fd ? fd.meal : mealNow(), unit: o.unit, qty: o.qty, g: pt.g, kcal: pt.kcal, p: pt.p, f: pt.f, c: pt.c, est: !!f.e, aq: o.aq ? 1 : 0, ts: nowTs(), vr: o.fam ? f.vr : null, sz: o.fam && o.fam.fam.sz ? o.szid : null, vn: vv ? vName(vv) : null, vf: vv ? (o.vfill || 'tola') : null, ad: S.adOk(f) ? S.adClean(o.ad) : null };
  }
  function addedToast(nm, date, ids, key) {
    toast(T('aAdded', { x: nm }), function () { ids.forEach(function (x) { S.removeFood(st, date, x); }); if (fd && fd.added) delete fd.added[key]; commit(); if (fd && kit.sheetKind() === 'add' && fd.mode === 'search') refreshRes(); }, true, 3000);
  }
  function plusUndo(key) {                           // ✓ qayta bosildi — bekor
    var cur = fd.added[key]; if (!cur) return false; [].concat(cur).forEach(function (x) { S.removeFood(st, fd.date, x); }); delete fd.added[key]; commit(); refreshRes(); kit.hideToast(); return true;
  }
  function addNow(id, pick, key, src, pre) {              // natija / «Yaqinda» [+]: qatorda ko'rsatilgan porsiya bilan darhol; ✓ bo'ladi, varaq ochiq qoladi
    if (plusUndo(key)) return; var o = {}; if (!prepFood(o, id, pick, pre)) return;
    if (o.aq) { pickFood(id, pick, pre); return; }          // v68: miqdor noaniq (non, somsa…) — bir bosishda «1 butun» emas: «Qancha edi?» oynasi
    stEv('ovqat_qoshildi', src === 'oxirgilar' ? 'oxirgilar' : 'qidiruv');
    var date = fd.date, it = S.addFood(st, date, entryOf(o)), f = o.food; fd.added[key] = it.id; commit(); vib(); refreshRes(); if (!bxAfter(it)) chipAfterAdd(it);
    addedToast(nameOf(o.fam || f) + ' · ' + pwSumQ(o), date, [it.id], key); afterWater(); jokeAfter('food', { sweet: f.t === 'h', fish: orFishKey(f, o) });
  }
  function quickAdd(d, id, key) {                    // «Yaqinda» [+] (oxirgi yozuv): xuddi o'sha porsiya bilan (AI/rasm yozuvi ham)
    if (plusUndo(key)) return; stEv('ovqat_qoshildi', 'oxirgilar');
    var x = S.dayOf(st, d), e = x && x.food.filter(function (y) { return y.id === id; })[0]; if (!e) return; var o = {};
    ['fid', 'name', 'pt', 'unit', 'qty', 'g', 'kcal', 'p', 'f', 'c', 'est', 'vr', 'sz', 'vn', 'vf', 'ifid', 'ikat', 'ad'].forEach(function (k) { if (e[k] != null) o[k] = e[k]; }); o.meal = fd.meal; o.ts = nowTs();
    var date = fd.date, it = S.addFood(st, date, o), f = e.fid ? foodById(e.fid) : null, nm = e.name || (f ? nameOf(f.al ? (foodById(f.al.f) || f) : f) : '');
    if (o.ifid != null) it.ifid = o.ifid; if (o.ikat) it.ikat = o.ikat;
    fd.added[key] = it.id; commit(); vib(); refreshRes();
    addedToast(nm + ' · ' + entUnitTxt(e), date, [it.id], key); afterWater(); if (!bxAfter(it)) { chipAfterAdd(it); jokeAfter('food', { sweet: !!(f && f.t === 'h') }); }
  }
  function addItem(date, it) {                       // AI/rasm/shablon qatori → kundalik
    var db1 = !!it.food, e = S.addFood(st, date, { vr: it.vr, sz: it.sz, vn: vOf(it.unit) ? vName(vOf(it.unit)) : null, vf: vOf(it.unit) ? (it.vfill || 'tola') : null, fid: it.fid || null, name: it.fid ? (it.food && it.food.custom ? it.name : null) : it.name, meal: fd.meal, unit: db1 ? it.unit : null, qty: db1 ? it.qty : 1, g: it.g, kcal: it.kcal, p: it.p, f: it.f, c: it.c, est: it.est, aq: it.aq ? 1 : 0, ts: nowTs() });
    if (!it.fid) { e.name = it.name; if (it.ptxt) e.pt = String(it.ptxt).slice(0, 60); e.ifid = iconMatch(it.name) || ''; } return e;          // porsiya matni nomga QO'SHILMAYDI (alohida `pt`)
  }
  function tplAdd(id) {                              // «Odatdagi» [+]: to'plamdagi hamma taom bir bosishda
    var t = S.tplById(st, id), key = 't:' + id; if (!t || plusUndo(key)) return; stEv('ovqat_qoshildi', 'odatdagi');
    var date = fd.date, ids = tplToItems(t.items).map(function (it) { return addItem(date, it).id; }); fd.added[key] = ids; commit(); vib(); refreshRes();
    addedToast(t.name, date, ids, key); afterWater(); jokeAfter('food');
  }
  function ctaHtml(k) { var t = ctaText(k), i = t.indexOf(' · '); return i > 0 ? '<span class="ct">' + esc(t.slice(0, i)) + '<span> · ' + esc(t.slice(i + 3)) + '</span></span>' : esc(t); }          // bitta flex bola — matn bir butun (o'quvchi va innerText uchun)          // «Saqlash <span>· 665 kkal</span>»
  function ctaText(k) { return fd.editId != null ? T('pCtaE', { k: fmt(k) }) : (rHits().length ? T('pCtaForce', { k: fmt(k) }) : T('pCta_' + fd.meal)); }          // «Tushlikka qo'shish» — kkal katta raqamda ko'rinib turadi
  function portionHtml() {
    var f = fd.food, fav = f && st.favs.indexOf(f.id) > -1;
    return '<div class="sl-ph2"><button type="button" class="sl-x" data-act="fback" aria-label="' + esc(T('back')) + '">' + ico('back') + '</button><span class="sp"></span>' + (f ? '<button type="button" class="sl-x' + (fav ? ' fav' : '') + '" data-act="ffav" aria-label="' + esc(T('aFav')) + '" aria-pressed="' + fav + '">' + ico('heart') + '</button>' : '') + '<button type="button" class="sl-x sl-src" data-act="pwsrc" aria-label="' + esc(T('pManba')) + '">' + ico('info') + '</button><button type="button" class="sl-x" data-act="sheetclose" aria-label="' + esc(T('close')) + '">' + ico('x') + '</button></div>' +
      '<div id="rWarn">' + rWarnInner() + '</div>' + vSugHtml() + pwBody(fd) +
      '<div id="orBox">' + orCardHtml() + '</div><div class="pw-bar">' + (fd.editId != null ? '<button type="button" class="pw-del" data-act="fdel" aria-label="' + esc(T('del')) + '">' + ico('trash') + '</button>' : '') + '<button type="button" class="sl-main" id="fsave" data-act="fsave">' + ctaHtml(pwCalc(fd).kcal) + '</button></div>';          // v56: qotgan panel (🗑 + «Saqlash · N kkal»)          // katta tugma — porsiyadan keyin darhol; o'rinbosar taklifi — undan pastda
  }
  function fSave() {
    var f = fd.food, pt = pwCalc(fd); if (fd.editId == null) { stEv('ovqat_qoshildi', fd.yBack ? 'tavsiya' : 'qidiruv'); if (f && f.bc) stEv('shtrix', 'qoshildi'); aiFEnd(true); }          /* v52: menyu/rasm natijasidan porsiya orqali qo'shilsa ham — qo'shildi */
    if (fd.editId != null) {
      var x = S.dayOf(st, fd.date), e = x && x.food.filter(function (y) { return y.id === fd.editId; })[0];
      if (e) {
        e.meal = fd.meal; e.g = pt.g; e.kcal = pt.kcal; e.p = pt.p; e.f = pt.f; e.c = pt.c; if (fd.aq) e.aq = 1; else delete e.aq;
        if (f) { e.fid = f.id; e.name = f.custom ? f.n : null; e.unit = fd.unit; e.qty = fd.qty; e.est = !!f.e; var ev = vOf(fd.unit); if (ev) { e.vn = vName(ev); e.vf = fd.vfill || 'tola'; } else { delete e.vn; delete e.vf; } if (fd.fam) { e.vr = f.vr; if (fd.fam.fam.sz) e.sz = fd.szid; else delete e.sz; } else { delete e.vr; delete e.sz; } var ad = S.adOk(f) ? S.adClean(fd.ad) : null; if (ad) e.ad = ad; else delete e.ad; } else { e.unit = null; e.qty = 1; }
      }
      hlId = fd.editId; setTimeout(function () { hlId = null; }, 1600); kit.closeSheet(); commit(); vib(); toast(T('saved'), null, true); return;          // v71: tahrirlangan qator qisqa ajralib turadi
    }
    var it = S.addFood(st, fd.date, entryOf(fd));
    var date = fd.date; kit.closeSheet(); commit(); vib(); toast(fd.saveMsg || T('saved'), function () { rowOut(it.id, function () { S.removeFood(st, date, it.id); commit(); }); }, true);
    afterWater(); if (bxAfter(it)) { render(); return; } chipAfterAdd(it); jokeAfter('food', { sweet: f.t === 'h', fish: orFishKey(f, fd), alt: !!fd.obFrom });
  }
  function rowOut(id, cb) { var el = $('.sl-row[data-id="' + id + '"]'); if (el && !reduce) { el.classList.add('rz-gone'); setTimeout(cb, 230); } else cb(); }
  function openEdit(date, id) {
    var x = S.dayOf(st, date), e = x && x.food.filter(function (y) { return y.id === id; })[0]; if (!e) return;
    var f = e.fid ? foodById(e.fid) : null, vr = e.vr || null;
    if (f && f.al) { var bf = foodById(f.al.f); if (bf) { vr = vr || f.al.v; f = bf; } }       // eski id (alias) → oila + shu omillar oldindan tanlangan
    fd = { date: date, meal: e.meal, mode: 'portion', q: '', food: f, unit: e.unit, qty: e.qty, editId: id, items: [], name: e.name || '', ad: e.ad ? Object.assign({}, e.ad) : null }; if (e.aq && f) { fd.amb = true; fd.aq = true; }          // v68: miqdori taxminiy yozuv — tahrirda ham «Qancha edi?»
    if (f && f.fam) famOpen(fd, f, S.famSelOf(f, vr), e.sz || null);
    fd.vfill = e.vf || 'tola';
    var unitOk = fd.food && (vOf(e.unit) ? S.vesselsFor(st, vkey(fd)).some(function (v) { return 'v:' + v.id === e.unit; }) : fd.food.u.some(function (u) { return u[0] === e.unit; }));
    if (unitOk) {
      if (e.unit === 'g100' && e.qty < 5 && e.g > 5) fd.qty = e.g;
      var ug = pwUg(fd, e.unit);                         // birlik grammi o'zgargan bo'lsa saqlangan gramm asos: kkal o'zgarmaydi
      if (e.unit !== 'g100' && ug > 0 && e.g > 0 && Math.abs(ug * fd.qty - e.g) > Math.max(1.5, e.g * 0.01)) fd.qty = Math.max(0.01, Math.round(e.g / ug * 100) / 100);
      openSheet('add', '', { noFocus: true }); setSheet(portionHtml()); return;
    }
    fd.food = null; fd.fam = null; fd.unit = 'pc'; fd.qty = 1; fd.est = true;                    // baza topilmadi / AI yozuvi: shu yozuvning o'zi asos (×porsiya)
    fd.base = { g: e.g || 0, kcal: e.kcal, p: e.p || 0, f: e.f || 0, c: e.c || 0 };
    openSheet('add', '', { noFocus: true }); setSheet(portionHtml());
  }
  function fDelete() { var d = fd.date, id = fd.editId; kit.closeSheet(); rowOut(id, function () { var rm = S.removeFood(st, d, id); commit(); toast(T('del1'), function () { S.restoreFood(st, d, rm); commit(); }); }); }


  /* ---------- v79: SHTRIX-KOD SKANERI (kamera → /api/shtrix → natija kartasi) ----------
     Kamera: BarcodeDetector bor joyda u, yo'q joyda (iPhone Safari) ZBar WASM zaxirasi (lazy). Ruxsat rad / kamera yo'q — qo'lda raqam va «Suratdan o'qish».
     Topilsa — mahsulot «Mening taomlarim»ga (src 'shtrix', bc = kod; OFF bo'lsa off:1) saqlanadi va odatiy porsiya oynasi ochiladi; topilmasa — yorliq oqimi shtrix-kod bilan. AI ISHLATILMAYDI. */
  var scCtl = null;
  function scStop() { if (scCtl) { try { scCtl.stop(); } catch (e) {} scCtl = null; } }
  function scHtml() {
    var cam = KalkiShtrix.kind() !== 'yoq', pho = true;
    return shBack(T('bcT'), 'data-act="scback"') +
      (cam ? '<div class="sc-box" id="scBox"><video id="scVid" playsinline muted autoplay></video><i class="sc-fr" aria-hidden="true"><b></b></i></div>' : '') +
      '<p class="rz-p sm sc-msg" id="scMsg" role="status">' + esc(T(cam ? 'bcH' : 'bcNoCam')) + '</p>' +
      '<div class="sc-man"><input id="scNum" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="14" autocomplete="off" placeholder="' + esc(T('bcManPh')) + '" aria-label="' + esc(T('bcMan')) + '"><button type="button" class="rz-btn primary" data-act="scgo">' + esc(T('bcGo')) + '</button></div>' +
      (pho ? '<button type="button" class="rz-btn ghost full sc-ph" data-act="scphoto">' + ico('cam') + ' ' + esc(T('bcPhoto')) + '</button>' : '');
  }
  function scMsg(k, warn) { var m = $('#scMsg'); if (m) { m.textContent = T(k); m.classList.toggle('warn', !!warn); } }
  function scOpen() {
    if (!fd || kit.sheetKind() !== 'add') openAdd({});
    scStop(); fd.mode = 'scan'; fd.sc = { kod: '', busy: false }; stEv('shtrix', 'ochildi'); setSheet(scHtml());
    var v = $('#scVid'); if (!v) return;
    scCtl = KalkiShtrix.start(v, { onCode: function (k) { scLookup(k); }, onError: function (why) {
      var b = $('#scBox'); if (b) b.hidden = true; if (why === 'ruxsat') stEv('shtrix', 'ruxsat_rad'); scMsg(why === 'ruxsat' ? 'bcPerm' : 'bcNoCam', true); } });
  }
  function scManual() {
    var e = $('#scNum'), k = KalkiShtrix.normKod(e ? e.value : ''); if (!k) { scMsg('bcBad', true); if (e) flashEl(e); return; }
    stEv('shtrix', 'qolda'); scStop(); scLookup(k);
  }
  function scPhoto() {
    var done = function (file) { if (!file) return; scMsg('bcLoad'); KalkiShtrix.scanFile(file).then(function (k) { if (!fd || fd.mode !== 'scan') return; if (k) { scStop(); scLookup(k); } else scMsg('bcPhotoFail', true); }); };
    if (isNativeApp() && window.KalkiNative && KalkiNative.pickPhotoFrom) { KalkiNative.pickPhotoFrom('CAMERA').then(function (r) { if (r && r.file) done(r.file); else if (r && r.error) scMsg(r.error === 'camera' ? 'bcPerm' : 'bcPhotoFail', true); }); return; }
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment'); inp.style.display = 'none'; inp.onchange = function () { done(inp.files && inp.files[0]); inp.remove(); }; document.body.appendChild(inp); inp.click();
  }
  function scNfHtml(kod, temp) {
    return shBack(T('bcT'), 'data-act="scback"') + '<div class="rz-empty sc-nf"><i aria-hidden="true">' + ico('bcode') + '</i><b>' + esc(T(temp ? 'bcTemp' : 'bcNF')) + '</b>' + (temp ? '' : '<span>' + esc(T('bcNFH')) + '</span>') + '<small class="sc-code">' + esc(kod) + '</small></div>' +
      '<button type="button" class="rz-btn primary full" data-act="scnflbl">' + ico('lbl') + ' ' + esc(T('bcNFBtn')) + '</button><button type="button" class="rz-btn ghost full" data-act="scnfman">' + ico('pen') + ' ' + esc(T('lbMan')) + '</button><button type="button" class="rz-btn ghost full" data-act="scagain">' + ico('bcode') + ' ' + esc(T('bcAgain')) + '</button>';
  }
  function scShow(f) { pickFood(f.id); }
  function scLookup(kod) {
    if (!fd || fd.mode !== 'scan') return; fd.sc.kod = kod; fd.sc.busy = true; scStop(); scMsg('bcLoad');
    var own = (st.customFoods || []).filter(function (x) { return x.bc === kod; })[0];          // avval foydalanuvchining o'zidagi (shaxsiy) — tarmoqsiz
    if (own) { stEv('shtrix', 'topildi.oz'); scShow(own); return; }
    KalkiShtrix.get(kod, isCyr() ? 'uz' : lang).then(function (res) {
      if (!fd || fd.mode !== 'scan') return; fd.sc.busy = false; var j = res.j || {};
      if (res.s === 200 && j.mahsulot) { stEv('shtrix', 'topildi.' + (j.manba === 'off' ? 'off' : 'oz')); var f = S.addScanned(st, j.mahsulot); if (f) { save(); scShow(f); return; } }
      if (res.s === 200 && j.topilmadi) { stEv('shtrix', 'topilmadi'); setSheet(scNfHtml(kod, !!j.vaqtincha)); return; }
      stEv('shtrix', 'topilmadi'); setSheet(scNfHtml(kod, true));
    }, function () { if (!fd || fd.mode !== 'scan') return; setSheet(scNfHtml(kod, true)); });
  }
  function offLine(f) {          // «Ma'lumot: Open Food Facts (ODbL)» — bosiladigan havolalar (OFF mahsulot sahifasi va litsenziya)
    return '<span class="sl-off">' + esc(T('bcOffT')) + ': <a href="https://world.openfoodfacts.org/product/' + esc(f.bc) + '" target="_blank" rel="noopener noreferrer">' + esc(T('bcOffLink')) + '</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">' + esc(T('bcOffLic')) + '</a>)</span>';
  }

  /* ---------- o'z taomim ---------- */
  function numFld(id, label, val, ph, mode) { return '<label class="rz-f" for="' + id + '"><span>' + esc(label) + '</span><input id="' + id + '" type="text" inputmode="' + (mode || 'decimal') + '" autocomplete="off" placeholder="' + esc(ph || '') + '" value="' + esc(val || '') + '"></label>'; }
  /* v67 «YORLIQDAN QO'SHISH» va «Qo'lda kiritish» — BITTA oyna (fd.mode 'lbl'):
     rasm → /api/kalkifit-rasm (tur: 'yorliq'; AI FAQAT yorliqdagi raqamlarni o'qiydi, limit — taom rasmi bilan umumiy) → tasdiqlash/tahrir varag'i;
     qo'lda — shu varaq bo'sh holda. Qiymat asosi: «100 g uchun» (yorliq) yoki «1 porsiya uchun» (uy taomi). 4/9/4 tekshiruvi: kkal ↔ oqsil×4 + yog'×9 + uglevod×4, ±15% dan farq — ogohlantirish (saqlashni to'smaydi).
     Saqlangani «Mening taomlarim»ga tushadi (qidiruvda birinchi, «meniki»). Anonim taklif: ruxsat BIR marta so'raladi (prefs.lbShare), yuboriladi faqat nom + 100 g raqamlari — rasm hech qachon. */
  function openLbl(src, name, basis) {
    if (!fd || kit.sheetKind() !== 'add') openAdd({});
    fd.mode = 'lbl'; fd.lb = { src: src, step: src === 'rasm' ? 'pick' : 'form', b: basis || '100', nom: name != null ? String(name).trim() : (fd.q || '').trim(), k: '', p: '', f: '', c: '', g: '', err: '', ai: false };
    setSheet(lbHtml()); if (src === 'rasm') aiPeek();
  }
  function openCustom(name) { openLbl('qolda', name, 'p'); }          // «O'z taomimni qo'shish» — o'sha varaq, qiymat porsiya uchun
  function lbRefresh() { if (fd && fd.mode === 'lbl' && kit.sheetKind() === 'add') setSheet(lbHtml()); }
  function lbAtw(k, p, f, c) { var a = Math.round(4 * p + 9 * f + 4 * c); return a > 0 && k > 0 && Math.abs(a - k) > Math.max(10, k * 0.15) ? a : 0; }
  function lbChkHtml() {
    var v = function (id) { var e = $(id); return e ? num(e.value) : 0; }, k = v('#cuK'), a = lbAtw(k, v('#cuP'), v('#cuF'), v('#cuC'));
    return a ? '<p class="rz-p warn sm" role="status">' + ico('warn', 'sl-inl') + esc(T('lbWarn', { a: fmt(a), k: fmt(k) })) + '</p>' : '';
  }
  function lbHtml() {
    var L = fd.lb, h = shBack(T(L.src === 'rasm' ? 'lbT' : (L.b === 'p' ? 'cT' : 'lbManT')), 'data-act="lbback"');
    if (L.step === 'busy') return h + '<div class="rz-empty"><div class="sl-spin" aria-hidden="true"></div><b>' + esc(T('lbBusy')) + '</b></div>';
    if (L.step === 'pick') {
      h += '<div class="kq-lbx"><i aria-hidden="true">' + ico('lbl') + '</i><p class="rz-p">' + esc(T('lbPickH')) + '</p></div>';
      if (L.err) h += '<p class="rz-p warn">' + esc(L.err) + '</p>';
      if (aiq) h += '<p class="rz-mut sm sl-aileft" id="lbAiLeft">' + esc(aiq.qoldi > 0 ? T('lbLeft', { q: aiq.qoldi, n: aiq.limit }) : T('aiLimit', { n: aiq.limit })) + '</p>';
      var off = navigator.onLine === false, dis = off || (aiq && aiq.qoldi <= 0) ? ' disabled aria-disabled="true"' : '';
      h += phNative() ? '<div class="sl-phc"><button type="button" class="rz-btn primary full" data-act="lbcam"' + dis + '>' + ico('cam') + ' ' + esc(T('phCam')) + '</button><button type="button" class="rz-btn ghost full" data-act="lbgal"' + dis + '>' + ico('img') + ' ' + esc(T('phGal')) + '</button></div>'
        : '<button type="button" class="rz-btn primary full" data-act="lbfile"' + dis + '>' + ico('cam') + ' ' + esc(T('lbShot')) + '</button>';
      if (off) h += '<p class="rz-p sm">' + esc(T('phOffline')) + '</p>';
      return h + '<button type="button" class="rz-btn ghost full kq-lbm" data-act="lbman">' + ico('pen') + ' ' + esc(T('lbMan')) + '</button>';
    }
    var per = L.b === '100', seg = function (b, k) { var on = L.b === b; return '<button type="button" class="rz-chip' + (on ? ' on' : '') + '" data-act="lbb" data-b="' + b + '" aria-pressed="' + on + '">' + esc(T(k)) + '</button>'; };
    if (L.ai) h += '<p class="rz-p sm kq-lbok">' + ico('check', 'sl-inl') + esc(T('lbAiOk')) + '</p>';
    h += '<label class="rz-f" for="cuName"><span>' + esc(T('cName')) + '</span><input id="cuName" type="text" maxlength="60" value="' + esc(L.nom) + '" placeholder="' + esc(T(per ? 'lbNamePh' : 'cName')) + '"></label>' +
      '<div class="rz-fl">' + esc(T('lbBasis')) + '</div><div class="rz-chips" role="group" aria-label="' + esc(T('lbBasis')) + '">' + seg('100', 'lbB100') + seg('p', 'lbBp') + '</div>' +
      '<div class="kq-lbg">' + numFld('cuK', T(per ? 'lbKcal' : 'cKcal'), L.k, '0', 'decimal') + numFld('cuP', T(per ? 'lbP' : 'cP'), L.p, '') + numFld('cuF', T(per ? 'lbF' : 'cF'), L.f, '') + numFld('cuC', T(per ? 'lbC' : 'cC'), L.c, '') + '</div>' +
      '<div id="lbChk">' + '</div>' + numFld('cuG', T(per ? 'lbPack' : 'cG'), L.g, '', 'numeric');
    if (prefs().lbShare == null && navigator.onLine !== false && !KD.on) h += '<label class="rz-chk kq-lbsh"><input type="checkbox" id="lbShare"><span>' + esc(T('lbShare')) + '</span></label>';
    return h + '<div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="lbback">' + esc(T('back')) + '</button><button type="button" class="rz-btn primary" data-act="cusave">' + esc(T('save')) + '</button></div>';
  }
  function lbKeep() { var L = fd.lb; [['nom', '#cuName'], ['k', '#cuK'], ['p', '#cuP'], ['f', '#cuF'], ['c', '#cuC'], ['g', '#cuG']].forEach(function (x) { var e = $(x[1]); if (e) L[x[0]] = e.value; }); }
  function lbPaint() { var w = $('#lbChk'); if (w) w.innerHTML = lbChkHtml(); }
  function lbFile(file) {
    var L = fd.lb; L.step = 'busy'; L.err = ''; lbRefresh();
    var bad = function (kind, key) { stEv('ai_sorov', 'yorliq.' + kind); L.step = 'pick'; L.err = T(key); lbRefresh(); };
    imgPrep(file, { px: 1280, maxBytes: 600000 }, function (b64, perr) {
      if (!b64) { bad(perr === 'hajm' ? 'hajm' : 'format', perr === 'hajm' ? 'phErrBig' : 'phErrFmt'); return; }
      var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 50000); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      fetch('/api/kalkifit-rasm', { method: 'POST', signal: ctl ? ctl.signal : undefined, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ img: b64, tur: 'yorliq', til: isCyr() ? 'kirill' : lang, mijoz_id: cid(), platforma: aiPlat() || undefined }) })
        .then(function (r) { clearTimeout(tm); return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); }).then(function (res) {
          if (!fd || fd.mode !== 'lbl') return; aiqSet(res.j); var y = res.j && res.j.yorliq;
          stEv('ai_sorov', 'yorliq.' + (res.s === 429 ? 'limit' : (res.s === 200 ? (y ? 'ok' : 'bosh') : (res.s === 413 ? 'hajm' : (res.s >= 500 ? 'server' : 'xato')))));
          if (res.s === 429) { L.step = 'pick'; L.err = res.j && res.j.sabab !== 'sayt' && res.j.limit > 0 ? T('aiLimit', { n: res.j.limit }) : T(res.j && res.j.sabab === 'sayt' ? 'phSite' : 'phLimit'); }
          else if (res.s !== 200) { L.step = 'pick'; L.err = T(res.s === 413 ? 'phErrBig' : (res.s >= 500 ? 'phErrSrv' : 'phErr')); }
          else if (!y) { L.step = 'pick'; L.err = T('lbNone'); }
          else { var s1 = function (x) { return x == null ? '' : String(x).replace('.', lang === 'ru' ? ',' : ','); }; L.step = 'form'; L.ai = true; L.b = '100'; L.nom = L.nom || y.nom || ''; L.k = String(y.kcal); L.p = s1(y.o); L.f = s1(y.y); L.c = s1(y.u); L.g = y.qadoq ? String(y.qadoq) : ''; L.ml = y.birlik === 'ml'; }
          lbRefresh(); lbPaint();
        }).catch(function (e) { clearTimeout(tm); var k = aiNetErr(e); bad(k, k === 'vaqt' ? 'phErrTime' : 'phErrNet'); });
    });
  }
  function lbNativePick(src) {
    if (navigator.onLine === false) return;
    KalkiNative.pickPhotoFrom(src).then(function (r) {
      if (r && r.file) { lbFile(r.file); return; } if (!r || r.cancel || !fd || fd.mode !== 'lbl') return;
      fd.lb.err = r.error === 'camera' ? T('phPerm') : T('phErrPick'); lbRefresh();
    });
  }
  function cuSave() {
    lbKeep(); var L = fd.lb || { src: 'qolda', b: 'p' }, name = String(L.nom || '').trim(), k = num(L.k), g = num(L.g), per = L.b === '100';
    if (!name) { flashEl($('#cuName')); return; } if (!(k > 0) || (per && k > 900)) { flashEl($('#cuK')); return; }
    var m = per ? 1 : 100 / (g || 100), o = { name: name, k: k * m, p: num(L.p) * m, f: num(L.f) * m, c: num(L.c) * m, src: L.src === 'rasm' ? 'yorliq' : 'qolda', lbl: per };
    if (per) o.pack = g > 0 ? g : 0; else o.g = g || 100;
    var f = S.addCustom(st, o); if (!f) return; if (L.bc && S.normKod && S.normKod(L.bc)) { f.bc = L.bc; f.brand = ''; }          // v79: skanerda topilmagan mahsulot — shtrix-kod bilan bog'lanadi (avval o'zingizda, keyin anonim taklif)
    stEv('yorliq', L.src === 'rasm' ? 'rasm' : 'qolda');
    var sh = $('#lbShare'); if (sh) prefs().lbShare = !!sh.checked;
    if (prefs().lbShare && !KD.on && (per || g > 0) && !lbAtw(f.k, f.p, f.f, f.c)) {          // anonim taklif: faqat nom + 100 g raqamlari (+ qadoq/porsiya og'irligi); 4/9/4 ga mos kelmasa yuborilmaydi
      try { fetch('/api/kalkifit-yorliq', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nom: f.n, kcal: f.k, o: f.p, y: f.f, u: f.c, g: per ? (g || 0) : g, birlik: L.ml ? 'ml' : 'g', kod: f.bc || undefined, manba: L.src === 'rasm' ? 'rasm' : 'qolda', til: isCyr() ? 'kirill' : lang, mijoz_id: cid() }), keepalive: true }).then(function (r) { if (r.ok) stEv('yorliq', 'taklif'); }).catch(function () {}); } catch (e) {}
    }
    save(); fd.food = f; fd.mode = 'portion'; fd.unit = f.u[0][0]; fd.qty = 1; setSheet(portionHtml());
  }

  /* ---------- matn bilan qo'shish (lokal + AI) ---------- */
  function openText(date, keep) {
    fd = keep && fd ? fd : { date: date || todayStr(), meal: mealNow(), q: '', items: [] };
    if (date) fd.date = date; if (!fd.date) fd.date = todayStr(); fd.mode = 'text'; fd.items = []; fd.missing = []; fd.busy = false; fd.txt = ''; fd.vEdit = 0; fd.usul = '';
    if (kit.sheetKind() === 'add') setSheet(textHtml()); else openSheet('add', textHtml()); loadDb();
  }
  function textHtml() {
    var offline = navigator.onLine === false, items = fd.items;
    if (fd.usul === 'ovoz' && !fd.vEdit) return shHead(T('vT')) + '<div class="sl-heard"><span class="rz-mut sm">' + esc(T('vHeard')) + '</span><q>' + esc(fd.txt || '') + '</q><button type="button" class="sl-txtbtn" data-act="vtxedit">' + ico('pen', 'sl-inl') + esc(T('vEditTx')) + '</button></div><div id="txOut">' + textOut() + '</div>';          // v52: ovozdan keyin — aytilgan gap (matn maydoni va 2-tugma yo'q; asosiy tugma bitta — «Hammasini qo'shish»)
    var h = shHead(T(fd.usul === 'ovoz' ? 'vT' : 'tT')) + '<input id="txQ" class="sl-ta" type="text" autocomplete="off" autocapitalize="off" enterkeyhint="done" placeholder="' + esc(T('tPh')) + '" aria-label="' + esc(T('tT')) + '" value="' + esc(fd.txt || '') + '"><div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="fback">' + esc(T('back')) + '</button><button type="button" class="rz-btn ' + (items.length ? 'ghost' : 'primary') + '" data-act="txgo">' + esc(T('tGo')) + '</button></div><div id="txOut">' + textOut() + '</div>';
    return h;
  }
  function exItem(e) { return { exr: true, t: e.t, min: e.min, lv: e.lv, name: T('ex_' + e.t) + ' · ' + T('exMin', { n: e.min }), kcal: S.exNet(e, S.currentWeight(st) || num(st.profile.weight)), ptxt: T('lv' + e.lv) }; }
  function itRows(items, tpl) {
    return items.map(function (it, i) { if (it.exr) return '<div class="sl-ti sl-tiex"><span class="sl-tib"><span class="m"><span class="nm">' + ico('exr_' + it.t, 'sl-inl') + esc(it.name) + '</span><span class="tm">' + esc(it.ptxt) + '</span></span><b>+' + fmt(it.kcal) + '<small> ' + T('kcal') + '</small></b></span><button type="button" class="rz-x" data-act="txdel" data-i="' + i + '" aria-label="' + esc(T('del')) + '">' + ico('x') + '</button></div>'; var ap = it.ai || (it.base && !it.food); return '<div class="sl-ti' + (tpl && it.off ? ' off' : '') + '">' + (tpl ? '<button type="button" class="sl-chk' + (it.off ? '' : ' on') + '" data-act="tplchk" data-i="' + i + '" role="checkbox" aria-checked="' + !it.off + '" aria-label="' + esc(T('tplChk') + ': ' + it.name) + '">' + ico('check', '', 3) + '</button>' : '') + '<button type="button" class="sl-tib" data-act="itedit" data-i="' + i + '" aria-label="' + esc(T('pwEditRow', { x: it.name })) + '"><span class="m"><span class="nm">' + esc(it.name) + '</span><span class="tm">' + esc(it.ptxt || '') + (it.photo && it.dbk ? ' · ' + esc(T('phDb')) : '') + (it.ai ? ' · ' + esc(it.photo ? T('phAiKcal') : T('tAiTag')) : (ap ? ' · ' + esc(T('aEst')) : '')) + '</span></span><b>' + (ap ? '≈ ' : '') + fmt(it.kcal) + '<small> ' + T('kcal') + '</small></b>' + ico('pen', 'sl-pen') + '</button>' + (tpl ? '' : '<button type="button" class="rz-x" data-act="txdel" data-i="' + i + '" aria-label="' + esc(T('del')) + '">' + ico('x') + '</button>') + '</div>' + (it.aq && !tpl ? itAmbHtml(it, i) : '') + (it.photo && it.ph && !tpl ? '<div class="sl-alt" role="group" aria-label="' + esc(T('phNotIt')) + '"><span>' + esc(T('phNotIt')) + '</span>' + (it.alts || []).map(function (v, k) { return '<button type="button" class="rz-chip" data-act="phalt" data-i="' + i + '" data-k="' + k + '">' + esc(v.nom) + '</button>'; }).join('') + '<button type="button" class="rz-chip sl-altq" data-act="phfind" data-i="' + i + '">' + ico('search', 'sl-inl') + esc(T('phFind')) + '</button></div>' : ''); }).join('');
  }
  function itAmbHtml(it, i) {                         // v68: AI/matn/ovoz qatori — miqdor aytilmagan: «Qancha edi?» chiplari (tanlanmaguncha taxminiy)
    var a = ambList(it); if (!a) return '';
    return '<div class="sl-alt kq-ambr" role="group" aria-label="' + esc(T('ambQ') + ': ' + it.name) + '"><span>' + esc(T('ambQ')) + '</span>' + a.opts.map(function (x, k) { return '<button type="button" class="rz-chip" data-act="itamb" data-i="' + i + '" data-k="' + k + '">' + esc(T('amb_' + x.k)) + ' · ' + fmt(x.kcal) + '</button>'; }).join('') + '</div>';
  }
  function textOut() {
    var items = fd.items, h = '', offline = navigator.onLine === false;
    if (fd.parsed && !items.length && !(fd.missing || []).length) h += '<div class="rz-mut">' + esc(T('tEmpty')) + '</div>';
    h += itRows(items);
    if ((fd.missing || []).length) {
      h += '<p class="rz-p warn">' + esc(T('tMiss', { x: fd.missing.join(', ') })) + '</p>';
      h += offline ? '<p class="rz-p sm">' + esc(T('tOffline')) + '</p>' : '<button type="button" class="rz-btn ghost full" data-act="txai"' + (fd.busy ? ' disabled' : '') + '>' + esc(fd.busy ? T('tAiBusy') : T('tAi')) + '</button><p class="rz-p sm">' + esc(T('tAiNote')) + '</p>';
    }
    if (fd.aiErr) h += '<p class="rz-p warn" id="txAiErr">' + esc(fd.aiErr === 'limit' ? (fd.usul === 'ovoz' ? T('ovLimit') : T('aiLimit', { n: fd.aiLim })) : T(fd.aiErr === 'busy' ? 'tAiSite' : 'tAiErr')) + '</p>';
    if (items.length) h += '<div class="rz-fl">' + esc(T('pMeal')) + '</div>' + mealChips(fd.meal, 'fmeal3') + '<p class="rz-p sm">' + esc(T('tHelp')) + (items.some(function (x) { return x.ai; }) ? ' ' + esc(T('tkNote')) : '') + '</p><div class="rz-actions sl-sticky"><button type="button" class="rz-btn primary" data-act="txsave">' + esc(T('pwAll', { n: items.length })) + '</button></div>';
    return h;
  }
  function txRefresh() { var o = $('#txOut'); if (o) o.innerHTML = textOut(); var g = $('[data-act=txgo]'); if (g) { var has = !!(fd.items && fd.items.length); g.classList.toggle('primary', !has); g.classList.toggle('ghost', has); } }          // v70: natija aniqlangach «Aniqlash» ikkinchi darajaliga o'tadi — oynada bitta asosiy tugma
  function txGo() {
    var tq = $('#txQ'); if (tq) fd.txt = tq.value; var run = function () {
      var r = S.parseText(fd.txt, allFoods(), { recents: st.recents, favs: st.favs, freq: S.freqMap(st, todayStr(), 30, dbAlias), vessels: st.vessels }); fd.parsed = true; fd.aiErr = false;
      fd.items = r.items.map(function (x) { var it = { name: nameOf(x.fam || x.food), fid: x.fid, food: x.food, unit: x.unit, qty: x.unit === 'g100' ? Math.round(x.g) : x.qty, est: x.est, ai: false, vfill: x.vfill }; if (x.fam) { it.fam = x.fam; it.sel = x.sel; it.szid = x.szid; it.vr = x.vr; it.sz = x.sz; var lb = S.famLabel(x.fam, x.vr, x.szid, lang); if (lb) it.name += ' · ' + lb; } if (x.nq) ambSet(it); itSync(it); return it; });
      (r.ex || []).forEach(function (e) { fd.items.push(exItem(e)); });          // v55: mashg'ulot qatorlari (kkal — formula)
      fd.missing = r.missing; txRefresh(); var u0 = fd.usul === 'ovoz' ? 'ovoz' : 'matn'; if (fd.items.length || fd.missing.length) aiFOpen(u0); else stEv('ai_natija', u0 + '.bosh');
    };
    if (dbState === 2) run(); else loadDb(function () { run(); });
  }
  /* ---------- anonim statistika (assets/stat-kun.js → /api/stat): faqat hodisa nomi + qat'iy kalit; ovqat/vazn/yosh yuborilmaydi ---------- */
  var STAT = null;
  var stPre = [];          // v52: statistika hali yuklanmagan paytdagi hodisalar (birinchi chizish) — yuklangach yuboriladi
  function stEv(h, k) { try { if (STAT) STAT.add(h, k); else if (stPre.length < 30) stPre.push([h, k]); if (h === 'ovqat_qoshildi') boFirst(k); } catch (e) {} }
  /* v66+: AKTIVATSIYA o'lchovi (anonim; faqat belgilar — ovqat nomi, matn yuborilmaydi). «ilk_ochilish» — qurilma ilovani ilk marta ochganda BIR marta (holat yo'q edi); flag kalki_stat_ilk: '1' — ilk (kogorta), '0' — eski qurilma (o'lchanmaydi).
     «birinchi_ovqat» — kogorta qurilmasining BIRINCHI ovqati: usul.vaqt guruhi (onboarding tugashidan: d5 0–5 daq · d30 5–30 · d120 30–120 · dx 2 soat+ · dn vaqt noma'lum), bir marta (flag kalki_stat_bo). */
  var ILK_LS = 'kalki_stat_ilk', BO_LS = 'kalki_stat_bo', OBT_LS = 'kalki_stat_obt', BO_USUL = { qidiruv: 1, oxirgilar: 1, rasm: 1, matn: 1, ovoz: 1, menyu: 1, odatdagi: 1, kechagidek: 1, retsept: 1, tavsiya: 1 };
  function boFirst(usul) {
    if (!STAT || STAT.disabled() || lsGet(BO_LS) || lsGet(ILK_LS) !== '1') return;
    var t0 = parseInt(lsGet(OBT_LS), 10), m = t0 > 0 ? (Date.now() - t0) / 60000 : -1, g = m < 0 ? 'dn' : (m < 5 ? 'd5' : (m < 30 ? 'd30' : (m < 120 ? 'd120' : 'dx')));
    try { localStorage.setItem(BO_LS, '1'); } catch (e) {} STAT.add('birinchi_ovqat', (BO_USUL[usul] ? usul : 'boshqa') + '.' + g);
  }
  function ilkBoot() {
    if (!STAT || STAT.disabled() || lsGet(ILK_LS) != null) return;
    if (st && st.setup) { try { localStorage.setItem(ILK_LS, '0'); } catch (e) {} return; }          // holati bor qurilma — yangi emas
    if (STAT.add('ilk_ochilish', '')) { try { localStorage.setItem(ILK_LS, '1'); } catch (e) {} }
  }
  function statInst() { try { if (window.KalkiNative && KalkiNative.isApp()) return 1; return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true ? 1 : 0; } catch (e) { return null; } }
  /* v52: AI natija voronkasi (anonim): natija ekrani ochildi → qator tahrirlandi / o'chirildi → «Qo'shish» yoki qo'shmasdan yopildi (+ necha soniyada). Usul: ovoz | rasm | matn | menyu */
  var aiF = null;
  function aiFOpen(u) { if (aiF && aiF.u === u) return; if (aiF) aiFEnd(false); aiF = { u: u, t0: Date.now() }; stEv('ai_natija', u + '.ochildi'); }
  function aiFMark(k) { if (!aiF || aiF[k]) return; aiF[k] = 1; stEv('ai_natija', aiF.u + '.' + k); }
  function aiFEnd(ok) { if (!aiF) return; var sec = (Date.now() - aiF.t0) / 1000, b = sec < 10 ? '10' : (sec < 30 ? '30' : (sec < 60 ? '60' : (sec < 180 ? '180' : 'x'))); stEv('ai_natija', aiF.u + (ok ? '.qoshildi' : '.yopildi')); stEv('ai_natija', aiF.u + (ok ? '.qt' : '.yt') + b); aiF = null; }
  function statPlat() { try { if (window.KalkiNative && KalkiNative.isApp()) return 'android'; var ios = /iPad|iPhone|iPod/.test(navigator.userAgent), sa = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; return ios && sa ? 'ios-pwa' : 'veb'; } catch (e) { return 'veb'; } }
  function statBoot() {
    if (!window.KalkiStat || STAT) return; STAT = KalkiStat.create({ cid: cid, platform: statPlat, lang: function () { return isCyr() ? 'cyr' : (lang === 'ru' ? 'ru' : 'uz'); }, ver: function () { return statPlat() === 'android' ? (appVer || lsGet('kalki_app_ver') || '') : ''; }, inst: statInst }); window.KalkiStatApp = { add: stEv, aiOpen: aiFOpen }; stPre.splice(0).forEach(function (x) { stEv(x[0], x[1]); });
    STAT.manba();          // v61: manba birinchi ochilishda (onboarding'dan OLDIN) qurilmada bir marta saqlanadi
    ilkBoot();          // v66+: ilk ochilish (aktivatsiya voronkasi)
    if (st && st.setup) STAT.faol();
    if (/[?&]baliq=1\b/.test(location.search)) stEv('push_bosildi');
  }
  function cid() { try { var c = lsGet(LS_CID); if (!c) { c = (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (ch) { var r = Math.random() * 16 | 0; return (ch === 'x' ? r : (r & 3 | 8)).toString(16); })); localStorage.setItem(LS_CID, c); } return c; } catch (e) { return ''; } }
  function rGuess(nm) {                               // bazaga moslanmagan AI/rasm qatori: nomdan taom taniladimi? tanilsa — «Yemaydiganlarim» teglari (yumshoq ogohlantirish uchun)
    try { if (!Y || !Y.chReady()) return []; var r = S.parseText(String(nm || '').split(' · ')[0], allFoods(), { recents: st.recents, favs: st.favs, freq: S.freqMap(st, todayStr(), 30, dbAlias), vessels: st.vessels }); if (r.items.length !== 1 || r.missing.length) return []; var x = r.items[0]; return rI(x.fam || x.food, x.fam ? x.vr : null).hit; } catch (e) { return []; }
  }
  function aiItem(o, relax) {                               // AI javobini bazaga moslash: nom + porsiya → eng yaqin taom/oila/birikma; kkal AI bilan ±50…160% ichida bo'lsa baza qiymati (aks holda AI «taxminiy»)
    try {
      var r = S.parseText(String(o.porsiya || '') + ' ' + String(o.nom || '').split(' · ')[0], allFoods(), { recents: st.recents, favs: st.favs, freq: S.freqMap(st, todayStr(), 30, dbAlias), vessels: st.vessels });
      if (r.items.length !== 1 || r.missing.length) return null; var x = r.items[0], pt = S.portion(x.food, x.g);
      if (!o.fid && !relax && !(o.kcal > 0 && pt.kcal >= o.kcal * 0.5 && pt.kcal <= o.kcal * 1.6)) return null;
      var it = { name: nameOf(x.fam || x.food), fid: x.fid, food: x.food, unit: x.unit, qty: x.unit === 'g100' ? Math.round(x.g) : x.qty, est: x.est, ai: false, fromAi: true, vfill: x.vfill };
      if (x.fam) { it.fam = x.fam; it.sel = x.sel; it.szid = x.szid; it.vr = x.vr; it.sz = x.sz; var lb = S.famLabel(x.fam, x.vr, x.szid, lang); if (lb) it.name += ' · ' + lb; } if (x.nq) ambSet(it); itSync(it); return it;
    } catch (e) { return null; }
  }
  function txAi() {
    if (fd.busy || !fd.missing.length) return; fd.busy = true; fd.aiErr = false; txRefresh();
    var body = { matn: fd.missing.join(', ').slice(0, 300), til: isCyr() ? 'kirill' : lang, mijoz_id: cid() }; if (fd.usul === 'ovoz') { body.manba = 'ovoz'; if (aiPlat()) body.platforma = aiPlat(); if (fd.ovTok) body.ovoz_tok = fd.ovTok; }          // ovoz: umumiy AI hisobi (rasm/retsept/menyu bilan)
    fetch('/api/kalkifit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); }).then(function (res) {
      fd.busy = false; if (!res.ok || !res.j || !res.j.ovqatlar) { stEv('ai_sorov', (fd.usul === 'ovoz' ? 'ovoz' : 'matn') + (res.j && res.j.sabab ? '.limit' : '.xato')); fd.aiErr = res.j && res.j.sabab === 'sayt' ? 'busy' : (res.j && res.j.sabab && res.j.limit > 0 ? 'limit' : true); fd.aiLim = res.j && res.j.limit; if (fd.usul === 'ovoz' && res.j && res.j.sabab) ovqSet({ limit: res.j.limit, qoldi: 0 }); txRefresh(); return; }
      if (!(fd.usul === 'ovoz' && fd.ovTok)) stEv('ai_sorov', (fd.usul === 'ovoz' ? 'ovoz' : 'matn') + '.ok'); if (fd.usul === 'ovoz') ovqSet(res.j);          // v52: server ovozi transkripsiyada (ovPost) allaqachon «ovoz.ok» — ikki marta sanalmaydi
      res.j.ovqatlar.forEach(function (o) { var m = aiItem(o); if (m) { fd.items.push(m); return; } fd.items.push({ name: o.nom, fid: null, food: null, rHit: rGuess(o.nom), unit: 'pc', qty: 1, g: o.g || 0, kcal: Math.round(o.kcal), p: o.o, f: o.y, c: o.u, est: true, ai: true, ptxt: o.porsiya || '', base: { g: o.g || 0, kcal: Math.round(o.kcal), p: o.o || 0, f: o.y || 0, c: o.u || 0 } }); });
      fd.missing = []; txRefresh();
    }).catch(function () { stEv('ai_sorov', (fd.usul === 'ovoz' ? 'ovoz' : 'matn') + '.xato'); fd.busy = false; fd.aiErr = true; txRefresh(); });
  }
  function txSave() {
    var list = fd.items.filter(function (i) { return !i.off; }), n = list.length, date = fd.date, ids = [], exIds = []; if (!n) return;
    var exs = list.filter(function (it) { return it.exr; }); list = list.filter(function (it) { return !it.exr; }); exs.forEach(function (it) { exIds.push(S.addEx(st, date, it).id); stEv('mashq_qoshildi', it.t + '.' + exBucket(it.min)); });          // v55: mashg'ulot qatorlari
    if (list.length) stEv('ovqat_qoshildi', fd.mode === 'photo' ? 'rasm' : (fd.usul || 'matn')); aiFEnd(true);
    list.forEach(function (it) { sendTaklif(it); ids.push(addItem(date, it).id); });
    kit.closeSheet(); heroPrev = null; commit(); vib(); toast(T('saved') + ': ' + n, function () { ids.forEach(function (id) { S.removeFood(st, date, id); }); exIds.forEach(function (id) { S.removeEx(st, date, id); }); commit(); }, true); if (list.length) jokeAfter('food'); if (exs.length) jobAskOnce();
  }

  /* ---------- qadam ---------- */
  /* Avtomatik qadam (faqat Android ilovasi: apparat hisoblagich, KalkiNative.qadam). Veb/iPhone'da QA = null — hamma narsa avvalgidek.
     prefs().qa: undefined (hali so'ralmagan) | 'on' | 'off' (rad etildi / o'chirildi) | 'later' («Keyinroq» — qayta so'ralmaydi, Profil'dan yoqiladi). */
  var QA = null, qaS = { avail: false, granted: false, src: '', hc: '', hcToday: 0, hcG: false, hcN: 0, senN: 0, hcSrc: [], hcTried: false, tex: {}, sensor: false, sensorG: false, fit: false, loaded: false }, qaFlow = '';
  /* v49: plagin aniqlash BIR MARTALIK emas — ko'prik (Capacitor.PluginHeaders) kech tayyor bo'lsa ham keyingi chizishda topiladi; karta ilovada (native) DOIM bor, plagin topilmasa ham (holat izohi bilan) */
  function qaDetect() { if (!QA) { try { if (window.KalkiNative && KalkiNative.qadam && KalkiNative.qadam.ok()) { QA = KalkiNative.qadam; qaBootLate(); } } catch (e) {} } return QA; }
  function stepCard() { qaDetect(); return !!QA || isNativeApp(); }          // Android ilovasi (veb/iPhone — false: kartasiz)
  var qaBooted = false;
  function qaBootLate() { if (qaBooted || !st) return; qaBooted = true; setTimeout(function () { qaBoot(); }, 0); }
  qaDetect();
  /* Bugun → qadam kartasi (Android ilovada DOIM): yoqilgan — son, progress, manba; ruxsat yo'q / rad etilgan — «Qadamni yoqish»; sensor yo'q — qisqa izoh; plagin yo'q (eski ilova) — «ilovani yangilang» */
  function stepState() {
    if (!QA) return 'old'; if (!qaS.loaded) return 'wait'; if (qaOn()) return 'on';
    if (!qaS.avail) return 'nosensor'; if (qaLost()) return 'lost'; return prefs().qa === 'off' && !qaS.granted ? 'denied' : 'off';
  }
  function stepCardHtml(x) {                         // Android (avtomatik): v56 uslubi — sarlavha + manba belgisi (qo'lda «+» yo'q), mini doira, kkal yorlig'i; v49 holatlari pastda
    var s0 = sman() ? 'man' : stepState(), steps = x.steps || 0, g = st.stepGoal || 8000, dp = S.dayPlan(st, todayStr()), kc = s0 === 'on' ? dp.stepCredit || 0 : 0;          // v58: kredit
    var foot = s0 === 'on' ? (qaFitBtn() || (kc ? '<span class="chip c-bl">+' + fmt(kc) + ' ' + T('kcal') + '</span>' : '')) : s0 === 'lost' ? '<button type="button" class="sl-pill warn" data-act="qafix">' + ico('steps') + '<span>' + esc(T('qaLostPill')) + '</span></button>' : s0 === 'off' || s0 === 'denied' ? '<button type="button" class="sl-pill" data-act="qaulash">' + ico('steps') + '<span>' + esc(T('qaOnBtn')) + '</span></button>' : s0 === 'nosensor' ? '<span class="sl-src sl-stnote">' + esc(T('qaNoSensorS')) + '</span>' : s0 === 'old' ? '<span class="sl-src sl-stnote">' + esc(T('qaOldApp')) + '</span>' : '';
    foot = '<button type="button" class="sl-pill sw-pill" data-act="stepwatch">' + ico('watch') + '<span>' + esc(T('swBtn')) + '</span></button>' + (s0 === 'man' ? '' : foot);          // v98: «Soatdagi qadamni kiritish» — DOIM (1 bosish)
    return '<section class="sl-card sl-ab2 sl-s" data-st="' + s0 + '"><div class="ah"><b>' + esc(T('sT')) + '</b></div>' + stepModeHtml() + '<button type="button" class="mr' + (steps >= 10000 ? ' w5' : '') + '" data-act="addsteps" aria-label="' + esc(T('stepsT')) + '">' + miniRing('s', steps / g, ico('steps'), 'c-bl') + '<span class="mv"><b id="sNum"' + (steps ? '' : ' class="z"') + '>' + fmt(steps) + '</b> <small>/ ' + fmt(g) + '</small></span>' + (s0 === 'lost' ? '<i class="sl-warnb" aria-hidden="true">!</i>' : '') + '</button>' + (qaSrcHtml() ? '<span class="sl-abs2">' + qaSrcHtml() + '</span>' : '') + foot + '</section>';          // manba belgisi — doira ostida (sarlavha qisqarmasin)
  }
  /* v83: «ulangan» belgisi (prefs.qa = 'on', localStorage / bulutdan tiklanadi) bor, lekin telefonda ruxsat yo'q (qayta o'rnatish, ruxsat bekor qilindi, Health Connect uzildi) — qadam JIM sanalmay qoladi. Aniq karta + bir bosishda tuzatish. */
  function qaLost() { return !!(QA && qaS.loaded && qaS.avail && !qaS.granted && prefs().qa === 'on'); }
  function qaLostCardHtml() {
    if (!qaLost() || sman()) return '';
    return '<section class="sl-card sl-qalost" id="qaLost" role="alert"><span class="ai" aria-hidden="true">' + ico('steps') + '<i>!</i></span><div class="t"><b>' + esc(T('qaLostT')) + '</b><small>' + esc(T('qaLostD')) + '</small></div><button type="button" class="rz-btn primary sm" data-act="qafix">' + esc(T('qaLostBtn')) + '</button></section>';
  }
  function qaOn() { return !!(QA && qaS.avail && qaS.granted && prefs().qa === 'on'); }
  function qaBadge() { return ''; }                 // eski «Avtomatik» belgisi o'rniga kartada manba nomi (qaSrcHtml)
  function qaZero() { var x = S.dayOf(st, todayStr()); return qaOn() && !(x && x.steps > 0) && (!qaS.sensorG || new Date().getHours() >= 11); }          // ulangan, lekin qadam kelmayapti
  function qaManual() { var x = S.dayOf(st, todayStr()); return !!(x && x.steps > 0 && !(x.sa > 0)); }          // v84: bugungi qadam faqat qo'lda kiritilgan (avtomatik qiymat yo'q)
  function qaSrcName() { return qaManual() ? T('qaSrc_man') : T(qaS.src === 'hc' ? 'qaSrc_hc' : 'qaSrc_sensor'); }
  function qaSrcHtml() { var x0 = S.dayOf(st, todayStr()); if (S.stepSrc(x0) === 'soat') return '<span class="sl-src">' + esc(T('swSrc')) + '</span>'; if (sman()) return ''; if (!qaOn()) return QA && qaManual() ? '<span class="sl-src">' + esc(T('qaSrc_man')) + '</span>' : ''; if (qaManual()) return '<span class="sl-src">' + esc(T('qaSrc_man')) + '</span>'; if (qaZero()) return '<span class="sl-src">' + esc(T('qaNone')) + '</span>'; return '<span class="sl-src">' + esc(T(qaS.src === 'hc' ? 'qaSrc_hc' : 'qaSrc_sensor')) + '</span>'; }
  function qaFitBtn() {                              // qadam kelmayapti: sensor ruxsati yo'q bo'lsa — «Qadamlarni ulash»; aks holda Google Fit (Health Connect'ga yozadi)
    if (!qaZero() || sman()) return ''; if (qaS.sensor && !qaS.sensorG) return '<button type="button" class="sl-pill" data-act="qaulash">' + esc(T('qaConnT')) + '</button>';
    return !qaS.fit && qaS.hc !== 'none' ? '<button type="button" class="sl-pill" data-act="qafit">' + esc(T('qaFit')) + '</button>' : '';
  }
  /* yashirin diagnostika: Profil → versiya qatorini 5 marta bosish */
  var verN = 0, verT = 0, appVer = '';
  function verTap() { var now = Date.now(); if (now - verT > 1500) verN = 0; verT = now; if (++verN >= 5) { verN = 0; openDiag(); } }
  function selAll(el) { try { var r = document.createRange(); r.selectNodeContents(el); var sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); } catch (e) {} }
  function openDiag() {
    var x = S.dayOf(st, todayStr()) || {}, head = 'KalkiFit ' + (appVer || '-') + ' · ' + new Date().toString() + '\nprefs.qa: ' + prefs().qa + '\nholat: ' + JSON.stringify(qaS) + '\nbugun (sayt): steps ' + (x.steps || 0) + ', avtomatik ' + (x.sa || 0) + '\n--- telefon ---\n';
    (QA && QA.diag ? QA.diag() : Promise.resolve('Qadam plagini yo\'q (veb)')).then(function (t) {
      openSheet('diag', shHead(T('diagT')) + '<pre class="sl-diag" id="diagTxt">' + esc(head + t) + '</pre><div class="rz-actions"><button type="button" class="rz-btn primary" data-act="diagcopy">' + esc(T('diagCopy')) + '</button></div>');
    });
  }
  function qaTexSet(r) { if (!r) return; qaS.tex = { sdk: String(r.hcSdk || ''), ber: Array.isArray(r.hcBerilgan) ? r.hcBerilgan.filter(function (x) { return typeof x === 'string'; }).slice(0, 12) : [], yol: String(r.hcYol || ''), xato: String(r.hcXato || '').slice(0, 160), t: +r.hcOqish || 0, api: +r.sdkInt || 0 }; if (qaS.hcG) qaS.hcTried = false; }          // v86: «Texnik ma'lumot» — Health Connect tekshiruvi (SDK holati, berilgan ruxsatlar, yo'l, xato, vaqt)
  function qaHcState() {                          // v85: Health Connect holati — none | install | perm | empty (ruxsat bor, bugun hech kim yozmagan) | ok
    if (!QA) return ''; if (qaS.hc === 'none') return 'none'; if (qaS.hc === 'install') return 'install'; if (!qaS.hcG) return qaS.hcTried ? 'perm2' : 'perm';
    return qaS.hcToday > 0 || qaS.hcN > 0 ? 'ok' : 'empty';
  }
  var QA_ST = { none: 'telefonda_yoq', install: 'ornatilmagan', perm: 'ruxsat_yoq', perm2: 'ruxsat_yoq', empty: 'hc_nol', ok: 'hc_bor' };
  function qaStatusLoad() {                        // holatni yangilash: status + bugungi sonlar (sensor va Health Connect alohida)
    if (!QA) return Promise.resolve();
    return Promise.all([QA.status(), QA.today ? QA.today() : Promise.resolve(null)]).then(function (a) {
      var r = a[0] || {}, t = a[1] || {}; qaS.hc = r.hc || qaS.hc; qaS.hcG = !!r.hcGranted; qaS.hcToday = +r.hcToday || 0; qaS.hcSrc = (Array.isArray(r.hcManbalar) ? r.hcManbalar : []).filter(function (x) { return typeof x === 'string'; }).slice(0, 8); qaS.hcN = +t.hcQadam || 0; qaS.senN = +t.sensorQadam || 0; qaTexSet(r);
    }, function () {});
  }
  function credNote(dp) { dp = dp || S.dayPlan(st, todayStr()); return dp.job ? (prefs().qa !== 'on' && !dp.steps ? T('xCredQm') : T('xCredJob', { b: fmt(dp.base) })) + (dp.exCredit || dp.stepCredit ? ' ' + T('blK70') : '') : (jobUi() && qaOn() ? T('xCredAsk') : T('xCredOff')); }          // audit: qadamning limitga ta'siri — balans oynasi va qadam oynalarida BIR XIL matn
  function stepMode() {                             // audit: qadam holati platformaga qarab — barcha qadam matnlari shu yerdan (Android ilova / HC — avtomatik; veb, iPhone — qo'lda)
    if (!stepCard()) return { auto: false, t: T('smMan') };
    if (!qaOn()) return { auto: true, t: T('smAutoOff') };
    return { auto: true, t: qaS.at ? T('smAutoAt', { h: remHH(Math.floor((new Date(qaS.at).getHours() * 60 + new Date(qaS.at).getMinutes()))) }) : T('smAuto') };
  }
  function stepModeHtml() { var m = stepMode(); return '<small class="sl-smode" id="sMode" data-m="' + (m.auto ? 'auto' : 'man') + '">' + esc(m.t) + '</small>'; }
  function qaInfo() {                               // karta bosilganda: bugungi jami, manba + «Soatdan qadam olish» (holat, ilovalar, tugma, ko'rsatma, skrinshot)
    var x = S.dayOf(st, todayStr()) || { steps: 0 }, ss = qaHcState(); if (ss) stEv('qadam_oyna', 'hc_holat.' + QA_ST[ss]);
    openSheet('qainfo', shHead(T('stepsT')) + '<div class="rz-amt"><span>' + fmt(x.steps || 0) + '</span><small> / ' + fmt(st.stepGoal) + '</small></div><p class="rz-mut sm sl-qasrc">' + esc(qaZero() ? T('qaNone') : qaSrcName()) + '</p>' + '<p class="rz-mut sm" id="qaMode">' + esc(stepMode().t) + '</p><p class="rz-p sm" id="qaCred">' + esc(credNote()) + '</p>' + (!qaS.sensor ? '<p class="rz-p sm">' + esc(T('qaNoSensor')) + '</p>' : '') + '<h3 class="sl-grp">' + esc(T('qaWT')) + '</h3>' + qaWatchBlock(true) + (qaZero() && !qaS.fit && qaS.hc !== 'none' ? '<p class="rz-p sm">' + esc(T('qaFitH')) + '</p><div class="rz-actions"><button type="button" class="rz-btn ghost full" data-act="qafit">' + esc(T('qaFit')) + '</button></div>' : '') + okBtn());
  }
  /* v84/v85 «Soatdan qadam olish»: soat ilovasi Health Connect'ga yozadi, KalkiFit undan o'qiydi (kunlik jami — Health Connect o'zi takrorsiz yig'adi). Faqat Android ilovada. */
  var HC_APPS = { 'com.google.android.apps.fitness': 'Google Fit', 'com.sec.android.app.shealth': 'Samsung Health', 'com.fitbit.FitbitMobile': 'Fitbit', 'com.mi.health': 'Mi Fitness', 'com.huami.watch.hmwatchmanager': 'Zepp', 'com.garmin.android.apps.connectmobile': 'Garmin Connect', 'com.huawei.health': 'Huawei Health', 'com.hihonor.health': 'Honor Health' };
  function hcAppName(pk) { return HC_APPS[pk] || String(pk).replace(/[^\w.\-]/g, ''); }
  function qaNumsHtml() { return qaS.hc === 'ok' && qaS.hcG && (qaS.hcN > 0 || qaS.senN > 0) ? '<p class="rz-mut sm sl-qanum">' + esc(T('qaWNums', { h: fmt(qaS.hcN), s: fmt(qaS.senN) })) + '</p>' : ''; }
  function qaLow() { return qaS.hc === 'ok' && qaS.hcG && qaS.senN >= 1000 && qaS.senN > qaS.hcN * 1.3; }          // telefon sezilarli ko'p sanagan — soat hali sinxronlanmagan yoki ustuvorlik past
  function qaWatchBlock(compact) {                  // holat + yozayotgan ilovalar + sonlar + tugma (+ ko'rsatma; ixcham: faqat HC bo'sh/ruxsatsiz/past holatda) + skrinshot yo'li
    var ss = qaHcState(), h = '', btn = '', key = { none: 'qaWNone', install: 'qaWInst', perm: 'qaWPerm', perm2: 'qaWPerm2', empty: 'qaWEmpty', ok: 'qaWOk' }[ss];
    if (ss === 'install') btn = '<button type="button" class="rz-btn primary" data-act="qahc">' + esc(T('qaWInstBtn')) + '</button>';
    else if (ss === 'perm') btn = '<button type="button" class="rz-btn primary" data-act="qawconn">' + esc(T('qaWBtn')) + '</button>';
    else if (ss === 'perm2') btn = '<button type="button" class="rz-btn primary" data-act="qarecheck">' + esc(T('qaWRecheck')) + '</button><button type="button" class="rz-btn ghost" data-act="qahcset">' + esc(T('qaWOpen')) + '</button>';
    else if (ss === 'empty' || ss === 'ok') btn = '<button type="button" class="rz-btn ghost" data-act="qahcset">' + esc(T('qaWOpen')) + '</button>';
    h += '<p class="rz-p sl-qaw-st" id="qaWSt" data-s="' + ss + '">' + esc(T(key)) + '</p>';
    if (qaS.hc === 'ok' && qaS.hcG && qaS.hcSrc.length) h += '<p class="rz-mut sm">' + esc(T('qaWFrom', { a: qaS.hcSrc.map(hcAppName).join(', ') })) + '</p>';
    h += qaNumsHtml(); if (qaLow()) h += '<p class="rz-p sm sl-qalow">' + esc(T('qaWLow')) + '</p>';
    if (ss === 'perm2') h += '<ol class="sl-rules crd-steps"><li>' + esc(T('qaWM1')) + '</li><li>' + esc(T('qaWM2')) + '</li><li>' + esc(T('qaWM3')) + '</li></ol>';
    if (btn) h += '<div class="rz-actions">' + btn + '</div>';
    if (!compact || ss === 'empty' || qaLow()) h += '<h3 class="sl-grp">' + esc(T('qaWG')) + '</h3><ol class="sl-rules crd-steps"><li>' + esc(T('qaWG1')) + '</li><li>' + esc(T('qaWBr1')) + '</li><li>' + esc(T('qaWBr2')) + '</li><li>' + esc(T('qaWBr3')) + '</li><li>' + esc(T('qaWBr4')) + '</li><li>' + esc(T('qaWG3')) + '</li></ol><p class="rz-mut sm">' + esc(T('qaWBrN')) + '</p><p class="rz-p sm">' + esc(T('qaWPrio')) + '</p>';
    if (ss !== 'ok' || qaLow()) h += '<div class="sl-qashot"><p class="rz-mut sm">' + esc(T('qaWShotH')) + '</p><button type="button" class="rz-btn ghost full" data-act="xqopen">' + ico('img') + ' ' + esc(T('qaWShot')) + '</button></div>';
    return h + qaTexHtml();
  }
  function qaTexHtml() {                            // v86: yig'iladigan «Texnik ma'lumot» — foydalanuvchi skrinshot yuborsa tashxis darhol aniq (shaxsiy ma'lumot yo'q: faqat holatlar va paket nomlari)
    if (!QA) return ''; var x = qaS.tex || {}, row = function (k, v) { return '<p class="rz-mut sm sl-texr"><b>' + esc(T(k)) + ':</b> ' + esc(v) + '</p>'; }, tm = x.t ? new Date(x.t) : null, pad = function (n) { return (n < 10 ? '0' : '') + n; }; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    return '<details class="sl-tex" id="qaTex"><summary>' + esc(T('qaTexT')) + '</summary>' + row('qaTexAnd', x.api ? 'SDK ' + x.api : '-') + row('qaTexSdk', (qaS.hc || '-') + (x.sdk ? ' (' + x.sdk + ')' : '')) + row('qaTexGr', qaS.hcG ? T('qaTexYes') : T('qaTexNo')) + row('qaTexList', x.ber && x.ber.length ? x.ber.join(', ') : T('qaTexNone')) + row('qaTexWay', (x.yol || '-') + (x.xato ? ' · ' + x.xato : '')) + row('qaTexSrc', qaS.hcSrc.length ? qaS.hcSrc.join(', ') : T('qaTexNone')) + row('qaTexNums', 'HC ' + fmt(qaS.hcN) + ' · ' + T('qaTexPhone') + ' ' + fmt(qaS.senN)) + row('qaTexTime', tm ? pad(tm.getHours()) + ':' + pad(tm.getMinutes()) + ':' + pad(tm.getSeconds()) : '-') + '</details>';
  }
  function qaWatchRowHtml() {                         // Profil: faqat ilovada (QA bor); vebda yo'q
    if (!QA || !qaS.loaded) return '';
    return '<div class="sl-remc sl-qarow sl-qaw"><button type="button" class="sl-remr" id="qaWRow" data-act="qawatch" aria-label="' + esc(T('qaWT')) + '"><span class="sl-remm"><span class="ic" aria-hidden="true">' + ico('steps') + '</span><span class="t"><b>' + esc(T('qaWT')) + '</b><small>' + esc(T('qaWRow')) + '</small></span></span>' + ico('chev', 'r') + '</button></div>';
  }
  function qaWatchOpen() {
    if (!QA) return;
    qaStatusLoad().then(function () { var ss = qaHcState(); if (ss) stEv('qadam_oyna', 'hc_holat.' + QA_ST[ss]); openSheet('qawatch', shHead(T('qaWT')) + qaWatchBlock(false) + okBtn()); });
  }
  function qaRowHtml() {                            // Profil: «Qadamni avtomatik sanash» — Eslatmalar kartasidagi kabi switch + bitta qisqa izoh (faqat Android ilova)
    if (!QA || !qaS.avail) return ''; var on = qaOn();
    return '<div class="sl-remc sl-qarow"><div class="sl-remr" id="qaRow"><div class="sl-remm"><span class="ic" aria-hidden="true">' + ico('steps') + '</span><span class="t"><b>' + esc(T('qaRow')) + '</b><small>' + esc(T(on && qaS.src === 'hc' ? 'qaRowHc' : 'qaRowS')) + '</small></span></div>' + swHtml(on, 'qatog', T('qaRow'), false, ' data-v="' + (on ? '0' : '1') + '"') + '</div></div>';
  }
  function qaView() { return !kit.sheetKind() && st.setup && (view === 'today' || view === 'history' || view === 'profile'); }
  function qaRefresh() {
    if (!QA) return;
    QA.status().then(function (r) {
      var key = function () { return [qaOn(), qaS.loaded, qaS.avail, qaS.src, qaS.hc, qaS.hcToday > 0, qaS.sensor, qaS.sensorG, qaS.fit].join('|'); }, was = key();
      qaS.loaded = true; qaS.avail = !!(r && r.available); qaS.granted = !!(r && r.granted); qaS.src = (r && r.source) || ''; qaS.hc = (r && r.hc) || ''; qaS.hcToday = +(r && r.hcToday) || 0; qaS.sensor = !!(r && r.sensor); qaS.sensorG = !!(r && r.sensorGranted); qaS.fit = !!(r && r.fit); qaS.hcG = !!(r && r.hcGranted); qaS.hcSrc = (r && Array.isArray(r.hcManbalar) ? r.hcManbalar : []).filter(function (x) { return typeof x === 'string'; }).slice(0, 8); qaTexSet(r);
      if (qaFlow === 'hc' && qaS.hc === 'ok') { qaFlow = 'hc2'; if (kit.sheetKind() === 'qaask') qaAsk(); setTimeout(function () { if (document.visibilityState === 'visible') qaGo(); }, 500); }          // Play Market'dan qaytdi — jarayon o'zi davom etadi (ruxsat oynasi)
      if (qaS.avail && prefs().qa != null) QA.enable(qaOn());
      if (qaLost() && !prefs().qaLost) { prefs().qaLost = todayStr(); save(); stEv('qadam_ruxsat', 'yoq'); }          // bir qurilmada bir «yo'qolish» — bir marta (admin: nechta qurilmada ruxsat yo'qolgan)
      else if (qaOn() && prefs().qaLost) qaRegained(false);          // ruxsat tizim sozlamasidan qaytarildi
      if (qaOn()) qaSync(); if (was !== key() && qaView()) render();
    });
  }
  function devSync() {                               // v62: soat sarfi (Health Connect, 1.0.7) — oxirgi 7 kun; S.dayPlan kun oxirida solishtiradi
    if (!QA || !QA.energiya || prefs().hcE !== 'on' || !st.setup) return Promise.resolve();
    return QA.energiya(7).then(function (list) {
      var t = todayStr(), ch = false; (list || []).forEach(function (k) { if (!k || typeof k.sana !== 'string' || !Dt.parse(k.sana) || k.sana > t) return; var x = S.dayOf(st, k.sana), old = JSON.stringify(x && x.dev || null); S.setDev(st, k.sana, k); var nx = S.dayOf(st, k.sana); if (JSON.stringify(nx && nx.dev || null) !== old) ch = true; });
      if (ch) { save(); if (view === 'today' && !kit.sheetKind()) render(); }
    });
  }
  function hcEon() {
    if (!QA || !QA.eUlash) return; QA.eUlash().then(function (r) {
      if (r && r.old) return toast(T('hcEold')); if (!(r && r.granted)) return toast(T('hcEno'));
      prefs().hcE = 'on'; save(); stEv('soat_ulandi'); toast(T('hcEok'), null, true); devSync().then(function () { if (kit.sheetKind() === 'xkcal') openKcalHow(); });
    });
  }
  function qaSync(nDays) {
    devSync();
    if (!qaOn()) return;
    QA.days(nDays || 7).then(function (list) {
      if (!qaOn() || !st.setup) return; qaS.at = Date.now(); var ch = false, t = todayStr(); if (list.source != null && list.source !== qaS.src) { qaS.src = list.source; ch = true; } if (list.hcToday != null) qaS.hcToday = +list.hcToday || 0; if (list.hcQadam != null) qaS.hcN = +list.hcQadam || 0; if (list.sensorQadam != null) qaS.senN = +list.sensorQadam || 0;
      list.forEach(function (k) { if (k && typeof k.sana === 'string' && Dt.parse(k.sana) && k.sana <= t && (k.qadam > 0 || st.days[k.sana])) ch = S.setAutoSteps(st, k.sana, k.qadam) || ch; });
      if (!ch) return;
      save(); if (qaView() && view !== 'profile') { render(); afterWater(); }
    });
  }
  /* v83: ruxsat qaytdi — Health Connect'dan o'tkazib yuborilgan kunlar (30 kun) qayta o'qiladi; sensor bo'shlig'i apparat hisoblagichi bilan (uzluksiz bo'lsa) to'ladi */
  function qaRegained(enable) {
    delete prefs().qaLost; delete prefs().qaBlk; prefs().qa = 'on'; save(); stEv('qadam_ruxsat', 'qaytdi');
    var go = function () { qaSync(30); }; if (enable !== false && QA) QA.enable(true).then(go, go); else go();
  }
  function qaFix() {                                  // «Ruxsatni qayta berish»: tizim oynasi; chiqmasa («boshqa so'ramaslik») — sozlamaga yo'riqnoma
    if (!QA) return; var t0 = Date.now();
    (QA.ulash || QA.perm)().then(function (r) {
      qaS.granted = !!(r && r.granted); if (r && r.source != null) qaS.src = r.source; if (r && r.hc) qaS.hc = r.hc; if (r && r.sensor != null) { qaS.sensor = !!r.sensor; qaS.sensorG = !!r.sensorGranted; }
      if (qaS.granted) { qaRegained(true); toast(T('qaOnT'), null, true); render(); return; }
      if (Date.now() - t0 < 900 || prefs().qaBlk) { prefs().qaBlk = 1; save(); qaSetSheet(); } else toast(T('qaDenied'));
      render();
    });
  }
  function qaSetSheet() {
    openSheet('qaset', shHead(T('qaSetT')) + '<p class="rz-p">' + esc(T('qaSetD')) + '</p><ol class="sl-rules crd-steps"><li>' + esc(T('qaSet1')) + '</li><li>' + esc(T('qaSet2')) + '</li><li>' + esc(T('qaSet3')) + '</li></ol><p class="rz-p sm">' + esc(T('qaSetHc')) + '</p><div class="rz-actions"><button type="button" class="rz-btn primary" data-act="qaset">' + esc(T('qaSetBtn')) + '</button></div>');
  }
  function qaOpenSettings() { stEv('qadam_ruxsat', 'sozlamaga_otdi'); (QA && QA.sozlama ? QA.sozlama() : Promise.resolve(false)).then(function (ok) { if (!ok) toast(T('qaSetHint')); }); }
  function qaBoot() {
    if (!qaDetect()) return; qaBooted = true;
    qaRefresh();
    setInterval(function () { if (document.visibilityState === 'visible') qaSync(); }, 60000);          // ekran ochiq bo'lsa — har daqiqada
    var liveT = 0; if (QA.onLive) QA.onLive(function (e) { var x = S.dayOf(st, todayStr()); if (!qaOn() || !(e.sensor > ((x && x.sa) || 0))) return; var now = Date.now(); if (now - liveT < 4000) return; liveT = now; qaSync(); });      // sensor jonli: yurgan sari son o'sadi
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') qaRefresh(); });
    if (QA.onHolat) QA.onHolat(function () { qaRefresh(); var k = kit.sheetKind(); if (k === 'qainfo' || k === 'qawatch') qaStatusLoad().then(function () { if (kit.sheetKind() === k) (k === 'qainfo' ? qaInfo : qaWatchOpen)(); }); });          // v86: ilova oldinga qaytdi (Health Connect ruxsat sahifasidan ham) — holat va ochiq oyna qayta o'qiladi
  }
  function qaAsk() {
    if (sman()) { openStepIn(null, 'ulash'); return; }          // v98: qo'lda rejim — Health Connect so'rovi yo'q                                // «Qadamlarni ulash»: BITTA tugma, har qadamda bitta jumla (1/2 o'rnatish → Play Market → qaytganda o'zi 2/2 ruxsat oynasi)
    var inst = qaS.hc === 'install', h = shHead(T('qaConnT')) + '<p class="rz-p">' + esc(T('qaH')) + '</p>'; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    if (inst) h += '<p class="rz-p sl-qastep">' + esc(T('qaConn1')) + '</p><div class="rz-actions"><button type="button" class="rz-btn primary" data-act="qahc">' + esc(T('qaHcInst')) + '</button></div>' + (qaS.sensor ? '<p class="sl-qafix"><button type="button" class="sl-txtbtn" data-act="qayes">' + esc(T('qaSkipHc')) + '</button></p>' : '');
    else h += '<p class="rz-p sl-qastep">' + esc(T(qaFlow === 'hc2' ? 'qaConn2' : 'qaConnOne')) + '</p><div class="rz-actions"><button type="button" class="rz-btn primary" data-act="qayes">' + esc(T('qaYes')) + '</button><button type="button" class="rz-btn ghost" data-act="qalater">' + esc(T('qaLater')) + '</button></div>';
    if (prefs().qa === 'off' && !qaS.granted) h += '<p class="rz-p sm sl-qahint">' + esc(T('qaSetHint')) + '</p>'; /* rad etilgan: sozlamalarga qo'lda yo'l (APK'da «sozlamani ochish» yo'q) */
    openSheet('qaask', h);
  }
  function qaGo() { qaFlow = ''; qaAllow(kit.sheetKind() === 'qaask'); }
  function qaAllow(fromAsk, reopen) {
    (QA.ulash || QA.perm)().then(function (r) {
      qaS.granted = !!(r && r.granted); if (r && r.source != null) qaS.src = r.source; if (r && r.hc) qaS.hc = r.hc; if (r && r.sensor != null) { qaS.sensor = !!r.sensor; qaS.sensorG = !!r.sensorGranted; } prefs().qa = qaS.granted ? 'on' : 'off'; save();
      if (r && r.hcGranted != null) { qaS.hcG = !!r.hcGranted; qaTexSet(r); }          // v86: ruxsat oynasidan qaytgach Health Connect holati natijadan olinadi (avval faqat «granted» yangilanardi)
      if (r && r.hcSoralgan && !qaS.hcG && qaS.hc === 'ok') qaS.hcTried = true;          // v86: so'rov o'tdi, lekin Health Connect hali «berilmagan» deydi — endi qayta-qayta ochmaymiz (aylana himoyasi)
      if (fromAsk) kit.closeSheet();
      if (qaS.granted) { stEv('qadam_ulandi', qaS.src === 'hc' ? 'hc' : 'sensor'); QA.enable(true).then(function () { qaSync(); }); toast(T('qaOnT'), null, true); } else toast(T('qaDenied'));
      render(); if (reopen) qaStatusLoad().then(function () { if (!kit.sheetKind()) qaInfo(); });
    });
  }
  function qaRecheck() {                            // v86: «Holatni qayta tekshirish» — ruxsat oynasini ochmaydi, faqat holatni qayta o'qiydi
    qaStatusLoad().then(function () {
      if (qaS.hcG) { qaS.hcTried = false; if (!qaOn()) { prefs().qa = 'on'; save(); if (QA.enable) QA.enable(true).then(function () { qaSync(); }); } else qaSync(); toast(T('qaWRecOk'), null, true); } else { qaS.hcTried = true; toast(T('qaWRecNo')); }
      if (kit.sheetKind() === 'qainfo') qaInfo(); else if (kit.sheetKind() === 'qawatch') qaWatchOpen(); render();
    });
  }
  function qaToggle(on) {
    if (!QA) return;
    if (on) { if (qaS.hc === 'install' && !qaS.sensor) qaAsk(); else qaAllow(false); return; }
    prefs().qa = 'off'; save(); QA.enable(false); render();
  }
  function stepsOpen() { if (sman() || !qaDetect()) { openStepIn(null, 'karta'); return; } if (qaS.avail && !qaOn()) { qaAsk(); return; } qaStatusLoad().then(qaInfo); }          // qadam faqat avtomatik: ulanmagan — ulash oynasi, ulangan (yoki sensor/Health Connect yo'q) — bugungi jami va manba
  var sp = null;
  function openGoal() {                              // kunlik qadam maqsadi (qadamning o'zi qo'lda kiritilmaydi)
    sp = { val: '' };
    openSheet('steps', shHead(T('stGoalSet')) + '<div class="rz-amt" id="spAmt"><span id="spNum">0</span></div><p class="rz-mut sm" id="spHint">' + esc(fmt(st.stepGoal)) + '</p>' + kit.padHtml('int000') + '<div class="rz-actions"><button type="button" class="rz-btn primary" id="spSave" data-act="spsave" disabled>' + esc(T('save')) + '</button></div>');
  }
  function spUpdate() { $('#spNum').textContent = sp.val ? fmt(+sp.val) : '0'; $('#spSave').disabled = !sp.val; }
  function afterWater() { /* qadam/suv/ovqat saqlangach sokin bayram tekshiruvi */ var t = todayStr(), x = S.dayOf(st, t); if (!x) return; var p = prefs(); if (!p.cel || p.cel.d !== t) p.cel = { d: t }; var pl = planNow();
    if (wInfo(t).glasses >= pl.water.glasses && !p.cel.w) { p.cel.w = 1; save(); celebrate('wCard', T('wDone')); }
    if (x.steps >= st.stepGoal && !p.cel.s) { p.cel.s = 1; save(); celebrate('kcalBtn', T('sGoalDone')); } }
  function celebrate(id, msg) { setTimeout(function () { var el = document.getElementById(id) && $('#' + id); if (el) { el.classList.remove('glow'); void el.offsetWidth; el.classList.add('glow'); } toast(msg, null, true); vib(25); }, 350); }
  function spSave() { st.stepGoal = Math.max(1000, Math.min(100000, +sp.val)); kit.closeSheet(); commit(); vib(); toast(T('saved'), null, true); }

  /* ---------- vazn ---------- */
  var wf = null;
  function openWeight() {
    wf = { val: dec(S.currentWeight(st), 1) };
    openSheet('weight', shHead(T('wtT')) + '<div class="rz-amt" id="wfAmt"><span id="wfNum">' + esc(wf.val) + '</span><small> ' + KG() + '</small></div>' + kit.padHtml('dec') + kit.dpHtml('wfDate', T('wDay'), todayStr(), 'past', null, todayStr()) + '<div class="rz-actions"><button type="button" class="rz-btn primary" data-act="wfsave">' + esc(T('save')) + '</button></div>');
    wf.val = '';
  }
  function wfSave() {
    var kg = num(wf.val.replace(',', '.')), d = kit.dpGet('wfDate') || todayStr(); if (!S.addWeight(st, d, kg)) { flashEl($('#wfAmt')); return; }
    st.profile.weight = S.currentWeight(st); kit.closeSheet(); commit(); vib(); toast(T('saved'), null, true); jokeAfter('weight', { kg: kg });
  }

  /* ---------- profil tahriri ---------- */
  var pe = null;
  function openProfile() {
    var p = st.profile; pe = { sex: p.sex, preg: p.preg, emiz: !!p.emiz, act: p.act, goal: p.goal, job: p.job || null };
    openSheet('prof', profHtml(p));
  }
  function peSlider(id, f, v) {                          // Profil tahriri ham slayder: chegaralar mavjud qiymatni o'z ichiga oladi (eski qiymat o'zgarib ketmasin)
    var lm = OBLIM[f], x = num(v) || obDef(pe.sex)[f], mn = Math.min(lm.min, Math.floor(x)), mx = Math.max(lm.max, Math.ceil(x)), unit = { age: lang === 'ru' ? 'лет' : 'yosh', height: lang === 'ru' ? 'см' : 'sm', weight: lang === 'ru' ? 'кг' : 'kg' }[f], lb = { age: 'pfAge', height: 'pfH', weight: 'pfW' }[f];
    return '<div class="rz-fl">' + esc(T(lb)) + '</div><div class="sl-pe-sld">' + SL.html({ id: id, min: mn, max: mx, step: lm.step, value: x, unit: unit, label: T(lb), minus: T('sldMinus'), plus: T('sldPlus'), edit: T('sldEdit') }) + '</div>';
  }
  function profHtml(p) {
    var lock = S.restrictions({ age: num(p.age), sex: pe.sex, preg: pe.preg, emiz: pe.emiz, weight: num(p.weight), height: num(p.height) }).keepOnly, rjOn = !!(MQ && MQ.rjNow()); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    return shHead(T('meEdit')) + '<div class="rz-fl">' + esc(T('pfSex')) + '</div>' + segHtml(T('pfSex'), [{ attrs: 'data-act="pesex" data-v="m"', on: pe.sex === 'm', text: T('male') }, { attrs: 'data-act="pesex" data-v="f"', on: pe.sex === 'f', text: T('female') }]) + '' +
      (pe.sex === 'f' ? '<label class="rz-chk"><input type="checkbox" id="peP"' + (pe.preg ? ' checked' : '') + '><span>' + esc(T('preg')) + '</span></label><label class="rz-chk"><input type="checkbox" id="peE"' + (pe.emiz ? ' checked' : '') + '><span>' + esc(T('rj_emiz')) + '</span></label>' : '') +
      peSlider('peA', 'age', p.age) + peSlider('peH', 'height', p.height) + peSlider('peW', 'weight', p.weight) + (rjOn ? '' : numFld('peG', T('meGoalW'), p.goalWeight ? dec(p.goalWeight, 1) : '', '')) +
      (rjOn ? '<div class="rz-fl">' + esc(T('rj_T')) + '</div><button type="button" class="rz-card rj-prow ta-tap" data-act="rjsetopen" data-src="profil"><span><b>' + esc(MQ.profRow()) + '</b><small>' + esc(T('rj_actInPlan')) + '</small></span>' + ico('chev', 'r') + '</button>' :
      '<div class="rz-fl">' + esc(T('pfAct')) + '</div><div class="rz-chips">' + [1, 2, 3, 4, 5].map(function (a) { return '<button type="button" class="rz-chip' + (pe.act === a ? ' on' : '') + '" data-act="peact" data-v="' + a + '">' + esc(T('a' + a)) + '</button>'; }).join('') + '</div>' +
      '<div class="rz-fl">' + esc(T('pfGoal')) + '</div><div class="rz-chips">' + ['keep', 'slow', 'lose', 'gain'].map(function (g) { var off = lock && g !== 'keep'; return '<button type="button" class="rz-chip' + (pe.goal === g ? ' on' : '') + (off ? ' off' : '') + '" data-act="pegoal" data-v="' + g + '"' + (off ? ' aria-disabled="true"' : '') + '>' + esc(T('g' + g)) + '</button>'; }).join('') + '</div>' + (lock ? '<p class="rz-p warn">' + esc(T('gLocked')) + '</p>' : '') +
      (MQ && !lock ? '<button type="button" class="rz-btn ghost sm rj-pset" data-act="rjsetopen" data-src="profil">' + esc(T('rj_profSet')) + '</button>' : '')) +
      (jobUi() ? '<div class="rz-fl">' + esc(T('jobRow')) + '</div><div class="rz-chips">' + JOBS.map(function (j) { return '<button type="button" class="rz-chip' + (pe.job === j ? ' on' : '') + '" data-act="pejob" data-v="' + j + '">' + esc(T('job_' + j)) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="rz-actions"><button type="button" class="rz-btn primary" data-act="pesave">' + esc(T('save')) + '</button></div>';
  }
  function peRead() { var p = {}; var e = $('#peA'); if (!e) return null; p.age = num($('#peA').value); p.height = num($('#peH').value); p.weight = num($('#peW').value); p.goalWeight = $('#peG') ? num($('#peG').value) || null : (st.profile.goalWeight || null); if ($('#peP')) pe.preg = $('#peP').checked; if ($('#peE')) pe.emiz = $('#peE').checked; return p; }
  function peRepaint() { var cur = peRead() || {}; var p = Object.assign({}, st.profile, cur); var sh = $('#rzSheet'); var keep = sh.scrollTop; setSheet(profHtml(p)); sh.scrollTop = keep; }
  function peSave() {
    var r = peRead(), rjOn = !!(MQ && MQ.rjNow()), np = { sex: pe.sex, preg: pe.sex === 'f' && pe.preg, age: r.age, height: r.height, weight: r.weight, act: pe.act, goal: rjOn ? st.profile.goal : pe.goal, goalWeight: r.goalWeight }; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    if (pe.sex === 'f' && pe.emiz) np.emiz = true; if (rjOn) np.reja = st.profile.reja;          // v117: emizish va «Aniq maqsad» rejasi tahrirda o'chib ketmasin
    if (st.profile.tartib) np.tartib = st.profile.tartib; if (st.profile.protG) np.protG = st.profile.protG; if (pe.job || st.profile.job) np.job = pe.job || st.profile.job; if (st.profile.corr) np.corr = st.profile.corr; if (st.profile.mq) np.mq = st.profile.mq;          // v50/v51: tahrirlashda «Kun tartibi» va qo'lda oqsil maqsadi o'chib ketmasin
    var er = S.validate(np); if (er.age) return flashEl($('#peA')); if (er.height) return flashEl($('#peH')); if (er.weight) return flashEl($('#peW'));
    st.profile = np; var d = todayStr(); if (st.weights.length === 0 || Math.abs(S.currentWeight(st) - np.weight) > 0.04) S.addWeight(st, d, np.weight);
    kit.closeSheet(); heroPrev = null; commit(); vib(); toast(T('pfSaved', { x: fmt(planNow().target) }), null, true);
  }

  /* ---------- ulashish kartasi (canvas → rasm) ---------- */
  function shareStats() {
    var t = todayStr(), from = Dt.addDays(t, -29), days = 0, steps = 0;
    Object.keys(st.days).forEach(function (d) { if (d >= from && d <= t) { var x = st.days[d]; if (x.food.length || x.steps > 0 || x.water > 0) days++; steps += x.steps || 0; } });
    var ws = st.weights.filter(function (w) { return w.d >= from && w.d <= t; }), dw = ws.length > 1 ? Math.round((ws[ws.length - 1].kg - ws[0].kg) * 10) / 10 : null;
    return { days: days, steps: steps, km: Math.round(S.distanceKm(steps, num(st.profile.height)) * 10) / 10, dw: dw };
  }
  function drawShare(sel) {
    var cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; var c = cv.getContext('2d'), s = shareStats(), F = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
    var g = c.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, '#0E3B2E'); g.addColorStop(1, '#1E7A4A'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1350);
    c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.arc(920, 160, 320, 0, 7); c.fill(); c.beginPath(); c.arc(120, 1240, 260, 0, 7); c.fill();
    c.fillStyle = '#FFB38F'; c.font = '800 54px ' + F; c.fillText('KalkiFit', 90, 150); c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '600 38px ' + F; c.fillText(T('shWin'), 90, 210);
    c.fillStyle = '#fff'; c.font = '800 68px ' + F; c.fillText(T('shTitle'), 90, 330);
    var rows = []; if (sel.days) rows.push([String(s.days), T('shDaysV')]); if (sel.steps) rows.push([fmt(s.steps), T('shStepsV')]); if (sel.km) rows.push([dec(s.km, 1), T('shKmV')]); if (sel.w && s.dw != null) rows.push([(s.dw > 0 ? '+' : '') + dec(s.dw, 1), T('shWV')]);
    var y = 470; rows.forEach(function (r) { c.fillStyle = '#fff'; c.font = '800 150px ' + F; c.fillText(r[0], 90, y); var w = c.measureText(r[0]).width; c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '600 46px ' + F; c.fillText(r[1], 90 + w + 28, y); y += 210; });
    if (!rows.length) { c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '600 44px ' + F; c.fillText(T('shNone'), 90, 480); }
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '700 40px ' + F; c.fillText('kalki.uz/kalkifit', 90, 1260);
    return cv;
  }
  var shSel = { days: true, steps: true, km: true, w: false };
  function openShare() {
    var s = shareStats(), chk = function (k, key, extra) { return '<label class="rz-chk"><input type="checkbox" data-sh="' + key + '"' + (shSel[key] ? ' checked' : '') + (extra ? ' disabled' : '') + '><span>' + esc(T(k)) + '</span></label>'; };
    openSheet('share', shHead(T('shT')) + '<p class="rz-p sm">' + esc(T('shH')) + '</p>' + chk('shDays', 'days') + chk('shSteps', 'steps') + chk('shKm', 'km') + chk('shWeight', 'w', s.dw == null) + '<div class="sl-cvw"><canvas id="shCv" width="1080" height="1350" role="img" aria-label="' + esc(T('shT')) + '"></canvas></div><div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="shdl">' + esc(T('shDl')) + '</button><button type="button" class="rz-btn primary" data-act="shgo">' + ico('share') + ' ' + esc(T('shGo')) + '</button></div>');
    shPaint();
  }
  function shPaint() { var cv = $('#shCv'); if (!cv) return; var src = drawShare(shSel); cv.getContext('2d').drawImage(src, 0, 0); }
  function shBlob(cb) { drawShare(shSel).toBlob(cb, 'image/png'); }
  function shGo(dl) {
    shBlob(function (b) {
      if (!b) return; var f; try { f = new File([b], 'kalkifit.png', { type: 'image/png' }); } catch (e) { f = null; }
      if (!dl && f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: 'KalkiFit' }).catch(function () {}); return; }
      var a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = 'kalkifit.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 500);
    });
  }

  /* ---------- ovozli kiritish (assets/kalkifit-ovoz.js): ovoz → matn (qurilmada) → odatiy matn oqimi (bazadan kkal; topilmagani — BITTA AI so'rov, umumiy limit) ---------- */
  var VO = null, vs = null, ovSrv = false;            // ovSrv — serverda OPENAI kaliti bor (GET /api/ovoz); yo'q bo'lsa iOS'da 🎤 ko'rinmaydi
  function micCan() {                               // ro'yxatda ko'rsatish: hozir ishlaydi YOKI server yo'li (iPhone veb) javobi hali kelmagan, lekin brauzer yozib ola oladi
    if (micOk()) return true; if (ovDone || !window.KalkiOvoz) return false; var n = navigator; return !!(window.MediaRecorder && n.mediaDevices && n.mediaDevices.getUserMedia);
  }
  function micOk() { if (!VO && window.KalkiOvoz) VO = KalkiOvoz.create({ lang: function () { return lang; }, server: function () { return ovSrv; }, post: ovPost }); return !!(VO && VO.ok()); }
  var ovAsked = false;
  var ovDone = false, ovW = [];                       // ovDone — /api/ovoz javobi keldi (yoki so'ralmaydi); ovW — javobni kutayotganlar
  function ovFlush() { ovDone = true; var w = ovW; ovW = []; w.forEach(function (f) { try { f(); } catch (e) {} }); }
  function ovBoot(cb) { if (cb) { if (ovDone) { cb(); return; } ovW.push(cb); } if (ovAsked) return; if (navigator.onLine === false || (KD && KD.on)) { ovFlush(); return; } ovAsked = true; try { loadJson('/api/ovoz?mijoz_id=' + encodeURIComponent(cid()), function (j) { ovqSet(j); var was = ovSrv; ovSrv = !!(j && j.yoqilgan); ovFlush(); if (was !== ovSrv && kit.sheetKind() === 'add' && fd && fd.mode === 'search' && document.activeElement !== $('#fdQ')) { setSheet(searchHtml()); refreshRes(); } }, function () { ovSrv = false; ovFlush(); }); } catch (e) { ovFlush(); } }
  function ovPost(blob, mime, til, signal) {          // server yo'li: audio → /api/ovoz → { text, tok } (tok — shu ovozning AI hisobi; keyingi taom ajratish qayta sanalmaydi)
    var u = '/api/ovoz?til=' + encodeURIComponent(til) + '&mijoz_id=' + encodeURIComponent(cid()) + (vs && vs.t0 ? '&dav=' + Math.min(31000, Date.now() - vs.t0) : '');          // dav — yozuv davomiyligi (ms): server ≤ 30 s ni tekshiradi
    return fetch(u, { method: 'POST', headers: { 'Content-Type': mime }, body: blob, signal: signal }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
      ovqSet(j); if (r.status === 429) { stEv('ai_sorov', 'ovoz.limit'); return { err: 'limit', n: j.limit }; } if (!r.ok) { stEv('ai_sorov', 'ovoz.xato'); return { err: r.status === 503 ? 'yoq' : 'xato' }; } stEv('ai_sorov', 'ovoz.ok'); return { text: j.matn || '', tok: j.tok || '' }; }); });
  }
  function voiceHtml() {
    var h = shHead(T('vT'));
    if (vs.err) return h + '<p class="rz-p warn" id="vErr">' + esc(vs.err === 'limit' ? T('ovLimit') : T('vErr_' + vs.err)) + '</p><div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="vtext">' + esc(T('vText')) + '</button>' + (vs.err === 'yoq' || vs.err === 'limit' ? '' : '<button type="button" class="rz-btn primary" data-act="fmic">' + ico('mic') + ' ' + esc(T('vAgain')) + '</button>') + '</div><p class="rz-priv">' + esc(T('vPriv')) + '</p>';
    var srv = vs.kind === 'server';
    var mic = srv && !vs.busy ? '<button type="button" class="sl-vmic" data-act="vdone" aria-label="' + esc(T('vDone')) + '">' + ico('mic') + '</button>' : '<span class="sl-vmic" aria-hidden="true">' + ico('mic') + '</span>';          // yozuv: mikrofonni qayta bosish = «Tayyor»
    var wave = srv && !vs.busy ? '<div class="sl-vwave" id="vWave" aria-hidden="true">' + new Array(25).join('<i></i>') + '</div><p class="sl-vtime" id="vTime" aria-live="off">' + vTimeTxt() + '</p>' : '';
    return h + '<div class="sl-vo' + (vs.on ? ' on' : '') + '" id="vBox">' + mic + wave + '<p class="sl-vpart" id="vPart" aria-live="polite">' + esc(vs.busy ? T('vBusy') : (vs.part || T(srv ? 'vRec' : 'vListen'))) + '</p></div><div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="vstop" id="vStop">' + esc(T('vStop')) + '</button>' + (srv && !vs.busy ? '<button type="button" class="rz-btn primary" data-act="vdone" id="vDone">' + esc(T('vDone')) + '</button>' : '') + '</div><p class="rz-priv">' + esc(T(srv ? 'vPrivS' : 'vPriv')) + '</p>' + (srv && ovq && !vs.busy ? '<p class="rz-mut sm sl-aileft" id="vLeft">' + esc(T('ovLeft', { q: ovq.qoldi, n: ovq.limit })) + '</p>' : '');
  }
  var vTick = null, VMAX = (window.KalkiOvoz && KalkiOvoz.MAXREC || 30000) / 1000;
  function mmss(n) { n = Math.max(0, Math.floor(n)); return Math.floor(n / 60) + ':' + (n % 60 < 10 ? '0' : '') + (n % 60); }
  function vTimeTxt() { return mmss(vs && vs.t0 ? (Date.now() - vs.t0) / 1000 : 0) + ' / ' + mmss(VMAX); }
  function vLevel(v) { var w = $('#vWave'); if (!w) return; var b = w.children, n = b.length; for (var i = 0; i < n - 1; i++) b[i].style.transform = b[i + 1].style.transform; if (n) b[n - 1].style.transform = 'scaleY(' + Math.max(0.08, Math.min(1, v * 1.6)).toFixed(2) + ')'; }          // to'lqin: o'ngdan yangi ustun, chapga suriladi
  var vHoldT = 0;                                       // 🎤 bosib turish: bosilganda yozuv boshlanadi, ≥ 0,6 s ushlab qo'yib yuborilsa — «Tayyor»; qisqa bosish — yozuv davom etadi (qayta bosish / «Tayyor» bilan tugaydi)
  function vHoldBoot() {
    var down = false;
    document.addEventListener('pointerdown', function (e) { var b = e.target && e.target.closest && e.target.closest('#micBtn'); if (!b || b.disabled || e.button > 0) return; vHoldT = Date.now(); down = true; voiceStart(); }, true);
    document.addEventListener('pointerup', function () { if (!down) return; down = false; if (Date.now() - vHoldT >= 600 && vs && vs.kind === 'server' && vs.t0) voiceFinish(); }, true);
    document.addEventListener('pointercancel', function () { down = false; }, true);
  }
  function voiceCancel() { if (VO) VO.cancel(); clearInterval(vTick); vs = null; }          // «To'xtatish» va ✕: DARHOL to'xtaydi (abort, mikrofon yopiladi) va oyna yopiladi
  function voiceStart() {
    if (!micOk() || navigator.onLine === false) return; used('ovoz'); var date = fd && fd.date || todayStr(), meal = fd && fd.meal;
    var me = vs = { on: true, part: '', err: '', kind: VO.kind() }; if (me.kind === 'server' && ovq && ovq.qoldi <= 0) { me.on = false; me.err = 'limit'; if (kit.sheetKind() !== 'add') openAdd({}); fd.mode = 'voice'; setSheet(voiceHtml()); return; }          // ovoz limiti tugagan — yozmasdan aniq xabar
    if (kit.sheetKind() !== 'add') openAdd({}); fd.date = date; if (meal) fd.meal = meal; fd.mode = 'voice'; setSheet(voiceHtml());
    var live = function () { return vs === me && fd && fd.mode === 'voice' && kit.sheetKind() === 'add'; };
    clearInterval(vTick);
    VO.start({ onPart: function (t) { if (!live()) return; me.part = t; var e = $('#vPart'); if (e) e.textContent = t; },
      onRec: function () { if (!live()) return; me.t0 = Date.now(); vTick = setInterval(function () { var e = $('#vTime'); if (!live() || !e) { clearInterval(vTick); return; } e.textContent = vTimeTxt(); }, 250); },
      onLevel: function (v) { if (live() && !me.busy) vLevel(v); },
      onText: function (t, tok) { if (!live()) return; me.on = false; voiceDone(t, tok); },
      onErr: function (c, n) { if (!live()) return; me.on = false; me.err = c; me.n = n; setSheet(voiceHtml()); } });
  }
  function voiceFinish() { if (!vs || !VO || vs.busy || vs.err) return; clearInterval(vTick); vs.busy = true; setSheet(voiceHtml()); VO.finish(); }
  function voiceDone(t, tok) {                         // matn → odatiy «Matn bilan qo'shish» oqimi: ro'yxat (tahrirlash/o'chirish) → «Hammasini qo'shish»; topilmagani bo'lsa — avtomatik BITTA AI so'rov (server yo'lida tok bilan — qayta sanalmaydi)
    vs = null; openText(null, true); fd.usul = 'ovoz'; fd.ovTok = tok || ''; fd.txt = t; setSheet(textHtml()); txGo();
    setTimeout(function () { if (fd && fd.usul === 'ovoz' && fd.missing && fd.missing.length && navigator.onLine !== false) txAi(); }, 80);
  }

  /* ---------- haftalik xulosa (qurilmada hisoblanadi) — assets/kalkifit-hafta.js ---------- */
  var HW_ID = 7002;
  function hwDue() {                                   // «Haftangiz» vaqti (yakshanba 19:00 – dushanba); o'sha haftada birorta ovqat yozilmagan bo'lsa (yangi foydalanuvchi) — xulosa yo'q
    var H = window.KalkiHafta, e = H && st && st.setup ? H.dueEnd(S, todayStr(), new Date().getHours()) : null; if (!e) return null;
    var nd = 0; for (var i = 0; i < 7; i++) { var x = S.dayOf(st, Dt.addDays(e, -i)); if (x && x.food && x.food.length) nd++; } return nd >= HK_MIN ? e : null;          // v68: kamida 3 kun yozuv bo'lsa
  }
  function hwOn() { return prefs().hafta !== false; }
  function hwDay(d) { var wd = (WDN[lang === 'ru' ? 'ru' : 'uz'] || WDN.uz)[S.weekdayIdx(d)]; return wd + ', ' + kit.dLabel(d); }
  var HK = null, HK_PUSHED = false;
  /* v76: «Haftangiz» — Wrapped uslubidagi hikoya. Hisob QURILMADA (assets/kalkifit-hafta.js model), serverga shaxsiy ma'lumot ketmaydi. Qatlam — assets/kalkifit-hikoya.js (bitta opaq qatlam). */
  function hwPf() { var p = prefs(); if (!p.hw || typeof p.hw !== 'object') p.hw = { b: {}, g: null }; if (!p.hw.b) p.hw.b = {}; return p.hw; }
  function hkKcalUnit(id, unit) {                      // bitta standart birlik kkal'i (bazadan) va qisqa nom: «osh», «somsa»
    var o = {}; if (!prepFood(o, id, null, null) || !o.food || !(o.food.u || []).some(function (u) { return u[0] === unit; })) return null; o.unit = unit; o.qty = 1; o.aq = false; o.amb = false;
    var pt = pwCalc(o); return pt && pt.kcal > 0 ? { kcal: pt.kcal, name: nameOf(o.fam || o.food).replace(/\s*\(.*\)\s*$/, '').toLowerCase() } : null;
  }
  function hkCtx(end) {
    var hw = hwPf(), g = hw.g && hw.g.end === Dt.addDays(end, -7) ? hw.g : null;
    return { today: todayStr(), goal: g, badgesSeen: hw.b,
      foodName: function (fid) { var f = foodById(fid), b = f && f.al ? (foodById(f.al.f) || f) : f; return b ? nameOf(b).replace(/\s*\(.*\)\s*$/, '') : fid; },
      foodImg: function (fid) { var fl = imgFile(fid, null); return fl ? '/assets/ovqat/' + fl + '-256.webp' : ''; }, kcalUnit: hkKcalUnit }; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  }
  function hkOpts(end, m) {
    var dow = lang === 'ru' ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] : ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], reached = {}, plato = plHk(), jl = G && G.cardLine && prefs().jokes !== false ? G.cardLine(jokeCtx(false), 'hafta_xulosa', 'w') : null, joke = jl ? jl.text : null;
    if (joke && m.logged < 5) joke = null;          // v124: kam yozilgan haftada hazil yo'q (hafta hazillari neytral: holatga bog'liq gap yo'q — «7 kun — 7 sahifa», «shirinlik vasvasasi» almashtirildi) if (jl) saveQuiet();
    if (plato) { plPrefs().hk = end; save(); }          // «Nega sekin?» — Haftangiz ichida bir marta
    return { m: m, t: function (k, p) { return T(k, p); }, tr: natTr, city: function (n) { return window.KalkiHafta && KalkiHafta.city ? KalkiHafta.city(n, lang) : n; }, range: kit.dLabel(m.from) + ' – ' + kit.dLabel(end), dow: dow, dayName: function (d) { return (WDN[lang === 'ru' ? 'ru' : 'uz'] || WDN.uz)[S.weekdayIdx(d)]; },
      dark: isDarkNow(), reduce: !!(reduce || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)), joke: joke, plato: plato ? { t: plato.t, b: plato.b } : null,
      onPlato: function () { setTimeout(openPlato, 260); }, onOq: function () { setTimeout(oqSheet, 260); }, onOther: function () { setTimeout(weeksOpen, 120); },
      say: function (k, d) { return MS && MS.say ? (mslMode() !== 'off' ? say(k, d, 'hk' + end) : MS.say(k, d, { lang: lang, mode: 'jiddiy', i: 0 })) : ''; }, fb: fbWeek(end), sw: swLines(end),
      onShare: function (items, mode, say) { hwShare(items, mode, say); }, onSave: function (items, mode, say) { hwSave(items, mode, say); }, /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      onGoal: function (gl) { var hw = hwPf(); hw.g = { id: gl.id, n: gl.n, end: end }; save(); stEv('haftangiz', 'maqsad_qabul'); },
      onSlide: function (kind, idx) {
        if (!reached[idx]) { reached[idx] = 1; stEv('haftangiz', 'slayd.' + (idx + 1)); } if (kind === 'final' && !reached.fin) { reached.fin = 1; stEv('haftangiz', 'tugatildi'); }
        if (kind === 'badges') { var hw = hwPf(); m.badges.forEach(function (b) { if (!hw.b[b.id]) hw.b[b.id] = end; }); save(); }          // yangi nishon — konfetti BIR marta
      },
      onClose: function (fromBack) { HK = null; if (HK_PUSHED && !fromBack) { HK_PUSHED = false; try { history.back(); } catch (e) {} } else HK_PUSHED = false; } };
  }
  function isDarkNow() { try { var th = document.documentElement.getAttribute('data-theme'); if (th === 'dark') return true; if (th === 'light') return false; return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { return false; } }
  function openWeek(end) {                             // «Haftangiz» — to'liq ekranli hikoya; Tarix kartasi, Dushanba chipi, Imkoniyatlar, eslatma va ?hafta=1 shu yerni ochadi
    var H = window.KalkiHafta, KH = window.KalkiHikoya; if (!H || !KH || HK) return; end = end || hwDue() || todayStr(); prefs().hwSeen = end; save(); stEv('haftalik_ochildi'); stEv('haftangiz', 'ochildi'); var nd = $('[data-nudge=hafta]'); if (nd) nd.remove();
    if (kit.sheetKind()) kit.closeSheet(); chipHide();
    var m = H.model(S, st, end, hkCtx(end)); oqStory(m); if (m && MQ) { var wl = MQ.weekLine(); if (wl) m.reja = wl; } HK = KH.open(hkOpts(end, m));          // v117: rejaga nisbatan (maqsad slaydida)
    try { history.pushState({ hk: 1 }, '', location.href); HK_PUSHED = true; } catch (e) { HK_PUSHED = false; }          // Android «orqaga» tugmasi — qatlamni yopadi (ilovadan chiqarmaydi)
  }
  window.addEventListener('popstate', function () { if (HK) { HK_PUSHED = false; HK.close(true); } });
  function weeksOpen() {                               // oxirgi 8 hafta (+ «Oxirgi 7 kun») — qaysi haftani ko'rish
    var H = window.KalkiHafta; if (!H) return; var t = todayStr(), list = H.weekEnds(S, t, 8);
    var rows = list.map(function (w) { var from = Dt.addDays(w.end, -6), n = 0; for (var i = 0; i < 7; i++) { var x = S.dayOf(st, Dt.addDays(w.end, -i)); if (x && x.food && x.food.length) n++; }
      return '<button type="button" class="rz-row" data-act="hafta" data-end="' + w.end + '"' + (n ? '' : ' disabled') + '><span class="m"><b>' + esc(w.kind === 'rolling' ? T('wrWeekNow') : kit.dLabel(from) + ' – ' + kit.dLabel(w.end)) + '</b><span>' + esc(n ? T('wrWeekN', { n: n }) : T('wrWeekEmpty')) + '</span></span>' + ico('chev', 'r') + '</button>'; }).join('');
    openSheet('weeks', shHead(T('wrWeeksT')) + '<p class="rz-p sm">' + esc(T('wrWeeksH')) + '</p><div class="rz-card sl-weeks">' + rows + '</div>');
  }
  var HK_MIN = 3;          // v68: haftalik xulosa — kamida 3 kun yozuv
  function hkCardHtml() { var c = hkCardHtml0(); return c ? c + '<button type="button" class="sl-txtbtn sl-weeksb" data-act="weeks">' + esc(T('wrPrevWeeks')) + '</button>' : c; }          // v76: + «Oldingi haftalar» (oxirgi 8 hafta)
  function hkCardHtml0() {                              // Tarix tepasida: «Haftangiz ▶» — 7 kunlik mini ustunlar + asosiy raqam
    if (!window.KalkiHafta || !window.KalkiHikoya) return ''; var t = todayStr(), w = KalkiHafta.summary(S, st, t, t), mx = Math.max(w.target || 1, Math.max.apply(null, w.rows.map(function (r) { return r.kcal; }).concat([1])));
    if (w.logged < 1) return '<div class="sl-hkc off" id="hkCard"><span class="mini" aria-hidden="true">' + w.rows.map(function (r) { return '<i class="' + (r.kcal ? '' : 'z') + '" style="--h:' + (r.kcal / mx).toFixed(3) + '"></i>'; }).join('') + '</span><span class="m"><b>' + esc(T('hkTitle')) + '</b><span>' + esc(T('hkFew')) + '</span></span></div>';          // v68: yozuv yetarli emas — hafta kunidan qat'i nazar xulosa yo'q
    return '<button type="button" class="sl-hkc" id="hkCard" data-act="hafta" data-end="' + t + '"><span class="mini" aria-hidden="true">' + w.rows.map(function (r) { return '<i class="' + (r.kcal ? '' : 'z') + '" style="--h:' + (r.kcal / mx).toFixed(3) + '"></i>'; }).join('') + '</span><span class="m"><b>' + esc(T('hkTitle')) + '</b><span>' + esc(w.avgKcal != null ? T('hkCardS', { n: w.avgN, k: fmt(w.avgKcal) }) : (w.todayKcal ? T('avgToday', { k: fmt(w.todayKcal) }) : T('hkCard0'))) + '</span></span><span class="pl" aria-hidden="true">' + ico('play') + '</span></button>';

  }
  function hwOpts() { return { id: HW_ID, day: 6, hour: 19, title: 'KalkiFit', body: natTr(T('hwMsg')), url: (lang === 'ru' ? '/ru/kalkifit' : '/kalkifit') + '?hafta=1' }; }
  function hwResched() { if (!NAT || NS.perm !== 'granted') return; if (!hwOn()) { NAT.notif.disable(HW_ID); return; } NAT.notif.schedule(hwOpts()).catch(function () {}); }          // standart: yoqilgan (bildirishnoma ruxsati bo'lsa)
  function hwRowHtml() {                              // Profil → Eslatmalar: «📊 Haftalik xulosa» — switch (sukut: yoqilgan), ⓘ qisqa izoh
    var on = hwOn();
    return '<div class="sl-remr" id="hwRow"><div class="sl-remm"><span class="ic" aria-hidden="true">' + ico('bars') + '</span><span class="t"><b class="sl-bkT2">' + esc(T('hwN')) + ' <button type="button" class="sl-infob" data-cyr="skip" data-act="ibtog" aria-expanded="false" aria-label="ⓘ ' + esc(T('hwN')) + '">i</button></b><small class="sl-hwL sl-ibx" hidden>' + esc(T('hwNH')) + '</small></span></div>' + swHtml(on, 'hwtog', T('hwN'), false, ' data-v="' + (on ? '0' : '1') + '"') + '</div>';
  }
  function hwToggle(v) {
    prefs().hafta = v; commit();
    if (NAT) { if (v && NS.perm !== 'granted') { NAT.notif.enable(hwOpts()).then(function (r) { if (r === 'on') NS.perm = 'granted'; else if (r === 'denied') NS.perm = 'denied'; }).catch(function () {}); } else hwResched(); return; }
    pushResync();
  }

  /* ---------- v88: OVQAT ESLATMALARI ----------
     Android ilova: LOKAL bildirishnomalar (server yo'q) — 7 kunlik aniq vaqtlar (S.remPlan), ovqat yozilsa shu kunniki qayta hisoblanadi; plagin qayta yuklashdan keyin tiklaydi.
     Veb/PWA: Web Push — server (tools/push-yubor.js --eslatma, har 5 daqiqa) faqat vaqtlar, vaqt mintaqasi va «shu ovqat bugun yozildimi» belgisini biladi.
     prefs().rem = { on, m: { b|l|s|d: { on, t } }, sp (siyrak), log: { sana: { s, c } }, sch: [{ id, date, meal, at }], ask, tapAt, tapM, wsync } */
  var REM_LO = 7100, REM_HI = 7199, remTX = null, remMask = null;
  function remP() { var p = prefs(); return p.rem || (p.rem = {}); }
  function remC() { return S.remCfg(remP()); }
  function remHH(t) { return two(Math.floor(t / 60)) + ':' + two(t % 60); }
  function remMode() {                                  // 'nat' | 'web' | 'ios' (iPhone, bosh ekranga qo'shilmagan) | 'tab' (bu brauzerda push yo'q) | 'load'
    if (NAT) return 'nat'; if (PS.state !== 2) return 'load'; if (isIOS() && !standalone()) return 'ios'; if (!PS.on || !pushSupported()) return 'tab'; return 'web';
  }
  function remPermLost() { var c = remC(); if (!c.on) return false; if (NAT) return NS.loaded && NS.perm !== 'granted'; return remMode() === 'web' && Notification.permission === 'denied'; }
  function remLoadTx(cb) { if (remTX) return cb(remTX); loadJson('/data/eslatmalar.json', function (j) { remTX = j; cb(j); }, function () { cb(null); }); }
  function remTodayMask() { var x = S.dayOf(st, todayStr()), m = 0; if (x && x.food) x.food.forEach(function (e) { m |= ({ b: 1, l: 2, s: 4, d: 8 })[e.meal] || 0; }); return m; }
  function remSchedule() {                              // Android: o'tganlarini «yuborildi» deb hisoblash, siyraklashishni tekshirish, keyingi 7 kunni qayta rejalash
    if (!NAT || !st || !st.setup) return; var r = remP(), now = Date.now(), t = todayStr(), log = r.log || (r.log = {}), old = r.sch || [];
    old.forEach(function (x) { if (x.at <= now) { var l = log[x.date] || (log[x.date] = {}); l.s = (l.s || 0) + 1; stEv('eslatma', 'yuborildi.' + x.meal); } });
    Object.keys(log).forEach(function (d) { if (d < Dt.addDays(t, -14)) delete log[d]; });
    var c = remC(); if (c.on && !r.sp && S.remSparseDue(log, t)) { r.sp = 1; c.sparse = true; stEv('eslatma', 'siyraklashdi'); }
    var ids = []; for (var i = REM_LO; i <= REM_HI; i++) ids.push(i);
    if (!c.on || NS.perm !== 'granted') { r.sch = []; save(); NAT.notif.cancel(ids); return; }
    remLoadTx(function (tx) {
      if (!tx) return; var plan = S.remPlan(st, c, Date.now(), 7), base = Dt.parse(t), mi = { b: 0, l: 1, s: 2, d: 3 };
      var gone = old.filter(function (x) { return x.at > now && x.date === t && !plan.some(function (y) { return y.date === x.date && y.meal === x.meal; }); });
      gone.forEach(function () { stEv('eslatma', 'otkazildi'); });          // ovqat yozilgani uchun bugungi eslatma bekor bo'ldi
      var list = plan.map(function (x) { var di = Dt.daysBetween(t, x.date), m = S.remText(tx, lang, x, mslMode(), lolaCfg().ism); return { id: REM_LO + di * 10 + mi[x.meal], at: x.at, title: natTr(m.t), body: natTr(m.b), extra: { m: x.kind === 'x' ? x.miss : x.meal, k: x.date }, date: x.date, meal: x.meal }; });
      r.sch = list.map(function (x) { return { id: x.id, date: x.date, meal: x.meal, at: x.at }; }); save();
      NAT.notif.cancel(ids).then(function () { return NAT.notif.at(list); }).catch(function () {});
      void base;
    });
  }
  /* v117 «Aniq maqsad»: nazorat kuni eslatmasi. Android — lokal bildirishnoma (bir martalik, 09:00); veb — push (server: /api/push/nazorat, yuborish — tools/push-yubor.js --eslatma).
     Veb obuna yo'q bo'lsa — faqat foydalanuvchi bosganda (chek-list «Rejani boshlash») ruxsat so'raladi; «Baliq kuni» yoqilmaydi (baliqsiz). */
  var NZ_ID = 7003;
  function rjPushCan() { if (NAT) return NS.perm !== 'denied'; return !!(PS.state === 2 && PS.on && pushSupported() && !(isIOS() && !standalone()) && Notification.permission !== 'denied'); }
  function rjPushNz(x, ask) {
    if (NAT) {
      NAT.notif.cancel([NZ_ID]).catch(function () {}); if (!x) return;
      var go = function () { var p = Dt.parse(x.d), at = new Date(p.y, p.m - 1, p.d, 9, 0, 0).getTime(); if (at < Date.now()) at = Date.now() + 60000; NAT.notif.at([{ id: NZ_ID, at: at, title: 'KalkiFit', body: natTr(x.text), extra: { u: (lang === 'ru' ? '/ru/kalkifit' : '/kalkifit') + '?nazorat=1' } }]).catch(function () {}); };
      if (NS.perm === 'granted') go(); else if (ask) NAT.notif.askPerm().then(function (p) { NS.perm = p === 'granted' ? 'granted' : 'denied'; NS.loaded = true; if (p === 'granted') go(); });
      return;
    }
    if (!pushSupported() || !PS.on) return;
    var body = x ? { sana: x.d, kg: x.kg, tz: -new Date().getTimezoneOffset(), matn: natTr(x.text).slice(0, 160) } : { ochir: true };
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription().then(function (sub) {
      if (sub || !x || !ask || Notification.permission === 'denied') return sub;
      return Notification.requestPermission().then(function (perm) { if (perm !== 'granted') return null; return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64(PS.key) }).then(function (s2) { return pushPost(s2).then(function () { return s2; }); }); });
    }); }).then(function (sub) { if (!sub) return; body.endpoint = sub.endpoint; return fetch('/api/push/nazorat', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }).catch(function () {});
  }
  function remWebPost(path, body) {                     // veb: push obunasi endpoint'i bilan (faqat belgi/vaqtlar)
    if (!pushSupported()) return Promise.resolve(null);
    return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) return null; body.endpoint = sub.endpoint;
      return fetch('/api/push/' + path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (x) { return x.ok ? x.json() : null; });
    }).catch(function () { return null; });
  }
  function remJadval() { var c = remC(), o = {}; S.REM_MEALS.forEach(function (k) { o[k] = c.m[k].on ? c.m[k].t : null; }); o.u = mslMode() === 'hazil' ? 'hazil' : 'jiddiy'; o.n = lolaCfg().ism; return o; }          // v97: n — maslahatchi ismi (bildirishnoma sarlavhasi)          // v95: u — eslatma matni uslubi
  function remWebSync(force) {                          // veb: jadval + vaqt mintaqasi serverga; javobda siyrak holati; bugun yozilganlar belgisi
    var r = remP(); if (NAT || !remC().on || remMode() !== 'web') return; if (!force && r.wsync === todayStr()) return; r.wsync = todayStr(); save();
    remWebPost('eslatma', { tz: -new Date().getTimezoneOffset(), jadval: remJadval(), toliq: force === 'toliq' }).then(function (j) {
      if (!j) return; var sp = j.siyrak ? 1 : 0; if (sp !== (r.sp ? 1 : 0)) { r.sp = sp; save(); if (view === 'profile' && !kit.sheetKind()) render(); } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      var m = remTodayMask(); ['b', 'l', 's', 'd'].forEach(function (k, i) { if (m & (1 << i)) remWebPost('yozildi', { kun: todayStr(), ovqat: k }); });
    });
  }
  function remCheck() {                                 // har saqlashda: bugun yangi yozilgan ovqat (bosilgandan keyin ≤10 daqiqa — «ovqat_yozildi»), eslatmani bekor qilish
    if (!st || !st.setup) return; var m = remTodayMask(), was = remMask; remMask = m; if (was === null || m === was) return; var r = remP();
    if (r.tapAt && Date.now() - r.tapAt <= 10 * 60000) { stEv('eslatma', 'ovqat_yozildi'); delete r.tapAt; save(); }
    if (!remC().on) return;
    if (NAT) remSchedule(); else ['b', 'l', 's', 'd'].forEach(function (k, i) { if ((m & (1 << i)) && !(was & (1 << i))) remWebPost('yozildi', { kun: todayStr(), ovqat: k }); });
  }
  function remTap(meal, kun) {                          // bildirishnoma bosildi → shu ovqatning qo'shish oynasi (qidiruv fokusda, «Kecha kabi» / «Oxirgilar»)
    if (!st || !st.setup) return; var r = remP(), t = todayStr(), m = /^[blsd]$/.test(meal || '') ? meal : mealNow();
    stEv('eslatma', 'bosildi'); r.tapAt = Date.now(); var l = (r.log || (r.log = {}))[t] || (r.log[t] = {}); l.c = 1; save();
    if (!NAT) remWebPost('bosildi', { kun: t });
    if (kit.sheetKind()) kit.closeSheet(); if (view !== 'today') { view = 'today'; render(); }
    openAdd({ meal: m, date: t }); fd.fromRem = true; setSheet(searchHtml()); refreshRes(dbState === 0);
    setTimeout(function () { var q = $('#fdQ'); if (q) try { q.focus(); } catch (e) {} }, 350);
    void kun;
  }
  function remChipsHtml() {                             // eslatmadan ochilganda: «Kecha kabi» (bir bosishda) va «Oxirgilar»
    if (!fd || !fd.fromRem) return ''; var y = S.kechagidekOk(st, fd.date, fd.meal);
    return '<div class="rz-chips kq-remc" id="remChips">' + (y ? '<button type="button" class="rz-chip" data-act="yday" data-m="' + fd.meal + '" data-d="' + fd.date + '">' + ico('rep') + ' ' + esc(T('remYday')) + '</button>' : '') + '<button type="button" class="rz-chip" data-act="remrec">' + ico('clock') + ' ' + esc(T('remRecent')) + '</button></div>';
  }
  function remEnable(src) {                             // FAQAT bosishda: ruxsat so'rovi shundan keyin
    var r = remP(), on = function () { r.on = 1; delete r.sp; r.ask = 'ha'; stEv('eslatma', 'yoqildi'); if (src === 'taklif') stEv('eslatma', 'taklif.yoqildi'); commit(); toast(T('remOnT'), null, true); };
    if (NAT) { NAT.notif.askPerm().then(function (p) { NS.perm = p === 'granted' ? 'granted' : 'denied'; NS.loaded = true; if (p !== 'granted') { toast(T('remDen')); render(); return; } on(); remSchedule(); natResched(); hwResched(); plResched(); }); return; }
    var mo = remMode(); if (mo !== 'web') { remHowSheet(mo); return; }
    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') { toast(T('remDen')); render(); return; }
      return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription().then(function (s0) { return s0 || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64(PS.key) }); }); })
        .then(function (sub) { return pushPost(sub).then(function () { on(); remWebSync(true); }); });
    }).catch(function () { toast(T('bkErr')); });
  }
  function remDisable() {
    var r = remP(); r.on = 0; delete r.sp; stEv('eslatma', 'ochirildi'); commit(); toast(T('remOffT'));
    if (NAT) { remSchedule(); return; }
    remWebPost('eslatma', { ochir: true }); var bk = prefs().push && prefs().push.on; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    if (!bk && pushSupported()) navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) { if (!sub) return; var ep = sub.endpoint; return sub.unsubscribe().then(function () { return fetch('/api/push/ochir', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: ep }) }); }); }).catch(function () {});
  }
  function remChanged() { var r = remP(); save(); if (NAT) remSchedule(); else { r.wsync = ''; remWebSync(true); } render(); }
  function remHowSheet(mo) {                            // push ishlamaydigan joy: bosh ekranga qo'shish yo'riqnomasi
    var ios = mo === 'ios';
    openSheet('remhow', shHead(T('remHowT')) + '<p class="rz-p">' + esc(T(ios ? 'remIosH' : 'remTabH')) + '</p><ol class="sl-rules crd-steps">' + (ios ? '<li>' + esc(T('remIos1')) + '</li><li>' + esc(T('remIos2')) + '</li><li>' + esc(T('remIos3')) + '</li>' : '<li>' + esc(T('remTab1')) + '</li><li>' + esc(T('remTab2')) + '</li>') + '</ol>' + okBtn());
  }
  function remRowsHtml() {                              // Profil → Eslatmalar: «Ovqat eslatmalari» (switch) + har ovqat: vaqt va switch; holat izohi
    var c = remC(), mo = remMode(), lost = remPermLost(), h = '';
    var line = lost ? T('remLost') : (mo === 'ios' ? T('remIosS') : (mo === 'tab' ? T('remTabS') : ''));
    h += '<div class="sl-remr" id="remRow"><div class="sl-remm"><span class="ic" aria-hidden="true">' + ico('clock') + '</span><span class="t"><b class="sl-bkT2">' + esc(T('remT')) + '</b><small>' + esc(line || T('remS')) + '</small>' + (lost ? '<span class="sl-bkfix" role="button" tabindex="0" data-act="remfix">' + esc(T('pushFixBtn')) + '</span>' : (mo === 'ios' || mo === 'tab' ? '<span class="sl-bkfix" role="button" tabindex="0" data-act="remhow">' + esc(T('remHowB')) + '</span>' : '')) + '</span></div>' + swHtml(c.on, 'remtog', T('remT'), mo === 'load', ' data-v="' + (c.on ? '0' : '1') + '"') + '</div>';
    if (!c.on) return h;
    if (c.sparse) h += '<div class="sl-rems" id="remSparse"><b>' + esc(T('remSpT')) + '</b><small>' + esc(T('remSpH')) + '</small><button type="button" class="rz-btn sm ghost" data-act="remfull">' + esc(T('remSpB')) + '</button></div>';
    h += '<div class="sl-remml" id="remMeals">' + S.REM_MEALS.map(function (k) { var x = c.m[k]; return '<div class="sl-remmr' + (x.on ? '' : ' off') + '" data-m="' + k + '"><span class="n">' + esc(mealName(k)) + '</span><input type="time" class="sl-remt" data-m="' + k + '" step="60" value="' + remHH(x.t) + '" aria-label="' + esc(mealName(k) + ' — ' + T('remTime')) + '"' + (x.on ? '' : ' disabled') + '>' + swHtml(x.on, 'remmeal', mealName(k), false, ' data-m="' + k + '"') + '</div>'; }).join('') + '</div><p class="rz-mut sm sl-remnote">' + esc(T('remNote')) + '</p>';
    return h;
  }
  function remOfferHtml(t) {                            // bir martalik: birinchi ovqat yozilgach (yoki 2-kuni)
    var r = remP(), mo = remMode(); if (!st || !st.setup || r.on || r.ask || (KD && KD.on)) return ''; if (mo !== 'nat' && mo !== 'web') return '';
    var x = S.dayOf(st, t), age = st.created ? Math.floor((Date.now() - st.created) / DAY_MS) : 0; if (!((x && x.food && x.food.length) || (age >= 1 && fcAnyFood()))) return '';
    if (!remOfferHtml.seen) { remOfferHtml.seen = 1; stEv('eslatma', 'taklif.korsatildi'); }
    var c = remC();
    return '<section class="rz-card sl-remoff" id="remOffer"><b>' + esc(T('remAskT')) + '</b><p class="rz-p sm">' + esc(T('remAskH', { b: remHH(c.m.b.t), l: remHH(c.m.l.t), d: remHH(c.m.d.t) })) + '</p><div class="rz-actions"><button type="button" class="rz-btn ghost sm" data-act="remno">' + esc(T('remAskNo')) + '</button><button type="button" class="rz-btn primary sm" data-act="remyes">' + esc(T('remAskYes')) + '</button></div></section>';
  }
  function remLostCardHtml() {                          // ruxsat yo'qolgan: Bugun'da aniq ogohlantirish (qadamdagi kabi)
    if (!remPermLost()) return ''; if (!remLostCardHtml.seen) { remLostCardHtml.seen = 1; stEv('eslatma', 'ruxsat_yoq'); }
    return '<section class="rz-card sl-qalost" id="remLost" role="alert"><span class="ai" aria-hidden="true">' + ico('clock') + '<i>!</i></span><div class="t"><b>' + esc(T('remLostT')) + '</b><small>' + esc(T('remLostD')) + '</small></div><button type="button" class="rz-btn primary sm" data-act="remfix">' + esc(T('pushFixBtn')) + '</button></section>';
  }
  function remFix() {
    if (NAT) { var t0 = Date.now(); NAT.notif.askPerm().then(function (p) { NS.perm = p === 'granted' ? 'granted' : 'denied'; if (p === 'granted') { remSchedule(); natResched(); hwResched(); plResched(); toast(T('remOnT'), null, true); } else if (Date.now() - t0 < 900) { (KalkiNative.qadam && KalkiNative.qadam.sozlama ? KalkiNative.qadam.sozlama() : Promise.resolve(false)).then(function (ok) { if (!ok) toast(T('bkDen3')); }); } render(); }); return; }
    toast(T('remDenWeb'));
  }
  function remBoot() {                                  // ishga tushganda: bosilgan bildirishnoma, rejalash / sinxron
    if (!st || !st.setup) return; remMask = remTodayMask();
    var mq = /[?&]eslatma=([blsd])\b/.exec(location.search); if (mq) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} setTimeout(function () { remTap(mq[1]); }, 500); }
    if (NAT) { NAT.notif.onTapRange(function (ex) { remTap(ex && ex.m); }, REM_LO, REM_HI); NAT.notif.perm().then(function (p) { NS.perm = p; NS.loaded = true; swNotifSync(); remSchedule(); }); document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') remSchedule(); }); return; }
    if (remC().on) loadPush(function () { remWebSync(false); });
    try { caches.open('kalkifit-pending').then(function (c) { return c.match('/__pending/eslatma').then(function (r) { if (!r) return; return c.delete('/__pending/eslatma').then(function () { return r.text(); }).then(function (t) { var a = String(t).split('|'); if (Date.now() - (+a[0] || 0) < 60000) remTap(a[1]); }); }); }).catch(function () {}); } catch (e) {}
  }

  /* ---------- kun kartasi (kun yakuni rasmi; vazn/yosh YO'Q) — assets/kalkifit-kunkarta.js ---------- */
  var KK = null, kcImg = null;
  function kcDark() { var t = themeNow(); if (t !== 'auto') return t === 'dark'; try { return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { return false; } }
  function kcData() {
    var t = todayStr(), pr = st.profile, pl = planNow(), x = S.dayOf(st, t) || { food: [], water: 0, steps: 0 }, tot = S.sumEntries(x.food), wi = wInfo(t);
    var bal = S.dayBalance(st, t, tot.kcal), limit = bal.limit, best = null;
    x.food.forEach(function (e) { if (!best || e.kcal > best.kcal) best = e; });
    var f = best && best.fid ? foodById(best.fid) : null, base = f && f.al ? (foodById(f.al.f) || f) : f, nm = best ? (base ? nameOf(base) : String(best.name || '')) : '', fl = best ? imgFile(best.fid || iconFid(best), best.vr) : null; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    var joke = ''; if (G && G.cardLine && prefs().jokes !== false && KK) { var l = G.cardLine(jokeCtx(false), KK.jokeState(tot.kcal, limit)); if (l) { joke = l.text; saveQuiet(); } }
    var wd = (WDN[lang === 'ru' ? 'ru' : 'uz'] || WDN.uz)[S.weekdayIdx(t)], tr = natTr;
    return { dark: kcDark(), date: tr(wd + ', ' + kit.dLabel(t)), eaten: tot.kcal, limit: limit, ml: wi.ml, mlGoal: S.waterGoalMl(pl.water.glasses), steps: x.steps || 0, stepGoal: st.stepGoal || 8000, food: tr(nm), letter: tr(nm).charAt(0), joke: tr(joke), file: fl,
      L: { goal: tr(T('kcGoal')), kcal: tr(T('kcKcal')), water: tr(T('wT')), steps: tr(T('kcSteps')), ml: tr(ML()), top: tr(T('kcTop')) } };
  }
  function kcPaint(cb) {
    KK = window.KalkiKunKarta; if (!KK) return; var d = kcData(), cv = document.createElement('canvas');
    var go = function () { d.img = kcImg && kcImg.f === d.file ? kcImg.im : null; KK.draw(cv, d); var v = $('#kcCv'); if (v) v.getContext('2d').drawImage(cv, 0, 0); if (cb) cb(cv); };
    if (d.file && !(kcImg && kcImg.f === d.file)) { var im = new Image(); im.onload = function () { kcImg = { f: d.file, im: im }; go(); }; im.onerror = go; im.src = '/assets/ovqat/' + d.file + '-256.webp'; } else go();
  }
  function openDayCard() {
    openSheet('daycard', shHead(T('kcT')) + '<p class="rz-p sm">' + esc(T('kcH')) + '</p><div class="sl-cvw"><canvas id="kcCv" width="1080" height="1350" role="img" aria-label="' + esc(T('kcT')) + '"></canvas></div><div class="rz-actions"><button type="button" class="rz-btn primary" data-act="kcgo" id="kcGo">' + ico('share') + ' ' + esc(T('kcGo')) + '</button></div>');
    kcPaint();
  }
  function kcDownload(b, nm) { var a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = nm || 'kalkifit-kun.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 500); }
  function sharePng(cv, nm, ev) {                    // APK: Capacitor Filesystem + Share; veb: Web Share (fayl bilan), bo'lmasa — yuklab olish
    cv.toBlob(function (b) {
      if (!b) return; if (ev) stEv(ev); var N = window.KalkiNative;          // APK sahifasida @capacitor/* JS yo'q — native-bridge (KalkiNative.call)
      if (isNativeApp() && N && N.has('Share') && N.has('Filesystem')) {
        var r = new FileReader(); r.onload = function () { var b64 = String(r.result).split(',')[1] || ''; N.call('Filesystem', 'writeFile', { path: nm, data: b64, directory: 'CACHE' }).then(function (w) { return N.call('Share', 'share', { files: [w.uri], title: 'KalkiFit' }); }).catch(function () { kcDownload(b, nm); }); }; r.readAsDataURL(b); return;
      }
      var f; try { f = new File([b], nm, { type: 'image/png' }); } catch (e) { f = null; }
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: 'KalkiFit' }).catch(function () {}); return; }
      kcDownload(b, nm);
    }, 'image/png');
  }
  /* ---------- v81: Haftangiz — rasm(lar)ni ULASHISH va SAQLASH (har platformada, hech qachon jim xatosiz) ----------
     Ulashish: navigator.share({ files, text }) (ilovada native Share ga yo'naltirilgan — bir nechta fayl) → bo'lmasa native ko'prik (Galereya.ulash — ACTION_SEND_MULTIPLE) → ketma-ket bittadan → yuklab olish.
     Saqlash: APK ≥1.0.10 — Galereya.saqla (MediaStore, Pictures/KalkiFit) | APK ≤1.0.9 — tizim ulashish oynasi + izoh | iPhone — share({files}) («Rasmni saqlash»), bo'lmasa rasmlar oynasi («uzun bosing») | boshqa — oddiy yuklab olish.
     Hodisalar: haftangiz.ulashildi(.bitta|.toplam), .saqlash.ok, .saqlash.usul.<…>, .saqlash.xato.<sabab>, .ulashish.xato.<sabab> */
  function isIOS() { try { var ua = navigator.userAgent || ''; return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); } catch (e) { return false; } }
  function hwCode(e) { var c = String((e && (e.code || e.message)) || 'xato').toLowerCase().replace(/[^a-z_]/g, '').slice(0, 16); return c || 'xato'; }
  /* v117: «Haftangiz» ulashish/saqlash — HAR DOIM BITTA FAYL. Sabab (statistika, 19 kun): native «Share» va ko'p fayl ko'prigi Honor/Android'da ishonchsiz
     (ulashish.ok hech qachon yozilmagan; «Can't share while sharing» — oldingi oyna «band»). «Butun hafta» → kartalar 2 ustunli BITTA rasmga (1088 px) birlashtiriladi;
     ilovada AVVAL o'zimizning Galereya plagini (ulash/saqla: oynani ochib darhol qaytadi — kutib turadigan va'da yo'q), Capacitor Share faqat eski APK uchun.
     Har bosqichda kutish chegarasi; xato — aniq sabab + ishlaydigan muqobil tugmalar (hech qachon jim emas). */
  var HW_BUSY = false, HW_LAST = null, HW_PEND = false, HW_EV = 'haftangiz', HW_TXT = '';          // v126: HW_EV/HW_TXT — statistika toifasi va ulashish matni (Haftangiz yoki tahlil kartasi)
  function hwCanvas(it) { if (it.cv) return it.cv; var cv = document.createElement('canvas'); it.draw(cv); return cv; }
  function hwFree(cv) { try { cv.width = 0; cv.height = 0; } catch (e) { /* */ } }
  function hwTick() { return new Promise(function (ok) { setTimeout(ok, 0); }); }
  function hwBlob(cv, ms) { return new Promise(function (ok, no) { var t = setTimeout(function () { no({ code: 'javobsiz', stage: 'png' }); }, window.__hwTO || ms || 20000); try { cv.toBlob(function (b) { clearTimeout(t); if (b) ok(b); else no({ code: 'canvas', stage: 'png' }); }, 'image/png'); } catch (e) { clearTimeout(t); no({ code: 'canvas', stage: 'png' }); } }); }
  function hwFile(name, b) { var f = null; try { f = new File([b], name, { type: 'image/png' }); } catch (e) { f = null; } return { name: name, blob: b, file: f }; }
  function hwOne(it) {          // bitta karta → PNG
    if (it.pre) return Promise.resolve(it.pre); var cv; try { cv = hwCanvas(it); } catch (e) { return Promise.reject({ code: 'canvas', stage: 'chizish' }); }
    return hwBlob(cv).then(function (b) { if (!it.cv) hwFree(cv); return hwFile(it.file, b); }, function (e) { if (!it.cv) hwFree(cv); throw e; });
  }
  function hwGrid(items) {          // butun hafta → BITTA rasm: 2 ustun, kartalar ketma-ket (xotira: bir vaqtda bitta 1080×1920 canvas)
    var n = items.length, CW = 512, CH = 910, G = 16, M = 24, cols = n > 2 ? 2 : n, rows = Math.ceil(n / cols), big = document.createElement('canvas'), c = null; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    big.width = M * 2 + cols * CW + (cols - 1) * G; big.height = M * 2 + rows * CH + (rows - 1) * G;
    try { c = big.getContext('2d'); } catch (e) { c = null; } if (!c) return Promise.reject({ code: 'canvas', stage: 'chizish' });
    c.fillStyle = isDarkNow() ? '#121012' : '#FBF4EE'; c.fillRect(0, 0, big.width, big.height);
    return items.reduce(function (pr, it, k) { return pr.then(function () { return hwTick(); }).then(function () {
      var cv; try { cv = hwCanvas(it); c.drawImage(cv, M + (k % cols) * (CW + G), M + Math.floor(k / cols) * (CH + G), CW, CH); } catch (e) { throw { code: 'canvas', stage: 'chizish' }; }
      if (!it.cv) hwFree(cv); }); }, Promise.resolve())
      .then(function () { return hwBlob(big, 30000); }).then(function (b) { hwFree(big); return hwFile('kalkifit-hafta.png', b); }, function (e) { hwFree(big); throw e; });
  }
  function hwPrep(items) { return (items.length > 1 ? hwGrid(items) : hwOne(items[0])).then(function (f) { HW_LAST = f; return f; }); }
  /* __hwTO — faqat sinov uchun (qisqa kutish) */
  function hwTimeout(pr, ms) { return new Promise(function (ok, no) { var t = setTimeout(function () { no({ code: 'javobsiz' }); }, window.__hwTO || ms || 25000); pr.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); no(e); }); }); }
  function hwB64(blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = function () { no({ code: 'oqish' }); }; r.readAsDataURL(blob); }); }
  function hwSeqP(list, fn) { return list.reduce(function (pr, x, k) { return pr.then(function (acc) { return fn(x, k).then(function (v) { acc.push(v); return acc; }); }); }, Promise.resolve([])); }
  function hwCanceled(e) { var m = String((e && (e.message || e.code || e.errorMessage)) || '').toLowerCase(); return /cancel|bekor|abort/.test(m); }
  /* APK: har rasm ALOHIDA Filesystem.writeFile (bitta karta yo'li bilan bir xil — ishonchli) → Share.share({ files: [uri…] }) — tizim oynasi (ko'p fayl) */
  function hwNatShare(fl, txt) { /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    var N = window.KalkiNative;
    return hwSeqP(fl, function (f) { return hwB64(f.blob).then(function (b64) { return hwTimeout(N.call('Filesystem', 'writeFile', { path: 'hafta/' + f.name, data: b64, directory: 'CACHE', recursive: true }), 20000); }).then(function (w) { return w && w.uri; }); })
      .then(function (uris) { uris = uris.filter(Boolean); if (uris.length !== fl.length) throw { code: 'yozish' }; return hwTimeout(N.call('Share', 'share', txt ? { files: uris, text: txt, title: 'KalkiFit', dialogTitle: 'KalkiFit' } : { files: uris, title: 'KalkiFit', dialogTitle: 'KalkiFit' }), 60000); });
  }
  function hwApkOld() { var N = window.KalkiNative; return isNativeApp() && N && !(N.galereya && N.galereya.ok()); }
  function hwUpdBtn() { return { label: T('hwUpd'), fn: function () { stEv(HW_EV, 'yangilash_taklifi.bosildi'); if (!openExternal('https://kalki.uz/ilova/')) location.href = '/ilova/'; } }; }
  function hwFail(kind, e, items, mode, say) { /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */          // sabab + ishlaydigan muqobillar: boshqa amal (saqlash ↔ ulashish), rasmni to'liq ochish, qayta urinish
    var c = hwCode(e); stEv(HW_EV, kind + '.xato.' + c); if (window.KalkiNative && isNativeApp()) stEv(HW_EV, kind + '.xato_apk.' + c); if (e && e.stage) stEv(HW_EV, kind + '.bosqich.' + e.stage);
    var known = /^(javobsiz|xotira|ruxsat|canvas|yozish|yoq|band)$/.test(c) ? c : (/cantshare|sharing/.test(c) ? 'band' : 'xato');
    var msg = T(kind === 'saqlash' ? 'hwSaveFail2' : 'hwShareFail2', { w: T('hwWhy_' + known) }), btns = [];
    if (HW_LAST) { btns.push({ label: T(kind === 'saqlash' ? 'hwAltShare' : 'hwAltSave'), fn: function () { hwRun(kind === 'saqlash' ? 'ulashish' : 'saqlash', items, mode, say); } }); btns.push({ label: T('hwShowImg'), fn: function () { hwImgs([HW_LAST], say); } }); }
    else btns.push({ label: T('hwRetry'), fn: function () { hwRun(kind, items, mode, say); } });
    if (hwApkOld()) btns.unshift(hwUpdBtn());
    say(msg, btns);
  }
  function hwDownload(fl, say, done) { var i = 0; (function nx() { if (i >= fl.length) { if (done) done(); return; } kcDownload(fl[i].blob, fl[i].name); i++; setTimeout(nx, 380); })(); } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  function hwImgs(fl, say) { /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */          // iPhone zaxirasi: rasmlar sahifa ichida — «uzun bosib saqlang»
    var d = document.createElement('div'); d.id = 'hkImgs'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:hsl(0 0% 6%);overflow:auto;padding:16px 16px 40px;text-align:center;-webkit-overflow-scrolling:touch';
    var urls = fl.map(function (f) { return URL.createObjectURL(f.blob); });
    d.innerHTML = '<p style="color:hsl(0 0% 96%);font:700 16px Manrope,system-ui,sans-serif;margin:8px 0 14px">' + esc(T('hwLongPress')) + '</p>' + urls.map(function (u) { return '<img src="' + u + '" alt="" style="display:block;width:min(100%,360px);height:auto;margin:0 auto 14px;border-radius:14px">'; }).join('') + '<button type="button" id="hkImgsX" style="min-height:48px;border:0;border-radius:24px;padding:0 28px;font:700 16px Manrope,system-ui,sans-serif">' + esc(T('close')) + '</button>';
    document.body.appendChild(d); d.querySelector('#hkImgsX').addEventListener('click', function () { urls.forEach(function (u) { URL.revokeObjectURL(u); }); d.remove(); });
    say(T('hwLongPress'));
  }
  function hwDoShare(f, say) { /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */          // → Promise (tugadi yoki bekor qilindi: resolve; ishlamadi: reject)
    var N = window.KalkiNative, txt = HW_TXT || T('wrShareTxt'), okEv = function (u) { stEv(HW_EV, 'ulashish.ok'); if (u) stEv(HW_EV, 'ulashish.usul.' + u); };
    if (isNativeApp()) {
      if (N && N.galereya && N.galereya.ok()) return hwTimeout(N.galereya.ulash([f], txt), 30000).then(function () { say(''); okEv('galereya'); });          // o'zimizning plagin: tizim oynasini ochib darhol qaytadi
      if (N && N.has('Filesystem') && N.has('Share')) {                                                                                                      // eski APK: Capacitor Share (band bo'lsa — qayta chaqirmaymiz: «Can't share while sharing»)
        if (HW_PEND) return Promise.reject({ code: 'band' }); HW_PEND = true;
        return hwNatShare([f], txt).then(function () { HW_PEND = false; say(''); okEv('share'); }, function (e) { if (hwCanceled(e)) { HW_PEND = false; say(''); return; } if (!(e && e.code === 'javobsiz') && !/cantshare|sharing/i.test(String((e && e.message) || ''))) HW_PEND = false; throw e; });          // javobsiz/«band» — plagin hali ochiq deb hisoblanadi: qayta chaqirmaymiz
      }
      return Promise.reject({ code: 'yoq' });
    }
    var can = false; try { can = !!(f.file && navigator.share && navigator.canShare && navigator.canShare({ files: [f.file] })); } catch (e) { can = false; }
    if (can) return navigator.share({ files: [f.file], text: txt, title: 'KalkiFit' }).then(function () { say(''); okEv('share'); }, function (e) { if (e && e.name === 'AbortError') { say(''); return; } stEv(HW_EV, 'ulashish.xato.' + hwCode(e)); say(T('hwSavedDl')); hwDownload([f], say); });
    say(T('hwSavedDl')); hwDownload([f], say); return Promise.resolve();
  }
  function hwDoSave(f, say) { /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    var N = window.KalkiNative, app = isNativeApp(), ok = function (u) { stEv(HW_EV, 'saqlash.ok'); stEv(HW_EV, 'saqlash.usul.' + u); };
    if (app) {
      if (N && N.galereya && N.galereya.ok()) return hwTimeout(N.galereya.saqla([f]), 40000).then(function () { ok('galereya'); say(T('hwSavedOk')); });          // APK ≥ 1.0.10: MediaStore (Pictures/KalkiFit)
      stEv(HW_EV, 'saqlash.eski_apk');
      if (N && N.has('Filesystem') && N.has('Share')) { say(T('hwSaveShare')); return hwNatShare([f], '').then(function () { ok('ulashish'); say(T('hwOldApk'), hwUpdBtn()); }, function (e) { if (hwCanceled(e)) { say(T('hwOldApk'), hwUpdBtn()); return; } throw e; }); }
      say(T('hwOldApk'), hwUpdBtn()); return Promise.resolve();
    }
    var can = false; try { can = !!(f.file && navigator.share && navigator.canShare && navigator.canShare({ files: [f.file] })); } catch (e) { can = false; }
    if (isIOS()) {
      if (can) return navigator.share({ files: [f.file], title: 'KalkiFit' }).then(function () { ok('share'); say(T('hwSaveIos')); }, function (e) { if (e && e.name === 'AbortError') return; stEv(HW_EV, 'saqlash.xato.' + hwCode(e)); hwImgs([f], say); });
      ok('oyna'); hwImgs([f], say); return Promise.resolve();
    }
    hwDownload([f], say, function () { ok('yuklab'); say(T('hwSavedDl')); }); return Promise.resolve();
  }
  function hwRun(kind, items, mode, say) { /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */          // kind: 'ulashish' | 'saqlash'; BITTA tayyorlash — takroriy bosish e'tiborsiz
    say = say || function () {}; if (HW_BUSY) { say(T('hwPrep')); return; } HW_BUSY = true;
    var fin = function () { HW_BUSY = false; };
    if (kind === 'ulashish') { stEv(HW_EV, 'ulashildi'); stEv(HW_EV, 'ulashildi.' + (mode === 'week' ? 'toplam' : 'bitta')); }
    say(T('hwPrep'));
    hwPrep(items).then(function (f) { return kind === 'ulashish' ? hwDoShare(f, say) : hwDoSave(f, say); }).then(fin, function (e) { fin(); hwFail(kind, e, items, mode, say); });
  }
  function hwShare(items, mode, say) { HW_EV = 'haftangiz'; HW_TXT = ''; HW_LAST = null; hwRun('ulashish', items, mode, say); } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  function hwSave(items, mode, say) { HW_EV = 'haftangiz'; HW_TXT = ''; HW_LAST = null; hwRun('saqlash', items, mode, say); } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  function kcShare() { kcPaint(function (cv) { sharePng(cv, 'kalkifit-kun.png', 'kun_kartochka_ulashildi'); }); }

  /* ---------- eksport / import / o'chirish ---------- */
  function doExport() {
    st.lastBackup = Date.now(); save(); var txt = S.exportState(st);
    try { var a = document.createElement('a'), u = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.href = u; a.download = bk.fileName(); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 500); } catch (e) {}
    render(); toast(T('expDone'), null, true);
  }
  function doImport() {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json'; inp.style.display = 'none';
    inp.onchange = function () { var f = inp.files && inp.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { var res = S.importState(String(r.result)); if (!res.ok) { toast(T('impBad')); return; } confirmBox(T('impT'), T('impAsk'), function () { res.state.prefs = res.state.prefs || {}; res.state.setup = true; snap('import-oldidan'); st = res.state; seenFood = null; heroPrev = null; commit(); toast(T('impOk'), null, true); }); }; r.readAsText(f); inp.remove(); };
    document.body.appendChild(inp); inp.click();
  }
  function confirmBox(title, text, yes, step2) {
    openSheet('confirm', shHead(title) + '<p class="rz-p">' + esc(text) + '</p><div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="sheetclose">' + esc(T('cancel')) + '</button><button type="button" class="rz-btn primary danger" id="cfGo">' + esc(T('confirm')) + '</button></div>');
    $('#cfGo').onclick = function () { kit.closeSheet(); if (step2) setTimeout(function () { confirmBox(title, step2, yes); }, 300); else yes(); };
  }
  function wipe() { confirmBox(T('sDel'), T('delAsk1'), function () { try { localStorage.removeItem(LS); localStorage.removeItem(OLD[LS]); } catch (e) {} st = S.emptyState(); st.prefs = {}; view = 'today'; ob = null; seenFood = null; heroPrev = null; render(); toast(T('deleted')); }, T('delAsk2')); }

  /* ---------- yo'l-yo'riq va "ilova haqida" ---------- */
  var TIPS = [{ sel: '#kcalBtn', key: 'tip1', pos: 'below' }, { sel: '#mainAdd', key: 'tip2', pos: 'above' }, { sel: '.rz-tab[data-v=history]', key: 'tip3', pos: 'above' }];
  function noIntro() { try { return !!localStorage.getItem('kalki_no_intro'); } catch (e) { return false; } }      // sinov kaliti: avtomatik slayd chiqmasin (faqat test-soddalik2 uni tekshiradi)
  /* ochilish animatsiyasi: splash (seansda bir marta, ≤900 ms, ilovani kuttirmaydi) va Bugun'ning birinchi kirishida bloklar pastdan 12 px suzib chiqadi (50–60 ms stagger, ≤400 ms; tab almashganda takrorlanmaydi) */
  var todayIn = false;
  function upIdx() { var m = $('#rzMain'); if (!m || !m.classList.contains('rzi')) return; var i = 0; ['.sl-duo', '.sl-bju', '.sl-meal', '#mainAdd'].forEach(function (q) { $$('#rzMain ' + q).forEach(function (e) { e.style.setProperty('--i', i++); }); }); }
  function staggerToday() {                                // .rzi — faqat birinchi ~1,9 s; shu vaqtda qayta chizilsa ham indekslar qayta qo'yiladi (render ichida upIdx)
    if (reduce || noIntro()) return; var m = $('#rzMain'); m.classList.add('rzi'); upIdx(); setTimeout(function () { m.classList.remove('rzi'); }, 1900);
  }
  var introPending = false;                                // yangi foydalanuvchi: avval «Qanday ishlaydi?» slaydlari, KEYIN tips (bir vaqtda emas)
  function introShow() { if (!IN) { introPending = false; return; } IN.show(function () { introPending = false; prefs().introDone = true; save(); heroPrev = null; heroAnim = null; todayIn = false; render(); }); }      // Bugun kirish animatsiyasi slayd YOPILGANDAN keyin ko'rinsin
  function tipsStart() { tipsSess = true; kit.tipsStart(TIPS, function () { prefs().tipsDone = true; save(); var f = $('#mainAdd'); if (f) try { f.focus({ preventScroll: true }); } catch (e) {} }); }
  function aboutOpen(on) {
    document.body.classList.toggle('rz-aboutopen', !!on); var a = document.getElementById('rzAbout'); if (!a) return;
    if (on && !document.getElementById('shAttr')) { var m0 = a.querySelector('main'); if (m0) { var sc0 = document.createElement('section'); sc0.id = 'shAttr'; sc0.className = 'seo'; sc0.innerHTML = '<h2>' + esc(T('bcAbT')) + '</h2><p>' + esc(T('bcAbP')) + ' <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener noreferrer">Open Food Facts</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">ODbL</a></p><p id="shZbar">' + esc(T('bcZb')) + ' <a href="/assets/vendor/zbar/LICENSE" target="_blank" rel="noopener noreferrer">LGPL-2.1+</a> · <a href="https://github.com/undecaf/zbar-wasm" target="_blank" rel="noopener noreferrer">zbar-wasm</a> · <a href="https://github.com/mchehab/zbar" target="_blank" rel="noopener noreferrer">ZBar</a></p>'; m0.appendChild(sc0); } }          // v79: atributsiya (ODbL)
    if (on) { a.scrollTop = 0; var b = document.getElementById('rzAboutBack'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} } else { var m = $('#rzMain'); if (m) try { m.focus({ preventScroll: true }); } catch (e) {} }
  }

  /* ---------- onboarding: bir savol — bir ekran, KLAVIATURASIZ (slayder: assets/num-slider.js) ----------
  Qadamlar: 1 jins · 2 yosh · 3 bo'y · 4 vazn · 5 faollik · 6 maqsad · 7 yemaydigan narsa (ixtiyoriy) · 8 natija. Saqlash formati va me'yor hisobi (S.plan) o'zgarmagan.
   «Keyinroq» (1-ekran): jinsga qarab o'rtacha qiymatlar bilan me'yor hisoblanadi (taxminiy), keyin yumshoq karta («30 soniyada aniqlashtiring») → refine rejimi (2–6 + natija). */
  var SL = window.KalkiSlider, OBN = 7, OBID = { obAge: 'age', obHeight: 'height', obWeight: 'weight' };
  var OBDEF = { m: { age: 30, height: 175, weight: 75 }, f: { age: 30, height: 162, weight: 62 } }, OBLIM = { age: { min: 14, max: 90, step: 1 }, height: { min: 120, max: 220, step: 1 }, weight: { min: 35, max: 200, step: 0.5 } };
  function obDef(sex) { return OBDEF[sex === 'f' ? 'f' : 'm']; }
  function obFmt(f, v) { return f === 'weight' ? String(v).replace('.', ',') : String(Math.round(v)); }
  function obNew() {
    ob = { step: 1, sex: '', preg: false, age: '', height: '', weight: '', act: 0, goal: '', yemay: [], touched: {}, anim: null, refine: false, counted: false, ycounted: false };
    try {
      var imp = JSON.parse(lsGet(LS_IMPORT) || 'null'); try { localStorage.removeItem(LS_IMPORT); localStorage.removeItem(OLD[LS_IMPORT]); } catch (e0) {}          // kalki.uz → KalkiFit: BIR MARTA ishlatiladi (o'qilgan zahoti o'chadi)
      if (imp && typeof imp.ts === 'number' && Date.now() - imp.ts > 2 * DAY_MS) imp = null;          // eski (2 kundan ortiq) — e'tiborsiz
      if (imp && typeof imp === 'object') {
        ob.imp = String(imp.from || 'kaloriya').replace(/[^a-z]/g, '').slice(0, 12) || 'kaloriya';
        ob.sex = imp.sex === 'f' ? 'f' : (imp.sex === 'm' ? 'm' : ''); ob.age = imp.age ? String(Math.round(num(imp.age))) : ''; ob.height = imp.height ? String(Math.round(num(imp.height))) : ''; ob.weight = imp.weight ? String(num(imp.weight)).replace('.', ',') : '';
        ob.act = S.ACT[imp.act] ? +imp.act : 0; ob.goal = S.GOAL_DELTA[imp.goal] != null ? imp.goal : ''; ['age', 'height', 'weight'].forEach(function (f) { if (ob[f]) ob.touched[f] = true; });
        var er = S.validate(obProfile()); ob.step = !ob.sex ? 1 : er.age ? 2 : er.height ? 3 : er.weight ? 4 : !ob.act ? 5 : !ob.goal ? 6 : 8; ob.impFull = ob.step === 8;          // hammasi bor — darhol natija + bitta tasdiq
      }
    } catch (e) {}
  }
  function obImpSum() {          // «Ayol · 41 yosh · 168 sm · 64 kg · O'rtacha faol · Ozish» — kalkulyatordan olingan qiymatlar (tekshirish uchun)
    var p = obProfile(); return [T(p.sex === 'f' ? 'female' : 'male'), p.age + ' ' + (lang === 'ru' ? 'лет' : 'yosh'), p.height + ' ' + (lang === 'ru' ? 'см' : 'sm'), obFmt('weight', p.weight) + ' ' + (lang === 'ru' ? 'кг' : 'kg'), T('a' + p.act), T('g' + (ob.goal || 'keep'))].join(' · ');
  }
  function obProfile() { return { sex: ob.sex, preg: ob.sex === 'f' && ob.preg, age: num(ob.age), height: num(ob.height), weight: num(ob.weight), act: ob.act, goal: ob.goal || 'keep', goalWeight: null, job: ob.job || undefined }; }
  function optBtn(act, v, title, sub, on, off) { return '<button type="button" class="rz-opt big' + (on ? ' on' : '') + (off ? ' off' : '') + '" data-act="' + act + '" data-v="' + v + '" aria-pressed="' + !!on + '"' + (off ? ' aria-disabled="true"' : '') + '><b>' + esc(title) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</button>'; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  function obSlider(f) {
    var lm = OBLIM[f], id = { age: 'obAge', height: 'obHeight', weight: 'obWeight' }[f], unit = { age: lang === 'ru' ? 'лет' : 'yosh', height: lang === 'ru' ? 'см' : 'sm', weight: lang === 'ru' ? 'кг' : 'kg' }[f], q = { age: 'o2q', height: 'o3q', weight: 'o4q' }[f];
    if (!ob[f]) ob[f] = obFmt(f, obDef(ob.sex)[f]);
    return SL.html({ id: id, min: lm.min, max: lm.max, step: lm.step, value: num(ob[f]), unit: unit, label: T(q), minus: T('sldMinus'), plus: T('sldPlus'), edit: T('sldEdit') });
  }
  /* til tugmasi (har onboarding ekranida): joriy ekran darhol shu tilga o'tadi; kiritilgan qiymatlar (ob) sessionStorage'ga yoziladi va sahifa qayta yuklansa (UZ↔RU boshqa sahifa, ЎЗ) tiklanadi */
  var OB_RES = 'kalki_ob_resume';
  function obLangHtml() {
    var cur = isCyr() ? 'cyr' : lang;
    return '<div class="sl-ob-top" data-cyr="skip"><div class="sl-ob-lang" role="group" aria-label="Til / Язык">' + [['uz', 'UZ'], ['cyr', 'ЎЗ'], ['ru', 'RU']].map(function (x) { return '<button type="button" data-act="oblang" data-l="' + x[0] + '" aria-pressed="' + (cur === x[0]) + '"' + (cur === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div></div>';
  }
  function obLang(l) { stEv('til_tanlandi', l);
    var cur = isCyr() ? 'cyr' : lang; if (!ob || l === cur) return;
    try { var sn = JSON.parse(JSON.stringify(ob)); sn.anim = null; sessionStorage.setItem(OB_RES, JSON.stringify({ t: Date.now(), ob: sn })); } catch (e) {}
    var tgt = document.getElementById(l === 'cyr' ? 'langCyr' : (l === 'ru' ? 'langRu' : 'langUz')); if (tgt) tgt.click();
    setTimeout(function () { if (ob) { lang = langNow(); showOnb(); } }, 80);          // sahifa qayta yuklanmasa (joyida almashsa) — hozirgi ekran yangi tilda qayta chiziladi
  }
  /* birinchi ochilish: onboarding'dan OLDIN til tanlash ekrani. Faqat: yangi foydalanuvchi (setup yo'q), saqlangan til yo'q (kalki_lang), demo emas.
     Tanlov lang.js orqali saqlanadi (KalkiLang.setLang → kalki_lang); UZ↔RU/ЎЗ da sahifa o'zi qayta yuklanadi va ekran qayta chiqmaydi. */
  var lpDone = false;
  function langStored() { try { var v = localStorage.getItem('kalki_lang'); return v === 'uz' || v === 'ru' || v === 'cyr'; } catch (e) { return false; } }
  var INTRO_K = 'kalki_intro_v2';
  function introSeen() { try { return !!localStorage.getItem(INTRO_K); } catch (e) { return true; } }
  function needIntro() { return !!IN && !(KD && KD.on) && !noIntro() && !introSeen() && !(ob && ob.step > 1); }
  function introFirst() { var el = $('#rzOnb'); if (el) el.hidden = true; if (IN.isOpen()) return; IN.show(function () { try { localStorage.setItem(INTRO_K, '1'); } catch (e) {} render(); }); }
  function needLangPick() { return !lpDone && !(KD && KD.on) && !noIntro() && !(st && st.setup) && !langStored() && lsGet(LS_IMPORT) == null && !(ob && ob.imp); }          // kalkulyatordan kelgan — til sahifadan ma'lum, tanlash ekrani yo'q
  function showLangPick() {
    var el = $('#rzOnb'); if (!el) return;
    var cur = isCyr() ? 'cyr' : lang;
    el.className = 'rz-onb sl-ob sl-lp'; el.hidden = false; el.classList.remove('out');
    el.innerHTML = '<div class="sl-ob-body" data-cyr="skip"><div class="sl-ob-in"><div class="sl-lp-logo" aria-hidden="true"><svg viewBox="0 0 64 64"><defs><clipPath id="lpCupC"><circle cx="32" cy="38" r="15"/></clipPath></defs><path class="st" d="M27 16q-3 -4 0 -8M37 16q-3 -4 0 -8"/><circle cx="32" cy="38" r="15" class="cin"/><g clip-path="url(#lpCupC)"><path class="liq" d="M10 40q6 -3 11 0t11 0t11 0t11 0V60H10Z"/></g><circle cx="32" cy="38" r="18" class="rim"/></svg></div>' +
      '<h1 class="sl-lp-t"><span lang="uz">Tilni tanlang</span><span lang="uz-Cyrl">Тилни танланг</span><span lang="ru">Выберите язык</span></h1>' +
      [['uz', 'O\u2018zbekcha (lotin)', 'uz'], ['cyr', 'Ўзбекча (кирилл)', 'uz-Cyrl'], ['ru', 'Русский', 'ru']].map(function (x) {
        return '<button type="button" class="rz-opt big sl-lp-b' + (cur === x[0] ? ' cur' : '') + '" data-act="lppick" data-l="' + x[0] + '" lang="' + x[2] + '"><b>' + x[1] + '</b></button>';
      }).join('') + '</div></div>';
  }
  function lpPick(l) { stEv('til_tanlandi', l);
    lpDone = true;
    if (window.KalkiLang && KalkiLang.setLang) KalkiLang.setLang(l, { user: true }); else { var t = document.getElementById(l === 'cyr' ? 'langCyr' : (l === 'ru' ? 'langRu' : 'langUz')); if (t) t.click(); }
    setTimeout(function () { lang = langNow(); render(); }, 60);          // joyida almashgan bo'lsa — onboarding yangi tilda; sahifa qayta yuklansa bu kod ishlamaydi (tanlov saqlangan)
  }
  function obResume() {                               // til almashtirishdan keyin: 10 daqiqa ichida yozilgan qiymatlar va qadam tiklanadi
    var raw = null; try { raw = sessionStorage.getItem(OB_RES); sessionStorage.removeItem(OB_RES); } catch (e) {} if (!raw) return;
    try { var r = JSON.parse(raw), o = r && r.ob; if (!o || typeof o !== 'object' || Date.now() - (+r.t || 0) > 600000 || !(o.step >= 1 && o.step <= 8)) return; if (st && st.setup && !o.refine) return; o.anim = null; ob = o; if (st && st.setup) obLock(true); } catch (e) {}
  }
  function showOnb() {
    var el = $('#rzOnb'); if (!ob) obNew();
    var s = ob.step, an = ob.anim, h = '', foot = 'next', nav = ''; ob.anim = null;
    if (!ob.counted && !ob.refine) { ob.counted = true; if (Y) Y.count('onboarding_boshlandi'); }
    var body = '';
    var impNote = ob.imp && !ob.impFull && s <= 6 ? '<p class="sl-obimp sm" id="obImp" role="status">' + esc(T('obImpPart')) + '</p>' : '';
    if (s === 1 && ob.used) { body = '<h2 class="rz-q">' + esc(T('obUsedH')) + '</h2>' + (akk.restoreLink() ? optBtn('obusedacc', '1', T('obUsedAcc'), T('obUsedAccS'), false) : '') + optBtn('obusedcode', '1', T('obUsedCode'), T('obUsedCodeS'), false) + '<button type="button" class="rz-link bk-rclink" data-act="obusedx">' + esc(T('obUsedNo')) + '</button>'; foot = 'none'; }          // audit: «Avval ishlatganman» → usul tanlash (bitta ekran, oyna ustiga oyna yo'q)
    else if (s === 1) { body = '<h2 class="rz-q">' + esc(T('o1q')) + '</h2>' + optBtn('obsex', 'm', T('male'), '', ob.sex === 'm') + optBtn('obsex', 'f', T('female'), '', ob.sex === 'f') + '<label class="rz-chk sl-ob-preg' + (ob.sex === 'f' ? '' : ' off') + '"' + (ob.sex === 'f' ? '' : ' aria-hidden="true"') + '><input type="checkbox" id="obPreg"' + (ob.preg ? ' checked' : '') + (ob.sex === 'f' ? '' : ' disabled tabindex="-1"') + '><span>' + esc(T('preg')) + '</span></label>' + '<button type="button" class="rz-link bk-rclink" id="obUsed" data-act="obused">' + esc(T('obUsed')) + '</button>'; foot = ob.sex ? 'next' : 'next0'; }          // v123: homiladorlik qatori va «Keyinroq» tugmasi joyi oldindan ajratilgan — jins tanlanganda ekran sakramaydi
    if (OBID && (s === 2 || s === 3 || s === 4)) { var f = { 2: 'age', 3: 'height', 4: 'weight' }[s]; body = '<h2 class="rz-q">' + esc(T('o' + s + 'q')) + '</h2>' + '<p class="rz-p">' + esc(T('o' + s + 'h')) + '</p>' + '<div class="sl-ob-sld">' + obSlider(f) + '</div>'; }
    if (s === 5) { body = jobUi() && !ob.refine ? '<h2 class="rz-q">' + esc(T('jobQ')) + '</h2><p class="rz-p">' + esc(T('jobH')) + '</p>' + jobOpts(ob.job, 'objob') : '<h2 class="rz-q">' + esc(T('o5q')) + '</h2>' + [1, 2, 3, 4, 5].map(function (x) { return optBtn('obact', x, T('a' + x), T('a' + x + 'h'), ob.act === x); }).join(''); foot = ob.act ? 'next' : 'next0'; }          // v51: Android (qadam bor) — faqat ish turi
    if (s === 6) { var lock = S.restrictions(obProfile()).keepOnly; body = '<h2 class="rz-q">' + esc(T('o6q')) + '</h2>' + ['keep', 'slow', 'lose', 'gain'].map(function (g) { return optBtn('obgoal', g, T('g' + g), T('g' + g + 'H'), (ob.goal === g) || (lock && g === 'keep' && !ob.goal), lock && g !== 'keep'); }).join('') + (lock ? '<p class="rz-p warn">' + esc(T('gLocked')) + '</p>' : ''); foot = (ob.goal || lock) ? 'next' : 'next0'; }
    if (s === 7) { body = '<h2 class="rz-q">' + esc(T('obYq2')) + '</h2><p class="rz-p">' + esc(T('obYh2')) + '</p>' + (Y ? Y.chipsHtml(ob.yemay, 'obyntog') : '') + '<p class="rz-priv sl-ywarn">' + esc(T('obYwarn')) + '</p>'; foot = 'yemay'; }
    if (s === 8) {
      var impBn = ob.imp ? '<div class="sl-obimp" id="obImp" role="status"><b>' + esc(T('obImpT')) + '</b><span>' + esc(obImpSum()) + '</span><button type="button" class="rz-link" data-act="obimpedit">' + esc(T('obImpEdit')) + '</button></div>' : '';
      var pr = obProfile(); if (S.restrictions(pr).keepOnly) pr.goal = 'keep'; var pl = S.plan(pr);
      var gk = goalInfo(pl).kind, why = gk === 'keep' ? T('rWhyKeep', { tdee: fmt(pl.tdee) }) : T(gk === 'gain' ? 'rWhyGain' : 'rWhyLose', { tdee: fmt(pl.tdee), kg: dec(Math.abs(pl.kgPerWeek), 2), d: fmt(Math.abs(pl.target - pl.tdee)) });
      body = impBn + '<div class="sl-res7"><p class="rz-fl" style="text-align:center">' + esc(T('rT')) + '</p><div class="sl-big" aria-live="polite"><b id="obTarget">' + fmt(pl.target) + '</b><small> ' + T('kcal') + '</small></div><p class="rz-p">' + esc(why) + '</p>' +
        (pl.floorApplied ? '<p class="rz-p warn">' + esc(T('rFloor', { min: fmt(pl.floorMin), kg: dec(Math.abs(pl.kgPerWeek), 2) })) + '</p>' : '') +
        pl.notes.filter(function (n) { return n !== 'floor'; }).map(function (n) { return '<p class="rz-p warn">' + esc(T(n === 'preg' ? 'pregN' : n)) + '</p>'; }).join('') + (pl.doctor ? '<p class="rz-p warn"><b>' + esc(T('rDoc')) + '</b></p>' : '') +
        '<p class="rz-p">' + esc(T('rMacro', { p: pl.macros.p, f: pl.macros.f, c: pl.macros.c })) + '<br>' + esc(T('rWater', { n: pl.water.glasses, ml: fmt(S.waterGoalMl(pl.water.glasses)) })) + '</p><p class="rz-p sm">' + esc(T('disc')) + '</p></div>'; foot = 'start';
    }
    var first = ob.refine ? 2 : 1, dots = [1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<i class="' + (i === s ? 'on' : (i < s ? 'done' : '')) + '"></i>'; }).join('');
    var btn = foot === 'none' ? '' : foot === 'start' ? '<button type="button" class="rz-btn primary" data-act="obstart">' + esc(T(ob.refine ? 'save' : 'start')) + '</button>' : foot === 'yemay' ? '<button type="button" class="rz-btn primary" data-act="obnext" id="obYbtn">' + esc(T(ob.yemay.length ? 'obYgo' : 'obYno')) + '</button>' : '<button type="button" class="rz-btn primary" data-act="obnext"' + (foot === 'next0' ? ' disabled' : '') + '>' + esc(T('next')) + '</button>';
    nav = '<div class="sl-ob-nav">' + (s > first || (ob.refine && s === first) ? '<button type="button" class="sl-txtbtn sl-ob-back" data-act="obback">' + esc(T(ob.refine && s === first ? 'cancel' : 'back')) + '</button>' : '<span class="sl-ob-sp"></span>') + '<div class="rz-dots" aria-hidden="true">' + dots + '</div>' + '<span class="sl-ob-sp"></span></div>';
    var later = s === 1 ? '<button type="button" class="rz-btn ghost sl-ob-later' + (ob.sex ? '' : ' off') + '" data-act="oblater"' + (ob.sex ? '' : ' disabled aria-hidden="true" tabindex="-1"') + '>' + esc(T('obLater2')) + '</button>' : '';
    h = obLangHtml() + '<div class="sl-ob-body' + (an ? ' in-' + an : '') + '"><div class="sl-ob-in">' + impNote + body + '</div></div><div class="sl-ob-foot">' + btn + later + nav + '</div>';
    el.className = 'rz-onb sl-ob'; el.innerHTML = h; el.hidden = false; el.classList.remove('out'); if (SL) SL.mount(el);
    if (s === 8) kit.setNum($('#obTarget'), 0, planOfOb().target, { dur: 700 });
  }
  function planOfOb() { var pr = obProfile(); if (S.restrictions(pr).keepOnly) pr.goal = 'keep'; return S.plan(pr); }
  function obGo(step, an) { ob.step = step; ob.anim = an; showOnb(); }
  function obNext() {
    var s = ob.step;
    if (s === 1) { obGo(2, 'f'); return; }
    if (s === 2 || s === 3 || s === 4) { obGo(s + 1, 'f'); return; }
    if (s === 5) { obGo(6, 'f'); return; }
    if (s === 6) { if (!ob.goal) ob.goal = 'keep'; obGo(ob.refine ? 8 : 7, 'f'); return; }
    if (s === 7) { if (!ob.ycounted) { ob.ycounted = true; if (Y) Y.count(ob.yemay.length ? 'yemaydi_tanlandi' : 'yemaydi_hammasi'); } obGo(8, 'f'); return; }
  }
  function obBack() { var first = ob.refine ? 2 : 1; if (ob.refine && ob.step === first) { obClose(); return; } obGo(Math.max(first, ob.step === 8 && ob.refine ? 6 : ob.step - 1), 'b'); }
  function obPrefs() { var p = {}, l = ob && ob.yemay; if (l && l.length) { p.yemay = l.slice(); if (l.indexOf('baliq') > -1) p.baliqOff = true; } if (ob && ob.ycounted) p.yemayK = 1; return p; }
  function obFinish(pr, later) {                          // yangi foydalanuvchi: holat yaratiladi (saqlash formati o'zgarmagan)
    var n = S.emptyState(); if (S.restrictions(pr).keepOnly) pr.goal = 'keep'; n.prefs = obPrefs(); if (later) n.prefs.taxminiy = { t: Date.now(), n: 0 }; n.profile = pr; n.setup = true; n.created = Date.now(); n.trackStart = todayStr(); if (!later) S.addWeight(n, todayStr(), pr.weight);          // v68: «Keyinroq» — namunaviy vazn tarixga «birinchi o'lchov» bo'lib TUSHMAYDI
    if (Y) Y.count(later ? 'onboarding_keyinroq' : 'onboarding_tugadi');
    stEv('yangi_foydalanuvchi', STAT ? STAT.manba() : ''); stEv(later ? 'onboarding_keyinroq' : 'onboarding_tugadi');
    try { localStorage.setItem(OBT_LS, String(Date.now())); } catch (e) {}          // v66+: onboarding tugagan vaqt (faqat qurilmada; birinchi ovqatgacha vaqt GURUHI hisoblanadi, vaqt yuborilmaydi)
    st = n; try { localStorage.removeItem(LS_IMPORT); localStorage.removeItem(OLD[LS_IMPORT]); } catch (e) {} ob = null; seenFood = null; heroPrev = null; save(); loadDb(); try { if (STAT) STAT.faol(); } catch (e) {}
    var el = $('#rzOnb'); el.classList.add('out');
    wait(function () { el.hidden = true; el.classList.remove('out'); view = 'today'; enterNext = true; render(); try { var pt = sessionStorage.getItem('kf_taom'); if (pt) { sessionStorage.removeItem('kf_taom'); setTimeout(function () { taomOch(pt); }, 600); } } catch (e) {} var mn = $('#rzMain'); if (mn) mn.scrollTop = 0; window.scrollTo(0, 0); if (location.hash === '#boshlash') history.replaceState(null, '', location.pathname + location.search); if (introPending) setTimeout(introShow, 350); }, 260);
  }
  function obStart() { if (ob.refine) { obRefineSave(); return; } obFinish(obProfile(), false); }          // v50: tartib savoli onboarding'da YO'Q (standart — «Farqi yo'q»)
  function obLater() { if (!ob || !ob.sex) return; var d = obDef(ob.sex); obFinish({ sex: ob.sex, preg: ob.sex === 'f' && ob.preg, age: d.age, height: d.height, weight: d.weight, act: 2, goal: 'keep', goalWeight: null }, true); }
  /* «Me'yoringiz taxminiy» → aniqlashtirish (slayder ekranlari 2–6 + natija); mavjud holat saqlanadi, faqat profil yangilanadi */
  function obLock(on) { ['#rzMain', '.rz-nav'].forEach(function (q) { var e = $(q); if (e) { e.inert = on; if (on) e.setAttribute('aria-hidden', 'true'); else e.removeAttribute('aria-hidden'); } }); }
  function obClose() { var el = $('#rzOnb'); el.classList.add('out'); ob = null; wait(function () { el.hidden = true; el.classList.remove('out'); obLock(false); render(); }, 220); }
  function taxOpen() { var p = st.profile; ob = { step: 2, refine: true, sex: p.sex, preg: !!p.preg, age: String(Math.round(num(p.age))), height: String(Math.round(num(p.height))), weight: String(num(p.weight)).replace('.', ','), act: p.act, goal: p.goal, yemay: [], touched: { age: 1, height: 1, weight: 1 }, anim: null, counted: true, ycounted: true }; obLock(true); showOnb(); }
  function obRefineSave() {
    var r = obProfile(), np = { sex: r.sex, preg: r.preg, age: r.age, height: r.height, weight: r.weight, act: r.act, goal: r.goal, goalWeight: st.profile.goalWeight || null }; if (S.restrictions(np).keepOnly) np.goal = 'keep'; if (st.profile.tartib) np.tartib = st.profile.tartib; if (st.profile.protG) np.protG = st.profile.protG; if (st.profile.job) np.job = st.profile.job; if (st.profile.corr) np.corr = st.profile.corr;
    st.profile = np; var d = todayStr(); if (st.weights.length === 0 || Math.abs(S.currentWeight(st) - np.weight) > 0.04) S.addWeight(st, d, np.weight); prefs().taxminiy = null; save(); ob = null;
    var el = $('#rzOnb'); el.classList.add('out'); wait(function () { el.hidden = true; el.classList.remove('out'); obLock(false); render(); toast(T('saved'), null, true); }, 220);
  }
  /* «Taxminiy» belgisi: aniqlashtirilguncha doim turadi — Bugun'da aylana ostida kichik chip (joylashuvni siljitmaydi), Profil tepasida ixcham qator */
  function taxChipHtml() { return prefs().taxminiy ? '<div class="sl-taxrow"><button type="button" class="sl-taxchip" id="taxChip" data-act="taxgo">' + esc(T('txChip')) + ' ›</button></div>' : ''; }          // v70: «Hisobni sizga moslaymiz · Profilni to'ldirish ›»
  function taxRowHtml() { return prefs().taxminiy ? '<section class="rz-card sl-tax1" id="taxCard"><span>' + esc(T('txP')) + '</span><button type="button" class="rz-btn sm" data-act="taxgo">' + esc(T('txBtn')) + '</button></section>' : ''; }
  var tipsSess = false;                                   // shu seansda yo'l-ko'rsatkich bor edi/bo'ldi → bir martalik kartalar KEYINGI ochilishda (bir vaqtda chiqmaydi)
  var sessT0 = Date.now();
  function oneTimeOk() { return !!(st && st.setup && (st.created || 0) < sessT0 - 60000); }          // bir martalik kartalar (Yemaydiganlar) onboarding seansida emas, KEYINGI ochilishda
  if (SL) document.addEventListener('sldchange', function (e) {
    var d = e.detail || {}, f = OBID[d.id]; if (f && ob) { ob[f] = obFmt(f, d.value); ob.touched[f] = true; }
  });

  /* ---------- suv ---------- */
  function waterSheetHtml() {
    var t = todayStr(), x = S.dayOf(st, t) || { water: 0 }, pl = planNow(), glasses = pl.water.glasses, wi = wInfo(t), man = Math.min(glasses, x.water || 0), wl = Math.min(glasses, wi.glasses), h = shHead(T('wOpenT')) + '<div class="sl-glasses" role="group" aria-label="' + esc(T('wT')) + '">';
    for (var i = 0; i < glasses; i++) h += '<button type="button" class="sl-glass' + (i < wl ? ' on' : '') + (i >= man && i < wl ? ' dr' : '') + '" data-act="glass" data-i="' + i + '" data-d="' + (i < man ? 1 : 0) + '" aria-pressed="' + (i < wl) + '" aria-label="' + (i + 1) + '">' + glassSvg() + '</button>';
    return h + '</div><p class="rz-p sm" id="wsTxt">' + esc(T('wOf', { n: wl, m: glasses }) + ' · ' + fmt(wi.ml) + ' ' + ML()) + '</p><p class="rz-mut sm">' + esc(T('wHint')) + '</p>' + (wi.items.length ? '<div class="sl-wl" id="wList"><div class="rz-st">' + esc(T('wListT')) + '</div>' + drinkRowsHtml(wi) + '</div>' : '') + '<p class="rz-p sm sl-wnote">' + esc(T('wDrinkNote')) + '</p><div class="rz-actions"><button type="button" class="rz-btn ghost" data-act="xwater">' + esc(T('hHow')) + '</button><button type="button" class="rz-btn" data-act="sheetclose">' + esc(T('close')) + '</button></div>';
  }
  function openWaterSheet() { openSheet('water', waterSheetHtml(), { noFocus: true }); }
  function glassTap(i) {
    var t = todayStr(), x = S.ensureDay(st, t), pl = planNow(), n = (x.water === i + 1) ? i : i + 1; if (n > (x.water || 0)) stEv('suv_qoshildi'); S.setWater(st, t, n); save();
    var wi = wInfo(t), man = Math.min(n, pl.water.glasses), wl = Math.min(wi.glasses, pl.water.glasses);
    $$('.sl-glass').forEach(function (g, j) { var on = j < wl; g.classList.toggle('on', on); g.classList.toggle('dr', j >= man && on); g.setAttribute('aria-pressed', on); g.setAttribute('data-d', j < man ? 1 : 0); });
    var w = $('#wTxt'); if (w) w.innerHTML = '<b>' + fmt(wi.ml) + '</b><small> / ' + fmt(S.waterGoalMl(pl.water.glasses)) + ' ' + ML() + '</small>'; var wbr = $('#wBar i'); if (wbr) wbr.style.width = Math.round(Math.min(1, wi.ml / Math.max(1, S.waterGoalMl(pl.water.glasses))) * 100) + '%'; var sp = $('#wSplit'); if (sp) sp.textContent = T('wSplit', { w: fmt(wi.manual), d: fmt(wi.drink) }); var ws = $('#wsTxt'); if (ws) ws.textContent = T('wOf', { n: wl, m: pl.water.glasses }) + ' · ' + fmt(wi.ml) + ' ' + ML(); vib(10); afterWater(); jokeAfter('water'); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  }

  /* ---------- hodisalar ---------- */
  lpBind();
  root.addEventListener('click', function (e) {
    var lmenu = $('#rzLangMenu'), el = e.target.closest('[data-act]'), mm1 = $('#kqMM'); if (lmenu && !lmenu.hidden && !e.target.closest('#rzLangMenu, .rz-langwrap')) { lmenu.hidden = true; var lb0 = $('#rzLang'); if (lb0) lb0.setAttribute('aria-expanded', 'false'); }
    if (mm1 && !mm1.hidden && !e.target.closest('.kq-mw')) mealMenu(false);          // ovqat vaqti ro'yxati: tashqariga bosilsa yopiladi
    if (!el && TA) { var tcl = e.target.closest('.ta-cl'); if (tcl) { tcl.classList.toggle('open'); tcl.setAttribute('aria-expanded', String(tcl.classList.contains('open'))); return; } }          // v114 C: qisqartirilgan paragraf — bosilsa to'liq
    if (!el) return;
    var a = el.getAttribute('data-act');
    if (a !== 'langmenu' && lmenu) lmenu.hidden = true;
    var UA = { fmic: 'ovoz', fphoto: 'rasm', mnopen: 'menyu', yedoor: 'yeymiz', hafta: 'hafta', daycard: 'kunkarta' }; if (UA[a] && st && st.setup) used(UA[a]);          // birinchi hafta maslahati: o'zi ishlatgan funksiya o'tkazib yuboriladi
    if (kit.act(a, el)) return;
    if (Y && Y.act(a, el, e)) return;
    if (MQ && /^rj/.test(a || '') && MQ.act(a, el)) return;
    if (R && R.act(a, el, e)) return;
    if (IN && IN.act(a)) return;
    switch (a) {
      case 'tab': kit.hideToast(); if (view !== viewOf(el.getAttribute('data-v'))) { view = viewOf(el.getAttribute('data-v')); selDay = null; wkOff = 0; enterNext = true; var mm = $('#rzMain'); if (mm) mm.scrollTop = 0; } render(); break;
      case 'add': case 'fab': openAdd({ date: selDay && view === 'today' ? selDay : (view === 'history' && foodDay ? foodDay : todayStr()) }); break;          // Bugun «Qo'shish» va Tarix «+» — bitta oqim
      case 'fwtry': fwTry(el.getAttribute('data-fk')); break;
      case 'fwx': fwDone(el.getAttribute('data-fk')); render(); break;
      case 'feat': { var fk0 = el.getAttribute('data-fk'); closeFeats(true); feat(fk0); break; }
      case 'ftopen': if (view !== 'more') { view = 'more'; selDay = null; enterNext = true; } render(); break;
      case 'gcno': try { localStorage.setItem('kalki_fit_gcard', String(Date.now())); } catch (e) {} render(); break; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'ftpath': ftPath = el.getAttribute('data-p'); ftEl.dr.innerHTML = ftDrawerHtml(); ftEl.dr.scrollTop = 0; { var f1 = ftEl.dr.querySelector('.ft-bk'); if (f1) try { f1.focus({ preventScroll: true }); } catch (e) {} } break; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'ftback': ftPath = null; ftEl.dr.innerHTML = ftDrawerHtml(); ftEl.dr.scrollTop = 0; { var f2 = ftEl.dr.querySelector('.ft-pt'); if (f2) try { f2.focus({ preventScroll: true }); } catch (e) {} } break; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'ftclose': closeFeats(); break;
      case 'ftintro': closeFeats(true); if (IN && !IN.isOpen()) IN.show(function () { try { localStorage.setItem(INTRO_K, '1'); } catch (e) {} render(); }); break; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'wopen': openWaterSheet(); break;
      case 'wadd': { stEv('suv_qoshildi'); var t9 = todayStr(), x9 = S.ensureDay(st, t9), w0 = wInfo(t9).ml; S.setWater(st, t9, x9.water + 1); commit(); vib(10); waterFx(w0); afterWater(); jokeAfter('water'); break; }
      case 'theme': { prefs().theme = el.getAttribute('data-t'); save(); applyTheme(); render(); break; }
      case 'xkcal': if (KP && el.id === 'kcalBtn') KP.poke(); openKcalHow(); break; case 'xmacro': openExplainMacro(); break; case 'xfiber': openExplainFiber(); break; case 'xsifat': openSifat(); break; case 'xwater': openExplainWater(); break; case 'xsteps': openExplainSteps(); break; case 'xweight': openExplainWeight(); break; 
      case 'glass': glassTap(+el.getAttribute('data-i')); break;
      case 'updgo': if (upd) { try { KalkiNative.openUrl(location.origin + upd.apk); } catch (e) {} } break; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'updlater': if (upd) { try { localStorage.setItem(UPD_KEY, JSON.stringify({ c: +upd.versionCode, t: Date.now() })); } catch (e) {} upd = null; var uc = $('#updCard'); if (uc) uc.remove(); } break; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'addsteps': stepsOpen(); break;  case 'qahc': if (QA && QA.hcInstall) { qaFlow = 'hc'; QA.hcInstall(); } break; case 'qafit': if (QA && QA.fitInstall) QA.fitInstall(); break; case 'qaulash': qaAsk(); break; case 'qafix': qaFix(); break; case 'qaset': qaOpenSettings(); break; case 'qawatch': qaWatchOpen(); break; case 'xqopen': xsOpen('qadam'); break; case 'xqsave': xqSave(); break; case 'qahcset': if (QA && QA.hcInstall) QA.hcInstall(); break; case 'qawconn': kit.closeSheet(); qaAllow(false, true); break; case 'qarecheck': qaRecheck(); break; case 'pushfix': pushFix(); break;
      case 'vertap': verTap(); break; case 'diagcopy': { var dt = $('#diagTxt'); if (dt) { try { navigator.clipboard.writeText(dt.textContent).then(function () { toast(T('diagOk')); }, function () { selAll(dt); }); } catch (e) { selAll(dt); } } break; } case 'qayes': qaAllow(true); break; case 'qalater': prefs().qa = 'later'; save(); kit.closeSheet(); render(); break; case 'qatog': qaToggle(el.getAttribute('data-v') === '1'); break; case 'stepgoal': openGoal(); break; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'key': {
        var k = el.getAttribute('data-k'), ks = kit.sheetKind();
        if (ks === 'steps') { sp.val = kit.padApply(sp.val, k, { max: 6 }); spUpdate(); vib(5); }          // kunlik qadam maqsadi
        else if (ks === 'weight') { wf.val = kit.padApply(wf.val, k, { max: 3, dec: 1 }); $('#wfNum').textContent = wf.val || '0'; vib(5); }
        break; }
      case 'spsave': spSave(); break; case 'addweight': openWeight(); break; case 'wfsave': wfSave(); break;
      case 'editprof': openProfile(); break;
      case 'wper': { plPrefs().per = el.getAttribute('data-k'); save(); render(); break; }
      case 'plwater': { plPrefs().water = 1; save(); render(); break; }          // «1-hafta: suv» izohi — bir marta; yopsa qayta chiqmaydi
      case 'jkx': jokeHide(); break;
      case 'jbopen': openJob(); break;
      case 'jbno': { if (isNativeApp() || qaOn()) prefs().jobAsked = 1; else prefs().jbDay = todayStr(); save(); render(); break; }
      case 'jbpick': { if (jv) { jv.sel = el.getAttribute('data-v'); setSheet(jobSheetHtml()); } break; }
      case 'jbok': { if (jv && jv.sel) { st.profile.job = jv.sel; prefs().jobAsked = 1; if (jv.web) prefs().qm = 'on'; jv.ok = 1; kit.closeSheet(); heroPrev = null; commit(); vib(); toast(T('jbDone'), null, true); } break; }
      case 'adyes': { if (adS) { st.profile.corr = adS.corr; prefs().adT = Date.now(); heroPrev = null; commit(); vib(); toast(T('adOn'), null, true); } break; }
      case 'adno': { prefs().adT = Date.now(); save(); render(); break; }
      case 'corroff': { delete st.profile.corr; heroPrev = null; commit(); vib(); toast(T('pfCorrDone'), null, true); break; }
      case 'objob': { ob.job = el.getAttribute('data-v'); ob.act = S.LIM.JOB_ACT[ob.job]; showOnb(); break; }
      case 'pejob': { peRead(); pe.job = el.getAttribute('data-v'); peRepaint(); break; }
      case 'plato': openPlato(); break;
      case 'ttopen': openTartib(); break;
      case 'pftile': pfField(el.getAttribute('data-k')); break;
      case 'ttno': { prefs().ttAsked = 1; save(); render(); break; }
      case 'ttpick': { if (tv) { tv.sel = el.getAttribute('data-k'); var sh0 = $('#rzSheet'), sc0 = sh0.scrollTop; setSheet(ttSheetHtml()); sh0.scrollTop = sc0; } break; }
      case 'ttsave': { if (tv) { ttSet(tv.sel); kit.closeSheet(); commit(); vib(); toast(T('saved'), null, true); } break; }
      case 'protg': openProtG(); break;
      case 'pgm': { if (pgv) { pgv.g = Math.max(60, Math.min(250, pgv.g + +el.getAttribute('data-d'))); var sh1 = $('#rzSheet'), sc1 = sh1.scrollTop; setSheet(pgSheetHtml()); sh1.scrollTop = sc1; } break; }
      case 'pgsave': { if (pgv) { st.profile.protG = pgv.g; kit.closeSheet(); commit(); vib(); toast(T('saved'), null, true); } break; }
      case 'pgauto': { delete st.profile.protG; kit.closeSheet(); commit(); vib(); toast(T('saved'), null, true); break; }
      case 'pltry': { var kk = el.getAttribute('data-k'); if (plCheckSet(kk)) stEv('plato_belgi', kk.replace(/_.*/, '')); vib(); save(); plRefresh(); plResched(); break; }
      case 'plrem': { var pq = plPrefs(); pq.rem = !pq.rem; pq.remD = todayStr(); save(); plRefresh(); if (pq.rem) { toast(T('plRemOn'), null, true); var px = plRemTxt(); if (NAT && NS.perm !== 'granted' && px) NAT.notif.enable({ id: PL_ID, day: (S.weekdayIdx(todayStr()) + 1) % 7, hour: 12, title: 'KalkiFit', body: natTr(T('plRemToast', { x: px })), url: (lang === 'ru' ? '/ru/kalkifit' : '/kalkifit') + '?plato=1' }).then(function (r) { if (r === 'on') NS.perm = 'granted'; else if (r === 'denied') NS.perm = 'denied'; }).catch(function () {}); else plResched(); } else plResched(); break; }
      case 'plsrc': { if (pv) { pv.src = !pv.src; plRefresh(); } break; }
      case 'plgoal': { kit.closeSheet(); setTimeout(openProfile, 260); break; }
      case 'pesex': { peRead(); pe.sex = el.getAttribute('data-v'); if (pe.sex === 'm') pe.preg = false; peRepaint(); break; }
      case 'peact': peRead(); pe.act = +el.getAttribute('data-v'); peRepaint(); break;
      case 'pegoal': if (el.getAttribute('aria-disabled') !== 'true') { peRead(); pe.goal = el.getAttribute('data-v'); peRepaint(); } break;
      case 'pesave': peSave(); break;
      case 'fmic': if (el.id === 'micBtn' && Date.now() - vHoldT < 1500) break; voiceStart(); break; case 'vstop': voiceCancel(); kit.closeSheet(); break; case 'vdone': voiceFinish(); break; case 'vtext': openText(fd && fd.date); break;
      case 'weeks': weeksOpen(); break;
      case 'hafta': if (kit.sheetKind() === 'weeks') kit.closeSheet(); openWeek(el.getAttribute('data-end') || null); break; case 'hwtog': hwToggle(el.getAttribute('data-v') === '1'); break;
      case 'daycard': openDayCard(); break; case 'kcgo': kcShare(); break;
      case 'share': openShare(); break; case 'shgo': shGo(false); break; case 'shdl': shGo(true); break;
      case 'dayend': { var t0 = todayStr(), r0 = S.finishDay(st, t0, t0); if (r0.why === 'empty') break; commit(); toast(T(r0.ok ? 'deDone' : 'deLow'), function () { if (st.days[t0]) delete st.days[t0].done; commit(); }, r0.ok); if (r0.ok) jokeAfter('dayend'); setTimeout(function () { kxShow(false); }, 400); break; }
      case 'export': doExport(); break; case 'import': bk.restoreSheet(); break; case 'wipe': wipe(); break;
      case 'tips': prefs().tipsDone = false; save(); view = 'today'; enterNext = true; var m0 = $('#rzMain'); if (m0) m0.scrollTop = 0; render(); break;
      case 'about': aboutOpen(true); break;
      case 'apk': { window.location.href = lang === 'ru' ? '/ilova/?lang=ru' : (isCyr() ? '/ilova/?lang=cyr' : '/ilova/'); break; }
      case 'jclose': { stEv('hazil_yopildi'); hazilStore().jx = todayStr(); saveQuiet(); var jl = $('#jLine'); if (jl) jl.remove(); break; }
      case 'hide': { var hk = el.getAttribute('data-k'); prefs()['h_' + hk] = Date.now(); if (hk === 'backup') prefs().bkN = (prefs().bkN || 0) + 1; stEv('zaxira_eslatma', 'keyinroq'); commit(); break; }
      case 'bkgoogle': stEv('zaxira_eslatma', 'google'); akk.load(true, function () { if (!akk.enabled()) return; if (isNativeApp() && akk.google && akk.google()) akk.act('akkgoogle'); else akk.act('akk'); }); break;
      case 'hideweek': prefs().weekHide = todayStr(); commit(); break;
      case 'font': { var big = el.getAttribute('data-f') === 'b'; document.documentElement.classList.toggle('fs-big', big); try { if (big) localStorage.setItem('kalki_fs', 'big'); else localStorage.removeItem('kalki_fs'); } catch (x) {} render(); break; }
      case 'langmenu': { var lm2 = langMenuEl(), lb = el.closest('#rzLang') || el, op = lm2.hidden; if (op) { var r = lb.getBoundingClientRect(), rr = root.getBoundingClientRect(); lm2.style.top = Math.round(r.bottom - rr.top + 6) + 'px'; lm2.style.right = Math.max(8, Math.round(rr.right - r.right)) + 'px'; } lm2.hidden = !op; lb.setAttribute('aria-expanded', op ? 'true' : 'false'); } break;
      case 'lang': { var l = el.getAttribute('data-l'); stEv('til_tanlandi', l); l = el.getAttribute('data-l'); var tgt = document.getElementById(l === 'cyr' ? 'langCyr' : (l === 'ru' ? 'langRu' : 'langUz')); if (tgt) tgt.click(); break; }
      case 'dprev': foodDay = Dt.addDays(foodDay || todayStr(), -1); render(); break;
      case 'dnext': if ((foodDay || todayStr()) < todayStr()) { foodDay = Dt.addDays(foodDay || todayStr(), 1); render(); } break;
      case 'addto': openAdd({ meal: el.getAttribute('data-m'), date: el.getAttribute('data-d') }); break;
      case 'addtext': openText(el.getAttribute('data-d')); break;
      case 'pickfav': openAdd({ date: el.getAttribute('data-d'), food: el.getAttribute('data-id') }); break;
      case 'editfood': openEdit(el.getAttribute('data-d'), +el.getAttribute('data-id')); break;
      case 'mlmore': mlOpen[el.getAttribute('data-d') + el.getAttribute('data-m')] = true; render(); break;
      case 'mlless': delete mlOpen[el.getAttribute('data-d') + el.getAttribute('data-m')]; render(); break;
      case 'mlgrp': { var gh = mlGrpHtml(el.getAttribute('data-d'), el.getAttribute('data-ids').split(',').map(Number)); if (gh) openSheet('mlgrp', gh); break; }          // v63: birlashgan qator — alohida yozuvlar
      case 'mlgdel': {
        var gd = el.getAttribute('data-d'), gid = +el.getAttribute('data-id'), gl = el.closest('.ml-gl'), left = gl ? gl.getAttribute('data-ids').split(',').map(Number).filter(function (i) { return i !== gid; }) : [], grm = S.removeFood(st, gd, gid); if (!grm) break;
        commit(); vib(); if (left.length >= 2) setSheet(mlGrpHtml(gd, left)); else kit.closeSheet();
        toast(T('del1'), function () { S.restoreFood(st, gd, grm); commit(); }, true); break;
      }
      case 'dkpick': dkPick(el.getAttribute('data-kod')); break;
      case 'pickfood': { var pk0 = el.getAttribute('data-pick'); var pr0 = el.getAttribute('data-pre'); pickFood(el.getAttribute('data-id'), pk0 ? JSON.parse(pk0) : null, pr0 ? JSON.parse(pr0) : null); break; }
      case 'calinfo': openSheet('calinfo', shHead(T('calInfoT')) + '<p class="rz-p">' + esc(T('calNote')) + '</p><p class="rz-p sm">' + esc(T('deHint')) + '</p>' + okBtn()); break;
      case 'fcrasm': fcUse('rasm'); feat('rasm'); break;
      case 'fcovoz': fcUse('ovoz'); feat('ovoz'); break;
      case 'fcqid': fcUse('qidiruv'); feat('yozish'); break;
      case 'fcchip': fcChipAdd(+el.getAttribute('data-i')); break;
      case 'fcx': fcLater(); break;
      case 'rlgoogle': stEv('ai_sorov', 'rasm.limit.akkaunt_bosildi'); if (fd) fd.phLim = null; kit.closeSheet(); akk.load(true, function () { if (akk.enabled()) akk.act('akk'); }); break;
      case 'rlqid': if (fd) fd.phLim = null; openAdd({}); break;
      case 'fquick': quickAdd(el.getAttribute('data-d'), +el.getAttribute('data-i'), el.getAttribute('data-fk')); break;
      case 'pwmore': { var o8 = pwO(); o8.pmore = !o8.pmore; var pm = $('#pwMore'); if (pm) pm.hidden = !o8.pmore; el.setAttribute('aria-expanded', !!o8.pmore); break; }          // «›» CSS bilan buriladi (aria-expanded)
      case 'qnai': { var q1 = fd.q; openText(null, true); fd.txt = q1; setSheet(textHtml()); txGo(); break; }          // v73: topilmadi → matn ekrani (AI yuborilishi haqida izoh va «AI bilan aniqlash» tugmasi — tasdiq shu yerda)
      case 'fqai': { var q0 = fd.q; openText(null, true); fd.txt = S.respace(q0, allFoods(), {}); setSheet(textHtml()); txGo(); setTimeout(function () { if (fd && fd.missing && fd.missing.length && navigator.onLine !== false) txAi(); }, 80); break; }
      case 'fcustom': { var qv = $('#fdQ'); openCustom(qv ? qv.value : ''); break; }
      case 'cusave': cuSave(); break;
      case 'lbphoto': openLbl('rasm'); break;
      case 'scopen': scOpen(); break;
      case 'scback': scStop(); backToSearch(); break;
      case 'scgo': scManual(); break;
      case 'scagain': scOpen(); break;
      case 'scphoto': scPhoto(); break;
      case 'scnflbl': stEv('shtrix', 'yorliqqa_otdi'); openLbl('rasm'); if (fd.lb && fd.sc) fd.lb.bc = fd.sc.kod; break;
      case 'scnfman': openLbl('qolda', '', '100'); if (fd.lb && fd.sc) fd.lb.bc = fd.sc.kod; break;
      case 'rclbl': kit.closeSheet(); openAdd({}); openLbl('rasm'); break;
      case 'lbman': { var nm0 = fd && fd.lb ? (lbKeep(), fd.lb.nom) : null; openLbl('qolda', nm0, '100'); break; }
      case 'lbback': if (fd.lb && fd.lb.src === 'rasm' && fd.lb.step === 'form' && !fd.lb.ai) { lbKeep(); fd.lb.step = 'pick'; lbRefresh(); } else backToSearch(); break;
      case 'lbb': lbKeep(); fd.lb.b = el.getAttribute('data-b'); lbRefresh(); lbPaint(); break;
      case 'lbfile': phFromFile(); break; case 'lbcam': lbNativePick('CAMERA'); break; case 'lbgal': lbNativePick('PHOTOS'); break;
      case 'fback': if (fd.yBack) { var yb = fd.yBack; fd = null; if (yb === 'f') Y.fishBack(); else Y.yBack(); } else if (fd.editId != null) kit.closeSheet(); else backToSearch(); break;
      case 'ffav': { var on = S.toggleFav(st, fd.favId || fd.food.id); save(); var b = $('[data-act=ffav]'); b.classList.toggle('fav', on); b.setAttribute('aria-pressed', on); toast(T(on ? 'favOn' : 'favOff')); break; }
      case 'funit': { var o1 = pwO(), nu = el.getAttribute('data-u'), wasV = !!vOf(o1.unit); if (nu !== o1.unit) pwSetUnit(o1, nu); if (wasV || vOf(nu)) pwScreen(); else pwUpdate(); break; }
      case 'fqty': { var o2 = pwO(); pwSetQty(o2, o2.qty + (+el.getAttribute('data-s')) * pwStep(o2)); pwUpdate(); vib(5); break; }
      case 'fmeal': fd.meal = el.getAttribute('data-m'); (function () { var mv = $('#fdMealV'); if (mv) mv.textContent = mealName(fd.meal); var tp = $('[data-act=tplsave]'); if (tp) tp.setAttribute('data-m', fd.meal); })(); $$('[data-act=fmeal]').forEach(function (b) { var on3 = b === el; b.classList.toggle('on', on3); b.setAttribute('aria-pressed', on3); });  pwUpdate(); break; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'fmeal2': { var x2 = S.dayOf(st, fd.date), e2 = x2 && x2.food.filter(function (y) { return y.id === fd.editId; })[0]; if (e2) { e2.meal = el.getAttribute('data-m'); save(); kit.closeSheet(); render(); } break; }
      case 'fmeal3': fd.meal = el.getAttribute('data-m'); $$('[data-act=fmeal3]').forEach(function (b) { var on4 = b === el; b.classList.toggle('on', on4); b.setAttribute('aria-pressed', on4); }); break; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'fsave': fSave(); break; case 'fdel': fDelete(); break;
      case 'itamb': { var ia = fd.items[+el.getAttribute('data-i')], aa = ambList(ia), ox = aa && aa.opts[+el.getAttribute('data-k')]; if (!ox) break; ia.unit = ox.unit; ia.qty = ox.qty; ia.aq = false; ia.ed = true; itSync(ia); if (fd.mode === 'photo') phRefresh(); else txRefresh(); break; }
      case 'txgo': txGo(); break; case 'txai': txAi(); break; case 'txsave': txSave(); break;
      case 'pwmeal': { fd.pmeal = !fd.pmeal; pwScreen(); break; }
      case 'exadd': openEx(null); break;
      case 'exshot': xsOpen(); break; case 'xspick': xsPick(); break; case 'xsgo': xsGo(); break; case 'xsrm': { var xi = +el.getAttribute('data-i'); if (xs && xs.files[xi]) { try { URL.revokeObjectURL(xs.files[xi].u); } catch (x) {} xs.files.splice(xi, 1); xsRefresh(); } break; }
      case 'xct': { if (xc) { xc.t = el.getAttribute('data-v'); xc.wk = false; xc.manual = false; xcCalc(); xcApply(); } break; } case 'xckt': { if (xc) { xc.kt = el.getAttribute('data-v'); xc.manual = false; xcCalc(); xcApply(); } break; } case 'xcsave': xcSave(); break; case 'xcdel': { if (xc && xc.id) exDel(xc.id, xc.d0); break; }
      case 'exedit': { if (el.__sw) { el.__sw = 0; break; } openEx(el.getAttribute('data-id'), el.getAttribute('data-d')); break; }
      case 'ext': { if (exv) { exv.t = el.getAttribute('data-v'); exApply(exv.t); } break; }
      case 'exmin': { if (exv) { exv.min = +el.getAttribute('data-v'); exApply(); } break; }
      case 'exstep': { if (exv) { exv.min = Math.max(5, Math.min(180, exv.min + (+el.getAttribute('data-s') || 0))); exApply(); } break; }
      case 'exlv': { if (exv) { exv.lv = +el.getAttribute('data-v'); exApply(); } break; }
      case 'exsave': exSave(); break;
      case 'exdel': { if (exv && exv.id) exDel(exv.id, exv.d); break; }
      case 'stepin': openStepIn(); break;
      case 'sid': { if (siv) { siv.d = el.getAttribute('data-v'); setSheet(stepInHtml()); } break; }
      case 'sisave': stepInSave(); break;
      case 'stepwatch': openStepIn(null, 'karta'); break;
      case 'sirec': { var si0 = $('#siN'); if (si0) { si0.value = el.getAttribute('data-v'); try { si0.focus(); } catch (e) { } } break; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'smantog': { var on0 = el.getAttribute('data-v') === '1'; prefs().sman = on0 ? 1 : 0; stEv('qadam_soat', on0 ? 'rejim_yoqildi' : 'rejim_ochirildi'); save();
        if (on0 && NAT && NAT.notif && NAT.notif.ok() && NS.perm !== 'granted') NAT.notif.askPerm().then(function (p) { NS.perm = p; swNotifSync(); render(); }); else swNotifSync(); render(); break; }
      case 'swremtog': { var swR = prefs().swRem || (prefs().swRem = {}); swR.on = el.getAttribute('data-v') === '1'; save(); swNotifSync(); render(); break; }
      case 'hcEon': hcEon(); break;
      case 'lmok': { delete prefs().limShow; save(); render(); break; }
      case 'exlist': openExList(); break; case 'xkform': openExplainKcal(); break; case 'exwhy': { var wy = $('#exWhy'); if (wy) { wy.hidden = !wy.hidden; el.setAttribute('aria-expanded', !wy.hidden); } break; }
      case 'vtxedit': fd.vEdit = 1; setSheet(textHtml()); break;
      case 'aftz': { var tc = AF && AF.todayCard(); if (tc) AF.open({ from: 'kun', id: tc.id, pick: el.getAttribute('data-v') }); break; }
      case 'crdgo': crdGo(el.getAttribute('data-k')); break; case 'crdno': crdMark(el.getAttribute('data-k'), false); render(); break; case 'crdcopy': inst.copyData(); break;
      case 'txdel': aiFMark('ochirildi'); fd.items.splice(+el.getAttribute('data-i'), 1); txRefresh(); break;
      case 'yesam': openYesam(); break;
      case 'ypick': yPick(el.getAttribute('data-id')); break;
      case 'yback': yd.food = null; setSheet(ySearchHtml()); yRefresh(); break;
      case 'yunit': { var yu = el.getAttribute('data-u'); if ((yu === 'g100') !== (yd.unit === 'g100')) yd.qty = yu === 'g100' ? 100 : 1; yd.unit = yu; $$('[data-act=yunit]').forEach(function (b) { var on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); yUpdate(); break; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'yqty': { var ys = yd.unit === 'g100' ? 25 : 0.5, yq = yd.qty + (+el.getAttribute('data-s')) * ys; yd.qty = Math.max(ys, Math.min(yd.unit === 'g100' ? 3000 : 50, Math.round(yq * 100) / 100)); yUpdate(); vib(5); break; }
      case 'fphoto': if (navigator.onLine !== false) { if (phNative()) { phChooser(); break; } phFromFile(); } break;      // ilovada: o'z tanlov oynamiz (Galereyadan / Rasmga olish / Fayllardan), vebda — fayl tanlash
      case 'fphotog': phNativePick('PHOTOS'); break; case 'fphotoc': phNativePick('CAMERA'); break; case 'fphotof': phFromFile(); break;
      case 'phalt': aiFMark('tahrir'); phAlt(+el.getAttribute('data-i'), +el.getAttribute('data-k')); break; case 'phfind': aiFMark('tahrir'); phFind(+el.getAttribute('data-i')); break; case 'phpick': phPick(+el.getAttribute('data-i'), el.getAttribute('data-id')); break; case 'phfindx': fd.mode = 'photo'; setSheet(phHtml()); break;
      case 'itedit': aiFMark('tahrir'); itemOpen(+el.getAttribute('data-i'), fd.mode === 'photo' ? 'photo' : (fd.mode === 'tpl' ? 'tpl' : 'text')); break;
      case 'pwdone': itemBack(); break;
      case 'mkopen': openMk(el.getAttribute('data-m')); break;
      case 'lolaav': { lolaSet(el.getAttribute('data-id')); if (IN && IN.isOpen && IN.isOpen() && IN.redraw) IN.redraw(); else render(); break; }
      case 'lolaism': { var inp = $('#lolaIsmIn'), liR = lolaIsmOk(inp ? inp.value : ''), er = $('#lolaIsmErr'); if (liR.e) { if (er) { er.textContent = T('lolaE_' + liR.e); er.hidden = false; } if (inp) inp.setAttribute('aria-invalid', 'true'); break; } lolaSet(null, liR.ok === lolaCfg().def ? null : liR.ok); stEv('lola', 'ism'); toast(T('lolaOk')); if (IN && IN.isOpen && IN.isOpen() && IN.redraw) IN.redraw(); else render(); break; }
      case 'lolaans': { var LQ = lolaSt(), ta = todayStr(); if (LQ.q && LQ.q.d === ta && !LQ.q.a) { var av = el.getAttribute('data-a'); LQ.q.a = av; LQ.q.at = Date.now(); LQ.fx = { d: ta, soft: av === 'bad', full: av === 'yes', hungry: av === 'no' }; lolaSave(); stEv('lola', 'javob.' + LQ.q.id + '.' + av); var mq0 = mslP(); mq0.n = -1; } render(); break; }
      case 'lolaqx': { var LX = lolaSt(); if (LX.q && LX.q.d === todayStr()) { LX.q.a = 'x'; LX.qpause = Dt.addDays(todayStr(), 4); lolaSave(); stEv('lola', 'savol_yopildi'); } render(); break; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'fkx': if (KD && KD.fk) { toast(T('fkDemo')); break; } { var fkM1 = fkP(), fkE1 = fkEnd(); if (fkE1) fkM1.x = fkE1; stEv('faollik', 'yopildi'); save(); render(); break; }
      case 'fka': fkDo('a'); break;
      case 'fkq': fkDo('q'); break;
      case 'fkpick': { var fkG0 = el.getAttribute('data-g'); [].forEach.call(document.querySelectorAll('#fkCard [data-act=fkpick][data-g=' + fkG0 + ']'), function (b) { b.setAttribute('aria-checked', b === el ? 'true' : 'false'); b.classList.toggle('on', b === el); }); var fkSv = $('#fkCard [data-act=fkqsave]'); if (fkSv) fkSv.disabled = document.querySelectorAll('#fkCard [data-act=fkpick][aria-checked=true]').length < 2; break; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'fkqsave': if (KD && KD.fk) { toast(T('fkDemo')); break; } { var fkE2 = fkEnd(), fkM2 = fkP(), fkPe = $('#fkCard [data-g=ex] [aria-checked=true]'), fkPs = $('#fkCard [data-g=st] [aria-checked=true]'); if (fkE2 && fkPe && fkPs) { fkM2.ans[fkE2] = { ex: +fkPe.getAttribute('data-v'), steps: +fkPs.getAttribute('data-v') }; Object.keys(fkM2.ans).sort().slice(0, -6).forEach(function (k) { delete fkM2.ans[k]; }); stEv('faollik', 'savol.javob'); toast(T('fkQok')); save(); render(); } break; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'exx': { var xtM1 = xtP(), xtC1 = $('#exCard'), xtI1 = xtC1 && xtC1.getAttribute('data-ex'); if (xtI1 && xtM1.x.indexOf(xtI1) < 0) { xtM1.x.push(xtI1); stEv('ekstremal', 'yopildi.' + xtI1); } save(); render(); break; }
      case 'mslx': { var mq = mslP(); if (mq.cur) { mq.dis.push(mq.cur); stEv('maslahat', 'yopildi.' + mq.cur); mq.cur = null; } save(); render(); break; }
      case 'mslgo': { var mq2 = mslP(); stEv('maslahat', 'chip_bosildi.' + (mq2.cur || '')); openAdd({ grp: el.getAttribute('data-g') }); break; }
      case 'lolaset': { prefs().lolaSeen = 1; save(); kit.hideToast(); view = 'profile'; selDay = null; enterNext = true; render(); setTimeout(function () { var c = $('#mslSet'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); }, 80); break; }          // v123: «Maslahatchini sozlash» → Profil → Maslahatchi
      case 'mslmode': { prefs().mslMode = el.getAttribute('data-v'); stEv('maslahat', 'sozlama.' + prefs().mslMode); save(); remWebSync(true); try { remSchedule(); } catch (e) { } render(); break; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'tahlil': openTahlil(); break;
      case 'tlf': stEv('tahlil', 'topilma_bosildi.' + el.getAttribute('data-k')); break;
      case 'tlshare': openTlShare(); break; case 'tsgo': tsRun('ulashish'); break; case 'tssave': tsRun('saqlash'); break;
      case 'kunxulosa': kxShow(false); break;
      case 'kxx': prefs().kxClosed = todayStr(); save(); render(); break;
      case 'obused': ob.used = true; ob.anim = 'f'; showOnb(); break;
      case 'obusedx': ob.used = false; ob.anim = 'b'; showOnb(); break;
      case 'obusedacc': akk.act('akk', { getAttribute: function () { return 'onb'; } }); break;
      case 'obusedcode': bk.act('bkcodeopen'); break;
      case 'remtog': if (el.getAttribute('data-v') === '1') remEnable('profil'); else remDisable(); break; case 'remyes': remEnable('taklif'); break; case 'remno': { remP().ask = todayStr(); stEv('eslatma', 'taklif.yopildi'); commit(); break; } case 'remmeal': { var rm = remP(), mk = el.getAttribute('data-m'); rm.m = rm.m || {}; var cur = remC().m[mk]; rm.m[mk] = { on: !cur.on, t: cur.t }; remChanged(); break; } case 'remfull': { delete remP().sp; remP().log = {}; if (NAT) remChanged(); else { save(); remWebSync('toliq'); render(); } toast(T('remOnT'), null, true); break; } case 'remfix': remFix(); break; case 'remhow': remHowSheet(remMode()); break; case 'remrec': { var rcEl = $('#fdRecent'); if (rcEl) rcEl.scrollIntoView({ block: 'start', behavior: 'smooth' }); break; }
      case 'bxgo': bxGo(el.getAttribute('data-g')); break; case 'bxx': { var bc0 = bxPf().cur; if (bc0) bc0.x = 1; stEv('bixil', 'yopildi'); save(); render(); break; } case 'bxoff': { var bb = bxPf(); bb.off = 1; if (bb.cur) bb.cur.x = 1; stEv('bixil', 'ochirildi'); save(); render(); toast(T('bxOffT')); break; } case 'bxtog': { var bt = bxPf(), on1 = el.getAttribute('data-v') === '1'; if (on1) delete bt.off; else bt.off = 1; stEv('bixil', on1 ? 'yoqildi' : 'ochirildi'); commit(); break; }
      case 'fad': { var o4 = pwO(), k4 = el.getAttribute('data-k'), v4 = +el.getAttribute('data-v'), a4 = Object.assign({}, o4.ad || {}); if (k4 === 'sh') a4.sh = v4; else a4[k4] = a4[k4] ? 0 : 1; o4.ad = S.adClean(a4); pwUpdate(); vib(5); break; }
      case 'pwq': { var o3 = pwO(), u3 = el.getAttribute('data-u'), sw3 = u3 && u3 !== o3.unit && (!!vOf(u3) || !!vOf(o3.unit)); if (u3) o3.unit = u3; pwSetQty(o3, +el.getAttribute('data-v')); if (sw3) pwScreen(); else pwUpdate(); vib(5); break; }
      case 'pwgram': { var o9 = pwO(), w9 = !!vOf(o9.unit); if (o9.unit !== 'g100') { pwSetUnit(o9, 'g100'); if (w9) pwScreen(); else pwUpdate(); } var qi9 = $('#fdQty'); if (qi9) { try { qi9.focus(); qi9.select(); } catch (x) {} } break; }
      case 'qmeal': mealMenu($('#kqMM') && $('#kqMM').hidden); break;
      case 'qmealset': mealSet(el.getAttribute('data-m')); break;
      case 'fadd': { var pk1 = el.getAttribute('data-pick'); addNow(el.getAttribute('data-id'), pk1 ? JSON.parse(pk1) : null, el.getAttribute('data-fk'), el.getAttribute('data-src'), el.getAttribute('data-pre') ? JSON.parse(el.getAttribute('data-pre')) : null); break; }
      case 'tpladd': tplAdd(+el.getAttribute('data-id')); break;
      case 'pwswap': loadDb(function () { setSheet(pwSwapHtml(pwO())); }); break;
      case 'pwswapx': pwScreen(); break;
      case 'baliqgo': openFish(); break;
      case 'ibtog': { var ibx = el.parentNode && el.parentNode.nextElementSibling, ibo = el.getAttribute('aria-expanded') !== 'true'; if (ibx && ibx.classList.contains('sl-ibx')) { ibx.hidden = !ibo; el.setAttribute('aria-expanded', String(ibo)); } break; }
      case 'ygopen': kit.hideToast(); view = 'today'; selDay = el.getAttribute('data-d') || null; wkOff = selDay ? Math.max(0, Math.ceil(Dt.daysBetween(selDay, Dt.addDays(todayStr(), -S.weekdayIdx(todayStr()))) / 7)) || 0 : 0;          // sanasiz (masalan, yangiliklar qatori) — bugun enterNext = true; var mm2 = $('#rzMain'); if (mm2) mm2.scrollTop = 0; render(); break;
      case 'bdinfo': openSheet('bdinfo', shHead(T('bd_infoT')) + ['bd_info1', 'bd_info2', 'bd_info3', 'bd_info4'].map(function (k) { return '<p class="rz-p">' + esc(T(k, { f: fmt(ygFloor()) })) + '</p>'; }).join('') + okBtn()); break; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'ytopen': ytSheet(); break;
      case 'ygletter': mkSheet(); break;
      case 'taday': taDay(el.getAttribute('data-d')); break;
      case 'tarange': taRange = +el.getAttribute('data-n') === 30 ? 30 : 7; taMorph(); break;
      case 'tawk': { var wn = el.getAttribute('data-n'); if (wn !== '' && wn != null) { taWk = +wn; taWkSet = true; taMorph(); } break; }
      case 'oqopen': oqSheet(); break;
      case 'oqgoals': oqGoalsEdit(); break;
      case 'oqsave': oqGoalsSave(false); break;
      case 'oqclear': oqGoalsSave(true); break;
      case 'tabudget': openSheet('tabd', shHead(T('bd_T')) + bdCardHtml('tahlil').replace('<section class="rz-card bd-card', '<section class="bd-card bd-in') + okBtn()); setTimeout(bdFx, 60); break;
      case 'tainfo': openSheet('tainfo', shHead(T('ta_infoT')) + ['ta_info1', 'ta_info2', 'ta_info3', 'ta_info4'].map(function (k) { return '<p class="rz-p">' + esc(T(k)) + '</p>'; }).join('') + okBtn()); break; /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
      case 'ygshare': mkShare(); break;
      case 'streakinfo': openSheet('stk', shHead(T('stkT')) + '<p class="rz-p">' + esc(T('stkB', { n: S.streak(st, todayStr()) })) + '</p>' + okBtn()); break;
      case 'wkday': { var wd0 = el.getAttribute('data-d'), tt0 = todayStr(), nsel = wd0 >= tt0 ? null : wd0; if (nsel === selDay) break; dayPre(); selDay = nsel; var wk = el.closest('.sl-week7'); if (wk) { wk.style.setProperty('--i', [].indexOf.call(wk.querySelectorAll('.wd'), el)); wk.classList.remove('nopill'); [].forEach.call(wk.querySelectorAll('.wd'), function (b) { var on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); } render(); break; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */          // v93: sahifa o'zgarmaydi; v96: joy oldindan ajratilgan, animatsiyalar dayPre/dayPost
      case 'wkprev': dayPre(); wkOff = Math.min(26, wkOff + 1); render(); break; case 'wknext': if (wkOff > 0) { dayPre(); wkOff--; render(); } break;
      case 'wktoday': dayPre(); selDay = null; wkOff = 0; render(); break;
      case 'wklegx': prefs().wkLeg = 1; save(); render(); break;
      case 'mealrep': mealRepeat(el.getAttribute('data-d'), el.getAttribute('data-m')); break;
      case 'baliqoff': prefs().baliqOff = true; commit(); break;
      case 'fwdaysheet': if (Y) Y.daySheet(); break;
      case 'pushon': pushEnable(); break;
      case 'pushoff': pushDisable(); break;
      case 'pushno': prefs().pushNo = Date.now(); commit(); break;
      case 'orgo': orGo(+el.getAttribute('data-i')); break;
      case 'ormore': fd.orMore = !fd.orMore; orRefresh(); break;
      case 'ortog': prefs().orin = el.getAttribute('data-v') === '1'; commit(); break;
      case 'vfill': { var vfO = pwO(); vfO.vfill = el.getAttribute('data-f'); if (fd.mode === 'item') { vfO.ed = true; itSync(vfO); } pwScreen(); break; }
      case 'vnew': vcOpen(); break;
      case 'chipgo': chipGo(); break; case 'chipx': chipDone(chipKey); break;
      case 'vsugyes': vcOpen(vSugKind()); break;
      case 'vsugno': fd.vsugShown = null; pwScreen(); break;
      case 'vback': pwScreen(); break;
      case 'vkind': fd.vc.kind = el.getAttribute('data-k'); fd.vc.vid = null; setSheet(vesselHtml()); break;
      case 'vlink': { var lv = S.vesselById(st, +el.getAttribute('data-id')); if (lv) { fd.vc.vid = lv.id; fd.vc.kind = lv.kind; } setSheet(vesselHtml()); break; }
      case 'vmeth': fd.vc.method = el.getAttribute('data-m'); setSheet(vesselHtml()); break;
      case 'vscale': fd.vc.scale = el.getAttribute('data-s'); setSheet(vesselHtml()); break;
      case 'vsave': vcSave(); break;
      case 'vessels': vmOpen(); break;
      case 'rcmine': rcmineOpen(); break;
      case 'vedit': vmEdit(+el.getAttribute('data-id')); break;
      case 'vedsave': vmSave(); break;
      case 'vdel': vmDel(+el.getAttribute('data-id')); break;
      case 'vmback': setSheet(vmHtml()); break;
      case 'pwsrc': setSheet(srcHtml(pwO())); srcMore(pwO()); break;
      case 'pwerr': xt = { k: {}, note: '' }; setSheet(errHtml(pwO())); break;
      case 'xtk': { var xk = el.getAttribute('data-k'); xt.k[xk] = !xt.k[xk]; el.classList.toggle('on', !!xt.k[xk]); el.setAttribute('aria-pressed', !!xt.k[xk]); break; }
      case 'xtsend': errSend(); break;
      case 'fax': { var o6 = pwO(); if (o6.fam) { o6.sel[el.getAttribute('data-a')] = el.getAttribute('data-o'); famRefresh(o6); } break; }
      case 'fsz': { var o7 = pwO(); if (o7.fam) { o7.szid = el.getAttribute('data-o'); famRefresh(o7); } break; }
      case 'pwsw': pwSwapTo(el.getAttribute('data-id')); break;
      case 'phdel': fd.items.splice(+el.getAttribute('data-i'), 1); phRefresh(); break;
      case 'frecipe': case 'rcnew': openRecipe(); break;
      case 'rcedit': openRecipe(el.getAttribute('data-id')); break;
      case 'rcadd': rc.mode = 'ing'; rc.q = ''; setSheet(rcSearchHtml()); break;
      case 'rcback': rc.mode = 'main'; rc.name = ($('#rcName') ? $('#rcName').value : rc.name); setSheet(rcHtml()); break;
      case 'rcsearch': rc.mode = 'ing'; setSheet(rcSearchHtml()); break;
      case 'rcpick': { var rf = foodById(el.getAttribute('data-id')); if (rf) { rc.pick = rf; rc.g = 100; rc.mode = 'g'; setSheet(rcGramsHtml()); } break; }
      case 'rcg': rc.g = +el.getAttribute('data-g'); rcGUpdate(); break;
      case 'rcgq': rc.g = Math.max(5, Math.min(5000, rc.g + (+el.getAttribute('data-s')) * 25)); rcGUpdate(); vib(5); break;
      case 'rcaddgo': { var rp = rc.pick; rc.ings.push({ id: rp.id, name: rp.n, g: rc.g, k: rp.k, p: rp.p, f: rp.f, c: rp.c }); rc.mode = 'main'; setSheet(rcHtml()); break; }
      case 'rcdel': rc.name = ($('#rcName') ? $('#rcName').value : rc.name); rc.ings.splice(+el.getAttribute('data-i'), 1); setSheet(rcHtml()); break;
      case 'rcport': rc.portions = Math.max(1, Math.min(30, rc.portions + (+el.getAttribute('data-s')))); $('#rcPN').textContent = rc.portions; $('#rcOut').innerHTML = rcOutHtml(); break;
      case 'rcsave': rcSaveGo(); break;
      case 'rcremove': { var rid = rc.id, rnm = rc.name; kit.closeSheet(); confirmBox(T('rcDelete'), rnm, function () { S.removeCustom(st, rid); commit(); toast(T('rcDeleted')); }); break; }
      case 'calprev': case 'calnext': { var cp = Dt.parse((calYm || Dt.monthOf(todayStr())) + '-01'); calYm = Dt.monthOf(Dt.addMonthsDom(Dt.ymd(cp.y, cp.m, 1), a === 'calprev' ? -1 : 1, 1)); render(); break; }
      case 'calday': foodDay = el.getAttribute('data-d'); view = 'history'; enterNext = true; render(); break;
      case 'jktog': prefs().jokes = el.getAttribute('data-v') === '1'; commit(); break;
      case 'city': openCity(); break;
      case 'citypick': prefs().city = el.getAttribute('data-id'); kit.closeSheet(); commit(); break;
      case 'supp': openSupp(); break;
      case 'tpls': tplsOpen(); break;
      case 'tplsave': tplStartSave(el.getAttribute('data-m'), el.getAttribute('data-d')); break;
      case 'tplgoadd': if (kit.sheetKind() === 'add') backToSearch(); else { kit.closeSheet(); setTimeout(function () { openAdd(); }, 250); } break;
      case 'tplsugsave': if (tmSug) tplStartSave(tmSug.meal, todayStr(), tmSug.entries); break;
      case 'tplsugno': { if (tmSug) { var pr = prefs(); (pr.tplNo || (pr.tplNo = [])).push(tmSug.key); save(); var sg = $('#tplSug'); if (sg) sg.parentNode.removeChild(sg); } break; }
      case 'tplname': tplSaveAs(el.getAttribute('data-n')); break;
      case 'tplsave2': { var tn = $('#tplNm').value.trim(); if (!tn) { flashEl($('#tplNm')); break; } tplSaveAs(tn); break; }
      case 'tplopen': { var tp = S.tplById(st, +el.getAttribute('data-id')); if (tp) tplShow(tp.name, tp.items); break; }
      case 'yday': { openAdd({ meal: el.getAttribute('data-m'), date: el.getAttribute('data-d') }); tplShow(T('tplYestT'), S.yesterdayEntries(st, fd.date, fd.meal).map(entryToTpl)); break; }
      case 'tplchk': { var ti = fd.items[+el.getAttribute('data-i')]; if (ti) { ti.off = !ti.off; var sc = $('#rzSheet').scrollTop; setSheet(tplHtml()); $('#rzSheet').scrollTop = sc; } break; }
      case 'tplup': case 'tpldn': { S.moveTemplate(st, +el.getAttribute('data-id'), a === 'tplup' ? -1 : 1); save(); setSheet(tplsHtml()); break; }
      case 'tpldel': { var did = +el.getAttribute('data-id'), idx = (st.tpls || []).map(function (x) { return x.id; }).indexOf(did), tdRm = S.removeTemplate(st, did); if (tdRm) { save(); setSheet(tplsHtml()); toast(T('tplDel1'), function () { st.tpls.splice(Math.min(idx, st.tpls.length), 0, tdRm); save(); if (kit.sheetKind() === 'tpls') setSheet(tplsHtml()); }); } break; }
      case 'tplren': { var rt = S.tplById(st, +el.getAttribute('data-id')); if (rt) { tm = { rid: rt.id }; setSheet(shHead(T('tplRen')) + '<label class="rz-f" for="tplNm"><span>' + esc(T('tplNameT')) + '</span><input id="tplNm" type="text" maxlength="40" autocomplete="off" enterkeyhint="done" value="' + esc(rt.name) + '"></label><div class="rz-actions sl-sticky"><button type="button" class="rz-btn ghost" data-act="tplren0">' + esc(T('back')) + '</button><button type="button" class="rz-btn primary" data-act="tplren2">' + esc(T('save')) + '</button></div>'); } break; }
      case 'tplren0': setSheet(tplsHtml()); break;
      case 'tplren2': { var rn = $('#tplNm').value.trim(); if (!rn) { flashEl($('#tplNm')); break; } S.renameTemplate(st, tm.rid, rn); save(); setSheet(tplsHtml()); break; }
      case 'spitem': { var it = supp && supp.items.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0]; if (it) { setSheet(spCardHtml(it)); var shh = $('#rzSheet'); if (shh) shh.scrollTop = 0; } break; }
      case 'spback': setSheet(spListHtml()); break;
      case 'obsex': ob.sex = el.getAttribute('data-v'); if (ob.sex === 'm') ob.preg = false; ['age', 'height', 'weight'].forEach(function (f) { if (!ob.touched[f]) ob[f] = ''; }); showOnb(); break;      // tegilmagan qiymatlar yangi jinsning boshlang'ich qiymatiga qaytadi
      case 'obact': ob.act = +el.getAttribute('data-v'); showOnb(); break;
      case 'obgoal': if (el.getAttribute('aria-disabled') !== 'true') { ob.goal = el.getAttribute('data-v'); showOnb(); } break;
      case 'obnext': obNext(); break; case 'obstart': obStart(); break; case 'obimpedit': ob.impFull = false; ob.imp = ''; ob.anim = 'b'; ob.step = 1; showOnb(); break;
      case 'obback': obBack(); break;
      case 'oblater': obLater(); break; case 'oblang': obLang(el.getAttribute('data-l')); break; case 'lppick': lpPick(el.getAttribute('data-l')); break;
      case 'taxgo': taxOpen(); break;
    }
  });
  root.addEventListener('focusout', function (e) { if (e.target && e.target.id === 'fdQty' && fd) { var o5 = pwO(); if (o5) e.target.value = qtyStr(o5.qty); } });
  root.addEventListener('keydown', function (e) { var t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t && t.getAttribute && t.getAttribute('data-act') === 'ygday') { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.id === 'fdQty') { e.preventDefault(); e.target.blur(); } });
  if (window.visualViewport) { var vv = window.visualViewport, vvf = function () { var kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)); root.style.setProperty('--kb', (kb > 80 ? kb : 0) + 'px'); }; vv.addEventListener('resize', vvf); vv.addEventListener('scroll', vvf); }
  root.addEventListener('input', function (e) { if (MQ && MQ.input(e.target)) return; });
  root.addEventListener('input', function (e) { var t = e.target; if (xq && t.id === 'xqN') { xq.n = t.value.replace(/[^\d]/g, '').slice(0, 5); if (t.value !== xq.n) t.value = xq.n; xqUpd(); return; } if (xc && /^xc(Min|Hr|Hx|Kr|Date|Kc)$/.test(t.id) && xcRead(t.id, t.value)) xcApply(); });          // v82: skrinshot tasdiqlash oynasi — joyida yangilanadi (fokus yo'qolmaydi)
  root.addEventListener('input', function (e) { var t = e.target; if (fd && fd.vc && /^vc(Name|Full|Empty|Direct)$/.test(t.id)) { fd.vc[{ vcName: 'name', vcFull: 'full', vcEmpty: 'empty', vcDirect: 'direct' }[t.id]] = t.value; var rs = $('#vcRes'); if (rs) rs.textContent = vcResTxt(); } else if (t.id === 'fdQty') { var v = parseFloat(String(t.value).replace(',', '.')); if (v > 0) { var o4 = pwO(); o4.aq = false; o4.qty = Math.min(pwMax(o4), Math.round(v * 100) / 100); pwUpdate(true); } } else if (/^cu[KPFC]$/.test(t.id) && fd && fd.mode === 'lbl') lbPaint(); else if (t.id === 'fdQ') { fd.q = t.value; clearTimeout(qTimer); qTimer = setTimeout(refreshRes, 120); } else if (t.id === 'ydQ') { yd.q = t.value; clearTimeout(qTimer); qTimer = setTimeout(yRefresh, 120); } else if (t.id === 'rcQ') { rc.q = t.value; var rr = $('#rcRes'); if (rr) rr.innerHTML = rcResults(); } else if (t.id === 'spQ') { spQ = t.value; var sr = $('#spRes'); if (sr) sr.innerHTML = spRows(); } else if (t.id === 'rcName') rc.name = t.value; });
  root.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'swRemT') { var mm = /^(\d\d):(\d\d)/.exec(e.target.value || ''); if (mm) { var r1 = prefs().swRem || (prefs().swRem = {}); r1.t = Math.min(1439, (+mm[1]) * 60 + (+mm[2])); save(); swNotifSync(); stEv('qadam_soat', 'eslatma_vaqti'); } return; }
    var t = e.target;
    if (TS && (t.id === 'tsW' || t.id === 'tsK' || t.id === 'tsN')) { TS[{ tsW: 'w', tsK: 'k', tsN: 'n' }[t.id]] = !!t.checked; HW_LAST = null; tsPaint(); return; }
    if (xc && t.id === 'xcKc') { t.value = String(xc.kc); return; }
    if (t.id === 'xsIn') { xsAdd(Array.prototype.slice.call(t.files || [], 0, 3)); return; }
    if (t.id === 'phIn') { var f0 = t.files && t.files[0]; if (f0) { if (fd && fd.mode === 'lbl') lbFile(f0); else phFile(f0); } } else if (t.id === 'jkParty') { S.ensureDay(st, todayStr()).party = t.checked; commit(); } else if (t.id === 'obPreg') ob.preg = t.checked; else if (t.id === 'peP') { pe.preg = t.checked; peRepaint(); } else if (t.hasAttribute && t.hasAttribute('data-sh')) { shSel[t.getAttribute('data-sh')] = t.checked; shPaint(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (closeFeats()) { e.preventDefault(); return; }          // «Imkoniyatlar» chap paneli
    if (Y && Y.backStep && Y.backStep()) { e.preventDefault(); return; }
    var mm0 = $('#kqMM'); if (mm0 && !mm0.hidden) { mealMenu(false); var mb0 = $('#kqMeal'); if (mb0) mb0.focus(); return; }
    if (document.body.classList.contains('rz-aboutopen')) aboutOpen(false); else if (kit.sheetKind()) kit.closeSheet(); else { var lm = $('#rzLangMenu'); if (lm) lm.hidden = true; }
  });
  var lastDay = Dt.today();
  document.addEventListener('visibilitychange', function () { if (!document.hidden && st && st.setup) { var d = Dt.today(); if (d !== lastDay) { lastDay = d; heroPrev = null; foodDay = null; render(); } } });
  try { var rootScr = document.documentElement.getAttribute('data-script'); new MutationObserver(function () { var scr = document.documentElement.getAttribute('data-script'); if (langNow() !== lang || scr !== rootScr) { rootScr = scr; render(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-lang', 'data-script'] }); } catch (e) {}

  /* ---------- ishga tushirish ---------- */
  function init() {
    st = load(); try { S.stamp(st); } catch (e) {} try { if (st && st.setup && lsGet(LS_IMPORT) != null) { localStorage.removeItem(LS_IMPORT); localStorage.removeItem(OLD[LS_IMPORT]); } } catch (e) {} /* kalki.uz → KalkiFit: MAVJUD foydalanuvchi — kalkulyator qiymatlari HECH QACHON ustidan yozilmaydi (o'chiriladi) */ try { var rc = recoverYedek(); if (rc) setTimeout(function () { toast(lang === 'ru' ? 'Восстановлено записей: ' + rc : 'Qayta tiklangan yozuvlar: ' + rc); }, 1500); } catch (e) {} if (loadDirty) { loadDirty = false; try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} } applyTheme(); shell(); /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
    try { if ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true) document.body.classList.add('rz-standalone'); } catch (e) {}
    var ab = document.getElementById('rzAbout');
    if (ab && !document.getElementById('rzAboutBar')) {
      var bar = document.createElement('div'); bar.className = 'rz-about-bar'; bar.id = 'rzAboutBar'; bar.innerHTML = '<button type="button" class="rz-btn sm" id="rzAboutBack"></button>';
      ab.insertBefore(bar, ab.firstChild); bar.firstChild.addEventListener('click', function () { aboutOpen(false); });
    }
    if (MQ) MQ.init({ oqWeek: oqWeek, D: D, T: T, esc: esc, ico: ico, $: $, S: S, Dt: Dt, kit: kit, dec: dec, fmt: fmt, st: function () { return st; }, todayStr: todayStr, planNow: planNow, ygRow: ygRow, prefs: prefs, save: save, render: render,
      commit: function () { heroPrev = null; commit(); }, dirty: function () { heroPrev = null; }, openSheet: openSheet, setSheet: setSheet, closeSheet: function () { kit.closeSheet(); }, shHead: shHead, toast: toast, vib: vib, flashEl: flashEl, stEv: stEv, lolaB: lolaB,
      pushCan: rjPushCan, pushNz: rjPushNz });
    if (Y) Y.init({ D: D, T: T, esc: esc, ico: ico, catIcon: catIcon, $: $, lang: function () { return lang; }, prefs: prefs, save: save, render: render, S: S, fmt: fmt, unitName: unitName, foodById: foodById, nameOf: nameOf, tileHtml: tileHtml, toast: toast, shHead: shHead,
      openSheet: openSheet, setSheet: setSheet, closeSheet: function () { kit.closeSheet(); }, today: todayStr, addDays: function (d, n) { return Dt.addDays(d, n); }, mealNow: mealNow, remFull: yzRemFull, logRecipe: ppLog, saveTpl: ppSaveTpl, tileFile: tileFile, quickRecipe: yzQuickRecipe, quickKey: yzQuickKey, added: function (k) { return !!yzAdded[k]; }, addedReset: function () { yzAdded = {}; }, reduce: function () { return !!reduce; }, openAdd: openAdd, by: orIndex, tags: function () { return orTags; }, table: function () { return orTable; }, remaining: yzRemaining, orSrc: function () { return orSrc(fd); }, orDesc: orDesc, orApply: orApply, portionHtml: portionHtml,
      sheetKind: function () { return kit.sheetKind(); }, addIcons: kit.addIcons, withDb: function (cb) { loadDb(function (err) { if (err) return; loadOr(cb); }); }, pickKey: yzPick, logKey: yzLog, logMenu: menuLog, imgPrep: imgPrep, aiNetErr: aiNetErr, pushResync: pushResync, matchFood: menuMatch, cid: cid, aiPlat: aiPlat, aiqSet: aiqSet, isCyr: isCyr, openExternal: openExternal, infoTitle: infoTitle,
      obYnToggle: function (t) { var l = ob.yemay || (ob.yemay = []), i = l.indexOf(t); if (i > -1) l.splice(i, 1); else l.push(t); showOnb(); } });
    if (R) R.init({ D: D, T: T, esc: esc, ico: ico, $: $, $$: $$, lang: function () { return lang; }, isCyr: isCyr, toast: toast, openSheet: openSheet, setSheet: setSheet, sheetKind: function () { return kit.sheetKind(); }, addIcons: kit.addIcons,
      count: function (h) { if (Y) Y.count(h); }, cid: cid, yemay: function () { return Array.isArray(prefs().yemay) ? prefs().yemay : []; },
      saveRecipe: function (name, ings, portions) { var f = S.saveRecipe(st, { name: name, ings: ings, portions: portions }); if (f) commit(); return f; },
      openAddFood: function (id) { kit.closeSheet(); setTimeout(function () { openAdd({ food: id }); }, 320); } });
    if (IN) IN.init({ D: D, T: T, esc: esc, ico: ico, $: $, lang: function () { return lang; }, lolaPick: function () { return MS && MS.say ? lolaPickHtml() : ''; } });
    obResume(); if (ob && st && st.setup) showOnb(); else render(); inst.gate();
    try { if (window.__kfSplashHide) window.__kfSplashHide(); } catch (e) {}      // HTML ichidagi splash (kalkifit.html) — ilova tayyor: silliq yo'qoladi (min 600 ms)
    if (KD.on && KD.intro && IN && st && st.setup) { introPending = true; introShow(); }
    if (st.setup) { loadMasofa(); loadDb(function () { if (view === 'today' && !kit.sheetKind()) render(); }); }
    if (st.setup && Y) Y.loadCh();                   // «Yemaydiganlarim» qoidasi ro'yxatlarda tayyor turishi uchun (kichik fayl)
    window.addEventListener('offline', phSetOffline); window.addEventListener('online', phSetOffline);
    var hv = viewOf(location.hash); if (hv && st.setup) { view = hv; render(); }
    if (location.hash === '#qoshish' && st.setup) openAdd({});
    statBoot(); qaBoot(); if (!QA && isNativeApp()) [800, 2500, 6000].forEach(function (ms) { setTimeout(function () { if (qaDetect() && qaView()) render(); }, ms); }); vHoldBoot(); updCheck();          // ko'prik kech tayyor bo'lsa — plagin keyinroq topiladi
    setTimeout(pendingFish, 700); document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') pendingFish(); });
    if (navigator.serviceWorker && navigator.serviceWorker.addEventListener) navigator.serviceWorker.addEventListener('message', function (ev) { if (ev.data && ev.data.t === 'eslatma' && st && st.setup) { try { caches.open('kalkifit-pending').then(function (c) { c.delete('/__pending/eslatma'); }); } catch (e) {} remTap(ev.data.m); } if (ev.data && ev.data.t === 'baliq' && st && st.setup) { try { caches.open('kalkifit-pending').then(function (c) { c.delete('/__pending/baliq'); }); } catch (e) {} openFish(); } if (ev.data && ev.data.t === 'hafta' && st && st.setup) { try { caches.open('kalkifit-pending').then(function (c) { c.delete('/__pending/hafta'); }); } catch (e) {} openWeek(); } if (ev.data && ev.data.t === 'nazorat' && st && st.setup && MQ) { try { caches.open('kalkifit-pending').then(function (c) { c.delete('/__pending/nazorat'); }); } catch (e) {} MQ.nzOpen('push'); } });
    if (window.KalkiNative) KalkiNative.setBack(nativeBack);
    if (NAT) { NAT.notif.onTap(function () { stEv('push_bosildi', 'hafta'); if (st && st.setup) openWeek(); }, HW_ID); }
    if (NAT) { NAT.notif.onTap(function () { stEv('qadam_soat', 'eslatma_bosildi'); if (st && st.setup) setTimeout(function () { openStepIn(todayStr(), 'eslatma'); }, 300); }, SW_ID); }
    if (NAT) document.addEventListener('visibilitychange', function () { if (document.visibilityState !== 'visible') return; NAT.notif.perm().then(function (p) { var was = NS.perm; NS.perm = p; NS.loaded = true; pushWatch(); if (p === 'granted' && was !== 'granted') { natResched(); hwResched(); plResched(); } if (p !== was && view === 'profile' && !kit.sheetKind()) render(); }); });
    if (NAT) { NAT.notif.onTap(function () { stEv('push_bosildi'); if (st && st.setup) openFish(); }); NAT.notif.perm().then(function (p) { NS.perm = p; NS.loaded = true; pushWatch(); if (p === 'granted') { natResched(); hwResched(); plResched(); } if (view === 'profile' && !kit.sheetKind()) render(); }); }
    if (/[?&]baliq=1\b/.test(location.search) && st.setup) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} setTimeout(openFish, 500); }          // eslatma bosildi: baliq guruhi ochiladi
    if (/[?&]nazorat=1\b/.test(location.search) && st.setup && MQ) { stEv('push_bosildi', 'nazorat'); try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} setTimeout(function () { MQ.nzOpen('push'); }, 500); }          // v117: nazorat kuni eslatmasi
    if (NAT && MQ) NAT.notif.onTap(function () { stEv('push_bosildi', 'nazorat'); if (st && st.setup) setTimeout(function () { MQ.nzOpen('push'); }, 300); }, NZ_ID);
    if (/[?&]hafta=1\b/.test(location.search) && st.setup) { stEv('push_bosildi', 'hafta'); try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} setTimeout(function () { openWeek(); }, 500); }          // «Haftangiz xulosasi tayyor» bosildi
    (function () { var tq = /[?&]taom=([a-z0-9-]{1,40})(?:&|#|$)/.exec(location.search); if (!tq) return; try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])taom=[^&#]*&?/, '$1').replace(/[?&]$/, '') + location.hash); } catch (e) {}          // kalki.uz/kaloriya/<taom> → «KalkiFit'da yozish»: shu taomning qo'shish oynasi
      if (st.setup) setTimeout(function () { taomOch(tq[1]); }, 500); else try { sessionStorage.setItem('kf_taom', tq[1]); } catch (e) {} })();
    if (/[?&]plato=1\b/.test(location.search) && st.setup) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} setTimeout(openPlato, 500); }          // «Eslatib turilsin» bildirishnomasi bosildi
    plBootRem(); protStat(); remBoot();          // v88: ovqat eslatmalari
    root.addEventListener('change', function (ev) { var el = ev.target; if (!el || !el.classList || !el.classList.contains('sl-remt')) return; var k = el.getAttribute('data-m'), m = /^(\d\d):(\d\d)$/.exec(el.value || ''); if (!m) return; var r = remP(); r.m = r.m || {}; var cur = remC().m[k]; r.m[k] = { on: cur.on, t: +m[1] * 60 + +m[2] }; remChanged(); });
    if (location.hash === '#haqida') aboutOpen(true);
    window.__kalkifit = { get state() { return st; }, render: render, S: S, imgFile: imgFile, tile: function (fid, name) { return tileHtml(fid, null, name || fid, 34); }, jokeTest: function (t) { jkPrev(); jFlash = { text: t, rem: JK_MS }; jokeShow(); }, remFull: yzRemFull, voiceTest: function (t) { voiceDone(t, ''); }, T: function (k, o) { return T(k, o); }, tr: function (x) { return natTr(x); } };          // jokeTest, voiceTest — faqat sinov/skrinshot uchun (ovoz natijasi: matn → ro'yxat)
    // pwa-install.js (KalkiPwa: iPhone ko'rsatmasi, Android o'rnatish) shu skriptdan KEYIN yuklanadi — sahifa yuklangach "o'rnatish" kartasi uchun qayta chizamiz
    if (document.readyState !== 'complete') window.addEventListener('load', function () { if (st && st.setup && view === 'today' && !kit.sheetKind() && !kit.tipsOn()) render(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* kalki.uz — KalkiFit v117 «ANIQ MAQSAD» (interfeys): chek-list (6 qadam) → reja; Bugun'da NAZORAT tortish kartasi → tahlil (sabablar, yangi me'yor);
 * Tahlil «Yo'lim» — reja chizig'i va haqiqiy trend; haftalik xulosa / maktub jumlasi; mavjud foydalanuvchiga bir martalik taklif; maqsadga yetilganda — saqlash rejimi.
 * Hisob — assets/kalkifit-reja.js (KalkiReja), me'yor — S.plan (reja bilan). kalkifit-app.js dan OLDIN yuklanadi: window.KalkiMaqsadUI, ilova init(api) bilan bog'laydi.
 * Matnlar: UZ / RU (ЎЗ — UZ translit). Hujjat: docs/aniq-maqsad.md. */
(function () {
  'use strict';
  var RJ = window.KalkiReja; if (!RJ) return;
  var STR = {
    uz: {
      rj_T: 'Aniq maqsad', rj_sub: 'Maqsad vazn, muddat va faollik — reja shundan', rj_open: "Rejani ko'rish", rj_set: "Aniq maqsad qo'yish", rj_setH: 'Masalan: 90 kg → 3 oyda 80 kg. Har 2 haftada nazorat.', rj_heroT: "Aniq maqsad qo'ying", rj_heroEx: '90 kg → 80 kg · 3 oyda', rj_heroH: "Kunlik me'yor va oqsilni hisoblayman, har 2 haftada yo'lni tekshiramiz.", rj_heroBtn: "Maqsad qo'yish", rj_wkG: 'Haftalik maqsadlar',
      rj_s1: 'Men', rj_s2: 'Maqsad', rj_s3: 'Kundalik faollik', rj_s4: "Mashg'ulotlar", rj_s5: 'Nazorat', rj_s6: 'Hisob', rj_s3s: 'Faollik', rj_s4s: 'Mashq', rj_step: '{n}-qadam / 6',
      rj_next: 'Keyingisi', rj_back: 'Orqaga', rj_start: 'Rejani boshlash', rj_saveEd: 'Saqlash',
      rj_sex: 'Jins', rj_m: 'Erkak', rj_f: 'Ayol', rj_age: 'Yosh', rj_h: "Bo'y, sm", rj_w: 'Hozirgi vazn, kg', rj_preg: 'Homiladorman', rj_emiz: 'Emizyapman',
      rj_wg: 'Maqsad vazn, kg', rj_how: 'Qachongacha?', rj_pSlow: 'Sekin', rj_pMid: "O'rtacha", rj_pFast: 'Tezroq', rj_pDate: 'Aniq sana', rj_pSlowH: '0,25 kg/hafta', rj_pMidH: '0,5 kg/hafta', rj_pFastH: '≈1 % vazn/hafta',
      rj_sum: '{dk} kg · {w} hafta · haftasiga {r} kg ({p} % vazn)', rj_sumK: 'Vazn saqlanadi — maqsad hozirgi vazningizga yaqin',
      rj_bmi: "Bu vazn bo'yingiz uchun juda past (TVI {b}). Eng kami — {m} kg. Pastroq maqsad sog'liqqa xavfli.", rj_bmiOld: "65 yoshdan keyin sog'lom oraliq yuqoriroq: eng kami — {m} kg (TVI 22).",
      rj_soft: "Bu sog'lom oraliqning pastki chegarasi (TVI {b}). Shu darajaga tushishdan oldin shifokor yoki dietolog bilan maslahatlashing.",
      rj_fast: "Bu sanaga xavfsiz yetib bo'lmaydi: haftasiga {n} kg kerak, xavfsiz chegara — {m} kg (vazningizning 1 % i). Real sana: {d}.", rj_fastF: "Me'yor pastki chegaradan ({f} kkal) tushib ketadi — xavfsiz sur'at {m} kg/hafta. Real sana: {d}.",
      rj_take: 'Shu sanani olish', rj_lock_yosh: "18 yoshgacha ozish rejasi taklif qilinmaydi — o'sish davrida kaloriya cheklanmaydi. Shifokor bilan gaplashing.", rj_lock_preg: "Homiladorlikda ozish rejasi tuzilmaydi — faqat saqlash. Shifokoringiz kuzatadi.", rj_lock_emiz: "Emizish davrida ozish rejasi tuzilmaydi — sut va energiya uchun. Shifokor bilan maslahatlashing.", rj_lock_lowBmi: "Vazningiz hozir ham sog'lom oraliqdan past — ozish rejasi tuzilmaydi. Shifokor bilan maslahatlashing.",
      rj_n_sit: "O'tirib ishlayman", rj_n_sitH: "Ofis, mashina, uy — kuniga 5 000 qadamdan kam", rj_n_stand: 'Turib / yurib ishlayman', rj_n_standH: "Do'kon, o'qituvchi, usta — 5–9 ming qadam", rj_n_heavy: "Ko'p yuraman / og'ir ish", rj_n_heavyH: '9 000+ qadam yoki jismoniy mehnat',
      rj_stepsH: "Oxirgi 2 haftada o'rtacha {n} qadam — «{x}» tanlandi.",
      rj_ex0: "Yo'q", rj_ex_kuch: 'Kuch', rj_ex_hiit: 'HIIT', rj_ex_kardio: 'Kardio', rj_ex_sport: "Sport o'yini", rj_exN: 'Haftada necha marta?', rj_exMin: 'Davomiyligi', rj_min: '{n} daq', rj_exK: "O'rtacha +{k} kkal/kun (MET {m})", rj_exP: 'Kuch mashg\'ulotida oqsil yuqoriroq: {g} g/kg',
      rj_nz14: 'Har 2 haftada', rj_nz14H: "Tavsiya: suv o'zgarishi o'rtachalanadi", rj_nz7: 'Har hafta', rj_nz7H: 'Tez-tez, lekin shovqin ko\'proq', rj_nzH: "Nazorat kuni tortinasiz: «rejaga ko'ra ~88,0 kg bo'lishingiz kerak — hozir nechada?» Javobga qarab reja tuzatiladi.", rj_nzPush: 'Nazorat kuni eslatma yuborilsin',
      rj_res: 'Kunlik me\'yor', rj_kcal: 'kkal', rj_g: 'g', rj_bju: 'Oqsil {p} · Yog\' {f} · Uglevod {c} g', rj_rate: 'Sur\'at: haftasiga {r} kg', rj_tdee: 'Sarf: {t} kkal (asosiy almashinuv {b} × {k}{x}) − {d} kkal', rj_tdeeG: 'Sarf: {t} kkal + {d} kkal', rj_exPart: ' + mashg\'ulot {e}',
      rj_floorN: "Me'yor pastki chegarada ({f} kkal) — undan past tavsiya qilinmaydi.", rj_cps: 'Nazorat nuqtalari', rj_cpRow: '{d} — ~{kg} kg', rj_goalRow: '{d} — maqsad {kg} kg', rj_chartA: "Reja: {a} kg dan {b} kg gacha, {d} gacha", rj_dis: 'Taxminiy hisob — tibbiy maslahat emas.',
      rj_saved: 'Reja boshlandi: {k} kkal/kun', rj_stop: "Rejani to'xtatish", rj_stopped: "Reja to'xtatildi — oddiy me'yorga qaytdingiz", rj_edit: "Rejani o'zgartirish",
      rj_ahead: '{x} kg oldindasiz', rj_behind: '{x} kg orqadasiz', rj_onplan: 'Rejadasiz', rj_nextCp: 'Keyingi nazorat: {d}', rj_nextCpT: 'Nazorat: bugun', rj_left: 'Maqsadgacha: {x} kg · {d}', rj_keepOn: "Saqlash rejimi: {k} kkal/kun",
      rj_cardT: 'Nazorat tortish', rj_cardB: "Rejaga ko'ra ~{kg} kg bo'lishingiz kerak. Hozir nechada?", rj_cardGo: 'Kiritish', rj_inL: 'Bugungi vazn, kg', rj_check: "Natijani ko'rish", rj_inH: "Ertalab, hojatxonadan keyin, ovqatdan oldin torting — har safar bir xil sharoitda.",
      rj_planKg: 'Rejada: {e} kg', rj_trendKg: 'Trend: {t} kg (bugun {w})', rj_trendH: "Bitta tortish emas — oxirgi tortishlar o'rtachasi (suv va ovqat tebranishi silliqlanadi).",
      rj_v_oldinda: "Zo'r! Rejadan {x} kg oldindasiz.", rj_v_rejada: "Rejadasiz — shunday davom eting.", rj_v_orqada: 'Rejadan {x} kg orqadasiz. Sababini qidiramiz:',
      rj_r_yozilmagan: "{n} kun yozilmagan ({of} kundan): {d}.", rj_r_yozQ: "O'sha kunlari nima bo'ldi?", rj_a_bayram: 'Bayram / mehmondorchilik', rj_a_kasal: 'Kasal bo\'ldim', rj_a_unutdim: 'Yozishni unutdim',
      rj_r_bayram: "Mehmondorchilik kunlari odatda 1 000–2 000 kkal ortiq bo'ladi — orqada qolish shundan. Reja o'zgarmaydi, odatdagi kunlar bilan qaytadi.", rj_r_kasal: "Kasallikda organizm suv ushlaydi — vazn vaqtincha tushmaydi. Reja o'zgarmaydi, tuzalgach o'zi tiklanadi.", rj_r_unutdim: "Yozilmagan kunlarda odatda ko'proq yeyiladi (balki 3 000 kkal bo'lgandir). Bu kunlar haqiqiy sarfni hisoblashga kirmaydi.",
      rj_r_ortiq: "Yozilgan kunlarda o'rtacha {a} kkal — reja {t} kkal (+{x}). {o} kun me'yordan 10 % dan ko'p.", rj_r_kam: "Yozilgan kunlarda o'rtacha {a} kkal — reja {t} kkal. Vazn olish uchun ko'proq kerak.",
      rj_r_faollik: "Haqiqiy sarfingiz kuniga ~{r} kkal, rejada {f} kkal deb olingan edi ({x}). Faollik kerakli darajada emas ekan — reja shunga moslandi.", rj_r_faollikUp: "Haqiqiy sarfingiz ~{r} kkal — rejadagidan {x} kkal ko'p. Me'yor shunga moslandi.",
      rj_r_shifokor: "Yozuvlar to'liq, me'yor saqlangan, lekin 4 haftadan beri vazn joyida. Bu ba'zan gormonlar (masalan, qalqonsimon bez) yoki dorilar bilan bog'liq bo'ladi — shifokorga murojaat qiling. Bu tashxis emas.",
      rj_r_erta: "Katta sabab ko'rinmadi — vazn suv sababli 1–2 hafta kechikishi oddiy hol. Rejani davom ettiring.",
      rj_new: "Yangi me'yor: {a} → {b} kkal ({x})", rj_newSame: "Me'yor o'zgarmadi: {b} kkal", rj_newBju: 'Oqsil {p} · Yog\' {f} · Uglevod {c} g', rj_newDate: "Maqsad sanasi: {a} → {b} (xavfsiz sur'at)", rj_protSug: "Oqsil uchun tavsiya: {g} g (sizda qo'lda {m} g — o'zgartirmadik).", rj_step150: "Me'yor bir nazoratda ±150 kkal dan ko'p o'zgarmaydi — keyingi nazoratda yana tuzatiladi.",
      rj_okBtn: 'Tushunarli', rj_reachT: 'Maqsadga yetdingiz! 🎉', rj_reachB: "{kg} kg — rejadagi maqsad. Endi saqlash rejimi: {k} kkal/kun. Shu yerda to'xtaymiz — bundan pastga tushish shart emas.", rj_reachLow: "Yana ozmoqchi bo'lsangiz, yangi maqsad faqat sog'lom oraliqda va shifokor bilan maslahatlashib qo'yiladi.",
      rj_offT: "Aniq maqsad qo'yamizmi?", rj_offB: 'Masalan, «3 oyda −10 kg»: reja, haftalik sur\'at va har 2 haftada nazorat — qayerda orqada qolganingiz aniq ko\'rinadi.', rj_offYes: "Qo'yish", rj_offNo: 'Keyinroq',
      rj_wk_oldinda: 'Rejadan {x} kg oldindasiz', rj_wk_orqada: 'Rejadan {x} kg orqadasiz', rj_wk_rejada: 'Rejadasiz', rj_wkW_unl: '{n} kun yozilmagan', rj_wkW_over: "o'rtacha {a} kkal (reja {t})",
      rj_push: 'Nazorat tortish: rejaga ko\'ra ~{kg} kg. Hozir nechada?', rj_profRow: 'Aniq maqsad: {kg} kg · {d}', rj_profSet: "Aniq maqsad qo'yish (muddat bilan)", rj_actInPlan: "Faollik va mashg'ulotlar — rejada",
      rj_kcalD: '{k} kkal/kun', rj_kg: 'kg', rj_perDay: 'kkal/kun'
    },
    ru: {
      rj_T: 'Точная цель', rj_sub: 'Целевой вес, срок и активность — из них план', rj_open: 'Открыть план', rj_set: 'Поставить точную цель', rj_setH: 'Например: 90 кг → 80 кг за 3 месяца. Контроль каждые 2 недели.', rj_heroT: 'Поставьте точную цель', rj_heroEx: '90 кг → 80 кг · за 3 месяца', rj_heroH: 'Посчитаю норму калорий и белка, каждые 2 недели сверим путь.', rj_heroBtn: 'Поставить цель', rj_wkG: 'Недельные цели',
      rj_s1: 'Я', rj_s2: 'Цель', rj_s3: 'Активность днём', rj_s4: 'Тренировки', rj_s5: 'Контроль', rj_s6: 'Расчёт', rj_s3s: 'Движение', rj_s4s: 'Спорт', rj_step: 'Шаг {n} из 6',
      rj_next: 'Дальше', rj_back: 'Назад', rj_start: 'Начать план', rj_saveEd: 'Сохранить',
      rj_sex: 'Пол', rj_m: 'Мужской', rj_f: 'Женский', rj_age: 'Возраст', rj_h: 'Рост, см', rj_w: 'Вес сейчас, кг', rj_preg: 'Беременна', rj_emiz: 'Кормлю грудью',
      rj_wg: 'Целевой вес, кг', rj_how: 'К какому сроку?', rj_pSlow: 'Медленно', rj_pMid: 'Умеренно', rj_pFast: 'Быстрее', rj_pDate: 'Точная дата', rj_pSlowH: '0,25 кг/нед', rj_pMidH: '0,5 кг/нед', rj_pFastH: '≈1 % веса/нед',
      rj_sum: '{dk} кг · {w} нед. · {r} кг в неделю ({p} % веса)', rj_sumK: 'Вес сохраняется — цель близка к текущему весу',
      rj_bmi: 'Этот вес слишком низкий для вашего роста (ИМТ {b}). Минимум — {m} кг. Цель ниже опасна для здоровья.', rj_bmiOld: 'После 65 лет здоровый диапазон выше: минимум — {m} кг (ИМТ 22).',
      rj_soft: 'Это нижняя граница здорового диапазона (ИМТ {b}). Прежде чем снижаться до неё, посоветуйтесь с врачом или диетологом.',
      rj_fast: 'К этой дате безопасно не успеть: нужно {n} кг в неделю, безопасный предел — {m} кг (1 % вашего веса). Реальная дата: {d}.', rj_fastF: 'Норма опустилась бы ниже минимума ({f} ккал) — безопасный темп {m} кг/нед. Реальная дата: {d}.',
      rj_take: 'Взять эту дату', rj_lock_yosh: 'До 18 лет план похудения не предлагаем — в период роста калории не урезают. Поговорите с врачом.', rj_lock_preg: 'Во время беременности план похудения не составляем — только поддержание. Вас наблюдает врач.', rj_lock_emiz: 'Во время грудного вскармливания план похудения не составляем — энергия нужна на молоко. Посоветуйтесь с врачом.', rj_lock_lowBmi: 'Ваш вес уже ниже здорового диапазона — план похудения не составляем. Посоветуйтесь с врачом.',
      rj_n_sit: 'Сидячая работа', rj_n_sitH: 'Офис, машина, дом — меньше 5 000 шагов', rj_n_stand: 'Работаю стоя / на ногах', rj_n_standH: 'Магазин, учитель, мастер — 5–9 тыс. шагов', rj_n_heavy: 'Много хожу / физический труд', rj_n_heavyH: '9 000+ шагов или тяжёлая работа',
      rj_stepsH: 'За 2 недели в среднем {n} шагов — выбрано «{x}».',
      rj_ex0: 'Нет', rj_ex_kuch: 'Силовые', rj_ex_hiit: 'HIIT', rj_ex_kardio: 'Кардио', rj_ex_sport: 'Игровой спорт', rj_exN: 'Сколько раз в неделю?', rj_exMin: 'Длительность', rj_min: '{n} мин', rj_exK: 'В среднем +{k} ккал/день (MET {m})', rj_exP: 'При силовых белка больше: {g} г/кг',
      rj_nz14: 'Каждые 2 недели', rj_nz14H: 'Рекомендуем: колебания воды сглаживаются', rj_nz7: 'Каждую неделю', rj_nz7H: 'Чаще, но больше «шума»', rj_nzH: 'В день контроля взвешиваетесь: «по плану вы должны весить ~88,0 кг — сколько сейчас?» По ответу план корректируется.', rj_nzPush: 'Напоминать в день контроля',
      rj_res: 'Норма в день', rj_kcal: 'ккал', rj_g: 'г', rj_bju: 'Белки {p} · Жиры {f} · Углеводы {c} г', rj_rate: 'Темп: {r} кг в неделю', rj_tdee: 'Расход: {t} ккал (основной обмен {b} × {k}{x}) − {d} ккал', rj_tdeeG: 'Расход: {t} ккал + {d} ккал', rj_exPart: ' + тренировки {e}',
      rj_floorN: 'Норма на нижней границе ({f} ккал) — ниже не советуем.', rj_cps: 'Точки контроля', rj_cpRow: '{d} — ~{kg} кг', rj_goalRow: '{d} — цель {kg} кг', rj_chartA: 'План: с {a} кг до {b} кг, к {d}', rj_dis: 'Примерный расчёт — не медицинская рекомендация.',
      rj_saved: 'План запущен: {k} ккал/день', rj_stop: 'Остановить план', rj_stopped: 'План остановлен — вернулись к обычной норме', rj_edit: 'Изменить план',
      rj_ahead: 'Опережаете на {x} кг', rj_behind: 'Отстаёте на {x} кг', rj_onplan: 'Идёте по плану', rj_nextCp: 'Следующий контроль: {d}', rj_nextCpT: 'Контроль: сегодня', rj_left: 'До цели: {x} кг · {d}', rj_keepOn: 'Режим поддержания: {k} ккал/день',
      rj_cardT: 'Контрольное взвешивание', rj_cardB: 'По плану вы должны весить ~{kg} кг. Сколько сейчас?', rj_cardGo: 'Ввести', rj_inL: 'Вес сегодня, кг', rj_check: 'Посмотреть результат', rj_inH: 'Взвешивайтесь утром, после туалета, до еды — каждый раз в одинаковых условиях.',
      rj_planKg: 'По плану: {e} кг', rj_trendKg: 'Тренд: {t} кг (сегодня {w})', rj_trendH: 'Не одно взвешивание, а среднее последних (колебания воды и еды сглажены).',
      rj_v_oldinda: 'Отлично! Вы опережаете план на {x} кг.', rj_v_rejada: 'Идёте по плану — продолжайте.', rj_v_orqada: 'Отстаёте от плана на {x} кг. Ищем причину:',
      rj_r_yozilmagan: 'Не записано {n} дн. (из {of}): {d}.', rj_r_yozQ: 'Что было в эти дни?', rj_a_bayram: 'Праздник / гости', rj_a_kasal: 'Болел(а)', rj_a_unutdim: 'Забыл(а) записать',
      rj_r_bayram: 'В дни застолий обычно лишние 1 000–2 000 ккал — отставание отсюда. План не меняем, обычные дни всё вернут.', rj_r_kasal: 'Во время болезни организм задерживает воду — вес временно стоит. План не меняем, после выздоровления всё восстановится.', rj_r_unutdim: 'В незаписанные дни обычно едят больше (может, там было 3 000 ккал). Эти дни не входят в расчёт реального расхода.',
      rj_r_ortiq: 'В записанные дни в среднем {a} ккал — по плану {t} ккал (+{x}). {o} дн. выше нормы больше чем на 10 %.', rj_r_kam: 'В записанные дни в среднем {a} ккал — по плану {t} ккал. Для набора нужно больше.',
      rj_r_faollik: 'Ваш реальный расход ~{r} ккал в день, а в плане было {f} ккал ({x}). Активность ниже, чем указано, — план под это подстроен.', rj_r_faollikUp: 'Ваш реальный расход ~{r} ккал — на {x} ккал больше, чем в плане. Норма подстроена.',
      rj_r_shifokor: 'Записи полные, норма соблюдается, но вес стоит уже 4 недели. Иногда так бывает из-за гормонов (например, щитовидной железы) или лекарств — обратитесь к врачу. Это не диагноз.',
      rj_r_erta: 'Явной причины нет — задержка веса на 1–2 недели из-за воды бывает часто. Продолжайте план.',
      rj_new: 'Новая норма: {a} → {b} ккал ({x})', rj_newSame: 'Норма не изменилась: {b} ккал', rj_newBju: 'Белки {p} · Жиры {f} · Углеводы {c} г', rj_newDate: 'Дата цели: {a} → {b} (безопасный темп)', rj_protSug: 'Рекомендация по белку: {g} г (у вас вручную {m} г — не меняли).', rj_step150: 'За один контроль норма меняется не больше чем на ±150 ккал — на следующем подправим ещё.',
      rj_okBtn: 'Понятно', rj_reachT: 'Цель достигнута! 🎉', rj_reachB: '{kg} кг — цель плана. Теперь режим поддержания: {k} ккал/день. Здесь останавливаемся — снижаться дальше не нужно.', rj_reachLow: 'Если захотите ещё снизить вес, новую цель поставим только в здоровом диапазоне и после консультации с врачом.',
      rj_offT: 'Поставим точную цель?', rj_offB: 'Например, «−10 кг за 3 месяца»: план, темп в неделю и контроль каждые 2 недели — сразу видно, где отстаёте.', rj_offYes: 'Поставить', rj_offNo: 'Позже',
      rj_wk_oldinda: 'Опережаете план на {x} кг', rj_wk_orqada: 'Отстаёте от плана на {x} кг', rj_wk_rejada: 'Идёте по плану', rj_wkW_unl: 'не записано {n} дн.', rj_wkW_over: 'в среднем {a} ккал (план {t})',
      rj_push: 'Контрольное взвешивание: по плану ~{kg} кг. Сколько сейчас?', rj_profRow: 'Точная цель: {kg} кг · {d}', rj_profSet: 'Точная цель (со сроком)', rj_actInPlan: 'Активность и тренировки — в плане',
      rj_kcalD: '{k} ккал/день', rj_kg: 'кг', rj_perDay: 'ккал/день'
    }
  };
  var A = null, wz = null, nz = null;
  function T(k, o) { return A.T(k, o); }
  function esc(s) { return A.esc(s); }
  function st() { return A.st(); }
  function D() { return A.Dt; }
  function dec(x) { return A.dec(x, 1); }
  function lbl(d) { return A.kit.dLabel(d); }
  function rjNow() { var s = st(); return s && s.profile && s.profile.reja && s.profile.reja.on ? s.profile.reja : null; }
  function curW() { var s = st(); return A.S.currentWeight(s) || A.S.num(s.profile.weight); }
  function trendNow() {          // trend (Holt) — bitta tortish emas
    var s = st(), PL = window.KalkiPlato; if (!s.weights.length) return curW(); if (!PL) return curW();
    var ser = PL.trend(s.weights, D()); return ser.length ? ser[ser.length - 1].t : curW();
  }
  function trendPts(from) { var s = st(), PL = window.KalkiPlato; if (!PL || !s.weights.length) return []; return PL.trend(s.weights, D()).filter(function (x) { return x.d >= from; }).map(function (x) { return { d: x.d, kg: x.t }; }); }
  function avgSteps() { var s = st(), t = A.todayStr(), a = [], i; for (i = 1; i <= 14; i++) { var x = A.S.dayOf(s, D().addDays(t, -i)); if (x && x.steps > 300) a.push(x.steps); } return a.length >= 5 ? Math.round(a.reduce(function (p, c) { return p + c; }, 0) / a.length) : 0; }

  /* ---------- CHEK-LIST (6 qadam) ---------- */
  function wzOpen(src) {
    var s = st(), p = s.profile, r = rjNow(), steps = avgSteps(), nf = RJ.neatFromSteps(steps);
    wz = { i: r ? 1 : 0, src: src || '', sex: p.sex, age: p.age, height: p.height, w0: A.S.num(dec(curW()).replace(',', '.')), preg: !!p.preg, emiz: !!p.emiz,
      wg: r ? r.wg : (A.S.num(p.goalWeight) || null), pm: r ? '0' : (p.goal === 'slow' ? '0.25' : p.goal === 'lose' ? '0.5' : '0'), pace: 0, d: r ? r.d : '', neat: r ? r.neat : (nf || (p.job && A.S.LIM.JOB[p.job] ? p.job : (p.act >= 4 ? 'heavy' : p.act === 3 ? 'stand' : 'sit'))),
      steps: steps, nf: nf, ex: r && r.ex ? { t: r.ex.t, n: r.ex.n, min: r.ex.min } : { t: null, n: 3, min: 45 }, nz: r ? r.nz : 14, push: true, edit: !!r };
    paceSet(); A.stEv('maqsad', 'chek_ochildi' + (src ? '.' + src : ''));
    A.openSheet('rjset', wzHtml()); wzAfter();
  }
  function paceSet() { wz.pace = wz.pm === 'max' ? (RJ.maxRate(wz.w0) || 0.5) : (+wz.pm || 0); }          // eski «tez / sekin» tanlovi — shu yerda (sur'at → sana)
  function wzProf() { return { sex: wz.sex, age: wz.age, height: wz.height, weight: wz.w0, preg: wz.sex === 'f' && wz.preg, emiz: wz.sex === 'f' && wz.emiz, corr: st().profile.corr, protG: st().profile.protG }; }
  function wzDraft() { return { s: A.todayStr(), d: wz.pace ? '' : wz.d, pace: wz.pace, w0: wz.w0, wg: wz.wg, neat: wz.neat, ex: wz.ex.t ? wz.ex : null, nz: wz.nz }; }
  function wzCalc() { if (!(wz.wg > 0) || !(wz.w0 > 0)) return null; try { return RJ.hisob(A.S, wzProf(), wzDraft(), { D: D() }); } catch (e) { return null; } }
  function chips(act, items, cur) { return '<div class="rz-chips rj-chips">' + items.map(function (x) { return '<button type="button" class="rz-chip' + (String(cur) === String(x.v) ? ' on' : '') + '" data-act="' + act + '" data-v="' + esc(x.v) + '"' + (x.dis ? ' aria-disabled="true"' : '') + '>' + esc(x.t) + (x.h ? '<small>' + esc(x.h) + '</small>' : '') + '</button>'; }).join('') + '</div>'; } /* eslint-disable-line no-shadow -- asos v122: ichki nom tashqarisida ishlatilmaydi */
  function fld(id, label, val, mode) { return '<label class="rz-f rj-f" for="' + id + '"><span>' + esc(label) + '</span><input id="' + id + '" class="rz-in" type="text" inputmode="' + (mode || 'decimal') + '" autocomplete="off" value="' + esc(val == null ? '' : val) + '"></label>'; }
  function wzRead() {
    var v = function (id) { var e = A.$('#' + id); return e ? A.S.num(e.value) : null; }, x;
    if (wz.i === 0) { x = v('rjA'); if (x != null) wz.age = Math.round(x); x = v('rjH'); if (x != null) wz.height = Math.round(x); x = v('rjW'); if (x != null) wz.w0 = Math.round(x * 10) / 10; var pg = A.$('#rjPreg'), em = A.$('#rjEmiz'); if (pg) wz.preg = pg.checked; if (em) wz.emiz = em.checked; paceSet(); }
    if (wz.i === 1) { x = v('rjG'); if (x != null) wz.wg = x > 0 ? Math.round(x * 10) / 10 : null; var dd = A.$('#rjD'); if (dd && !wz.pace) wz.d = dd.value || ''; }
  }
  function lockCode() { var r = A.S.restrictions(wzProf()); return r.under18 ? 'yosh' : r.preg ? 'preg' : r.emiz ? 'emiz' : r.lowBmi ? 'lowBmi' : null; }
  function wzValid() {
    if (wz.i === 0) { var e = A.S.validate({ sex: wz.sex, age: wz.age, height: wz.height, weight: wz.w0, act: 2, goal: 'keep' }); return !e.age && !e.height && !e.weight && !e.sex; }
    if (wz.i === 1) { if (!(wz.wg >= 30 && wz.wg <= 300)) return false; var tk = RJ.tekshir(A.S, wzProf(), wz.wg); if (!tk.ok) return false; var h = wzCalc(); return !!h && (h.mode === 'keep' || !!(wz.pace || wz.d)); }
    return true;
  }
  function stepsBar() {
    var n = ['rj_s1', 'rj_s2', 'rj_s3s', 'rj_s4s', 'rj_s5', 'rj_s6'];
    return '<ol class="rj-steps">' + n.map(function (k, i) { return '<li class="' + (i < wz.i ? 'done' : i === wz.i ? 'on' : '') + '"' + (i === wz.i ? ' aria-current="step"' : '') + '><button type="button" data-act="rjgo" data-n="' + i + '"' + (i > wz.i ? ' disabled' : '') + ' aria-label="' + esc((i + 1) + '. ' + T(k)) + '"><i aria-hidden="true">' + (i < wz.i ? '✓' : i + 1) + '</i></button></li>'; }).join('') + '</ol><p class="rj-stn">' + esc(T('rj_step', { n: wz.i + 1 })) + ' · <b>' + esc(T(n[wz.i])) + '</b></p>';          // tor ekranda ham sig'adi: nomi faqat joriy qadamda
  }
  function goalInfo() {
    var tk = wz.wg > 0 ? RJ.tekshir(A.S, wzProf(), wz.wg) : null, h = wzCalc(), o = '';
    var lc = lockCode(); if (lc) o += '<p class="rj-msg warn">' + esc(T('rj_lock_' + lc)) + '</p>';
    if (tk && !tk.ok && tk.code === 'bmi') o += '<p class="rj-msg bad" role="alert">' + esc(T('rj_bmi', { b: dec(tk.bmi), m: dec(tk.minKg) })) + (tk.old ? ' ' + esc(T('rj_bmiOld', { m: dec(tk.minKg) })) : '') + '</p>';
    else if (tk && tk.soft) o += '<p class="rj-msg warn">' + esc(T('rj_soft', { b: dec(tk.bmi) })) + '</p>';
    if (h && (!tk || tk.ok)) {
      if (h.mode === 'keep') o += '<p class="rj-msg">' + esc(T('rj_sumK')) + '</p>';
      else {
        var wk = Math.max(1, Math.round(D().daysBetween(h.reja.s, h.reja.d) / 7));
        o += '<p class="rj-sum"><b>' + esc(T('rj_sum', { dk: (h.mode === 'lose' ? '−' : '+') + dec(Math.abs(h.reja.wg - h.reja.w0)), w: wk, r: dec(h.rate).replace(/^(\d)$/, '$1'), p: dec(h.pctWeek) })) + '</b> → ' + esc(lbl(h.reja.d)) + '</p>';
        if (h.tooFast && !wz.pace) o += '<p class="rj-msg warn" role="alert">' + esc(T(h.why === 'floor' ? 'rj_fastF' : 'rj_fast', { n: dec(h.need), m: dec(h.eff), d: lbl(h.realDate), f: A.fmt(h.floor) })) + '</p><div class="rz-actions"><button type="button" class="rz-btn sm" data-act="rjtake" data-d="' + h.realDate + '">' + esc(T('rj_take')) + '</button></div>';
      }
    }
    return '<div id="rjInfo" aria-live="polite">' + o + '</div>';
  }
  function resultHtml(h, edit) {
    var rj = h.reja, Dx = D(), tl = rj.d, cp = RJ.cps(rj, Dx), o = '';
    o += '<div class="rj-big"><b data-cnt="' + h.target + '">' + A.fmt(h.target) + '</b><small>' + esc(T('rj_perDay')) + '</small></div>';
    o += '<p class="rj-bju">' + esc(T('rj_bju', { p: h.macros.p, f: h.macros.f, c: h.macros.c })) + '</p>';
    if (h.mode !== 'keep') o += '<p class="rj-sum">' + esc(T('rj_rate', { r: dec(h.rate) })) + ' · ' + esc(lbl(tl)) + '</p>';
    o += '<p class="rz-p sm rz-mut">' + esc(T(h.mode === 'gain' ? 'rj_tdeeG' : 'rj_tdee', { t: A.fmt(h.tdee), b: A.fmt(h.bmr), k: String(h.pal).replace('.', ','), x: h.exK ? T('rj_exPart', { e: '+' + h.exK }) : '', d: A.fmt(Math.abs(h.def)) })) + '</p>';
    if (h.floorHit) o += '<p class="rj-msg warn">' + esc(T('rj_floorN', { f: A.fmt(h.floor) })) + '</p>';
    if (h.mode !== 'keep') {
      o += '<figure class="rj-fig">' + RJ.chart(rj, [], A.todayStr(), { D: Dx, cps: cp, aria: T('rj_chartA', { a: dec(rj.w0), b: dec(rj.wg), d: lbl(rj.d) }), xl: [{ d: rj.s, t: lbl(rj.s) }, { d: rj.d, t: lbl(rj.d) }] }) + '</figure>';
      o += '<h3 class="oq-h">' + esc(T('rj_cps')) + '</h3><ul class="rj-cpl">' + cp.slice(0, 4).map(function (c, i) { var last = c.d === rj.d; return '<li style="--i:' + i + '"><i aria-hidden="true"></i>' + esc(T(last ? 'rj_goalRow' : 'rj_cpRow', { d: lbl(c.d), kg: dec(c.kg) })) + '</li>'; }).join('') + (cp.length > 4 ? '<li class="more">… ' + esc(T('rj_goalRow', { d: lbl(rj.d), kg: dec(rj.wg) })) + '</li>' : '') + '</ul>';
    }
    return o + '<p class="rz-p sm rz-mut">' + esc(T('rj_dis')) + '</p>' + (edit ? '' : '');
  }
  function wzHtml() {
    var o = A.shHead(T('rj_T')) + stepsBar() + '<div class="rj-body" id="rjBody">', i = wz.i, canNext = wzValid();
    if (i === 0) {
      o += chips('rjsex', [{ v: 'm', t: T('rj_m') }, { v: 'f', t: T('rj_f') }], wz.sex) + '<div class="rj-g3">' + fld('rjA', T('rj_age'), wz.age, 'numeric') + fld('rjH', T('rj_h'), wz.height, 'numeric') + fld('rjW', T('rj_w'), dec(wz.w0)) + '</div>';
      if (wz.sex === 'f') o += '<label class="rz-chk"><input type="checkbox" id="rjPreg"' + (wz.preg ? ' checked' : '') + '><span>' + esc(T('rj_preg')) + '</span></label><label class="rz-chk"><input type="checkbox" id="rjEmiz"' + (wz.emiz ? ' checked' : '') + '><span>' + esc(T('rj_emiz')) + '</span></label>';
    } else if (i === 1) {
      var lc = lockCode();
      o += fld('rjG', T('rj_wg'), wz.wg ? dec(wz.wg) : '');
      if (!lc) o += '<div class="rz-fl">' + esc(T('rj_how')) + '</div>' + chips('rjpace', [{ v: '0.25', t: T('rj_pSlow'), h: T('rj_pSlowH') }, { v: '0.5', t: T('rj_pMid'), h: T('rj_pMidH') }, { v: 'max', t: T('rj_pFast'), h: T('rj_pFastH') }, { v: '0', t: T('rj_pDate') }], wz.pm)
        + (wz.pace ? '' : '<label class="rz-f rj-f" for="rjD"><span>' + esc(T('rj_pDate')) + '</span><input id="rjD" class="rz-in" type="date" min="' + D().addDays(A.todayStr(), 14) + '" value="' + esc(wz.d || '') + '"></label>');
      o += goalInfo();
    } else if (i === 2) {
      o += '<div class="rj-opts" role="radiogroup">' + ['sit', 'stand', 'heavy'].map(function (k) { var on = wz.neat === k; return '<button type="button" class="rj-opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-act="rjneat" data-v="' + k + '"><b>' + esc(T('rj_n_' + k)) + '</b><span>' + esc(T('rj_n_' + k + 'H')) + '</span></button>'; }).join('') + '</div>';
      if (wz.nf) o += '<p class="rz-p sm rz-mut">' + esc(T('rj_stepsH', { n: A.fmt(wz.steps), x: T('rj_n_' + wz.nf) })) + '</p>';
    } else if (i === 3) {
      o += chips('rjext', [{ v: '', t: T('rj_ex0') }, { v: 'kuch', t: T('rj_ex_kuch') }, { v: 'hiit', t: T('rj_ex_hiit') }, { v: 'kardio', t: T('rj_ex_kardio') }, { v: 'sport', t: T('rj_ex_sport') }], wz.ex.t || '');
      if (wz.ex.t) {
        o += '<div class="rz-fl">' + esc(T('rj_exN')) + '</div>' + chips('rjexn', [1, 2, 3, 4, 5, 6].map(function (n) { return { v: n, t: String(n) }; }), wz.ex.n) + '<div class="rz-fl">' + esc(T('rj_exMin')) + '</div>' + chips('rjexm', [20, 30, 45, 60, 90].map(function (n) { return { v: n, t: T('rj_min', { n: n }) }; }), wz.ex.min);
        var k = A.S.rejaEx(wz.ex, wz.w0); o += '<p class="rj-sum" id="rjExK">' + esc(T('rj_exK', { k: k, m: String(A.S.REJA_MET[wz.ex.t]).replace('.', ',') })) + '</p>';
        if (A.S.rejaKuch(wz.ex)) o += '<p class="rz-p sm rz-mut">' + esc(T('rj_exP', { g: String(A.S.PROT_KUCH).replace('.', ',') })) + '</p>';
      }
    } else if (i === 4) {
      o += '<div class="rj-opts" role="radiogroup">' + [14, 7].map(function (n) { var on = wz.nz === n; return '<button type="button" class="rj-opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-act="rjnz" data-v="' + n + '"><b>' + esc(T('rj_nz' + n)) + '</b><span>' + esc(T('rj_nz' + n + 'H')) + '</span></button>'; }).join('') + '</div><p class="rz-p sm">' + esc(T('rj_nzH')) + '</p>';
      if (A.pushCan()) o += '<label class="rz-chk"><input type="checkbox" id="rjPush"' + (wz.push ? ' checked' : '') + '><span>' + esc(T('rj_nzPush')) + '</span></label>';
    } else {
      var h = wzCalc(); o += '<h3 class="rj-h">' + esc(T('rj_res')) + '</h3>' + (h ? resultHtml(h) : '');
    }
    o += '</div><div class="rz-actions rj-nav">' + (i > 0 ? '<button type="button" class="rz-btn" data-act="rjback">' + esc(T('rj_back')) + '</button>' : '') + (i < 5 ? '<button type="button" class="rz-btn primary" data-act="rjnext"' + (canNext ? '' : ' disabled aria-disabled="true"') + '>' + esc(T('rj_next')) + '</button>' : '<button type="button" class="rz-btn primary" data-act="rjsave">' + esc(T('rj_start')) + '</button>') + '</div>';
    if (wz.edit && rjNow()) o += '<div class="rz-actions"><button type="button" class="rz-btn ghost sm" data-act="rjstop">' + esc(T('rj_stop')) + '</button></div>';
    return o;
  }
  function wzRepaint(focusId) { var sh = A.$('#rzSheet'), sc = sh ? sh.scrollTop : 0; A.setSheet(wzHtml()); if (sh) sh.scrollTop = sc; wzAfter(focusId); }
  function wzAfter(fid) { if (fid) { var e = A.$('#' + fid); if (e) { try { e.focus(); var n = e.value.length; e.setSelectionRange && e.type === 'text' && e.setSelectionRange(n, n); } catch (x) {} } } }
  function wzLive() {          // maqsad / sana yozilayotganda — faqat izoh va «Keyingisi» yangilanadi (fokus yo'qolmaydi)
    wzRead(); var inf = A.$('#rjInfo'); if (inf) { var t = document.createElement('div'); t.innerHTML = goalInfo(); inf.parentNode.replaceChild(t.firstChild, inf); }
    var nx = A.$('[data-act=rjnext]'); if (nx) { var ok = wzValid(); nx.disabled = !ok; if (ok) nx.removeAttribute('aria-disabled'); else nx.setAttribute('aria-disabled', 'true'); }
    if (wz.i === 0) { var b = A.$('[data-act=rjnext]'); if (b) b.disabled = !wzValid(); }
  }
  function wzSave() {
    var h = wzCalc(); if (!h) return; var s = st(), p = s.profile, t = A.todayStr(), rj = h.reja, oldT = A.planNow().target;
    var pu = A.$('#rjPush'); if (pu) wz.push = pu.checked;
    p.sex = wz.sex; p.age = wz.age; p.height = wz.height; p.weight = wz.w0; p.preg = wz.sex === 'f' && wz.preg; if (wz.sex === 'f' && wz.emiz) p.emiz = true; else delete p.emiz;
    if (Math.abs(curW() - wz.w0) > 0.04 || !s.weights.length) A.S.addWeight(s, t, wz.w0);
    var old = rjNow(); if (old && old.cp && old.cp.length && wz.edit) { rj.cp = old.cp.slice(); rj.q = old.q || {}; }
    p.goal = h.goal; p.goalWeight = h.mode === 'keep' ? null : rj.wg; if (h.mode !== 'keep') { p.mq = Object.assign({}, p.mq || {}, { date: rj.d }); }
    if (h.mode === 'keep') { delete p.reja; } else p.reja = rj;
    A.stEv('maqsad', wz.edit ? 'ozgartirildi' : 'boshlandi'); if (wz.src) A.stEv('maqsad', 'manba.' + wz.src); A.stEv('maqsad', 'mashq.' + (rj.ex ? rj.ex.t : 'yoq')); A.stEv('maqsad', 'neat.' + rj.neat);
    var pushOn = wz.push && A.pushCan(); wz = null; A.closeSheet(); A.commit(); A.vib();
    A.toast(T('rj_saved', { k: A.fmt(A.planNow().target) }), null, true); void oldT;
    if (h.mode !== 'keep') pushPlan(pushOn);
  }
  function stopPlan() { var p = st().profile; delete p.reja; A.stEv('maqsad', 'toxtatildi'); wz = null; A.closeSheet(); A.commit(); A.toast(T('rj_stopped')); A.pushNz(null); }
  function pushPlan(ask) { var rj = rjNow(); if (!rj || rj.keep) { A.pushNz(null); return; } var d = RJ.nextCp(rj, D()); A.pushNz({ d: d, kg: RJ.expAt(rj, d, D()), text: T('rj_push', { kg: dec(RJ.expAt(rj, d, D())) }) }, ask); }

  /* ---------- NAZORAT ---------- */
  function rowsFor(from, to) {          // [from, to] — har kun: yozilgan kkal, to'liqmi (kun yakunlangan va ≥ 60 % limit), limit, formula sarfi
    var s = st(), t0 = A.todayStr(), out = []; for (var d = from; d <= to; d = D().addDays(d, 1)) { var r = A.ygRow(d, t0), dp = A.S.dayPlan(s, d); out.push({ d: d, n: r.n, kcal: r.kcal, lim: r.lim, full: r.n > 0 && r.complete && r.kcal >= r.lim * RJ.LOWDAY, spend: dp.spend }); } return out;
  }
  function nzModel(rj, base) {
    var t = A.todayStr(), Dx = D(), y = Dx.addDays(t, -1), last = RJ.lastCp(rj), from = last < y ? last : Dx.addDays(y, -13), pl = A.planNow(), cur = trendNow();
    var tdee = base ? base.tdee : pl.tdee, target = base ? base.target : pl.target;
    return RJ.nazorat({ rj: rj, today: t, cur: cur, rowsP: rowsFor(from, y), rows28: rowsFor(Dx.addDays(t, -28), y), weights: st().weights, target: target, tdee: tdee, floor: pl.floorMin, D: Dx });
  }
  function nzOpen(src) { var rj = rjNow(); if (!rj) return; nz = { step: 'in', src: src || '' }; A.stEv('maqsad', 'nazorat_ochildi' + (src ? '.' + src : '')); A.openSheet('rjnz', nzHtml()); setTimeout(function () { var e = A.$('#rjNzW'); if (e) try { e.focus(); } catch (x) {} }, 300); }
  function nzHtml() {
    var rj = rjNow(), Dx = D(), t = A.todayStr(); if (!rj || !nz) return '';
    if (nz.step === 'in') { var e = RJ.expAt(rj, t, Dx); return A.shHead(T('rj_cardT')) + '<p class="rj-lead">' + esc(T('rj_cardB', { kg: dec(e) })) + '</p>' + fld('rjNzW', T('rj_inL'), '') + '<p class="rz-p sm rz-mut">' + esc(T('rj_inH')) + '</p><div class="rz-actions"><button type="button" class="rz-btn primary" data-act="rjnzgo">' + esc(T('rj_check')) + '</button></div>'; }
    var m = nz.m, h = m.h, o = A.shHead(T('rj_cardT')), cls = m.reached ? 'ok' : m.st === 'orqada' ? 'bh' : 'ok', gx = dec(Math.abs(m.gap));
    if (m.reached) { var kk = nz.after ? nz.after.target : m.newTarget; return o + '<div class="rj-reach"><b>' + esc(T('rj_reachT')) + '</b></div>' + A.lolaB(T('rj_reachB', { kg: dec(rj.wg), k: A.fmt(kk) }), { cls: 'oq-lb' }) + '<p class="rz-p sm">' + esc(T('rj_reachLow')) + '</p>' + nzChart() + '<div class="rz-actions"><button type="button" class="rz-btn primary" data-act="sheetclose">' + esc(T('rj_okBtn')) + '</button></div>'; }
    o += '<div class="rj-verd ' + cls + '"><b>' + esc(m.st === 'oldinda' ? '−' + gx : m.st === 'orqada' ? '+' + gx : '±0') + '<small> ' + esc(T('rj_kg')) + '</small></b><span>' + esc(T(m.st === 'oldinda' ? 'rj_ahead' : m.st === 'orqada' ? 'rj_behind' : 'rj_onplan', { x: gx })) + '</span></div>';
    o += '<p class="rj-kv"><span>' + esc(T('rj_planKg', { e: dec(m.exp) })) + '</span><span>' + esc(T('rj_trendKg', { t: dec(m.cur), w: dec(nz.w) })) + '</span></p><p class="rz-p sm rz-mut">' + esc(T('rj_trendH')) + '</p>';
    o += nzChart();
    o += A.lolaB(T('rj_v_' + m.st, { x: gx }), { cls: 'oq-lb' });
    if (m.st === 'orqada') o += '<ul class="rj-rs">' + m.reasons.map(function (r) { return '<li class="rj-r ' + r.k + '"><i aria-hidden="true"></i><div>' + reasonHtml(r, rj) + '</div></li>'; }).join('') + '</ul>';
    var a = nz.after; if (a) {
      o += '<div class="rj-new"><b>' + esc(a.dT ? T('rj_new', { a: A.fmt(a.from), b: A.fmt(a.target), x: (a.dT > 0 ? '+' : '−') + Math.abs(a.dT) }) : T('rj_newSame', { b: A.fmt(a.target) })) + '</b><span>' + esc(T('rj_newBju', { p: a.macros.p, f: a.macros.f, c: a.macros.c })) + '</span>' + (a.newDate ? '<span>' + esc(T('rj_newDate', { a: lbl(a.d0), b: lbl(a.newDate) })) + '</span>' : '') + (a.capped ? '<small>' + esc(T('rj_step150')) + '</small>' : '') + (a.protSug ? '<small>' + esc(T('rj_protSug', { g: a.protSug, m: a.protMan })) + '</small>' : '') + '</div>';
    }
    return o + '<div class="rz-actions"><button type="button" class="rz-btn primary" data-act="sheetclose">' + esc(T('rj_okBtn')) + '</button></div>';
  }
  function reasonHtml(r, rj) {
    if (r.k === 'yozilmagan') {
      var q = rj.q || {}, ds = r.days.slice(0, 6).map(lbl).join(', ') + (r.days.length > 6 ? '…' : ''), o = '<p>' + esc(T('rj_r_yozilmagan', { n: r.n, of: r.of, d: ds })) + '</p>';
      var an = r.days.map(function (d) { return q[d]; }).filter(Boolean), top = an.length ? an.sort(function (a, b) { return an.filter(function (x) { return x === b; }).length - an.filter(function (x) { return x === a; }).length; })[0] : null;
      o += '<p class="rj-q">' + esc(T('rj_r_yozQ')) + '</p><div class="rz-chips rj-chips">' + ['bayram', 'kasal', 'unutdim'].map(function (k) { return '<button type="button" class="rz-chip' + (top === k ? ' on' : '') + '" data-act="rjans" data-v="' + k + '">' + esc(T('rj_a_' + k)) + '</button>'; }).join('') + '</div>';
      if (top) o += '<p class="rz-p sm">' + esc(T('rj_r_' + top)) + '</p>';
      return o;
    }
    if (r.k === 'ortiq') return '<p>' + esc(T('rj_r_ortiq', { a: A.fmt(r.avg), t: A.fmt(r.target), x: A.fmt(r.avg - r.target), o: r.over })) + '</p>';
    if (r.k === 'kam') return '<p>' + esc(T('rj_r_kam', { a: A.fmt(r.avg), t: A.fmt(r.target) })) + '</p>';
    if (r.k === 'faollik') return '<p>' + esc(T(r.diff < 0 ? 'rj_r_faollik' : 'rj_r_faollikUp', { r: A.fmt(r.real), f: A.fmt(r.formula), x: (r.diff > 0 ? '+' : '−') + A.fmt(Math.abs(r.diff)) })) + '</p>';
    return '<p>' + esc(T('rj_r_' + r.k)) + '</p>';
  }
  function nzChart() { var rj = rjNow(); if (!rj) return ''; return '<figure class="rj-fig">' + chartFor(rj, 'nz') + '</figure>'; }
  function chartFor(rj, id) {
    var Dx = D(), t = A.todayStr(), nx = RJ.nextCp(rj, Dx), cps = RJ.cps(rj, Dx).filter(function (c) { return c.d !== nx; });
    if (!rj.keep && nx <= rj.d) cps.push({ d: nx, kg: RJ.expAt(rj, nx, Dx), next: true });          // keyingi nazorat — alohida belgi (qo'lda o'tkazilgan nazoratdan keyin sana siljiydi)
    var from = rj.cp && rj.cp.length ? (rj.d0 || rj.s) : rj.s, pts = trendPts(from < rj.s ? from : rj.s); void id;
    return RJ.chart(rj, pts, t, { D: Dx, cps: cps, aria: T('rj_chartA', { a: dec(rj.w0), b: dec(rj.wg), d: lbl(rj.d) }), xl: [{ d: rj.s, t: lbl(rj.s) }, { d: rj.d, t: lbl(rj.d) }] });
  }
  /* nazorat: tortish → trend → tahlil → yangi me'yor (darhol; javob o'zgarsa qayta hisoblanadi — boshlang'ich holatdan) */
  function nzGo() {
    var e = A.$('#rjNzW'), w = e ? A.S.num(e.value) : 0; if (!(w >= 30 && w <= 300)) { A.flashEl(e); return; }
    var s = st(), t = A.todayStr(); A.S.addWeight(s, t, Math.round(w * 10) / 10); nz.w = Math.round(w * 10) / 10;
    var rj = rjNow(), pl = A.planNow(); nz.base = { corr: Math.round(A.S.num(s.profile.corr)), def: rj.def, d: rj.d, tdee: pl.tdee, target: pl.target, cp: (rj.cp || []).filter(function (c) { return c.d !== t; }) };
    nzApply(); nz.step = 'res'; A.stEv('maqsad', 'nazorat.' + nz.m.st); nz.m.reasons.forEach(function (r) { A.stEv('maqsad', 'sabab.' + r.k); });
    A.setSheet(nzHtml()); var sh = A.$('#rzSheet'); if (sh) { sh.scrollTop = 0; sh.classList.remove('oq-go'); void sh.offsetWidth; sh.classList.add('oq-go'); }
  }
  function nzApply() {
    var s = st(), p = s.profile, rj = p.reja, b = nz.base, t = A.todayStr(); rj.cp = b.cp.slice(); rj.def = b.def; rj.d = b.d; p.corr = b.corr || undefined; if (!p.corr) delete p.corr;
    var m = nzModel(rj, b); nz.m = m;
    var rec = { d: t, w: nz.w, exp: m.exp, t: Math.round(m.cur * 10) / 10, st: m.reached ? 'yetdi' : m.st, r: m.reasons.length ? m.reasons[0].k : '', k: m.newTarget }; rj.cp.push(rec);
    if (m.adj) { p.corr = Math.max(-A.S.LIM.CORR_MAX, Math.min(A.S.LIM.CORR_MAX, b.corr + m.adj)); }
    if (m.reached) { rj.keep = t; rj.def = 0; p.goal = 'keep'; A.stEv('maqsad', 'yetdi'); }
    else { rj.def = Math.max(-600, Math.min(1100, m.def)); if (m.newDate) { rj.d0 = rj.d0 || b.d; rj.d = m.newDate; if (p.mq) p.mq.date = m.newDate; } }
    var pl2 = A.planNow(), pm = p.protG ? A.S.protein(Object.assign({}, p, { protG: undefined }), curW()) : null;
    nz.after = { from: b.target, target: pl2.target, dT: pl2.target - b.target, macros: pl2.macros, newDate: m.newDate, d0: b.d, capped: m.capped, protSug: pm && pm.auto !== p.protG ? pm.auto : 0, protMan: p.protG || 0 };
    A.commit(); pushPlan(false);
  }
  function nzAns(k) {
    var rj = rjNow(); if (!rj || !nz || !nz.m) return; var r = nz.m.reasons.filter(function (x) { return x.k === 'yozilmagan'; })[0]; if (!r) return;
    rj.q = rj.q || {}; r.days.forEach(function (d) { rj.q[d] = k; }); A.stEv('maqsad', 'javob.' + k); nzApply(); var sh = A.$('#rzSheet'), sc = sh ? sh.scrollTop : 0; A.setSheet(nzHtml()); if (sh) sh.scrollTop = sc;
  }

  function reach() {          // maqsadga yetildi: saqlash rejimi (defitsit 0), tabrik; bundan pastga tushish taklif qilinmaydi
    var s = st(), p = s.profile, rj = p.reja, t = A.todayStr(); if (!rj) return; rj.keep = t; rj.def = 0; p.goal = 'keep'; rj.cp = (rj.cp || []).concat([{ d: t, w: Math.round(curW() * 10) / 10, exp: RJ.expAt(rj, t, D()), t: Math.round(trendNow() * 10) / 10, st: 'yetdi', k: 0 }]).slice(-26);
    A.stEv('maqsad', 'yetdi'); A.commit(); A.pushNz(null); var k = A.planNow().target;
    A.openSheet('rjreach', A.shHead(T('rj_T')) + '<div class="rj-reach"><b>' + esc(T('rj_reachT')) + '</b></div>' + A.lolaB(T('rj_reachB', { kg: dec(rj.wg), k: A.fmt(k) }), { cls: 'oq-lb' }) + '<p class="rz-p sm">' + esc(T('rj_reachLow')) + '</p><div class="rz-actions"><button type="button" class="rz-btn primary" data-act="sheetclose">' + esc(T('rj_okBtn')) + '</button></div>');
  }
  /* ---------- Bugun: karta (nazorat kuni / maqsadga yetdi / bir martalik taklif) ---------- */
  function cardHtml(t) {
    var rj = rjNow(), Dx = D(); if (!rj) return '';
    if (!rj.keep && st().weights.length) { var hl = RJ.holat(rj, trendNow(), t, Dx); if (hl && hl.reached) return '<section class="rz-card rj-card rj-cardok" id="rjReach"><div class="rj-ct"><span class="rj-ci" aria-hidden="true">🎉</span><b>' + esc(T('rj_reachT')) + '</b></div><div class="rz-actions"><button type="button" class="rz-btn primary sm" data-act="rjreach">' + esc(T('rj_okBtn')) + '</button></div></section>'; }          // nazoratni kutmasdan: trend maqsadga yetdi — saqlash rejimi
    if (RJ.due(rj, t, Dx)) { var e = RJ.expAt(rj, t, Dx); return '<section class="rz-card rj-card" id="rjCard"><div class="rj-ct"><span class="rj-ci" aria-hidden="true">⚖</span><b>' + esc(T('rj_cardT')) + '</b></div><p class="rz-p sm">' + esc(T('rj_cardB', { kg: dec(e) })) + '</p><div class="rz-actions"><button type="button" class="rz-btn primary sm" data-act="rjnzopen">' + esc(T('rj_cardGo')) + '</button></div></section>'; }
    return '';
  }
  function offerHtml() {
    var s = st(), p = s.profile, pf = A.prefs(); if (rjNow() || pf.rjOff || !s.setup) return ''; if (A.S.restrictions(p).keepOnly) return '';
    if (!(p.goal === 'lose' || p.goal === 'slow' || p.goal === 'gain' || A.S.num(p.goalWeight) > 0)) return '';
    if (!offerHtml.seen) { offerHtml.seen = 1; A.stEv('maqsad', 'taklif.korsatildi'); }
    return '<section class="rz-card rj-off" id="rjOffer"><b>' + esc(T('rj_offT')) + '</b><p class="rz-p sm">' + esc(T('rj_offB')) + '</p><div class="rz-actions"><button type="button" class="rz-btn ghost sm" data-act="rjoffno">' + esc(T('rj_offNo')) + '</button><button type="button" class="rz-btn primary sm" data-act="rjoffyes">' + esc(T('rj_offYes')) + '</button></div></section>';
  }

  /* ---------- Tahlil «Yo'lim»: asosiy element ---------- */
  function yolHtml() {
    var rj = rjNow(), t = A.todayStr(), Dx = D();
    if (!rj) { var s = st(); if (A.S.restrictions(s.profile).keepOnly) return '';          // maqsadsiz — blok markazida bitta katta karta: misol + bitta tugma
      var wk = A.oqWeek ? A.oqWeek(false) : '';
      return '<div class="rj-hero" id="rjHero"><svg class="rj-hv" viewBox="0 0 120 56" aria-hidden="true"><path class="pl" d="M6 10 L114 46"/><path class="tr" pathLength="100" d="M6 12 C26 14 38 20 52 24 S78 31 86 33"/><circle class="cp" cx="42" cy="21.6" r="3.2"/><circle class="cp" cx="78" cy="33.6" r="3.2"/><path class="fl" d="M114 46 V30 h8 l-3 3.5 3 3.5 h-8"/></svg>'
        + '<h3 class="rj-ht">' + esc(T('rj_heroT')) + '</h3><p class="rj-hx"><b>' + esc(T('rj_heroEx')) + '</b><span>' + esc(T('rj_heroH')) + '</span></p>'
        + '<button type="button" class="rz-btn rj-hb ta-tap" data-act="rjsetopen" data-src="yolim" id="rjYolSet">' + esc(T('rj_heroBtn')) + '</button>' + wk + '</div>'; }
    var hl = RJ.holat(rj, trendNow(), t, Dx), cls = rj.keep ? 'ok' : hl.st === 'orqada' ? 'bh' : 'ok', nx = RJ.nextCp(rj, Dx), o = '<div class="rj-yol ' + cls + '" id="rjYol">';
    o += '<div class="rj-yh"><span class="rj-chip ' + cls + '">' + esc(rj.keep ? T('rj_keepOn', { k: A.fmt(A.planNow().target) }) : T(hl.st === 'oldinda' ? 'rj_ahead' : hl.st === 'orqada' ? 'rj_behind' : 'rj_onplan', { x: dec(Math.abs(hl.gap)) })) + '</span></div>';
    o += '<button type="button" class="rj-chb ta-tap" data-act="rjplan" aria-label="' + esc(T('rj_open')) + '">' + chartFor(rj, 'yol') + '</button>';
    if (!rj.keep) o += '<div class="rj-yf"><span>' + esc(nx <= t ? T('rj_nextCpT') : T('rj_nextCp', { d: lbl(nx) })) + '</span><span>' + esc(T('rj_left', { x: dec(hl.left), d: lbl(rj.d) })) + '</span></div>';
    return o + '</div>';
  }
  function planSheet() {
    var rj = rjNow(); if (!rj) { wzOpen('yolim'); return; } var pl = A.planNow(), t = A.todayStr(), hl = RJ.holat(rj, trendNow(), t, D()), o = A.shHead(T('rj_T'));
    o += '<div class="rj-big"><b>' + A.fmt(pl.target) + '</b><small>' + esc(T('rj_kcal')) + '</small></div><p class="rj-bju">' + esc(T('rj_bju', { p: pl.macros.p, f: pl.macros.f, c: pl.macros.c })) + '</p>';
    o += '<figure class="rj-fig">' + chartFor(rj, 'pl') + '</figure>';
    if (!rj.keep) o += '<p class="rj-kv"><span>' + esc(T('rj_planKg', { e: dec(hl.exp) })) + '</span><span>' + esc(T('rj_trendKg', { t: dec(hl.cur), w: dec(curW()) })) + '</span></p>';
    if (rj.cp && rj.cp.length) o += '<h3 class="oq-h">' + esc(T('rj_cps')) + '</h3><ul class="rj-cpl done">' + rj.cp.slice(-6).map(function (c, i) { return '<li style="--i:' + i + '" class="' + (c.st === 'orqada' ? 'bh' : 'ok') + '"><i aria-hidden="true"></i>' + esc(lbl(c.d) + ' — ' + dec(c.t || c.w) + ' / ' + dec(c.exp) + ' kg') + '</li>'; }).join('') + '</ul>';
    if (A.oqWeek) o += A.oqWeek(true);          // haftalik maqsadlar (oqsil/kletchatka/yog' kunlari) — shu bitta joyda
    o += '<div class="rz-actions">' + (RJ.due(rj, t, D()) ? '<button type="button" class="rz-btn primary" data-act="rjnzopen">' + esc(T('rj_cardGo')) + '</button>' : '') + '<button type="button" class="rz-btn" data-act="rjsetopen" data-src="reja">' + esc(T('rj_edit')) + '</button></div>';
    A.openSheet('rjplan', o + '<p class="rz-p sm rz-mut">' + esc(T('rj_dis')) + '</p>');
  }
  /* haftalik xulosa / maktub: «Rejadan +0,4 kg oldindasiz» + qisqa sabab (shu hafta) */
  function weekLine(end) {
    var rj = rjNow(); if (!rj || rj.keep) return null; var t = end || A.todayStr(), hl = RJ.holat(rj, trendNow(), t, D()); if (!hl) return null;
    var why = ''; if (hl.st === 'orqada') { var rows = rowsFor(D().addDays(t, -6), D().addDays(t, -1)), un = rows.filter(function (r) { return !(r.n > 0); }).length, full = rows.filter(function (r) { return r.full; }), pl = A.planNow(), av = full.length ? Math.round(full.reduce(function (a, r) { return a + r.kcal; }, 0) / full.length) : 0;
      if (un >= 2) why = T('rj_wkW_unl', { n: un }); else if (av > pl.target + 100) why = T('rj_wkW_over', { a: A.fmt(av), t: A.fmt(pl.target) }); }
    return { st: hl.st, text: T('rj_wk_' + hl.st, { x: dec(Math.abs(hl.gap)) }) + (why ? ' · ' + why : '') };
  }
  function profRow() { var rj = rjNow(); return rj ? T('rj_profRow', { kg: dec(rj.wg), d: lbl(rj.d) }) : ''; }
  /* push / Android: ilova ochilganda — nazorat kuni bo'lsa bildirishnoma (yoki ilova ichida karta) */
  function act(a, el) {
    switch (a) {
      case 'rjsetopen': wzOpen(el && el.getAttribute('data-src')); return true;
      case 'rjplan': planSheet(); return true;
      case 'rjgo': { wzRead(); var n = +el.getAttribute('data-n'); if (n < wz.i) { wz.i = n; wzRepaint(); } return true; }
      case 'rjnext': wzRead(); if (!wzValid()) { var b = A.$('#rjBody input'); if (b) A.flashEl(b); return true; } if (wz.i === 1 && lockCode() && !(wz.wg === wz.w0)) { wz.wg = wz.w0; }
        if (wz.i === 4) { var pu = A.$('#rjPush'); if (pu) wz.push = pu.checked; } wz.i = Math.min(5, wz.i + 1); wzRepaint(); var sh = A.$('#rzSheet'); if (sh) sh.scrollTop = 0; return true;
      case 'rjback': wzRead(); if (wz.i === 4) { var pu2 = A.$('#rjPush'); if (pu2) wz.push = pu2.checked; } wz.i = Math.max(0, wz.i - 1); wzRepaint(); return true;
      case 'rjsex': wzRead(); wz.sex = el.getAttribute('data-v') === 'f' ? 'f' : 'm'; wzRepaint(); return true;
      case 'rjpace': wzRead(); wz.pm = el.getAttribute('data-v'); paceSet(); wzRepaint(); return true;
      case 'rjtake': wz.pm = '0'; wz.pace = 0; wz.d = el.getAttribute('data-d'); wzRepaint(); return true;
      case 'rjneat': wz.neat = el.getAttribute('data-v'); wzRepaint(); return true;
      case 'rjext': wz.ex.t = el.getAttribute('data-v') || null; wzRepaint(); return true;
      case 'rjexn': wz.ex.n = +el.getAttribute('data-v'); wzRepaint(); return true;
      case 'rjexm': wz.ex.min = +el.getAttribute('data-v'); wzRepaint(); return true;
      case 'rjnz': wz.nz = +el.getAttribute('data-v') === 7 ? 7 : 14; wzRepaint(); return true;
      case 'rjsave': wzSave(); return true;
      case 'rjstop': stopPlan(); return true;
      case 'rjnzopen': nzOpen(el && el.getAttribute('data-src')); return true;
      case 'rjnzgo': nzGo(); return true;
      case 'rjreach': reach(); return true;
      case 'rjans': nzAns(el.getAttribute('data-v')); return true;
      case 'rjoffyes': A.prefs().rjOff = 'ha'; A.stEv('maqsad', 'taklif.ha'); A.save(); wzOpen('taklif'); return true;
      case 'rjoffno': A.prefs().rjOff = A.todayStr(); A.stEv('maqsad', 'taklif.yoq'); A.save(); A.render(); return true;
    }
    return false;
  }
  function input(t) { if (!wz || !t || !t.id) return false; if (t.id === 'rjG' || t.id === 'rjD' || t.id === 'rjA' || t.id === 'rjH' || t.id === 'rjW') { wzLive(); return true; } return false; }
  function init(api) { A = api; Object.keys(STR).forEach(function (l) { api.D[l] = api.D[l] || {}; Object.keys(STR[l]).forEach(function (k) { if (api.D[l][k] == null) api.D[l][k] = STR[l][k]; }); }); }
  window.KalkiMaqsadUI = { init: init, act: act, input: input, cardHtml: cardHtml, offerHtml: offerHtml, yolHtml: yolHtml, weekLine: weekLine, profRow: profRow, open: wzOpen, nzOpen: nzOpen, planSheet: planSheet, pushPlan: pushPlan, STR: STR, rjNow: rjNow };
})();

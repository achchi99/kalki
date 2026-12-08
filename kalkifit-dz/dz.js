/* KalkiFit qayta dizayn — 1-bosqich PROTOTIPI (faqat Bugun ekrani, ikki yo'nalish: a.html «Dasturxon», b.html «Aniq").
 * Haqiqiy ilova kodiga va foydalanuvchi ma'lumotiga TEGMAYDI: namunaviy kun (ilovadagi ?demo=1 bilan bir xil raqamlar), localStorage'ga yozilmaydi.
 * Til: ?lang=uz|ru|cyr (ЎЗ — uz matnining translit'i, assets/translit.js). Matnlar ilovadagi nomlar bilan bir xil (docs/lugat.md).
 * Harakat: halqa to'lishi va raqam sanab chiqishi — ochilganda BIR marta; to'lqin — sekin; prefers-reduced-motion bo'lsa hammasi o'chadi. */
(function () {
  'use strict';
  var q = /[?&]lang=(uz|ru|cyr)\b/.exec(location.search), LANG = q ? q[1] : 'uz', L = LANG === 'ru' ? 'ru' : 'uz';
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STR = {
    uz: { title: 'Bugun', left: 'Qoldi', kcal: 'kkal', eaten: "Iste'mol", goal: 'Maqsad', ofGoal: 'maqsaddan', p: 'Oqsil', f: "Yog'", c: 'Uglevod', g: 'g', ml: 'ml',
      fib: 'Kletchatka', qual: 'Ovqat sifati', meals: 'Bugungi ovqatlar', b: 'Nonushta', l: 'Tushlik', d: 'Kechki ovqat', s: 'Tamaddi', notYet: 'Hali yozilmagan', yest: 'Kechagidek',
      qa1: 'Nima yesam ekan?', qa1h: 'Qolgan {n} kkal ichida', qa2: 'Buni yesam-chi?', qa2h: "Yeyishdan oldin ko'ring",
      adv: 'Lola', advRole: 'maslahatchingiz', advSay: "Kecha to'y bo'lgandir: +15 g yog'. Bugun esa tartib bilan — barakalla 🙂", advMore: 'Batafsil',
      note: 'Tahlilingiz tayyor: nega vazn tushmayapti', open: 'Ochish',
      dayEnd: 'Kun yakuni', dayEndT: "Oqsil hali 76 g kam. Kechki ovqatga tovuq yoki tvorog qo'shsangiz, kun me'yorda yopiladi — shirinlikka esa 150 kkal joy qoladi.",
      move: 'Harakat', steps: 'Qadam', stepsH: 'Telefon hisobladi', ex: "Mashg'ulot", exH: 'Bugun hali yoʻq', min: 'daq', add: "Qo'shish", water: 'Suv', waterH: 'Choy va sharbat ham hisobda',
      nav: ['Bugun', 'Tahlil', "Qo'shish", 'Maslahat', 'Yana'], wk: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'],
      wd: ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'], mon: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
      added: "Qo'shildi", prof: 'Profil', wkThis: 'Shu hafta', more: 'Yana {n} ta',
      food: { non: 'Non (obi non)', tvorog: 'Tvorog 5 %', choy: "Ko'k choy", osh: 'Osh (palov)' }, unit: { non: "1 bo'lak", tvorog: '150 g', choy: '1 piyola', osh: '1 kosa' },
      lv: { ok: "me'yorda", hi: "ko'p", lo: 'kam' },
      overL: "Me'yordan ortiq", qpT: 'Yaqinda yeganlaringiz', backToday: 'Bugunga qaytish', close: 'Yopish',
      names: ['Lola', 'Shavkat', 'Malika', 'Rustam'],
      say: { happy: "Kecha to'y bo'lgandir: +15 g yog'. Bugun esa tartib bilan — barakalla 🙂", think: "Bugun oqsil kamroq. Kechki ovqatga nima qo'shsak ekan…",
        joke: 'Divan bugun sizsiz zerikdi — 3\u00A0900 qadam! 😄', worry: "Bugun me'yordan biroz oshdi. Hech gap yo'q — ertaga yengilroq boshlaymiz.", sleep: "Kech bo'ldi. Ertalab gaplashamiz 🌙" } },
    ru: { title: 'Сегодня', left: 'Осталось', kcal: 'ккал', eaten: 'Съедено', goal: 'Цель', ofGoal: 'от цели', p: 'Белки', f: 'Жиры', c: 'Углеводы', g: 'г', ml: 'мл',
      fib: 'Клетчатка', qual: 'Качество еды', meals: 'Еда за сегодня', b: 'Завтрак', l: 'Обед', d: 'Ужин', s: 'Перекус', notYet: 'Пока не записан', yest: 'Как вчера',
      qa1: 'Что бы мне съесть?', qa1h: 'В пределах {n} ккал', qa2: 'А если съесть это?', qa2h: 'Узнайте до того, как съесть',
      adv: 'Лола', advRole: 'ваш советник', advSay: 'Вчера, похоже, был той: +15 г жиров. А сегодня всё по плану — молодец 🙂', advMore: 'Подробнее',
      note: 'Разбор готов: почему вес не снижается', open: 'Открыть',
      dayEnd: 'Итог дня', dayEndT: 'Белка пока не хватает 76 г. Добавьте к ужину курицу или творог — день закроется в норме, и ещё 150 ккал останется на сладкое.',
      move: 'Движение', steps: 'Шаги', stepsH: 'Посчитал телефон', ex: 'Тренировка', exH: 'Сегодня пока нет', min: 'мин', add: 'Добавить', water: 'Вода', waterH: 'Чай и сок тоже считаются',
      nav: ['Сегодня', 'Анализ', 'Добавить', 'Совет', 'Ещё'], wk: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
      wd: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'], mon: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
      added: 'Добавлено', prof: 'Профиль', wkThis: 'Эта неделя', more: 'Ещё {n}',
      food: { non: 'Лепёшка (оби нон)', tvorog: 'Творог 5 %', choy: 'Зелёный чай', osh: 'Плов' }, unit: { non: '1 кусок', tvorog: '150 г', choy: '1 пиала', osh: '1 касa' },
      lv: { ok: 'в норме', hi: 'много', lo: 'мало' },
      overL: 'Сверх нормы', qpT: 'Недавно ели', backToday: 'Вернуться к сегодня', close: 'Закрыть',
      names: ['Лола', 'Шавкат', 'Малика', 'Рустам'],
      say: { happy: 'Вчера, похоже, был той: +15 г жиров. А сегодня всё по плану — молодец 🙂', think: 'Белка сегодня маловато. Думаю, что бы добавить к ужину…',
        joke: 'Диван сегодня скучал без вас — 3\u00A0900 шагов! 😄', worry: 'Сегодня чуть выше нормы. Ничего страшного — завтра начнём полегче.', sleep: 'Уже поздно. Поговорим утром 🌙' } }
  };
  STR.ru.unit.osh = '1 коса';
  /* Namunaviy kun — ilovadagi ?demo=1 bugungi raqamlari (tuxum o'rniga tvorog — illyustratsiya to'plamini ko'rsatish uchun; jami o'zgarmagan) */
  var DAY = { goal: 1664, eaten: 889, mac: { p: [34, 110], f: [35, 37], c: [109, 223] }, fib: [4.4, 25], qual: 39,
    meals: [{ k: 'b', items: [['non', 257], ['tvorog', 155], ['choy', 2]] }, { k: 'l', items: [['osh', 475]] }, { k: 'd', items: [] }, { k: 's', items: [] }],
    steps: [3900, 8000], ex: 0, water: [950, 2250],
    week: ['lo', 'today', '', '', '', '', ''] };          // Du — kam, Se — bugun
  var tr = window.KalkiTranslit && window.KalkiTranslit.translit;
  function t(k, v) { var s = STR[L][k]; if (s == null) s = STR.uz[k]; if (v) Object.keys(v).forEach(function (x) { s = String(s).replace('{' + x + '}', v[x]); }); return LANG === 'cyr' && typeof s === 'string' && tr ? tr(s) : s; }
  function tf(group, k) { var s = STR[L][group][k]; return LANG === 'cyr' && tr ? tr(s) : s; }
  function arr(k) { var a = STR[L][k]; return LANG === 'cyr' && tr ? a.map(function (s) { return tr(s); }) : a; }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0'); }
  function fmt1(n) { return (Math.round(n * 10) / 10).toString().replace('.', ','); }
  function dateLine() { var d = new Date(), wd = arr('wd')[d.getDay()], m = arr('mon')[d.getMonth()]; return L === 'ru' ? wd + ', ' + d.getDate() + ' ' + m : wd + ', ' + d.getDate() + '-' + m; }
  /* Raqam sanab chiqishi va halqa to'lishi: faqat transform/opacity va matn; davomiylik ≤ 500 ms + sanash 900 ms; easing cubic-bezier(.22,1,.36,1) ≈ easeOutQuint */
  function ease(x) { return 1 - Math.pow(1 - x, 4); }
  function countUp(el, to, dur) {
    if (!el) return; if (REDUCE) { el.textContent = fmt(to); return; }
    var t0 = performance.now(); el.textContent = '0';
    (function step(now) { var k = Math.min(1, (now - t0) / dur); el.textContent = fmt(to * ease(k)); if (k < 1) requestAnimationFrame(step); })(t0);
  }
  function langBar(cur) {
    var b = document.createElement('div'); b.className = 'dz-bar'; b.setAttribute('data-cyr', 'skip');
    var page = location.pathname.split('/').pop() || 'a';
    b.innerHTML = '<a class="dz-home" href="./">KalkiFit · dizayn</a><span>' + ['uz', 'cyr', 'ru'].map(function (l) { return '<a href="?lang=' + l + '"' + (l === cur ? ' aria-current="true"' : '') + '>' + (l === 'uz' ? 'UZ' : l === 'cyr' ? 'ЎЗ' : 'RU') + '</a>'; }).join('') + '</span>' +
      '<a class="dz-sw" href="' + (/b(\.html)?$/.test(page) ? 'a' : 'b') + location.search + '">' + (/b(\.html)?$/.test(page) ? '→ A' : '→ B') + '</a>';
    document.body.insertBefore(b, document.body.firstChild);
  }

  /* Chiziqli ikonkalar — bir xil yo'g'onlik (stroke CSS'da), bitta rang (currentColor), fon kvadratsiz */
  var IC = {
    home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
    bars: '<path d="M6 20V11M12 20V5M18 20v-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    spark: '<path d="M12 3.5c.6 4.2 2.3 5.9 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.6 5.9-2.3 6.5-6.5z"/><path d="M18.5 15.5c.2 1.4.8 2 2.2 2.2-1.4.2-2 .8-2.2 2.2-.2-1.4-.8-2-2.2-2.2 1.4-.2 2-.8 2.2-2.2z"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
    user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.8 4-5.6 7.5-5.6s6.3 1.8 7.5 5.6"/>',
    bowl: '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z"/><path d="M9 7.5c0-1.4 1-1.4 1-2.8M13 7.5c0-1.4 1-1.4 1-2.8"/>',
    ask: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4"/><path d="M12 17h.01"/>',
    chev: '<path d="m9.5 6 6 6-6 6"/>',
    moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
    apple: '<path d="M12 7.5c-2.2-1.6-6.5-1-6.5 4 0 4 2.6 8 4.6 8 .8 0 1.1-.4 1.9-.4s1.1.4 1.9.4c2 0 4.6-4 4.6-8 0-5-4.3-5.6-6.5-4z"/><path d="M12 7.5c0-2 1-3.5 3-4"/>',
    step: '<path d="M7 4.5c1.7 0 2.6 1.8 2.6 4.2S8.6 13 7.3 13 5 11.1 5 8.7 5.3 4.5 7 4.5zM5.6 15.4l3.4-.6c.3 2.1-.4 4-1.8 4.2s-2-1.5-1.6-3.6zM17 7.5c1.7 0 2.1 4.2 2.1 6.6s-1 4.3-2.3 4.3-2.3-1.9-2.3-4.3.8-6.6 2.5-6.6z"/>',
    dumb: '<path d="M6.5 8v8M17.5 8v8M4 10v4M20 10v4M6.5 12h11"/>',
    drop: '<path d="M12 3.8c3.2 4 5.8 7.2 5.8 10.2a5.8 5.8 0 0 1-11.6 0c0-3 2.6-6.2 5.8-10.2z"/>',
    sun: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6"/>',
    day: '<path d="M4.5 17.5h15M7 17.5a5 5 0 0 1 10 0"/><path d="M12 6.5v2.2M6.3 9.3l1.5 1.5M17.7 9.3l-1.5 1.5"/>',
    redo: '<path d="M5 12a7 7 0 1 0 2.1-5"/><path d="M5 4.5V8h3.5"/>',
    check: '<path d="m5 12.5 4.3 4.3L19 7.2"/>'
  };
  function ic(n, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; }
  function haptic() { try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {} }
  window.DZ = { LANG: LANG, L: L, REDUCE: REDUCE, DAY: DAY, t: t, tf: tf, arr: arr, fmt: fmt, fmt1: fmt1, dateLine: dateLine, countUp: countUp, ease: ease, langBar: langBar, haptic: haptic, ic: ic };
  document.documentElement.lang = L === 'ru' ? 'ru' : 'uz';
}());

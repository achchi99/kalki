/* kalki.uz — KalkiFit: TAOM TOIFALARI (v120). Har taomga bitta toifa: «bo'sh kaloriya» toifalari (shirinlik, chips/sneklar, shirin ichimlik, fastfud, alkogol)
 * va oddiy toifalar. Qo'shilgan (erkin) shakar taxmini — WHO «free sugars» ta'rifi: qo'shilgan shakar + asal, sirop, sharbat; mevadagi va sutdagi tabiiy shakar KIRMAYDI.
 * Manba: asosiy baza — tools/ovqatlar-build.js (tf, sh maydonlari, shu modul bilan), do'kon qatlami — tools/dokon-yasa.js (OFF categories_tags, pnns, nova_group).
 * Brauzer: window.KalkiToifa (ilova — o'z taomi / AI yozuvlari uchun nomdan zaxira toifa). Hujjat: docs/ekstremal.md. Test: tools/test-ekstremal.js */
(function (root, factory) { var api = factory(); if (typeof module === 'object' && module.exports) module.exports = api; else root.KalkiToifa = api; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /* id → { uz, ru, b: «bo'sh kaloriya» (ekstremal signal hisobiga kiradi) } */
  var TF = {
    shirinlik: { uz: 'Shirinliklar', ru: 'Сладости', b: 1 },
    snek: { uz: 'Chips va sneklar', ru: 'Чипсы и снеки', b: 1 },
    shirin_ichimlik: { uz: 'Shirin ichimliklar', ru: 'Сладкие напитки', b: 1 },
    fastfud: { uz: 'Fastfud', ru: 'Фастфуд', b: 1 },
    alkogol: { uz: 'Alkogol', ru: 'Алкоголь', b: 1 },
    qovurilgan: { uz: 'Qovurilgan taomlar', ru: 'Жареные блюда' },
    qayta_gosht: { uz: 'Kolbasa va sosiska', ru: 'Колбасы и сосиски' },
    taom: { uz: 'Uy va kafe taomlari', ru: 'Домашние и кафе-блюда' },
    gosht: { uz: "Go'sht, baliq, tuxum", ru: 'Мясо, рыба, яйца' },
    sut: { uz: 'Sut mahsulotlari', ru: 'Молочные продукты' },
    non_don: { uz: 'Non, don, makaron', ru: 'Хлеб, крупы, макароны' },
    meva_sabz: { uz: 'Meva va sabzavot', ru: 'Овощи и фрукты' },
    dukkakli: { uz: "Dukkakli va yong'oq", ru: 'Бобовые и орехи' },
    ichimlik: { uz: 'Shakarsiz ichimliklar', ru: 'Напитки без сахара' },
    yog_sous: { uz: 'Moy va souslar', ru: 'Масла и соусы' },
    boshqa: { uz: 'Boshqa', ru: 'Другое' }
  };
  var IDS = Object.keys(TF);
  function bosh(tf) { return !!(TF[tf] && TF[tf].b); }
  function nom(tf, L) { var x = TF[tf]; return x ? x[L === 'ru' ? 'ru' : 'uz'] : (L === 'ru' ? 'Без категории' : 'Toifasiz'); }
  /* nom bo'yicha qoidalar (uz lotin + ru); tartib muhim — birinchi mos kelgani */
  /* so'z BOSHI bo'yicha (o'zak): «кола» «шоколад» ichida topilmaydi. JS \b kirillda ishlamaydi — o'zimiz chegaralaymiz */
  function W(stems) { return new RegExp('(?:^|[^a-z\u0430-\u044f\u0451\u045e\u049b\u0493\u04b3\'])(?:' + stems.join('|') + ')'); }
  var RX = [
    ['alkogol', W(['pivo', 'vino\\b', 'vino-', 'aroq', 'konyak', 'viski', 'vodka', 'shampan', 'liker', 'sidr', 'brendi', 'пиво', 'пива', 'вино(?![а-яё])', 'вина(?![а-яё])', 'водк', 'коньяк', 'виски', 'шампанск', 'ликёр', 'ликер', 'сидр', 'бренди', 'настойк', 'джин(?![а-яё])', 'ром(?![а-яё])', 'текил', 'вермут', 'портвейн', 'самогон', 'медовух', 'gin\\b', 'tequila', 'whisky'])],
    ['snek', W(['chips', 'popkorn', 'kraker', 'suxarik', 'nachos', 'snek', 'kirieshki', 'чипс', 'попкорн', 'крекер', 'сухарик', 'снек', 'начос', 'кириешк', 'banan-chips', "lay's", 'lays', 'pringles', 'cheetos', 'doritos', 'estrella', 'читос', 'принглс', 'лейс'])],
    ['shirin_ichimlik', W(['kola', 'cola', 'pepsi', 'fanta', 'sprite', 'limonad', 'energetik', 'sharbat', 'nektar', 'kompot', 'kvas', 'smuzi', 'milkshake', 'sut-kokteyl', 'sovuq-choy', 'choy-shakar', '3in1', 'ice tea', 'iced tea', 'кола(?![а-яё])', 'колы', 'пепси', 'фанта', 'спрайт', 'лимонад', 'энергетик', 'сок(?![а-яё])', 'соки', 'нектар', 'компот', 'квас', 'смузи', 'молочный коктейль', 'холодный чай', 'морс', 'газировк'])],
    ['shirinlik', W(['konfet', 'shokolad', 'karamel', 'zefir', 'marmelad', 'xalva', 'navvot', 'shakar\\b', 'qand\\b', 'tort\\b', 'tort-', 'napoleon', 'medovik', 'keks', 'pirog-olma', 'chakchak', 'paxlava', 'sgushyonka', 'sirok', 'nutella', 'muzqaymoq', 'pechen', 'vafli', 'murabbo', 'jem\\b', 'asal\\b', 'donut', 'ponchik', 'pishiriq', 'boglirsoq', "bo'g'irsoq", 'pastila', 'shirinlik', 'desert', 'nishalda', 'pishmaniye', 'конфет', 'шоколад', 'карамел', 'зефир', 'мармелад', 'халва', 'торт(?![а-яё])', 'торты', 'пирожн', 'кекс', 'печенье', 'печенья', 'вафл', 'мороженое', 'сгущ', 'сырок', 'варенье', 'джем', 'мёд(?![а-яё])', 'пончик', 'донат', 'десерт', 'пастил', 'чак-чак', 'пахлав', 'батончик', 'пломбир', 'эскимо', 'сироп', 'snickers', 'twix', 'bounty', 'kitkat', 'kit kat', 'milka', 'alpen gold', 'kinder', 'ferrero', 'raffaello', 'сникерс', 'твикс', 'баунти', 'милка', 'киндер', 'рафаэлло', 'нутелл', 'козинак', 'лукум', 'щербет', 'пряник', 'круасан с шок'])],
    ['fastfud', W(['burger', 'hotdog', 'hot-dog', 'pitsa', 'pizza', 'doner', 'shaurma', 'shawarma', 'lavash-', 'kartoshka-fri', 'fri\\b', 'naggets', 'nugget', 'sendvich', 'sandwich', 'tvister', 'kfc', 'tako', 'burrito', 'бургер', 'хот-дог', 'хотдог', 'пицца', 'пиццы', 'донер', 'шаурм', 'шаверм', 'картофель фри', 'наггетс', 'сэндвич', 'сендвич', 'твистер', 'буррито'])],
    ['qayta_gosht', W(['kolbasa', 'sosiska', 'sardelka', 'bekon', 'vetchina', 'salyami', 'servelat', 'tushonka', 'pashtet', 'qazi\\b', 'kazi\\b', 'hasip', 'колбас', 'сосиск', 'сардельк', 'бекон', 'ветчин', 'салями', 'сервелат', 'тушёнк', 'тушенк', 'паштет', 'буженин', 'карбонад', 'шпикачк', 'казы(?![а-яё])'])],
    ['qovurilgan', W(['qovurilgan', 'qovurma', 'qovurdoq', 'qov\\b', 'chebureki', 'cheburek', 'belyash', 'tovada', 'frityur', 'жарен', 'жарен', 'чебурек', 'беляш', 'во фритюре', 'панировк', 'panirovka', 'tempura'])]
  ];
  /* oddiy toifalar — nom so'zlaridan (2-o'tish: «bo'sh» toifalar topilmagandan keyin). Do'kon mahsulotlari va o'z taomlari uchun */
  var NEUT = [
    ['boshqa', W(['протеин', 'protein', 'гейнер', 'geyner', 'casein', 'whey', 'смесь молочная', 'приправ', 'специи', 'желатин', 'желфикс', 'разрыхлит', 'дрожж', 'bcaa', 'аминокисл'])],
    ['taom', W(['суп', 'sup\\b', "sho'rva", 'shorva', 'борщ', 'щи(?![а-яё])', 'солянк', 'пельмен', 'pelmen', 'вареник', 'манты', 'manti', 'голубц', 'плов', 'palov', 'ролл', 'roll\\b', 'суши', 'sushi', 'онигири', 'рагу', 'рататуй', 'запеканк', 'блин', 'сырник', 'салат', 'винегрет', 'лазань', 'обед', 'ужин', 'завтрак', 'гарнир', 'хинкал', 'чебупел'])],
    ['sut', W(['молок', 'молоч', 'кефир', 'йогурт', 'творог', 'творож', 'сыр(?![а-яё])', 'сыры', 'сырн', 'сливк', 'сливоч', 'сметан', 'ряженк', 'простокваш', 'айран', 'мацони', 'сыворот', 'ацидофил', 'бифидо', 'актимел', 'actimel', 'yogurt', 'yoghurt', 'kefir', 'milk', 'cheese', 'qatiq', 'suzma', 'tvorog', 'pishloq', 'брынз', 'каймак', 'моцарел', 'пармезан', 'фета'])],
    ['gosht', W(['мясо', 'мясн', 'говядин', 'говяж', 'свинин', 'свин', 'баранин', 'куриц', 'курин', 'цыпл', 'индейк', 'утка', 'утин', 'филе', 'фарш', 'печень', 'сердц', 'язык', 'почки', 'рыба', 'рыбн', 'лосос', 'сёмг', 'семг', 'форел', 'скумбри', 'сельд', 'минтай', 'треск', 'тунец', 'tuna', 'кревет', 'кальмар', 'краб', 'икра', 'яйц', 'яйцо', 'шницел', 'котлет', 'тефтел', 'фрикадел', 'отбивн', 'губы', 'стейк', 'chicken', 'beef', 'fish', "go'sht", 'gosht', 'tovuq', 'baliq', 'tuxum'])],
    ['dukkakli', W(['орех', 'миндал', 'фундук', 'кешью', 'арахис', 'фисташ', 'семечк', 'семена', 'кунжут', 'льнян', 'чиа(?![а-яё])', 'фасол', 'нут(?![а-яё])', 'чечевиц', 'горох', 'соя(?![а-яё])', 'соев', 'тофу', 'хумус', 'урбеч', "yong'oq", 'yongoq', 'bodom', 'mosh', 'loviya', 'noxat'])],
    ['yog_sous', W(['масло', 'маргарин', 'соус', 'кетчуп', 'майонез', 'горчиц', 'аджик', 'заправк', 'уксус', 'спред', 'sauce', 'ketchup', 'mayonez', 'sous'])],
    ['ichimlik', W(['вода(?![а-яё])', 'воды', 'минеральн', 'чай(?![а-яё])', 'чая', 'кофе', 'цикорий', 'water', 'tea\\b', 'coffee', 'choy', 'qahva', 'kofe'])],
    ['non_don', W(['хлеб', 'батон', 'булк', 'булочк', 'багет', 'хлебц', 'сушк', 'чиабат', 'круассан', 'лаваш', 'рис(?![а-яё])', 'риса', 'гречк', 'греч', 'круп', 'пшен', 'овсян', 'овёс', 'овес', 'перлов', 'булгур', 'кускус', 'киноа', 'макарон', 'спагетти', 'вермишел', 'лапш', 'мука', 'муки', 'отруб', 'мюсли', 'хлопья', 'каша', 'картоф', 'bread', 'rice', 'pasta', 'noodle', 'non\\b', 'guruch', 'grechka', 'makaron'])],
    ['meva_sabz', W(['овощ', 'фрукт', 'ягод', 'вишн', 'черешн', 'клубник', 'малин', 'черник', 'голубик', 'брусник', 'клюкв', 'смородин', 'яблок', 'груш', 'банан', 'апельсин', 'мандарин', 'лимон(?![а-яё])', 'виноград', 'слив(?![кч])', 'абрикос', 'персик', 'манго', 'ананас', 'огур', 'томат', 'помидор', 'морков', 'капуст', 'свекл', 'лук(?![а-яё])', 'чеснок', 'перец', 'баклажан', 'кабач', 'тыкв', 'брокколи', 'шпинат', 'гриб', 'шампиньон', 'шиитаке', 'оливк', 'маслин', 'кукуруз', 'горошек', 'изюм', 'курага', 'чернослив', 'финик', 'сухофрукт', 'зелень', 'укроп', 'петрушк', 'fruit', 'vegetable', 'olma', 'sabzi', 'pomidor', 'bodring', 'karam', 'meva', 'sabzavot'])]
  ];
  function neutOf(txt) { for (var i = 0; i < NEUT.length; i++) if (NEUT[i][1].test(txt)) return NEUT[i][0]; return ''; }
  var FAMTF = { m: 'sut', b: 'non_don', e: 'gosht', c: 'non_don', t: 'ichimlik', o: 'yog_sous', z: 'yog_sous', r: 'taom', n: 'non_don', s: 'shirinlik' };
  function low(s) { return String(s == null ? '' : s).toLowerCase(); }
  function rxOf(txt) { for (var i = 0; i < RX.length; i++) if (RX[i][1].test(txt)) return RX[i][0]; return ''; }
  /* asosiy baza taomi: { i, n, r, a, t, gr, k, p, f, c } → toifa. t: o uy taomi · n non · s sut · m go'sht · g don · v sabzavot · f meva · d quruq meva/yong'oq · i ichimlik · q fastfud/tayyor · h shirinlik · x boshqa */
  var SWEET_W = /shakar|asal|navvot|3in1|shirin|sirop|karamel|kakao|shokolad|kokteyl|raf\b|smuzi/;
  var DAIRY_DRINK = /latte|kapuchino|kapuchchino|sutli|(^|-)sut(-|$)|kefir|ayron|qatiq|(^|-)tan(-|$)|bifidok|ryajenka|soya-sut|bodom-sut|prostokvasha|yogurt|aktimel|actimel|qimiz|kumis/;
  var NOSUG = /kokos-suvi|sharbat-pomidor|tomat/;
  var LEGUME = /^(mosh|noxat|loviya|yasmiq|soya-pishgan|xummus|tofu|no'xat)/;
  var TAOM_Q = /pelmen|varenik|blin|sirnik|chuchvara|manti|salat|sezar|plov|lagman|lazanya|spagetti|pasta|bolonez|chili|falafel|ramen|vok\b|wok|kasha|botqa|bo'tqa|omlet|kumpir|tr-su-boregi|pyure/;
  function ofBase(f) {
    if (!f) return ''; var t = f.t, id = low(f.i), txt = id + ' ' + low(f.n) + ' ' + low(f.r), gr = f.gr || [], c = +f.c || 0, r = rxOf(txt);
    if (t === 'i') {
      if (r === 'alkogol' && !/alkogolsiz|безалког/.test(txt)) return 'alkogol';
      if (NOSUG.test(id) || /shakarsiz/.test(id) && c < 8) return 'ichimlik';
      if (DAIRY_DRINK.test(id) && !SWEET_W.test(id)) return 'sut';
      return c >= 4 || (SWEET_W.test(id) && c >= 1.5 && !/shakarsiz/.test(id)) ? 'shirin_ichimlik' : 'ichimlik';          // ≥ 4 g/100 ml uglevod — shakarli (choy-shakar, kompot, sharbat ham — WHO: sharbat shakari ham «erkin»)
    }
    if (t === 'h') return 'shirinlik';
    if (r === 'alkogol' || r === 'shirin_ichimlik') r = '';          // ichimlik bo'lmagan taom nomida «sok/kvas» — boshqa ma'no
    if (t === 'n') return r === 'shirinlik' ? 'shirinlik' : 'non_don';
    if (t === 'q') return r === 'snek' || r === 'shirinlik' ? r : TAOM_Q.test(id) ? (r === 'qovurilgan' ? 'qovurilgan' : 'taom') : r === 'qayta_gosht' ? 'qayta_gosht' : 'fastfud';
    if (r === 'snek' || r === 'shirinlik' || r === 'fastfud') return r;
    if (t === 'm') return r === 'qayta_gosht' ? 'qayta_gosht' : r === 'qovurilgan' ? 'qovurilgan' : 'gosht';
    if (t === 'o') return r === 'qovurilgan' ? 'qovurilgan' : r === 'qayta_gosht' ? 'qayta_gosht' : 'taom';
    if (t === 's') return /sariyog|smetana|qaymoq/.test(id) ? 'yog_sous' : 'sut';
    if (t === 'g') return LEGUME.test(id) || /-xom$/.test(id) && LEGUME.test(id) ? 'dukkakli' : r === 'qovurilgan' ? 'qovurilgan' : 'non_don';
    if (t === 'v' || t === 'f') return r === 'qovurilgan' ? 'qovurilgan' : 'meva_sabz';
    if (t === 'd') return /asal|murabbo/.test(id) ? 'shirinlik' : /mayiz|quruq|finik|chernosliv|xurmo|turshak|qoqi|kuraga/.test(id) ? 'meva_sabz' : 'dukkakli';
    if (t === 'x') return /nesquik|shokolad|sirop/.test(id) ? 'shirinlik' : /tomat-pasta/.test(id) ? 'meva_sabz' : /kakao-kukun|geyner|gainer/.test(id) ? 'boshqa' : /sous|ketchup|mayonez/.test(id) ? 'yog_sous' : LEGUME.test(id) ? 'dukkakli' : /protein|amino|kazein|izolyat|kreatin|vitamin|whey/.test(id) ? 'boshqa' : r === 'qayta_gosht' ? 'qayta_gosht' : 'yog_sous';
    return r || (gr.indexOf('shirinlik') >= 0 ? 'shirinlik' : gr.indexOf('fastfud') >= 0 ? 'fastfud' : '');
  }
  /* nomdan (o'z taomi, AI yozuvi, toifasiz shtrix-kod mahsuloti) — topilmasa '' (toifasiz) */
  function ofName(name) { var t = low(name); return rxOf(t) || neutOf(t); }
  /* qo'shilgan (erkin) shakar taxmini, g / 100 g. sugar — yorliqdagi «shakar» (bo'lsa), aks holda uglevoddan toifa ulushi */
  var LACT = 4.7;          // sut shakari (laktoza) ≈ 4,7 g / 100 g — erkin shakar emas
  var CONF = /konfet|karamel|shokolad|murabbo|jem\b|asal|navvot|shakar|qand|xalva|marmelad|zefir|pastila|nutella|sgushyonka|chakchak|конфет|карамел|шоколад|варенье|джем|мёд|мед\b|халва|мармелад|зефир|пастил|сгущ/;
  function shakar(f, tf, sugar) {
    var c = Math.max(0, +f.c || 0), s = sugar != null && sugar !== '' && isFinite(+sugar) ? Math.max(0, +sugar) : null, txt = low(f.i) + ' ' + low(f.n) + ' ' + low(f.r), v;
    if (tf === 'shirin_ichimlik') v = s != null ? s : c, v = DAIRY_DRINK.test(low(f.i)) || /kakao|kokteyl|какао|коктейл/.test(txt) ? Math.max(0, v - LACT) : v;
    else if (tf === 'shirinlik') v = s != null ? (/muzqaymoq|морожен|sirok|сырок|sgush|сгущ/.test(txt) ? Math.max(0, s - LACT * 0.5) : s) : c * (CONF.test(txt) ? 0.85 : /muzqaymoq|морожен/.test(txt) ? 0.7 : 0.45);
    else if (tf === 'sut') v = /meva|shirin|glazur|sirok|kakao|vanil|сладк|глазир|фрукт|ягод|клубни|персик|ванил|какао|шокол/.test(txt) ? Math.max(0, (s != null ? s : c) - LACT) * 0.9 : 0;
    else if (tf === 'non_don') v = /kornfleks|granola|myusli|xlopya|хлопья|мюсли|гранол|сухой завтрак|bulochka|sdoba|булочк|сдоб|пряник/.test(txt) ? (s != null ? s * 0.9 : c * 0.25) : 0;
    else if (tf === 'yog_sous') v = /ketchup|bbq|кетчуп|барбекю|teriyaki|терияки|sladk|сладк|chili|чили/.test(txt) ? (s != null ? s : c * 0.8) : 0;
    else if (tf === 'snek' || tf === 'fastfud') v = s != null ? Math.min(s, c * 0.5) : c * 0.04;
    else v = 0;
    return Math.round(Math.max(0, Math.min(v, c || v)) * 10) / 10;
  }
  /* Open Food Facts yozuvi (dokon-yasa): categories_tags, pnns_groups_1/2, nova_group, sugars_100g, alcohol_100g → toifa ('' — toifasiz) */
  var OFF = [
    ['alkogol', /en:alcoholic-beverages|en:beers\b|en:wines\b|en:spirits|en:ciders|alcoholic beverages/],
    ['shirin_ichimlik', /en:sodas|en:sweetened-beverages|en:fruit-juices|en:fruit-nectars|en:juices-and-nectars|en:iced-teas|en:energy-drinks|en:kvass|en:fruit-based-beverages|en:syrups|en:milkshakes|sweetened beverages|fruit juices|fruit nectars/],
    ['snek', /en:salty-snacks|en:chips-and-fries|en:crisps|en:potato-crisps|en:crackers\b|en:popcorn|en:salted-|en:croutons|salty and fatty products/],
    ['shirinlik', /en:sweet-snacks|en:confectioner|en:chocolates|en:candies|en:biscuits-and-cakes|en:biscuits|en:cakes|en:pastries|en:ice-creams|en:frozen-desserts|en:desserts|en:sweet-spreads|en:jams|en:honeys|en:marshmallows|en:halva|en:waffles|en:gingerbread|en:cereal-bars|en:dairy-desserts|en:glazed-curd|sweets|biscuits and cakes|chocolate products|ice cream|pastries|dairy desserts/],
    ['fastfud', /en:pizzas|en:burgers|en:sandwiches|en:hot-dogs|en:nuggets|en:french-fries|en:shawarma|en:wraps\b|pizza pies and quiches|sandwiches/],
    ['qayta_gosht', /en:sausages|en:hams|en:prepared-meats|en:salamis|en:bacons|en:pates\b|en:canned-meats|en:frankfurters|processed meat/],
    ['taom', /en:meals|en:prepared-meals|en:soups|en:dumplings|en:pelmeni|en:frozen-ready-made-meals|en:salads\b|one-dish meals|soups/],
    ['yog_sous', /en:fats|en:vegetable-oils|en:butters|en:sauces|en:condiments|en:mayonnaises|en:ketchup|en:dressings|en:margarines|en:creams\b|dressings and sauces|\bfats\b/],
    ['gosht', /en:meats|en:fishes|en:seafood|en:eggs\b|en:poultries|en:canned-fishes|meat\b|fish and seafood|eggs|offals/],
    ['sut', /en:dairies|en:cheeses|en:yogurts|en:milks|en:fermented-milk|en:kefirs|en:cottage-cheeses|en:curds|milk and yogurt|cheese/],
    ['dukkakli', /en:legumes|en:nuts\b|en:seeds\b|en:nuts-and-their-products|en:peanuts|en:pulses|legumes|\bnuts\b/],
    ['non_don', /en:breads|en:cereals-and-potatoes|en:cereals-and-their-products|en:pastas|en:rices|en:breakfast-cereals|en:flours|en:groats|en:noodles|bread|cereals|breakfast cereals|potatoes/],
    ['meva_sabz', /en:fruits|en:vegetables|en:dried-fruits|en:canned-vegetables|en:mushrooms|en:berries|fruits|vegetables|dried fruits/],
    ['ichimlik', /en:waters|en:teas\b|en:coffees|en:mineral-waters|en:artificially-sweetened-beverages|en:unsweetened-beverages|en:beverages|waters and flavored waters|teas and herbal teas|coffee|unsweetened beverages|artificially sweetened beverages/]
  ];
  function ofOff(o) {
    o = o || {}; var cat = low(o.categories_tags) + ' ' + low(o.pnns_groups_2) + ' ' + low(o.pnns_groups_1) + ' ' + low(o.main_category), nm = low(o.product_name), nova = +o.nova_group || 0, sug = +o.sugars_100g, alc = +o.alcohol_100g;
    if (alc > 0.5) return 'alkogol';
    var tf = ''; for (var i = 0; i < OFF.length; i++) if (OFF[i][1].test(cat)) { tf = OFF[i][0]; break; }
    if (tf === 'ichimlik' && isFinite(sug) && sug >= 4 && !/artificially-sweetened|en:waters|mineral/.test(cat)) tf = 'shirin_ichimlik';          // ≥ 4 g/100 ml shakarli ichimlik — shirin
    if (tf === 'shirin_ichimlik' && isFinite(sug) && sug < 2 && /en:sodas|en:iced-teas|en:energy-drinks/.test(cat)) tf = 'ichimlik';          // shakarsiz «zero»
    if (tf === 'sut' && /en:ice-creams|en:dairy-desserts|en:glazed-curd|морожен|сырок глазир|глазированн/.test(cat + ' ' + nm)) tf = 'shirinlik';
    if (!tf) tf = rxOf(nm) || neutOf(nm);
    if (!tf && o.fam) tf = o.fam === 'd' ? (isFinite(sug) && sug >= 4 ? 'shirin_ichimlik' : 'ichimlik') : (FAMTF[o.fam] || '');          // dokon-yasa «tur» belgisi (OFF toifalari + nom)
    if (!tf && nova === 4) tf = isFinite(sug) && sug >= 20 ? 'shirinlik' : (+o.fat_100g >= 20 && (+o.carbohydrates_100g || 0) >= 35 ? 'snek' : '');          // ultra-qayta ishlangan (NOVA 4), turi noma'lum — tarkibdan
    return tf;
  }
  return { TF: TF, IDS: IDS, neutOf: neutOf, bosh: bosh, nom: nom, ofBase: ofBase, ofName: ofName, ofOff: ofOff, shakar: shakar, LACT: LACT };
});

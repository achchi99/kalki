/* Kalki.uz — hisob siyosati generatori mantiqi.
   assets/docgen.js'ning yordamchi funksiyalaridan (KD.blocksToHtml,
   KD.buildDocx, KD.loadDocx, KD.saveBlob) foydalanadi, lekin uni
   o'zgartirmaydi — bu alohida modul, chunki bu yerdagi band+profil+
   tanlov_erkinligi filtrlash mantiqi boshqa hech qanday hujjat
   generatorida yo'q (docs/hisob-siyosati-audit.md, FAZA 0, 1.2-band).
*/
(function (root) {
  'use strict';

  var KD = root.KalkiDoc;
  var HS = {};

  // Eski versiyada kod bilan ochilgan sessiya belgisi qolgan bo'lishi mumkin — jim o'chiramiz.
  try { sessionStorage.removeItem('kalki_hs_unlock'); } catch (e) {}

  /* ---------- profil aniqlash: 2 savol -> 6 profildan biri ---------- */
  var PROFILE_MAP = {
    savdo: { yoq: 'P1', ha: 'P2' },
    ishlab_chiqarish: { yoq: 'P3', ha: 'P4' },
    xizmat: { yoq: 'P5', ha: 'P6' }
  };

  HS.resolveProfile = function (faoliyat, qqs) {
    var row = PROFILE_MAP[faoliyat] || PROFILE_MAP.savdo;
    return row[qqs] || row.yoq;
  };

  /* ---------- bandlarni hujjat + profil bo'yicha filtrlash ---------- */
  // rejim: 'NSFO' (2027-yildan, MHMS) yoki 'NSBU' (2026-yil). Bandning `rejim`
  // maydoni bo'lmasa — ikkala rejimda ham chiqadi. Rejim berilmasa — 'NSBU'
  // (eski chaqiruvlar o'zgarmasin).
  HS.REJIMLAR = ['NSFO', 'NSBU'];
  HS.bandsFor = function (data, hujjat, profil, rejim) {
    var r = rejim || 'NSBU';
    return (data.bandlar || []).filter(function (b) {
      return b.hujjat === hujjat && b.profillar.indexOf(profil) > -1 &&
        (!b.rejim || b.rejim.indexOf(r) > -1);
    });
  };

  // Bo'lim tartibi — bandlar massividagi birinchi uchrashuv tartibi bo'yicha
  // (data/hisob-siyosati.json'da bandlar allaqachon bo'lim tartibida yozilgan).
  // Guruhlash kaliti sifatida bolim_uz ishlatiladi (til o'zgarganda ham bir
  // xil guruh chegaralari qolishi uchun), lekin chiqishdagi `bolim` matni
  // `lang`ga qarab tanlanadi.
  HS.byBolim = function (bands, lang) {
    var order = [], map = {}, label = {};
    bands.forEach(function (b) {
      if (!map[b.bolim_uz]) { map[b.bolim_uz] = []; order.push(b.bolim_uz); label[b.bolim_uz] = L(b.bolim_uz, b.bolim_ru, lang); }
      map[b.bolim_uz].push(b);
    });
    // Bo'lim raqamlari chiqishda qayta qo'yiladi (rejimga qarab bo'limlar soni
    // farq qiladi): "II. Usuliy qism" -> "III. Usuliy qism".
    return order.map(function (bo, i) {
      return { bolim: (ROMAN[i] || String(i + 1)) + '. ' + label[bo].replace(/^[IVXLC]+\.\s*/, ''), items: map[bo] };
    });
  };
  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

  function L(uz, ru, lang) { return lang === 'ru' ? (ru || uz) : uz; }

  var TXT = {
    placeholder: { uz: "[Ushbu band buxgalter tomonidan to'ldiriladi]", ru: '[Этот пункт заполняется бухгалтером]' },
    qatiyNote: {
      uz: "Tanlov ko'rsatilmaydi — qonun bo'yicha faqat shu usul qo'llaniladi.",
      ru: 'Выбор не предоставляется — по закону применяется только этот метод.'
    },
    tanlangan: { uz: 'Tanlangan variant: ', ru: 'Выбранный вариант: ' },
    asos: { uz: 'Asos: ', ru: 'Основание: ' },
    rekvizitlar: { uz: 'Rekvizitlar', ru: 'Реквизиты' }
  };

  // Band uchun "hozir tanlangan" variant kodini aniqlaydi: foydalanuvchi
  // aniq tanlagan bo'lsa o'shani, aks holda joriy profilga tavsiya
  // etilganini, aks holda ro'yxatdagi birinchisini.
  HS.pickVariant = function (band, profil, chosenKod) {
    var vlist = band.variantlar || [];
    if (!vlist.length) return null;
    if (chosenKod) {
      var found = vlist.filter(function (v) { return v.kod === chosenKod; })[0];
      if (found) return found;
    }
    var byProfile = vlist.filter(function (v) {
      return v.tavsiya_profillar && v.tavsiya_profillar.indexOf(profil) > -1;
    })[0];
    return byProfile || vlist[0];
  };

  // Bitta bandni preview blocklariga aylantiradi. `chosenKod` — foydalanuvchi
  // shu band uchun tanlagan variant kodi (agar bo'lsa), state.variants dan.
  HS.bandToBlocks = function (band, lang, profil, chosenKod, rejim) {
    var out = [];
    out.push({ k: 'h', text: L(band.sarlavha_uz, band.sarlavha_ru, lang) });

    var vlist = band.variantlar || [];
    var isQatiy = band.tanlov_erkinligi === 'qatiy';
    var chosen = HS.pickVariant(band, profil, chosenKod);

    if (isQatiy) {
      if (chosen) out.push({ k: 'p', text: L(chosen.nom_uz, chosen.nom_ru, lang) });
      // Band'ning o'z izohi bo'lsa (masalan BUP/NUP amortizatsiyasi farq
      // qilishi haqidagi tushuntirish) — umumiy QATIY_NOTE o'rniga shuni
      // ko'rsatamiz, chunki u aynan shu bandga tegishli, kontekstga boy.
      var hasOwnIzoh = band.izoh_uz || band.izoh_ru;
      out.push({ k: 'note', text: hasOwnIzoh ? L(band.izoh_uz, band.izoh_ru, lang) : L(TXT.qatiyNote.uz, TXT.qatiyNote.ru, lang) });
    } else if (vlist.length > 1 && chosen) {
      out.push({ k: 'p', text: L(TXT.tanlangan.uz, TXT.tanlangan.ru, lang) + L(chosen.nom_uz, chosen.nom_ru, lang) });
    } else if (chosen) {
      out.push({ k: 'p', text: L(chosen.nom_uz, chosen.nom_ru, lang) });
    }

    var matn = chosen ? L(chosen.matn_uz, chosen.matn_ru, lang) : null;
    out.push({ k: 'note', text: matn || L(TXT.placeholder.uz, TXT.placeholder.ru, lang) });
    // Band darajasidagi "muhim qoidalar" — hujjat matniga kiritilishi shart
    // (masalan guruh bo'yicha usul, kalendar yil ichida o'zgartirmaslik).
    // Bu tushuntirish/qachon_mos'dan farqli — rasmiy hujjat qismi.
    // qoidalar_profillar bo'lsa — faqat shu profillarda chiqadi (masalan
    // NSBU №17 qurilish shartnomasi eslatmasi faqat ishlab chiqarish
    // profillariga tegishli, savdo/xizmatga aloqasi yo'q).
    var qoidalarOk = !band.qoidalar_profillar || band.qoidalar_profillar.indexOf(profil) > -1;
    // NSFO rejimida bandning NSFO'ga moslangan qoidalari bo'lsa — o'shalar
    // (eski standart raqamlari NSFO hujjatiga tushmasin).
    var nsfoQ = rejim === 'NSFO' && (band.qoidalar_nsfo_uz || band.qoidalar_nsfo_ru);
    var qUz = nsfoQ ? band.qoidalar_nsfo_uz : band.qoidalar_uz, qRu = nsfoQ ? band.qoidalar_nsfo_ru : band.qoidalar_ru;
    if ((qUz || qRu) && qoidalarOk) {
      out.push({ k: 'p', text: L(qUz, qRu, lang) });
    }
    // NSFO rejimida har band oxirida huquqiy asos: Konseptual asos (362-son
    // buyruq, AV №3854), 1/2-sonli MHMS va Qonun bandlari (data: nsfo_ref_*).
    // Variantning o'z asosi bo'lsa (masalan o'tish: oddiy / 5-sonli MHMS 8-band) — o'sha.
    var refSrc = chosen && (chosen.nsfo_ref_uz || chosen.nsfo_ref_ru) ? chosen : band;
    if (rejim === 'NSFO' && (refSrc.nsfo_ref_uz || refSrc.nsfo_ref_ru)) {
      out.push({ k: 'p', text: L(TXT.asos.uz, TXT.asos.ru, lang) + L(refSrc.nsfo_ref_uz, refSrc.nsfo_ref_ru, lang) + '.' });
    }
    return out;
  };

  /* ---------- rahbar buyrug'i namunasi (0.F: javobgarlik mijozda) ----------
     Har ikkala hujjat oxiriga qo'shiladi — direktor imzosi bilan
     javobgarlik rasman o'tishining hujjatli shakli. */
  HS.buildOrderBlocks = function (hujjat, lang, rejim) {
    var isBup = hujjat === 'BUP';
    if (isBup && rejim === 'NSFO') return HS.buildOrderBlocksNsfo(lang);
    if (lang === 'ru') {
      var docRuAcc = isBup ? 'бухгалтерскую учётную политику' : 'налоговую учётную политику';
      var docRuGen = isBup ? 'бухгалтерской учётной политики' : 'налоговой учётной политики';
      var basisRu = isBup
        ? 'В соответствии с Законом "О бухгалтерском учёте" и НСБУ №1,'
        : 'В соответствии со статьёй 77 Налогового кодекса,';
      return [
        { k: 'gap' },
        { k: 'h', text: 'ОБРАЗЕЦ ПРИКАЗА' },
        { k: 'p', text: '«' + KD.blank(2) + '» ' + KD.blank(15) + ' 20' + KD.blank(2) + ' г.    № ' + KD.blank(6) },
        { k: 'p', text: 'Об утверждении ' + docRuGen },
        { k: 'gap' },
        { k: 'p', text: basisRu },
        { k: 'p', text: 'ПРИКАЗЫВАЮ:' },
        { k: 'p', text: '1. Утвердить настоящую ' + docRuAcc + '.' },
        { k: 'p', text: '2. Применять учётную политику с даты утверждения.' },
        { k: 'p', text: '3. Контроль за исполнением настоящего приказа оставляю за собой.' },
        { k: 'gap' },
        { k: 'sig', left: ['Руководитель:'], right: ['_______________ (подпись)', 'Ф.И.О.: ' + KD.blank(25)] },
      ];
    }
    var docUz = isBup ? 'buxgalteriya hisob siyosati' : 'soliq hisob siyosati';
    var basisUz = isBup
      ? '"Buxgalteriya hisobi to\'g\'risida"gi Qonun va NSBU №1\'ga muvofiq,'
      : 'Soliq kodeksining 77-moddasiga muvofiq,';
    return [
      { k: 'gap' },
      { k: 'h', text: 'BUYRUQ NAMUNASI' },
      { k: 'p', text: '«' + KD.blank(2) + '» ' + KD.blank(15) + ' 20' + KD.blank(2) + '-yil    № ' + KD.blank(6) },
      { k: 'p', text: 'Ushbu ' + docUz + 'ni tasdiqlash to\'g\'risida' },
      { k: 'gap' },
      { k: 'p', text: basisUz },
      { k: 'p', text: 'BUYURAMAN:' },
      { k: 'p', text: '1. Ushbu ' + docUz + ' tasdiqlansin.' },
      { k: 'p', text: '2. Hisob siyosati tasdiqlangan sanadan e\'tiboran qo\'llanilsin.' },
      { k: 'p', text: '3. Ushbu buyruqning bajarilishini nazorat qilishni o\'z zimmamda qoldiraman.' },
      { k: 'gap' },
      { k: 'sig', left: ['Rahbar:'], right: ['_______________ (imzo)', 'F.I.Sh.: ' + KD.blank(25)] },
    ];
  };

  /* NSFO (MHMS) bo'yicha buxgalteriya hisob siyosatini tasdiqlash buyrug'i namunasi.
     Asos: "Buxgalteriya hisobi to'g'risida"gi Qonun 11-moddasi (hisob siyosatini
     ishlab chiqish — rahbar majburiyati) va 2-sonli MHMS (docs/nsfo-tasdiqlash.md, T11). */
  HS.buildOrderBlocksNsfo = function (lang) {
    var ru = lang === 'ru';
    var pts = ru ? [
      'В соответствии со статьёй 11 Закона «О бухгалтерском учёте», НСФО №2 «Основы подготовки финансовой отчётности: учётная политика и учётные оценки» и НСФО №5 «Первое применение национальных стандартов финансовой отчётности»,',
      'ПРИКАЗЫВАЮ:',
      '1. Утвердить бухгалтерскую учётную политику, составленную в соответствии с национальными стандартами финансовой отчётности (НСФО), и применять её с 1 января 2027 года.',
      '2. Переход на НСФО осуществить в соответствии с НСФО №5 (приказ МЭФ №410 от 19.11.2026, рег. №3989 от 10.12.2026) в порядке, выбранном в пункте «Первое применение НСФО» учётной политики; составить вступительный баланс на дату перехода (п. 9 НСФО №5) и раскрыть сверки в примечаниях к финансовой отчётности за 2027 год (п. 46 НСФО №5).',
      '3. Главному бухгалтеру ' + KD.blank(20) + ' до «' + KD.blank(2) + '» ' + KD.blank(12) + ' 2027 г. привести рабочий план счетов, формы первичных документов и внутренние положения в соответствие с настоящей учётной политикой.',
      '4. Контроль за исполнением настоящего приказа оставляю за собой.'
    ] : [
      '"Buxgalteriya hisobi to\'g\'risida"gi Qonunning 11-moddasi, 2-sonli MHMS «Moliyaviy hisobotlarni tayyorlash asoslari: hisob siyosati va hisob baholari» va 5-sonli MHMS «Moliyaviy hisobotning milliy standartlarini birinchi marta qo\'llash»ga muvofiq,',
      'BUYURAMAN:',
      '1. Moliyaviy hisobotning milliy standartlari (MHMS) asosida tuzilgan buxgalteriya hisob siyosati tasdiqlansin va 2027-yil 1-yanvardan qo\'llanilsin.',
      '2. MHMSga o\'tish 5-sonli MHMS (IMV buyrug\'i №410, 19.11.2026, AV №3989, 10.12.2026) bo\'yicha hisob siyosatining «MHMSni birinchi marta qo\'llash» bandida tanlangan tartibda amalga oshirilsin; o\'tish sanasi holatiga kirish hisoboti (balans) tuzilsin (5-sonli MHMS 9-band) va solishtirmalar 2027-yil moliyaviy hisobotiga izohlarda ochib berilsin (5-sonli MHMS 46-band).',
      '3. Bosh buxgalter ' + KD.blank(20) + ' 2027-yil «' + KD.blank(2) + '» ' + KD.blank(12) + 'gacha ishchi schyotlar rejasi, birlamchi hujjatlar shakllari va ichki nizomlarni ushbu hisob siyosatiga moslashtirsin.',
      '4. Ushbu buyruqning bajarilishini nazorat qilishni o\'z zimmamda qoldiraman.'
    ];
    var out = [
      { k: 'gap' },
      { k: 'h', text: ru ? 'ОБРАЗЕЦ ПРИКАЗА' : 'BUYRUQ NAMUNASI' },
      { k: 'p', text: '«' + KD.blank(2) + '» ' + KD.blank(15) + ' 20' + KD.blank(2) + (ru ? ' г.    № ' : '-yil    № ') + KD.blank(6) },
      { k: 'p', text: ru ? 'Об утверждении учётной политики в соответствии с НСФО' : 'Hisob siyosatini MHMSga muvofiq tasdiqlash to\'g\'risida' },
      { k: 'gap' }
    ];
    pts.forEach(function (t) { out.push({ k: 'p', text: t }); });
    out.push({ k: 'gap' });
    out.push(ru
      ? { k: 'sig', left: ['Руководитель:'], right: ['_______________ (подпись)', 'Ф.И.О.: ' + KD.blank(25)] }
      : { k: 'sig', left: ['Rahbar:'], right: ['_______________ (imzo)', 'F.I.Sh.: ' + KD.blank(25)] });
    return out;
  };

  // Butun hujjat (BUP yoki NUP) uchun to'liq blok ro'yxati.
  // reqLines — rekvizit qatorlari (forma maydonlaridan tayyorlangan matn massivi).
  HS.buildDocBlocks = function (opts) {
    var data = opts.data, hujjat = opts.hujjat, profil = opts.profil,
      lang = opts.lang, variants = opts.variants || {}, reqLines = opts.reqLines || [];
    var blocks = [];
    if (opts.intro) blocks.push({ k: 'warn', text: opts.intro });
    blocks.push({ k: 'title', text: opts.title });
    if (opts.subtitle) blocks.push({ k: 'sub', text: opts.subtitle });
    if (reqLines.length) {
      blocks.push({ k: 'h', text: L(TXT.rekvizitlar.uz, TXT.rekvizitlar.ru, lang) });
      reqLines.forEach(function (t) { blocks.push({ k: 'p', text: t }); });
      blocks.push({ k: 'gap' });
    }

    var rejim = opts.rejim || 'NSBU';
    HS.byBolim(HS.bandsFor(data, hujjat, profil, rejim), lang).forEach(function (g) {
      blocks.push({ k: 'h', text: g.bolim });
      g.items.forEach(function (b) {
        blocks = blocks.concat(HS.bandToBlocks(b, lang, profil, variants[b.id], rejim));
      });
    });

    // Rahbar buyrug'i namunasi
    blocks = blocks.concat(HS.buildOrderBlocks(hujjat, lang, rejim));
    return blocks;
  };

  root.KalkiHS = HS;
})(typeof window !== 'undefined' ? window : this);

/* Node ostida test qilish uchun */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = (typeof window !== 'undefined' ? window : this).KalkiHS;
}

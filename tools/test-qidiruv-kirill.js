// v125: QIDIRUV — O'ZBEK KIRILL / UNLI NORMALIZATSIYASI («fold») + «topilmagan qidiruvlar» haftalik hisoboti (8 so'z) + haftalik hisobotda «nima taklif qilindi» ustuni.
//   1) har bir qoida: ижобий variantlar (қ↔к, ғ↔г, ҳ↔х, ў↔у, о↔а, е↔и, сс↔с, so'z oxirida д↔т) va YOLG'ON MOSLIK yo'qligi (qisqa so'z, 2 harf xato, boshqa unli, ichki qidiruvlar);
//   2) hisobotdagi 8 so'z: холодец, medavet tort, абло, ковок, магизли шакалат, растигай, суп хаш, lego полиэстер;
//   3) v116 va keyin qo'shilgan taomlar (25 ta) — uz / ЎЗ / ru nomi va sinonimlari bo'yicha topiladi;
//   4) 200 nomli sinov (tools/dokon/sinov-200.txt): natijalar OLDINGI (tools/dokon/sinov-200-asos.json) bilan bir xil, «natijasiz» soni oshmaydi;
//   5) tools/qidiruv-hisobot.js: har so'z yonida ilovada nima taklif qilinadi (✅ aniq · ≈ Balki · 🏬 do'kon · ⭕ bo'sh).
//   node tools/test-qidiruv-kirill.js [--yangila]     (--yangila: 200 nomli oldingi natijalarni hozirgi bilan almashtiradi — faqat ongli qaror bilan)
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), S = require(path.join(ROOT, 'assets/kalkifit-core.js')), TR = require(path.join(ROOT, 'assets/translit.js'));
let n = 0; const ok = (m) => { n++; console.log('OK  ', n + '.', m); };
const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/ovqatlar.json'), 'utf8')), db = S.normFoods(j.foods); if (S.setUsul) S.setUsul(j.us || null); S.buildIndex(db);
const find = (q, o) => S.search(db, q, Object.assign({ limit: 40 }, o || {})), ids = (q, o) => find(q, o).map((f) => f.id);

/* ---------- 1. fkey qoidalari ---------- */
const EQ = [
  ['қ ↔ к ↔ q', ['қатиқ', 'катик', 'qatiq', "Qatiq"]], ['ғ ↔ г ↔ g\'', ['мағиз', 'магиз', "mag'iz", 'magiz']], ['ҳ ↔ х ↔ x ↔ h', ['ҳаш', 'хаш', 'xash', 'hash', 'khash']],
  ['ў ↔ у ↔ o\'', ['ўрик', 'урик', "o'rik", 'Урик']], ['о ↔ а', ['шоколад', 'шакалат', 'shokolad', 'shakalat']], ['е ↔ и (э, ы)', ['расстегай', 'растигай', 'rasstegay', 'растегай']],
  ['qo\'sh undosh (сс ↔ с)', ['расстегай', 'растегай', 'растигай']], ['qo\'sh undosh (кк ↔ к)', ['шокколад', 'шоколад', 'шакалат']], ['so\'z oxirida д ↔ т (1)', ['шоколад', 'шоколат']], ['so\'z oxirida д ↔ т (2)', ['салад', 'салат', 'salat']],
  ['to\'liq: қовоқ', ['қовоқ', 'ковок', 'qovoq', 'ковак']], ['to\'liq: холодец', ['холодец', 'халодес', 'xolodets', 'ҳолодец']],
];
for (const [nom, l] of EQ) { const k = l.map((x) => S.fkey(x)); assert.ok(k.every((x) => x === k[0]), nom + ': ' + JSON.stringify(l) + ' → ' + JSON.stringify(k)); }
const NE = [['о ≠ у', 'сок', 'сук'], ['е ≠ а', 'сер', 'сар'], ['у ≠ и', 'сут', 'сит'], ['ichki д ≠ т', 'кода', 'кота'], ['к ≠ г', 'кора', 'гора'], ['с ≠ ш', 'сок', 'шок'], ['б ≠ п (so\'ralmagan)', 'бор', 'пор'], ['д so\'z OXIRIDA emas', 'дом', 'том']];
for (const [nom, a, b] of NE) assert.notStrictEqual(S.fkey(a), S.fkey(b), nom + ': ' + a + ' ≠ ' + b);
ok(EQ.length + ' ta qoida guruhi: sinfdosh harflar bir xil «fold» kalitiga keladi (kirill uz / ruscha kirill / lotin birdek); ' + NE.length + ' ta juftlik — qoida haddan oshmaydi (о≠у, е≠а, к≠г, ichki д≠т…)');

/* ---------- 2. foldWords: qisqa so'z faqat aynan; so'z boshi 6+; imlo xatosi 5+ (1 harf) ---------- */
const FW = S.foldWords;
assert.ok(FW(['kanfit'], ['kanfit'], false), 'aynan');
assert.strictEqual(FW(['kantiynir'], ['kanti'], false), null, '5 harfli so\'rov so\'z boshiga mos kelmaydi («конти» ≠ «контейнер»)');
assert.ok(FW(['shakalatli'], ['shakalat'], false), '7 harfli so\'rov — so\'z boshi');
assert.strictEqual(FW(['plambir'], ['plab'], false), null, '4 harfli: faqat aynan');
assert.strictEqual(FW(['plambir'], ['pla'], false), null, '3 harfli: faqat aynan');
assert.ok(FW(['plab'], ['plab'], false), '4 harfli aynan — mos');
assert.ok(FW(['midavik'], ['midavit'], true), '7 harfli, fold bo\'yicha 1 harf xato (medavet ~ medovik)');
assert.strictEqual(FW(['midavik'], ['midavit'], false), null, 'imlo xatosi — faqat fuzzy rejimida');
assert.strictEqual(FW(['sprit'], ['shprat'], true), null, '2 harf xato — yo\'q («шпроты» ≠ sprite)');
assert.strictEqual(FW(['abcd'], ['xbcd'], true), null, '4 harfli — xato bilan ham yo\'q');
assert.strictEqual(FW(['gilas'], ['gilak'], true), null, '5 harfli — xato bilan yo\'q («g\'ilak» ≠ «gilos»)'); assert.strictEqual(FW(['gilast'], ['gilakt'], true), null, '6 harfli — xato bilan yo\'q');
assert.strictEqual(FW(['kafel'], ['bafel'], true), null, 'birinchi harf farqli — yo\'q');
assert.ok(FW(['sup', 'hash'], ['hash', 'sup'], false), 'so\'zlar tartibsiz');
ok('foldWords: ≤ 5 harf — faqat aynan; so\'z boshi — 6+ harfda; imlo xatosi — 7+ harfda, 1 harf, birinchi harf bir xil; so\'z tartibi muhim emas');

/* ---------- 3. hisobotdagi 8 so'z ---------- */
{ const r = (q) => ids(q);
  assert.ok(r('холодец').slice(0, 2).sort().join() === 'xolodets-mol,xolodets-tovuq', 'холодец → ikkala xolodets (v116 da qo\'shilgan; bazada bor)');
  assert.deepStrictEqual(r('lego полиэстер'), [], 'lego полиэстер — ovqat emas: hech narsa');
  assert.deepStrictEqual(r('полиэстер'), [], 'полиэстер — hech narsa'); assert.deepStrictEqual(r('lego'), [], 'lego — hech narsa');
  assert.ok(r('medavet tort').indexOf('tort') > -1 && r('medavet tort').length <= 3, 'medavet tort → tort (medovik varianti)'); assert.ok(r('медавет торт').indexOf('tort') > -1);
  const ab = find('абло'); assert.ok(ab.sim && ab.fuzzy, 'абло — aniq moslik EMAS (Balki / O\'xshash)'); assert.ok(ab.map((f) => f.id).indexOf('olma') > -1, 'абло → Balki ro\'yxatida olma (яблоко)');
  assert.ok(r('ковок')[0] === 'qovoq', 'ковок → qovoq (1-o\'rin)');
  const mg = r('магизли шакалат'); assert.ok(['milka-funduk', 'shokolad-bodom', 'roshen-shokolad'].every((x) => mg.indexOf(x) > -1), 'магизли шакалат → yong\'oqli shokolad: ' + mg); assert.ok(r('yong\'oqli shokolad').every((x) => mg.indexOf(x) > -1), 'yong\'oqli shokolad natijalari ham chiqadi');
  assert.deepStrictEqual(r('растигай').sort(), ['rasstegay-baliq', 'rasstegay-goshtli'], 'растигай → rasstegay (baliqli va go\'shtli)');
  for (const q of ['суп хаш', 'хаш суп', 'хаш', 'xash', 'ҳаш']) assert.deepStrictEqual(r(q), ['xash'], q + ' → xash');
}
ok('8 so\'z: холодец ✓ (bazada bor) · medavet tort → tort · абло → Balki (olma) · ковок → qovoq · магизли шакалат → yong\'oqli shokolad · растигай → rasstegay · суп хаш = хаш суп = хаш → xash · lego полиэстер → bo\'sh');

/* ---------- 4. har qoida — qidiruv orqali (ижобий) ---------- */
{ const POS = [['қ↔к', 'катик', 'qatiq'], ['қ↔к', 'қатиқ', 'qatiq'], ['ҳ↔х', 'ҳаш', 'xash'], ['ў↔у', 'урик', 'orik'], ['ў↔у', 'ўрик', 'orik'], ['о↔а', 'шакалат', 'shokolad-sut'], ['е↔и', 'растигай', 'rasstegay-baliq'],
    ['сс↔с', 'растегай', 'rasstegay-goshtli'], ['д↔т', 'шоколат', 'shokolad-sut'], ['қ+о', 'ковок', 'qovoq'], ['ғ↔г', 'магизли шоколад', 'milka-funduk'], ['tartib', 'торт медовик', 'tort'], ['tartib', 'медовик торт', 'tort'],
    ['xolodets', 'халодес', 'xolodets-mol'], ['xolodets', 'ҳолодец', 'xolodets-tovuq']];
  for (const [nom, q, id] of POS) assert.ok(ids(q).slice(0, 8).indexOf(id) > -1, nom + ': «' + q + '» → ' + id + ' (chiqdi: ' + ids(q).slice(0, 5) + ')');
  /* o'zbekcha va ruscha kirill — bir xil natija */
  for (const [a, b] of [['қовоқ', 'ковок'], ['ўрик', 'урик'], ['ҳолодец', 'холодец'], ['қатиқ', 'катик'], ['шакалат', 'шоколат']]) { const x = ids(a).slice(0, 5), y = ids(b).slice(0, 5), um = x.filter((t) => y.indexOf(t) > -1); assert.ok(um.length >= Math.min(2, x.length, y.length) && x.indexOf(y[0]) > -1, a + ' ≡ ' + b + ': ' + x + ' | ' + y); }
  ok(POS.length + ' ta ижобий variant (har qoida) + 5 juft: o\'zbekcha va ruscha kirill bir xil natija beradi'); }

/* ---------- 5. YOLG'ON MOSLIK yo'q ---------- */
{ const has = (q, re) => find(q).filter((f) => re.test(f.id + ' ' + f.n + ' ' + (f.r || ''))).length;
  { const k = ids('кора'); assert.ok(k.indexOf('non-qora') > -1 && k.indexOf('karam') < 0 && k.indexOf('dolma') < 0, '«кора» (4 harf, aynan fold) → қора (qora): ' + k.slice(0, 6) + ' — «karam», «dolma» emas'); }          // 4 harfli so\'z: faqat butun so\'z fold bo\'yicha teng (eski natija: «karam», «dolma» — fonetik chiqindi)
  assert.strictEqual(has('конти', /konteyner|контейнер/i), 0, '«конти» (5 harf) → konteyner yo\'q');
  assert.strictEqual(has('шпроты', /sprite|спрайт/i), 0, '«шпроты» → Sprite yo\'q (fold + 2 harf xato)');
  assert.ok(ids('roshen конфеты').indexOf('ferrero-rocher') < 0, '«Roshen конфеты» → Ferrero yo\'q (2 ta imlo xatosi turli sinonimlardan)');
  assert.ok(['kola', 'coca-cola'].indexOf(ids('cola')[0]) > -1 && ids('cola').indexOf('chalop') < 0 && ids('Coca-Cola').indexOf('chalop') < 0, '«cola» → chalop yo\'q (ichki imlo-variant qidiruvida fold ishlamaydi)');
  assert.ok(ids('apple cider vinegar').indexOf('olma-sirka') > -1 && ids('pollock')[0] === 'mintay', 'ichki (spellVar) qidiruvlar o\'zgarmagan');
  assert.deepStrictEqual(ids('абвгд'), [], 'ma\'nosiz so\'z — bo\'sh'); assert.deepStrictEqual(ids('тест'), ids('тест'), 'barqaror');
  for (const q of ['сок', 'сут', 'чой', 'нон', 'тух', 'гушт']) { const a = ids(q); assert.ok(a.length === 0 || a.every((x, i) => ids(q)[i] === x), q); }          // qisqa so'z: oldingi qidiruvdan farq qilmaydi (quyida butun baza bo'yicha tekshiriladi)
  /* aniq natija bor so'rovda fold ishlamaydi: «сут» — faqat sut mahsulotlari, «сат»/«сат ...» qo'shimcha taomlar chiqarmaydi */
  const sut = ids('сут'); assert.ok(sut.length > 0 && sut.every((x) => !/xash|rasstegay/.test(x)), 'aniq natija bor — fold qo\'shimcha taom qo\'shmaydi');
  ok('yolg\'on moslik yo\'q: кора = қора (butun so\'z), «karam» emas · конти ↛ konteyner · шпроты ↛ sprite · Roshen конфеты ↛ Ferrero · cola ↛ chalop · ichki (spellVar) qidiruvlar o\'zgarmagan · aniq natija bor so\'rovga fold qo\'shilmaydi'); }

/* ---------- 6. v116 va keyin qo'shilgan taomlar ---------- */
{ const V116 = 'xash rasstegay-baliq rasstegay-goshtli kompleks-tushlik tovuq-jigar-dimlama tovuq-yurak-dimlama tovuq-oshqozon-dimlama tovuq-tefteli tovuq-makaron tovuq-guruch kartoshka-tovuq grechka-tovuq tovuq-sabzavot tovuq-smetana tovuq-qoziqorin guruch-sabzavot golubtsi golubtsi-yalqov jarkoe vareniki-tvorog vareniki-olcha xolodets-mol xolodets-tovuq zalivnoe-baliq kapusta-tushyonaya'.split(' '), bad = [];
  let nq = 0; for (const id of V116) { const f = db.find((x) => x.id === id); assert.ok(f, id + ' bazada yo\'q'); assert.ok(f.r && f.n, id + ': uz yoki ru nomi yo\'q');
    const qs = new Set([f.n, f.r, TR.translit(f.n)]); (f.a || []).forEach((a) => { if (a.length >= 4) qs.add(a); }); qs.forEach((x) => { [x, x.replace(/\s*\([^)]*\)/g, '').trim()].forEach((q) => { if (!q) return; nq++; const r = ids(q); if (r.indexOf(id) < 0 || r.indexOf(id) > 7) bad.push(id + ' «' + q + '» → ' + (r.indexOf(id) < 0 ? 'TOPILMADI' : 'o\'rni ' + (r.indexOf(id) + 1))); }); }); }
  assert.deepStrictEqual(bad, [], 'v116+ taomlar topilmadi: ' + bad.slice(0, 5).join(' | '));
  ok(V116.length + ' ta yangi taom (v116 va keyin): uz nomi, ЎЗ (translit), ru nomi va sinonimlar — ' + nq + ' so\'rov, hammasi 8 ta natija ichida'); }

/* ---------- 7. yangi taomlar: manba va makro ---------- */
{ for (const id of ['xash', 'rasstegay-baliq', 'rasstegay-goshtli']) { const f = db.find((x) => x.id === id), at = 4 * f.p + 4 * f.c + 9 * f.f; assert.ok(Math.abs(at - f.k) <= f.k * 0.1 + 1, id + ': Atwater ' + Math.round(at) + ' ≠ ' + f.k); assert.ok(/Retsept hisobi|USDA/i.test(f.m || '') || f.ms, id + ': manba izohi yo\'q'); assert.ok(f.e === 1, id + ': «taxminiy» darajasi emas'); assert.ok((f.u || []).some((u) => u[0] !== 'g100'), id + ': porsiya birligi yo\'q'); }
  const x = db.find((f) => f.id === 'xash'); assert.ok(x.k >= 40 && x.k <= 90 && x.p >= 5, 'xash 100 g: ' + x.k + ' kkal');
  const rb = db.find((f) => f.id === 'rasstegay-baliq'), rg = db.find((f) => f.id === 'rasstegay-goshtli'); assert.ok(rb.k >= 190 && rb.k <= 290 && rg.k >= 200 && rg.k <= 300 && rg.k > rb.k, 'rasstegay kkal oralig\'i: ' + rb.k + ' / ' + rg.k);
  assert.ok(!/choshqa|свин/i.test(JSON.stringify([x, rb, rg])), 'cho\'chqa go\'shti tegi/matni yo\'q');
  ok('xash ' + x.k + ' kkal, rasstegay baliqli ' + rb.k + ', go\'shtli ' + rg.k + ' (100 g): Atwater ±10 %, USDA komponentlaridan retsept hisobi, «taxminiy», porsiya birliklari bor, cho\'chqa yo\'q'); }

/* ---------- 8. 200 nomli sinov: oldin / keyin ---------- */
{ const O = require('./dokon-natijasiz.js'), snap = (q) => { const r = S.search(db, q, { limit: 6, loose: true, simDrop: 1 }); return (r.fuzzy ? '~' : '') + (r.sim ? 's' : '') + ':' + r.map((x) => x.id).join(','); };
  const names = fs.readFileSync(path.join(ROOT, 'tools/dokon/sinov-200.txt'), 'utf8').split('\n').map((s) => s.trim()).filter((s) => s && !s.startsWith('#')), F = path.join(ROOT, 'tools/dokon/sinov-200-asos.json'), cur = {}; names.forEach((q) => { cur[q] = snap(q); });
  const o = O.olch();
  if (process.argv.includes('--yangila')) { const base = JSON.parse(fs.readFileSync(F, 'utf8')); base.asos = cur; base.natijasizKeyin = o.natijasizKeyin; base.natijasizOldin = o.natijasizOldin; base.bosh = o.keyin.yoq; base.balki = o.keyin.balki; fs.writeFileSync(F, JSON.stringify(base, null, 1) + '\n'); console.log('200 nomli sinov yangilandi'); }
  const base = JSON.parse(fs.readFileSync(F, 'utf8')); assert.strictEqual(names.length, 200); const farq = names.filter((q) => base.asos[q] !== cur[q]);
  assert.deepStrictEqual(farq.map((q) => q + ': ' + base.asos[q] + ' ⇒ ' + cur[q]), [], '200 nomdan o\'zgargan natijalar (yolg\'on moslik tekshiruvi)');
  assert.ok(o.natijasizKeyin <= base.natijasizKeyin && o.natijasizOldin <= base.natijasizOldin, 'natijasiz oshdi: ' + o.natijasizOldin + '/' + o.natijasizKeyin + ' (oldingi ' + base.natijasizOldin + '/' + base.natijasizKeyin + ')');
  ok('200 nomli sinov: natijalar oldingisi bilan 200/200 bir xil; aniq natijasiz: asosiy baza ' + o.natijasizOldin + ' (' + o.natijasizOldin / 2 + ' %) · + do\'kon qatlami ' + o.natijasizKeyin + ' (' + o.natijasizKeyin / 2 + ' %) — bo\'sh ' + o.keyin.yoq + ', faqat Balki ' + o.keyin.balki + ' (oldin: ' + base.natijasizOldin + ' / ' + base.natijasizKeyin + ')'); }

/* ---------- 9. haftalik hisobot: har so'z yonida nima taklif qilingani ---------- */
{ const H = require('./qidiruv-hisobot.js'), soz = ['lego полиэстер', 'medavet tort', 'абло', 'ковок', 'магизли шакалат', 'растигай', 'суп хаш', 'холодец'], jj = { sozlar: soz.map((s) => ({ soz: s, son: 1, kun: 1 })) };
  const K = (q) => H.taklif(q).k; assert.strictEqual(K('lego полиэстер'), 'bosh', 'lego — haqiqiy bo\'shliq'); assert.strictEqual(K('абло'), 'balki'); assert.strictEqual(K('холодец'), 'aniq'); assert.strictEqual(K('суп хаш'), 'aniq'); assert.strictEqual(K('ковок'), 'aniq');
  const tg = H.tgMatn(jj, 7, 20), con = H.hisobot(jj, 7, 20);
  for (const s of soz) { assert.ok(tg.indexOf(s) > -1 && con.indexOf(s) > -1, s + ': hisobotda yo\'q'); }
  const L = tg.split('\n'), line = (s) => { const i = L.findIndex((l) => l.indexOf('. ' + s + ' —') > -1); return i < 0 ? '' : L[i] + ' ' + (L[i + 1] || ''); };
  assert.ok(/⭕/.test(line('lego полиэстер')) && /≈ Balki: .*Olma/i.test(line('абло')) && /✅ aniq: .*Xolodets/.test(line('холодец')) && /✅ aniq: Xash/.test(line('суп хаш')), 'Telegram matni: ' + tg);
  assert.ok(/→ ⭕ bo'sh/.test(con) && /→ ≈ Balki/.test(con) && /→ ✅ aniq/.test(con), 'konsol hisoboti ham');
  assert.ok(tg.length < 3900, 'Telegram matni 3900 belgidan qisqa'); assert.ok(H.tgMatn({ sozlar: [{ soz: 'lego', son: 1, kun: 1 }] }, 7, 20, () => '').indexOf('\n    ') < 0, 'taklif ustuni o\'chirilsa (baza yuklanmasa) — oddiy hisobot, xatosiz');
  ok('hisobot: har so\'z yonida «ilovada nima taklif qilinadi» — lego полиэстер ⭕ bo\'sh · абло ≈ Balki (Olma…) · холодец ✅ aniq (Xolodets) · суп хаш ✅ aniq (Xash)'); }

console.log('Hammasi o\'tdi (' + n + ').');

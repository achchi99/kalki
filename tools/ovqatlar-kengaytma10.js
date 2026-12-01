/* kalki.uz — bazani kengaytirish, 10-bosqich (v109, 2026-12-01): TOVUQ to'plami, RUS UY TAOMLARI, GURUCH + SABZAVOT, XOLODETS/ZALIVNOE.
 * Sabab: rus tilidagi asosiy tester (Jamshid): «Русской кухни мало… куриную печёнку не находит, отбивной, котлет по-киевски нет, рис с овощами нет, холодец нет».
 * Tekshiruv (v109): kotleta-kiyev, tovuq-otbivnoy, tovuq-jigar* BAZADA BOR EDI — topilmagani sinonim/imlo bo'shlig'i edi (tools/ovqatlar-alias.json ga sinonimlar qo'shildi); yo'qlari shu yerda.
 * Qiymat — USDA FDC SR Legacy komponentlari bo'yicha STANDART RETSEPT (tools/retsept-v109.js, «Retsept hisobi»), qo'lda raqam yo'q. Hujjat: docs/baza-kengaytma-v109.md. Test: tools/test-baza-v109.js
 * Format — ovqatlar-kengaytma9.js bilan bir xil. Qator: id | nom (UZ) | nom (RU) | sinonimlar | tur | birliklar | manba. */
'use strict';
const RA = require('./retsept-v109.js');
const m = (id) => 'm:' + RA[id].mas.map(([t, g]) => t + '*' + g).join('+');
const T = `
tovuq-jigar-dimlama|Tovuq jigari (dimlangan, smetana va piyoz bilan)|Куриная печень тушёная (со сметаной и луком)|dimlangan tovuq jigari,tovuq jigari smetanada,tovuq jigari piyoz bilan,куриная печень тушеная,куриная печень тушёная,печень куриная тушеная,печень куриная тушёная,куриная печень в сметане,печень куриная в сметане,печёнка куриная тушёная,печенка куриная тушеная,печёнка куриная в сметане,печенка куриная в сметане,куриная печень с луком,печень куриная с луком,куриная печёнка с луком|o|likop:200,porsiya:150|${m('tovuq-jigar-dimlama')}
tovuq-yurak-dimlama|Tovuq yuragi (dimlangan, smetana va piyoz bilan)|Куриные сердечки тушёные (со сметаной и луком)|dimlangan tovuq yuragi,tovuq yuragi smetanada,куриные сердечки тушеные,куриные сердечки тушёные,сердечки куриные тушёные,куриные сердечки в сметане,сердечки в сметане,куриные сердца тушеные,куриные сердца тушёные,сердечки куриные с луком|o|likop:200,porsiya:150|${m('tovuq-yurak-dimlama')}
tovuq-oshqozon-dimlama|Tovuq oshqozoni (dimlangan, sabzi va piyoz bilan)|Куриные желудки тушёные (с луком и морковью)|dimlangan tovuq oshqozoni,tovuq oshqozoni piyoz bilan,куриные желудки тушеные,куриные желудки тушёные,желудки куриные тушёные,желудочки куриные тушёные,куриные желудочки тушеные,желудки куриные с луком,пупки куриные тушёные|o|likop:200,porsiya:150|${m('tovuq-oshqozon-dimlama')}
tovuq-tefteli|Tovuq teftelchalari (guruchli, pomidor sousida)|Тефтели куриные с рисом (в томатном соусе)|tovuq teftelchalari,tovuq tefteli,tovuqli tefteli,куриные тефтели,тефтели куриные,тефтели из курицы,тефтельки куриные,куриные тефтели в томатном соусе,тефтели из курицы с рисом,куриные фрикадельки,фрикадельки куриные,тефтели куриные в соусе|o|likop:250,porsiya:200,dona:45|${m('tovuq-tefteli')}
tovuq-makaron|Tovuqli makaron|Макароны с курицей|tovuq makaron,makaron tovuq bilan,makaron tovuqli,tovuq va makaron,макароны с курицей,макароны с куриным мясом,паста с курицей,курица с макаронами,курица и макароны,лапша с курицей|o|likop:300,porsiya:250|${m('tovuq-makaron')}
tovuq-guruch|Tovuqli guruch (osh emas)|Рис с курицей|guruch tovuq bilan,tovuqli guruch,guruch va tovuq,tovuq va guruch,рис с курицей,рис с куриным мясом,рис с курицей тушёной,рис с курицей и овощами,курица с рисом,курица с рисом тушеная,курица с рисом тушёная,ris s kuritsey|o|likop:300,porsiya:250|${m('tovuq-guruch')}
kartoshka-tovuq|Kartoshka tovuq bilan (dimlangan)|Картофель с курицей (тушёный)|tovuqli kartoshka,kartoshka va tovuq,tovuq kartoshka bilan,картошка с курицей,курица с картошкой,курица с картофелем,картофель с курицей,тушёная картошка с курицей,картошка с курицей тушеная,картошка с курицей тушёная|o|likop:300,porsiya:300|${m('kartoshka-tovuq')}
grechka-tovuq|Grechka tovuq bilan|Гречка с курицей|tovuqli grechka,grechka va tovuq,гречка с курицей,курица с гречкой,гречневая каша с курицей,гречка с куриным мясом,гречка с куриной грудкой|o|likop:300,porsiya:250|${m('grechka-tovuq')}
tovuq-sabzavot|Tovuq sabzavot bilan (dimlangan)|Курица тушёная с овощами|tovuq va sabzavot,sabzavotli tovuq,dimlangan tovuq sabzavotli,курица с овощами,курица тушеная с овощами,курица тушёная с кабачками,курица с кабачком,куриное рагу,рагу куриное,рагу из курицы с овощами,рагу из курицы,tovuq ragu|o|likop:300,porsiya:250|${m('tovuq-sabzavot')}
tovuq-smetana|Tovuq smetanali sousda|Курица в сметанном соусе|smetanali tovuq,tovuq smetanada,курица в сметане,куриная грудка в сметане,курица в сметанном соусе,курица со сметаной,куриное филе в сметане,филе курицы в сметане|o|likop:250,porsiya:200|${m('tovuq-smetana')}
tovuq-qoziqorin|Tovuq qo'ziqorin bilan (smetanali sous)|Курица с грибами в сметанном соусе|tovuq qoziqorin,qoziqorinli tovuq,tovuq va qoziqorin,курица с грибами,куриная грудка с грибами,курица с шампиньонами,курица с грибами в сметане,курица с грибами в сливочном соусе,куриное филе с грибами|o|likop:250,porsiya:200|${m('tovuq-qoziqorin')}
guruch-sabzavot|Guruch sabzavot bilan (ko'k no'xat, sabzi, makkajo'xori)|Рис с овощами (горошек, морковь, кукуруза, зелень)|sabzavotli guruch,guruch sabzavotli,guruch ko'k no'xat bilan,guruch va sabzavot,guruch sabzavotlar bilan,рис с овощами,рис с горошком,рис с кукурузой,рис с горошком и морковью,рис с зеленью,рис с зелёным горошком,рис с зеленым горошком,рис с овощами и зеленью,рис овощной,рис с горошком и кукурузой,гарнир рис с овощами,рис с замороженными овощами,ris s ovoshami,ris s goroshkom|o|likop:250,porsiya:200,kosa:200|${m('guruch-sabzavot')}
golubtsi|Golubtsi (karam dolmasi, go'sht va guruch bilan)|Голубцы с мясом и рисом (в томатном соусе)|golubtsi,golubci,golubsi,karam dolmasi,karam o'rami,голубцы,голубец,голубцы с мясом,голубцы мясные,голубцы в томатном соусе,голубцы в сметане,голубцы с рисом,голубцы домашние,галубцы,голубци,голубцы с говядиной|o|likop:250,porsiya:250,dona:120|${m('golubtsi')}
golubtsi-yalqov|Golubtsi (dangasa)|Ленивые голубцы|dangasa golubtsi,lenivye golubtsy,ленивые голубцы,голубцы ленивые,ленивый голубец,ленивые голубцы в соусе|o|likop:250,porsiya:250|${m('golubtsi-yalqov')}
jarkoe|Jarkoye (go'shtli kartoshka, rus uslubida)|Жаркое по-домашнему (мясо с картофелем)|jarkoye,jarkoe,uy jarkoyesi,jarkoye go'shtli,go'shtli kartoshka dimlama,жаркое,жаркое по-домашнему,жаркое по домашнему,жаркое из говядины,жаркое с мясом,картошка с мясом,картофель с мясом,тушёная картошка с мясом,тушеная картошка с мясом,мясо с картошкой,мясо с картофелем,жаркое в горшочке|o|likop:300,porsiya:300|${m('jarkoe')}
vareniki-tvorog|Vareniki (suzma bilan)|Вареники с творогом|varenik suzma bilan,suzmali vareniki,вареники с творогом,вареники творожные,вареники сладкие с творогом,vareniki s tvorogom|o|porsiya:200,dona:25,likop:250|${m('vareniki-tvorog')}
vareniki-olcha|Vareniki (olcha bilan)|Вареники с вишней|olchali vareniki,vareniki vishnya,вареники с вишней,вареники вишнёвые,вареники вишневые,вареники с ягодами,vareniki s vishney|o|porsiya:200,dona:25,likop:250|${m('vareniki-olcha')}
xolodets-mol|Xolodets (mol go'shtidan)|Холодец говяжий|xolodets,xolodec,kholodets,holodets,studen,холодец,студень,студень говяжий,холодец из говядины,холодец домашний,холодец мясной,холодец говяжий,заливное,заливное мясное,заливное из говядины,мясное заливное|o|porsiya:150,likop:200,dona:100|${m('xolodets-mol')}
xolodets-tovuq|Xolodets (tovuq go'shtidan)|Холодец куриный|tovuq xolodets,холодец из курицы,куриный холодец,студень куриный,студень из курицы,заливное куриное,заливное из курицы,курица в желе,холодец куриный|o|porsiya:150,likop:200,dona:100|${m('xolodets-tovuq')}
zalivnoe-baliq|Zalivnoe (baliqli jele)|Заливная рыба (заливное из рыбы)|baliq jele,jele baliq,baliqli zalivnoe,заливное из рыбы,заливная рыба,рыба в желе,рыбное заливное,заливное рыбное,заливное с рыбой,zalivnaya ryba,zalivnoe iz ryby|o|porsiya:150,likop:200|${m('zalivnoe-baliq')}
kapusta-tushyonaya|Dimlangan karam (tushonaya kapusta)|Капуста тушёная|karam dimlama,dimlangan karam,tushonaya kapusta,tushenaya kapusta,капуста тушеная,тушеная капуста,тушёная капуста,капуста тушёная,капуста с морковью тушёная,капуста тушёная с морковью,тушёная капуста с морковью|o|likop:250,porsiya:200|${m('kapusta-tushyonaya')}
`;
const rows = T.trim().split('\n').map((l) => l.split('|'));
const L = (x) => x.trim().split(/\s+/);
/* Yemaydiganlarim teglari (ehtiyotkor tomon): tuxum · sut (smetana, sut, sariyog) · glyuten (non, un, makaron) · baliq · choshqa — YO'Q: bazada cho'chqa go'shtli taom qo'shilmaydi (qoida: tools/cheklov-teglar.js; shu sababli xolodets faqat mol va tovuq go'shtidan; jelatin manbasi noaniq → teg yo'q) */
const TEG = {
  baliq: L(`zalivnoe-baliq`),
  tuxum: L(`tovuq-tefteli golubtsi-yalqov vareniki-tvorog vareniki-olcha`),
  sut: L(`tovuq-jigar-dimlama tovuq-yurak-dimlama tovuq-oshqozon-dimlama tovuq-smetana tovuq-qoziqorin vareniki-tvorog vareniki-olcha`),
  yongoq: [],
  glyuten: L(`tovuq-makaron vareniki-tvorog vareniki-olcha`),
  choshqa: []
};
/* Oqsil manbasi (tools/oqsil-teglar.js qoidasi: hayvon oqsili ≥ 30 % va bitta manba ≥ 60 % — shu manba; aralash; yoq) */
const OQSIL = Object.assign({},
  ...L(`tovuq-jigar-dimlama tovuq-yurak-dimlama tovuq-oshqozon-dimlama tovuq-tefteli tovuq-makaron tovuq-guruch kartoshka-tovuq grechka-tovuq tovuq-sabzavot tovuq-smetana tovuq-qoziqorin xolodets-tovuq`).map((i) => ({ [i]: 'tovuq' })),
  ...L(`golubtsi golubtsi-yalqov jarkoe xolodets-mol`).map((i) => ({ [i]: 'qizil' })),
  ...L(`zalivnoe-baliq `).map((i) => ({ [i]: 'baliq' })),
  ...L(`vareniki-tvorog`).map((i) => ({ [i]: 'sut' })),
  ...L(`guruch-sabzavot vareniki-olcha kapusta-tushyonaya `).map((i) => ({ [i]: 'yoq' })));
module.exports = rows; module.exports.TEG = TEG; module.exports.OQSIL = OQSIL;

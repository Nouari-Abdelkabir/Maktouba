/* =========================================================
   app.js — المحرك الموحد لمشروع مصاحف مكتوبة (V2)
   ========================================================= */
const App = (function () {
    'use strict';

    const TOTAL_PAGES = 604;
    const mushafCache = new Map();

    const state = {
        currentPage: 1,
        currentFile: 'mushaf_warsh2.js',
        currentRawiName: 'ورش (توسط البدل)',
        fontSize: parseFloat(localStorage.getItem('v2_fontSize')) || 1.4,
        theme: localStorage.getItem('v2_theme') || 'paper',
        barsHidden: false,
        tafsirMode: false,
        compareMode: false,
        freeFontMode: false,
        compareStep: 0,
        compareSide1: { file: 'mushaf_warsh2.js', name: 'ورش (توسط البدل)', pages: null },
        compareSide2: { file: 'mushaf_hafs.js', name: 'حفص عن عاصم', pages: null },
        pages: [],
        tafsir: {},
        symbols: {},
        positions: {},
        altQiraat: {},
        searchQuran: null
    };

    // ==================== 1. البيانات الثابتة ====================
    const qiraatData = {
        nafi: {
            name: "الإمام نافع المدني",
            rawis: [
                { name: "رواية قالون (قصر + إسكان)", file: "mushaf_qalun1.js" },
                { name: "رواية قالون (قصر + صلة)", file: "mushaf_qalun2.js" },
                { name: "رواية قالون (توسط + إسكان)", file: "mushaf_qalun3.js" },
                { name: "رواية قالون (توسط + صلة)", file: "mushaf_qalun4.js" },
                { name: "رواية ورش (قصر البدل + فتح)", file: "mushaf_warsh1.js" },
                { name: "رواية ورش (توسط البدل + تقليل)", file: "mushaf_warsh2.js" },
                { name: "رواية ورش (إشباع البدل + الفتح)", file: "mushaf_warsh3.js" },
                { name: "رواية ورش (إشباع البدل + تقليل)", file: "mushaf_warsh4.js" },
                { name: "رواية ورش (طريق الأصبهاني)", file: "mushaf_asbahani.js" }
            ]
        },
        ibnKathir: {
            name: "الإمام ابن كثير المكي",
            rawis: [
                { name: "رواية البزي", file: "mushaf_bazzi.js" },
                { name: "رواية قنبل", file: "mushaf_qunbul.js" }
            ]
        },
        abuAmr: {
            name: "الإمام أبو عمرو البصري",
            rawis: [
                { name: "رواية الدوري (توسط المنفصل)", file: "mushaf_doori.js" },
                { name: "رواية الدوري (قصر المنفصل)", file: "mushaf_doori1.js" },
                { name: "رواية السوسي", file: "mushaf_soosi.js" }
            ]
        },
        ibnAmir: {
            name: "الإمام ابن عامر الشامي",
            rawis: [
                { name: "رواية هشام", file: "mushaf_hisham.js" },
                { name: "رواية ابن ذكوان", file: "mushaf_ibnDhakwan.js" }
            ]
        },
        asim: {
            name: "الإمام عاصم الكوفي",
            rawis: [
                { name: "رواية شعبة", file: "mushaf_shubah.js" },
                { name: "رواية حفص", file: "mushaf_hafs.js" }
            ]
        },
        hamza: {
            name: "الإمام حمزة الكوفي",
            rawis: [
                { name: "رواية خلف بالسكت على ال وشيء", file: "mushaf_khalaf1.js" },
                { name: "رواية خلف بالسكت على ال وشيء والمفصول", file: "mushaf_khalaf2.js" },
                { name: "رواية خلاد بالسكت على ال وشيء", file: "mushaf_khallad1.js" },
                { name: "رواية خلاد بلا سكت", file: "mushaf_khallad2.js" }
            ]
        },
        kisai: {
            name: "الإمام الكسائي الكوفي",
            rawis: [
                { name: "رواية أبو الحارث", file: "mushaf_abuHarith.js" },
                { name: "رواية الدوري كسائي", file: "mushaf_doori_kisai.js" }
            ]
        },
        abuJafar: {
            name: "الإمام أبو جعفر المدني",
            rawis: [
                { name: "رواية ابن وردان", file: "mushaf_ibnWardan.js" },
                { name: "رواية ابن جماز", file: "mushaf_ibnJammaz.js" }
            ]
        },
        yaqub: {
            name: "الإمام يعقوب الحضرمي",
            rawis: [
                { name: "رواية رويس", file: "mushaf_ruways.js" },
                { name: "رواية روح", file: "mushaf_ruh.js" }
            ]
        },
        khalafAsher: {
            name: "الإمام خلف العاشر",
            rawis: [
                { name: "رواية إسحاق", file: "mushaf_ishaq.js" },
                { name: "رواية إدريس", file: "mushaf_idris.js" }
            ]
        }
    };

    const fullSurahNames = new Array(
        { num: 1, name: "سُورَةُ الفَاتِحَةِ", ayahs: 7, page: 1 },
        { num: 2, name: "سُورَةُ البَقَرَةِ", ayahs: 286, page: 2 },
        { num: 3, name: "سُورَةُ آلِ عِمۡرَانَ", ayahs: 200, page: 50 },
        { num: 4, name: "سُورَةُ النِّسَاءِ", ayahs: 176, page: 77 },
        { num: 5, name: "سُورَةُ المَائـِدَةِ", ayahs: 120, page: 106 },
        { num: 6, name: "سُورَةُ الأَنۡعَامِ", ayahs: 165, page: 128 },
        { num: 7, name: "سُورَةُ الأَعۡرَافِ", ayahs: 206, page: 151 },
        { num: 8, name: "سُورَةُ الأَنفَالِ", ayahs: 75, page: 177 },
        { num: 9, name: "سُورَةُ التَّوۡبَةِ", ayahs: 129, page: 187 },
        { num: 10, name: "سُورَةُ يُونُسَ", ayahs: 109, page: 208 },
        { num: 11, name: "سُورَةُ هُودٍ", ayahs: 123, page: 221 },
        { num: 12, name: "سُورَةُ يُوسُفَ", ayahs: 111, page: 235 },
        { num: 13, name: "سُورَةُ الرَّعۡدِ", ayahs: 43, page: 249 },
        { num: 14, name: "سُورَةُ إِبۡرَاهِيمَ", ayahs: 52, page: 255 },
        { num: 15, name: "سُورَةُ الحِجۡرِ", ayahs: 99, page: 262 },
        { num: 16, name: "سُورَةُ النَّحۡلِ", ayahs: 128, page: 267 },
        { num: 17, name: "سُورَةُ الإِسۡرَاءِ", ayahs: 111, page: 282 },
        { num: 18, name: "سُورَةُ الكَهۡفِ", ayahs: 110, page: 293 },
        { num: 19, name: "سُورَةُ مَرۡيَمَ", ayahs: 98, page: 305 },
        { num: 20, name: "سُورَةُ طه", ayahs: 135, page: 312 },
        { num: 21, name: "سُورَةُ الأَنبِيَاءِ", ayahs: 112, page: 322 },
        { num: 22, name: "سُورَةُ الحَجِّ", ayahs: 78, page: 332 },
        { num: 23, name: "سُورَةُ المُؤۡمِنُونَ", ayahs: 118, page: 342 },
        { num: 24, name: "سُورَةُ النُّورِ", ayahs: 64, page: 350 },
        { num: 25, name: "سُورَةُ الفُرۡقَانِ", ayahs: 77, page: 359 },
        { num: 26, name: "سُورَةُ الشُّعَرَاءِ", ayahs: 227, page: 367 },
        { num: 27, name: "سُورَةُ النَّمۡلِ", ayahs: 93, page: 377 },
        { num: 28, name: "سُورَةُ القَصَصِ", ayahs: 88, page: 385 },
        { num: 29, name: "سُورَةُ العَنكَبُوتِ", ayahs: 69, page: 396 },
        { num: 30, name: "سُورَةُ الرُّومِ", ayahs: 60, page: 404 },
        { num: 31, name: "سُورَةُ لُقۡمَانَ", ayahs: 34, page: 411 },
        { num: 32, name: "سُورَةُ السَّجۡدَةِ", ayahs: 30, page: 415 },
        { num: 33, name: "سُورَةُ الأَحۡزَابِ", ayahs: 73, page: 418 },
        { num: 34, name: "سُورَةُ سَبَإٍ", ayahs: 54, page: 428 },
        { num: 35, name: "سُورَةُ فَاطِرٍ", ayahs: 45, page: 434 },
        { num: 36, name: "سُورَةُ يسٓ", ayahs: 83, page: 440 },
        { num: 37, name: "سُورَةُ الصَّافَّاتِ", ayahs: 182, page: 446 },
        { num: 38, name: "سُورَةُ صٓ", ayahs: 88, page: 453 },
        { num: 39, name: "سُورَةُ الزُّمَرِ", ayahs: 75, page: 458 },
        { num: 40, name: "سُورَةُ غَافِرٍ", ayahs: 85, page: 467 },
        { num: 41, name: "سُورَةُ فُصِّلَتۡ", ayahs: 54, page: 477 },
        { num: 42, name: "سُورَةُ الشُّورَىٰ", ayahs: 53, page: 483 },
        { num: 43, name: "سُورَةُ الزُّخۡرُفِ", ayahs: 89, page: 489 },
        { num: 44, name: "سُورَةُ الدُّخَانِ", ayahs: 59, page: 496 },
        { num: 45, name: "سُورَةُ الجَاثِيَةِ", ayahs: 37, page: 499 },
        { num: 46, name: "سُورَةُ الأَحۡقَافِ", ayahs: 35, page: 502 },
        { num: 47, name: "سُورَةُ مُحَمَّدٍ", ayahs: 38, page: 507 },
        { num: 48, name: "سُورَةُ الفَتۡحِ", ayahs: 29, page: 511 },
        { num: 49, name: "سُورَةُ الحُجُرَاتِ", ayahs: 18, page: 515 },
        { num: 50, name: "سُورَةُ قٓ", ayahs: 45, page: 518 },
        { num: 51, name: "سُورَةُ الذَّارِيَاتِ", ayahs: 60, page: 520 },
        { num: 52, name: "سُورَةُ الطُّورِ", ayahs: 49, page: 523 },
        { num: 53, name: "سُورَةُ النَّجۡمِ", ayahs: 62, page: 526 },
        { num: 54, name: "سُورَةُ القَمَرِ", ayahs: 55, page: 528 },
        { num: 55, name: "سُورَةُ الرَّحۡمَٰن", ayahs: 78, page: 531 },
        { num: 56, name: "سُورَةُ الوَاقِعَةِ", ayahs: 96, page: 534 },
        { num: 57, name: "سُورَةُ الحَدِيدِ", ayahs: 29, page: 537 },
        { num: 58, name: "سُورَةُ المُجَادلَةِ", ayahs: 22, page: 542 },
        { num: 59, name: "سُورَةُ الحَشۡرِ", ayahs: 24, page: 545 },
        { num: 60, name: "سُورَةُ المُمۡتَحنَةِ", ayahs: 13, page: 549 },
        { num: 61, name: "سُورَةُ الصَّفِّ", ayahs: 14, page: 551 },
        { num: 62, name: "سُورَةُ الجُمُعَةِ", ayahs: 11, page: 553 },
        { num: 63, name: "سُورَةُ المُنَافِقُونَ", ayahs: 11, page: 554 },
        { num: 64, name: "سُورَةُ التَّغَابُنِ", ayahs: 18, page: 556 },
        { num: 65, name: "سُورَةُ الطَّلَاقِ", ayahs: 12, page: 558 },
        { num: 66, name: "سُورَةُ التَّحۡرِيمِ", ayahs: 12, page: 560 },
        { num: 67, name: "سُورَةُ المُلۡكِ", ayahs: 30, page: 562 },
        { num: 68, name: "سُورَةُ القَلَمِ", ayahs: 52, page: 564 },
        { num: 69, name: "سُورَةُ الحَاقَّةِ", ayahs: 52, page: 566 },
        { num: 70, name: "سُورَةُ المَعَارِجِ", ayahs: 44, page: 568 },
        { num: 71, name: "سُورَةُ نُوحٍ", ayahs: 28, page: 570 },
        { num: 72, name: "سُورَةُ الجِنِّ", ayahs: 28, page: 572 },
        { num: 73, name: "سُورَةُ المُزَّمِّلِ", ayahs: 20, page: 574 },
        { num: 74, name: "سُورَةُ المُدَّثِّرِ", ayahs: 56, page: 575 },
        { num: 75, name: "سُورَةُ القِيَامَةِ", ayahs: 40, page: 577 },
        { num: 76, name: "سُورَةُ الإِنسَانِ", ayahs: 31, page: 578 },
        { num: 77, name: "سُورَةُ المُرۡسَلَاتِ", ayahs: 50, page: 580 },
        { num: 78, name: "سُورَةُ النَّبَإِ", ayahs: 40, page: 582 },
        { num: 79, name: "سُورَةُ النَّازِعَاتِ", ayahs: 46, page: 583 },
{ num: 80, name: "سُورَةُ عَبَسَ", ayahs: 42, page: 585 },
{ num: 81, name: "سُورَةُ التَّكۡوِيرِ", ayahs: 29, page: 586 },
{ num: 82, name: "سُورَةُ الانفِطَارِ", ayahs: 19, page: 587 },
{ num: 83, name: "سُورَةُ المُطَفِّفِينَ", ayahs: 36, page: 587 },
{ num: 84, name: "سُورَةُ الانشِقَاقِ", ayahs: 25, page: 589 },
{ num: 85, name: "سُورَةُ البُرُوجِ", ayahs: 22, page: 590 },
{ num: 86, name: "سُورَةُ الطَّارِقِ", ayahs: 17, page: 591 },
{ num: 87, name: "سُورَةُ الأَعۡلَىٰ", ayahs: 19, page: 591 },
{ num: 88, name: "سُورَةُ الغَاشِيَةِ", ayahs: 26, page: 592 },
{ num: 89, name: "سُورَةُ الفَجۡرِ", ayahs: 30, page: 593 },
{ num: 90, name: "سُورَةُ البَلَدِ", ayahs: 20, page: 594 },
{ num: 91, name: "سُورَةُ الشَّمۡسِ", ayahs: 15, page: 595 },
{ num: 92, name: "سُورَةُ اللَّيۡلِ", ayahs: 21, page: 595 },
{ num: 93, name: "سُورَةُ الضُّحَىٰ", ayahs: 11, page: 596 },
{ num: 94, name: "سُورَةُ الشَّرۡحِ", ayahs: 8, page: 596 },
{ num: 95, name: "سُورَةُ التِّينِ", ayahs: 8, page: 597 },
{ num: 96, name: "سُورَةُ العَلَقِ", ayahs: 19, page: 597 },
{ num: 97, name: "سُورَةُ القَدۡرِ", ayahs: 5, page: 598 },
{ num: 98, name: "سُورَةُ البَيِّنَةِ", ayahs: 8, page: 598 },
{ num: 99, name: "سُورَةُ الزَّلۡزَلَةِ", ayahs: 8, page: 599 },
{ num: 100, name: "سُورَةُ العَادِيَاتِ", ayahs: 11, page: 599 },
{ num: 101, name: "سُورَةُ القَارِعَةِ", ayahs: 11, page: 600 },
{ num: 102, name: "سُورَةُ التَّكَاثُرِ", ayahs: 8, page: 600 },
{ num: 103, name: "سُورَةُ العَصۡرِ", ayahs: 3, page: 601 },
{ num: 104, name: "سُورَةُ الهُمَزَةِ", ayahs: 9, page: 601 },
{ num: 105, name: "سُورَةُ الفِيلِ", ayahs: 5, page: 601 },
{ num: 106, name: "سُورَةُ قُرَيۡشٍ", ayahs: 4, page: 602 },
{ num: 107, name: "سُورَةُ المَاعُونِ", ayahs: 7, page: 602 },
{ num: 108, name: "سُورَةُ الكَوۡثَرِ", ayahs: 3, page: 602 },
{ num: 109, name: "سُورَةُ الكَافِرُونَ", ayahs: 6, page: 603 },
{ num: 110, name: "سُورَةُ النَّصۡرِ", ayahs: 3, page: 603 },
{ num: 111, name: "سُورَةُ المَسَدِ", ayahs: 5, page: 603 },
{ num: 112, name: "سُورَةُ الإِخۡلَاصِ", ayahs: 4, page: 604 },
{ num: 113, name: "سُورَةُ الفَلَقِ", ayahs: 5, page: 604 },
{ num: 114, name: "سُورَةُ النَّاسِ", ayahs: 6, page: 604 }
);
const juzPages = new Array(1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 201, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582);
const juzArabicNames = [ 'الْأَوَّلُ',
  'الثَّانِي',
  'الثَّالِثُ',
  'الرَّابِعُ',
  'الْخَامِسُ',
  'السَّادِسُ',
  'السَّابِعُ',
  'الثَّامِنُ',
  'التَّاسِعُ',
  'الْعَاشِرُ',
  'الْحَادِيَ عَشَرَ',
  'الثَّانِيَ عَشَرَ',
  'الثَّالِثَ عَشَرَ',
  'الرَّابِعَ عَشَرَ',
  'الْخَامِسَ عَشَرَ',
  'السَّادِسَ عَشَرَ',
  'السَّابِعَ عَشَرَ',
  'الثَّامِنَ عَشَرَ',
  'التَّاسِعَ عَشَرَ',
  'الْعِشْرُونَ',
  'الْحَادِي وَالْعِشْرُونَ',
  'الثَّانِي وَالْعِشْرُونَ',
  'الثَّالِثُ وَالْعِشْرُونَ',
  'الرَّابِعُ وَالْعِشْرُونَ',
  'الْخَامِسُ وَالْعِشْرُونَ',
  'السَّادِسُ وَالْعِشْرُونَ',
  'السَّابِعُ وَالْعِشْرُونَ',
  'الثَّامِنُ وَالْعِشْرُونَ',
  'التَّاسِعُ وَالْعِشْرُونَ',
  'الثَّلَاثُونَ'
];

const hizbPages = [
    1, 11, 22, 32, 42, 51, 62, 72, 82, 92,
    102, 111, 121, 132, 142, 151, 162, 173, 182, 192,
    201, 212, 222, 231, 242, 252, 262, 272, 282, 292,
    302, 312, 322, 332, 342, 352, 362, 371, 382, 392,
    402, 413, 422, 431, 442, 451, 462, 472, 482, 491,
    502, 513, 522, 531, 542, 553, 562, 572, 582, 591
];


function getJuzNameByPage(pageNum) {
    let juzIdx = 0;
    for (let i = juzPages.length - 1; i >= 0; i--) {
        if (pageNum >= juzPages[i]) {
            juzIdx = i;
            break;
        }
    }
    return 'الجُزْءُ ' + (juzArabicNames[juzIdx] || toEasternDigits(juzIdx + 1));
}

const colorLegend = new Array(
{ code: 'c1', name: '🔴 كلمة فرشية', hex: '#FF0000' },
{ code: 'c2', name: '🟤 عد الايات', hex: '#C65911' },
{ code: 'c3', name: '🌸 الإدغام الكبير', hex: '#FF00FF' },
{ code: 'c4', name: '🟠 الإمالة أو التقليل', hex: '#FFC000' },
{ code: 'c5', name: '🔵 البسملة بين السورتين', hex: '#5B9BD5' },
{ code: 'c6', name: '⚫ بداية الأحزاب والوقف', hex: '#002060' },
{ code: 'c7', name: '🔵 الهمز المفرد أو المزدوج', hex: '#00B0F0' },
{ code: 'c8', name: '🟢 تغليظ اللام', hex: '#00FF00' },
{ code: 'c9', name: '🔵 النقل أو السكت', hex: '#0000FF' },
{ code: 'c10', name: '🔵 مد البدل لورش', hex: '#00FFFF' },
{ code: 'c11', name: '🟠 ترقيق الراء', hex: '#ED7D31' },
{ code: 'c12', name: '🌸 صلة ميم الجمع', hex: '#FF0066' },
{ code: 'c13', name: '🟣 مد اللين المهموز', hex: '#CC00CC' },
{ code: 'c14', name: '🔴 إسكان ياء الإضافة', hex: '#C00000' },
{ code: 'c15', name: '🔵 الإدغام الصغير', hex: '#0070C0' },
{ code: 'c16', name: '🟢 تحريك الساكن', hex: '#00B050' },
{ code: 'c17', name: '🟣 انفرادة', hex: '#7030A0' },
{ code: 'c18', name: '🟢 هاء الكناية', hex: '#548235' },
{ code: 'c19', name: '🌸 الوقف على الهمز', hex: '#CC0099' },
{ code: 'c20', name: '🟢 الإشمام أو الاختلاس', hex: '#92D050' },
{ code: 'c21', name: '🟤 الوقف على أواخر الكلم', hex: '#970573' },
{ code: 'c22', name: '⚫ العطف', hex: '#636261' },
{ code: 'c23', name: '🟣 التكبير', hex: '#893BC3' },
{ code: 'c24', name: '🔴 الياءات الزوائد', hex: '#A50021' },
{ code: 'c25', name: '🔵 الهمز المزدوج', hex: '#0099FF' },
{ code: 'c26', name: '🟡 حكم اخر', hex: '#FFFF00' }
);
// ==================== 2. دوال المساعدة وتحميل البيانات ====================
function toEasternDigits(num) {
const digits = new Array('٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩');
return String(num).split('').map(d => digits.at(parseInt(d)) || d).join('');
}
function showToast(msg, ms = 2000) {
document.querySelectorAll('.v2-toast').forEach(t => t.remove());
const el = document.createElement('div');
el.className = 'v2-toast';
el.textContent = msg;
el.style.cssText = 'position:fixed; bottom:85px; left:50%; transform:translateX(-50%); background:#06202B; color:#FDEB9E; padding:9px 20px; border-radius:25px; z-index:999; font-size:0.9rem; box-shadow:0 4px 15px rgba(0,0,0,0.3);';
document.body.appendChild(el);
setTimeout(() => el.remove(), ms);
}
function parseMushafText(text) {
    let rawArray = new Array();
    try {
        const start = text.indexOf('[');
        const end = text.lastIndexOf(']') + 1;
        if (start !== -1 && end > start) {
            rawArray = new Function('const q = ""; return ' + text.substring(start, end))();
        }
    } catch (e) {
        console.error('خطأ في قراءة مصفوفة المصحف:', e);
    }

    const pagesMap = new Map();
    rawArray.forEach(item => {
        const p = parseInt(item.page);
        if (!pagesMap.has(p)) pagesMap.set(p, new Array());
        pagesMap.get(p).push({
            sura: parseInt(item.sura),
            name: (item.name || '').trim(),
            ayah: parseInt(item.ayah),
            text: item.text || '',
            page: p
        });
    });

    const pagesArr = new Array();
    for (let p = 1; p <= TOTAL_PAGES; p++) {
        pagesArr.push(pagesMap.get(p) || new Array());
    }
    return pagesArr;
}

async function fetchMushafPages(fileName) {
if (mushafCache.has(fileName)) return mushafCache.get(fileName);
const res = await fetch('../Data/' + fileName);
const text = await res.text();
const pages = parseMushafText(text);
mushafCache.set(fileName, pages);
return pages;
}
        async function loadMushaf(fileName, rawiName) {
        const contentBox = document.getElementById('pageContent');
        if (contentBox && !state.compareMode) {
            contentBox.innerHTML = '⏳ جاري تحميل الرواية...';
        }
        try {
            const pages = await fetchMushafPages(fileName);
            state.currentFile = fileName;
            if (rawiName) state.currentRawiName = rawiName;
            state.pages = pages;
            localStorage.setItem('v2_file', fileName);
            if (rawiName) localStorage.setItem('v2_rawi', rawiName);

            await loadAltQiraat(fileName);
            renderCurrentView();
        } catch (err) {
            console.error(err);
            if (contentBox) {
                contentBox.innerHTML = '⚠️ تعذر تحميل ملف الرواية. تأكد من تشغيل المشروع عبر خادم محلي (Live Server).';
            }
        }
    }



async function loadAuxData() {
// تحميل الرموز والمواضع
try {
const sRes = await fetch('../Data/symbols.json');
if (sRes.ok) state.symbols = await sRes.json();
} catch (e) {}
try {
const pRes = await fetch('../Data/positions.json');
if (pRes.ok) state.positions = await pRes.json();
} catch (e) {}
// تحميل التفسير
try {
const tRes = await fetch('../Data/tafsir.js');
if (tRes.ok) {
const raw = await tRes.text();
const start = raw.indexOf('[');
const end = raw.lastIndexOf(']') + 1;
if (start !== -1 && end > start) {
const arr = new Function('return ' + raw.substring(start, end))();
arr.forEach(item => {
if (item.id && item.tafsir) state.tafsir[item.id] = item.tafsir;
});
}
}
} catch (e) {}
}
    async function loadAltQiraat(fileName) {
        let rawiKey = fileName.replace('mushaf_', '').replace('.js', '');
        if (rawiKey === 'khallad1' || rawiKey === 'khallad2') rawiKey = 'khallad';
        if (rawiKey === 'khalaf1' || rawiKey === 'khalaf2') rawiKey = 'khalaf';

        state.altQiraat = {};
        try {
            const res = await fetch('../Data/qiraat/' + rawiKey + '.json');
            if (!res.ok) return;
            const raw = await res.json();
            const mapped = {};
            Object.keys(raw).forEach(k => {
                const item = raw[k];
                if (item && item.page !== undefined && item.ayah !== undefined) {
                    const p = parseInt(item.page);
                    const a = parseInt(item.ayah);
                    if (!mapped[p]) mapped[p] = {};
                    if (!mapped[p][a]) mapped[p][a] = [];
                    if (Array.isArray(item.alternatives)) {
                        item.alternatives.forEach(alt => {
                            if (alt && alt.trim()) mapped[p][a].push({ sura: item.sura, alt: alt });
                        });
                    }
                }
            });
            state.altQiraat = mapped;
        } catch (e) {}
    }


// ==================== 3. بناء النص وعرض الصفحة ====================
function buildPageHTML(ayahs) {
    if (!ayahs || ayahs.length === 0) {
        return '<div style="text-align:center; padding:40px; opacity:0.7;">الايات الكريمة في طور الإعداد لهذا المصحف.</div>';
    }

    const container = document.createElement('div');
    container.className = 'quran-text';
    let shownSurah = null;

    ayahs.forEach(ayah => {
        const isSurahHeader = ayah.text.includes('سُورَةُ') && ayah.ayah === 0;
        const isBismillah = (ayah.ayah === 0 && !isSurahHeader) || (ayah.text.includes('بسم') && ayah.text.includes('الله'));

                  if (isSurahHeader) {
            if (shownSurah !== ayah.sura) {
                const sInfo = fullSurahNames.find(s => s.num === ayah.sura);
                const surahNum = sInfo ? sInfo.num : ayah.sura;
                const ayahsCount = sInfo ? sInfo.ayahs : '';

                const headerDiv = document.createElement('div');
                headerDiv.className = 'surah-marker';
                headerDiv.innerHTML =
                    '<span class="surah-badge-right" title="رقم السورة">' + surahNum + '</span>' +
                    '<span class="surah-name">' + ayah.text + '</span>' +
                    '<span class="surah-badge-left" title="عدد الايات">' + ayahsCount + '</span>';
                container.appendChild(headerDiv);
                shownSurah = ayah.sura;
            }
            return;
        }



        if (isBismillah) {
            const bismillahDiv = document.createElement('div');
            bismillahDiv.className = 'bismillah-line';
            bismillahDiv.innerHTML = ayah.text;
            container.appendChild(bismillahDiv);
            return;
        }

        const wrapper = document.createElement('span');
        wrapper.className = 'ayah-wrapper';
        wrapper.dataset.sura = ayah.sura;
        wrapper.dataset.ayah = ayah.ayah;

        const textSpan = document.createElement('span');
        textSpan.className = 'ayah-text';
        textSpan.innerHTML = ayah.text;

        const numSpan = document.createElement('span');
        numSpan.className = 'ayah-number';
        numSpan.textContent = ' ' + toEasternDigits(ayah.ayah) + ' ';

        wrapper.appendChild(textSpan);
        wrapper.appendChild(numSpan);
        container.appendChild(wrapper);
    });

    return container.outerHTML;
}

    function fitPageToScreen() {
        if (state.compareMode || state.freeFontMode) return;
        const sheet = document.getElementById('pageContent');
        const quranBox = sheet ? sheet.querySelector('.quran-text') : null;
        if (!sheet || !quranBox) return;

        const isOrnate = sheet.classList.contains('frame-fatiha') || sheet.classList.contains('frame-baqara');
        // في الصفحتين 1 و 2 نقيس الارتفاع المتاح داخل الدائرة (حوالي 46% من ارتفاع الإطار)
        const maxHeight = isOrnate ? (sheet.clientHeight * 0.46) : (sheet.clientHeight - 20);

        let fontSize = isOrnate ? 22 : Math.min((sheet.clientWidth - 24) / 15.5, 28);
        quranBox.style.fontSize = fontSize + 'px';

        // التصغير فقط إذا تجاوز النص الارتفاع المتاح أو خرج فعلياً عن عرض صندوق النص
        while ((quranBox.scrollHeight > maxHeight || quranBox.scrollWidth > quranBox.clientWidth + 2) && fontSize > 14) {
            fontSize -= 0.4;
            quranBox.style.fontSize = fontSize + 'px';
        }
    }


        function isSecondRawi(fileName) {
        for (const key in qiraatData) {
            const rawis = qiraatData[key].rawis || [];
            const idx = rawis.findIndex(r => r.file === fileName);
            if (idx !== -1) {
                // في قراءتنا: قالون (0..3) هو الراوي الأول، وورش (4..7) هو الراوي الثاني
                if (key === 'nafi') return idx >= 4;
                // في قراءة حمزة: خلف (0..1) هو الراوي الأول، وخلاد (2) هو الراوي الثاني
                if (key === 'hamza') return idx >= 2;
                // باقي القراء: الفهرس 0 هو الراوي الأول، والفهرس 1 هو الراوي الثاني
                return idx >= 1;
            }
        }
        return false;
    }


        function renderCurrentView() {
        const contentBox = document.getElementById('pageContent');
        if (!contentBox) return;

        contentBox.classList.remove('frame-fatiha', 'frame-baqara', 'cover-mode', 'rawi-second');

       // 1. الصفحة 0: عرض غلاف الرواية بصورتين فقط (أصفر / أزرق) مع طباعة النص في الوسط
        if (state.currentPage === 0 && !state.compareMode) {
            contentBox.classList.add('cover-mode');

            // استخراج اسم الإمام من qiraatData بناءً على الملف الحالي
            let imamName = '';
            for (const key in qiraatData) {
                if ((qiraatData[key].rawis || []).some(r => r.file === state.currentFile)) {
                    imamName = qiraatData[key].name;
                    break;
                }
            }

            // تحديد طريق القراءة (طيبة النشر للأصبهاني، والشاطبية أو الدرة لباقي الروايات)
            let tariqName = 'من طريق الشاطبية';
            if (state.currentFile === 'mushaf_asbahani.js') {
                tariqName = 'من طريق طيبة النشر';
            } else if (['mushaf_ibnWardan.js', 'mushaf_ibnJammaz.js', 'mushaf_ruways.js', 'mushaf_ruh.js', 'mushaf_ishaq.js', 'mushaf_idris.js'].includes(state.currentFile)) {
                tariqName = 'من طريق الدرة المضية';
            }

            // اختيار الغلاف الأزرق للراوي الثاني والأصفر للراوي الأول
            const coverImg = isSecondRawi(state.currentFile) ? 'covers/cover_blue.jpg' : 'covers/cover_yellow.jpg';

            contentBox.innerHTML =
                '<div class="mushaf-cover-wrap" onclick="event.stopPropagation(); App.goToPage(1);">' +
                    '<img id="activeMushafCover" src="' + coverImg + '" alt="' + state.currentRawiName + '">' +
                    '<div class="cover-circle-text">' +
                        '<div class="cover-rawi">' + state.currentRawiName.replace(/\s*\(([^)]+)\)/, '<span class="cover-rawi-sub">($1)</span>') + '</div>' +
                        (imamName ? '<div class="cover-imam">عن ' + imamName.replace('أبو ', 'أبي ') + '</div>' : '') +
                        '<div class="cover-tariq">' + tariqName + '</div>' +
                    '</div>' +
                    '<span class="cover-open-badge">افتح المصحف ◀</span>' +
                '</div>';

            document.getElementById('surahDisplay').textContent = 'غلاف المصحف';
            document.getElementById('juzDisplay').textContent = 'صفحة ٠';
            document.getElementById('pageInput').value = 0;
            document.getElementById('rawiBadge').textContent = state.currentRawiName;
            return;
        }

        // 2. تفعيل الإطار الزخرفي في الصفحة 1 (الفاتحة) والصفحة 2 (البقرة) وتمييز الراوي الثاني
        if (!state.compareMode) {
            if (isSecondRawi(state.currentFile)) {
                contentBox.classList.add('rawi-second');
            }
            if (!state.freeFontMode) {
                if (state.currentPage === 1) contentBox.classList.add('frame-fatiha');
                else if (state.currentPage === 2) contentBox.classList.add('frame-baqara');
            }
        }

        // 3. عرض وضع المقارنة (مع إطار كل راوٍ) أو صفحة المصحف العادية
        if (state.compareMode) {
            const p1 = state.compareSide1.pages ? buildPageHTML(state.compareSide1.pages.at(state.currentPage - 1)) : 'جاري التحميل...';
            const p2 = state.compareSide2.pages ? buildPageHTML(state.compareSide2.pages.at(state.currentPage - 1)) : 'جاري التحميل...';

            const stack = document.createElement('div');
            stack.className = 'compare-stack';

            const card1 = document.createElement('div');
            card1.className = 'compare-card';
            if (state.compareSide1.file && isSecondRawi(state.compareSide1.file)) {
                card1.classList.add('rawi-second');
            }
            card1.innerHTML = '<div class="compare-card-head"><span>' + state.compareSide1.name + '</span><button class="rawi-badge" onclick="App.pickCompareRawi(1)">تغيير</button></div>' + p1;

            const card2 = document.createElement('div');
            card2.className = 'compare-card';
            if (state.compareSide2.file && isSecondRawi(state.compareSide2.file)) {
                card2.classList.add('rawi-second');
            }
            card2.innerHTML = '<div class="compare-card-head"><span>' + state.compareSide2.name + '</span><button class="rawi-badge" onclick="App.pickCompareRawi(2)">تغيير</button></div>' + p2;

                        stack.appendChild(card1);
            stack.appendChild(card2);
            contentBox.innerHTML = '';
            contentBox.appendChild(stack);

            // مزامنة التمرير (الصعود والنزول) تلقائياً بين المصحفين المتوازيين
            let isSyncing = false;
            const syncScroll = (source, target) => {
                if (isSyncing) return;
                isSyncing = true;
                const maxSource = source.scrollHeight - source.clientHeight;
                const maxTarget = target.scrollHeight - target.clientHeight;
                if (maxSource > 0 && maxTarget > 0) {
                    const ratio = source.scrollTop / maxSource;
                    target.scrollTop = ratio * maxTarget;
                } else {
                    target.scrollTop = source.scrollTop;
                }
                requestAnimationFrame(() => { isSyncing = false; });
            };

            card1.addEventListener('scroll', () => syncScroll(card1, card2), { passive: true });
            card2.addEventListener('scroll', () => syncScroll(card2, card1), { passive: true });


        } else {
            const ayahs = state.pages.at(state.currentPage - 1) || [];
            contentBox.innerHTML = buildPageHTML(ayahs);
        }

        // 4. تحديث بيانات الشريط العلوي والسفلي
        const currentAyahs = state.pages.at(state.currentPage - 1) || [];
        const headersInPage = currentAyahs.filter(a => a.ayah === 0 && a.text && a.text.includes('سُورَةُ'));

        if (headersInPage.length > 0) {
            const names = [...new Set(headersInPage.map(h => h.text.trim()))].map((rawName, idx) => {
                return idx === 0 ? rawName : rawName.replace(/^سُورَةُ\s+|^سورة\s+/, '');
            });
            document.getElementById('surahDisplay').textContent = names.join(' • ');
        } else {
            const firstAyah = currentAyahs.find(a => a.ayah !== 0);
            if (firstAyah) {
                const sInfo = fullSurahNames.find(s => s.num === firstAyah.sura);
                document.getElementById('surahDisplay').textContent = sInfo ? sInfo.name : (firstAyah.name || '');
            }
        }


        document.getElementById('juzDisplay').textContent = getJuzNameByPage(state.currentPage);
        document.getElementById('pageInput').value = state.currentPage;
        document.getElementById('rawiBadge').textContent = state.currentRawiName;

        updateAltStudyPane();
        renderTafsirPane();
        filterPageSymbols();
        bindTextInteractions();
        document.getElementById('readerArea').scrollTop = 0;

        if (!state.compareMode && !state.freeFontMode) {
            requestAnimationFrame(fitPageToScreen);
        }
    }




    function goToPage(pageNum) {
        let p = parseInt(pageNum);
        if (isNaN(p)) p = 1;
        if (p < 0) p = 0;
        if (p > 604) p = 604;
        state.currentPage = p;
        localStorage.setItem('v2_page', p);
        renderCurrentView();
    }


// ==================== 4. التفاعل مع الحروف الملونة والايات ====================
      function resolveColorMeaning(spanEl) {
        const clsMatch = spanEl.className.match(/\bc\d+\b/);
        const colorCode = clsMatch ? clsMatch[0] : '';
        const rawText = spanEl.textContent || '';
        const trimmedText = rawText.trim();
        const ayahEl = spanEl.closest('.ayah-wrapper');
        const posKey = ayahEl ? (ayahEl.dataset.sura + ':' + ayahEl.dataset.ayah) : '';
        const currentMushaf = state.currentFile.replace('mushaf_', '').replace('.js', '');

        if (state.symbols && typeof state.symbols === 'object') {
            // تجهيز قائمة الرموز التي تطابق لون الحكم (class) والمصحف الحالي فقط
            const candidates = [];
            for (const key of Object.keys(state.symbols)) {
                const entry = state.symbols[key];
                if (!entry || !entry.symbol) continue;

                // 1. يجب أن يطابق اللون (class) بدقة
                if (entry.class && entry.class !== colorCode) continue;

                // 2. إذا كان الرمز مقيداً بمصحف معين، يجب أن يطابق المصحف الحالي
                if (entry.mushaf && entry.mushaf !== currentMushaf) continue;

                candidates.push({ key, entry });
            }

            // ترتيب المرشحين بحيث تكون الأولوية للمخصص للمصحف الحالي، ثم الأطول نصاً فالأقصر
            candidates.sort((a, b) => {
                const aMushaf = a.entry.mushaf ? 1 : 0;
                const bMushaf = b.entry.mushaf ? 1 : 0;
                if (bMushaf !== aMushaf) return bMushaf - aMushaf;
                return b.entry.symbol.trim().length - a.entry.symbol.trim().length;
            });

            // المرحلة 1: البحث عن تطابق تام 100% (النص يطابق الرمز بالكامل)
            for (const { key, entry } of candidates) {
                const sym = entry.symbol;
                if (rawText === sym || trimmedText === sym.trim()) {
                    if (state.positions && state.positions[key] && posKey && state.positions[key][posKey]) {
                        const posInfo = state.positions[key][posKey];
                        if (posInfo.visible === false) continue;
                        if (posInfo.meaning) return posInfo.meaning;
                    }
                    if (entry.meaning) return entry.meaning;
                }
            }

            // المرحلة 2: إذا كان العنصر يحتوي على كلمة كاملة وبداخلها رمز، ابحث عن أطول رمز متضمن داخلها
            for (const { key, entry } of candidates) {
                const sym = entry.symbol;
                const cleanSym = sym.trim();
                if (!cleanSym) continue;
                if (rawText.includes(sym) || trimmedText.includes(cleanSym)) {
                    if (state.positions && state.positions[key] && posKey && state.positions[key][posKey]) {
                        const posInfo = state.positions[key][posKey];
                        if (posInfo.visible === false) continue;
                        if (posInfo.meaning) return posInfo.meaning;
                    }
                    if (entry.meaning) return entry.meaning;
                }
            }
        }

        // الرجوع لدليل الألوان العام إذا لم يطابق أي رمز
        const found = colorLegend.find(c => c.code === colorCode);
        return found ? found.name : '';
    }

    function filterPageSymbols() {
        const contentBox = document.getElementById('pageContent');
        if (!contentBox) return;

        const currentMushaf = state.currentFile.replace('mushaf_', '').replace('.js', '');

        contentBox.querySelectorAll('[class*="c"]').forEach(span => {
            const clsMatch = span.className.match(/\bc\d+\b/);
            const colorCode = clsMatch ? clsMatch[0] : '';
            const rawText = span.textContent || '';
            const trimmedText = rawText.trim();
            const ayahEl = span.closest('.ayah-wrapper');
            const posKey = ayahEl ? (ayahEl.dataset.sura + ':' + ayahEl.dataset.ayah) : '';

            if (!state.symbols || typeof state.symbols !== 'object') return;

            let matchingEntries = [];
            for (const key of Object.keys(state.symbols)) {
                const entry = state.symbols[key];
                if (!entry || !entry.symbol) continue;
                const sym = entry.symbol;
                const matchesText = rawText === sym || trimmedText === sym.trim() || rawText.includes(sym);
                const matchesClass = !entry.class || entry.class === colorCode;
                if (matchesText && matchesClass) {
                    matchingEntries.push({ key, entry });
                }
            }

            if (matchingEntries.length === 0) return;

            // التحقق هل كل الإدخالات المطابقة لهذا الرمز مقيدة بـ mushaf معين (مثل ۝ أو ﴢ)
            const hasMushafRestriction = matchingEntries.some(item => item.entry.mushaf);
            const hasGenericEntry = matchingEntries.some(item => !item.entry.mushaf);
            const matchedForCurrent = matchingEntries.find(item => item.entry.mushaf === currentMushaf);

            if (hasMushafRestriction && !hasGenericEntry && !matchedForCurrent) {
                // هذا الرمز مخصص لمصاحف أخرى فقط وليس للمصحف الحالي
                span.style.display = 'none';
                return;
            }

            // فحص إضافي لـ positions.json للمدخل المطابق
            const activeItem = matchedForCurrent || matchingEntries[0];
            if (activeItem && state.positions && state.positions[activeItem.key] && posKey && state.positions[activeItem.key][posKey]) {
                const posInfo = state.positions[activeItem.key][posKey];
                if (posInfo.visible === false) {
                    span.style.display = 'none';
                }
            }
        });
    }


function hideSymbolTooltip() {
    document.querySelectorAll('.symbol-tooltip').forEach(el => el.remove());
}

function showSymbolTooltip(title, targetEl) {
    hideSymbolTooltip();
    clearTimeout(window._tooltipTimer);

    const tip = document.createElement('div');
    tip.className = 'symbol-tooltip';
    tip.textContent = title;
    document.body.appendChild(tip);

    const rect = targetEl.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();

    // تحديد الموقع الأفقي ليكون فوق الرمز دون الخروج من الشاشة
    let left = rect.left + (rect.width / 2) - (tipRect.width / 2);
    left = Math.max(12, Math.min(left, window.innerWidth - tipRect.width - 12));

    // وضعه فوق الرمز، أو أسفله إذا كان قريباً من أعلى الشاشة
    let top = rect.top - tipRect.height - 8;
    if (top < 62) {
        top = rect.bottom + 8;
    }

    tip.style.left = left + 'px';
    tip.style.top = top + 'px';

    window._tooltipTimer = setTimeout(hideSymbolTooltip, 3500);
}

function enableTafsirSelectionMode() {
    state.tafsirMode = true;
    closeSheets();
    document.querySelectorAll('.tafsir-mode-bar').forEach(b => b.remove());

    const bar = document.createElement('div');
    bar.className = 'tafsir-mode-bar';
    bar.innerHTML = '<span>📖 وضع التفسير: اضغط على أي اية لعرض تفسيرها</span>' +
        '<button onclick="App.disableTafsirMode()" style="background:rgba(0,0,0,0.2); color:inherit; border:none; border-radius:50%; width:24px; height:24px; cursor:pointer;">✕</button>';
    document.body.appendChild(bar);
}

function disableTafsirMode() {
    state.tafsirMode = false;
    document.querySelectorAll('.tafsir-mode-bar').forEach(b => b.remove());
    document.querySelectorAll('.ayah-wrapper').forEach(a => a.classList.remove('active-ayah'));
}

function renderTafsirPane(selectedSura, selectedAyah) {
    const pane = document.getElementById('paneTafsir');
    if (!pane) return;
    pane.innerHTML = '';

    // زر لاختيار اية مباشرة من صفحة المصحف
    const pickBtn = document.createElement('button');
    pickBtn.className = 'tool-btn';
    pickBtn.style.cssText = 'width:100%; margin-bottom:12px; background:var(--accent-primary); color:#fff; font-weight:bold;';
    pickBtn.textContent = '👆 اضغط لاختيار اية من صفحة المصحف';
    pickBtn.onclick = enableTafsirSelectionMode;
    pane.appendChild(pickBtn);

    // إذا تم اختيار اية محددة، اعرض تفسيرها في الأعلى
    if (selectedSura && selectedAyah) {
        const tafsirText = state.tafsir[selectedSura + ':' + selectedAyah] || 'لا يوجد تفسير مسجل لهذه الاية.';
        const surahObj = fullSurahNames.find(s => s.num === selectedSura);
        const surahTitle = surahObj ? surahObj.name : ('سورة ' + selectedSura);

        const box = document.createElement('div');
        box.style.cssText = 'background:var(--bg-card); padding:14px; border-radius:16px; line-height:1.95; margin-bottom:12px; border:1px solid var(--accent-primary);';

        const head = document.createElement('div');
        head.style.cssText = 'color:var(--accent-primary); font-weight:bold; margin-bottom:8px;';
        head.textContent = '📖 ' + surahTitle + ' — الاية ' + toEasternDigits(selectedAyah);

        const body = document.createElement('div');
        body.style.cssText = 'font-size:1.1rem; text-align:justify;';
        body.textContent = tafsirText;

        box.appendChild(head);
        box.appendChild(body);
        pane.appendChild(box);
    }

    // عرض قائمة ايات الصفحة الحالية لاختيار أي اية منها مباشرة
    const currentAyahs = (state.pages.at(state.currentPage - 1) || new Array()).filter(a => a.ayah !== 0);
    currentAyahs.forEach(a => {
        const card = document.createElement('div');
        card.className = 'list-card';
        card.innerHTML = '<span>📖 ' + a.name + ' — الاية ' + toEasternDigits(a.ayah) + '</span><span style="opacity:0.6;">◀</span>';
        card.onclick = () => renderTafsirPane(a.sura, a.ayah);
        pane.appendChild(card);
    });
}

    

function bindTextInteractions() {
    const contentBox = document.getElementById('pageContent');
    if (!contentBox) return;

    // 1. الضغط على الرموز الملونة: يعرض البطاقة بجانب الرمز فقط
    contentBox.querySelectorAll('[class*="c"]').forEach(span => {
        span.onclick = function (e) {
            e.stopPropagation();
            const meaning = resolveColorMeaning(this);
            if (meaning) showSymbolTooltip(meaning, this);
        };
    });

    // 2. الضغط على الاية: لا يعمل إلا إذا كان "وضع التفسير" مفعلاً
           // 2. الضغط على الاية: لا يعمل إلا إذا كان "وضع التفسير" مفعلاً
        contentBox.querySelectorAll('.ayah-wrapper').forEach(ayahEl => {
            ayahEl.onclick = function (e) {
                if (!state.tafsirMode) return;
                e.stopPropagation();
                contentBox.querySelectorAll('.ayah-wrapper').forEach(a => a.classList.remove('active-ayah'));
                this.classList.add('active-ayah');
                const sura = parseInt(this.dataset.sura);
                const ayah = parseInt(this.dataset.ayah);
                disableTafsirMode();
                renderTafsirPane(sura, ayah);
                openSheet('sheetStudy');
                activateTab('sheetStudy', 'paneTafsir');
            };
        });

}


    function updateAltStudyPane() {
        const pane = document.getElementById('paneAlt');
        const studyBtn = document.querySelector('.nav-item[onclick*="sheetStudy"]');
        const pageAlts = state.altQiraat[state.currentPage];

        let hasAnyAlt = false;
        let html = '';

        if (pageAlts) {
            Object.keys(pageAlts).forEach(ayahNum => {
                pageAlts[ayahNum].forEach(item => {
                    hasAnyAlt = true;
                    const suraAttr = item.sura ? ('data-sura="' + item.sura + '"') : '';
                    html += '<div class="list-card alt-qiraat-card" ' + suraAttr + ' data-ayah="' + ayahNum + '" style="flex-direction:column; align-items:flex-start; gap:4px; cursor:pointer;">' +
                        '<div style="display:flex; justify-content:space-between; width:100%; align-items:center;">' +
                            '<span style="font-size:0.8rem; color:var(--accent-primary); font-weight:bold;">الاية ' + toEasternDigits(ayahNum) + '</span>' +
                            '<span style="font-size:0.75rem; opacity:0.65;">👆 اضغط لتحديد الاية</span>' +
                        '</div>' +
                        '<span style="font-size:1.15rem;">' + item.alt + '</span>' +
                        '</div>';
                });
            });
        }


        // إشعال وإطفاء المصباح في الشريط السفلي إذا وجدت أوجه بديلة في الصفحة
        if (studyBtn) {
            studyBtn.classList.remove('has-alt');
            if (hasAnyAlt) {
                void studyBtn.offsetWidth; // إعادة تشغيل الحركة في كل صفحة جديدة
                studyBtn.classList.add('has-alt');
            }
        }

        if (pane) {
            pane.innerHTML = hasAnyAlt ? html : '<p style="text-align:center; opacity:0.7;">لا توجد أوجه واجبة مسجلة في هذه الصفحة.</p>';

            pane.querySelectorAll('.alt-qiraat-card').forEach(card => {
                card.onclick = function () {
                    const sura = this.dataset.sura;
                    const ayah = this.dataset.ayah;
                    closeSheets();

                    document.querySelectorAll('.ayah-wrapper.search-highlight').forEach(el => {
                        el.classList.remove('search-highlight');
                    });

                    const selector = sura
                        ? '.ayah-wrapper[data-sura="' + sura + '"][data-ayah="' + ayah + '"]'
                        : '.ayah-wrapper[data-ayah="' + ayah + '"]';

                    const targetAyah = document.querySelector(selector);
                    if (targetAyah) {
                        targetAyah.classList.add('search-highlight');
                        targetAyah.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        setTimeout(() => targetAyah.classList.remove('search-highlight'), 4500);
                    }
                };
            });
        }
    }




// ==================== 5. القوائم والنوافذ السفلية ====================
function buildStaticLists() {
    // 1. قائمة القراء والروايات (بدون رموز تعبيرية)
    const readersBox = document.getElementById('readersContainer');
    if (readersBox) {
        readersBox.innerHTML = '';
        for (let key in qiraatData) {
            const reader = qiraatData[key];
            const groupTitle = document.createElement('div');
            groupTitle.style.cssText = 'font-size:0.88rem; color:var(--accent-primary); margin:12px 0 6px; font-weight:bold;';
            groupTitle.textContent = reader.name;
            readersBox.appendChild(groupTitle);

            reader.rawis.forEach(rawi => {
                const card = document.createElement('div');
                card.className = 'list-card rawi-option';
                card.dataset.file = rawi.file;
                card.dataset.name = rawi.name;

                const nameSpan = document.createElement('span');
                nameSpan.textContent = rawi.name;

                const arrowSpan = document.createElement('span');
                arrowSpan.style.opacity = '0.5';
                arrowSpan.textContent = '◀';

                card.appendChild(nameSpan);
                card.appendChild(arrowSpan);

                card.onclick = async function () {
                    const file = this.dataset.file;
                    const name = this.dataset.name;
                    if (state.compareStep === 1 || state.compareStep === 2) {
                        const pages = await fetchMushafPages(file);
                        if (state.compareStep === 1) state.compareSide1 = { file: file, name: name, pages: pages };
                        else state.compareSide2 = { file: file, name: name, pages: pages };
                        state.compareStep = 0;
                        closeSheets();
                        renderCurrentView();
                        return;
                    }
                    closeSheets();
                    loadMushaf(file, name);
                };

                readersBox.appendChild(card);
            });
        }
    }

    // 2. قائمة السور
    const surahBox = document.getElementById('paneSurahs');
    if (surahBox) {
        surahBox.innerHTML = '';
        fullSurahNames.forEach(s => {
const card = document.createElement('div');
card.className = 'list-card';
const left = document.createElement('span');
left.innerHTML = '' + s.num + '. ' + s.name;
const right = document.createElement('span');
right.style.cssText = 'opacity:0.7; font-size:0.8rem;';
right.textContent = s.ayahs + ' اية • ص ' + s.page;
card.appendChild(left);
card.appendChild(right);
card.onclick = function () {
goToPage(s.page);
closeSheets();
};
surahBox.appendChild(card);
});
}
// 3. قائمة الأجزاء
const juzBox = document.getElementById('paneJuz');
if (juzBox) {
juzBox.innerHTML = '';
juzPages.forEach((p, idx) => {
const card = document.createElement('div');
card.className = 'list-card';
const left = document.createElement('span');
left.textContent = 'الجُزْءُ ' + (juzArabicNames[idx] || toEasternDigits(idx + 1));
const right = document.createElement('span');
right.style.cssText = 'opacity:0.7; font-size:0.8rem;';
right.textContent = 'صفحة ' + p;
card.appendChild(left);
card.appendChild(right);
card.onclick = function () {
goToPage(p);
closeSheets();
};
juzBox.appendChild(card);
});
}
// 3.5 قائمة الأحزاب (60 حزباً)
const hizbBox = document.getElementById('paneHizb');
if (hizbBox) {
    hizbBox.innerHTML = '';
    hizbPages.forEach((p, idx) => {
        const card = document.createElement('div');
        card.className = 'list-card';
        const left = document.createElement('span');
        left.textContent = 'الحزب ' + toEasternDigits(idx + 1);
        const right = document.createElement('span');
        right.style.cssText = 'opacity:0.7; font-size:0.8rem;';
        right.textContent = 'صفحة ' + p;
        card.appendChild(left);
        card.appendChild(right);
        card.onclick = function () {
            goToPage(p);
            closeSheets();
        };
        hizbBox.appendChild(card);
    });
}

// 4. دليل الألوان
const colorsBox = document.getElementById('paneColors');
if (colorsBox) {
colorsBox.innerHTML = '';
colorLegend.forEach(c => {
const card = document.createElement('div');
card.className = 'list-card';
card.style.cursor = 'default';
const left = document.createElement('span');
left.textContent = c.name;
const dot = document.createElement('span');
dot.style.cssText = 'width:18px; height:18px; border-radius:50%; display:inline-block; background:' + c.hex + ';';
card.appendChild(left);
card.appendChild(dot);
colorsBox.appendChild(card);
});
}
}


    function openSheet(id) {
        closeSheets();
        const sheet = document.getElementById(id);
        const backdrop = document.getElementById('sheetBackdrop');
        if (sheet) sheet.classList.add('open');
        if (backdrop) backdrop.classList.add('open');

        if (id === 'sheetTools') {
            renderBookmarksList();
        }
    }




function closeSheets() {
document.querySelectorAll('.bottom-sheet').forEach(s => s.classList.remove('open'));
const backdrop = document.getElementById('backdrop');
if (backdrop) backdrop.classList.remove('open');
}
function activateTab(sheetId, targetPaneId) {
const sheet = document.getElementById(sheetId);
if (!sheet) return;
sheet.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.target === targetPaneId));
sheet.querySelectorAll('.tab-pane').forEach(p => {
p.style.display = (p.id === targetPaneId) ? 'block' : 'none';
});
}
// ==================== 6. المظهر والمقارنة والأدوات ====================
function setTheme(themeName) {
document.body.classList.remove('theme-paper', 'theme-light', 'theme-dark');
document.body.classList.add('theme-' + themeName);
state.theme = themeName;
localStorage.setItem('v2_theme', themeName);
}

    function changeFont(delta) {
        if (delta === 0) {
            // العودة لوضع المصحف الورقي (15 سطراً)
            state.freeFontMode = false;
            document.body.classList.remove('freeFontMode');
            document.body.classList.remove('free-font-mode');
            renderCurrentView();
            return;
        }

        state.freeFontMode = true;
        document.body.classList.add('free-font-mode');
        state.fontSize = Math.min(Math.max(state.fontSize + delta, 1.1), 2.8);
        document.documentElement.style.setProperty('--quran-font-size', state.fontSize + 'rem');

        const quranBox = document.querySelector('#pageContent .quran-text');
        if (quranBox) {
            quranBox.style.fontSize = ''; // تحرير الخط من الحجم الثابت للـ 15 سطراً
        }
        localStorage.setItem('v2_font', state.fontSize);
    }


    async function startCompareMode() {
        closeSheets();
        state.compareMode = true;
        document.body.classList.add('compare-active');

        // محاولة تدوير الشاشة أفقياً تلقائياً إن دعم المتصفح ذلك
        try {
            if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
                await document.documentElement.requestFullscreen().catch(() => {});
            }
            if (screen.orientation && screen.orientation.lock) {
                await screen.orientation.lock('landscape').catch(() => {});
            }
        } catch (e) {}

        // تحميل بيانات الطرفين
        if (!state.compareSide1.file) {
            state.compareSide1.file = state.currentFile;
            state.compareSide1.name = state.currentRawiName;
            state.compareSide1.pages = state.pages;
        }
        if (!state.compareSide2.file) {
            const defaultSecond = state.currentFile === 'mushaf_hafs.js' ? 'mushaf_warsh2.js' : 'mushaf_hafs.js';
            const defaultSecondName = state.currentFile === 'mushaf_hafs.js' ? 'رواية ورش (توسط البدل)' : 'رواية حفص عن عاصم';
            state.compareSide2.file = defaultSecond;
            state.compareSide2.name = defaultSecondName;
            state.compareSide2.pages = await fetchMushafPages(defaultSecond);
        }

        renderCurrentView();
    }

    function exitCompareMode() {
        state.compareMode = false;
        document.body.classList.remove('compare-active');

        // إعادة وضع الشاشة لطبيعته
        try {
            if (screen.orientation && screen.orientation.unlock) {
                screen.orientation.unlock();
            }
            if (document.fullscreenElement && document.exitFullscreen) {
                document.exitFullscreen().catch(() => {});
            }
        } catch (e) {}

        renderCurrentView();
    }


function pickCompareRawi(side) {
state.compareStep = side;
openSheet('sheetReaders');
showToast('اختر الرواية للجانب ' + (side === 1 ? 'الأول' : 'الثاني'), 2000);
}
async function copyCurrentPage() {
const box = document.getElementById('pageContent');
if (!box) return;
try {
await navigator.clipboard.writeText(box.innerText);
showToast('📋 تم نسخ نص الصفحة بنجاح', 1800);
} catch (e) {
showToast('⚠️ تعذر النسخ التلقائي', 1800);
}
closeSheets();
}
     function renderBookmarksList() {
        const box = document.getElementById('bookmarksListContainer');
        const badge = document.getElementById('bookmarksCountBadge');
        if (!box) return;

        let list = [];
        try {
            list = JSON.parse(localStorage.getItem('v2_bookmarks') || '[]');
        } catch (e) { list = []; }

        if (badge) badge.textContent = '(' + list.length + ')';

        if (list.length === 0) {
            box.innerHTML = '<div style="font-size:0.76rem; opacity:0.65; text-align:center; padding:4px;">لا توجد مواضع محفوظة.</div>';
            return;
        }

        box.innerHTML = '';
        list.forEach((bm, index) => {
            const row = document.createElement('div');
            row.className = 'list-card';
            row.style.cssText = 'padding: 6px 8px; margin-bottom: 0; gap: 6px; border: 1px solid var(--border-color); align-items: center;';

            // 1. اسم الطالب + الرواية + الصفحة (للانتقال لموضعه)
            const info = document.createElement('div');
            info.style.cssText = 'flex: 1; cursor: pointer; font-size: 0.8rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;';
            info.innerHTML =
                '<strong style="color:var(--accent-primary);">' + bm.label + '</strong>' +
                ' <span style="opacity:0.8;">• ' + bm.rawiName + ' (ص ' + bm.page + ')</span>';

            info.onclick = async function () {
                closeSheets();
                if (bm.file && bm.file !== state.currentFile) {
                    await loadMushaf(bm.file, bm.rawiName);
                }
                goToPage(bm.page);
            };

            // 2. زر تحديث موضع الطالب للصفحة والرواية الحالية بلمسة واحدة
            const updateBtn = document.createElement('button');
            updateBtn.type = 'button';
            updateBtn.textContent = '🔄';
            updateBtn.title = 'تحديث إلى الصفحة الحالية';
            updateBtn.style.cssText = 'background:none; border:none; cursor:pointer; font-size:0.85rem; padding:2px 4px; flex-shrink:0;';
            updateBtn.onclick = function (e) {
                e.stopPropagation();
                list[index].page = state.currentPage;
                list[index].file = state.currentFile;
                list[index].rawiName = state.currentRawiName;
                list[index].surah = document.getElementById('surahDisplay')?.textContent || '';
                localStorage.setItem('v2_bookmarks', JSON.stringify(list));
                renderBookmarksList();
            };

            // 3. زر حذف الفاصل
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.textContent = '✕';
            delBtn.title = 'حذف';
            delBtn.style.cssText = 'background:none; border:none; cursor:pointer; font-size:0.85rem; color:#D95300; font-weight:bold; padding:2px 4px; flex-shrink:0;';
            delBtn.onclick = function (e) {
                e.stopPropagation();
                list.splice(index, 1);
                localStorage.setItem('v2_bookmarks', JSON.stringify(list));
                renderBookmarksList();
            };

            row.appendChild(info);
            row.appendChild(updateBtn);
            row.appendChild(delBtn);
            box.appendChild(row);
        });
    }


    function saveBookmark() {
        const input = document.getElementById('bookmarkLabelInput');
        const customName = input ? input.value.trim() : '';
        const surahName = document.getElementById('surahDisplay')?.textContent || '';

        let list = [];
        try {
            list = JSON.parse(localStorage.getItem('v2_bookmarks') || '[]');
        } catch (e) { list = []; }

        const label = customName || surahName || ('فاصل ' + (list.length + 1));

        list.unshift({
            label: label,
            page: state.currentPage,
            file: state.currentFile,
            rawiName: state.currentRawiName,
            surah: surahName
        });

        localStorage.setItem('v2_bookmarks', JSON.stringify(list));
        if (input) input.value = '';

        // فتح القسم تلقائياً عند إضافة فاصل جديد ليراه المستخدم
        const details = document.getElementById('bookmarksDetails');
        if (details) details.open = true;

        renderBookmarksList();
    }



// ==================== 7. ربط الأحداث والتهيئة ====================
    function bindEvents() {
        const onClick = (id, fn) => {
            const el = document.getElementById(id);
            if (el) el.onclick = fn;
        };

        onClick('prevPageBtn', () => goToPage(state.currentPage - 1));
        onClick('nextPageBtn', () => goToPage(state.currentPage + 1));

        const pageInput = document.getElementById('pageInput');
        if (pageInput) {
            pageInput.onchange = function () { goToPage(this.value); };
        }

        // التبويبات الداخلية للنوافذ
        document.querySelectorAll('.bottom-sheet').forEach(sheet => {
            sheet.querySelectorAll('.tab-btn').forEach(btn => {
                btn.onclick = () => {
                    activateTab(sheet.id, btn.dataset.target);
                    if (sheet.id === 'sheetIndex') filterIndexLists();
                };
            });
        });

        // فلترة قوائم الفهرس (السور / الأجزاء / الأحزاب) بالاسم أو الرقم
        function normalizeIndexQuery(str) {
            const eastern = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
            return String(str || '')
                .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
                .replace(/[أإاٱ]/g, 'ا')
                .replace(/ى/g, 'ي')
                .replace(/ة/g, 'ه')
                .replace(/[٠-٩]/g, d => String(eastern.indexOf(d)))
                .toLowerCase()
                .trim();
        }

        function filterIndexLists() {
            const input = document.getElementById('indexFilterInput');
            const clearBtn = document.getElementById('clearIndexFilterBtn');
            if (!input) return;

            const rawVal = input.value;
            if (clearBtn) clearBtn.style.display = rawVal.length > 0 ? 'inline-flex' : 'none';

            const q = normalizeIndexQuery(rawVal);
            ['paneSurahs', 'paneJuz', 'paneHizb'].forEach(paneId => {
                const pane = document.getElementById(paneId);
                if (!pane) return;
                pane.querySelectorAll('.list-card').forEach(card => {
                    const cardText = normalizeIndexQuery(card.textContent);
                    card.style.display = (!q || cardText.includes(q)) ? 'flex' : 'none';
                });
            });
        }

        const indexFilterInput = document.getElementById('indexFilterInput');
        if (indexFilterInput) {
            indexFilterInput.oninput = filterIndexLists;
        }


        // البحث في الرواة
        const rawiSearchInput = document.getElementById('rawiSearchInput');
        if (rawiSearchInput) {
            rawiSearchInput.oninput = function () {
                const q = this.value.trim();
                document.querySelectorAll('.rawi-option').forEach(el => {
                    el.style.display = el.dataset.name.includes(q) ? 'flex' : 'none';
                });
            };
        }

        // دالة تجريد النص للبحث القراني
        function normalizeArabicForSearch(htmlText) {
            const temp = document.createElement('div');
            temp.innerHTML = htmlText || '';
            const plain = temp.textContent || temp.innerText || '';
            return plain
                .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
                .replace(/[أإاٱ]/g, 'ا')
                .replace(/ى/g, 'ي')
                .replace(/ؤ/g, 'و')
                .replace(/ئ/g, 'ي')
                .replace(/ة/g, 'ه')
                .replace(/\s+/g, ' ')
                .trim();
        }

        function runQuranSearch() {
            const inputEl = document.getElementById('quranSearchInput');
            const resBox = document.getElementById('quranSearchResults');
            if (!inputEl || !resBox) return;

            const query = normalizeArabicForSearch(inputEl.value);
            if (query.length < 2) {
                resBox.innerHTML = '';
                return;
            }

            const matches = [];
            for (let pIdx = 0; pIdx < state.pages.length; pIdx++) {
                const pageAyahs = state.pages[pIdx] || [];
                for (let aIdx = 0; aIdx < pageAyahs.length; aIdx++) {
                    const item = pageAyahs[aIdx];
                    if (!item || item.ayah === 0) continue;
                    const cleanAyah = normalizeArabicForSearch(item.text);
                    if (cleanAyah.includes(query)) {
                        matches.push(item);
                        if (matches.length >= 60) break;
                    }
                }
                if (matches.length >= 60) break;
            }

            resBox.innerHTML = '';
            if (matches.length === 0) {
                resBox.innerHTML = '<p style="text-align:center; opacity:0.7; padding:20px;">لا توجد ايات مطابقة.</p>';
                return;
            }

            const countInfo = document.createElement('div');
            countInfo.style.cssText = 'font-size:0.8rem; color:var(--accent-primary); margin-bottom:8px; font-weight:bold;';
            countInfo.textContent = 'تم العثور على ' + toEasternDigits(matches.length) + (matches.length === 60 ? '+' : '') + ' نتيجة:';
            resBox.appendChild(countInfo);

            matches.forEach(m => {
                const sObj = fullSurahNames.find(s => s.num === m.sura);
                const card = document.createElement('div');
                card.className = 'list-card';
                card.style.cssText = 'flex-direction:column; align-items:flex-start; gap:5px;';

                const head = document.createElement('span');
                head.style.cssText = 'font-size:0.8rem; color:var(--accent-primary); font-weight:bold;';
                head.textContent = '📖 ' + (sObj ? sObj.name : m.name) + ' — الاية ' + toEasternDigits(m.ayah) + ' (صفحة ' + toEasternDigits(m.page) + ')';

                const txt = document.createElement('span');
                txt.style.cssText = 'font-size:1.05rem; line-height:1.8;';
                txt.innerHTML = m.text;

                card.appendChild(head);
                card.appendChild(txt);
                card.onclick = function () {
                    goToPage(m.page);
                    closeSheets();
                    setTimeout(() => {
                        const targetAyah = document.querySelector('.ayah-wrapper[data-sura="' + m.sura + '"][data-ayah="' + m.ayah + '"]');
                        if (targetAyah) targetAyah.classList.add('active-ayah');
                    }, 120);
                };
                resBox.appendChild(card);
            });
        }

        const quranSearchInput = document.getElementById('quranSearchInput');
        if (quranSearchInput) quranSearchInput.oninput = runQuranSearch;

        onClick('clearSearchBtn', function () {
            const inputEl = document.getElementById('quranSearchInput');
            const resBox = document.getElementById('quranSearchResults');
            if (inputEl) { inputEl.value = ''; inputEl.focus(); }
            if (resBox) resBox.innerHTML = '';
        });

        // إخفاء الأشرطة أو البطاقة العائمة بلمس منطقة القراءة
        const readerArea = document.getElementById('readerArea');
        if (readerArea) {
            readerArea.onclick = function (e) {
                if (document.querySelector('.symbol-tooltip')) {
                    hideSymbolTooltip();
                    return;
                }
                if (e.target.closest('.ayah-wrapper') || e.target.closest('[class*="c"]')) return;
                state.barsHidden = !state.barsHidden;
                const topBar = document.getElementById('topBar');
                const bottomNav = document.getElementById('bottomNav');
                if (topBar) topBar.classList.toggle('hidden-bar', state.barsHidden);
                if (bottomNav) bottomNav.classList.toggle('hidden-bar', state.barsHidden);
            };

            let touchStartX = 0;
            readerArea.addEventListener('touchstart', e => {
                if (e.changedTouches && e.changedTouches[0]) touchStartX = e.changedTouches[0].screenX;
            }, { passive: true });
            readerArea.addEventListener('touchend', e => {
                if (!e.changedTouches || !e.changedTouches[0]) return;
                const diff = e.changedTouches[0].screenX - touchStartX;
                if (Math.abs(diff) > 55) {
                    if (diff > 0) goToPage(state.currentPage + 1); // السحب من اليسار لليمين = الصفحة التالية
                    else goToPage(state.currentPage - 1);           // السحب من اليمين لليسار = الصفحة السابقة
                }
            });

        }
        // تفعيل الزر العائم القابل للسحب للخروج من وضع المقارنة
        const exitCompareFab = document.getElementById('exitCompareFab');
        if (exitCompareFab) {
            let isDraggingFab = false;
            let fabMoved = false;
            let fabOffsetX = 0;
            let fabOffsetY = 0;

            exitCompareFab.addEventListener('pointerdown', e => {
                isDraggingFab = true;
                fabMoved = false;
                const rect = exitCompareFab.getBoundingClientRect();
                fabOffsetX = e.clientX - rect.left;
                fabOffsetY = e.clientY - rect.top;
                exitCompareFab.setPointerCapture(e.pointerId);
            });

            exitCompareFab.addEventListener('pointermove', e => {
                if (!isDraggingFab) return;
                fabMoved = true;
                const maxX = window.innerWidth - exitCompareFab.offsetWidth - 4;
                const maxY = window.innerHeight - exitCompareFab.offsetHeight - 4;
                const nextX = Math.max(4, Math.min(maxX, e.clientX - fabOffsetX));
                const nextY = Math.max(4, Math.min(maxY, e.clientY - fabOffsetY));
                exitCompareFab.style.left = nextX + 'px';
                exitCompareFab.style.top = nextY + 'px';
            });

            exitCompareFab.addEventListener('pointerup', e => {
                if (!isDraggingFab) return;
                isDraggingFab = false;
                exitCompareFab.releasePointerCapture(e.pointerId);
                if (!fabMoved) {
                    // نقرة سريعة: الخروج من وضع المقارنة والعودة للوضع العادي
                    state.compareMode = false;
                    document.body.classList.remove('compare-active');
                    renderCurrentView();
                }
            });
        }
    }


    async function init() {
        setTheme(state.theme);
        document.documentElement.style.setProperty('--quran-font-size', state.fontSize + 'rem');
        buildStaticLists();
        bindEvents();

        window.addEventListener('resize', () => requestAnimationFrame(fitPageToScreen));

                // ========== التحكم في أول ظهور للتطبيق (للمستعمل الجديد) ==========
        const DEFAULT_FILE = 'mushaf_warsh2.js';           // الرواية الافتراضية عند أول فتح
        const DEFAULT_RAWI = 'رواية ورش (توسط البدل + تقليل)'; // اسم الرواية الافتراضية
        const DEFAULT_PAGE = 0;                            // الصفحة الافتراضية (0 = الغلاف، 1 = الفاتحة)

        const params = new URLSearchParams(window.location.search);
        const savedFile = localStorage.getItem('v2_file');
        const savedRawi = localStorage.getItem('v2_rawi');
        const savedPage = localStorage.getItem('v2_page');

        const initialFile = params.get('mushaf') || savedFile || DEFAULT_FILE;
        const initialPage = params.has('page')
            ? parseInt(params.get('page'))
            : (savedPage !== null ? parseInt(savedPage) : DEFAULT_PAGE);

        if (!params.get('mushaf')) {
            state.currentRawiName = savedRawi || DEFAULT_RAWI;
        }

        state.currentPage = initialPage;
        await loadAuxData();
        await loadMushaf(initialFile, state.currentRawiName, true);
    }

    document.addEventListener('DOMContentLoaded', init);

     



        // ========== وضع الحفظ التفاعلي ==========
    let isHifzActive = false;

    function toggleHifzMode() {
        isHifzActive = !isHifzActive;
        document.body.classList.toggle('hifz-mode', isHifzActive);

        const bar = document.getElementById('hifzControlBar');
        const btn = document.getElementById('btnToggleHifz');

        if (isHifzActive) {
            closeSheets();
            if (bar) bar.style.display = 'flex';
            initHifzBarDrag();
            if (btn) {
                btn.style.background = 'var(--accent-primary)';
                btn.style.color = '#fff';
                btn.textContent = '🧠 إيقاف وضع الحفظ';
            }
            hideAllHifzAyahs();
        } else {
            if (bar) bar.style.display = 'none';
            if (btn) {
                btn.style.background = '';
                btn.style.color = '';
                btn.textContent = '🧠وضع الحفظ';
            }
            document.querySelectorAll('.ayah-wrapper.hifz-revealed').forEach(el => {
                el.classList.remove('hifz-revealed');
            });
        }
    }

    function hideAllHifzAyahs() {
        document.querySelectorAll('.ayah-wrapper').forEach(el => {
            el.classList.remove('hifz-revealed');
        });
    }

    function revealNextHifzAyah() {
        const nextHidden = document.querySelector('.ayah-wrapper:not(.hifz-revealed)');
        if (nextHidden) {
            nextHidden.classList.add('hifz-revealed');
            nextHidden.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
    // تفعيل السحب الحر لشريط وضع الحفظ باللمس والماوس
       // تفعيل السحب الحر لشريط وضع الحفظ باللمس والماوس (بدون تعارض مع الأزرار)
    let hifzDragInitialized = false;
    function initHifzBarDrag() {
        if (hifzDragInitialized) return;
        const bar = document.getElementById('hifzControlBar');
        if (!bar) return;
        hifzDragInitialized = true;

        let isDragging = false, hasMoved = false, startX = 0, startY = 0, initLeft = 0, initTop = 0;

        bar.addEventListener('pointerdown', function (e) {
            if (e.target.closest('button')) return;
            isDragging = true;
            hasMoved = false;
            const rect = bar.getBoundingClientRect();
            bar.style.transform = 'none';
            bar.style.bottom = 'auto';
            bar.style.right = 'auto';
            bar.style.left = rect.left + 'px';
            bar.style.top = rect.top + 'px';
            startX = e.clientX;
            startY = e.clientY;
            initLeft = rect.left;
            initTop = rect.top;
            bar.setPointerCapture(e.pointerId);
        });

        bar.addEventListener('pointermove', function (e) {
            if (!isDragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
                hasMoved = true;
                const maxLeft = window.innerWidth - bar.offsetWidth - 6;
                const maxTop = window.innerHeight - bar.offsetHeight - 6;
                bar.style.left = Math.max(6, Math.min(maxLeft, initLeft + dx)) + 'px';
                bar.style.top = Math.max(6, Math.min(maxTop, initTop + dy)) + 'px';
            }
        });

        bar.addEventListener('pointerup', function (e) {
            isDragging = false;
            try { bar.releasePointerCapture(e.pointerId); } catch (_) {}
        });

        // منع تفعيل الزر إذا كان المستخدم يسحب الشريط
        bar.addEventListener('click', function (e) {
            if (hasMoved) {
                e.stopPropagation();
                e.preventDefault();
                hasMoved = false;
            }
        }, true);
    }


    // السماح بلمس أي اية في الصفحة لإظهارها أو إعادة إخفائها أثناء وضع الحفظ
    document.addEventListener('click', function (e) {
        if (!isHifzActive) return;
        const wrapper = e.target.closest('.ayah-wrapper');
        if (wrapper) {
            wrapper.classList.toggle('hifz-revealed');
        }
    });


        // ========== البحث السريع في المصحف ==========
    function normalizeArabicText(rawHtml) {
        const plain = String(rawHtml || '').replace(/<[^>]*>/g, '');
        return plain
            .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '') // إزالة التشكيل وعلامات الضبط والتطويل
            .replace(/[أإاٱ]/g, 'ا') // توحيد الألفات
            .replace(/ى/g, 'ي')
            .trim();
    }

    function openSearchModal() {
        openSheet('sheetSearch');
        const input = document.getElementById('mushafSearchInput');
        if (input) {
            setTimeout(() => { input.focus(); input.select(); }, 150);
        }
    }

    function performMushafSearch(query) {
        const listBox = document.getElementById('searchResultsList');
        const countBox = document.getElementById('searchResultsCount');
        if (!listBox || !countBox) return;

        const cleanQuery = normalizeArabicText(query);
        if (cleanQuery.length < 2) {
            countBox.textContent = '';
            listBox.innerHTML = '<div style="text-align: center; font-size: 0.82rem; opacity: 0.65; padding: 16px;">اكتب حرفين على الأقل للبحث...</div>';
            return;
        }

        const matches = [];
        state.pages.forEach((pageAyahs, pIdx) => {
            pageAyahs.forEach(item => {
                if (!item.ayah || item.ayah === 0) return;
                const cleanAyah = normalizeArabicText(item.text);
                if (cleanAyah.includes(cleanQuery)) {
                    matches.push({
                        page: pIdx + 1,
                        sura: item.sura,
                        name: item.name,
                        ayah: item.ayah,
                        plainText: String(item.text || '').replace(/<[^>]*>/g, '')
                    });
                }
            });
        });

        if (matches.length === 0) {
            countBox.textContent = 'لا توجد نتائج مطابقة';
            listBox.innerHTML = '<div style="text-align: center; font-size: 0.82rem; opacity: 0.65; padding: 16px;">لم يتم العثور على ايات تطابق بحثك.</div>';
            return;
        }

        const maxShow = 60;
        countBox.textContent = matches.length > maxShow
            ? 'تم العثور على ' + matches.length + ' اية (يُعرض أول ' + maxShow + ')'
            : 'تم العثور على ' + matches.length + ' اية';

        listBox.innerHTML = '';
        matches.slice(0, maxShow).forEach(m => {
            const card = document.createElement('div');
            card.className = 'list-card';
            card.style.cssText = 'flex-direction: column; align-items: stretch; padding: 8px 12px; margin: 0; cursor: pointer; gap: 4px; border: 1px solid var(--border-color);';

            const surahTitle = m.name || (typeof fullSurahNames !== 'undefined' ? fullSurahNames.find(s => s.num === m.sura)?.name : '') || ('سورة ' + m.sura);

            card.innerHTML =
                '<div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--accent-primary); font-weight:bold;">' +
                '<span>📖 ' + surahTitle + ' • اية (' + m.ayah + ')</span>' +
                '<span>صفحة ' + m.page + '</span>' +
                '</div>' +
                '<div class="quran-text" style="font-size:1.05rem; line-height:1.7; text-align:right;">' + m.plainText + '</div>';

                        card.onclick = function () {
                closeSheets();
                goToPage(m.page);
                setTimeout(() => {
                    document.querySelectorAll('.ayah-wrapper.search-highlight').forEach(el => {
                        el.classList.remove('search-highlight');
                    });
                    const targetAyah = document.querySelector('.ayah-wrapper[data-sura="' + m.sura + '"][data-ayah="' + m.ayah + '"]');
                    if (targetAyah) {
                        targetAyah.classList.add('search-highlight');
                        targetAyah.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        setTimeout(() => targetAyah.classList.remove('search-highlight'), 4500);
                    }
                }, 140);
            };


            listBox.appendChild(card);
        });
    }

    // ========== دوال النسخ المتقدم إلى الوورد ==========
    let currentCopyScope = 'page';
    let currentRangeType = 'ayahs';

    function toggleRangeType(type) {
        currentRangeType = type;
        const aBox = document.getElementById('rangeByAyahsBox');
        const pBox = document.getElementById('rangeByPagesBox');
        if (aBox) aBox.style.display = (type === 'ayahs') ? 'block' : 'none';
        if (pBox) pBox.style.display = (type === 'pages') ? 'block' : 'none';
    }

    function onCopySurahChange() {
        const sel = document.getElementById('copySurahSelect');
        const sNum = parseInt(sel?.value) || 1;
        const sInfo = (typeof fullSurahNames !== 'undefined') ? fullSurahNames.find(s => s.num === sNum) : null;
        const maxAyahs = sInfo ? sInfo.ayahs : 286;

        const fromInput = document.getElementById('copyFromAyah');
        const toInput = document.getElementById('copyToAyah');
        if (fromInput) {
            fromInput.max = maxAyahs;
            fromInput.value = 1;
        }
        if (toInput) {
            toInput.max = maxAyahs;
            toInput.value = maxAyahs;
        }
    }

    function openCopyModal() {
        openSheet('sheetCopy');
        const sel = document.getElementById('copySurahSelect');
        if (sel && sel.options.length === 0 && typeof fullSurahNames !== 'undefined') {
            fullSurahNames.forEach(s => {
                const opt = document.createElement('option');
                opt.value = s.num;
                opt.textContent = s.num + '. ' + s.name + ' (' + s.ayahs + ' اية)';
                sel.appendChild(opt);
            });
        }
        const currentAyahs = state.pages.at(state.currentPage - 1) || [];
        const first = currentAyahs.find(a => a.sura);
        if (first && sel) sel.value = first.sura;

        onCopySurahChange();
        const fp = document.getElementById('copyFromPage');
        const tp = document.getElementById('copyToPage');
        if (fp && state.currentPage > 0) fp.value = state.currentPage;
        if (tp && state.currentPage > 0) tp.value = Math.min(604, state.currentPage + 4);

        const tip = document.getElementById('copyStatusTip');
        if (tip) tip.style.display = 'none';
    }

    function setCopyScope(scope, btn) {
        currentCopyScope = scope;
        document.querySelectorAll('.copy-scope-btn').forEach(b => {
            b.style.background = '';
            b.style.color = '';
        });
        if (btn) {
            btn.style.background = 'var(--accent-primary)';
            btn.style.color = '#fff';
        }
        const rangeBox = document.getElementById('copyRangeFields');
        if (rangeBox) rangeBox.style.display = (scope === 'range') ? 'block' : 'none';
    }

    async function renderSurahBannerDataURL(headerImgUrl, sName, rNum, lNum, fontFamily) {
        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = function () {
                const canvas = document.createElement('canvas');
                canvas.width = 1080;
                canvas.height = 120;
                const ctx = canvas.getContext('2d');

                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                ctx.fillStyle = '#1E293B';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.font = 'bold 46px ' + fontFamily;
                ctx.fillText(sName, canvas.width / 2, canvas.height / 2 + 2);

                ctx.font = 'bold 28px Tahoma, Arial, sans-serif';
                ctx.fillText(String(rNum), canvas.width * (1 - 0.125), canvas.height / 2 + 2);
                ctx.fillText(String(lNum), canvas.width * 0.125, canvas.height / 2 + 2);

                resolve(canvas.toDataURL('image/png'));
            };
            img.onerror = () => resolve('');
            img.src = headerImgUrl;
        });
    }

    async function executeRichCopy(toWord) {
        const tipBox = document.getElementById('copyStatusTip');
        const withColors = document.getElementById('copyIncludeColors')?.checked;
        const withFrames = document.getElementById('copyIncludeFrames')?.checked;

        let targetAyahs = [];
        if (currentCopyScope === 'page') {
            if (state.currentPage === 0) {
                tipBox.style.display = 'block';
                tipBox.textContent = '⚠️ أنت في صفحة الغلاف (0)، انتقل إلى صفحة ايات للنسخ.';
                return;
            }
            targetAyahs = state.pages.at(state.currentPage - 1) || [];
        } else if (currentCopyScope === 'surah') {
            const currentAyahs = state.pages.at(state.currentPage - 1) || [];
            const first = currentAyahs.find(a => a.sura);
            const suraNum = first ? first.sura : 1;
            state.pages.forEach(p => {
                p.forEach(a => { if (a.sura === suraNum) targetAyahs.push(a); });
            });
        } else if (currentCopyScope === 'range') {
            if (currentRangeType === 'pages') {
                const fromP = Math.max(1, parseInt(document.getElementById('copyFromPage').value) || 1);
                const toP = Math.min(state.pages.length, parseInt(document.getElementById('copyToPage').value) || fromP);
                for (let p = fromP; p <= toP; p++) {
                    const pageItems = state.pages.at(p - 1) || [];
                    pageItems.forEach(a => targetAyahs.push(a));
                }
            } else {
                const suraNum = parseInt(document.getElementById('copySurahSelect').value) || 1;
                const fromA = Math.max(1, parseInt(document.getElementById('copyFromAyah').value) || 1);
                const toA = parseInt(document.getElementById('copyToAyah').value) || 286;
                state.pages.forEach(p => {
                    p.forEach(a => {
                        if (a.sura === suraNum) {
                            if (a.ayah === 0 && fromA === 1) targetAyahs.push(a);
                            else if (a.ayah >= fromA && a.ayah <= toA) targetAyahs.push(a);
                        }
                    });
                });
            }
        }

        if (targetAyahs.length === 0) {
            tipBox.style.display = 'block';
            tipBox.textContent = '⚠️ لم يتم العثور على ايات في النطاق المحدد.';
            return;
        }

        const tempHost = document.createElement('div');
        tempHost.style.cssText = 'position:fixed; left:-9999px; top:0; width:650px; direction:rtl;';
        if (isSecondRawi(state.currentFile)) tempHost.classList.add('rawi-second');
        tempHost.innerHTML = buildPageHTML(targetAyahs);
        document.body.appendChild(tempHost);

        tempHost.querySelectorAll('span, font').forEach(el => {
            if (withColors) {
                const computedColor = window.getComputedStyle(el).color;
                if (computedColor && computedColor !== 'rgb(0, 0, 0)') {
                    el.style.color = computedColor;
                }
            } else {
                el.style.color = '#000000';
            }
        });

        const fontFamily = window.getComputedStyle(document.querySelector('.quran-text') || document.body).fontFamily;
        const headerImgUrl = isSecondRawi(state.currentFile) ? 'image/header2.png' : 'image/header1.png';

        const markers = tempHost.querySelectorAll('.surah-marker');
        for (const marker of markers) {
            const sName = marker.querySelector('.surah-name')?.textContent || '';
            const rNum = marker.querySelector('.surah-badge-right')?.textContent || '';
            const lNum = marker.querySelector('.surah-badge-left')?.textContent || '';

            if (withFrames) {
                const bannerDataUrl = await renderSurahBannerDataURL(headerImgUrl, sName, rNum, lNum, fontFamily);
                if (bannerDataUrl) {
                    marker.innerHTML =
                        '<p style="text-align:center; margin:10px 0;">' +
                        '<img src="' + bannerDataUrl + '" width="560" height="62" style="width:100%; max-width:560px; height:auto;" alt="' + sName + '">' +
                        '</p>';
                }
            } else {
                marker.innerHTML = '<div style="text-align:center; font-weight:bold; font-size:16pt; margin:10px 0;">' + sName + '</div>';
            }
        }

        const innerHTML = tempHost.innerHTML;
        const plainText = tempHost.innerText.trim();
        document.body.removeChild(tempHost);

        const frameBorder = withFrames ? 'border: 3px double #B45309; padding: 18px; background-color: #FFFCF5;' : 'padding: 10px;';
        const wordHTML =
            '<div dir="rtl" style="direction:rtl; text-align:justify; font-family:' + fontFamily + '; font-size:18pt; line-height:2.1; color:#000000; ' + frameBorder + '">' +
            '<div style="font-size:10pt; color:#0F766E; margin-bottom:8px; font-family:Tahoma, Arial;">📖 ' + state.currentRawiName + '</div>' +
            innerHTML +
            '</div>';

        try {
            if (toWord && window.ClipboardItem) {
                const htmlBlob = new Blob([wordHTML], { type: 'text/html' });
                const textBlob = new Blob([plainText], { type: 'text/plain' });
                await navigator.clipboard.write([
                    new ClipboardItem({ 'text/html': htmlBlob, 'text/plain': textBlob })
                ]);
                tipBox.style.display = 'block';
                tipBox.innerHTML =
                    '✅ <strong>تم النسخ للوورد بنجاح!</strong><br>' +
                    'افتح مستند <b>Word</b> واختر: <b>لصق خاص (Paste Special) ← تنسيق HTML</b> (أو اضغط <kbd>Ctrl+V</kbd> واختر <b>الاحتفاظ بتنسيق المصدر</b>) ليظهر بالخط والألوان والإطارات.';
            } else {
                await navigator.clipboard.writeText(plainText);
                tipBox.style.display = 'block';
tipBox.textContent = '✅ تم نسخ النص الصافي بنجاح.';
}
} catch (err) {
tipBox.style.display = 'block';
tipBox.textContent = '⚠️ تعذر الوصول للحافظة، تأكد من السماح للمتصفح بالنسخ.';
}
}
    function clearIndexFilter() {
        const input = document.getElementById('indexFilterInput');
        const clearBtn = document.getElementById('clearIndexFilterBtn');
        if (input) {
            input.value = '';
            input.focus();
        }
        if (clearBtn) clearBtn.style.display = 'none';
        ['paneSurahs', 'paneJuz', 'paneHizb'].forEach(paneId => {
            const pane = document.getElementById(paneId);
            if (pane) pane.querySelectorAll('.list-card').forEach(c => c.style.display = 'flex');
        });
    }



    return {
       
        openSheet,
        clearIndexFilter,
        closeSheets,
        goToPage,
         openCopyModal,
        setCopyScope,
        executeRichCopy,
        toggleRangeType,
        onCopySurahChange,
        toggleHifzMode,
        revealNextHifzAyah,
        hideAllHifzAyahs,
        openSearchModal,
        performMushafSearch,
        setTheme,
        changeFont,
        startCompareMode,
        exitCompareMode,
        pickCompareRawi,
        copyCurrentPage,
        saveBookmark,
        disableTafsirMode,
        getPageHTML: (p) => buildPageHTML(state.pages[p - 1] || []),
        getPageMeta: (p) => state.pages[p - 1] || [],
        refreshInteractions: () => {
            filterPageSymbols();
            bindTextInteractions();
        }
    };
})();


/* =========================================================
   محرك القراءة الذاتية المسترسلة (AutoReader)
   ========================================================= */
const AutoReader = (function () {
    let active = false;
    let paused = false;
    let rafId = null;
    let accScroll = 0;
    let hudTimer = null;
    let startPage = 1;
    let lastLoadedPage = 1;

    function getSpeed() {
        const sel = document.getElementById('autoScrollSpeed');
        return sel ? parseFloat(sel.value) || 0.65 : 0.65;
    }

    function setBarsVisible(visible) {
        const topBar = document.getElementById('topBar');
        const bottomNav = document.getElementById('bottomNav');
        if (topBar) topBar.classList.toggle('hidden-bar', !visible);
        if (bottomNav) bottomNav.classList.toggle('hidden-bar', !visible);
    }

    function removeHud() {
        document.querySelectorAll('.auto-reader-hud').forEach(el => el.remove());
        clearTimeout(hudTimer);
    }

      function appendNextPage() {
        if (lastLoadedPage >= 604 || typeof App === 'undefined' || !App.getPageHTML) return;
        lastLoadedPage++;

        const contentBox = document.getElementById('pageContent');
        if (!contentBox) return;

        const block = document.createElement('div');
        block.className = 'stream-page-block';
        block.dataset.page = lastLoadedPage;
        block.innerHTML = App.getPageHTML(lastLoadedPage);

        contentBox.appendChild(block);

        // تفعيل الرموز الملونة وتصفيتها في الصفحة الجديدة الملحقة
        if (App.refreshInteractions) App.refreshInteractions();
    }


    function updateVisiblePageInfo() {
        const reader = document.getElementById('readerArea');
        if (!reader) return;
        const blocks = reader.querySelectorAll('.stream-page-block');
        const centerLine = reader.scrollTop + (reader.clientHeight * 0.35);

        for (const b of blocks) {
            if (b.offsetTop <= centerLine && (b.offsetTop + b.offsetHeight) >= centerLine) {
                const p = parseInt(b.dataset.page);
                if (p && p !== startPage) {
                    startPage = p;
                    const pageInput = document.getElementById('pageInput');
                    if (pageInput) pageInput.value = p;
                    if (App.getPageMeta) {
                        const ayahs = App.getPageMeta(p);
                        const headers = ayahs.filter(a => a.ayah === 0 && a.text && a.text.includes('سُورَةُ'));
                        const sDisp = document.getElementById('surahDisplay');
                        if (sDisp) {
                            if (headers.length > 0) {
                                sDisp.textContent = [...new Set(headers.map(h => h.text.trim()))]
                                    .map((raw, idx) => idx === 0 ? raw : raw.replace(/^سُورَةُ\s+|^سورة\s+/, ''))
                                    .join(' • ');
                            } else {
                                const first = ayahs.find(a => a.ayah !== 0);
                                if (first) {
                                    const sInfo = fullSurahNames.find(s => s.num === first.sura);
                                    sDisp.textContent = sInfo ? sInfo.name : (first.name || '');
                                }
                            }
                        }


                    }
                }
                break;
            }
        }
    }

      function showHudTip(label) {
        document.querySelectorAll('.hud-tip-badge').forEach(el => el.remove());
        clearTimeout(window._hudTipTimer);

        const tip = document.createElement('div');
        tip.className = 'hud-tip-badge';
        tip.textContent = label;
        document.body.appendChild(tip);

        window._hudTipTimer = setTimeout(() => {
            tip.remove();
        }, 1600);
    }

    function showHud() {
        if (!active) return;
        removeHud();

        const hud = document.createElement('div');
        hud.className = 'auto-reader-hud';

        const makeIconBtn = (icon, label, action) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = icon;
            btn.title = label;
            btn.setAttribute('aria-label', label);

            // إظهار اسم الوظيفة عند اللمس أو التمرير
            btn.addEventListener('touchstart', () => showHudTip(btn.title), { passive: true });
            btn.addEventListener('mouseenter', () => showHudTip(btn.title));

            btn.onclick = function (e) {
                e.stopPropagation();
                showHudTip(btn.title);
                action(btn);
            };
            return btn;
        };

        const toggleBtn = makeIconBtn(paused ? '▶' : '⏸', paused ? 'متابعة القراءة' : 'إيقاف مؤقت', (btn) => {
            paused = !paused;
            btn.textContent = paused ? '▶' : '⏸';
            btn.title = paused ? 'متابعة القراءة' : 'إيقاف مؤقت';
            showHudTip(btn.title);
            if (!paused) loop();
        });

        const slowerBtn = makeIconBtn('−', 'تبطيء القراءة', () => {
            const sel = document.getElementById('autoScrollSpeed');
            if (sel && sel.selectedIndex > 0) {
                sel.selectedIndex--;
                showHudTip('السرعة: ' + sel.options[sel.selectedIndex].text);
            }
        });

        const fasterBtn = makeIconBtn('+', 'تسريع القراءة', () => {
            const sel = document.getElementById('autoScrollSpeed');
            if (sel && sel.selectedIndex < sel.options.length - 1) {
                sel.selectedIndex++;
                showHudTip('السرعة: ' + sel.options[sel.selectedIndex].text);
            }
        });

        const stopBtn = makeIconBtn('✕', 'إنهاء القراءة الذاتية', () => {
            stop();
        });
        stopBtn.style.color = '#D95300';

        hud.appendChild(toggleBtn);
        hud.appendChild(slowerBtn);
        hud.appendChild(fasterBtn);
        hud.appendChild(stopBtn);
        document.body.appendChild(hud);

        hudTimer = setTimeout(() => {
            if (active && !paused) {
                removeHud();
                document.querySelectorAll('.hud-tip-badge').forEach(el => el.remove());
            }
        }, 3500);
    }


    function loop() {
        if (!active || paused) return;
        const reader = document.getElementById('readerArea');
        if (!reader) return;

        accScroll += getSpeed();
        if (accScroll >= 1) {
            const step = Math.floor(accScroll);
            reader.scrollTop += step;
            accScroll -= step;
        }

        // جلب الصفحة التالية استباقياً قبل الوصول لنهاية الحالية بمسافة مريحة
        if (reader.scrollTop + reader.clientHeight >= reader.scrollHeight - 600) {
            appendNextPage();
        }

        updateVisiblePageInfo();

        if (lastLoadedPage >= 604 && reader.scrollTop + reader.clientHeight >= reader.scrollHeight - 4) {
            stop();
            return;
        }

        rafId = requestAnimationFrame(loop);
    }

        function start() {
        if (typeof App !== 'undefined') App.closeSheets();
        const pageInput = document.getElementById('pageInput');
        startPage = pageInput ? parseInt(pageInput.value) || 1 : 1;
        lastLoadedPage = startPage;

        active = true;
        paused = false;
        accScroll = 0;
        document.body.classList.add('auto-reading-mode');
        setBarsVisible(false);

        const contentBox = document.getElementById('pageContent');
        if (contentBox && typeof App !== 'undefined' && App.getPageHTML) {
            contentBox.innerHTML = '';
            const firstBlock = document.createElement('div');
            firstBlock.className = 'stream-page-block';
            firstBlock.dataset.page = startPage;
            firstBlock.innerHTML = App.getPageHTML(startPage);
            contentBox.appendChild(firstBlock);

            // تفعيل الرموز الملونة في الصفحة الأولى
            if (App.refreshInteractions) App.refreshInteractions();

            // تحميل الصفحة التالية فوراً لتكون ملتصقة وجاهزة
            appendNextPage();
        }

        const reader = document.getElementById('readerArea');
        if (reader) {
            reader.scrollTop = 0;
            reader.addEventListener('click', onScreenTouch, true);
        }
        loop();
    }


    function stop() {
        active = false;
        paused = false;
        cancelAnimationFrame(rafId);
        removeHud();
        document.body.classList.remove('auto-reading-mode');
        setBarsVisible(true);

        const reader = document.getElementById('readerArea');
        if (reader) {
            reader.removeEventListener('click', onScreenTouch, true);
            reader.scrollTop = 0;
        }
        // العودة لوضع 15 سطراً عند اخر صفحة وصل إليها القارئ
        if (typeof App !== 'undefined') {
            App.goToPage(startPage);
        }
    }

        function onScreenTouch(e) {
        if (!active) return;
        if (e.target.closest('.auto-reader-hud')) return;

        // إذا كانت القراءة متوقفة مؤقتاً ولمس القارئ رمزاً ملوناً، اسمح بظهور بطاقة الرمز
        if (paused && e.target.closest('[class*="c"]')) {
            return;
        }

        e.stopPropagation();
        showHud();
    }


    return { start, stop };
})();

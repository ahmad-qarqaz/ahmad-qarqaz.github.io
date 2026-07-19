/* =========================================================
   data.js — بيانات ثابتة تعمل بدون إنترنت (Offline)
   أسماء السور الـ114 + قائمة القرّاء المميّزين (احتياطية)
   ========================================================= */

// m = مكية | d = مدنية
window.SURAHS = [
  { id: 1,   name: "الفاتحة",     type: "m" },
  { id: 2,   name: "البقرة",      type: "d" },
  { id: 3,   name: "آل عمران",    type: "d" },
  { id: 4,   name: "النساء",      type: "d" },
  { id: 5,   name: "المائدة",     type: "d" },
  { id: 6,   name: "الأنعام",     type: "m" },
  { id: 7,   name: "الأعراف",     type: "m" },
  { id: 8,   name: "الأنفال",     type: "d" },
  { id: 9,   name: "التوبة",      type: "d" },
  { id: 10,  name: "يونس",        type: "m" },
  { id: 11,  name: "هود",         type: "m" },
  { id: 12,  name: "يوسف",        type: "m" },
  { id: 13,  name: "الرعد",       type: "d" },
  { id: 14,  name: "إبراهيم",     type: "m" },
  { id: 15,  name: "الحجر",       type: "m" },
  { id: 16,  name: "النحل",       type: "m" },
  { id: 17,  name: "الإسراء",     type: "m" },
  { id: 18,  name: "الكهف",       type: "m" },
  { id: 19,  name: "مريم",        type: "m" },
  { id: 20,  name: "طه",          type: "m" },
  { id: 21,  name: "الأنبياء",    type: "m" },
  { id: 22,  name: "الحج",        type: "d" },
  { id: 23,  name: "المؤمنون",    type: "m" },
  { id: 24,  name: "النور",       type: "d" },
  { id: 25,  name: "الفرقان",     type: "m" },
  { id: 26,  name: "الشعراء",     type: "m" },
  { id: 27,  name: "النمل",       type: "m" },
  { id: 28,  name: "القصص",       type: "m" },
  { id: 29,  name: "العنكبوت",    type: "m" },
  { id: 30,  name: "الروم",       type: "m" },
  { id: 31,  name: "لقمان",       type: "m" },
  { id: 32,  name: "السجدة",      type: "m" },
  { id: 33,  name: "الأحزاب",     type: "d" },
  { id: 34,  name: "سبأ",         type: "m" },
  { id: 35,  name: "فاطر",        type: "m" },
  { id: 36,  name: "يس",          type: "m" },
  { id: 37,  name: "الصافات",     type: "m" },
  { id: 38,  name: "ص",           type: "m" },
  { id: 39,  name: "الزمر",       type: "m" },
  { id: 40,  name: "غافر",        type: "m" },
  { id: 41,  name: "فصلت",        type: "m" },
  { id: 42,  name: "الشورى",      type: "m" },
  { id: 43,  name: "الزخرف",      type: "m" },
  { id: 44,  name: "الدخان",      type: "m" },
  { id: 45,  name: "الجاثية",     type: "m" },
  { id: 46,  name: "الأحقاف",     type: "m" },
  { id: 47,  name: "محمد",        type: "d" },
  { id: 48,  name: "الفتح",       type: "d" },
  { id: 49,  name: "الحجرات",     type: "d" },
  { id: 50,  name: "ق",           type: "m" },
  { id: 51,  name: "الذاريات",    type: "m" },
  { id: 52,  name: "الطور",       type: "m" },
  { id: 53,  name: "النجم",       type: "m" },
  { id: 54,  name: "القمر",       type: "m" },
  { id: 55,  name: "الرحمن",      type: "d" },
  { id: 56,  name: "الواقعة",     type: "m" },
  { id: 57,  name: "الحديد",      type: "d" },
  { id: 58,  name: "المجادلة",    type: "d" },
  { id: 59,  name: "الحشر",       type: "d" },
  { id: 60,  name: "الممتحنة",    type: "d" },
  { id: 61,  name: "الصف",        type: "d" },
  { id: 62,  name: "الجمعة",      type: "d" },
  { id: 63,  name: "المنافقون",   type: "d" },
  { id: 64,  name: "التغابن",     type: "d" },
  { id: 65,  name: "الطلاق",      type: "d" },
  { id: 66,  name: "التحريم",     type: "d" },
  { id: 67,  name: "الملك",       type: "m" },
  { id: 68,  name: "القلم",       type: "m" },
  { id: 69,  name: "الحاقة",      type: "m" },
  { id: 70,  name: "المعارج",     type: "m" },
  { id: 71,  name: "نوح",         type: "m" },
  { id: 72,  name: "الجن",        type: "m" },
  { id: 73,  name: "المزمل",      type: "m" },
  { id: 74,  name: "المدثر",      type: "m" },
  { id: 75,  name: "القيامة",     type: "m" },
  { id: 76,  name: "الإنسان",     type: "d" },
  { id: 77,  name: "المرسلات",    type: "m" },
  { id: 78,  name: "النبأ",       type: "m" },
  { id: 79,  name: "النازعات",    type: "m" },
  { id: 80,  name: "عبس",         type: "m" },
  { id: 81,  name: "التكوير",     type: "m" },
  { id: 82,  name: "الانفطار",    type: "m" },
  { id: 83,  name: "المطففين",    type: "m" },
  { id: 84,  name: "الانشقاق",    type: "m" },
  { id: 85,  name: "البروج",      type: "m" },
  { id: 86,  name: "الطارق",      type: "m" },
  { id: 87,  name: "الأعلى",      type: "m" },
  { id: 88,  name: "الغاشية",     type: "m" },
  { id: 89,  name: "الفجر",       type: "m" },
  { id: 90,  name: "البلد",       type: "m" },
  { id: 91,  name: "الشمس",       type: "m" },
  { id: 92,  name: "الليل",       type: "m" },
  { id: 93,  name: "الضحى",       type: "m" },
  { id: 94,  name: "الشرح",       type: "m" },
  { id: 95,  name: "التين",       type: "m" },
  { id: 96,  name: "العلق",       type: "m" },
  { id: 97,  name: "القدر",       type: "m" },
  { id: 98,  name: "البينة",      type: "d" },
  { id: 99,  name: "الزلزلة",     type: "d" },
  { id: 100, name: "العاديات",    type: "m" },
  { id: 101, name: "القارعة",     type: "m" },
  { id: 102, name: "التكاثر",     type: "m" },
  { id: 103, name: "العصر",       type: "m" },
  { id: 104, name: "الهمزة",      type: "m" },
  { id: 105, name: "الفيل",       type: "m" },
  { id: 106, name: "قريش",        type: "m" },
  { id: 107, name: "الماعون",     type: "m" },
  { id: 108, name: "الكوثر",      type: "m" },
  { id: 109, name: "الكافرون",    type: "m" },
  { id: 110, name: "النصر",       type: "d" },
  { id: 111, name: "المسد",       type: "m" },
  { id: 112, name: "الإخلاص",     type: "m" },
  { id: 113, name: "الفلق",       type: "m" },
  { id: 114, name: "الناس",       type: "m" }
];

/* قائمة قرّاء احتياطية تعمل بدون إنترنت (نفس صيغة mp3quran).
   تُستبدل تلقائياً بالقائمة الكاملة عند توفّر الاتصال. */
window.FALLBACK_RECITERS = [
  { id: "afs",  name: "مشاري راشد العفاسي",      rewaya: "حفص عن عاصم", server: "https://server8.mp3quran.net/afs/" },
  { id: "maher",name: "ماهر المعيقلي",            rewaya: "حفص عن عاصم", server: "https://server12.mp3quran.net/maher/" },
  { id: "minsh",name: "محمد صديق المنشاوي",       rewaya: "حفص عن عاصم", server: "https://server10.mp3quran.net/minsh/" },
  { id: "sds",  name: "عبد الرحمن السديس",        rewaya: "حفص عن عاصم", server: "https://server11.mp3quran.net/sds/" },
  { id: "shur", name: "سعود الشريم",              rewaya: "حفص عن عاصم", server: "https://server7.mp3quran.net/shur/" },
  { id: "s_gmd",name: "سعد الغامدي",              rewaya: "حفص عن عاصم", server: "https://server7.mp3quran.net/s_gmd/" },
  { id: "husr", name: "محمود خليل الحصري",         rewaya: "حفص عن عاصم", server: "https://server13.mp3quran.net/husr/" },
  { id: "bsfr", name: "عبد الله بصفر",            rewaya: "حفص عن عاصم", server: "https://server6.mp3quran.net/bsfr/" }
];

/* أفضل ١٠ قرّاء (تُطابَق بالاسم مع قائمة mp3quran الكاملة).
   الترتيب = ترتيب الظهور في نافذة الاختيار. */
window.TOP_RECITER_FRAGMENTS = [
  "العفاسي",       // مشاري راشد العفاسي
  "السديس",        // عبد الرحمن السديس
  "الشريم",        // سعود الشريم
  "المعيقلي",      // ماهر المعيقلي
  "عبد الباسط",    // عبد الباسط عبد الصمد
  "المنشاوي",      // محمد صديق المنشاوي
  "الحصري",        // محمود خليل الحصري
  "الغامدي",       // سعد الغامدي
  "العجمي",        // أحمد بن علي العجمي
  "الدوسري",       // ياسر الدوسري
];

/* توزيع السور على الأجزاء الثلاثين (كل جزء = مدى السور التي يمرّ بها).
   السور الطويلة تظهر في أكثر من جزء، والتشغيل دائماً للسورة كاملة.
   range = [أول سورة, آخر سورة] ضمن الجزء. */
window.JUZ = [
  { n: 1,  range: [1, 2],    label: "" },
  { n: 2,  range: [2, 2],    label: "" },
  { n: 3,  range: [2, 3],    label: "" },
  { n: 4,  range: [3, 4],    label: "" },
  { n: 5,  range: [4, 4],    label: "" },
  { n: 6,  range: [4, 5],    label: "" },
  { n: 7,  range: [5, 6],    label: "" },
  { n: 8,  range: [6, 7],    label: "" },
  { n: 9,  range: [7, 8],    label: "" },
  { n: 10, range: [8, 9],    label: "" },
  { n: 11, range: [9, 11],   label: "" },
  { n: 12, range: [11, 12],  label: "" },
  { n: 13, range: [12, 14],  label: "" },
  { n: 14, range: [15, 16],  label: "" },
  { n: 15, range: [17, 18],  label: "" },
  { n: 16, range: [18, 20],  label: "" },
  { n: 17, range: [21, 22],  label: "" },
  { n: 18, range: [23, 25],  label: "" },
  { n: 19, range: [25, 27],  label: "" },
  { n: 20, range: [27, 29],  label: "" },
  { n: 21, range: [29, 33],  label: "" },
  { n: 22, range: [33, 36],  label: "" },
  { n: 23, range: [36, 39],  label: "" },
  { n: 24, range: [39, 41],  label: "" },
  { n: 25, range: [41, 45],  label: "" },
  { n: 26, range: [46, 51],  label: "" },
  { n: 27, range: [51, 57],  label: "" },
  { n: 28, range: [58, 66],  label: "" },
  { n: 29, range: [67, 77],  label: "جزء تبارك" },
  { n: 30, range: [78, 114], label: "جزء عمّ" },
];

/* الأرقام بالعربية للعرض */
window.toArabicDigits = function (n) {
  return String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
};

// VISION ELITE v1.3 — Omar's rule: answer options are WORDS, never numbers.
// No arithmetic/calculation questions (addition, subtraction, etc.), and no
// numeric / quantity / year / date answer options (including numbers spelled
// as words and Roman numerals). A number inside a named thing (SHA-256, 5G,
// أتاري 2600, الحرب العالمية الثانية) is textual and allowed.
// This module is the single source of truth used by the bank builder, the
// admin import validation and scripts/validate.mjs.

const DIGIT = /[\d٠-٩]/;
const LETTER = /[A-Za-zÀ-ÖØ-öø-ÿ\u0600-\u06FF]/;

// Cardinal number words (ar/fr/en) — an option that IS a number, even spelled.
const NUM_WORDS = new Set([
  'صفر','واحد','واحدة','اثنان','اثنين','اثنتان','ثلاثة','ثلاث','أربعة','أربع','خمسة','خمس','ستة','ست','سبعة','سبع','ثمانية','ثماني','تسعة','تسع','عشرة','عشر',
  'أحد','إحدى','اثنا','اثنتا','عشرون','عشرين','ثلاثون','ثلاثين','أربعون','أربعين','خمسون','خمسين','ستون','ستين','سبعون','سبعين','ثمانون','ثمانين','تسعون','تسعين',
  'مائة','مئة','مائتان','مئتان','ثلاثمائة','أربعمائة','خمسمائة','ستمائة','سبعمائة','ثمانمائة','تسعمائة','ألف','ألفان','ألفين','آلاف','مليون','ملايين','مليار','مليارات',
  'النصف','نصف','الثلث','ثلث','الربع','ربع','الخمس','خمس','السدس','السبع','الثمن','التسع','العشر','الضعف','ضعف',
  'zéro','un','une','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','vingt','trente','quarante','cinquante','soixante','cent','cents','mille','million','milliard','moitié','tiers','quart',
  'zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety','hundred','thousand','half','third','quarter',
]);
// Units / count nouns: "114 سورة", "20 سنة", "365 يوما", "300 ألف كم/ث" are quantities.
const UNIT_WORDS = new Set([
  'م','هـ','ه','سنة','سنوات','سنين','عام','أعوام','يوم','يوماً','أيام','شهر','أشهر','شهور','ساعة','ساعات','دقيقة','دقائق','ثانية','ثوانٍ','ثواني','أسبوع','أسابيع','قرن','قرون','عقد','عقود',
  'كم','كيلومتر','كيلومترات','متر','متراً','أمتار','سم','سنتيمتر','ملم','ميل','أميال','كغ','كيلوغرام','غرام','غراماً','طن','أطنان','لتر','مل','درجة','درجات','مئوية','بالمئة','بالمائة','نقطة','نقاط',
  'آية','آيات','سورة','سور','لاعب','لاعباً','لاعبين','دولة','دول','ولاية','نسمة','عضو','أعضاء','عضواً','حرف','حرفاً','حروف','كلمة','كلمات','صفحة','صفحات','مرة','مرات','دينار','ديناراً','دنانير','وحدة','وحدات','نقدية',
  'ث','غ','مول','مكعب','أمبير','فولط','فولت','أوم','واط','هرتز','باسكال','نيوتن','جول','كيلوواط','ميغابايت','غيغابايت','كيلوبايت','بايت','بت','مباراة','مباريات','هدف','أهداف','ميدالية','ميداليات','كتاب','كتب','طالب','طالباً','سكان','قنطار','هكتار','فدان','دونم','مترمربع',
  'ans','an','année','années','jours','jour','mois','heures','heure','minutes','minute','secondes','seconde','semaines','semaine','siècles','siècle','km','m','cm','mm','kg','g','litres','litre','degrés','degré','points','point','joueurs','joueur','pays','versets','verset','lettres','lettre','mots','mot','pages','page','fois','dinars','dinar','unités','unité','ampères','volts','ohms','watts','hertz','pascals','newtons','joules','mégaoctets','gigaoctets','octets','matchs','buts','médailles','livres','habitants','tonnes','tonne','mètres','mètre','kilomètres','kilomètre','semaines',
  'years','year','days','day','months','month','hours','hour','minutes','minute','seconds','second','weeks','week','centuries','century','liters','litres','degrees','degree','points','point','players','player','countries','verses','verse','letters','letter','words','word','pages','page','times','dinars','units','unit','amperes','amps','volts','ohms','watts','hertz','pascals','newtons','joules','megabytes','gigabytes','bytes','matches','goals','medals','books','inhabitants','tons','tonnes','meters','metres','kilometers','kilometres','miles','mile','people','person','students','student','members','member','surahs','surah','wilayas','wilaya','currency','female','male','millions','de','hab','min','m³',
]);
const MONTHS = new Set(['جانفي','فيفري','مارس','أفريل','أبريل','ماي','مايو','جوان','يونيو','جويلية','يوليو','أوت','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر','يناير','فبراير','إبريل','يونيه','يوليه','أغسطس','janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre','january','february','march','april','may','june','july','august','september','october','november','december']);

const stripPunct = (w) => w.replace(/[.,;:!?؟«»"“”'()[\]{}°%٪/\\|_+=*×÷·−–—²³-]/g, '').trim();
const wordsOf = (s) => String(s).trim().replace(/\//g, ' ').split(/\s+/).map(stripPunct).filter(Boolean);
const DUAL_QUANTITY = new Set(['يومين','يومان','أسبوعا','أسبوعاً','أسبوعان','شهرا','شهراً','شهران','سنتان','عامان','ساعتان','دقيقتان','ثانيتان','قلبان','نوعان','شوطان','انحرافان','مرة واحدة','مرتان']);
const NAMED_MODEL = /^(أتاري|نينتندو|بلايستيشن|إكس بوكس|سبوتنيك|فوياجر|أبولو|إكسبلورر|فانغارد|تلستار|بايونير|فيتامين|قمة كي|كي)\s+[\d٠-٩]+$/;

// Is this single answer option a number / quantity / date (not words)?
export function isNumericOption(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return true;
  // Pure numeric characters (digits + punctuation/units symbols), no letters.
  if (DIGIT.test(s) && !LETTER.test(s)) return true;
  // Roman numerals as a whole option (II, IV, XL, MMDCCXXXI...) = number in disguise.
  if (/^[IVXLCDM]{2,}$/.test(s)) return true;
  if (DUAL_QUANTITY.has(s)) return true;
  if (NAMED_MODEL.test(s)) return false;
  // Any 4-digit year inside an option makes it a date/year option.
  if (/(^|\s)(1[0-9]{3}|20[0-9]{2})(\s|$|م|هـ)/.test(s)) return true;
  // Digit + unit anywhere in a short option ("أربعة أرباع من 12 دقيقة").
  const words = wordsOf(s);
  if (words.length <= 6 && words.some((w, i) => /^[\d٠-٩]+([.,][\d٠-٩]+)?$/.test(w) && UNIT_WORDS.has((words[i + 1] || '').toLowerCase()))) return true;
  // Short phrase ending in واحد/واحدة is a count ("قلب واحد", "نوع واحد").
  if (words.length <= 3 && ['واحد','واحدة'].includes(words[words.length - 1])) return true;
  const lower = words.map((w) => w.toLowerCase());
  // Whole option is spelled-out number(s) (+ optional unit words).
  if (lower.length && lower.every((w) => NUM_WORDS.has(w) || UNIT_WORDS.has(w)) && lower.some((w) => NUM_WORDS.has(w))) return true;
  // Date option: number + month (+ year), e.g. "1 نوفمبر 1954", "12 جانفي".
  if (lower.some((w) => MONTHS.has(w)) && DIGIT.test(s) && lower.length <= 4) return true;
  // Quantity option: starts with a digit-number and the rest is only units /
  // number words / month names / numeric tokens ("114 سورة", "300 ألف كم/ث",
  // "20 قرن", "5 أمبير", "880 minutes"). Named things ("أتاري 2600",
  // "SHA-256", "5G", "Wi-Fi 6") do not start this way or carry real words.
  if (/^[+-]?[\d٠-٩]/.test(s)) {
    if (words.length === 1 && /^\d+[A-Za-z]+$/.test(s)) return false; // 5G, 4K: named tech
    const rest = lower.slice(1);
    // Compound-unit quantities: "0.5 غ/سم³", "42 كغ·م/ث", "80 hab/km²", "5 min/km".
    if (words.length <= 4 && rest.every((w) => w.length <= 5)) return true;
    const restIsQuantity = rest.every((w) => UNIT_WORDS.has(w) || NUM_WORDS.has(w) || MONTHS.has(w) || /^[\d٠-٩.,:/%°²³]+$/.test(w) || w === 'كم/ث' || w === 'م/ث' || w === 'people/km²');
    if (restIsQuantity) return true;
    // Number followed by a substantive word phrase is a named thing only if
    // the phrase has 2+ real words (e.g. "1945 نهاية الحرب" is still a date-ish
    // label — treat short number-led options as numeric when in doubt).
    if (rest.length <= 1) return true;
  }
  // Spelled number + unit/count noun: "عشرون ديناراً", "خمسة دنانير", "مائة دينار".
  const bare = lower.map((w) => (w.startsWith('و') && NUM_WORDS.has(w.slice(1)) ? w.slice(1) : w));
  if (bare.length >= 2 && NUM_WORDS.has(bare[0]) && bare.slice(1).every((w) => UNIT_WORDS.has(w) || NUM_WORDS.has(w) || /^\(.*\)$/.test(w))) return true;
  // Spelled count + count noun, short phrase: "خمسة أركان", "ثلاثة قلوب", "تسعة وتسعون اسماً".
  if (bare.length >= 2 && bare.length <= 4 && NUM_WORDS.has(bare[0])) return true;
  return false;
}

// Arithmetic / calculation stems in ar/fr/en (addition, subtraction, ...).
const ARITH_PATTERNS = [
  /ما ناتج/, /احسب/, /حساب/, /كم يساوي/, /ما قيمة\s*[\d٠-٩سx]/, /ما مربع/, /ما مكعب/, /الجذر/, /متتالية/, /المتوسط الحسابي/,
  /القاسم المشترك/, /المضاعف المشترك/, /مضروب/, /لوغاريتم/, /العدد الأولي رقم/, /بالنظام (العشري|الثنائي|الست عشري)/,
  /الأرقام الرومانية/, /chiffres romains/i, /roman numerals/i, /ست عشري/, /hexadécimal/i, /hexadecimal/i,
  /مشتقة/, /تكامل/, /إذا كان [سx]\s*[+\-×÷=]/, /ما مساحة/, /ما محيط/, /طول الوتر/, /مكملتها/, /مجموع الأعداد/,
  /جمع العددين|اطرح|اضرب|اقسم|عملية (الجمع|الطرح|الضرب|القسم)/, /نسبة مئوية من/, /كم (غراماً|كيلوغراماً|متراً|سنتيمتراً|لتراً|دقيقة|ساعة|يوماً|أسبوعاً|شهراً|سنة) في/,
  /بشفرة قيصر/, /إزاحة \d+ إلى الأمام/, /ما اليوم بعد \d+/, /بعد \d+ يوماً؟$/,
  /combien font/i, /calcule[rz]?\b/i, /que vaut/i, /racine carrée/i, /le carré de/i, /le cube de/i, /nombre suivant/i,
  /factorielle/i, /moyenne de/i, /puissance/i, /pgcd|ppcm/i, /en décimal/i, /périmètre|aire d/i, /hypoténuse/i,
  /calculate/i, /what is \d+\s*[+\-×÷*\/=]/i, /square of/i, /cube of/i, /square root/i, /next number/i, /mean of/i,
  /factorial/i, /hypotenuse/i, /supplement of/i, /sum of integers/i, /\bgcd\b|\blcm\b/i, /prime number \d/i,
  /in decimal/i, /to the power/i, /how many (metres|meters|seconds|minutes|hours|days|weeks|grams|kilograms|litres|liters) (does|do|are|is)/i,
  /what day will it be in \d+/i, /quel jour.*dans \d+ jours/i,
  // digit arithmetic expression anywhere in the stem: 12 + 5, 3 × 4, x = 7 ...
  /\d\s*[+×÷]\s*\d/, /\d\s*\/\s*\d\s*[+\-×÷=]/, /\d\s*=\s*\d/,
];
export function isArithmeticStem(text) {
  const t = String(text ?? '');
  return ARITH_PATTERNS.some((re) => re.test(t));
}

// A question is playable under v1.3 rules iff: stem is not arithmetic and
// EVERY option is textual (words/names/terms, not numbers/quantities/dates).
export function isTextualQuestion(q) {
  if (!q || !q.text || !Array.isArray(q.options) || q.options.length !== 4) return false;
  if (isArithmeticStem(q.text)) return false;
  return q.options.every((o) => !isNumericOption(o));
}
export function textualViolation(q) {
  if (!q || !q.text) return 'missing text';
  if (isArithmeticStem(q.text)) return 'arithmetic stem';
  const bad = (q.options || []).filter((o) => isNumericOption(o));
  if (bad.length) return 'numeric option: ' + bad.join(' | ');
  return null;
}

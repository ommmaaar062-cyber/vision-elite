// VISION ELITE v1.3 — textual knowledge question generator.
// Omar's core condition («شرط أساسي»): every question is written knowledge /
// culture with 4 written options in the chosen language, 1 correct + 3
// PLAUSIBLE wrong options of the SAME type (capitals with capitals, authors
// with authors, terms with terms), and a short explanation. No arithmetic,
// no numeric options (enforced again by textual.js in validate/bank).
// Questions are generated deterministically from verified fact datasets;
// distractor pools are always same-type, and per-entry repetition is capped
// across formats (direct / reverse / classification / pair-match /
// odd-one-out / which-belongs / two-clue identification).
import { isTextualQuestion } from './textual.js';
import { COUNTRIES2, GEO_FEATURES, LANDMARKS, CITIES } from './datasets-geo.js';
import { ANIMALS, PLANTS, BODY, SPACE_OBJECTS, SPORTS, DISHES } from './datasets-life.js';
import { ELEMENTS2, LANGUAGES2, WILAYA_INFO, CURRENCIES, INVENTIONS_TECH, PROVERBS } from './datasets-sci.js';
import { AUTHORS, SCIENTISTS, INVENTORS, ARTISTS, HISTORY_FIGURES, ATHLETES, CLUBS, COMPANIES } from './datasets-people.js';
import { TERMS, VOCAB_SYN, VOCAB_ANT, VOCAB_EN, VOCAB_FR, PLURALS, EN_IRREGULAR } from './datasets-terms.js';
import { SURAHS } from './datasets.js';
import { CATEGORIES } from './taxonomy.js';
import { SUBS } from './taxonomy-subs.js';
CATEGORIES.forEach((c) => { c.subs = SUBS[c.id] || []; });

export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function shuffle(arr, rand) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export class Bank5 {
  constructor(seed = 20261231) {
    this.rand = rng(seed);
    this.out = [];
    this.seen = new Set();
    this.seq = 0;
    this.correctCount = new Map();
  }
  add({ text, correct, pool, explanation, category, subcategory, difficulty, source, lang = 'ar', entryKey = null, cap = 16 }) {
    if (entryKey && (this.correctCount.get(entryKey) || 0) >= cap) return false;
    const others = [...new Set((pool || []).map(String).filter((x) => x !== String(correct)))];
    if (others.length < 3) return false;
    const distractors = shuffle(others, this.rand).slice(0, 3);
    const options = shuffle([String(correct), ...distractors], this.rand);
    const q = { id: `gen5-${++this.seq}`, text, options, correct: options.indexOf(String(correct)),
      explanation, category, subcategory, difficulty: Math.min(10, Math.max(1, difficulty)),
      source, lang, generated: true };
    const key = text.trim().toLowerCase().replace(/\s+/g, ' ') + '|' + lang;
    if (this.seen.has(key) || !isTextualQuestion(q)) { this.seq--; return false; }
    this.seen.add(key);
    if (entryKey) this.correctCount.set(entryKey, (this.correctCount.get(entryKey) || 0) + 1);
    this.out.push(q);
    return true;
  }
  addOptions({ text, options, correctIdx, explanation, category, subcategory, difficulty, source, lang = 'ar', entryKey = null, cap = 16 }) {
    if (entryKey && (this.correctCount.get(entryKey) || 0) >= cap) return false;
    const opts = shuffle(options.map((o, i) => ({ o: String(o), ok: i === correctIdx })), this.rand);
    const q = { id: `gen5-${++this.seq}`, text, options: opts.map((x) => x.o),
      correct: opts.findIndex((x) => x.ok), explanation, category, subcategory,
      difficulty: Math.min(10, Math.max(1, difficulty)), source, lang, generated: true };
    const key = text.trim().toLowerCase().replace(/\s+/g, ' ') + '|' + lang;
    if (this.seen.has(key) || new Set(q.options).size !== 4 || !isTextualQuestion(q)) { this.seq--; return false; }
    this.seen.add(key);
    if (entryKey) this.correctCount.set(entryKey, (this.correctCount.get(entryKey) || 0) + 1);
    this.out.push(q);
    return true;
  }
}

// v1.3.1 same-field distractor pools. Vocabulary datasets are ordered in
// semantic blocks of 5 (family, body, home, nature, animals, food...);
// synonym/antonym/plural/glossary lists are ordered by type/theme, so a
// window around the entry stays in the same field. Never pool globally:
// «heart» must be distracted by eye/hand/head, not village/day/sugar.
export const blockPool = (list, idx, col, size = 5) =>
  list.slice(Math.floor(idx / size) * size, Math.floor(idx / size) * size + size).map((x) => x[col]);
export const windowPool = (list, idx, col, r = 15) =>
  list.slice(Math.max(0, idx - r), idx + r + 1).map((x) => x[col]);
export const sameGroupPool = (list, pred, col, fallback) => {
  const same = list.filter(pred).map((x) => x[col]);
  return new Set(same).size >= 4 ? same : fallback;
};

export const diffFor = (idx, total, base, spread = 3) =>
  Math.min(10, Math.max(1, base + Math.floor((idx / Math.max(1, total)) * spread)));

export function pairMatch(bank, entries, { text, category, subcategory, source, difficulty = 6, perEntry = 6, lang = 'ar', explain }) {
  const bs = entries.map((e) => e.b);
  let made = 0;
  for (let round = 0; round < perEntry; round++) {
    for (const e of shuffle(entries, bank.rand)) {
      // v1.3.1: plausible distractors — mismatched pairs come from the same
      // semantic group as the correct pair when the group is big enough.
      const sameGroup = e.group !== undefined ? entries.filter((x) => x.group === e.group) : [];
      const scoped = sameGroup.length >= 4 ? sameGroup : entries;
      const truePairs = new Set(entries.map((x) => `${x.a} — ${x.b}`));
      let options = null;
      for (let attempt = 0; attempt < 8 && !options; attempt++) {
        const wrongBs = shuffle([...new Set(scoped.map((x) => x.b).filter((x) => x !== e.b))], bank.rand).slice(0, 3);
        if (wrongBs.length < 3) break;
        const others = shuffle(scoped.filter((x) => x.a !== e.a), bank.rand).slice(0, 3);
        if (others.length < 3) break;
        const opts = [`${e.a} — ${e.b}`, ...others.map((o, i) => `${o.a} — ${wrongBs[i]}`)];
        // A mismatched pair must not accidentally be a true pair.
        if (new Set(opts).size === 4 && !opts.slice(1).some((o) => truePairs.has(o))) options = opts;
      }
      if (!options) continue;
      if (bank.addOptions({ text, options, correctIdx: 0, category, subcategory, source, lang,
        difficulty: difficulty + (round >= 4 ? 1 : 0),
        explanation: explain(e), entryKey: e.key })) made++;
    }
  }
  return made;
}

export function groupQuestions(bank, entries, { textOdd, textBelongs, category, subcategory, source, perGroup = 60, lang = 'ar', explainOdd, explainBelongs }) {
  const groups = new Map();
  for (const e of entries) { if (!groups.has(e.group)) groups.set(e.group, []); groups.get(e.group).push(e); }
  const groupNames = [...groups.keys()].filter((g) => groups.get(g).length >= 3);
  let made = 0;
  for (const g of groupNames) {
    const inside = groups.get(g);
    const outside = entries.filter((e) => e.group !== g);
    if (outside.length < 3) continue;
    for (let i = 0; i < perGroup; i++) {
      const three = shuffle(inside, bank.rand).slice(0, 3);
      const odd = shuffle(outside, bank.rand)[0];
      const names1 = shuffle([...three.map((e) => e.name), odd.name], bank.rand);
      if (bank.add({ text: textOdd(g, names1), correct: odd.name, pool: names1,
        explanation: explainOdd(g, odd, three), category, subcategory, source, lang,
        difficulty: 6, entryKey: odd.key })) made++;
      const one = shuffle(inside, bank.rand)[0];
      const threeOut = shuffle(outside, bank.rand).slice(0, 3);
      const names2 = shuffle([one.name, ...threeOut.map((e) => e.name)], bank.rand);
      if (bank.add({ text: textBelongs(g, names2), correct: one.name, pool: names2,
        explanation: explainBelongs(g, one), category, subcategory, source, lang,
        difficulty: 5, entryKey: one.key })) made++;
    }
  }
  return made;
}

const SRC = {
  geo: 'الأمم المتحدة ومراجع جغرافية عامة — الدول والعواصم والقارات',
  geoFeat: 'مراجع جغرافية عامة — المعالم الطبيعية في العالم',
  landmark: 'اليونسكو ومراجع السياحة والتراث العالمي',
  city: 'مراجع جغرافية عامة — مدن العالم',
  animal: 'مراجع علم الأحياء وتصنيف الحيوانات',
  plant: 'مراجع علم النبات والزراعة',
  body: 'مراجع التشريح ووظائف الأعضاء — ثقافة صحية عامة',
  space: 'وكالة ناسا NASA ومراجع علم الفلك',
  sport: 'الاتحادات الرياضية الدولية ومراجع الرياضة',
  dish: 'مراجع المطابخ العالمية والتراث الغذائي',
  element: 'الاتحاد الدولي للكيمياء البحتة والتطبيقية IUPAC — الجدول الدوري',
  language: 'مراجع اللسانيات — عائلات اللغات وأنظمة الكتابة',
  wilaya: 'الجريدة الرسمية للجمهورية الجزائرية — التقسيم الإداري والجغرافيا الجزائرية',
  currency: 'صندوق النقد الدولي — عملات الدول',
  invention: 'مراجع تاريخ الاختراعات والتكنولوجيا',
  proverb: 'معاجم الأمثال والحكم العربية',
  author: 'مراجع الأدب العالمي والعربي — المؤلفات والمؤلفون',
  scientist: 'مراجع تاريخ العلوم — العلماء واكتشافاتهم',
  inventor: 'مراجع تاريخ الاختراعات والمخترعين',
  artist: 'مراجع تاريخ الفنون — الأعمال والفنانون',
  history: 'مراجع التاريخ العام — الشخصيات والعصور',
  athlete: 'مراجع الرياضة العالمية — الرياضيون والمنتخبات',
  club: 'مراجع كرة القدم والأندية العالمية',
  company: 'مراجع الاقتصاد والأعمال — الشركات العالمية',
  term: 'معاجم ومراجع متخصصة في المجال',
  vocab: 'معاجم اللغة العربية — المترادفات والأضداد والمفردات',
  surah: 'المصحف الشريف وكتب علوم القرآن',
};
const joinNames = (names) => names.join('، ');

function geoFamilies(b) {
  const C = COUNTRIES2;
  const caps = C.map((c) => c[1]); const names = C.map((c) => c[0]);
  const conts = [...new Set(C.map((c) => c[2]))]; const curs = C.map((c) => c[3]);
  const langs = [...new Set(C.map((c) => c[4]))]; const regions = [...new Set(C.map((c) => c[5]))];
  C.forEach((c, i) => {
    const [name, cap, cont, cur, lang, region] = c; const key = 'country:' + name;
    const d = diffFor(i, C.length, 2, 3);
    b.add({ text: `ما عاصمة دولة ${name}؟`, correct: cap, pool: C.filter((x) => x[2] === cont).map((x) => x[1]), category: 'geography', subcategory: 'الدول والعواصم', difficulty: d, source: SRC.geo, entryKey: key,
      explanation: `عاصمة ${name} هي ${cap}، وتقع في قارة ${cont}.` });
    b.add({ text: `مدينة ${cap} هي عاصمة أي دولة؟`, correct: name, pool: C.filter((x) => x[2] === cont).map((x) => x[0]), category: 'geography', subcategory: 'الدول والعواصم', difficulty: d + 1, source: SRC.geo, entryKey: key,
      explanation: `${cap} هي عاصمة ${name}.` });
    b.add({ text: `في أي قارة تقع دولة ${name}؟`, correct: cont, pool: conts, category: 'geography', subcategory: 'القارات', difficulty: Math.max(1, d - 1), source: SRC.geo, entryKey: key,
      explanation: `تقع ${name} في قارة ${cont}، في منطقة ${region}.` });
    b.add({ text: `ما عملة دولة ${name}؟`, correct: cur, pool: C.filter((x) => x[2] === cont).map((x) => x[3]), category: 'geography', subcategory: 'الجغرافيا الاقتصادية', difficulty: d + 2, source: SRC.currency, entryKey: key,
      explanation: `عملة ${name} هي ${cur}.` });
    b.add({ text: `ما اللغة الرسمية أو الرئيسية في دولة ${name}؟`, correct: lang, pool: langs, category: 'geography', subcategory: 'الجغرافيا السياسية', difficulty: d + 2, source: SRC.geo, entryKey: key,
      explanation: `اللغة الرسمية أو الرئيسية في ${name} هي ${lang}.` });
    b.add({ text: `إلى أي منطقة جغرافية تنتمي دولة ${name}؟`, correct: region, pool: regions, category: 'geography', subcategory: 'القارات', difficulty: d + 3, source: SRC.geo, entryKey: key,
      explanation: `تنتمي ${name} إلى منطقة ${region} في قارة ${cont}.` });
    b.add({ text: `دولة عاصمتها ${cap} وعملتها ${cur}، ما هي؟`, correct: name, pool: C.filter((x) => x[2] === cont).map((x) => x[0]), category: 'geography', subcategory: 'الدول والعواصم', difficulty: d + 4, source: SRC.geo, entryKey: key,
      explanation: `الدولة هي ${name}: عاصمتها ${cap} وعملتها ${cur}.` });
  });
  pairMatch(b, C.map((c) => ({ a: c[0], b: c[1], group: c[2], key: 'country:' + c[0] })),
    { text: 'أي زوج (دولة — عاصمة) صحيح؟', category: 'geography', subcategory: 'الدول والعواصم', source: SRC.geo, difficulty: 5, perEntry: 6,
      explain: (e) => `الزوج الصحيح: ${e.a} — عاصمتها ${e.b}.` });
  pairMatch(b, C.map((c) => ({ a: c[0], b: c[3], group: c[2], key: 'country:' + c[0] })),
    { text: 'أي زوج (دولة — عملة) صحيح؟', category: 'geography', subcategory: 'الجغرافيا الاقتصادية', source: SRC.currency, difficulty: 6, perEntry: 4,
      explain: (e) => `الزوج الصحيح: ${e.a} — عملتها ${e.b}.` });
  groupQuestions(b, C.map((c) => ({ name: c[0], group: c[2], key: 'country:' + c[0] })),
    { textOdd: (g, ns) => `أي دولة من التالية لا تقع في قارة ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي دولة من التالية تقع في قارة ${g}: ${joinNames(ns)}؟`,
      category: 'geography', subcategory: 'القارات', source: SRC.geo, perGroup: 260,
      explainOdd: (g, odd) => `${odd.name} لا تقع في قارة ${g}، بينما الدول الأخرى تقع فيها.`,
      explainBelongs: (g, one) => `${one.name} هي الدولة التي تقع في قارة ${g} من بين الخيارات.` });
  groupQuestions(b, C.map((c) => ({ name: c[0], group: c[4], key: 'country:' + c[0] })),
    { textOdd: (g, ns) => `أي دولة من التالية ليست لغتها الرسمية أو الرئيسية ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي دولة من التالية لغتها الرسمية أو الرئيسية ${g}: ${joinNames(ns)}؟`,
      category: 'geography', subcategory: 'الجغرافيا السياسية', source: SRC.geo, perGroup: 40,
      explainOdd: (g, odd) => `لغة ${odd.name} الرسمية أو الرئيسية ليست ${g}.`,
      explainBelongs: (g, one) => `اللغة الرسمية أو الرئيسية في ${one.name} هي ${g}.` });

  const F = GEO_FEATURES;
  const types = [...new Set(F.map((f) => f[1]))];
  const subForType = (t) => (['بحر', 'محيط', 'مضيق'].includes(t) ? 'البحار والمحيطات' : 'الجبال والأنهار');
  F.forEach((f, i) => {
    const [name, type, cont, country] = f; const key = 'geofeat:' + name; const d = diffFor(i, F.length, 3, 3);
    b.add({ text: `ما نوع المعلم الطبيعي «${name}»؟`, correct: type, pool: types, category: 'geography', subcategory: subForType(type), difficulty: d, source: SRC.geoFeat, entryKey: key,
      explanation: `«${name}» هو ${type} يقع في قارة ${cont}.` });
    b.add({ text: `في أي قارة يقع «${name}»؟`, correct: cont, pool: conts, category: 'geography', subcategory: 'القارات', difficulty: d, source: SRC.geoFeat, entryKey: key,
      explanation: `يقع «${name}» (${type}) في قارة ${cont}.` });
    if (country && country !== '—') b.add({ text: `«${name}» (${type}) يرتبط أساساً بأي دولة؟`, correct: country, pool: COUNTRIES2.filter((x) => x[2] === cont).map((x) => x[0]), category: 'geography', subcategory: subForType(type), difficulty: d + 2, source: SRC.geoFeat, entryKey: key,
      explanation: `يرتبط «${name}» أساساً بدولة ${country} في قارة ${cont}.` });
  });
  pairMatch(b, F.map((f) => ({ a: f[0], b: f[1], group: f[1], key: 'geofeat:' + f[0] })),
    { text: 'أي زوج (معلم طبيعي — نوعه) صحيح؟', category: 'geography', subcategory: 'الجبال والأنهار', source: SRC.geoFeat, difficulty: 5, perEntry: 5,
      explain: (e) => `الزوج الصحيح: «${e.a}» هو ${e.b}.` });
  groupQuestions(b, F.map((f) => ({ name: f[0], group: f[1], key: 'geofeat:' + f[0] })),
    { textOdd: (g, ns) => `أي معلم طبيعي من التالية ليس ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي معلم طبيعي من التالية هو ${g}: ${joinNames(ns)}؟`,
      category: 'geography', subcategory: 'الجبال والأنهار', source: SRC.geoFeat, perGroup: 90,
      explainOdd: (g, odd) => `«${odd.name}» ليس ${g}، بينما المعالم الأخرى من هذا النوع.`,
      explainBelongs: (g, one) => `«${one.name}» هو ${g} من بين الخيارات.` });

  const LM = LANDMARKS;
  const lmTypes = [...new Set(LM.map((l) => l[3]))];
  LM.forEach((l, i) => {
    const [name, city, country, type] = l; const key = 'landmark:' + name; const d = diffFor(i, LM.length, 3, 3);
    b.add({ text: `في أي مدينة يقع معلم «${name}»؟`, correct: city, pool: LM.map((x) => x[1]), category: 'geography', subcategory: 'المعالم السياحية', difficulty: d, source: SRC.landmark, entryKey: key,
      explanation: `يقع «${name}» في مدينة ${city} بدولة ${country}.` });
    b.add({ text: `معلم «${name}» الشهير يوجد في أي دولة؟`, correct: country, pool: names, category: 'geography', subcategory: 'المعالم السياحية', difficulty: d, source: SRC.landmark, entryKey: key,
      explanation: `يوجد «${name}» في ${city}، ${country}.` });
    b.add({ text: `ما نوع معلم «${name}»؟`, correct: type, pool: lmTypes, category: 'geography', subcategory: 'المعالم السياحية', difficulty: d + 1, source: SRC.landmark, entryKey: key,
      explanation: `«${name}» هو ${type} في ${city}، ${country}.` });
  });
  pairMatch(b, LM.map((l) => ({ a: l[0], b: l[2], group: l[3], key: 'landmark:' + l[0] })),
    { text: 'أي زوج (معلم شهير — دولة) صحيح؟', category: 'geography', subcategory: 'المعالم السياحية', source: SRC.landmark, difficulty: 5, perEntry: 6,
      explain: (e) => `الزوج الصحيح: «${e.a}» يوجد في ${e.b}.` });
  groupQuestions(b, LM.map((l) => ({ name: l[0], group: l[3], key: 'landmark:' + l[0] })),
    { textOdd: (g, ns) => `أي معلم من التالية ليس ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي معلم من التالية هو ${g}: ${joinNames(ns)}؟`,
      category: 'geography', subcategory: 'المعالم السياحية', source: SRC.landmark, perGroup: 50,
      explainOdd: (g, odd) => `«${odd.name}» ليس ${g}.`,
      explainBelongs: (g, one) => `«${one.name}» هو ${g} من بين الخيارات.` });

  const CT = CITIES;
  CT.forEach((c, i) => {
    const [city, country, cont] = c; const key = 'city:' + city; const d = diffFor(i, CT.length, 3, 3);
    b.add({ text: `مدينة ${city} تقع في أي دولة؟`, correct: country, pool: COUNTRIES2.filter((x) => x[2] === cont).map((x) => x[0]), category: 'geography', subcategory: 'الدول والعواصم', difficulty: d, source: SRC.city, entryKey: key,
      explanation: `تقع مدينة ${city} في دولة ${country} بقارة ${cont}.` });
    b.add({ text: `في أي قارة تقع مدينة ${city}؟`, correct: cont, pool: conts, category: 'geography', subcategory: 'القارات', difficulty: d, source: SRC.city, entryKey: key,
      explanation: `تقع ${city} (${country}) في قارة ${cont}.` });
  });
  pairMatch(b, CT.map((c) => ({ a: c[0], b: c[1], group: c[2], key: 'city:' + c[0] })),
    { text: 'أي زوج (مدينة — دولة) صحيح؟', category: 'geography', subcategory: 'الدول والعواصم', source: SRC.city, difficulty: 5, perEntry: 6,
      explain: (e) => `الزوج الصحيح: مدينة ${e.a} تقع في ${e.b}.` });
}

function lifeFamilies(b) {
  const A = ANIMALS;
  const classes = [...new Set(A.map((a) => a[1]))];
  const diets = [...new Set(A.map((a) => a[2]))];
  const habitats = [...new Set(A.map((a) => a[3]))];
  A.forEach((a, i) => {
    const [name, cls, diet, habitat] = a; const key = 'animal:' + name; const d = diffFor(i, A.length, 2, 3);
    b.add({ text: `إلى أي صنف من الحيوانات ينتمي ${name}؟`, correct: cls, pool: classes, category: 'sciences', subcategory: 'البيولوجيا', difficulty: d, source: SRC.animal, entryKey: key,
      explanation: `${name} من ${cls}، وهو ${diet} يعيش غالباً في ${habitat}.` });
    b.add({ text: `ما نوع غذاء ${name}؟`, correct: diet, pool: diets, category: 'sciences', subcategory: 'البيولوجيا', difficulty: d + 1, source: SRC.animal, entryKey: key,
      explanation: `${name} ${diet}، وموطنه الغالب ${habitat}.` });
    b.add({ text: `أين يعيش ${name} غالباً؟`, correct: habitat, pool: habitats, category: 'sciences', subcategory: 'علوم الطبيعة', difficulty: d + 1, source: SRC.animal, entryKey: key,
      explanation: `يعيش ${name} غالباً في ${habitat}، وهو من ${cls}.` });
    b.add({ text: `حيوان من ${cls}، ${diet}، يعيش غالباً في ${habitat}، ما هو؟`, correct: name, pool: A.filter((x) => x[1] === cls).map((x) => x[0]),
      category: 'sciences', subcategory: 'البيولوجيا', difficulty: d + 4, source: SRC.animal, entryKey: key,
      explanation: `الحيوان هو ${name}: من ${cls}، ${diet}، يعيش غالباً في ${habitat}.` });
  });
  pairMatch(b, A.map((a) => ({ a: a[0], b: a[1], group: a[1], key: 'animal:' + a[0] })),
    { text: 'أي زوج (حيوان — صنفه) صحيح؟', category: 'sciences', subcategory: 'البيولوجيا', source: SRC.animal, difficulty: 5, perEntry: 6,
      explain: (e) => `الزوج الصحيح: ${e.a} من ${e.b}.` });
  groupQuestions(b, A.map((a) => ({ name: a[0], group: a[1], key: 'animal:' + a[0] })),
    { textOdd: (g, ns) => `أي حيوان من التالية ليس من ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي حيوان من التالية هو من ${g}: ${joinNames(ns)}؟`,
      category: 'sciences', subcategory: 'البيولوجيا', source: SRC.animal, perGroup: 140,
      explainOdd: (g, odd) => `${odd.name} ليس من ${g}، بينما الحيوانات الأخرى منها.`,
      explainBelongs: (g, one) => `${one.name} هو الحيوان الذي ينتمي إلى ${g} من بين الخيارات.` });
  groupQuestions(b, A.map((a) => ({ name: a[0], group: a[2], key: 'animal:' + a[0] })),
    { textOdd: (g, ns) => `أي حيوان من التالية ليس ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي حيوان من التالية هو ${g}: ${joinNames(ns)}؟`,
      category: 'sciences', subcategory: 'علوم الطبيعة', source: SRC.animal, perGroup: 80,
      explainOdd: (g, odd) => `${odd.name} ليس ${g}.`,
      explainBelongs: (g, one) => `${one.name} هو ${g} من بين الخيارات.` });

  const P = PLANTS;
  const pTypes = [...new Set(P.map((p) => p[1]))]; const pParts = [...new Set(P.map((p) => p[2]))];
  P.forEach((p, i) => {
    const [name, type, part] = p; const key = 'plant:' + name; const d = diffFor(i, P.length, 3, 3);
    b.add({ text: `إلى أي نوع من النباتات تنتمي «${name}»؟`, correct: type, pool: pTypes, category: 'sciences', subcategory: 'علوم الطبيعة', difficulty: d, source: SRC.plant, entryKey: key,
      explanation: `«${name}» من ${type}، والجزء المستعمل منها غالباً هو ${part}.` });
    b.add({ text: `ما الجزء الذي يؤكل أو يستعمل غالباً من نبات «${name}»؟`, correct: part, pool: pParts, category: 'sciences', subcategory: 'علوم الطبيعة', difficulty: d + 1, source: SRC.plant, entryKey: key,
      explanation: `الجزء المستعمل غالباً من «${name}» هو ${part}.` });
  });
  pairMatch(b, P.map((p) => ({ a: p[0], b: p[1], group: p[1], key: 'plant:' + p[0] })),
    { text: 'أي زوج (نبات — نوعه) صحيح؟', category: 'sciences', subcategory: 'علوم الطبيعة', source: SRC.plant, difficulty: 5, perEntry: 6,
      explain: (e) => `الزوج الصحيح: «${e.a}» من ${e.b}.` });
  groupQuestions(b, P.map((p) => ({ name: p[0], group: p[1], key: 'plant:' + p[0] })),
    { textOdd: (g, ns) => `أي نبات من التالية ليس من ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي نبات من التالية هو من ${g}: ${joinNames(ns)}؟`,
      category: 'sciences', subcategory: 'علوم الطبيعة', source: SRC.plant, perGroup: 60,
      explainOdd: (g, odd) => `«${odd.name}» ليس من ${g}.`,
      explainBelongs: (g, one) => `«${one.name}» هو النبات الذي ينتمي إلى ${g} من بين الخيارات.` });

  const BD = BODY;
  const systems = [...new Set(BD.map((x) => x[1]))];
  BD.forEach((x, i) => {
    const [organ, system, fn] = x; const key = 'body:' + organ; const d = diffFor(i, BD.length, 3, 3);
    b.add({ text: `إلى أي جهاز في جسم الإنسان ينتمي ${organ}؟`, correct: system, pool: systems, category: 'health', subcategory: 'جسم الإنسان', difficulty: d, source: SRC.body, entryKey: key,
      explanation: `ينتمي ${organ} إلى ${system}، ووظيفته ${fn}.` });
    b.add({ text: `ما وظيفة ${organ} في جسم الإنسان؟`, correct: fn, pool: sameGroupPool(BD, (y) => y[1] === system, 2, BD.map((y) => y[2])), category: 'health', subcategory: 'جسم الإنسان', difficulty: d + 2, source: SRC.body, entryKey: key,
      explanation: `وظيفة ${organ} هي ${fn}، وهو من ${system}.` });
    b.add({ text: `عضو في جسم الإنسان وظيفته ${fn}، ما هو؟`, correct: organ, pool: sameGroupPool(BD, (y) => y[1] === system, 0, BD.map((y) => y[0])), category: 'health', subcategory: 'جسم الإنسان', difficulty: d + 3, source: SRC.body, entryKey: key,
      explanation: `العضو هو ${organ}، من ${system}.` });
  });
  pairMatch(b, BD.map((x) => ({ a: x[0], b: x[1], group: x[1], key: 'body:' + x[0] })),
    { text: 'أي زوج (عضو — جهاز الجسم) صحيح؟', category: 'health', subcategory: 'جسم الإنسان', source: SRC.body, difficulty: 5, perEntry: 6,
      explain: (e) => `الزوج الصحيح: ${e.a} ينتمي إلى ${e.b}.` });
  groupQuestions(b, BD.map((x) => ({ name: x[0], group: x[1], key: 'body:' + x[0] })),
    { textOdd: (g, ns) => `أي عضو من التالية لا ينتمي إلى ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي عضو من التالية ينتمي إلى ${g}: ${joinNames(ns)}؟`,
      category: 'health', subcategory: 'جسم الإنسان', source: SRC.body, perGroup: 40,
      explainOdd: (g, odd) => `${odd.name} لا ينتمي إلى ${g}.`,
      explainBelongs: (g, one) => `${one.name} هو العضو الذي ينتمي إلى ${g} من بين الخيارات.` });

  const SP = SPACE_OBJECTS;
  const spTypes = [...new Set(SP.map((s) => s[1]))];
  const subSpace = (t) => (t === 'كوكب' || t === 'كوكب قزم' ? 'الكواكب والمجموعة الشمسية' : t === 'قمر' ? 'القمر والكسوف والخسوف' : 'النجوم والمجرات');
  SP.forEach((s, i) => {
    const [name, type, feature] = s; const key = 'space:' + name; const d = diffFor(i, SP.length, 3, 3);
    b.add({ text: `ما نوع الجرم السماوي «${name}»؟`, correct: type, pool: spTypes, category: 'space', subcategory: subSpace(type), difficulty: d, source: SRC.space, entryKey: key,
      explanation: `«${name}» هو ${type}، ويتميز بأنه ${feature}.` });
    b.add({ text: `جرم سماوي يتميز بأنه ${feature}، ما هو؟`, correct: name, pool: sameGroupPool(SP, (x) => x[1] === type, 0, SP.map((x) => x[0])), category: 'space', subcategory: subSpace(type), difficulty: d + 3, source: SRC.space, entryKey: key,
      explanation: `الجرم هو «${name}» (${type}): ${feature}.` });
  });
  pairMatch(b, SP.map((s) => ({ a: s[0], b: s[1], group: s[1], key: 'space:' + s[0] })),
    { text: 'أي زوج (جرم سماوي — نوعه) صحيح؟', category: 'space', subcategory: 'النجوم والمجرات', source: SRC.space, difficulty: 5, perEntry: 6,
      explain: (e) => `الزوج الصحيح: «${e.a}» هو ${e.b}.` });
  groupQuestions(b, SP.map((s) => ({ name: s[0], group: s[1], key: 'space:' + s[0] })),
    { textOdd: (g, ns) => `أي جرم سماوي من التالية ليس ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي جرم سماوي من التالية هو ${g}: ${joinNames(ns)}؟`,
      category: 'space', subcategory: 'الكواكب والمجموعة الشمسية', source: SRC.space, perGroup: 50,
      explainOdd: (g, odd) => `«${odd.name}» ليس ${g}.`,
      explainBelongs: (g, one) => `«${one.name}» هو ${g} من بين الخيارات.` });

  const ST = SPORTS;
  const kinds = [...new Set(ST.map((s) => s[1]))];
  const venues = [...new Set(ST.map((s) => s[2]))];
  const subSport = (name, kind) => (name.includes('كرة القدم') ? 'كرة القدم' : name.includes('كرة السلة') ? 'كرة السلة'
    : name.includes('كرة اليد') ? 'كرة اليد' : name.includes('التنس') ? 'التنس'
    : kind === 'رياضة قتالية' ? 'الرياضات القتالية' : kind === 'رياضة مائية' ? 'السباحة' : 'تاريخ الرياضة');
  ST.forEach((s, i) => {
    const [name, kind, venue, equip] = s; const key = 'sport:' + name; const d = diffFor(i, ST.length, 2, 3);
    b.add({ text: `إلى أي نوع من الرياضات تنتمي رياضة ${name}؟`, correct: kind, pool: kinds, category: 'sport', subcategory: subSport(name, kind), difficulty: d, source: SRC.sport, entryKey: key,
      explanation: `رياضة ${name} هي ${kind} تُمارس غالباً في ${venue}.` });
    b.add({ text: `أين تُمارس رياضة ${name} غالباً؟`, correct: venue, pool: venues, category: 'sport', subcategory: subSport(name, kind), difficulty: d + 1, source: SRC.sport, entryKey: key,
      explanation: `تُمارس رياضة ${name} غالباً في ${venue}، وأداتها الأساسية ${equip}.` });
    b.add({ text: `ما الأداة أو المعدات الأساسية في رياضة ${name}؟`, correct: equip, pool: ST.map((x) => x[3]), category: 'sport', subcategory: subSport(name, kind), difficulty: d + 2, source: SRC.sport, entryKey: key,
      explanation: `الأداة الأساسية في رياضة ${name} هي ${equip}.` });
  });
  pairMatch(b, ST.map((s) => ({ a: s[0], b: s[1], group: s[1], key: 'sport:' + s[0] })),
    { text: 'أي زوج (رياضة — نوعها) صحيح؟', category: 'sport', subcategory: 'تاريخ الرياضة', source: SRC.sport, difficulty: 5, perEntry: 6,
      explain: (e) => `الزوج الصحيح: رياضة ${e.a} هي ${e.b}.` });
  groupQuestions(b, ST.map((s) => ({ name: s[0], group: s[1], key: 'sport:' + s[0] })),
    { textOdd: (g, ns) => `أي رياضة من التالية ليست ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي رياضة من التالية هي ${g}: ${joinNames(ns)}؟`,
      category: 'sport', subcategory: 'القوانين الرياضية', source: SRC.sport, perGroup: 60,
      explainOdd: (g, odd) => `رياضة ${odd.name} ليست ${g}.`,
      explainBelongs: (g, one) => `رياضة ${one.name} هي ${g} من بين الخيارات.` });

  const D = DISHES;
  const dishCountries = [...new Set(D.map((x) => x[1]))];
  const ingredients = [...new Set(D.map((x) => x[2]))];
  D.forEach((x, i) => {
    const [name, country, ingredient] = x; const key = 'dish:' + name; const d = diffFor(i, D.length, 3, 3);
    b.add({ text: `طبق «${name}» الشهير يعود أصله إلى أي دولة؟`, correct: country, pool: dishCountries, category: 'culture', subcategory: 'المعرفة اليومية', difficulty: d, source: SRC.dish, entryKey: key,
      explanation: `يعود أصل طبق «${name}» إلى ${country}، ومكونه الأساسي ${ingredient}.` });
    b.add({ text: `ما المكون الأساسي في طبق «${name}»؟`, correct: ingredient, pool: ingredients, category: 'culture', subcategory: 'المعرفة اليومية', difficulty: d + 1, source: SRC.dish, entryKey: key,
      explanation: `المكون الأساسي في طبق «${name}» (${country}) هو ${ingredient}.` });
  });
  pairMatch(b, D.map((x) => ({ a: x[0], b: x[1], group: x[2], key: 'dish:' + x[0] })),
    { text: 'أي زوج (طبق شهير — دولة أصله) صحيح؟', category: 'culture', subcategory: 'المعرفة اليومية', source: SRC.dish, difficulty: 5, perEntry: 6,
      explain: (e) => `الزوج الصحيح: طبق «${e.a}» يعود أصله إلى ${e.b}.` });
  groupQuestions(b, D.map((x) => ({ name: x[0], group: x[2], key: 'dish:' + x[0] })),
    { textOdd: (g, ns) => `أي طبق من التالية مكونه الأساسي ليس ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي طبق من التالية مكونه الأساسي ${g}: ${joinNames(ns)}؟`,
      category: 'culture', subcategory: 'المعرفة اليومية', source: SRC.dish, perGroup: 40,
      explainOdd: (g, odd) => `المكون الأساسي في طبق «${odd.name}» ليس ${g}.`,
      explainBelongs: (g, one) => `المكون الأساسي في طبق «${one.name}» هو ${g}.` });
}

function sciFamilies(b) {
  const E = ELEMENTS2;
  const types = [...new Set(E.map((e) => e[4]))];
  const states = [...new Set(E.map((e) => e[5]))];
  E.forEach((e, i) => {
    const [sym, ar, fr, en, type, state] = e; const key = 'element:' + sym; const d = diffFor(i, E.length, 3, 4);
    b.add({ text: `ما العنصر الكيميائي الذي رمزه ${sym}؟`, correct: ar, pool: E.map((x) => x[1]), category: 'sciences', subcategory: 'الكيمياء', difficulty: d, source: SRC.element, entryKey: key,
      explanation: `الرمز ${sym} يدل على عنصر ${ar}، وهو ${type} حالته ${state} في درجة حرارة الغرفة.` });
    b.add({ text: `ما الرمز الكيميائي لعنصر ${ar}؟`, correct: sym, pool: E.map((x) => x[0]), category: 'sciences', subcategory: 'الكيمياء', difficulty: d, source: SRC.element, entryKey: key,
      explanation: `الرمز الكيميائي لعنصر ${ar} هو ${sym}.` });
    b.add({ text: `إلى أي صنف ينتمي عنصر ${ar} في الجدول الدوري؟`, correct: type, pool: types, category: 'sciences', subcategory: 'الكيمياء', difficulty: d + 2, source: SRC.element, entryKey: key,
      explanation: `ينتمي عنصر ${ar} (${sym}) إلى صنف ${type}.` });
    b.add({ text: `ما حالة عنصر ${ar} في درجة حرارة الغرفة؟`, correct: state, pool: states, category: 'sciences', subcategory: 'الكيمياء', difficulty: d + 1, source: SRC.element, entryKey: key,
      explanation: `عنصر ${ar} (${sym}) حالته ${state} في درجة حرارة الغرفة.` });
    // fr/en versions with options in the chosen language
    b.add({ text: `Quel élément chimique a pour symbole ${sym} ?`, correct: fr, pool: E.map((x) => x[2]), category: 'sciences', subcategory: 'الكيمياء', difficulty: d, source: SRC.element, lang: 'fr', entryKey: key,
      explanation: `Le symbole ${sym} désigne l'élément ${fr}.` });
    b.add({ text: `Which chemical element has the symbol ${sym}?`, correct: en, pool: E.map((x) => x[3]), category: 'sciences', subcategory: 'الكيمياء', difficulty: d, source: SRC.element, lang: 'en', entryKey: key,
      explanation: `The symbol ${sym} stands for the element ${en}.` });
    b.add({ text: `Quel est le symbole chimique de l'élément ${fr} ?`, correct: sym, pool: E.map((x) => x[0]), category: 'sciences', subcategory: 'الكيمياء', difficulty: d, source: SRC.element, lang: 'fr', entryKey: key,
      explanation: `Le symbole chimique de ${fr} est ${sym}.` });
    b.add({ text: `What is the chemical symbol of ${en}?`, correct: sym, pool: E.map((x) => x[0]), category: 'sciences', subcategory: 'الكيمياء', difficulty: d, source: SRC.element, lang: 'en', entryKey: key,
      explanation: `The chemical symbol of ${en} is ${sym}.` });
  });
  pairMatch(b, E.map((e) => ({ a: e[1], b: e[0], group: e[4], key: 'element:' + e[0] })),
    { text: 'أي زوج (عنصر كيميائي — رمزه) صحيح؟', category: 'sciences', subcategory: 'الكيمياء', source: SRC.element, difficulty: 5, perEntry: 5,
      explain: (e) => `الزوج الصحيح: عنصر ${e.a} رمزه ${e.b}.` });
  groupQuestions(b, E.map((e) => ({ name: e[1], group: e[4], key: 'element:' + e[0] })),
    { textOdd: (g, ns) => `أي عنصر كيميائي من التالية ليس ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي عنصر كيميائي من التالية هو ${g}: ${joinNames(ns)}؟`,
      category: 'sciences', subcategory: 'الكيمياء', source: SRC.element, perGroup: 70,
      explainOdd: (g, odd) => `عنصر ${odd.name} ليس ${g}.`,
      explainBelongs: (g, one) => `عنصر ${one.name} هو ${g} من بين الخيارات.` });

  const L = LANGUAGES2;
  const families = [...new Set(L.map((x) => x[1]))];
  const scripts = [...new Set(L.map((x) => x[2]))];
  L.forEach((x, i) => {
    const [name, family, script, country] = x; const key = 'language:' + name; const d = diffFor(i, L.length, 4, 3);
    b.add({ text: `إلى أي عائلة لغوية تنتمي لغة ${name}؟`, correct: family, pool: families, category: 'languages', subcategory: 'عائلات اللغات', difficulty: d, source: SRC.language, entryKey: key,
      explanation: `تنتمي لغة ${name} إلى العائلة ${family}، وتُكتب أساساً بالخط ${script}.` });
    b.add({ text: `بأي خط تُكتب لغة ${name} أساساً؟`, correct: script, pool: scripts, category: 'languages', subcategory: 'الخط والكتابة', difficulty: d, source: SRC.language, entryKey: key,
      explanation: `تُكتب لغة ${name} أساساً بالخط ${script}.` });
    b.add({ text: `لغة ${name} هي لغة رئيسية في أي دولة من هذه الدول؟`, correct: country, pool: COUNTRIES2.map((c) => c[0]), category: 'languages', subcategory: 'لغات العالم', difficulty: d + 1, source: SRC.language, entryKey: key,
      explanation: `لغة ${name} لغة رئيسية في ${country}.` });
  });
  pairMatch(b, L.map((x) => ({ a: x[0], b: x[1], group: x[1], key: 'language:' + x[0] })),
    { text: 'أي زوج (لغة — عائلتها اللغوية) صحيح؟', category: 'languages', subcategory: 'عائلات اللغات', source: SRC.language, difficulty: 6, perEntry: 5,
      explain: (e) => `الزوج الصحيح: لغة ${e.a} تنتمي إلى العائلة ${e.b}.` });
  groupQuestions(b, L.map((x) => ({ name: x[0], group: x[1], key: 'language:' + x[0] })),
    { textOdd: (g, ns) => `أي لغة من التالية لا تنتمي إلى العائلة ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي لغة من التالية تنتمي إلى العائلة ${g}: ${joinNames(ns)}؟`,
      category: 'languages', subcategory: 'عائلات اللغات', source: SRC.language, perGroup: 50,
      explainOdd: (g, odd) => `لغة ${odd.name} لا تنتمي إلى العائلة ${g}.`,
      explainBelongs: (g, one) => `لغة ${one.name} تنتمي إلى العائلة ${g}.` });
  groupQuestions(b, L.map((x) => ({ name: x[0], group: x[2], key: 'language:' + x[0] })),
    { textOdd: (g, ns) => `أي لغة من التالية لا تُكتب أساساً بالخط ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي لغة من التالية تُكتب أساساً بالخط ${g}: ${joinNames(ns)}؟`,
      category: 'languages', subcategory: 'الخط والكتابة', source: SRC.language, perGroup: 40,
      explainOdd: (g, odd) => `لغة ${odd.name} لا تُكتب أساساً بالخط ${g}.`,
      explainBelongs: (g, one) => `لغة ${one.name} تُكتب أساساً بالخط ${g}.` });

  const W = WILAYA_INFO;
  const wRegions = [...new Set(W.map((w) => w[1]))];
  const zones = [...new Set(W.map((w) => w[2]))];
  W.forEach((w, i) => {
    const [name, region, zone] = w; const key = 'wilaya:' + name; const d = diffFor(i, W.length, 3, 3);
    b.add({ text: `إلى أي منطقة جغرافية في الجزائر تنتمي ولاية ${name}؟`, correct: region, pool: wRegions, category: 'algeria', subcategory: 'الولايات الجزائرية', difficulty: d, source: SRC.wilaya, entryKey: key,
      explanation: `تنتمي ولاية ${name} إلى منطقة ${region}، وهي ولاية ${zone}.` });
    b.add({ text: `ولاية ${name} الجزائرية هي ولاية ساحلية أم داخلية أم صحراوية؟`, correct: zone, pool: zones, category: 'algeria', subcategory: 'الولايات الجزائرية', difficulty: d, source: SRC.wilaya, entryKey: key,
      explanation: `ولاية ${name} ولاية ${zone} في منطقة ${region}.` });
  });
  pairMatch(b, W.map((w) => ({ a: w[0], b: w[1], group: w[1], key: 'wilaya:' + w[0] })),
    { text: 'أي زوج (ولاية جزائرية — منطقتها) صحيح؟', category: 'algeria', subcategory: 'الولايات الجزائرية', source: SRC.wilaya, difficulty: 6, perEntry: 6,
      explain: (e) => `الزوج الصحيح: ولاية ${e.a} تنتمي إلى منطقة ${e.b}.` });
  groupQuestions(b, W.map((w) => ({ name: w[0], group: w[2], key: 'wilaya:' + w[0] })),
    { textOdd: (g, ns) => `أي ولاية جزائرية من التالية ليست ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي ولاية جزائرية من التالية هي ${g}: ${joinNames(ns)}؟`,
      category: 'algeria', subcategory: 'الولايات الجزائرية', source: SRC.wilaya, perGroup: 90,
      explainOdd: (g, odd) => `ولاية ${odd.name} ليست ${g}.`,
      explainBelongs: (g, one) => `ولاية ${one.name} هي ${g} من بين الخيارات.` });
  groupQuestions(b, W.map((w) => ({ name: w[0], group: w[1], key: 'wilaya:' + w[0] })),
    { textOdd: (g, ns) => `أي ولاية جزائرية من التالية لا تنتمي إلى منطقة ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي ولاية جزائرية من التالية تنتمي إلى منطقة ${g}: ${joinNames(ns)}؟`,
      category: 'algeria', subcategory: 'الولايات الجزائرية', source: SRC.wilaya, perGroup: 50,
      explainOdd: (g, odd) => `ولاية ${odd.name} لا تنتمي إلى منطقة ${g}.`,
      explainBelongs: (g, one) => `ولاية ${one.name} تنتمي إلى منطقة ${g}.` });

  const CUR = CURRENCIES;
  CUR.forEach((c, i) => {
    const [cur, country] = c; const key = 'currency:' + cur; const d = diffFor(i, CUR.length, 4, 3);
    b.add({ text: `عملة «${cur}» هي عملة أي دولة؟`, correct: country, pool: COUNTRIES2.map((x) => x[0]), category: 'geography', subcategory: 'الجغرافيا الاقتصادية', difficulty: d, source: SRC.currency, entryKey: key,
      explanation: `عملة «${cur}» هي عملة ${country}.` });
  });
  pairMatch(b, CUR.map((c) => ({ a: c[0], b: c[1], key: 'currency:' + c[0] })),
    { text: 'أي زوج (عملة — دولتها) صحيح؟', category: 'economics', subcategory: 'المالية', source: SRC.currency, difficulty: 6, perEntry: 5,
      explain: (e) => `الزوج الصحيح: عملة «${e.a}» هي عملة ${e.b}.` });

  const INV = INVENTIONS_TECH;
  const fields = [...new Set(INV.map((x) => x[2]))];
  INV.forEach((x, i) => {
    const [inv, inventor, field] = x; const key = 'techinv:' + inv; const d = diffFor(i, INV.length, 5, 3);
    b.add({ text: `من هو مخترع أو رائد «${inv}»؟`, correct: inventor, pool: sameGroupPool(INV, (y) => y[2] === field, 1, INV.map((y) => y[1])), category: 'technology', subcategory: 'التكنولوجيا الحديثة', difficulty: d, source: SRC.invention, entryKey: key,
      explanation: `يرتبط «${inv}» باسم ${inventor} في مجال ${field}.` });
    b.add({ text: `إلى أي مجال ينتمي اختراع «${inv}»؟`, correct: field, pool: fields, category: 'technology', subcategory: 'التكنولوجيا الحديثة', difficulty: d - 1, source: SRC.invention, entryKey: key,
      explanation: `ينتمي «${inv}» إلى مجال ${field}.` });
  });
  pairMatch(b, INV.map((x) => ({ a: x[0], b: x[1], group: x[2], key: 'techinv:' + x[0] })),
    { text: 'أي زوج (اختراع — مخترعه أو رائده) صحيح؟', category: 'culture', subcategory: 'الاختراعات', source: SRC.invention, difficulty: 6, perEntry: 5,
      explain: (e) => `الزوج الصحيح: «${e.a}» يرتبط باسم ${e.b}.` });

  const PR = PROVERBS;
  PR.forEach((p, i) => {
    const [proverb, meaning] = p; const key = 'proverb:' + proverb; const d = diffFor(i, PR.length, 4, 3);
    b.add({ text: `ما معنى المثل العربي: «${proverb}»؟`, correct: meaning, pool: PR.map((x) => x[1]), category: 'culture', subcategory: 'الأمثال والحكم', difficulty: d, source: SRC.proverb, entryKey: key,
      explanation: `معنى المثل «${proverb}»: ${meaning}.` });
    b.add({ text: `أي مثل عربي يعني: ${meaning}؟`, correct: proverb, pool: PR.map((x) => x[0]), category: 'culture', subcategory: 'الأمثال والحكم', difficulty: d + 2, source: SRC.proverb, entryKey: key,
      explanation: `المثل هو «${proverb}»، ومعناه: ${meaning}.` });
  });
  pairMatch(b, PR.map((p) => ({ a: p[0], b: p[1], key: 'proverb:' + p[0] })),
    { text: 'أي زوج (مثل عربي — معناه) صحيح؟', category: 'culture', subcategory: 'الأمثال والحكم', source: SRC.proverb, difficulty: 6, perEntry: 4,
      explain: (e) => `الزوج الصحيح: «${e.a}» يعني: ${e.b}.` });

  // Surahs: Makki/Madani membership (options are surah names — words).
  groupQuestions(b, SURAHS.map((s) => ({ name: 'سورة ' + s[1], group: s[3], key: 'surah:' + s[1] })),
    { textOdd: (g, ns) => `أي سورة من التالية ليست ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي سورة من التالية هي ${g}: ${joinNames(ns)}؟`,
      category: 'islam', subcategory: 'علوم القرآن', source: SRC.surah, perGroup: 160,
      explainOdd: (g, odd) => `${odd.name} ليست ${g} عند جمهور علماء علوم القرآن.`,
      explainBelongs: (g, one) => `${one.name} هي السورة ${g} من بين الخيارات.` });
}

function peopleFamilies(b) {
  const countryPool = COUNTRIES2.map((c) => c[0]);
  const AU = AUTHORS;
  AU.forEach((a, i) => {
    const [author, work, country] = a; const key = 'author:' + author; const d = diffFor(i, AU.length, 4, 3);
    b.add({ text: `من مؤلف كتاب «${work}»؟`, correct: author, pool: AU.map((x) => x[0]), category: 'arts', subcategory: 'الأدب', difficulty: d, source: SRC.author, entryKey: key,
      explanation: `مؤلف «${work}» هو ${author} من ${country}.` });
    b.add({ text: `ما العمل الأدبي الشهير للمؤلف ${author}؟`, correct: work, pool: AU.map((x) => x[1]), category: 'arts', subcategory: 'الروايات', difficulty: d, source: SRC.author, entryKey: key,
      explanation: `من أشهر أعمال ${author} كتاب «${work}».` });
    b.add({ text: `المؤلف ${author} من أي دولة؟`, correct: country, pool: countryPool, category: 'arts', subcategory: 'الشخصيات الفنية', difficulty: d + 1, source: SRC.author, entryKey: key,
      explanation: `${author} مؤلف من ${country}، من أعماله «${work}».` });
  });
  pairMatch(b, AU.map((a) => ({ a: a[1], b: a[0], key: 'author:' + a[0] })),
    { text: 'أي زوج (كتاب — مؤلفه) صحيح؟', category: 'arts', subcategory: 'الأدب', source: SRC.author, difficulty: 6, perEntry: 6,
      explain: (e) => `الزوج الصحيح: كتاب «${e.a}» مؤلفه ${e.b}.` });
  groupQuestions(b, AU.map((a) => ({ name: a[0], group: a[2], key: 'author:' + a[0] })),
    { textOdd: (g, ns) => `أي مؤلف من التالية ليس من ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي مؤلف من التالية هو من ${g}: ${joinNames(ns)}؟`,
      category: 'arts', subcategory: 'الأدب', source: SRC.author, perGroup: 30,
      explainOdd: (g, odd) => `${odd.name} ليس من ${g}.`,
      explainBelongs: (g, one) => `${one.name} هو المؤلف الذي من ${g} بين الخيارات.` });

  const SC = SCIENTISTS;
  const scFields = [...new Set(SC.map((s) => s[1]))];
  const subScientist = (f) => ({ 'الفيزياء': 'الفيزياء', 'الكيمياء': 'الكيمياء', 'الطب': 'الطب والمعلومات الصحية العامة',
    'الرياضيات': 'الرياضيات', 'علم الفلك': 'علم الفلك', 'الأحياء': 'البيولوجيا', 'الجيولوجيا': 'الجيولوجيا',
    'علم النفس': 'علم النفس', 'الحاسوب': 'الاختراعات والاكتشافات' }[f] || 'الاختراعات والاكتشافات');
  SC.forEach((s, i) => {
    const [name, field, known] = s; const key = 'scientist:' + name; const d = diffFor(i, SC.length, 4, 3);
    b.add({ text: `العالم ${name} اشتهر في أي مجال علمي؟`, correct: field, pool: scFields, category: 'sciences', subcategory: subScientist(field), difficulty: d, source: SRC.scientist, entryKey: key,
      explanation: `اشتهر ${name} في مجال ${field}، ويُعرف بـ${known}.` });
    b.add({ text: `بماذا اشتهر العالم ${name}؟`, correct: known, pool: sameGroupPool(SC, (x) => x[1] === field, 2, SC.map((x) => x[2])), category: 'sciences', subcategory: subScientist(field), difficulty: d + 2, source: SRC.scientist, entryKey: key,
      explanation: `اشتهر ${name} بـ${known} في مجال ${field}.` });
    b.add({ text: `عالم يُعرف بـ${known}، من هو؟`, correct: name, pool: sameGroupPool(SC, (x) => x[1] === field, 0, SC.map((x) => x[0])), category: 'sciences', subcategory: subScientist(field), difficulty: d + 3, source: SRC.scientist, entryKey: key,
      explanation: `العالم هو ${name}، المشهور بـ${known}.` });
  });
  pairMatch(b, SC.map((s) => ({ a: s[0], b: s[1], group: s[1], key: 'scientist:' + s[0] })),
    { text: 'أي زوج (عالم — مجاله) صحيح؟', category: 'sciences', subcategory: 'الاختراعات والاكتشافات', source: SRC.scientist, difficulty: 6, perEntry: 6,
      explain: (e) => `الزوج الصحيح: ${e.a} اشتهر في مجال ${e.b}.` });
  groupQuestions(b, SC.map((s) => ({ name: s[0], group: s[1], key: 'scientist:' + s[0] })),
    { textOdd: (g, ns) => `أي عالم من التالية لم يشتهر في مجال ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي عالم من التالية اشتهر في مجال ${g}: ${joinNames(ns)}؟`,
      category: 'sciences', subcategory: 'الاختراعات والاكتشافات', source: SRC.scientist, perGroup: 50,
      explainOdd: (g, odd) => `${odd.name} لم يشتهر في مجال ${g}.`,
      explainBelongs: (g, one) => `${one.name} هو العالم المشهور في مجال ${g} بين الخيارات.` });

  const IN = INVENTORS;
  IN.forEach((x, i) => {
    const [name, invention, country] = x; const key = 'inventor:' + name; const d = diffFor(i, IN.length, 4, 3);
    b.add({ text: `من مخترع ${invention}؟`, correct: name, pool: IN.map((y) => y[0]), category: 'culture', subcategory: 'الاختراعات', difficulty: d, source: SRC.inventor, entryKey: key,
      explanation: `مخترع ${invention} هو ${name} من ${country}.` });
    b.add({ text: `ما الاختراع الشهير للمخترع ${name}؟`, correct: invention, pool: IN.map((y) => y[1]), category: 'culture', subcategory: 'الاختراعات', difficulty: d, source: SRC.inventor, entryKey: key,
      explanation: `من أشهر اختراعات ${name}: ${invention}.` });
    b.add({ text: `المخترع ${name} من أي دولة؟`, correct: country, pool: countryPool, category: 'culture', subcategory: 'شخصيات مشهورة', difficulty: d + 1, source: SRC.inventor, entryKey: key,
      explanation: `${name} مخترع من ${country}.` });
  });
  pairMatch(b, IN.map((x) => ({ a: x[1], b: x[0], key: 'inventor:' + x[0] })),
    { text: 'أي زوج (اختراع — مخترعه) صحيح؟', category: 'culture', subcategory: 'الاختراعات', source: SRC.inventor, difficulty: 6, perEntry: 6,
      explain: (e) => `الزوج الصحيح: ${e.a} اخترعه ${e.b}.` });

  const AR = ARTISTS;
  const artKinds = [...new Set(AR.map((a) => a[2]))];
  const subArtist = (k) => (k.includes('موسيقى') || k.includes('أوبرا') ? 'الموسيقى' : k.includes('عمارة') ? 'التصميم' : k.includes('نحت') ? 'الرسم' : 'الشخصيات الفنية');
  AR.forEach((a, i) => {
    const [name, work, art] = a; const key = 'artist:' + name; const d = diffFor(i, AR.length, 5, 3);
    b.add({ text: `من صاحب العمل الفني الشهير «${work}»؟`, correct: name, pool: sameGroupPool(AR, (x) => x[2] === art, 0, AR.map((x) => x[0])), category: 'arts', subcategory: subArtist(art), difficulty: d, source: SRC.artist, entryKey: key,
      explanation: `صاحب «${work}» هو ${name}، من أعلام ${art}.` });
    b.add({ text: `الفنان ${name} من أعلام أي فن؟`, correct: art, pool: artKinds, category: 'arts', subcategory: subArtist(art), difficulty: d - 1, source: SRC.artist, entryKey: key,
      explanation: `${name} من أعلام ${art}، ومن أعماله «${work}».` });
    b.add({ text: `ما العمل الشهير للفنان ${name}؟`, correct: work, pool: sameGroupPool(AR, (x) => x[2] === art, 1, AR.map((x) => x[1])), category: 'arts', subcategory: subArtist(art), difficulty: d + 1, source: SRC.artist, entryKey: key,
      explanation: `من أشهر أعمال ${name}: «${work}».` });
  });
  pairMatch(b, AR.map((a) => ({ a: a[1], b: a[0], group: a[2], key: 'artist:' + a[0] })),
    { text: 'أي زوج (عمل فني — صاحبه) صحيح؟', category: 'arts', subcategory: 'الشخصيات الفنية', source: SRC.artist, difficulty: 6, perEntry: 6,
      explain: (e) => `الزوج الصحيح: «${e.a}» من أعمال ${e.b}.` });
  groupQuestions(b, AR.map((a) => ({ name: a[0], group: a[2], key: 'artist:' + a[0] })),
    { textOdd: (g, ns) => `أي فنان من التالية ليس من أعلام ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي فنان من التالية هو من أعلام ${g}: ${joinNames(ns)}؟`,
      category: 'arts', subcategory: 'الشخصيات الفنية', source: SRC.artist, perGroup: 40,
      explainOdd: (g, odd) => `${odd.name} ليس من أعلام ${g}.`,
      explainBelongs: (g, one) => `${one.name} هو الفنان من أعلام ${g} بين الخيارات.` });

  const HF = HISTORY_FIGURES;
  const eras = [...new Set(HF.map((h) => h[1]))];
  const roles = [...new Set(HF.map((h) => h[2]))];
  HF.forEach((h, i) => {
    const [name, era, role, country] = h; const key = 'histfig:' + name; const d = diffFor(i, HF.length, 4, 3);
    b.add({ text: `الشخصية التاريخية ${name} عاشت في أي عصر؟`, correct: era, pool: eras, category: 'history', subcategory: 'الشخصيات التاريخية', difficulty: d, source: SRC.history, entryKey: key,
      explanation: `عاش ${name} في ${era}، وكان ${role} مرتبطاً بـ${country}.` });
    b.add({ text: `ما الدور أو المنصب الذي اشتهر به ${name}؟`, correct: role, pool: roles, category: 'history', subcategory: 'الشخصيات التاريخية', difficulty: d, source: SRC.history, entryKey: key,
      explanation: `اشتهر ${name} بكونه ${role} في ${era}.` });
    b.add({ text: `الشخصية التاريخية ${name} ترتبط أساساً بأي دولة أو إمبراطورية؟`, correct: country, pool: [...new Set(HF.map((x) => x[3]))], category: 'history', subcategory: 'الشخصيات التاريخية', difficulty: d + 1, source: SRC.history, entryKey: key,
      explanation: `يرتبط ${name} بـ${country} في ${era}.` });
  });
  pairMatch(b, HF.map((h) => ({ a: h[0], b: h[1], group: h[1], key: 'histfig:' + h[0] })),
    { text: 'أي زوج (شخصية تاريخية — عصرها) صحيح؟', category: 'history', subcategory: 'الشخصيات التاريخية', source: SRC.history, difficulty: 6, perEntry: 6,
      explain: (e) => `الزوج الصحيح: ${e.a} عاش في ${e.b}.` });
  groupQuestions(b, HF.map((h) => ({ name: h[0], group: h[1], key: 'histfig:' + h[0] })),
    { textOdd: (g, ns) => `أي شخصية تاريخية من التالية لم تعش في ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي شخصية تاريخية من التالية عاشت في ${g}: ${joinNames(ns)}؟`,
      category: 'history', subcategory: 'الشخصيات التاريخية', source: SRC.history, perGroup: 60,
      explainOdd: (g, odd) => `${odd.name} لم يعش في ${g}.`,
      explainBelongs: (g, one) => `${one.name} هو الشخصية التي عاشت في ${g} بين الخيارات.` });

  const AT = ATHLETES;
  const atSports = [...new Set(AT.map((a) => a[1]))];
  AT.forEach((a, i) => {
    const [name, sport, country] = a; const key = 'athlete:' + name; const d = diffFor(i, AT.length, 3, 3);
    b.add({ text: `الرياضي ${name} اشتهر في أي رياضة؟`, correct: sport, pool: atSports, category: 'sport', subcategory: 'الأندية والمنتخبات', difficulty: d, source: SRC.athlete, entryKey: key,
      explanation: `اشتهر ${name} في رياضة ${sport}، وهو من ${country}.` });
    b.add({ text: `الرياضي ${name} من أي دولة؟`, correct: country, pool: sameGroupPool(AT, (x) => x[1] === sport, 2, countryPool), category: 'sport', subcategory: 'الأندية والمنتخبات', difficulty: d, source: SRC.athlete, entryKey: key,
      explanation: `${name} رياضي من ${country} اشتهر في ${sport}.` });
  });
  pairMatch(b, AT.map((a) => ({ a: a[0], b: a[1], group: a[1], key: 'athlete:' + a[0] })),
    { text: 'أي زوج (رياضي — رياضته) صحيح؟', category: 'sport', subcategory: 'تاريخ الرياضة', source: SRC.athlete, difficulty: 5, perEntry: 6,
      explain: (e) => `الزوج الصحيح: ${e.a} اشتهر في رياضة ${e.b}.` });
  groupQuestions(b, AT.map((a) => ({ name: a[0], group: a[1], key: 'athlete:' + a[0] })),
    { textOdd: (g, ns) => `أي رياضي من التالية لم يشتهر في ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي رياضي من التالية اشتهر في ${g}: ${joinNames(ns)}؟`,
      category: 'sport', subcategory: 'تاريخ الرياضة', source: SRC.athlete, perGroup: 50,
      explainOdd: (g, odd) => `${odd.name} لم يشتهر في ${g}.`,
      explainBelongs: (g, one) => `${one.name} هو الرياضي المشهور في ${g} بين الخيارات.` });
  groupQuestions(b, AT.map((a) => ({ name: a[0], group: a[2], key: 'athlete:' + a[0] })),
    { textOdd: (g, ns) => `أي رياضي من التالية ليس من ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي رياضي من التالية هو من ${g}: ${joinNames(ns)}؟`,
      category: 'sport', subcategory: 'الأندية والمنتخبات', source: SRC.athlete, perGroup: 25,
      explainOdd: (g, odd) => `${odd.name} ليس من ${g}.`,
      explainBelongs: (g, one) => `${one.name} هو الرياضي الذي من ${g} بين الخيارات.` });

  const CL = CLUBS;
  CL.forEach((c, i) => {
    const [club, city, country, sport] = c; const key = 'club:' + club; const d = diffFor(i, CL.length, 3, 3);
    b.add({ text: `نادي ${club} يقع في أي مدينة؟`, correct: city, pool: sameGroupPool(CL, (x) => x[2] === country, 1, CL.map((x) => x[1])), category: 'sport', subcategory: 'الأندية والمنتخبات', difficulty: d, source: SRC.club, entryKey: key,
      explanation: `يقع نادي ${club} في مدينة ${city} بدولة ${country}.` });
    b.add({ text: `نادي ${club} من أي دولة؟`, correct: country, pool: countryPool, category: 'sport', subcategory: 'الأندية والمنتخبات', difficulty: d, source: SRC.club, entryKey: key,
      explanation: `نادي ${club} من ${country}، ومقره ${city}.` });
  });
  pairMatch(b, CL.map((c) => ({ a: c[0], b: c[1], group: c[2], key: 'club:' + c[0] })),
    { text: 'أي زوج (نادٍ — مدينته) صحيح؟', category: 'sport', subcategory: 'الأندية والمنتخبات', source: SRC.club, difficulty: 5, perEntry: 6,
      explain: (e) => `الزوج الصحيح: نادي ${e.a} مقره مدينة ${e.b}.` });
  groupQuestions(b, CL.map((c) => ({ name: c[0], group: c[2], key: 'club:' + c[0] })),
    { textOdd: (g, ns) => `أي نادٍ من التالية ليس من ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي نادٍ من التالية هو من ${g}: ${joinNames(ns)}؟`,
      category: 'sport', subcategory: 'الأندية والمنتخبات', source: SRC.club, perGroup: 40,
      explainOdd: (g, odd) => `نادي ${odd.name} ليس من ${g}.`,
      explainBelongs: (g, one) => `نادي ${one.name} هو النادي الذي من ${g} بين الخيارات.` });

  const CO = COMPANIES;
  const sectors = [...new Set(CO.map((c) => c[1]))];
  CO.forEach((c, i) => {
    const [company, sector, country, founder] = c; const key = 'company:' + company; const d = diffFor(i, CO.length, 4, 3);
    b.add({ text: `شركة ${company} تعمل في أي قطاع؟`, correct: sector, pool: sectors, category: 'economics', subcategory: 'المؤسسات والشركات', difficulty: d, source: SRC.company, entryKey: key,
      explanation: `تعمل شركة ${company} في قطاع ${sector}، وهي من ${country}.` });
    b.add({ text: `شركة ${company} من أي دولة؟`, correct: country, pool: countryPool, category: 'economics', subcategory: 'المؤسسات والشركات', difficulty: d, source: SRC.company, entryKey: key,
      explanation: `شركة ${company} من ${country} وتعمل في ${sector}.` });
    b.add({ text: `من مؤسس شركة ${company} أو أحد مؤسسيها المشهورين؟`, correct: founder, pool: sameGroupPool(CO, (x) => x[1] === sector, 3, CO.map((x) => x[3])), category: 'economics', subcategory: 'ريادة الأعمال', difficulty: d + 2, source: SRC.company, entryKey: key,
      explanation: `يرتبط تأسيس شركة ${company} باسم ${founder}.` });
  });
  pairMatch(b, CO.map((c) => ({ a: c[0], b: c[1], group: c[1], key: 'company:' + c[0] })),
    { text: 'أي زوج (شركة — قطاعها) صحيح؟', category: 'economics', subcategory: 'المؤسسات والشركات', source: SRC.company, difficulty: 5, perEntry: 6,
      explain: (e) => `الزوج الصحيح: شركة ${e.a} تعمل في قطاع ${e.b}.` });
  groupQuestions(b, CO.map((c) => ({ name: c[0], group: c[1], key: 'company:' + c[0] })),
    { textOdd: (g, ns) => `أي شركة من التالية لا تعمل في قطاع ${g}: ${joinNames(ns)}؟`,
      textBelongs: (g, ns) => `أي شركة من التالية تعمل في قطاع ${g}: ${joinNames(ns)}؟`,
      category: 'economics', subcategory: 'المؤسسات والشركات', source: SRC.company, perGroup: 50,
      explainOdd: (g, odd) => `شركة ${odd.name} لا تعمل في قطاع ${g}.`,
      explainBelongs: (g, one) => `شركة ${one.name} تعمل في قطاع ${g}.` });
}

function termsFamilies(b) {
  const catNames = CATEGORIES.map((c) => c.names.ar);
  const allTerms = [];
  for (const cat of CATEGORIES) {
    const list = TERMS[cat.id] || [];
    const defs = list.map((t) => t[1]); const termNames = list.map((t) => t[0]);
    list.forEach((t, i) => {
      const [term, def, sub] = t; const key = 'term:' + cat.id + ':' + term;
      const d = diffFor(i, list.length, 5, 3);
      allTerms.push({ name: term, group: cat.names.ar, key, catId: cat.id, sub });
      b.add({ text: `ما تعريف مصطلح «${term}» في مجال ${cat.names.ar}؟`, correct: def, pool: windowPool(list, i, 1, 12), category: cat.id, subcategory: sub, difficulty: d, source: SRC.term, entryKey: key,
        explanation: `«${term}»: ${def}.` });
      b.add({ text: `مصطلح في مجال ${cat.names.ar} يعني: ${def}، ما هو؟`, correct: term, pool: windowPool(list, i, 0, 12), category: cat.id, subcategory: sub, difficulty: d + 2, source: SRC.term, entryKey: key,
        explanation: `المصطلح هو «${term}»: ${def}.` });
      b.add({ text: `مصطلح «${term}» ينتمي إلى أي مجال معرفي؟`, correct: cat.names.ar, pool: catNames, category: cat.id, subcategory: sub, difficulty: d + 1, source: SRC.term, entryKey: key,
        explanation: `ينتمي مصطلح «${term}» إلى مجال ${cat.names.ar}.` });
    });
    pairMatch(b, list.map((t, ti) => ({ a: t[0], b: t[1], group: Math.floor(ti / 12), key: 'term:' + cat.id + ':' + t[0] })),
      { text: `أي زوج (مصطلح — تعريفه) صحيح في مجال ${cat.names.ar}؟`, category: cat.id, subcategory: list[0] ? list[0][2] : cat.subs[0], source: SRC.term, difficulty: 7, perEntry: 4,
        explain: (e) => `الزوج الصحيح: «${e.a}»: ${e.b}.` });
  }
  // Category membership across all glossary terms (same-type distractors: terms).
  for (const cat of CATEGORIES) {
    const inside = allTerms.filter((t) => t.catId === cat.id);
    const outside = allTerms.filter((t) => t.catId !== cat.id);
    for (let i = 0; i < 160; i++) {
      const one = shuffle(inside, b.rand)[0];
      const threeOut = shuffle(outside, b.rand).slice(0, 3);
      const names = shuffle([one.name, ...threeOut.map((t) => t.name)], b.rand);
      b.add({ text: `أي مصطلح من التالية ينتمي إلى مجال ${cat.names.ar}: ${joinNames(names)}؟`, correct: one.name, pool: names,
        explanation: `مصطلح «${one.name}» ينتمي إلى مجال ${cat.names.ar}.`,
        category: cat.id, subcategory: one.sub, difficulty: 7 + (i % 3), source: SRC.term, entryKey: one.key });
      const three = shuffle(inside, b.rand).slice(0, 3);
      const odd = shuffle(outside, b.rand)[0];
      const names2 = shuffle([...three.map((t) => t.name), odd.name], b.rand);
      b.add({ text: `أي مصطلح من التالية لا ينتمي إلى مجال ${cat.names.ar}: ${joinNames(names2)}؟`, correct: odd.name, pool: names2,
        explanation: `مصطلح «${odd.name}» لا ينتمي إلى مجال ${cat.names.ar}، بينما المصطلحات الأخرى منه.`,
        category: odd.catId, subcategory: odd.sub, difficulty: 8 + (i % 3), source: SRC.term, entryKey: odd.key });
    }
  }

  const vocabPair = (pairs, kind) => {
    pairs.forEach((p, i) => {
      const [w, v] = p; const key = kind + ':' + w; const d = diffFor(i, pairs.length, 3, 3);
      if (kind === 'syn') {
        b.add({ text: `ما مرادف كلمة «${w}»؟`, correct: v, pool: windowPool(pairs, i, 1), category: 'languages', subcategory: 'مفردات ومعانٍ', difficulty: d, source: SRC.vocab, entryKey: key,
          explanation: `مرادف «${w}» هو «${v}».` });
        b.add({ text: `كلمة «${v}» مرادفة لأي كلمة؟`, correct: w, pool: windowPool(pairs, i, 0), category: 'languages', subcategory: 'مفردات ومعانٍ', difficulty: d + 1, source: SRC.vocab, entryKey: key,
          explanation: `«${v}» مرادفة لكلمة «${w}».` });
      } else if (kind === 'ant') {
        b.add({ text: `ما ضد كلمة «${w}»؟`, correct: v, pool: windowPool(pairs, i, 1), category: 'languages', subcategory: 'مفردات ومعانٍ', difficulty: d, source: SRC.vocab, entryKey: key,
          explanation: `ضد «${w}» هو «${v}».` });
        b.add({ text: `كلمة «${v}» ضد أي كلمة؟`, correct: w, pool: windowPool(pairs, i, 0), category: 'languages', subcategory: 'مفردات ومعانٍ', difficulty: d + 1, source: SRC.vocab, entryKey: key,
          explanation: `«${v}» ضد كلمة «${w}».` });
      } else if (kind === 'plural') {
        b.add({ text: `ما جمع كلمة «${w}»؟`, correct: v, pool: windowPool(pairs, i, 1), category: 'languages', subcategory: 'القواعد العربية', difficulty: d, source: SRC.vocab, entryKey: key,
          explanation: `جمع «${w}» هو «${v}».` });
        b.add({ text: `ما مفرد كلمة «${v}»؟`, correct: w, pool: windowPool(pairs, i, 0), category: 'languages', subcategory: 'القواعد العربية', difficulty: d, source: SRC.vocab, entryKey: key,
          explanation: `مفرد «${v}» هو «${w}».` });
      }
    });
    const label = kind === 'syn' ? 'كلمة — مرادفها' : kind === 'ant' ? 'كلمة — ضدها' : 'مفرد — جمعه';
    pairMatch(b, pairs.map((p, pi) => ({ a: p[0], b: p[1], group: Math.floor(pi / 15), key: kind + ':' + p[0] })),
      { text: `أي زوج (${label}) صحيح؟`, category: 'languages', subcategory: kind === 'plural' ? 'القواعد العربية' : 'مفردات ومعانٍ', source: SRC.vocab, difficulty: 5, perEntry: 6,
        explain: (e) => `الزوج الصحيح: «${e.a}» — «${e.b}».` });
  };
  vocabPair(VOCAB_SYN, 'syn');
  vocabPair(VOCAB_ANT, 'ant');
  vocabPair(PLURALS, 'plural');

  VOCAB_EN.forEach((p, i) => {
    const [ar, en] = p; const key = 'vocaben:' + ar; const d = diffFor(i, VOCAB_EN.length, 2, 3);
    b.add({ text: `ما معنى كلمة «${ar}» بالإنجليزية؟`, correct: en, pool: blockPool(VOCAB_EN, i, 1), category: 'languages', subcategory: 'مفردات ومعانٍ', difficulty: d, source: SRC.vocab, entryKey: key,
      explanation: `معنى «${ar}» بالإنجليزية هو ${en}.` });
    b.add({ text: `ما معنى كلمة "${en}" بالعربية؟`, correct: ar, pool: blockPool(VOCAB_EN, i, 0), category: 'languages', subcategory: 'مفردات ومعانٍ', difficulty: d, source: SRC.vocab, entryKey: key,
      explanation: `معنى ${en} بالعربية هو «${ar}».` });
  });
  pairMatch(b, VOCAB_EN.map((p, pi) => ({ a: p[0], b: p[1], group: Math.floor(pi / 5), key: 'vocaben:' + p[0] })),
    { text: 'أي زوج (كلمة عربية — معناها بالإنجليزية) صحيح؟', category: 'languages', subcategory: 'مفردات ومعانٍ', source: SRC.vocab, difficulty: 4, perEntry: 6,
      explain: (e) => `الزوج الصحيح: «${e.a}» معناها بالإنجليزية ${e.b}.` });

  VOCAB_FR.forEach((p, i) => {
    const [ar, fr] = p; const key = 'vocabfr:' + ar; const d = diffFor(i, VOCAB_FR.length, 3, 3);
    b.add({ text: `ما معنى كلمة «${ar}» بالفرنسية؟`, correct: fr, pool: blockPool(VOCAB_FR, i, 1), category: 'languages', subcategory: 'مفردات ومعانٍ', difficulty: d, source: SRC.vocab, entryKey: key,
      explanation: `معنى «${ar}» بالفرنسية هو ${fr}.` });
    b.add({ text: `ما معنى كلمة "${fr}" بالعربية؟`, correct: ar, pool: blockPool(VOCAB_FR, i, 0), category: 'languages', subcategory: 'مفردات ومعانٍ', difficulty: d, source: SRC.vocab, entryKey: key,
      explanation: `معنى ${fr} بالعربية هو «${ar}».` });
  });
  pairMatch(b, VOCAB_FR.map((p, pi) => ({ a: p[0], b: p[1], group: Math.floor(pi / 5), key: 'vocabfr:' + p[0] })),
    { text: 'أي زوج (كلمة عربية — معناها بالفرنسية) صحيح؟', category: 'languages', subcategory: 'مفردات ومعانٍ', source: SRC.vocab, difficulty: 5, perEntry: 6,
      explain: (e) => `الزوج الصحيح: «${e.a}» معناها بالفرنسية ${e.b}.` });

  EN_IRREGULAR.forEach((v, i) => {
    const [base, past, participle] = v; const key = 'enverb:' + base; const d = diffFor(i, EN_IRREGULAR.length, 4, 3);
    b.add({ text: `ما صيغة الماضي من الفعل الإنجليزي "${base}"؟`, correct: past, pool: EN_IRREGULAR.map((x) => x[1]), category: 'languages', subcategory: 'لغات العالم', difficulty: d, source: SRC.vocab, entryKey: key,
      explanation: `ماضي الفعل ${base} هو ${past}، واسم المفعول منه ${participle}.` });
    b.add({ text: `ما اسم المفعول من الفعل الإنجليزي "${base}"؟`, correct: participle, pool: EN_IRREGULAR.map((x) => x[2]), category: 'languages', subcategory: 'لغات العالم', difficulty: d + 1, source: SRC.vocab, entryKey: key,
      explanation: `اسم المفعول من ${base} هو ${participle}.` });
    b.add({ text: `صيغة الماضي "${past}" تعود إلى أي فعل إنجليزي في صيغته الأساسية؟`, correct: base, pool: EN_IRREGULAR.map((x) => x[0]), category: 'languages', subcategory: 'لغات العالم', difficulty: d + 1, source: SRC.vocab, entryKey: key,
      explanation: `الماضي ${past} يعود إلى الفعل ${base}.` });
  });
  pairMatch(b, EN_IRREGULAR.map((v, vi) => ({ a: v[0], b: v[1], group: Math.floor(vi / 15), key: 'enverb:' + v[0] })),
    { text: 'أي زوج (فعل إنجليزي — ماضيه) صحيح؟', category: 'languages', subcategory: 'لغات العالم', source: SRC.vocab, difficulty: 5, perEntry: 5,
      explain: (e) => `الزوج الصحيح: ماضي ${e.a} هو ${e.b}.` });
}

let cache5 = null;
export function extraQuestions5() {
  if (cache5) return cache5;
  const b = new Bank5();
  geoFamilies(b);
  lifeFamilies(b);
  sciFamilies(b);
  peopleFamilies(b);
  termsFamilies(b);
  cache5 = b.out;
  return cache5;
}

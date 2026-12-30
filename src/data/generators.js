// Deterministic question generation from verified datasets (correct by construction).
// v1.3 (Omar's rule): answer options are WORDS, never numbers — arithmetic
// generators and numeric-option families were removed (see textual.js).
import { COUNTRIES, CONTINENTS, ELEMENTS, WILAYAS, SURAHS, PLANETS } from './datasets.js';
import { extraQuestions3 } from './generators3.js';
import { extraQuestions4 } from './generators4.js';
import { extraQuestions5 } from './generators5.js';

export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function shuffle(arr, rand) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pickDistractors(pool, correct, rand, n = 3) {
  const others = [...new Set(pool.filter((x) => String(x) !== String(correct)))];
  return shuffle(others, rand).slice(0, n);
}
function makeQ(rand, { id, text, correct, pool, explanation, category, subcategory, difficulty, source, lang }) {
  const opts = shuffle([correct, ...pickDistractors(pool, correct, rand)], rand);
  if (opts.length < 4) return null;
  return { id, text, options: opts.map(String), correct: opts.findIndex((o) => String(o) === String(correct)), explanation, category, subcategory, difficulty, source, lang, generated: true };
}
const L = { ar: 0, fr: 1, en: 2 };

function countryQuestions() {
  const out = []; const rand = rng(20261230);
  const T = {
    ar: { cap: (c) => `ما عاصمة ${c}?`, rev: (c) => `مدينة ${c} هي عاصمة أي دولة؟`, cont: (c) => `في أي قارة تقع دولة ${c}؟`, cur: (c) => `ما عملة دولة ${c}؟`,
      eCap: (cap, c) => `عاصمة ${c} هي ${cap}.`, eCont: (c, k) => `تقع ${c} في قارة ${k}.`, eCur: (c, cur) => `عملة ${c} هي ${cur}.`, src: 'الأمم المتحدة — قائمة الدول الأعضاء وعواصمها' },
    fr: { cap: (c) => `Quelle est la capitale de ${c} ?`, rev: (c) => `${c} est la capitale de quel pays ?`, cont: (c) => `Sur quel continent se trouve ${c} ?`, cur: null,
      eCap: (cap, c) => `La capitale de ${c} est ${cap}.`, eCont: (c, k) => `${c} se trouve en ${k}.`, eCur: null, src: 'ONU — États membres et capitales' },
    en: { cap: (c) => `What is the capital of ${c}?`, rev: (c) => `${c} is the capital of which country?`, cont: (c) => `On which continent is ${c} located?`, cur: null,
      eCap: (cap, c) => `The capital of ${c} is ${cap}.`, eCont: (c, k) => `${c} is located in ${k}.`, eCur: null, src: 'United Nations — member states and capitals' },
  };
  for (const lang of ['ar', 'fr', 'en']) {
    const i = L[lang]; const t = T[lang];
    const conts = Object.values(CONTINENTS).map((c) => c[i]);
    // v1.3.1: plausible distractors — capitals/countries/currencies from the
    // same continent (Tokyo vs Beijing/Seoul/Bangkok, not vs Lima).
    const sameCont = (c, col) => COUNTRIES.filter((x) => x[6] === c[6]).map((x) => x[col]);
    COUNTRIES.forEach((c, idx) => {
      const base = `gen-geo-${lang}-${idx}`;
      out.push(makeQ(rand, { id: `${base}-cap`, text: t.cap(c[i]), correct: c[3 + i], pool: sameCont(c, 3 + i), explanation: t.eCap(c[3 + i], c[i]), category: 'geography', subcategory: 'الدول والعواصم', difficulty: 2, source: t.src, lang }));
      out.push(makeQ(rand, { id: `${base}-rev`, text: t.rev(c[3 + i]), correct: c[i], pool: sameCont(c, i), explanation: t.eCap(c[3 + i], c[i]), category: 'geography', subcategory: 'الدول والعواصم', difficulty: 3, source: t.src, lang }));
      out.push(makeQ(rand, { id: `${base}-cont`, text: t.cont(c[i]), correct: CONTINENTS[c[6]][i], pool: conts, explanation: t.eCont(c[i], CONTINENTS[c[6]][i]), category: 'geography', subcategory: 'القارات', difficulty: 2, source: t.src, lang }));
      if (t.cur) out.push(makeQ(rand, { id: `${base}-cur`, text: t.cur(c[i]), correct: c[7], pool: sameCont(c, 7), explanation: t.eCur(c[i], c[7]), category: 'geography', subcategory: 'الجغرافيا الاقتصادية', difficulty: 4, source: 'صندوق النقد الدولي — عملات الدول الأعضاء', lang }));
    });
  }
  return out.filter(Boolean);
}

function elementQuestions() {
  const out = []; const rand = rng(777);
  const T = {
    ar: { sym: (s) => `ما العنصر الكيميائي الذي رمزه ${s}؟`, rev: (n) => `ما الرمز الكيميائي لعنصر ${n}؟`, num: (n) => `ما العدد الذري لعنصر ${n}؟`, byNum: (z) => `العنصر ذو العدد الذري ${z} هو:`,
      e: (n, s, z) => `${n}: رمزه ${s} وعدده الذري ${z}.`, src: 'الاتحاد الدولي للكيمياء البحتة والتطبيقية IUPAC — الجدول الدوري' },
    fr: { sym: (s) => `Quel élément chimique a pour symbole ${s} ?`, rev: (n) => `Quel est le symbole chimique de ${n} ?`, num: (n) => `Quel est le numéro atomique de ${n} ?`, byNum: (z) => `L'élément de numéro atomique ${z} est :`,
      e: (n, s, z) => `${n} : symbole ${s}, numéro atomique ${z}.`, src: 'IUPAC — tableau périodique' },
    en: { sym: (s) => `Which chemical element has the symbol ${s}?`, rev: (n) => `What is the chemical symbol of ${n}?`, num: (n) => `What is the atomic number of ${n}?`, byNum: (z) => `The element with atomic number ${z} is:`,
      e: (n, s, z) => `${n}: symbol ${s}, atomic number ${z}.`, src: 'IUPAC — Periodic Table' },
  };
  for (const lang of ['ar', 'fr', 'en']) {
    const i = L[lang]; const t = T[lang];
    const names = ELEMENTS.map((e) => e[2 + i]); const syms = ELEMENTS.map((e) => e[0]); const nums = ELEMENTS.map((e) => e[1]);
    ELEMENTS.forEach((e, idx) => {
      const [s, z] = e; const n = e[2 + i]; const base = `gen-chem-${lang}-${idx}`; const ex = t.e(n, s, z);
      out.push(makeQ(rand, { id: `${base}-sym`, text: t.sym(s), correct: n, pool: names, explanation: ex, category: 'sciences', subcategory: 'الكيمياء', difficulty: 3, source: t.src, lang }));
      out.push(makeQ(rand, { id: `${base}-rev`, text: t.rev(n), correct: s, pool: syms, explanation: ex, category: 'sciences', subcategory: 'الكيمياء', difficulty: 3, source: t.src, lang }));
      out.push(makeQ(rand, { id: `${base}-bynum`, text: t.byNum(z), correct: n, pool: names, explanation: ex, category: 'sciences', subcategory: 'الكيمياء', difficulty: 6, source: t.src, lang }));
    });
  }
  return out.filter(Boolean);
}

function wilayaQuestions() {
  const out = []; const rand = rng(58);
  const namesAr = WILAYAS.map((w) => w[1]); const codes = WILAYAS.map((w) => w[0]);
  WILAYAS.forEach(([code, ar, fr], idx) => {
    out.push(makeQ(rand, { id: `gen-wil-ar-${idx}-rev`, text: `الولاية الجزائرية رقم ${code} هي:`, correct: ar, pool: namesAr,
      explanation: `الولاية رقم ${code} هي ${ar}.`, category: 'algeria', subcategory: 'الولايات الجزائرية', difficulty: 4, source: 'الجريدة الرسمية للجمهورية الجزائرية — التقسيم الإداري (58 ولاية)', lang: 'ar' }));
  });
  return out.filter(Boolean);
}

function surahQuestions() {
  const out = []; const rand = rng(114);
  const names = SURAHS.map((s) => s[1]); const orders = SURAHS.map((s) => s[0]); const ayahs = SURAHS.map((s) => s[2]);
  SURAHS.forEach(([order, name, n, rev], idx) => {
    const src = `المصحف الشريف — سورة ${name}`;
    out.push(makeQ(rand, { id: `gen-sur-${idx}-rev`, text: `السورة رقم ${order} في المصحف هي سورة:`, correct: name, pool: names,
      explanation: `السورة رقم ${order} هي سورة ${name} (${rev}، ${n} آية).`, category: 'islam', subcategory: 'القرآن الكريم', difficulty: 5, source: src, lang: 'ar' }));
    out.push(makeQ(rand, { id: `gen-sur-${idx}-makki`, text: `سورة ${name} سورة مكية أم مدنية؟`, correct: rev, pool: ['مكية', 'مدنية', 'مكية ومدنية معاً', 'غير مصنفة'],
      explanation: `سورة ${name} سورة ${rev} عند جمهور علماء علوم القرآن.`, category: 'islam', subcategory: 'علوم القرآن', difficulty: 4, source: 'كتب علوم القرآن — تصنيف السور المكية والمدنية', lang: 'ar' }));
  });
  return out.filter(Boolean);
}

function planetQuestions() {
  const out = []; const rand = rng(8);
  const T = {
    ar: { q: (o) => `ما الكوكب رقم ${o} من حيث البعد عن الشمس؟`, rev: (n) => `ما ترتيب كوكب ${n} من حيث البعد عن الشمس؟`, e: (n, o) => `${n} هو الكوكب رقم ${o} من الشمس.`, src: 'وكالة ناسا NASA — كواكب المجموعة الشمسية' },
    fr: { q: (o) => `Quelle est la ${o}e planète depuis le Soleil ?`, rev: (n) => `Quel est le rang de ${n} depuis le Soleil ?`, e: (n, o) => `${n} est la planète n°${o} depuis le Soleil.`, src: 'NASA — planètes du système solaire' },
    en: { q: (o) => `Which planet is number ${o} from the Sun?`, rev: (n) => `What is the position of ${n} from the Sun?`, e: (n, o) => `${n} is planet number ${o} from the Sun.`, src: 'NASA — planets of the solar system' },
  };
  for (const lang of ['ar', 'fr', 'en']) {
    const i = L[lang]; const t = T[lang]; const names = PLANETS.map((p) => p[i]); const ords = PLANETS.map((p) => p[3]);
    PLANETS.forEach((p, idx) => {
      out.push(makeQ(rand, { id: `gen-pla-${lang}-${idx}-q`, text: t.q(p[3]), correct: p[i], pool: names, explanation: t.e(p[i], p[3]), category: 'sciences', subcategory: 'علم الفلك', difficulty: 2, source: t.src, lang }));
    });
  }
  return out.filter(Boolean);
}

let cache = null;
export function generatedQuestions() {
  if (!cache) cache = [...countryQuestions(), ...elementQuestions(), ...wilayaQuestions(), ...surahQuestions(), ...planetQuestions(), ...extraQuestions3(), ...extraQuestions4(), ...extraQuestions5()];
  return cache;
}

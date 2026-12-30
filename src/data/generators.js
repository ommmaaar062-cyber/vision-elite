// Deterministic question generation from verified datasets (correct by construction).
import { COUNTRIES, CONTINENTS, ELEMENTS, WILAYAS, SURAHS, PLANETS } from './datasets.js';
import { extraQuestions } from './generators2.js';
import { extraQuestions3 } from './generators3.js';
import { extraQuestions4 } from './generators4.js';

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
    const caps = COUNTRIES.map((c) => c[3 + i]); const names = COUNTRIES.map((c) => c[i]);
    const conts = Object.values(CONTINENTS).map((c) => c[i]); const curs = COUNTRIES.map((c) => c[7]);
    COUNTRIES.forEach((c, idx) => {
      const base = `gen-geo-${lang}-${idx}`;
      out.push(makeQ(rand, { id: `${base}-cap`, text: t.cap(c[i]), correct: c[3 + i], pool: caps, explanation: t.eCap(c[3 + i], c[i]), category: 'geography', subcategory: 'الدول والعواصم', difficulty: 2, source: t.src, lang }));
      out.push(makeQ(rand, { id: `${base}-rev`, text: t.rev(c[3 + i]), correct: c[i], pool: names, explanation: t.eCap(c[3 + i], c[i]), category: 'geography', subcategory: 'الدول والعواصم', difficulty: 3, source: t.src, lang }));
      out.push(makeQ(rand, { id: `${base}-cont`, text: t.cont(c[i]), correct: CONTINENTS[c[6]][i], pool: conts, explanation: t.eCont(c[i], CONTINENTS[c[6]][i]), category: 'geography', subcategory: 'القارات', difficulty: 2, source: t.src, lang }));
      if (t.cur) out.push(makeQ(rand, { id: `${base}-cur`, text: t.cur(c[i]), correct: c[7], pool: curs, explanation: t.eCur(c[i], c[7]), category: 'geography', subcategory: 'الجغرافيا الاقتصادية', difficulty: 4, source: 'صندوق النقد الدولي — عملات الدول الأعضاء', lang }));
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
      out.push(makeQ(rand, { id: `${base}-num`, text: t.num(n), correct: z, pool: nums, explanation: ex, category: 'sciences', subcategory: 'الكيمياء', difficulty: 5, source: t.src, lang }));
      out.push(makeQ(rand, { id: `${base}-bynum`, text: t.byNum(z), correct: n, pool: names, explanation: ex, category: 'sciences', subcategory: 'الكيمياء', difficulty: 6, source: t.src, lang }));
    });
  }
  return out.filter(Boolean);
}

function wilayaQuestions() {
  const out = []; const rand = rng(58);
  const namesAr = WILAYAS.map((w) => w[1]); const codes = WILAYAS.map((w) => w[0]);
  WILAYAS.forEach(([code, ar, fr], idx) => {
    out.push(makeQ(rand, { id: `gen-wil-ar-${idx}-code`, text: `ما رقم ولاية ${ar} في التقسيم الإداري الجزائري؟`, correct: code, pool: codes,
      explanation: `ولاية ${ar} تحمل الرقم ${code} من بين 58 ولاية.`, category: 'algeria', subcategory: 'الولايات الجزائرية', difficulty: 4, source: 'الجريدة الرسمية للجمهورية الجزائرية — التقسيم الإداري (58 ولاية)', lang: 'ar' }));
    out.push(makeQ(rand, { id: `gen-wil-ar-${idx}-rev`, text: `الولاية الجزائرية رقم ${code} هي:`, correct: ar, pool: namesAr,
      explanation: `الولاية رقم ${code} هي ${ar}.`, category: 'algeria', subcategory: 'الولايات الجزائرية', difficulty: 4, source: 'الجريدة الرسمية للجمهورية الجزائرية — التقسيم الإداري (58 ولاية)', lang: 'ar' }));
    out.push(makeQ(rand, { id: `gen-wil-fr-${idx}-code`, text: `Quel est le numéro de la wilaya de ${fr} ?`, correct: code, pool: codes,
      explanation: `La wilaya de ${fr} porte le numéro ${code} parmi les 58 wilayas.`, category: 'algeria', subcategory: 'الولايات الجزائرية', difficulty: 4, source: 'Journal officiel de la République algérienne — découpage administratif (58 wilayas)', lang: 'fr' }));
  });
  return out.filter(Boolean);
}

function surahQuestions() {
  const out = []; const rand = rng(114);
  const names = SURAHS.map((s) => s[1]); const orders = SURAHS.map((s) => s[0]); const ayahs = SURAHS.map((s) => s[2]);
  SURAHS.forEach(([order, name, n, rev], idx) => {
    const src = `المصحف الشريف — سورة ${name}`;
    out.push(makeQ(rand, { id: `gen-sur-${idx}-order`, text: `ما ترتيب سورة ${name} في المصحف؟`, correct: order, pool: orders,
      explanation: `سورة ${name} هي السورة رقم ${order} في ترتيب المصحف، وعدد آياتها ${n}.`, category: 'islam', subcategory: 'علوم القرآن', difficulty: 5, source: src, lang: 'ar' }));
    out.push(makeQ(rand, { id: `gen-sur-${idx}-ayahs`, text: `كم عدد آيات سورة ${name}؟`, correct: n, pool: ayahs,
      explanation: `عدد آيات سورة ${name} هو ${n} آية.`, category: 'islam', subcategory: 'علوم القرآن', difficulty: 6, source: src, lang: 'ar' }));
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
      out.push(makeQ(rand, { id: `gen-pla-${lang}-${idx}-rev`, text: t.rev(p[i]), correct: p[3], pool: ords, explanation: t.e(p[i], p[3]), category: 'sciences', subcategory: 'علم الفلك', difficulty: 2, source: t.src, lang }));
    });
  }
  return out.filter(Boolean);
}

function mathQuestions() {
  const out = []; const rand = rng(4242);
  const T = {
    ar: { add: (a, b) => `ما ناتج ${a} + ${b}؟`, sub: (a, b) => `ما ناتج ${a} − ${b}؟`, mul: (a, b) => `ما ناتج ${a} × ${b}؟`, div: (a, b) => `ما ناتج ${a} ÷ ${b}؟`,
      sq: (a) => `ما مربع العدد ${a}؟`, cube: (a) => `ما مكعب العدد ${a}؟`, sqrt: (a) => `ما الجذر التربيعي للعدد ${a}؟`, pct: (p, a) => `ما قيمة ${p}% من العدد ${a}؟`,
      eq1: (a, b) => `إذا كان س + ${a} = ${b}، فما قيمة س؟`, eq2: (a, b) => `إذا كان ${a}س = ${b}، فما قيمة س؟`,
      pow: (a, b) => `ما قيمة ${a} أس ${b}؟`, seq: (s) => `ما العدد التالي في المتتالية: ${s}، …؟`,
      area: (a, b) => `مستطيل طوله ${a} وعرضه ${b}، ما مساحته؟`, per: (a, b) => `مستطيل طوله ${a} وعرضه ${b}، ما محيطه؟`,
      avg: (a, b, c) => `ما المتوسط الحسابي للأعداد ${a} و${b} و${c}؟`, frac: (a, b) => `ما ناتج ${a}/${b} + ${a}/${b} في أبسط صورة؟`,
      e: (x) => `الناتج الصحيح هو ${x}.`, src: 'الرياضيات — الحساب والجبر الأساسي' },
    fr: { add: (a, b) => `Combien font ${a} + ${b} ?`, sub: (a, b) => `Combien font ${a} − ${b} ?`, mul: (a, b) => `Combien font ${a} × ${b} ?`, div: (a, b) => `Combien font ${a} ÷ ${b} ?`,
      sq: (a) => `Quel est le carré de ${a} ?`, cube: (a) => `Quel est le cube de ${a} ?`, sqrt: (a) => `Quelle est la racine carrée de ${a} ?`, pct: (p, a) => `Combien font ${p} % de ${a} ?`,
      eq1: (a, b) => `Si x + ${a} = ${b}, que vaut x ?`, eq2: (a, b) => `Si ${a}x = ${b}, que vaut x ?`,
      pow: (a, b) => `Combien vaut ${a} puissance ${b} ?`, seq: (s) => `Quel est le nombre suivant : ${s}, … ?`,
      area: (a, b) => `Un rectangle de longueur ${a} et de largeur ${b} : quelle est son aire ?`, per: (a, b) => `Un rectangle de longueur ${a} et de largeur ${b} : quel est son périmètre ?`,
      avg: (a, b, c) => `Quelle est la moyenne de ${a}, ${b} et ${c} ?`, frac: (a, b) => `Combien font ${a}/${b} + ${a}/${b} (forme simplifiée) ?`,
      e: (x) => `Le résultat exact est ${x}.`, src: 'Mathématiques — calcul et algèbre de base' },
    en: { add: (a, b) => `What is ${a} + ${b}?`, sub: (a, b) => `What is ${a} − ${b}?`, mul: (a, b) => `What is ${a} × ${b}?`, div: (a, b) => `What is ${a} ÷ ${b}?`,
      sq: (a) => `What is the square of ${a}?`, cube: (a) => `What is the cube of ${a}?`, sqrt: (a) => `What is the square root of ${a}?`, pct: (p, a) => `What is ${p}% of ${a}?`,
      eq1: (a, b) => `If x + ${a} = ${b}, what is x?`, eq2: (a, b) => `If ${a}x = ${b}, what is x?`,
      pow: (a, b) => `What is ${a} to the power of ${b}?`, seq: (s) => `What is the next number: ${s}, …?`,
      area: (a, b) => `A rectangle has length ${a} and width ${b}. What is its area?`, per: (a, b) => `A rectangle has length ${a} and width ${b}. What is its perimeter?`,
      avg: (a, b, c) => `What is the mean of ${a}, ${b} and ${c}?`, frac: (a, b) => `What is ${a}/${b} + ${a}/${b} in simplest form?`,
      e: (x) => `The exact result is ${x}.`, src: 'Mathematics — basic arithmetic and algebra' },
  };
  const numPool = (ans) => { const s = new Set(); const deltas = [1, -1, 2, -2, 5, -5, 10, -10, 3, -3, 4, 6, 9, 11, 20, -20, 100, -100];
    for (const d of shuffle(deltas, rand)) { if (s.size >= 8) break; const v = ans + d; if (v !== ans && v >= 0) s.add(v); } return [...s]; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  for (const lang of ['ar', 'fr', 'en']) {
    const t = T[lang]; let k = 0;
    const push = (text, ans, diff, pool) => { k++; out.push(makeQ(rand, { id: `gen-math-${lang}-${k}`, text, correct: ans, pool: pool || numPool(Number(ans)), explanation: t.e(ans), category: 'sciences', subcategory: 'الرياضيات', difficulty: diff, source: t.src, lang })); };
    for (let a = 3; a <= 19; a++) for (let b = 4; b <= 17; b += 3) push(t.add(a * 3, b * 7), a * 3 + b * 7, 1);
    for (let a = 25; a <= 95; a += 7) for (let b = 6; b <= 40; b += 8) push(t.sub(a, b), a - b, 2);
    for (let a = 3; a <= 15; a++) for (let b = 3; b <= 12; b++) push(t.mul(a, b), a * b, a * b > 100 ? 3 : 2);
    for (let b = 3; b <= 15; b++) for (let q = 3; q <= 14; q++) push(t.div(b * q, b), q, 3);
    for (let a = 4; a <= 30; a++) { push(t.sq(a), a * a, a > 15 ? 4 : 3); push(t.sqrt(a * a), a, a > 15 ? 5 : 4); }
    for (let a = 3; a <= 15; a++) push(t.cube(a), a * a * a, 6);
    for (const p of [10, 20, 25, 40, 50, 60, 75, 80, 90, 15, 30, 45]) for (const a of [40, 80, 120, 200, 240, 300, 400, 600, 800, 1000]) push(t.pct(p, a), (p * a) / 100, 4);
    for (let a = 5; a <= 60; a += 5) for (let x = 4; x <= 48; x += 4) push(t.eq1(a, a + x), x, 3);
    for (let a = 2; a <= 12; a++) for (let x = 3; x <= 15; x++) push(t.eq2(a, a * x), x, 4);
    for (let a = 2; a <= 9; a++) for (let b = 3; b <= 5; b++) if (!(a === 2 && b === 3)) push(t.pow(a, b), Math.pow(a, b), 6);
    for (let start = 2; start <= 30; start += 4) for (let step = 3; step <= 12; step += 3) { const s = [0, 1, 2, 3].map((i) => start + i * step); push(t.seq(s.join(lang === 'ar' ? '، ' : ', ')), start + 4 * step, 4); }
    for (let start = 2; start <= 6; start++) for (let r = 2; r <= 4; r++) { const s = [0, 1, 2, 3].map((i) => start * Math.pow(r, i)); push(t.seq(s.join(lang === 'ar' ? '، ' : ', ')), start * Math.pow(r, 4), 7); }
    for (let a = 4; a <= 25; a += 3) for (let b = 3; b <= 18; b += 5) { push(t.area(a, b), a * b, 3); push(t.per(a, b), 2 * (a + b), 3); }
    for (let a = 6; a <= 42; a += 6) for (let b = 9; b <= 45; b += 9) { const c = 3 * ((a + b) / 3) - a - b + 15; if (c > 0 && (a + b + c) % 3 === 0) push(t.avg(a, b, c), (a + b + c) / 3, 5); }
    for (let b = 4; b <= 12; b += 2) for (let a = 1; a < b; a++) { const num = 2 * a; const g = gcd(num, b); const ans = b / g === 1 ? `${num / g}` : `${num / g}/${b / g}`;
      const pool = [`${a}/${b}`, `${num}/${b + 1}`, `${a + 1}/${b}`, `${num + 1}/${b}`, `${a}/${b + 2}`].filter((x) => x !== ans); push(t.frac(a, b), ans, 6, pool); }

    // Advanced templates (difficulty 7-10) so elite stages have real hard questions
    const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
    for (let n = 5; n <= 10; n++) push(lang === 'ar' ? `ما قيمة ${n}! (مضروب ${n})؟` : lang === 'fr' ? `Combien vaut ${n} ! (factorielle) ?` : `What is ${n}! (factorial)?`, fact(n), 8);
    for (let n = 8; n <= 16; n++) push(t.pow(2, n), Math.pow(2, n), 7);
    for (let n = 4; n <= 12; n++) push(lang === 'ar' ? `ما قيمة لوغاريتم ${Math.pow(2, n)} للأساس 2؟` : lang === 'fr' ? `Que vaut log2(${Math.pow(2, n)}) ?` : `What is log2(${Math.pow(2, n)})?`, n, 8);
    for (let a = 3; a <= 9; a++) for (let x = 4; x <= 20; x += 2) { const b = a + x; push(lang === 'ar' ? `إذا كان ${a}س + ${b} = ${a * x + b}، فما قيمة س؟` : lang === 'fr' ? `Si ${a}x + ${b} = ${a * x + b}, que vaut x ?` : `If ${a}x + ${b} = ${a * x + b}, what is x?`, x, 7); }
    for (const [a, b] of [[12,18],[24,36],[15,25],[28,42],[36,48],[20,30],[14,21],[16,24],[27,36],[30,45],[18,27],[22,33]])
      push(lang === 'ar' ? `ما القاسم المشترك الأكبر للعددين ${a} و${b}؟` : lang === 'fr' ? `Quel est le PGCD de ${a} et ${b} ?` : `What is the GCD of ${a} and ${b}?`, gcd(a, b), 7);
    for (const [a, b] of [[4,6],[6,8],[9,12],[8,12],[10,15],[12,18],[14,21],[15,20]])
      push(lang === 'ar' ? `ما المضاعف المشترك الأصغر للعددين ${a} و${b}؟` : lang === 'fr' ? `Quel est le PPCM de ${a} et ${b} ?` : `What is the LCM of ${a} and ${b}?`, (a * b) / gcd(a, b), 8);
    const primes = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71];
    primes.forEach((p, i) => { if (i >= 4) push(lang === 'ar' ? `ما العدد الأولي رقم ${i + 1}؟` : lang === 'fr' ? `Quel est le ${i + 1}e nombre premier ?` : `What is prime number ${i + 1}?`, p, 9, primes.filter((x) => x !== p)); });
    for (let n = 9; n <= 63; n += 6) push(lang === 'ar' ? `ما قيمة العدد الثنائي ${n.toString(2)} بالنظام العشري؟` : lang === 'fr' ? `Que vaut le binaire ${n.toString(2)} en décimal ?` : `What is binary ${n.toString(2)} in decimal?`, n, 8);
    for (const [a, b, c] of [[3,4,5],[6,8,10],[5,12,13],[9,12,15],[8,15,17],[12,16,20],[7,24,25],[20,21,29]])
      push(lang === 'ar' ? `مثلث قائم ضلعاه القائمان ${a} و${b}، ما طول الوتر؟` : lang === 'fr' ? `Triangle rectangle de côtés ${a} et ${b} : longueur de l'hypoténuse ?` : `A right triangle has legs ${a} and ${b}. What is the hypotenuse?`, c, 7);
    for (let a = 31; a <= 60; a += 3) push(t.sq(a), a * a, 8);
    for (const p of [5, 12, 18, 35, 65, 85, 95]) for (const a of [160, 240, 320, 480, 720]) push(t.pct(p, a), (p * a) / 100, 7);
    for (let n = 11; n <= 20; n++) push(lang === 'ar' ? `ما مجموع الأعداد من 1 إلى ${n}؟` : lang === 'fr' ? `Quelle est la somme des entiers de 1 à ${n} ?` : `What is the sum of integers from 1 to ${n}?`, (n * (n + 1)) / 2, 8);
    for (const deg of [30, 45, 60, 90, 120, 135, 150]) push(lang === 'ar' ? `زاوية مقدارها ${deg} درجة، ما مكملتها إلى 180 درجة؟` : lang === 'fr' ? `Quel est le supplément d'un angle de ${deg}° ?` : `What is the supplement of a ${deg}° angle?`, 180 - deg, 6);
  }
  return out.filter(Boolean);
}

let cache = null;
export function generatedQuestions() {
  if (!cache) cache = [...countryQuestions(), ...elementQuestions(), ...wilayaQuestions(), ...surahQuestions(), ...planetQuestions(), ...mathQuestions(), ...extraQuestions(), ...extraQuestions3(), ...extraQuestions4()];
  return cache;
}

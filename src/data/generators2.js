// VISION ELITE — massive deterministic generator expansion (correct by construction).
// Every numeric fact needed is stated in the question or is a universal
// constant / standard conversion. Arabic is primary; French and English
// versions of the same families are emitted for a sampled subset.
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function shuffle(arr, rand) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const fmt = (n) => {
  const r = Math.round(Number(n) * 100) / 100;
  return Number.isInteger(r) ? String(r) : String(Number(r.toFixed(2)));
};
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const fracStr = (a, b) => { const g = gcd(Math.abs(a), Math.abs(b)) || 1; const x = a / g; const y = b / g; return y === 1 ? String(x) : `${x}/${y}`; };
const hm = (mins) => `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`;
function toRoman(n) {
  const table = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = ''; let x = n;
  for (const [v, s] of table) { while (x >= v) { out += s; x -= v; } }
  return out;
}

let cache = null;
export function extraQuestions() {
  if (cache) return cache;
  const rand = rng(20261231);
  const out = [];
  const seen = new Set();
  let seq = 0;
  const LIDX = { ar: 0, fr: 1, en: 2 };

  function numericDistractors(ans, opts) {
    const a = Number(ans);
    let delta = opts.step;
    if (!delta) {
      const abs = Math.abs(a);
      if (abs === 0) delta = 1;
      else if (!Number.isInteger(a)) delta = abs >= 10 ? 1 : 0.5;
      else if (abs >= 10000) delta = Math.max(100, Math.round(abs / 20 / 10) * 10);
      else if (abs >= 1000) delta = 50;
      else if (abs >= 200) delta = 10;
      else if (abs >= 50) delta = 5;
      else if (abs >= 20) delta = 2;
      else delta = 1;
    }
    const mults = shuffle([1, -1, 2, -2, 3, -3, 0.5, -0.5, 4, -4, 5, -5, 10, -10], rand);
    const picked = [];
    const used = new Set([fmt(a)]);
    const intOnly = Number.isInteger(a) && Number.isInteger(delta);
    for (const m of mults) {
      if (picked.length >= 3) break;
      const v = Math.round((a + m * delta) * 100) / 100;
      if (intOnly && !Number.isInteger(v)) continue;
      if (!opts.allowNeg && a >= 0 && v < 0) continue;
      if (opts.max !== undefined && v > opts.max) continue;
      if (opts.min !== undefined && v < opts.min) continue;
      const s = fmt(v);
      if (used.has(s)) continue;
      used.add(s); picked.push(s);
    }
    // fallback expansion (rare: tiny answers with a max cap)
    let k = 1;
    while (picked.length < 3 && k < 60) {
      const v = Math.round((a + k * delta) * 100) / 100;
      k++;
      if (intOnly && !Number.isInteger(v)) continue;
      if (opts.max !== undefined && v > opts.max) continue;
      const s = fmt(v);
      if (used.has(s)) continue;
      used.add(s); picked.push(s);
    }
    return picked;
  }

  function addQ(lang, cat, sub, src, diff, ans, calc, text, opts) {
    const key = `${lang}|${text}`;
    if (seen.has(key)) return;
    const unit = Array.isArray(opts.u) ? opts.u[LIDX[lang]] : (opts.u || '');
    let correctStr; let distractors;
    if (opts.ansL || typeof ans === 'string') {
      correctStr = opts.ansL ? opts.ansL[LIDX[lang]] : ans;
      const pool = opts.poolL ? opts.poolL[LIDX[lang]] : (opts.pool || []);
      const others = [...new Set(pool.map(String).filter((x) => x !== String(correctStr)))];
      distractors = shuffle(others, rand).slice(0, 3);
      if (distractors.length < 3) return;
    } else {
      correctStr = fmt(ans) + unit;
      distractors = numericDistractors(ans, opts).map((d) => d + unit);
      if (distractors.length < 3) return;
    }
    seen.add(key);
    seq++;
    const options = shuffle([correctStr, ...distractors], rand);
    const expl = lang === 'ar' ? `الحل: ${calc} = ${correctStr}.`
      : lang === 'fr' ? `Solution : ${calc} = ${correctStr}.`
        : `Solution: ${calc} = ${correctStr}.`;
    out.push({
      id: `gen2-${seq}`, text, options, correct: options.indexOf(correctStr),
      explanation: opts.expl ? opts.expl[LIDX[lang]] : expl,
      category: cat, subcategory: sub, difficulty: diff,
      source: src[LIDX[lang]], lang, generated: true,
    });
  }

  // Family factory: emit(diff, ans, calc, [ar,fr,en], opts)
  // Arabic always; fr+en for every `sample`-th item of the family.
  function F(cat, sub, src, sample = 4) {
    let i = 0;
    return (diff, ans, calc, texts, opts = {}) => {
      i++;
      addQ('ar', cat, sub, src, diff, ans, calc, texts[0], opts);
      if (i % sample === 0) {
        addQ('fr', cat, sub, src, diff, ans, calc, texts[1], opts);
        addQ('en', cat, sub, src, diff, ans, calc, texts[2], opts);
      }
    };
  }
  const range = (a, b, step = 1) => { const r = []; for (let x = a; x <= b; x += step) r.push(x); return r; };

  // ============================ SCIENCES — MATHEMATICS ============================
  {
    const src = ['الرياضيات — الحساب والجبر', 'Mathématiques — calcul et algèbre', 'Mathematics — arithmetic and algebra'];
    const e = F('sciences', 'الرياضيات', src);
    // easy contextual addition / subtraction (diff 1-2)
    for (const a of range(4, 38, 3)) for (const b of range(3, 35, 4)) {
      e(1, a + b, `${a} + ${b}`, [`في مكتبة ${a} كتاباً على رف و${b} كتاباً على رف آخر، كم كتاباً في المجموع؟`,
        `Une bibliothèque a ${a} livres sur une étagère et ${b} sur une autre. Combien de livres au total ?`,
        `A library has ${a} books on one shelf and ${b} on another. How many books in total?`]);
      if (a > b) e(1, a - b, `${a} − ${b}`, [`مع تلميذ ${a} قلماً أعطى منها ${b} أقلام لزميله، كم قلماً بقي معه؟`,
        `Un élève a ${a} crayons et en donne ${b} à un camarade. Combien lui en reste-t-il ?`,
        `A pupil has ${a} pencils and gives ${b} to a classmate. How many are left?`]);
    }
    for (const a of range(6, 14)) for (const b of range(3, 12)) {
      e(2, a * b, `${a} × ${b}`, [`في ${a} علب، في كل علبة ${b} قطع حلوى، كم قطعة في المجموع؟`,
        `Il y a ${a} boîtes de ${b} bonbons chacune. Combien de bonbons au total ?`,
        `There are ${a} boxes with ${b} sweets each. How many sweets in total?`]);
    }
    for (const a of range(124, 964, 40)) for (const b of range(137, 937, 53)) {
      e(a + b > 1200 ? 4 : 3, a + b, `${a} + ${b}`, [`احسب مجموع العددين ${a} و${b}.`, `Calcule la somme de ${a} et ${b}.`, `Calculate the sum of ${a} and ${b}.`]);
      if (a > b) e(3, a - b, `${a} − ${b}`, [`احسب الفرق ${a} − ${b}.`, `Calcule la différence ${a} − ${b}.`, `Calculate the difference ${a} − ${b}.`]);
    }
    for (const a of range(13, 97, 6)) for (const b of range(7, 29, 2)) {
      e(a * b > 900 ? 6 : 5, a * b, `${a} × ${b}`, [`ما ناتج ضرب ${a} في ${b}؟`, `Combien font ${a} × ${b} ?`, `What is ${a} × ${b}?`]);
    }
    for (const a of range(23, 89, 11)) for (const b of range(34, 78, 11)) {
      e(7, a * b, `${a} × ${b}`, [`احسب حاصل ضرب ${a} × ${b} دون آلة حاسبة.`, `Calcule ${a} × ${b} sans calculatrice.`, `Calculate ${a} × ${b} without a calculator.`]);
    }
    for (const d of range(6, 28, 2)) for (const q of range(13, 97, 7)) {
      e(q > 50 ? 6 : 5, q, `${d * q} ÷ ${d}`, [`وُزّع ${d * q} كتاباً بالتساوي على ${d} أقسام، كم كتاباً نال كل قسم؟`,
        `${d * q} livres sont répartis également entre ${d} classes. Combien de livres par classe ?`,
        `${d * q} books are shared equally among ${d} classes. How many books per class?`]);
    }
    // multi-step
    for (const a of range(12, 68, 8)) for (const b of range(9, 65, 8)) for (const c of range(3, 9)) {
      e(c > 6 ? 7 : 6, (a + b) * c, `(${a} + ${b}) × ${c}`, [`ما قيمة (${a} + ${b}) × ${c}؟`, `Que vaut (${a} + ${b}) × ${c} ?`, `What is (${a} + ${b}) × ${c}?`]);
    }
    for (const a of range(12, 54, 6)) for (const b of range(6, 21, 3)) for (const c of range(15, 111, 16)) {
      e(6, a * b + c, `${a} × ${b} + ${c}`, [`ما قيمة ${a} × ${b} + ${c}؟`, `Que vaut ${a} × ${b} + ${c} ?`, `What is ${a} × ${b} + ${c}?`]);
    }
    for (const a of range(3, 26)) for (const b of range(5, 29, 3)) {
      e(a > 15 ? 8 : 7, a * a + b * b, `${a}² + ${b}²`, [`ما قيمة ${a}² + ${b}²؟`, `Que vaut ${a}² + ${b}² ?`, `What is ${a}² + ${b}²?`]);
    }
    for (const n of range(6, 32)) for (const m of range(3, 15, 2)) {
      e(6, n + m, `√${n * n} + ${m}`, [`ما قيمة √${n * n} + ${m}؟`, `Que vaut √${n * n} + ${m} ?`, `What is √${n * n} + ${m}?`]);
    }
    for (const p of [5, 12, 15, 18, 24, 35, 45, 65, 85, 95]) for (const a of [240, 360, 480, 640, 720, 960, 1200, 1500, 2400, 3600]) {
      e(6, (p * a) / 100, `${a} × ${p}/100`, [`احسب ${p}% من العدد ${a}.`, `Calcule ${p} % de ${a}.`, `Calculate ${p}% of ${a}.`]);
    }
    for (const den of range(3, 12)) for (let num = 1; num < den; num++) for (const k of [24, 60, 120]) {
      const amount = den * k;
      e(6, num * k, `${amount} × ${num}/${den}`, [`ما قيمة ${num}/${den} من العدد ${amount}؟`, `Que valent les ${num}/${den} de ${amount} ?`, `What is ${num}/${den} of ${amount}?`]);
    }
    for (const a of range(4, 16, 2)) for (const x of range(5, 33, 4)) for (const b of range(7, 49, 14)) {
      e(8, x, `(${a * x + b} − ${b}) ÷ ${a}`, [`حل المعادلة: ${a}س + ${b} = ${a * x + b}، ما قيمة س؟`,
        `Résous l'équation ${a}x + ${b} = ${a * x + b}. Que vaut x ?`,
        `Solve ${a}x + ${b} = ${a * x + b}. What is x?`]);
    }
    // quadratic larger root (diff 10)
    for (let r1 = 2; r1 <= 14; r1++) for (let r2 = r1 + 1; r2 <= 18; r2++) {
      e(10, r2, `(${r1 + r2} + √${(r2 - r1) * (r2 - r1)}) ÷ 2`,
        [`ما أكبر جذر للمعادلة س² − ${r1 + r2}س + ${r1 * r2} = 0؟`,
         `Quelle est la plus grande racine de x² − ${r1 + r2}x + ${r1 * r2} = 0 ?`,
         `What is the larger root of x² − ${r1 + r2}x + ${r1 * r2} = 0?`]);
    }
    // system x+y, x-y (diff 10)
    for (const x of range(14, 74, 6)) for (const y of range(5, 41, 6)) {
      e(10, x, `(${x + y} + ${x - y}) ÷ 2`,
        [`عددان مجموعهما ${x + y} والفرق بينهما ${x - y}، ما العدد الأكبر؟`,
         `Deux nombres ont pour somme ${x + y} et pour différence ${x - y}. Quel est le plus grand ?`,
         `Two numbers have sum ${x + y} and difference ${x - y}. What is the larger number?`]);
      e(9, y, `(${x + y} − ${x - y}) ÷ 2`,
        [`عددان مجموعهما ${x + y} والفرق بينهما ${x - y}، ما العدد الأصغر؟`,
         `Deux nombres ont pour somme ${x + y} et pour différence ${x - y}. Quel est le plus petit ?`,
         `Two numbers have sum ${x + y} and difference ${x - y}. What is the smaller number?`]);
    }
    for (const start of range(7, 91, 12)) for (const step of range(6, 42, 6)) {
      const s = [0, 1, 2, 3].map((i) => start + i * step).join('، ');
      const s2 = [0, 1, 2, 3].map((i) => start + i * step).join(', ');
      e(5, start + 4 * step, `${start + 3 * step} + ${step}`,
        [`ما الحد التالي في المتتالية الحسابية: ${s}، …؟`, `Quel est le terme suivant de la suite arithmétique : ${s2}, … ?`,
         `What is the next term of the arithmetic sequence: ${s2}, …?`]);
    }
    for (const start of range(2, 11)) for (const r of [3, 4, 5]) {
      const s = [0, 1, 2, 3].map((i) => start * Math.pow(r, i)).join('، ');
      const s2 = [0, 1, 2, 3].map((i) => start * Math.pow(r, i)).join(', ');
      e(8, start * Math.pow(r, 4), `${start * Math.pow(r, 3)} × ${r}`,
        [`ما الحد التالي في المتتالية الهندسية: ${s}، …؟`, `Quel est le terme suivant de la suite géométrique : ${s2}, … ?`,
         `What is the next term of the geometric sequence: ${s2}, …?`]);
    }
    const coprime = [[3, 4], [4, 5], [5, 6], [5, 7], [7, 8], [8, 9], [9, 10], [7, 11], [11, 12], [13, 15]];
    for (const g of range(3, 14)) for (const [x, y] of coprime) {
      e(8, g, `PGCD(${g * x}, ${g * y})`,
        [`ما القاسم المشترك الأكبر للعددين ${g * x} و${g * y}؟`, `Quel est le PGCD de ${g * x} et ${g * y} ?`, `What is the GCD of ${g * x} and ${g * y}?`]);
      e(9, g * x * y, `PPCM(${g * x}, ${g * y})`,
        [`ما المضاعف المشترك الأصغر للعددين ${g * x} و${g * y}؟`, `Quel est le PPCM de ${g * x} et ${g * y} ?`, `What is the LCM of ${g * x} and ${g * y}?`]);
    }
    for (let n = 6; n <= 28; n++) {
      e(9, n * (n - 1), `${n} × ${n - 1}`,
        [`ما قيمة ${n}! ÷ ${n - 2}! ؟`, `Que vaut ${n} ! ÷ ${n - 2} ! ?`, `What is ${n}! ÷ ${n - 2}!?`]);
    }
    for (let n = 5; n <= 22; n++) {
      e(8, n, `log2(${Math.pow(2, n)})`,
        [`ما قيمة اللوغاريتم الثنائي للعدد ${Math.pow(2, n)}؟`, `Que vaut le logarithme en base 2 de ${Math.pow(2, n)} ?`, `What is log base 2 of ${Math.pow(2, n)}?`]);
    }
    for (const a of range(3, 12)) for (const b of range(3, 6)) {
      e(b >= 5 ? 8 : 7, Math.pow(a, b), `${a}^${b}`,
        [`احسب قيمة ${a} أس ${b}.`, `Calcule ${a} puissance ${b}.`, `Calculate ${a} to the power of ${b}.`]);
    }
    for (let n = 21; n <= 90; n++) {
      e(8, (n * (n + 1)) / 2, `${n} × ${n + 1} ÷ 2`,
        [`ما مجموع الأعداد الصحيحة من 1 إلى ${n}؟`, `Quelle est la somme des entiers de 1 à ${n} ?`, `What is the sum of the integers from 1 to ${n}?`]);
    }
    for (const base of range(10, 70, 6)) for (const d of [4, 8, 12]) {
      const vals = [base, base + d, base + 2 * d, base + 3 * d];
      e(6, base + 1.5 * d, `(${vals.join(' + ')}) ÷ 4`,
        [`ما المتوسط الحسابي للأعداد ${vals.join(' و')}؟`, `Quelle est la moyenne de ${vals.join(', ')} ?`, `What is the mean of ${vals.join(', ')}?`]);
      e(7, base + 2 * d, `médiane`,
        [`ما وسيط الأعداد ${base} و${base + 4 * d} و${base + d} و${base + 3 * d} و${base + 2 * d}؟`,
         `Quelle est la médiane de ${base}, ${base + 4 * d}, ${base + d}, ${base + 3 * d} et ${base + 2 * d} ?`,
         `What is the median of ${base}, ${base + 4 * d}, ${base + d}, ${base + 3 * d} and ${base + 2 * d}?`]);
    }
    for (const red of range(2, 18, 2)) for (const blue of range(3, 21, 3)) {
      const tot = red + blue;
      e(7, Math.round((red / tot) * 10000) / 100, `${red}/${tot} × 100`,
        [`كيس فيه ${red} كرة حمراء و${blue} كرة زرقاء، ما احتمال سحب كرة حمراء بالنسبة المئوية؟`,
         `Un sac contient ${red} boules rouges et ${blue} bleues. Quelle est, en %, la probabilité de tirer une rouge ?`,
         `A bag has ${red} red and ${blue} blue balls. What is the probability, in %, of drawing a red ball?`],
        { u: '%', step: 5, max: 100 });
      // without replacement, both red (diff 10)
      if (red >= 4) e(10, Math.round(((red / tot) * ((red - 1) / (tot - 1))) * 10000) / 100,
        `${red}/${tot} × ${red - 1}/${tot - 1} × 100`,
        [`كيس فيه ${red} كرة حمراء و${blue} كرة زرقاء، سُحبت كرتان دون إرجاع، ما احتمال أن تكونا حمراوين معاً بالنسبة المئوية؟`,
         `Un sac contient ${red} boules rouges et ${blue} bleues. On tire deux boules sans remise : probabilité, en %, qu'elles soient toutes deux rouges ?`,
         `A bag has ${red} red and ${blue} blue balls. Two balls are drawn without replacement: what is the probability, in %, that both are red?`],
        { u: '%', step: 5, max: 100 });
    }
    for (let n = 6; n <= 24; n++) {
      e(9, (n * (n - 1)) / 2, `${n} × ${n - 1} ÷ 2`,
        [`كم طريقة لاختيار شخصين من مجموعة فيها ${n} شخصاً؟`, `De combien de façons peut-on choisir 2 personnes parmi ${n} ?`, `In how many ways can 2 people be chosen from ${n}?`]);
      if (n <= 20) e(10, (n * (n - 1) * (n - 2)) / 6, `${n} × ${n - 1} × ${n - 2} ÷ 6`,
        [`كم طريقة لاختيار 3 أشخاص من مجموعة فيها ${n} شخصاً؟`, `De combien de façons peut-on choisir 3 personnes parmi ${n} ?`, `In how many ways can 3 people be chosen from ${n}?`]);
    }
    for (const a of range(25, 85, 5)) for (const b of range(30, 90, 5)) {
      if (a + b < 170) e(4, 180 - a - b, `180 − ${a} − ${b}`,
        [`مثلث زاويتاه ${a}° و${b}°، ما قياس الزاوية الثالثة؟`, `Un triangle a des angles de ${a}° et ${b}°. Que vaut le troisième angle ?`,
         `A triangle has angles of ${a}° and ${b}°. What is the third angle?`], { u: '°', max: 179 });
    }
    for (const r of range(3, 36)) {
      e(6, Math.round(2 * 3.14 * r * 100) / 100, `2 × 3.14 × ${r}`,
        [`دائرة نصف قطرها ${r} سم، ما محيطها باعتبار π ≈ 3.14؟`, `Un cercle a un rayon de ${r} cm. Quel est son périmètre avec π ≈ 3,14 ?`,
         `A circle has radius ${r} cm. What is its circumference using π ≈ 3.14?`], { u: [' سم', ' cm', ' cm'], step: 3 });
      e(7, Math.round(3.14 * r * r * 100) / 100, `3.14 × ${r}²`,
        [`دائرة نصف قطرها ${r} سم، ما مساحتها باعتبار π ≈ 3.14؟`, `Un cercle a un rayon de ${r} cm. Quelle est son aire avec π ≈ 3,14 ?`,
         `A circle has radius ${r} cm. What is its area using π ≈ 3.14?`], { u: [' سم²', ' cm²', ' cm²'], step: 10 });
    }
    const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [20, 21, 29]];
    for (const [a, b, c] of triples) for (const k of range(2, 10)) {
      e(8, c * k, `√(${a * k}² + ${b * k}²)`,
        [`مثلث قائم الزاوية ضلعاه القائمان ${a * k} و${b * k}، ما طول الوتر؟`,
         `Un triangle rectangle a des côtés de l'angle droit de ${a * k} et ${b * k}. Quelle est l'hypoténuse ?`,
         `A right triangle has legs ${a * k} and ${b * k}. What is the hypotenuse?`]);
    }
    for (const a of range(4, 20, 2)) for (const b of range(3, 15, 3)) for (const c of range(2, 12, 2)) {
      e(6, a * b * c, `${a} × ${b} × ${c}`,
        [`متوازي مستطيلات أبعاده ${a} و${b} و${c} سم، ما حجمه بالسنتيمتر المكعب؟`,
         `Un pavé droit mesure ${a} × ${b} × ${c} cm. Quel est son volume en cm³ ?`,
         `A cuboid measures ${a} × ${b} × ${c} cm. What is its volume in cm³?`], { u: [' سم³', ' cm³', ' cm³'] });
    }
    for (const r of range(2, 14)) for (const h of range(3, 21, 3)) {
      e(8, Math.round(3.14 * r * r * h * 100) / 100, `3.14 × ${r}² × ${h}`,
        [`أسطوانة نصف قطر قاعدتها ${r} سم وارتفاعها ${h} سم، ما حجمها باعتبار π ≈ 3.14؟`,
         `Un cylindre a un rayon de ${r} cm et une hauteur de ${h} cm. Quel est son volume avec π ≈ 3,14 ?`,
         `A cylinder has radius ${r} cm and height ${h} cm. What is its volume using π ≈ 3.14?`],
        { u: [' سم³', ' cm³', ' cm³'], step: 25 });
    }
    for (const a of range(8, 48, 5)) for (const b of range(15, 75, 7)) {
      e(5, a - b, `${a} − ${b}`,
        [`ما ناتج ${a} − ${b}؟`, `Combien font ${a} − ${b} ?`, `What is ${a} − ${b}?`], { allowNeg: true });
      e(5, -a * 2 + b, `−${a} × 2 + ${b}`,
        [`ما قيمة −${a} × 2 + ${b}؟`, `Que vaut −${a} × 2 + ${b} ?`, `What is −${a} × 2 + ${b}?`], { allowNeg: true });
    }
    for (const a of [1.5, 2.5, 3.5, 4.5, 6.5, 7.5, 12.5, 15.5]) for (const b of range(4, 28, 4)) {
      e(6, a * b, `${a} × ${b}`,
        [`ما ناتج ${a} × ${b}؟`, `Combien font ${a} × ${b} ?`, `What is ${a} × ${b}?`], { step: 2 });
    }
    for (const x of range(2, 9)) for (const y of range(3, 11)) for (const k of [30, 50, 90]) {
      const total = (x + y) * k;
      e(7, x * k, `${total} × ${x}/${x + y}`,
        [`قُسّم مبلغ ${total} بنسبة ${x} إلى ${y}، ما الحصة الأولى؟`,
         `On partage ${total} dans le rapport ${x} : ${y}. Quelle est la première part ?`,
         `An amount of ${total} is split in the ratio ${x} : ${y}. What is the first share?`]);
    }
    // work-rate together (diff 10)
    for (const a of [2, 3, 4, 5, 6, 8, 10, 12]) for (const b of [3, 4, 6, 8, 12, 15, 20, 24]) {
      if (a === b) continue;
      const t = Math.round(((a * b) / (a + b)) * 100) / 100;
      e(10, t, `1 ÷ (1/${a} + 1/${b})`,
        [`عامل ينجز عملاً وحده في ${a} ساعات وآخر ينجزه وحده في ${b} ساعات، كم ساعة يحتاجان معاً لإنجازه؟`,
         `Un ouvrier fait un travail seul en ${a} h, un autre en ${b} h. En combien d'heures le font-ils ensemble ?`,
         `One worker does a job alone in ${a} hours, another in ${b} hours. How many hours do they need together?`],
        { u: [' ساعة', ' h', ' hours'], step: 0.5 });
    }
  }

  // ============================ SCIENCES — PHYSICS ============================
  {
    const src = ['الفيزياء — الميكانيك والكهرباء (SI)', 'Physique — mécanique et électricité (SI)', 'Physics — mechanics and electricity (SI)'];
    const e = F('sciences', 'الفيزياء', src);
    for (const t of range(2, 14)) for (const v of range(5, 45, 5)) {
      e(4, v, `${v * t} ÷ ${t}`,
        [`قطع جسم مسافة ${v * t} متراً في ${t} ثوانٍ بسرعة ثابتة، ما سرعته بالمتر في الثانية؟`,
         `Un objet parcourt ${v * t} m en ${t} s à vitesse constante. Quelle est sa vitesse en m/s ?`,
         `An object travels ${v * t} m in ${t} s at constant speed. What is its speed in m/s?`], { u: [' م/ث', ' m/s', ' m/s'] });
      e(4, v * t, `${v} × ${t}`,
        [`جسم يتحرك بسرعة ثابتة ${v} م/ث لمدة ${t} ثوانٍ، كم متراً يقطع؟`,
         `Un objet se déplace à ${v} m/s pendant ${t} s. Quelle distance parcourt-il en mètres ?`,
         `An object moves at ${v} m/s for ${t} s. How many metres does it travel?`], { u: [' م', ' m', ' m'] });
    }
    for (const v of range(12, 120, 12)) for (const t of range(2, 10)) {
      e(5, v * t, `${v} × ${t}`,
        [`سيارة تسير بسرعة ${v} كم/سا لمدة ${t} ساعات، كم كيلومتراً تقطع؟`,
         `Une voiture roule à ${v} km/h pendant ${t} h. Combien de kilomètres parcourt-elle ?`,
         `A car travels at ${v} km/h for ${t} hours. How many kilometres does it cover?`], { u: [' كم', ' km', ' km'] });
      e(5, t, `${v * t} ÷ ${v}`,
        [`رحلة طولها ${v * t} كم بسرعة ثابتة ${v} كم/سا، كم ساعة تستغرق؟`,
         `Un trajet de ${v * t} km à ${v} km/h constants dure combien d'heures ?`,
         `A journey of ${v * t} km at a constant ${v} km/h takes how many hours?`], { u: [' ساعة', ' h', ' hours'] });
    }
    for (const kmh of range(18, 216, 18)) {
      e(6, kmh / 3.6, `${kmh} ÷ 3.6`,
        [`حوّل السرعة ${kmh} كم/سا إلى متر في الثانية.`, `Convertis ${kmh} km/h en m/s.`, `Convert ${kmh} km/h to m/s.`],
        { u: [' م/ث', ' m/s', ' m/s'], step: 2 });
    }
    for (const ms of range(5, 65, 5)) {
      e(6, ms * 3.6, `${ms} × 3.6`,
        [`حوّل السرعة ${ms} م/ث إلى كيلومتر في الساعة.`, `Convertis ${ms} m/s en km/h.`, `Convert ${ms} m/s to km/h.`],
        { u: [' كم/سا', ' km/h', ' km/h'], step: 9 });
    }
    for (const m of range(2, 54, 4)) for (const a of range(2, 14, 2)) {
      e(5, m * a, `${m} × ${a}`,
        [`جسم كتلته ${m} كغ يتسارع بمقدار ${a} م/ث²، ما القوة المؤثرة عليه بالنيوتن؟`,
         `Un objet de ${m} kg accélère à ${a} m/s². Quelle force s'exerce sur lui, en newtons ?`,
         `An object of mass ${m} kg accelerates at ${a} m/s². What force acts on it, in newtons?`], { u: [' نيوتن', ' N', ' N'] });
      e(6, a, `${m * a} ÷ ${m}`,
        [`قوة مقدارها ${m * a} نيوتن تؤثر على جسم كتلته ${m} كغ، ما تسارعه بالمتر في الثانية المربعة؟`,
         `Une force de ${m * a} N agit sur un objet de ${m} kg. Quelle est son accélération en m/s² ?`,
         `A force of ${m * a} N acts on a ${m} kg object. What is its acceleration in m/s²?`], { u: [' م/ث²', ' m/s²', ' m/s²'] });
    }
    for (const m of range(5, 120, 5)) {
      e(6, Math.round(m * 9.8 * 10) / 10, `${m} × 9.8`,
        [`ما وزن جسم كتلته ${m} كغ باعتبار g = 9.8 م/ث²؟`, `Quel est le poids d'un objet de ${m} kg avec g = 9,8 m/s² ?`,
         `What is the weight of a ${m} kg object taking g = 9.8 m/s²?`], { u: [' نيوتن', ' N', ' N'], step: 9.8 });
    }
    for (const dens of [0.5, 0.8, 1, 1.2, 2, 2.5, 4, 5, 8]) for (const vol of range(2, 22, 2)) {
      e(6, dens * vol, `${dens} × ${vol}`,
        [`مادة كثافتها ${dens} غ/سم³ وحجمها ${vol} سم³، ما كتلتها بالغرام؟`,
         `Une matière de densité ${dens} g/cm³ occupe ${vol} cm³. Quelle est sa masse en grammes ?`,
         `A material with density ${dens} g/cm³ has volume ${vol} cm³. What is its mass in grams?`],
        { u: [' غ', ' g', ' g'], step: 2 });
      e(7, dens, `${fmt(dens * vol)} ÷ ${vol}`,
        [`جسم كتلته ${fmt(dens * vol)} غ وحجمه ${vol} سم³، ما كثافته بالغرام لكل سنتيمتر مكعب؟`,
         `Un objet a une masse de ${fmt(dens * vol)} g et un volume de ${vol} cm³. Quelle est sa densité en g/cm³ ?`,
         `An object has mass ${fmt(dens * vol)} g and volume ${vol} cm³. What is its density in g/cm³?`],
        { u: [' غ/سم³', ' g/cm³', ' g/cm³'], step: 0.4 });
    }
    for (const cur of range(2, 14)) for (const res of range(3, 33, 3)) {
      e(5, cur * res, `${cur} × ${res}`,
        [`تيار شدته ${cur} أمبير يمر في مقاومة ${res} أوم، ما التوتر بين طرفيها بالفولط؟`,
         `Un courant de ${cur} A traverse une résistance de ${res} Ω. Quelle est la tension à ses bornes, en volts ?`,
         `A current of ${cur} A flows through a ${res} Ω resistor. What is the voltage across it, in volts?`], { u: [' فولط', ' V', ' V'] });
      e(6, cur, `${cur * res} ÷ ${res}`,
        [`توتر ${cur * res} فولط مطبق على مقاومة ${res} أوم، ما شدة التيار بالأمبير؟`,
         `Une tension de ${cur * res} V est appliquée à une résistance de ${res} Ω. Quelle est l'intensité en ampères ?`,
         `A voltage of ${cur * res} V is applied across a ${res} Ω resistor. What is the current in amperes?`], { u: [' أمبير', ' A', ' A'] });
    }
    for (const volt of [6, 9, 12, 24, 48, 110, 220, 230]) for (const cur of range(1, 11)) {
      e(5, volt * cur, `${volt} × ${cur}`,
        [`جهاز يعمل بتوتر ${volt} فولط ويستهلك تياراً شدته ${cur} أمبير، ما استطاعته بالواط؟`,
         `Un appareil fonctionne sous ${volt} V et consomme ${cur} A. Quelle est sa puissance en watts ?`,
         `A device runs at ${volt} V and draws ${cur} A. What is its power in watts?`], { u: [' واط', ' W', ' W'] });
    }
    for (const pow of range(100, 2100, 200)) for (const hrs of range(2, 13)) {
      e(6, (pow * hrs) / 1000, `${pow} × ${hrs} ÷ 1000`,
        [`جهاز استطاعته ${pow} واط اشتغل ${hrs} ساعات، كم كيلوواط ساعة استهلك؟`,
         `Un appareil de ${pow} W fonctionne ${hrs} h. Combien de kWh consomme-t-il ?`,
         `A ${pow} W device runs for ${hrs} hours. How many kWh does it consume?`],
        { u: [' كيلوواط ساعة', ' kWh', ' kWh'], step: 0.5 });
    }
    for (const m of range(2, 42, 4)) for (const v of range(2, 22, 2)) {
      e(8, 0.5 * m * v * v, `0.5 × ${m} × ${v}²`,
        [`جسم كتلته ${m} كغ سرعته ${v} م/ث، ما طاقته الحركية بالجول؟`,
         `Un objet de ${m} kg se déplace à ${v} m/s. Quelle est son énergie cinétique en joules ?`,
         `An object of mass ${m} kg moves at ${v} m/s. What is its kinetic energy in joules?`], { u: [' جول', ' J', ' J'] });
    }
    for (const m of range(2, 32, 3)) for (const h of range(2, 32, 3)) {
      e(7, m * 10 * h, `${m} × 10 × ${h}`,
        [`جسم كتلته ${m} كغ على ارتفاع ${h} متراً، ما طاقته الكامنة الثقالية باعتبار g = 10 م/ث²؟`,
         `Un objet de ${m} kg est à ${h} m de hauteur. Quelle est son énergie potentielle avec g = 10 m/s² ?`,
         `An object of mass ${m} kg is ${h} m high. What is its gravitational potential energy taking g = 10 m/s²?`], { u: [' جول', ' J', ' J'] });
    }
    for (const area of range(2, 22, 2)) for (const pres of range(5, 55, 5)) {
      e(7, pres, `${pres * area} ÷ ${area}`,
        [`قوة ${pres * area} نيوتن موزعة على سطح مساحته ${area} م²، ما الضغط بالباسكال؟`,
         `Une force de ${pres * area} N s'exerce sur ${area} m². Quelle est la pression en pascals ?`,
         `A force of ${pres * area} N acts over ${area} m². What is the pressure in pascals?`], { u: [' باسكال', ' Pa', ' Pa'] });
    }
    for (const c of range(-20, 120, 5)) {
      e(6, c * 1.8 + 32, `${c} × 1.8 + 32`,
        [`حوّل درجة الحرارة ${c}° مئوية إلى فهرنهايت.`, `Convertis ${c} °C en degrés Fahrenheit.`, `Convert ${c}°C to Fahrenheit.`],
        { u: '°F', step: 9, allowNeg: true });
      e(5, c + 273.15, `${c} + 273.15`,
        [`حوّل درجة الحرارة ${c}° مئوية إلى كلفن.`, `Convertis ${c} °C en kelvins.`, `Convert ${c}°C to kelvin.`],
        { u: [' كلفن', ' K', ' K'], step: 10 });
    }
    for (const c of range(0, 100, 10)) {
      e(8, c, `(${c * 1.8 + 32} − 32) ÷ 1.8`,
        [`درجة حرارة مقدارها ${c * 1.8 + 32}° فهرنهايت، كم تساوي بالدرجة المئوية؟`,
         `Une température de ${c * 1.8 + 32} °F vaut combien en degrés Celsius ?`,
         `A temperature of ${c * 1.8 + 32}°F equals how many degrees Celsius?`], { u: '°C', step: 5 });
    }
    for (const freq of [2, 4, 5, 10, 20, 25, 50, 100, 200, 250, 500]) for (const lam of [2, 4, 5, 10, 20]) {
      e(7, freq * lam, `${freq} × ${lam}`,
        [`موجة ترددها ${freq} هرتز وطول موجتها ${lam} متراً، ما سرعة انتشارها بالمتر في الثانية؟`,
         `Une onde a une fréquence de ${freq} Hz et une longueur d'onde de ${lam} m. Quelle est sa célérité en m/s ?`,
         `A wave has frequency ${freq} Hz and wavelength ${lam} m. What is its speed in m/s?`], { u: [' م/ث', ' m/s', ' m/s'] });
    }
    for (const t of range(2, 12)) for (const acc of range(2, 12, 2)) for (const vi of range(0, 30, 10)) {
      e(7, vi + acc * t, `${vi} + ${acc} × ${t}`,
        [`جسم سرعته الابتدائية ${vi} م/ث يتسارع بمقدار ${acc} م/ث² لمدة ${t} ثوانٍ، ما سرعته النهائية؟`,
         `Un objet part à ${vi} m/s et accélère à ${acc} m/s² pendant ${t} s. Quelle est sa vitesse finale ?`,
         `An object starts at ${vi} m/s and accelerates at ${acc} m/s² for ${t} s. What is its final speed?`], { u: [' م/ث', ' m/s', ' m/s'] });
    }
    // average speed round trip (harmonic, diff 10)
    for (const v1 of [20, 30, 40, 50, 60, 80, 90, 100]) for (const v2 of [30, 40, 60, 80, 100, 120]) {
      if (v1 === v2) continue;
      const avg = Math.round(((2 * v1 * v2) / (v1 + v2)) * 100) / 100;
      e(10, avg, `2 × ${v1} × ${v2} ÷ (${v1} + ${v2})`,
        [`سيارة قطعت مسافة ذهاباً بسرعة ${v1} كم/سا وعادت نفس المسافة بسرعة ${v2} كم/سا، ما سرعتها المتوسطة في الرحلة كاملة؟`,
         `Une voiture fait l'aller à ${v1} km/h et le retour, même distance, à ${v2} km/h. Quelle est sa vitesse moyenne sur tout le trajet ?`,
         `A car travels out at ${v1} km/h and back the same distance at ${v2} km/h. What is its average speed for the whole trip?`],
        { u: [' كم/سا', ' km/h', ' km/h'], step: 5 });
    }
    for (const m1 of range(2, 22, 4)) for (const v1 of range(3, 18, 3)) for (const m2 of range(3, 18, 5)) {
      e(9, m1 * v1 + m2 * 2, `${m1} × ${v1} + ${m2} × 2`,
        [`جسمان يتحركان في الاتجاه نفسه: الأول كتلته ${m1} كغ وسرعته ${v1} م/ث، والثاني كتلته ${m2} كغ وسرعته 2 م/ث، ما كمية الحركة الكلية؟`,
         `Deux objets vont dans le même sens : ${m1} kg à ${v1} m/s et ${m2} kg à 2 m/s. Quelle est la quantité de mouvement totale ?`,
         `Two objects move in the same direction: ${m1} kg at ${v1} m/s and ${m2} kg at 2 m/s. What is the total momentum?`],
        { u: [' كغ·م/ث', ' kg·m/s', ' kg·m/s'] });
    }
    // unit conversions
    for (const x of range(2, 98, 4)) {
      e(2, x * 100, `${x} × 100`, [`كم سنتيمتراً في ${x} متراً؟`, `Combien de centimètres dans ${x} mètres ?`, `How many centimetres are in ${x} metres?`], { u: [' سم', ' cm', ' cm'] });
      e(2, x * 1000, `${x} × 1000`, [`كم غراماً في ${x} كيلوغراماً؟`, `Combien de grammes dans ${x} kilogrammes ?`, `How many grams are in ${x} kilograms?`], { u: [' غ', ' g', ' g'] });
      e(3, x * 1000, `${x} × 1000`, [`كم مليلتراً في ${x} لتراً؟`, `Combien de millilitres dans ${x} litres ?`, `How many millilitres are in ${x} litres?`], { u: [' مل', ' mL', ' mL'] });
      e(3, x * 60, `${x} × 60`, [`كم ثانية في ${x} دقيقة؟`, `Combien de secondes dans ${x} minutes ?`, `How many seconds are in ${x} minutes?`], { u: [' ثانية', ' s', ' seconds'] });
    }
    for (const x of range(15, 975, 40)) {
      e(4, x / 100, `${x} ÷ 100`, [`حوّل ${x} سنتيمتراً إلى متر.`, `Convertis ${x} cm en mètres.`, `Convert ${x} cm to metres.`], { u: [' م', ' m', ' m'], step: 0.5 });
      e(4, x * 10, `${x} × 10`, [`كم مليمتراً في ${x} سنتيمتراً؟`, `Combien de millimètres dans ${x} cm ?`, `How many millimetres are in ${x} cm?`], { u: [' مم', ' mm', ' mm'] });
    }
  }

  // ============================ SCIENCES — CHEMISTRY ============================
  {
    const src = ['الكيمياء — بنية الذرة والمحاليل', 'Chimie — atome et solutions', 'Chemistry — atoms and solutions'];
    const e = F('sciences', 'الكيمياء', src);
    for (const z of range(6, 46, 2)) for (const n of range(6, 56, 5)) {
      e(5, n, `${z + n} − ${z}`,
        [`ذرة عددها الذري ${z} وعددها الكتلي ${z + n}، كم نيوتروناً في نواتها؟`,
         `Un atome a un numéro atomique ${z} et un nombre de masse ${z + n}. Combien de neutrons dans son noyau ?`,
         `An atom has atomic number ${z} and mass number ${z + n}. How many neutrons are in its nucleus?`]);
      e(6, z + n, `${z} + ${n}`,
        [`ذرة فيها ${z} بروتوناً و${n} نيوتروناً، ما عددها الكتلي؟`,
         `Un atome contient ${z} protons et ${n} neutrons. Quel est son nombre de masse ?`,
         `An atom contains ${z} protons and ${n} neutrons. What is its mass number?`]);
    }
    for (const molar of [16, 18, 32, 40, 44, 58, 80, 100, 180]) for (const moles of [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]) {
      e(6, molar * moles, `${moles} × ${molar}`,
        [`مادة كتلتها المولية ${molar} غ/مول، ما كتلة ${moles} مول منها بالغرام؟`,
         `Une substance a une masse molaire de ${molar} g/mol. Quelle est la masse de ${moles} mol, en grammes ?`,
         `A substance has molar mass ${molar} g/mol. What is the mass of ${moles} mol, in grams?`], { u: [' غ', ' g', ' g'], step: 8 });
      e(7, moles, `${fmt(molar * moles)} ÷ ${molar}`,
        [`مادة كتلتها المولية ${molar} غ/مول، كم مولاً في ${fmt(molar * moles)} غ منها؟`,
         `Une substance a une masse molaire de ${molar} g/mol. Combien de moles dans ${fmt(molar * moles)} g ?`,
         `A substance has molar mass ${molar} g/mol. How many moles are in ${fmt(molar * moles)} g?`],
        { u: [' مول', ' mol', ' mol'], step: 0.5 });
    }
    for (const vol of [0.5, 1, 2, 2.5, 4, 5]) for (const conc of [0.2, 0.5, 1, 1.5, 2, 3]) {
      e(7, conc * vol, `${conc} × ${vol}`,
        [`محلول تركيزه ${conc} مول/لتر وحجمه ${vol} لتر، كم مولاً من المذاب فيه؟`,
         `Une solution de concentration ${conc} mol/L a un volume de ${vol} L. Combien de moles de soluté contient-elle ?`,
         `A solution of concentration ${conc} mol/L has volume ${vol} L. How many moles of solute does it contain?`],
        { u: [' مول', ' mol', ' mol'], step: 0.5 });
    }
    for (const c1 of [2, 4, 5, 8, 10]) for (const v1 of [10, 20, 25, 50]) for (const k of [2, 4, 5]) {
      e(8, c1 / k, `${c1} × ${v1} ÷ ${v1 * k}`,
        [`خُفّف ${v1} مل من محلول تركيزه ${c1} مول/لتر حتى أصبح الحجم ${v1 * k} مل، ما التركيز الجديد؟`,
         `On dilue ${v1} mL d'une solution à ${c1} mol/L jusqu'à ${v1 * k} mL. Quelle est la nouvelle concentration ?`,
         `${v1} mL of a ${c1} mol/L solution is diluted to ${v1 * k} mL. What is the new concentration?`],
        { u: [' مول/لتر', ' mol/L', ' mol/L'], step: 0.5 });
    }
    for (const solute of range(5, 95, 5)) for (const total of [100, 200, 250, 400, 500]) {
      if (solute >= total) continue;
      e(6, (solute / total) * 100, `${solute} ÷ ${total} × 100`,
        [`محلول كتلته ${total} غ يحتوي ${solute} غ من الملح، ما النسبة الكتلية للملح؟`,
         `Une solution de ${total} g contient ${solute} g de sel. Quel est le pourcentage massique du sel ?`,
         `A ${total} g solution contains ${solute} g of salt. What is the mass percentage of salt?`], { u: '%', step: 2.5, max: 100 });
    }
    for (let n = 1; n <= 14; n++) {
      e(8, n, `−log(10^−${n})`,
        [`محلول تركيز أيونات الهيدروجين فيه 10^−${n} مول/لتر، ما قيمة pH؟`,
         `Une solution a une concentration en ions hydrogène de 10^−${n} mol/L. Quel est son pH ?`,
         `A solution has hydrogen-ion concentration 10^−${n} mol/L. What is its pH?`], { max: 14 });
    }
    for (const p1 of [1, 2, 3, 4, 5]) for (const v1 of [10, 20, 30, 40, 60]) for (const k of [2, 3]) {
      e(8, p1 / k, `${p1} × ${v1} ÷ ${v1 * k}`,
        [`غاز ضغطه ${p1} أتموسفير وحجمه ${v1} لتر عند حرارة ثابتة، تمدد حتى ${v1 * k} لتر، ما ضغطه الجديد؟`,
         `Un gaz à ${p1} atm occupe ${v1} L à température constante, puis se détend à ${v1 * k} L. Quelle est sa nouvelle pression ?`,
         `A gas at ${p1} atm occupies ${v1} L at constant temperature, then expands to ${v1 * k} L. What is its new pressure?`],
        { u: [' أتموسفير', ' atm', ' atm'], step: 0.5 });
    }
    // mixture concentration (diff 10)
    for (const c1 of [10, 20, 30, 40]) for (const c2 of [50, 60, 80]) for (const v1 of [100, 200, 300]) for (const v2 of [100, 200]) {
      const fin = Math.round(((c1 * v1 + c2 * v2) / (v1 + v2)) * 100) / 100;
      e(10, fin, `(${c1} × ${v1} + ${c2} × ${v2}) ÷ ${v1 + v2}`,
        [`خُلط ${v1} غ من محلول ملحي تركيزه ${c1}% مع ${v2} غ من محلول تركيزه ${c2}%، ما تركيز الخليط؟`,
         `On mélange ${v1} g d'une solution salée à ${c1} % avec ${v2} g d'une solution à ${c2} %. Quelle est la concentration du mélange ?`,
         `${v1} g of a ${c1}% salt solution is mixed with ${v2} g of a ${c2}% solution. What is the mixture concentration?`],
        { u: '%', step: 5, max: 100 });
    }
    // isotope weighted average (diff 10)
    for (const m1 of [10, 12, 16, 24, 35, 63]) for (const dm of [1, 2, 3]) for (const ab of [20, 25, 40, 50, 60, 75, 80]) {
      const avg = Math.round(((m1 * ab + (m1 + dm) * (100 - ab)) / 100) * 100) / 100;
      e(10, avg, `(${m1} × ${ab} + ${m1 + dm} × ${100 - ab}) ÷ 100`,
        [`عنصر له نظيران كتلتاهما ${m1} و${m1 + dm}، ونسبة الأول ${ab}% والثاني ${100 - ab}%، ما كتلته الذرية المتوسطة؟`,
         `Un élément a deux isotopes de masses ${m1} et ${m1 + dm}, dans les proportions ${ab} % et ${100 - ab} %. Quelle est sa masse atomique moyenne ?`,
         `An element has two isotopes of masses ${m1} and ${m1 + dm}, in proportions ${ab}% and ${100 - ab}%. What is its average atomic mass?`],
        { step: 0.5 });
    }
  }

  // ============================ SCIENCES — BIOLOGY & ASTRONOMY ============================
  {
    const src = ['البيولوجيا — وظائف الجسم والوراثة', 'Biologie — physiologie et génétique', 'Biology — physiology and genetics'];
    const e = F('sciences', 'البيولوجيا', src);
    for (const bpm of range(55, 125, 5)) {
      e(4, bpm * 60, `${bpm} × 60`,
        [`قلب ينبض ${bpm} مرة في الدقيقة، كم نبضة في الساعة؟`, `Un cœur bat ${bpm} fois par minute. Combien de battements par heure ?`,
         `A heart beats ${bpm} times per minute. How many beats per hour?`], { u: [' نبضة', ' battements', ' beats'] });
      e(5, bpm * 60 * 24, `${bpm} × 60 × 24`,
        [`قلب ينبض ${bpm} مرة في الدقيقة بانتظام، كم نبضة في اليوم؟`, `Un cœur bat régulièrement ${bpm} fois par minute. Combien de battements par jour ?`,
         `A heart beats steadily ${bpm} times per minute. How many beats per day?`], { u: [' نبضة', ' battements', ' beats'] });
    }
    for (const rate of range(10, 26, 2)) {
      e(5, rate * 60 * 24, `${rate} × 60 × 24`,
        [`شخص يتنفس ${rate} مرة في الدقيقة بانتظام، كم مرة يتنفس في اليوم؟`,
         `Une personne respire régulièrement ${rate} fois par minute. Combien de respirations par jour ?`,
         `A person breathes steadily ${rate} times per minute. How many breaths per day?`], { u: [' مرة', ' respirations', ' breaths'] });
    }
    for (let n = 3; n <= 18; n++) {
      e(n > 12 ? 8 : 7, Math.pow(2, n), `2^${n}`,
        [`خلية تنقسم إلى خليتين في كل جيل، كم خلية بعد ${n} أجيال انطلاقاً من خلية واحدة؟`,
         `Une cellule se divise en deux à chaque génération. Combien de cellules après ${n} générations à partir d'une seule ?`,
         `A cell divides into two each generation. How many cells after ${n} generations starting from one?`], { u: [' خلية', ' cellules', ' cells'] });
    }
    for (const init of [100, 200, 500, 1000]) for (const dbl of [1, 2, 3]) for (const hrs of [6, 8, 9, 12]) {
      if (hrs % dbl !== 0) continue;
      e(9, init * Math.pow(2, hrs / dbl), `${init} × 2^${hrs / dbl}`,
        [`مستعمرة بكتيريا فيها ${init} بكتيريا وتتضاعف كل ${dbl} ساعة، كم بكتيريا بعد ${hrs} ساعات؟`,
         `Une colonie de ${init} bactéries double toutes les ${dbl} h. Combien de bactéries après ${hrs} h ?`,
         `A colony of ${init} bacteria doubles every ${dbl} hours. How many bacteria after ${hrs} hours?`], { u: [' بكتيريا', ' bactéries', ' bacteria'] });
    }
    for (const h of [1.5, 1.6, 1.7, 1.75, 1.8, 1.9]) for (const bmi of [19, 21, 23, 25, 27, 30]) {
      const mass = Math.round(bmi * h * h * 10) / 10;
      e(8, bmi, `${fmt(mass)} ÷ ${h}²`,
        [`شخص كتلته ${fmt(mass)} كغ وطوله ${h} م، ما مؤشر كتلة جسمه (الكتلة ÷ مربع الطول)؟`,
         `Une personne de ${fmt(mass)} kg mesure ${h} m. Quel est son IMC (masse ÷ taille²) ?`,
         `A person of mass ${fmt(mass)} kg is ${h} m tall. What is their BMI (mass ÷ height²)?`], { step: 1.5 });
    }
    for (const aPct of range(10, 42, 4)) {
      e(9, (100 - 2 * aPct) / 2, `(100 − 2 × ${aPct}) ÷ 2`,
        [`في جزيء DNA نسبة الأدينين ${aPct}%، وبقاعدة تشارغاف نسبة الغوانين تساوي نسبة السيتوزين، ما نسبة الغوانين؟`,
         `Dans un ADN, l'adénine représente ${aPct} %. Selon Chargaff, guanine = cytosine : quel est le pourcentage de guanine ?`,
         `In a DNA molecule adenine is ${aPct}%. By Chargaff's rule guanine equals cytosine: what percentage is guanine?`],
        { u: '%', step: 4, max: 100 });
    }
    for (const total of [40, 80, 120, 160, 200, 400]) {
      e(8, total / 4, `${total} × 25/100`,
        [`في تزاوج Aa × Aa تظهر الصفة المتنحية عند 25% من الأبناء، كم ابناً متوقعاً بهذه الصفة من ${total} ابناً؟`,
         `Dans un croisement Aa × Aa, le caractère récessif apparaît chez 25 % des descendants. Combien sur ${total} descendants ?`,
         `In an Aa × Aa cross the recessive trait appears in 25% of offspring. How many out of ${total} offspring?`]);
      e(7, total / 2, `${total} × 50/100`,
        [`في تزاوج Aa × aa يحمل 50% من الأبناء النمط Aa، كم ابناً متوقعاً بهذا النمط من ${total} ابناً؟`,
         `Dans un croisement Aa × aa, 50 % des descendants sont Aa. Combien sur ${total} descendants ?`,
         `In an Aa × aa cross, 50% of offspring are Aa. How many out of ${total} offspring?`]);
    }
    for (const rate of range(2, 22, 2)) for (const days of range(3, 16, 3)) {
      e(3, rate * days, `${rate} × ${days}`,
        [`نبتة تنمو ${rate} سم في اليوم، كم سنتيمتراً تنمو في ${days} أيام؟`,
         `Une plante pousse de ${rate} cm par jour. De combien pousse-t-elle en ${days} jours ?`,
         `A plant grows ${rate} cm per day. How much does it grow in ${days} days?`], { u: [' سم', ' cm', ' cm'] });
    }
  }
  {
    const src = ['علم الفلك — حركات الأرض والقمر', 'Astronomie — mouvements de la Terre et de la Lune', 'Astronomy — Earth and Moon motions'];
    const e = F('sciences', 'علم الفلك', src);
    for (const secs of [2, 4, 5, 8, 10, 20, 40, 60, 100, 500]) {
      e(7, 300000 * secs, `300000 × ${secs}`,
        [`سرعة الضوء تقارب 300000 كم/ثا، كم كيلومتراً يقطع الضوء في ${secs} ثوانٍ؟`,
         `La lumière va à environ 300 000 km/s. Quelle distance parcourt-elle en ${secs} s, en km ?`,
         `Light travels at about 300,000 km/s. How far does it go in ${secs} seconds, in km?`], { u: [' كم', ' km', ' km'] });
    }
    for (const hrs of range(1, 25)) {
      e(6, hrs * 15, `${hrs} × 15`,
        [`الأرض تدور 360° في 24 ساعة، كم درجة تدور في ${hrs} ساعة؟`,
         `La Terre tourne de 360° en 24 h. De combien de degrés tourne-t-elle en ${hrs} h ?`,
         `Earth rotates 360° in 24 hours. How many degrees does it rotate in ${hrs} hours?`], { u: '°', step: 15, max: 360 });
    }
    for (const n of range(2, 25)) {
      e(6, Math.round(29.5 * n * 10) / 10, `29.5 × ${n}`,
        [`الدورة القمرية تقارب 29.5 يوماً، كم يوماً في ${n} دورات قمرية؟`,
         `Le cycle lunaire dure environ 29,5 jours. Combien de jours pour ${n} cycles ?`,
         `The lunar cycle is about 29.5 days. How many days are ${n} lunar cycles?`], { u: [' يوماً', ' jours', ' days'], step: 10 });
      e(5, n * 150, `${n} × 150`,
        [`الوحدة الفلكية تقارب 150 مليون كم، كم مليون كيلومتر في ${n} وحدات فلكية؟`,
         `L'unité astronomique vaut environ 150 millions de km. Combien de millions de km pour ${n} UA ?`,
         `One astronomical unit is about 150 million km. How many million km are ${n} AU?`],
        { u: [' مليون كم', ' millions de km', ' million km'] });
    }
    for (const days of [88, 225, 365, 687, 730, 1095, 1460, 2920, 4380]) {
      e(7, Math.round((days / 365) * 100) / 100, `${days} ÷ 365`,
        [`كوكب يكمل دورته حول الشمس في ${days} يوماً، كم سنة أرضية تقارب هذه المدة باعتبار السنة 365 يوماً؟`,
         `Une planète fait le tour du Soleil en ${days} jours. Combien d'années terrestres cela fait-il (année = 365 jours) ?`,
         `A planet orbits the Sun in ${days} days. About how many Earth years is that (year = 365 days)?`],
        { u: [' سنة', ' ans', ' years'], step: 0.5 });
    }
  }

  // ============================ ECONOMICS ============================
  {
    const src = ['الاقتصاد — حسابات تجارية ومالية', 'Économie — calculs commerciaux et financiers', 'Economics — commercial and financial calculations'];
    const e = F('economics', 'المالية', src);
    const cur = [' وحدة نقدية', ' unités monétaires', ' currency units'];
    for (const cost of range(120, 1920, 120)) for (const gain of range(30, 480, 30)) {
      e(3, gain, `${cost + gain} − ${cost}`,
        [`اشترى تاجر سلعة بـ${cost} وباعها بـ${cost + gain}، ما ربحه؟`,
         `Un commerçant achète un article ${cost} et le revend ${cost + gain}. Quel est son bénéfice ?`,
         `A trader buys an item for ${cost} and sells it for ${cost + gain}. What is the profit?`], { u: cur });
    }
    for (const cost of [200, 400, 500, 800, 1000, 2000, 2500, 4000, 5000]) for (const p of [5, 10, 15, 20, 25, 30, 40, 50]) {
      e(6, (cost * p) / 100, `${cost} × ${p}/100`,
        [`سلعة كلفتها ${cost} بيعت بربح نسبته ${p}% من الكلفة، ما مقدار الربح؟`,
         `Un article coûtant ${cost} est vendu avec un bénéfice de ${p} % du coût. Quel est le montant du bénéfice ?`,
         `An item costing ${cost} is sold at a profit of ${p}% of cost. What is the profit amount?`], { u: cur });
      e(6, cost + (cost * p) / 100, `${cost} × ${100 + p}/100`,
        [`سلعة كلفتها ${cost} أضيف إليها هامش ربح ${p}%، ما سعر بيعها؟`,
         `Un article coûtant ${cost} reçoit une marge de ${p} %. Quel est son prix de vente ?`,
         `An item costing ${cost} gets a ${p}% markup. What is its selling price?`], { u: cur });
    }
    for (const price of [250, 400, 600, 800, 1200, 1500, 2000, 3000, 4500, 6000, 9000, 12000]) for (const d of [5, 10, 15, 20, 25, 30, 40, 50, 60]) {
      e(5, price - (price * d) / 100, `${price} × ${100 - d}/100`,
        [`سعر سلعة ${price} وعليها تخفيض ${d}%، كم يدفع الزبون؟`,
         `Un article coûte ${price} avec une remise de ${d} %. Combien paie le client ?`,
         `An item costs ${price} with a ${d}% discount. How much does the customer pay?`], { u: cur });
      e(5, (price * d) / 100, `${price} × ${d}/100`,
        [`سعر سلعة ${price} وعليها تخفيض ${d}%، ما مقدار التخفيض؟`,
         `Un article coûte ${price} avec une remise de ${d} %. Quel est le montant de la remise ?`,
         `An item costs ${price} with a ${d}% discount. What is the discount amount?`], { u: cur });
    }
    for (const final of [180, 360, 450, 720, 900, 1440, 1800, 2700, 3600, 5400]) for (const d of [10, 20, 25, 40, 50]) {
      e(8, (final * 100) / (100 - d), `${final} × 100 ÷ ${100 - d}`,
        [`بعد تخفيض ${d}% أصبح سعر سلعة ${final}، ما سعرها الأصلي قبل التخفيض؟`,
         `Après une remise de ${d} %, un article coûte ${final}. Quel était son prix initial ?`,
         `After a ${d}% discount an item costs ${final}. What was its original price?`], { u: cur });
    }
    for (const ht of [200, 500, 1000, 2000, 4000, 5000, 10000, 20000]) for (const vat of [9, 19]) {
      e(6, ht + (ht * vat) / 100, `${ht} × ${100 + vat}/100`,
        [`سعر سلعة دون رسم ${ht} ونسبة الرسم على القيمة المضافة ${vat}%، ما السعر شاملاً الرسم؟`,
         `Un article coûte ${ht} hors taxe, TVA ${vat} %. Quel est le prix TTC ?`,
         `An item costs ${ht} before tax, VAT is ${vat}%. What is the price including tax?`], { u: cur });
      e(6, (ht * vat) / 100, `${ht} × ${vat}/100`,
        [`سعر سلعة دون رسم ${ht} ونسبة الرسم على القيمة المضافة ${vat}%، ما مقدار الرسم وحده؟`,
         `Un article coûte ${ht} hors taxe, TVA ${vat} %. Quel est le montant de la TVA seule ?`,
         `An item costs ${ht} before tax, VAT is ${vat}%. What is the VAT amount alone?`], { u: cur });
    }
    for (const ht of [1000, 2000, 5000, 10000]) for (const vat of [10, 20, 25]) {
      const ttc = ht + (ht * vat) / 100;
      e(9, ht, `${ttc} × 100 ÷ ${100 + vat}`,
        [`سعر سلعة شاملاً رسماً نسبته ${vat}% هو ${ttc}، ما سعرها دون رسم؟`,
         `Le prix TTC d'un article est ${ttc} avec une TVA de ${vat} %. Quel est le prix hors taxe ?`,
         `The tax-inclusive price of an item is ${ttc} with ${vat}% VAT. What is the pre-tax price?`], { u: cur });
    }
    for (const principal of [1000, 2000, 5000, 10000, 20000, 50000]) for (const rate of [2, 3, 4, 5, 6, 8, 10]) for (const yrs of [1, 2, 3, 5]) {
      e(7, (principal * rate * yrs) / 100, `${principal} × ${rate} × ${yrs} ÷ 100`,
        [`أودع مبلغ ${principal} بفائدة بسيطة سنوية ${rate}% لمدة ${yrs} سنة، ما مقدار الفائدة؟`,
         `On place ${principal} à intérêt simple de ${rate} % par an pendant ${yrs} ans. Quel est l'intérêt ?`,
         `${principal} is deposited at ${rate}% simple annual interest for ${yrs} years. What is the interest?`], { u: cur });
    }
    for (const principal of [1000, 2000, 4000, 5000, 10000]) for (const rate of [5, 10, 20]) {
      e(9, Math.round(principal * Math.pow(1 + rate / 100, 2) * 100) / 100, `${principal} × ${(1 + rate / 100).toFixed(2)}²`,
        [`مبلغ ${principal} ينمو بفائدة مركبة سنوية ${rate}%، كم يصبح بعد سنتين؟`,
         `Un capital de ${principal} croît à intérêts composés de ${rate} % par an. Que devient-il après 2 ans ?`,
         `A capital of ${principal} grows at ${rate}% compound annual interest. What does it become after 2 years?`], { u: cur });
      e(10, Math.round(principal * Math.pow(1 + rate / 100, 3) * 100) / 100, `${principal} × ${(1 + rate / 100).toFixed(2)}³`,
        [`مبلغ ${principal} ينمو بفائدة مركبة سنوية ${rate}%، كم يصبح بعد 3 سنوات؟`,
         `Un capital de ${principal} croît à intérêts composés de ${rate} % par an. Que devient-il après 3 ans ?`,
         `A capital of ${principal} grows at ${rate}% compound annual interest. What does it become after 3 years?`], { u: cur });
    }
    // successive percentage changes (diff 10)
    for (const price of [400, 800, 1000, 2000, 5000]) for (const up of [10, 20, 25, 50]) for (const down of [10, 20, 30, 40]) {
      e(10, Math.round(price * (1 + up / 100) * (1 - down / 100) * 100) / 100,
        `${price} × ${(1 + up / 100).toFixed(2)} × ${(1 - down / 100).toFixed(2)}`,
        [`سعر سلعة ${price} ارتفع أولاً بنسبة ${up}% ثم انخفض بنسبة ${down}%، ما سعرها النهائي؟`,
         `Un prix de ${price} augmente d'abord de ${up} % puis baisse de ${down} %. Quel est le prix final ?`,
         `A price of ${price} first rises by ${up}% then falls by ${down}%. What is the final price?`], { u: cur });
    }
    for (const amount of range(50, 950, 50)) for (const rate of [120, 135, 140, 150, 200, 250]) {
      e(5, amount * rate, `${amount} × ${rate}`,
        [`سعر صرف مذكور: الوحدة الأجنبية تساوي ${rate} وحدة محلية، كم وحدة محلية تساوي ${amount} وحدة أجنبية؟`,
         `Taux de change donné : 1 unité étrangère = ${rate} unités locales. Combien d'unités locales pour ${amount} unités étrangères ?`,
         `Given exchange rate: 1 foreign unit = ${rate} local units. How many local units are ${amount} foreign units?`], { u: cur });
    }
    for (const rate of [125, 140, 160, 200, 250]) for (const foreign of range(20, 400, 20)) {
      e(7, foreign, `${foreign * rate} ÷ ${rate}`,
        [`سعر صرف مذكور: الوحدة الأجنبية تساوي ${rate} وحدة محلية، كم وحدة أجنبية تساوي ${foreign * rate} وحدة محلية؟`,
         `Taux de change donné : 1 unité étrangère = ${rate} unités locales. Combien d'unités étrangères pour ${foreign * rate} unités locales ?`,
         `Given exchange rate: 1 foreign unit = ${rate} local units. How many foreign units are ${foreign * rate} local units?`]);
    }
    for (const monthly of range(30000, 150000, 10000)) {
      e(4, monthly * 12, `${monthly} × 12`,
        [`راتب شهري مقداره ${monthly}، ما مجموع الراتب في السنة؟`,
         `Un salaire mensuel est de ${monthly}. Quel est le salaire annuel total ?`,
         `A monthly salary is ${monthly}. What is the total annual salary?`], { u: cur });
    }
    for (const hourly of range(200, 1600, 100)) for (const hrs of range(4, 13, 2)) for (const days of [20, 22, 25]) {
      e(6, hourly * hrs * days, `${hourly} × ${hrs} × ${days}`,
        [`أجر عامل ${hourly} في الساعة، يعمل ${hrs} ساعات يومياً لمدة ${days} يوماً في الشهر، ما أجره الشهري؟`,
         `Un ouvrier gagne ${hourly} par heure, travaille ${hrs} h par jour pendant ${days} jours par mois. Quel est son salaire mensuel ?`,
         `A worker earns ${hourly} per hour, works ${hrs} hours a day for ${days} days a month. What is the monthly wage?`], { u: cur });
    }
    for (const qty of range(4, 44, 4)) for (const unit of range(25, 525, 25)) {
      e(4, qty * unit, `${qty} × ${unit}`,
        [`ثمن الوحدة الواحدة ${unit}، ما ثمن ${qty} وحدة؟`,
         `Une unité coûte ${unit}. Combien coûtent ${qty} unités ?`,
         `One unit costs ${unit}. How much do ${qty} units cost?`], { u: cur });
      e(5, unit, `${qty * unit} ÷ ${qty}`,
        [`دُفع ${qty * unit} ثمناً لـ${qty} وحدة متساوية الثمن، ما ثمن الوحدة؟`,
         `On paie ${qty * unit} pour ${qty} unités de même prix. Quel est le prix d'une unité ?`,
         `${qty * unit} is paid for ${qty} units of equal price. What is the price of one unit?`], { u: cur });
    }
    for (const price of range(50, 550, 50)) for (const qty of range(20, 220, 20)) for (const costUnit of [20, 30, 40]) {
      if (costUnit >= price) continue;
      e(7, (price - costUnit) * qty, `(${price} − ${costUnit}) × ${qty}`,
        [`مصنع يبيع المنتج بـ${price} وكلفته ${costUnit}، باع ${qty} منتجاً، ما ربحه الإجمالي؟`,
         `Une usine vend un produit ${price}, il coûte ${costUnit} à produire, elle en vend ${qty}. Quel est le bénéfice total ?`,
         `A factory sells a product for ${price}, it costs ${costUnit} to make, and ${qty} are sold. What is the total profit?`], { u: cur });
    }
    for (const fixed of [10000, 20000, 30000, 50000, 60000]) for (const margin of [25, 50, 100, 200, 250]) {
      e(9, fixed / margin, `${fixed} ÷ ${margin}`,
        [`تكاليف ثابتة مقدارها ${fixed} وربح كل وحدة مباعة ${margin}، كم وحدة يجب بيعها لتغطية التكاليف الثابتة؟`,
         `Les coûts fixes sont de ${fixed} et chaque unité vendue rapporte ${margin}. Combien d'unités faut-il vendre pour couvrir les coûts fixes ?`,
         `Fixed costs are ${fixed} and each unit sold earns ${margin}. How many units must be sold to cover fixed costs?`],
        { u: [' وحدة', ' unités', ' units'] });
    }
    for (const oldP of [200, 400, 500, 800, 1000, 2000]) for (const p of [5, 10, 15, 20, 25, 30, 40, 60]) {
      e(6, oldP + (oldP * p) / 100, `${oldP} × ${100 + p}/100`,
        [`سعر كان ${oldP} فارتفع بنسبة ${p}%، ما السعر الجديد؟`,
         `Un prix de ${oldP} augmente de ${p} %. Quel est le nouveau prix ?`,
         `A price of ${oldP} rises by ${p}%. What is the new price?`], { u: cur });
      e(7, p, `(${oldP + (oldP * p) / 100} − ${oldP}) ÷ ${oldP} × 100`,
        [`ارتفع سعر من ${oldP} إلى ${oldP + (oldP * p) / 100}، ما نسبة الارتفاع؟`,
         `Un prix passe de ${oldP} à ${oldP + (oldP * p) / 100}. Quel est le pourcentage d'augmentation ?`,
         `A price rises from ${oldP} to ${oldP + (oldP * p) / 100}. What is the percentage increase?`], { u: '%', step: 5 });
    }
    for (const workers of range(3, 33, 3)) for (const perDay of range(5, 45, 5)) for (const days of [5, 10, 20]) {
      e(6, workers * perDay * days, `${workers} × ${perDay} × ${days}`,
        [`${workers} عمال ينتج كل منهم ${perDay} قطعة يومياً، كم قطعة ينتجون في ${days} أيام؟`,
         `${workers} ouvriers produisent chacun ${perDay} pièces par jour. Combien de pièces en ${days} jours ?`,
         `${workers} workers each produce ${perDay} pieces per day. How many pieces in ${days} days?`], { u: [' قطعة', ' pièces', ' pieces'] });
    }
    for (const installment of range(5000, 45000, 5000)) for (const months of [12, 24, 36, 48, 60]) {
      e(5, installment * months, `${installment} × ${months}`,
        [`قرض يُسدد بقسط شهري ${installment} لمدة ${months} شهراً، ما مجموع ما يُدفع؟`,
         `Un prêt est remboursé par mensualités de ${installment} pendant ${months} mois. Quel est le total payé ?`,
         `A loan is repaid in monthly instalments of ${installment} for ${months} months. What is the total paid?`], { u: cur });
    }
    for (const goal of [60000, 120000, 180000, 240000, 360000]) for (const monthly of [5000, 6000, 10000, 12000, 15000, 20000]) {
      if (goal % monthly !== 0) continue;
      e(6, goal / monthly, `${goal} ÷ ${monthly}`,
        [`شخص يدخر ${monthly} كل شهر وهدفه جمع ${goal}، كم شهراً يحتاج؟`,
         `Une personne épargne ${monthly} par mois et veut réunir ${goal}. Combien de mois lui faut-il ?`,
         `A person saves ${monthly} per month and wants to reach ${goal}. How many months are needed?`],
        { u: [' شهراً', ' mois', ' months'] });
    }
    for (const shares of range(10, 210, 10)) for (const div of [15, 25, 40, 60, 90]) {
      e(6, shares * div, `${shares} × ${div}`,
        [`مستثمر يملك ${shares} سهماً وربح السهم الواحد ${div}، ما مجموع أرباحه؟`,
         `Un investisseur détient ${shares} actions rapportant chacune ${div} de dividende. Quel est le total ?`,
         `An investor holds ${shares} shares each paying a dividend of ${div}. What is the total?`], { u: cur });
    }
  }

  // ============================ TECHNOLOGY ============================
  {
    const src = ['التكنولوجيا — الأنظمة العددية والبيانات', 'Technologie — systèmes de numération et données', 'Technology — number systems and data'];
    const e = F('technology', 'الحاسوب', src);
    for (let n = 17; n <= 255; n += 3) {
      e(7, n, `bin→dec`,
        [`ما قيمة العدد الثنائي ${n.toString(2)} بالنظام العشري؟`, `Que vaut le nombre binaire ${n.toString(2)} en décimal ?`, `What is the binary number ${n.toString(2)} in decimal?`]);
      e(7, n.toString(2), `dec→bin`,
        [`ما كتابة العدد العشري ${n} بالنظام الثنائي؟`, `Comment s'écrit le nombre décimal ${n} en binaire ?`, `How is the decimal number ${n} written in binary?`],
        { pool: [(n + 1).toString(2), (n - 1).toString(2), (n + 2).toString(2), (n + 8).toString(2), (n ^ 1).toString(2)] });
    }
    for (let n = 257; n <= 2047; n += 37) {
      e(9, n, `bin→dec`,
        [`حوّل العدد الثنائي ${n.toString(2)} إلى النظام العشري.`, `Convertis le binaire ${n.toString(2)} en décimal.`, `Convert the binary number ${n.toString(2)} to decimal.`]);
      e(9, n.toString(2), `dec→bin`,
        [`حوّل العدد العشري ${n} إلى النظام الثنائي.`, `Convertis le décimal ${n} en binaire.`, `Convert the decimal number ${n} to binary.`],
        { pool: [(n + 1).toString(2), (n - 2).toString(2), (n + 16).toString(2), (n ^ 4).toString(2)] });
    }
    for (let n = 16; n <= 255; n += 4) {
      const hex = n.toString(16).toUpperCase();
      e(8, n, `hex→dec`,
        [`ما قيمة العدد الست عشري ${hex} بالنظام العشري؟`, `Que vaut le nombre hexadécimal ${hex} en décimal ?`, `What is the hexadecimal number ${hex} in decimal?`]);
      e(8, hex, `dec→hex`,
        [`ما كتابة العدد العشري ${n} بالنظام الست عشري؟`, `Comment s'écrit le décimal ${n} en hexadécimal ?`, `How is decimal ${n} written in hexadecimal?`],
        { pool: [(n + 1).toString(16).toUpperCase(), (n - 1).toString(16).toUpperCase(), (n + 16).toString(16).toUpperCase(), (n + 2).toString(16).toUpperCase()] });
    }
    for (let n = 9; n <= 511; n += 9) {
      const oct = n.toString(8);
      e(8, n, `oct→dec`,
        [`ما قيمة العدد الثماني ${oct} بالنظام العشري؟`, `Que vaut le nombre octal ${oct} en décimal ?`, `What is the octal number ${oct} in decimal?`]);
      e(8, oct, `dec→oct`,
        [`ما كتابة العدد العشري ${n} بالنظام الثماني؟`, `Comment s'écrit le décimal ${n} en octal ?`, `How is decimal ${n} written in octal?`],
        { pool: [(n + 1).toString(8), (n - 1).toString(8), (n + 8).toString(8), (n + 2).toString(8)] });
    }
    // binary / hex addition (diff 9-10)
    for (const a of range(21, 121, 10)) for (const b of range(13, 93, 10)) {
      e(10, (a + b).toString(2), `${a} + ${b} = ${a + b}`,
        [`ما ناتج جمع العددين الثنائيين ${a.toString(2)} + ${b.toString(2)} مكتوباً بالنظام الثنائي؟`,
         `Quel est le résultat, en binaire, de ${a.toString(2)} + ${b.toString(2)} ?`,
         `What is ${a.toString(2)} + ${b.toString(2)}, written in binary?`],
        { pool: [(a + b + 1).toString(2), (a + b - 1).toString(2), (a + b + 2).toString(2), (a + b + 8).toString(2)] });
      e(10, (a + b).toString(16).toUpperCase(), `${a} + ${b} = ${a + b}`,
        [`ما ناتج جمع العددين الست عشريين ${a.toString(16).toUpperCase()} + ${b.toString(16).toUpperCase()} مكتوباً بالنظام الست عشري؟`,
         `Quel est le résultat, en hexadécimal, de ${a.toString(16).toUpperCase()} + ${b.toString(16).toUpperCase()} ?`,
         `What is ${a.toString(16).toUpperCase()} + ${b.toString(16).toUpperCase()}, written in hexadecimal?`],
        { pool: [(a + b + 1).toString(16).toUpperCase(), (a + b - 1).toString(16).toUpperCase(), (a + b + 16).toString(16).toUpperCase(), (a + b + 2).toString(16).toUpperCase()] });
    }
    for (const x of range(2, 98, 4)) {
      e(3, x * 8, `${x} × 8`, [`كم بتاً في ${x} بايت؟`, `Combien de bits dans ${x} octets ?`, `How many bits are in ${x} bytes?`], { u: [' بت', ' bits', ' bits'] });
      e(4, x, `${x * 8} ÷ 8`, [`كم بايتاً في ${x * 8} بت؟`, `Combien d'octets dans ${x * 8} bits ?`, `How many bytes are in ${x * 8} bits?`], { u: [' بايت', ' octets', ' bytes'] });
    }
    for (const x of [1, 2, 3, 4, 5, 8, 10, 16, 20, 32, 50, 64, 100, 128, 256, 512]) {
      e(5, x * 1024, `${x} × 1024`,
        [`باعتبار 1 كيلوبايت = 1024 بايت، كم بايتاً في ${x} كيلوبايت؟`,
         `Avec 1 Ko = 1024 octets, combien d'octets dans ${x} Ko ?`,
         `Taking 1 KB = 1024 bytes, how many bytes are in ${x} KB?`], { u: [' بايت', ' octets', ' bytes'] });
      e(5, x * 1024, `${x} × 1024`,
        [`باعتبار 1 ميغابايت = 1024 كيلوبايت، كم كيلوبايت في ${x} ميغابايت؟`,
         `Avec 1 Mo = 1024 Ko, combien de Ko dans ${x} Mo ?`,
         `Taking 1 MB = 1024 KB, how many KB are in ${x} MB?`], { u: [' كيلوبايت', ' Ko', ' KB'] });
      e(6, x * 1024, `${x} × 1024`,
        [`باعتبار 1 غيغابايت = 1024 ميغابايت، كم ميغابايت في ${x} غيغابايت؟`,
         `Avec 1 Go = 1024 Mo, combien de Mo dans ${x} Go ?`,
         `Taking 1 GB = 1024 MB, how many MB are in ${x} GB?`], { u: [' ميغابايت', ' Mo', ' MB'] });
    }
    for (const sizeMB of [10, 20, 25, 40, 50, 80, 100, 200, 250, 400, 500]) for (const speed of [8, 10, 16, 20, 40, 50, 80, 100]) {
      e(8, (sizeMB * 8) / speed, `${sizeMB} × 8 ÷ ${speed}`,
        [`ملف حجمه ${sizeMB} ميغابايت يُنزَّل بسرعة ${speed} ميغابت في الثانية، كم ثانية يستغرق التنزيل؟`,
         `Un fichier de ${sizeMB} Mo est téléchargé à ${speed} Mbit/s. Combien de secondes dure le téléchargement ?`,
         `A ${sizeMB} MB file is downloaded at ${speed} Mbit/s. How many seconds does the download take?`],
        { u: [' ثانية', ' s', ' seconds'], step: 2 });
    }
    for (const [w, h] of [[640, 480], [800, 600], [1024, 768], [1280, 720], [1366, 768], [1600, 900], [1920, 1080], [2560, 1440], [3840, 2160], [720, 480], [1080, 1080], [2048, 1152]]) {
      e(5, w * h, `${w} × ${h}`,
        [`شاشة دقتها ${w} × ${h} بكسل، ما العدد الكلي للبكسلات؟`,
         `Un écran a une résolution de ${w} × ${h} pixels. Combien de pixels au total ?`,
         `A screen has resolution ${w} × ${h} pixels. How many pixels in total?`], { u: [' بكسل', ' pixels', ' pixels'] });
      e(7, Math.round((w * h) / 100000) / 10, `${w} × ${h} ÷ 1000000`,
        [`صورة أبعادها ${w} × ${h} بكسل، كم ميغابكسل تقارب؟`,
         `Une image mesure ${w} × ${h} pixels. Combien de mégapixels environ ?`,
         `An image is ${w} × ${h} pixels. About how many megapixels is that?`],
        { u: [' ميغابكسل', ' Mpx', ' megapixels'], step: 0.5 });
    }
    for (let n = 2; n <= 24; n++) {
      e(8, Math.pow(2, n) - 2, `2^${n} − 2`,
        [`شبكة فيها ${n} بتات مخصصة للمضيفين، كم عنوان مضيف صالحاً للاستعمال (2^${n} − 2)؟`,
         `Un réseau réserve ${n} bits pour les hôtes. Combien d'adresses d'hôtes utilisables (2^${n} − 2) ?`,
         `A network reserves ${n} bits for hosts. How many usable host addresses are there (2^${n} − 2)?`]);
    }
    for (const prefix of range(16, 30)) {
      e(10, Math.pow(2, 32 - prefix) - 2, `2^${32 - prefix} − 2`,
        [`شبكة IPv4 ببادئة /${prefix}، كم عنوان مضيف صالحاً للاستعمال فيها؟`,
         `Un réseau IPv4 en /${prefix} : combien d'adresses d'hôtes utilisables ?`,
         `An IPv4 network with prefix /${prefix}: how many usable host addresses does it have?`]);
    }
    for (const capGB of [8, 16, 32, 64, 128, 256]) for (const photoMB of [2, 4, 5, 8, 10, 16]) {
      const photos = Math.floor((capGB * 1024) / photoMB);
      e(7, photos, `${capGB} × 1024 ÷ ${photoMB}`,
        [`ذاكرة سعتها ${capGB} غيغابايت (1 غيغابايت = 1024 ميغابايت) وصورة حجمها ${photoMB} ميغابايت، كم صورة كاملة تتسع لها الذاكرة؟`,
         `Une mémoire de ${capGB} Go (1 Go = 1024 Mo), une photo de ${photoMB} Mo : combien de photos entières peut-elle contenir ?`,
         `A ${capGB} GB memory (1 GB = 1024 MB), a photo of ${photoMB} MB: how many whole photos fit?`],
        { u: [' صورة', ' photos', ' photos'] });
    }
    for (const fps of [24, 25, 30, 50, 60, 120, 144, 240]) for (const secs of range(2, 32, 3)) {
      e(5, fps * secs, `${fps} × ${secs}`,
        [`فيديو بمعدل ${fps} إطاراً في الثانية مدته ${secs} ثوانٍ، كم إطاراً فيه؟`,
         `Une vidéo à ${fps} images par seconde dure ${secs} s. Combien d'images contient-elle ?`,
         `A video at ${fps} frames per second lasts ${secs} seconds. How many frames does it contain?`], { u: [' إطاراً', ' images', ' frames'] });
    }
    for (const bitrate of [4, 8, 10, 16, 20, 25, 40, 50]) for (const mins of [1, 2, 5, 10, 20, 30, 60]) {
      e(9, (bitrate * mins * 60) / 8, `${bitrate} × ${mins} × 60 ÷ 8`,
        [`فيديو معدل بتاته ${bitrate} ميغابت في الثانية ومدته ${mins} دقيقة، ما حجمه بالميغابايت؟`,
         `Une vidéo a un débit de ${bitrate} Mbit/s et dure ${mins} min. Quelle est sa taille en Mo ?`,
         `A video has bitrate ${bitrate} Mbit/s and lasts ${mins} minutes. What is its size in MB?`],
        { u: [' ميغابايت', ' Mo', ' MB'] });
    }
    for (const alphabet of [10, 26, 36, 52, 62]) for (const len of [2, 3, 4]) {
      e(len >= 4 ? 9 : 8, Math.pow(alphabet, len), `${alphabet}^${len}`,
        [`كلمة سر من ${len} خانات، كل خانة من ${alphabet} رمزاً ممكناً، كم كلمة سر ممكنة؟`,
         `Un mot de passe de ${len} caractères, chacun parmi ${alphabet} symboles : combien de mots de passe possibles ?`,
         `A password of ${len} characters, each from ${alphabet} possible symbols: how many passwords are possible?`]);
    }
    for (const total of [128, 256, 512, 1000, 1024, 2000]) for (const p of [10, 20, 25, 40, 50, 60, 75, 80, 90]) {
      e(6, (total * p) / 100, `${total} × ${p}/100`,
        [`قرص سعته ${total} غيغابايت ممتلئ بنسبة ${p}%، كم غيغابايت مستعملاً؟`,
         `Un disque de ${total} Go est rempli à ${p} %. Combien de Go sont utilisés ?`,
         `A ${total} GB disk is ${p}% full. How many GB are used?`], { u: [' غيغابايت', ' Go', ' GB'] });
    }
    // programming loops
    const ep = F('technology', 'البرمجة', src);
    for (const start of range(0, 50, 10)) for (const step of range(2, 12, 2)) for (const n of range(5, 30, 5)) {
      ep(7, start + step * n, `${start} + ${step} × ${n}`,
        [`متغير يبدأ بـ${start} وتضيف إليه حلقة ${step} في كل مرة، كم يصبح بعد ${n} مرات؟`,
         `Une variable commence à ${start} et une boucle lui ajoute ${step} à chaque tour. Que vaut-elle après ${n} tours ?`,
         `A variable starts at ${start} and a loop adds ${step} each time. What is its value after ${n} iterations?`]);
    }
    for (const a of range(3, 33, 3)) for (const b of range(4, 44, 4)) {
      ep(6, a * b, `${a} × ${b}`,
        [`حلقتان متداخلتان: الخارجية ${a} مرات والداخلية ${b} مرات في كل دورة، كم مرة يُنفَّذ جسم الحلقة الداخلية؟`,
         `Deux boucles imbriquées : l'externe ${a} tours, l'interne ${b} tours à chaque fois. Combien d'exécutions du corps interne ?`,
         `Two nested loops: the outer runs ${a} times, the inner ${b} times each round. How many times does the inner body run?`],
        { u: [' مرة', ' fois', ' times'] });
    }
    for (let k = 4; k <= 20; k++) {
      ep(9, k, `log2(${Math.pow(2, k)})`,
        [`بحث ثنائي في قائمة مرتبة فيها ${Math.pow(2, k)} عنصراً ينصّف المجال كل خطوة، كم خطوة تكفي في أسوأ حالة تقريباً؟`,
         `Une recherche dichotomique dans ${Math.pow(2, k)} éléments divise l'intervalle par deux à chaque pas. Combien de pas au pire, environ ?`,
         `Binary search in a sorted list of ${Math.pow(2, k)} items halves the range each step. About how many steps suffice in the worst case?`],
        { u: [' خطوة', ' pas', ' steps'] });
    }
    for (let n = 5; n <= 30; n++) {
      ep(10, (n * (n - 1)) / 2, `${n} × ${n - 1} ÷ 2`,
        [`فرز فقاعي يقارن كل عنصر بما بعده، كم مقارنة يجري على قائمة فيها ${n} عنصراً في أسوأ حالة؟`,
         `Un tri à bulles compare chaque élément aux suivants. Combien de comparaisons pour ${n} éléments, au pire ?`,
         `Bubble sort compares each element with those after it. How many comparisons for ${n} elements in the worst case?`],
        { u: [' مقارنة', ' comparaisons', ' comparisons'] });
    }
  }

  // ============================ GEOGRAPHY ============================
  {
    const src = ['الجغرافيا — الخرائط والمسافات والسكان', 'Géographie — cartes, distances et population', 'Geography — maps, distances and population'];
    const e = F('geography', 'الخرائط', src);
    for (const x of range(2, 98, 3)) {
      e(2, x * 1000, `${x} × 1000`, [`كم متراً في ${x} كيلومتراً؟`, `Combien de mètres dans ${x} km ?`, `How many metres are in ${x} km?`], { u: [' م', ' m', ' m'] });
    }
    for (const x of range(1500, 49500, 1500)) {
      e(4, x / 1000, `${x} ÷ 1000`, [`حوّل ${x} متراً إلى كيلومتر.`, `Convertis ${x} m en km.`, `Convert ${x} m to km.`], { u: [' كم', ' km', ' km'], step: 0.5 });
    }
    for (const scale of [10000, 25000, 50000, 100000, 200000, 500000, 1000000]) for (const cm of range(2, 22, 2)) {
      const realKm = (scale * cm) / 100000;
      e(7, realKm, `${cm} × ${scale} ÷ 100000`,
        [`خريطة مقياسها 1:${scale}، المسافة بين مدينتين عليها ${cm} سم، ما المسافة الحقيقية بالكيلومتر؟`,
         `Sur une carte au 1:${scale}, deux villes sont à ${cm} cm. Quelle est la distance réelle en km ?`,
         `On a 1:${scale} map, two cities are ${cm} cm apart. What is the real distance in km?`],
        { u: [' كم', ' km', ' km'], step: Math.max(0.5, realKm / 10) });
    }
    for (const scale of [20000, 50000, 100000, 250000]) for (const km of [5, 10, 15, 20, 25, 50, 75, 100]) {
      const cm = (km * 100000) / scale;
      if (!Number.isInteger(cm * 2)) continue;
      e(8, cm, `${km} × 100000 ÷ ${scale}`,
        [`خريطة مقياسها 1:${scale}، مسافة حقيقية ${km} كم، كم سنتيمتراً تمثل على الخريطة؟`,
         `Sur une carte au 1:${scale}, une distance réelle de ${km} km est représentée par combien de cm ?`,
         `On a 1:${scale} map, a real distance of ${km} km is represented by how many cm?`],
        { u: [' سم', ' cm', ' cm'], step: 2 });
    }
    // time zones (offset difference stated)
    for (const hour of range(0, 23, 2)) for (const diff of [-8, -5, -3, -2, 2, 3, 5, 8, 10]) {
      const there = ((hour + diff) % 24 + 24) % 24;
      e(6, there, `(${hour} + ${diff}) mod 24`,
        [`الساعة في مدينة أ هي ${hour}:00، ومدينة ب متقدمة عليها بـ${diff} ساعة (قيمة سالبة تعني متأخرة)، ما الساعة في مدينة ب؟`,
         `Il est ${hour} h dans la ville A ; la ville B a un décalage de ${diff} h (négatif = en retard). Quelle heure est-il en B ?`,
         `It is ${hour}:00 in city A; city B is offset by ${diff} hours (negative means behind). What time is it in city B?`],
        { u: ':00', step: 2, max: 23, min: 0 });
    }
    for (const deg of range(2, 88, 4)) {
      e(6, deg * 60, `${deg} × 60`,
        [`زاوية مقدارها ${deg} درجة، كم دقيقة قوسية تساوي (الدرجة = 60 دقيقة)؟`,
         `Un angle de ${deg} degrés vaut combien de minutes d'arc (1° = 60') ?`,
         `An angle of ${deg} degrees equals how many arcminutes (1° = 60')?`], { u: [' دقيقة', "'", "'"] });
    }
    for (const deg of range(5, 80, 5)) for (const mins of [15, 30, 45]) {
      e(8, deg * 60 + mins, `${deg} × 60 + ${mins}`,
        [`إحداثية مقدارها ${deg}° و${mins}′، كم دقيقة قوسية تساوي في المجموع؟`,
         `Une coordonnée vaut ${deg}° ${mins}′. Combien de minutes d'arc au total ?`,
         `A coordinate is ${deg}° ${mins}′. How many arcminutes is that in total?`], { u: [' دقيقة', "'", "'"] });
    }
    for (const dens of range(20, 420, 20)) for (const area of [50, 100, 200, 250, 500, 1000]) {
      e(6, dens, `${dens * area} ÷ ${area}`,
        [`منطقة عدد سكانها ${dens * area} نسمة ومساحتها ${area} كم²، ما كثافتها السكانية؟`,
         `Une région compte ${dens * area} habitants pour ${area} km². Quelle est sa densité de population ?`,
         `A region has ${dens * area} inhabitants over ${area} km². What is its population density?`],
        { u: [' نسمة/كم²', ' hab/km²', ' people/km²'] });
      e(6, dens * area, `${dens} × ${area}`,
        [`منطقة كثافتها السكانية ${dens} نسمة/كم² ومساحتها ${area} كم²، كم عدد سكانها؟`,
         `Une région a une densité de ${dens} hab/km² et une superficie de ${area} km². Combien d'habitants ?`,
         `A region has density ${dens} people/km² and area ${area} km². How many inhabitants?`],
        { u: [' نسمة', ' habitants', ' inhabitants'] });
    }
    for (const v of range(40, 130, 10)) for (const t of range(2, 13)) {
      e(5, v * t, `${v} × ${t}`,
        [`قطار يسير بسرعة ثابتة ${v} كم/سا لمدة ${t} ساعات بين مدينتين، ما المسافة بينهما؟`,
         `Un train roule à ${v} km/h constants pendant ${t} h entre deux villes. Quelle distance les sépare ?`,
         `A train travels at a constant ${v} km/h for ${t} hours between two cities. How far apart are they?`], { u: [' كم', ' km', ' km'] });
    }
    for (const alt of range(500, 5500, 500)) for (const rate of [6, 6.5]) {
      e(8, Math.round(((alt / 1000) * rate) * 100) / 100, `${alt} ÷ 1000 × ${rate}`,
        [`تنخفض الحرارة ${rate}° كل 1000 متر ارتفاعاً، كم تنخفض عند الصعود ${alt} متراً؟`,
         `La température baisse de ${rate}° tous les 1000 m. De combien baisse-t-elle en montant de ${alt} m ?`,
         `Temperature falls ${rate}° per 1000 m of altitude. How much does it fall climbing ${alt} m?`],
        { u: '°', step: 2 });
    }
    for (const monthly of range(15, 215, 10)) {
      e(5, monthly * 12, `${monthly} × 12`,
        [`متوسط الأمطار الشهري في مدينة ${monthly} مم، ما مجموع أمطار السنة إذا استمر المعدل نفسه؟`,
         `Une ville reçoit en moyenne ${monthly} mm de pluie par mois. Quel total annuel au même rythme ?`,
         `A city averages ${monthly} mm of rain per month. What is the annual total at the same rate?`], { u: [' مم', ' mm', ' mm'] });
    }
    for (const a of range(300, 3300, 300)) for (const b of range(200, 2200, 200)) {
      if (a === b) continue;
      e(4, Math.abs(a - b), `|${a} − ${b}|`,
        [`نهر طوله ${a} كم وآخر طوله ${b} كم، ما الفرق بين طوليهما؟`,
         `Un fleuve mesure ${a} km, un autre ${b} km. Quelle est la différence de longueur ?`,
         `One river is ${a} km long, another ${b} km. What is the difference in length?`], { u: [' كم', ' km', ' km'] });
    }
    for (const dLat of range(1, 31)) {
      e(7, dLat * 111, `${dLat} × 111`,
        [`الفرق في خط العرض بين مدينتين ${dLat} درجة، وكل درجة تقارب 111 كم، ما المسافة التقريبية بينهما شمالاً-جنوباً؟`,
         `Deux villes diffèrent de ${dLat} degrés de latitude ; 1 degré ≈ 111 km. Quelle distance nord-sud approximative ?`,
         `Two cities differ by ${dLat} degrees of latitude; 1 degree ≈ 111 km. About how far apart are they north–south?`],
        { u: [' كم', ' km', ' km'] });
    }
    for (const total of [1000000, 2000000, 5000000, 10000000]) for (const p of [20, 25, 30, 40, 50, 60, 70, 75, 80]) {
      e(6, (total * p) / 100, `${total} × ${p}/100`,
        [`بلد عدد سكانه ${total} نسمة، نسبة سكان المدن فيه ${p}%، كم عدد سكان المدن؟`,
         `Un pays compte ${total} habitants, dont ${p} % en ville. Combien d'habitants urbains ?`,
         `A country has ${total} inhabitants, ${p}% of them urban. How many urban inhabitants?`],
        { u: [' نسمة', ' habitants', ' inhabitants'] });
    }
    for (const bearing of range(0, 350, 20)) {
      e(6, (bearing + 180) % 360, `(${bearing} + 180) mod 360`,
        [`اتجاه سير سفينة ${bearing}°، ما الاتجاه المعاكس تماماً؟`,
         `Un navire suit un cap de ${bearing}°. Quel est le cap exactement opposé ?`,
         `A ship sails on a bearing of ${bearing}°. What is the exactly opposite bearing?`], { u: '°', step: 30, max: 359, min: 0 });
      for (const turn of [45, 90, 135, 270]) {
        e(7, (bearing + turn) % 360, `(${bearing} + ${turn}) mod 360`,
          [`اتجاه سير سفينة ${bearing}° ثم انعطفت ${turn}° باتجاه عقارب الساعة، ما اتجاهها الجديد؟`,
           `Un navire suit un cap de ${bearing}° puis vire de ${turn}° dans le sens horaire. Quel est son nouveau cap ?`,
           `A ship sails on a bearing of ${bearing}° then turns ${turn}° clockwise. What is its new bearing?`],
          { u: '°', step: 30, max: 359, min: 0 });
      }
    }
    for (const pop of [500000, 1000000, 2000000, 4000000]) for (const rate of [1, 2, 3]) {
      e(9, Math.round(pop * Math.pow(1 + rate / 100, 2)), `${pop} × ${(1 + rate / 100).toFixed(2)}²`,
        [`مدينة عدد سكانها ${pop} نسمة ينمو بنسبة ${rate}% سنوياً، كم يصبح بعد سنتين؟`,
         `Une ville de ${pop} habitants croît de ${rate} % par an. Combien d'habitants après 2 ans ?`,
         `A city of ${pop} inhabitants grows by ${rate}% per year. How many inhabitants after 2 years?`],
        { u: [' نسمة', ' habitants', ' inhabitants'] });
    }
  }

  // ============================ HISTORY ============================
  {
    const src = ['التاريخ — حساب السنوات والقرون', 'Histoire — calcul des années et des siècles', 'History — years and centuries arithmetic'];
    const e = F('history', 'التاريخ الحديث', src);
    for (let cent = 2; cent <= 21; cent++) for (const off of [1, 25, 50, 75, 99, 100]) {
      const year = (cent - 1) * 100 + off;
      e(5, cent, `⌊(${year} − 1) ÷ 100⌋ + 1`,
        [`حدث وقع سنة ${year} ميلادية، في أي قرن وقع؟`,
         `Un événement a lieu en l'an ${year}. À quel siècle appartient-il ?`,
         `An event happens in the year ${year}. Which century is it in?`],
        { u: [' قرن', 'e siècle', 'th century'], step: 1, min: 1 });
    }
    for (const start of range(1000, 1950, 50)) for (const span of [25, 40, 60, 80, 100, 150, 200]) {
      e(4, span, `${start + span} − ${start}`,
        [`كم سنة بين عامي ${start} و${start + span}؟`,
         `Combien d'années entre ${start} et ${start + span} ?`,
         `How many years are there between ${start} and ${start + span}?`], { u: [' سنة', ' ans', ' years'] });
      e(5, start + span, `${start} + ${span}`,
        [`حدث وقع سنة ${start}، بعد كم سنة نصل إلى سنة ${start + span}؟ ما السنة بعد ${span} سنة من ${start}؟`,
         `Un événement a lieu en ${start}. Quelle année obtient-on ${span} ans plus tard ?`,
         `An event happens in ${start}. What year is ${span} years later?`]);
    }
    for (const start of range(1200, 1900, 50)) for (const dur of [12, 18, 24, 30, 36, 45]) {
      e(4, dur, `${start + dur} − ${start}`,
        [`حاكم تولى الحكم سنة ${start} وتركه سنة ${start + dur}، كم سنة حكم؟`,
         `Un souverain règne de ${start} à ${start + dur}. Combien d'années de règne ?`,
         `A ruler reigns from ${start} to ${start + dur}. How many years did he reign?`], { u: [' سنة', ' ans', ' years'] });
    }
    for (const birth of range(1400, 1950, 50)) for (const age of [20, 30, 40, 50, 60, 70]) {
      e(5, age, `${birth + age} − ${birth}`,
        [`شخصية وُلدت سنة ${birth} وقامت بعمل مشهور سنة ${birth + age}، كم كان عمرها آنذاك؟`,
         `Une personnalité née en ${birth} accomplit son œuvre célèbre en ${birth + age}. Quel âge avait-elle ?`,
         `A figure born in ${birth} does their famous work in ${birth + age}. How old were they?`], { u: [' سنة', ' ans', ' years'] });
    }
    for (const bc of range(50, 950, 50)) for (const ad of range(50, 950, 50)) {
      e(9, bc + ad - 1, `${bc} + ${ad} − 1`,
        [`كم سنة بين سنة ${bc} قبل الميلاد وسنة ${ad} ميلادية (لا توجد سنة صفر)؟`,
         `Combien d'années entre ${bc} av. J.-C. et ${ad} apr. J.-C. (il n'y a pas d'année zéro) ?`,
         `How many years are there between ${bc} BC and AD ${ad} (there is no year zero)?`], { u: [' سنة', ' ans', ' years'] });
    }
    for (const n of range(2, 40)) {
      e(3, n * 100, `${n} × 100`, [`كم سنة في ${n} قرناً؟`, `Combien d'années dans ${n} siècles ?`, `How many years are in ${n} centuries?`], { u: [' سنة', ' ans', ' years'] });
      e(3, n * 10, `${n} × 10`, [`كم سنة في ${n} عقود؟`, `Combien d'années dans ${n} décennies ?`, `How many years are in ${n} decades?`], { u: [' سنة', ' ans', ' years'] });
    }
    for (let mill = 1; mill <= 3; mill++) for (const off of [1, 250, 500, 750, 999]) {
      const year = (mill - 1) * 1000 + off;
      if (year > 2026) continue;
      e(6, mill, `⌊(${year} − 1) ÷ 1000⌋ + 1`,
        [`سنة ${year} ميلادية تنتمي إلى أي ألفية؟`,
         `L'année ${year} appartient à quel millénaire ?`,
         `The year ${year} belongs to which millennium?`], { step: 1, min: 1 });
    }
    for (const a of range(1200, 1900, 100)) for (const b of range(1400, 2000, 100)) {
      if (b <= a || (a + b) % 2 !== 0) continue;
      e(7, (a + b) / 2, `(${a} + ${b}) ÷ 2`,
        [`ما السنة التي تقع في منتصف المسافة الزمنية بين سنتي ${a} و${b}؟`,
         `Quelle année se situe exactement à mi-chemin entre ${a} et ${b} ?`,
         `What year lies exactly halfway between ${a} and ${b}?`]);
    }
    for (const start of range(1500, 1950, 30)) for (const dur of [4, 6, 8, 10, 14, 20]) {
      e(4, start + dur, `${start} + ${dur}`,
        [`حرب بدأت سنة ${start} ودامت ${dur} سنوات، في أي سنة انتهت؟`,
         `Une guerre commence en ${start} et dure ${dur} ans. En quelle année se termine-t-elle ?`,
         `A war begins in ${start} and lasts ${dur} years. In what year does it end?`]);
    }
  }

  // ============================ SPORT ============================
  {
    const src = ['قواعد كرة القدم — IFAB: الفوز 3 نقاط والتعادل نقطة', 'Règles du football — IFAB : victoire 3 points, nul 1 point', 'Football rules — IFAB: win 3 points, draw 1 point'];
    const e = F('sport', 'كرة القدم', src);
    for (const w of range(0, 30, 2)) for (const d of range(0, 16, 2)) {
      e(4, 3 * w + d, `3 × ${w} + ${d}`,
        [`فريق كرة قدم فاز في ${w} مباراة وتعادل في ${d}، كم نقطة جمع (الفوز 3 نقاط والتعادل نقطة)؟`,
         `Une équipe de football gagne ${w} matchs et fait ${d} nuls. Combien de points (victoire 3, nul 1) ?`,
         `A football team wins ${w} matches and draws ${d}. How many points (win 3, draw 1)?`],
        { u: [' نقطة', ' points', ' points'] });
    }
    for (const current of range(10, 70, 10)) for (const left of range(1, 11)) {
      e(5, current + 3 * left, `${current} + 3 × ${left}`,
        [`فريق عنده ${current} نقطة وبقيت له ${left} مباريات، ما أقصى نقاط يمكن أن يصل إليها؟`,
         `Une équipe a ${current} points et ${left} matchs à jouer. Quel est son maximum de points possible ?`,
         `A team has ${current} points and ${left} matches left. What is its maximum possible points total?`],
        { u: [' نقطة', ' points', ' points'] });
    }
    for (const matches of [10, 20, 25, 30, 34, 38]) for (const avg of [1.5, 2, 2.5, 3]) {
      const goals = matches * avg;
      e(6, avg, `${goals} ÷ ${matches}`,
        [`فريق سجل ${goals} هدفاً في ${matches} مباراة، ما متوسط أهدافه في المباراة؟`,
         `Une équipe marque ${goals} buts en ${matches} matchs. Quelle est sa moyenne de buts par match ?`,
         `A team scores ${goals} goals in ${matches} matches. What is its average goals per match?`],
        { u: [' هدف', ' buts', ' goals'], step: 0.5 });
    }
    for (const gf of range(20, 100, 5)) for (const ga of range(10, 80, 5)) {
      e(3, gf - ga, `${gf} − ${ga}`,
        [`فريق سجل ${gf} هدفاً واستقبل ${ga} هدفاً، ما فارق أهدافه؟`,
         `Une équipe marque ${gf} buts et en encaisse ${ga}. Quelle est sa différence de buts ?`,
         `A team scores ${gf} goals and concedes ${ga}. What is its goal difference?`], { allowNeg: true });
    }
    for (const played of [20, 25, 30, 40, 50]) for (const p of [20, 30, 40, 50, 60, 70, 80]) {
      e(6, p, `${(played * p) / 100} ÷ ${played} × 100`,
        [`فريق لعب ${played} مباراة وفاز في ${(played * p) / 100} منها، ما نسبة فوزه؟`,
         `Une équipe joue ${played} matchs et en gagne ${(played * p) / 100}. Quel est son pourcentage de victoires ?`,
         `A team plays ${played} matches and wins ${(played * p) / 100} of them. What is its win percentage?`],
        { u: '%', step: 10, max: 100 });
    }
    for (const gap of range(1, 31)) {
      e(8, Math.ceil(gap / 3), `⌈${gap} ÷ 3⌉`,
        [`فريق متأخر عن المتصدر بـ${gap} نقطة، كم فوزاً على الأقل يحتاج لتعويض الفارق إذا خسر المتصدر كل مبارياته (الفوز 3 نقاط)؟`,
         `Une équipe a ${gap} points de retard sur le leader. Combien de victoires au minimum pour combler l'écart si le leader perd tout (victoire = 3 points) ?`,
         `A team trails the leader by ${gap} points. At least how many wins to close the gap if the leader loses everything (win = 3 points)?`],
        { u: [' فوز', ' victoires', ' wins'] });
    }
    const eb = F('sport', 'كرة السلة', ['قواعد كرة السلة FIBA: الرمية الحرة نقطة والثلاثية 3 نقاط', 'Règles FIBA : lancer franc 1 point, tir à trois points 3', 'FIBA rules: free throw 1 point, three-pointer 3 points']);
    for (const two of range(5, 35, 5)) for (const three of range(2, 17, 2)) for (const ft of range(0, 16, 5)) {
      eb(6, 2 * two + 3 * three + ft, `2 × ${two} + 3 × ${three} + ${ft}`,
        [`لاعب كرة سلة سجل ${two} سلة بنقطتين و${three} رميات ثلاثية و${ft} رمية حرة، كم نقطة سجل؟`,
         `Un basketteur marque ${two} paniers à 2 points, ${three} tirs à 3 points et ${ft} lancers francs. Combien de points ?`,
         `A basketball player makes ${two} two-pointers, ${three} three-pointers and ${ft} free throws. How many points?`],
        { u: [' نقطة', ' points', ' points'] });
    }
    for (const q of range(15, 40, 5)) for (const r of range(10, 35, 5)) {
      eb(2, 2 * q + 2 * r, `${q} + ${r} + ${q} + ${r}`,
        [`فريق كرة سلة سجل في الأشواط الأربعة: ${q} و${r} و${q} و${r} نقطة، ما مجموع نقاطه؟`,
         `Une équipe de basket marque par quart-temps : ${q}, ${r}, ${q} et ${r} points. Quel est son total ?`,
         `A basketball team scores by quarter: ${q}, ${r}, ${q} and ${r} points. What is its total?`],
        { u: [' نقطة', ' points', ' points'] });
    }
    const ea = F('sport', 'ألعاب القوى', ['ألعاب القوى — حساب السرعة والإيقاع', 'Athlétisme — vitesse et allure', 'Athletics — speed and pace']);
    for (const dist of [100, 200, 400, 800, 1000, 1500, 5000, 10000]) for (const v of [4, 5, 8, 10]) {
      if (dist / v > 3600) continue;
      ea(6, dist / v, `${dist} ÷ ${v}`,
        [`عدّاء يقطع ${dist} متراً بسرعة ثابتة ${v} م/ث، كم ثانية يستغرق؟`,
         `Un coureur parcourt ${dist} m à ${v} m/s constants. Combien de secondes lui faut-il ?`,
         `A runner covers ${dist} m at a constant ${v} m/s. How many seconds does it take?`], { u: [' ثانية', ' s', ' seconds'] });
    }
    for (const km of [5, 10, 15, 20, 25, 40]) for (const pace of [4, 5, 6]) {
      ea(7, km * pace, `${km} × ${pace}`,
        [`عدّاء إيقاعه ${pace} دقائق لكل كيلومتر، كم دقيقة يحتاج لقطع ${km} كم بالإيقاع نفسه؟`,
         `Un coureur a une allure de ${pace} min/km. Combien de minutes pour ${km} km à la même allure ?`,
         `A runner's pace is ${pace} minutes per kilometre. How many minutes for ${km} km at the same pace?`],
        { u: [' دقيقة', ' minutes', ' minutes'] });
      ea(7, pace, `${km * pace} ÷ ${km}`,
        [`عدّاء قطع ${km} كم في ${km * pace} دقيقة، ما إيقاعه بالدقائق لكل كيلومتر؟`,
         `Un coureur parcourt ${km} km en ${km * pace} minutes. Quelle est son allure en min/km ?`,
         `A runner covers ${km} km in ${km * pace} minutes. What is their pace in minutes per kilometre?`],
        { u: [' دقيقة/كم', ' min/km', ' min/km'], step: 0.5 });
    }
    for (const laps of range(4, 44, 4)) for (const pool of [25, 50]) {
      ea(4, laps * pool, `${laps} × ${pool}`,
        [`سبّاح قطع ${laps} طولاً في مسبح طوله ${pool} متراً، كم متراً سبح؟`,
         `Un nageur fait ${laps} longueurs dans un bassin de ${pool} m. Quelle distance nage-t-il ?`,
         `A swimmer does ${laps} lengths in a ${pool} m pool. How far do they swim?`], { u: [' م', ' m', ' m'] });
    }
    for (const year of range(2000, 2025, 4)) for (const n of range(1, 9)) {
      ea(6, year + 4 * n, `${year} + 4 × ${n}`,
        [`الألعاب الأولمبية الصيفية تقام كل 4 سنوات، إذا أقيمت دورة سنة ${year} ففي أي سنة تقام الدورة رقم ${n} بعدها؟`,
         `Les Jeux olympiques d'été ont lieu tous les 4 ans. Si une édition a lieu en ${year}, en quelle année aura lieu la ${n}e édition suivante ?`,
         `The Summer Olympics are held every 4 years. If an edition is held in ${year}, in what year is the ${n}th edition after it?`]);
    }
    for (const v of range(20, 65, 5)) for (const t of range(2, 9)) {
      ea(5, v * t, `${v} × ${t}`,
        [`درّاج يسير بسرعة ثابتة ${v} كم/سا لمدة ${t} ساعات، كم كيلومتراً يقطع؟`,
         `Un cycliste roule à ${v} km/h constants pendant ${t} h. Combien de kilomètres parcourt-il ?`,
         `A cyclist rides at a constant ${v} km/h for ${t} hours. How many kilometres do they cover?`], { u: [' كم', ' km', ' km'] });
    }
  }

  // ============================ CULTURE ============================
  {
    const src = ['الثقافة العامة — التقويم والوقت والأعداد', 'Culture générale — calendrier, temps et nombres', 'General culture — calendar, time and numbers'];
    const e = F('culture', 'المعرفة اليومية', src);
    for (const w of range(2, 60, 2)) {
      e(2, w * 7, `${w} × 7`, [`كم يوماً في ${w} أسبوعاً؟`, `Combien de jours dans ${w} semaines ?`, `How many days are in ${w} weeks?`], { u: [' يوماً', ' jours', ' days'] });
      e(3, w, `${w * 7} ÷ 7`, [`كم أسبوعاً في ${w * 7} يوماً؟`, `Combien de semaines dans ${w * 7} jours ?`, `How many weeks are in ${w * 7} days?`], { u: [' أسبوعاً', ' semaines', ' weeks'] });
    }
    for (const y of range(2, 40)) {
      e(2, y * 12, `${y} × 12`, [`كم شهراً في ${y} سنة؟`, `Combien de mois dans ${y} ans ?`, `How many months are in ${y} years?`], { u: [' شهراً', ' mois', ' months'] });
    }
    for (const h of range(2, 72, 2)) {
      e(3, h * 60, `${h} × 60`, [`كم دقيقة في ${h} ساعة؟`, `Combien de minutes dans ${h} heures ?`, `How many minutes are in ${h} hours?`], { u: [' دقيقة', ' minutes', ' minutes'] });
    }
    for (const d of range(2, 32)) {
      e(3, d * 24, `${d} × 24`, [`كم ساعة في ${d} يوماً؟`, `Combien d'heures dans ${d} jours ?`, `How many hours are in ${d} days?`], { u: [' ساعة', ' heures', ' hours'] });
    }
    for (const years of range(2, 22, 2)) for (const leaps of [0, 1, 2, 3, 4, 5]) {
      if (leaps > years) continue;
      e(7, 365 * years + leaps, `365 × ${years} + ${leaps}`,
        [`فترة من ${years} سنوات فيها ${leaps} سنوات كبيسة، كم يوماً فيها إذا كانت السنة العادية 365 يوماً؟`,
         `Une période de ${years} ans contient ${leaps} années bissextiles. Combien de jours, une année normale valant 365 jours ?`,
         `A period of ${years} years contains ${leaps} leap years. How many days, if a normal year is 365 days?`],
        { u: [' يوماً', ' jours', ' days'] });
    }
    // Roman numerals
    const er = F('culture', 'اللغات', ['الأعداد الرومانية — النظام القياسي', 'Chiffres romains — système standard', 'Roman numerals — standard system']);
    const romanNums = [...range(4, 98, 3), ...range(101, 991, 37), ...range(1001, 3999, 173)];
    for (const n of romanNums) {
      const r = toRoman(n);
      er(n > 500 ? 9 : n > 100 ? 8 : 6, n, `${r} = ${n}`,
        [`ما قيمة العدد الروماني ${r}؟`, `Que vaut le nombre romain ${r} ?`, `What is the value of the Roman numeral ${r}?`]);
      er(n > 500 ? 9 : n > 100 ? 8 : 6, r, `${n} = ${r}`,
        [`كيف يُكتب العدد ${n} بالأرقام الرومانية؟`, `Comment s'écrit ${n} en chiffres romains ?`, `How is ${n} written in Roman numerals?`],
        { pool: [toRoman(n + 1), toRoman(n - 1), toRoman(n + 10 > 3999 ? n - 10 : n + 10), toRoman(n + 2)] });
    }
    // clock angles
    for (const m of range(5, 60, 5)) {
      e(6, m * 6, `${m} × 6`,
        [`عقرب الدقائق يقطع 360° في 60 دقيقة، كم درجة يقطع في ${m} دقيقة؟`,
         `L'aiguille des minutes parcourt 360° en 60 minutes. Combien de degrés en ${m} minutes ?`,
         `The minute hand sweeps 360° in 60 minutes. How many degrees in ${m} minutes?`], { u: '°', step: 30, max: 360 });
    }
    for (const h of range(1, 13)) for (const m of [0, 20, 40]) {
      e(8, (h % 12) * 30 + m * 0.5, `${h % 12} × 30 + ${m} × 0.5`,
        [`عقرب الساعات يتحرك 30° كل ساعة و0.5° كل دقيقة، كم درجة يصنع مع الرقم 12 عند الساعة ${h}:${String(m).padStart(2, '0')}؟`,
         `L'aiguille des heures avance de 30° par heure et 0,5° par minute. Quel angle fait-elle avec le 12 à ${h} h ${String(m).padStart(2, '0')} ?`,
         `The hour hand moves 30° per hour and 0.5° per minute. What angle does it make with 12 at ${h}:${String(m).padStart(2, '0')}?`],
        { u: '°', step: 15, max: 360 });
    }
    for (const h of range(1, 13)) for (const m of [0, 15, 30, 45]) {
      const hourAngle = (h % 12) * 30 + m * 0.5;
      const minAngle = m * 6;
      let diff = Math.abs(hourAngle - minAngle) % 360;
      if (diff > 180) diff = 360 - diff;
      e(10, diff, `|${hourAngle} − ${minAngle}|`,
        [`ما الزاوية الصغرى بين عقربي الساعة عند ${h}:${String(m).padStart(2, '0')}؟`,
         `Quel est le plus petit angle entre les aiguilles à ${h} h ${String(m).padStart(2, '0')} ?`,
         `What is the smaller angle between the clock hands at ${h}:${String(m).padStart(2, '0')}?`],
        { u: '°', step: 15, max: 180 });
    }
    for (const birth of range(1950, 2015, 5)) for (const now of [2020, 2025, 2030]) {
      if (now <= birth) continue;
      e(3, now - birth, `${now} − ${birth}`,
        [`شخص وُلد سنة ${birth}، كم عمره سنة ${now}؟`,
         `Une personne est née en ${birth}. Quel âge a-t-elle en ${now} ?`,
         `A person was born in ${birth}. How old are they in ${now}?`], { u: [' سنة', ' ans', ' years'] });
    }
    for (const age1 of range(8, 68, 4)) for (const gap of range(2, 22, 4)) {
      e(3, age1 + gap, `${age1} + ${gap}`,
        [`أخ أكبر من أخيه بـ${gap} سنوات وعمر الأصغر ${age1} سنة، كم عمر الأكبر؟`,
         `Un frère a ${gap} ans de plus que l'autre, qui a ${age1} ans. Quel âge a l'aîné ?`,
         `One brother is ${gap} years older than the other, who is ${age1}. How old is the elder?`], { u: [' سنة', ' ans', ' years'] });
      e(4, 2 * age1 + gap, `${age1} + ${age1 + gap}`,
        [`عمر شخص ${age1} سنة وعمر أخيه الأكبر ${age1 + gap} سنة، ما مجموع عمريهما؟`,
         `Une personne a ${age1} ans et son frère aîné ${age1 + gap} ans. Quelle est la somme de leurs âges ?`,
         `A person is ${age1} and their elder brother is ${age1 + gap}. What is the sum of their ages?`], { u: [' سنة', ' ans', ' years'] });
    }
    for (const dozens of range(2, 32)) {
      e(2, dozens * 12, `${dozens} × 12`,
        [`كم قطعة في ${dozens} دزينة؟`, `Combien de pièces dans ${dozens} douzaines ?`, `How many items are in ${dozens} dozen?`],
        { u: [' قطعة', ' pièces', ' items'] });
    }
    for (const pages of [120, 180, 240, 300, 360, 420, 480, 600]) for (const perDay of [10, 12, 15, 20, 24, 30, 40]) {
      if (pages % perDay !== 0) continue;
      e(5, pages / perDay, `${pages} ÷ ${perDay}`,
        [`كتاب فيه ${pages} صفحة يقرأ منه شخص ${perDay} صفحة يومياً، في كم يوم ينهيه؟`,
         `Un livre de ${pages} pages est lu à raison de ${perDay} pages par jour. En combien de jours est-il terminé ?`,
         `A book of ${pages} pages is read at ${perDay} pages per day. In how many days is it finished?`],
        { u: [' يوماً', ' jours', ' days'] });
    }
    // day of year (non-leap)
    const monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const monthNames = [
      ['يناير', 'جانفي', 'فبراير', 'فيفري', 'مارس', 'أبريل', 'مايو', 'ماي', 'يونيو', 'جوان', 'يوليو', 'جويلية', 'أغسطس', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    ];
    const mAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const mFr = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    const mEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    void monthNames;
    for (let month = 1; month < 12; month++) for (const day of [1, 10, 15, 28]) {
      const before = monthDays.slice(0, month).reduce((s, x) => s + x, 0);
      e(8, before + day, `${before} + ${day}`,
        [`في سنة غير كبيسة، ما ترتيب يوم ${day} ${mAr[month]} بين أيام السنة؟`,
         `Dans une année non bissextile, quel est le rang du ${day} ${mFr[month]} dans l'année ?`,
         `In a non-leap year, what is the day-of-year number of ${day} ${mEn[month]}?`]);
    }
    // weekday advance
    const wdAr = ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];
    const wdFr = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
    const wdEn = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    for (let start = 0; start < 7; start++) for (const add of [1, 2, 3, 5, 9, 10, 15, 20, 30, 100]) {
      const target = (start + add) % 7;
      e(7, null, `${add} mod 7 = ${add % 7}`,
        [`إذا كان اليوم ${wdAr[start]}، فما اليوم بعد ${add} يوماً؟`,
         `Si aujourd'hui est ${wdFr[start]}, quel jour sera-t-il dans ${add} jours ?`,
         `If today is ${wdEn[start]}, what day will it be in ${add} days?`],
        { ansL: [wdAr[target], wdFr[target], wdEn[target]], poolL: [wdAr, wdFr, wdEn] });
    }
  }

  // ============================ ISLAM (arithmetic only, stated data) ============================
  {
    const srcZ = ['الفقه الإسلامي — زكاة المال 2.5% (ربع العشر)', 'Fiqh — zakat sur l\'argent : 2,5 % (le quart du dixième)', 'Fiqh — zakat on money: 2.5% (a quarter of a tenth)'];
    const e = F('islam', 'الفقه الإسلامي', srcZ);
    const cur = [' وحدة نقدية', ' unités monétaires', ' currency units'];
    const amounts = [4000, 8000, 12000, 20000, 40000, 60000, 80000, 100000, 120000, 160000, 200000, 240000, 300000, 400000, 500000, 800000, 1000000];
    for (const amount of amounts) {
      e(6, amount * 0.025, `${amount} × 2.5/100`,
        [`مال بلغ النصاب مقداره ${amount}، ما مقدار زكاته بنسبة 2.5%؟`,
         `Un capital ayant atteint le nisab s'élève à ${amount}. Quelle est sa zakat au taux de 2,5 % ?`,
         `Wealth that has reached the nisab amounts to ${amount}. What is its zakat at 2.5%?`], { u: cur });
      e(7, amount * 0.975, `${amount} × 97.5/100`,
        [`مال مقداره ${amount} أُخرجت زكاته بنسبة 2.5%، كم يبقى منه؟`,
         `D'un capital de ${amount} on prélève la zakat de 2,5 %. Combien reste-t-il ?`,
         `Zakat of 2.5% is taken from wealth of ${amount}. How much remains?`], { u: cur });
      e(9, amount, `${amount * 0.025} × 100 ÷ 2.5`,
        [`زكاة مال بلغت ${amount * 0.025} بنسبة 2.5%، ما أصل المال؟`,
         `La zakat d'un capital, au taux de 2,5 %, s'élève à ${amount * 0.025}. Quel est le capital ?`,
         `The zakat on some wealth at 2.5% is ${amount * 0.025}. What is the wealth?`], { u: cur });
    }
    for (const grams of range(100, 1100, 100)) for (const price of [8000, 10000, 12000]) {
      e(8, grams * price * 0.025, `${grams} × ${price} × 2.5/100`,
        [`ذهب وزنه ${grams} غراماً وسعر الغرام ${price}، ما قيمة زكاته نقداً بنسبة 2.5% من قيمته؟`,
         `De l'or pèse ${grams} g, le gramme vaut ${price}. Quelle est sa zakat en argent, à 2,5 % de sa valeur ?`,
         `Gold weighs ${grams} grams and a gram is worth ${price}. What is its zakat in cash, at 2.5% of its value?`], { u: cur });
    }
    const ev = F('islam', 'العبادات', ['العبادات — حساب مدد الصيام والصلاة من أوقات مذكورة', 'Adoration — durées du jeûne et des prières à partir d\'horaires donnés', 'Worship — fasting and prayer durations from stated times']);
    for (const startH of [4, 5, 6]) for (const startM of [0, 15, 30, 45]) for (const durH of [12, 13, 14, 15, 16]) for (const durM of [0, 20, 40]) {
      const start = startH * 60 + startM;
      const end = start + durH * 60 + durM;
      if (end >= 24 * 60) continue;
      ev(6, durH * 60 + durM, `${hm(end)} − ${hm(start)}`,
        [`بدأ الصيام على الساعة ${hm(start)} وانتهى على الساعة ${hm(end)}، كم دقيقة دام الصيام؟`,
         `Le jeûne commence à ${hm(start)} et se termine à ${hm(end)}. Combien de minutes dure-t-il ?`,
         `Fasting begins at ${hm(start)} and ends at ${hm(end)}. How many minutes does it last?`],
        { u: [' دقيقة', ' minutes', ' minutes'], step: 30 });
    }
    for (const start of [300, 330, 360, 720, 780, 900, 960, 1080, 1140, 1200]) for (const gap of [45, 60, 90, 120, 150, 180, 240, 300]) {
      const end = start + gap;
      if (end >= 1440) continue;
      ev(5, gap, `${hm(end)} − ${hm(start)}`,
        [`صلاة على الساعة ${hm(start)} والصلاة الموالية على الساعة ${hm(end)}، كم دقيقة بينهما؟`,
         `Une prière a lieu à ${hm(start)}, la suivante à ${hm(end)}. Combien de minutes entre les deux ?`,
         `One prayer is at ${hm(start)}, the next at ${hm(end)}. How many minutes are between them?`],
        { u: [' دقيقة', ' minutes', ' minutes'], step: 30 });
    }
    for (const daily of range(11, 19)) for (const days of [29, 30]) {
      ev(6, daily * days, `${daily} × ${days}`,
        [`صيام يومي مدته ${daily} ساعة في شهر من ${days} يوماً، ما مجموع ساعات الصيام في الشهر؟`,
         `Un jeûne quotidien de ${daily} h pendant un mois de ${days} jours : combien d'heures de jeûne au total ?`,
         `A daily fast of ${daily} hours over a month of ${days} days: how many fasting hours in total?`],
        { u: [' ساعة', ' heures', ' hours'] });
    }
    for (const total of [480, 600, 604]) for (const days of [10, 20, 30]) {
      if (total % days !== 0 && total !== 604) continue;
      const perDay = Math.round((total / days) * 100) / 100;
      ev(6, perDay, `${total} ÷ ${days}`,
        [`مصحف مذكور أن عدد صفحاته ${total} صفحة، كم صفحة يقرأ يومياً من يريد ختمه في ${days} يوماً بمعدل ثابت؟`,
         `Un mushaf compte ${total} pages. Combien de pages par jour pour le terminer en ${days} jours à rythme constant ?`,
         `A mushaf is stated to have ${total} pages. How many pages per day to finish it in ${days} days at a steady rate?`],
        { u: [' صفحة', ' pages', ' pages'], step: 2 });
    }
    for (const count of [33, 100]) for (const prayers of [5]) for (const days of [1, 7, 10, 30]) {
      ev(5, count * prayers * days, `${count} × ${prayers} × ${days}`,
        [`ذكر يُقال ${count} مرة بعد كل صلاة من الصلوات الخمس، كم مرة يُقال في ${days} يوماً؟`,
         `Une invocation est dite ${count} fois après chacune des cinq prières. Combien de fois en ${days} jours ?`,
         `A remembrance is said ${count} times after each of the five prayers. How many times in ${days} days?`],
        { u: [' مرة', ' fois', ' times'] });
    }
    for (const hijriYears of range(2, 42, 2)) {
      ev(7, hijriYears * 354, `${hijriYears} × 354`,
        [`السنة الهجرية تقارب 354 يوماً، كم يوماً في ${hijriYears} سنة هجرية تقريباً؟`,
         `L'année hégirienne compte environ 354 jours. Combien de jours pour ${hijriYears} années hégiriennes, environ ?`,
         `The Hijri year is about 354 days. About how many days are ${hijriYears} Hijri years?`],
        { u: [' يوماً', ' jours', ' days'] });
      ev(8, hijriYears * 11, `${hijriYears} × (365 − 354)`,
        [`السنة الشمسية 365 يوماً والهجرية تقارب 354 يوماً، ما الفرق التقريبي بالأيام بين ${hijriYears} سنة شمسية و${hijriYears} سنة هجرية؟`,
         `L'année solaire vaut 365 jours, l'année hégirienne environ 354. Quelle différence approximative, en jours, entre ${hijriYears} années solaires et ${hijriYears} années hégiriennes ?`,
         `The solar year is 365 days, the Hijri year about 354. What is the approximate difference in days between ${hijriYears} solar and ${hijriYears} Hijri years?`],
        { u: [' يوماً', ' jours', ' days'] });
    }
    const em = F('islam', 'المعاملات', ['المعاملات — حساب الأنصبة والكسور المذكورة', 'Transactions — calcul des parts et fractions données', 'Transactions — calculating stated shares and fractions']);
    const shares = [[1, 2, 'النصف'], [1, 4, 'الربع'], [1, 8, 'الثمن'], [1, 3, 'الثلث'], [2, 3, 'الثلثان'], [1, 6, 'السدس']];
    for (const [num, den, nameAr] of shares) for (const estate of [24000, 48000, 72000, 96000, 120000, 240000, 360000, 480000]) {
      em(7, (estate * num) / den, `${estate} × ${num}/${den}`,
        [`تركة مقدارها ${estate}، نصيب مذكور مقداره ${nameAr} (${num}/${den})، كم قيمة هذا النصيب؟`,
         `Une succession s'élève à ${estate}. Une part donnée vaut ${num}/${den} : quel est son montant ?`,
         `An estate amounts to ${estate}. A stated share is ${num}/${den}: what is its value?`], { u: cur });
    }
    for (const salary of [60000, 80000, 100000, 120000, 150000, 200000]) for (const p of [2, 5, 10]) {
      em(5, (salary * p) / 100, `${salary} × ${p}/100`,
        [`راتب مقداره ${salary} يتصدق صاحبه بنسبة ${p}% منه، كم مقدار الصدقة؟`,
         `Sur un salaire de ${salary}, on donne ${p} % en aumône. Quel est le montant donné ?`,
         `From a salary of ${salary}, ${p}% is given in charity. How much is given?`], { u: cur });
    }
    for (const rows of range(5, 45, 5)) for (const perRow of range(10, 60, 10)) {
      em(4, rows * perRow, `${rows} × ${perRow}`,
        [`مسجد فيه ${rows} صفاً يسع كل صف ${perRow} مصلياً، ما سعته الكلية؟`,
         `Une mosquée compte ${rows} rangs de ${perRow} fidèles chacun. Quelle est sa capacité totale ?`,
         `A mosque has ${rows} rows of ${perRow} worshippers each. What is its total capacity?`],
        { u: [' مصلياً', ' fidèles', ' worshippers'] });
    }
  }

  // ============================ ALGERIA ============================
  {
    const src = ['الجزائر — حسابات يومية بالدينار والمسافات المذكورة', 'Algérie — calculs quotidiens en dinars et distances données', 'Algeria — everyday calculations in dinars and stated distances'];
    const e = F('algeria', 'الاقتصاد الجزائري', src);
    const dz = [' دج', ' DA', ' DZD'];
    for (const price of [500, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 8000, 10000, 15000, 20000]) for (const d of [10, 15, 20, 25, 30, 40, 50]) {
      e(5, price - (price * d) / 100, `${price} × ${100 - d}/100`,
        [`في سوق جزائري، سلعة سعرها ${price} دج وعليها تخفيض ${d}%، كم يدفع الزبون؟`,
         `Dans un marché algérien, un article coûte ${price} DA avec une remise de ${d} %. Combien paie le client ?`,
         `In an Algerian market, an item costs ${price} DZD with a ${d}% discount. How much does the customer pay?`], { u: dz });
    }
    for (const perKg of range(80, 880, 80)) for (const kg of [0.5, 1.5, 2.5, 3, 4, 5]) {
      e(5, perKg * kg, `${perKg} × ${kg}`,
        [`خضر سعر الكيلوغرام منها ${perKg} دج، كم ثمن ${kg} كغ؟`,
         `Des légumes coûtent ${perKg} DA le kilo. Combien coûtent ${kg} kg ?`,
         `Vegetables cost ${perKg} DZD per kilogram. How much do ${kg} kg cost?`], { u: dz, step: 40 });
    }
    for (const dist of range(100, 1100, 100)) for (const v of [50, 80, 100]) {
      e(5, dist / v, `${dist} ÷ ${v}`,
        [`رحلة بين مدينتين جزائريتين طولها المذكور ${dist} كم بسرعة ثابتة ${v} كم/سا، كم ساعة تستغرق؟`,
         `Un trajet entre deux villes algériennes fait ${dist} km à ${v} km/h constants. Combien d'heures dure-t-il ?`,
         `A trip between two Algerian cities is stated as ${dist} km at a constant ${v} km/h. How many hours does it take?`],
        { u: [' ساعة', ' h', ' hours'], step: 0.5 });
    }
    for (const dist of [200, 300, 400, 500, 600, 800, 1000]) for (const cons of [5, 6, 7, 8, 10]) for (const fuelPrice of [45, 50]) {
      e(9, (dist * cons) / 100, `${dist} × ${cons} ÷ 100`,
        [`سيارة تستهلك ${cons} لترات كل 100 كم، كم لتراً تستهلك في رحلة ${dist} كم؟`,
         `Une voiture consomme ${cons} L aux 100 km. Combien de litres pour un trajet de ${dist} km ?`,
         `A car uses ${cons} litres per 100 km. How many litres for a ${dist} km trip?`],
        { u: [' لتراً', ' L', ' litres'], step: 2 });
      e(10, ((dist * cons) / 100) * fuelPrice, `${dist} × ${cons} ÷ 100 × ${fuelPrice}`,
        [`سيارة تستهلك ${cons} لترات كل 100 كم وسعر اللتر المذكور ${fuelPrice} دج، ما كلفة وقود رحلة ${dist} كم؟`,
         `Une voiture consomme ${cons} L aux 100 km et le litre coûte ${fuelPrice} DA. Quel est le coût du carburant pour ${dist} km ?`,
         `A car uses ${cons} litres per 100 km and fuel costs ${fuelPrice} DZD per litre. What is the fuel cost for ${dist} km?`],
        { u: dz });
    }
    for (const dens of range(50, 1050, 50)) for (const area of [20, 50, 100, 200]) {
      e(6, dens, `${dens * area} ÷ ${area}`,
        [`مدينة جزائرية مذكور أن سكانها ${dens * area} نسمة ومساحتها ${area} كم²، ما كثافتها السكانية؟`,
         `Une ville algérienne compte ${dens * area} habitants pour ${area} km². Quelle est sa densité ?`,
         `An Algerian city is stated to have ${dens * area} inhabitants over ${area} km². What is its density?`],
        { u: [' نسمة/كم²', ' hab/km²', ' people/km²'] });
    }
    for (const salary of range(40000, 160000, 20000)) {
      e(4, salary * 12, `${salary} × 12`,
        [`موظف جزائري راتبه الشهري ${salary} دج، ما مجموع راتبه السنوي؟`,
         `Un fonctionnaire algérien gagne ${salary} DA par mois. Quel est son salaire annuel total ?`,
         `An Algerian employee earns ${salary} DZD per month. What is the total annual salary?`], { u: dz });
      for (const rentPct of [20, 25, 30]) {
        e(6, (salary * rentPct) / 100, `${salary} × ${rentPct}/100`,
          [`راتب شهري ${salary} دج يُصرف منه ${rentPct}% على الكراء، كم مقدار الكراء؟`,
           `Sur un salaire mensuel de ${salary} DA, ${rentPct} % part en loyer. Quel est le montant du loyer ?`,
           `From a monthly salary of ${salary} DZD, ${rentPct}% goes on rent. How much is the rent?`], { u: dz });
      }
    }
    for (const classes of range(6, 42, 6)) for (const perClass of range(20, 46, 5)) {
      e(4, classes * perClass, `${classes} × ${perClass}`,
        [`مدرسة جزائرية فيها ${classes} قسماً في كل قسم ${perClass} تلميذاً، كم تلميذاً في المدرسة؟`,
         `Une école algérienne compte ${classes} classes de ${perClass} élèves. Combien d'élèves au total ?`,
         `An Algerian school has ${classes} classes of ${perClass} pupils. How many pupils in total?`],
        { u: [' تلميذاً', ' élèves', ' pupils'] });
    }
    for (const trees of range(20, 220, 20)) for (const perTree of [15, 25, 40, 50]) {
      e(6, (trees * perTree) / 100, `${trees} × ${perTree} ÷ 100`,
        [`بستان زيتون فيه ${trees} شجرة تنتج كل شجرة ${perTree} كغ، كم قنطاراً ينتج البستان (القنطار = 100 كغ)؟`,
         `Une oliveraie compte ${trees} arbres produisant ${perTree} kg chacun. Combien de quintaux (1 quintal = 100 kg) ?`,
         `An olive grove has ${trees} trees yielding ${perTree} kg each. How many quintals (1 quintal = 100 kg)?`],
        { u: [' قنطاراً', ' quintaux', ' quintals'], step: 1 });
    }
    for (const ticket of range(200, 2200, 200)) for (const people of range(2, 12, 2)) {
      e(4, ticket * people, `${ticket} × ${people}`,
        [`تذكرة حافلة بـ${ticket} دج، كم ثمن تذاكر ${people} أشخاص؟`,
         `Un billet de bus coûte ${ticket} DA. Combien coûtent les billets de ${people} personnes ?`,
         `A bus ticket costs ${ticket} DZD. How much do tickets for ${people} people cost?`], { u: dz });
    }
    for (const temp1 of range(28, 48, 2)) for (const temp2 of range(5, 30, 5)) {
      e(3, temp1 - temp2, `${temp1} − ${temp2}`,
        [`حرارة مذكورة في مدينة صحراوية ${temp1}° وفي مدينة ساحلية ${temp2}° في اليوم نفسه، ما الفرق بينهما؟`,
         `Il fait ${temp1}° dans une ville du désert et ${temp2}° dans une ville côtière le même jour. Quelle est la différence ?`,
         `It is ${temp1}° in a desert city and ${temp2}° in a coastal city on the same day. What is the difference?`],
        { u: '°', step: 2 });
    }
    for (const total of [100000, 200000, 500000, 1000000]) for (const p of [15, 25, 35, 45, 55, 65]) {
      e(7, (total * p) / 100, `${total} × ${p}/100`,
        [`ولاية مذكور أن سكانها ${total} نسمة، نسبة الشباب فيها ${p}%، كم عدد الشباب؟`,
         `Une wilaya compte ${total} habitants, dont ${p} % de jeunes. Combien de jeunes ?`,
         `A wilaya is stated to have ${total} inhabitants, ${p}% of them young people. How many young people?`],
        { u: [' نسمة', ' habitants', ' inhabitants'] });
    }
  }

  // ============================ ARTS ============================
  {
    const src = ['الفنون — الموسيقى والسينما والتصميم', 'Arts — musique, cinéma et design', 'Arts — music, cinema and design'];
    const em = F('arts', 'الموسيقى', src);
    for (const f of [55, 110, 220, 261.63, 330, 440, 523.25]) for (const oct of [1, 2, 3]) {
      em(7, Math.round(f * Math.pow(2, oct) * 100) / 100, `${f} × 2^${oct}`,
        [`نغمة ترددها ${f} هرتز، والتردد يتضاعف كل أوكتاف، ما تردد النغمة الأعلى بـ${oct} أوكتاف؟`,
         `Une note a une fréquence de ${f} Hz ; la fréquence double à chaque octave. Quelle est la fréquence ${oct} octave(s) plus haut ?`,
         `A note has frequency ${f} Hz; frequency doubles each octave. What is the frequency ${oct} octave(s) higher?`],
        { u: [' هرتز', ' Hz', ' Hz'], step: Math.max(10, f / 4) });
    }
    for (const bpm of [60, 72, 80, 90, 100, 120, 132, 144, 160, 180]) for (const mins of [2, 3, 4, 5, 10]) {
      em(6, bpm * mins, `${bpm} × ${mins}`,
        [`إيقاع موسيقي سرعته ${bpm} ضربة في الدقيقة، كم ضربة في ${mins} دقائق؟`,
         `Un tempo est de ${bpm} battements par minute. Combien de battements en ${mins} minutes ?`,
         `A musical tempo is ${bpm} beats per minute. How many beats in ${mins} minutes?`], { u: [' ضربة', ' battements', ' beats'] });
    }
    for (const beats of [120, 180, 240, 360, 480]) for (const perMeasure of [2, 3, 4, 6]) {
      em(6, beats / perMeasure, `${beats} ÷ ${perMeasure}`,
        [`مقطوعة فيها ${beats} ضربة وكل مازورة ${perMeasure} ضربات، كم مازورة في المقطوعة؟`,
         `Un morceau compte ${beats} temps, chaque mesure en contient ${perMeasure}. Combien de mesures ?`,
         `A piece has ${beats} beats and each measure has ${perMeasure} beats. How many measures?`],
        { u: [' مازورة', ' mesures', ' measures'] });
    }
    for (const minsPerDay of [15, 20, 30, 45, 60, 90]) for (const days of [7, 14, 30]) {
      em(5, (minsPerDay * days) / 60, `${minsPerDay} × ${days} ÷ 60`,
        [`موسيقي يتدرب ${minsPerDay} دقيقة يومياً لمدة ${days} يوماً، كم ساعة تدرب في المجموع؟`,
         `Un musicien s'entraîne ${minsPerDay} minutes par jour pendant ${days} jours. Combien d'heures au total ?`,
         `A musician practises ${minsPerDay} minutes a day for ${days} days. How many hours in total?`],
        { u: [' ساعة', ' heures', ' hours'], step: 0.5 });
    }
    const ef = F('arts', 'السينما', src);
    for (const totalMins of range(75, 196, 15)) {
      const h = Math.floor(totalMins / 60); const m = totalMins % 60;
      ef(5, `${h}:${String(m).padStart(2, '0')}`, `${totalMins} min`,
        [`فيلم مدته ${totalMins} دقيقة، كيف تُكتب مدته بالساعات والدقائق؟`,
         `Un film dure ${totalMins} minutes. Comment s'écrit sa durée en heures et minutes ?`,
         `A film lasts ${totalMins} minutes. How is its duration written in hours and minutes?`],
        { pool: [hm(totalMins + 30), hm(totalMins - 30), hm(totalMins + 60), hm(totalMins + 10)] });
    }
    for (const episodes of range(6, 66, 6)) for (const epMins of [20, 25, 30, 45, 50]) {
      ef(6, (episodes * epMins) / 60, `${episodes} × ${epMins} ÷ 60`,
        [`مسلسل من ${episodes} حلقة مدة كل حلقة ${epMins} دقيقة، ما مدته الكلية بالساعات؟`,
         `Une série compte ${episodes} épisodes de ${epMins} minutes. Quelle est sa durée totale en heures ?`,
         `A series has ${episodes} episodes of ${epMins} minutes each. What is its total duration in hours?`],
        { u: [' ساعة', ' heures', ' hours'], step: 1 });
    }
    for (const rows of range(8, 38, 3)) for (const seats of range(10, 45, 5)) {
      ef(4, rows * seats, `${rows} × ${seats}`,
        [`قاعة سينما فيها ${rows} صفاً في كل صف ${seats} مقعداً، ما سعتها؟`,
         `Une salle de cinéma compte ${rows} rangées de ${seats} sièges. Quelle est sa capacité ?`,
         `A cinema hall has ${rows} rows of ${seats} seats. What is its capacity?`], { u: [' مقعداً', ' sièges', ' seats'] });
      ef(6, Math.round(rows * seats * 0.75), `${rows} × ${seats} × 75/100`,
        [`قاعة سينما سعتها ${rows * seats} مقعداً امتلأت بنسبة 75%، كم مقعداً شُغل؟`,
         `Une salle de cinéma de ${rows * seats} sièges est remplie à 75 %. Combien de sièges sont occupés ?`,
         `A cinema hall of ${rows * seats} seats is 75% full. How many seats are occupied?`], { u: [' مقعداً', ' sièges', ' seats'] });
    }
    const ed = F('arts', 'التصميم', src);
    const ratios = [[1920, 1080], [1280, 720], [1024, 768], [800, 600], [1600, 1200], [1200, 800], [900, 600], [1080, 1080], [2560, 1440], [640, 360]];
    for (const [w, h] of ratios) {
      ed(7, fracStr(w, h), `${w}/${h}`,
        [`صورة أبعادها ${w} × ${h} بكسل، ما نسبة العرض إلى الارتفاع في أبسط صورة؟`,
         `Une image mesure ${w} × ${h} pixels. Quel est le rapport largeur/hauteur sous forme simplifiée ?`,
         `An image is ${w} × ${h} pixels. What is its width-to-height ratio in simplest form?`],
        { pool: [fracStr(h, w), fracStr(w + h, h), fracStr(w, h + 120), '3/2', '4/3', '16/9', '1/1'] });
    }
    for (const pixels of [600, 900, 1200, 1500, 1800, 2400, 3000]) for (const dpi of [100, 150, 300]) {
      ed(8, pixels / dpi, `${pixels} ÷ ${dpi}`,
        [`صورة عرضها ${pixels} بكسل تُطبع بدقة ${dpi} بكسل في البوصة، ما عرضها المطبوع بالبوصة؟`,
         `Une image de ${pixels} pixels de large est imprimée à ${dpi} pixels par pouce. Quelle est sa largeur imprimée en pouces ?`,
         `An image ${pixels} pixels wide is printed at ${dpi} pixels per inch. What is its printed width in inches?`],
        { u: [' بوصة', ' pouces', ' inches'], step: 1 });
    }
    // resize scale factor area (diff 10)
    for (const w of [400, 600, 800, 1000, 1200]) for (const h of [300, 450, 600, 900]) for (const k of [2, 3]) {
      ed(10, k * k, `${k}²`,
        [`صورة أبعادها ${w} × ${h} كُبّرت بمعامل ${k} في كل بُعد، كم مرة تضاعفت مساحتها بالبكسل؟`,
         `Une image de ${w} × ${h} est agrandie d'un facteur ${k} dans chaque dimension. Par combien sa surface en pixels est-elle multipliée ?`,
         `An image of ${w} × ${h} is enlarged by a factor of ${k} in each dimension. By how much does its pixel area multiply?`],
        { u: [' مرة', ' fois', ' times'], step: 1 });
    }
    for (const parts1 of range(1, 7)) for (const parts2 of range(2, 9)) for (const total of [300, 600, 900]) {
      if (total % (parts1 + parts2) !== 0) continue;
      ed(7, (total * parts1) / (parts1 + parts2), `${total} × ${parts1}/${parts1 + parts2}`,
        [`خليط ألوان بنسبة ${parts1} إلى ${parts2} وحجمه الكلي ${total} مل، كم مل من اللون الأول؟`,
         `Un mélange de peinture est dans le rapport ${parts1} : ${parts2}, volume total ${total} mL. Combien de mL de la première couleur ?`,
         `A paint mixture is in the ratio ${parts1} : ${parts2}, total volume ${total} mL. How many mL of the first colour?`],
        { u: [' مل', ' mL', ' mL'] });
    }
    const el = F('arts', 'الأدب', src);
    for (const words of [3000, 6000, 9000, 12000, 18000, 24000, 30000, 60000]) for (const wpm of [150, 200, 250, 300]) {
      el(7, words / wpm, `${words} ÷ ${wpm}`,
        [`نص فيه ${words} كلمة يُقرأ بسرعة ${wpm} كلمة في الدقيقة، كم دقيقة تستغرق قراءته؟`,
         `Un texte de ${words} mots est lu à ${wpm} mots par minute. Combien de minutes dure la lecture ?`,
         `A text of ${words} words is read at ${wpm} words per minute. How many minutes does reading it take?`],
        { u: [' دقيقة', ' minutes', ' minutes'] });
    }
    for (const chapters of range(5, 35, 5)) for (const pagesPer of range(8, 33, 4)) {
      el(4, chapters * pagesPer, `${chapters} × ${pagesPer}`,
        [`رواية من ${chapters} فصلاً متوسط كل فصل ${pagesPer} صفحة، كم صفحة في الرواية تقريباً؟`,
         `Un roman compte ${chapters} chapitres d'en moyenne ${pagesPer} pages. Combien de pages environ ?`,
         `A novel has ${chapters} chapters averaging ${pagesPer} pages each. About how many pages?`],
        { u: [' صفحة', ' pages', ' pages'] });
    }
  }

  // ============================ LAW & SOCIETY ============================
  {
    const src = ['القانون والمجتمع — حسابات النسب والأصوات المذكورة', 'Droit et société — pourcentages et votes donnés', 'Law and society — stated percentages and votes'];
    const ep = F('law', 'السياسة', src);
    for (const total of [1000, 2000, 5000, 10000, 20000, 50000, 100000]) for (const p of [15, 25, 35, 45, 55, 65, 75]) {
      ep(6, p, `${(total * p) / 100} ÷ ${total} × 100`,
        [`في انتخابات مجموع الأصوات ${total} صوتاً نال مرشح ${(total * p) / 100} صوتاً، ما نسبة أصواته؟`,
         `Sur ${total} voix au total, un candidat en obtient ${(total * p) / 100}. Quel est son pourcentage de voix ?`,
         `Out of ${total} total votes, a candidate receives ${(total * p) / 100}. What is their vote share?`],
        { u: '%', step: 10, max: 100 });
    }
    for (const total of [99, 100, 101, 199, 200, 201, 499, 500, 999, 1000, 5001, 10000]) {
      ep(7, Math.floor(total / 2) + 1, `⌊${total} ÷ 2⌋ + 1`,
        [`مجموع الأصوات ${total} صوتاً، كم صوتاً يلزم على الأقل للحصول على الأغلبية المطلقة (أكثر من النصف)؟`,
         `Il y a ${total} voix au total. Combien de voix faut-il au minimum pour la majorité absolue (plus de la moitié) ?`,
         `There are ${total} votes in total. At least how many votes are needed for an absolute majority (more than half)?`],
        { u: [' صوتاً', ' voix', ' votes'] });
    }
    for (const seats of [100, 200, 300, 400, 500]) for (const p of [10, 20, 25, 30, 40, 45, 55, 60]) {
      ep(7, (seats * p) / 100, `${seats} × ${p}/100`,
        [`مجلس فيه ${seats} مقعداً، حزب نال ${p}% من الأصوات ووزعت المقاعد تناسبياً تماماً، كم مقعداً ينال؟`,
         `Une assemblée compte ${seats} sièges ; un parti obtient ${p} % des voix, répartition strictement proportionnelle. Combien de sièges ?`,
         `An assembly has ${seats} seats; a party wins ${p}% of votes with strictly proportional allocation. How many seats?`],
        { u: [' مقعداً', ' sièges', ' seats'] });
    }
    for (const members of [40, 60, 80, 100, 120, 200]) for (const p of [25, 50, 60, 75]) {
      ep(7, (members * p) / 100, `${members} × ${p}/100`,
        [`جمعية أعضاؤها ${members} عضواً ونصابها القانوني المذكور ${p}% من الأعضاء، كم عضواً يلزم لاكتمال النصاب؟`,
         `Une association compte ${members} membres, quorum donné : ${p} % des membres. Combien de membres faut-il pour le quorum ?`,
         `An association has ${members} members and a stated quorum of ${p}% of members. How many members are needed for quorum?`],
        { u: [' عضواً', ' membres', ' members'] });
    }
    // two-round: votes still needed (diff 10)
    for (const total of [10000, 20000, 40000, 50000]) for (const p of [30, 35, 40, 45]) {
      const have = (total * p) / 100;
      const need = Math.floor(total / 2) + 1 - have;
      ep(10, need, `⌊${total} ÷ 2⌋ + 1 − ${have}`,
        [`مرشح نال ${have} صوتاً من مجموع ${total} صوتاً، كم صوتاً إضافياً يحتاج ليبلغ الأغلبية المطلقة (أكثر من النصف)؟`,
         `Un candidat a ${have} voix sur ${total}. Combien de voix supplémentaires lui faut-il pour la majorité absolue (plus de la moitié) ?`,
         `A candidate has ${have} votes out of ${total}. How many more votes are needed for an absolute majority (more than half)?`],
        { u: [' صوتاً', ' voix', ' votes'] });
    }
    const eg = F('law', 'القانون العام', src);
    for (const fine of [1000, 2000, 5000, 10000, 20000, 50000]) for (const p of [10, 20, 25, 50]) {
      eg(6, fine + (fine * p) / 100, `${fine} × ${100 + p}/100`,
        [`غرامة مقدارها ${fine} تزداد بنسبة ${p}% عند التأخر في الدفع، كم تصبح؟`,
         `Une amende de ${fine} augmente de ${p} % en cas de retard de paiement. Combien devient-elle ?`,
         `A fine of ${fine} increases by ${p}% for late payment. What does it become?`]);
      eg(6, fine - (fine * p) / 100, `${fine} × ${100 - p}/100`,
        [`غرامة مقدارها ${fine} عليها تخفيض ${p}% عند الدفع الفوري، كم يدفع المخالف؟`,
         `Une amende de ${fine} bénéficie d'une réduction de ${p} % en cas de paiement immédiat. Combien paie le contrevenant ?`,
         `A fine of ${fine} gets a ${p}% reduction for immediate payment. How much does the offender pay?`]);
    }
    for (const majority of [18, 19, 21]) for (const age of range(10, 22)) {
      if (age >= majority) continue;
      eg(4, majority - age, `${majority} − ${age}`,
        [`سن الرشد المذكورة في بلد ما ${majority} سنة، وشخص عمره ${age} سنة، كم سنة بقيت له ليبلغ سن الرشد؟`,
         `La majorité légale donnée dans un pays est ${majority} ans ; une personne a ${age} ans. Combien d'années avant sa majorité ?`,
         `The stated age of majority in a country is ${majority}; a person is ${age}. How many years until they reach majority?`],
        { u: [' سنة', ' ans', ' years'] });
    }
    for (const limit of [30, 50, 60, 80, 90, 100, 120]) for (const excess of [10, 20, 30, 40]) {
      eg(5, limit + excess, `${limit} + ${excess}`,
        [`حد السرعة المذكور ${limit} كم/سا وسائق تجاوزه بـ${excess} كم/سا، ما سرعته؟`,
         `La limite de vitesse donnée est ${limit} km/h et un conducteur la dépasse de ${excess} km/h. Quelle est sa vitesse ?`,
         `The stated speed limit is ${limit} km/h and a driver exceeds it by ${excess} km/h. What is their speed?`],
        { u: [' كم/سا', ' km/h', ' km/h'] });
      eg(7, Math.round((excess / limit) * 10000) / 100, `${excess} ÷ ${limit} × 100`,
        [`حد السرعة ${limit} كم/سا وسائق يسير بـ${limit + excess} كم/سا، ما نسبة تجاوزه للحد؟`,
         `La limite est ${limit} km/h et un conducteur roule à ${limit + excess} km/h. Quel est le pourcentage de dépassement ?`,
         `The speed limit is ${limit} km/h and a driver travels at ${limit + excess} km/h. What is the percentage over the limit?`],
        { u: '%', step: 10 });
    }
    const ec = F('law', 'القانون المدني', src);
    for (const months of [6, 12, 18, 24, 36, 48, 60, 72, 84, 96, 120]) {
      ec(4, months / 12, `${months} ÷ 12`,
        [`عقد مدته ${months} شهراً، كم سنة مدته؟`, `Un contrat dure ${months} mois. Combien d'années ?`, `A contract lasts ${months} months. How many years is that?`],
        { u: [' سنة', ' ans', ' years'], step: 0.5 });
    }
    for (const startYear of range(2015, 2031)) for (const dur of [2, 3, 5, 10]) {
      ec(4, startYear + dur, `${startYear} + ${dur}`,
        [`عقد بدأ سنة ${startYear} ومدته ${dur} سنوات، في أي سنة ينتهي؟`,
         `Un contrat commence en ${startYear} pour ${dur} ans. En quelle année se termine-t-il ?`,
         `A contract starts in ${startYear} for ${dur} years. In what year does it end?`]);
    }
    for (const rent of range(20000, 120000, 20000)) for (const years of [1, 2, 3, 5]) {
      ec(6, rent * 12 * years, `${rent} × 12 × ${years}`,
        [`كراء شهري مقداره ${rent} في عقد مدته ${years} سنة، ما مجموع الكراء المدفوع؟`,
         `Un loyer mensuel de ${rent} sur un bail de ${years} ans : quel est le total des loyers payés ?`,
         `Monthly rent of ${rent} over a ${years}-year lease: what is the total rent paid?`]);
    }
    for (const income of [100000, 200000, 300000, 500000, 1000000]) for (const rate of [10, 15, 20, 25, 30]) {
      ec(6, (income * rate) / 100, `${income} × ${rate}/100`,
        [`دخل سنوي مقداره ${income} ونسبة ضريبة مذكورة ${rate}%، ما مقدار الضريبة؟`,
         `Un revenu annuel de ${income} est taxé au taux donné de ${rate} %. Quel est le montant de l'impôt ?`,
         `Annual income of ${income} is taxed at a stated rate of ${rate}%. What is the tax amount?`]);
      ec(7, income - (income * rate) / 100, `${income} × ${100 - rate}/100`,
        [`دخل سنوي ${income} تُقتطع منه ضريبة ${rate}%، كم يبقى لصاحبه؟`,
         `D'un revenu annuel de ${income} on prélève ${rate} % d'impôt. Combien reste-t-il ?`,
         `Tax of ${rate}% is taken from annual income of ${income}. How much remains?`]);
    }
  }

  // ============================ EASY CONTEXTUAL (diff 1-2, all categories) ============================
  {
    // Each entry: [category, subcategory, source, template(a,b)->[ar,fr,en], mode]
    const easy = [
      ['sciences', 'علوم الطبيعة', ['علوم الطبيعة — عدّ وحساب بسيط', 'Sciences naturelles — comptage simple', 'Natural sciences — simple counting'],
        (a, b) => [`حديقة فيها ${a} شجرة تفاح و${b} شجرة برتقال، كم شجرة في الحديقة؟`,
          `Un jardin compte ${a} pommiers et ${b} orangers. Combien d'arbres au total ?`,
          `A garden has ${a} apple trees and ${b} orange trees. How many trees in total?`], 'add'],
      ['sport', 'كرة القدم', ['الرياضة — عدّ الأهداف', 'Sport — comptage des buts', 'Sport — counting goals'],
        (a, b) => [`فريق سجل ${a} أهداف في الشوط الأول و${b} أهداف في الشوط الثاني، كم هدفاً سجل في المباراة؟`,
          `Une équipe marque ${a} buts en première mi-temps et ${b} en seconde. Combien de buts dans le match ?`,
          `A team scores ${a} goals in the first half and ${b} in the second. How many goals in the match?`], 'add'],
      ['algeria', 'الثقافة الجزائرية', ['الجزائر — حسابات يومية بسيطة', 'Algérie — calculs quotidiens simples', 'Algeria — simple everyday calculations'],
        (a, b) => [`اشترى طفل حلوى بـ${a * 10} دج وعصيراً بـ${b * 10} دج، كم دفع في المجموع؟`,
          `Un enfant achète des bonbons à ${a * 10} DA et un jus à ${b * 10} DA. Combien paie-t-il au total ?`,
          `A child buys sweets for ${a * 10} DZD and juice for ${b * 10} DZD. How much in total?`], 'add10'],
      ['islam', 'العبادات', ['العبادات — عدّ الصفحات والأذكار', 'Adoration — comptage des pages et invocations', 'Worship — counting pages and remembrances'],
        (a, b) => [`قرأ شخص ${a} صفحات صباحاً و${b} صفحات مساءً، كم صفحة قرأ في اليوم؟`,
          `Une personne lit ${a} pages le matin et ${b} le soir. Combien de pages dans la journée ?`,
          `A person reads ${a} pages in the morning and ${b} in the evening. How many pages in the day?`], 'add'],
      ['arts', 'الموسيقى', ['الفنون — عدّ بسيط', 'Arts — comptage simple', 'Arts — simple counting'],
        (a, b) => [`قائمة تشغيل فيها ${a} أغنية عربية و${b} أغنية أجنبية، كم أغنية فيها؟`,
          `Une playlist contient ${a} chansons arabes et ${b} chansons étrangères. Combien de chansons ?`,
          `A playlist has ${a} Arabic songs and ${b} foreign songs. How many songs?`], 'add'],
      ['law', 'علم الاجتماع', ['المجتمع — عدّ بسيط', 'Société — comptage simple', 'Society — simple counting'],
        (a, b) => [`اجتماع حضره ${a} رجلاً و${b} امرأة، كم شخصاً حضر الاجتماع؟`,
          `Une réunion rassemble ${a} hommes et ${b} femmes. Combien de personnes ?`,
          `A meeting is attended by ${a} men and ${b} women. How many people?`], 'add'],
      ['geography', 'المعالم السياحية', ['الجغرافيا — مسافات بسيطة', 'Géographie — distances simples', 'Geography — simple distances'],
        (a, b) => [`مسافر قطع ${a} كم صباحاً و${b} كم مساءً، كم كيلومتراً قطع في اليوم؟`,
          `Un voyageur parcourt ${a} km le matin et ${b} km le soir. Combien de km dans la journée ?`,
          `A traveller covers ${a} km in the morning and ${b} km in the evening. How many km in the day?`], 'add'],
      ['history', 'الحضارات القديمة', ['التاريخ — عدّ بسيط', 'Histoire — comptage simple', 'History — simple counting'],
        (a, b) => [`متحف فيه ${a} قطعة أثرية في قاعة و${b} قطعة في قاعة أخرى، كم قطعة في القاعتين؟`,
          `Un musée expose ${a} pièces anciennes dans une salle et ${b} dans une autre. Combien de pièces dans les deux salles ?`,
          `A museum has ${a} ancient pieces in one hall and ${b} in another. How many pieces in both halls?`], 'add'],
      ['economics', 'التسويق', ['الاقتصاد — مبيعات بسيطة', 'Économie — ventes simples', 'Economics — simple sales'],
        (a, b) => [`محل باع ${a} منتجاً صباحاً و${b} منتجاً مساءً، كم منتجاً باع في اليوم؟`,
          `Un magasin vend ${a} produits le matin et ${b} le soir. Combien de produits dans la journée ?`,
          `A shop sells ${a} products in the morning and ${b} in the evening. How many products in the day?`], 'add'],
      ['technology', 'الهواتف الذكية', ['التكنولوجيا — عدّ بسيط', 'Technologie — comptage simple', 'Technology — simple counting'],
        (a, b) => [`هاتف فيه ${a} صورة في مجلد و${b} صورة في مجلد آخر، كم صورة في المجلدين؟`,
          `Un téléphone contient ${a} photos dans un dossier et ${b} dans un autre. Combien de photos dans les deux dossiers ?`,
          `A phone has ${a} photos in one folder and ${b} in another. How many photos in both folders?`], 'add'],
      ['culture', 'المعرفة اليومية', ['الثقافة العامة — عدّ بسيط', 'Culture générale — comptage simple', 'General culture — simple counting'],
        (a, b) => [`قسم فيه ${a} تلميذاً و${b} تلميذة، كم تلميذاً في القسم؟`,
          `Une classe compte ${a} garçons et ${b} filles. Combien d'élèves dans la classe ?`,
          `A class has ${a} boys and ${b} girls. How many pupils in the class?`], 'add'],
    ];
    for (const [cat, sub, src, tpl, mode] of easy) {
      const e = F(cat, sub, src, 6);
      for (const a of range(3, 39, 3)) for (const b of range(2, 35, 3)) {
        if (mode === 'add10') e(1, (a + b) * 10, `${a * 10} + ${b * 10}`, tpl(a, b), { u: [' دج', ' DA', ' DZD'], step: 10 });
        else e(1, a + b, `${a} + ${b}`, tpl(a, b));
      }
    }
    const easySub = [
      ['culture', 'المعرفة اليومية', ['الثقافة العامة — حساب بسيط', 'Culture générale — calcul simple', 'General culture — simple calculation'],
        (a, b) => [`مع طفل ${a} كرة زجاجية خسر منها ${b} في لعبة، كم كرة بقيت معه؟`,
          `Un enfant a ${a} billes et en perd ${b} au jeu. Combien lui en reste-t-il ?`,
          `A child has ${a} marbles and loses ${b} in a game. How many are left?`]],
      ['sport', 'كرة اليد', ['الرياضة — حساب بسيط', 'Sport — calcul simple', 'Sport — simple calculation'],
        (a, b) => [`مباراة كرة يد انتهت بتسجيل الفريقين ${a} هدفاً في المجموع، سجل أحدهما ${b} هدفاً، كم سجل الآخر؟`,
          `Un match de handball se termine avec ${a} buts au total, une équipe en marque ${b}. Combien l'autre ?`,
          `A handball match ends with ${a} goals in total, one team scores ${b}. How many does the other score?`]],
      ['economics', 'المحاسبة', ['الاقتصاد — حساب بسيط', 'Économie — calcul simple', 'Economics — simple calculation'],
        (a, b) => [`مخزن فيه ${a} علبة بيع منها ${b} علبة، كم علبة بقيت؟`,
          `Un entrepôt contient ${a} cartons, on en vend ${b}. Combien en reste-t-il ?`,
          `A warehouse has ${a} boxes, ${b} are sold. How many remain?`]],
      ['geography', 'الجبال والأنهار', ['الجغرافيا — حساب بسيط', 'Géographie — calcul simple', 'Geography — simple calculation'],
        (a, b) => [`رحلة طولها ${a} كم قطع منها مسافر ${b} كم، كم كيلومتراً بقي له؟`,
          `Un trajet fait ${a} km, un voyageur en a parcouru ${b}. Combien de km lui reste-t-il ?`,
          `A journey is ${a} km, a traveller has covered ${b} km. How many km remain?`]],
    ];
    for (const [cat, sub, src, tpl] of easySub) {
      const e = F(cat, sub, src, 6);
      for (const a of range(15, 60, 3)) for (const b of range(3, 42, 3)) {
        if (b >= a) continue;
        e(1, a - b, `${a} − ${b}`, tpl(a, b));
      }
    }
    // diff 2: multiplication / sharing / two-digit contexts
    const mulCtx = [
      ['arts', 'المسرح', ['الفنون — حساب بسيط', 'Arts — calcul simple', 'Arts — simple calculation'],
        (a, b) => [`مسرح فيه ${a} صفوف في كل صف ${b} مقاعد، كم مقعداً فيه؟`,
          `Un théâtre compte ${a} rangées de ${b} sièges. Combien de sièges ?`,
          `A theatre has ${a} rows of ${b} seats. How many seats?`]],
      ['technology', 'الحاسوب', ['التكنولوجيا — حساب بسيط', 'Technologie — calcul simple', 'Technology — simple calculation'],
        (a, b) => [`${a} أقراص في كل قرص ${b} ملفات، كم ملفاً في المجموع؟`,
          `${a} disques contiennent chacun ${b} fichiers. Combien de fichiers au total ?`,
          `${a} disks each contain ${b} files. How many files in total?`]],
      ['algeria', 'الاقتصاد الجزائري', ['الجزائر — حسابات يومية', 'Algérie — calculs quotidiens', 'Algeria — everyday calculations'],
        (a, b) => [`فلاح عنده ${a} صناديق تمر في كل صندوق ${b} كغ، كم كيلوغراماً عنده؟`,
          `Un agriculteur a ${a} caisses de dattes de ${b} kg chacune. Combien de kilos au total ?`,
          `A farmer has ${a} boxes of dates of ${b} kg each. How many kilograms in total?`]],
      ['islam', 'العبادات', ['العبادات — حساب بسيط', 'Adoration — calcul simple', 'Worship — simple calculation'],
        (a, b) => [`حلقة تحفيظ فيها ${a} مجموعات في كل مجموعة ${b} طلاب، كم طالباً في الحلقة؟`,
          `Un cercle de mémorisation compte ${a} groupes de ${b} élèves. Combien d'élèves ?`,
          `A memorisation circle has ${a} groups of ${b} students. How many students?`]],
      ['law', 'التربية والمجتمع', ['المجتمع — حساب بسيط', 'Société — calcul simple', 'Society — simple calculation'],
        (a, b) => [`جمعية فيها ${a} لجان في كل لجنة ${b} أعضاء، كم عضواً في اللجان؟`,
          `Une association compte ${a} commissions de ${b} membres. Combien de membres dans les commissions ?`,
          `An association has ${a} committees of ${b} members. How many members in the committees?`]],
      ['history', 'التاريخ القديم', ['التاريخ — حساب بسيط', 'Histoire — calcul simple', 'History — simple calculation'],
        (a, b) => [`مكتبة قديمة فيها ${a} رفوف على كل رف ${b} مخطوطات، كم مخطوطاً فيها؟`,
          `Une ancienne bibliothèque compte ${a} étagères de ${b} manuscrits. Combien de manuscrits ?`,
          `An old library has ${a} shelves of ${b} manuscripts. How many manuscripts?`]],
      ['economics', 'إدارة الأعمال', ['الاقتصاد — حساب بسيط', 'Économie — calcul simple', 'Economics — simple calculation'],
        (a, b) => [`شركة فيها ${a} فرق في كل فريق ${b} موظفين، كم موظفاً في الفرق؟`,
          `Une entreprise compte ${a} équipes de ${b} employés. Combien d'employés dans les équipes ?`,
          `A company has ${a} teams of ${b} employees. How many employees in the teams?`]],
      ['geography', 'الخرائط', ['الجغرافيا — حساب بسيط', 'Géographie — calcul simple', 'Geography — simple calculation'],
        (a, b) => [`أطلس فيه ${a} فصول في كل فصل ${b} خرائط، كم خريطة في الأطلس؟`,
          `Un atlas compte ${a} chapitres de ${b} cartes. Combien de cartes dans l'atlas ?`,
          `An atlas has ${a} chapters of ${b} maps. How many maps in the atlas?`]],
    ];
    for (const [cat, sub, src, tpl] of mulCtx) {
      const e = F(cat, sub, src, 6);
      for (const a of range(3, 15)) for (const b of range(3, 14)) {
        e(2, a * b, `${a} × ${b}`, tpl(a, b));
      }
    }
    const shareCtx = [
      ['culture', 'المعرفة اليومية', ['الثقافة العامة — قسمة بسيطة', 'Culture générale — division simple', 'General culture — simple division'],
        (tot, n) => [`وُزّع ${tot} قطعة حلوى بالتساوي على ${n} أطفال، كم قطعة نال كل طفل؟`,
          `${tot} bonbons sont partagés également entre ${n} enfants. Combien par enfant ?`,
          `${tot} sweets are shared equally among ${n} children. How many per child?`]],
      ['sport', 'السباحة', ['الرياضة — قسمة بسيطة', 'Sport — division simple', 'Sport — simple division'],
        (tot, n) => [`سبّاح قطع ${tot} متراً في ${n} أطوال متساوية، كم متراً طول كل طول؟`,
          `Un nageur parcourt ${tot} m en ${n} longueurs égales. Quelle est la longueur de chaque longueur ?`,
          `A swimmer covers ${tot} m in ${n} equal lengths. How long is each length?`]],
    ];
    for (const [cat, sub, src, tpl] of shareCtx) {
      const e = F(cat, sub, src, 6);
      for (const n of range(3, 13)) for (const q of range(3, 16)) {
        e(2, q, `${n * q} ÷ ${n}`, tpl(n * q, n));
      }
    }
    {
      const e = F('economics', 'المحاسبة', ['الاقتصاد — جمع الأسعار', 'Économie — addition de prix', 'Economics — adding prices'], 6);
      for (const a of range(35, 195, 10)) for (const b of range(25, 175, 10)) {
        e(2, a + b, `${a} + ${b}`,
          [`فاتورة فيها منتج بـ${a} ومنتج بـ${b}، ما مجموع الفاتورة؟`,
           `Une facture contient un produit à ${a} et un produit à ${b}. Quel est le total ?`,
           `An invoice has an item at ${a} and an item at ${b}. What is the total?`]);
      }
      const e2 = F('algeria', 'الاقتصاد الجزائري', ['الجزائر — حسابات يومية', 'Algérie — calculs quotidiens', 'Algeria — everyday calculations'], 6);
      for (const paid of [500, 1000, 2000]) for (const price of range(120, 480, 40)) {
        if (price >= paid) continue;
        e2(2, paid - price, `${paid} − ${price}`,
          [`دفع زبون ورقة ${paid} دج ثمناً لسلعة بـ${price} دج، كم يرجع له البائع؟`,
           `Un client paie avec un billet de ${paid} DA un article à ${price} DA. Combien le vendeur lui rend-il ?`,
           `A customer pays with a ${paid} DZD note for an item costing ${price} DZD. How much change?`],
          { u: [' دج', ' DA', ' DZD'], step: 20 });
      }
    }
  }
  // ============================ TOP-UP: LAW / ARTS / ALGERIA / ISLAM ============================
  {
    const src = ['القانون والمجتمع — حسابات مذكورة البيانات', 'Droit et société — calculs à données données', 'Law and society — calculations with stated data'];
    const e = F('law', 'القانون التجاري', src, 5);
    for (const perDay of [500, 1000, 2000, 5000]) for (const days of range(3, 33, 3)) {
      e(6, perDay * days, `${perDay} × ${days}`,
        [`شرط جزائي مذكور: ${perDay} عن كل يوم تأخير، ما مبلغه عن ${days} أيام تأخير؟`,
         `Clause pénale donnée : ${perDay} par jour de retard. Quel montant pour ${days} jours ?`,
         `Stated penalty clause: ${perDay} per day of delay. What amount for ${days} days?`]);
    }
    for (const claim of [50000, 100000, 200000, 500000, 1000000]) for (const p of [2, 3, 5, 8, 10]) {
      e(7, (claim * p) / 100, `${claim} × ${p}/100`,
        [`رسوم قضائية مذكورة نسبتها ${p}% من قيمة نزاع مقداره ${claim}، ما مقدار الرسوم؟`,
         `Les frais de justice donnés sont de ${p} % d'un litige de ${claim}. Quel est leur montant ?`,
         `Stated court fees are ${p}% of a claim of ${claim}. What is the fee amount?`]);
    }
    for (const total of [120000, 240000, 360000, 600000]) for (const parties of [2, 3, 4, 5, 6]) {
      e(6, total / parties, `${total} ÷ ${parties}`,
        [`تعويض مقداره ${total} يُقسم بالتساوي بين ${parties} أطراف، كم ينال كل طرف؟`,
         `Une indemnité de ${total} est partagée également entre ${parties} parties. Combien chacune ?`,
         `Compensation of ${total} is split equally among ${parties} parties. How much does each get?`]);
    }
    for (const salary of range(50000, 200000, 25000)) for (const p of [9, 15, 20]) {
      e(7, salary - (salary * p) / 100, `${salary} × ${100 - p}/100`,
        [`راتب إجمالي ${salary} تُقتطع منه اشتراكات مذكورة نسبتها ${p}%، ما الراتب الصافي؟`,
         `D'un salaire brut de ${salary} on prélève des cotisations données de ${p} %. Quel est le salaire net ?`,
         `Stated contributions of ${p}% are deducted from a gross salary of ${salary}. What is the net salary?`]);
    }
    for (const months of [14, 18, 26, 30, 38, 42, 50, 66, 78, 90]) {
      const y = Math.floor(months / 12); const m = months % 12;
      e(6, `${y}:${String(m).padStart(2, '0')}`, `${months} mois`,
        [`مدة مذكورة مقدارها ${months} شهراً، كيف تُكتب بالسنوات والأشهر (سنة:شهر)؟`,
         `Une durée donnée est de ${months} mois. Comment s'écrit-elle en années et mois (années:mois) ?`,
         `A stated duration is ${months} months. How is it written in years and months (years:months)?`],
        { pool: [`${y + 1}:${String(m).padStart(2, '0')}`, `${y}:${String((m + 6) % 12).padStart(2, '0')}`, `${Math.max(0, y - 1)}:${String(m).padStart(2, '0')}`, `${y}:${String((m + 3) % 12).padStart(2, '0')}`] });
    }
    for (const hoursPerWeek of [35, 40, 44]) for (const weeks of range(2, 22, 2)) {
      e(5, hoursPerWeek * weeks, `${hoursPerWeek} × ${weeks}`,
        [`مدة عمل أسبوعية مذكورة ${hoursPerWeek} ساعة، كم ساعة عمل في ${weeks} أسبوعاً؟`,
         `La durée hebdomadaire de travail donnée est de ${hoursPerWeek} h. Combien d'heures en ${weeks} semaines ?`,
         `Stated weekly working time is ${hoursPerWeek} hours. How many working hours in ${weeks} weeks?`],
        { u: [' ساعة', ' heures', ' hours'] });
    }
    for (const deposit of [1, 2, 3]) for (const rent of range(15000, 90000, 15000)) {
      e(6, deposit * rent + rent, `${rent} × ${deposit + 1}`,
        [`كراء شهري ${rent} وكفالة مذكورة مقدارها ${deposit} شهر كراء، كم يدفع المستأجر عند التوقيع مع أول شهر؟`,
         `Loyer mensuel ${rent}, caution donnée de ${deposit} mois de loyer. Combien paie le locataire à la signature, premier mois inclus ?`,
         `Monthly rent is ${rent} and the stated deposit is ${deposit} months' rent. How much does the tenant pay at signing including the first month?`]);
    }
  }
  {
    const src = ['الفنون — حسابات المعارض والتذاكر والأعمال', 'Arts — expositions, billets et œuvres', 'Arts — exhibitions, tickets and artworks'];
    const e = F('arts', 'الرسم', src, 5);
    for (const w of range(30, 210, 15)) for (const h of range(20, 160, 20)) {
      e(5, w * h, `${w} × ${h}`,
        [`لوحة مستطيلة أبعادها ${w} × ${h} سم، ما مساحتها بالسنتيمتر المربع؟`,
         `Un tableau rectangulaire mesure ${w} × ${h} cm. Quelle est sa surface en cm² ?`,
         `A rectangular painting measures ${w} × ${h} cm. What is its area in cm²?`], { u: [' سم²', ' cm²', ' cm²'] });
      e(5, 2 * (w + h), `2 × (${w} + ${h})`,
        [`لوحة مستطيلة أبعادها ${w} × ${h} سم، ما طول خشب إطارها إذا أحاط بها كاملة؟`,
         `Un tableau rectangulaire mesure ${w} × ${h} cm. Quelle longueur de bois pour l'encadrer entièrement ?`,
         `A rectangular painting measures ${w} × ${h} cm. How much wood is needed to frame it completely?`],
        { u: [' سم', ' cm', ' cm'] });
    }
    for (const visitors of range(200, 2200, 200)) for (const ticket of [100, 200, 300, 500]) {
      e(6, visitors * ticket, `${visitors} × ${ticket}`,
        [`معرض زاره ${visitors} زائراً وثمن التذكرة ${ticket}، ما مداخيل التذاكر؟`,
         `Une exposition reçoit ${visitors} visiteurs, billet à ${ticket}. Quelle est la recette des billets ?`,
         `An exhibition receives ${visitors} visitors, ticket price ${ticket}. What is the ticket revenue?`]);
    }
    for (const songs of range(5, 25, 2)) for (const mins of [3, 4, 5]) {
      e(5, songs * mins, `${songs} × ${mins}`,
        [`ألبوم فيه ${songs} أغنية متوسط كل أغنية ${mins} دقائق، ما مدة الألبوم بالدقائق؟`,
         `Un album compte ${songs} chansons d'en moyenne ${mins} minutes. Quelle est sa durée en minutes ?`,
         `An album has ${songs} songs averaging ${mins} minutes. What is its duration in minutes?`],
        { u: [' دقيقة', ' minutes', ' minutes'] });
    }
    for (const price of [1000, 2000, 4000, 5000, 10000]) for (const d of [15, 25, 35, 45]) {
      e(6, price - (price * d) / 100, `${price} × ${100 - d}/100`,
        [`تذكرة مسرحية سعرها ${price} وعليها تخفيض للطلبة ${d}%، كم يدفع الطالب؟`,
         `Un billet de théâtre coûte ${price} avec une réduction étudiante de ${d} %. Combien paie l'étudiant ?`,
         `A theatre ticket costs ${price} with a ${d}% student discount. How much does the student pay?`]);
    }
    for (const copies of [500, 1000, 2000, 3000, 5000]) for (const costPer of [120, 200, 350, 500]) {
      e(7, copies * costPer, `${copies} × ${costPer}`,
        [`طبعة كتاب من ${copies} نسخة كلفة النسخة ${costPer}، ما كلفة الطبعة كاملة؟`,
         `Un tirage de ${copies} exemplaires coûte ${costPer} par exemplaire. Quel est le coût total du tirage ?`,
         `A print run of ${copies} copies costs ${costPer} per copy. What is the total print cost?`]);
    }
  }
  {
    const src = ['الجزائر — إنتاج وأسعار وخدمات مذكورة', 'Algérie — production, prix et services donnés', 'Algeria — stated production, prices and services'];
    const e = F('algeria', 'الاقتصاد الجزائري', src, 5);
    const dz = [' دج', ' DA', ' DZD'];
    for (const quintals of range(10, 210, 10)) for (const price of [4000, 6000, 8000, 12000]) {
      e(7, quintals * price, `${quintals} × ${price}`,
        [`فلاح جزائري باع ${quintals} قنطاراً من القمح بسعر مذكور ${price} دج للقنطار، ما مداخيله؟`,
         `Un agriculteur algérien vend ${quintals} quintaux de blé au prix donné de ${price} DA le quintal. Quelle est sa recette ?`,
         `An Algerian farmer sells ${quintals} quintals of wheat at a stated price of ${price} DZD per quintal. What is the revenue?`], { u: dz });
    }
    for (const litres of range(50, 1050, 50)) for (const bottle of [1, 2, 5]) {
      e(6, litres / bottle, `${litres} ÷ ${bottle}`,
        [`معصرة زيت زيتون أنتجت ${litres} لتراً تُعبأ في قارورات ${bottle} لتر، كم قارورة تملأ؟`,
         `Un moulin à huile d'olive produit ${litres} L mis en bouteilles de ${bottle} L. Combien de bouteilles ?`,
         `An olive oil mill produces ${litres} litres bottled in ${bottle}-litre bottles. How many bottles?`],
        { u: [' قارورة', ' bouteilles', ' bottles'] });
    }
    for (const students of [2000, 5000, 10000, 20000, 40000]) for (const p of [30, 45, 55, 60, 70]) {
      e(7, (students * p) / 100, `${students} × ${p}/100`,
        [`جامعة جزائرية مذكور أن طلبتها ${students} طالباً، نسبة الإناث ${p}%، كم عدد الطالبات؟`,
         `Une université algérienne compte ${students} étudiants, dont ${p} % de filles. Combien d'étudiantes ?`,
         `An Algerian university is stated to have ${students} students, ${p}% of them female. How many female students?`],
        { u: [' طالبة', ' étudiantes', ' female students'] });
    }
    for (const seg1 of range(40, 440, 40)) for (const seg2 of range(30, 330, 30)) {
      e(4, seg1 + seg2, `${seg1} + ${seg2}`,
        [`طريق بين مدينتين جزائريتين مقسم إلى مقطعين مذكورين: ${seg1} كم و${seg2} كم، ما طوله الكلي؟`,
         `Une route entre deux villes algériennes comprend deux tronçons donnés : ${seg1} km et ${seg2} km. Quelle est sa longueur totale ?`,
         `A road between two Algerian cities has two stated sections: ${seg1} km and ${seg2} km. What is its total length?`],
        { u: [' كم', ' km', ' km'] });
    }
    for (const capacity of [100, 200, 500, 1000]) for (const p of [35, 45, 65, 85]) {
      e(7, (capacity * p) / 100, `${capacity} × ${p}/100`,
        [`سد مذكور أن سعته ${capacity} مليون متر مكعب وهو ممتلئ بنسبة ${p}%، كم مليون متر مكعب فيه؟`,
         `Un barrage d'une capacité donnée de ${capacity} millions de m³ est rempli à ${p} %. Combien de millions de m³ contient-il ?`,
         `A dam with a stated capacity of ${capacity} million m³ is ${p}% full. How many million m³ does it contain?`],
        { u: [' مليون م³', ' millions de m³', ' million m³'] });
    }
    for (const items of range(4, 44, 4)) for (const price of range(150, 1550, 150)) {
      e(6, items * price, `${items} × ${price}`,
        [`تلميذ اشترى ${items} أدوات مدرسية ثمن كل أداة ${price} دج، كم دفع؟`,
         `Un élève achète ${items} fournitures scolaires à ${price} DA chacune. Combien paie-t-il ?`,
         `A pupil buys ${items} school supplies at ${price} DZD each. How much does he pay?`], { u: dz });
    }
  }
  {
    const src = ['العبادات والمعاملات — حسابات ببيانات مذكورة', 'Adoration et transactions — calculs à données données', 'Worship and transactions — calculations with stated data'];
    const e = F('islam', 'المعاملات', src, 5);
    const cur = [' وحدة نقدية', ' unités monétaires', ' currency units'];
    for (const goods of [80000, 160000, 240000, 320000, 480000, 640000, 960000]) {
      e(7, goods * 0.025, `${goods} × 2.5/100`,
        [`بضاعة تجارية قيمتها المذكورة ${goods} بلغت النصاب، ما زكاتها بنسبة 2.5%؟`,
         `Des marchandises d'une valeur donnée de ${goods} ont atteint le nisab. Quelle est leur zakat à 2,5 % ?`,
         `Trade goods with a stated value of ${goods} have reached the nisab. What is their zakat at 2.5%?`], { u: cur });
    }
    for (const people of range(20, 220, 20)) for (const costPer of [300, 500, 800, 1000]) {
      e(6, people * costPer, `${people} × ${costPer}`,
        [`وجبة إفطار صائم كلفة الشخص المذكورة ${costPer} وتُقدم لـ${people} شخصاً، ما كلفتها الكلية؟`,
         `Un repas de rupture du jeûne coûte ${costPer} par personne et est servi à ${people} personnes. Quel est le coût total ?`,
         `A fasting-break meal costs a stated ${costPer} per person and is served to ${people} people. What is the total cost?`], { u: cur });
    }
    for (const boxes of range(5, 65, 5)) for (const perBox of [20, 30, 50]) {
      e(5, boxes * perBox, `${boxes} × ${perBox}`,
        [`صناديق صدقات عددها ${boxes} في كل صندوق ${perBox} وحدة نقدية، ما مجموع ما فيها؟`,
         `${boxes} boîtes de dons contiennent chacune ${perBox} unités monétaires. Quel est le total ?`,
         `${boxes} charity boxes each contain ${perBox} currency units. What is the total?`], { u: cur });
    }
    for (const capacity of [500, 1000, 2000, 5000]) for (const p of [40, 60, 80, 90]) {
      e(6, (capacity * p) / 100, `${capacity} × ${p}/100`,
        [`مسجد سعته المذكورة ${capacity} مصلياً امتلأ بنسبة ${p}%، كم مصلياً حضر؟`,
         `Une mosquée d'une capacité donnée de ${capacity} fidèles est remplie à ${p} %. Combien de fidèles présents ?`,
         `A mosque with a stated capacity of ${capacity} worshippers is ${p}% full. How many worshippers attended?`],
        { u: [' مصلياً', ' fidèles', ' worshippers'] });
    }
    for (const goal of [300000, 450000, 600000, 900000]) for (const monthly of [15000, 25000, 30000, 50000]) {
      if (goal % monthly !== 0) continue;
      e(7, goal / monthly, `${goal} ÷ ${monthly}`,
        [`شخص يدخر ${monthly} شهرياً لهدف مذكور مقداره ${goal}، كم شهراً يحتاج؟`,
         `Une personne épargne ${monthly} par mois pour un objectif donné de ${goal}. Combien de mois lui faut-il ?`,
         `A person saves ${monthly} monthly for a stated goal of ${goal}. How many months are needed?`],
        { u: [' شهراً', ' mois', ' months'] });
    }
    for (const missed of range(2, 32, 2)) for (const perDay of [1, 2]) {
      e(4, missed / perDay, `${missed} ÷ ${perDay}`,
        [`أيام صيام قضاء عددها ${missed} يصوم صاحبها ${perDay} يوماً كل أسبوع، كم أسبوعاً يحتاج؟`,
         `${missed} jours de jeûne à rattraper, à raison de ${perDay} jour(s) par semaine. Combien de semaines ?`,
         `${missed} fasting days to make up, at ${perDay} day(s) per week. How many weeks are needed?`],
        { u: [' أسبوعاً', ' semaines', ' weeks'] });
    }
  }
  // ============================ TOP-UP: CULTURE / SPORT / GEOGRAPHY / HISTORY ============================
  {
    const src = ['الثقافة العامة — حسابات الحياة اليومية', 'Culture générale — calculs du quotidien', 'General culture — everyday calculations'];
    const e = F('culture', 'المعرفة اليومية', src, 5);
    for (const shelves of range(4, 44, 4)) for (const perShelf of range(15, 65, 5)) {
      e(4, shelves * perShelf, `${shelves} × ${perShelf}`,
        [`مكتبة فيها ${shelves} رفاً على كل رف ${perShelf} كتاباً، كم كتاباً فيها؟`,
         `Une bibliothèque compte ${shelves} étagères de ${perShelf} livres. Combien de livres ?`,
         `A library has ${shelves} shelves of ${perShelf} books. How many books?`], { u: [' كتاباً', ' livres', ' books'] });
    }
    const monthPairs = [[31, 28], [31, 30], [30, 31], [28, 31], [31, 31], [30, 30]];
    for (const [m1, m2] of monthPairs) for (const k of range(1, 9)) {
      e(5, (m1 + m2) * k, `(${m1} + ${m2}) × ${k}`,
        [`شهران متتاليان أيام أحدهما ${m1} والآخر ${m2}، كم يوماً في ${k} أزواج من هذين الشهرين؟`,
         `Deux mois consécutifs comptent ${m1} et ${m2} jours. Combien de jours dans ${k} paires de ces mois ?`,
         `Two consecutive months have ${m1} and ${m2} days. How many days in ${k} pairs of these months?`],
        { u: [' يوماً', ' jours', ' days'] });
    }
    for (const years of range(3, 33, 3)) {
      e(4, years * 12, `${years} × 12`,
        [`طفل عمره ${years} سنوات، كم شهراً عمره؟`, `Un enfant a ${years} ans. Quel est son âge en mois ?`, `A child is ${years} years old. How old are they in months?`],
        { u: [' شهراً', ' mois', ' months'] });
    }
    for (const base of [200, 400, 500, 1000]) for (const servings of [2, 4, 5, 8, 10]) {
      e(7, (base * servings) / 4, `${base} × ${servings} ÷ 4`,
        [`وصفة لأربعة أشخاص تحتاج ${base} غ من الدقيق، كم غراماً تحتاج وصفة لـ${servings} أشخاص بالنسبة نفسها؟`,
         `Une recette pour 4 personnes demande ${base} g de farine. Combien de grammes pour ${servings} personnes, même proportion ?`,
         `A recipe for 4 people needs ${base} g of flour. How many grams for ${servings} people, same proportion?`],
        { u: [' غ', ' g', ' g'], step: 25 });
    }
    for (const startMins of [480, 540, 600, 660, 720, 780]) for (const add of [25, 40, 55, 70, 95, 130]) {
      const end = startMins + add;
      e(7, hm(end), `${hm(startMins)} + ${add} min`,
        [`درس يبدأ على الساعة ${hm(startMins)} ويدوم ${add} دقيقة، على أي ساعة ينتهي؟`,
         `Un cours commence à ${hm(startMins)} et dure ${add} minutes. À quelle heure se termine-t-il ?`,
         `A lesson starts at ${hm(startMins)} and lasts ${add} minutes. At what time does it end?`],
        { pool: [hm(end + 15), hm(end - 15), hm(end + 30), hm(end + 5)] });
    }
    for (const wordsPerPage of [250, 300, 400, 500]) for (const pages of range(20, 220, 20)) {
      e(6, wordsPerPage * pages, `${wordsPerPage} × ${pages}`,
        [`كتاب صفحاته ${pages} صفحة في كل صفحة نحو ${wordsPerPage} كلمة، كم كلمة في الكتاب تقريباً؟`,
         `Un livre de ${pages} pages contient environ ${wordsPerPage} mots par page. Combien de mots environ ?`,
         `A book of ${pages} pages has about ${wordsPerPage} words per page. About how many words?`],
        { u: [' كلمة', ' mots', ' words'] });
    }
  }
  {
    const src = ['الرياضة — جداول ونتائج مذكورة', 'Sport — classements et résultats donnés', 'Sport — stated tables and results'];
    const e = F('sport', 'القوانين الرياضية', src, 5);
    for (const played of [26, 30, 34, 38]) for (const w of range(5, 25, 5)) for (const d of range(2, 14, 4)) {
      if (w + d >= played) continue;
      e(6, played - w - d, `${played} − ${w} − ${d}`,
        [`فريق لعب ${played} مباراة فاز في ${w} وتعادل في ${d}، كم مباراة خسر؟`,
         `Une équipe joue ${played} matchs, en gagne ${w} et fait ${d} nuls. Combien de défaites ?`,
         `A team plays ${played} matches, wins ${w} and draws ${d}. How many defeats?`],
        { u: [' مباراة', ' matchs', ' matches'] });
    }
    for (const capacity of [10000, 20000, 40000, 60000, 80000]) for (const p of [35, 45, 55, 65, 75, 85, 95]) {
      e(7, (capacity * p) / 100, `${capacity} × ${p}/100`,
        [`ملعب سعته المذكورة ${capacity} متفرج امتلأ بنسبة ${p}%، كم متفرجاً حضر؟`,
         `Un stade d'une capacité donnée de ${capacity} spectateurs est rempli à ${p} %. Combien de spectateurs ?`,
         `A stadium with a stated capacity of ${capacity} spectators is ${p}% full. How many spectators attended?`],
        { u: [' متفرجاً', ' spectateurs', ' spectators'] });
    }
    for (const fee of [1200000, 2400000, 3600000, 6000000, 12000000]) for (const years of [2, 3, 4, 5, 6]) {
      e(8, fee / years, `${fee} ÷ ${years}`,
        [`صفقة انتقال لاعب مقدارها ${fee} تُدفع على ${years} دفعات سنوية متساوية، ما قيمة الدفعة؟`,
         `Un transfert de joueur de ${fee} est payé en ${years} versements annuels égaux. Quel est le montant d'un versement ?`,
         `A player transfer of ${fee} is paid in ${years} equal annual instalments. What is each instalment?`]);
    }
    for (const laps of range(10, 70, 10)) for (const lapKm of [2, 3, 4, 5]) {
      e(5, laps * lapKm, `${laps} × ${lapKm}`,
        [`سباق دراجات من ${laps} دورة طول كل دورة ${lapKm} كم، ما مسافة السباق؟`,
         `Une course cycliste compte ${laps} tours de ${lapKm} km. Quelle est la distance de la course ?`,
         `A cycling race has ${laps} laps of ${lapKm} km. What is the race distance?`], { u: [' كم', ' km', ' km'] });
    }
    for (const sets of [[6, 4], [6, 3], [7, 5], [6, 2], [7, 6]]) for (const k of range(2, 6)) {
      e(6, (sets[0] + sets[1]) * k, `(${sets[0]} + ${sets[1]}) × ${k}`,
        [`مباراة تنس من ${k} مجموعات انتهت كل مجموعة ${sets[0]}-${sets[1]} في الأشواط، كم شوطاً لُعب في المجموع؟`,
         `Un match de tennis de ${k} sets se termine ${sets[0]}-${sets[1]} à chaque set. Combien de jeux au total ?`,
         `A tennis match of ${k} sets ends ${sets[0]}-${sets[1]} in every set. How many games in total?`],
        { u: [' شوطاً', ' jeux', ' games'] });
    }
  }
  {
    const src = ['الجغرافيا — مساحات ومناخ مذكور البيانات', 'Géographie — surfaces et climat à données données', 'Geography — areas and climate with stated data'];
    const e = F('geography', 'الجغرافيا الاقتصادية', src, 5);
    for (const len of range(20, 220, 20)) for (const wid of range(10, 110, 10)) {
      e(6, len * wid, `${len} × ${wid}`,
        [`منطقة مستطيلة الشكل تقريباً طولها ${len} كم وعرضها ${wid} كم، ما مساحتها التقريبية؟`,
         `Une région à peu près rectangulaire mesure ${len} km sur ${wid} km. Quelle est sa superficie approximative ?`,
         `An approximately rectangular region measures ${len} km by ${wid} km. What is its approximate area?`],
        { u: [' كم²', ' km²', ' km²'] });
    }
    for (const t1 of range(10, 40, 5)) for (const t2 of range(15, 45, 5)) {
      e(6, (t1 + t2) / 2, `(${t1} + ${t2}) ÷ 2`,
        [`حرارة مذكورة صباحاً ${t1}° ومساءً ${t2}°، ما متوسط الحرارتين؟`,
         `Températures données : ${t1}° le matin, ${t2}° le soir. Quelle est la moyenne ?`,
         `Stated temperatures: ${t1}° in the morning, ${t2}° in the evening. What is the average?`],
        { u: '°', step: 2.5 });
    }
    for (const alt1 of range(500, 4500, 500)) for (const alt2 of range(200, 2200, 400)) {
      e(5, Math.abs(alt1 - alt2), `|${alt1} − ${alt2}|`,
        [`قمة ارتفاعها المذكور ${alt1} متراً وأخرى ${alt2} متراً، ما الفرق بين ارتفاعيهما؟`,
         `Un sommet donné culmine à ${alt1} m, un autre à ${alt2} m. Quelle est la différence d'altitude ?`,
         `One stated peak is ${alt1} m high, another ${alt2} m. What is the altitude difference?`],
        { u: [' متراً', ' m', ' m'] });
    }
    for (const totalArea of [100000, 200000, 500000, 1000000]) for (const p of [12, 18, 24, 36, 48]) {
      e(8, (totalArea * p) / 100, `${totalArea} × ${p}/100`,
        [`بلد مساحته المذكورة ${totalArea} كم²، نسبة الصحراء فيه ${p}%، ما مساحة صحرائه؟`,
         `Un pays d'une superficie donnée de ${totalArea} km² compte ${p} % de désert. Quelle est la superficie du désert ?`,
         `A country with a stated area of ${totalArea} km² is ${p}% desert. What is the desert area?`],
        { u: [' كم²', ' km²', ' km²'] });
    }
  }
  {
    const src = ['التاريخ — أعمار الآثار والمدد المذكورة', 'Histoire — âges des vestiges et durées données', 'History — ages of remains and stated durations'];
    const e = F('history', 'التاريخ القديم', src, 5);
    for (const bc of range(100, 3100, 250)) for (const now of [2000, 2025]) {
      e(7, bc + now - 1, `${bc} + ${now} − 1`,
        [`أثر يعود إلى سنة ${bc} قبل الميلاد، كم عمره سنة ${now} ميلادية (لا سنة صفر)؟`,
         `Un vestige date de ${bc} av. J.-C. Quel âge a-t-il en ${now} apr. J.-C. (pas d'année zéro) ?`,
         `A remain dates from ${bc} BC. How old is it in AD ${now} (no year zero)?`], { u: [' سنة', ' ans', ' years'] });
    }
    for (const gens of range(2, 42, 2)) {
      e(6, gens * 25, `${gens} × 25`,
        [`باعتبار الجيل 25 سنة، كم سنة تمثل ${gens} أجيال؟`,
         `En comptant 25 ans par génération, combien d'années représentent ${gens} générations ?`,
         `Taking a generation as 25 years, how many years are ${gens} generations?`], { u: [' سنة', ' ans', ' years'] });
    }
    for (const d1 of range(20, 220, 20)) for (const d2 of range(15, 165, 15)) {
      e(5, d1 + d2, `${d1} + ${d2}`,
        [`دولتان متعاقبتان دامت الأولى ${d1} سنة والثانية ${d2} سنة، كم سنة دامتا معاً؟`,
         `Deux États successifs durent ${d1} ans et ${d2} ans. Combien d'années au total ?`,
         `Two successive states lasted ${d1} years and ${d2} years. How many years in total?`], { u: [' سنة', ' ans', ' years'] });
    }
    for (const cent1 of range(2, 12)) for (const cent2 of range(13, 22)) {
      e(6, (cent2 - cent1) * 100, `(${cent2} − ${cent1}) × 100`,
        [`كم سنة تقريباً بين بداية القرن ${cent1} وبداية القرن ${cent2}؟`,
         `Combien d'années environ entre le début du ${cent1}e siècle et le début du ${cent2}e siècle ?`,
         `About how many years are there between the start of the ${cent1}th century and the start of the ${cent2}th century?`],
        { u: [' سنة', ' ans', ' years'] });
    }
  }
  {
    const src = ['التكنولوجيا — بيانات وبطارية مذكورة', 'Technologie — données et batterie données', 'Technology — stated data and battery'];
    const e = F('technology', 'الهواتف الذكية', src, 5);
    for (const perDay of [50, 100, 150, 200, 250, 500]) for (const days of [7, 14, 30]) {
      e(6, perDay * days, `${perDay} × ${days}`,
        [`تطبيق يستهلك ${perDay} ميغابايت يومياً، كم ميغابايت يستهلك في ${days} يوماً؟`,
         `Une application consomme ${perDay} Mo par jour. Combien de Mo en ${days} jours ?`,
         `An app uses ${perDay} MB per day. How many MB in ${days} days?`], { u: [' ميغابايت', ' Mo', ' MB'] });
    }
    for (const used of range(10, 95, 5)) {
      e(3, 100 - used, `100 − ${used}`,
        [`بطارية هاتف استُهلك منها ${used}%، كم بقي من شحنها؟`,
         `Une batterie de téléphone est consommée à ${used} %. Combien de charge reste-t-il ?`,
         `A phone battery is ${used}% used. How much charge remains?`], { u: '%', step: 5, max: 100 });
    }
    for (const size1 of range(100, 1100, 100)) for (const size2 of range(50, 550, 50)) {
      e(4, size1 + size2, `${size1} + ${size2}`,
        [`ملف حجمه ${size1} ميغابايت وآخر ${size2} ميغابايت، ما مجموعهما؟`,
         `Un fichier de ${size1} Mo et un autre de ${size2} Mo : quel est leur total ?`,
         `One file is ${size1} MB and another ${size2} MB: what is their total?`], { u: [' ميغابايت', ' Mo', ' MB'] });
    }
    for (const totalGB of [10, 20, 50, 100]) for (const usedGB of range(2, 22, 4)) {
      if (usedGB >= totalGB) continue;
      e(6, Math.round((usedGB / totalGB) * 10000) / 100, `${usedGB} ÷ ${totalGB} × 100`,
        [`باقة إنترنت ${totalGB} غيغابايت استُعمل منها ${usedGB} غيغابايت، ما نسبة المستعمل؟`,
         `Un forfait internet de ${totalGB} Go est utilisé à hauteur de ${usedGB} Go. Quel pourcentage est utilisé ?`,
         `An internet plan of ${totalGB} GB has ${usedGB} GB used. What percentage is used?`],
        { u: '%', step: 5, max: 100 });
    }
  }
  {
    const src = ['الاقتصاد — عائد وإهلاك مذكور البيانات', 'Économie — rendement et amortissement à données données', 'Economics — return and depreciation with stated data'];
    const e = F('economics', 'الاستثمار', src, 5);
    for (const invest of [10000, 20000, 50000, 100000]) for (const p of [4, 6, 8, 12, 15, 25]) {
      e(8, p, `${(invest * p) / 100} ÷ ${invest} × 100`,
        [`استثمار مقداره ${invest} حقق ربحاً ${(invest * p) / 100} في سنة، ما نسبة العائد؟`,
         `Un investissement de ${invest} rapporte ${(invest * p) / 100} en un an. Quel est le taux de rendement ?`,
         `An investment of ${invest} earns ${(invest * p) / 100} in a year. What is the rate of return?`],
        { u: '%', step: 2 });
    }
    for (const price of [60000, 120000, 240000, 600000]) for (const years of [4, 5, 6, 10]) {
      e(9, price / years, `${price} ÷ ${years}`,
        [`آلة ثمنها ${price} تُهلك خطياً على ${years} سنوات حتى الصفر، ما قسط الإهلاك السنوي؟`,
         `Une machine de ${price} est amortie linéairement sur ${years} ans jusqu'à zéro. Quelle est l'annuité d'amortissement ?`,
         `A machine costing ${price} is depreciated straight-line over ${years} years to zero. What is the annual depreciation?`]);
      e(10, price - (price / years) * 2, `${price} − 2 × ${price} ÷ ${years}`,
        [`آلة ثمنها ${price} تُهلك خطياً على ${years} سنوات، ما قيمتها الدفترية بعد سنتين؟`,
         `Une machine de ${price} est amortie linéairement sur ${years} ans. Quelle est sa valeur comptable après 2 ans ?`,
         `A machine costing ${price} is depreciated straight-line over ${years} years. What is its book value after 2 years?`]);
    }
  }
  {
    const src = ['الرياضيات — متسلسلات ومعادلات متقدمة', 'Mathématiques — séries et équations avancées', 'Mathematics — advanced series and equations'];
    const e = F('sciences', 'الرياضيات', src, 5);
    for (let r1 = 2; r1 <= 14; r1++) for (let r2 = r1 + 2; r2 <= 18; r2++) {
      e(10, r1, `(${r1 + r2} − ${r2 - r1}) ÷ 2`,
        [`ما أصغر جذر للمعادلة س² − ${r1 + r2}س + ${r1 * r2} = 0؟`,
         `Quelle est la plus petite racine de x² − ${r1 + r2}x + ${r1 * r2} = 0 ?`,
         `What is the smaller root of x² − ${r1 + r2}x + ${r1 * r2} = 0?`]);
    }
    for (const a of range(2, 22, 2)) for (const d of range(2, 12, 2)) for (const n of [5, 10]) {
      e(9, (n * (2 * a + (n - 1) * d)) / 2, `${n} × (2 × ${a} + ${n - 1} × ${d}) ÷ 2`,
        [`متتالية حسابية حدها الأول ${a} وأساسها ${d}، ما مجموع حدودها الـ${n} الأولى؟`,
         `Une suite arithmétique a pour premier terme ${a} et raison ${d}. Quelle est la somme de ses ${n} premiers termes ?`,
         `An arithmetic sequence has first term ${a} and common difference ${d}. What is the sum of its first ${n} terms?`]);
    }
    for (const a of [1, 2, 3, 5]) for (const r of [2, 3]) for (const n of [5, 6, 7, 8]) {
      e(10, (a * (Math.pow(r, n) - 1)) / (r - 1), `${a} × (${r}^${n} − 1) ÷ ${r - 1}`,
        [`متتالية هندسية حدها الأول ${a} وأساسها ${r}، ما مجموع حدودها الـ${n} الأولى؟`,
         `Une suite géométrique a pour premier terme ${a} et raison ${r}. Quelle est la somme de ses ${n} premiers termes ?`,
         `A geometric sequence has first term ${a} and ratio ${r}. What is the sum of its first ${n} terms?`]);
    }
  }
  cache = out;
  return cache;
}

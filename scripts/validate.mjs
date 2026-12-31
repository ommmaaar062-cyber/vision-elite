// Validates the full question bank.
// v1.3 core content policy (Omar's «شرط أساسي»): every question is written
// knowledge/culture with 4 written options in the chosen language, 1 correct
// + 3 plausible wrong, and a short explanation. NO arithmetic/calculation
// questions and NO numeric/quantity/year/date answer options (including
// numbers spelled as words). This validator FAILS if any question breaks it.
import { readFileSync, readdirSync } from 'node:fs';
import { generatedQuestions } from '../src/data/generators.js';
import { CATEGORIES } from '../src/data/taxonomy.js';
import { SUBS } from '../src/data/taxonomy-subs.js';
CATEGORIES.forEach((c) => { c.subs = SUBS[c.id] || []; });
import { textualViolation } from '../src/data/textual.js';
import { RIDDLES, RIDDLE_TYPES, BANDS } from '../src/data/riddles.js';
const curated = readdirSync(new URL('../src/data/curated/', import.meta.url))
  .filter((f) => f.endsWith('.json'))
  .flatMap((f) => JSON.parse(readFileSync(new URL('../src/data/curated/' + f, import.meta.url), 'utf8')));
const generated = generatedQuestions();
const seen = new Set(); const seenIds = new Set(); const bank = [];
for (const q of [...curated, ...generated]) {
  const key = q.text.trim().toLowerCase().replace(/\s+/g, ' ') + '|' + (q.lang || 'ar');
  if (seen.has(key) || seenIds.has(q.id)) continue;
  seen.add(key); seenIds.add(q.id); bank.push(q);
}
const errors = []; const ids = new Set();
let numericOptionCount = 0; let arithmeticCount = 0; let missingExplanation = 0;
const ARABIC = /[\u0600-\u06FF]/;
for (const q of bank) {
  if (ids.has(q.id)) errors.push('dup id ' + q.id); ids.add(q.id);
  if (!Array.isArray(q.options) || q.options.length !== 4) errors.push('options ' + q.id);
  if (new Set(q.options.map(String)).size !== 4) errors.push('dup options ' + q.id);
  if (!(q.correct >= 0 && q.correct <= 3)) errors.push('correct ' + q.id);
  if (!q.explanation || !String(q.explanation).trim()) { errors.push('missing explanation ' + q.id); missingExplanation++; }
  if (!q.source) errors.push('missing source ' + q.id);
  if (!(q.difficulty >= 1 && q.difficulty <= 10)) errors.push('difficulty ' + q.id);
  const cat = CATEGORIES.find((c) => c.id === q.category);
  if (!cat) errors.push('category ' + q.id);
  else if (!cat.subs.includes(q.subcategory)) errors.push('subcategory ' + q.id + ' ' + q.subcategory);
  // --- v1.3 textual-options rule (hard fail) ---
  const v = textualViolation(q);
  if (v) {
    if (v.startsWith('arithmetic')) arithmeticCount++; else numericOptionCount++;
    errors.push('TEXTUAL RULE ' + q.id + ': ' + v + ' :: ' + q.text);
  }
  // Options in the chosen language: fr/en options must not be Arabic script,
  // except Arabic vocabulary/grammar subject matter.
  if ((q.lang === 'fr' || q.lang === 'en') && !['مفردات ومعانٍ', 'القواعد العربية'].includes(q.subcategory)
    && q.options.some((o) => ARABIC.test(String(o)))) errors.push('option language ' + q.id);
}
const by = (fn) => bank.reduce((m, q) => { const k = fn(q); m[k] = (m[k] || 0) + 1; return m; }, {});
console.log('TOTAL', bank.length, '| curated', curated.length, '| generated', generated.length);
console.log('BY LANG', JSON.stringify(by((q) => q.lang || 'ar')));
console.log('BY CATEGORY', JSON.stringify(by((q) => q.category), null, 1));
console.log('BY DIFFICULTY', JSON.stringify(by((q) => q.difficulty)));
const covered = new Set(bank.map((q) => q.category + '/' + q.subcategory));
console.log('SUBCATEGORIES covered', covered.size, '/', CATEGORIES.reduce((n, c) => n + c.subs.length, 0));
for (const c of CATEGORIES) for (const sub of c.subs) if (!covered.has(c.id + '/' + sub)) console.log('  EMPTY SUB:', c.id, sub);
console.log('TEXTUAL RULE: numeric-option questions =', numericOptionCount, '| arithmetic-stem questions =', arithmeticCount, '| missing explanation =', missingExplanation);

// --- v1.6 أحجيات الجدة شهيناز: 500 riddles, 100 levels x5, 10 bands x50 ---
{
  const rq = new Set(); let rErr = 0;
  const numericOpt = (o) => /^[\d\s.,/\-+]+$/.test(String(o).trim());
  for (const r of RIDDLES) {
    const key = r.q.trim().toLowerCase().replace(/\s+/g, ' ');
    if (rq.has(key)) { errors.push('riddle dup ' + r.id); rErr++; } rq.add(key);
    const opts = [r.a, ...r.w];
    if (opts.length !== 4 || new Set(opts.map(String)).size !== 4) { errors.push('riddle options ' + r.id); rErr++; }
    if (!r.hint?.trim() || !r.why?.trim()) { errors.push('riddle hint/why ' + r.id); rErr++; }
    if (!RIDDLE_TYPES.includes(r.type)) { errors.push('riddle type ' + r.id + ' ' + r.type); rErr++; }
    if (opts.filter(numericOpt).length >= 3) { errors.push('riddle numeric options ' + r.id); rErr++; }
    if (/احسب|ناتج الجمع|ناتج الطرح/.test(r.q)) { errors.push('riddle arithmetic ' + r.id); rErr++; }
  }
  const perBand = BANDS.map((_, b) => RIDDLES.filter((r) => r.band === b).length);
  const perLevelOk = Array.from({ length: 100 }, (_, i) => RIDDLES.filter((r) => r.level === i + 1).length).every((n) => n === 5);
  console.log('SHAHINAZ RIDDLES', RIDDLES.length, '| per band', perBand.join(','), '| 5/level', perLevelOk, '| errors', rErr);
  if (RIDDLES.length !== 500 || perBand.some((n) => n !== 50) || !perLevelOk) errors.push('riddle counts');
}


// --- v1.8 character sections: بنفسج/صالح/إلياس/عمر pools ---
{
  const { CHARACTERS, CHARACTER_IDS, CHAR_LEVELS, CHAR_PER_LEVEL, charLevelQuestions } = await import('../src/data/characters.js');
  for (const cid of CHARACTER_IDS) {
    const pool = JSON.parse(readFileSync(new URL('../src/data/char-' + cid + '.json', import.meta.url), 'utf8'));
    let cErr = 0; const seenQ = new Set();
    for (const q of pool) {
      const key = q.q.trim().toLowerCase().replace(/\s+/g, ' ');
      if (seenQ.has(key)) { errors.push(cid + ' dup ' + q.q); cErr++; } seenQ.add(key);
      const opts = [q.a, ...q.w];
      if (opts.length !== 4 || new Set(opts.map(String)).size !== 4) { errors.push(cid + ' options ' + q.q); cErr++; }
      if (!q.hint?.trim() || !q.why?.trim() || !q.type?.trim()) { errors.push(cid + ' hint/why/type ' + q.q); cErr++; }
      if (!(q.diff >= 1 && q.diff <= 5)) { errors.push(cid + ' diff ' + q.q); cErr++; }
      const v = textualViolation({ text: q.q, options: opts });
      if (v) { errors.push(cid + ' TEXTUAL RULE: ' + v + ' :: ' + q.q); cErr++; }
    }
    const perDiff = [1, 2, 3, 4, 5].map((d) => pool.filter((q) => q.diff === d).length);
    // every level: exactly 5, no repeats inside level, correct wired
    let levelsOk = true; const usedInBand = new Set();
    for (let l = 1; l <= CHAR_LEVELS; l++) {
      const qs = charLevelQuestions(pool, cid, l);
      if (qs.length !== CHAR_PER_LEVEL || new Set(qs.map((q) => q.q)).size !== CHAR_PER_LEVEL
        || qs.some((q) => q.options.length !== 4 || q.options[q.correct] !== q.a)) levelsOk = false;
      if ((l - 1) % 10 === 0) usedInBand.clear();
      qs.forEach((q) => { if (usedInBand.has(q.q)) levelsOk = false; usedInBand.add(q.q); });
    }
    console.log('CHARACTER', cid, CHARACTERS[cid].title, pool.length, '| per diff', perDiff.join(','), '| levels ok', levelsOk, '| errors', cErr);
    if (pool.length < 400 || perDiff.some((n) => n < 50) || !levelsOk) errors.push(cid + ' pool counts/levels');
  }
}

if (errors.length) { console.error('ERRORS', errors.length); console.error(errors.slice(0, 30).join('\n')); process.exit(1); }
console.log('VALIDATION OK');

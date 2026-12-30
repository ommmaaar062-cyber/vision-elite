// Distractor-plausibility audit (v1.3.1 quality fix).
// Omar's core condition: 1 correct + 3 PLAUSIBLE wrong options of the SAME
// type/semantic field (organs with organs, capitals with capitals, body words
// with body words...). This script measures, per generator family, how many
// questions have distractors outside the correct answer's semantic field.
// Run: node scripts/audit-distractors.mjs   (exit 1 if any violation)
import { readFileSync, readdirSync } from 'node:fs';
import { generatedQuestions } from '../src/data/generators.js';
import { VOCAB_EN, VOCAB_FR, VOCAB_SYN, VOCAB_ANT, PLURALS, TERMS } from '../src/data/datasets-terms.js';
import { BODY, SPACE_OBJECTS } from '../src/data/datasets-life.js';

const curated = readdirSync(new URL('../src/data/curated/', import.meta.url))
  .filter((f) => f.endsWith('.json'))
  .flatMap((f) => JSON.parse(readFileSync(new URL('../src/data/curated/' + f, import.meta.url), 'utf8')));
const seen = new Set(); const bank = [];
for (const q of [...curated, ...generatedQuestions()]) {
  const key = q.text.trim().toLowerCase().replace(/\s+/g, ' ') + '|' + (q.lang || 'ar');
  if (seen.has(key)) continue; seen.add(key); bank.push(q);
}

const report = {};
const examples = {};
function check(family, q, allowed) {
  // allowed: Set of acceptable option values (same field), incl. correct.
  if (!allowed) return;
  report[family] = report[family] || { checked: 0, violations: 0 };
  report[family].checked++;
  const bad = q.options.filter((o) => !allowed.has(String(o)));
  if (bad.length) {
    report[family].violations++;
    if (!examples[family]) examples[family] = `${q.id} «${q.text}» options: ${q.options.join(' / ')} (correct: ${q.options[q.correct]})`;
  }
}
const blockOf = (list, idx, size = 5) => list.slice(Math.floor(idx / size) * size, Math.floor(idx / size) * size + size);
const windowOf = (list, idx, r) => list.slice(Math.max(0, idx - r), idx + r + 1);

// --- gen5 vocabulary EN/FR: entries are ordered in semantic blocks of 5 ---
for (const [list, fam, langName] of [[VOCAB_EN, 'gen5 vocab-en', 'إنجليزية'], [VOCAB_FR, 'gen5 vocab-fr', 'فرنسية']]) {
  const arIdx = new Map(list.map((p, i) => [p[0], i]));
  const trIdx = new Map(list.map((p, i) => [p[1], i]));
  for (const q of bank) {
    if (!q.id.startsWith('gen5-')) continue;
    let m = q.text.match(/^ما معنى كلمة «(.+)» بال(إنجليزية|فرنسية)؟$/);
    if (m && m[2] === langName && arIdx.has(m[1])) { check(fam, q, new Set(blockOf(list, arIdx.get(m[1])).map((p) => p[1]))); continue; }
    m = q.text.match(/^ما معنى كلمة "(.+)" بالعربية؟$/);
    if (m && trIdx.has(m[1]) && list[trIdx.get(m[1])][0] === q.options[q.correct]) {
      // Identical EN/FR spelling (table, question...): same-field in either list counts.
      const allowed = new Set(blockOf(list, trIdx.get(m[1])).map((p) => p[0]));
      for (const other of [VOCAB_EN, VOCAB_FR]) {
        const oi = other.findIndex((p) => p[1] === m[1] && p[0] === q.options[q.correct]);
        if (oi >= 0) blockOf(other, oi).forEach((p) => allowed.add(p[0]));
      }
      check(fam, q, allowed);
    }
  }
}
// --- gen4 legacy vocabulary: manual semantic groups for its 40 words ---
const GEN4_GROUPS = [
  ['قلب', 'عين', 'يد', 'رأس'], ['طائر', 'حصان', 'شجرة', 'زهرة'],
  ['شمس', 'قمر', 'سماء', 'نور', 'أرض'], ['ماء', 'بحر', 'نهر', 'جبل', 'أرض'],
  ['بيت', 'باب', 'مدرسة', 'مدينة', 'قرية', 'سوق', 'طريق'],
  ['يوم', 'ليل', 'صباح', 'مساء'], ['خبز', 'حليب', 'قهوة', 'شاي', 'سكر', 'ملح'],
  ['كتاب', 'ذهب', 'فضة', 'باب'], ['صديق', 'حب', 'سلام', 'مدينة', 'قرية'],
];
const GEN4_EN = { 'قلب': 'heart', 'عين': 'eye', 'يد': 'hand', 'رأس': 'head', 'طائر': 'bird', 'حصان': 'horse', 'شجرة': 'tree', 'زهرة': 'flower', 'شمس': 'sun', 'قمر': 'moon', 'سماء': 'sky', 'نور': 'light', 'أرض': 'earth', 'ماء': 'water', 'بحر': 'sea', 'نهر': 'river', 'جبل': 'mountain', 'بيت': 'house', 'باب': 'door', 'مدرسة': 'school', 'مدينة': 'city', 'قرية': 'village', 'سوق': 'market', 'طريق': 'road', 'يوم': 'day', 'ليل': 'night', 'صباح': 'morning', 'مساء': 'evening', 'خبز': 'bread', 'حليب': 'milk', 'قهوة': 'coffee', 'شاي': 'tea', 'سكر': 'sugar', 'ملح': 'salt', 'كتاب': 'book', 'ذهب': 'gold', 'فضة': 'silver', 'صديق': 'friend', 'حب': 'love', 'سلام': 'peace' };
for (const q of bank) {
  if (!q.id.startsWith('gen4-') || !/معنى|en anglais|en arabe|in English|in Arabic/.test(q.text)) continue;
  const correct = q.options[q.correct];
  const ar = GEN4_EN[correct] ? correct : Object.keys(GEN4_EN).find((k) => GEN4_EN[k] === correct);
  if (!ar) continue;
  const group = GEN4_GROUPS.find((g) => g.includes(ar));
  if (!group) continue;
  const allowed = new Set(GEN4_EN[correct] ? group : group.map((w) => GEN4_EN[w]));
  check('gen4 vocab', q, allowed);
}
// --- gen5 synonyms/antonyms/plurals: lists ordered by type/theme; window ±15 ---
for (const [pairs, fam, pats] of [
  [VOCAB_SYN, 'gen5 synonyms', [/^ما مرادف كلمة «(.+)»؟$/, /^كلمة «(.+)» مرادفة لأي كلمة؟$/]],
  [VOCAB_ANT, 'gen5 antonyms', [/^ما ضد كلمة «(.+)»؟$/, /^كلمة «(.+)» ضد أي كلمة؟$/]],
  [PLURALS, 'gen5 plurals', [/^ما جمع كلمة «(.+)»؟$/, /^ما مفرد كلمة «(.+)»؟$/]],
]) {
  const allIdx = (col, v) => pairs.map((p, i) => (p[col] === v ? i : -1)).filter((i) => i >= 0);
  const idx0 = new Map(pairs.map((p, i) => [p[0], i]));
  const idx1 = new Map(pairs.map((p, i) => [p[1], i]));
  for (const q of bank) {
    if (!q.id.startsWith('gen5-')) continue;
    let m = q.text.match(pats[0]);
    if (m && idx0.has(m[1])) { const a = new Set(); allIdx(0, m[1]).forEach((i) => windowOf(pairs, i, 15).forEach((p) => a.add(p[1]))); check(fam, q, a); continue; }
    m = q.text.match(pats[1]);
    if (m && idx1.has(m[1])) { const a = new Set(); allIdx(1, m[1]).forEach((i) => windowOf(pairs, i, 15).forEach((p) => a.add(p[0]))); check(fam, q, a); }
  }
}
// --- gen3 synonyms/antonyms: adjective vs noun/direction pools ---
const GEN3_NOUNS = new Set(['ليل', 'نهار', 'فوق', 'تحت', 'يمين', 'يسار', 'أمام', 'خلف', 'بداية', 'نهاية', 'حي', 'ميت', 'نور', 'ظلام', 'صدق', 'كذب']);
for (const q of bank) {
  if (!q.id.startsWith('gen3-')) continue;
  if (/مرادف|ضد|Synonyme|Antonyme|synonym|antonym/.test(q.text)) {
    const correct = q.options[q.correct];
    const allowed = new Set(q.options.filter((o) => GEN3_NOUNS.has(o) === GEN3_NOUNS.has(correct)));
    // violation if any option is of the other type
    report['gen3 syn/ant'] = report['gen3 syn/ant'] || { checked: 0, violations: 0 };
    report['gen3 syn/ant'].checked++;
    if (allowed.size < 4) { report['gen3 syn/ant'].violations++; if (!examples['gen3 syn/ant']) examples['gen3 syn/ant'] = `${q.id} «${q.text}» options: ${q.options.join(' / ')}`; }
  }
}
// --- gen5 glossary terms: definitions/terms from same category window ±12 ---
for (const [catId, list] of Object.entries(TERMS)) {
  const termIdx = new Map(list.map((t, i) => [t[0], i]));
  const defIdx = new Map(list.map((t, i) => [t[1], i]));
  for (const q of bank) {
    if (!q.id.startsWith('gen5-') || q.category !== catId) continue;
    let m = q.text.match(/^ما تعريف مصطلح «(.+)» في مجال /);
    if (m && termIdx.has(m[1])) { check('gen5 terms-def', q, new Set(windowOf(list, termIdx.get(m[1]), 12).map((t) => t[1]))); continue; }
    m = q.text.match(/^مصطلح في مجال .+ يعني: (.+), ما هو؟$/) || q.text.match(/^مصطلح في مجال .+ يعني: (.+)، ما هو؟$/);
    if (m && defIdx.has(m[1])) check('gen5 terms-name', q, new Set(windowOf(list, defIdx.get(m[1]), 12).map((t) => t[0])));
  }
}
// --- gen5 body organs: same body system (fallback: all organs if system <4) ---
{
  const byOrgan = new Map(BODY.map((x) => [x[0], x]));
  const byFn = new Map(BODY.map((x) => [x[2], x]));
  for (const q of bank) {
    if (!q.id.startsWith('gen5-')) continue;
    let m = q.text.match(/^عضو في جسم الإنسان وظيفته (.+), ما هو؟$/) || q.text.match(/^عضو في جسم الإنسان وظيفته (.+)، ما هو؟$/);
    if (m && byFn.has(m[1])) {
      const sys = byFn.get(m[1])[1];
      const same = BODY.filter((x) => x[1] === sys);
      check('gen5 body-organ', q, new Set((same.length >= 4 ? same : BODY).map((x) => x[0]))); continue;
    }
    m = q.text.match(/^ما وظيفة (.+) في جسم الإنسان؟$/);
    if (m && byOrgan.has(m[1])) {
      const sys = byOrgan.get(m[1])[1];
      const same = BODY.filter((x) => x[1] === sys);
      check('gen5 body-function', q, new Set((same.length >= 4 ? same : BODY).map((x) => x[2])));
    }
  }
}
// --- gen5 space objects: same type ---
{
  const byFeature = new Map(SPACE_OBJECTS.map((x) => [x[2], x]));
  for (const q of bank) {
    if (!q.id.startsWith('gen5-')) continue;
    const m = q.text.match(/^جرم سماوي يتميز بأنه (.+), ما هو؟$/) || q.text.match(/^جرم سماوي يتميز بأنه (.+)، ما هو؟$/);
    if (m && byFeature.has(m[1])) {
      const type = byFeature.get(m[1])[1];
      check('gen5 space-object', q, new Set(SPACE_OBJECTS.filter((x) => x[1] === type).map((x) => x[0])));
    }
  }
}

let totalViolations = 0;
console.log('BANK', bank.length);
for (const [fam, r] of Object.entries(report)) {
  totalViolations += r.violations;
  console.log(`${fam}: checked ${r.checked}, mismatched-distractor questions ${r.violations}`);
  if (examples[fam]) console.log('  e.g.', examples[fam]);
}
console.log('TOTAL mismatched:', totalViolations);
if (totalViolations) process.exit(1);
console.log('DISTRACTOR AUDIT OK');

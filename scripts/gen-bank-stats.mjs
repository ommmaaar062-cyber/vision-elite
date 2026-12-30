// Generates src/data/bank-stats.json: REAL counts from the actual bank
// (same assembly/dedupe/textual filter as src/data/bank.js buildBank([], [])),
// so the home screen can show the true question/category counts immediately
// before the lazy bank chunk finishes loading. No fake numbers.
// Run after any bank change:  npm run gen:stats
import { readFileSync, writeFileSync } from 'node:fs';
import { generatedQuestions } from '../src/data/generators.js';
import { isTextualQuestion } from '../src/data/textual.js';

// Same curated order as src/data/bank.js
const ORDER = ['islam', 'sciences', 'history', 'geography', 'economics', 'culture', 'sport',
  'technology', 'law', 'arts', 'algeria', 'ai', 'data', 'cyber', 'space', 'health',
  'environment', 'languages'];
const curated = ORDER.flatMap((n) =>
  JSON.parse(readFileSync(new URL(`../src/data/curated/${n}.json`, import.meta.url), 'utf8')));

const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
const seenText = new Set(); const seenId = new Set(); const bank = [];
for (const q of [...curated, ...generatedQuestions()]) {
  if (!q || !q.text || !Array.isArray(q.options) || q.options.length !== 4) continue;
  if (!isTextualQuestion(q)) continue;
  const nt = norm(q.text) + '|' + (q.lang || 'ar');
  if (seenText.has(nt) || seenId.has(q.id)) continue;
  seenText.add(nt); seenId.add(q.id); bank.push(q);
}

const byCat = {}; const byDiff = {}; const byLang = {}; const bySub = {}; let generated = 0;
for (const q of bank) {
  byCat[q.category] = (byCat[q.category] || 0) + 1;
  byDiff[q.difficulty] = (byDiff[q.difficulty] || 0) + 1;
  byLang[q.lang || 'ar'] = (byLang[q.lang || 'ar'] || 0) + 1;
  (bySub[q.category] = bySub[q.category] || {})[q.subcategory] =
    ((bySub[q.category] || {})[q.subcategory] || 0) + 1;
  if (q.generated) generated++;
}
const stats = { total: bank.length, byCat, byLang }; // v1.4.2 slim: entry-only fields (full stats recompute from bank)
writeFileSync(new URL('../src/data/bank-stats.json', import.meta.url), JSON.stringify(stats) + '\n');
console.log('bank-stats.json written:', stats.total, 'questions | byLang', JSON.stringify(byLang));

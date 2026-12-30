// Question bank assembly: curated (hand-authored) + generated (from verified datasets).
import islam from './curated/islam.json';
import sciences from './curated/sciences.json';
import history from './curated/history.json';
import geography from './curated/geography.json';
import economics from './curated/economics.json';
import culture from './curated/culture.json';
import sport from './curated/sport.json';
import technology from './curated/technology.json';
import law from './curated/law.json';
import arts from './curated/arts.json';
import algeria from './curated/algeria.json';
import ai from './curated/ai.json';
import data from './curated/data.json';
import cyber from './curated/cyber.json';
import space from './curated/space.json';
import health from './curated/health.json';
import environment from './curated/environment.json';
import languages from './curated/languages.json';
import { generatedQuestions } from './generators.js';
import { isTextualQuestion } from './textual.js';

export const CURATED = [...islam, ...sciences, ...history, ...geography, ...economics, ...culture, ...sport, ...technology, ...law, ...arts, ...algeria, ...ai, ...data, ...cyber, ...space, ...health, ...environment, ...languages];
const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
export function buildBank(customQuestions = [], unpublished = []) {
  const seenText = new Set(); const seenId = new Set(); const out = [];
  for (const q of [...CURATED, ...generatedQuestions(), ...customQuestions]) {
    if (!q || !q.text || !Array.isArray(q.options) || q.options.length !== 4) continue;
    if (!isTextualQuestion(q)) continue; // v1.3: options are words, never numbers/arithmetic
    if (unpublished.includes(q.id)) continue;
    const nt = norm(q.text) + '|' + (q.lang || 'ar');
    if (seenText.has(nt) || seenId.has(q.id)) continue;
    seenText.add(nt); seenId.add(q.id); out.push(q);
  }
  return out;
}
export function bankStats(bank) {
  const byCat = {}; const byDiff = {}; const byLang = {}; let generated = 0;
  for (const q of bank) {
    byCat[q.category] = (byCat[q.category] || 0) + 1;
    byDiff[q.difficulty] = (byDiff[q.difficulty] || 0) + 1;
    byLang[q.lang || 'ar'] = (byLang[q.lang || 'ar'] || 0) + 1;
    if (q.generated) generated++;
  }
  return { total: bank.length, byCat, byDiff, byLang, generated, curated: bank.length - generated };
}

// v1.3 migration: drop saved review-deck / favorites ids that no longer exist
// in the cleaned bank, keeping all progress/points/stages/streak untouched.
export function pruneUnknownIds(user, bank) {
  if (!user) return user;
  const ids = new Set(bank.map((q) => q.id));
  if (Array.isArray(user.favorites)) user.favorites = user.favorites.filter((id) => ids.has(id));
  if (user.reviewDeck && typeof user.reviewDeck === 'object') {
    for (const id of Object.keys(user.reviewDeck)) if (!ids.has(id)) delete user.reviewDeck[id];
  }
  return user;
}

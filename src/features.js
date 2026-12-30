// VISION ELITE v1.2 — pure logic for new professional features:
// daily streak/goal, Leitner spaced-repetition review deck, lifelines, personalization.
// Kept dependency-free so it can be unit-tested with plain node (scripts/test-features.mjs).

export const LEITNER_INTERVALS = [1, 2, 4, 7, 15]; // days, boxes 1..5
export const REVIEW_CAP = 1000;

export const AVATARS = [
  { id: 'crown', icon: 'crown', color: '#d4af37' }, { id: 'brain', icon: 'brain', color: '#7c4dff' },
  { id: 'rocket', icon: 'rocket', color: '#29b6f6' }, { id: 'flask', icon: 'flask', color: '#26a69a' },
  { id: 'trophy', icon: 'trophy', color: '#ffb300' }, { id: 'star', icon: 'star', color: '#ec407a' },
  { id: 'shield', icon: 'shield', color: '#5c6bc0' }, { id: 'leaf', icon: 'leaf', color: '#66bb6a' },
  { id: 'globe', icon: 'globe', color: '#26c6da' }, { id: 'bulb', icon: 'bulb', color: '#ffa726' },
  { id: 'moon', icon: 'moon', color: '#8d6e63' }, { id: 'target', icon: 'target', color: '#ef5350' },
];
export const ACCENTS = [
  { id: 'gold', color: '#d4af37', color2: '#b8912a' },
  { id: 'emerald', color: '#2ecc71', color2: '#1e9e57' },
  { id: 'purple', color: '#b388ff', color2: '#7c4dff' },
  { id: 'crimson', color: '#ff6b81', color2: '#d63050' },
  { id: 'sky', color: '#4fc3f7', color2: '#0288d1' },
];
export const defaultSettings = () => ({ vibration: true, accent: 'gold', fontSize: 'm', dailyGoal: 20, avatarIcon: 'crown', avatarColor: '#d4af37' });

// Migration: add v1.2 fields to any existing profile without touching progress.
export function ensureUserExtras(u) {
  if (!u.daily || typeof u.daily !== 'object') u.daily = {};
  if (typeof u.bestStreak !== 'number') u.bestStreak = 0;
  if (!u.reviewDeck || typeof u.reviewDeck !== 'object') u.reviewDeck = {};
  if (typeof u.totalTimeSec !== 'number') u.totalTimeSec = 0;
  if (typeof u.flashSeen !== 'number') u.flashSeen = 0;
  u.settings = { ...defaultSettings(), ...(u.settings || {}) };
  return u;
}

// --- Dates (local timezone) ---
export const dayKey = (d = new Date()) => {
  const x = d instanceof Date ? d : new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
export function addDaysKey(key, days) {
  const [y, m, d] = key.split('-').map(Number);
  const x = new Date(y, m - 1, d + days);
  return dayKey(x);
}
export const lastNDays = (n, today = dayKey()) => Array.from({ length: n }, (_, i) => addDaysKey(today, i - (n - 1)));

// Streak = consecutive days with >=1 completed quiz/stage, ending today or yesterday.
export function streakOf(daily, today = dayKey()) {
  let key = daily?.[today]?.quizzes > 0 ? today : addDaysKey(today, -1);
  if (!(daily?.[key]?.quizzes > 0)) return 0;
  let n = 0;
  while (daily?.[key]?.quizzes > 0) { n++; key = addDaysKey(key, -1); }
  return n;
}
// Record activity on a (copied) user object. Returns {streak, goalMet, goalJustMet, streakMilestone}.
export function recordActivity(u, answeredCount, completedQuiz, today = dayKey()) {
  ensureUserExtras(u);
  const day = u.daily[today] || { answered: 0, quizzes: 0 };
  const goal = u.settings.dailyGoal || 20;
  const wasMet = day.answered >= goal;
  day.answered += Math.max(0, answeredCount | 0);
  if (completedQuiz) day.quizzes += 1;
  u.daily[today] = day;
  // prune to last ~120 days
  const keys = Object.keys(u.daily).sort();
  while (keys.length > 120) delete u.daily[keys.shift()];
  const streak = streakOf(u.daily, today);
  const prevBest = u.bestStreak || 0;
  if (streak > u.bestStreak) u.bestStreak = streak;
  const milestone = [3, 7, 14, 30].includes(streak) && streak > prevBest ? streak : 0;
  return { streak, goalMet: day.answered >= goal, goalJustMet: !wasMet && day.answered >= goal, streakMilestone: milestone, todayAnswered: day.answered, goal };
}

// --- Leitner review deck: { [qid]: {box:1..5, due:'YYYY-MM-DD', added:ts, seen, correct} } ---
export function reviewAdd(deck, qid, today = dayKey()) {
  const next = { ...deck };
  if (!next[qid]) {
    next[qid] = { box: 1, due: addDaysKey(today, LEITNER_INTERVALS[0]), added: Date.now(), seen: 0, correct: 0 };
    const ids = Object.keys(next);
    if (ids.length > REVIEW_CAP) { // drop oldest most-mastered first
      ids.sort((a, b) => (next[b].box - next[a].box) || (next[a].added - next[b].added));
      while (Object.keys(next).length > REVIEW_CAP) delete next[ids.shift()];
    }
  }
  return next;
}
export function reviewGrade(deck, qid, correct, today = dayKey()) {
  const next = { ...deck };
  const e = next[qid] || { box: 1, added: Date.now(), seen: 0, correct: 0 };
  const box = correct ? Math.min(5, e.box + 1) : 1;
  next[qid] = { ...e, box, due: addDaysKey(today, LEITNER_INTERVALS[box - 1]), seen: (e.seen || 0) + 1, correct: (e.correct || 0) + (correct ? 1 : 0), last: Date.now() };
  return next;
}
export const dueIds = (deck, today = dayKey()) =>
  Object.entries(deck || {}).filter(([, e]) => e.due <= today)
    .sort((a, b) => (a[1].box - b[1].box) || a[1].due.localeCompare(b[1].due)).map(([id]) => id);
export function masteryPct(deck) {
  const es = Object.values(deck || {});
  if (!es.length) return 0;
  return Math.round((es.reduce((s, e) => s + (e.box - 1) / 4, 0) / es.length) * 100);
}

// --- Lifelines ---
export function fiftyFifty(q, rand = Math.random) {
  const wrong = q.options.map((_, i) => i).filter((i) => i !== q.correct);
  // shuffle wrong indices, remove two of them — never the correct answer
  for (let i = wrong.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [wrong[i], wrong[j]] = [wrong[j], wrong[i]]; }
  return wrong.slice(0, 2).sort((a, b) => a - b);
}
export function hintFor(q, catName) {
  const answer = String(q.options[q.correct] || '');
  let exp = String(q.explanation || '');
  if (answer && exp.includes(answer)) exp = exp.split(answer).join('•••');
  const words = exp.split(/\s+/).filter(Boolean);
  const snippet = words.slice(0, 9).join(' ') + (words.length > 9 ? '…' : '');
  return { category: catName || q.category, subcategory: q.subcategory, source: q.source, snippet };
}
export const LIFELINES = ['fifty', 'hint', 'skip', 'time'];
export const freshLifelines = () => ({ fifty: 1, hint: 1, skip: 1, time: 1 });

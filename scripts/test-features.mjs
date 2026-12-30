// Logic sanity checks for v1.2 features: node scripts/test-features.mjs
import { dayKey, addDaysKey, streakOf, recordActivity, reviewAdd, reviewGrade, dueIds, masteryPct, fiftyFifty, hintFor, ensureUserExtras } from '../src/features.js';
let fail = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fail++; };

// dates
ok(addDaysKey('2026-12-30', 1) === '2026-12-31', 'addDays month');
ok(addDaysKey('2026-12-31', 1) === '2027-01-01', 'addDays year');
ok(addDaysKey('2026-03-01', -1) === '2026-02-28', 'addDays back');
ok(dayKey(new Date(2026, 0, 5)) === '2026-01-05', 'dayKey pads');

// streak
const daily = { '2026-12-28': { answered: 10, quizzes: 1 }, '2026-12-29': { answered: 10, quizzes: 1 }, '2026-12-30': { answered: 5, quizzes: 1 } };
ok(streakOf(daily, '2026-12-30') === 3, 'streak 3 ending today');
ok(streakOf(daily, '2026-12-31') === 3, 'streak alive next morning');
ok(streakOf(daily, '2027-01-01') === 0, 'streak broken after gap');
ok(streakOf({ '2026-12-30': { answered: 50, quizzes: 0 } }, '2026-12-30') === 0, 'answered without quiz != streak day');

// activity + goal + milestone
const u = ensureUserExtras({ daily: { '2026-12-28': { answered: 10, quizzes: 1 }, '2026-12-29': { answered: 10, quizzes: 1 } }, settings: { dailyGoal: 20 } });
let r = recordActivity(u, 10, true, '2026-12-30');
ok(r.streak === 3 && r.streakMilestone === 3 && u.bestStreak === 3, 'milestone 3 + best streak');
ok(!r.goalMet, 'goal not met at 10/20');
r = recordActivity(u, 10, true, '2026-12-30');
ok(r.goalMet && r.goalJustMet && r.todayAnswered === 20, 'goal just met at 20/20');
r = recordActivity(u, 5, false, '2026-12-30');
ok(r.goalMet && !r.goalJustMet, 'goal not re-triggered');

// Leitner
let deck = reviewAdd({}, 'q1', '2026-12-30');
ok(deck.q1.box === 1 && deck.q1.due === '2026-12-31', 'new wrong -> box1 due +1d');
ok(dueIds(deck, '2026-12-30').length === 0 && dueIds(deck, '2026-12-31').length === 1, 'due filtering');
deck = reviewGrade(deck, 'q1', true, '2026-12-31');
ok(deck.q1.box === 2 && deck.q1.due === '2027-01-02', 'correct promotes box2 +2d');
deck = reviewGrade(deck, 'q1', true, '2027-01-02');
ok(deck.q1.box === 3 && deck.q1.due === '2027-01-06', 'box3 +4d');
deck = reviewGrade(deck, 'q1', false, '2027-01-06');
ok(deck.q1.box === 1 && deck.q1.due === '2027-01-07', 'wrong demotes to box1');
for (let i = 0; i < 6; i++) deck = reviewGrade(deck, 'q1', true, '2027-01-07');
ok(deck.q1.box === 5, 'box capped at 5');
ok(masteryPct(deck) === 100 && masteryPct({}) === 0, 'mastery %');
const before = JSON.stringify(deck); reviewAdd(deck, 'q1', '2027-01-08');
ok(JSON.stringify(deck) === before, 'reviewAdd existing is no-op / immutable input');

// 50:50 never removes correct, removes exactly 2 distinct wrong
for (let correct = 0; correct < 4; correct++) for (let t = 0; t < 200; t++) {
  const removed = fiftyFifty({ options: ['a', 'b', 'c', 'd'], correct });
  if (removed.length !== 2 || removed.includes(correct) || new Set(removed).size !== 2) { ok(false, 'fiftyFifty'); process.exit(1); }
}
ok(true, 'fiftyFifty 800 trials: 2 wrong removed, correct kept');

// hint masks answer
const h = hintFor({ options: ['باريس', 'لندن', 'روما', 'برلين'], correct: 0, explanation: 'باريس هي عاصمة فرنسا وأكبر مدنها وتقع على نهر السين في الشمال', source: 'Britannica', subcategory: 'الدول والعواصم', category: 'geography' }, 'الجغرافيا');
ok(!h.snippet.includes('باريس') && h.snippet.includes('•••'), 'hint masks correct answer');
ok(h.source === 'Britannica' && h.subcategory === 'الدول والعواصم', 'hint carries source/subcategory');

// migration preserves progress
const old = { points: 500, currentStage: 12, completedStages: { 1: { best: 10, total: 10 } } };
ensureUserExtras(old);
ok(old.points === 500 && old.currentStage === 12 && old.settings.dailyGoal === 20 && old.reviewDeck, 'migration preserves progress, adds defaults');

console.log(fail ? `\n${fail} FAILURES` : '\nALL FEATURE TESTS OK');
process.exit(fail ? 1 : 0);

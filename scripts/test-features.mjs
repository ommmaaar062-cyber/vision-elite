// Logic sanity checks for v1.2 features: node scripts/test-features.mjs
import { dayKey, addDaysKey, streakOf, recordActivity, reviewAdd, reviewGrade, dueIds, masteryPct, fiftyFifty, hintFor, ensureUserExtras, tasbihTap, tasbihReset, salawatDue, nextSalawatAt, DHIKR_PRESETS, SALAWAT_INTERVALS } from '../src/features.js';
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

// v1.4 tasbih
let tb = ensureUserExtras({ points: 10 }).tasbih;
ok(tb.target === 33 && tb.count === 0 && DHIKR_PRESETS.length === 6, 'tasbih defaults + 6 dhikr presets');
let tr;
for (let i = 0; i < 32; i++) tr = tasbihTap(tb, '2026-12-30'), tb = tr.tasbih;
ok(tb.count === 32 && !tr.completedRound && tb.todayCounts.subhanallah === 32, 'tasbih counts to 32');
tr = tasbihTap(tb, '2026-12-30'); tb = tr.tasbih;
ok(tr.completedRound && tb.count === 0 && tb.rounds === 1 && tb.counts.subhanallah === 33, 'tasbih round completes at target, totals kept');
tr = tasbihTap(tb, '2026-12-31'); tb = tr.tasbih;
ok(tb.todayCounts.subhanallah === 1 && tb.counts.subhanallah === 34, 'tasbih today rolls over, all-time persists');
tb = tasbihReset(tb, 'round'); ok(tb.count === 0 && tb.rounds === 1, 'tasbih reset round keeps rounds');
tb = tasbihReset(tb, 'all'); ok(tb.rounds === 0 && !Object.keys(tb.counts).length, 'tasbih reset all clears totals');
// v1.4 salawat scheduling
const st = { salawatEnabled: true, salawatIntervalMin: 60 };
ok(!salawatDue(st, 0, 10_000_000), 'salawat first run seeds, no instant popup');
ok(!salawatDue(st, 1_000_000, 1_000_000 + 59 * 60000), 'salawat not due before interval');
ok(salawatDue(st, 1_000_000, 1_000_000 + 60 * 60000), 'salawat due at interval');
ok(!salawatDue({ ...st, salawatEnabled: false }, 1_000_000, 9_000_000_000), 'salawat disabled never due');
ok(nextSalawatAt(st, 1_000_000) === 1_000_000 + 3600000, 'next salawat timestamp');
ok(SALAWAT_INTERVALS.join() === '15,30,60,120,180', 'salawat interval choices');
const mig = ensureUserExtras({ points: 777, settings: { dailyGoal: 10 } });
ok(mig.points === 777 && mig.settings.salawatEnabled === true && mig.settings.salawatIntervalMin === 60 && mig.tasbih, 'v1.4 migration preserves progress, adds tasbih/salawat defaults');

// v1.6 Shahinaz riddles logic
{
  const { RIDDLES, BANDS, bandOfLevel, levelRiddles, dailyRiddle, starsFor, bandComplete, freshShahinaz } = await import('../src/data/riddles.js');
  ok(RIDDLES.length === 500 && BANDS.length === 10, 'shahinaz 500 riddles / 10 bands');
  ok(bandOfLevel(1) === 0 && bandOfLevel(10) === 0 && bandOfLevel(11) === 1 && bandOfLevel(100) === 9, 'shahinaz band mapping');
  const lv = levelRiddles(1);
  ok(lv.length === 5 && lv.every((r) => r.options.length === 4 && r.options[r.correct] === r.a), 'shahinaz level = 5 riddles, correct option wired');
  ok(dailyRiddle('2026-12-30').id === dailyRiddle('2026-12-30').id, 'shahinaz daily deterministic');
  ok(starsFor(5) === 3 && starsFor(4) === 2 && starsFor(3) === 1 && starsFor(2) === 0, 'shahinaz stars');
  const p = freshShahinaz(); for (let l = 1; l <= 10; l++) p.levels[l] = { best: 3 };
  ok(bandComplete(p, 0) && !bandComplete(p, 1), 'shahinaz band badge completion');
}
console.log(fail ? `\n${fail} FAILURES` : '\nALL FEATURE TESTS OK');
process.exit(fail ? 1 : 0);

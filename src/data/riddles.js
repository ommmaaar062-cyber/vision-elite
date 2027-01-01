// أحجيات الجدة شهيناز — 500 أحجية في البنك، 100 مرحلة × سؤال واحد (v3.4)، 10 bands.
// Lazy chunk: imported only by the grandma screen, never at entry.
import part1 from './riddles-part1.json' with { type: 'json' };
import part2 from './riddles-part2.json' with { type: 'json' };
import part3 from './riddles-part3.json' with { type: 'json' };
import part4 from './riddles-part4.json' with { type: 'json' };
import part5 from './riddles-part5.json' with { type: 'json' };
import { rng, shuffle } from './rand.js';

export const RIDDLE_TYPES = ['شعبية جزائرية', 'تراثية', 'منطقية', 'كلمات', 'أشياء وحيوانات', 'ملاحظة', 'خارج الصندوق', 'رياضية منطقية'];
export const BANDS = [
  'ألغاز سهلة', 'ألغاز بسيطة', 'ألغاز متوسطة', 'ألغاز ذكاء', 'ألغاز تحتاج إلى التركيز',
  'ألغاز صعبة', 'ألغاز معقدة', 'تحديات المحترفين', 'ألغاز العباقرة', 'تحدي الجدة شهيناز النهائي',
];
export const bandOfLevel = (level) => Math.min(9, Math.floor((level - 1) / 10));
export const PASS_SCORE = 1; // v3.4: سؤال واحد في كل مرحلة، الصح = نجاح
export const RIDDLES_PER_LEVEL = 1;
export const starsFor = (correct) => (correct >= PASS_SCORE ? 3 : 0);

const ALL = [...part1, ...part2, ...part3, ...part4, ...part5].map((r, i) => ({
  ...r, id: 'sh' + (i + 1), level: Math.floor(i / 5) + 1, band: Math.floor(i / 50),
}));
export const RIDDLES = ALL;
export const RIDDLE_COUNT = ALL.length;

// Deterministic option order per riddle+level so replays feel fresh but stable.
export function levelRiddles(level, tierShift = 0) {
  const band = bandOfLevel(level);
  const targetBand = tierShift >= 99 ? 9 : Math.min(9, Math.max(0, band + tierShift));
  const sourceLevel = targetBand * 10 + ((level - 1) % 10) + 1;
  return ALL.filter((r) => r.level === sourceLevel).slice(0, RIDDLES_PER_LEVEL).map((r) => {
    const options = shuffle([r.a, ...r.w], rng(level * 7919 + Number(r.id.slice(2)) * 104729));
    return { ...r, options, correct: options.indexOf(r.a) };
  });
}
export function dailyRiddle(dateKeyStr) {
  let h = 2166136261;
  for (let i = 0; i < dateKeyStr.length; i++) { h ^= dateKeyStr.charCodeAt(i); h = Math.imul(h, 16777619); }
  const r = ALL[(h >>> 0) % ALL.length];
  const options = shuffle([r.a, ...r.w], rng((h >>> 0) ^ 0x9e3779b9));
  return { ...r, options, correct: options.indexOf(r.a) };
}

// ---- progress (own localStorage key; existing progress untouched) ----
export const SHAHINAZ_KEY = 've-shahinaz-v1';
export const freshShahinaz = () => ({
  unlocked: 1, levels: {}, coins: 50, badges: [], totalCorrect: 0, totalAnswered: 0,
  daily: { lastDone: '', streak: 0, bestStreak: 0, lastNotified: '' },
});
export function loadShahinaz() {
  try { return { ...freshShahinaz(), ...JSON.parse(localStorage.getItem(SHAHINAZ_KEY) || '{}') }; }
  catch { return freshShahinaz(); }
}
export function saveShahinaz(s) { try { localStorage.setItem(SHAHINAZ_KEY, JSON.stringify(s)); } catch {} }
export const bandComplete = (s, band) => {
  for (let l = band * 10 + 1; l <= band * 10 + 10; l++) if (!((s.levels[l]?.best || 0) >= PASS_SCORE)) return false;
  return true;
};
// v3.3 سيستام تبديل السؤال: كي يغلط اللاعب، الأحجية تتبدل بوحدة جديدة
// مختلفة من نفس الحزمة، ماشي نفس السؤال يتعاود.
export function replacementRiddle(level, excludeIds = [], seed = Date.now()) {
  const band = bandOfLevel(level || 1);
  const pool = ALL.filter((r) => r.band === band && !excludeIds.includes(r.id));
  const list = pool.length ? pool : ALL.filter((r) => !excludeIds.includes(r.id));
  const r = list[Math.abs(seed) % list.length];
  const options = shuffle([r.a, ...r.w], rng(Math.abs(seed) ^ 0x51ab));
  return { ...r, options, correct: options.indexOf(r.a), swapped: true };
}

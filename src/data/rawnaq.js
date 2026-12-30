// مملكة رونق الديكتاتورية (v1.7) — قانون رونق الحديدي – نظام العقوبات.
// Pure logic (no bank import) so node tests can exercise it directly.
// Progress lives in its OWN localStorage key: a mistake resets ONLY this
// section (stage -> zero, section points -> zero); the main game, Grandma
// Shahinaz and tasbih progress are never touched.
import { rng, shuffle } from './rand.js';

export const RAWNAQ_KEY = 've-rawnaq-v1';
export const RAWNAQ_STAGES = 100;
export const RAWNAQ_QUESTIONS = 20; // exactly 20 per stage, all must be correct
export const RAWNAQ_TITLE = 'الناجي من ديكتاتورية رونق';
export const RAWNAQ_ANGRY = 'ماذا؟! لقد خالفت قوانين مملكتي! عُد إلى نقطة الصفر وابدأ من جديد!';
export const RAWNAQ_SUCCESS = 'أحسنت! لقد نجوت من اختبار مملكتي، لكن تذكّر أن المرحلة القادمة لن تكون سهلة!';
export const RAWNAQ_LAWS = [
  { title: 'القانون الأول: ممنوع الخطأ', lines: [
    'كل مرحلة تحتوي على 20 سؤالاً، وكل سؤال بأربعة خيارات مكتوبة.',
    'يجب الإجابة بشكل صحيح عن جميع الأسئلة العشرين.',
    'عند ارتكاب خطأ واحد فقط، تخسر التحدي فوراً وتُعاد إلى المرحلة صفر.',
    'تُصفَّر نقاط تقدمك الخاصة بقسم رونق، ويجب إعادة التحديات من البداية.',
  ] },
  { title: 'القانون الثاني: لا توجد رحمة', lines: [
    'لا توجد فرصة ثانية، ولا إعادة للسؤال.',
    'لا توجد مساعدات أو تلميحات أثناء التحدي، ولا يمكن تجاوز الأسئلة.',
    'لا تُفتح المرحلة التالية إلا بعد إكمال الحالية دون أي خطأ.',
  ] },
  { title: 'القانون الثالث: شخصية رونق', lines: [
    'عند الإجابة الخاطئة تظهر رونق غاضبة وتعيدك إلى نقطة الصفر.',
    'وعند النجاح تعترف بنجاتك… وتحذّرك أن المرحلة القادمة لن تكون سهلة.',
  ] },
  { title: 'القانون الرابع: التحدي النهائي', lines: [
    '100 مرحلة متتالية تزداد صعوبتها تدريجياً، تُكملها دون أي خطأ.',
    'عند إكمال المرحلة 100 تحصل على لقب: الناجي من ديكتاتورية رونق.',
  ] },
];

// stage = consecutive perfect stages completed in the current run (0 = نقطة
// الصفر). The only playable stage is stage + 1. bestStage/title are records
// that survive a punishment reset; points do not.
export const freshRawnaq = () => ({
  stage: 0, points: 0, bestStage: 0, attempts: 0, mistakes: 0,
  title: false, titleAt: 0, lastPunishedAt: 0,
});
export function loadRawnaq() {
  try { return { ...freshRawnaq(), ...JSON.parse(localStorage.getItem(RAWNAQ_KEY) || '{}') }; }
  catch { return freshRawnaq(); }
}
export function saveRawnaq(s) { try { localStorage.setItem(RAWNAQ_KEY, JSON.stringify(s)); } catch {} }

export const rawnaqNextStage = (p) => Math.min(RAWNAQ_STAGES, (p.stage || 0) + 1);
export const rawnaqPointsForStage = (stage) => 100 + stage * 5;

// One mistake = immediate loss: back to stage zero, section points zeroed.
export function applyRawnaqMistake(p) {
  return { ...p, stage: 0, points: 0, mistakes: (p.mistakes || 0) + 1, lastPunishedAt: Date.now() };
}
// Perfect stage: only the exact next stage counts (no skipping/replaying).
export function applyRawnaqPerfectStage(p, stage) {
  if (stage !== (p.stage || 0) + 1 || stage > RAWNAQ_STAGES) return p;
  const earned = rawnaqPointsForStage(stage);
  return {
    ...p, stage, points: (p.points || 0) + earned,
    bestStage: Math.max(p.bestStage || 0, stage),
    title: p.title || stage === RAWNAQ_STAGES,
    titleAt: p.titleAt || (stage === RAWNAQ_STAGES ? Date.now() : 0),
    earned,
  };
}

const hashStr = (s) => { let h = 2166136261; const str = String(s); for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// Deterministic stable set per stage from the main bank: pool sorted by
// difficulty (then a stable id hash so categories mix), stage s slices its
// 20 questions at its percentile — stage 1 easiest, stage 100 hardest,
// difficulty never decreases across stages, no repeats within a stage.
export function rawnaqStageQuestions(bank, stage, lang = 'ar') {
  const all = (bank || []).filter((q) => q && Array.isArray(q.options) && q.options.length === 4);
  let pool = all.filter((q) => (q.lang || 'ar') === lang);
  if (pool.length < RAWNAQ_QUESTIONS) pool = all.filter((q) => (q.lang || 'ar') === 'ar');
  if (pool.length < RAWNAQ_QUESTIONS) pool = all;
  if (pool.length < RAWNAQ_QUESTIONS) return [];
  const sorted = [...pool].sort((a, b) =>
    ((a.difficulty || 5) - (b.difficulty || 5)) || (hashStr(a.id) - hashStr(b.id)));
  const s = Math.max(1, Math.min(RAWNAQ_STAGES, stage));
  const start = Math.floor(((s - 1) / (RAWNAQ_STAGES - 1)) * (sorted.length - RAWNAQ_QUESTIONS));
  return sorted.slice(start, start + RAWNAQ_QUESTIONS).map((q) => {
    const options = shuffle([...q.options], rng(hashStr(q.id) ^ (s * 2654435761)));
    return { ...q, options, correct: options.indexOf(q.options[q.correct]) };
  });
}

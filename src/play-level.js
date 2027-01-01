// v3.1 مستوى اللعب: سهل/متوسط/صعب/أسطوري — محفوظ، ويؤثر في صعوبة
// أسئلة الممالك المفتوحة (إزاحة طبقة الصعوبة)، دون تغيير قانون رونق.
export const PLAY_LEVELS = [
  { id: 'easy', name: 'سهل', desc: 'أسئلة أخف داخل كل مملكة مفتوحة', shift: -1, diffRange: [1, 3] },
  { id: 'medium', name: 'متوسط', desc: 'الصعوبة الأصلية لكل مملكة', shift: 0, diffRange: [2, 6] },
  { id: 'hard', name: 'صعب', desc: 'أسئلة أصعب بطبقة داخل كل مملكة', shift: 1, diffRange: [5, 8] },
  { id: 'legendary', name: 'أسطوري', desc: 'أصعب طبقة أسئلة في كل مملكة', shift: 99, diffRange: [8, 10] },
];
export const PLAY_LEVEL_KEY = 've-play-level-v1';
export function loadPlayLevel(storage = localStorage) {
  try {
    const id = storage.getItem(PLAY_LEVEL_KEY);
    return PLAY_LEVELS.find((l) => l.id === id) || PLAY_LEVELS[1];
  } catch { return PLAY_LEVELS[1]; }
}
export function savePlayLevel(id, storage = localStorage) {
  const level = PLAY_LEVELS.find((l) => l.id === id) || PLAY_LEVELS[1];
  try { storage.setItem(PLAY_LEVEL_KEY, level.id); } catch {}
  return level;
}
// tier 1..max shifted by play level; legendary = max tier.
export function shiftedTier(baseTier, maxTier, level = loadPlayLevel()) {
  if (level.shift >= 99) return maxTier;
  return Math.min(maxTier, Math.max(1, baseTier + level.shift));
}

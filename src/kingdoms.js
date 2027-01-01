// v3.0 خريطة الممالك — كل شخصية مملكة، الصعوبة تصعد مملكة بعد مملكة،
// ولا تنتقل للمملكة الموالية قبل إكمال مراحل المملكة الحالية كلها.
// إكمال مملكة = اجتياز كل مراحلها (شخصيات 50×5 بحد 3/5، شهيناز (الأولى) 100×5
// بحد 3/5، رونق 100×20 دون خطأ = اللقب). التقدم القديم محفوظ: أي مملكة
// لعبت فيها قبل v3 تبقى مفتوحة للأبد (ve-kingdoms-v1)، حتى لو عادت رونق
// بك إلى الصفر بقانونها الحديدي.
export const KINGDOMS = [
  { id: 'shahinaz', view: 'shahinaz', name: 'الجدة شهيناز', kingdom: 'مملكة أحجيات الجدة شهيناز', field: 'أحجيات شعبية ومنطقية — 500 أحجية', difficulty: 'سهل — البداية', level: 1, total: 100, color: '#d97706', color2: '#92400e', icon: 'grandma', rule: '100 مرحلة × 5 أحجيات — اجتزها كلها لفتح المملكة الموالية' },
  { id: 'banafsaj', view: 'banafsaj', name: 'بنفسج', kingdom: 'مملكة بنفسج والتراث', field: 'الآثار والتراث الجزائري والعالمي', difficulty: 'سهل إلى متوسط', level: 2, total: 50, color: '#8e44ad', color2: '#5b2a86', icon: 'scroll', rule: '50 مرحلة × 5 أسئلة مكتوبة — اجتزها كلها لفتح المملكة الموالية' },
  { id: 'ilyas', view: 'ilyas', name: 'إلياس', kingdom: 'مملكة إلياس والرياضة', field: 'كرة القدم والرياضة العالمية والجزائرية', difficulty: 'متوسط خفيف', level: 3, total: 50, color: '#1e9e57', color2: '#0f5c33', icon: 'trophy', rule: '50 مرحلة × 5 أسئلة مكتوبة — اجتزها كلها لفتح المملكة الموالية' },
  { id: 'shaheen', view: 'shaheen', name: 'محمد شاهين', kingdom: 'مملكة محمد شاهين والقصص الدينية', field: 'قصص دينية والقرآن الكريم وأسئلة في الدين', difficulty: 'متوسط', level: 4, total: 50, color: '#0f9d6c', color2: '#065f46', icon: 'book', rule: '50 مرحلة × 5 أسئلة مكتوبة — اجتزها كلها لفتح المملكة الموالية' },
  { id: 'saleh', view: 'saleh', name: 'صالح', kingdom: 'مملكة صالح والتقنيات', field: 'التقنيات والاختراعات والذكاء الاصطناعي', difficulty: 'متوسط إلى صعب', level: 5, total: 50, color: '#0e9594', color2: '#0a5c63', icon: 'chip', rule: '50 مرحلة × 5 أسئلة مكتوبة — اجتزها كلها لفتح المملكة الموالية' },
  { id: 'omar', view: 'omar', name: 'عمر', kingdom: 'مملكة عمر والتسويق والاقتصاد', field: 'التسويق والاقتصاد والأعمال', difficulty: 'صعب', level: 6, total: 50, color: '#c9a227', color2: '#7a5c0e', icon: 'chart', rule: '50 مرحلة × 5 أسئلة مكتوبة — اجتزها كلها لفتح المملكة الموالية' },
  { id: 'rawnaq', view: 'rawnaq', name: 'رونق', kingdom: 'مملكة رونق الديكتاتورية', field: 'قانون رونق الحديدي — لا مكان للخطأ', difficulty: 'أسطوري ديكتاتوري', level: 7, total: 100, color: '#dc2626', color2: '#450a0a', icon: 'crown', rule: '100 مرحلة × 20 سؤالاً، كلها صحيحة — خطأ واحد يعيدك إلى نقطة الصفر' },
];
export const KINGDOM_IDS = KINGDOMS.map((k) => k.id);
export const KINGDOMS_KEY = 've-kingdoms-v1';

const passedCount = (prog, total) => {
  let n = 0; const levels = prog?.levels || {};
  for (let l = 1; l <= total; l++) if ((levels[l]?.best || 0) >= 3) n++;
  return n;
};
// progress: {banafsaj:{unlocked,levels,title},...,shahinaz:{...},rawnaq:{stage,bestStage,title}}
export function kingdomState(progress = {}, savedUnlocked = []) {
  const saved = new Set(savedUnlocked);
  const rows = KINGDOMS.map((k) => {
    const p = progress[k.id] || {};
    const done = k.id === 'rawnaq' ? Math.min(p.stage || 0, 100) : passedCount(p, k.total);
    const complete = k.id === 'rawnaq' ? !!(p.title || (p.stage || 0) >= 100) : done >= k.total;
    const hasProgress = complete || done > 0 || (p.unlocked || 1) > 1 || (p.bestStage || 0) > 0 || !!p.title;
    return { ...k, done, complete, hasProgress, pct: Math.round((done / k.total) * 100) };
  });
  rows.forEach((r, i) => {
    r.unlocked = i === 0 || rows[i - 1].complete || r.hasProgress || saved.has(r.id);
    r.current = r.unlocked && !r.complete && rows.slice(0, i).every((x) => x.complete || !x.unlocked || x.hasProgress === false) && i === rows.findIndex((x) => x.unlocked && !x.complete);
  });
  // current = first unlocked incomplete kingdom on the path
  const cur = rows.findIndex((r) => r.unlocked && !r.complete);
  rows.forEach((r, i) => { r.current = i === cur; });
  return rows;
}
export function readKingdomProgress(storage = localStorage) {
  const read = (key) => { try { return JSON.parse(storage.getItem(key) || '{}'); } catch { return {}; } };
  const progress = {};
  for (const id of ['banafsaj', 'saleh', 'ilyas', 'omar', 'shaheen']) progress[id] = read('ve-char-' + id + '-v1');
  progress.shahinaz = read('ve-shahinaz-v1');
  progress.rawnaq = read('ve-rawnaq-v1');
  const saved = read(KINGDOMS_KEY);
  return { progress, savedUnlocked: Array.isArray(saved.unlocked) ? saved.unlocked : [] };
}
// Compute + persist ever-unlocked kingdoms (grandfathering + permanent unlock).
export function loadKingdoms(storage = localStorage) {
  const { progress, savedUnlocked } = readKingdomProgress(storage);
  const rows = kingdomState(progress, savedUnlocked);
  const ever = [...new Set([...savedUnlocked, ...rows.filter((r) => r.unlocked).map((r) => r.id)])];
  try { storage.setItem(KINGDOMS_KEY, JSON.stringify({ unlocked: ever, v: 3 })); } catch {}
  return rows;
}
export const kingdomLocked = (rows, view) => {
  const r = rows.find((x) => x.view === view);
  return r ? !r.unlocked : false;
};

// v3.2 خريطة الصعود: من الأسفل (شهيناز) إلى الأعلى (رونق).
// كل مرحلة يربحها اللاعب = خطوة واحدة في الصعود نحو المملكة التالية.
export const ASCENT_KEY = 've-ascent-v1';
export function ascentPosition(rows) {
  const totalSteps = rows.reduce((s, r) => s + r.total, 0);
  const stepsDone = rows.reduce((s, r) => s + Math.min(r.done, r.total), 0);
  const curIdx = rows.findIndex((r) => r.current);
  const idx = curIdx >= 0 ? curIdx : rows.length - 1;
  const cur = rows[idx];
  // fraction 0 (bottom) .. 1 (top): kingdom segment + progress inside it
  const fraction = Math.min(1, (idx + (cur ? Math.min(cur.done, cur.total) / cur.total : 1)) / rows.length);
  const next = rows[idx + 1] || null;
  return { stepsDone, totalSteps, fraction, index: idx, current: cur, next,
    stepsToNext: cur && !cur.complete ? cur.total - cur.done : 0 };
}
// 10 visible step stones per kingdom segment, filled by stage progress.
export function segmentSteps(row, count = 10) {
  const filled = Math.round((Math.min(row.done, row.total) / row.total) * count);
  return Array.from({ length: count }, (_, i) => i < filled);
}

// v3.3 خريطة داخلية لكل مملكة حسب شخصيتها: عقد مراحل على طريق متعرج
// يصعد داخل المملكة (بيوت قرية شهيناز، آثار بنفسج، ملعب إلياس، مسجد
// ومكتبة محمد شاهين، مدينة صالح التقنية، سوق عمر، قلعة رونق السوداء)،
// والأفاتار يمشي عقدة بعقدة كل ما يربح مرحلة. الخلفية الواقعية لكل
// مملكة هي منطقتها من صورة الصعود، تتحمل كسولة عند دخول المملكة.
export const INNER_KEY = 've-inner-map-v1';
export const INNER_THEMES = {
  shahinaz: { place: 'قرية الجدة شهيناز', gate: 'باب القرية', summit: 'بيت الجدة شهيناز', landmarks: [['home', 'بيوت القرية'], ['flame', 'فرن الحطب'], ['leaf', 'بستان الزيتون'], ['heart', 'ساحة الحكايات']] },
  banafsaj: { place: 'آثار بنفسج', gate: 'بوابة الآثار', summit: 'معبد التراث', landmarks: [['scroll', 'نقوش قديمة'], ['layers', 'أعمدة أثرية'], ['globe', 'خريطة التراث'], ['medal', 'كنز بنفسج']] },
  ilyas: { place: 'ملعب إلياس', gate: 'بوابة الملعب', summit: 'كأس الأبطال', landmarks: [['flag', 'مدرجات الجمهور'], ['target', 'نقطة الجزاء'], ['trophy', 'منصة التتويج'], ['flame', 'شعلة البطولة']] },
  shaheen: { place: 'مسجد ومكتبة محمد شاهين', gate: 'باب المكتبة', summit: 'قبة النور', landmarks: [['crescent', 'المئذنة'], ['book', 'رفوف الكتب'], ['bulb', 'مجلس العلم'], ['heart', 'حديقة السلام']] },
  saleh: { place: 'مدينة صالح التقنية', gate: 'بوابة المدينة الذكية', summit: 'برج الذكاء الاصطناعي', landmarks: [['chip', 'مختبر الرقائق'], ['rocket', 'منصة الإطلاق'], ['database', 'مركز البيانات'], ['pulse', 'شبكة الطاقة']] },
  omar: { place: 'سوق عمر', gate: 'باب السوق', summit: 'برج التجارة الذهبي', landmarks: [['chart', 'بورصة السوق'], ['users', 'ساحة الزبائن'], ['target', 'محلات العلامات'], ['medal', 'خزنة الأرباح']] },
  rawnaq: { place: 'قلعة رونق السوداء', gate: 'بوابة نقطة الصفر', summit: 'عرش رونق الديكتاتورية', landmarks: [['shield', 'أسوار الخوف'], ['scale', 'محكمة القانون الحديدي'], ['lock', 'زنزانة الخطأ'], ['crown', 'قاعة العرش']] },
};
// serpentine node position: 5 nodes per row, climbing bottom -> top.
export function innerNodePos(level, total) {
  const perRow = 5;
  const rows = Math.ceil(total / perRow);
  const row = Math.floor((level - 1) / perRow);
  const colInRow = (level - 1) % perRow;
  const col = row % 2 ? perRow - 1 - colInRow : colInRow;
  return {
    row, rows,
    left: 12 + col * 19,
    top: rows <= 1 ? 50 : 96 - (row / (rows - 1)) * 92,
  };
}
export function innerBandOf(level) { return Math.floor((level - 1) / 10); }

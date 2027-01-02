// v4.0.0 خريطة الممالك — كل شخصية مملكة، وكل مرحلة فيها سؤال واحد فقط:
// إجابة صحيحة = مرحلة مكتملة وخطوة صعود. الترتيب: شهيناز، بنفسج،
// إلياس، محمد شاهين (لا تفتح إلا بعد إكمال إلياس كلها)، باندا، صالح،
// خولة، يقين، عمر، رونق الأسطورية أخيراً. داخل كل مملكة بيوت المراحل.
// لا تنتقل للمملكة الموالية قبل إكمال مراحل الحالية كلها، والتقدم
// القديم محفوظ (من لعب مملكة قبلاً تبقى مفتوحة له).
export const KINGDOMS = [
  { id: 'shahinaz', view: 'shahinaz', name: 'الجدة شهيناز', kingdom: 'مملكة أحجيات الجدة شهيناز', field: 'أحجيات شعبية ومنطقية — 500 أحجية', difficulty: 'سهل — البداية', level: 1, total: 100, color: '#d97706', color2: '#92400e', icon: 'grandma', rule: '100 مرحلة × سؤال واحد — جاوب صح على سؤال كل مرحلة لفتح المملكة الموالية' },
  { id: 'banafsaj', view: 'banafsaj', name: 'بنفسج', kingdom: 'مملكة بنفسج والتراث', field: 'الآثار والتراث الجزائري والعالمي', difficulty: 'سهل إلى متوسط', level: 2, total: 50, color: '#8e44ad', color2: '#5b2a86', icon: 'scroll', rule: '50 مرحلة × سؤال واحد مكتوب — جاوب صح على سؤال كل مرحلة لفتح المملكة الموالية' },
  { id: 'ilyas', view: 'ilyas', name: 'إلياس', kingdom: 'مملكة إلياس والرياضة', field: 'كرة القدم والرياضة العالمية والجزائرية', difficulty: 'متوسط خفيف', level: 3, total: 50, color: '#1e9e57', color2: '#0f5c33', icon: 'trophy', rule: '50 مرحلة × سؤال واحد مكتوب — جاوب صح على سؤال كل مرحلة لفتح المملكة الموالية' },
  { id: 'shaheen', view: 'shaheen', name: 'محمد شاهين', kingdom: 'مملكة محمد شاهين والقصص الدينية', field: 'قصص الأنبياء والقرآن الكريم والسيرة النبوية', difficulty: 'متوسط', level: 4, total: 50, color: '#0f9d6c', color2: '#065f46', icon: 'crescent', rule: '50 مرحلة × سؤال واحد ديني وقرآني — لا تفتح إلا بعد إكمال مملكة إلياس كلها، وبعدها تفتح مملكة باندا' },
  { id: 'panda', view: 'panda', name: 'باندا', kingdom: 'مملكة باندا والتاريخ الإسلامي والجغرافيا', field: 'التاريخ الإسلامي والجغرافيا ومدن الحضارة', difficulty: 'متوسط', level: 5, total: 50, color: '#16a34a', color2: '#14532d', icon: 'globe', rule: '50 مرحلة × سؤال واحد مكتوب في التاريخ الإسلامي والجغرافيا — جاوب صح على سؤال كل مرحلة لفتح المملكة الموالية' },
  { id: 'saleh', view: 'saleh', name: 'صالح', kingdom: 'مملكة صالح والتقنيات', field: 'التقنيات والاختراعات والذكاء الاصطناعي', difficulty: 'متوسط إلى صعب', level: 6, total: 50, color: '#0e9594', color2: '#0a5c63', icon: 'chip', rule: '50 مرحلة × سؤال واحد مكتوب — جاوب صح على سؤال كل مرحلة لفتح المملكة الموالية' },
  { id: 'khawla', view: 'khawla', name: 'خولة', kingdom: 'مملكة خولة والمحاسبة والاقتصاد الإسلامي', field: 'المحاسبة والاقتصاد الإسلامي والتمويل الحلال', difficulty: 'صعب خفيف', level: 7, total: 50, color: '#b45309', color2: '#78350f', icon: 'scale', rule: '50 مرحلة × سؤال واحد مكتوب في المحاسبة والاقتصاد الإسلامي — جاوب صح على سؤال كل مرحلة لفتح المملكة الموالية' },
  { id: 'yaqin', view: 'yaqin', name: 'يقين', kingdom: 'مملكة يقين والطب', field: 'الطب وجسم الإنسان والصحة والوقاية', difficulty: 'صعب', level: 8, total: 50, color: '#0284c7', color2: '#0c4a6e', icon: 'pulse', rule: '50 مرحلة × سؤال واحد مكتوب في الطب والصحة — جاوب صح على سؤال كل مرحلة لفتح المملكة الموالية' },
  { id: 'omar', view: 'omar', name: 'عمر', kingdom: 'مملكة عمر والتسويق والاقتصاد', field: 'التسويق والاقتصاد والأعمال', difficulty: 'صعب جداً', level: 9, total: 50, color: '#c9a227', color2: '#7a5c0e', icon: 'chart', rule: '50 مرحلة × سؤال واحد مكتوب — جاوب صح على سؤال كل مرحلة لفتح المملكة الموالية' },
  { id: 'rawnaq', view: 'rawnaq', name: 'رونق', kingdom: 'مملكة رونق الديكتاتورية', field: 'قانون رونق الحديدي — لا مكان للخطأ', difficulty: 'أسطوري ديكتاتوري', level: 10, total: 100, color: '#dc2626', color2: '#450a0a', icon: 'crown', rule: '100 مرحلة × سؤال واحد أسطوري — خطأ واحد يعيدك إلى نقطة الصفر' },
];
export const KINGDOM_IDS = KINGDOMS.map((k) => k.id);
export const KINGDOMS_KEY = 've-kingdoms-v1';

const passedCount = (prog, total) => {
  let n = 0; const levels = prog?.levels || {};
  for (let l = 1; l <= total; l++) if ((levels[l]?.best || 0) >= 1) n++; // v3.4: سؤال واحد، الصح = مرحلة مكتملة (القديم best>=1 يحتسب)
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
    // الفتح متسلسل: المملكة لا تفتح إلا بعد إكمال السابقة كلها
    // (محمد شاهين بعد إلياس، وباندا بعده)، مع حفظ التقدم
    // القديم: من لعب فيها قبلاً أو فتحها تبقى مفتوحة له.
    const prev = i > 0 ? rows[i - 1] : null;
    r.unlocked = !prev || prev.complete || r.hasProgress || saved.has(r.id);
  });
  // current = first unlocked incomplete kingdom on the path
  const cur = rows.findIndex((r) => r.unlocked && !r.complete);
  rows.forEach((r, i) => { r.current = i === cur; });
  return rows;
}
export function readKingdomProgress(storage = localStorage) {
  const read = (key) => { try { return JSON.parse(storage.getItem(key) || '{}'); } catch { return {}; } };
  const progress = {};
  for (const id of ['banafsaj', 'ilyas', 'shaheen', 'panda', 'saleh', 'khawla', 'yaqin', 'omar']) progress[id] = read('ve-char-' + id + '-v1');
  progress.shahinaz = read('ve-shahinaz-v1');
  progress.rawnaq = read('ve-rawnaq-v1');
  const saved = read(KINGDOMS_KEY);
  return { progress, savedUnlocked: Array.isArray(saved.unlocked) ? saved.unlocked : [] };
}
// Compute + persist ever-unlocked kingdoms (grandfathering + permanent unlock).
export function loadKingdoms(storage = localStorage) {
  const { progress, savedUnlocked } = readKingdomProgress(storage);
  const rows = kingdomState(progress, savedUnlocked);
  const ever = [...new Set([...savedUnlocked, ...rows.filter((r) => r.unlocked).map((r) => r.id)])].filter((id) => KINGDOM_IDS.includes(id));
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
  const totalSteps = rows.reduce((s, r) => s + r.total, 0); // 600: 100+50×8+100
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

// v3.4 خريطة داخلية واقعية لكل مملكة حسب طبيعة شخصيتها: قرية شهيناز،
// آثار بنفسج، ملعب إلياس، مدينة صالح التقنية، سوق عمر، قلعة رونق.
// عقدة لكل مرحلة (سؤال واحد)، والأفاتار يمشي عقدة بعقدة كل ما يربح.
// bgIndex يثبّت منطقة كل مملكة في صورة الصعود (محمد شاهين = 3).
export const INNER_KEY = 've-inner-map-v1';
export const INNER_THEMES = {
  shahinaz: { house: 'بيت قرية', place: 'قرية الجدة شهيناز', gate: 'باب القرية', summit: 'بيت الجدة شهيناز', terrain: 'village', bgIndex: 0,
    scenery: 'بيوت حجرية دافئة وبستان زيتون وفرن حطب وساحة حكايات تحت شجرة كبيرة',
    landmarks: [['home', 'بيوت القرية'], ['flame', 'فرن الحطب'], ['leaf', 'بستان الزيتون'], ['heart', 'ساحة الحكايات'], ['sun', 'بئر القرية'], ['star', 'شجرة الجدة']] },
  banafsaj: { house: 'بيت تراث', place: 'آثار بنفسج', gate: 'بوابة الآثار', summit: 'معبد التراث', terrain: 'ruins', bgIndex: 1,
    scenery: 'أعمدة أثرية بنفسجية ونقوش قديمة ودرج حجري يصعد نحو معبد التراث',
    landmarks: [['scroll', 'نقوش قديمة'], ['layers', 'أعمدة أثرية'], ['globe', 'خريطة التراث'], ['medal', 'كنز بنفسج'], ['flag', 'قصبة قديمة'], ['search', 'موقع التنقيب']] },
  ilyas: { house: 'بيت ملعب', place: 'ملعب إلياس', gate: 'بوابة الملعب', summit: 'كأس الأبطال', terrain: 'stadium', bgIndex: 2,
    scenery: 'عشب أخضر مخطط ومدرجات جمهور وأضواء ملعب ومنصة تتويج في الأعلى',
    landmarks: [['flag', 'مدرجات الجمهور'], ['target', 'نقطة الجزاء'], ['trophy', 'منصة التتويج'], ['flame', 'شعلة البطولة'], ['play', 'نفق اللاعبين'], ['medal', 'غرفة الكؤوس']] },
  shaheen: { house: 'بيت نور', place: 'مسجد ومكتبة محمد شاهين', gate: 'باب المسجد', summit: 'قبة النور', terrain: 'mosque', bgIndex: 3,
    scenery: 'قبة ومئذنة ومكتبة قصص الأنبياء وساحة هادئة تصعد نحو قبة النور',
    landmarks: [['crescent', 'قبة النور'], ['book', 'مكتبة القصص'], ['scroll', 'قصص الأنبياء'], ['heart', 'ساحة السلام'], ['star', 'مئذنة الهدى'], ['home', 'بيت الحكمة']] },
  panda: { house: 'بيت بامبو', place: 'غابة باندا ومدن الحضارة', gate: 'بوابة البامبو', summit: 'برج الخرائط', terrain: 'bamboo', bgIndex: 3,
    scenery: 'بيوت بامبو بين الخضرة وخرائط قديمة وقباب مدن الحضارة الإسلامية وأنهار وجبال',
    landmarks: [['leaf', 'غابة البامبو'], ['globe', 'خريطة العالم'], ['scroll', 'مخطوطات التاريخ'], ['crescent', 'مدن الحضارة'], ['map', 'طريق القوافل'], ['sun', 'واحة النخيل']] },
  saleh: { house: 'بيت تقني', place: 'مدينة صالح التقنية', gate: 'بوابة المدينة الذكية', summit: 'برج الذكاء الاصطناعي', terrain: 'tech', bgIndex: 4,
    scenery: 'أبراج زجاجية مضيئة وشبكة طاقة ومختبرات رقائق ومنصة إطلاق صواريخ',
    landmarks: [['chip', 'مختبر الرقائق'], ['rocket', 'منصة الإطلاق'], ['database', 'مركز البيانات'], ['pulse', 'شبكة الطاقة'], ['brain', 'مختبر الذكاء الاصطناعي'], ['globe', 'محطة الاتصالات']] },
  khawla: { house: 'بيت دفتر', place: 'حي خولة المالي الإسلامي', gate: 'بوابة الدفاتر', summit: 'برج الميزانية', terrain: 'ledger', bgIndex: 5,
    scenery: 'بيوت دفاتر ذهبية وميزان عدالة ومصرف إسلامي وسوق حلال يصعد نحو برج الميزانية',
    landmarks: [['scale', 'ميزان العدالة'], ['book', 'دفتر الأستاذ'], ['chart', 'قاعة الميزانية'], ['shield', 'خزنة الأمانة'], ['users', 'سوق المشاركة'], ['medal', 'بيت الزكاة']] },
  yaqin: { house: 'بيت شفاء', place: 'مدينة يقين الطبية', gate: 'بوابة الشفاء', summit: 'برج يقين الطبي', terrain: 'clinic', bgIndex: 4,
    scenery: 'بيوت شفاء بيضاء وزرقاء وحديقة أعشاب ومختبر ومكتبة طبية تصعد نحو البرج الطبي',
    landmarks: [['pulse', 'قاعة القلب'], ['flask', 'المختبر'], ['leaf', 'حديقة الأعشاب'], ['book', 'المكتبة الطبية'], ['heart', 'بيت الرعاية'], ['brain', 'مركز الأعصاب']] },
  omar: { house: 'بيت سوق', place: 'سوق عمر', gate: 'باب السوق', summit: 'برج التجارة الذهبي', terrain: 'market', bgIndex: 5,
    scenery: 'أكشاك سوق ذهبية ومظلات ملونة وساحة زبائن وبورصة تصعد نحو برج التجارة',
    landmarks: [['chart', 'بورصة السوق'], ['users', 'ساحة الزبائن'], ['target', 'محلات العلامات'], ['medal', 'خزنة الأرباح'], ['layers', 'مخازن البضائع'], ['flag', 'سوق الجملة']] },
  rawnaq: { house: 'بيت قلعة', place: 'قلعة رونق السوداء', gate: 'بوابة نقطة الصفر', summit: 'عرش رونق الديكتاتورية', terrain: 'castle', bgIndex: 6,
    scenery: 'أسوار سوداء وأبراج مراقبة حمراء وممرات مظلمة تصعد نحو عرش رونق',
    landmarks: [['shield', 'أسوار الخوف'], ['scale', 'محكمة القانون الحديدي'], ['lock', 'زنزانة الخطأ'], ['crown', 'قاعة العرش'], ['flame', 'مشاعل القلعة'], ['target', 'برج المراقبة']] },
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

// شخصيات VISION ELITE: 50 مرحلة × سؤال واحد مكتوب، الصح = نجاح.
// v4.0.0: باندا (تاريخ إسلامي وجغرافيا)، خولة (محاسبة واقتصاد إسلامي)،
// يقين (طب). محمد شاهين يفتح بعد إلياس، والتقدم القديم محفوظ.
// Question pools live in char-<id>.json and are lazy-loaded per section
// (dynamic import in characters.jsx) so entry stays fast/direct.
import { rng, shuffle } from './rand.js';

export const seedFromStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

export const CHAR_LEVELS = 50;
export const CHAR_PER_LEVEL = 1; // v3.4: سؤال واحد في كل مرحلة
export const CHAR_PASS = 1;
export const charStarsFor = (correct) => (correct >= CHAR_PASS ? 3 : 0);
export const charBandOfLevel = (level) => Math.min(4, Math.floor((level - 1) / 10)); // 5 bands × 10

export const CHARACTERS = {
  banafsaj: {
    id: 'banafsaj', name: 'بنفسج', title: 'بنفسج والتراث', field: 'الآثار والتراث الجزائري والعالمي',
    color: '#8e44ad', color2: '#5b2a86', view: 'banafsaj',
    bands: ['خطوات في القصبة', 'كنوز الجزائر', 'حضارات عظيمة', 'أسرار الآثار', 'حارسة التراث'],
    greetings: [
      'أهلاً بيك! أنا بنفسج، نعشق الآثار والتراث، نرافقك في رحلة من القصبة حتى عجائب العالم!',
      'يا مرحبا بالمستكشف! عندي ليك كنوز من تراث الجزائر والعالم، واجد تبدا الرحلة؟',
      'سلام! كل حجر قديم عندو حكاية، وأنا نحكيلك الحكايات ونسقسيك عليها.',
    ],
    praise: ['أحسنت يا مستكشف التراث!', 'برافو! عينك عين مؤرخ حقيقي!', 'ما شاء الله، تعرف كنوز بلادك!', 'صحيت! هذي إجابة تليق بحارس التراث.'],
    encourage: 'قريب! فكّر في الحكاية مرة أخرى، مازال عندك فرصة.',
    reveal: 'ما عليش، شوف الجواب وتعلّم الحكاية، الجاية تجيبها!',
    dailyLabel: 'سؤال التراث اليومي', badgeTitle: 'حارس التراث مع بنفسج',
    intro: 'خمسون مستوى في آثار وتراث الجزائر والعالم: مدن قديمة، حرف تقليدية، أكلات ولباس، وعجائب الحضارات.',
  },
  saleh: {
    id: 'saleh', name: 'صالح', title: 'صالح والتقنيات', field: 'التقنيات والاختراعات والذكاء الاصطناعي',
    color: '#0e9594', color2: '#0a5c63', view: 'saleh',
    bands: ['أول اتصال', 'عالم الأجهزة', 'شبكة المعرفة', 'عقول ذكية', 'مهندس المستقبل'],
    greetings: [
      'سلام! أنا صالح، مهووس بالتقنيات، نرافقك من أول حاسوب حتى الذكاء الاصطناعي!',
      'أهلاً بيك في مخبري! عندي ليك أسئلة على الهواتف والإنترنت والاختراعات، واجد؟',
      'يا مرحبا! كل جهاز حولك عندو قصة، وأنا نشرحهالك ونسقسيك عليها.',
    ],
    praise: ['أحسنت يا مهندس!', 'برافو! مخك يخدم كيما أسرع معالج!', 'صحيت! هذي إجابة تقنية صحيحة مئة بالمئة.', 'ما شاء الله، راك واجد للمستقبل!'],
    encourage: 'قريب من الإجابة! عاود فكّر، مازال عندك فرصة ثانية.',
    reveal: 'ما عليش، شوف الشرح وتعلّم، التقنية تتعلّم بالمحاولة!',
    dailyLabel: 'سؤال التقنية اليومي', badgeTitle: 'مهندس المستقبل مع صالح',
    intro: 'خمسون مستوى في التقنيات: حواسيب وهواتف وإنترنت وبرمجة وذكاء اصطناعي واختراعات غيّرت العالم.',
  },
  ilyas: {
    id: 'ilyas', name: 'إلياس', title: 'إلياس والرياضة', field: 'كرة القدم والرياضة العالمية والجزائرية',
    color: '#1e9e57', color2: '#0f5c33', view: 'ilyas',
    bands: ['انطلاق المباراة', 'نجوم الملاعب', 'بطولات كبرى', 'أساطير الرياضة', 'بطل الأبطال'],
    greetings: [
      'سلام يا بطل! أنا إلياس، نعشق كرة القدم والرياضة، نلعب معاك خمسين مستوى من الحماس!',
      'أهلاً بيك في الملعب! عندي ليك أسئلة على الخضر والنجوم والبطولات، واجد تسجل؟',
      'يا مرحبا! صافرة البداية قربت، ركّز مليح وخلّينا نربحو مع بعض!',
    ],
    praise: ['هدف! أحسنت يا بطل!', 'برافو! إجابة في التسعين!', 'صحيت! راك نجم الملعب اليوم.', 'ما شاء الله، لعب نظيف وإجابة صحيحة!'],
    encourage: 'كانت قريبة من المرمى! عاود المحاولة، مازال عندك فرصة.',
    reveal: 'ما عليش يا بطل، شوف الجواب وتعلّم، المباراة مازالت طويلة!',
    dailyLabel: 'سؤال الرياضة اليومي', badgeTitle: 'بطل الأبطال مع إلياس',
    intro: 'خمسون مستوى في كرة القدم والرياضة: الخضر، الأندية الجزائرية والعالمية، النجوم، البطولات والألعاب الأولمبية.',
  },
  omar: {
    id: 'omar', name: 'عمر', title: 'عمر والتسويق والاقتصاد', field: 'التسويق والاقتصاد والأعمال',
    color: '#c9a227', color2: '#7a5c0e', view: 'omar',
    bands: ['أول صفقة', 'عالم العلامات', 'أسواق ومنافسة', 'عقلية رجل الأعمال', 'خبير التسويق'],
    greetings: [
      'أهلاً بيك! أنا عمر، نرافقك في عالم التسويق والاقتصاد، من أول علامة تجارية حتى أسرار الأسواق!',
      'يا مرحبا برجل الأعمال! عندي ليك أسئلة على العلامات والأسواق واقتصاد الجزائر، واجد تبدا؟',
      'سلام! كل منتج ناجح عندو قصة تسويق، وأنا نحكيلك القصص ونسقسيك عليها.',
    ],
    praise: ['أحسنت يا رجل الأعمال!', 'برافو! تفكيرك تفكير خبير تسويق!', 'صحيت! هذي إجابة تربح في السوق.', 'ما شاء الله، راك واجد تدير مشروعك!'],
    encourage: 'قريب! فكّر كيما الزبون مرة أخرى، مازال عندك فرصة.',
    reveal: 'ما عليش، شوف الشرح وتعلّم من السوق، الخسارة درس والربح جاي!',
    dailyLabel: 'سؤال الأعمال اليومي', badgeTitle: 'خبير التسويق مع عمر',
    intro: 'خمسون مستوى في التسويق والاقتصاد: علامات عالمية، مفاهيم السوق، عملات، واقتصاد الجزائر ورواد الأعمال.',
  },
  shaheen: {
    id: 'shaheen', name: 'محمد شاهين', title: 'محمد شاهين والقصص الدينية', field: 'قصص دينية والقرآن الكريم وأسئلة في الدين',
    color: '#0f9d6c', color2: '#065f46', view: 'shaheen',
    bands: ['نور البداية', 'قصص الأنبياء', 'في رحاب القرآن', 'سيرة وصحابة', 'حافظ القصص'],
    greetings: [
      'السلام عليكم ورحمة الله! أنا محمد شاهين، نرافقك في قصص الأنبياء والقرآن الكريم والسيرة النبوية، مرحبا بيك!',
      'أهلاً وسهلاً بيك! عندي ليك أسئلة في الدين والقصص القرآنية وأسماء الله الحسنى، واجد نبداو على بركة الله؟',
      'حياك الله! كل قصة في القرآن فيها عبرة، وأنا نحكيلك ونسقسيك باش تتعلم وتستفيد.',
    ],
    praise: ['ما شاء الله، أحسنت وبارك الله فيك!', 'برافو! إجابة صحيحة، زادك الله علماً!', 'صحيت! راك تعرف قصص دينك مليح.', 'أحسنت يا طالب العلم، واصل هكذا!'],
    encourage: 'قريب من الجواب! تذكّر القصة مليح، مازال عندك فرصة أخرى.',
    reveal: 'ما عليش، شوف الشرح وتعلّم العبرة، العلم يجي خطوة خطوة.',
    dailyLabel: 'سؤال الدين اليومي', badgeTitle: 'حافظ القصص مع محمد شاهين',
    intro: 'خمسون مستوى في قصص الأنبياء والقرآن الكريم والسيرة النبوية والصحابة والعبادات والأخلاق وأسماء الله الحسنى.',
  },
  panda: {
    id: 'panda', name: 'باندا', title: 'باندا والتاريخ الإسلامي والجغرافيا', field: 'التاريخ الإسلامي والجغرافيا ومدن الحضارة',
    color: '#16a34a', color2: '#14532d', view: 'panda',
    bands: ['بيوت البامبو', 'مدن الحضارة', 'خرائط وبلدان', 'رحالة وعلماء', 'حارس الخرائط'],
    greetings: [
      'أهلاً بيك! أنا باندا، نعشق التاريخ الإسلامي والجغرافيا، نرافقك من بيت بامبو لبيت حتى برج الخرائط!',
      'يا مرحبا بالرحالة! عندي ليك مدن حضارة وأنهار وجبال وحكايات، واجد تبدا الرحلة؟',
      'سلام! كل مدينة في الخريطة عندها حكاية، وأنا نحكيلك ونسقسيك عليها.',
    ],
    praise: ['أحسنت يا رحالة!', 'برافو! عينك عين جغرافي حقيقي!', 'ما شاء الله، تعرف مدن الحضارة مليح!', 'صحيت! إجابة تليق بحارس الخرائط.'],
    encourage: 'قريب! فكّر في الخريطة مرة أخرى، مازال عندك فرصة.',
    reveal: 'ما عليش، شوف الجواب وتعلّم الحكاية، الجاية تجيبها!',
    dailyLabel: 'سؤال باندا اليومي', badgeTitle: 'حارس الخرائط مع باندا',
    intro: 'خمسون مرحلة في التاريخ الإسلامي والجغرافيا: مدن الحضارة، العلماء والرحالة، الأنهار والجبال والبلدان.',
  },
  khawla: {
    id: 'khawla', name: 'خولة', title: 'خولة والمحاسبة والاقتصاد الإسلامي', field: 'المحاسبة والاقتصاد الإسلامي والتمويل الحلال',
    color: '#b45309', color2: '#78350f', view: 'khawla',
    bands: ['بيوت الدفاتر', 'أصول وخصوم', 'تمويل حلال', 'زكاة وعدالة', 'خبيرة الاقتصاد الإسلامي'],
    greetings: [
      'أهلاً بيك! أنا خولة، نرافقك في المحاسبة والاقتصاد الإسلامي، من بيت دفتر لبيت حتى برج الميزانية!',
      'يا مرحبا! عندي ليك أسئلة على الدفاتر والزكاة والمرابحة والمشاركة، واجد تبدا؟',
      'سلام! المال أمانة، وأنا نشرحلك كيفاش يتدبر بالعدل والحلال ونسقسيك عليه.',
    ],
    praise: ['أحسنت يا محاسب!', 'برافو! ميزانيتك متوازنة وإجابتك صحيحة!', 'ما شاء الله، تفهم الاقتصاد الإسلامي مليح!', 'صحيت! إجابة تليق بخبيرة الاقتصاد الإسلامي.'],
    encourage: 'قريب! راجع الدفتر مرة أخرى، مازال عندك فرصة.',
    reveal: 'ما عليش، شوف الشرح وتعلّم، المحاسبة تتعلّم خطوة خطوة!',
    dailyLabel: 'سؤال خولة اليومي', badgeTitle: 'خبيرة الاقتصاد الإسلامي مع خولة',
    intro: 'خمسون مرحلة في المحاسبة والاقتصاد الإسلامي: دفاتر وميزانيات، زكاة، مرابحة ومضاربة ومشاركة وصكوك.',
  },
  yaqin: {
    id: 'yaqin', name: 'يقين', title: 'يقين والطب', field: 'الطب وجسم الإنسان والصحة والوقاية',
    color: '#0284c7', color2: '#0c4a6e', view: 'yaqin',
    bands: ['بيوت الشفاء', 'أعضاء الجسم', 'أجهزة وحياة', 'وقاية وصحة', 'طبيبة المعرفة'],
    greetings: [
      'أهلاً بيك! أنا يقين، نرافقك في عالم الطب وجسم الإنسان، من بيت شفاء لبيت حتى البرج الطبي!',
      'يا مرحبا! عندي ليك أسئلة على القلب والدماغ والعظام والوقاية، واجد تبدا؟',
      'سلام! جسمك مدينة عجيبة، وأنا نشرحلك أسرارها ونسقسيك عليها.',
    ],
    praise: ['أحسنت يا طبيب المعرفة!', 'برافو! نبض إجابتك صحيح!', 'ما شاء الله، تعرف جسم الإنسان مليح!', 'صحيت! إجابة تليق بطبيبة المعرفة.'],
    encourage: 'قريب! فكّر في جسم الإنسان مرة أخرى، مازال عندك فرصة.',
    reveal: 'ما عليش، شوف الشرح وتعلّم، الصحة معرفة ووقاية!',
    dailyLabel: 'سؤال يقين اليومي', badgeTitle: 'طبيبة المعرفة مع يقين',
    intro: 'خمسون مرحلة في الطب والصحة: أعضاء الجسم وأجهزته، التغذية والوقاية، وتاريخ الطب وعلمائه.',
  },
};
export const CHARACTER_IDS = Object.keys(CHARACTERS);
export const OPEN_CHARACTER_IDS = [...CHARACTER_IDS]; // v4.0.0: ثماني شخصيات قابلة للعب (الفتح بترتيب الممالك)

// Pool entries: {q,a,w[3],hint,why,type,diff 1..5}.
// Level L draws from difficulty tier ceil(L/10); the tier pool is shuffled
// once with a fixed seed and sliced, so levels never repeat questions
// inside a band (pool has >= 50 questions per tier by validation).
export function charLevelQuestions(pool, charId, level, tierShift = 0) {
  const baseTier = charBandOfLevel(level) + 1;
  const tier = tierShift >= 99 ? 5 : Math.min(5, Math.max(1, baseTier + tierShift));
  const tierPool = pool.filter((q) => q.diff === tier);
  const ordered = shuffle(tierPool, rng(seedFromStr(charId + '-tier-' + tier)));
  const start = ((level - 1) % 10) * CHAR_PER_LEVEL;
  const picked = ordered.slice(start, start + CHAR_PER_LEVEL);
  const fill = picked.length === CHAR_PER_LEVEL ? picked
    : [...picked, ...shuffle(pool.filter((q) => !picked.includes(q)), rng(seedFromStr(charId + level)))].slice(0, CHAR_PER_LEVEL);
  return fill.map((q, i) => {
    const options = shuffle([q.a, ...q.w], rng(seedFromStr(charId + '-' + level + '-' + q.q)));
    return { ...q, id: charId + '-' + level + '-' + i, options, correct: options.indexOf(q.a) };
  });
}
export function charDailyQuestion(pool, charId, dateKeyStr) {
  const h = seedFromStr(charId + '-daily-' + dateKeyStr);
  const q = pool[h % pool.length];
  const options = shuffle([q.a, ...q.w], rng(h ^ 0x9e3779b9));
  return { ...q, id: charId + '-daily', options, correct: options.indexOf(q.a) };
}

// ---- progress (independent key per character; other progress untouched) ----
export const charKey = (charId) => 've-char-' + charId + '-v1';
export const freshChar = () => ({
  unlocked: 1, levels: {}, coins: 50, badges: [], title: false,
  totalCorrect: 0, totalAnswered: 0,
  daily: { lastDone: '', streak: 0, bestStreak: 0 },
});
export function loadChar(charId) {
  try { return { ...freshChar(), ...JSON.parse(localStorage.getItem(charKey(charId)) || '{}') }; }
  catch { return freshChar(); }
}
export function saveChar(charId, s) { try { localStorage.setItem(charKey(charId), JSON.stringify(s)); } catch {} }
export const charBandComplete = (s, band) => {
  for (let l = band * 10 + 1; l <= band * 10 + 10; l++) if (!((s.levels[l]?.best || 0) >= CHAR_PASS)) return false;
  return true;
};
// Pure result application (testable): returns {prog, notes, bonus}.
export function applyCharLevel(prog, meta, level, correctCount, coinsEarned) {
  const p = { ...prog, levels: { ...prog.levels }, badges: [...prog.badges], daily: { ...prog.daily } };
  const notes = []; let bonus = 0;
  p.coins += coinsEarned;
  p.totalCorrect += correctCount; p.totalAnswered += CHAR_PER_LEVEL;
  const prev = p.levels[level];
  p.levels[level] = { best: Math.max(prev?.best || 0, correctCount), stars: Math.max(prev?.stars || 0, charStarsFor(correctCount)), at: Date.now() };
  if (correctCount >= CHAR_PASS) {
    if (level >= p.unlocked && level < CHAR_LEVELS) { p.unlocked = level + 1; notes.push(`فتحت المستوى ${level + 1} مع ${meta.name}!`); }
    const band = charBandOfLevel(level);
    if (charBandComplete(p, band) && !p.badges.includes('band-' + band)) {
      p.badges.push('band-' + band); p.coins += 50; bonus += 50;
      notes.push(`وسام «${meta.bands[band]}» +50 عملة`);
    }
    if (level === CHAR_LEVELS && !p.title) { p.title = true; notes.push(`مبروك! حصلت على لقب «${meta.badgeTitle}»`); }
  }
  return { prog: p, notes, bonus };
}
export function applyCharDaily(prog, today, yesterday, coinsEarned) {
  const p = { ...prog, levels: { ...prog.levels }, badges: [...prog.badges], daily: { ...prog.daily } };
  const notes = []; let bonus = 0;
  p.coins += coinsEarned; p.totalAnswered += 1;
  if (p.daily.lastDone !== today) {
    p.daily.streak = p.daily.lastDone === yesterday ? p.daily.streak + 1 : 1;
    p.daily.bestStreak = Math.max(p.daily.bestStreak, p.daily.streak);
    p.daily.lastDone = today;
    bonus = 15 + Math.min(30, p.daily.streak * 2); p.coins += bonus;
    notes.push(`السؤال اليومي: +${bonus} عملة · سلسلة ${p.daily.streak} يوم`);
  }
  return { prog: p, notes, bonus };
}
// v3.3 سيستام تبديل السؤال: كي يغلط اللاعب، السؤال يتبدل بواحد جديد
// مختلف من نفس مستوى الصعوبة، بخيارات مخلوطة من جديد.
export function charReplacementQuestion(pool, charId, level, excludeTexts = [], seed = Date.now()) {
  const tier = charBandOfLevel(level || 1) + 1;
  const same = pool.filter((q) => q.diff === tier && !excludeTexts.includes(q.q));
  const list = same.length ? same : pool.filter((q) => !excludeTexts.includes(q.q));
  const q = list[Math.abs(seed) % list.length];
  const options = shuffle([q.a, ...q.w], rng(seedFromStr(charId + '-swap-' + seed + '-' + q.q)));
  return { ...q, id: charId + '-swap-' + seed, options, correct: options.indexOf(q.a), swapped: true };
}

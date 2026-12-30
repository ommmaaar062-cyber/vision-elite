// VISION ELITE — full taxonomy (11 main categories, all subcategories from the spec)
export const CATEGORIES = [
  { id: 'islam', icon: 'moon', color: '#0e7c5b', names: { ar: 'الدين الإسلامي', fr: 'Islam', en: 'Islam' },
    subs: ['القرآن الكريم','علوم القرآن','تفسير القرآن الكريم','الحديث النبوي','السيرة النبوية','الأنبياء والرسل','الصحابة والتابعون','الفقه الإسلامي','العقيدة والتوحيد','التاريخ الإسلامي','العلماء والأئمة','الأخلاق الإسلامية','العبادات','المعاملات','قصص الأنبياء'] },
  { id: 'sciences', icon: 'flask', color: '#1565c0', names: { ar: 'العلوم', fr: 'Sciences', en: 'Sciences' },
    subs: ['الرياضيات','الفيزياء','الكيمياء','البيولوجيا','علم الفلك','الفضاء','علوم الطبيعة','الجيولوجيا','الطب والمعلومات الصحية العامة','علم النفس','علم الأعصاب','الاختراعات والاكتشافات'] },
  { id: 'history', icon: 'scroll', color: '#8d5a2b', names: { ar: 'التاريخ', fr: 'Histoire', en: 'History' },
    subs: ['التاريخ القديم','الحضارات القديمة','التاريخ الإسلامي','التاريخ الحديث','التاريخ المعاصر','تاريخ إفريقيا','تاريخ أوروبا','تاريخ آسيا','تاريخ أمريكا','التاريخ الجزائري','الثورات والحروب','الشخصيات التاريخية'] },
  { id: 'geography', icon: 'globe', color: '#00838f', names: { ar: 'الجغرافيا', fr: 'Géographie', en: 'Geography' },
    subs: ['الدول والعواصم','القارات','البحار والمحيطات','الجبال والأنهار','المناخ','الخرائط','الحدود الجغرافية','المعالم السياحية','الجغرافيا السياسية','الجغرافيا الاقتصادية'] },
  { id: 'economics', icon: 'chart', color: '#b8860b', names: { ar: 'الاقتصاد والأعمال', fr: 'Économie et affaires', en: 'Economics & Business' },
    subs: ['الاقتصاد الجزئي','الاقتصاد الكلي','التسويق','المحاسبة','المالية','إدارة الأعمال','التجارة الدولية','ريادة الأعمال','الاستثمار','البنوك','المؤسسات والشركات','الاقتصاد الجزائري','الاقتصاد العالمي','التسويق الرقمي'] },
  { id: 'culture', icon: 'bulb', color: '#6a1b9a', names: { ar: 'الثقافة العامة', fr: 'Culture générale', en: 'General Culture' },
    subs: ['معلومات عامة','معلومات غريبة','شخصيات مشهورة','الاختراعات','الاكتشافات','الكتب والمؤلفات','اللغات','الأمثال والحكم','الألغاز','المعرفة اليومية'] },
  { id: 'sport', icon: 'trophy', color: '#c62828', names: { ar: 'الرياضة', fr: 'Sport', en: 'Sport' },
    subs: ['كرة القدم','كرة السلة','كرة اليد','التنس','الألعاب الأولمبية','الرياضات القتالية','السباحة','ألعاب القوى','تاريخ الرياضة','الأندية والمنتخبات','القوانين الرياضية'] },
  { id: 'technology', icon: 'chip', color: '#37474f', names: { ar: 'التكنولوجيا', fr: 'Technologie', en: 'Technology' },
    subs: ['الذكاء الاصطناعي','البرمجة','الحاسوب','الإنترنت','الأمن السيبراني','الهواتف الذكية','الروبوتات','التكنولوجيا الحديثة','وسائل التواصل الاجتماعي','الإعلام الرقمي'] },
  { id: 'law', icon: 'scale', color: '#4e342e', names: { ar: 'القانون والمجتمع', fr: 'Droit et société', en: 'Law & Society' },
    subs: ['القانون العام','القانون الخاص','القانون الدولي','القانون المدني','القانون التجاري','حقوق الإنسان','علم الاجتماع','السياسة','العلاقات الدولية','التربية والمجتمع'] },
  { id: 'arts', icon: 'palette', color: '#ad1457', names: { ar: 'الفنون والترفيه', fr: 'Arts et divertissement', en: 'Arts & Entertainment' },
    subs: ['السينما','الأدب','الروايات','المسرح','الرسم','التصميم','الموسيقى','الألعاب الإلكترونية','الشخصيات الفنية','الثقافة الشعبية'] },
  { id: 'algeria', icon: 'flag', color: '#006233', names: { ar: 'الجزائر والعالم العربي', fr: "Algérie et monde arabe", en: 'Algeria & Arab World' },
    subs: ['الولايات الجزائرية','تاريخ الجزائر','الشخصيات الجزائرية','الثقافة الجزائرية','العادات والتقاليد','الاقتصاد الجزائري','المعالم السياحية الجزائرية','الدول العربية','التاريخ العربي','إفريقيا والعالم العربي'] },
];
export const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
export const TIERS = [
  { from: 1, to: 10, diff: [1, 2], names: { ar: 'سهل جداً', fr: 'Très facile', en: 'Very easy' } },
  { from: 11, to: 20, diff: [2, 3], names: { ar: 'سهل', fr: 'Facile', en: 'Easy' } },
  { from: 21, to: 30, diff: [3, 4], names: { ar: 'متوسط أول', fr: 'Moyen 1', en: 'Medium I' } },
  { from: 31, to: 40, diff: [4, 5], names: { ar: 'متوسط', fr: 'Moyen', en: 'Medium' } },
  { from: 41, to: 50, diff: [5, 6], names: { ar: 'متوسط متقدم', fr: 'Moyen avancé', en: 'Upper medium' } },
  { from: 51, to: 60, diff: [6, 7], names: { ar: 'صعب', fr: 'Difficile', en: 'Hard' } },
  { from: 61, to: 70, diff: [7, 8], names: { ar: 'صعب جداً', fr: 'Très difficile', en: 'Very hard' } },
  { from: 71, to: 80, diff: [8, 8], names: { ar: 'محترف', fr: 'Professionnel', en: 'Professional' } },
  { from: 81, to: 90, diff: [8, 9], names: { ar: 'خبير', fr: 'Expert', en: 'Expert' } },
  { from: 91, to: 100, diff: [9, 10], names: { ar: 'نخبة المعرفة', fr: "Élite du savoir", en: 'Knowledge Elite' } },
];
export const tierOfStage = (s) => TIERS.find((t) => s >= t.from && s <= t.to);
export const LEVELS = [
  { min: 0, names: { ar: 'مبتدئ', fr: 'Débutant', en: 'Beginner' } },
  { min: 300, names: { ar: 'متعلم', fr: 'Apprenant', en: 'Learner' } },
  { min: 1000, names: { ar: 'مثقف', fr: 'Cultivé', en: 'Cultured' } },
  { min: 2500, names: { ar: 'متقدم', fr: 'Avancé', en: 'Advanced' } },
  { min: 5000, names: { ar: 'محترف', fr: 'Professionnel', en: 'Professional' } },
  { min: 9000, names: { ar: 'خبير', fr: 'Expert', en: 'Expert' } },
  { min: 15000, names: { ar: 'عبقري المعرفة', fr: 'Génie du savoir', en: 'Knowledge Genius' } },
  { min: 25000, names: { ar: 'أسطورة المعرفة', fr: 'Légende du savoir', en: 'Knowledge Legend' } },
];
export const levelOf = (points, master) => master
  ? { names: { ar: 'VISION ELITE MASTER', fr: 'VISION ELITE MASTER', en: 'VISION ELITE MASTER' } }
  : [...LEVELS].reverse().find((l) => points >= l.min) || LEVELS[0];

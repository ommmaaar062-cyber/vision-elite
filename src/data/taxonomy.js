// VISION ELITE — full taxonomy (18 main categories: original 11 + AI, data, cyber, space, health, environment, languages)
export const CATEGORIES = [
  { id: 'islam', icon: 'moon', color: '#0e7c5b', names: { ar: 'الدين الإسلامي', fr: 'Islam', en: 'Islam' } },
  { id: 'sciences', icon: 'flask', color: '#1565c0', names: { ar: 'العلوم', fr: 'Sciences', en: 'Sciences' } },
  { id: 'history', icon: 'scroll', color: '#8d5a2b', names: { ar: 'التاريخ', fr: 'Histoire', en: 'History' } },
  { id: 'geography', icon: 'globe', color: '#00838f', names: { ar: 'الجغرافيا', fr: 'Géographie', en: 'Geography' } },
  { id: 'economics', icon: 'chart', color: '#b8860b', names: { ar: 'الاقتصاد والأعمال', fr: 'Économie et affaires', en: 'Economics & Business' } },
  { id: 'culture', icon: 'bulb', color: '#6a1b9a', names: { ar: 'الثقافة العامة', fr: 'Culture générale', en: 'General Culture' } },
  { id: 'sport', icon: 'trophy', color: '#c62828', names: { ar: 'الرياضة', fr: 'Sport', en: 'Sport' } },
  { id: 'technology', icon: 'chip', color: '#37474f', names: { ar: 'التكنولوجيا', fr: 'Technologie', en: 'Technology' } },
  { id: 'law', icon: 'scale', color: '#4e342e', names: { ar: 'القانون والمجتمع', fr: 'Droit et société', en: 'Law & Society' } },
  { id: 'arts', icon: 'palette', color: '#ad1457', names: { ar: 'الفنون والترفيه', fr: 'Arts et divertissement', en: 'Arts & Entertainment' } },
  { id: 'algeria', icon: 'flag', color: '#006233', names: { ar: 'الجزائر والعالم العربي', fr: "Algérie et monde arabe", en: 'Algeria & Arab World' } },
  { id: 'ai', icon: 'brain', color: '#7b1fa2', names: { ar: 'الذكاء الاصطناعي', fr: 'Intelligence artificielle', en: 'Artificial Intelligence' } },
  { id: 'data', icon: 'database', color: '#00695c', names: { ar: 'علوم البيانات والإحصاء', fr: 'Données et statistiques', en: 'Data Science & Statistics' } },
  { id: 'cyber', icon: 'shield', color: '#283593', names: { ar: 'الأمن السيبراني', fr: 'Cybersécurité', en: 'Cybersecurity' } },
  { id: 'space', icon: 'rocket', color: '#4527a0', names: { ar: 'الفضاء وعلم الفلك', fr: 'Espace et astronomie', en: 'Space & Astronomy' } },
  { id: 'health', icon: 'pulse', color: '#c2185b', names: { ar: 'الصحة والطب', fr: 'Santé et médecine', en: 'Health & Medicine' },
    desc: { ar: 'ثقافة صحية عامة فقط، ليست نصيحة طبية.', fr: 'Culture santé générale, pas un avis médical.', en: 'General health culture only, not medical advice.' } },
  { id: 'environment', icon: 'leaf', color: '#2e7d32', names: { ar: 'البيئة والطاقة', fr: 'Environnement et énergie', en: 'Environment & Energy' } },
  { id: 'languages', icon: 'languages', color: '#ef6c00', names: { ar: 'اللغات واللسانيات', fr: 'Langues et linguistique', en: 'Languages & Linguistics' } },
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

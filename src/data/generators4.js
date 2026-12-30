// VISION ELITE — generator expansion 4: wider numeric families to pass 70,000 questions. Correct by construction: every needed
// fact/constant is stated in the question or is a standard definition.
import { COUNTRIES, CONTINENTS, SURAHS, WILAYAS } from './datasets.js';
import { isTextualQuestion } from './textual.js'; // v1.3: options are words, never numbers

export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function shuffle(arr, rand) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const fmt = (n) => { const r = Math.round(Number(n) * 100) / 100; return Number.isInteger(r) ? String(r) : String(Number(r.toFixed(2))); };
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const fracStr = (a, b) => { const g = gcd(Math.abs(a), Math.abs(b)) || 1; const x = a / g; const y = b / g; return y === 1 ? String(x) : `${x}/${y}`; };

let cache = null;
export function extraQuestions4() {
  if (cache) return cache;
  const rand = rng(20270202);
  const out = []; const seen = new Set(); let seq = 0;
  const LIDX = { ar: 0, fr: 1, en: 2 };

  function numericDistractors(ans, opts) {
    const a = Number(ans); let delta = opts.step;
    if (!delta) {
      const abs = Math.abs(a);
      if (abs === 0) delta = 1;
      else if (!Number.isInteger(a)) delta = abs >= 10 ? 1 : 0.5;
      else if (abs >= 100000) delta = Math.max(1000, Math.round(abs / 20 / 100) * 100);
      else if (abs >= 10000) delta = Math.max(100, Math.round(abs / 20 / 10) * 10);
      else if (abs >= 1000) delta = 50;
      else if (abs >= 200) delta = 10;
      else if (abs >= 50) delta = 5;
      else if (abs >= 20) delta = 2;
      else delta = 1;
    }
    const mults = shuffle([1, -1, 2, -2, 3, -3, 0.5, -0.5, 4, -4, 5, -5, 10, -10], rand);
    const picked = []; const used = new Set([fmt(a)]);
    const intOnly = Number.isInteger(a) && Number.isInteger(delta);
    for (const m of mults) {
      if (picked.length >= 3) break;
      const v = Math.round((a + m * delta) * 100) / 100;
      if (intOnly && !Number.isInteger(v)) continue;
      if (!opts.allowNeg && a >= 0 && v < 0) continue;
      if (opts.max !== undefined && v > opts.max) continue;
      if (opts.min !== undefined && v < opts.min) continue;
      const s = fmt(v); if (used.has(s)) continue;
      used.add(s); picked.push(s);
    }
    let k = 1;
    while (picked.length < 3 && k < 80) {
      const v = Math.round((a + k * delta) * 100) / 100; k++;
      if (intOnly && !Number.isInteger(v)) continue;
      if (opts.max !== undefined && v > opts.max) continue;
      const s = fmt(v); if (used.has(s)) continue;
      used.add(s); picked.push(s);
    }
    return picked;
  }

  function addQ(lang, cat, sub, src, diff, ans, calc, text, opts) {
    // v1.3 (Omar's rule): numeric-answer families are disabled entirely;
    // only textual-option questions may be emitted.
    if (typeof ans !== 'string' && !opts.ansL) return;
    const key = `${lang}|${text}`;
    if (seen.has(key)) return;
    const unit = Array.isArray(opts.u) ? opts.u[LIDX[lang]] : (opts.u || '');
    let correctStr; let distractors;
    if (opts.ansL || typeof ans === 'string') {
      correctStr = opts.ansL ? opts.ansL[LIDX[lang]] : ans;
      const pool = opts.poolL ? opts.poolL[LIDX[lang]] : (opts.pool || []);
      const others = [...new Set(pool.map(String).filter((x) => x !== String(correctStr)))];
      distractors = shuffle(others, rand).slice(0, 3);
      if (distractors.length < 3) return;
    } else {
      correctStr = fmt(ans) + unit;
      distractors = numericDistractors(ans, opts).map((d) => d + unit);
      if (distractors.length < 3) return;
    }
    const options = shuffle([correctStr, ...distractors], rand);
    if (!isTextualQuestion({ text, options })) return;
    // v1.3: options must be written in the chosen language. Arabic options in
    // fr/en questions are only allowed when Arabic vocabulary/grammar IS the
    // subject matter (مفردات ومعانٍ / القواعد العربية).
    if (lang !== 'ar' && !['مفردات ومعانٍ', 'القواعد العربية'].includes(sub)
      && options.some((o) => /[\u0600-\u06FF]/.test(String(o)))) return;
    seen.add(key); seq++;
    const expl = lang === 'ar' ? `الحل: ${calc} = ${correctStr}.`
      : lang === 'fr' ? `Solution : ${calc} = ${correctStr}.` : `Solution: ${calc} = ${correctStr}.`;
    out.push({ id: `gen4-${seq}`, text, options, correct: options.indexOf(correctStr),
      explanation: opts.expl ? opts.expl[LIDX[lang]] : expl,
      category: cat, subcategory: sub, difficulty: diff, source: src[LIDX[lang]], lang, generated: true });
  }
  function F(cat, sub, src, sample = 4) {
    let i = 0;
    return (diff, ans, calc, texts, opts = {}) => {
      i++;
      addQ('ar', cat, sub, src, diff, ans, calc, texts[0], opts);
      if (i % sample === 0) { addQ('fr', cat, sub, src, diff, ans, calc, texts[1], opts); addQ('en', cat, sub, src, diff, ans, calc, texts[2], opts); }
    };
  }
  const range = (a, b, step = 1) => { const r = []; for (let x = a; x <= b; x += step) r.push(x); return r; };
  const PCT = ['%', ' %', '%'];

  const SRC_AI = ['كتاب «الذكاء الاصطناعي: مقاربة حديثة» — راسل ونورفيغ', "«Artificial Intelligence: A Modern Approach» — Russell & Norvig", '“Artificial Intelligence: A Modern Approach” — Russell & Norvig'];
  { const emit = F('ai', 'تطبيقات الذكاء الاصطناعي', SRC_AI, 5);
    for (const req of [100, 500, 1000, 5000, 10000, 50000]) for (const ms of [10, 20, 50, 100, 200]) {
      emit(7, req * ms / 1000, `${req}×${ms}/1000`, [
        `نموذج يعالج كل طلب في ${ms} مللي ثانية. كم ثانية لمعالجة ${req} طلباً بالتتابع؟`,
        `Modèle : ${ms} ms/requête. Temps pour ${req} requêtes en série ?`,
        `A model takes ${ms} ms per request. Time for ${req} sequential requests?`], { u: [' ثانية', ' s', ' seconds'] });
    }
    for (const hours of [10, 24, 100, 240, 720]) for (const price of [1, 2, 3, 5, 10]) {
      emit(6, hours * price, `${hours}×${price}`, [
        `تدريب نموذج على وحدة GPU بسعر ${price} دولار/ساعة لمدة ${hours} ساعة. كم التكلفة بالدولار؟`,
        `Entraînement GPU à ${price} $/h pendant ${hours} h. Coût ?`,
        `GPU training at $${price}/hour for ${hours} hours. Cost?`], { u: [' دولار', ' $', ' dollars'] });
    }
    for (const base of [1000, 5000, 10000, 20000]) for (const factor of [2, 3, 4, 5, 10]) {
      emit(5, base * factor, `${base}×${factor}`, [
        `تقنية زيادة البيانات (Data Augmentation) ضاعفت مجموعة من ${base} صورة ${factor} مرات. كم صورة أصبحت؟`,
        `Augmentation de données : ${base} images × ${factor}. Total ?`,
        `Data augmentation multiplies ${base} images by ${factor}. Total?`], {});
    }
    for (const acc1 of [70, 75, 80, 85, 90]) for (const acc2 of [72, 78, 83, 88, 92, 95]) {
      if (acc2 <= acc1) continue;
      emit(6, acc2 - acc1, `${acc2}−${acc1}`, [
        `تحسنت دقة نموذج من ${acc1}% إلى ${acc2}%. كم نقطة مئوية مقدار التحسن؟`,
        `Exactitude passée de ${acc1} % à ${acc2} %. Gain en points ?`,
        `Accuracy improved from ${acc1}% to ${acc2}%. Gain in percentage points?`], { u: [' نقطة', ' points', ' points'] });
    }
    const emitE = F('ai', 'أخلاقيات الذكاء الاصطناعي', SRC_AI, 5);
    for (const total of [1000, 2000, 5000, 10000]) for (const p of [5, 10, 15, 20, 30]) {
      emitE(6, (total * p) / 100, `${total}×${p}%`, [
        `في تقييم عدالة نموذج على ${total} قرار، وُجدت ${p}% منها متحيزة. كم قراراً متحيزاً؟`,
        `Audit d'équité : ${total} décisions, ${p} % biaisées. Combien ?`,
        `Fairness audit of ${total} decisions, ${p}% biased. How many?`], {});
    }
    const emitM = F('ai', 'التعلم الآلي', SRC_AI, 6);
    for (const tp of range(30, 95, 5)) for (const fp of [3, 7, 12, 18, 25]) for (const fn of [4, 9, 14, 20]) {
      emitM(8, Math.round(((2 * tp) / (2 * tp + fp + fn)) * 1000) / 10, `2×${tp}/(2×${tp}+${fp}+${fn})×100`, [
        `مصنّف: TP=${tp}، FP=${fp}، FN=${fn}. ما مقياس F1 بالنسبة المئوية؟`,
        `Classifieur : TP=${tp}, FP=${fp}, FN=${fn}. Score F1 en % ?`,
        `Classifier: TP=${tp}, FP=${fp}, FN=${fn}. F1 score in %?`], { u: PCT, max: 100, step: 2 });
      emitM(7, Math.round((tp / (tp + fp)) * 1000) / 10, `${tp}/(${tp}+${fp})×100`, [
        `مصنّف أعطى TP=${tp} وFP=${fp}. ما الدقة الإيجابية Precision بالنسبة المئوية؟`,
        `Classifieur : TP=${tp}, FP=${fp}. Précision en % ?`,
        `Classifier: TP=${tp}, FP=${fp}. Precision in %?`], { u: PCT, max: 100, step: 2 });
    }
  }
  const SRC_DATA = ['المعهد الوطني للإحصاء — مفاهيم إحصائية أساسية', 'Concepts statistiques de base', 'Basic statistical concepts'];
  { const emit = F('data', 'الإحصاء الوصفي', SRC_DATA, 6);
    for (const a of range(2, 60, 4)) for (const b of range(3, 45, 6)) {
      const s = [a, a + b, a + 2 * b, a + 3 * b];
      emit(5, a + 1.5 * b, `(${s.join('+')})/4`, [
        `ما المتوسط الحسابي للقيم: ${s.join('، ')}؟`,
        `Moyenne de : ${s.join(', ')} ?`, `Mean of: ${s.join(', ')}?`], { step: 2 });
    }
    const emitP = F('data', 'الاحتمالات', SRC_DATA, 6);
    for (const red of range(1, 12)) for (const total of [15, 20, 25, 30, 40, 50]) {
      if (red >= total) continue;
      emitP(6, Math.round((red / total) * 1000) / 10, `${red}/${total}×100`, [
        `صندوق فيه ${total} بطاقة، منها ${red} حمراء. ما احتمال سحب بطاقة حمراء بالنسبة المئوية؟`,
        `Boîte de ${total} cartes dont ${red} rouges. Probabilité en % ?`,
        `A box has ${total} cards, ${red} red. Probability of red in %?`], { u: PCT, max: 100, step: 5 });
    }
    const emitA = F('data', 'تحليل البيانات', SRC_DATA, 5);
    for (const rows of [2000, 20000, 200000, 1000000]) for (const size of [50, 100, 200, 500]) {
      emitA(6, (rows * size) / 1000000, `${rows}×${size}/1000000`, [
        `ملف بيانات فيه ${rows} سجل، حجم كل سجل ${size} بايت. ما حجمه بالميغابايت (1 ميغابايت = 1000000 بايت)؟`,
        `Fichier : ${rows} enregistrements de ${size} octets. Taille en Mo ?`,
        `Data file: ${rows} records of ${size} bytes. Size in MB?`], { u: [' ميغابايت', ' Mo', ' MB'], step: 0.5 });
    }
  }
  const SRC_CYBER = ['المعهد الوطني للمعايير والتقنية NIST — إرشادات الأمن السيبراني', 'NIST — guides de cybersécurité', 'NIST — cybersecurity guidelines'];
  { const emit = F('cyber', 'كلمات المرور والتشفير', SRC_CYBER, 5);
    for (const len of [2, 3, 4, 5]) {
      emit(8, Math.pow(62, len), `62^${len}`, [
        `كلمة مرور من ${len} رموز، كل رمز من 62 احتمالاً (أحرف وأرقام). كم تركيبة ممكنة؟`,
        `Mot de passe de ${len} caractères parmi 62. Combinaisons ?`,
        `Password of ${len} characters from 62 options. Combinations?`], {});
    }
    for (const len of [8, 10, 12, 14, 16, 20]) {
      emit(7, Math.round(len * Math.log2(62) * 10) / 10, `${len}×log2(62)`, [
        `كلمة مرور عشوائية من ${len} رمزاً من أبجدية 62 رمزاً. ما إنتروبياها التقريبية بالبت؟ (log2(62)≈5.95)`,
        `Mot de passe aléatoire de ${len} caractères (alphabet 62). Entropie en bits ?`,
        `Random password of ${len} characters from a 62-symbol alphabet. Entropy in bits?`], { u: [' بت', ' bits', ' bits'], step: 5 });
    }
    const emitN = F('cyber', 'الشبكات والحماية', SRC_CYBER, 5);
    for (const size of [10, 50, 100, 500, 1000]) for (const copies of [2, 3, 4]) {
      emitN(5, size * copies, `${size}×${copies}`, [
        `نسخة احتياطية حجمها ${size} غيغابايت، وتحتفظ بـ ${copies} نسخ. كم غيغابايت تحتاج إجمالاً؟`,
        `Sauvegarde de ${size} Go, ${copies} copies. Espace total ?`,
        `A backup is ${size} GB and you keep ${copies} copies. Total space?`], { u: [' غيغابايت', ' Go', ' GB'] });
    }
    for (const total of [500, 1000, 2000, 5000]) for (const p of [60, 70, 80, 90, 95]) {
      emitN(5, total - (total * p) / 100, `${total}−${p}%`, [
        `شبكة فيها ${total} جهاز، حُدّث ${p}% منها. كم جهازاً لم يُحدَّث بعد؟`,
        `Réseau de ${total} appareils, ${p} % à jour. Combien restent ?`,
        `Network of ${total} devices, ${p}% updated. How many remain?`], {});
    }
  }
  const SRC_SPACE = ['وكالة ناسا NASA — حقائق المجموعة الشمسية', 'NASA — système solaire', 'NASA — solar system facts'];
  { const emit = F('space', 'رحلات الفضاء', SRC_SPACE, 5);
    for (const dist of [384400, 150000000, 78000000, 225000000]) for (const v of [10, 20, 30]) {
      const days = Math.round((dist / v / 86400) * 10) / 10;
      emit(8, days, `${dist}/${v}/86400`, [
        `مركبة تسافر مسافة ${dist} كم بسرعة ثابتة ${v} كم/ثانية. كم يوماً تستغرق تقريباً؟`,
        `Vaisseau : ${dist} km à ${v} km/s. Durée en jours ?`,
        `Spacecraft travels ${dist} km at ${v} km/s. About how many days?`], { u: [' يوم', ' jours', ' days'], step: 5 });
    }
    const emitP = F('space', 'الكواكب والمجموعة الشمسية', SRC_SPACE, 5);
    const periods = [['عطارد',88],['الزهرة',225],['الأرض',365],['المريخ',687],['المشتري',4333],['زحل',10759]];
    for (const [name, days] of periods) {
      emitP(6, Math.round((days / 365) * 100) / 100, `${days}/365`, [
        `السنة على كوكب ${name} تساوي ${days} يوماً أرضياً تقريباً. كم سنة أرضية تساوي؟`,
        `Année sur ${name} : ${days} jours terrestres. En années terrestres ?`,
        `A year on ${name} is about ${days} Earth days. In Earth years?`], { step: 0.5 });
    }
    for (const [n1, d1] of periods) for (const [n2, d2] of periods) {
      if (d2 <= d1) continue;
      emitP(7, d2 - d1, `${d2}−${d1}`, [
        `سنة ${n1} ${d1} يوماً وسنة ${n2} ${d2} يوماً. كم يوماً الفرق بينهما؟`,
        `Année de ${n1} : ${d1} j ; ${n2} : ${d2} j. Différence ?`,
        `Year on ${n1}: ${d1} days; on ${n2}: ${d2} days. Difference?`], { u: [' يوم', ' jours', ' days'] });
    }
    const emitS = F('space', 'النجوم والمجرات', SRC_SPACE, 5);
    for (const ly of [4.24, 8.6, 11.4, 25, 100, 250]) {
      emitS(8, Math.round(ly * 9.46 * 100) / 100, `${ly}×9.46`, [
        `نجم يبعد ${ly} سنة ضوئية (السنة الضوئية ≈ 9.46 تريليون كم). كم تريليون كم يبعد؟`,
        `Étoile à ${ly} années-lumière (1 al ≈ 9,46 billions de km). Distance ?`,
        `A star is ${ly} light-years away (1 ly ≈ 9.46 trillion km). Distance in trillion km?`], { step: 5 });
    }
  }
  const SRC_HEALTH = ['منظمة الصحة العالمية WHO — ثقافة صحية عامة', 'OMS — culture santé générale', 'WHO — general health culture'];
  { const emit = F('health', 'التغذية الصحية', SRC_HEALTH, 5);
    for (const [w, h] of [[55,1.65],[65,1.7],[75,1.75],[85,1.8],[95,1.85],[68,1.72],[58,1.58],[78,1.78],[88,1.82],[62,1.68],[73,1.73],[83,1.83]]) {
      emit(7, Math.round((w / (h * h)) * 10) / 10, `${w}/${h}²`, [
        `مؤشر كتلة الجسم = الوزن ÷ مربع الطول. ما مؤشر شخص وزنه ${w} كغ وطوله ${h} م؟ (حساب فقط)`,
        `IMC = poids / taille². Pour ${w} kg et ${h} m ?`,
        `BMI = weight / height². For ${w} kg and ${h} m?`], { step: 1 });
    }
    for (const kcal of [100, 150, 200, 250, 300, 400]) for (const n of [2, 3, 4, 5]) {
      emit(4, kcal * n, `${kcal}×${n}`, [
        `حصة طعام فيها ${kcal} سعرة حرارية. كم سعرة في ${n} حصص؟`,
        `Portion de ${kcal} kcal. Pour ${n} portions ?`,
        `A serving has ${kcal} kcal. For ${n} servings?`], { u: [' سعرة', ' kcal', ' kcal'] });
    }
    const emitS = F('health', 'الرياضة والصحة', SRC_HEALTH, 5);
    for (const perDay of [6000, 8000, 10000, 12000]) {
      emitS(4, perDay * 7, `${perDay}×7`, [
        `شخص يمشي ${perDay} خطوة يومياً. كم خطوة في الأسبوع؟`,
        `${perDay} pas/jour. Combien par semaine ?`,
        `${perDay} steps a day. How many per week?`], { u: [' خطوة', ' pas', ' steps'] });
    }
    for (const mins of [20, 30, 45, 60]) for (const days of [3, 4, 5, 6, 7]) {
      emitS(4, mins * days, `${mins}×${days}`, [
        `نشاط بدني ${mins} دقيقة في اليوم لمدة ${days} أيام أسبوعياً. كم دقيقة أسبوعياً؟`,
        `Activité de ${mins} min/jour, ${days} jours/semaine. Minutes par semaine ?`,
        `Exercise ${mins} minutes a day, ${days} days a week. Minutes per week?`], { u: [' دقيقة', ' minutes', ' minutes'] });
    }
  }
  const SRC_ENV = ['برنامج الأمم المتحدة للبيئة UNEP', 'PNUE', 'UNEP'];
  { const emit = F('environment', 'الطاقات المتجددة', SRC_ENV, 5);
    for (const kw of [1, 2, 3, 5, 10]) for (const sun of [4, 5, 6, 8]) {
      emit(6, kw * sun, `${kw}×${sun}`, [
        `منظومة شمسية قدرتها ${kw} كيلوواط تنتج بكامل قدرتها ${sun} ساعات يومياً. كم كيلوواط ساعة تنتج يومياً؟`,
        `Installation solaire ${kw} kW, ${sun} h de plein soleil. Production quotidienne en kWh ?`,
        `A ${kw} kW solar system at full power for ${sun} hours. Daily kWh?`], { u: [' كيلوواط ساعة', ' kWh', ' kWh'] });
    }
    for (const kwh of [50, 100, 150, 200, 250, 300, 400, 600]) for (const months of [6, 12]) {
      emit(5, kwh * months, `${kwh}×${months}`, [
        `استهلاك منزل ${kwh} كيلوواط ساعة شهرياً. كم يستهلك في ${months} شهراً؟`,
        `Consommation ${kwh} kWh/mois. Sur ${months} mois ?`,
        `Home uses ${kwh} kWh a month. Over ${months} months?`], { u: [' كيلوواط ساعة', ' kWh', ' kWh'] });
    }
    const emitW = F('environment', 'الماء والبيئة', SRC_ENV, 5);
    for (const liters of [100, 200, 300, 500, 1000]) for (const price of [5, 10, 20, 30]) {
      emitW(5, liters * price, `${liters}×${price}`, [
        `فاتورة ماء: ${liters} متر مكعب بسعر ${price} دينار للمتر المكعب. كم المبلغ؟`,
        `Eau : ${liters} m³ à ${price} dinars/m³. Montant ?`,
        `Water: ${liters} m³ at ${price} dinars/m³. Total?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    const emitC = F('environment', 'المناخ والطقس', SRC_ENV, 5);
    for (const km of [100, 500, 1000, 2000, 5000]) {
      emitC(7, km * 0.2, `${km}×0.2`, [
        `رحلة جوية تنتج نحو 0.2 كغ CO₂ لكل كيلومتر للراكب (تقدير). كم كغ لرحلة ${km} كم؟`,
        `Vol : ≈0,2 kg CO₂/km/passager. Pour ${km} km ?`,
        `A flight emits about 0.2 kg CO₂ per km per passenger. For ${km} km?`], { u: [' كغ', ' kg', ' kg'] });
    }
  }
  const SRC_LANG = ['اليونسكو UNESCO — لغات العالم', 'UNESCO — langues du monde', 'UNESCO — world languages'];
  { const WORDS = [['كتاب','book'],['ماء','water'],['شمس','sun'],['قمر','moon'],['باب','door'],['بيت','house'],['مدرسة','school'],['صديق','friend'],['حب','love'],['سلام','peace'],['نور','light'],['أرض','earth'],['سماء','sky'],['بحر','sea'],['جبل','mountain'],['نهر','river'],['شجرة','tree'],['زهرة','flower'],['طائر','bird'],['حصان','horse'],['قلب','heart'],['عين','eye'],['يد','hand'],['رأس','head'],['يوم','day'],['ليل','night'],['صباح','morning'],['مساء','evening'],['طريق','road'],['مدينة','city'],['قرية','village'],['سوق','market'],['خبز','bread'],['حليب','milk'],['قهوة','coffee'],['شاي','tea'],['سكر','sugar'],['ملح','salt'],['ذهب','gold'],['فضة','silver']];
    const emit = F('languages', 'مفردات ومعانٍ', SRC_LANG, 1);
    // v1.3.1: distractors from the same semantic field only (body words with
    // body words, food with food...) — never a global random word pool.
    const GROUPS = [
      ['قلب', 'عين', 'يد', 'رأس'], ['طائر', 'حصان', 'شجرة', 'زهرة'],
      ['شمس', 'قمر', 'سماء', 'نور', 'أرض'], ['ماء', 'بحر', 'نهر', 'جبل', 'أرض'],
      ['بيت', 'باب', 'مدرسة', 'مدينة', 'قرية', 'سوق', 'طريق'],
      ['يوم', 'ليل', 'صباح', 'مساء'], ['خبز', 'حليب', 'قهوة', 'شاي', 'سكر', 'ملح'],
      ['كتاب', 'ذهب', 'فضة', 'باب'], ['صديق', 'حب', 'سلام', 'مدينة', 'قرية'],
    ];
    const enOf = Object.fromEntries(WORDS);
    const groupOf = (ar) => GROUPS.find((g) => g.includes(ar)) || WORDS.map((w) => w[0]);
    for (const [ar, en] of WORDS) {
      const g = groupOf(ar);
      emit(2, en, en, [`ما معنى كلمة «${ar}» بالإنجليزية؟`, `« ${ar} » en anglais ?`, `«${ar}» in English?`], { pool: g.map((w) => enOf[w]) });
      emit(2, ar, ar, [`ما معنى كلمة "${en}" بالعربية؟`, `« ${en} » en arabe ?`, `"${en}" in Arabic?`], { pool: g });
    }
    const emitG = F('languages', 'القواعد العربية', ['قواعد اللغة العربية — النحو الأساسي', 'Grammaire arabe de base', 'Basic Arabic grammar'], 4);
    const plurals = [['كتاب','كتب'],['قلم','أقلام'],['باب','أبواب'],['رجل','رجال'],['امرأة','نساء'],['ولد','أولاد'],['بيت','بيوت'],['مدينة','مدن'],['شجرة','أشجار'],['نهر','أنهار'],['جبل','جبال'],['بحر','بحار'],['طريق','طرق'],['سوق','أسواق'],['درس','دروس'],['يوم','أيام'],['ليل','ليالٍ'],['قلب','قلوب'],['عين','عيون'],['يد','أيدٍ']];
    const pPool = plurals.map((p) => p[1]); const sPool = plurals.map((p) => p[0]);
    for (const [sg, pl] of plurals) {
      emitG(4, pl, pl, [`ما جمع كلمة «${sg}»؟`, `Pluriel arabe de « ${sg} » ?`, `Arabic plural of «${sg}»?`], { pool: pPool });
      emitG(4, sg, sg, [`ما مفرد كلمة «${pl}»؟`, `Singulier arabe de « ${pl} » ?`, `Arabic singular of «${pl}»?`], { pool: sPool });
    }
  }
  const SRC_MATH = ['الرياضيات — الحساب والجبر', 'Mathématiques — calcul et algèbre', 'Mathematics — arithmetic and algebra'];
  { const emit = F('sciences', 'الرياضيات', SRC_MATH, 6);
    for (const a of range(1005, 9995, 613)) for (const b of range(1015, 9985, 733)) {
      emit(4, a + b, `${a}+${b}`, [`ما ناتج ${a} + ${b}؟`, `Combien font ${a} + ${b} ?`, `What is ${a} + ${b}?`], {});
      if (a > b) emit(4, a - b, `${a}−${b}`, [`ما ناتج ${a} − ${b}؟`, `Combien font ${a} − ${b} ?`, `What is ${a} − ${b}?`], {});
    }
    for (const a of range(101, 499, 17)) for (const b of range(3, 9)) {
      emit(6, a * b, `${a}×${b}`, [`ما ناتج ${a} × ${b}؟`, `Combien font ${a} × ${b} ?`, `What is ${a} × ${b}?`], {});
    }
    for (const a of range(21, 99, 6)) for (const b of range(21, 99, 9)) {
      emit(7, a * b, `${a}×${b}`, [`ما ناتج ${a} × ${b}؟`, `Combien font ${a} × ${b} ?`, `What is ${a} × ${b}?`], {});
    }
    for (const total of [120, 180, 240, 300, 360, 480, 600, 720, 900, 1200]) for (const d of [3, 4, 5, 6, 8, 10, 12]) {
      emit(5, total / d, `${total}/${d}`, [
        `ما قيمة 1/${d} من العدد ${total}؟`, `Que vaut 1/${d} de ${total} ?`, `What is 1/${d} of ${total}?`], {});
      emit(6, (total / d) * 3, `${total}×3/${d}`, [
        `ما قيمة 3/${d} من العدد ${total}؟`, `Que vaut 3/${d} de ${total} ?`, `What is 3/${d} of ${total}?`], {});
    }
    for (const a of range(3, 30)) for (const b of range(2, 12)) {
      emit(7, a * (a - 1) / 2, `${a}×${a - 1}/2`, [
        `كم عدد أزواج العناصر المختلفة الممكنة من ${a} عناصر (توافيق C(${a},2))؟`,
        `Nombre de paires distinctes parmi ${a} éléments ?`,
        `How many distinct pairs from ${a} items?`], {});
      break;
    }
    for (const n of range(4, 25)) {
      emit(8, n * (n - 1) * (n - 2) / 6, `${n}×${n - 1}×${n - 2}/6`, [
        `ما قيمة التوافيق C(${n},3)؟`, `Que vaut C(${n},3) ?`, `What is C(${n},3)?`], {});
    }
    for (const a of range(2, 15)) for (const b of range(2, 15)) for (const total of [300, 600, 900, 1200]) {
      if ((total * a) % (a + b) !== 0) continue;
      emit(7, (total * a) / (a + b), `${total}×${a}/${a + b}`, [
        `قُسّم مبلغ ${total} دينار بين شخصين بنسبة ${a}:${b}. كم نصيب الأول؟`,
        `${total} dinars partagés dans le rapport ${a}:${b}. Part du premier ?`,
        `${total} dinars split in ratio ${a}:${b}. First share?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    for (const v1 of [40, 60, 80, 100]) for (const v2 of [20, 30, 50, 70]) for (const t of [1, 2, 3, 5]) {
      emit(7, (v1 + v2) * t, `(${v1}+${v2})×${t}`, [
        `سيارتان تسيران باتجاهين متعاكسين بسرعتين ${v1} و${v2} كم/ساعة. كم تبعدان بعد ${t} ${t === 1 ? 'ساعة' : 'ساعات'}؟`,
        `Deux voitures en sens opposés à ${v1} et ${v2} km/h. Distance après ${t} h ?`,
        `Two cars drive in opposite directions at ${v1} and ${v2} km/h. Distance apart after ${t} hour(s)?`], { u: [' كم', ' km', ' km'] });
    }
    for (const a of range(11, 60, 7)) for (const d of range(3, 15, 4)) {
      const s = [a, a + d, a + 2 * d, a + 3 * d];
      emit(6, a + 4 * d, `${a}+4×${d}`, [
        `ما العدد التالي في المتتالية الحسابية: ${s.join('، ')}، …؟`,
        `Suite arithmétique : ${s.join(', ')}, … ?`,
        `Arithmetic sequence: ${s.join(', ')}, …?`], {});
      emit(7, (10 / 2) * (2 * a + 9 * d), `5×(2×${a}+9×${d})`, [
        `متتالية حسابية حدها الأول ${a} وفرقها ${d}. ما مجموع حدودها العشرة الأولى؟`,
        `Suite arithmétique : premier terme ${a}, raison ${d}. Somme des 10 premiers termes ?`,
        `Arithmetic sequence: first term ${a}, difference ${d}. Sum of first 10 terms?`], {});
    }
  }
  const SRC_ECON = ['الاقتصاد — حسابات مالية أساسية', 'Économie — calculs financiers', 'Economics — financial calculations'];
  { const emit = F('economics', 'المالية', SRC_ECON, 5);
    for (const salary of [30000, 45000, 60000, 80000, 100000, 150000]) {
      emit(4, salary * 12, `${salary}×12`, [
        `راتب شهري ${salary} دينار. كم الدخل السنوي؟`,
        `Salaire mensuel ${salary} dinars. Revenu annuel ?`,
        `Monthly salary ${salary} dinars. Annual income?`], { u: [' دينار', ' dinars', ' dinars'] });
      for (const p of [10, 20, 25, 30]) {
        emit(6, (salary * p) / 100, `${salary}×${p}%`, [
          `راتب ${salary} دينار، يُدَّخر منه ${p}% شهرياً. كم يُدَّخر شهرياً؟`,
          `Salaire ${salary} dinars, épargne ${p} %. Montant mensuel épargné ?`,
          `Salary ${salary} dinars, saving ${p}% monthly. Monthly savings?`], { u: [' دينار', ' dinars', ' dinars'] });
      }
    }
    for (const goal of [60000, 120000, 240000, 600000]) for (const monthly of [5000, 10000, 15000, 20000, 30000]) {
      emit(6, goal / monthly, `${goal}/${monthly}`, [
        `هدف ادخار ${goal} دينار بادخار ${monthly} دينار شهرياً. كم شهراً يلزم؟`,
        `Objectif ${goal} dinars, épargne ${monthly}/mois. Combien de mois ?`,
        `Savings goal ${goal} dinars, saving ${monthly}/month. How many months?`], { u: [' شهر', ' mois', ' months'] });
    }
    for (const total of [120000, 240000, 360000, 600000, 1200000]) for (const months of [12, 24, 36, 48, 60]) {
      emit(6, total / months, `${total}/${months}`, [
        `قرض يُسدد بمبلغ إجمالي ${total} دينار على ${months} قسطاً شهرياً متساوياً. كم قيمة القسط؟`,
        `Prêt total ${total} dinars en ${months} mensualités égales. Montant mensuel ?`,
        `Loan total ${total} dinars over ${months} equal monthly payments. Monthly payment?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    for (const kg of [0.5, 1, 2, 2.5, 5]) for (const price of [80, 120, 150, 200, 300, 450]) {
      emit(5, kg * price, `${kg}×${price}`, [
        `كيلوغرام من سلعة بسعر ${price} دينار. كم ثمن ${kg} كغ؟`,
        `Produit à ${price} dinars/kg. Prix de ${kg} kg ?`,
        `An item costs ${price} dinars/kg. Price of ${kg} kg?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    const emitT = F('economics', 'التجارة الدولية', SRC_ECON, 5);
    for (const amount of [100, 250, 500, 750, 1000, 2000]) for (const rate of [0.9, 1.1, 1.25, 1.5]) {
      emitT(7, amount * rate, `${amount}×${rate}`, [
        `سعر صرف افتراضي: 1 يورو = ${rate} دولار. كم دولاراً تساوي ${amount} يورو؟`,
        `Change fictif : 1 € = ${rate} $. ${amount} € en dollars ?`,
        `Hypothetical rate: 1 euro = ${rate} dollars. ${amount} euros in dollars?`], { u: [' دولار', ' $', ' dollars'], step: 10 });
    }
  }
  const SRC_TECH = ['علوم الحاسوب — أساسيات الأنظمة والبيانات', 'Informatique — systèmes et données', 'Computer science — systems and data'];
  { const emit = F('technology', 'البرمجة', SRC_TECH, 5);
    for (const n of range(5, 60, 5)) for (const m of range(4, 40, 4)) {
      emit(6, n * m, `${n}×${m}`, [
        `حلقتان متداخلتان في برنامج: الخارجية ${n} مرة والداخلية ${m} مرة. كم مرة ينفذ جسم الحلقة الداخلية؟`,
        `Boucles imbriquées : ${n} × ${m}. Combien d'exécutions du corps interne ?`,
        `Nested loops: outer ${n}, inner ${m}. How many inner-body executions?`], {});
    }
    for (const n of range(10, 200, 10)) {
      emit(7, n * (n + 1) / 2, `${n}×${n + 1}/2`, [
        `برنامج يجمع الأعداد من 1 إلى ${n}. ما الناتج؟`,
        `Programme qui additionne de 1 à ${n}. Résultat ?`,
        `A program sums 1 to ${n}. Result?`], {});
    }
    const emitC = F('technology', 'الحاسوب', SRC_TECH, 5);
    for (const ghz of [1, 2, 2.5, 3, 3.5, 4, 5]) {
      emitC(7, ghz * 1000, `${ghz}×1000`, [
        `معالج تردده ${ghz} غيغاهرتز. كم مليون دورة في الثانية؟`,
        `Processeur à ${ghz} GHz. Millions de cycles/seconde ?`,
        `CPU at ${ghz} GHz. Million cycles per second?`], { step: 250 });
    }
    for (const photos of [100, 500, 1000, 2000, 5000]) for (const mb of [2, 3, 4, 5, 8]) {
      emitC(6, (photos * mb) / 1000, `${photos}×${mb}/1000`, [
        `${photos} صورة، حجم كل صورة ${mb} ميغابايت. ما الحجم الكلي بالغيغابايت (1000 ميغابايت = 1 غيغابايت)؟`,
        `${photos} photos de ${mb} Mo. Taille totale en Go ?`,
        `${photos} photos of ${mb} MB each. Total size in GB?`], { u: [' غيغابايت', ' Go', ' GB'], step: 0.5 });
    }
    for (const n of range(130, 250, 6)) {
      emitC(8, n.toString(2), n.toString(2), [
        `ما تمثيل العدد العشري ${n} بالنظام الثنائي؟`,
        `Écriture binaire de ${n} ?`, `Binary representation of ${n}?`],
        { pool: [(n + 1).toString(2), (n - 1).toString(2), (n + 2).toString(2), (n * 2).toString(2), String(n)] });
    }
  }
  const SRC_GEO = ['الجغرافيا — مسافات وكثافة ومناطق زمنية', 'Géographie — distances et densité', 'Geography — distances and density'];
  { const emit = F('geography', 'الخرائط', SRC_GEO, 5);
    for (const deg of [1, 2, 3, 5, 10, 15, 20, 30, 45, 90]) {
      emit(7, deg * 111, `${deg}×111`, [
        `درجة عرض واحدة تقارب 111 كم. كم كم تساوي ${deg} ${deg === 1 ? 'درجة' : 'درجات'} عرض تقريباً؟`,
        `1 degré de latitude ≈ 111 km. Pour ${deg} degrés ?`,
        `One degree of latitude is about 111 km. For ${deg} degrees?`], { u: [' كم', ' km', ' km'] });
    }
    for (const pop of [200000, 800000, 2000000, 8000000, 20000000]) for (const growth of [1, 2, 3, 5]) {
      emit(7, pop + (pop * growth) / 100, `${pop}+${growth}%`, [
        `سكان مدينة ${pop} نسمة ونموهم السنوي ${growth}%. كم يصبح عددهم بعد سنة؟`,
        `Ville de ${pop} habitants, croissance ${growth} %/an. Population après un an ?`,
        `City of ${pop} people growing ${growth}% a year. Population after one year?`], { u: [' نسمة', ' habitants', ' people'] });
    }
    for (const dist of [300, 600, 900, 1200, 2400, 4800]) for (const v of [60, 80, 100, 120, 300, 600, 800]) {
      if (dist / v < 0.5) continue;
      emit(6, Math.round((dist / v) * 100) / 100, `${dist}/${v}`, [
        `مسافة ${dist} كم تُقطع بسرعة متوسطة ${v} كم/ساعة. كم ساعة تستغرق؟`,
        `Distance ${dist} km à ${v} km/h. Durée en heures ?`,
        `Distance ${dist} km at ${v} km/h. How many hours?`], { u: [' ساعة', ' h', ' hours'], step: 0.5 });
    }
  }
  { const emit = F('algeria', 'الاقتصاد الجزائري', ['حسابات بالدينار الجزائري — سياقات يومية', 'Calculs en dinars', 'Algerian dinar calculations'], 5);
    for (const km of [100, 200, 300, 500, 800, 1000]) for (const cons of [5, 6, 7, 8, 10]) {
      emit(7, (km * cons) / 100, `${km}×${cons}/100`, [
        `سيارة تستهلك ${cons} لترات وقود لكل 100 كم. كم لتراً تحتاج لرحلة ${km} كم؟`,
        `Voiture : ${cons} L/100 km. Pour ${km} km ?`,
        `A car uses ${cons} litres per 100 km. For ${km} km?`], { u: [' لتر', ' L', ' litres'], step: 5 });
    }
    for (const rent of [20000, 30000, 40000, 50000, 60000]) {
      emit(5, rent * 12, `${rent}×12`, [
        `كراء شهري ${rent} دينار. كم الكراء السنوي؟`,
        `Loyer mensuel ${rent} dinars. Loyer annuel ?`,
        `Monthly rent ${rent} dinars. Annual rent?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    for (const price of [90, 110, 130, 160, 190, 220, 260, 310]) for (const qty of [7, 9, 11, 13, 15, 20, 25]) {
      emit(4, price * qty, `${price}×${qty}`, [
        `سلعة ثمنها ${price} دينار. كم ثمن ${qty} منها؟`,
        `Article à ${price} dinars. Prix de ${qty} ?`,
        `Item at ${price} dinars. Cost of ${qty}?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
  }
  { const emit = F('sport', 'ألعاب القوى', ['الاتحاد الدولي لألعاب القوى World Athletics', 'World Athletics', 'World Athletics'], 5);
    for (const dist of [5000, 10000, 21000, 42000]) for (const pace of [4, 5, 6, 7]) {
      emit(7, (dist / 1000) * pace, `${dist / 1000}×${pace}`, [
        `عدّاء يجري ${dist} متر بإيقاع ${pace} دقائق للكيلومتر. كم دقيقة يستغرق؟`,
        `Course de ${dist} m à ${pace} min/km. Durée en minutes ?`,
        `Running ${dist} m at ${pace} minutes per km. How many minutes?`], { u: [' دقيقة', ' minutes', ' minutes'] });
    }
    const emitS = F('sport', 'السباحة', ['الاتحاد الدولي للسباحة World Aquatics', 'World Aquatics', 'World Aquatics'], 5);
    for (const pool of [25, 50]) for (const dist of [100, 200, 400, 800, 1500]) {
      emitS(5, dist / pool, `${dist}/${pool}`, [
        `سباق سباحة ${dist} متر في مسبح طوله ${pool} متراً. كم طولاً (ذهاباً) يسبح المتسابق؟`,
        `Course de ${dist} m en bassin de ${pool} m. Nombre de longueurs ?`,
        `A ${dist} m swim in a ${pool} m pool. How many lengths?`], {});
    }
    const emitF = F('sport', 'كرة القدم', ['قوانين كرة القدم — نظام النقاط', 'Règles du football', 'Football rules'], 6);
    for (const played of range(10, 38, 4)) for (const w of range(0, 20, 4)) {
      if (w > played) continue;
      emitF(6, (38 - played) * 3, `(${38}−${played})×3`, [
        `بطولة من 38 جولة، لعب فريق ${played} مباراة. ما أقصى نقاط يمكنه جمعها من المباريات المتبقية؟`,
        `Championnat de 38 journées, ${played} jouées. Points max restants ?`,
        `38-round league, ${played} played. Maximum points still available?`], { u: [' نقطة', ' points', ' points'] });
      break;
    }
  }
  { const emit = F('culture', 'المعرفة اليومية', ['حسابات يومية — عمر وتقويم وطبخ', 'Calculs du quotidien', 'Everyday calculations'], 5);
    for (const birth of [1960, 1970, 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020]) {
      emit(3, 2026 - birth, `2026−${birth}`, [
        `شخص وُلد سنة ${birth}. كم عمره في سنة 2026 (بعد عيد ميلاده)؟`,
        `Né en ${birth}. Âge en 2026 ?`, `Born in ${birth}. Age in 2026?`], { u: [' سنة', ' ans', ' years'] });
    }
    for (const dozen of [2, 3, 4, 5, 6, 8, 10, 12]) {
      emit(3, dozen * 12, `${dozen}×12`, [
        `كم بيضة في ${dozen} دزينات؟`, `Combien d'œufs dans ${dozen} douzaines ?`, `How many eggs in ${dozen} dozen?`], { u: [' بيضة', ' œufs', ' eggs'] });
    }
    for (const base of [100, 200, 250, 400, 500]) for (const factor of [1.5, 2, 2.5, 3, 4]) {
      emit(5, base * factor, `${base}×${factor}`, [
        `وصفة تحتاج ${base} غرام دقيق، وتريد مضاعفتها ${factor} مرات. كم غراماً تحتاج؟`,
        `Recette : ${base} g de farine, multipliée par ${factor}. Quantité ?`,
        `Recipe needs ${base} g flour, scaled by ${factor}. How much?`], { u: [' غرام', ' g', ' g'] });
    }
    const emitH = F('history', 'الشخصيات التاريخية', ['التاريخ — حساب السنوات', 'Histoire — calculs d\'années', 'History — year calculations'], 5);
    for (const year of [622, 711, 1258, 1453, 1492, 1789, 1830, 1914, 1945, 1962, 1969, 2001, 2020]) {
      emitH(5, 2026 - year, `2026−${year}`, [
        `كم سنة مرت من سنة ${year} إلى سنة 2026؟`,
        `Combien d'années de ${year} à 2026 ?`,
        `How many years from ${year} to 2026?`], { u: [' سنة', ' ans', ' years'] });
    }
    const emitArt = F('arts', 'الأدب', ['الأدب والنشر — حسابات قراءة', 'Littérature — lecture', 'Literature — reading'], 5);
    for (const chapters of [10, 12, 15, 20, 24, 30]) for (const pages of [8, 10, 12, 15, 20]) {
      emitArt(4, chapters * pages, `${chapters}×${pages}`, [
        `رواية فيها ${chapters} فصلاً، متوسط كل فصل ${pages} صفحة. كم صفحة في الرواية تقريباً؟`,
        `Roman de ${chapters} chapitres de ${pages} pages en moyenne. Total ?`,
        `A novel has ${chapters} chapters averaging ${pages} pages. Total pages?`], { u: [' صفحة', ' pages', ' pages'] });
    }
    const emitLaw = F('law', 'السياسة', ['القانون والسياسة — حسابات انتخابية', 'Droit et politique', 'Law and politics'], 5);
    for (const registered of [10000, 50000, 100000, 500000, 1000000]) for (const turnout of [35, 40, 45, 50, 60, 70, 80]) {
      emitLaw(6, (registered * turnout) / 100, `${registered}×${turnout}%`, [
        `مسجلون في الانتخابات ${registered} ونسبة المشاركة ${turnout}%. كم شخصاً صوّت؟`,
        `Inscrits : ${registered}, participation ${turnout} %. Votants ?`,
        `Registered voters ${registered}, turnout ${turnout}%. How many voted?`], { u: [' شخص', ' votants', ' voters'] });
    }
    const emitIsl = F('islam', 'علوم القرآن', ['المصحف الشريف — أجزاء وصفحات', 'Le Coran — juz et pages', 'The Qur\'an — ajza and pages'], 5);
    for (const perDay of [1, 2, 4, 5, 10, 20]) {
      emitIsl(5, 604 / perDay === Math.floor(604 / perDay) ? 604 / perDay : Math.ceil(604 / perDay), `604/${perDay}`, [
        `مصحف المدينة 604 صفحات تقريباً. إذا قرأت ${perDay} ${perDay === 1 ? 'صفحة' : 'صفحات'} يومياً، في كم يوم تختمه تقريباً (تقريباً للأعلى)؟`,
        `Mushaf de 604 pages, ${perDay} page(s)/jour. Jours pour le terminer ?`,
        `A 604-page mushaf, reading ${perDay} page(s) a day. Days to finish (rounded up)?`], { u: [' يوم', ' jours', ' days'] });
    }
    for (const amount of [50000, 100000, 200000, 400000, 1000000, 2000000]) {
      emitIsl(7, amount * 0.025, `${amount}×2.5%`, [
        `مال بلغ النصاب وحال عليه الحول مقداره ${amount} دينار. كم زكاته بنسبة 2.5%؟`,
        `Zakat de 2,5 % sur ${amount} dinars. Montant ?`,
        `Zakat at 2.5% on ${amount} dinars. Amount?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
  }

  // ===== extra volume families (ar-heavy) =====
  { const emit = F('sciences', 'الرياضيات', SRC_MATH, 8);
    for (const a of range(137, 987, 29)) for (const b of range(149, 995, 41)) {
      emit(3, a + b, `${a}+${b}`, [`احسب: ${a} + ${b} = ؟`, `Calculez : ${a} + ${b} = ?`, `Calculate: ${a} + ${b} = ?`], {});
      if (a > b) emit(3, a - b, `${a}−${b}`, [`احسب: ${a} − ${b} = ؟`, `Calculez : ${a} − ${b} = ?`, `Calculate: ${a} − ${b} = ?`], {});
    }
    for (const a of range(13, 97, 4)) for (const b of range(13, 89, 6)) {
      emit(7, a * b, `${a}×${b}`, [`احسب: ${a} × ${b} = ؟`, `Calculez : ${a} × ${b} = ?`, `Calculate: ${a} × ${b} = ?`], {});
    }
    for (const b of range(4, 25)) for (const q of range(15, 120, 9)) {
      emit(6, q, `${b * q}/${b}`, [`احسب: ${b * q} ÷ ${b} = ؟`, `Calculez : ${b * q} ÷ ${b} = ?`, `Calculate: ${b * q} ÷ ${b} = ?`], {});
    }
    for (const base of range(3, 20)) for (const h of range(2, 18, 2)) {
      emit(6, base * h / 2, `${base}×${h}/2`, [
        `مثلث قاعدته ${base} سم وارتفاعه ${h} سم. ما مساحته؟`,
        `Triangle : base ${base} cm, hauteur ${h} cm. Aire ?`,
        `Triangle base ${base} cm, height ${h} cm. Area?`], { u: [' سم²', ' cm²', ' cm²'] });
    }
    for (const a of range(2, 14)) for (const x of range(2, 20, 2)) for (const b of range(1, 30, 7)) {
      emit(7, x, `(${a * x + b}−${b})/${a}`, [
        `حل المعادلة: ${a}س + ${b} = ${a * x + b}. ما قيمة س؟`,
        `Résolvez : ${a}x + ${b} = ${a * x + b}. x = ?`,
        `Solve: ${a}x + ${b} = ${a * x + b}. x = ?`], {});
    }
    for (const start of range(2, 12)) for (const r of [2, 3]) {
      const s = [0, 1, 2, 3].map((i) => start * Math.pow(r, i));
      emit(7, start * Math.pow(r, 4), `${start}×${r}^4`, [
        `متتالية هندسية: ${s.join('، ')}، … ما الحد التالي؟`,
        `Suite géométrique : ${s.join(', ')}, … ?`,
        `Geometric sequence: ${s.join(', ')}, …?`], {});
    }
    for (const p of [12, 18, 24, 36, 48, 64, 72, 84, 96]) for (const a of [150, 250, 350, 450, 550, 750, 950, 1500, 2500]) {
      emit(6, (p * a) / 100, `${p}%×${a}`, [
        `ما قيمة ${p}% من ${a}؟`, `Que vaut ${p} % de ${a} ?`, `What is ${p}% of ${a}?`], {});
    }
  }
  { const emit = F('ai', 'التعلم الآلي', SRC_AI, 8);
    for (const tp of range(35, 95, 5)) for (const fp of [2, 6, 11, 16, 22]) for (const fn of [3, 8, 13, 19]) for (const tn of [40, 60, 80]) {
      const total = tp + fp + fn + tn;
      emit(7, Math.round(((tp + tn) / total) * 1000) / 10, `(${tp}+${tn})/${total}×100`, [
        `مصنّف ثنائي: TP=${tp}، FP=${fp}، FN=${fn}، TN=${tn}. ما دقته Accuracy بالنسبة المئوية؟`,
        `Classifieur binaire : TP=${tp}, FP=${fp}, FN=${fn}, TN=${tn}. Exactitude en % ?`,
        `Binary classifier: TP=${tp}, FP=${fp}, FN=${fn}, TN=${tn}. Accuracy in %?`], { u: PCT, max: 100, step: 2 });
    }
    const emitT = F('ai', 'تطبيقات الذكاء الاصطناعي', SRC_AI, 6);
    for (const items of [1000, 5000, 10000, 50000, 100000]) for (const sec of [2, 3, 5, 10]) {
      emitT(6, Math.round((items * sec) / 3600 * 100) / 100, `${items}×${sec}/3600`, [
        `تصنيف ${items} صورة يدوياً بمعدل ${sec} ثوانٍ للصورة. كم ساعة يحتاج؟`,
        `Étiquetage de ${items} images à ${sec} s/image. Combien d'heures ?`,
        `Labelling ${items} images at ${sec} seconds each. How many hours?`], { u: [' ساعة', ' h', ' hours'], step: 1 });
    }
  }
  { const emit = F('economics', 'المالية', SRC_ECON, 8);
    for (const price of range(150, 1950, 150)) for (const d of [8, 12, 18, 22, 28, 35, 45]) {
      emit(5, price - (price * d) / 100, `${price}−${d}%`, [
        `منتج سعره ${price} دينار بتخفيض ${d}%. ما السعر بعد التخفيض؟`,
        `Produit à ${price} dinars, remise ${d} %. Prix final ?`,
        `Product at ${price} dinars, ${d}% off. Final price?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    for (const capital of [5000, 15000, 30000, 75000, 150000, 300000]) for (const rate of [4, 6, 7, 9, 12]) for (const years of [2, 4, 6, 10]) {
      emit(7, (capital * rate * years) / 100, `${capital}×${rate}%×${years}`, [
        `فائدة بسيطة: رأس مال ${capital} دينار بنسبة ${rate}% سنوياً لمدة ${years} سنوات. كم الفائدة؟`,
        `Intérêt simple : ${capital} dinars à ${rate} % pendant ${years} ans. Intérêt ?`,
        `Simple interest: ${capital} dinars at ${rate}% for ${years} years. Interest?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
  }
  { const emit = F('technology', 'الحاسوب', SRC_TECH, 8);
    for (const size of [200, 400, 800, 1600, 3200, 6400]) for (const speed of [4, 8, 16, 25, 40, 80]) {
      emit(7, size / speed, `${size}/${speed}`, [
        `نقل ملف ${size} ميغابايت بسرعة ${speed} ميغابايت/ثانية. كم ثانية؟`,
        `Transfert de ${size} Mo à ${speed} Mo/s. Secondes ?`,
        `Transferring ${size} MB at ${speed} MB/s. Seconds?`], { u: [' ثانية', ' s', ' seconds'] });
    }
    for (const n of range(7, 200, 9)) {
      emit(8, n.toString(16).toUpperCase(), n.toString(16).toUpperCase(), [
        `حوّل العدد العشري ${n} إلى النظام الست عشري.`,
        `Convertissez ${n} en hexadécimal.`, `Convert ${n} to hexadecimal.`],
        { pool: [(n + 1).toString(16).toUpperCase(), (n - 1).toString(16).toUpperCase(), (n + 16).toString(16).toUpperCase(), (n + 10).toString(16).toUpperCase(), n.toString(2)] });
    }
  }
  { const emit = F('data', 'الإحصاء الوصفي', SRC_DATA, 8);
    for (const a of range(3, 90, 7)) for (const step of [3, 5, 7, 9]) {
      const s = [a, a + step, a + 2 * step, a + 3 * step, a + 4 * step, a + 5 * step];
      emit(6, a + 2.5 * step, `(${s.join('+')})/6`, [
        `احسب متوسط القيم: ${s.join('، ')}.`,
        `Moyenne de : ${s.join(', ')} ?`, `Mean of: ${s.join(', ')}?`], { step: 2 });
      emit(6, a + 2.5 * step, 'متوسط القيمتين الوسطيين', [
        `ما وسيط القيم المرتبة: ${s.join('، ')}؟`,
        `Médiane de : ${s.join(', ')} ?`, `Median of: ${s.join(', ')}?`], { step: 2 });
    }
  }
  { const emit = F('geography', 'الخرائط', SRC_GEO, 6);
    for (const scale of [20000, 40000, 75000, 150000, 500000]) for (const cm of [3, 6, 7, 9, 12, 15, 25]) {
      emit(7, (scale * cm) / 100000, `${scale}×${cm}/100000`, [
        `مقياس خريطة 1:${scale} ومسافة مقاسة ${cm} سم. المسافة الحقيقية بالكيلومتر؟`,
        `Échelle 1:${scale}, distance mesurée ${cm} cm. Distance réelle en km ?`,
        `Map scale 1:${scale}, measured ${cm} cm. Real distance in km?`], { u: [' كم', ' km', ' km'] });
    }
    const emitA = F('algeria', 'الاقتصاد الجزائري', ['حسابات بالدينار الجزائري', 'Calculs en dinars', 'Algerian dinar calculations'], 6);
    for (const price of range(70, 970, 90)) for (const qty of [6, 8, 9, 12, 14, 16, 18, 24]) {
      emitA(4, price * qty, `${price}×${qty}`, [
        `ثمن وحدة ${price} ديناراً. ما ثمن ${qty} وحدة؟`,
        `Prix unitaire ${price} dinars. Prix de ${qty} unités ?`,
        `Unit price ${price} dinars. Price of ${qty} units?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
  }
  { const emit = F('cyber', 'كلمات المرور والتشفير', SRC_CYBER, 6);
    for (const len of [3, 4, 5, 6]) {
      emit(8, Math.pow(36, len), `36^${len}`, [
        `كلمة مرور من ${len} رموز من أبجدية 36 رمزاً (أحرف صغيرة وأرقام). كم تركيبة؟`,
        `Mot de passe de ${len} caractères parmi 36. Combinaisons ?`,
        `Password of ${len} characters from 36 symbols. Combinations?`], {});
    }
    for (const rate of [1000, 10000, 100000, 1000000]) for (const combos of [1000000, 10000000, 100000000]) {
      emit(8, combos / rate, `${combos}/${rate}`, [
        `هجوم قوة غاشمة بسرعة ${rate} محاولة/ثانية على فضاء ${combos} تركيبة. كم ثانية للتجربة الكاملة؟`,
        `Force brute à ${rate} essais/s sur ${combos} combinaisons. Secondes ?`,
        `Brute force at ${rate} tries/s over ${combos} combinations. Seconds?`], { u: [' ثانية', ' s', ' seconds'] });
    }
    const emitS = F('space', 'رحلات الفضاء', SRC_SPACE, 6);
    for (const v of [7.8, 11.2, 16.7]) for (const t of [60, 600, 3600, 86400]) {
      emitS(7, Math.round(v * t), `${v}×${t}`, [
        `مركبة بسرعة ${v} كم/ثانية لمدة ${t} ثانية. كم كم تقطع؟`,
        `Vaisseau à ${v} km/s pendant ${t} s. Distance ?`,
        `Spacecraft at ${v} km/s for ${t} s. Distance?`], { u: [' كم', ' km', ' km'] });
    }
    const emitH = F('health', 'الرياضة والصحة', SRC_HEALTH, 6);
    for (const km of [2, 3, 5, 8, 10, 15, 20]) for (const pace of [5, 6, 7, 8, 10]) {
      emitH(6, km * pace, `${km}×${pace}`, [
        `مشي ${km} كم بإيقاع ${pace} دقائق للكيلومتر. كم دقيقة؟`,
        `Marche de ${km} km à ${pace} min/km. Minutes ?`,
        `Walking ${km} km at ${pace} minutes per km. Minutes?`], { u: [' دقيقة', ' minutes', ' minutes'] });
    }
    const emitE = F('environment', 'الطاقات المتجددة', SRC_ENV, 6);
    for (const w of [60, 100, 150, 200, 300]) for (const h of [3, 6, 9, 12]) for (const days of [30, 365]) {
      emitE(7, Math.round((w * h * days) / 1000 * 10) / 10, `${w}×${h}×${days}/1000`, [
        `مصباح ${w} واط يعمل ${h} ساعات يومياً لمدة ${days} يوماً. كم كيلوواط ساعة يستهلك؟`,
        `Lampe de ${w} W, ${h} h/jour pendant ${days} jours. kWh ?`,
        `${w} W lamp, ${h} hours/day for ${days} days. kWh used?`], { u: [' كيلوواط ساعة', ' kWh', ' kWh'], step: 5 });
    }
  }


  { const emit = F('sport', 'كرة القدم', ['قوانين كرة القدم — نظام النقاط', 'Règles du football', 'Football rules'], 6);
    for (const w of range(1, 30, 2)) for (const d of range(0, 18, 2)) {
      emit(5, w * 3 + d, `${w}×3+${d}`, [
        `فريق فاز ${w} ${w === 1 ? 'مرة' : 'مرات'} وتعادل ${d} ${d === 1 ? 'مرة' : 'مرات'}. كم نقطة لديه؟ (فوز=3، تعادل=1)`,
        `Équipe : ${w} victoires, ${d} nuls. Points ?`,
        `Team: ${w} wins, ${d} draws. Points?`], { u: [' نقطة', ' points', ' points'] });
    }
    const emitC = F('culture', 'الألغاز', ['ألغاز حسابية ومنطقية', 'Énigmes mathématiques', 'Math puzzles'], 6);
    for (const a of range(3, 40, 3)) for (const b of range(2, 25, 4)) {
      emitC(6, a, `(${a * b + a}−${a})/${b}`, [
        `لغز حسابي: عدد إذا ضربته في ${b} ثم أضفت ${a} حصلت على ${a * b + a}. ما العدد؟`,
        `Énigme : un nombre multiplié par ${b} plus ${a} donne ${a * b + a}. Quel nombre ?`,
        `Puzzle: a number times ${b} plus ${a} equals ${a * b + a}. What number?`], {});
    }
  }

  { const emit = F('history', 'التاريخ المعاصر', ['التاريخ — حساب السنوات', 'Histoire — années', 'History — years'], 6);
    for (const y1 of range(1900, 2020, 10)) for (const y2 of range(1910, 2026, 13)) {
      if (y2 <= y1) continue;
      emit(4, y2 - y1, `${y2}−${y1}`, [
        `كم سنة بين عامي ${y1} و${y2}؟`, `Combien d'années entre ${y1} et ${y2} ?`, `How many years between ${y1} and ${y2}?`],
        { u: [' سنة', ' ans', ' years'] });
    }
    const emitA = F('arts', 'السينما', ['السينما — حسابات عرض', 'Cinéma — calculs', 'Cinema — calculations'], 6);
    for (const fps of [24, 25, 30, 60]) for (const sec of [10, 30, 60, 120, 300]) {
      emitA(6, fps * sec, `${fps}×${sec}`, [
        `فيلم يعرض ${fps} إطاراً في الثانية. كم إطاراً في ${sec} ثانية؟`,
        `Film à ${fps} images/seconde. Images en ${sec} s ?`,
        `Film at ${fps} frames per second. Frames in ${sec} s?`], { u: [' إطار', ' images', ' frames'] });
    }
    const emitL = F('law', 'القانون المدني', ['القانون — حسابات مالية وقانونية عامة', 'Droit — calculs généraux', 'Law — general calculations'], 6);
    for (const amount of [10000, 25000, 50000, 100000, 250000]) for (const p of [5, 10, 15, 20, 25]) {
      emitL(6, (amount * p) / 100, `${amount}×${p}%`, [
        `غرامة نسبتها ${p}% من مبلغ ${amount} دينار. كم قيمتها؟`,
        `Amende de ${p} % sur ${amount} dinars. Montant ?`,
        `A fine of ${p}% on ${amount} dinars. Amount?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    const emitI = F('islam', 'العبادات', ['العبادات — حسابات زمنية عامة', 'Pratiques — calculs de temps', 'Worship — time calculations'], 6);
    for (const days of [7, 14, 30, 60, 90, 180, 365]) {
      emitI(3, days * 5, `${days}×5`, [
        `المسلم يصلي 5 صلوات في اليوم. كم صلاة في ${days} يوماً؟`,
        `5 prières par jour. Combien en ${days} jours ?`,
        `Five prayers a day. How many in ${days} days?`], { u: [' صلاة', ' prières', ' prayers'] });
    }
    const emitLang = F('languages', 'لغات العالم', SRC_LANG, 6);
    for (const speakers of [100, 200, 300, 400, 500, 1000, 1500]) for (const p of [10, 20, 25, 50]) {
      emitLang(6, (speakers * p) / 100, `${speakers}×${p}%`, [
        `لغة يتحدثها ${speakers} مليون شخص، ${p}% منهم ناطقون أصليون. كم مليون ناطق أصلي؟`,
        `Langue parlée par ${speakers} millions, ${p} % natifs. Combien de millions ?`,
        `A language has ${speakers} million speakers, ${p}% native. How many million native speakers?`], { u: [' مليون', ' millions', ' million'] });
    }
    const emitAi = F('ai', 'الروبوتات الذكية', SRC_AI, 6);
    for (const speed of [1, 2, 3, 4, 6, 8]) for (const hours of [1, 2, 4, 8, 12, 24]) {
      emitAi(5, speed * hours, `${speed}×${hours}`, [
        `روبوت توصيل يسير بسرعة ${speed} كم/ساعة لمدة ${hours} ${hours === 1 ? 'ساعة' : 'ساعات'}. كم كم يقطع؟`,
        `Robot de livraison à ${speed} km/h pendant ${hours} h. Distance ?`,
        `Delivery robot at ${speed} km/h for ${hours} hour(s). Distance?`], { u: [' كم', ' km', ' km'] });
    }
    const emitD = F('data', 'البيانات الضخمة', SRC_DATA, 6);
    for (const perSec of [10, 50, 100, 500, 1000, 5000]) {
      emitD(6, perSec * 86400, `${perSec}×86400`, [
        `نظام يستقبل ${perSec} حدثاً في الثانية. كم حدثاً في اليوم؟`,
        `Système : ${perSec} événements/seconde. Par jour ?`,
        `System receives ${perSec} events per second. Per day?`], {});
    }
    const emitCy = F('cyber', 'الخصوصية والأمن الرقمي', SRC_CYBER, 6);
    for (const accounts of [200, 400, 800, 1600, 3200]) for (const p of [15, 35, 45, 55, 65, 75, 85]) {
      emitCy(5, (accounts * p) / 100, `${accounts}×${p}%`, [
        `من بين ${accounts} حساب، ${p}% محمية بكلمات مرور قوية. كم حساباً محمياً؟`,
        `Sur ${accounts} comptes, ${p} % avec mot de passe fort. Combien ?`,
        `Of ${accounts} accounts, ${p}% have strong passwords. How many?`], {});
    }
    const emitSp = F('space', 'القمر والكسوف والخسوف', SRC_SPACE, 6);
    for (const months of [3, 6, 9, 12, 24, 36]) {
      emitSp(5, Math.round(months * 29.5 * 10) / 10, `${months}×29.5`, [
        `كم يوماً في ${months} شهراً قمرياً (الشهر ≈ 29.5 يوم)؟`,
        `Combien de jours dans ${months} mois lunaires (29,5 j) ?`,
        `How many days in ${months} lunar months (29.5 days each)?`], { u: [' يوم', ' jours', ' days'], step: 10 });
    }
    const emitHe = F('health', 'جسم الإنسان', SRC_HEALTH, 6);
    for (const bpm of [55, 62, 68, 78, 85, 95, 100]) {
      emitHe(5, bpm * 60, `${bpm}×60`, [
        `نبض قلب ${bpm} في الدقيقة. كم نبضة في الساعة؟`,
        `Pouls de ${bpm}/minute. Battements par heure ?`,
        `Heart rate ${bpm} per minute. Beats per hour?`], { u: [' نبضة', ' battements', ' beats'] });
    }
    const emitEn = F('environment', 'إعادة التدوير', SRC_ENV, 6);
    for (const bottles of [50, 100, 200, 400, 1000]) for (const grams of [20, 25, 30, 40, 50]) {
      emitEn(6, (bottles * grams) / 1000, `${bottles}×${grams}/1000`, [
        `${bottles} قارورة بلاستيكية وزن كل منها ${grams} غراماً. ما وزنها الكلي بالكيلوغرام؟`,
        `${bottles} bouteilles de ${grams} g. Poids total en kg ?`,
        `${bottles} plastic bottles of ${grams} g each. Total weight in kg?`], { u: [' كغ', ' kg', ' kg'], step: 1 });
    }
  }

  { const emit = F('sciences', 'الرياضيات', SRC_MATH, 8);
    for (const a of range(151, 951, 43)) for (const b of range(167, 997, 59)) {
      emit(4, a + b, `${a}+${b}`, [`أوجد مجموع العددين ${a} و${b}.`, `Somme de ${a} et ${b} ?`, `Sum of ${a} and ${b}?`], {});
      if (a > b) emit(4, a - b, `${a}−${b}`, [`أوجد الفرق بين العددين ${a} و${b}.`, `Différence entre ${a} et ${b} ?`, `Difference between ${a} and ${b}?`], {});
    }
    for (const a of range(17, 95, 6)) for (const b of range(7, 45, 7)) {
      emit(7, a * b, `${a}×${b}`, [`أوجد حاصل ضرب ${a} في ${b}.`, `Produit de ${a} par ${b} ?`, `Product of ${a} and ${b}?`], {});
    }
    for (const a of range(4, 40, 3)) for (const b of range(3, 30, 4)) {
      emit(6, a * a + b * b, `${a}²+${b}²`, [
        `ما قيمة ${a}² + ${b}²؟`, `Que vaut ${a}² + ${b}² ?`, `What is ${a}² + ${b}²?`], {});
    }
    const emitAi = F('ai', 'التعلم الآلي', SRC_AI, 8);
    for (const tp of range(45, 98, 7)) for (const fn of [2, 5, 9, 15, 21]) {
      emitAi(8, Math.round((tp / (tp + fn)) * 1000) / 10, `${tp}/(${tp}+${fn})×100`, [
        `نموذج كشف ${tp} حالة إيجابية صحيحة وأخطأ ${fn} حالة إيجابية (FN). ما استدعاؤه Recall بالنسبة المئوية؟`,
        `Modèle : TP=${tp}, FN=${fn}. Rappel en % ?`,
        `Model: TP=${tp}, FN=${fn}. Recall in %?`], { u: PCT, max: 100, step: 2 });
    }
    const emitEc = F('economics', 'التسويق', SRC_ECON, 6);
    for (const visitors of [1000, 2000, 5000, 10000, 20000, 50000]) for (const conv of [1, 2, 3, 5, 8, 10]) {
      emitEc(6, (visitors * conv) / 100, `${visitors}×${conv}%`, [
        `موقع تجاري زاره ${visitors} شخص ونسبة التحويل ${conv}%. كم عملية شراء؟`,
        `Site : ${visitors} visiteurs, conversion ${conv} %. Achats ?`,
        `Store site: ${visitors} visitors, ${conv}% conversion. Purchases?`], {});
    }
    const emitTe = F('technology', 'الهواتف الذكية', SRC_TECH, 6);
    for (const mah of [3000, 4000, 4500, 5000, 6000]) for (const draw of [250, 500, 750, 1000]) {
      emitTe(6, mah / draw, `${mah}/${draw}`, [
        `بطارية هاتف ${mah} مللي أمبير ساعة واستهلاك ${draw} مللي أمبير. كم ساعة تعمل تقريباً؟`,
        `Batterie ${mah} mAh, consommation ${draw} mA. Autonomie en heures ?`,
        `Phone battery ${mah} mAh, draw ${draw} mA. Hours of use?`], { u: [' ساعة', ' h', ' hours'], step: 1 });
    }
    const emitDa = F('data', 'الاحتمالات', SRC_DATA, 8);
    for (const fav of range(1, 20)) for (const total of [24, 36, 48, 60, 80, 100]) {
      if (fav >= total) continue;
      emitDa(6, Math.round((fav / total) * 1000) / 10, `${fav}/${total}×100`, [
        `احتمال حدث يقع في ${fav} حالة من ${total} حالة متساوية. ما الاحتمال بالنسبة المئوية؟`,
        `Événement : ${fav} cas sur ${total}. Probabilité en % ?`,
        `An event occurs in ${fav} of ${total} equally likely cases. Probability in %?`], { u: PCT, max: 100, step: 5 });
    }
    const emitGe = F('geography', 'الجغرافيا السياسية', SRC_GEO, 6);
    for (const pop of [1000000, 5000000, 10000000, 45000000]) for (const p of [30, 40, 50, 60, 70, 80]) {
      emitGe(6, (pop * p) / 100, `${pop}×${p}%`, [
        `دولة سكانها ${pop} نسمة، ${p}% منهم في المدن. كم سكان المدن؟`,
        `Pays de ${pop} habitants, ${p} % urbains. Population urbaine ?`,
        `Country of ${pop} people, ${p}% urban. Urban population?`], { u: [' نسمة', ' habitants', ' people'] });
    }
    const emitAl = F('algeria', 'الاقتصاد الجزائري', ['حسابات بالدينار الجزائري', 'Calculs en dinars', 'Algerian dinar calculations'], 6);
    for (const wage of [40000, 55000, 70000, 90000, 120000]) for (const days of [20, 22, 25, 26]) {
      emitAl(7, Math.round(wage / days), `${wage}/${days}`, [
        `أجر شهري ${wage} دينار مقابل ${days} يوم عمل. كم الأجر اليومي تقريباً؟`,
        `Salaire ${wage} dinars pour ${days} jours. Salaire journalier ?`,
        `Monthly wage ${wage} dinars for ${days} work days. Daily wage approx?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    const emitSp = F('sport', 'كرة اليد', ['قوانين كرة اليد IHF', 'Règles IHF handball', 'IHF handball rules'], 6);
    for (const goals of range(15, 40, 3)) for (const shots of [30, 40, 50, 60]) {
      if (goals > shots) continue;
      emitSp(7, Math.round((goals / shots) * 1000) / 10, `${goals}/${shots}×100`, [
        `لاعب كرة يد سجل ${goals} هدفاً من ${shots} تسديدة. ما نسبة نجاحه بالنسبة المئوية؟`,
        `Handballeur : ${goals} buts sur ${shots} tirs. Réussite en % ?`,
        `Handball player: ${goals} goals from ${shots} shots. Success rate in %?`], { u: PCT, max: 100, step: 5 });
    }
  }

  { const emit = F('sciences', 'الرياضيات', SRC_MATH, 8);
    for (const a of range(161, 961, 47)) for (const b of range(173, 997, 61)) {
      emit(4, a + b, `${a}+${b}`, [`جمع العددين ${a} و${b} يساوي؟`, `Addition de ${a} et ${b} ?`, `Adding ${a} and ${b} gives?`], {});
      if (a > b) emit(4, a - b, `${a}−${b}`, [`طرح ${b} من ${a} يساوي؟`, `Soustraction : ${a} − ${b} ?`, `Subtracting ${b} from ${a} gives?`], {});
    }
    for (const a of range(19, 99, 8)) for (const b of range(9, 49, 8)) {
      emit(7, a * b, `${a}×${b}`, [`جداء العددين ${a} و${b} يساوي؟`, `Produit de ${a} et ${b} ?`, `Product of ${a} and ${b}?`], {});
    }
    for (const n of range(21, 80, 3)) {
      emit(7, n * n - n, `${n}×${n}−${n}`, [`ما قيمة ${n}² − ${n}؟`, `Que vaut ${n}² − ${n} ?`, `What is ${n}² − ${n}?`], {});
    }
    const emitAi = F('ai', 'معالجة اللغة الطبيعية', SRC_AI, 6);
    for (const docs of [100, 500, 1000, 5000, 10000]) for (const words of [50, 100, 200, 500]) {
      emitAi(5, docs * words, `${docs}×${words}`, [
        `مجموعة نصوص فيها ${docs} وثيقة، متوسط كل وثيقة ${words} كلمة. كم كلمة إجمالاً؟`,
        `Corpus de ${docs} documents de ${words} mots en moyenne. Total de mots ?`,
        `Corpus of ${docs} documents averaging ${words} words. Total words?`], { u: [' كلمة', ' mots', ' words'] });
    }
    const emitEc = F('economics', 'إدارة الأعمال', SRC_ECON, 6);
    for (const workers of [5, 10, 20, 25, 50, 100]) for (const wage of [40000, 60000, 80000, 100000]) {
      emitEc(5, workers * wage, `${workers}×${wage}`, [
        `شركة فيها ${workers} موظفاً، متوسط راتب كل منهم ${wage} دينار شهرياً. ما كتلة الأجور الشهرية؟`,
        `Entreprise : ${workers} employés à ${wage} dinars en moyenne. Masse salariale mensuelle ?`,
        `Company: ${workers} employees averaging ${wage} dinars. Monthly payroll?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    const emitTe = F('technology', 'وسائل التواصل الاجتماعي', SRC_TECH, 6);
    for (const followers of [1000, 5000, 10000, 50000, 100000, 1000000]) for (const p of [2, 5, 10, 20]) {
      emitTe(6, (followers * p) / 100, `${followers}×${p}%`, [
        `حساب لديه ${followers} متابع، وتفاعل ${p}% منهم مع منشور. كم متفاعلاً؟`,
        `Compte de ${followers} abonnés, engagement ${p} %. Combien ?`,
        `Account with ${followers} followers, ${p}% engagement. How many engaged?`], {});
    }
    const emitDa = F('data', 'قواعد البيانات', SRC_DATA, 6);
    for (const tables of [5, 10, 20, 50]) for (const rows of [1000, 10000, 100000]) {
      emitDa(5, tables * rows, `${tables}×${rows}`, [
        `قاعدة بيانات فيها ${tables} جداول، في كل جدول ${rows} سجل. كم سجلاً إجمالاً؟`,
        `Base de ${tables} tables de ${rows} lignes. Total ?`,
        `Database with ${tables} tables of ${rows} rows each. Total rows?`], { u: [' سجل', ' lignes', ' rows'] });
    }
    const emitGe = F('geography', 'المناخ', SRC_GEO, 6);
    for (const temps of [[20,22,24,26],[15,18,21,24],[30,32,34,36],[5,10,15,20],[25,27,29,31],[10,12,14,16]]) {
      const mean = temps.reduce((a, b) => a + b, 0) / 4;
      emitGe(5, mean, `(${temps.join('+')})/4`, [
        `درجات حرارة أربعة أيام: ${temps.join('، ')}°م. ما متوسطها؟`,
        `Températures : ${temps.join(', ')} °C. Moyenne ?`,
        `Temperatures: ${temps.join(', ')} °C. Mean?`], { u: ['°م', ' °C', ' °C'] });
    }
    const emitAl = F('algeria', 'المعالم السياحية الجزائرية', ['السياحة في الجزائر — حسابات رحلات', 'Tourisme en Algérie', 'Tourism in Algeria'], 6);
    for (const days of [2, 3, 5, 7, 10, 14]) for (const perDay of [3000, 5000, 8000, 10000, 15000]) {
      emitAl(5, days * perDay, `${days}×${perDay}`, [
        `رحلة سياحية داخل الجزائر ${days} ${days === 1 ? 'يوم' : 'أيام'} بميزانية ${perDay} دينار يومياً. ما الميزانية الكلية؟`,
        `Voyage de ${days} jours à ${perDay} dinars/jour. Budget total ?`,
        `Trip of ${days} days at ${perDay} dinars/day. Total budget?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    const emitSp = F('sport', 'التنس', ['قوانين التنس ITF', 'Règles ITF tennis', 'ITF tennis rules'], 6);
    for (const aces of range(2, 20, 2)) for (const serves of [40, 60, 80, 100, 120]) {
      emitSp(7, Math.round((aces / serves) * 1000) / 10, `${aces}/${serves}×100`, [
        `لاعب تنس أرسل ${serves} إرسالاً منها ${aces} إرسالاً ساحقاً (Ace). ما النسبة بالنسبة المئوية؟`,
        `Tennis : ${aces} aces sur ${serves} services. Pourcentage ?`,
        `Tennis: ${aces} aces from ${serves} serves. Percentage?`], { u: PCT, max: 100, step: 5 });
    }
  }

  { const emit = F('sciences', 'الرياضيات', SRC_MATH, 8);
    for (const a of range(171, 971, 53)) for (const b of range(183, 997, 67)) {
      emit(4, a + b, `${a}+${b}`, [`ناتج جمع ${a} و${b} هو؟`, `Résultat de ${a} + ${b} ?`, `Result of ${a} + ${b}?`], {});
      if (a > b) emit(4, a - b, `${a}−${b}`, [`ناتج طرح ${b} من ${a} هو؟`, `Résultat de ${a} − ${b} ?`, `Result of ${a} − ${b}?`], {});
    }
    for (const a of range(23, 99, 9)) for (const b of range(11, 59, 9)) {
      emit(7, a * b, `${a}×${b}`, [`حاصل ضرب ${a} × ${b} يساوي؟`, `Produit ${a} × ${b} ?`, `${a} × ${b} equals?`], {});
    }
    const emitAi = F('ai', 'الرؤية الحاسوبية', SRC_AI, 6);
    for (const imgs of [500, 1000, 2000, 5000, 10000]) for (const kb of [50, 100, 200, 500]) {
      emitAi(6, (imgs * kb) / 1000, `${imgs}×${kb}/1000`, [
        `مجموعة صور تدريب: ${imgs} صورة حجم كل منها ${kb} كيلوبايت. ما الحجم الكلي بالميغابايت؟`,
        `Dataset d'images : ${imgs} images de ${kb} Ko. Taille en Mo ?`,
        `Image dataset: ${imgs} images of ${kb} KB each. Total MB?`], { u: [' ميغابايت', ' Mo', ' MB'], step: 5 });
    }
    const emitEc = F('economics', 'ريادة الأعمال', SRC_ECON, 6);
    for (const units of [100, 250, 500, 1000, 2000]) for (const margin of [20, 50, 80, 100, 150, 200]) {
      emitEc(6, units * margin, `${units}×${margin}`, [
        `مشروع يبيع ${units} وحدة بهامش ربح ${margin} دينار للوحدة. ما الربح الكلي؟`,
        `Projet : ${units} unités, marge ${margin} dinars/unité. Bénéfice total ?`,
        `Business sells ${units} units at ${margin} dinars margin each. Total profit?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    const emitTe = F('technology', 'الإعلام الرقمي', SRC_TECH, 6);
    for (const views of [10000, 50000, 100000, 500000, 1000000]) for (const p of [1, 3, 5, 10]) {
      emitTe(6, (views * p) / 100, `${views}×${p}%`, [
        `فيديو شاهده ${views} شخص وأعجب به ${p}% منهم. كم إعجاباً؟`,
        `Vidéo vue par ${views} personnes, ${p} % de likes. Combien ?`,
        `Video viewed by ${views} people, ${p}% liked it. How many likes?`], { u: [' إعجاب', ' likes', ' likes'] });
    }
    const emitDa = F('data', 'تصوير البيانات', SRC_DATA, 6);
    for (const a of range(15, 95, 10)) for (const b of range(10, 90, 15)) {
      emitDa(5, a + b, `${a}+${b}`, [
        `في رسم بياني قيمتان ${a} و${b}. ما مجموعهما؟`,
        `Graphique : valeurs ${a} et ${b}. Somme ?`,
        `Chart values ${a} and ${b}. Sum?`], {});
    }
  }

  { const emit = F('sciences', 'الرياضيات', SRC_MATH, 8);
    for (const a of range(181, 981, 59)) for (const b of range(193, 997, 71)) {
      emit(4, a + b, `${a}+${b}`, [`${a} زائد ${b} يساوي؟`, `${a} plus ${b} ?`, `${a} plus ${b} equals?`], {});
      if (a > b) emit(4, a - b, `${a}−${b}`, [`${a} ناقص ${b} يساوي؟`, `${a} moins ${b} ?`, `${a} minus ${b} equals?`], {});
    }
    for (const a of range(27, 99, 11)) for (const b of range(13, 69, 11)) {
      emit(7, a * b, `${a}×${b}`, [`${a} ضرب ${b} يساوي؟`, `${a} fois ${b} ?`, `${a} times ${b} equals?`], {});
    }
    const emitAi = F('ai', 'النماذج اللغوية الكبيرة', SRC_AI, 6);
    for (const pages of [10, 50, 100, 500, 1000]) for (const tokens of [300, 500, 800, 1000]) {
      emitAi(6, pages * tokens, `${pages}×${tokens}`, [
        `وثيقة من ${pages} صفحة، كل صفحة نحو ${tokens} رمز. كم رمزاً إجمالاً تقريباً؟`,
        `Document de ${pages} pages, ${tokens} tokens/page. Total ?`,
        `Document of ${pages} pages, about ${tokens} tokens per page. Total tokens?`], { u: [' رمز', ' tokens', ' tokens'] });
    }
    const emitEc = F('economics', 'البنوك', SRC_ECON, 6);
    for (const amount of [10000, 50000, 100000, 500000]) for (const fee of [1, 2, 3, 5]) {
      emitEc(6, (amount * fee) / 100, `${amount}×${fee}%`, [
        `عمولة بنكية ${fee}% على تحويل ${amount} دينار. كم العمولة؟`,
        `Commission bancaire de ${fee} % sur ${amount} dinars. Montant ?`,
        `Bank fee of ${fee}% on a ${amount} dinar transfer. Fee amount?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
  }

  { const emit = F('ai', 'مفاهيم الذكاء الاصطناعي', SRC_AI, 2);
    for (const y of [1950, 1956, 1958, 1986, 1997, 2012, 2014, 2016, 2017, 2022]) {
      emit(5, 2026 - y, `2026−${y}`, [
        `كم سنة مرت من عام ${y} (محطة مهمة في تاريخ الذكاء الاصطناعي) إلى عام 2026؟`,
        `Combien d'années de ${y} (jalon de l'IA) à 2026 ?`,
        `How many years from ${y} (an AI milestone) to 2026?`], { u: [' سنة', ' ans', ' years'] });
    }
  }

  cache = out;
  return cache;
}

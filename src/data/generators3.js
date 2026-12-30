// VISION ELITE — generator expansion 3: new categories (AI, data science,
// cybersecurity, space, health, environment, languages) + wider numeric
// families for existing categories. Correct by construction: every needed
// fact/constant is stated in the question or is a standard definition.
import { COUNTRIES, CONTINENTS, SURAHS, WILAYAS } from './datasets.js';
import { isTextualQuestion } from './textual.js'; // v1.3: options are words, never numbers

export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function shuffle(arr, rand) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const fmt = (n) => { const r = Math.round(Number(n) * 100) / 100; return Number.isInteger(r) ? String(r) : String(Number(r.toFixed(2))); };
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const fracStr = (a, b) => { const g = gcd(Math.abs(a), Math.abs(b)) || 1; const x = a / g; const y = b / g; return y === 1 ? String(x) : `${x}/${y}`; };

let cache = null;
export function extraQuestions3() {
  if (cache) return cache;
  const rand = rng(20270101);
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
    out.push({ id: `gen3-${seq}`, text, options, correct: options.indexOf(correctStr),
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

  // ============================ AI ============================
  const SRC_AI = ['كتاب «الذكاء الاصطناعي: مقاربة حديثة» — راسل ونورفيغ', "«Artificial Intelligence: A Modern Approach» — Russell & Norvig", '“Artificial Intelligence: A Modern Approach” — Russell & Norvig'];
  { // confusion-matrix metrics
    const emit = F('ai', 'التعلم الآلي', SRC_AI, 3);
    for (const tp of [40, 50, 60, 70, 80, 90]) for (const fp of [5, 10, 15, 20, 25]) for (const fn of [5, 10, 15, 20]) for (const tn of [30, 50, 70]) {
      const total = tp + fp + fn + tn;
      const acc = Math.round(((tp + tn) / total) * 1000) / 10;
      emit(7, acc, `(${tp}+${tn})/${total}×100`, [
        `نموذج تصنيف: إيجابيات صحيحة TP=${tp}، إيجابيات خاطئة FP=${fp}، سلبيات خاطئة FN=${fn}، سلبيات صحيحة TN=${tn}. ما دقة النموذج (Accuracy) بالنسبة المئوية؟`,
        `Modèle de classification : TP=${tp}, FP=${fp}, FN=${fn}, TN=${tn}. Quelle est son exactitude (Accuracy) en % ?`,
        `A classifier has TP=${tp}, FP=${fp}, FN=${fn}, TN=${tn}. What is its accuracy in %?`], { u: PCT, max: 100, step: 2 });
      const prec = Math.round((tp / (tp + fp)) * 1000) / 10;
      emit(8, prec, `${tp}/(${tp}+${fp})×100`, [
        `نموذج تصنيف أعطى TP=${tp} وFP=${fp}. ما قيمة الدقة الإيجابية (Precision) بالنسبة المئوية؟`,
        `Un modèle donne TP=${tp} et FP=${fp}. Quelle est sa précision (Precision) en % ?`,
        `A model gives TP=${tp} and FP=${fp}. What is its precision in %?`], { u: PCT, max: 100, step: 2 });
      const rec = Math.round((tp / (tp + fn)) * 1000) / 10;
      emit(8, rec, `${tp}/(${tp}+${fn})×100`, [
        `نموذج تصنيف أعطى TP=${tp} وFN=${fn}. ما قيمة الاستدعاء (Recall) بالنسبة المئوية؟`,
        `Un modèle donne TP=${tp} et FN=${fn}. Quel est son rappel (Recall) en % ?`,
        `A model gives TP=${tp} and FN=${fn}. What is its recall in %?`], { u: PCT, max: 100, step: 2 });
      const spec = Math.round((tn / (tn + fp)) * 1000) / 10;
      emit(8, spec, `${tn}/(${tn}+${fp})×100`, [
        `نموذج تصنيف أعطى TN=${tn} وFP=${fp}. ما قيمة النوعية (Specificity) بالنسبة المئوية؟`,
        `Un modèle donne TN=${tn} et FP=${fp}. Quelle est sa spécificité en % ?`,
        `A model gives TN=${tn} and FP=${fp}. What is its specificity in %?`], { u: PCT, max: 100, step: 2 });
      const f1 = Math.round(((2 * tp) / (2 * tp + fp + fn)) * 1000) / 10;
      emit(9, f1, `2×${tp}/(2×${tp}+${fp}+${fn})×100`, [
        `نموذج تصنيف: TP=${tp}، FP=${fp}، FN=${fn}. ما قيمة مقياس F1 بالنسبة المئوية؟`,
        `Modèle : TP=${tp}, FP=${fp}, FN=${fn}. Que vaut le score F1 en % ?`,
        `A model has TP=${tp}, FP=${fp}, FN=${fn}. What is its F1 score in %?`], { u: PCT, max: 100, step: 2 });
    }
  }
  { // dataset splits, batches, epochs
    const emit = F('ai', 'التعلم الآلي', SRC_AI, 4);
    for (const n of [1000, 2000, 4000, 5000, 8000, 10000, 20000, 50000]) for (const p of [60, 70, 75, 80, 85, 90]) {
      emit(5, (n * p) / 100, `${n}×${p}%`, [
        `مجموعة بيانات فيها ${n} مثال، قُسّمت بحيث ${p}% للتدريب والباقي للاختبار. كم مثالاً في مجموعة التدريب؟`,
        `Un jeu de ${n} exemples, ${p} % pour l'entraînement. Combien d'exemples d'entraînement ?`,
        `A dataset has ${n} examples, ${p}% for training. How many training examples?`], {});
      emit(5, n - (n * p) / 100, `${n}−${(n * p) / 100}`, [
        `مجموعة بيانات فيها ${n} مثال، ${p}% منها للتدريب والباقي للاختبار. كم مثالاً في مجموعة الاختبار؟`,
        `Un jeu de ${n} exemples, ${p} % pour l'entraînement, le reste pour le test. Combien d'exemples de test ?`,
        `A dataset has ${n} examples, ${p}% for training and the rest for testing. How many test examples?`], {});
    }
    const emit2 = F('ai', 'التعلم العميق والشبكات العصبية', SRC_AI, 4);
    for (const n of [3200, 6400, 9600, 12800, 25600, 51200]) for (const b of [16, 32, 64, 128]) {
      emit2(6, n / b, `${n}/${b}`, [
        `بيانات تدريب حجمها ${n} مثال وحجم الدفعة (Batch) هو ${b}. كم دفعة في العصر الواحد (Epoch)؟`,
        `${n} exemples d'entraînement, taille de lot ${b}. Combien de lots par époque ?`,
        `${n} training examples with batch size ${b}. How many batches per epoch?`], {});
      for (const e of [5, 10, 20, 50]) emit2(7, (n / b) * e, `${n / b}×${e}`, [
        `نموذج يتدرب على ${n} مثال بدفعات حجمها ${b} لمدة ${e} عصور (Epochs). كم خطوة تحديث إجمالاً؟`,
        `Entraînement sur ${n} exemples, lots de ${b}, pendant ${e} époques. Combien d'étapes au total ?`,
        `Training on ${n} examples, batch size ${b}, for ${e} epochs. How many update steps in total?`], {});
    }
    for (const n of [1000, 5000, 10000, 20000]) for (const e of [10, 25, 40, 100]) {
      emit2(5, n * e, `${n}×${e}`, [
        `نموذج يرى ${n} مثال في كل عصر، ويتدرب ${e} عصور. كم مرة عُرضت الأمثلة إجمالاً؟`,
        `Un modèle voit ${n} exemples par époque pendant ${e} époques. Combien d'exemples vus au total ?`,
        `A model sees ${n} examples per epoch for ${e} epochs. How many example views in total?`], {});
    }
  }
  { // network parameters
    const emit = F('ai', 'التعلم العميق والشبكات العصبية', SRC_AI, 4);
    for (const a of [10, 20, 50, 100, 784]) for (const b of [16, 32, 64, 128, 256]) {
      emit(7, a * b + b, `${a}×${b}+${b}`, [
        `طبقة شبكة عصبية مدخلاتها ${a} ومخرجاتها ${b}، مع حدّ انحياز (Bias) لكل مخرج. كم معاملاً (Parameter) في هذه الطبقة؟`,
        `Couche de réseau : ${a} entrées, ${b} sorties, un biais par sortie. Combien de paramètres ?`,
        `A neural layer has ${a} inputs and ${b} outputs, with one bias per output. How many parameters?`], {});
    }
    for (const [a, b, c] of [[784,128,10],[100,64,10],[50,32,5],[200,100,20],[20,16,4],[1000,256,100],[30,20,10],[64,32,16],[128,64,32],[10,8,3],[500,200,50],[40,30,6]]) {
      emit(8, (a * b + b) + (b * c + c), `(${a}×${b}+${b})+(${b}×${c}+${c})`, [
        `شبكة عصبية طبقاتها: ${a} مدخلاً، طبقة خفية ${b}، ومخرجات ${c} (انحياز لكل عصبون غير المدخلات). كم معاملاً إجمالاً؟`,
        `Réseau : ${a} entrées, couche cachée ${b}, ${c} sorties (biais inclus). Combien de paramètres au total ?`,
        `A network has ${a} inputs, a hidden layer of ${b}, and ${c} outputs (biases included). How many parameters in total?`], {});
    }
    for (const g of [1, 2, 4, 7, 13, 70, 175]) for (const bytes of [1, 2, 4]) {
      emit(8, g * bytes, `${g}×${bytes}`, [
        `نموذج لغوي فيه ${g} مليار معامل، ويُخزَّن كل معامل في ${bytes} بايت. كم غيغابايت يحتاج تقريباً لتخزين أوزانه؟`,
        `Modèle de ${g} milliards de paramètres, ${bytes} octet(s) par paramètre. Combien de Go pour ses poids ?`,
        `A language model has ${g} billion parameters stored at ${bytes} byte(s) each. About how many GB do its weights need?`],
        { u: [' غيغابايت', ' Go', ' GB'] });
    }
  }
  { // LLM context / tokens / NLP
    const emit = F('ai', 'النماذج اللغوية الكبيرة', SRC_AI, 4);
    for (const w of [2048, 4096, 8192, 16384, 32768, 128000]) for (const p of [500, 1000, 1500, 2000, 3000]) {
      if (p >= w) continue;
      emit(6, w - p, `${w}−${p}`, [
        `نافذة سياق نموذج لغوي ${w} رمز (Token)، واستُعمل منها ${p} رمز في السؤال. كم رمزاً يتبقى للإجابة؟`,
        `Fenêtre de contexte de ${w} tokens, ${p} déjà utilisés. Combien reste-t-il pour la réponse ?`,
        `A model's context window is ${w} tokens and ${p} are used by the prompt. How many remain for the answer?`], {});
    }
    const emitN = F('ai', 'معالجة اللغة الطبيعية', SRC_AI, 4);
    for (const s of [100, 250, 400, 1000, 2500]) for (const w of [8, 10, 12, 15, 20]) {
      emitN(4, s * w, `${s}×${w}`, [
        `نص فيه ${s} جملة، متوسط كل جملة ${w} كلمات. كم كلمة في النص تقريباً؟`,
        `Texte de ${s} phrases, ${w} mots en moyenne par phrase. Combien de mots environ ?`,
        `A text has ${s} sentences averaging ${w} words each. About how many words in total?`], {});
    }
    for (const v of [10000, 30000, 50000, 100000]) for (const d of [64, 128, 256, 512]) {
      emitN(8, (v * d) / 1000000, `${v}×${d}/1000000`, [
        `مصفوفة تضمين (Embedding) لمفردات حجمها ${v} كلمة وبُعد كل متجه ${d}. كم مليون معامل فيها؟`,
        `Matrice d'embeddings : vocabulaire ${v}, dimension ${d}. Combien de millions de paramètres ?`,
        `An embedding matrix has vocabulary ${v} and dimension ${d}. How many million parameters?`], {});
    }
  }
  { // computer vision / robotics
    const emit = F('ai', 'الرؤية الحاسوبية', SRC_AI, 4);
    for (const [w, h] of [[640,480],[800,600],[1024,768],[1280,720],[1920,1080],[256,256],[512,512],[224,224],[100,100],[2000,1000]]) {
      emit(5, (w * h) / 1000000, `${w}×${h}/1000000`, [
        `صورة أبعادها ${w}×${h} بكسل. كم ميغابكسل فيها تقريباً؟`,
        `Image de ${w}×${h} pixels. Combien de mégapixels environ ?`,
        `An image is ${w}×${h} pixels. About how many megapixels?`], { u: [' ميغابكسل', ' Mpx', ' MP'] });
      emit(6, w * h * 3, `${w}×${h}×3`, [
        `صورة ملونة RGB أبعادها ${w}×${h} بكسل، ولكل بكسل 3 قيم لونية. كم قيمة لونية في الصورة كلها؟`,
        `Image RGB de ${w}×${h} pixels, 3 valeurs par pixel. Combien de valeurs au total ?`,
        `An RGB image is ${w}×${h} pixels with 3 values per pixel. How many values in total?`], {});
    }
    for (const n of [32, 64, 128, 224]) for (const f of [3, 5]) for (const p of [0, 1, 2]) {
      const outSize = n - f + 2 * p + 1;
      emit(9, outSize, `${n}−${f}+2×${p}+1`, [
        `طبقة التفاف (Convolution): دخل ${n}×${n}، مرشح ${f}×${f}، حشو (Padding) ${p}، خطوة (Stride) 1. ما بُعد الخرج في كل اتجاه؟`,
        `Convolution : entrée ${n}×${n}, filtre ${f}×${f}, padding ${p}, stride 1. Quelle est la taille de sortie ?`,
        `Convolution: input ${n}×${n}, filter ${f}×${f}, padding ${p}, stride 1. What is the output size per side?`], {});
    }
    const emitR = F('ai', 'الروبوتات الذكية', SRC_AI, 4);
    for (const v of [2, 3, 5, 10, 15]) for (const t of [10, 20, 30, 60]) {
      emitR(4, v * t, `${v}×${t}`, [
        `روبوت يتحرك بسرعة ${v} متر/ثانية لمدة ${t} ثانية. كم متراً يقطع؟`,
        `Robot à ${v} m/s pendant ${t} s. Quelle distance parcourt-il ?`,
        `A robot moves at ${v} m/s for ${t} s. How far does it travel?`], { u: [' متر', ' m', ' m'] });
    }
    for (const cap of [2000, 4000, 5000, 10000]) for (const draw of [250, 500, 1000]) {
      emitR(6, cap / draw, `${cap}/${draw}`, [
        `بطارية روبوت سعتها ${cap} مللي أمبير ساعة، ويستهلك ${draw} مللي أمبير. كم ساعة يعمل تقريباً؟`,
        `Batterie de ${cap} mAh, consommation ${draw} mA. Combien d'heures d'autonomie ?`,
        `A robot battery is ${cap} mAh and it draws ${draw} mA. About how many hours does it run?`], { u: [' ساعة', ' h', ' hours'] });
    }
  }
  { // AI math: dot product, entropy, Bayes, LR decay, timeline
    const emit = F('ai', 'مفاهيم الذكاء الاصطناعي', SRC_AI, 3);
    const vecs = [[1,2],[2,3],[3,1],[4,2],[1,5],[6,2],[3,4],[5,5],[2,7],[8,1]];
    for (const [a, b] of vecs) for (const [c, d] of vecs) {
      if (a === c && b === d) continue;
      emit(8, a * c + b * d, `${a}×${c}+${b}×${d}`, [
        `ما الجداء السلمي (Dot Product) للمتجهين (${a}، ${b}) و(${c}، ${d})؟`,
        `Produit scalaire des vecteurs (${a}, ${b}) et (${c}, ${d}) ?`,
        `What is the dot product of vectors (${a}, ${b}) and (${c}, ${d})?`], { allowNeg: true });
    }
    for (const n of [2, 4, 8, 16, 32, 64, 128, 256]) {
      emit(8, Math.log2(n), `log2(${n})`, [
        `متغير عشوائي يأخذ ${n} قيمة متساوية الاحتمال. ما إنتروبيا شانون له بالبت؟`,
        `Variable aléatoire uniforme à ${n} valeurs. Quelle est son entropie de Shannon en bits ?`,
        `A random variable takes ${n} equally likely values. What is its Shannon entropy in bits?`], { u: [' بت', ' bits', ' bits'] });
    }
    for (const [pa, pba, pb] of [[0.01,0.9,0.05],[0.1,0.8,0.2],[0.2,0.9,0.3],[0.05,0.95,0.1],[0.3,0.6,0.45],[0.02,0.99,0.04]]) {
      const post = Math.round(((pa * pba) / pb) * 1000) / 10;
      emit(9, post, `${pa}×${pba}/${pb}×100`, [
        `بقاعدة بايز: إذا كان P(A)=${pa} وP(B|A)=${pba} وP(B)=${pb}، فما P(A|B) بالنسبة المئوية؟`,
        `Bayes : P(A)=${pa}, P(B|A)=${pba}, P(B)=${pb}. Que vaut P(A|B) en % ?`,
        `By Bayes' rule: P(A)=${pa}, P(B|A)=${pba}, P(B)=${pb}. What is P(A|B) in %?`], { u: PCT, max: 100, step: 2 });
    }
    const events = [[1950,'اختبار تورينغ','test de Turing','Turing test'],[1956,'ورشة دارتموث','atelier de Dartmouth','Dartmouth workshop'],[1958,'المدرك الحسي لبيرسبترون روزنبلات','perceptron de Rosenblatt',"Rosenblatt's perceptron"],[1997,'فوز ديب بلو على كاسباروف','victoire de Deep Blue sur Kasparov','Deep Blue beating Kasparov'],[2012,'شبكة أليكس نت','AlexNet','AlexNet'],[2014,'الشبكات التوليدية التنافسية GAN','les GAN','GANs'],[2016,'فوز ألفا غو على لي سيدول','victoire d\'AlphaGo','AlphaGo beating Lee Sedol'],[2017,'ورقة المحولات «الانتباه هو كل ما تحتاجه»','article des Transformers','the Transformer paper']];
    for (let i = 0; i < events.length; i++) for (let j = i + 1; j < events.length; j++) {
      emit(6, events[j][0] - events[i][0], `${events[j][0]}−${events[i][0]}`, [
        `كم سنة بين ${events[i][1]} (${events[i][0]}) و${events[j][1]} (${events[j][0]})؟`,
        `Combien d'années entre ${events[i][2]} (${events[i][0]}) et ${events[j][2]} (${events[j][0]}) ?`,
        `How many years between ${events[i][3]} (${events[i][0]}) and ${events[j][3]} (${events[j][0]})?`], { u: [' سنة', ' ans', ' years'] });
    }
    const emitL = F('ai', 'التعلم العميق والشبكات العصبية', SRC_AI, 4);
    for (const lr of [0.8, 0.4, 0.16, 0.08]) for (const k of [1, 2, 3, 4, 5]) {
      const v = Math.round((lr / Math.pow(2, k)) * 10000) / 10000;
      emitL(7, v, `${lr}/2^${k}`, [
        `معدل تعلم يبدأ بـ ${lr} وينتصف بعد كل عصر. ما قيمته بعد ${k} ${k === 1 ? 'عصر' : 'عصور'}؟`,
        `Taux d'apprentissage initial ${lr}, divisé par 2 à chaque époque. Valeur après ${k} époque(s) ?`,
        `A learning rate starts at ${lr} and halves each epoch. What is it after ${k} epoch(s)?`], { step: 0.01 });
    }
  }

  // ============================ DATA SCIENCE ============================
  const SRC_DATA = ['المعهد الوطني للإحصاء — مفاهيم إحصائية أساسية', 'Concepts statistiques de base', 'Basic statistical concepts'];
  { const emit = F('data', 'الإحصاء الوصفي', SRC_DATA, 4);
    const sets = [];
    for (const base of [4, 6, 8, 10, 12, 15, 20, 25, 30, 40]) for (const step of [2, 3, 4, 5]) sets.push([base, base + step, base + 2 * step, base + 3 * step, base + 4 * step]);
    for (const s of sets) {
      const mean = s.reduce((a, b) => a + b, 0) / s.length;
      const txt = s.join('، '); const txtL = s.join(', ');
      emit(4, mean, `(${s.join('+')})/5`, [
        `ما المتوسط الحسابي للقيم: ${txt}؟`, `Quelle est la moyenne de : ${txtL} ?`, `What is the mean of: ${txtL}?`], {});
      emit(4, s[2], 'القيمة الوسطى', [
        `ما وسيط القيم المرتبة: ${txt}؟`, `Quelle est la médiane de : ${txtL} ?`, `What is the median of: ${txtL}?`], {});
      emit(3, s[4] - s[0], `${s[4]}−${s[0]}`, [
        `ما مدى (Range) القيم: ${txt}؟`, `Quelle est l'étendue de : ${txtL} ?`, `What is the range of: ${txtL}?`], {});
      emit(6, s[4] - s[0], `${s[4]}−${s[0]}`, [
        `قيم مرتبة: ${txt}. ما الفرق بين أكبر قيمة وأصغر قيمة؟`, `Valeurs : ${txtL}. Différence entre max et min ?`, `Values: ${txtL}. Difference between max and min?`], {});
    }
    for (const [a, b, c, d] of [[2,4,4,6],[3,5,5,7],[1,3,3,5],[10,20,20,30],[5,5,10,10],[7,7,7,9],[12,15,15,18],[4,6,8,8],[20,30,30,40],[6,9,9,12]]) {
      const mode = b === c ? b : a;
      emit(4, mode, 'الأكثر تكراراً', [
        `ما منوال القيم: ${a}، ${b}، ${c}، ${d}؟`, `Quel est le mode de : ${a}, ${b}, ${c}, ${d} ?`, `What is the mode of: ${a}, ${b}, ${c}, ${d}?`], {});
      emit(5, (a + b + c + d) / 4, `(${a}+${b}+${c}+${d})/4`, [
        `ما المتوسط الحسابي للقيم: ${a}، ${b}، ${c}، ${d}؟`, `Moyenne de : ${a}, ${b}, ${c}, ${d} ?`, `Mean of: ${a}, ${b}, ${c}, ${d}?`], {});
    }
    for (const m of [50, 60, 70, 80, 100]) for (const sd of [5, 10, 15, 20]) for (const z of [1, 2, -1]) {
      emit(8, m + z * sd, `${m}+${z}×${sd}`, [
        `متوسط توزيع ${m} وانحرافه المعياري ${sd}. ما القيمة التي درجتها المعيارية z تساوي ${z}؟`,
        `Moyenne ${m}, écart-type ${sd}. Valeur pour z = ${z} ?`,
        `A distribution has mean ${m} and standard deviation ${sd}. What value has z-score ${z}?`], {});
    }
    for (const v of [4, 9, 16, 25, 36, 49, 64, 81, 100, 144, 225, 400]) {
      emit(7, Math.sqrt(v), `√${v}`, [
        `تباين مجموعة قيم يساوي ${v}. ما انحرافها المعياري؟`,
        `Variance = ${v}. Quel est l'écart-type ?`,
        `A dataset has variance ${v}. What is its standard deviation?`], {});
    }
    for (const [w1, x1, w2, x2] of [[2,10,3,20],[1,50,3,70],[3,80,2,90],[4,60,1,100],[2,15,2,25],[5,40,5,60],[1,90,4,70],[3,30,7,50]]) {
      emit(7, (w1 * x1 + w2 * x2) / (w1 + w2), `(${w1}×${x1}+${w2}×${x2})/${w1 + w2}`, [
        `علامة ${x1} بمعامل ${w1} وعلامة ${x2} بمعامل ${w2}. ما المتوسط المرجح؟`,
        `Note ${x1} coefficient ${w1}, note ${x2} coefficient ${w2}. Moyenne pondérée ?`,
        `Score ${x1} with weight ${w1} and score ${x2} with weight ${w2}. Weighted mean?`], {});
    }
  }
  { const emit = F('data', 'الاحتمالات', SRC_DATA, 4);
    for (const red of [2, 3, 4, 5, 6, 8]) for (const blue of [2, 4, 6, 8, 10]) {
      const p = Math.round((red / (red + blue)) * 1000) / 10;
      emit(6, p, `${red}/${red + blue}×100`, [
        `كيس فيه ${red} كرات حمراء و${blue} كرات زرقاء. ما احتمال سحب كرة حمراء بالنسبة المئوية؟`,
        `Sac : ${red} boules rouges, ${blue} bleues. Probabilité d'une rouge en % ?`,
        `A bag has ${red} red and ${blue} blue balls. Probability of red in %?`], { u: PCT, max: 100, step: 5 });
    }
    for (const faces of [6, 8, 10, 12, 20]) for (const k of [1, 2, 3]) {
      if (k >= faces) continue;
      emit(6, Math.round((k / faces) * 1000) / 10, `${k}/${faces}×100`, [
        `نرد منتظم له ${faces} أوجه مرقمة من 1 إلى ${faces}. ما احتمال الحصول على عدد أصغر من أو يساوي ${k} بالنسبة المئوية؟`,
        `Dé régulier à ${faces} faces. Probabilité d'obtenir au plus ${k} en % ?`,
        `A fair ${faces}-sided die. Probability of rolling at most ${k} in %?`], { u: PCT, max: 100, step: 5 });
    }
    for (const n of [2, 3, 4, 5, 6, 8, 10]) {
      emit(7, Math.round(Math.pow(0.5, n) * 10000) / 100, `(1/2)^${n}×100`, [
        `رُميت قطعة نقدية منتظمة ${n} مرات. ما احتمال الحصول على «وجه» في كل المرات بالنسبة المئوية؟`,
        `Pièce équilibrée lancée ${n} fois. Probabilité de pile à chaque fois en % ?`,
        `A fair coin is tossed ${n} times. Probability of heads every time in %?`], { u: PCT, max: 100, step: 1 });
    }
    for (const total of [52, 40, 32]) for (const fav of [4, 13, 26, 10, 8]) {
      if (fav >= total) continue;
      emit(7, Math.round((fav / total) * 1000) / 10, `${fav}/${total}×100`, [
        `مجموعة فيها ${total} عنصراً، منها ${fav} تحمل صفة معينة. ما احتمال اختيار عنصر يحمل الصفة عشوائياً بالنسبة المئوية؟`,
        `${total} éléments dont ${fav} avec une propriété. Probabilité en % ?`,
        `${total} items, ${fav} with a property. Probability of picking one with the property in %?`], { u: PCT, max: 100, step: 5 });
    }
  }
  { const emit = F('data', 'تحليل البيانات', SRC_DATA, 4);
    for (const rows of [1000, 5000, 10000, 50000, 100000]) for (const cols of [5, 10, 20, 50]) {
      emit(4, rows * cols, `${rows}×${cols}`, [
        `جدول بيانات فيه ${rows} صف و${cols} عموداً. كم خلية فيه؟`,
        `Tableau de ${rows} lignes et ${cols} colonnes. Combien de cellules ?`,
        `A data table has ${rows} rows and ${cols} columns. How many cells?`], {});
    }
    for (const per of [100, 500, 1000, 5000]) for (const days of [7, 30, 365]) {
      emit(5, per * days, `${per}×${days}`, [
        `نظام يسجل ${per} حدث في اليوم. كم حدثاً يسجل في ${days} يوماً؟`,
        `Système : ${per} événements/jour. Combien en ${days} jours ?`,
        `A system logs ${per} events per day. How many in ${days} days?`], {});
    }
    const emitV = F('data', 'تصوير البيانات', SRC_DATA, 4);
    for (const a of [20, 30, 40, 50, 60]) for (const b of [10, 25, 35, 45]) {
      emitV(4, a + b, `${a}+${b}`, [
        `في مخطط أعمدة، قيمتا فئتين هما ${a} و${b}. ما مجموعهما؟`,
        `Diagramme en barres : valeurs ${a} et ${b}. Quelle est leur somme ?`,
        `In a bar chart two categories have values ${a} and ${b}. What is their sum?`], {});
      emitV(5, Math.abs(a - b), `|${a}−${b}|`, [
        `في مخطط أعمدة، قيمتا فئتين هما ${a} و${b}. ما الفرق بينهما؟`,
        `Diagramme en barres : valeurs ${a} et ${b}. Quelle est leur différence ?`,
        `In a bar chart two categories have values ${a} and ${b}. What is their difference?`], {});
    }
    for (const p of [10, 20, 25, 30, 40, 50]) {
      emitV(6, (p / 100) * 360, `${p}%×360`, [
        `فئة تمثل ${p}% من مخطط دائري. ما زاوية قطاعها بالدرجات؟`,
        `Catégorie de ${p} % dans un diagramme circulaire. Angle du secteur ?`,
        `A category is ${p}% of a pie chart. What is its sector angle in degrees?`], { u: [' درجة', '°', '°'], max: 360 });
    }
    const emitB = F('data', 'البيانات الضخمة', SRC_DATA, 4);
    for (const tb of [1, 2, 5, 10, 20, 100]) {
      emitB(5, tb * 1000, `${tb}×1000`, [
        `كم غيغابايت في ${tb} تيرابايت (باعتبار 1 تيرابايت = 1000 غيغابايت)؟`,
        `Combien de Go dans ${tb} To (1 To = 1000 Go) ?`,
        `How many GB in ${tb} TB (1 TB = 1000 GB)?`], {});
    }
    const emitQ = F('data', 'قواعد البيانات', SRC_DATA, 4);
    for (const rows of [200, 500, 1000, 2000]) for (const size of [100, 250, 500, 1000]) {
      emitQ(6, (rows * size) / 1000, `${rows}×${size}/1000`, [
        `جدول قاعدة بيانات فيه ${rows} سجل، حجم كل سجل ${size} بايت. ما الحجم الكلي بالكيلوبايت (1 كيلوبايت = 1000 بايت)؟`,
        `Table de ${rows} enregistrements de ${size} octets. Taille totale en Ko (1 Ko = 1000 octets) ?`,
        `A database table has ${rows} records of ${size} bytes each. Total size in KB (1 KB = 1000 bytes)?`], {});
    }
  }

  // ============================ CYBERSECURITY ============================
  const SRC_CYBER = ['المعهد الوطني للمعايير والتقنية NIST — إرشادات الأمن السيبراني', 'NIST — guides de cybersécurité', 'NIST — cybersecurity guidelines'];
  { const emit = F('cyber', 'كلمات المرور والتشفير', SRC_CYBER, 3);
    for (const len of [4, 5, 6, 7, 8]) {
      emit(6, Math.pow(10, len), `10^${len}`, [
        `رمز PIN مكوّن من ${len} أرقام (0-9). كم تركيبة ممكنة له؟`,
        `Code PIN de ${len} chiffres. Combien de combinaisons ?`,
        `A PIN has ${len} digits (0-9). How many combinations?`], {});
    }
    for (const len of [3, 4, 5, 6]) {
      emit(7, Math.pow(26, len), `26^${len}`, [
        `كلمة مرور من ${len} أحرف إنجليزية صغيرة فقط (26 حرفاً). كم تركيبة ممكنة؟`,
        `Mot de passe de ${len} lettres minuscules (26). Combien de combinaisons ?`,
        `A password of ${len} lowercase English letters (26). How many combinations?`], {});
    }
    for (const bits of [8, 16, 32, 40, 56, 64, 128, 256]) {
      emit(6, bits / 8, `${bits}/8`, [
        `مفتاح تشفير طوله ${bits} بت. كم بايتاً يساوي؟`,
        `Clé de chiffrement de ${bits} bits. Combien d'octets ?`,
        `An encryption key is ${bits} bits. How many bytes?`], { u: [' بايت', ' octets', ' bytes'] });
    }
    for (const n of [2, 4, 8, 16, 32, 64, 128, 256, 1024]) {
      emit(8, Math.log2(n), `log2(${n})`, [
        `فضاء مفاتيح فيه ${n} مفتاحاً ممكناً. ما إنتروبياه بالبت؟`,
        `Espace de ${n} clés possibles. Entropie en bits ?`,
        `A key space has ${n} possible keys. What is its entropy in bits?`], { u: [' بت', ' bits', ' bits'] });
    }
    for (const combos of [10000, 100000, 1000000, 10000000]) for (const rate of [100, 1000, 10000]) {
      emit(7, combos / rate, `${combos}/${rate}`, [
        `مهاجم يجرب ${rate} كلمة مرور في الثانية، وعدد التركيبات الممكنة ${combos}. كم ثانية يحتاج لتجربتها كلها؟`,
        `Attaquant : ${rate} essais/seconde, ${combos} combinaisons. Combien de secondes pour tout essayer ?`,
        `An attacker tries ${rate} passwords per second; there are ${combos} combinations. How many seconds to try all?`], { u: [' ثانية', ' s', ' seconds'] });
    }
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (const shift of [1, 3, 5, 7, 13]) for (const idx of [0, 2, 4, 10, 18, 25]) {
      const plain = letters[idx]; const cipher = letters[(idx + shift) % 26];
      emit(7, cipher, `${plain}+${shift}`, [
        `بشفرة قيصر وإزاحة ${shift} إلى الأمام في الأبجدية الإنجليزية، ما تشفير الحرف ${plain}؟`,
        `Chiffre de César, décalage ${shift} : que devient la lettre ${plain} ?`,
        `With a Caesar cipher shifted forward by ${shift}, what does the letter ${plain} become?`],
        { pool: letters.split('') });
    }
  }
  { const emit = F('cyber', 'الشبكات والحماية', SRC_CYBER, 3);
    for (const prefix of [24, 25, 26, 27, 28, 29, 30]) {
      emit(8, Math.pow(2, 32 - prefix) - 2, `2^(32−${prefix})−2`, [
        `شبكة IPv4 ببادئة /${prefix}. كم عنوان مضيف قابلاً للاستعمال فيها؟`,
        `Réseau IPv4 /${prefix}. Combien d'adresses d'hôtes utilisables ?`,
        `An IPv4 network with prefix /${prefix}. How many usable host addresses?`], {});
    }
    for (const mbps of [10, 50, 100, 500, 1000]) for (const sec of [10, 60, 100]) {
      emit(6, (mbps * sec) / 8, `${mbps}×${sec}/8`, [
        `اتصال سرعته ${mbps} ميغابت/ثانية. كم ميغابايت يُنقل في ${sec} ثانية؟ (1 بايت = 8 بت)`,
        `Connexion de ${mbps} Mbit/s. Combien de Mo en ${sec} s ? (1 octet = 8 bits)`,
        `A ${mbps} Mbit/s connection. How many MB transfer in ${sec} s? (1 byte = 8 bits)`], { u: [' ميغابايت', ' Mo', ' MB'] });
    }
    const emitP = F('cyber', 'الخصوصية والأمن الرقمي', SRC_CYBER, 4);
    for (const total of [100, 200, 500, 1000]) for (const p of [10, 20, 25, 40, 50]) {
      emitP(5, (total * p) / 100, `${total}×${p}%`, [
        `في دراسة أمنية على ${total} حساب، ${p}% منها تستخدم التحقق بخطوتين. كم حساباً يستخدمه؟`,
        `Étude : ${total} comptes, ${p} % avec double authentification. Combien de comptes ?`,
        `In a study of ${total} accounts, ${p}% use two-factor authentication. How many accounts?`], {});
    }
    const emitA = F('cyber', 'الهجمات السيبرانية', SRC_CYBER, 4);
    for (const sent of [1000, 5000, 10000, 50000]) for (const p of [1, 2, 5, 10]) {
      emitA(6, (sent * p) / 100, `${sent}×${p}%`, [
        `أُرسلت ${sent} رسالة تصيّد، ونقر ${p}% من المستلمين على الرابط. كم شخصاً نقر؟`,
        `${sent} e-mails de phishing, ${p} % de clics. Combien de personnes ont cliqué ?`,
        `${sent} phishing emails sent, ${p}% clicked. How many people clicked?`], {});
    }
  }

  // ============================ SPACE ============================
  const SRC_SPACE = ['وكالة ناسا NASA — حقائق المجموعة الشمسية', 'NASA — système solaire', 'NASA — solar system facts'];
  { const emit = F('space', 'الكواكب والمجموعة الشمسية', SRC_SPACE, 3);
    for (const d of [300000, 600000, 900000, 1500000, 3000000, 6000000, 15000000, 30000000]) {
      emit(6, d / 300000, `${d}/300000`, [
        `سرعة الضوء تقارب 300000 كم/ثانية. كم ثانية يحتاج الضوء لقطع ${d} كم؟`,
        `Vitesse de la lumière ≈ 300000 km/s. Temps pour parcourir ${d} km ?`,
        `Light travels at about 300,000 km/s. How many seconds to cover ${d} km?`], { u: [' ثانية', ' s', ' seconds'] });
    }
    for (const au of [1, 2, 5, 10, 30, 40]) {
      emit(6, au * 150, `${au}×150`, [
        `الوحدة الفلكية الواحدة تقارب 150 مليون كم. كم مليون كم تساوي ${au} وحدة فلكية؟`,
        `1 UA ≈ 150 millions de km. Combien de millions de km font ${au} UA ?`,
        `1 AU is about 150 million km. How many million km is ${au} AU?`], { u: [' مليون كم', ' millions de km', ' million km'] });
    }
    const emitM = F('space', 'القمر والكسوف والخسوف', SRC_SPACE, 4);
    for (const n of [2, 3, 4, 6, 10, 12]) {
      emitM(5, Math.round(29.5 * n * 10) / 10, `29.5×${n}`, [
        `الشهر القمري (من هلال إلى هلال) يقارب 29.5 يوم. كم يوماً في ${n} أشهر قمرية؟`,
        `Mois lunaire ≈ 29,5 jours. Combien de jours pour ${n} mois lunaires ?`,
        `A lunar month is about 29.5 days. How many days in ${n} lunar months?`], { u: [' يوم', ' jours', ' days'], step: 5 });
    }
    for (const w of [30, 60, 90, 120, 180]) {
      emitM(5, w / 6, `${w}/6`, [
        `جاذبية القمر سدس جاذبية الأرض تقريباً. جسم وزنه على الأرض ${w} كغ، كم يزن على القمر تقريباً؟`,
        `Gravité lunaire ≈ 1/6 de la Terre. Poids sur la Lune d'un objet de ${w} kg sur Terre ?`,
        `The Moon's gravity is about 1/6 of Earth's. What would a ${w} kg (Earth) object weigh on the Moon?`], { u: [' كغ', ' kg', ' kg'] });
    }
    const emitT = F('space', 'التلسكوبات والمراصد', SRC_SPACE, 4);
    for (const obj of [600, 900, 1200, 1500, 2000]) for (const eye of [10, 20, 25, 30]) {
      emitT(7, obj / eye, `${obj}/${eye}`, [
        `تلسكوب بعده البؤري للشيئية ${obj} مم وللعينية ${eye} مم. ما قوة تكبيره؟ (التكبير = بعد الشيئية ÷ بعد العينية)`,
        `Télescope : focale objectif ${obj} mm, oculaire ${eye} mm. Grossissement ?`,
        `A telescope has objective focal length ${obj} mm and eyepiece ${eye} mm. Magnification?`], { u: [' مرة', '×', '×'] });
    }
    const emitS = F('space', 'النجوم والمجرات', SRC_SPACE, 4);
    for (const ly of [1, 2, 4, 10, 100, 1000]) {
      emitS(7, Math.round(ly * 9.46 * 100) / 100, `${ly}×9.46`, [
        `السنة الضوئية تقارب 9.46 تريليون كم. كم تريليون كم تساوي ${ly} سنة ضوئية؟`,
        `1 année-lumière ≈ 9,46 billions de km. Combien pour ${ly} années-lumière ?`,
        `One light-year is about 9.46 trillion km. How many trillion km is ${ly} light-years?`], { step: 2 });
    }
    const emitR = F('space', 'رحلات الفضاء', SRC_SPACE, 4);
    for (const mins of [80, 90, 100, 120]) {
      emitR(5, 1440 / mins, `1440/${mins}`, [
        `محطة فضائية تكمل دورة حول الأرض كل ${mins} دقيقة. كم دورة تكمل في اليوم (1440 دقيقة)؟`,
        `Station : une orbite toutes les ${mins} minutes. Combien d'orbites par jour (1440 min) ?`,
        `A station orbits Earth every ${mins} minutes. How many orbits per day (1440 min)?`], {});
    }
    for (const [y1, y2, a1, a2] of [[1961,1969,'أول رحلة بشرية لغاغارين','هبوط أبولو 11 على القمر'],[1990,2021,'إطلاق تلسكوب هابل','إطلاق تلسكوب جيمس ويب'],[1957,1961,'إطلاق سبوتنيك 1','أول رحلة بشرية'],[1969,1972,'هبوط أبولو 11','آخر هبوط مأهول أبولو 17'],[1998,2011,'بدء بناء محطة الفضاء الدولية','اكتمال بنائها الرئيسي']]) {
      emitR(5, y2 - y1, `${y2}−${y1}`, [
        `كم سنة بين ${a1} (${y1}) و${a2} (${y2})؟`,
        `Combien d'années entre ${y1} et ${y2} (événements spatiaux) ?`,
        `How many years between the space events of ${y1} and ${y2}?`], { u: [' سنة', ' ans', ' years'] });
    }
    for (const v of [8, 10, 12, 16, 20]) for (const t of [100, 500, 1000, 3600]) {
      emitR(6, v * t, `${v}×${t}`, [
        `مركبة فضائية تسير بسرعة ${v} كم/ثانية لمدة ${t} ثانية. كم كم تقطع؟`,
        `Vaisseau à ${v} km/s pendant ${t} s. Distance parcourue ?`,
        `A spacecraft travels at ${v} km/s for ${t} s. How far does it go?`], { u: [' كم', ' km', ' km'] });
    }
  }

  // ============================ HEALTH ============================
  const SRC_HEALTH = ['منظمة الصحة العالمية WHO — ثقافة صحية عامة', 'OMS — culture santé générale', 'WHO — general health culture'];
  { const emit = F('health', 'جسم الإنسان', SRC_HEALTH, 4);
    for (const bpm of [60, 65, 70, 72, 75, 80, 90]) {
      emit(5, bpm * 60 * 24, `${bpm}×60×24`, [
        `قلب ينبض ${bpm} نبضة في الدقيقة. كم نبضة في اليوم تقريباً؟`,
        `Cœur à ${bpm} battements/minute. Combien par jour ?`,
        `A heart beats ${bpm} times per minute. About how many beats per day?`], {});
      emit(4, bpm * 60, `${bpm}×60`, [
        `قلب ينبض ${bpm} نبضة في الدقيقة. كم نبضة في الساعة؟`,
        `Cœur à ${bpm} battements/minute. Combien par heure ?`,
        `A heart beats ${bpm} times per minute. How many per hour?`], {});
    }
    for (const r of [12, 14, 16, 18, 20]) {
      emit(5, r * 60 * 24, `${r}×60×24`, [
        `شخص يتنفس ${r} مرة في الدقيقة في الراحة. كم مرة يتنفس في اليوم تقريباً؟`,
        `Respiration : ${r}/minute au repos. Combien par jour ?`,
        `A person breathes ${r} times per minute at rest. About how many breaths per day?`], {});
    }
    const emitS = F('health', 'الرياضة والصحة', SRC_HEALTH, 4);
    for (const age of [20, 25, 30, 35, 40, 45, 50, 55, 60]) {
      emitS(6, 220 - age, `220−${age}`, [
        `بتقدير شائع: أقصى نبض قلب ≈ 220 − العمر. ما التقدير لشخص عمره ${age} سنة؟`,
        `Estimation courante : FC max ≈ 220 − âge. Pour ${age} ans ?`,
        `Common estimate: max heart rate ≈ 220 − age. Estimate for age ${age}?`], { u: [' نبضة/دقيقة', ' bpm', ' bpm'] });
      emitS(7, Math.round((220 - age) * 0.7), `(220−${age})×70%`, [
        `أقصى نبض مقدّر لعمر ${age} هو ${220 - age}. ما قيمة 70% منه (منطقة جهد متوسط تقريبية)؟`,
        `FC max estimée à ${age} ans : ${220 - age}. Que vaut 70 % de cette valeur ?`,
        `Estimated max heart rate at age ${age} is ${220 - age}. What is 70% of it?`], { u: [' نبضة/دقيقة', ' bpm', ' bpm'] });
    }
    for (const steps of [5000, 8000, 10000, 12000, 15000]) for (const stride of [0.6, 0.7, 0.8]) {
      emitS(6, Math.round(steps * stride) / 1000, `${steps}×${stride}/1000`, [
        `شخص يمشي ${steps} خطوة، طول خطوته ${stride} متر. كم كيلومتراً يمشي؟`,
        `${steps} pas de ${stride} m. Combien de km ?`,
        `${steps} steps of ${stride} m each. How many km?`], { u: [' كم', ' km', ' km'], step: 0.5 });
    }
    for (const cycles of [4, 5, 6]) {
      emitS(5, cycles * 1.5, `${cycles}×1.5`, [
        `دورة النوم تقارب 90 دقيقة (ساعة ونصف). كم ساعة نوم في ${cycles} دورات؟`,
        `Cycle de sommeil ≈ 90 min. Combien d'heures pour ${cycles} cycles ?`,
        `A sleep cycle is about 90 minutes. How many hours in ${cycles} cycles?`], { u: [' ساعة', ' h', ' hours'], step: 0.5 });
    }
    const emitN = F('health', 'التغذية الصحية', SRC_HEALTH, 4);
    for (const [w, h] of [[70,1.75],[60,1.6],[80,1.8],[90,1.8],[50,1.6],[100,2],[72,1.8],[64,1.6],[81,1.8],[56,1.75]]) {
      const bmi = Math.round((w / (h * h)) * 10) / 10;
      emitN(7, bmi, `${w}/${h}²`, [
        `مؤشر كتلة الجسم = الوزن (كغ) ÷ مربع الطول (م). ما مؤشر شخص وزنه ${w} كغ وطوله ${h} م؟ (تعريف حسابي فقط)`,
        `IMC = poids (kg) / taille² (m). IMC pour ${w} kg et ${h} m ?`,
        `BMI = weight (kg) / height² (m). BMI for ${w} kg and ${h} m?`], { step: 1 });
    }
    for (const glasses of [4, 6, 8, 10, 12]) {
      emitN(3, glasses * 250 / 1000, `${glasses}×250/1000`, [
        `كأس ماء سعته 250 ملليلتراً. كم لتراً في ${glasses} كؤوس؟`,
        `Verre de 250 ml. Combien de litres dans ${glasses} verres ?`,
        `A glass holds 250 ml. How many litres in ${glasses} glasses?`], { u: [' لتر', ' L', ' litres'], step: 0.25 });
    }
    for (const [a, b, c] of [[300,450,600],[250,500,750],[400,600,800],[200,350,500],[350,550,700]]) {
      emitN(4, a + b + c, `${a}+${b}+${c}`, [
        `وجبات يوم فيها ${a} و${b} و${c} سعرة حرارية. ما مجموع سعرات اليوم؟`,
        `Repas de ${a}, ${b} et ${c} kcal. Total du jour ?`,
        `Meals of ${a}, ${b} and ${c} kcal. Daily total?`], { u: [' سعرة', ' kcal', ' kcal'] });
    }
    const emitP = F('health', 'الوقاية والنظافة', SRC_HEALTH, 4);
    for (const total of [200, 400, 1000, 2000]) for (const p of [50, 75, 80, 90, 95]) {
      emitP(5, (total * p) / 100, `${total}×${p}%`, [
        `في مجموعة من ${total} شخص، ${p}% يغسلون أيديهم قبل الأكل. كم شخصاً يفعل ذلك؟`,
        `Groupe de ${total} personnes, ${p} % se lavent les mains avant de manger. Combien ?`,
        `In a group of ${total} people, ${p}% wash hands before eating. How many?`], {});
    }
    const emitM = F('health', 'الصحة النفسية', SRC_HEALTH, 4);
    for (const h of [6, 7, 8, 9]) for (const days of [7, 30]) {
      emitM(4, h * days, `${h}×${days}`, [
        `شخص ينام ${h} ساعات كل ليلة. كم ساعة ينام في ${days} يوماً؟`,
        `Sommeil de ${h} h/nuit. Combien d'heures en ${days} jours ?`,
        `Sleeping ${h} hours a night. How many hours in ${days} days?`], { u: [' ساعة', ' h', ' hours'] });
    }
  }

  // ============================ ENVIRONMENT ============================
  const SRC_ENV = ['برنامج الأمم المتحدة للبيئة UNEP', 'PNUE — Programme des Nations unies pour l\'environnement', 'UNEP — UN Environment Programme'];
  { const emit = F('environment', 'الطاقات المتجددة', SRC_ENV, 3);
    for (const w of [100, 200, 500, 1000, 1500, 2000]) for (const h of [2, 4, 5, 8, 10]) {
      emit(6, (w * h) / 1000, `${w}×${h}/1000`, [
        `جهاز قدرته ${w} واط يعمل ${h} ساعات. كم كيلوواط ساعة يستهلك؟`,
        `Appareil de ${w} W pendant ${h} h. Consommation en kWh ?`,
        `A ${w} W device runs for ${h} hours. Energy used in kWh?`], { u: [' كيلوواط ساعة', ' kWh', ' kWh'], step: 0.5 });
    }
    for (const panels of [4, 6, 8, 10, 12, 20]) for (const w of [300, 400, 500]) {
      emit(6, (panels * w) / 1000, `${panels}×${w}/1000`, [
        `منظومة شمسية فيها ${panels} لوحاً، قدرة كل لوح ${w} واط. ما قدرتها الإجمالية بالكيلوواط؟`,
        `${panels} panneaux de ${w} W. Puissance totale en kW ?`,
        `${panels} solar panels of ${w} W each. Total capacity in kW?`], { u: [' كيلوواط', ' kW', ' kW'], step: 0.5 });
    }
    for (const kwh of [100, 200, 300, 500, 1000]) for (const price of [5, 10, 15, 20]) {
      emit(5, kwh * price, `${kwh}×${price}`, [
        `فاتورة كهرباء: استهلاك ${kwh} كيلوواط ساعة بسعر ${price} دينار للكيلوواط ساعة. كم المبلغ؟`,
        `Facture : ${kwh} kWh à ${price} dinars/kWh. Montant ?`,
        `Electricity bill: ${kwh} kWh at ${price} dinars per kWh. Total?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    const emitC = F('environment', 'المناخ والطقس', SRC_ENV, 4);
    for (const c of [0, 5, 10, 15, 20, 25, 30, 35, 40, -5, -10]) {
      emitC(6, c * 9 / 5 + 32, `${c}×9/5+32`, [
        `درجة حرارة ${c}° مئوية، كم تساوي بالفهرنهايت؟ (ف = م×9/5+32)`,
        `${c} °C en degrés Fahrenheit ? (F = C×9/5+32)`,
        `${c}°C in Fahrenheit? (F = C×9/5+32)`], { u: ['°F', ' °F', '°F'], allowNeg: true, step: 5 });
    }
    for (const liters of [10, 20, 50, 100, 200]) {
      emitC(7, Math.round(liters * 2.3 * 10) / 10, `${liters}×2.3`, [
        `حرق لتر بنزين واحد ينتج نحو 2.3 كغ من CO₂. كم كغ ينتج حرق ${liters} لتراً؟`,
        `1 L d'essence brûlé ≈ 2,3 kg de CO₂. Pour ${liters} L ?`,
        `Burning 1 litre of petrol produces about 2.3 kg of CO₂. For ${liters} litres?`], { u: [' كغ', ' kg', ' kg'], step: 10 });
    }
    const emitR = F('environment', 'إعادة التدوير', SRC_ENV, 4);
    for (const total of [100, 200, 400, 500, 1000]) for (const p of [10, 20, 25, 30, 40, 50, 60]) {
      emitR(5, (total * p) / 100, `${total}×${p}%`, [
        `مدينة تنتج ${total} طن نفايات، يُعاد تدوير ${p}% منها. كم طناً يُعاد تدويره؟`,
        `Ville : ${total} t de déchets, ${p} % recyclés. Combien de tonnes ?`,
        `A city produces ${total} tonnes of waste, ${p}% recycled. How many tonnes?`], { u: [' طن', ' t', ' tonnes'] });
    }
    const emitW = F('environment', 'الماء والبيئة', SRC_ENV, 4);
    for (const mm of [5, 10, 20, 25, 50, 100]) for (const area of [10, 50, 100, 1000]) {
      emitW(7, mm * area, `${mm}×${area}`, [
        `مطر مقداره ${mm} مم فوق سطح مساحته ${area} م² (1 مم فوق 1 م² = 1 لتر). كم لتر ماء تجمّع؟`,
        `Pluie de ${mm} mm sur ${area} m² (1 mm/m² = 1 L). Combien de litres ?`,
        `${mm} mm of rain over ${area} m² (1 mm over 1 m² = 1 litre). How many litres?`], { u: [' لتر', ' L', ' litres'] });
    }
    for (const per of [50, 100, 150, 200]) for (const people of [4, 5, 10, 100]) {
      emitW(5, per * people, `${per}×${people}`, [
        `استهلاك الماء ${per} لتراً للشخص يومياً. كم لتراً يستهلك ${people} أشخاص في اليوم؟`,
        `Consommation d'eau : ${per} L/personne/jour. Pour ${people} personnes ?`,
        `Water use is ${per} litres per person per day. For ${people} people per day?`], { u: [' لتر', ' L', ' litres'] });
    }
    const emitN = F('environment', 'حماية الطبيعة', SRC_ENV, 4);
    for (const trees of [10, 25, 50, 100, 500, 1000]) {
      emitN(7, trees * 21, `${trees}×21`, [
        `شجرة بالغة تمتص نحو 21 كغ من CO₂ سنوياً (تقدير شائع). كم كغ تمتص ${trees} شجرة سنوياً؟`,
        `Un arbre adulte absorbe ≈ 21 kg de CO₂/an. Pour ${trees} arbres ?`,
        `A mature tree absorbs about 21 kg of CO₂ per year. For ${trees} trees?`], { u: [' كغ', ' kg', ' kg'] });
    }
    for (const total of [1000, 5000, 10000, 50000]) for (const p of [5, 10, 15, 20, 30]) {
      emitN(6, (total * p) / 100, `${total}×${p}%`, [
        `غابة مساحتها ${total} هكتار، فُقد ${p}% منها. كم هكتاراً فُقد؟`,
        `Forêt de ${total} ha, perte de ${p} %. Combien d'hectares perdus ?`,
        `A forest of ${total} hectares lost ${p}%. How many hectares lost?`], { u: [' هكتار', ' ha', ' hectares'] });
    }
  }

  // ============================ LANGUAGES ============================
  const SRC_LANG = ['اليونسكو UNESCO — لغات العالم', 'UNESCO — langues du monde', 'UNESCO — world languages'];
  { // language -> family / script tables (well-established classifications)
    const LANGS = [
      ['العربية','السامية','العربي'],['العبرية','السامية','العبري'],['الأمهرية','السامية','الإثيوبي'],
      ['الإنجليزية','الهندوأوروبية','اللاتيني'],['الفرنسية','الهندوأوروبية','اللاتيني'],['الإسبانية','الهندوأوروبية','اللاتيني'],
      ['الألمانية','الهندوأوروبية','اللاتيني'],['الروسية','الهندوأوروبية','السيريلي'],['الفارسية','الهندوأوروبية','العربي'],
      ['الأردية','الهندوأوروبية','العربي'],['الهندية','الهندوأوروبية','الديفاناغاري'],['البنغالية','الهندوأوروبية','البنغالي'],
      ['اليونانية','الهندوأوروبية','اليوناني'],['الإيطالية','الهندوأوروبية','اللاتيني'],['البرتغالية','الهندوأوروبية','اللاتيني'],
      ['التركية','التركية','اللاتيني'],['الأذرية','التركية','اللاتيني'],['الكازاخية','التركية','السيريلي'],
      ['الصينية الماندرين','الصينية التبتية','الصيني'],['التبتية','الصينية التبتية','التبتي'],
      ['اليابانية','اليابانية','الكانجي والكانا'],['الكورية','الكورية','الهانغول'],
      ['السواحيلية','النيجرية الكنغولية','اللاتيني'],['اليوروبا','النيجرية الكنغولية','اللاتيني'],
      ['الفيتنامية','الأستروآسيوية','اللاتيني'],['الخميرية','الأستروآسيوية','الخميري'],
      ['التايلاندية','التاي كاداي','التايلاندي'],['المنغولية','المنغولية','السيريلي'],
      ['الفنلندية','الأورالية','اللاتيني'],['المجرية','الأورالية','اللاتيني'],
    ];
    const emit = F('languages', 'عائلات اللغات', SRC_LANG, 1);
    const fams = [...new Set(LANGS.map((l) => l[1]))];
    for (const [name, fam] of LANGS) {
      emit(6, fam, fam, [
        `إلى أي عائلة لغوية تنتمي لغة ${name}؟`,
        `À quelle famille appartient la langue : ${name} ?`,
        `Which language family does ${name} belong to?`], { pool: fams });
    }
    const emitW = F('languages', 'الخط والكتابة', SRC_LANG, 1);
    const scripts = [...new Set(LANGS.map((l) => l[2]))];
    for (const [name, , script] of LANGS) {
      emitW(6, script, script, [
        `بأي خط تُكتب لغة ${name} أساساً؟`,
        `Avec quelle écriture s'écrit principalement : ${name} ?`,
        `In which script is ${name} mainly written?`], { pool: scripts });
    }
    // Arabic alphabet order
    const ALPHA = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
    const emitA = F('languages', 'الخط والكتابة', ['الأبجدية العربية — 28 حرفاً', 'Alphabet arabe — 28 lettres', 'Arabic alphabet — 28 letters'], 4);
    ALPHA.forEach((ch, i) => {
      emitA(4, i + 1, String(i + 1), [
        `ما ترتيب حرف «${ch}» في الأبجدية العربية (أ ب ت ث...)؟`,
        `Quel est le rang de la lettre « ${ch} » dans l'alphabet arabe ?`,
        `What is the position of the letter «${ch}» in the Arabic alphabet?`], { min: 1, max: 28 });
      emitA(4, ch, ch, [
        `ما الحرف رقم ${i + 1} في الأبجدية العربية (أ ب ت ث...)؟`,
        `Quelle est la lettre n°${i + 1} de l'alphabet arabe ?`,
        `What is letter number ${i + 1} of the Arabic alphabet?`], { pool: ALPHA });
    });
    // synonyms / antonyms tables
    const SYN = [['كبير','ضخم'],['صغير','ضئيل'],['سريع','عاجل'],['جميل','حسن'],['قوي','شديد'],['ضعيف','واهن'],['غني','ثري'],['فقير','معدم'],['ذكي','فطن'],['شجاع','مقدام'],['سعيد','مسرور'],['حزين','كئيب'],['قريب','دانٍ'],['بعيد','ناءٍ'],['سهل','يسير'],['صعب','عسير'],['نظيف','طاهر'],['قديم','عتيق'],['جديد','حديث'],['واسع','فسيح']];
    const ANT = [['كبير','صغير'],['طويل','قصير'],['سريع','بطيء'],['قوي','ضعيف'],['غني','فقير'],['سعيد','حزين'],['قريب','بعيد'],['سهل','صعب'],['نظيف','متسخ'],['قديم','جديد'],['واسع','ضيق'],['حار','بارد'],['ليل','نهار'],['فوق','تحت'],['يمين','يسار'],['أمام','خلف'],['بداية','نهاية'],['حي','ميت'],['نور','ظلام'],['صدق','كذب']];
    const emitS = F('languages', 'مفردات ومعانٍ', ['معاجم اللغة العربية — المترادفات والأضداد', 'Dictionnaires arabes — synonymes et antonymes', 'Arabic dictionaries — synonyms and antonyms'], 1);
    const synPool = SYN.map((p) => p[1]);
    // v1.3.1: antonym distractors of the same word type (adjectives with
    // adjectives, time/direction nouns with their own kind).
    const ANT_NOUNS = new Set(['ليل', 'نهار', 'فوق', 'تحت', 'يمين', 'يسار', 'أمام', 'خلف', 'بداية', 'نهاية', 'حي', 'ميت', 'نور', 'ظلام', 'صدق', 'كذب']);
    const antAll = [...new Set(ANT.flat())];
    const antPoolFor = (ans) => antAll.filter((x) => ANT_NOUNS.has(x) === ANT_NOUNS.has(ans));
    for (const [w, s] of SYN) emitS(3, s, s, [`ما مرادف كلمة «${w}»؟`, `Synonyme arabe de « ${w} » ?`, `Arabic synonym of «${w}»?`], { pool: synPool });
    for (const [w, a] of ANT) {
      emitS(3, a, a, [`ما ضد كلمة «${w}»؟`, `Antonyme arabe de « ${w} » ?`, `Arabic antonym of «${w}»?`], { pool: antPoolFor(a) });
      emitS(3, w, w, [`ما ضد كلمة «${a}»؟`, `Antonyme arabe de « ${a} » ?`, `Arabic antonym of «${a}»?`], { pool: antPoolFor(w) });
    }
    // world languages numeric
    const emitL = F('languages', 'لغات العالم', SRC_LANG, 4);
    for (const total of [7000, 7100, 7200]) for (const p of [10, 20, 40]) {
      emitL(6, (total * p) / 100, `${total}×${p}%`, [
        `يُقدَّر عدد لغات العالم بنحو ${total} لغة. إذا كان ${p}% منها مهدداً بالانقراض، فكم لغة مهددة تقريباً؟`,
        `Environ ${total} langues dans le monde, ${p} % menacées. Combien environ ?`,
        `There are about ${total} languages worldwide; ${p}% are endangered. About how many?`], {});
    }
  }

  // ============================ SCIENCES EXPANSION ============================
  const SRC_MATH = ['الرياضيات — الحساب والجبر', 'Mathématiques — calcul et algèbre', 'Mathematics — arithmetic and algebra'];
  { const emit = F('sciences', 'الرياضيات', SRC_MATH, 6);
    for (const a of range(123, 987, 37)) for (const b of range(115, 995, 53)) {
      emit(3, a + b, `${a}+${b}`, [`ما ناتج ${a} + ${b}؟`, `Combien font ${a} + ${b} ?`, `What is ${a} + ${b}?`], {});
      if (a > b) emit(3, a - b, `${a}−${b}`, [`ما ناتج ${a} − ${b}؟`, `Combien font ${a} − ${b} ?`, `What is ${a} − ${b}?`], {});
    }
    for (const a of range(12, 99, 3)) for (const b of range(3, 9)) {
      emit(4, a * b, `${a}×${b}`, [`ما ناتج ${a} × ${b}؟`, `Combien font ${a} × ${b} ?`, `What is ${a} × ${b}?`], {});
    }
    for (const a of range(12, 48, 4)) for (const b of range(11, 39, 4)) {
      emit(6, a * b, `${a}×${b}`, [`ما ناتج ${a} × ${b}؟`, `Combien font ${a} × ${b} ?`, `What is ${a} × ${b}?`], {});
    }
    for (const b of range(3, 19)) for (const q of range(12, 99, 7)) {
      emit(5, q, `${b * q}/${b}`, [`ما ناتج ${b * q} ÷ ${b}؟`, `Combien font ${b * q} ÷ ${b} ?`, `What is ${b * q} ÷ ${b}?`], {});
    }
    for (const a of range(37, 499, 17)) for (const b of range(3, 19)) {
      emit(6, a % b, `${a} mod ${b}`, [
        `ما باقي قسمة ${a} على ${b}؟`, `Quel est le reste de ${a} ÷ ${b} ?`, `What is the remainder of ${a} ÷ ${b}?`], { min: 0, max: b - 1, step: 1 });
    }
    for (const a of range(61, 120, 3)) emit(7, a * a, `${a}²`, [`ما مربع العدد ${a}؟`, `Carré de ${a} ?`, `Square of ${a}?`], {});
    for (const a of range(16, 30)) emit(8, a * a * a, `${a}³`, [`ما مكعب العدد ${a}؟`, `Cube de ${a} ?`, `Cube of ${a}?`], {});
    for (const a of range(21, 60, 2)) emit(7, a, `√${a * a}`, [`ما الجذر التربيعي للعدد ${a * a}؟`, `Racine carrée de ${a * a} ?`, `Square root of ${a * a}?`], {});
    for (const p of [5, 15, 25, 35, 45, 55, 65, 75, 85, 95]) for (const a of [120, 160, 200, 240, 320, 400, 480, 600, 800, 1200]) {
      emit(5, a + (a * p) / 100, `${a}+${p}%`, [
        `عدد قيمته ${a} زاد بنسبة ${p}%. ما قيمته الجديدة؟`,
        `${a} augmenté de ${p} %. Nouvelle valeur ?`,
        `${a} increased by ${p}%. New value?`], {});
      emit(5, a - (a * p) / 100, `${a}−${p}%`, [
        `عدد قيمته ${a} نقص بنسبة ${p}%. ما قيمته الجديدة؟`,
        `${a} diminué de ${p} %. Nouvelle valeur ?`,
        `${a} decreased by ${p}%. New value?`], {});
    }
    for (const a of range(2, 9)) for (const b of range(3, 12)) for (const x of range(3, 15, 2)) {
      emit(7, x, `(${a * x + b}−${b})/${a}`, [
        `إذا كان ${a}س + ${b} = ${a * x + b}، فما قيمة س؟`,
        `Si ${a}x + ${b} = ${a * x + b}, que vaut x ?`,
        `If ${a}x + ${b} = ${a * x + b}, what is x?`], {});
    }
    for (const a of range(2, 12)) for (const b of range(1, 20, 3)) for (const x of range(2, 12, 2)) {
      emit(6, a * x + b, `${a}×${x}+${b}`, [
        `دالة f(س) = ${a}س + ${b}. ما قيمة f(${x})؟`,
        `f(x) = ${a}x + ${b}. Que vaut f(${x}) ?`,
        `f(x) = ${a}x + ${b}. What is f(${x})?`], {});
    }
    for (const r1 of range(2, 12)) for (const r2 of range(r1 + 1, 15)) {
      emit(9, r1 + r2, `${r1}+${r2}`, [
        `جذرا معادلة تربيعية هما ${r1} و${r2}. ما مجموع الجذرين؟`,
        `Racines d'une équation : ${r1} et ${r2}. Leur somme ?`,
        `Roots of a quadratic are ${r1} and ${r2}. Their sum?`], {});
      emit(9, r1 * r2, `${r1}×${r2}`, [
        `جذرا معادلة تربيعية هما ${r1} و${r2}. ما جداء الجذرين؟`,
        `Racines d'une équation : ${r1} et ${r2}. Leur produit ?`,
        `Roots of a quadratic are ${r1} and ${r2}. Their product?`], {});
    }
    for (const a of range(20, 160, 10)) for (const b of range(15, 120, 15)) {
      if (a + b >= 180) continue;
      emit(5, 180 - a - b, `180−${a}−${b}`, [
        `مثلث زاويتاه ${a}° و${b}°. ما قياس الزاوية الثالثة؟`,
        `Triangle : angles ${a}° et ${b}°. Troisième angle ?`,
        `A triangle has angles ${a}° and ${b}°. Third angle?`], { u: ['°', '°', '°'], max: 180 });
    }
    for (const r of range(2, 30, 2)) {
      emit(7, Math.round(3.14 * r * r * 100) / 100, `3.14×${r}²`, [
        `دائرة نصف قطرها ${r} سم. ما مساحتها باعتبار π≈3.14؟`,
        `Cercle de rayon ${r} cm. Aire avec π≈3,14 ?`,
        `A circle has radius ${r} cm. Area using π≈3.14?`], { u: [' سم²', ' cm²', ' cm²'] });
      emit(6, Math.round(2 * 3.14 * r * 100) / 100, `2×3.14×${r}`, [
        `دائرة نصف قطرها ${r} سم. ما محيطها باعتبار π≈3.14؟`,
        `Cercle de rayon ${r} cm. Circonférence avec π≈3,14 ?`,
        `A circle has radius ${r} cm. Circumference using π≈3.14?`], { u: [' سم', ' cm', ' cm'] });
    }
    for (const a of range(3, 20, 1)) for (const b of range(2, 15, 3)) for (const c of [2, 5, 10]) {
      emit(6, a * b * c, `${a}×${b}×${c}`, [
        `متوازي مستطيلات أبعاده ${a} و${b} و${c} سم. ما حجمه؟`,
        `Pavé de ${a}×${b}×${c} cm. Volume ?`,
        `A cuboid measures ${a}×${b}×${c} cm. Volume?`], { u: [' سم³', ' cm³', ' cm³'] });
    }
    for (const a of range(12, 96, 6)) for (const b of range(8, 80, 8)) {
      emit(7, gcd(a, b), `PGCD(${a},${b})`, [
        `ما القاسم المشترك الأكبر للعددين ${a} و${b}؟`,
        `PGCD de ${a} et ${b} ?`, `GCD of ${a} and ${b}?`], {});
      emit(8, (a * b) / gcd(a, b), `PPCM(${a},${b})`, [
        `ما المضاعف المشترك الأصغر للعددين ${a} و${b}؟`,
        `PPCM de ${a} et ${b} ?`, `LCM of ${a} and ${b}?`], {});
    }
    for (const d of range(2, 9)) for (const n of range(1, 8)) {
      const ans = fracStr(n, d);
      emit(6, ans, `${n}/${d}`, [
        `بسّط الكسر ${n * 3}/${d * 3} إلى أبسط صورة.`,
        `Simplifiez la fraction ${n * 3}/${d * 3}.`,
        `Simplify the fraction ${n * 3}/${d * 3}.`],
        { pool: [fracStr(n + 1, d), fracStr(n, d + 1), `${n * 3}/${d}`, `${n}/${d * 3}`, fracStr(n + 2, d + 1)].filter((x) => x !== ans) });
    }
    for (const start of range(1, 20, 3)) for (const step of range(2, 12, 2)) {
      const s = [0, 1, 2, 3].map((i) => start + i * i * step);
      emit(8, start + 16 * step, `${start}+16×${step}`, [
        `ما العدد التالي في المتتالية: ${s.join('، ')}، …؟`,
        `Nombre suivant : ${s.join(', ')}, … ?`,
        `Next number: ${s.join(', ')}, …?`], {});
    }
  }
  { const emit = F('sciences', 'الفيزياء', ['الفيزياء — الميكانيك والكهرباء الأساسية', 'Physique — mécanique et électricité de base', 'Physics — basic mechanics and electricity'], 5);
    for (const d of [100, 240, 360, 500, 720, 1000, 1500, 3000]) for (const t of [10, 20, 25, 40, 50, 100]) {
      emit(5, d / t, `${d}/${t}`, [
        `جسم يقطع ${d} متر في ${t} ثانية بسرعة ثابتة. ما سرعته بالمتر/ثانية؟`,
        `${d} m en ${t} s à vitesse constante. Vitesse en m/s ?`,
        `${d} m in ${t} s at constant speed. Speed in m/s?`], { u: [' م/ث', ' m/s', ' m/s'] });
    }
    for (const m of [2, 5, 10, 20, 50, 100]) for (const a of [2, 3, 4, 5, 10]) {
      emit(6, m * a, `${m}×${a}`, [
        `كتلة ${m} كغ تتسارع بمقدار ${a} م/ث². ما القوة المحصلة بالنيوتن؟ (F=ma)`,
        `Masse ${m} kg, accélération ${a} m/s². Force en newtons ? (F=ma)`,
        `Mass ${m} kg accelerating at ${a} m/s². Net force in newtons? (F=ma)`], { u: [' نيوتن', ' N', ' N'] });
      emit(5, m * 10, `${m}×10`, [
        `باعتبار g=10 م/ث²، ما وزن جسم كتلته ${m} كغ بالنيوتن؟`,
        `Avec g=10 m/s², poids d'un objet de ${m} kg ?`,
        `Taking g=10 m/s², weight of a ${m} kg object in newtons?`], { u: [' نيوتن', ' N', ' N'] });
    }
    for (const v of [6, 12, 24, 48, 120, 220]) for (const r of [2, 3, 4, 6, 8, 12]) {
      emit(7, v / r, `${v}/${r}`, [
        `جهد ${v} فولت على مقاومة ${r} أوم. ما التيار بالأمبير؟ (قانون أوم I=V/R)`,
        `Tension ${v} V, résistance ${r} Ω. Intensité en ampères ?`,
        `Voltage ${v} V across ${r} Ω. Current in amperes?`], { u: [' أمبير', ' A', ' A'] });
    }
    for (const v of [12, 24, 110, 220]) for (const i of [0.5, 1, 2, 5, 10]) {
      emit(6, v * i, `${v}×${i}`, [
        `جهاز يعمل بجهد ${v} فولت وتيار ${i} أمبير. ما قدرته بالواط؟ (P=V×I)`,
        `Appareil : ${v} V, ${i} A. Puissance en watts ?`,
        `Device at ${v} V drawing ${i} A. Power in watts?`], { u: [' واط', ' W', ' W'] });
    }
    for (const m of [100, 200, 500, 1000]) for (const vol of [50, 100, 200, 250]) {
      emit(7, m / vol, `${m}/${vol}`, [
        `مادة كتلتها ${m} غرام وحجمها ${vol} سم³. ما كثافتها بالغرام/سم³؟`,
        `Masse ${m} g, volume ${vol} cm³. Masse volumique en g/cm³ ?`,
        `Mass ${m} g, volume ${vol} cm³. Density in g/cm³?`], { step: 0.5 });
    }
    for (const f of [50, 100, 200, 440, 1000]) for (const lam of [0.5, 1, 2, 3.4, 6.8]) {
      emit(8, Math.round(f * lam * 10) / 10, `${f}×${lam}`, [
        `موجة ترددها ${f} هرتز وطولها الموجي ${lam} متر. ما سرعتها؟ (v=f×λ)`,
        `Onde : fréquence ${f} Hz, longueur d'onde ${lam} m. Vitesse ?`,
        `A wave has frequency ${f} Hz and wavelength ${lam} m. Speed?`], { u: [' م/ث', ' m/s', ' m/s'] });
    }
    for (const m of [1, 2, 4, 5, 10]) for (const v of [2, 4, 6, 10, 20]) {
      emit(8, 0.5 * m * v * v, `½×${m}×${v}²`, [
        `جسم كتلته ${m} كغ وسرعته ${v} م/ث. ما طاقته الحركية بالجول؟ (½mv²)`,
        `Masse ${m} kg, vitesse ${v} m/s. Énergie cinétique en joules ?`,
        `Mass ${m} kg at ${v} m/s. Kinetic energy in joules?`], { u: [' جول', ' J', ' J'] });
    }
  }
  { const emit = F('sciences', 'الكيمياء', ['الكيمياء العامة — المول والتركيز', 'Chimie générale — mole et concentration', 'General chemistry — moles and concentration'], 5);
    for (const [name, mm] of [['الماء H₂O',18],['ثاني أكسيد الكربون CO₂',44],['كلوريد الصوديوم NaCl',58.5],['الغلوكوز C₆H₁₂O₆',180],['الأكسجين O₂',32],['الميثان CH₄',16]]) {
      for (const moles of [0.5, 1, 2, 3, 5, 10]) {
        emit(8, moles * mm, `${moles}×${mm}`, [
          `الكتلة المولية لـ${name} هي ${mm} غ/مول. ما كتلة ${moles} مول منه بالغرام؟`,
          `Masse molaire (${name}) = ${mm} g/mol. Masse de ${moles} mol ?`,
          `Molar mass of ${name} is ${mm} g/mol. Mass of ${moles} mol in grams?`], { u: [' غرام', ' g', ' g'] });
      }
    }
    for (const moles of [0.5, 1, 2, 4]) for (const vol of [0.5, 1, 2, 4]) {
      emit(8, moles / vol, `${moles}/${vol}`, [
        `محلول فيه ${moles} مول مذاب في ${vol} لتر. ما تركيزه المولاري (مول/لتر)؟`,
        `Solution : ${moles} mol dans ${vol} L. Concentration molaire ?`,
        `A solution has ${moles} mol in ${vol} L. Molar concentration?`], { u: [' مول/لتر', ' mol/L', ' mol/L'], step: 0.25 });
    }
    for (const ph of [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14]) {
      emit(8, ph < 7 ? 'حمضي' : ph === 7 ? 'متعادل' : 'قاعدي', ph < 7 ? 'pH<7' : ph === 7 ? 'pH=7' : 'pH>7', [
        `محلول pH له يساوي ${ph}. هل هو حمضي أم متعادل أم قاعدي؟`,
        `Solution de pH ${ph} : acide, neutre ou basique ?`,
        `A solution has pH ${ph}. Acidic, neutral or basic?`],
        { pool: ['حمضي', 'متعادل', 'قاعدي', 'غير محدد'] });
    }
  }

  // ============================ ECONOMICS EXPANSION ============================
  const SRC_ECON = ['الاقتصاد — حسابات مالية أساسية', 'Économie — calculs financiers de base', 'Economics — basic financial calculations'];
  { const emit = F('economics', 'المالية', SRC_ECON, 5);
    for (const price of [200, 400, 500, 800, 1000, 2000, 5000, 10000]) for (const d of [5, 10, 15, 20, 25, 30, 40, 50]) {
      emit(5, price - (price * d) / 100, `${price}−${d}%`, [
        `سلعة سعرها ${price} دينار وعليها تخفيض ${d}%. كم يدفع الزبون؟`,
        `Article à ${price} dinars, remise ${d} %. Prix payé ?`,
        `An item costs ${price} dinars with ${d}% discount. Price paid?`], { u: [' دينار', ' dinars', ' dinars'] });
      emit(6, price + (price * d) / 100, `${price}+${d}%`, [
        `سلعة سعرها قبل الضريبة ${price} دينار، وضريبة القيمة المضافة ${d}%. ما السعر النهائي؟`,
        `Prix hors taxe ${price} dinars, TVA ${d} %. Prix final ?`,
        `Pre-tax price ${price} dinars, VAT ${d}%. Final price?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    for (const cost of [100, 200, 400, 500, 800, 1000]) for (const p of [10, 20, 25, 50, 100]) {
      emit(6, cost + (cost * p) / 100, `${cost}+${p}%`, [
        `تاجر اشترى سلعة بـ ${cost} دينار وباعها بربح ${p}%. بكم باعها؟`,
        `Achat ${cost} dinars, bénéfice ${p} %. Prix de vente ?`,
        `Bought for ${cost} dinars, sold at ${p}% profit. Selling price?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    for (const capital of [10000, 20000, 50000, 100000, 200000]) for (const rate of [2, 3, 5, 8, 10]) for (const years of [1, 2, 3, 5]) {
      emit(7, (capital * rate * years) / 100, `${capital}×${rate}%×${years}`, [
        `رأس مال ${capital} دينار بفائدة بسيطة ${rate}% سنوياً لمدة ${years} ${years === 1 ? 'سنة' : 'سنوات'}. كم الفائدة؟`,
        `Capital ${capital} dinars, intérêt simple ${rate} %/an pendant ${years} an(s). Intérêt ?`,
        `Capital ${capital} dinars at ${rate}% simple interest for ${years} year(s). Interest earned?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    for (const amount of [50, 100, 200, 500, 1000]) for (const rate of [100, 130, 145, 150, 200, 240]) {
      emit(5, amount * rate, `${amount}×${rate}`, [
        `سعر صرف افتراضي: 1 يورو = ${rate} دينار. كم ديناراً تساوي ${amount} يورو؟`,
        `Change fictif : 1 € = ${rate} dinars. ${amount} € en dinars ?`,
        `Hypothetical rate: 1 euro = ${rate} dinars. How many dinars is ${amount} euros?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    const emitM = F('economics', 'الاقتصاد الكلي', SRC_ECON, 5);
    for (const gdp of [100, 200, 400, 800, 1600]) for (const pop of [10, 20, 40, 50]) {
      emitM(7, (gdp * 1000) / pop, `${gdp}000/${pop}`, [
        `ناتج محلي إجمالي ${gdp} مليار دينار وعدد سكان ${pop} مليون. ما نصيب الفرد بالدينار؟`,
        `PIB ${gdp} milliards, population ${pop} millions. PIB par habitant ?`,
        `GDP ${gdp} billion dinars, population ${pop} million. GDP per capita?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    for (const labor of [1000, 2000, 5000, 10000]) for (const unemp of [50, 100, 200, 500, 1000]) {
      if (unemp >= labor) continue;
      emitM(7, Math.round((unemp / labor) * 1000) / 10, `${unemp}/${labor}×100`, [
        `قوة عمل ${labor} شخص، منهم ${unemp} عاطلون. ما معدل البطالة بالنسبة المئوية؟`,
        `Population active ${labor}, chômeurs ${unemp}. Taux de chômage en % ?`,
        `Labour force ${labor}, unemployed ${unemp}. Unemployment rate in %?`], { u: PCT, max: 100, step: 2 });
    }
    const emitA = F('economics', 'المحاسبة', SRC_ECON, 5);
    for (const rev of [10000, 20000, 50000, 100000]) for (const exp of [4000, 8000, 15000, 30000, 60000]) {
      if (exp >= rev) continue;
      emitA(5, rev - exp, `${rev}−${exp}`, [
        `إيرادات شركة ${rev} دينار ومصاريفها ${exp} دينار. ما ربحها؟`,
        `Recettes ${rev}, dépenses ${exp}. Bénéfice ?`,
        `Revenue ${rev}, expenses ${exp}. Profit?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
  }

  // ============================ TECHNOLOGY EXPANSION ============================
  const SRC_TECH = ['علوم الحاسوب — أساسيات الأنظمة والبيانات', 'Informatique — systèmes et données', 'Computer science — systems and data basics'];
  { const emit = F('technology', 'الحاسوب', SRC_TECH, 5);
    for (const n of range(10, 250, 7)) {
      emit(8, n.toString(16).toUpperCase(), n.toString(16).toUpperCase(), [
        `ما تمثيل العدد العشري ${n} بالنظام الست عشري؟`,
        `Écriture hexadécimale de ${n} ?`,
        `Hexadecimal representation of ${n}?`],
        { pool: [(n + 1).toString(16).toUpperCase(), (n - 1).toString(16).toUpperCase(), (n + 16).toString(16).toUpperCase(), (n + 10).toString(16).toUpperCase(), n.toString(8)] });
    }
    for (const n of range(5, 120, 3)) {
      emit(7, n.toString(2), n.toString(2), [
        `ما تمثيل العدد العشري ${n} بالنظام الثنائي؟`,
        `Écriture binaire de ${n} ?`,
        `Binary representation of ${n}?`],
        { pool: [(n + 1).toString(2), (n - 1).toString(2), (n + 2).toString(2), (n * 2).toString(2), String(n)] });
    }
    for (const gb of [1, 2, 4, 8, 16, 32, 64, 128, 256, 512]) {
      emit(5, gb * 1000, `${gb}×1000`, [
        `كم ميغابايت في ${gb} غيغابايت (باعتبار 1 غيغابايت = 1000 ميغابايت)؟`,
        `Combien de Mo dans ${gb} Go (1 Go = 1000 Mo) ?`,
        `How many MB in ${gb} GB (1 GB = 1000 MB)?`], {});
    }
    for (const size of [100, 500, 1000, 2000, 5000]) for (const speed of [5, 10, 20, 50, 100]) {
      emit(7, size / speed, `${size}/${speed}`, [
        `ملف حجمه ${size} ميغابايت يُحمَّل بسرعة ${speed} ميغابايت/ثانية. كم ثانية يحتاج؟`,
        `Fichier de ${size} Mo à ${speed} Mo/s. Temps de téléchargement ?`,
        `A ${size} MB file downloads at ${speed} MB/s. How many seconds?`], { u: [' ثانية', ' s', ' seconds'] });
    }
    for (const [w, h] of [[1920,1080],[1280,720],[3840,2160],[800,600],[1024,768],[2560,1440]]) {
      emit(6, w * h, `${w}×${h}`, [
        `شاشة دقتها ${w}×${h}. كم بكسل فيها إجمالاً؟`,
        `Écran ${w}×${h}. Nombre total de pixels ?`,
        `A ${w}×${h} screen. Total pixels?`], {});
    }
    const emitP = F('technology', 'البرمجة', SRC_TECH, 5);
    for (const n of range(3, 20)) {
      emitP(7, n * (n - 1) / 2, `${n}×${n - 1}/2`, [
        `حلقة برمجية تنفذ عملية لكل زوج مختلف من ${n} عناصر (دون تكرار ودون ترتيب). كم عملية؟`,
        `Boucle sur chaque paire distincte de ${n} éléments. Combien d'opérations ?`,
        `A loop processes each distinct pair of ${n} items. How many operations?`], {});
    }
    for (const n of [8, 16, 32, 64, 128, 256, 512, 1024]) {
      emitP(8, Math.log2(n), `log2(${n})`, [
        `بحث ثنائي في قائمة مرتبة من ${n} عنصراً يحتاج في أسوأ حالة تقريباً كم مقارنة؟`,
        `Recherche dichotomique dans ${n} éléments : comparaisons au pire ?`,
        `Binary search in a sorted list of ${n} items needs about how many comparisons worst-case?`], {});
    }
    const emitI = F('technology', 'الإنترنت', SRC_TECH, 5);
    for (const mbps of [8, 16, 40, 80, 100, 200, 1000]) {
      emitI(6, mbps / 8, `${mbps}/8`, [
        `سرعة إنترنت ${mbps} ميغابت/ثانية تساوي كم ميغابايت/ثانية؟ (1 بايت = 8 بت)`,
        `${mbps} Mbit/s = combien de Mo/s ?`,
        `${mbps} Mbit/s equals how many MB/s?`], { u: [' ميغابايت/ثانية', ' Mo/s', ' MB/s'], step: 1 });
    }
  }

  // ============================ GEOGRAPHY EXPANSION ============================
  const SRC_GEO = ['الجغرافيا — خرائط ومناطق زمنية وكثافة سكانية', 'Géographie — cartes, fuseaux, densité', 'Geography — maps, time zones, density'];
  { const emit = F('geography', 'الخرائط', SRC_GEO, 4);
    for (const scale of [10000, 25000, 50000, 100000, 250000, 1000000]) for (const cm of [2, 4, 5, 8, 10, 20]) {
      emit(7, (scale * cm) / 100000, `${scale}×${cm}/100000`, [
        `خريطة مقياسها 1:${scale}، ومسافة على الخريطة ${cm} سم. كم كيلومتراً على الأرض؟`,
        `Carte au 1:${scale}, distance ${cm} cm. Combien de km réels ?`,
        `Map scale 1:${scale}, map distance ${cm} cm. How many real km?`], { u: [' كم', ' km', ' km'] });
    }
    const emitT = F('geography', 'الحدود الجغرافية', SRC_GEO, 4);
    for (const diff of range(1, 12)) for (const hour of [8, 10, 12, 15, 18, 20]) {
      const res = (hour + diff) % 24;
      emitT(6, res, `${hour}+${diff}`, [
        `مدينة تتقدم على مدينتك بـ ${diff} ${diff === 1 ? 'ساعة' : 'ساعات'}. إذا كانت الساعة عندك ${hour}:00، فكم الساعة عندها (بنظام 24 ساعة)؟`,
        `Ville en avance de ${diff} h. Il est ${hour} h chez vous, quelle heure là-bas (24 h) ?`,
        `A city is ${diff} hour(s) ahead of yours. If it is ${hour}:00 for you, what hour is it there (24h)?`], { min: 0, max: 23, step: 1 });
    }
    const emitD = F('geography', 'الجغرافيا الاقتصادية', SRC_GEO, 4);
    for (const pop of [100000, 500000, 1000000, 5000000, 10000000]) for (const area of [100, 500, 1000, 5000, 10000]) {
      emitD(7, pop / area, `${pop}/${area}`, [
        `منطقة سكانها ${pop} نسمة ومساحتها ${area} كم². ما كثافتها السكانية (نسمة/كم²)؟`,
        `Région : ${pop} habitants, ${area} km². Densité (hab/km²) ?`,
        `A region has ${pop} people over ${area} km². Population density (people/km²)?`], {});
    }
    // currency reverse + continent membership from dataset
    const emitC = F('geography', 'الدول والعواصم', ['الأمم المتحدة — الدول الأعضاء', 'ONU — États membres', 'United Nations — member states'], 4);
    const curs = [...new Set(COUNTRIES.map((c) => c[7]))];
    const seenCur = new Set();
    for (const c of COUNTRIES) {
      if (seenCur.has(c[7])) continue; seenCur.add(c[7]);
      emitC(6, c[0], c[0], [
        `عملة «${c[7]}» هي عملة أي دولة من هذه الدول؟`,
        `La monnaie « ${c[7]} » est celle de quel pays ?`,
        `The currency «${c[7]}» belongs to which of these countries?`],
        { pool: COUNTRIES.map((x) => x[0]) });
    }
    const contCounts = {};
    for (const c of COUNTRIES) contCounts[c[6]] = (contCounts[c[6]] || 0) + 1;
    for (const [key, n] of Object.entries(contCounts)) {
      emitC(6, n, String(n), [
        `في قاعدة بيانات هذه الموسوعة (${COUNTRIES.length} دولة)، كم دولة مسجلة من قارة ${CONTINENTS[key][0]}؟`,
        `Dans la base de cette encyclopédie (${COUNTRIES.length} pays), combien de pays d'${CONTINENTS[key][1]} ?`,
        `In this encyclopedia's database (${COUNTRIES.length} countries), how many are from ${CONTINENTS[key][2]}?`], {});
    }
  }

  // ============================ ALGERIA EXPANSION ============================
  { const emit = F('algeria', 'الاقتصاد الجزائري', ['حسابات بالدينار الجزائري — سياقات يومية', 'Calculs en dinars algériens', 'Algerian dinar everyday calculations'], 5);
    for (const price of [50, 80, 100, 120, 150, 200, 250, 300, 450, 600, 800, 1000]) for (const qty of [2, 3, 4, 5, 6, 8, 10, 12]) {
      emit(3, price * qty, `${price}×${qty}`, [
        `سلعة ثمنها ${price} دينار. كم ثمن ${qty} منها؟`,
        `Article à ${price} dinars. Prix de ${qty} articles ?`,
        `An item costs ${price} dinars. Cost of ${qty}?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    for (const paid of [500, 1000, 2000, 5000]) for (const price of [120, 250, 380, 450, 750, 900, 1500, 3200]) {
      if (price >= paid) continue;
      emit(4, paid - price, `${paid}−${price}`, [
        `اشتريت سلعة بـ ${price} دينار ودفعت ${paid} دينار. كم يرجع لك البائع؟`,
        `Achat ${price} dinars, payé ${paid}. Monnaie rendue ?`,
        `You buy for ${price} dinars and pay ${paid}. Change?`], { u: [' دينار', ' dinars', ' dinars'] });
    }
    for (const km of [100, 200, 300, 400, 600, 800, 1000, 1500]) for (const v of [50, 60, 80, 100, 120]) {
      emit(6, Math.round((km / v) * 100) / 100, `${km}/${v}`, [
        `رحلة بين مدينتين جزائريتين مسافتها ${km} كم بسرعة متوسطة ${v} كم/ساعة. كم ساعة تستغرق؟`,
        `Trajet de ${km} km à ${v} km/h de moyenne. Durée en heures ?`,
        `A ${km} km trip at average ${v} km/h. How many hours?`], { u: [' ساعة', ' h', ' hours'], step: 0.5 });
    }
    const emitW = F('algeria', 'الولايات الجزائرية', ['الجريدة الرسمية — التقسيم الإداري الجزائري', 'Journal officiel — découpage administratif', 'Official Gazette — Algerian administrative division'], 4);
    for (const [code, ar] of WILAYAS) {
      emitW(7, 58 - code, `58−${code}`, [
        `ولاية ${ar} رقمها ${code} من بين 58 ولاية. كم ولاية تأتي بعدها في الترقيم؟`,
        `Wilaya de ${ar} : n°${code} sur 58. Combien de wilayas après elle ?`,
        `${ar} wilaya is number ${code} of 58. How many wilayas come after it?`], { min: 0, max: 57 });
    }
  }

  // ============================ SPORT EXPANSION ============================
  { const emit = F('sport', 'كرة القدم', ['قوانين كرة القدم — نظام النقاط', 'Règles du football — points', 'Football rules — points system'], 5);
    for (const w of range(0, 20, 2)) for (const d of range(0, 15, 3)) {
      emit(5, w * 3 + d, `${w}×3+${d}`, [
        `فريق كرة قدم فاز في ${w} مباراة وتعادل في ${d}. كم نقطة جمع؟ (الفوز 3 نقاط والتعادل نقطة)`,
        `Équipe : ${w} victoires, ${d} nuls. Combien de points ? (3 par victoire, 1 par nul)`,
        `A team won ${w} and drew ${d}. How many points? (3 per win, 1 per draw)`], { u: [' نقطة', ' points', ' points'] });
    }
    for (const gf of [20, 35, 40, 55, 60, 75, 90]) for (const ga of [10, 15, 25, 30, 45]) {
      emit(5, gf - ga, `${gf}−${ga}`, [
        `فريق سجل ${gf} هدفاً واستقبل ${ga}. ما فارق أهدافه؟`,
        `Équipe : ${gf} buts marqués, ${ga} encaissés. Différence de buts ?`,
        `A team scored ${gf} and conceded ${ga}. Goal difference?`], { allowNeg: true });
    }
    const emitO = F('sport', 'الألعاب الأولمبية', ['اللجنة الأولمبية الدولية IOC', 'Comité international olympique', 'International Olympic Committee'], 5);
    for (const year of [2000, 2004, 2008, 2012, 2016, 2020, 2024]) {
      emitO(4, year + 4, `${year}+4`, [
        `الألعاب الأولمبية الصيفية تقام كل 4 سنوات. إذا أقيمت في ${year}، فمتى تقام التي بعدها؟`,
        `Jeux olympiques d'été tous les 4 ans. Après ${year} ?`,
        `Summer Olympics are every 4 years. After ${year}, when is the next?`], { step: 4 });
    }
    const emitA = F('sport', 'ألعاب القوى', ['الاتحاد الدولي لألعاب القوى World Athletics', 'World Athletics', 'World Athletics'], 5);
    for (const dist of [100, 200, 400, 800, 1500, 5000, 10000]) for (const t of [10, 20, 25, 50, 100, 200]) {
      if (dist / t > 12) continue;
      emitA(6, Math.round((dist / t) * 100) / 100, `${dist}/${t}`, [
        `عدّاء قطع ${dist} متر في ${t} ثانية. ما سرعته المتوسطة بالمتر/ثانية؟`,
        `Coureur : ${dist} m en ${t} s. Vitesse moyenne en m/s ?`,
        `A runner covers ${dist} m in ${t} s. Average speed in m/s?`], { u: [' م/ث', ' m/s', ' m/s'], step: 0.5 });
    }
    const emitB = F('sport', 'كرة السلة', ['قوانين كرة السلة FIBA', 'Règles FIBA', 'FIBA basketball rules'], 5);
    for (const two of range(5, 30, 5)) for (const three of range(2, 15, 3)) for (const ft of [0, 5, 10]) {
      emitB(5, two * 2 + three * 3 + ft, `${two}×2+${three}×3+${ft}`, [
        `لاعب سلة سجل ${two} سلة بنقطتين و${three} رميات ثلاثية و${ft} رمية حرة. كم نقطة سجل؟`,
        `Basketteur : ${two} paniers à 2 pts, ${three} tirs à 3 pts, ${ft} lancers francs. Total ?`,
        `A player made ${two} two-pointers, ${three} three-pointers and ${ft} free throws. Total points?`], { u: [' نقطة', ' points', ' points'] });
    }
  }

  // ============================ CULTURE / HISTORY / ARTS / LAW / ISLAM ============================
  { const emit = F('culture', 'المعرفة اليومية', ['حسابات يومية — وقت وتقويم', 'Calculs du quotidien — temps et calendrier', 'Everyday calculations — time and calendar'], 5);
    for (const h of range(1, 24)) {
      emit(3, h * 60, `${h}×60`, [`كم دقيقة في ${h} ${h === 1 ? 'ساعة' : 'ساعات'}؟`, `Combien de minutes dans ${h} heure(s) ?`, `How many minutes in ${h} hour(s)?`], { u: [' دقيقة', ' minutes', ' minutes'] });
    }
    for (const d of [7, 14, 30, 90, 180, 365]) {
      emit(4, d * 24, `${d}×24`, [`كم ساعة في ${d} يوماً؟`, `Combien d'heures dans ${d} jours ?`, `How many hours in ${d} days?`], { u: [' ساعة', ' heures', ' hours'] });
    }
    for (const pages of [120, 180, 240, 300, 360, 480, 600]) for (const per of [10, 15, 20, 30, 40]) {
      emit(5, pages / per, `${pages}/${per}`, [
        `كتاب من ${pages} صفحة تقرأ منه ${per} صفحة يومياً. في كم يوم تنهيه؟`,
        `Livre de ${pages} pages, ${per} pages/jour. En combien de jours ?`,
        `A ${pages}-page book, reading ${per} pages a day. How many days to finish?`], { u: [' يوم', ' jours', ' days'] });
    }
    const emitH = F('history', 'التاريخ الحديث', ['التاريخ — حساب القرون والسنوات', 'Histoire — siècles et années', 'History — centuries and years'], 5);
    for (const year of [476, 622, 711, 1099, 1258, 1453, 1492, 1517, 1789, 1830, 1914, 1939, 1945, 1962, 1969, 2001]) {
      emitH(6, Math.floor((year - 1) / 100) + 1, `⌊(${year}−1)/100⌋+1`, [
        `سنة ${year} ميلادية تنتمي إلى أي قرن؟`,
        `L'année ${year} appartient à quel siècle ?`,
        `The year ${year} belongs to which century?`], { min: 1, max: 21 });
    }
    const events = [[622,'الهجرة النبوية'],[711,'فتح الأندلس'],[1258,'سقوط بغداد'],[1453,'فتح القسطنطينية'],[1492,'سقوط غرناطة'],[1789,'الثورة الفرنسية'],[1830,'احتلال الجزائر'],[1914,'الحرب العالمية الأولى'],[1939,'الحرب العالمية الثانية'],[1945,'نهاية الحرب العالمية الثانية'],[1962,'استقلال الجزائر'],[1969,'هبوط الإنسان على القمر']];
    for (let i = 0; i < events.length; i++) for (let j = i + 1; j < events.length; j++) {
      emitH(5, events[j][0] - events[i][0], `${events[j][0]}−${events[i][0]}`, [
        `كم سنة بين ${events[i][1]} (${events[i][0]}) و${events[j][1]} (${events[j][0]})؟`,
        `Combien d'années entre ${events[i][0]} et ${events[j][0]} ?`,
        `How many years between ${events[i][0]} and ${events[j][0]}?`], { u: [' سنة', ' ans', ' years'] });
    }
    const emitArt = F('arts', 'الموسيقى', ['الموسيقى والسينما — حسابات فنية', 'Musique et cinéma — calculs', 'Music and cinema — calculations'], 5);
    for (const bpm of [60, 72, 90, 100, 120, 144, 180]) {
      emitArt(6, Math.round((60 / bpm) * 100) / 100, `60/${bpm}`, [
        `إيقاع موسيقي سرعته ${bpm} نبضة في الدقيقة. كم ثانية بين كل نبضتين؟`,
        `Tempo de ${bpm} battements/minute. Secondes entre deux battements ?`,
        `Tempo of ${bpm} beats per minute. Seconds between beats?`], { u: [' ثانية', ' s', ' seconds'], step: 0.25 });
    }
    for (const freq of [110, 220, 330, 440]) for (const oct of [1, 2, 3]) {
      emitArt(7, freq * Math.pow(2, oct), `${freq}×2^${oct}`, [
        `نغمة ترددها ${freq} هرتز. ما تردد النغمة الأعلى منها بـ ${oct} ${oct === 1 ? 'أوكتاف' : 'أوكتافات'}؟ (الأوكتاف يضاعف التردد)`,
        `Note de ${freq} Hz, ${oct} octave(s) plus haut. Fréquence ?`,
        `A note at ${freq} Hz, ${oct} octave(s) higher. Frequency?`], { u: [' هرتز', ' Hz', ' Hz'] });
    }
    const emitFilm = F('arts', 'السينما', ['السينما — مدة وعرض', 'Cinéma — durée', 'Cinema — duration'], 5);
    for (const h of [1, 2, 3]) for (const m of [0, 15, 30, 45]) {
      emitFilm(4, h * 60 + m, `${h}×60+${m}`, [
        `فيلم مدته ${h} ${h === 1 ? 'ساعة' : 'ساعات'} و${m} دقيقة. كم دقيقة مدته إجمالاً؟`,
        `Film de ${h} h ${m} min. Durée totale en minutes ?`,
        `A film lasts ${h} hour(s) and ${m} minutes. Total minutes?`], { u: [' دقيقة', ' minutes', ' minutes'] });
    }
    const emitLaw = F('law', 'السياسة', ['القانون والسياسة — حسابات انتخابية', 'Droit et politique — calculs électoraux', 'Law and politics — election calculations'], 5);
    for (const total of [100, 200, 300, 400, 500]) {
      emitLaw(6, Math.floor(total / 2) + 1, `${total}/2+1`, [
        `مجلس فيه ${total} مقعد. كم مقعداً يلزم للأغلبية المطلقة (أكثر من النصف)؟`,
        `Assemblée de ${total} sièges. Majorité absolue ?`,
        `An assembly has ${total} seats. Seats needed for an absolute majority?`], {});
    }
    for (const votes of [10000, 50000, 100000, 500000]) for (const p of [25, 40, 45, 50, 55, 60]) {
      emitLaw(5, (votes * p) / 100, `${votes}×${p}%`, [
        `مرشح حصل على ${p}% من ${votes} صوت. كم صوتاً حصل عليه؟`,
        `Candidat : ${p} % de ${votes} voix. Combien de voix ?`,
        `A candidate got ${p}% of ${votes} votes. How many votes?`], { u: [' صوت', ' voix', ' votes'] });
    }
    const emitIsl = F('islam', 'علوم القرآن', ['المصحف الشريف — عدد آيات السور', 'Le Coran — nombre de versets', 'The Qur\'an — ayah counts'], 5);
    const picked = SURAHS.filter((s) => s[2] >= 20);
    for (let i = 0; i < picked.length; i += 3) for (let j = i + 1; j < picked.length; j += 4) {
      const [o1, n1, a1] = picked[i]; const [o2, n2, a2] = picked[j];
      emitIsl(7, a1 + a2, `${a1}+${a2}`, [
        `سورة ${n1} آياتها ${a1} وسورة ${n2} آياتها ${a2}. ما مجموع آيات السورتين؟`,
        `Sourate ${n1} : ${a1} versets ; sourate ${n2} : ${a2}. Total ?`,
        `Surah ${n1} has ${a1} ayahs and Surah ${n2} has ${a2}. Total ayahs?`], { u: [' آية', ' versets', ' ayahs'] });
    }
    for (const juz of [1, 2, 5, 10, 15, 20, 30]) {
      emitIsl(4, 30 - juz, `30−${juz}`, [
        `القرآن الكريم مقسم إلى 30 جزءاً. إذا قرأت ${juz} ${juz === 1 ? 'جزءاً' : 'أجزاء'}، كم جزءاً يتبقى لختمه؟`,
        `Le Coran compte 30 juz. Après en avoir lu ${juz}, combien en reste-t-il ?`,
        `The Qur'an has 30 ajza. After reading ${juz}, how many remain?`], { min: 0, max: 30 });
    }
  }

  cache = out;
  return cache;
}

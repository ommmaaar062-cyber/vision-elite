# VISION ELITE — الموسوعة العالمية للمعرفة والتحديات والمسابقات

منصة معرفية تفاعلية: **100 مرحلة** متدرجة من السهل جداً إلى «نخبة المعرفة»، أسئلة موثقة بمصادرها في **18 مجالاً و163 قسماً فرعياً** (منها مجالات جديدة: الذكاء الاصطناعي، علوم البيانات والإحصاء، الأمن السيبراني، الفضاء وعلم الفلك، الصحة والطب — ثقافة عامة لا نصيحة طبية — البيئة والطاقة، اللغات واللسانيات)، أيقونات منظمة موحدة لكل مجال، بثلاث لغات (العربية، الفرنسية، الإنجليزية)، تعمل كتطبيق ويب قابل للتثبيت (PWA) على الهاتف والحاسوب.

## العدد الفعلي للأسئلة (بدون أرقام وهمية)

- **المجموع الحالي: 70,007 سؤالاً** — العربية 47,578 · الفرنسية 11,245 · الإنجليزية 11,184
- **1,400 سؤال منسّق** مكتوب ومراجَع يدوياً عبر المجالات الثمانية عشر (منها 60 للذكاء الاصطناعي)، لكل سؤال شرح ومصدر.
- **68,742 سؤالاً مولّداً حتمياً** من قواعد بيانات حقائق موثقة ومسائل عددية صحيحة بالبناء مدمجة في الكود (عواصم وقارات وعملات الدول، العناصر الكيميائية، رياضيات وفيزياء وكيمياء، اقتصاد ومالية، تكنولوجيا وتحويلات ثنائية، جغرافيا وخرائط، تاريخ، رياضة، ثقافة وتقويم، حساب زكاة 2.5%، سياقات جزائرية بالدينار، فنون، قانون وانتخابات، ولايات الجزائر الـ58، سور القرآن الـ114 ترتيباً وآياتٍ ومكية/مدنية، الكواكب) — كل سؤال بشرح ومصدر، وبدون تكرار (يتحقق منها `npm run validate`).
- الهدف المستقبلي **100,000 سؤال**: البنية جاهزة لذلك عبر الاستيراد الجماعي (CSV/JSON/Excel من لوحة الإدارة) وقاعدة البيانات السحابية. التطبيق يعرض دائماً العدد الفعلي فقط.

## ما يعمل الآن (النسخة المحلية أولاً — مجاناً بالكامل)

- **بدون تسجيل دخول نهائياً**: التطبيق يفتح مباشرة على الرئيسية بملف محلي تلقائي («زائر»، الاسم قابل للتعديل من ملفي/الإعدادات، ويظهر في الشهادة وتحديات الأصدقاء)، والتقدم والنقاط والأوسمة محفوظة في المتصفح، ولوحة الإدارة متاحة مباشرة من القائمة. أي حساب قديم على الجهاز يُرحَّل تقدمه تلقائياً إلى الملف المحلي.
- مراحل 1–100 كلعبة منظمة: خريطة بمجموعات صعوبة كل 10 مراحل (مغلقة/حالية/مكتملة + نجوم: 8/10 نجمة، 9/10 نجمتان، 10/10 ثلاث نجوم)، **10 أسئلة مختلطة المجالات لكل مرحلة** بصعوبة متدرجة، النجاح بـ8/10 يفتح التالية، 10 نقاط/إجابة (المرحلة الكاملة 100 نقطة)، مكافآت مرحلة كاملة وكل 10 مراحل، والتقدم القديم محفوظ، لقب **VISION ELITE MASTER** وشهادة رقمية قابلة للتحميل بعد المرحلة 100.
- أنماط لعب: عشوائي 10/20/50/100، تحدي سرعة، بدون أخطاء، سؤال اليوم، تحدٍ أسبوعي وشهري (بذرة حتمية)، حسب المجال/الصعوبة، شامل، و**تحدي أصدقاء برابط قابل للمشاركة** (نفس الأسئلة، مقارنة النتيجتين، إعلان الفائز، سجل).
- مستويات وأوسمة، لوحة متصدرين (يومي/أسبوعي/شهري/سنوي/حسب المجال/حسب المراحل) لحسابات الجهاز.
- بحث شامل مع تصفية، مكتبة مراجع حقيقية + رفع PDF محلي (IndexedDB).
- مساعد ذكي **محلي** صادق: يحلّل نقاط الضعف من سجلك، يقترح مجالات، يبني اختبارات مخصصة، ويصوغ أسئلة موسومة «مولّد بالذكاء الاصطناعي — بانتظار المراجعة» لا تدخل البنك إلا بعد الاعتماد. لا يوجد نموذج لغوي خارجي مربوط في هذه النسخة.
- اقتراح أسئلة + إبلاغ عن الأخطاء → قائمة مراجعة إدارية.
- لوحة إدارة: CRUD أسئلة، نشر/إلغاء نشر، استيراد CSV/JSON/Excel مع كشف المكرر وتقرير، تصدير، مراجعة، بلاغات، إدارة مستخدمين وصلاحيات (مدير عام/مشرف/محرر/مستخدم)، إحصائيات.
- إشعارات داخل التطبيق + إذن إشعارات المتصفح، وضع ليلي/نهاري، صوت، تصدير/استيراد بياناتي، PWA.

**حدود النسخة المحلية بصراحة:** الملف المحلي والتقدم والترتيب محفوظة في متصفح كل جهاز (localStorage). الترتيب العالمي، المنافسات المباشرة لحظياً، والمزامنة بين الأجهزة تحتاج تفعيل السحابة.

## تطبيق أندرويد (APK)

نفس التطبيق كتطبيق هاتف أندرويد أصلي (غلاف WebView في `android-app/`، يعمل دون إنترنت وبدون تسجيل دخول، وبنك الأسئلة كاملاً داخل التطبيق):

- **التحميل:** https://github.com/ommmaaar062-cyber/vision-elite/releases/download/v1.0-android/vision-elite.apk
- التثبيت: حمّل الملف وافتحه؛ إذا طلب أندرويد السماح بالتثبيت من المتصفح («Install unknown apps») وافق ثم أكمل.
- يُبنى الـAPK تلقائياً في GitHub Actions (`.github/workflows/build-apk.yml`: بناء ويب بمسارات نسبية، JDK 17، Gradle 8.7، `assembleDebug`) ويُنشر كأصل في إصدار `v1.0-android`. applicationId: `com.ommmaaar.visionelite`، الإصدار 1.1 (versionCode 2).
- زر «تحميل تطبيق أندرويد (APK)» موجود أيضاً في الصفحة الرئيسية والإعدادات، ونسخة الويب قابلة للتثبيت كـPWA من المتصفح.

## تفعيل السحابة (Supabase) — الخطوة التالية

1. أنشئ مشروعاً في [supabase.com](https://supabase.com) (توجد خطة مجانية؛ عند النمو الكبير — 100 ألف سؤال وآلاف المستخدمين وتخزين ملفات — قد تلزم خطة مدفوعة).
2. نفّذ `supabase/schema.sql` في SQL Editor (جداول: profiles, questions, results, challenges, review_queue, reports مع RLS).
3. في GitHub: Settings ← Secrets and variables ← Actions: أضف المتغير `VITE_SUPABASE_URL` والسر `VITE_SUPABASE_ANON_KEY`، ثم أعد تشغيل النشر.
4. رقِّ حسابك إلى admin بسطر SQL الموجود في آخر ملف المخطط.

GitHub Pages نفسه مجاني للمستودعات العامة. لا توجد أي تكاليف أخرى في النسخة الحالية.

## التطوير المحلي

```bash
npm install
npm run dev        # تطوير
npm run validate   # التحقق من بنك الأسئلة (أعداد، تكرار، صحة البنية)
VITE_BASE=/vision-elite/ npm run build
python3 scripts/make-icons.py   # توليد أيقونات PWA (يُشغَّل تلقائياً في CI)
```

النشر تلقائي عبر GitHub Actions (`.github/workflows/deploy.yml`) إلى GitHub Pages عند كل دفع إلى `main`.

## البنية

- `src/data/taxonomy.js` — المجالات والأقسام والمراحل والمستويات
- `src/data/curated/*.json` — الأسئلة المنسّقة (ملف لكل مجال)
- `src/data/datasets.js` + `generators.js`/`generators2.js`/`generators3.js`/`generators4.js` — قواعد الحقائق ومولّدات الأسئلة
- `src/data/bank.js` — تجميع البنك وإزالة التكرار والإحصائيات
- `src/App.jsx` — الواجهات ومحرك الاختبارات · `src/store.js` — التخزين المحلي وربط Supabase الاختياري
- `supabase/schema.sql` — مخطط قاعدة البيانات السحابية

---

## English summary

VISION ELITE is a knowledge-quiz platform with 100 progressive stages of 10 questions each (pass 8/10, 10 points per correct answer, stars per stage) and a **real, counted** question bank of **70,007 questions** (Arabic 47,578 · French 11,245 · English 11,184): 1,400 hand-curated questions across 18 categories / 163 subcategories (new: Artificial Intelligence, Data Science & Statistics, Cybersecurity, Space & Astronomy, Health & Medicine — general culture, not medical advice — Environment & Energy, Languages & Linguistics; organized unified SVG icons per category) plus 68,742 deterministically generated questions from embedded verified fact datasets and correct-by-construction numeric problems (capitals, elements, math/physics/chemistry, economics, technology, geography, history, sport, culture, zakat calculation, Algerian contexts, arts, law, Algeria's 58 wilayas, all 114 surahs, planets), each with explanation and source. **No login**: it opens straight to the home screen with an automatic local profile (editable name, admin panel reachable directly). It runs local-first on GitHub Pages (free), is installable as a PWA, ships an Android APK (native WebView wrapper in `android-app/`, built in GitHub Actions, published to the `v1.0-android` release), and includes a Supabase schema (`supabase/schema.sql`) for the cloud phase (global leaderboard, live multiplayer, cross-device sync) — Supabase has a free tier; paid tiers may apply at scale. The 100,000-question target is an architecture goal via bulk import, never a displayed fake number.

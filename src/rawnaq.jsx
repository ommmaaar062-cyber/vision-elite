import React, { useState } from 'react';
import { Icon, RawnaqAvatar, Confetti, beep, buzz, BankLoading } from './shared.jsx';
import {
  RAWNAQ_LAWS, RAWNAQ_STAGES, RAWNAQ_QUESTIONS, RAWNAQ_TITLE,
  RAWNAQ_ANGRY, RAWNAQ_SUCCESS, loadRawnaq, saveRawnaq,
  rawnaqNextStage, rawnaqPointsForStage, applyRawnaqMistake,
  applyRawnaqPerfectStage, rawnaqStageQuestions,
} from './data/rawnaq.js';
import { notify } from './store.js';

// مملكة رونق الديكتاتورية (v1.7) — قانون رونق الحديدي – نظام العقوبات.
// 100 stages × 20 questions, ALL must be correct. One mistake = immediate
// loss, back to stage zero, section points zeroed. No second chance, no
// hints/lifelines, no skipping. Progress is fully independent (own key).
const LETTERS = ['أ', 'ب', 'ج', 'د'];
const STERN_LINES = [
  'ركّز… قانوني لا يرحم.',
  'سؤال واحد يفصلك عن نقطة الصفر.',
  'لا مساعدات في مملكتي. عقلك فقط.',
  'أجب بدقة، فأنا أراقبك.',
  'الخطأ ممنوع. تذكّر ذلك جيداً.',
];
const PRAISE_LINES = ['صحيح… أكمل، ولا تغترّ.', 'نجوت هذه المرة. التالي أصعب.', 'إجابة مقبولة في مملكتي.', 'حسناً… ما زلت واقفاً.'];

export function Rawnaq({ T, lang, sound, vibration, say, setView, bank, bankReady, bankError, loadBank, db, setDb, user }) {
  const [prog, setProg] = useState(loadRawnaq);
  const [mode, setMode] = useState('kingdom'); // kingdom | confirm | play | punished | success | champion
  const [session, setSession] = useState(null);
  const nextStage = rawnaqNextStage(prog);

  const persist = (next) => { setProg(next); saveRawnaq(next); return next; };

  function askStart(stage) {
    if (!bankReady) { loadBank(); say('جاري تجهيز أسئلة المملكة…'); return; }
    setSession({ stage, questions: [], idx: 0, picked: -1, state: 'confirm', speech: '', mood: 'stern' });
    setMode('confirm');
  }
  function begin() {
    const stage = session.stage;
    const questions = rawnaqStageQuestions(bank, stage, lang);
    if (questions.length < RAWNAQ_QUESTIONS) { say('تعذّر تجهيز أسئلة المرحلة، حاول مجدداً'); loadBank(); return; }
    persist({ ...prog, attempts: (prog.attempts || 0) + 1 });
    setSession({ stage, questions, idx: 0, picked: -1, state: 'ask', mood: 'stern',
      speech: `المرحلة ${stage} من ${RAWNAQ_STAGES}. عشرون سؤالاً، وخطأ واحد يعني نقطة الصفر.` });
    setMode('play');
  }

  function pick(i) {
    const s = session; if (!s || s.state !== 'ask') return;
    const q = s.questions[s.idx];
    if (i === q.correct) {
      beep(true, sound); buzz(30, vibration);
      setSession({ ...s, picked: i, state: 'right', mood: 'pleased',
        speech: PRAISE_LINES[(s.idx + s.stage) % PRAISE_LINES.length] });
    } else {
      // القانون الحديدي: خطأ واحد = خسارة فورية والعودة إلى الصفر.
      beep(false, sound); buzz([140, 60, 140, 60, 220], vibration);
      const punished = persist(applyRawnaqMistake(prog));
      setSession({ ...s, picked: i, state: 'wrong', mood: 'angry', speech: RAWNAQ_ANGRY, punished });
      setMode('punished');
    }
  }
  function next() {
    const s = session;
    if (s.idx + 1 < s.questions.length) {
      setSession({ ...s, idx: s.idx + 1, picked: -1, state: 'ask', mood: 'stern',
        speech: STERN_LINES[(s.idx + 1 + s.stage) % STERN_LINES.length] });
      return;
    }
    // 20/20 perfect — the only way forward in Rawnaq's kingdom.
    const done = applyRawnaqPerfectStage(prog, s.stage);
    persist(done);
    beep(true, sound); buzz([60, 40, 60, 40, 120], vibration);
    if (s.stage === RAWNAQ_STAGES && setDb && user) {
      setDb((d) => { const nd = { ...d, notifications: [...d.notifications] };
        notify(nd, user.id, `حصلت على لقب: ${RAWNAQ_TITLE}`); return nd; });
    }
    setSession({ ...s, earned: done.earned || rawnaqPointsForStage(s.stage), mood: 'pleased', speech: RAWNAQ_SUCCESS });
    setMode(s.stage === RAWNAQ_STAGES ? 'champion' : 'success');
  }
  async function shareTitle() {
    const text = `أنا «${RAWNAQ_TITLE}»! أكملت 100 مرحلة × 20 سؤالاً دون أي خطأ في مملكة رونق الديكتاتورية — VISION ELITE`;
    try { if (navigator.share) await navigator.share({ title: RAWNAQ_TITLE, text });
      else { await navigator.clipboard.writeText(text); say('نُسخ اللقب، شاركه مع من يجرؤ'); } } catch {}
  }

  const mood = session && (mode === 'play' || mode === 'punished' || mode === 'success' || mode === 'champion')
    ? session.mood : 'stern';
  const header = (
    <section className={`card rawnaq-hero ${mode === 'punished' ? 'rawnaq-hero-angry' : ''}`} dir="rtl" lang="ar">
      <div className="rawnaq-stage"><RawnaqAvatar size={118} mood={mood} /></div>
      <div className="grandma-hero-text">
        <h2>مملكة رونق الديكتاتورية</h2>
        <div className="speech-bubble rawnaq-bubble">{session && mode !== 'kingdom' && session.speech
          ? session.speech
          : 'أنا رونق، حاكمة هذه المملكة. قانوني حديدي: عشرون سؤالاً في كل مرحلة، وخطأ واحد يعيدك إلى نقطة الصفر. هل تجرؤ؟'}</div>
        <div className="row wrap">
          <span className="pill gold"><Icon name="crown" size={15} /> {prog.stage >= RAWNAQ_STAGES ? 'أكملت المملكة' : prog.stage === 0 ? 'أنت عند نقطة الصفر' : `أنجزت ${prog.stage} / ${RAWNAQ_STAGES} مرحلة`}</span>
          <span className="pill">نقاط رونق: {prog.points}</span>
          <span className="pill">أفضل مرحلة: {prog.bestStage} / {RAWNAQ_STAGES}</span>
          <span className="pill">محاولات: {prog.attempts} · عقوبات: {prog.mistakes}</span>
          {prog.title && <span className="pill ok"><Icon name="medal" size={15} /> {RAWNAQ_TITLE}</span>}
        </div>
      </div>
    </section>
  );

  if (mode === 'confirm' && session) {
    return (<div className="page" dir="rtl" lang="ar">{header}
      <section className="card rawnaq-confirm">
        <h3><Icon name="shield" /> تحذير قبل دخول المرحلة {session.stage}</h3>
        <ul className="rawnaq-law-lines">
          <li>20 سؤالاً بأربعة خيارات مكتوبة، ويجب أن تكون إجاباتك كلها صحيحة.</li>
          <li>خطأ واحد فقط = خسارة فورية، عودة إلى المرحلة صفر، وتصفير نقاط رونق.</li>
          <li>لا فرصة ثانية، لا تلميحات، لا مساعدات، لا تجاوز للأسئلة.</li>
          <li>تقدمك في بقية أقسام VISION ELITE لا يتأثر أبداً بعقوبات رونق.</li>
        </ul>
        <div className="row wrap">
          <button className="btn rawnaq-btn big" onClick={begin}>أقبل قانون رونق الحديدي — ابدأ المرحلة {session.stage}</button>
          <button className="btn ghost" onClick={() => setMode('kingdom')}>تراجع</button>
        </div>
      </section>
    </div>);
  }

  if (mode === 'play' && session) {
    const q = session.questions[session.idx];
    const right = session.state === 'right';
    return (<div className="page" dir="rtl" lang="ar">{header}
      <section className="card question-card rawnaq-question">
        <div className="row space wrap">
          <span className="pill gold"><Icon name="crown" size={15} /> المرحلة {session.stage} / {RAWNAQ_STAGES}</span>
          <span className="pill">السؤال {session.idx + 1} / {RAWNAQ_QUESTIONS}</span>
          <span className="pill rawnaq-danger">خطأ واحد = نقطة الصفر</span>
        </div>
        <div className="progress rawnaq-progress"><i style={{ width: ((session.idx + (right ? 1 : 0)) / RAWNAQ_QUESTIONS) * 100 + '%' }} /></div>
        <p className="q-text">{q.text}</p>
        <div className="options">
          {q.options.map((o, i) => {
            let cls = 'option';
            if (right && i === q.correct) cls += ' right';
            return (<button key={i} className={cls} disabled={right} onClick={() => pick(i)}>
              <span className="opt-letter">{LETTERS[i]}</span>{o}</button>);
          })}
        </div>
        {right && <div className="explain">
          <p className="ok">إجابة صحيحة. نجوت… حتى الآن.</p>
          {q.explanation && <p><b>الشرح:</b> {q.explanation}</p>}
        </div>}
        <div className="row wrap">
          {right && <button className="btn rawnaq-btn big" onClick={next}>
            {session.idx + 1 < RAWNAQ_QUESTIONS ? `السؤال ${session.idx + 2} من ${RAWNAQ_QUESTIONS}` : 'إعلان النجاة من المرحلة'}</button>}
          <span className="muted small">لا تلميحات ولا مساعدات في مملكة رونق.</span>
        </div>
      </section>
    </div>);
  }

  if (mode === 'punished' && session) {
    const q = session.questions[session.idx];
    return (<div className="page" dir="rtl" lang="ar">{header}
      <section className="card center rawnaq-punished">
        <div className="rawnaq-stage center-stage"><RawnaqAvatar size={130} mood="angry" /></div>
        <div className="speech-bubble center-bubble rawnaq-bubble">{RAWNAQ_ANGRY}</div>
        <p className="big-points rawnaq-zero">0</p>
        <p>سقطت في المرحلة {session.stage}، السؤال {session.idx + 1} من {RAWNAQ_QUESTIONS}.
          عُدت إلى <b>المرحلة صفر</b> وصُفّرت <b>نقاط رونق</b>. تقدمك في بقية اللعبة لم يُمسّ.</p>
        {q && <div className="explain rawnaq-explain">
          <p className="bad">الجواب الصحيح كان: {q.options[q.correct]}</p>
          {q.explanation && <p><b>الشرح:</b> {q.explanation}</p>}
        </div>}
        <div className="row wrap center-row">
          <button className="btn rawnaq-btn big" onClick={() => askStart(1)}>ابدأ من نقطة الصفر</button>
          <button className="btn" onClick={() => setMode('kingdom')}>خريطة المملكة</button>
          <button className="btn ghost" onClick={() => setView('home')}>الرئيسية</button>
        </div>
      </section>
    </div>);
  }

  if ((mode === 'success' || mode === 'champion') && session) {
    const champion = mode === 'champion';
    return (<div className="page" dir="rtl" lang="ar"><Confetti />{header}
      <section className={`card center ${champion ? 'rawnaq-champion' : ''}`}>
        <div className="rawnaq-stage center-stage"><RawnaqAvatar size={120} mood="pleased" /></div>
        <div className="speech-bubble center-bubble rawnaq-bubble">{RAWNAQ_SUCCESS}</div>
        {champion ? (<>
          <p className="rawnaq-title-badge"><Icon name="crown" size={26} /> {RAWNAQ_TITLE}</p>
          <p>أكملت 100 مرحلة متتالية × 20 سؤالاً دون أي خطأ. حتى رونق تعترف بك.</p>
        </>) : <p className="big-points">{RAWNAQ_QUESTIONS} / {RAWNAQ_QUESTIONS}</p>}
        <p>أنجزت المرحلة {session.stage} كاملة دون خطأ وربحت <b className="gold-text">{session.earned} نقطة رونق</b>
          {' '}· رصيدك {prog.points} نقطة · تقدمك {prog.stage} / {RAWNAQ_STAGES}</p>
        <div className="row wrap center-row">
          {!champion && <button className="btn rawnaq-btn big" onClick={() => askStart(session.stage + 1)}>واجه المرحلة {session.stage + 1}</button>}
          {champion && <button className="btn rawnaq-btn big" onClick={shareTitle}><Icon name="share" size={16} /> شارك لقبك</button>}
          <button className="btn" onClick={() => setMode('kingdom')}>خريطة المملكة</button>
          <button className="btn ghost" onClick={() => setView('home')}>الرئيسية</button>
        </div>
      </section>
    </div>);
  }

  return (<div className="page" dir="rtl" lang="ar">
    {header}
    {!bankReady && <BankLoading error={bankError} onRetry={loadBank} />}
    <section className="card rawnaq-laws">
      <h3><Icon name="scale" /> قانون رونق الحديدي – نظام العقوبات</h3>
      <div className="grid2">
        {RAWNAQ_LAWS.map((law) => (
          <div key={law.title} className="rawnaq-law">
            <h4>{law.title}</h4>
            <ul className="rawnaq-law-lines">{law.lines.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="row wrap">
        {prog.stage < RAWNAQ_STAGES
          ? <button className="btn rawnaq-btn big" disabled={!bankReady} onClick={() => askStart(nextStage)}>
              {prog.stage === 0 ? 'ادخل المملكة — المرحلة 1' : `واجه المرحلة ${nextStage}`}</button>
          : <button className="btn rawnaq-btn big" onClick={shareTitle}><Icon name="crown" size={17} /> {RAWNAQ_TITLE} — شارك لقبك</button>}
        <span className="muted small">تقدم رونق مستقل تماماً: العقوبة تصفّر هذا القسم فقط، ولا تمسّ تقدمك في بقية VISION ELITE.</span>
      </div>
    </section>
    <h3 className="grandma-band-title"><span className="pill gold">1–100</span> مراحل المملكة — لا تُفتح مرحلة إلا بإكمال ما قبلها دون خطأ</h3>
    <div className="stage-grid rawnaq-grid">
      {Array.from({ length: RAWNAQ_STAGES }, (_, i) => i + 1).map((stage) => {
        const done = stage <= prog.stage;
        const current = stage === nextStage && prog.stage < RAWNAQ_STAGES;
        const locked = !done && !current;
        return (<button key={stage} disabled={!current}
          className={`stage ${done ? 'done' : ''} ${current ? 'current rawnaq-current' : ''} ${locked ? 'locked' : ''}`}
          onClick={() => askStart(stage)}
          aria-label={`المرحلة ${stage}${done ? ' منجزة' : current ? ' الحالية' : ' مغلقة'}`}>
          {locked ? <Icon name="lock" size={20} /> : done ? <Icon name="check" size={20} /> : <b>{stage}</b>}
          <small>{done ? 'نجوت منها' : current ? '20 سؤالاً · بلا خطأ' : 'مغلقة'}</small>
        </button>);
      })}
    </div>
  </div>);
}

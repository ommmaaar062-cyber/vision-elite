import React, { useEffect, useMemo, useState } from 'react';
import { Icon, CHARACTER_AVATARS, Confetti, beep, buzz, BankLoading } from './shared.jsx';
import { loadPlayLevel } from './play-level.js';
import { CHARACTERS, CHAR_LEVELS, CHAR_PASS, charBandOfLevel, charLevelQuestions, charDailyQuestion,
  loadChar, saveChar, charStarsFor, applyCharLevel, applyCharDaily } from './data/characters.js';
import { dayKey } from './features.js';
import { notify } from './store.js';

// أقسام الشخصيات (v1.8 بنفسج/صالح/إلياس/عمر، v1.9 محمد شاهين) — one generic section,
// 50 levels × 5 written questions, pass 3/5, hints, coins, badges, daily
// question. Question pool lazy-loads per character (dynamic JSON import).
const POOL_LOADERS = {
  banafsaj: () => import('./data/char-banafsaj.json'),
  saleh: () => import('./data/char-saleh.json'),
  ilyas: () => import('./data/char-ilyas.json'),
  omar: () => import('./data/char-omar.json'),
  shaheen: () => import('./data/char-shaheen.json'),
};
const LETTERS = ['أ', 'ب', 'ج', 'د'];
const HINT_COST = 5;

export function CharacterSection({ charId, sound, vibration, say, setView, db, setDb, user }) {
  const meta = CHARACTERS[charId];
  const Avatar = CHARACTER_AVATARS[charId];
  const [pool, setPool] = useState(null);
  const [poolError, setPoolError] = useState(false);
  const [prog, setProg] = useState(() => loadChar(charId));
  const [mode, setMode] = useState('map'); // map | play | result
  const [session, setSession] = useState(null);
  const today = dayKey();
  const dailyDone = prog.daily.lastDone === today;
  const greeting = meta.greetings[(today.charCodeAt(9) + today.charCodeAt(8)) % meta.greetings.length];

  useEffect(() => { // reset when switching character + lazy-load its pool
    setProg(loadChar(charId)); setMode('map'); setSession(null); setPool(null); setPoolError(false);
    let alive = true;
    POOL_LOADERS[charId]().then((m) => { if (alive) setPool(m.default || m); })
      .catch(() => { if (alive) setPoolError(true); });
    return () => { alive = false; };
  }, [charId]);

  const daily = useMemo(() => (pool ? charDailyQuestion(pool, charId, today) : null), [pool, charId, today]);
  const persist = (next) => { setProg(next); saveChar(charId, next); return next; };

  if (!pool) return <BankLoading error={poolError} onRetry={() => { setPoolError(false);
    POOL_LOADERS[charId]().then((m) => setPool(m.default || m)).catch(() => setPoolError(true)); }} />;

  function startLevel(level) {
    setSession({ kind: 'level', level, questions: charLevelQuestions(pool, charId, level, loadPlayLevel().shift), idx: 0, attempts: 0,
      picked: -1, state: 'ask', hintShown: false, correctCount: 0, coinsEarned: 0,
      speech: `المستوى ${level} — ${meta.bands[charBandOfLevel(level)]}. ركّز مليح!`, mood: 'idle' });
    setMode('play');
  }
  function startDaily() {
    setSession({ kind: 'daily', level: 0, questions: [daily], idx: 0, attempts: 0, picked: -1,
      state: 'ask', hintShown: false, correctCount: 0, coinsEarned: 0,
      speech: `${meta.dailyLabel} خاص بيك اليوم! جاوب وربح عملات زيادة.`, mood: 'idle' });
    setMode('play');
  }
  function pick(i) {
    const s = session; if (!s || s.state === 'solved' || s.state === 'revealed') return;
    const q = s.questions[s.idx];
    if (i === q.correct) {
      const firstTry = s.attempts === 0;
      const gain = (firstTry ? 10 : 5) + (s.kind === 'level' ? charBandOfLevel(s.level) * 2 : 5);
      beep(true, sound); buzz(40, vibration);
      setSession({ ...s, picked: i, state: 'solved', correctCount: s.correctCount + 1, coinsEarned: s.coinsEarned + gain,
        speech: meta.praise[(s.idx + s.level) % meta.praise.length], mood: firstTry ? 'celebrate' : 'happy' });
    } else if (s.attempts === 0) {
      beep(false, sound); buzz([50, 40, 50], vibration);
      setSession({ ...s, picked: i, attempts: 1, state: 'retry', speech: meta.encourage, mood: 'encourage' });
    } else {
      beep(false, sound);
      setSession({ ...s, picked: i, attempts: 2, state: 'revealed', speech: meta.reveal, mood: 'encourage' });
    }
  }
  function showHint() {
    const s = session; if (!s || s.hintShown) return;
    if (prog.coins >= HINT_COST) persist({ ...prog, coins: prog.coins - HINT_COST });
    setSession({ ...s, hintShown: true, speech: `هاك تلميح من عند ${meta.name}، استعملو بحكمة!`, mood: 'think' });
  }
  function next() {
    const s = session;
    if (s.idx + 1 < s.questions.length) {
      setSession({ ...s, idx: s.idx + 1, attempts: 0, picked: -1, state: 'ask', hintShown: false,
        speech: ['سؤال آخر، كمّل بنفس الحماس!', 'راك ماشي مليح، واصل!', 'هذي تحتاج تركيز، خذ وقتك.'][s.idx % 3], mood: 'idle' });
      return;
    }
    finish(s);
  }
  function finish(s) {
    const yesterday = dayKey(new Date(Date.now() - 86400000));
    const r = s.kind === 'daily'
      ? applyCharDaily(prog, today, yesterday, s.coinsEarned)
      : applyCharLevel(prog, meta, s.level, s.correctCount, s.coinsEarned);
    if (s.kind === 'daily' && s.correctCount > 0) r.prog.totalCorrect += 1;
    persist(r.prog);
    if (r.notes.length && setDb && user) setDb((d) => { const nd = { ...d, notifications: [...d.notifications] }; r.notes.forEach((n) => notify(nd, user.id, n)); return nd; });
    setSession({ ...s, bonus: r.bonus, notes: r.notes });
    setMode('result');
  }
  async function shareResult() {
    const s = session;
    const text = s.kind === 'daily'
      ? `جاوبت على ${meta.dailyLabel} مع ${meta.name} في VISION ELITE! سلسلة ${prog.daily.streak} يوم`
      : `كملت المستوى ${s.level} في قسم «${meta.title}» (${s.correctCount}/5) في VISION ELITE!`;
    try { if (navigator.share) await navigator.share({ title: meta.title, text });
      else { await navigator.clipboard.writeText(text); say('نُسخت النتيجة، شاركها مع صحابك'); } } catch {}
  }

  const header = (
    <section className="card char-hero" dir="rtl" lang="ar" style={{ '--char': meta.color, '--char2': meta.color2 }}>
      <div className="grandma-stage"><Avatar size={118} mood={mode === 'play' && session ? session.mood : 'happy'} /></div>
      <div className="grandma-hero-text">
        <h2>{meta.title}</h2>
        <div className="speech-bubble char-bubble">{mode === 'play' && session ? session.speech : greeting}</div>
        <div className="row wrap">
          <span className="pill gold"><Icon name="star" size={15} /> {prog.coins} عملة</span>
          <span className="pill">المستوى المفتوح: {Math.min(prog.unlocked, CHAR_LEVELS)} / {CHAR_LEVELS}</span>
          <span className="pill">{pool.length.toLocaleString()} سؤالاً</span>
          <span className="pill">أوسمة: {prog.badges.length} / 5</span>
          {prog.title && <span className="pill gold"><Icon name="crown" size={15} /> {meta.badgeTitle}</span>}
          {prog.daily.streak > 0 && <span className="pill"><Icon name="flame" size={15} /> سلسلة اليومي: {prog.daily.streak}</span>}
        </div>
      </div>
    </section>
  );

  if (mode === 'play' && session) {
    const q = session.questions[session.idx];
    const done = session.state === 'solved' || session.state === 'revealed';
    return (<div className="page" dir="rtl" lang="ar">
      {session.state === 'solved' && session.attempts === 0 && <Confetti />}
      {header}
      <section className="card question-card">
        <div className="row space wrap">
          <span className="pill gold">{session.kind === 'daily' ? meta.dailyLabel : `المستوى ${session.level} · ${meta.bands[charBandOfLevel(session.level)]}`}</span>
          <span className="pill">{q.type}</span>
          <span className="pill">السؤال {session.idx + 1} / {session.questions.length}</span>
          <span className="pill ok">صحيحة: {session.correctCount}</span>
        </div>
        <div className="progress"><i style={{ width: ((session.idx + (done ? 1 : 0)) / session.questions.length) * 100 + '%', background: meta.color }} /></div>
        <p className="q-text">{q.q}</p>
        {session.hintShown && <p className="grandma-hint"><Icon name="bulb" size={17} /> تلميح {meta.name}: {q.hint}</p>}
        <div className="options">
          {q.options.map((o, i) => {
            let cls = 'option';
            if (done && i === q.correct) cls += ' right';
            else if (session.picked === i && i !== q.correct) cls += ' wrong';
            return (<button key={i} className={cls} disabled={done || (session.state === 'retry' && session.picked === i)} onClick={() => pick(i)}>
              <span className="opt-letter">{LETTERS[i]}</span>{o}</button>);
          })}
        </div>
        {done && <div className="explain">
          <p className={session.state === 'solved' ? 'ok' : 'bad'}>{session.state === 'solved' ? meta.praise[0] : `الجواب الصحيح: ${q.a}`}</p>
          <p><b>شرح {meta.name}:</b> {q.why}</p>
        </div>}
        <div className="row wrap">
          {!done && <button className="btn" onClick={showHint} disabled={session.hintShown}><Icon name="bulb" size={16} /> تلميح ({HINT_COST} عملات)</button>}
          {done && <button className="btn gold big" onClick={next}>{session.idx + 1 < session.questions.length ? 'السؤال التالي' : 'شوف النتيجة'}</button>}
          <button className="btn ghost" onClick={() => setMode('map')}>رجوع للخريطة</button>
        </div>
      </section>
    </div>);
  }

  if (mode === 'result' && session) {
    const passed = session.kind === 'daily' ? session.correctCount >= 1 : session.correctCount >= CHAR_PASS;
    return (<div className="page" dir="rtl" lang="ar">
      {passed && <Confetti />}
      {header}
      <section className="card center">
        <div className="grandma-stage center-stage"><Avatar size={110} mood={passed ? 'celebrate' : 'encourage'} /></div>
        <div className="speech-bubble center-bubble char-bubble">{passed
          ? (session.kind === 'daily' ? 'برافو! سؤال اليوم تجاوب، ارجع غدوة لواحد جديد!'
            : session.level === CHAR_LEVELS ? `مبروك! كملت كل المستويات، راك رسمياً «${meta.badgeTitle}»!`
            : `أحسنت! كملت المستوى، ${meta.name} فخور بيك!`)
          : 'ما عليش، عاود المحاولة وراح تنجح، أنا واثق فيك!'}</div>
        <p className="big-points">{session.correctCount} / {session.questions.length}</p>
        {session.kind === 'level' && <p className="grandma-stars" aria-label="النجوم">{[1, 2, 3].map((n) => <span key={n} className={charStarsFor(session.correctCount) >= n ? 'star-on' : 'star-off'}><Icon name="star" size={30} /></span>)}</p>}
        <p>ربحت <b className="gold-text">{session.coinsEarned + (session.bonus || 0)} عملة</b> · رصيدك الآن {prog.coins} عملة</p>
        {(session.notes || []).map((n) => <p key={n} className="ok">{n}</p>)}
        <div className="row wrap center-row">
          {session.kind === 'level' && passed && session.level < CHAR_LEVELS && <button className="btn gold big" onClick={() => startLevel(session.level + 1)}>المستوى {session.level + 1}</button>}
          {session.kind === 'level' && !passed && <button className="btn gold big" onClick={() => startLevel(session.level)}>عاود المحاولة</button>}
          <button className="btn" onClick={shareResult}><Icon name="share" size={16} /> شارك النتيجة</button>
          <button className="btn" onClick={() => setMode('map')}>خريطة المستويات</button>
          <button className="btn ghost" onClick={() => setView('home')}>الرئيسية</button>
        </div>
      </section>
    </div>);
  }

  return (<div className="page" dir="rtl" lang="ar">
    {header}
    <section className="card grandma-daily">
      <div className="row space wrap">
        <h3><Icon name="calendar" /> {meta.dailyLabel}</h3>
        {dailyDone ? <span className="pill ok">تجاوب اليوم — ارجع غدوة!</span> : <span className="pill gold">جديد اليوم!</span>}
      </div>
      <p className="muted">{meta.intro} كل يوم سؤال جديد مع عملات زيادة وسلسلة أيام. نوع سؤال اليوم: {daily.type}</p>
      <div className="row wrap">
        <button className="btn gold big" onClick={startDaily} disabled={dailyDone}>{dailyDone ? 'سؤال اليوم كمل' : 'جاوب على سؤال اليوم'}</button>
        <button className="btn gold" onClick={() => startLevel(Math.min(prog.unlocked, CHAR_LEVELS))}>كمّل من المستوى {Math.min(prog.unlocked, CHAR_LEVELS)}</button>
      </div>
    </section>
    {prog.badges.length > 0 && <section className="card">
      <h3><Icon name="medal" /> أوسمة {meta.name}</h3>
      <div className="row wrap">{prog.badges.map((b) => <span key={b} className="pill gold"><Icon name="medal" size={15} /> {meta.bands[Number(b.split('-')[1])]}</span>)}
        {prog.title && <span className="pill gold"><Icon name="crown" size={15} /> {meta.badgeTitle}</span>}</div>
    </section>}
    {meta.bands.map((bandName, band) => (
      <section key={band} className="grandma-band">
        <h3 className="grandma-band-title"><span className="pill gold">{band * 10 + 1}–{band * 10 + 10}</span> {bandName}
          {prog.badges.includes('band-' + band) && <span className="pill ok"><Icon name="medal" size={14} /> وسام مكتمل</span>}</h3>
        <div className="stage-grid">
          {Array.from({ length: 10 }, (_, i) => band * 10 + i + 1).map((level) => {
            const rec = prog.levels[level]; const locked = level > prog.unlocked;
            const doneLevel = (rec?.best || 0) >= CHAR_PASS;
            return (<button key={level} disabled={locked}
              className={`stage ${doneLevel ? 'done' : ''} ${level === prog.unlocked ? 'current' : ''} ${locked ? 'locked' : ''}`}
              onClick={() => startLevel(level)} aria-label={`المستوى ${level}${locked ? ' مغلق' : ''}`}>
              {locked ? <Icon name="lock" size={20} /> : <b>{level}</b>}
              <small>{locked ? 'مغلق' : rec ? `${rec.best}/5` : '5 أسئلة'}</small>
              {rec?.stars > 0 && <small className="grandma-mini-stars">{Array.from({ length: rec.stars }, (_, n) => <Icon key={n} name="star" size={11} />)}</small>}
            </button>);
          })}
        </div>
      </section>
    ))}
    <p className="muted small center">أنجز {CHAR_PASS} إجابات صحيحة على الأقل من 5 لفتح المستوى الموالي. التلميح بـ{HINT_COST} عملات، وكل مجموعة 10 مستويات كاملة تمنحك وساماً و50 عملة، وإكمال المستوى {CHAR_LEVELS} يمنحك لقب «{meta.badgeTitle}».</p>
  </div>);
}

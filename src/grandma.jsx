import React, { useMemo, useState } from 'react';
import { loadPlayLevel } from './play-level.js';
import { Icon, GrandmaAvatar, Confetti, beep, buzz } from './shared.jsx';
import { BANDS, bandOfLevel, levelRiddles, dailyRiddle, loadShahinaz, saveShahinaz, bandComplete, starsFor, PASS_SCORE, RIDDLE_COUNT } from './data/riddles.js';
import { dayKey } from './features.js';
import { notify } from './store.js';

// أحجيات الجدة شهيناز (v1.6) — lazy screen + lazy riddle bank.
const GREETINGS = [
  'أهلاً بيك يا وليدي! أنا الجدة شهيناز، جيت نلعب معاك بالأحجيات.',
  'يا مرحبا بالذكي! عندي ليك أحجيات من زمان جداتنا، واجدة؟',
  'تفضل يا بطل، الشاي واجد والأحجية واجدة، نشوف شطارتك!',
  'أهلاً وسهلاً! اللي يحل أحجياتي يولي من العباقرة عندي.',
];
const PRAISE = ['أحسنت يا ذكي!', 'برافو عليك يا وليدي!', 'ما شاء الله، مخك يخدم مليح!', 'صحيت! هذي هي الشطارة.'];
const ENCOURAGE = 'حاول مرة أخرى، مازال عندك فرصة!';
const LETTERS = ['أ', 'ب', 'ج', 'د'];
const HINT_COST = 5;

export function Shahinaz({ T, sound, vibration, say, setView, db, setDb, user }) {
  const [prog, setProg] = useState(loadShahinaz);
  const [mode, setMode] = useState('map'); // map | play | result
  const [session, setSession] = useState(null);
  const today = dayKey();
  const daily = useMemo(() => dailyRiddle(today), [today]);
  const dailyDone = prog.daily.lastDone === today;
  const greeting = GREETINGS[(today.charCodeAt(9) + today.charCodeAt(8)) % GREETINGS.length];

  const persist = (next) => { setProg(next); saveShahinaz(next); return next; };

  function startLevel(level) {
    setSession({ kind: 'level', level, riddles: levelRiddles(level, loadPlayLevel().shift), idx: 0, attempts: 0, picked: -1,
      state: 'ask', hintShown: false, correctCount: 0, coinsEarned: 0, speech: `المستوى ${level} — ${BANDS[bandOfLevel(level)]}. ركّز مليح يا وليدي!`, mood: 'idle' });
    setMode('play');
  }
  function startDaily() {
    setSession({ kind: 'daily', level: 0, riddles: [daily], idx: 0, attempts: 0, picked: -1,
      state: 'ask', hintShown: false, correctCount: 0, coinsEarned: 0, speech: 'هذي أحجية اليوم، خاصة بيك! حلّها وربح عملات زيادة.', mood: 'idle' });
    setMode('play');
  }

  function pick(i) {
    const s = session; if (!s || s.state === 'solved' || s.state === 'revealed') return;
    const r = s.riddles[s.idx];
    if (i === r.correct) {
      const firstTry = s.attempts === 0;
      const gain = (firstTry ? 10 : 5) + (s.kind === 'level' ? bandOfLevel(s.level) : 5);
      beep(true, sound); buzz(40, vibration);
      setSession({ ...s, picked: i, state: 'solved', correctCount: s.correctCount + 1, coinsEarned: s.coinsEarned + gain,
        speech: PRAISE[(s.idx + s.level) % PRAISE.length], mood: firstTry ? 'celebrate' : 'happy' });
    } else if (s.attempts === 0) {
      beep(false, sound); buzz([50, 40, 50], vibration);
      setSession({ ...s, picked: i, attempts: 1, state: 'retry', speech: ENCOURAGE, mood: 'encourage' });
    } else {
      beep(false, sound);
      setSession({ ...s, picked: i, attempts: 2, state: 'revealed', speech: 'ما عليش يا وليدي، شوف الحل وتعلّم منو، الجاية خير!', mood: 'encourage' });
    }
  }
  function showHint() {
    const s = session; if (!s || s.hintShown) return;
    if (prog.coins >= HINT_COST) persist({ ...prog, coins: prog.coins - HINT_COST });
    setSession({ ...s, hintShown: true, speech: 'هاك تلميح من عند جدتك، ما تقولش لحد!', mood: 'think' });
  }
  function next() {
    const s = session;
    if (s.idx + 1 < s.riddles.length) {
      setSession({ ...s, idx: s.idx + 1, attempts: 0, picked: -1, state: 'ask', hintShown: false,
        speech: ['وحدة أخرى يا بطل!', 'كمّل، راك ماشي مليح!', 'هذي شوية أصعب، ركّز!'][s.idx % 3], mood: 'idle' });
      return;
    }
    finish(s);
  }
  function finish(s) {
    let p = { ...prog, levels: { ...prog.levels }, badges: [...prog.badges], daily: { ...prog.daily } };
    let bonus = 0; const notes = [];
    p.coins += s.coinsEarned;
    p.totalCorrect += s.correctCount; p.totalAnswered += s.riddles.length;
    if (s.kind === 'daily') {
      if (!dailyDone) {
        const yesterday = dayKey(new Date(Date.now() - 86400000));
        p.daily.streak = p.daily.lastDone === yesterday ? p.daily.streak + 1 : 1;
        p.daily.bestStreak = Math.max(p.daily.bestStreak, p.daily.streak);
        p.daily.lastDone = today;
        bonus = 15 + Math.min(30, p.daily.streak * 2); p.coins += bonus;
        notes.push(`أحجية اليوم: +${bonus} عملة · سلسلة ${p.daily.streak} يوم`);
      }
    } else {
      const prev = p.levels[s.level];
      p.levels[s.level] = { best: Math.max(prev?.best || 0, s.correctCount), stars: Math.max(prev?.stars || 0, starsFor(s.correctCount)), at: Date.now() };
      if (s.correctCount >= PASS_SCORE) {
        if (s.level >= p.unlocked && s.level < 100) { p.unlocked = s.level + 1; notes.push(`فتحت المستوى ${s.level + 1} عند الجدة شهيناز!`); }
        const band = bandOfLevel(s.level);
        if (bandComplete(p, band) && !p.badges.includes('band-' + band)) {
          p.badges.push('band-' + band); p.coins += 50; bonus += 50;
          notes.push(`وسام «${BANDS[band]}» +50 عملة`);
        }
      }
    }
    persist(p);
    if (notes.length && setDb && user) setDb((d) => { const nd = { ...d, notifications: [...d.notifications] }; notes.forEach((n) => notify(nd, user.id, n)); return nd; });
    setSession({ ...s, bonus, notes });
    setMode('result');
  }
  async function enableNotif() {
    try {
      if (!('Notification' in window)) return say('الإشعارات تظهر داخل التطبيق في هذا الجهاز');
      const perm = await Notification.requestPermission();
      if (perm === 'granted') { new Notification('أحجيات الجدة شهيناز', { body: 'أحجية جديدة تستناك كل يوم يا ذكي!' }); say('تم تفعيل إشعارات الجدة شهيناز'); }
      else say('لم يُمنح الإذن — الإشعار يظهر داخل التطبيق');
    } catch { say('الإشعارات تظهر داخل التطبيق في هذا الجهاز'); }
  }
  async function shareResult() {
    const s = session; const text = s.kind === 'daily'
      ? `حلّيت أحجية اليوم عند الجدة شهيناز في VISION ELITE! سلسلة ${prog.daily.streak} يوم`
      : `كملت المستوى ${s.level} في أحجيات الجدة شهيناز (${s.correctCount}/5) في VISION ELITE!`;
    try { if (navigator.share) await navigator.share({ title: 'أحجيات الجدة شهيناز', text }); else { await navigator.clipboard.writeText(text); say('نُسخت النتيجة، شاركها مع صحابك'); } } catch {}
  }

  const header = (
    <section className="card grandma-hero" dir="rtl" lang="ar">
      <div className="grandma-stage"><GrandmaAvatar size={118} mood={mode === 'play' && session ? session.mood : 'happy'} /></div>
      <div className="grandma-hero-text">
        <h2>أحجيات الجدة شهيناز</h2>
        <div className="speech-bubble">{mode === 'play' && session ? session.speech : greeting}</div>
        <div className="row wrap">
          <span className="pill gold"><Icon name="star" size={15} /> {prog.coins} عملة</span>
          <span className="pill">المستوى المفتوح: {prog.unlocked} / 100</span>
          <span className="pill">{RIDDLE_COUNT} أحجية</span>
          <span className="pill">أوسمة: {prog.badges.length} / 10</span>
          {prog.daily.streak > 0 && <span className="pill"><Icon name="flame" size={15} /> سلسلة اليومي: {prog.daily.streak}</span>}
        </div>
      </div>
    </section>
  );

  if (mode === 'play' && session) {
    const r = session.riddles[session.idx];
    const done = session.state === 'solved' || session.state === 'revealed';
    return (<div className="page" dir="rtl" lang="ar">
      {session.state === 'solved' && session.attempts === 0 && <Confetti />}
      {header}
      <section className="card question-card">
        <div className="row space wrap">
          <span className="pill gold">{session.kind === 'daily' ? 'أحجية اليوم' : `المستوى ${session.level} · ${BANDS[bandOfLevel(session.level)]}`}</span>
          <span className="pill">{r.type}</span>
          <span className="pill">الأحجية {session.idx + 1} / {session.riddles.length}</span>
          <span className="pill ok">صحيحة: {session.correctCount}</span>
        </div>
        <div className="progress"><i style={{ width: ((session.idx + (done ? 1 : 0)) / session.riddles.length) * 100 + '%' }} /></div>
        <p className="q-text">{r.q}</p>
        {session.hintShown && <p className="grandma-hint"><Icon name="bulb" size={17} /> تلميح الجدة: {r.hint}</p>}
        <div className="options">
          {r.options.map((o, i) => {
            let cls = 'option';
            if (done && i === r.correct) cls += ' right';
            else if (session.picked === i && i !== r.correct) cls += ' wrong';
            return (<button key={i} className={cls} disabled={done || (session.state === 'retry' && session.picked === i)} onClick={() => pick(i)}>
              <span className="opt-letter">{LETTERS[i]}</span>{o}</button>);
          })}
        </div>
        {done && <div className="explain">
          <p className={session.state === 'solved' ? 'ok' : 'bad'}>{session.state === 'solved' ? 'أحسنت يا ذكي!' : `الجواب الصحيح: ${r.a}`}</p>
          <p><b>شرح الجدة شهيناز:</b> {r.why}</p>
        </div>}
        <div className="row wrap">
          {!done && <button className="btn" onClick={showHint} disabled={session.hintShown}><Icon name="bulb" size={16} /> تلميح ({HINT_COST} عملات)</button>}
          {done && <button className="btn gold big" onClick={next}>{session.idx + 1 < session.riddles.length ? 'الأحجية التالية' : 'شوف النتيجة'}</button>}
          <button className="btn ghost" onClick={() => setMode('map')}>رجوع للخريطة</button>
        </div>
      </section>
    </div>);
  }

  if (mode === 'result' && session) {
    const passed = session.kind === 'daily' ? session.correctCount >= 1 : session.correctCount >= PASS_SCORE;
    return (<div className="page" dir="rtl" lang="ar">
      {passed && <Confetti />}
      {header}
      <section className="card center">
        <div className="grandma-stage center-stage"><GrandmaAvatar size={110} mood={passed ? 'celebrate' : 'encourage'} /></div>
        <div className="speech-bubble center-bubble">{passed
          ? (session.kind === 'daily' ? 'برافو! أحجية اليوم تحلّت، ارجع غدوة لوحدة جديدة!' : 'أحسنت يا ذكي! كملت المستوى، الجدة فخورة بيك!')
          : 'ما عليش يا وليدي، عاود المحاولة وراح تنجح، أنا واثقة فيك!'}</div>
        <p className="big-points">{session.correctCount} / {session.riddles.length}</p>
        {session.kind === 'level' && <p className="grandma-stars" aria-label="النجوم">{[1, 2, 3].map((n) => <span key={n} className={starsFor(session.correctCount) >= n ? 'star-on' : 'star-off'}><Icon name="star" size={30} /></span>)}</p>}
        <p>ربحت <b className="gold-text">{session.coinsEarned + (session.bonus || 0)} عملة</b> · رصيدك الآن {prog.coins} عملة</p>
        {(session.notes || []).map((n) => <p key={n} className="ok">{n}</p>)}
        <div className="row wrap center-row">
          {session.kind === 'level' && passed && session.level < 100 && <button className="btn gold big" onClick={() => startLevel(session.level + 1)}>المستوى {session.level + 1}</button>}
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
        <h3><Icon name="calendar" /> أحجية اليوم</h3>
        {dailyDone ? <span className="pill ok">تحلّت اليوم — ارجع غدوة!</span> : <span className="pill gold">جديدة اليوم!</span>}
      </div>
      <p className="muted">كل يوم أحجية جديدة من الجدة شهيناز، مع عملات زيادة وسلسلة أيام. النوع اليوم: {daily.type}</p>
      <div className="row wrap">
        <button className="btn gold big" onClick={startDaily} disabled={dailyDone}>{dailyDone ? 'أحجية اليوم كملت' : 'حلّ أحجية اليوم'}</button>
        <button className="btn" onClick={enableNotif}><Icon name="bell" size={16} /> فعّل إشعار الأحجية اليومية</button>
        <button className="btn gold" onClick={() => startLevel(Math.min(prog.unlocked, 100))}>كمّل من المستوى {Math.min(prog.unlocked, 100)}</button>
      </div>
    </section>
    {prog.badges.length > 0 && <section className="card">
      <h3><Icon name="medal" /> أوسمة الجدة شهيناز</h3>
      <div className="row wrap">{prog.badges.map((b) => <span key={b} className="pill gold"><Icon name="medal" size={15} /> {BANDS[Number(b.split('-')[1])]}</span>)}</div>
    </section>}
    {BANDS.map((bandName, band) => (
      <section key={band} className="grandma-band">
        <h3 className="grandma-band-title"><span className="pill gold">{band * 10 + 1}–{band * 10 + 10}</span> {bandName}
          {prog.badges.includes('band-' + band) && <span className="pill ok"><Icon name="medal" size={14} /> وسام مكتمل</span>}</h3>
        <div className="stage-grid">
          {Array.from({ length: 10 }, (_, i) => band * 10 + i + 1).map((level) => {
            const rec = prog.levels[level]; const locked = level > prog.unlocked;
            const doneLevel = (rec?.best || 0) >= PASS_SCORE;
            return (<button key={level} disabled={locked}
              className={`stage ${doneLevel ? 'done' : ''} ${level === prog.unlocked ? 'current' : ''} ${locked ? 'locked' : ''}`}
              onClick={() => startLevel(level)} aria-label={`المستوى ${level}${locked ? ' مغلق' : ''}`}>
              {locked ? <Icon name="lock" size={20} /> : <b>{level}</b>}
              <small>{locked ? 'مغلق' : rec ? `${rec.best}/5` : '5 أحجيات'}</small>
              {rec?.stars > 0 && <small className="grandma-mini-stars">{Array.from({ length: rec.stars }, (_, n) => <Icon key={n} name="star" size={11} />)}</small>}
            </button>);
          })}
        </div>
      </section>
    ))}
    <p className="muted small center">أنجز 3 أحجيات صحيحة على الأقل من 5 لفتح المستوى الموالي. التلميح بـ{HINT_COST} عملات، وكل مجموعة 10 مستويات كاملة تمنحك وساماً و50 عملة.</p>
  </div>);
}

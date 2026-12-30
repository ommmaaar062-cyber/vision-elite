import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, catById, TIERS, tierOfStage, levelOf } from './data/taxonomy.js';
import { SUBS } from './data/taxonomy-subs.js';
CATEGORIES.forEach((c) => { c.subs = SUBS[c.id] || []; });
import { textualViolation } from './data/textual.js';
import { REFERENCES } from './data/references.js';
import { rng, shuffle } from './data/rand.js';
import { uid, idbPut, idbAll, idbDelete, supabaseConfigured } from './store.js';
import { AVATARS, ACCENTS, dayKey, lastNDays, streakOf, recordActivity, reviewAdd, reviewGrade, dueIds, masteryPct, DHIKR_PRESETS, SALAWAT_TEXT, SALAWAT_INTERVALS, tasbihTap, tasbihReset, nextSalawatAt, fiftyFifty, hintFor, freshLifelines } from './features.js';
import { BADGES, Icon, Logo, drawLogoMark, beep, buzz, AvatarView, Confetti, seedFromStr, fmtDate, starsOf } from './shared.jsx';
// Non-home screens (v1.4.2): lazy chunk, loaded on first navigation so
// entry/home/stage/quiz stay light. All features preserved.
export function Certificate({ user, score, T }) {
  const ref = useRef(null);
  useEffect(() => { const c = ref.current; if (!c) return; const x = c.getContext('2d');
    x.fillStyle = '#0a1f44'; x.fillRect(0, 0, 1200, 800);
    x.strokeStyle = '#d4af37'; x.lineWidth = 8; x.strokeRect(40, 40, 1120, 720);
    drawLogoMark(x, 600, 118, 104);
    x.fillStyle = '#d4af37'; x.textAlign = 'center'; x.font = 'bold 64px Georgia'; x.fillText('VISION ELITE', 600, 215);
    x.fillStyle = '#fff'; x.font = '36px Georgia'; x.fillText('Certificate of Mastery — شهادة إتمام', 600, 250);
    x.font = 'bold 72px Georgia'; x.fillText(user.name, 600, 400);
    x.font = '34px Georgia'; x.fillText('VISION ELITE MASTER', 600, 500);
    x.font = '28px Georgia'; x.fillText(`Stage 100 score: ${score}/10 · ${new Date().toLocaleDateString()}`, 600, 590);
    x.fillText('Completed all 100 stages of knowledge', 600, 650);
    x.font = '26px Georgia'; x.fillStyle = '#d4af37'; x.fillText('هذا التطبيق من مجموعة VISION & ELITE DZ', 600, 705);
    x.beginPath(); x.arc(600, 315, 34, 0, Math.PI * 2);
    x.fillStyle = user.settings?.avatarColor || '#d4af37'; x.fill();
    x.fillStyle = '#0a1f44'; x.font = 'bold 40px Georgia'; x.fillText((user.name || 'V')[0], 600, 330);
  }, [user.name, score]);
  return (<div><canvas ref={ref} width="1200" height="800" className="cert" />
    <button className="btn gold" onClick={() => { const a = document.createElement('a'); a.download = 'vision-elite-master.png'; a.href = ref.current.toDataURL('image/png'); a.click(); }}>{T('downloadCert')}</button></div>);
}

export function Play({ T, lang, startQuiz, say, user }) {
  const [cat, setCat] = useState(''); const [diff, setDiff] = useState(5); const [count, setCount] = useState(20);
  const [joinCode, setJoinCode] = useState(''); const [created, setCreated] = useState(null);
  const now = new Date(); const weekSeed = seedFromStr(`${now.getFullYear()}-W${Math.ceil(((now - new Date(now.getFullYear(), 0, 1)) / 864e5 + 1) / 7)}`);
  const monthSeed = seedFromStr(`${now.getFullYear()}-${now.getMonth() + 1}`);
  function createChallenge() {
    const seed = Math.floor(Math.random() * 1e9);
    startQuiz({ mode: 'challenge-create', title: T('friendChallenge'), count, seed, category: cat || undefined,
      onDoneNote: true, challengeSeed: seed, challengeCat: cat });
    setCreated({ seed, count, cat });
  }
  function shareLink(score) {
    const payload = btoa(unescape(encodeURIComponent(JSON.stringify({ seed: created.seed, n: created.count, from: user.name, score, cat: created.cat || '' }))));
    return `${location.origin}${location.pathname}?challenge=${payload}`;
  }
  return (<div className="page"><h1>{T('competitions')}</h1>
    <section className="mode-grid">
      {[10, 20, 50, 100].map((n) => <button key={n} className="mode-card" onClick={() => startQuiz({ mode: 'random', title: `${T('random')} — ${n}`, count: n })}><Icon name="play" size={28} /><b>{n} {T('questions')}</b><small>{T('random')}</small></button>)}
      <button className="mode-card" onClick={() => startQuiz({ mode: 'speed', title: T('speed'), count: 20, timerPerQ: 10 })}><Icon name="clock" size={28} /><b>{T('speed')}</b><small>10s / {T('questions')}</small></button>
      <button className="mode-card" onClick={() => startQuiz({ mode: 'sudden', title: T('noMistakes'), count: 50, suddenDeath: true })}><Icon name="x" size={28} /><b>{T('noMistakes')}</b><small>50</small></button>
      <button className="mode-card" onClick={() => startQuiz({ mode: 'weekly', title: T('weekly'), count: 20, seed: weekSeed })}><Icon name="calendar" size={28} /><b>{T('weekly')}</b><small>20</small></button>
      <button className="mode-card" onClick={() => startQuiz({ mode: 'monthly', title: T('monthly'), count: 50, seed: monthSeed })}><Icon name="trophy" size={28} /><b>{T('monthly')}</b><small>50</small></button>
      <button className="mode-card" onClick={() => startQuiz({ mode: 'comprehensive', title: T('comprehensive'), count: 50 })}><Icon name="globe" size={28} /><b>{T('comprehensive')}</b><small>50</small></button>
    </section>
    <section className="card"><h3>{T('byCategory')} / {T('byDifficulty')}</h3>
      <div className="row wrap"><select value={cat} onChange={(e) => setCat(e.target.value)}><option value="">{T('all')}</option>
        {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.names[lang]}</option>)}</select>
        <label>{T('difficulty')}: {diff} <input type="range" min="1" max="10" value={diff} onChange={(e) => setDiff(+e.target.value)} /></label>
        <select value={count} onChange={(e) => setCount(+e.target.value)}>{[10, 20, 50, 100].map((n) => <option key={n}>{n}</option>)}</select>
        <button className="btn gold" onClick={() => startQuiz({ mode: 'custom', title: cat ? catById[cat].names[lang] : T('comprehensive'), count, category: cat || undefined, diffRange: [Math.max(1, diff - 1), Math.min(10, diff + 1)] })}>{T('start')}</button></div></section>
    <section className="card"><h3><Icon name="users" /> {T('friendChallenge')}</h3>
      <p className="muted">أنشئ تحدياً والعب نفس الأسئلة، ثم شارك الرابط مع صديقك ليلعب الأسئلة نفسها وتُقارن النتيجتان ويُعلن الفائز. المنافسة المباشرة لحظياً تحتاج الخادم السحابي (موثّق في README).</p>
      <div className="row wrap"><button className="btn gold" onClick={createChallenge}>{T('createChallenge')} ({count})</button></div>
      {created && <ChallengeShare created={created} user={user} T={T} say={say} shareLink={shareLink} />}
      <div className="row wrap"><input placeholder={T('challengeCode')} value={joinCode} onChange={(e) => setJoinCode(e.target.value)} />
        <button className="btn" onClick={() => { try { const raw = joinCode.includes('challenge=') ? joinCode.split('challenge=')[1] : joinCode;
          const c = JSON.parse(decodeURIComponent(escape(atob(raw.trim()))));
          startQuiz({ mode: 'challenge', title: T('friendChallenge'), count: c.n, seed: c.seed, category: c.cat || undefined, challenge: c });
        } catch { say('رمز غير صالح'); } }}>{T('joinChallenge')}</button></div>
      {(user.challengeHistory || []).length > 0 && <div><h4>{T('history')}</h4>{user.challengeHistory.map((h, i) => <p key={i} className="muted">{fmtDate(h.at)} — ضد {h.from}: {h.myScore} / {h.theirScore} ({h.total})</p>)}</div>}
    </section>
  </div>);
}
function ChallengeShare({ created, user, T, say, shareLink }) {
  const last = [...user.history].find((h) => h.mode === 'challenge-create');
  if (!last) return <p className="muted">بعد إنهاء التحدي ستظهر هنا رابط المشاركة مع نتيجتك.</p>;
  const link = shareLink(last.correct);
  return (<div className="row wrap"><input readOnly value={link} style={{ flex: 1, minWidth: 220 }} />
    <button className="btn gold" onClick={() => { navigator.clipboard?.writeText(link); say(T('copyLink')); }}>{T('copyLink')}</button></div>);
}

export function Categories({ T, lang, stats, startQuiz, bank, setView, setFlashCat }) {
  const [open, setOpen] = useState(null);
  return (<div className="page"><h1>{T('categories')}</h1>
    {CATEGORIES.map((c) => { const subs = bank.length ? {} : { ...((stats.bySub || {})[c.id] || {}) }; bank.filter((q) => q.category === c.id).forEach((q) => { subs[q.subcategory] = (subs[q.subcategory] || 0) + 1; });
      return (<div key={c.id} className="card">
        <div className="row space"><h3 style={{ color: c.color }}><span className="cat-ico small-ico"><Icon name={c.icon} size={20} /></span> {c.names[lang]} <small className="muted">({(stats.byCat[c.id] || 0).toLocaleString()})</small></h3>
          <div className="row">          <button className="btn gold small" onClick={() => startQuiz({ mode: 'category', title: c.names[lang], count: 20, category: c.id })}>{T('start')} 20</button>
          <button className="btn small" onClick={() => { setFlashCat(c.id); setView('flashcards'); }}><Icon name="layers" size={15} /> {T('flashcards')}</button>
          <button className="btn ghost small" onClick={() => setOpen(open === c.id ? null : c.id)}>{open === c.id ? '−' : '+'}</button></div></div>
        {c.desc && <p className="muted small">{c.desc[lang]}</p>}
        {open === c.id && <div className="sub-list">{c.subs.map((s) => <span key={s} className="pill">{s}: {subs[s] || 0}</span>)}</div>}
      </div>); })}
  </div>);
}

export function Leaderboard({ T, lang, db, user }) {
  const [period, setPeriod] = useState('all'); const [cat, setCat] = useState('');
  const now = Date.now(); const spans = { day: 864e5, week: 7 * 864e5, month: 30 * 864e5, year: 365 * 864e5, all: Infinity };
  let rows = db.users.map((u) => {
    let score;
    if (cat) score = u.catStats?.[cat]?.c || 0;
    else if (period === 'stages') score = Object.keys(u.completedStages).length;
    else if (period === 'all') score = u.points;
    else score = u.history.filter((h) => now - h.at < spans[period]).reduce((s, h) => s + h.points, 0);
    return { u, score };
  }).sort((a, b) => b.score - a.score);
  return (<div className="page"><h1>{T('leaderboard')}</h1>
    <p className="muted">{T('localNote')}</p>
    <div className="row wrap">{[['day', 'يومي'], ['week', 'أسبوعي'], ['month', 'شهري'], ['year', 'سنوي'], ['all', 'الكل / عالمي'], ['stages', 'حسب المراحل']].map(([v, l]) =>
      <button key={v} className={`btn small ${period === v && !cat ? 'gold' : ''}`} onClick={() => { setPeriod(v); setCat(''); }}>{l}</button>)}
      <select value={cat} onChange={(e) => setCat(e.target.value)}><option value="">حسب المجال…</option>
        {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.names[lang]}</option>)}</select></div>
    <div className="card">{rows.map(({ u, score }, i) => (
      <div key={u.id} className={`lb-row ${u.id === user.id ? 'me' : ''}`}><span className="row" style={{ margin: 0 }}>{i + 1}. <AvatarView user={u} size={28} /> {u.name} <small className="muted">({levelOf(u.points, u.master).names[lang]} · {Object.keys(u.completedStages).length}/100)</small></span><b>{score}</b></div>))}
      {!rows.length && <p className="muted">لا مستخدمين بعد</p>}</div>
  </div>);
}

export function Library({ T, lang, say }) {
  const [cat, setCat] = useState(''); const [flang, setFlang] = useState(''); const [files, setFiles] = useState([]);
  const [title, setTitle] = useState('');
  const refresh = () => idbAll().then(setFiles).catch(() => setFiles([]));
  useEffect(refresh, []);
  const refs = REFERENCES.filter((r) => (!cat || r.category === cat) && (!flang || r.lang === flang));
  async function upload(e) { const f = e.target.files[0]; if (!f) return;
    if (f.type !== 'application/pdf') return say('اختر ملف PDF');
    await idbPut({ id: uid(), title: title || f.name, name: f.name, category: cat || 'culture', lang: flang || 'ar', blob: f, at: Date.now() });
    setTitle(''); refresh(); say('تم رفع الملف إلى مكتبتك المحلية'); }
  return (<div className="page"><h1>{T('library')} — {T('references')}</h1>
    <div className="row wrap"><select value={cat} onChange={(e) => setCat(e.target.value)}><option value="">{T('all')}</option>
      {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.names[lang]}</option>)}</select>
      <select value={flang} onChange={(e) => setFlang(e.target.value)}><option value="">{T('all')}</option><option value="ar">العربية</option><option value="fr">Français</option><option value="en">English</option></select></div>
    <div className="ref-grid">{refs.map((r, i) => (<div key={i} className="card"><b>{r.title}</b><p className="muted">{r.author}</p>
      <p className="small">{r.note}</p><span className="pill">{catById[r.category]?.names[lang]}</span> <span className="pill">{r.lang}</span></div>))}</div>
    <section className="card"><h3>{T('uploadPdf')}</h3>
      <div className="row wrap"><input placeholder="عنوان الملف" value={title} onChange={(e) => setTitle(e.target.value)} />
      <label className="btn gold">{T('uploadPdf')}<input type="file" accept="application/pdf" hidden onChange={upload} /></label></div>
      <p className="muted small">الملفات المرفوعة تُحفظ في متصفحك (IndexedDB) ويمكن فتحها وتحميلها وحذفها. النشر العام للملفات يتطلب الخادم السحابي.</p>
      {files.map((f) => (<div key={f.id} className="lb-row"><span>{f.title} <small className="muted">({catById[f.category]?.names[lang] || f.category})</small></span>
        <span className="row"><button className="btn small" onClick={() => window.open(URL.createObjectURL(f.blob), '_blank')}>فتح</button>
        <button className="btn small" onClick={() => { const a = document.createElement('a'); a.href = URL.createObjectURL(f.blob); a.download = f.name; a.click(); }}>تحميل</button>
        <button className="btn small danger" onClick={async () => { await idbDelete(f.id); refresh(); }}>{T('delete')}</button></span></div>))}
    </section>
  </div>);
}

export function Assistant({ T, lang, user, bank, startQuiz, db, setDb, say }) {
  const [cat, setCat] = useState('sciences'); const [diff, setDiff] = useState(5); const [count, setCount] = useState(10);
  const [draft, setDraft] = useState(null);
  const weak = CATEGORIES.map((c) => { const s = user.catStats?.[c.id]; return { c, rate: s && s.a >= 5 ? s.c / s.a : null, a: s?.a || 0 }; })
    .filter((x) => x.rate !== null).sort((a, b) => a.rate - b.rate);
  const lastFav = bank.find((q) => user.favorites.includes(q.id));
  function draftQuestion() {
    const pool = bank.filter((q) => q.category === cat && q.generated);
    const base = pool[Math.floor(Math.random() * pool.length)] || bank[0];
    const d = { ...base, id: 'ai-' + uid(), aiGenerated: true, text: base.text, status: 'pending' };
    setDraft(d);
  }
  return (<div className="page"><h1><Icon name="spark" /> {T('assistant')}</h1>
    <p className="muted">مساعد محلي ذكي يحلّل أداءك من سجلك الفعلي ويقترح ما تتعلمه، ويبني اختبارات مخصصة، ويصوغ أسئلة مقترحة تُوسم بوضوح وتذهب لقائمة المراجعة — لا يُدّعى اتصال بنموذج لغوي خارجي في هذه النسخة.</p>
    <section className="card"><h3>تحليل مستواك</h3>
      <p>{T('answered')}: {user.answered} · {T('successRate')}: {user.answered ? Math.round((user.correct / user.answered) * 100) : 0}% · {T('points')}: {user.points} · {levelOf(user.points, user.master).names[lang]}</p>
      {weak.length ? weak.slice(0, 4).map(({ c, rate, a }) => (
        <div key={c.id} className="lb-row"><span>{c.names[lang]} <small className="muted">({a})</small></span><span className="row"><b>{Math.round(rate * 100)}%</b>
          <button className="btn small gold" onClick={() => startQuiz({ mode: 'assistant', title: c.names[lang], count: 10, category: c.id })}>تدرّب</button></span></div>))
        : <p className="muted">العب بعض الاختبارات أولاً حتى أحلّل نقاط قوتك وضعفك.</p>}
      {weak[0] && <p>اقتراحي: ركّز هذا الأسبوع على <b>{weak[0].c.names[lang]}</b> لأنه أضعف مجالاتك حالياً.</p>}
    </section>
    <section className="card"><h3>اختبار مخصص</h3><div className="row wrap">
      <select value={cat} onChange={(e) => setCat(e.target.value)}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.names[lang]}</option>)}</select>
      <label>{T('difficulty')}: {diff}<input type="range" min="1" max="10" value={diff} onChange={(e) => setDiff(+e.target.value)} /></label>
      <select value={count} onChange={(e) => setCount(+e.target.value)}>{[5, 10, 20, 30].map((n) => <option key={n}>{n}</option>)}</select>
      <button className="btn gold" onClick={() => startQuiz({ mode: 'assistant', title: `${T('assistant')} — ${catById[cat].names[lang]}`, count, category: cat, diffRange: [Math.max(1, diff - 1), Math.min(10, diff + 1)] })}>{T('start')}</button></div></section>
    <section className="card"><h3>شرح إضافي</h3>
      {lastFav ? <div><p><b>{lastFav.text}</b></p><p>{lastFav.explanation}</p><p className="muted small">{T('source')}: {lastFav.source}</p>
        <p className="muted">أسئلة مرتبطة:</p>{bank.filter((q) => q.category === lastFav.category && q.id !== lastFav.id).slice(0, 3).map((q) => <p key={q.id} className="muted">• {q.text}</p>)}</div>
        : <p className="muted">أضف سؤالاً إلى المفضلة أثناء اللعب وسأشرحه هنا مع أسئلة مرتبطة به.</p>}</section>
    <section className="card"><h3>صياغة سؤال مقترح</h3>
      <button className="btn" onClick={draftQuestion}>صِغ سؤالاً في {catById[cat].names[lang]}</button>
      {draft && <div><p><span className="pill danger">{T('aiBadge')}</span></p><p><b>{draft.text}</b></p>
        <p className="muted">{draft.options.join(' · ')} — الإجابة: {draft.options[draft.correct]}</p>
        <button className="btn gold" onClick={() => { setDb((d) => ({ ...d, reviewQueue: [{ ...draft, by: user.name, at: Date.now() }, ...d.reviewQueue] })); setDraft(null); say('أُرسل إلى قائمة المراجعة'); }}>إرسال للمراجعة</button></div>}
    </section>
    <SuggestForm T={T} lang={lang} db={db} setDb={setDb} user={user} say={say} />
  </div>);
}

function SuggestForm({ T, lang, setDb, user, say }) {
  const [f, setF] = useState({ text: '', options: ['', '', '', ''], correct: 0, explanation: '', category: 'culture', subcategory: 'معلومات عامة', difficulty: 5, source: '' });
  const set = (k, v) => setF({ ...f, [k]: v });
  return (<section className="card"><h3>{T('suggest')}</h3>
    <p className="muted small">لا يُنشر السؤال مباشرة؛ يراجعه المشرفون أولاً مع مصدره.</p>
    <form onSubmit={(e) => { e.preventDefault();
      setDb((d) => ({ ...d, reviewQueue: [{ ...f, id: 'sug-' + uid(), lang: 'ar', by: user.name, at: Date.now(), status: 'pending' }, ...d.reviewQueue] }));
      setF({ ...f, text: '', options: ['', '', '', ''], explanation: '', source: '' }); say('شكراً! أُرسل اقتراحك للمراجعة'); }}>
      <input required placeholder="نص السؤال" value={f.text} onChange={(e) => set('text', e.target.value)} style={{ width: '100%' }} />
      {f.options.map((o, i) => (<div key={i} className="row"><input type="radio" name="corr" checked={f.correct === i} onChange={() => set('correct', i)} />
        <input required placeholder={`الخيار ${i + 1}`} value={o} onChange={(e) => { const opts = [...f.options]; opts[i] = e.target.value; set('options', opts); }} style={{ flex: 1 }} /></div>))}
      <input required placeholder={T('explanation')} value={f.explanation} onChange={(e) => set('explanation', e.target.value)} style={{ width: '100%' }} />
      <input required placeholder={T('source')} value={f.source} onChange={(e) => set('source', e.target.value)} style={{ width: '100%' }} />
      <div className="row wrap"><select value={f.category} onChange={(e) => { set('category', e.target.value); setF((s) => ({ ...s, category: e.target.value, subcategory: catById[e.target.value].subs[0] })); }}>
        {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.names[lang]}</option>)}</select>
        <select value={f.subcategory} onChange={(e) => set('subcategory', e.target.value)}>{catById[f.category].subs.map((s) => <option key={s}>{s}</option>)}</select>
        <label>{T('difficulty')} {f.difficulty}<input type="range" min="1" max="10" value={f.difficulty} onChange={(e) => set('difficulty', +e.target.value)} /></label>
        <button className="btn gold">{T('save')}</button></div>
    </form></section>);
}

export function SearchView({ T, lang, bank, user, updateUser, say }) {
  const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const [diff, setDiff] = useState(''); const [flang, setFlang] = useState('');
  const results = useMemo(() => { if (!q.trim() && !cat) return [];
    const needle = q.trim().toLowerCase();
    return bank.filter((x) => (!cat || x.category === cat) && (!diff || x.difficulty === +diff) && (!flang || x.lang === flang) &&
      (!needle || x.text.toLowerCase().includes(needle) || x.options.join(' ').toLowerCase().includes(needle) || x.subcategory.includes(needle) || catById[x.category].names.ar.includes(needle))).slice(0, 50);
  }, [q, cat, diff, flang, bank]);
  const books = REFERENCES.filter((r) => q && (r.title.toLowerCase().includes(q.toLowerCase()) || r.author.toLowerCase().includes(q.toLowerCase())));
  return (<div className="page"><h1>{T('search')}</h1>
    <input className="search-box" placeholder={T('searchPlaceholder')} value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="row wrap"><select value={cat} onChange={(e) => setCat(e.target.value)}><option value="">{T('all')}</option>
      {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.names[lang]}</option>)}</select>
      <select value={diff} onChange={(e) => setDiff(e.target.value)}><option value="">{T('difficulty')}: {T('all')}</option>
      {[1,2,3,4,5,6,7,8,9,10].map((d) => <option key={d} value={d}>{d}</option>)}</select>
      <select value={flang} onChange={(e) => setFlang(e.target.value)}><option value="">{T('language')}: {T('all')}</option><option value="ar">العربية</option><option value="fr">Français</option><option value="en">English</option></select></div>
    {books.map((r, i) => <div key={'b' + i} className="card"><b>{r.title}</b> — {r.author} <span className="pill">{catById[r.category]?.names[lang]}</span></div>)}
    {results.map((x) => (<div key={x.id} className="card"><p><b>{x.text}</b></p>
      <p className="ok">{x.options[x.correct]}</p><p className="muted small">{x.explanation} · {T('source')}: {x.source} · {catById[x.category]?.names[lang]} / {x.subcategory} · {T('difficulty')} {x.difficulty}</p>
      <button className="btn ghost small" onClick={() => { updateUser((u) => ({ ...u, favorites: u.favorites.includes(x.id) ? u.favorites.filter((f) => f !== x.id) : [...u.favorites, x.id] })); say(T('favorites')); }}><Icon name="heart" size={16} /></button></div>))}
    {(q || cat) && !results.length && !books.length && <p className="muted">لا نتائج</p>}
  </div>);
}

export function Profile({ T, lang, user, bank, updateUser, say, startQuiz, setView }) {
  const favs = bank.filter((q) => user.favorites.includes(q.id));
  return (<div className="page"><h1>{T('profile')}</h1>
    <section className="card center">
      <div className="center-row row" style={{ justifyContent: 'center' }}><AvatarView user={user} size={96} /></div>
      <h2>{user.name}</h2><p className="muted">ملف محلي بدون تسجيل دخول · {user.role === 'admin' ? 'المدير العام' : user.role}</p>
      <div className="row wrap center-row"><input defaultValue={user.name} id="profile-name" placeholder={T('name')} />
      <button className="btn gold small" onClick={() => { const v = document.getElementById('profile-name').value.trim(); if (v) { updateUser((u) => ({ ...u, name: v })); say('تم حفظ الاسم'); } }}>{T('save')}</button></div>
      <label className="btn small">صورة شخصية<input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files[0]; if (!f) return;
        const r = new FileReader(); r.onload = () => updateUser((u) => ({ ...u, avatar: r.result })); r.readAsDataURL(f); }} /></label>
      <h4>{T('avatar')}</h4>
      <div className="avatar-picker">{AVATARS.map((a) => (
        <button key={a.id} aria-label={a.id} className={`avatar-pick ${!user.avatar && user.settings?.avatarIcon === a.icon && user.settings?.avatarColor === a.color ? 'sel' : ''}`}
          style={{ background: a.color }}
          onClick={() => updateUser((u) => ({ ...u, avatar: null, settings: { ...u.settings, avatarIcon: a.icon, avatarColor: a.color } }))}>
          <Icon name={a.icon} size={24} /></button>))}</div>
      <div className="row wrap center-row">
        <button className="btn" onClick={() => setView('stats')}><Icon name="chart" size={16} /> {T('myStats')}</button>
        <button className="btn" onClick={() => setView('review')}><Icon name="refresh" size={16} /> {T('reviewMistakes')}</button>
        <button className="btn" onClick={() => setView('flashcards')}><Icon name="layers" size={16} /> {T('flashcards')}</button></div>
      <div className="stat-grid">
        <div><b>{user.currentStage}</b><small>{T('currentStage')}</small></div>
        <div><b>{user.points}</b><small>{T('points')}</small></div>
        <div><b>{levelOf(user.points, user.master).names[lang]}</b><small>{T('level')}</small></div>
        <div><b>{user.answered}</b><small>{T('answered')}</small></div>
        <div><b>{user.correct}</b><small>{T('correct')}</small></div>
        <div><b>{user.wrong}</b><small>{T('wrong')}</small></div>
        <div><b>{user.answered ? Math.round((user.correct / user.answered) * 100) : 0}%</b><small>{T('successRate')}</small></div>
        <div><b>{Object.keys(user.completedStages).length}/100</b><small>{T('stages')}</small></div>
      </div>
      {user.master && <Certificate user={user} score={user.completedStages[100]?.best || 10} T={T} />}
    </section>
    <section className="card"><h3>{T('badges')}</h3><div className="badge-grid">
      {BADGES.map((b) => (<div key={b.id} className={`badge ${user.badges.includes(b.id) ? 'earned' : 'locked-badge'}`}>
        <Icon name={b.icon} size={28} /><small>{b[lang]}</small></div>))}</div></section>
    <section className="card"><h3>{T('favorites')} ({favs.length})</h3>
      {favs.slice(0, 20).map((q) => <p key={q.id} className="muted">• {q.text} — <b>{q.options[q.correct]}</b></p>)}
      {favs.length > 0 && <button className="btn gold" onClick={() => startQuiz({ mode: 'favorites', title: T('favorites'), questions: favs.slice(0, 20) })}>{T('start')}</button>}</section>
    <section className="card"><h3>{T('history')}</h3>
      {user.history.slice(0, 30).map((h, i) => <div key={i} className="lb-row"><span>{h.title} <small className="muted">{fmtDate(h.at)}</small></span><b>{h.correct}/{h.total} · +{h.points}</b></div>)}
      {!user.history.length && <p className="muted">لا اختبارات بعد</p>}</section>
  </div>);
}

export function Tasbih({ T, lang, user, updateUser, sound, say, setView }) {
  const [celebrate, setCelebrate] = useState(false);
  const [customTarget, setCustomTarget] = useState('');
  const tb = user.tasbih || {};
  const preset = DHIKR_PRESETS.find((d) => d.id === tb.dhikrId);
  const dhikrText = tb.dhikrId === 'custom' ? (tb.customText || T('customDhikr')) : (preset ? preset[lang] || preset.ar : '');
  const key = tb.dhikrId === 'custom' ? `custom:${tb.customText || ''}` : tb.dhikrId;
  const todayCount = tb.todayKey === dayKey() ? (tb.todayCounts?.[key] || 0) : 0;
  const totalCount = tb.counts?.[key] || 0;
  const target = tb.target || 33;
  const pct = Math.min(100, Math.round(((tb.count || 0) / target) * 100));
  const ring = 2 * Math.PI * 104;
  const beads = 33;
  function tap() {
    let done = false;
    updateUser((u) => { const r = tasbihTap(u.tasbih); done = r.completedRound; return { ...u, tasbih: r.tasbih }; });
    buzz(18, user.settings?.vibration !== false); beep(true, sound);
    setTimeout(() => { if (done) { setCelebrate(true); buzz([70, 60, 140], user.settings?.vibration !== false); say(T('roundDone')); setTimeout(() => setCelebrate(false), 3400); } }, 0);
  }
  const setTb = (patch) => updateUser((u) => ({ ...u, tasbih: { ...u.tasbih, ...patch } }));
  return (<div className="page tasbih-page">{celebrate && <Confetti />}
    <h1><span className="cat-ico small-ico"><Icon name="beads" size={20} /></span> {T('tasbih')}</h1>
    <div className="row wrap center-row" role="group" aria-label={T('tasbih')}>
      {DHIKR_PRESETS.map((d) => <button key={d.id} dir="rtl" lang="ar" className={`btn small ${tb.dhikrId === d.id ? 'gold' : ''}`}
        onClick={() => setTb({ dhikrId: d.id, count: 0 })}>{d.ar}</button>)}
      <button className={`btn small ${tb.dhikrId === 'custom' ? 'gold' : ''}`} onClick={() => setTb({ dhikrId: 'custom', count: 0 })}>{T('custom')}</button>
    </div>
    {tb.dhikrId === 'custom' && <div className="row center-row"><input dir="rtl" lang="ar" placeholder={T('customDhikr')} value={tb.customText || ''}
      onChange={(e) => setTb({ customText: e.target.value })} style={{ minWidth: 260, textAlign: 'center' }} /></div>}
    <button type="button" className="tasbih-counter" onClick={tap} aria-label={T('tapToCount')}>
      <svg viewBox="0 0 240 240" className="tasbih-ring" aria-hidden="true">
        <circle cx="120" cy="120" r="104" fill="none" stroke="var(--surface2)" strokeWidth="14" />
        <circle cx="120" cy="120" r="104" fill="none" stroke="var(--gold)" strokeWidth="14" strokeLinecap="round"
          strokeDasharray={ring} strokeDashoffset={ring * (1 - pct / 100)} transform="rotate(-90 120 120)" />
        {Array.from({ length: beads }, (_, i) => { const a = (i / beads) * Math.PI * 2 - Math.PI / 2;
          const on = (i + 1) / beads <= pct / 100;
          return <circle key={i} cx={120 + 86 * Math.cos(a)} cy={120 + 86 * Math.sin(a)} r={on ? 6 : 4.5} fill={on ? 'var(--gold)' : 'var(--border)'} />; })}
      </svg>
      <span className="tasbih-center">
        <span className="tasbih-dhikr" dir="rtl" lang="ar">{tb.dhikrId === 'custom' ? dhikrText : preset?.ar}</span>
        {lang !== 'ar' && tb.dhikrId !== 'custom' && <small className="muted">{dhikrText}</small>}
        <b className="tasbih-count">{tb.count || 0}</b>
        <small className="muted">/ {target} · {T('tapToCount')}</small>
      </span>
    </button>
    <div className="stat-grid tasbih-stats">
      <div><b>{tb.rounds || 0}</b><small>{T('rounds')}</small></div>
      <div><b>{todayCount}</b><small>{T('today')}</small></div>
      <div><b>{totalCount}</b><small>{T('allTime')}</small></div>
    </div>
    <div className="card"><h3><Icon name="target" size={18} /> {T('target')}</h3>
      <div className="row wrap center-row">
        {[33, 100, 500].map((n) => <button key={n} className={`btn small ${target === n ? 'gold' : ''}`} onClick={() => setTb({ target: n, count: 0 })}>{n}</button>)}
        <input type="number" min="1" max="100000" placeholder={T('custom')} value={customTarget} onChange={(e) => setCustomTarget(e.target.value)} style={{ width: 110 }} />
        <button className="btn small" onClick={() => { const n = Math.max(1, Math.min(100000, parseInt(customTarget, 10) || 0)); if (n) setTb({ target: n, count: 0 }); }}>{T('save')}</button>
      </div>
      <div className="row wrap center-row">
        <button className="btn" onClick={() => { if (confirm(T('confirmReset'))) setTb(tasbihReset(tb, 'round')); }}><Icon name="refresh" size={16} /> {T('resetCount')}</button>
        <button className="btn danger" onClick={() => { if (confirm(T('confirmReset'))) setTb(tasbihReset(tb, 'all')); }}>{T('resetAll')}</button>
        <button className="btn gold" onClick={() => setView('settings')}><Icon name="crescent" size={16} /> {T('salawatReminder')}</button>
      </div>
    </div>
  </div>);
}

export function Settings({ T, lang, setLang, theme, setTheme, sound, setSound, db, setDb, user, updateUser, say }) {
  function exportData() { const blob = new Blob([JSON.stringify({ user, exportedAt: Date.now() }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'vision-elite-my-data.json'; a.click(); }
  function importData(e) { const f = e.target.files[0]; if (!f) return; f.text().then((txt) => { try {
      const data = JSON.parse(txt); const u = data.user || data;
      updateUser((cur) => ({ ...cur, points: u.points ?? cur.points, currentStage: u.currentStage ?? cur.currentStage,
        completedStages: u.completedStages || cur.completedStages, answered: u.answered ?? cur.answered, correct: u.correct ?? cur.correct,
        wrong: u.wrong ?? cur.wrong, favorites: u.favorites || cur.favorites, history: u.history || cur.history, badges: u.badges || cur.badges, master: !!u.master }));
      say('تم استيراد بياناتك');
    } catch { say('ملف غير صالح'); } }); }
  return (<div className="page"><h1>{T('settings')}</h1><section className="card">
    <div className="lb-row"><span>{T('name')}</span><span className="row"><input defaultValue={user.name} id="settings-name" placeholder={T('name')} />
      <button className="btn gold small" onClick={() => { const v = document.getElementById('settings-name').value.trim(); if (v) { updateUser((u) => ({ ...u, name: v })); say('تم حفظ الاسم'); } }}>{T('save')}</button></span></div>
    <p className="muted small">التطبيق يعمل بدون تسجيل دخول: ملفك المحلي وتقدمك محفوظان في هذا المتصفح، ولوحة الإدارة متاحة مباشرة من القائمة.</p>
    <div className="lb-row"><span>{T('language')}</span><select value={lang} onChange={(e) => setLang(e.target.value)}>
      <option value="ar">العربية</option><option value="fr">Français</option><option value="en">English</option></select></div>
    <div className="lb-row"><span>{T('theme')}</span><span className="row">
      <button className={`btn small ${theme === 'dark' ? 'gold' : ''}`} onClick={() => setTheme('dark')}>{T('dark')}</button>
      <button className={`btn small ${theme === 'light' ? 'gold' : ''}`} onClick={() => setTheme('light')}>{T('light')}</button></span></div>
    <div className="lb-row"><span>{T('sound')}</span><button className="btn small" onClick={() => setSound(!sound)}>{sound ? T('turnOff') : T('turnOn')}</button></div>
    <div className="lb-row"><span><Icon name="vibrate" size={16} /> {T('vibration')}</span>
      <button className="btn small" onClick={() => updateUser((u) => ({ ...u, settings: { ...u.settings, vibration: u.settings?.vibration === false } }))}>{user.settings?.vibration === false ? T('turnOn') : T('turnOff')}</button></div>
    <div className="lb-row"><span><Icon name="target" size={16} /> {T('dailyGoal')}</span>
      <select value={user.settings?.dailyGoal || 20} onChange={(e) => updateUser((u) => ({ ...u, settings: { ...u.settings, dailyGoal: +e.target.value } }))}>
        {[10, 20, 30, 50].map((n) => <option key={n} value={n}>{n} {T('questions')}</option>)}</select></div>
    <div className="lb-row"><span>{T('accent')}</span><span className="row" style={{ margin: 0 }}>
      {ACCENTS.map((a) => <button key={a.id} aria-label={a.id} className={`swatch ${(user.settings?.accent || 'gold') === a.id ? 'sel' : ''}`}
        style={{ background: a.color }} onClick={() => updateUser((u) => ({ ...u, settings: { ...u.settings, accent: a.id } }))} />)}</span></div>
    <div className="lb-row"><span>{T('fontSize')}</span><span className="row" style={{ margin: 0 }}>
      {[['s', T('small')], ['m', T('medium')], ['l', T('large')]].map(([v, l]) =>
        <button key={v} className={`btn small ${(user.settings?.fontSize || 'm') === v ? 'gold' : ''}`}
          onClick={() => updateUser((u) => ({ ...u, settings: { ...u.settings, fontSize: v } }))}>{l}</button>)}</span></div>
    <section className="settings-block"><h3><span className="cat-ico small-ico"><Icon name="crescent" size={18} /></span> {T('salawatReminder')}</h3>
      <p dir="rtl" lang="ar" className="salawat-text">{SALAWAT_TEXT}</p>
      <div className="lb-row"><span>{user.settings?.salawatEnabled ? T('reminderOn') : T('reminderOff')}</span>
        <button className="btn small" onClick={() => updateUser((u) => ({ ...u, salawatLastAt: Date.now(), settings: { ...u.settings, salawatEnabled: !u.settings?.salawatEnabled } }))}>{user.settings?.salawatEnabled ? T('disableReminder') : T('enableReminder')}</button></div>
      <div className="lb-row"><span>{T('every')}</span>
        <select value={user.settings?.salawatIntervalMin || 60} onChange={(e) => updateUser((u) => ({ ...u, salawatLastAt: Date.now(), settings: { ...u.settings, salawatIntervalMin: +e.target.value } }))}>
          {SALAWAT_INTERVALS.map((m) => <option key={m} value={m}>{m < 60 ? `${m} ${T('minutes')}` : m === 60 ? `1 ${T('hour')}` : `${m / 60} ${T('hours')}`}</option>)}</select></div>
      {user.settings?.salawatEnabled && user.salawatLastAt > 0 && <p className="muted small">{T('nextReminder')}: {new Date(nextSalawatAt(user.settings, user.salawatLastAt)).toLocaleString()}</p>}
      <p className="muted small">{T('salawatNote')}</p>
    </section>
    <section className="settings-block about-block"><h3><Logo size={26} /> {T('aboutApp')}</h3>
      <p><b>VISION ELITE</b> — {T('tagline')}</p>
      <p dir="rtl" lang="ar" className="official-attrib">{T('officialAttribution')}</p>
    </section>
    <div className="lb-row"><span>{T('notifications')}</span><button className="btn small" onClick={async () => {
      if (!('Notification' in window)) return say('المتصفح لا يدعم الإشعارات');
      const p = await Notification.requestPermission();
      if (p === 'granted') { new Notification('VISION ELITE', { body: T('questionOfDay') + ' بانتظارك اليوم!' }); say('تم تفعيل إشعارات المتصفح'); }
      else say('لم يُمنح الإذن'); }}>{T('enableBrowserNotif')}</button></div>
    <p className="muted small">الأسئلة بالعربية هي الأكمل؛ الفرنسية والإنجليزية متوفرة للأسئلة المولّدة من قواعد البيانات (عواصم، عناصر، رياضيات، كواكب، ولايات) وتُوسّع تدريجياً بمراجعة بشرية — لا نقدّم ترجمة آلية غير مدققة على أنها موثقة.</p>
    <p className="muted small">{supabaseConfigured ? 'قاعدة البيانات السحابية Supabase مربوطة.' : T('localNote')}</p>
    <div className="lb-row"><span>تطبيق أندرويد</span><a className="btn gold small" href="https://github.com/ommmaaar062-cyber/vision-elite/releases/download/v1.0-android/vision-elite.apk">تحميل تطبيق أندرويد (APK)</a></div>
    <p className="muted small">نفس التطبيق على هاتفك بدون تسجيل دخول ويعمل دون إنترنت. إذا طلب أندرويد السماح بالتثبيت من المتصفح، وافق ثم أكمل التثبيت. ويمكنك أيضاً تثبيت نسخة الويب (PWA) من قائمة المتصفح.</p>
    <div className="row wrap"><button className="btn" onClick={exportData}>{T('exportData')}</button>
      <label className="btn">{T('importData')}<input type="file" accept=".json" hidden onChange={importData} /></label>
      <button className="btn danger" onClick={() => { if (confirm(T('resetProgress') + '?')) updateUser((u) => ({ ...u, points: 0, currentStage: 1, completedStages: {}, answered: 0, correct: 0, wrong: 0, history: [], badges: [], master: false, catStats: {} })); }}>{T('resetProgress')}</button>
</div>
  </section></div>);
}

export function Notifications({ T, db, setDb, user }) {
  const mine = db.notifications.filter((n) => n.userId === user.id);
  useEffect(() => { setDb((d) => ({ ...d, notifications: d.notifications.map((n) => (n.userId === user.id ? { ...n, read: true } : n)) })); }, []);
  return (<div className="page"><h1>{T('notifications')}</h1>
    {mine.map((n) => <div key={n.id} className="card"><p>{n.text}</p><small className="muted">{fmtDate(n.at)}</small></div>)}
    {!mine.length && <p className="muted">لا إشعارات بعد — سؤال اليوم والمراحل الجديدة والأوسمة ستظهر هنا.</p>}</div>);
}

function parseCsv(text) {
  const rows = []; let row = [], cur = '', inQ = false;
  for (let i = 0; i < text.length; i++) { const ch = text[i];
    if (inQ) { if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') inQ = false; else cur += ch; }
    else if (ch === '"') inQ = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (ch !== '\r') cur += ch; }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const head = rows.shift().map((h) => h.trim());
  return rows.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
}
const toCsv = (qs) => ['text,option1,option2,option3,option4,correct,explanation,category,subcategory,difficulty,source,lang',
  ...qs.map((q) => [q.text, ...q.options, q.correct, q.explanation, q.category, q.subcategory, q.difficulty, q.source, q.lang || 'ar']
    .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
function validateImport(rows, bank) {
  const existing = new Set(bank.map((q) => q.text.trim().toLowerCase())); const seen = new Set();
  const ok = []; const errors = [];
  rows.forEach((r, i) => {
    const options = r.options || [r.option1, r.option2, r.option3, r.option4];
    const q = { id: 'imp-' + uid() + '-' + i, text: r.text || r.question, options, correct: Number(r.correct ?? r.answer ?? 0),
      explanation: r.explanation || '', category: r.category || 'culture', subcategory: r.subcategory || 'معلومات عامة',
      difficulty: Math.min(10, Math.max(1, Number(r.difficulty) || 5)), source: r.source || 'استيراد إداري', lang: r.lang || 'ar' };
    if (!q.text || options.some((o) => !o) || q.correct < 0 || q.correct > 3) { errors.push(`سطر ${i + 1}: بيانات ناقصة أو إجابة غير صالحة`); return; }
    const tv = textualViolation(q);
    if (tv) { errors.push(`سطر ${i + 1}: مرفوض — شرط أساسي في VISION ELITE: الخيارات كلمات مكتوبة لا أرقام، ولا أسئلة حسابية (جمع/طرح/ضرب/قسمة) [${tv}]`); return; }
    if (!q.explanation) { errors.push(`سطر ${i + 1}: مرفوض — كل سؤال يجب أن يحتوي على شرح مختصر للإجابة الصحيحة`); return; }
    const key = q.text.trim().toLowerCase();
    if (existing.has(key) || seen.has(key)) { errors.push(`سطر ${i + 1}: سؤال مكرر`); return; }
    seen.add(key); ok.push(q);
  });
  return { ok, errors };
}


export function ReviewDeck({ T, lang, user, bank, startQuiz, setView }) {
  const today = dayKey();
  const byId = useMemo(() => Object.fromEntries(bank.map((q) => [q.id, q])), [bank]);
  const deckIds = Object.keys(user.reviewDeck || {}).filter((id) => byId[id]);
  const due = dueIds(user.reviewDeck, today).filter((id) => byId[id]);
  const boxes = [1, 2, 3, 4, 5].map((b) => deckIds.filter((id) => user.reviewDeck[id].box === b).length);
  return (<div className="page"><h1><Icon name="refresh" /> {T('reviewMistakes')}</h1>
    <section className="card">
      <div className="stat-grid">
        <div><b>{due.length}</b><small>{T('dueToday')}</small></div>
        <div><b>{deckIds.length}</b><small>{T('questions')}</small></div>
        <div><b>{masteryPct(user.reviewDeck)}%</b><small>{T('mastery')}</small></div>
      </div>
      <div className="progress"><i style={{ width: masteryPct(user.reviewDeck) + '%' }} /></div>
      <div className="row wrap">{boxes.map((n, i) => <span key={i} className="pill">Box {i + 1}: {n}</span>)}</div>
      <p className="muted small">Leitner: 1 → 2 → 4 → 7 → 15 {T('days')}</p>
      {!deckIds.length && <p className="muted">{T('reviewEmpty')}</p>}
      <div className="row wrap">
        <button className="btn gold big" disabled={!due.length}
          onClick={() => startQuiz({ mode: 'review', title: T('reviewMistakes'), questions: due.slice(0, 20).map((id) => byId[id]) })}>
          {T('startReview')} ({Math.min(due.length, 20)})</button>
        <button className="btn" disabled={!deckIds.length}
          onClick={() => startQuiz({ mode: 'review', title: T('reviewMistakes'), questions: shuffle(deckIds.map((id) => byId[id]), rng(Date.now() % 1e9)).slice(0, 20) })}>
          {T('practiceAll')}</button>
        <button className="btn ghost" onClick={() => setView('flashcards')}><Icon name="layers" size={16} /> {T('flashcards')}</button>
      </div>
    </section>
    {due.slice(0, 20).map((id) => { const q = byId[id]; const e = user.reviewDeck[id]; return (
      <div key={id} className="card"><p><b>{q.text}</b></p>
        <p className="muted small">{catById[q.category]?.names[lang]} / {q.subcategory} · Box {e.box} · {e.due}</p></div>); })}
  </div>);
}

export function Flashcards({ T, lang, user, bank, updateUser, flashCat, setFlashCat, say }) {
  const [deck, setDeck] = useState([]); const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false); const [known, setKnown] = useState(0); const [done, setDone] = useState(false);
  function build(cat) {
    let pool = bank.filter((q) => (q.lang || 'ar') === lang && (!cat || q.category === cat));
    if (pool.length < 10) pool = bank.filter((q) => !cat || q.category === cat);
    setDeck(shuffle(pool, rng(Date.now() % 1e9)).slice(0, 30));
    setIdx(0); setFlipped(false); setKnown(0); setDone(false);
  }
  useEffect(() => { build(flashCat); }, [flashCat, lang]);
  const q = deck[idx];
  function grade(know) {
    if (!q) return;
    updateUser((u) => { const nu = { ...u, flashSeen: (u.flashSeen || 0) + 1 };
      let d = nu.reviewDeck || {};
      if (!know) d = reviewGrade(reviewAdd(d, q.id), q.id, false);
      else if (d[q.id]) d = reviewGrade(d, q.id, true);
      nu.reviewDeck = d;
      recordActivity(nu, 1, idx + 1 >= deck.length);
      return nu; });
    if (know) setKnown(known + 1);
    if (idx + 1 >= deck.length) setDone(true);
    else { setIdx(idx + 1); setFlipped(false); }
  }
  useEffect(() => { const h = (e) => { if (done || !q) return;
      if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); setFlipped((f) => !f); }
      else if (flipped && (e.key === 'ArrowRight' || e.key === '1')) grade(true);
      else if (flipped && (e.key === 'ArrowLeft' || e.key === '2')) grade(false); };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); });
  return (<div className="page"><h1><Icon name="layers" /> {T('flashcards')}</h1>
    <p className="muted">{T('flashHint')}</p>
    <div className="row wrap">
      <select value={flashCat} onChange={(e) => setFlashCat(e.target.value)}><option value="">{T('all')}</option>
        {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.names[lang]}</option>)}</select>
      <button className="btn" onClick={() => build(flashCat)}><Icon name="refresh" size={16} /> {T('shuffle')}</button>
      <span className="pill">{deck.length ? Math.min(idx + 1, deck.length) : 0} / {deck.length}</span>
      <span className="pill gold">{T('know')}: {known}</span>
    </div>
    <div className="progress"><i style={{ width: (deck.length ? ((done ? deck.length : idx) / deck.length) * 100 : 0) + '%' }} /></div>
    {done ? (<section className="card center"><h2>{T('result')}: {known}/{deck.length}</h2>
        <button className="btn gold big" onClick={() => build(flashCat)}>{T('retry')}</button></section>)
    : q && (<>
      <div className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)} role="button" tabIndex={0}>
        <div className="flash-inner">
          <div className="flash-face flash-front">
            <p className="muted small">{catById[q.category]?.names[lang]} / {q.subcategory} · {T('difficulty')} {q.difficulty}/10</p>
            <h2 className="q-text">{q.text}</h2><p className="muted">{T('flipCard')}</p></div>
          <div className="flash-face flash-back">
            <p className="ok big-answer">{q.options[q.correct]}</p>
            <p>{T('explanation')}: {q.explanation}</p>
            <p className="muted small">{T('source')}: {q.source}</p></div>
        </div></div>
      {flipped && <div className="row wrap center-row">
        <button className="btn gold big" onClick={() => grade(true)}><Icon name="check" size={18} /> {T('know')}</button>
        <button className="btn danger big" onClick={() => grade(false)}><Icon name="x" size={18} /> {T('dontKnow')}</button></div>}
    </>)}
  </div>);
}

export function StatsView({ T, lang, user, setView }) {
  const today = dayKey(); const days = lastNDays(7, today);
  const counts = days.map((d) => user.daily?.[d]?.answered || 0);
  const maxDay = Math.max(10, ...counts);
  const acc = user.answered ? Math.round((user.correct / user.answered) * 100) : 0;
  const ring = 2 * Math.PI * 52;
  const cats = CATEGORIES.map((c) => { const s = user.catStats?.[c.id] || { a: 0, c: 0 };
    return { c, a: s.a, pct: s.a ? Math.round((s.c / s.a) * 100) : 0 }; }).sort((a, b) => b.a - a.a);
  const doneStages = Object.keys(user.completedStages).length;
  const stars = Object.values(user.completedStages).reduce((n, c) => n + starsOf(c), 0);
  const hrs = Math.floor((user.totalTimeSec || 0) / 3600); const mins = Math.round(((user.totalTimeSec || 0) % 3600) / 60);
  return (<div className="page"><h1><Icon name="chart" /> {T('myStats')}</h1>
    <section className="grid2">
      <div className="card center"><h3>{T('accuracy')}</h3>
        <svg width="140" height="140" viewBox="0 0 140 140" className="donut">
          <circle cx="70" cy="70" r="52" fill="none" stroke="var(--surface2)" strokeWidth="16" />
          <circle cx="70" cy="70" r="52" fill="none" stroke="var(--gold)" strokeWidth="16" strokeLinecap="round"
            strokeDasharray={ring} strokeDashoffset={ring * (1 - acc / 100)} transform="rotate(-90 70 70)" />
          <text x="70" y="79" textAnchor="middle" fill="var(--text)" fontWeight="800" fontSize="28">{acc}%</text></svg>
        <p className="muted">{user.correct} / {user.answered} {T('questions')}</p></div>
      <div className="card"><h3>{T('last7days')}</h3>
        <div className="bar-chart">{days.map((d, i) => (
          <div key={d} className="bar-col"><span className="bar-val">{counts[i]}</span>
            <div className="bar-track"><i style={{ height: Math.max(3, (counts[i] / maxDay) * 100) + '%' }} /></div>
            <small>{d.slice(5)}</small></div>))}</div>
        <div className="stat-grid">
          <div><b><Icon name="flame" size={16} /> {streakOf(user.daily, today)}</b><small>{T('streak')}</small></div>
          <div><b>{user.bestStreak || 0}</b><small>{T('bestStreak')}</small></div>
          <div><b>{hrs}h {mins}m</b><small>{T('totalTime')}</small></div>
          <div><b>{doneStages}/100</b><small>{T('stages')}</small></div>
          <div><b>{stars}/300</b><small><Icon name="star" size={14} /></small></div>
          <div><b>{masteryPct(user.reviewDeck)}%</b><small>{T('reviewMistakes')} · {T('mastery')}</small></div>
        </div></div>
    </section>
    <section className="card"><h3>{T('categoryMastery')}</h3>
      {cats.map(({ c, a, pct }) => (<div key={c.id} className="cat-stat">
        <span className="cat-stat-name"><span className="cat-ico small-ico" style={{ '--c': c.color }}><Icon name={c.icon} size={17} /></span> {c.names[lang]}</span>
        <span className="cat-stat-bar"><i style={{ width: pct + '%', background: c.color }} /></span>
        <b>{a ? pct + '%' : '—'}</b><small className="muted">({a})</small></div>))}
    </section>
    <div className="row wrap"><button className="btn gold" onClick={() => setView('review')}>{T('reviewMistakes')}</button>
      <button className="btn" onClick={() => setView('flashcards')}>{T('flashcards')}</button></div>
  </div>);
}

export function Admin({ T, lang, db, setDb, user, bank, stats, say }) {
  const [tab, setTab] = useState('stats'); const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); const [importReport, setImportReport] = useState(null);
  const isAdmin = user.role === 'admin';
  const customIds = new Set(db.customQuestions.map((q) => q.id));
  const shown = bank.filter((q) => !search || q.text.includes(search)).slice(0, 60);
  function saveQuestion(q) {
    setDb((d) => { const exists = d.customQuestions.some((x) => x.id === q.id);
      return { ...d, customQuestions: exists ? d.customQuestions.map((x) => (x.id === q.id ? q : x)) : [q, ...d.customQuestions],
        unpublished: d.unpublished.filter((id) => id !== q.id) }; });
    setEditing(null); say('تم الحفظ');
  }
  async function importFile(e) { const f = e.target.files[0]; if (!f) return;
    try { let rows;
      if (f.name.endsWith('.json')) rows = JSON.parse(await f.text());
      else if (f.name.endsWith('.xlsx')) { const readXlsx = (await import('read-excel-file')).default; const data = await readXlsx(f);
        const head = data[0].map((h) => String(h).trim()); rows = data.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]]))); }
      else rows = parseCsv(await f.text());
      const { ok, errors } = validateImport(rows, bank);
      setDb((d) => ({ ...d, customQuestions: [...ok, ...d.customQuestions] }));
      setImportReport({ added: ok.length, errors });
    } catch (err) { setImportReport({ added: 0, errors: ['تعذر قراءة الملف: ' + err.message] }); } }
  function download(name, content, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type })); a.download = name; a.click(); }
  return (<div className="page"><h1>{T('admin')}</h1>
    <div className="row wrap">{[['stats', 'الإحصائيات'], ['questions', 'الأسئلة'], ['import', 'استيراد/تصدير'], ['review', `المراجعة (${db.reviewQueue.length})`], ['reports', `البلاغات (${db.reports.filter((r) => r.status === 'open').length})`], ['users', 'المستخدمون']].map(([v, l]) =>
      <button key={v} className={`btn small ${tab === v ? 'gold' : ''}`} onClick={() => setTab(v)}>{l}</button>)}</div>
    {tab === 'stats' && <section className="card"><p>{T('actualCount')}: <b>{stats.total.toLocaleString()}</b> (منسّقة: {stats.curated.toLocaleString()} · مولّدة من قواعد بيانات موثقة: {stats.generated.toLocaleString()})</p>
      <p className="muted">حسب اللغة: {Object.entries(stats.byLang).map(([k, v]) => `${k}: ${v.toLocaleString()}`).join(' · ')}</p>
      <p className="muted">حسب الصعوبة: {Object.entries(stats.byDiff).sort().map(([k, v]) => `${k}: ${v}`).join(' · ')}</p>
      {CATEGORIES.map((c) => <div key={c.id} className="lb-row"><span>{c.names[lang]}</span><b>{(stats.byCat[c.id] || 0).toLocaleString()}</b></div>)}
      <p className="muted">الملفات المحلية: {db.users.length} · أسئلة مضافة إدارياً: {db.customQuestions.length} · غير منشورة: {db.unpublished.length}</p></section>}
    {tab === 'questions' && <section>
      <div className="row wrap"><input placeholder={T('search')} value={search} onChange={(e) => setSearch(e.target.value)} style={{ flex: 1 }} />
        <button className="btn gold" onClick={() => setEditing({ id: 'adm-' + uid(), text: '', options: ['', '', '', ''], correct: 0, explanation: '', category: 'culture', subcategory: 'معلومات عامة', difficulty: 5, source: '', lang: 'ar' })}>{T('add')}</button></div>
      {editing && <QuestionEditor q={editing} setQ={setEditing} onSave={saveQuestion} T={T} lang={lang} />}
      {shown.map((q) => (<div key={q.id} className="card"><p><b>{q.text}</b> {q.aiGenerated && <span className="pill danger">{T('aiBadge')}</span>}</p>
        <p className="muted small">{catById[q.category]?.names[lang]} / {q.subcategory} · {T('difficulty')} {q.difficulty} · {q.lang} · {q.generated ? 'مولّد' : customIds.has(q.id) ? 'إداري' : 'منسّق'}</p>
        <div className="row wrap">
          <button className="btn small" onClick={() => setEditing({ ...q, id: customIds.has(q.id) ? q.id : 'adm-' + uid(), options: [...q.options] })}>{T('edit')}{customIds.has(q.id) ? '' : ' (نسخة)'}</button>
          <button className="btn small" onClick={() => { setDb((d) => ({ ...d, unpublished: [...d.unpublished, q.id] })); say('أُلغي النشر'); }}>إلغاء النشر</button>
          {customIds.has(q.id) && <button className="btn small danger" onClick={() => setDb((d) => ({ ...d, customQuestions: d.customQuestions.filter((x) => x.id !== q.id) }))}>{T('delete')}</button>}
        </div></div>))}
      {db.unpublished.length > 0 && <div className="card"><h4>غير منشورة ({db.unpublished.length})</h4>
        <button className="btn small gold" onClick={() => setDb((d) => ({ ...d, unpublished: [] }))}>إعادة نشر الكل</button></div>}
    </section>}
    {tab === 'import' && <section className="card"><h3>{T('import')} CSV / JSON / Excel (.xlsx)</h3>
      <p className="muted small">الأعمدة: text, option1..option4, correct (0-3), explanation, category, subcategory, difficulty, source, lang. تُكشف الأسئلة المكررة وتُرفض مع تقرير.</p>
      <label className="btn gold">{T('import')}<input type="file" accept=".csv,.json,.xlsx" hidden onChange={importFile} /></label>
      {importReport && <div><p>أُضيف: <b>{importReport.added}</b> · مرفوض: {importReport.errors.length}</p>
        {importReport.errors.slice(0, 20).map((e, i) => <p key={i} className="bad small">{e}</p>)}</div>}
      <h3>{T('export')}</h3><div className="row wrap">
        <button className="btn" onClick={() => download('vision-elite-questions.json', JSON.stringify(bank, null, 1), 'application/json')}>JSON</button>
        <button className="btn" onClick={() => download('vision-elite-questions.csv', toCsv(bank), 'text/csv')}>CSV</button></div>
    </section>}
    {tab === 'review' && <section>{db.reviewQueue.map((q) => (<div key={q.id} className="card">
      <p><b>{q.text}</b> {q.aiGenerated && <span className="pill danger">{T('aiBadge')}</span>}</p>
      <p className="muted">{q.options.join(' · ')} — الإجابة: {q.options[q.correct]}</p>
      <p className="muted small">{q.explanation} · {T('source')}: {q.source} · بواسطة {q.by}</p>
      <div className="row"><button className="btn gold small" onClick={() => setDb((d) => ({ ...d, customQuestions: [{ ...q, aiGenerated: false }, ...d.customQuestions], reviewQueue: d.reviewQueue.filter((x) => x.id !== q.id) }))}>اعتماد ونشر</button>
      <button className="btn danger small" onClick={() => setDb((d) => ({ ...d, reviewQueue: d.reviewQueue.filter((x) => x.id !== q.id) }))}>رفض</button></div></div>))}
      {!db.reviewQueue.length && <p className="muted">لا أسئلة بانتظار المراجعة</p>}</section>}
    {tab === 'reports' && <section>{db.reports.map((r) => (<div key={r.id} className="card">
      <p><b>{r.text}</b></p><p className="muted small">{r.reason} · {r.by} · {fmtDate(r.at)} · {r.status}</p>
      <div className="row"><button className="btn small" onClick={() => setDb((d) => ({ ...d, unpublished: [...new Set([...d.unpublished, r.qid])], reports: d.reports.map((x) => (x.id === r.id ? { ...x, status: 'resolved' } : x)) }))}>إلغاء نشر السؤال وحل البلاغ</button>
      <button className="btn small ghost" onClick={() => setDb((d) => ({ ...d, reports: d.reports.map((x) => (x.id === r.id ? { ...x, status: 'dismissed' } : x)) }))}>تجاهل</button></div></div>))}
      {!db.reports.length && <p className="muted">لا بلاغات</p>}</section>}
    {tab === 'users' && <section className="card">{db.users.map((u) => (<div key={u.id} className="lb-row">
      <span>{u.name} <small className="muted">{u.email ? u.email + ' · ' : ''} {u.points} · {Object.keys(u.completedStages).length}/100{u.suspended ? ' · موقوف' : ''}</small></span>
      <span className="row wrap"><select value={u.role} disabled={!isAdmin} onChange={(e) => setDb((d) => ({ ...d, users: d.users.map((x) => (x.id === u.id ? { ...x, role: e.target.value } : x)) }))}>
        <option value="admin">المدير العام</option><option value="moderator">مشرف</option><option value="editor">محرر أسئلة</option><option value="user">مستخدم</option></select>
      {isAdmin && u.id !== user.id && <><button className="btn small" onClick={() => setDb((d) => ({ ...d, users: d.users.map((x) => (x.id === u.id ? { ...x, suspended: !x.suspended } : x)) }))}>{u.suspended ? 'تفعيل' : 'إيقاف'}</button>
      <button className="btn small danger" onClick={() => { if (confirm('حذف الحساب؟')) setDb((d) => ({ ...d, users: d.users.filter((x) => x.id !== u.id) })); }}>{T('delete')}</button></>}</span></div>))}
      <p className="muted small">الصلاحيات: المدير العام (كل شيء) · المشرف · محرر الأسئلة · المستخدم العادي. إدارة الحسابات هنا محلية؛ مع Supabase تصبح عالمية.</p></section>}
  </div>);
}
function QuestionEditor({ q, setQ, onSave, T, lang }) {
  const set = (k, v) => setQ({ ...q, [k]: v });
  return (<form className="card" onSubmit={(e) => { e.preventDefault(); onSave(q); }}>
    <input required placeholder="نص السؤال" value={q.text} onChange={(e) => set('text', e.target.value)} style={{ width: '100%' }} />
    {q.options.map((o, i) => (<div key={i} className="row"><input type="radio" checked={q.correct === i} onChange={() => set('correct', i)} />
      <input required value={o} onChange={(e) => { const opts = [...q.options]; opts[i] = e.target.value; set('options', opts); }} style={{ flex: 1 }} /></div>))}
    <input required placeholder={T('explanation')} value={q.explanation} onChange={(e) => set('explanation', e.target.value)} style={{ width: '100%' }} />
    <input required placeholder={T('source')} value={q.source} onChange={(e) => set('source', e.target.value)} style={{ width: '100%' }} />
    <div className="row wrap"><select value={q.category} onChange={(e) => setQ({ ...q, category: e.target.value, subcategory: catById[e.target.value].subs[0] })}>
      {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.names[lang]}</option>)}</select>
      <select value={q.subcategory} onChange={(e) => set('subcategory', e.target.value)}>{catById[q.category].subs.map((s) => <option key={s}>{s}</option>)}</select>
      <label>{T('difficulty')} {q.difficulty}<input type="range" min="1" max="10" value={q.difficulty} onChange={(e) => set('difficulty', +e.target.value)} /></label>
      <select value={q.lang} onChange={(e) => set('lang', e.target.value)}><option value="ar">العربية</option><option value="fr">Français</option><option value="en">English</option></select>
      <button className="btn gold">{T('save')}</button><button type="button" className="btn ghost" onClick={() => setQ(null)}>{T('cancel')}</button></div>
  </form>);
}


export function Stages({ user, T, lang, startQuiz }) {
  const done = Object.keys(user.completedStages).length;
  const totalStars = Object.values(user.completedStages).reduce((n, c) => n + starsOf(c), 0);
  const note = { ar: 'كل مرحلة: 10 أسئلة من مجالات مختلفة، النجاح بـ 8/10 على الأقل، 10 نقاط لكل إجابة صحيحة (المرحلة الكاملة = 100 نقطة + مكافأة). النجوم: 8/10 نجمة، 9/10 نجمتان، 10/10 ثلاث نجوم. المرحلة 100 تمنح لقب VISION ELITE MASTER وشهادة رقمية.',
    fr: 'Chaque niveau : 10 questions de catégories variées, réussite dès 8/10, 10 points par bonne réponse (niveau parfait = 100 points + bonus). Étoiles : 8/10, 9/10, 10/10. Le niveau 100 donne le titre VISION ELITE MASTER et un certificat.',
    en: 'Each stage: 10 questions from mixed categories, pass with 8/10, 10 points per correct answer (perfect stage = 100 points + bonus). Stars: 8/10, 9/10, 10/10. Stage 100 grants the VISION ELITE MASTER title and a digital certificate.' }[lang];
  return (<div className="page"><h1><Icon name="map" /> {T('stageMap')}</h1>
    <div className="progress"><i style={{ width: done + '%' }} /></div>
    <p>{T('progress')}: {done}% — {done}/100 · <span className="gold-text"><Icon name="star" size={16} /> {totalStars}/300</span></p>
    {TIERS.map((tier) => (<section key={tier.from} className="tier-block">
      <h2 className="tier-head"><Icon name={tier.from >= 91 ? 'crown' : tier.from >= 51 ? 'target' : 'flag'} size={20} /> {T('stages')} {tier.from}–{tier.to} · {tier.names[lang]}</h2>
      <div className="stage-grid">{Array.from({ length: 10 }, (_, i) => tier.from + i).map((s) => {
        const completed = user.completedStages[s]; const current = s === user.currentStage && !user.master; const locked = s > user.currentStage && !completed;
        const stars = starsOf(completed);
        return (<button key={s} disabled={locked} className={`stage ${completed ? 'done' : ''} ${current ? 'current' : ''} ${locked ? 'locked' : ''}`}
          onClick={() => startQuiz({ mode: 'stage', stage: s, title: `${T('stages')} ${s} — ${tier.names[lang]}`, count: 10, diffRange: tier.diff })}>
          <span className="stage-ico">{locked ? <Icon name="lock" size={18} /> : completed ? <Icon name="check" size={18} /> : current ? <Icon name="play" size={18} /> : <Icon name="star" size={18} />}</span><b>{s}</b>
          {completed
            ? <span className="stars">{[1, 2, 3].map((n) => <Icon key={n} name="star" size={14} />).map((el, i) => <span key={i} className={i < stars ? 'star-on' : 'star-off'}>{el}</span>)}</span>
            : <small>{locked ? T('locked') : current ? T('start') : tier.names[lang]}</small>}
          {completed && <small>{completed.best}/{completed.total || 20}</small>}
          {s % 10 === 0 && <small className="gold-text">+100</small>}</button>); })}</div></section>))}
    <p className="muted">{note}</p>
  </div>);
}

export function Quiz({ quiz, setQuiz, T, lang, sound, vibration, finishQuiz, setView, user, updateUser, db, setDb, say, startQuiz }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => { if (quiz.finished) return; const id = setInterval(() => setElapsed(Math.round((Date.now() - quiz.startedAt) / 1000)), 1000); return () => clearInterval(id); }, [quiz.finished, quiz.startedAt]);
  useEffect(() => { if (quiz.finished && (quiz.passed || quiz.pct === 100)) { buzz([60, 60, 120], vibration); beep(true, sound); } }, [quiz.finished]);
  const q = quiz.questions[quiz.idx];
  useEffect(() => {
    if (quiz.finished || !quiz.timerPerQ) return;
    if (quiz.timeLeft === null) { setQuiz({ ...quiz, timeLeft: quiz.timerPerQ }); return; }
    if (quiz.timeLeft <= 0) { answer(-1); return; }
    const id = setTimeout(() => setQuiz((s) => (s && !s.finished ? { ...s, timeLeft: s.timeLeft - 1 } : s)), 1000);
    return () => clearTimeout(id);
  }, [quiz.timeLeft, quiz.idx, quiz.finished]);
  function answer(i) {
    if (quiz.picked !== null && i !== -1) return;
    const answers = [...quiz.answers, i];
    beep(i === q.correct, sound);
    buzz(i === q.correct ? 35 : [70, 40, 70], vibration);
    if (quiz.suddenDeath && i !== q.correct) { finishQuiz(quiz, answers); return; }
    setQuiz({ ...quiz, picked: i, answers });
  }
  function next() {
    if (quiz.idx + 1 >= quiz.questions.length) finishQuiz(quiz, quiz.answers);
    else setQuiz({ ...quiz, idx: quiz.idx + 1, picked: null, timeLeft: quiz.timerPerQ || null, removed: [], hintShown: false });
  }
  const L = quiz.lifelines || freshLifelines();
  function useLifeline(kind) {
    if (quiz.picked !== null || !L[kind]) return;
    const lifelines = { ...L, [kind]: L[kind] - 1 };
    const lifelineUsed = [...(quiz.lifelineUsed || []), kind];
    if (kind === 'fifty') setQuiz({ ...quiz, lifelines, lifelineUsed, removed: fiftyFifty(q) });
    else if (kind === 'hint') setQuiz({ ...quiz, lifelines, lifelineUsed, hintShown: true });
    else if (kind === 'time') setQuiz({ ...quiz, lifelines, lifelineUsed, timeLeft: (quiz.timeLeft || 0) + 15 });
    else if (kind === 'skip') {
      const answers = [...quiz.answers, -2]; buzz(50, vibration);
      const nq = { ...quiz, lifelines, lifelineUsed, answers };
      if (quiz.suddenDeath || quiz.idx + 1 >= quiz.questions.length) finishQuiz(nq, answers);
      else setQuiz({ ...nq, idx: quiz.idx + 1, picked: null, timeLeft: quiz.timerPerQ || null, removed: [], hintShown: false });
    }
  }
  async function shareResult() {
    const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const x = c.getContext('2d');
    const grad = x.createLinearGradient(0, 0, 1200, 630); grad.addColorStop(0, '#0a1f44'); grad.addColorStop(1, '#10295c');
    x.fillStyle = grad; x.fillRect(0, 0, 1200, 630);
    x.strokeStyle = '#d4af37'; x.lineWidth = 6; x.strokeRect(28, 28, 1144, 574);
    drawLogoMark(x, 600, 92, 96);
    x.textAlign = 'center'; x.fillStyle = '#d4af37'; x.font = 'bold 58px Georgia'; x.fillText('VISION ELITE', 600, 185);
    x.fillStyle = '#fff'; x.font = '34px Georgia'; x.fillText(quiz.title || '', 600, 205);
    x.font = 'bold 120px Georgia'; x.fillText(`${quiz.correct}/${quiz.questions.length}`, 600, 360);
    x.font = '40px Georgia'; x.fillStyle = '#d4af37';
    const stars = quiz.mode === 'stage' ? '★'.repeat(quiz.pct >= 100 ? 3 : quiz.pct >= 90 ? 2 : quiz.pct >= 80 ? 1 : 0) : '';
    x.fillText(`${stars}  +${quiz.points} ${T('points')}  ·  ${quiz.pct}%`, 600, 450);
    x.fillStyle = '#fff'; x.font = '32px Georgia'; x.fillText(user.name, 600, 525);
    x.font = '24px Georgia'; x.fillStyle = '#a9b6d3';
    x.fillText('هذا التطبيق من مجموعة VISION & ELITE DZ', 600, 560);
    x.fillText('ommmaaar062-cyber.github.io/vision-elite', 600, 592);
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    const file = new File([blob], 'vision-elite-result.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'VISION ELITE' }); return; } catch {} }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'vision-elite-result.png'; a.click();
  }
  function report(reason) {
    setDb((d) => ({ ...d, reports: [{ id: uid(), qid: q.id, text: q.text, reason, by: user.name, at: Date.now(), status: 'open' }, ...d.reports] }));
    say('تم إرسال البلاغ إلى الإدارة');
  }
  if (quiz.finished) {
    const ch = quiz.challenge;
    return (<div className="page">{(quiz.passed || quiz.pct === 100 || quiz.notes?.some((n) => n.includes('وسام') || n.includes('badge') || n.includes('Badge'))) && <Confetti />}
      {(quiz.notes || []).length > 0 && <div className="achievement-toast"><Icon name="trophy" size={20} /> {quiz.notes[0]}</div>}
      <div className="card center">
      <h1>{T('result')}: {quiz.correct}/{quiz.questions.length} ({quiz.pct}%)</h1>
      {(quiz.lifelineUsed || []).length > 0 && <p className="muted small">{T('lifelineUsed')}: {quiz.lifelineUsed.map((k) => T(k === 'fifty' ? 'fifty' : k === 'time' ? 'extraTime' : k)).join(' · ')}</p>}
      <p className="big-points">+{quiz.points} {T('points')}</p>
      {quiz.mode === 'stage' && <p className={quiz.passed ? 'ok' : 'bad'}>{quiz.passed ? T('passed') : T('failed')}</p>}
      {quiz.notes?.map((n, i) => <p key={i} className="gold-text">{n}</p>)}
      {ch && <div className="card"><p>{T('yourScore')}: <b>{quiz.correct}</b> · {T('opponentScore')} ({ch.from}): <b>{ch.score}</b></p>
        <p className="ok">{quiz.correct > ch.score ? `${T('winner')}: ${user.name}` : quiz.correct < ch.score ? `${T('winner')}: ${ch.from}` : 'تعادل!'}</p></div>}
      {quiz.mode === 'stage' && quiz.stage === 100 && quiz.passed && <Certificate user={user} score={quiz.correct} T={T} />}
      <div className="row wrap center-row">
        {quiz.mode === 'stage' && !quiz.passed && <button className="btn gold" onClick={() => { const tier = tierOfStage(quiz.stage); startQuiz({ mode: 'stage', stage: quiz.stage, title: quiz.title, count: 10, diffRange: tier.diff }); }}>{T('retry')}</button>}
        {quiz.mode === 'stage' && quiz.passed && quiz.stage < 100 && <button className="btn gold" onClick={() => { const s = quiz.stage + 1; startQuiz({ mode: 'stage', stage: s, title: `${T('stages')} ${s}`, count: 10, diffRange: tierOfStage(s).diff }); }}>{T('next')}: {quiz.stage + 1}</button>}
        <button className="btn gold" onClick={shareResult}><Icon name="share" size={16} /> {T('shareResult')}</button>
        <button className="btn" onClick={() => setView('home')}>{T('home')}</button>
        <button className="btn" onClick={() => setView('stages')}>{T('stageMap')}</button>
      </div></div>
      <h2>{T('review')}</h2>
      {quiz.questions.map((qq, i) => (<div key={qq.id + i} className="card">
        <p><b>{i + 1}. {qq.text}</b></p>
        <p className={quiz.answers[i] === qq.correct ? 'ok' : 'bad'}>{quiz.answers[i] === qq.correct ? T('correct') : T('wrong')} — {qq.options[qq.correct]}</p>
        {quiz.answers[i] !== qq.correct && quiz.answers[i] >= 0 && <p className="muted">إجابتك: {qq.options[quiz.answers[i]]}</p>}
        {quiz.answers[i] === -2 && <p className="muted">{T('skip')} — {T('skipNote')}</p>}
        <p>{T('explanation')}: {qq.explanation}</p><p className="muted small">{T('source')}: {qq.source} · {catById[qq.category]?.names[lang]} / {qq.subcategory}</p>
        <div className="row"><button className="btn ghost small" onClick={() => { updateUser((u) => ({ ...u, favorites: u.favorites.includes(qq.id) ? u.favorites.filter((f) => f !== qq.id) : [...u.favorites, qq.id] })); say(T('favorites')); }}><Icon name="heart" size={16} /></button>
        <button className="btn ghost small" onClick={() => setDb((d) => ({ ...d, reports: [{ id: uid(), qid: qq.id, text: qq.text, reason: 'سؤال/إجابة خاطئة', by: user.name, at: Date.now(), status: 'open' }, ...d.reports] }))}>{T('report')}</button></div>
      </div>))}
    </div>);
  }
  if (!q) return null;
  return (<div className="page quiz-page">
    <div className="row space"><h2>{quiz.title}</h2><span className="pill">{quiz.idx + 1} / {quiz.questions.length}</span>
      {quiz.timerPerQ ? <span className={`pill ${quiz.timeLeft <= 3 ? 'danger' : ''}`}><Icon name="clock" size={16} /> {quiz.timeLeft}s</span>
        : <span className="pill"><Icon name="clock" size={16} /> {T('elapsed')}: {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</span>}</div>
    <div className="lifelines" role="group" aria-label={T('lifelines')}>
      <span className="muted small">{T('lifelines')}:</span>
      <button className="btn small lifeline" disabled={quiz.picked !== null || !L.fifty} onClick={() => useLifeline('fifty')}><Icon name="half" size={16} /> {T('fifty')} <b>×{L.fifty}</b></button>
      <button className="btn small lifeline" disabled={quiz.picked !== null || !L.hint} onClick={() => useLifeline('hint')}><Icon name="bulb" size={16} /> {T('hint')} <b>×{L.hint}</b></button>
      <button className="btn small lifeline" disabled={quiz.picked !== null || !L.skip} title={T('skipNote')} onClick={() => useLifeline('skip')}><Icon name="skip" size={16} /> {T('skip')} <b>×{L.skip}</b></button>
      {quiz.timerPerQ && <button className="btn small lifeline" disabled={quiz.picked !== null || !L.time} onClick={() => useLifeline('time')}><Icon name="clock" size={16} /> {T('extraTime')} <b>×{L.time}</b></button>}
    </div>
    {quiz.hintShown && (() => { const h = hintFor(q, catById[q.category]?.names[lang]); return (
      <div className="hint-box"><b><Icon name="bulb" size={16} /> {T('hint')}:</b> {h.category} / {h.subcategory}
        {h.snippet && <p>{h.snippet}</p>}<p className="muted small">{T('source')}: {h.source}</p></div>); })()}
    <div className="progress"><i style={{ width: ((quiz.idx) / quiz.questions.length) * 100 + '%' }} /></div>
    <div className="card question-card">
      <p className="muted small">{catById[q.category]?.names[lang]} / {q.subcategory} · {T('difficulty')}: {q.difficulty}/10{q.aiGenerated ? ` · ${T('aiBadge')}` : ''}</p>
      <h2 className="q-text">{q.text}</h2>
      <div className="options">{q.options.map((op, i) => {
        let cls = 'option';
        if (quiz.picked !== null) { if (i === q.correct) cls += ' right'; else if (i === quiz.picked) cls += ' wrong'; }
        const removed = (quiz.removed || []).includes(i);
        return <button key={i} className={cls + (removed ? ' removed' : '')} disabled={quiz.picked !== null || removed} onClick={() => answer(i)}><span className="opt-letter">{'أبجد'[i] || i + 1}</span>{removed ? '—' : op}</button>; })}</div>
      {quiz.picked !== null && (<div className="explain">
        <p className={quiz.picked === q.correct ? 'ok' : 'bad'}>{quiz.picked === q.correct ? T('correct') : T('wrong')}</p>
        <p>{T('explanation')}: {q.explanation}</p><p className="muted small">{T('source')}: {q.source}</p>
        <div className="row wrap"><button className="btn gold" onClick={next}>{quiz.idx + 1 >= quiz.questions.length ? T('finish') : T('next')}</button>
          <button className="btn ghost small" onClick={() => report('سؤال خاطئ')}>{T('report')}</button>
          <button className="btn ghost small" onClick={() => report('سؤال مكرر')}>مكرر</button>
          <button className="btn ghost small" onClick={() => report('مرجع غير موثوق')}>مرجع</button></div>
      </div>)}
    </div>
    <button className="btn ghost" onClick={() => setView('home')}>{T('back')}</button>
  </div>);
}



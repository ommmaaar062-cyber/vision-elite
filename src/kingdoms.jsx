import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icon, GrandmaAvatar, RawnaqAvatar, CHARACTER_AVATARS } from './shared.jsx';
import { loadKingdoms, ascentPosition, segmentSteps, ASCENT_KEY } from './kingdoms.js';

// v3.2 خريطة الصعود الواقعية: من الأسفل إلى الأعلى — قرية الجدة شهيناز
// في القاع، وقلعة رونق الديكتاتورية الأسطورية في القمة. كل مرحلة
// يربحها اللاعب يمشي بها خطوة في الصعود نحو المملكة التالية،
// والممالك المغلقة فوقه حتى يكمل الحالية كلها.
function KingdomAvatar({ id, size = 72, mood = 'happy' }) {
  if (id === 'shahinaz') return <GrandmaAvatar size={size} mood={mood} />;
  if (id === 'rawnaq') return <RawnaqAvatar size={size} mood="stern" />;
  const A = CHARACTER_AVATARS[id];
  return A ? <A size={size} mood={mood} /> : <Icon name="crown" size={size} />;
}
// vertical position (%) of kingdom i on the ascent image: bottom -> top
const topOf = (i, n) => 92 - (i / (n - 1)) * 84;
const sideOf = (i) => (i % 2 ? 30 : 70); // % from left, winding path

export function KingdomsMap({ setView, say, compact = false }) {
  const [rows] = useState(() => loadKingdoms());
  const [selected, setSelected] = useState(() => {
    const r = loadKingdoms();
    return (r.find((x) => x.current) || r[0]).id;
  });
  const [traveling, setTraveling] = useState('');
  const [shake, setShake] = useState('');
  const [bg, setBg] = useState('');
  const ascent = useMemo(() => ascentPosition(rows), [rows]);
  // climber animates from last seen step count to current: each new win
  // since last visit is walked as visible steps up the mountain.
  const [climb, setClimb] = useState(() => {
    try {
      const prev = Number(localStorage.getItem(ASCENT_KEY));
      return Number.isFinite(prev) && prev >= 0 && prev < ascent.stepsDone ? prev : ascent.stepsDone;
    } catch { return ascent.stepsDone; }
  });
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { let on = true; import('./ascent-image.js').then((m) => { if (on) setBg(m.default); }).catch(() => {}); return () => { on = false; }; }, []);
  useEffect(() => {
    if (climb === ascent.stepsDone) return undefined;
    const t = setTimeout(() => {
      setClimb(ascent.stepsDone);
      try { localStorage.setItem(ASCENT_KEY, String(ascent.stepsDone)); } catch {}
      say(`صعدت ${ascent.stepsDone - climb} خطوة — راك في ${ascent.current.kingdom}`);
    }, 450);
    return () => clearTimeout(t);
  }, [climb, ascent, say]);
  useEffect(() => { try { localStorage.setItem(ASCENT_KEY, String(ascent.stepsDone)); } catch {} }, [ascent.stepsDone]);

  const sel = useMemo(() => rows.find((r) => r.id === selected) || rows[0], [rows, selected]);
  const selIndex = rows.findIndex((r) => r.id === sel.id);
  const prev = [...rows.slice(0, selIndex)].reverse().find((x) => !x.closed) || null;
  const doneKingdoms = rows.filter((r) => r.complete).length;
  // climber coordinates from (possibly animating) step count
  const climbRows = rows.map((r) => ({ ...r }));
  let left = climb;
  for (const r of climbRows) { if (r.closed) { r.done = 0; continue; } r.done = Math.max(0, Math.min(r.total, left)); left -= r.done; }
  const climbPos = ascentPosition(climbRows.map((r, i) => ({ ...r, current: i === ascent.index })));
  const climberTop = 94 - climbPos.fraction * 88;
  const climberLeft = 50 + Math.sin(climbPos.fraction * Math.PI * 6) * 20;

  const pick = (r) => {
    setSelected(r.id);
    if (r.closed) {
      setShake(r.id); setTimeout(() => setShake(''), 500);
      say(`مملكة ${r.name} مغلقة — ما تقدرش تدخل ولا تلعب فيها حالياً، كمّل الصعود إلى مملكة صالح`);
      return;
    }
    if (!r.unlocked) {
      setShake(r.id); setTimeout(() => setShake(''), 500);
      const i = rows.findIndex((x) => x.id === r.id);
      say(`مملكة ${r.name} مغلقة فوقك — كمّل مراحل ${rows[i - 1].kingdom} كلها (${rows[i - 1].done}/${rows[i - 1].total}) باش تصعد إليها`);
    }
  };
  const travel = (r) => {
    if (!r.unlocked) { pick(r); return; }
    setSelected(r.id); setTraveling(r.id);
    say(`راك صاعد إلى ${r.kingdom}…`);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setTraveling(''); setView(r.view); }, 750);
  };

  return (
    <section className="kingdoms-wrap" dir="rtl" lang="ar">
      <div className="kingdoms-head">
        <div>
          <h2><span className="cat-ico small-ico"><Icon name="map" size={20} /></span> خريطة الصعود — الممالك</h2>
          <p className="muted">اصعد من الأسفل إلى الأعلى: ابدأ في قرية <b>الجدة شهيناز</b> (سهل)، وكل مرحلة تربحها تمشي بها <b>خطوة</b> نحو المملكة التالية، حتى قلعة <b>رونق الديكتاتورية الأسطورية</b> في القمة. ما تقدرش تصعد للمملكة الموالية قبل ما تكمل مراحل الحالية كلها.</p>
        </div>
        <span className="pill gold">{doneKingdoms} / {rows.filter((r) => !r.closed).length} ممالك مكتملة</span>
      </div>
      <div className="ascent-status card">
        <span className="pill gold"><Icon name="play" size={14} /> خطوات الصعود: {ascent.stepsDone} / {ascent.totalSteps}</span>
        <span className="pill">راك في: {ascent.current.kingdom} ({ascent.current.done}/{ascent.current.total})</span>
        {ascent.next
          ? <span className="pill">بقي {ascent.stepsToNext} خطوة باش تصعد إلى {ascent.next.kingdom}</span>
          : <span className="pill gold">راك في القمة عند رونق</span>}
        <div className="progress ascent-bar"><i style={{ width: (ascent.fraction * 100) + '%' }} /></div>
      </div>

      <div className={`kingdoms-map ascent-map ${compact ? 'compact' : ''}`} role="list" aria-label="خريطة الصعود من الأسفل إلى الأعلى"
        style={bg ? { backgroundImage: `linear-gradient(180deg,rgba(10,10,30,.18),rgba(10,10,30,0) 30%,rgba(10,10,30,0) 75%,rgba(10,10,30,.25)),url(${bg})` } : undefined}>
        <span className="ascent-peak"><Icon name="crown" size={16} /> القمة — رونق</span>
        <span className="ascent-base">البداية — الجدة شهيناز</span>
        {/* step stones between kingdoms, filled by progress */}
        {rows.slice(0, -1).map((r, i) => segmentSteps(r).map((filled, s) => {
          const t = (s + 1) / 11;
          const top = topOf(i, rows.length) + (topOf(i + 1, rows.length) - topOf(i, rows.length)) * t;
          const leftPos = sideOf(i) + (sideOf(i + 1) - sideOf(i)) * t + Math.sin(t * Math.PI) * (i % 2 ? 10 : -10);
          return <span key={r.id + s} aria-hidden="true"
            className={`ascent-step ${filled ? 'filled' : ''} ${rows[i + 1].unlocked ? '' : 'locked'}`}
            style={{ top: top + '%', left: leftPos + '%' }} />;
        }))}
        {rows.map((r, i) => (
          <div key={r.id} className={`kingdom-node ascent-node side-${i % 2 ? 'l' : 'r'} ${r.unlocked ? 'open' : 'locked'} ${r.current ? 'current' : ''} ${r.complete ? 'complete' : ''} ${selected === r.id ? 'selected' : ''} ${shake === r.id ? 'shake' : ''}`}
            style={{ '--k': r.color, '--k2': r.color2, top: topOf(i, rows.length) + '%' }}>
            <button type="button" role="listitem" className="kingdom-castle" onClick={() => pick(r)}
              aria-label={`${r.kingdom} — ${r.closed ? 'مملكة مغلقة' : r.difficulty + (r.unlocked ? '' : ' — مغلقة فوقك')}`}>
              <span className="kingdom-avatar"><KingdomAvatar id={r.id} size={compact ? 52 : 64} mood={r.complete ? 'celebrate' : 'happy'} /></span>
              <span className="kingdom-flag"><Icon name={r.complete ? 'check' : r.unlocked ? 'crown' : 'lock'} size={16} /></span>
              <span className="kingdom-num">{r.level}</span>
            </button>
            <button type="button" className="kingdom-label" onClick={() => pick(r)}>
              <b>{r.kingdom}</b>
              <small>{r.closed ? 'مملكة مغلقة' : `${r.difficulty} · خطوات ${r.done}/${r.total}${r.complete ? ' · مكتملة' : r.unlocked ? '' : ' · مغلقة'}`}</small>
              <span className="kingdom-bar"><i style={{ width: r.pct + '%' }} /></span>
            </button>
          </div>
        ))}
        <span className={`ascent-climber ${climb !== ascent.stepsDone ? 'walking' : ''}`}
          style={{ top: climberTop + '%', left: climberLeft + '%' }}
          aria-label={`موضعك في الصعود: ${ascent.stepsDone} خطوة`}>
          <Icon name="play" size={18} /><small>أنت</small>
        </span>
        {traveling && <span className="kingdom-traveler" style={{ top: topOf(rows.findIndex((r) => r.id === traveling), rows.length) + '%' }} aria-hidden="true"><Icon name="play" size={18} /></span>}
      </div>

      <div className="card kingdom-detail" style={{ '--k': sel.color, '--k2': sel.color2,
        ...(bg ? { backgroundImage: `linear-gradient(160deg,rgba(8,20,48,.88),rgba(8,20,48,.72)),url(${bg})`, backgroundSize: 'cover', backgroundPosition: `center ${100 - (selIndex / (rows.length - 1)) * 100}%` } : {}) }}>
        <div className="kingdom-detail-head">
          <div className="grandma-stage"><KingdomAvatar id={sel.id} size={84} mood={sel.complete ? 'celebrate' : 'happy'} /></div>
          <div>
            <h3>{sel.kingdom}</h3>
            <p className="muted">{sel.field}</p>
            <div className="row wrap">
              <span className="pill gold">المملكة {sel.level} / {rows.length}</span>
              <span className="pill">الصعوبة: {sel.difficulty}</span>
              {!sel.closed && <span className="pill">خطوات {sel.done} / {sel.total} ({sel.pct}%)</span>}
              {sel.complete && <span className="pill gold"><Icon name="check" size={14} /> مملكة مكتملة</span>}
              {sel.closed ? <span className="pill danger"><Icon name="lock" size={14} /> مملكة مغلقة</span> : !sel.unlocked && <span className="pill danger"><Icon name="lock" size={14} /> مغلقة فوقك</span>}
            </div>
          </div>
        </div>
        <div className="progress kingdom-progress"><i style={{ width: sel.pct + '%' }} /></div>
        <div className="ascent-steps-row" aria-hidden="true">
          {segmentSteps(sel, 20).map((f, i) => <span key={i} className={`ascent-step inline ${f ? 'filled' : ''}`} />)}
        </div>
        <p>{sel.rule}. كل مرحلة فيها سؤال واحد، وكل مرحلة تربحها تمشي خطوة في الصعود.</p>
        {sel.id === 'shahinaz' && <p className="muted">أحجيات الجدة شهيناز هي بداية الصعود في الأسفل: ألغاز سهلة تصعد حتى تحدي الجدة النهائي، مع أحجية كل يوم.</p>}
        {sel.id === 'rawnaq' && <p className="muted">القمة وآخر مملكة وأصعبها: قانون رونق الحديدي، خطأ واحد يعيدك إلى نقطة الصفر.</p>}
        {sel.closed && <p className="bad">هذي مملكة مغلقة حالياً: تشوفها في الخريطة بصح ما تدخلش وما تلعبش فيها، والصعود يكمل عادي إلى مملكة صالح بعد إلياس.</p>}
        {!sel.closed && !sel.unlocked && prev && <p className="bad">باش تصعد إلى {sel.kingdom}، كمّل خطوات {prev.kingdom} كلها أولاً: {prev.done}/{prev.total}.</p>}
        <div className="row wrap">
          <button className="btn gold big" disabled={traveling === sel.id || sel.closed} onClick={() => travel(sel)}>
            {sel.closed ? <><Icon name="lock" size={16} /> مملكة مغلقة</> : sel.unlocked ? (traveling === sel.id ? 'راك صاعد…' : `اصعد إلى مملكة ${sel.name}`) : <><Icon name="lock" size={16} /> مغلقة — كمّل المملكة السابقة</>}
          </button>
          {prev && !prev.complete && <button className="btn" onClick={() => travel(prev)}>ارجع إلى {prev.kingdom}</button>}
        </div>
      </div>
    </section>
  );
}

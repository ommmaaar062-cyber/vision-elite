import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icon, GrandmaAvatar, RawnaqAvatar, CHARACTER_AVATARS } from './shared.jsx';
import { loadKingdoms } from './kingdoms.js';

// v3.0 خريطة الممالك: الجدة شهيناز أولاً (سهل)، ثم تصعد الصعوبة مملكة
// بعد مملكة حتى رونق الديكتاتورية الأسطورية أخيراً. لا تنتقل للمملكة
// الموالية قبل إكمال مراحل الحالية كلها؛ المغلقة عليها قفل.
function KingdomAvatar({ id, size = 72, mood = 'happy' }) {
  if (id === 'shahinaz') return <GrandmaAvatar size={size} mood={mood} />;
  if (id === 'rawnaq') return <RawnaqAvatar size={size} mood="stern" />;
  const A = CHARACTER_AVATARS[id];
  return A ? <A size={size} mood={mood} /> : <Icon name="crown" size={size} />;
}

export function KingdomsMap({ setView, say, compact = false }) {
  const [rows, setRows] = useState(() => loadKingdoms());
  const [selected, setSelected] = useState(() => {
    const r = loadKingdoms();
    return (r.find((x) => x.current) || r[0]).id;
  });
  const [traveling, setTraveling] = useState('');
  const [shake, setShake] = useState('');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const sel = useMemo(() => rows.find((r) => r.id === selected) || rows[0], [rows, selected]);
  const selIndex = rows.findIndex((r) => r.id === sel.id);
  const prev = selIndex > 0 ? rows[selIndex - 1] : null;
  const doneKingdoms = rows.filter((r) => r.complete).length;

  const pick = (r) => {
    setSelected(r.id);
    if (!r.unlocked) {
      setShake(r.id); setTimeout(() => setShake(''), 500);
      const i = rows.findIndex((x) => x.id === r.id);
      say(`مملكة ${r.name} مغلقة — كمّل مراحل ${rows[i - 1].kingdom} كلها (${rows[i - 1].done}/${rows[i - 1].total}) باش تفتحها`);
    }
  };
  const travel = (r) => {
    if (!r.unlocked) { pick(r); return; }
    setSelected(r.id); setTraveling(r.id);
    say(`راك مسافر إلى ${r.kingdom}…`);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setTraveling(''); setView(r.view); }, 750);
  };

  return (
    <section className="kingdoms-wrap" dir="rtl" lang="ar">
      <div className="kingdoms-head">
        <div>
          <h2><span className="cat-ico small-ico"><Icon name="map" size={20} /></span> خريطة الممالك</h2>
          <p className="muted">كل شخصية عندها مملكتها. ابدأ عند <b>الجدة شهيناز</b> (سهل)، واصعد مملكة بعد مملكة حتى <b>رونق الديكتاتورية الأسطورية</b>. ما تقدرش تنتقل للمملكة الموالية قبل ما تكمل مراحل الحالية كلها.</p>
        </div>
        <span className="pill gold">{doneKingdoms} / {rows.length} ممالك مكتملة</span>
      </div>

      <div className={`kingdoms-map ${compact ? 'compact' : ''}`} role="list" aria-label="خريطة الممالك">
        <svg className="kingdoms-path" viewBox="0 0 100 700" preserveAspectRatio="none" aria-hidden="true">
          <path d="M50 30 C 85 90, 15 140, 50 200 C 85 260, 15 310, 50 370 C 85 430, 15 480, 50 540 C 80 595, 25 640, 50 675"
            fill="none" stroke="var(--gold)" strokeWidth="2.5" strokeDasharray="7 7" strokeLinecap="round" opacity="0.75" />
        </svg>
        {rows.map((r, i) => (
          <div key={r.id} className={`kingdom-node side-${i % 2 ? 'l' : 'r'} ${r.unlocked ? 'open' : 'locked'} ${r.current ? 'current' : ''} ${r.complete ? 'complete' : ''} ${selected === r.id ? 'selected' : ''} ${shake === r.id ? 'shake' : ''}`}
            style={{ '--k': r.color, '--k2': r.color2, top: `${(i / (rows.length - 1)) * 88 + 2}%` }}>
            <button type="button" role="listitem" className="kingdom-castle" onClick={() => pick(r)}
              aria-label={`${r.kingdom} — ${r.difficulty}${r.unlocked ? '' : ' — مغلقة'}`}>
              <span className="kingdom-avatar"><KingdomAvatar id={r.id} size={compact ? 56 : 68} mood={r.complete ? 'celebrate' : 'happy'} /></span>
              <span className="kingdom-flag"><Icon name={r.complete ? 'check' : r.unlocked ? 'crown' : 'lock'} size={16} /></span>
              <span className="kingdom-num">{r.level}</span>
            </button>
            <button type="button" className="kingdom-label" onClick={() => pick(r)}>
              <b>{r.kingdom}</b>
              <small>{r.difficulty} · {r.done}/{r.total} مرحلة{r.complete ? ' · مكتملة' : r.unlocked ? '' : ' · مغلقة'}</small>
              <span className="kingdom-bar"><i style={{ width: r.pct + '%' }} /></span>
            </button>
          </div>
        ))}
        {traveling && <span className="kingdom-traveler" style={{ top: `${(rows.findIndex((r) => r.id === traveling) / (rows.length - 1)) * 88 + 4}%` }} aria-hidden="true"><Icon name="play" size={18} /></span>}
      </div>

      <div className="card kingdom-detail" style={{ '--k': sel.color, '--k2': sel.color2 }}>
        <div className="kingdom-detail-head">
          <div className="grandma-stage"><KingdomAvatar id={sel.id} size={84} mood={sel.complete ? 'celebrate' : 'happy'} /></div>
          <div>
            <h3>{sel.kingdom}</h3>
            <p className="muted">{sel.field}</p>
            <div className="row wrap">
              <span className="pill gold">المملكة {sel.level} / {rows.length}</span>
              <span className="pill">الصعوبة: {sel.difficulty}</span>
              <span className="pill">{sel.done} / {sel.total} مرحلة مكتملة ({sel.pct}%)</span>
              {sel.complete && <span className="pill gold"><Icon name="check" size={14} /> مملكة مكتملة</span>}
              {!sel.unlocked && <span className="pill danger"><Icon name="lock" size={14} /> مغلقة</span>}
            </div>
          </div>
        </div>
        <div className="progress kingdom-progress"><i style={{ width: sel.pct + '%' }} /></div>
        <p>{sel.rule}.</p>
        {sel.id === 'shahinaz' && <p className="muted">أحجيات الجدة شهيناز هي بداية الرحلة: ألغاز سهلة تصعد حتى تحدي الجدة النهائي، مع أحجية كل يوم.</p>}
        {sel.id === 'rawnaq' && <p className="muted">آخر مملكة وأصعبها: قانون رونق الحديدي، خطأ واحد يعيدك إلى نقطة الصفر.</p>}
        {!sel.unlocked && prev && <p className="bad">باش تفتح {sel.kingdom}، كمّل مراحل {prev.kingdom} كلها أولاً: {prev.done}/{prev.total}.</p>}
        <div className="row wrap">
          <button className="btn gold big" disabled={traveling === sel.id} onClick={() => travel(sel)}>
            {sel.unlocked ? (traveling === sel.id ? 'راك مسافر…' : `سافر إلى مملكة ${sel.name}`) : <><Icon name="lock" size={16} /> مغلقة — كمّل المملكة السابقة</>}
          </button>
          {prev && !prev.complete && <button className="btn" onClick={() => travel(prev)}>ارجع إلى {prev.kingdom}</button>}
        </div>
      </div>
    </section>
  );
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './shared.jsx';
import { KINGDOMS, INNER_THEMES, INNER_KEY, innerNodePos, innerBandOf } from './kingdoms.js';

// v4.0.0 خريطة داخلية لكل مملكة حسب طبيعة شخصيتها، وداخل المراحل بيوت:
// كل مرحلة بيت بسقف وباب ونافذة بلون المملكة (بيت بامبو لباندا، بيت
// دفتر لخولة، بيت شفاء ليقين...). الأفاتار يمشي بيتاً بيتاً ويدخل بيت
// المرحلة الحالية، وكل مرحلة فيها سؤال واحد.
export function KingdomInnerMap({ kingdomId, total, bands, currentLevel, levelState, onPlay, playDisabled = false, badgeBands = [] }) {
  const kingdom = KINGDOMS.find((k) => k.id === kingdomId) || KINGDOMS[0];
  const theme = INNER_THEMES[kingdomId] || INNER_THEMES.shahinaz;
  const idx = theme.bgIndex ?? KINGDOMS.findIndex((k) => k.id === kingdomId); // منطقة المملكة الأصلية في صورة الصعود
  const current = Math.max(1, Math.min(currentLevel || 1, total));
  const [bg, setBg] = useState('');
  const [avatarLevel, setAvatarLevel] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(INNER_KEY) || '{}')[kingdomId];
      return Number.isFinite(saved) && saved >= 1 && saved <= total ? saved : current;
    } catch { return current; }
  });
  const mapRef = useRef(null);
  useEffect(() => { let on = true; import('./ascent-image.js').then((m) => { if (on) setBg(m.default); }).catch(() => {}); return () => { on = false; }; }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      setAvatarLevel(current);
      try {
        const all = JSON.parse(localStorage.getItem(INNER_KEY) || '{}');
        all[kingdomId] = current;
        localStorage.setItem(INNER_KEY, JSON.stringify(all));
      } catch {}
    }, 500);
    return () => clearTimeout(t);
  }, [current, kingdomId]);
  const rows = Math.ceil(total / 5);
  const height = Math.max(560, rows * 96);
  const nodes = useMemo(() => Array.from({ length: total }, (_, i) => i + 1), [total]);
  const points = nodes.map((l) => { const p = innerNodePos(l, total); return `${p.left},${p.top}`; }).join(' ');
  const donePoints = nodes.filter((l) => l <= current).map((l) => { const p = innerNodePos(l, total); return `${p.left},${p.top}`; }).join(' ');
  const avatarPos = innerNodePos(avatarLevel, total);
  const scrollToMe = () => {
    const el = mapRef.current?.querySelector('.inner-node.current');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  useEffect(() => { const t = setTimeout(scrollToMe, 650); return () => clearTimeout(t); }, []);
  return (
    <section className="inner-map-wrap" dir="rtl" lang="ar" style={{ '--k': kingdom.color, '--k2': kingdom.color2 }}>
      <div className="row space wrap">
        <h3><span className="cat-ico small-ico"><Icon name="map" size={19} /></span> خريطة {theme.place} الداخلية</h3>
        <span className="pill gold">راك في المرحلة {current} / {total}</span>
        <button type="button" className="btn small" onClick={scrollToMe}><Icon name="target" size={15} /> موضعي في الخريطة</button>
      </div>
      <p className="muted small">{theme.scenery}. اصعد الطريق داخل {kingdom.kingdom}: كل مرحلة هي <b>{theme.house || 'بيت'}</b> فيه سؤال واحد، وكل مرحلة تربحها تمشي لبيت جديد نحو {theme.summit}. اضغط بيتاً مفتوحاً باش تدخل وتلعب.</p>
      <div ref={mapRef} className={`inner-map inner-theme-${theme.terrain || kingdomId}`} role="list" aria-label={`خريطة ${theme.place} الداخلية`}
        style={{ height, ...(bg ? { backgroundImage: `linear-gradient(180deg,rgba(8,16,40,.34),rgba(8,16,40,.08) 35%,rgba(8,16,40,.10) 70%,rgba(8,16,40,.38)),url(${bg})`, backgroundSize: '100% 700%', backgroundPosition: `center ${(1 - idx / 6) * 100}%` } : {}) }}>
        <span className="inner-summit"><Icon name="crown" size={15} /> {theme.summit}</span>
        <span className="inner-gate"><Icon name="flag" size={15} /> {theme.gate} — البداية</span>
        {theme.landmarks.map(([icon, label], i) => (
          <span key={label} className="inner-landmark" style={{ top: `${14 + i * 15}%`, [i % 2 ? 'insetInlineEnd' : 'insetInlineStart']: '8px' }}>
            <Icon name={icon} size={15} /> {label}
          </span>
        ))}
        <svg className="inner-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline points={points} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1.1" strokeDasharray="2.2 1.8" vectorEffect="non-scaling-stroke" />
          <polyline points={donePoints} fill="none" stroke="#d4af37" strokeWidth="1.6" strokeDasharray="2.2 1.8" vectorEffect="non-scaling-stroke" />
        </svg>
        {bands.map((bandName, band) => {
          const first = band * 10 + 1;
          if (first > total) return null;
          const p = innerNodePos(first, total);
          return (
            <span key={band} className="inner-band" style={{ top: `calc(${p.top}% - 44px)` }}>
              {first}–{Math.min(first + 9, total)} · {bandName}
              {badgeBands.includes('band-' + band) && <> · <Icon name="medal" size={13} /> وسام</>}
            </span>
          );
        })}
        {nodes.map((level) => {
          const p = innerNodePos(level, total);
          const st = levelState(level) || {};
          const locked = !!st.locked;
          const isCurrent = level === current && !st.done;
          return (
            <button key={level} type="button" role="listitem" disabled={locked || playDisabled}
              className={`inner-node inner-house ${st.done ? 'done' : ''} ${isCurrent ? 'current' : ''} ${locked ? 'locked' : ''}`}
              style={{ top: p.top + '%', left: p.left + '%' }}
              onClick={() => onPlay(level)}
              aria-label={`${theme.house || 'بيت'} المرحلة ${level} — ${bands[innerBandOf(level)] || ''}${locked ? ' مغلق' : st.done ? ' مكتمل' : isCurrent ? ' الحالي، ادخل البيت' : ''}`}>
              <svg className="house-svg" viewBox="0 0 64 58" aria-hidden="true">
                <path className="house-roof" d="M4 26 32 4l28 22-6 4L32 13 10 30z" />
                <rect className="house-chimney" x="46" y="8" width="7" height="13" rx="1.5" />
                <rect className="house-body" x="11" y="27" width="42" height="27" rx="3" />
                <rect className="house-window" x="16" y="33" width="10" height="10" rx="2" />
                <rect className="house-window" x="38" y="33" width="10" height="10" rx="2" />
                <path className="house-window-bar" d="M21 33v10M16 38h10M43 33v10M38 38h10" />
                <path className="house-door" d="M27 54V40a5 5 0 0 1 10 0v14z" />
                <circle className="house-knob" cx="34.5" cy="47" r="1.5" />
              </svg>
              <span className="house-num">{locked ? <Icon name="lock" size={15} /> : st.done ? <Icon name="check" size={15} /> : level}</span>
              <small>{locked ? 'مغلق' : isCurrent ? 'ادخل البيت' : st.sub || ''}</small>
              {st.stars > 0 && <small className="inner-stars">{Array.from({ length: st.stars }, (_, n) => <Icon key={n} name="star" size={10} />)}</small>}
            </button>
          );
        })}
        <span className={`inner-avatar ${avatarLevel !== current ? 'walking' : 'entering-house'}`}
          style={{ top: avatarPos.top + '%', left: avatarPos.left + '%' }}
          aria-label={`راك داخل ${theme.house || 'بيت'} المرحلة ${current}`}>
          <Icon name="home" size={17} /><small>أنت في البيت</small>
        </span>
      </div>
    </section>
  );
}

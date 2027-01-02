import React, { useEffect, useRef } from 'react';
import { rng, shuffle } from './data/rand.js';
// Shared UI/helpers (v1.4.2): kept tiny so lazy screens can reuse them
// without pulling every screen into the initial bundle.
export const BADGES = [
  { id: 'first-stage', icon: 'flag', ar: 'أول مرحلة', fr: 'Premier niveau', en: 'First stage', test: (u) => Object.keys(u.completedStages).length >= 1 },
  { id: 'stages-10', icon: 'medal', ar: '10 مراحل', fr: '10 niveaux', en: '10 stages', test: (u) => Object.keys(u.completedStages).length >= 10 },
  { id: 'stages-25', icon: 'medal', ar: '25 مرحلة', fr: '25 niveaux', en: '25 stages', test: (u) => Object.keys(u.completedStages).length >= 25 },
  { id: 'stages-50', icon: 'trophy', ar: '50 مرحلة', fr: '50 niveaux', en: '50 stages', test: (u) => Object.keys(u.completedStages).length >= 50 },
  { id: 'stages-75', icon: 'trophy', ar: '75 مرحلة', fr: '75 niveaux', en: '75 stages', test: (u) => Object.keys(u.completedStages).length >= 75 },
  { id: 'perfect', icon: 'star', ar: 'مرحلة كاملة دون خطأ', fr: 'Niveau parfait', en: 'Perfect stage', test: (u) => Object.values(u.completedStages).some((s) => (s.total ? s.best === s.total : s.best === 20)) },
  { id: 'points-1000', icon: 'chart', ar: '1000 نقطة', fr: '1000 points', en: '1000 points', test: (u) => u.points >= 1000 },
  { id: 'points-5000', icon: 'chart', ar: '5000 نقطة', fr: '5000 points', en: '5000 points', test: (u) => u.points >= 5000 },
  { id: 'answered-500', icon: 'bulb', ar: '500 سؤال مجاب', fr: '500 réponses', en: '500 answered', test: (u) => u.answered >= 500 },
  { id: 'answered-2000', icon: 'bulb', ar: '2000 سؤال مجاب', fr: '2000 réponses', en: '2000 answered', test: (u) => u.answered >= 2000 },
  { id: 'streak-3', icon: 'flame', ar: 'سلسلة 3 أيام', fr: 'Série de 3 jours', en: '3-day streak', test: (u) => (u.bestStreak || 0) >= 3 },
  { id: 'streak-7', icon: 'flame', ar: 'سلسلة 7 أيام', fr: 'Série de 7 jours', en: '7-day streak', test: (u) => (u.bestStreak || 0) >= 7 },
  { id: 'streak-14', icon: 'flame', ar: 'سلسلة 14 يوماً', fr: 'Série de 14 jours', en: '14-day streak', test: (u) => (u.bestStreak || 0) >= 14 },
  { id: 'streak-30', icon: 'flame', ar: 'سلسلة 30 يوماً', fr: 'Série de 30 jours', en: '30-day streak', test: (u) => (u.bestStreak || 0) >= 30 },
  { id: 'master', icon: 'crown', ar: 'VISION ELITE MASTER', fr: 'VISION ELITE MASTER', en: 'VISION ELITE MASTER', test: (u) => u.master },
];
const ICONS = {
  moon: 'M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z', flask: 'M10 3h4M11 3v6l-5.5 9A2 2 0 0 0 7.2 21h9.6a2 2 0 0 0 1.7-3L13 9V3M8 15h8',
  scroll: 'M6 4h13v13a3 3 0 0 1-3 3H6zM6 4a2 2 0 1 0 0 4h13', globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z',
  chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 1 4 10.5c-.7.6-1 1.5-1 2.5H9c0-1-.3-1.9-1-2.5A6 6 0 0 1 12 3z',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 5H4a3 3 0 0 0 3 5M17 5h3a3 3 0 0 1-3 5', chip: 'M7 7h10v10H7zM10 2v3M14 2v3M10 19v3M14 19v3M2 10h3M2 14h3M19 10h3M19 14h3',
  scale: 'M12 3v18M6 21h12M12 6H5m7 0h7M5 6l-2.5 6a3.5 3.5 0 0 0 5 0L5 6zM19 6l-2.5 6a3.5 3.5 0 0 0 5 0L19 6z',
  palette: 'M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3.5 3H15a2.5 2.5 0 0 0-2 4c.4.6 0 2-1 2z', flag: 'M5 21V4h12l-2.5 4L17 12H5',
  medal: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14 7 21l5-2.5L17 21l-1.5-7', star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7 6.6 19.6l1.1-6L3.2 9.4l6.1-.8z',
  crown: 'M3 18h18M4 18 3 7l6 5 3-7 3 7 6-5-1 11z', home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
  play: 'M7 4l13 8-13 8z', book: 'M5 4h13v16H5zM5 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2', user: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM4 21c1.5-4 5-5.5 8-5.5s6.5 1.5 8 5.5',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1',
  bell: 'M18 16H6c1.5-2 2-4 2-7a4 4 0 0 1 8 0c0 3 .5 5 2 7zM10 20a2 2 0 0 0 4 0', search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8',
  heart: 'M12 20.5C6 16.5 3 13.3 3 9.6A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 9 3.6c0 3.7-3 6.9-9 10.9z', check: 'M4 12.5 9.5 18 20 6.5', x: 'M6 6l12 12M18 6 6 18',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z',
  brain: 'M9 4a3 3 0 0 0-3 3 3.5 3.5 0 0 0-1 6.8V17a3 3 0 0 0 3 3h1V4zM15 4a3 3 0 0 1 3 3 3.5 3.5 0 0 1 1 6.8V17a3 3 0 0 1-3 3h-1V4zM9 9h6M9 14h6',
  database: 'M12 3c4.4 0 8 1.1 8 2.5S16.4 8 12 8 4 6.9 4 5.5 7.6 3 12 3zM4 5.5V12c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5V5.5M4 12v6.5c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5V12',
  shield: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4',
  rocket: 'M12 2c3 2 5 6 5 10l-5 5-5-5c0-4 2-8 5-10zM12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7 12l-3 1 2 4M17 12l3 1-2 4M12 17v5',
  pulse: 'M3 12h4l2.5-6 4 12 2.5-6H21',
  leaf: 'M5 19C5 10 12 4 20 4c0 8-5 15-14 15M5 19c3-6 7-10 11-12',
  languages: 'M4 6h9M8.5 4v2c0 4-2.5 7.5-5.5 9.5M6 9c1.5 3 4.5 5.5 8 6.5M13 20l4.5-9L22 20M14.8 16.5h5.4',
  calendar: 'M5 5h14v15H5zM5 10h14M8 3v4M16 3v4',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4',
  download: 'M12 3v12M6 10l6 6 6-6M4 21h16',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  flame: 'M12 3c1 3-2 4.5-2 7a2 2 0 0 0 4 0c0-1-.5-2-1-3 2.5 1.5 4 4 4 7a5 5 0 0 1-10 0c0-4 3-6 5-11z',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5',
  refresh: 'M20 12a8 8 0 1 1-2.3-5.6M20 3v5h-5',
  share: 'M12 15V3M7 8l5-5 5 5M5 13v8h14v-8',
  skip: 'M5 5l8 7-8 7zM14 5l8 7-8 7z',
  half: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 3v18',
  vibrate: 'M8 3h8v18H8zM3 8c-1 2.7-1 5.3 0 8M21 8c1 2.7 1 5.3 0 8', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2', users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c1-3.5 4-5 7-5s6 1.5 7 5M17 11a4 4 0 0 0-2-7.5M22 21c-.7-2.8-2.3-4.3-4.5-4.8',
  beads: 'M12 3a9 9 0 1 0 9 9M12 3v3M19.5 6.5l-2 2M21 12h-3M5.5 6.5l2 2M3 12h3M7 19.5l2-2M17 19.5l-2-2M12 21v-3M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  crescent: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5zM18 3l.7 1.8L20.5 5.5l-1.8.7L18 8l-.7-1.8L15.5 5.5l1.8-.7z',
  plus: 'M12 5v14M5 12h14',
  chat: 'M4 5h16v11H9l-5 4zM8 9h8M8 12.5h5',
  send: 'M3 11.5 21 3l-6.5 18-3-7.5zM21 3 11.5 13.5',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z',
  pencil: 'M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14.5 6.5l3 3',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
};
// Unified icon system v1.4: one 24px grid, 1.8 stroke, round caps/joins everywhere.
export const Icon = ({ name, size = 22 }) => (<svg className="ve-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={ICONS[name] || ICONS.star} /></svg>);
// Unified VISION ELITE identity v1.4 — ONE mark everywhere (splash, header,
// home hero, PWA icons via scripts/make-icons.py, Android launcher/adaptive
// icon, share card, certificate, favicon): navy rounded square, gold ring,
// white V opening into a gold eye (vision) crowned by a gold star (elite).
export const Logo = ({ size = 44 }) => (
  <svg className="ve-logo" width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="VISION ELITE">
    <defs><linearGradient id="ve-navy" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#10295c" /><stop offset="1" stopColor="#0a1f44" /></linearGradient></defs>
    <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#ve-navy)" />
    <rect x="2" y="2" width="60" height="60" rx="15" fill="none" stroke="#d4af37" strokeWidth="2" />
    <path d="M17 13l15 13L47 13" fill="none" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 41c7-8.5 15-12.5 24-12.5S49 32.5 56 41c-7 8.5-15 12.5-24 12.5S15 49.5 8 41z" fill="none" stroke="#d4af37" strokeWidth="3.5" strokeLinejoin="round" />
    <circle cx="32" cy="41" r="7" fill="none" stroke="#d4af37" strokeWidth="3" /><circle cx="32" cy="41" r="3" fill="#d4af37" />
    <path d="M50 7l1.2 3 3 1.2-3 1.2L50 15.4l-1.2-3-3-1.2 3-1.2z" fill="#d4af37" />
  </svg>);
// Same mark drawn on canvas (share-result card + certificate).
export function drawLogoMark(x, cx, cy, size) {
  const u = size / 64; x.save(); x.translate(cx - size / 2, cy - size / 2); x.scale(u, u);
  x.fillStyle = '#0a1f44'; x.beginPath(); x.roundRect(2, 2, 60, 60, 15); x.fill();
  x.strokeStyle = '#d4af37'; x.lineWidth = 2; x.stroke();
  x.strokeStyle = '#fff'; x.lineWidth = 4.5; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(17, 13); x.lineTo(32, 26); x.lineTo(47, 13); x.stroke();
  x.strokeStyle = '#d4af37'; x.lineWidth = 3.5;
  x.beginPath(); x.moveTo(8, 41); x.bezierCurveTo(15, 32.5, 23, 28.5, 32, 28.5); x.bezierCurveTo(41, 28.5, 49, 32.5, 56, 41);
  x.bezierCurveTo(49, 49.5, 41, 53.5, 32, 53.5); x.bezierCurveTo(23, 53.5, 15, 49.5, 8, 41); x.stroke();
  x.lineWidth = 3; x.beginPath(); x.arc(32, 41, 7, 0, Math.PI * 2); x.stroke();
  x.fillStyle = '#d4af37'; x.beginPath(); x.arc(32, 41, 3, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.moveTo(50, 7); x.lineTo(51.2, 10); x.lineTo(54.2, 11.2); x.lineTo(51.2, 12.4); x.lineTo(50, 15.4);
  x.lineTo(48.8, 12.4); x.lineTo(45.8, 11.2); x.lineTo(48.8, 10); x.closePath(); x.fill();
  x.restore();
}
let _audioCtx = null; // v1.5.0: was undeclared (strict-mode ReferenceError, sound never played)
export function beep(ok, enabled) { if (!enabled) return; try {
  _audioCtx = _audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  if (_audioCtx.state === 'suspended') _audioCtx.resume();
  const notes = ok ? [880, 1318] : [220, 165];
  notes.forEach((f, i) => { const o = _audioCtx.createOscillator(); const g = _audioCtx.createGain();
    o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0.08, _audioCtx.currentTime + i * 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, _audioCtx.currentTime + i * 0.12 + 0.22);
    o.connect(g); g.connect(_audioCtx.destination); o.start(_audioCtx.currentTime + i * 0.12); o.stop(_audioCtx.currentTime + i * 0.12 + 0.24); });
} catch {} }
export const buzz = (pattern, enabled) => { if (enabled && navigator.vibrate) { try { navigator.vibrate(pattern); } catch {} } };
export function AvatarView({ user, size = 40 }) {
  if (user.avatar) return <img src={user.avatar} alt="" className="avatar" style={{ width: size, height: size }} />;
  const st = user.settings || {};
  return (<span className="avatar-icon" style={{ width: size, height: size, background: st.avatarColor || '#d4af37' }} aria-label="avatar">
    <Icon name={st.avatarIcon || 'crown'} size={Math.round(size * 0.58)} /></span>);
}
export function Confetti() {
  const ref = useRef(null);
  useEffect(() => { const c = ref.current; if (!c) return; const x = c.getContext('2d');
    c.width = innerWidth; c.height = innerHeight;
    const colors = ['#d4af37', '#2ecc71', '#4fc3f7', '#ec407a', '#b388ff', '#ffffff'];
    const parts = Array.from({ length: 140 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.4,
      w: 6 + Math.random() * 7, h: 8 + Math.random() * 8, vy: 2.4 + Math.random() * 3.4, vx: -1.6 + Math.random() * 3.2,
      rot: Math.random() * Math.PI, vr: -0.12 + Math.random() * 0.24, color: colors[(Math.random() * colors.length) | 0] }));
    let raf; const t0 = performance.now();
    const tick = (t) => { x.clearRect(0, 0, c.width, c.height);
      for (const p of parts) { p.y += p.vy; p.x += p.vx; p.rot += p.vr;
        x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.fillStyle = p.color; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); }
      if (t - t0 < 3200) raf = requestAnimationFrame(tick); else x.clearRect(0, 0, c.width, c.height); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, []);
  return <canvas ref={ref} className="confetti" aria-hidden="true" />;
}
export const seedFromStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export function pickQuestions(bank, { count, lang, category, diffRange, seed }) {
  const rand = rng(seed || Math.floor(Math.random() * 1e9));
  let pool = bank.filter((q) => (q.lang || 'ar') === lang);
  if (category) pool = pool.filter((q) => q.category === category);
  if (diffRange) pool = pool.filter((q) => q.difficulty >= diffRange[0] && q.difficulty <= diffRange[1]);
  if (pool.length < count) { // widen difficulty, then language
    let wide = bank.filter((q) => (q.lang || 'ar') === lang && (!category || q.category === category));
    if (wide.length < count) wide = bank.filter((q) => !category || q.category === category);
    pool = wide;
  }
  if (!category) { // mix categories round-robin
    const byCat = {}; shuffle(pool, rand).forEach((q) => { (byCat[q.category] = byCat[q.category] || []).push(q); });
    const cats = shuffle(Object.keys(byCat), rand); const out = []; let i = 0;
    while (out.length < Math.min(count, pool.length)) { let added = false;
      for (const c of cats) { if (byCat[c][i]) { out.push(byCat[c][i]); added = true; if (out.length >= count) break; } }
      if (!added) break; i++; }
    return out;
  }
  return shuffle(pool, rand).slice(0, count);
}
export const fmtDate = (ts) => new Date(ts).toLocaleDateString('ar-DZ');
export const EMPTY_BANK = [];
// Light Arabic loading state for screens that need the question bank while
// its lazy chunk downloads (v1.4.1 fast entry). Home/splash render at once.
export function BankLoading({ error, onRetry }) {
  return (<div className="page"><section className="card" style={{ textAlign: 'center', padding: 36 }}>
    <div className="bank-spinner" aria-hidden="true" />
    <h3 dir="rtl" lang="ar">{error ? 'تعذّر تحميل بنك الأسئلة' : 'جاري تحميل بنك الأسئلة…'}</h3>
    <p className="muted" dir="rtl" lang="ar">{error
      ? 'تحقق من الاتصال بالإنترنت ثم حاول مجدداً. تقدّمك محفوظ.'
      : 'لحظات فقط، تُجهَّز الأسئلة الآن. بقية التطبيق يعمل عادياً.'}</p>
    {error && <button className="btn gold" onClick={onRetry}>حاول مجدداً</button>}
  </section></div>);
}
export const starsOf = (c) => { if (!c) return 0; const r = c.best / (c.total || 20); return r >= 1 ? 3 : r >= 0.9 ? 2 : r >= 0.8 ? 1 : 0; };

// الجدة شهيناز — cartoon grandmother character (v1.6), custom SVG, no emoji.
// Algerian touches: cream haik-style headscarf with gold trim, gold earrings
// and necklace, navy traditional dress with gold embroidery, round glasses.
// mood: idle | happy | celebrate | encourage | think
export function GrandmaAvatar({ size = 96, mood = 'idle' }) {
  const mouth = mood === 'happy' || mood === 'celebrate'
    ? 'M48 78q12 12 24 0q-3 10-12 10t-12-10z' // open smile
    : mood === 'encourage' ? 'M50 80q10 6 20 0' // gentle smile
    : mood === 'think' ? 'M52 82q8-4 16 0' // pondering
    : 'M49 79q11 8 22 0';
  const browY = mood === 'think' ? 50 : 52;
  return (
    <svg className={`grandma-svg mood-${mood}`} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="الجدة شهيناز">
      <rect x="2" y="2" width="116" height="116" rx="10" fill="#10295c" />
      <rect x="2" y="2" width="116" height="116" rx="10" fill="none" stroke="#d4af37" strokeWidth="2.5" />
      <rect x="9" y="9" width="102" height="102" rx="8" fill="#16336e" />
      {/* dress */}
      <path d="M22 118c4-20 18-30 38-30s34 10 38 30z" fill="#0a1f44" />
      <path d="M22 118c4-20 18-30 38-30s34 10 38 30" fill="none" stroke="#d4af37" strokeWidth="2.5" />
      <path d="M44 92l16 14 16-14" fill="none" stroke="#d4af37" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="60" cy="108" r="3.2" fill="#d4af37" />
      {/* necklace */}
      <path d="M46 90q14 12 28 0" fill="none" stroke="#d4af37" strokeWidth="2" strokeDasharray="0.1 5" strokeLinecap="round" />
      {/* face */}
      <ellipse cx="60" cy="62" rx="27" ry="30" fill="#f2c79b" />
      {/* ears + gold earrings */}
      <circle cx="33" cy="66" r="5" fill="#f2c79b" /><circle cx="87" cy="66" r="5" fill="#f2c79b" />
      <circle cx="33" cy="74" r="3" fill="#d4af37" /><circle cx="87" cy="74" r="3" fill="#d4af37" />
      {/* haik headscarf */}
      <path d="M30 62c-2-26 12-40 30-40s32 14 30 40c-6-16-16-24-30-24S36 46 30 62z" fill="#f7efdc" />
      <path d="M30 62c6-16 16-24 30-24s24 8 30 24" fill="none" stroke="#d4af37" strokeWidth="2.5" />
      <path d="M28 60c-3 14 0 26 6 34l8-6c-5-8-7-18-6-28zM92 60c3 14 0 26-6 34l-8-6c5-8 7-18 6-28z" fill="#f7efdc" />
      <circle cx="60" cy="24" r="6" fill="#f7efdc" stroke="#d4af37" strokeWidth="2" />
      <path d="M84 30l1.4 3.4L89 34.8l-3.6 1.4L84 39.6l-1.4-3.4L79 34.8l3.6-1.4z" fill="#d4af37" />
      {/* brows */}
      <path d={`M42 ${browY}q6-4 12-1M66 ${browY - 1}q6-3 12 1`} fill="none" stroke="#7a5a3a" strokeWidth="2.4" strokeLinecap="round" />
      {/* eyes */}
      {mood === 'celebrate' ? (<>
        <path d="M43 62q5-6 10 0M67 62q5-6 10 0" fill="none" stroke="#3a2a1a" strokeWidth="2.6" strokeLinecap="round" />
      </>) : (<>
        <circle cx="48" cy="61" r="3.4" fill="#3a2a1a" /><circle cx="72" cy="61" r="3.4" fill="#3a2a1a" />
        <circle cx="49.2" cy="59.8" r="1.1" fill="#fff" /><circle cx="73.2" cy="59.8" r="1.1" fill="#fff" />
      </>)}
      {/* traditional round glasses */}
      <circle cx="48" cy="61" r="10.5" fill="rgba(255,255,255,.14)" stroke="#b8912a" strokeWidth="2.4" />
      <circle cx="72" cy="61" r="10.5" fill="rgba(255,255,255,.14)" stroke="#b8912a" strokeWidth="2.4" />
      <path d="M58.5 59q1.5-2 3 0M37.5 58l-5-3M82.5 58l5-3" fill="none" stroke="#b8912a" strokeWidth="2.4" strokeLinecap="round" />
      {/* nose, cheeks, mouth, chin mole */}
      <path d="M60 64q3 6 0 9" fill="none" stroke="#d89a63" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="42" cy="74" rx="5.5" ry="3.4" fill="#f0a08a" opacity=".65" />
      <ellipse cx="78" cy="74" rx="5.5" ry="3.4" fill="#f0a08a" opacity=".65" />
      <path d={mouth} fill={mood === 'happy' || mood === 'celebrate' ? '#a04a3a' : 'none'} stroke="#a04a3a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="70" cy="86" r="1.6" fill="#7a5a3a" />
      {/* raised hand when celebrating */}
      {mood === 'celebrate' && (<>
        <path d="M92 96q10-8 12-20" fill="none" stroke="#0a1f44" strokeWidth="9" strokeLinecap="round" />
        <circle cx="105" cy="72" r="6" fill="#f2c79b" />
      </>)}
      {mood === 'think' && <circle cx="86" cy="88" r="6.5" fill="#f2c79b" stroke="#d89a63" strokeWidth="1.5" />}
    </svg>);
}

// رونق — stern queen of «مملكة رونق الديكتاتورية» (v1.7), custom SVG, no
// emoji. Long black hair, gold crown with red jewel, dark royal gown with
// gold trim and red accents. mood: stern | angry | pleased
export function RawnaqAvatar({ size = 96, mood = 'stern' }) {
  const angry = mood === 'angry'; const pleased = mood === 'pleased';
  const brow = angry ? 'M40 47l14 6M80 47l-14 6' : pleased ? 'M41 50q6-4 12-1M67 49q6-3 12 1' : 'M41 49l13 3M79 49l-13 3';
  const mouth = angry ? 'M51 84q9-7 18 0q-2 8-9 8t-9-8z' : pleased ? 'M50 80q10 9 20 0' : 'M52 82h16';
  return (
    <svg className={`rawnaq-svg mood-${mood}`} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="رونق">
      <rect x="2" y="2" width="116" height="116" rx="10" fill={angry ? '#3d0a12' : '#160a24'} />
      <rect x="2" y="2" width="116" height="116" rx="10" fill="none" stroke={angry ? '#c0392b' : '#d4af37'} strokeWidth="2.5" />
      <rect x="9" y="9" width="102" height="102" rx="8" fill={angry ? '#57101c' : '#241040'} />
      {/* long black hair behind shoulders */}
      <path d="M28 118c-4-34-2-66 10-84 6-8 14-12 22-12s16 4 22 12c12 18 14 50 10 84z" fill="#0b0b12" />
      <path d="M34 112c-2-28 0-54 8-70M86 112c2-28 0-54-8-70" fill="none" stroke="#2c2c3d" strokeWidth="3" strokeLinecap="round" />
      {/* royal gown */}
      <path d="M26 118c5-18 17-27 34-27s29 9 34 27z" fill="#1a0b2e" />
      <path d="M26 118c5-18 17-27 34-27s29 9 34 27" fill="none" stroke="#d4af37" strokeWidth="2.5" />
      <path d="M46 93l14 13 14-13" fill="none" stroke="#c0392b" strokeWidth="3" strokeLinejoin="round" />
      <path d="M60 106l-5 8h10z" fill="#c0392b" stroke="#d4af37" strokeWidth="1.6" strokeLinejoin="round" />
      {/* neck + face */}
      <rect x="53" y="82" width="14" height="14" rx="5" fill="#eebd93" />
      <ellipse cx="60" cy="60" rx="24" ry="28" fill="#f6cfa6" />
      {/* hair over forehead, center parting */}
      <path d="M36 58c-1-22 10-34 24-34s25 12 24 34c-4-14-10-22-16-25 2 5 2 9 0 13-2-7-5-11-8-13-3 2-6 6-8 13-2-4-2-8 0-13-6 3-12 11-16 25z" fill="#0b0b12" />
      <path d="M36 56c-3 18-1 36 4 50l7-3c-4-14-5-30-3-45zM84 56c3 18 1 36-4 50l-7-3c4-14 5-30 3-45z" fill="#0b0b12" />
      {/* crown */}
      <path d="M40 30l4-14 9 9 7-15 7 15 9-9 4 14c-13 4-27 4-40 0z" fill="#d4af37" stroke="#a87f1f" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="60" cy="24" r="3.6" fill="#c0392b" stroke="#7d1a10" strokeWidth="1.2" />
      <circle cx="47" cy="27" r="2.2" fill="#8e44ad" /><circle cx="73" cy="27" r="2.2" fill="#8e44ad" />
      {/* gold earrings */}
      <circle cx="37" cy="72" r="2.6" fill="#d4af37" /><circle cx="83" cy="72" r="2.6" fill="#d4af37" />
      {/* brows / eyes */}
      <path d={brow} fill="none" stroke="#14141f" strokeWidth="3" strokeLinecap="round" />
      {pleased ? (<>
        <path d="M43 62q5-6 10 0M67 62q5-6 10 0" fill="none" stroke="#1c1c28" strokeWidth="2.8" strokeLinecap="round" />
      </>) : (<>
        <ellipse cx="48" cy="61" rx="4.6" ry="3.6" fill="#fff" /><ellipse cx="72" cy="61" rx="4.6" ry="3.6" fill="#fff" />
        <circle cx="48" cy="61" r="2.4" fill={angry ? '#a51f14' : '#2a1a3a'} /><circle cx="72" cy="61" r="2.4" fill={angry ? '#a51f14' : '#2a1a3a'} />
        <path d="M42 57l-3-3M78 57l3-3" stroke="#14141f" strokeWidth="2.4" strokeLinecap="round" />
      </>)}
      {/* nose, blush, lips */}
      <path d="M60 63q2.5 6 0 9" fill="none" stroke="#dd9c66" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="43" cy="73" rx="5" ry="3" fill="#e88a7a" opacity={angry ? '.85' : '.5'} />
      <ellipse cx="77" cy="73" rx="5" ry="3" fill="#e88a7a" opacity={angry ? '.85' : '.5'} />
      <path d={mouth} fill={angry ? '#7d1a10' : 'none'} stroke="#a51f2e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {angry && <path d="M26 34l-6-8M94 34l6-8M60 8V2" stroke="#c0392b" strokeWidth="3" strokeLinecap="round" />}
      {pleased && <path d="M24 30l1.4 3.6L29 35l-3.6 1.4L24 40l-1.4-3.6L19 35l3.6-1.4zM96 30l1.4 3.6L101 35l-3.6 1.4L96 40l-1.4-3.6L91 35l3.6-1.4z" fill="#d4af37" />}
    </svg>);
}

// ---- شخصيات v1.8: بنفسج / صالح / إلياس / عمر — custom SVG, no emoji ----
// mood: idle | happy | celebrate | encourage | think
function CharFace({ mood, skin = '#f2c79b', browColor = '#4a3220', lip = '#a04a3a' }) {
  const mouth = mood === 'happy' || mood === 'celebrate' ? 'M48 79q12 11 24 0q-3 9-12 9t-12-9z'
    : mood === 'encourage' ? 'M50 81q10 6 20 0' : mood === 'think' ? 'M52 83q8-4 16 0' : 'M49 80q11 8 22 0';
  const browY = mood === 'think' ? 51 : 53;
  return (<>
    <path d={`M42 ${browY}q6-4 12-1M66 ${browY - 1}q6-3 12 1`} fill="none" stroke={browColor} strokeWidth="2.6" strokeLinecap="round" />
    {mood === 'celebrate' ? (<path d="M43 63q5-6 10 0M67 63q5-6 10 0" fill="none" stroke="#2c1c10" strokeWidth="2.8" strokeLinecap="round" />)
      : (<><circle cx="48" cy="62" r="3.4" fill="#2c1c10" /><circle cx="72" cy="62" r="3.4" fill="#2c1c10" />
        <circle cx="49.2" cy="60.8" r="1.1" fill="#fff" /><circle cx="73.2" cy="60.8" r="1.1" fill="#fff" /></>)}
    <path d="M60 65q3 6 0 9" fill="none" stroke="#d89a63" strokeWidth="2.2" strokeLinecap="round" />
    <ellipse cx="42" cy="75" rx="5.5" ry="3.4" fill="#f0a08a" opacity=".6" />
    <ellipse cx="78" cy="75" rx="5.5" ry="3.4" fill="#f0a08a" opacity=".6" />
    <path d={mouth} fill={mood === 'happy' || mood === 'celebrate' ? lip : 'none'} stroke={lip} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </>);
}
const CharShell = ({ size, mood, label, bg, ring, children }) => (
  <svg className={`char-svg mood-${mood}`} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={label}>
    <rect x="2" y="2" width="116" height="116" rx="10" fill={bg} />
    <rect x="2" y="2" width="116" height="116" rx="10" fill="none" stroke={ring} strokeWidth="2.5" />
    {children}
  </svg>);

// بنفسج — girl who loves heritage: violet dress, flower in hair, arch motif.
export function BanafsajAvatar({ size = 96, mood = 'idle' }) {
  return (<CharShell size={size} mood={mood} label="بنفسج" bg="#2c1450" ring="#b388ff">
    <path d="M18 118V52a42 42 0 0 1 84 0v66" fill="none" stroke="#8e44ad" strokeWidth="3" opacity=".55" />
    <path d="M26 118c-3-30 0-58 10-74 6-9 14-13 24-13s18 4 24 13c10 16 13 44 10 74z" fill="#2a1a12" />
    <path d="M24 118c5-18 18-27 36-27s31 9 36 27z" fill="#6c3483" />
    <path d="M24 118c5-18 18-27 36-27s31 9 36 27" fill="none" stroke="#d4af37" strokeWidth="2.4" />
    <path d="M46 93l14 12 14-12" fill="none" stroke="#d4af37" strokeWidth="2.4" strokeLinejoin="round" />
    <circle cx="60" cy="107" r="3" fill="#d4af37" />
    <ellipse cx="60" cy="62" rx="25" ry="29" fill="#f6cfa6" />
    <path d="M35 60c-1-22 11-34 25-34s26 12 25 34c-5-15-13-23-25-23S40 45 35 60z" fill="#2a1a12" />
    <path d="M35 58c-3 17-1 34 4 48l7-3c-4-14-5-29-3-43zM85 58c3 17 1 34-4 48l-7-3c4-14 5-29 3-43z" fill="#2a1a12" />
    {/* violet flower in hair */}
    <g transform="translate(84 34)">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-6" rx="4" ry="6.5" fill="#a569bd" transform={`rotate(${a})`} />)}<circle r="3.4" fill="#f9e79f" /></g>
    <circle cx="36" cy="74" r="2.8" fill="#d4af37" /><circle cx="84" cy="74" r="2.8" fill="#d4af37" />
    <CharFace mood={mood} lip="#9b3b6e" />
    {mood === 'celebrate' && <path d="M20 30l1.4 3.6L25 35l-3.6 1.4L20 40l-1.4-3.6L15 35l3.6-1.4z" fill="#d4af37" />}
  </CharShell>);
}
// صالح — tech young man: teal hoodie, headphones, glasses, circuit nodes.
export function SalehAvatar({ size = 96, mood = 'idle' }) {
  return (<CharShell size={size} mood={mood} label="صالح" bg="#06333a" ring="#2ec4b6">
    <path d="M16 34h16v14M104 34H88v14M16 88h14M104 88H90" fill="none" stroke="#0e9594" strokeWidth="2.4" opacity=".7" />
    <circle cx="16" cy="34" r="3" fill="#2ec4b6" /><circle cx="104" cy="34" r="3" fill="#2ec4b6" />
    <circle cx="16" cy="88" r="3" fill="#2ec4b6" /><circle cx="104" cy="88" r="3" fill="#2ec4b6" />
    <path d="M24 118c5-19 18-28 36-28s31 9 36 28z" fill="#0a6e6d" />
    <path d="M44 92q16 10 32 0l-4 12q-12 6-24 0z" fill="#084f4e" />
    <path d="M52 104v10M68 104v10" stroke="#d4af37" strokeWidth="2.6" strokeLinecap="round" />
    <ellipse cx="60" cy="61" rx="25" ry="29" fill="#eebd93" />
    <path d="M35 58c-1-20 11-31 25-31s26 11 25 31c-3-13-9-20-16-22 1 4 0 7-2 10-3-6-8-9-14-8-8 1-15 8-18 20z" fill="#1c1410" />
    {/* headphones */}
    <path d="M33 62a27 27 0 0 1 54 0" fill="none" stroke="#123" strokeWidth="5" strokeLinecap="round" />
    <rect x="27" y="58" width="11" height="20" rx="5" fill="#0e9594" stroke="#d4af37" strokeWidth="1.6" />
    <rect x="82" y="58" width="11" height="20" rx="5" fill="#0e9594" stroke="#d4af37" strokeWidth="1.6" />
    <CharFace mood={mood} />
    {/* glasses */}
    <rect x="38" y="53" width="19" height="15" rx="4" fill="rgba(255,255,255,.12)" stroke="#2ec4b6" strokeWidth="2.2" />
    <rect x="63" y="53" width="19" height="15" rx="4" fill="rgba(255,255,255,.12)" stroke="#2ec4b6" strokeWidth="2.2" />
    <path d="M57 59h6" stroke="#2ec4b6" strokeWidth="2.2" strokeLinecap="round" />
    {mood === 'think' && <circle cx="88" cy="90" r="6.5" fill="#eebd93" stroke="#d89a63" strokeWidth="1.5" />}
  </CharShell>);
}
// إلياس — sporty: green jersey with white stripe, football.
export function IlyasAvatar({ size = 96, mood = 'idle' }) {
  return (<CharShell size={size} mood={mood} label="إلياس" bg="#0b3d24" ring="#2ecc71">
    <path d="M14 96q46-16 92 0" fill="none" stroke="#1e9e57" strokeWidth="3" opacity=".6" />
    <path d="M22 118c5-19 19-28 38-28s33 9 38 28z" fill="#128a43" />
    <path d="M52 90h16l3 28H49z" fill="#ffffff" />
    <path d="M44 92l16 12 16-12" fill="none" stroke="#d4af37" strokeWidth="2.6" strokeLinejoin="round" />
    <path d="M22 106q10-4 18-2M98 106q-10-4-18-2" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="60" cy="61" rx="25" ry="29" fill="#e8b285" />
    <path d="M35 57c0-19 11-30 25-30s25 11 25 30c-4-12-11-18-20-19-9-1-17 4-22 11-3 4-6 7-8 8z" fill="#14100c" />
    <path d="M38 44q22-12 44 0" fill="none" stroke="#128a43" strokeWidth="5" strokeLinecap="round" />
    <CharFace mood={mood} browColor="#241708" />
    {/* football */}
    <g transform="translate(94 96)"><circle r="15" fill="#fff" stroke="#0f5c33" strokeWidth="2" />
      <path d="M0-6l6 4-2 7h-8l-2-7z" fill="#14301f" />
      <path d="M0-15v9M13-7l-7 3M9 12l-5-7M-9 12l5-7M-13-7l7 3" stroke="#14301f" strokeWidth="1.8" /></g>
    {mood === 'celebrate' && (<><path d="M24 96q-10-8-12-20" fill="none" stroke="#128a43" strokeWidth="9" strokeLinecap="round" /><circle cx="11" cy="72" r="6" fill="#e8b285" /></>)}
  </CharShell>);
}
// عمر — elegant businessman: navy suit, gold tie, rising chart motif.
export function OmarAvatar({ size = 96, mood = 'idle' }) {
  return (<CharShell size={size} mood={mood} label="عمر" bg="#0a1f44" ring="#d4af37">
    <path d="M14 92l18-14 12 8 20-22" fill="none" stroke="#d4af37" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity=".75" />
    <path d="M64 64l-2 10 10-2z" fill="#d4af37" opacity=".9" />
    <path d="M22 118c5-19 19-28 38-28s33 9 38 28z" fill="#10295c" />
    <path d="M46 90h28l-14 28z" fill="#ffffff" />
    <path d="M46 90l14 28 14-28M46 90l-8 28M74 90l8 28" fill="none" stroke="#0a1f44" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M57 92h6l2 8-5 14-5-14z" fill="#c9a227" />
    <circle cx="60" cy="91" r="2.6" fill="#a87f1f" />
    <rect x="86" y="104" width="9" height="6" fill="#d4af37" transform="rotate(-8 90 107)" />
    <ellipse cx="60" cy="60" rx="25" ry="29" fill="#f0c096" />
    <path d="M35 56c-1-19 11-30 25-30s26 11 25 30c-4-12-10-18-18-20-8-2-17 2-23 9-4 4-7 8-9 11z" fill="#201612" />
    {/* trimmed beard */}
    <path d="M40 72q2 17 20 17t20-17q-3 10-9 13-5 2-11 2t-11-2q-6-3-9-13z" fill="#201612" opacity=".92" />
    <CharFace mood={mood} browColor="#201612" />
    {mood === 'celebrate' && <path d="M98 30l1.4 3.6L103 35l-3.6 1.4L98 40l-1.4-3.6L93 35l3.6-1.4z" fill="#d4af37" />}
  </CharShell>);
}
// محمد شاهين — respectful young man, emerald/gold, closed book with
// geometric cover ornament, mosque-arch motif, crescent accent.
export function ShaheenAvatar({ size = 96, mood = 'idle' }) {
  return (<CharShell size={size} mood={mood} label="محمد شاهين" bg="#04382a" ring="#d4af37">
    <path d="M16 118V54a44 44 0 0 1 88 0v64" fill="none" stroke="#0f9d6c" strokeWidth="3" opacity=".6" />
    <path d="M24 118V58a36 36 0 0 1 72 0v60" fill="none" stroke="#d4af37" strokeWidth="1.8" opacity=".5" />
    {/* crescent + star */}
    <path d="M96 22a9 9 0 1 0 6 15 11 11 0 1 1-6-15z" fill="#d4af37" />
    <path d="M24 26l1.2 3 3 1.2-3 1.2L24 34l-1.2-2.6-3-1.2 3-1.2z" fill="#d4af37" />
    {/* emerald thobe with gold trim */}
    <path d="M22 118c5-19 19-28 38-28s33 9 38 28z" fill="#065f46" />
    <path d="M46 90h28l-14 28z" fill="#fdf6e3" />
    <path d="M46 90l14 28 14-28" fill="none" stroke="#d4af37" strokeWidth="2.6" strokeLinejoin="round" />
    <path d="M22 110q38-8 76 0" fill="none" stroke="#d4af37" strokeWidth="2.2" opacity=".8" />
    {/* closed book with geometric ornament, held at side */}
    <g transform="translate(88 92) rotate(-8)">
      <rect x="-13" y="-16" width="26" height="32" rx="3" fill="#0b6e4f" stroke="#d4af37" strokeWidth="2.2" />
      <rect x="-9" y="-12" width="18" height="24" rx="2" fill="none" stroke="#d4af37" strokeWidth="1.4" />
      <path d="M0-8l6 8-6 8-6-8z" fill="none" stroke="#d4af37" strokeWidth="1.8" strokeLinejoin="round" />
      <circle r="2.2" fill="#d4af37" />
    </g>
    <ellipse cx="60" cy="60" rx="25" ry="29" fill="#f0c096" />
    {/* white cap (taqiyah) with gold band */}
    <path d="M36 52c1-16 11-25 24-25s23 9 24 25c-8-5-16-7-24-7s-16 2-24 7z" fill="#fdf6e3" />
    <path d="M36 52c8-5 16-7 24-7s16 2 24 7l-1 5c-15-7-31-7-46 0z" fill="#d4af37" />
    {/* trimmed beard */}
    <path d="M40 72q2 17 20 17t20-17q-3 10-9 13-5 2-11 2t-11-2q-6-3-9-13z" fill="#241a12" opacity=".94" />
    <CharFace mood={mood} browColor="#241a12" />
    {mood === 'celebrate' && <path d="M18 52l1.4 3.6L23 57l-3.6 1.4L18 62l-1.4-3.6L13 57l3.6-1.4z" fill="#d4af37" />}
  </CharShell>);
}

// باندا — panda explorer: bamboo, map scroll, crescent badge (تاريخ إسلامي وجغرافيا).
export function PandaAvatar({ size = 96, mood = 'idle' }) {
  const happy = mood === 'happy' || mood === 'celebrate';
  return (<CharShell size={size} mood={mood} label="باندا" bg="#0b3d24" ring="#4ade80">
    <path d="M14 118V34M22 118V46M98 118V40M106 118V28" stroke="#16a34a" strokeWidth="5" strokeLinecap="round" opacity=".65" />
    <path d="M14 52q-10-8-12-18 12 2 16 12zM106 46q10-8 12-18-12 2-16 12zM22 70q-11-5-15-15 12 0 17 9z" fill="#22c55e" opacity=".8" />
    <path d="M28 118c4-16 16-24 32-24s28 8 32 24z" fill="#14532d" />
    <path d="M44 96h32l-16 22z" fill="#fef3c7" />
    <circle cx="60" cy="106" r="5" fill="#d4af37" stroke="#92400e" strokeWidth="1.6" />
    <path d="M62 102.5a3.6 3.6 0 1 0 2.4 6 4.4 4.4 0 1 1-2.4-6z" fill="#14532d" />
    {/* ears + head */}
    <circle cx="34" cy="34" r="13" fill="#1c1c28" /><circle cx="86" cy="34" r="13" fill="#1c1c28" />
    <circle cx="34" cy="34" r="6" fill="#3f3f52" /><circle cx="86" cy="34" r="6" fill="#3f3f52" />
    <ellipse cx="60" cy="62" rx="30" ry="28" fill="#ffffff" />
    <ellipse cx="47" cy="58" rx="8.5" ry="11" fill="#1c1c28" transform="rotate(-18 47 58)" />
    <ellipse cx="73" cy="58" rx="8.5" ry="11" fill="#1c1c28" transform="rotate(18 73 58)" />
    {mood === 'celebrate'
      ? <path d="M42 58q5-6 10 0M68 58q5-6 10 0" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
      : <><circle cx="48" cy="57" r="3.2" fill="#fff" /><circle cx="72" cy="57" r="3.2" fill="#fff" />
        <circle cx="48" cy="57" r="1.6" fill="#1c1c28" /><circle cx="72" cy="57" r="1.6" fill="#1c1c28" /></>}
    <ellipse cx="60" cy="70" rx="5" ry="3.6" fill="#1c1c28" />
    <path d={happy ? 'M50 78q10 8 20 0' : mood === 'think' ? 'M52 80q8-4 16 0' : 'M51 78q9 6 18 0'} fill="none" stroke="#1c1c28" strokeWidth="2.6" strokeLinecap="round" />
    <ellipse cx="40" cy="72" rx="5" ry="3" fill="#f0a08a" opacity=".55" /><ellipse cx="80" cy="72" rx="5" ry="3" fill="#f0a08a" opacity=".55" />
    {/* map scroll */}
    <g transform="translate(94 96) rotate(10)"><rect x="-11" y="-14" width="22" height="28" rx="3" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
      <path d="M-6-7q6-4 12 0M-6 0q6 4 12 0M-6 7q6-4 12 0" fill="none" stroke="#16a34a" strokeWidth="1.8" /><circle cx="3" cy="3" r="2.2" fill="#dc2626" /></g>
    {mood === 'celebrate' && <path d="M20 24l1.4 3.6L25 29l-3.6 1.4L20 34l-1.4-3.6L15 29l3.6-1.4z" fill="#d4af37" />}
  </CharShell>);
}
// خولة — accounting & Islamic economy: amber hijab, ledger, balance scale.
export function KhawlaAvatar({ size = 96, mood = 'idle' }) {
  return (<CharShell size={size} mood={mood} label="خولة" bg="#451a03" ring="#f59e0b">
    <path d="M16 30h18M86 30h18M16 92h14M90 92h14" stroke="#b45309" strokeWidth="2.4" opacity=".7" />
    <path d="M22 118c4-20 18-30 38-30s34 10 38 30z" fill="#92400e" />
    <path d="M44 90h32l-16 28z" fill="#fef3c7" />
    <path d="M44 90l16 28 16-28" fill="none" stroke="#d4af37" strokeWidth="2.4" strokeLinejoin="round" />
    {/* hijab */}
    <path d="M28 118c-4-34 2-66 14-80 6-7 12-10 18-10s12 3 18 10c12 14 18 46 14 80l-14-4c3-26 0-50-6-62-3-6-7-9-12-9s-9 3-12 9c-6 12-9 36-6 62z" fill="#b45309" />
    <path d="M32 52c6-16 16-24 28-24s22 8 28 24c-8-8-17-12-28-12s-20 4-28 12z" fill="#d97706" />
    <ellipse cx="60" cy="62" rx="23" ry="27" fill="#f6cfa6" />
    <path d="M37 58c2-14 11-21 23-21s21 7 23 21c-6-9-13-13-23-13s-17 4-23 13z" fill="#b45309" />
    <CharFace mood={mood} lip="#9a3412" />
    {/* ledger */}
    <g transform="translate(24 98) rotate(-8)"><rect x="-12" y="-15" width="24" height="30" rx="3" fill="#fef3c7" stroke="#92400e" strokeWidth="2.2" />
      <path d="M-7-8h14M-7-2h14M-7 4h9" stroke="#b45309" strokeWidth="2" strokeLinecap="round" /><path d="M0-15v30" stroke="#d4af37" strokeWidth="1.6" /></g>
    {/* balance scale */}
    <g transform="translate(96 92)" stroke="#d4af37" strokeWidth="2.2" strokeLinecap="round" fill="none">
      <path d="M0-18v30M-12 14h24M0-14h-13m13 0h13" /><path d="M-13-14l-5 9h10zM13-14l-5 9h10z" fill="rgba(212,175,55,.35)" /></g>
    {mood === 'celebrate' && <path d="M98 24l1.4 3.6L103 29l-3.6 1.4L98 34l-1.4-3.6L93 29l3.6-1.4z" fill="#d4af37" />}
  </CharShell>);
}
// يقين — medicine: sky hijab, white coat, stethoscope, pulse line.
export function YaqinAvatar({ size = 96, mood = 'idle' }) {
  return (<CharShell size={size} mood={mood} label="يقين" bg="#082f49" ring="#38bdf8">
    <path d="M12 34h14l4-8 6 16 4-8h12M76 34h32" fill="none" stroke="#0284c7" strokeWidth="2.6" strokeLinejoin="round" opacity=".75" />
    <path d="M22 118c4-20 18-30 38-30s34 10 38 30z" fill="#f8fafc" />
    <path d="M44 90h32l-16 28z" fill="#0ea5e9" />
    <path d="M44 90l16 28 16-28M38 118l10-26M82 118L72 92" fill="none" stroke="#bae6fd" strokeWidth="2.4" strokeLinejoin="round" />
    <rect x="82" y="104" width="12" height="9" rx="2" fill="none" stroke="#38bdf8" strokeWidth="2" />
    <path d="M88 106v5M85.5 108.5h5" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" />
    {/* hijab */}
    <path d="M28 118c-4-34 2-66 14-80 6-7 12-10 18-10s12 3 18 10c12 14 18 46 14 80l-14-4c3-26 0-50-6-62-3-6-7-9-12-9s-9 3-12 9c-6 12-9 36-6 62z" fill="#0284c7" />
    <path d="M32 52c6-16 16-24 28-24s22 8 28 24c-8-8-17-12-28-12s-20 4-28 12z" fill="#38bdf8" />
    <ellipse cx="60" cy="62" rx="23" ry="27" fill="#f6cfa6" />
    <path d="M37 58c2-14 11-21 23-21s21 7 23 21c-6-9-13-13-23-13s-17 4-23 13z" fill="#0284c7" />
    <CharFace mood={mood} lip="#be3455" />
    {/* stethoscope */}
    <path d="M42 92q-2 18 12 20M78 92q2 14-6 19" fill="none" stroke="#0c4a6e" strokeWidth="3.4" strokeLinecap="round" />
    <circle cx="70" cy="112" r="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.6" /><circle cx="70" cy="112" r="2.4" fill="#0284c7" />
    <circle cx="42" cy="92" r="3.4" fill="#38bdf8" /><circle cx="78" cy="92" r="3.4" fill="#38bdf8" />
    {mood === 'celebrate' && <path d="M20 24l1.4 3.6L25 29l-3.6 1.4L20 34l-1.4-3.6L15 29l3.6-1.4z" fill="#d4af37" />}
  </CharShell>);
}
export const CHARACTER_AVATARS = { banafsaj: BanafsajAvatar, ilyas: IlyasAvatar, shaheen: ShaheenAvatar, panda: PandaAvatar, saleh: SalehAvatar, khawla: KhawlaAvatar, yaqin: YaqinAvatar, omar: OmarAvatar };

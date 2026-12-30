import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

// v1.4.3 bulletproof entry: a render error must never leave a blank blue
// screen. Show an Arabic recovery card; the button purges SW caches
// (stale index/chunks) and reloads fresh. Progress (localStorage) untouched.
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { try { console.error('VISION ELITE entry error', err); } catch {} }
  recover = async () => {
    try {
      if ('caches' in window) { const ks = await caches.keys(); await Promise.all(ks.map((k) => caches.delete(k))); }
      if ('serviceWorker' in navigator) { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map((r) => r.unregister())); }
    } catch {}
    location.replace(location.pathname + '?fresh=' + Date.now());
  };
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div dir="rtl" lang="ar" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, background: '#0a1f44', color: '#fff', textAlign: 'center', padding: 24, fontFamily: 'Tahoma, Arial, sans-serif' }}>
        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 3, color: '#d4af37' }}>VISION ELITE</div>
        <p style={{ margin: 0, fontSize: 19 }}>حدث خطأ أثناء فتح التطبيق</p>
        <p style={{ margin: 0, color: '#a9b6d3' }}>اضغط الزر لإعادة التحميل — تقدمك محفوظ ولن يضيع.</p>
        <button type="button" onClick={this.recover} style={{ background: '#d4af37', color: '#0a1f44', border: 0, borderRadius: 12, padding: '14px 28px', fontSize: 18, fontWeight: 800, cursor: 'pointer' }}>إعادة تحميل التطبيق</button>
      </div>
    );
  }
}

window.__veMounted = true; // index.html watchdog: JS executed
createRoot(document.getElementById('root')).render(
  <React.StrictMode><ErrorBoundary><App /></ErrorBoundary></React.StrictMode>
);

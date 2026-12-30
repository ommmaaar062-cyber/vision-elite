// Local-first storage: accounts, progress, results, notifications in localStorage; PDFs in IndexedDB.
const KEY = 'vision-elite-v1';
const emptyDb = () => ({ users: [], session: null, customQuestions: [], unpublished: [], reviewQueue: [], reports: [], notifications: [], challenges: [] });
export function loadDb() { try { return { ...emptyDb(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return emptyDb(); } }
export function saveDb(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn('save failed', e); } }
export async function hashPassword(pw) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('vision-elite::' + pw));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export function newUser(name, email, passHash, isFirst) {
  return { id: uid(), name, email: email.toLowerCase(), passHash, role: isFirst ? 'admin' : 'user', suspended: false, avatar: null,
    createdAt: Date.now(), points: 0, currentStage: 1, completedStages: {}, answered: 0, correct: 0, wrong: 0,
    favorites: [], history: [], badges: [], master: false, catStats: {}, challengeHistory: [] };
}
export function notify(db, userId, text) {
  db.notifications.unshift({ id: uid(), userId, text, at: Date.now(), read: false });
  db.notifications = db.notifications.slice(0, 200);
}
// --- IndexedDB for user-uploaded PDFs ---
function idb() { return new Promise((res, rej) => { const r = indexedDB.open('vision-elite-files', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('files', { keyPath: 'id' });
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
export async function idbPut(file) { const db = await idb(); return new Promise((res, rej) => { const tx = db.transaction('files', 'readwrite'); tx.objectStore('files').put(file); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
export async function idbAll() { const db = await idb(); return new Promise((res, rej) => { const rq = db.transaction('files').objectStore('files').getAll(); rq.onsuccess = () => res(rq.result || []); rq.onerror = () => rej(rq.error); }); }
export async function idbDelete(id) { const db = await idb(); return new Promise((res, rej) => { const tx = db.transaction('files', 'readwrite'); tx.objectStore('files').delete(id); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
// --- Optional Supabase cloud wiring (only active when env vars are provided at build time) ---
export const supabaseConfigured = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
let _sb = null;
export async function supabaseClient() {
  if (!supabaseConfigured) return null;
  if (!_sb) { const { createClient } = await import('@supabase/supabase-js'); _sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY); }
  return _sb;
}

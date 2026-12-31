// Local-first storage: automatic local profile (NO login), progress, results, notifications in localStorage; PDFs in IndexedDB.
import { ensureUserExtras, defaultSettings } from './features.js';
const KEY = 'vision-elite-v1';
const emptyDb = () => ({ users: [], session: null, customQuestions: [], unpublished: [], reviewQueue: [], reports: [], notifications: [], challenges: [] });
export function guestProfile() {
  return { id: uid(), name: 'زائر', email: '', role: 'admin', suspended: false, avatar: null,
    createdAt: Date.now(), points: 0, currentStage: 1, completedStages: {}, answered: 0, correct: 0, wrong: 0,
    favorites: [], history: [], badges: [], master: false, catStats: {}, challengeHistory: [], daily: {}, bestStreak: 0, reviewDeck: {}, totalTimeSec: 0, flashSeen: 0, settings: defaultSettings() };
}
// No-login migration: keep any existing account's progress as the local profile;
// otherwise create a fresh guest profile (admin, so the admin panel is reachable).
export function ensureProfile(db) {
  if (!Array.isArray(db.users)) db.users = [];
  let profile = db.users.find((u) => u.id === db.session) || db.users[0] || null;
  if (!profile) { profile = guestProfile(); db.users = [profile]; }
  profile.role = 'admin'; profile.suspended = false;
  if (!profile.name) profile.name = 'زائر';
  db.users.forEach(ensureUserExtras); // v1.2 migration: streak/review/settings defaults, progress untouched
  db.session = profile.id;
  return db;
}
export function loadDb() { try { return ensureProfile({ ...emptyDb(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }); } catch { return ensureProfile(emptyDb()); } }
export function saveDb(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn('save failed', e); } }
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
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
// Public client config (anon key is safe to ship; RLS protects data).
// Fallback is required: the Pages workflow passes VITE_SUPABASE_* from repo
// vars/secrets, and when those are unset Vite receives EMPTY strings which
// override .env.production, silently disabling cloud social (v2.0.0 bug).
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://arueuekhjustvecsrkwp.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFydWV1ZWtoanVzdHZlY3Nya3dwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2NDM1MTIsImV4cCI6MjExNDIxOTUxMn0.DA1qxWirTKxxUB3r6uyUWHJhF0-vmWsl_WsyqqkeAKI';
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
let _sb = null;
export async function supabaseClient() {
  if (!supabaseConfigured) return null;
  if (!_sb) { const { createClient } = await import('@supabase/supabase-js'); _sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY); }
  return _sb;
}

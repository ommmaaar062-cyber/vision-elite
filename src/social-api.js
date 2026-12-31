// VISION ELITE v2.0 — «منشورات الناس» data layer (lazy chunk only).
// Cloud: existing Supabase project infrastructure, ve_* tables + ve-files
// bucket (fully separate from SEGC). Silent anonymous sign-in — NO login UI,
// direct entry preserved. If cloud is unavailable (anonymous sign-ins not
// enabled yet, tables not created, offline) we fall back to local-only posts
// stored on this device and labeled as such in the UI.
import { supabaseClient, supabaseConfigured, notify } from './store.js';
import { socialNotificationDiff } from './social-core.js';

const LOCAL_KEY = 've-social-local-v1';
const NOTIF_KEY = 've-social-notif-v1';
export const LOCAL_AUTHOR = 'local-me';

let _sessionPromise = null;
// Returns { sb, userId } or null when cloud social is unavailable.
export async function cloudSession() {
  if (!supabaseConfigured) return null;
  if (!_sessionPromise) {
    _sessionPromise = (async () => {
      try {
        const sb = await supabaseClient();
        if (!sb) return null;
        const { data } = await sb.auth.getSession();
        if (data?.session?.user) return { sb, userId: data.session.user.id };
        const { data: anon, error } = await sb.auth.signInAnonymously();
        if (error || !anon?.user) return null; // anonymous sign-ins disabled in Supabase Auth settings
        return { sb, userId: anon.user.id };
      } catch { return null; }
    })();
  }
  const s = await _sessionPromise;
  if (!s) _sessionPromise = null; // allow retry after parent enables anon auth
  return s;
}

const POST_COLS = 'id,author_id,author_name,username,avatar_icon,avatar_color,category,tag,body,image_urls,created_at,updated_at';
const COMMENT_COLS = 'id,post_id,author_id,author_name,username,avatar_icon,avatar_color,body,created_at';

export async function fetchCloudFeed(sb) {
  const [posts, likes, comments, commentLikes] = await Promise.all([
    sb.from('ve_posts').select(POST_COLS).order('created_at', { ascending: false }).limit(100),
    sb.from('ve_likes').select('post_id,user_id').limit(2000),
    sb.from('ve_comments').select(COMMENT_COLS).order('created_at', { ascending: true }).limit(1000),
    sb.from('ve_comment_likes').select('comment_id,user_id').limit(2000),
  ]);
  const err = posts.error || likes.error || comments.error || commentLikes.error;
  if (err) throw err; // e.g. tables not created yet -> local fallback
  return { posts: posts.data || [], likes: likes.data || [], comments: comments.data || [], commentLikes: commentLikes.data || [] };
}

// Compress an image file to max 1280px JPEG before upload (keeps storage light).
export function compressImage(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => { URL.revokeObjectURL(url); resolve(blob || file); }, 'image/jpeg', 0.82);
      } catch { URL.revokeObjectURL(url); resolve(file); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

export async function uploadImages(sb, userId, files) {
  const urls = [];
  for (let i = 0; i < files.length; i++) {
    const blob = await compressImage(files[i]);
    const path = `${userId}/${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const { error } = await sb.storage.from('ve-files').upload(path, blob, { contentType: 'image/jpeg' });
    if (error) throw error;
    urls.push(sb.storage.from('ve-files').getPublicUrl(path).data.publicUrl);
  }
  return urls;
}
export async function deleteImages(sb, urls) {
  const paths = (urls || []).map((u) => String(u).split('/ve-files/')[1]).filter(Boolean);
  if (paths.length) { try { await sb.storage.from('ve-files').remove(paths); } catch {} }
}

// --- Local-only fallback (device only, clearly labeled in UI) ---
export function loadLocalSocial() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}');
    return { posts: raw.posts || [], likes: raw.likes || [], comments: raw.comments || [], commentLikes: raw.commentLikes || [] };
  } catch { return { posts: [], likes: [], comments: [], commentLikes: [] }; }
}
export function saveLocalSocial(data) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(data)); } catch {}
}

// --- In-app notifications for comments/likes on my posts ---
export async function checkSocialNotifications(setDb) {
  try {
    const session = await cloudSession();
    if (!session) return;
    const { sb, userId } = session;
    const { data: myPosts, error } = await sb.from('ve_posts').select('id,body').eq('author_id', userId);
    if (error || !myPosts?.length) return;
    const ids = myPosts.map((p) => p.id);
    const [{ data: comments }, { data: likes }] = await Promise.all([
      sb.from('ve_comments').select('id,post_id,author_id,author_name,username').in('post_id', ids),
      sb.from('ve_likes').select('post_id,user_id').in('post_id', ids),
    ]);
    let snapshot = null;
    try { snapshot = JSON.parse(localStorage.getItem(NOTIF_KEY) || 'null'); } catch {}
    const { events, snapshot: next } = socialNotificationDiff({
      myPosts, comments: comments || [], likes: likes || [], myId: userId, snapshot });
    localStorage.setItem(NOTIF_KEY, JSON.stringify(next));
    if (events.length) {
      setDb((d) => {
        const nd = { ...d, notifications: [...d.notifications] };
        events.slice(0, 10).forEach((e) => notify(nd, d.session, e.text));
        return nd;
      });
    }
  } catch {}
}

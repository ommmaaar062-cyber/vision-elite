// VISION ELITE v2.0 — «منشورات الناس» pure logic (unit-tested, no DOM/network).
// Cloud tables are ve_* (fully separate from SEGC tables); identity is the
// local guest profile (display name + @username) with silent anonymous auth.

export const SOCIAL_CATEGORIES = [
  { id: 'question', ar: 'سؤال معرفي', fr: 'Question', en: 'Knowledge question' },
  { id: 'discussion', ar: 'نقاش', fr: 'Discussion', en: 'Discussion' },
  { id: 'achievement', ar: 'إنجاز', fr: 'Réussite', en: 'Achievement' },
  { id: 'challenge', ar: 'تحدي', fr: 'Défi', en: 'Challenge' },
  { id: 'fact', ar: 'معلومة', fr: 'Info', en: 'Fact' },
  { id: 'other', ar: 'أخرى', fr: 'Autre', en: 'Other' },
];
export const SOCIAL_TAGS = ['الجدة شهيناز', 'رونق', 'بنفسج', 'صالح', 'إلياس', 'عمر', 'محمد شاهين', 'باندا', 'خولة', 'يقين',
  'تاريخ', 'علوم', 'رياضة', 'دين', 'تقنية', 'اقتصاد', 'تراث', 'عام'];
export const MAX_IMAGES = 4;
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const POST_POINTS = 10;
export const COMMENT_POINTS = 5;

export const categoryLabel = (id, lang = 'ar') =>
  (SOCIAL_CATEGORIES.find((c) => c.id === id) || SOCIAL_CATEGORIES[5])[lang] || id;

// @username: 3-20 chars, letters/digits/underscore/dot; Arabic letters allowed.
export function normalizeUsername(raw) {
  return String(raw || '').trim().replace(/^@+/, '').replace(/\s+/g, '_').slice(0, 20);
}
export function validUsername(raw) {
  const u = normalizeUsername(raw);
  return u.length >= 3 && /^[\p{L}\p{N}_.]+$/u.test(u);
}
export function deriveUsername(name, fallbackId = '') {
  const base = normalizeUsername(String(name || '').toLowerCase().replace(/[^\p{L}\p{N}_.]+/gu, '_')).replace(/^_+|_+$/g, '');
  if (validUsername(base)) return base;
  const tail = String(fallbackId || '').replace(/[^a-z0-9]/gi, '').slice(-4).toLowerCase();
  return ('elite_' + (tail || 'dz')).slice(0, 20);
}

export function validatePost({ body, category, images } = {}) {
  const text = String(body || '').trim();
  if (text.length < 2) return { ok: false, error: 'اكتب نص المنشور أولاً' };
  if (text.length > 2000) return { ok: false, error: 'المنشور طويل جداً (الحد 2000 حرف)' };
  if (!SOCIAL_CATEGORIES.some((c) => c.id === category)) return { ok: false, error: 'اختر صنف المنشور' };
  if ((images || []).length > MAX_IMAGES) return { ok: false, error: `الحد الأقصى ${MAX_IMAGES} صور في المنشور` };
  return { ok: true, body: text };
}
export function validateComment(body) {
  const text = String(body || '').trim();
  if (text.length < 1) return { ok: false, error: 'اكتب تعليقك أولاً' };
  if (text.length > 1000) return { ok: false, error: 'التعليق طويل جداً (الحد 1000 حرف)' };
  return { ok: true, body: text };
}
export function validateImageFile(file) {
  if (!file) return { ok: false, error: 'لا صورة' };
  if (!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type || '')) return { ok: false, error: 'الصورة يجب أن تكون PNG أو JPG أو WEBP أو GIF' };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, error: 'الصورة كبيرة جداً (الحد 8MB)' };
  return { ok: true };
}

// Arabic-normalized search (diacritics, ة/ه, ي/ى, hamza forms ignored).
export const normAr = (s) => String(s || '').toLowerCase()
  .replace(/[ً-ٰٟ]/g, '').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');

export function filterPosts(posts, { query = '', category = 'all', mineOnly = false, myId = '', sort = 'recent' } = {}) {
  const q = normAr(query.trim());
  let out = (posts || []).filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (mineOnly && p.author_id !== myId) return false;
    if (q) {
      const hay = normAr(`${p.body} ${p.author_name} ${p.username} ${p.tag || ''}`);
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  out = [...out].sort((a, b) => sort === 'popular'
    ? ((b.likeCount || 0) + (b.commentCount || 0) * 2) - ((a.likeCount || 0) + (a.commentCount || 0) * 2)
      || new Date(b.created_at) - new Date(a.created_at)
    : new Date(b.created_at) - new Date(a.created_at));
  return out;
}

// Attach like/comment counts + my-like flags to raw rows.
export function decoratePosts(posts, likes, comments, myId) {
  const likeCount = {}; const myLikes = new Set(); const commentCount = {};
  for (const l of likes || []) { likeCount[l.post_id] = (likeCount[l.post_id] || 0) + 1; if (l.user_id === myId) myLikes.add(l.post_id); }
  for (const c of comments || []) commentCount[c.post_id] = (commentCount[c.post_id] || 0) + 1;
  return (posts || []).map((p) => ({ ...p, likeCount: likeCount[p.id] || 0, commentCount: commentCount[p.id] || 0, likedByMe: myLikes.has(p.id) }));
}
export function decorateComments(comments, commentLikes, myId) {
  const count = {}; const mine = new Set();
  for (const l of commentLikes || []) { count[l.comment_id] = (count[l.comment_id] || 0) + 1; if (l.user_id === myId) mine.add(l.comment_id); }
  return (comments || []).map((c) => ({ ...c, likeCount: count[c.id] || 0, likedByMe: mine.has(c.id) }));
}

export const mentionPrefill = (username) => '@' + normalizeUsername(username) + ' ';

// Notification diff: given my posts + all comments/likes and the stored
// snapshot {seenCommentIds:[], likeCounts:{postId:n}}, return new events
// (comments by others on my posts, like-count increases) + next snapshot.
// First run (no snapshot) seeds silently so old activity does not spam.
export function socialNotificationDiff({ myPosts, comments, likes, myId, snapshot }) {
  const myPostIds = new Set((myPosts || []).map((p) => p.id));
  const likeCounts = {};
  for (const l of likes || []) if (myPostIds.has(l.post_id) && l.user_id !== myId) likeCounts[l.post_id] = (likeCounts[l.post_id] || 0) + 1;
  const relevantComments = (comments || []).filter((c) => myPostIds.has(c.post_id) && c.author_id !== myId);
  const next = { seenCommentIds: relevantComments.map((c) => c.id).slice(-300), likeCounts };
  if (!snapshot || !Array.isArray(snapshot.seenCommentIds)) return { events: [], snapshot: next, seeded: true };
  const seen = new Set(snapshot.seenCommentIds);
  const events = [];
  for (const c of relevantComments) if (!seen.has(c.id)) {
    const post = (myPosts || []).find((p) => p.id === c.post_id);
    events.push({ type: 'comment', text: `علّق ${c.author_name || 'شخص'} (@${c.username || ''}) على منشورك: «${String(post?.body || '').slice(0, 40)}…»` });
  }
  for (const [postId, n] of Object.entries(likeCounts)) {
    const prev = snapshot.likeCounts?.[postId] || 0;
    if (n > prev) {
      const post = (myPosts || []).find((p) => p.id === postId);
      events.push({ type: 'like', text: `أعجب ${n - prev} ${n - prev === 1 ? 'شخص' : 'أشخاص'} بمنشورك: «${String(post?.body || '').slice(0, 40)}…»` });
    }
  }
  return { events, snapshot: next, seeded: false };
}

// Points are awarded once per created item id (delete/repost cannot farm).
export function awardOnce(awardedIds, id) {
  const set = new Set(awardedIds || []);
  if (set.has(id)) return { awarded: false, ids: [...set] };
  set.add(id);
  return { awarded: true, ids: [...set].slice(-500) };
}

export const timeAgoAr = (iso, now = Date.now()) => {
  const s = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'الآن';
  const m = Math.floor(s / 60); if (m < 60) return `قبل ${m} دقيقة`;
  const h = Math.floor(m / 60); if (h < 24) return `قبل ${h} ساعة`;
  const d = Math.floor(h / 24); if (d < 30) return `قبل ${d} يوم`;
  return new Date(iso).toLocaleDateString('ar-DZ');
};

// VISION ELITE v2.0 — «منشورات الناس» (مجتمع VISION ELITE): people post,
// comment and interact. No login UI: silent anonymous Supabase auth behind
// the scenes, identity = local guest profile name + @username + avatar.
// Local-only fallback (labeled) when cloud is unavailable.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon, beep, buzz } from './shared.jsx';
import { uid } from './store.js';
import {
  SOCIAL_CATEGORIES, SOCIAL_TAGS, MAX_IMAGES, POST_POINTS, COMMENT_POINTS,
  categoryLabel, normalizeUsername, validUsername, deriveUsername,
  validatePost, validateComment, validateImageFile, filterPosts,
  decoratePosts, decorateComments, mentionPrefill, awardOnce, timeAgoAr,
} from './social-core.js';
import {
  cloudSession, fetchCloudFeed, uploadImages, deleteImages, compressImage,
  loadLocalSocial, saveLocalSocial, checkSocialNotifications, LOCAL_AUTHOR,
} from './social-api.js';

const POINTS_KEY = 've-social-points-v1';

function AuthorTile({ icon, color, size = 44 }) {
  return (<span className="social-avatar" style={{ width: size, height: size, background: color || '#d4af37' }}>
    <Icon name={icon || 'crown'} size={Math.round(size * 0.55)} /></span>);
}

export function Social({ T, lang, user, updateUser, say, setDb, sound, vibration }) {
  const [mode, setMode] = useState('loading'); // loading | cloud | local
  const [cloud, setCloud] = useState(null); // {sb,userId}
  const [raw, setRaw] = useState({ posts: [], likes: [], comments: [], commentLikes: [] });
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(user.name || 'زائر');
  const [username, setUsername] = useState(user.username || deriveUsername(user.name, user.id));
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('discussion');
  const [tag, setTag] = useState('عام');
  const [files, setFiles] = useState([]); // {file,url}
  const [query, setQuery] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [sort, setSort] = useState('recent');
  const [mineOnly, setMineOnly] = useState(false);
  const [openComments, setOpenComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [editing, setEditing] = useState(null); // {id, body}
  const [viewer, setViewer] = useState(null); // {urls, idx}
  const fileRef = useRef(null);

  const myId = mode === 'cloud' && cloud ? cloud.userId : LOCAL_AUTHOR;
  const identity = useMemo(() => ({
    author_name: (name || 'زائر').trim().slice(0, 60) || 'زائر',
    username: normalizeUsername(username) || deriveUsername(name, user.id),
    avatar_icon: user.settings?.avatarIcon || 'crown',
    avatar_color: user.settings?.avatarColor || '#d4af37',
  }), [name, username, user]);

  const posts = useMemo(() => decoratePosts(raw.posts, raw.likes, raw.comments, myId), [raw, myId]);
  const comments = useMemo(() => decorateComments(raw.comments, raw.commentLikes, myId), [raw, myId]);
  const visible = useMemo(() => filterPosts(posts, { query, category: filterCat, mineOnly, myId, sort }),
    [posts, query, filterCat, mineOnly, myId, sort]);

  const load = useCallback(async () => {
    const session = await cloudSession();
    if (session) {
      try {
        const feed = await fetchCloudFeed(session.sb);
        setCloud(session); setRaw(feed); setMode('cloud');
        checkSocialNotifications(setDb);
        return;
      } catch { /* tables not created yet -> local fallback */ }
    }
    setCloud(null); setRaw(loadLocalSocial()); setMode('local');
  }, [setDb]);
  useEffect(() => { load(); }, [load]);

  const persistLocal = (next) => { setRaw(next); saveLocalSocial(next); };
  const award = (id, points) => {
    try {
      const ids = JSON.parse(localStorage.getItem(POINTS_KEY) || '[]');
      const r = awardOnce(ids, id);
      localStorage.setItem(POINTS_KEY, JSON.stringify(r.ids));
      if (r.awarded) updateUser((u) => ({ ...u, points: u.points + points }));
    } catch {}
  };
  const saveIdentity = () => {
    if (!validUsername(username)) { say('اسم المستخدم: 3-20 حرفاً (حروف وأرقام و_ و.)'); return; }
    updateUser((u) => ({ ...u, name: identity.author_name, username: identity.username }));
    say('تم حفظ اسمك واسم المستخدم');
  };

  const pickFiles = (list) => {
    const picked = [...list];
    if (files.length + picked.length > MAX_IMAGES) { say(`الحد الأقصى ${MAX_IMAGES} صور في المنشور`); return; }
    for (const f of picked) { const v = validateImageFile(f); if (!v.ok) { say(v.error); return; } }
    setFiles((prev) => [...prev, ...picked.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  };

  async function createPost() {
    const v = validatePost({ body, category, images: files });
    if (!v.ok) { say(v.error); return; }
    if (!validUsername(username)) { say('اختر اسم مستخدم صحيحاً أولاً (3-20 حرفاً)'); return; }
    saveIdentitySilent();
    setBusy(true);
    try {
      if (mode === 'cloud' && cloud) {
        let imageUrls = [];
        if (files.length) imageUrls = await uploadImages(cloud.sb, cloud.userId, files.map((f) => f.file));
        const { data, error } = await cloud.sb.from('ve_posts')
          .insert({ author_id: cloud.userId, ...identity, category, tag, body: v.body, image_urls: imageUrls })
          .select().single();
        if (error) throw error;
        setRaw((r) => ({ ...r, posts: [data, ...r.posts] }));
        award('post-' + data.id, POST_POINTS);
      } else {
        const imageUrls = [];
        for (const f of files) {
          const blob = await compressImage(f.file);
          imageUrls.push(await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); }));
        }
        const post = { id: uid(), author_id: LOCAL_AUTHOR, ...identity, category, tag, body: v.body,
          image_urls: imageUrls, created_at: new Date().toISOString(), local: true };
        persistLocal({ ...raw, posts: [post, ...raw.posts] });
        award('post-' + post.id, POST_POINTS);
      }
      setBody(''); files.forEach((f) => URL.revokeObjectURL(f.url)); setFiles([]);
      beep(true, sound); buzz(40, vibration);
      say(mode === 'cloud' ? `تم نشر منشورك (+${POST_POINTS} نقطة) — سيراه كل الناس` : `تم حفظ منشورك محلياً (+${POST_POINTS} نقطة)`);
    } catch { say('تعذّر النشر، تحقق من الاتصال وحاول مجدداً'); }
    setBusy(false);
  }
  const saveIdentitySilent = () => {
    if (validUsername(username)) updateUser((u) => ({ ...u, name: identity.author_name, username: identity.username }));
  };

  async function toggleLike(post) {
    if (mode === 'cloud' && cloud) {
      try {
        if (post.likedByMe) {
          const { error } = await cloud.sb.from('ve_likes').delete().eq('post_id', post.id).eq('user_id', cloud.userId);
          if (error) throw error;
          setRaw((r) => ({ ...r, likes: r.likes.filter((l) => !(l.post_id === post.id && l.user_id === cloud.userId)) }));
        } else {
          const { error } = await cloud.sb.from('ve_likes').insert({ post_id: post.id, user_id: cloud.userId });
          if (error) throw error;
          setRaw((r) => ({ ...r, likes: [...r.likes, { post_id: post.id, user_id: cloud.userId }] }));
          buzz(30, vibration);
        }
      } catch { say('تعذّر تسجيل الإعجاب'); }
    } else {
      const likes = post.likedByMe
        ? raw.likes.filter((l) => !(l.post_id === post.id && l.user_id === LOCAL_AUTHOR))
        : [...raw.likes, { post_id: post.id, user_id: LOCAL_AUTHOR }];
      persistLocal({ ...raw, likes });
    }
  }
  async function toggleCommentLike(comment) {
    if (mode === 'cloud' && cloud) {
      try {
        if (comment.likedByMe) {
          const { error } = await cloud.sb.from('ve_comment_likes').delete().eq('comment_id', comment.id).eq('user_id', cloud.userId);
          if (error) throw error;
          setRaw((r) => ({ ...r, commentLikes: r.commentLikes.filter((l) => !(l.comment_id === comment.id && l.user_id === cloud.userId)) }));
        } else {
          const { error } = await cloud.sb.from('ve_comment_likes').insert({ comment_id: comment.id, user_id: cloud.userId });
          if (error) throw error;
          setRaw((r) => ({ ...r, commentLikes: [...r.commentLikes, { comment_id: comment.id, user_id: cloud.userId }] }));
        }
      } catch { say('تعذّر تسجيل الإعجاب'); }
    } else {
      const commentLikes = comment.likedByMe
        ? raw.commentLikes.filter((l) => !(l.comment_id === comment.id && l.user_id === LOCAL_AUTHOR))
        : [...raw.commentLikes, { comment_id: comment.id, user_id: LOCAL_AUTHOR }];
      persistLocal({ ...raw, commentLikes });
    }
  }

  async function addComment(post) {
    const draft = commentDrafts[post.id] || '';
    const v = validateComment(draft);
    if (!v.ok) { say(v.error); return; }
    if (!validUsername(username)) { say('اختر اسم مستخدم صحيحاً أولاً'); return; }
    saveIdentitySilent();
    try {
      if (mode === 'cloud' && cloud) {
        const { data, error } = await cloud.sb.from('ve_comments')
          .insert({ post_id: post.id, author_id: cloud.userId, ...identity, body: v.body }).select().single();
        if (error) throw error;
        setRaw((r) => ({ ...r, comments: [...r.comments, data] }));
        award('comment-' + data.id, COMMENT_POINTS);
      } else {
        const comment = { id: uid(), post_id: post.id, author_id: LOCAL_AUTHOR, ...identity, body: v.body, created_at: new Date().toISOString(), local: true };
        persistLocal({ ...raw, comments: [...raw.comments, comment] });
        award('comment-' + comment.id, COMMENT_POINTS);
      }
      setCommentDrafts((d) => ({ ...d, [post.id]: '' }));
      setOpenComments((o) => ({ ...o, [post.id]: true }));
      beep(true, sound);
      say(`تم نشر تعليقك (+${COMMENT_POINTS} نقاط)`);
    } catch { say('تعذّر نشر التعليق'); }
  }

  async function deletePost(post) {
    if (!confirm('حذف هذا المنشور نهائياً؟')) return;
    try {
      if (mode === 'cloud' && cloud) {
        const { error } = await cloud.sb.from('ve_posts').delete().eq('id', post.id);
        if (error) throw error;
        deleteImages(cloud.sb, post.image_urls);
        setRaw((r) => ({ ...r, posts: r.posts.filter((p) => p.id !== post.id),
          comments: r.comments.filter((c) => c.post_id !== post.id), likes: r.likes.filter((l) => l.post_id !== post.id) }));
      } else {
        persistLocal({ posts: raw.posts.filter((p) => p.id !== post.id),
          comments: raw.comments.filter((c) => c.post_id !== post.id),
          likes: raw.likes.filter((l) => l.post_id !== post.id), commentLikes: raw.commentLikes });
      }
      say('تم حذف المنشور');
    } catch { say('تعذّر حذف المنشور'); }
  }
  async function saveEdit(post) {
    const v = validatePost({ body: editing.body, category: post.category, images: [] });
    if (!v.ok) { say(v.error); return; }
    try {
      if (mode === 'cloud' && cloud) {
        const { error } = await cloud.sb.from('ve_posts').update({ body: v.body, updated_at: new Date().toISOString() }).eq('id', post.id);
        if (error) throw error;
        setRaw((r) => ({ ...r, posts: r.posts.map((p) => (p.id === post.id ? { ...p, body: v.body } : p)) }));
      } else {
        persistLocal({ ...raw, posts: raw.posts.map((p) => (p.id === post.id ? { ...p, body: v.body } : p)) });
      }
      setEditing(null); say('تم تعديل المنشور');
    } catch { say('تعذّر تعديل المنشور'); }
  }
  async function deleteComment(comment) {
    if (!confirm('حذف هذا التعليق؟')) return;
    try {
      if (mode === 'cloud' && cloud) {
        const { error } = await cloud.sb.from('ve_comments').delete().eq('id', comment.id);
        if (error) throw error;
        setRaw((r) => ({ ...r, comments: r.comments.filter((c) => c.id !== comment.id) }));
      } else {
        persistLocal({ ...raw, comments: raw.comments.filter((c) => c.id !== comment.id) });
      }
      say('تم حذف التعليق');
    } catch { say('تعذّر حذف التعليق'); }
  }
  async function reportPost(post) {
    const reason = prompt('سبب الإبلاغ عن هذا المنشور؟');
    if (!reason) return;
    try {
      if (mode === 'cloud' && cloud) {
        const { error } = await cloud.sb.from('ve_reports')
          .insert({ post_id: post.id, reporter_id: cloud.userId, reason: reason.slice(0, 300) });
        if (error) throw error;
      }
      say('وصل بلاغك، شكراً لحرصك على مجتمع نظيف');
    } catch { say('تعذّر إرسال البلاغ'); }
  }
  async function sharePost(post) {
    const text = `${post.body}\n— ${post.author_name} (@${post.username}) في VISION ELITE`;
    const url = 'https://ommmaaar062-cyber.github.io/vision-elite/';
    try {
      if (navigator.share) { await navigator.share({ title: 'VISION ELITE', text, url }); return; }
      throw new Error('no-share');
    } catch {
      try { await navigator.clipboard.writeText(text + '\n' + url); say('تم نسخ المنشور للمشاركة'); }
      catch { say('تعذّرت المشاركة'); }
    }
  }

  return (<div className="page" dir="rtl" lang="ar">
    <h1><span className="cat-ico small-ico"><Icon name="users" size={20} /></span> منشورات الناس</h1>
    <p className="muted">مجتمع VISION ELITE: انشر سؤالاً معرفياً أو معلومة أو إنجازاً، علّق وتفاعل مع الناس — بدون تسجيل دخول.</p>
    {mode === 'loading' && <section className="card" style={{ textAlign: 'center', padding: 28 }}><div className="bank-spinner" aria-hidden="true" /><p className="muted">جاري تحميل منشورات الناس…</p></section>}
    {mode === 'local' && <section className="banner" role="status"><span>
      <b>الوضع المحلي:</b> المجتمع السحابي غير متاح الآن (اتصال أو تفعيل قيد الإعداد)، منشوراتك تُحفظ في جهازك فقط وتظهر لك وحدك حتى يتوفر الاتصال السحابي.</span>
      <button className="btn small gold" onClick={load}>حاول مجدداً</button></section>}

    <section className="card social-composer">
      <div className="row wrap">
        <AuthorTile icon={identity.avatar_icon} color={identity.avatar_color} />
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسمك الظاهر" aria-label="اسمك الظاهر" maxLength={60} />
        <span className="social-username"><b>@</b><input value={username} onChange={(e) => setUsername(normalizeUsername(e.target.value))}
          placeholder="username" aria-label="اسم المستخدم" dir="ltr" maxLength={20} /></span>
        <button className="btn small" onClick={saveIdentity}>حفظ الاسم</button>
      </div>
      <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} maxLength={2000}
        placeholder="شارك سؤالاً معرفياً، معلومة، إنجازاً في المراحل، أو تحدياً للناس…" aria-label="نص المنشور" />
      <div className="row wrap">
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="صنف المنشور">
          {SOCIAL_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{categoryLabel(c.id, lang)}</option>)}
        </select>
        <select value={tag} onChange={(e) => setTag(e.target.value)} aria-label="وسم المنشور">
          {SOCIAL_TAGS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <button className="btn small" onClick={() => fileRef.current?.click()}>
          <Icon name="image" size={16} /> صور ({files.length}/{MAX_IMAGES})</button>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden
          onChange={(e) => { pickFiles(e.target.files); e.target.value = ''; }} />
        <button className="btn gold" disabled={busy || mode === 'loading'} onClick={createPost}>
          <Icon name="send" size={16} /> {busy ? 'جاري النشر…' : `انشر (+${POST_POINTS} نقطة)`}</button>
      </div>
      {files.length > 0 && <div className="social-thumbs">{files.map((f, i) => (
        <span key={f.url} className="social-thumb"><img src={f.url} alt={`صورة ${i + 1}`} />
          <button aria-label="حذف الصورة" onClick={() => { URL.revokeObjectURL(f.url); setFiles(files.filter((_, j) => j !== i)); }}>
            <Icon name="x" size={14} /></button></span>))}</div>}
    </section>

    <section className="card social-filters">
      <div className="row wrap">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث في المنشورات أو الناس أو @username…" aria-label="بحث" />
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} aria-label="تصفية بالصنف">
          <option value="all">كل الأصناف</option>
          {SOCIAL_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{categoryLabel(c.id, lang)}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="الترتيب">
          <option value="recent">الأحدث</option><option value="popular">الأكثر تفاعلاً</option>
        </select>
        <button className={`btn small ${mineOnly ? 'gold' : ''}`} onClick={() => setMineOnly(!mineOnly)}>منشوراتي</button>
        <button className="btn small" onClick={load}><Icon name="refresh" size={15} /> تحديث</button>
      </div>
      <p className="muted small">{visible.length} منشور{mode === 'local' ? ' محلي في جهازك' : ''}</p>
    </section>

    {mode !== 'loading' && !visible.length && <section className="card center">
      <p><b>لا منشورات بعد</b></p><p className="muted">كن أول من ينشر سؤالاً أو معلومة ويشعل تفاعل الناس.</p></section>}

    {visible.map((post) => {
      const mine = post.author_id === myId;
      const postComments = comments.filter((c) => c.post_id === post.id);
      const open = !!openComments[post.id];
      return (<article key={post.id} className="card social-post">
        <div className="row social-head">
          <AuthorTile icon={post.avatar_icon} color={post.avatar_color} />
          <div className="social-author"><b>{post.author_name}</b>
            <small className="muted"><span dir="ltr">@{post.username}</span> · {timeAgoAr(post.created_at)}{post.local ? ' · محلي' : ''}</small></div>
          <span className="pill gold">{categoryLabel(post.category, lang)}</span>
          {post.tag && <span className="pill">{post.tag}</span>}
        </div>
        {editing?.id === post.id ? (<>
          <textarea value={editing.body} rows={3} maxLength={2000} aria-label="تعديل المنشور"
            onChange={(e) => setEditing({ id: post.id, body: e.target.value })} />
          <div className="row wrap"><button className="btn gold small" onClick={() => saveEdit(post)}>حفظ التعديل</button>
            <button className="btn small" onClick={() => setEditing(null)}>إلغاء</button></div>
        </>) : <p className="social-body">{post.body}</p>}
        {(post.image_urls || []).length > 0 && <div className={`social-images n${Math.min(post.image_urls.length, 4)}`}>
          {post.image_urls.map((u, i) => <button key={u + i} className="social-img" onClick={() => setViewer({ urls: post.image_urls, idx: i })}>
            <img src={u} alt={`صورة المنشور ${i + 1}`} loading="lazy" /></button>)}
        </div>}
        <div className="row wrap social-actions">
          <button className={`btn small ${post.likedByMe ? 'gold' : ''}`} onClick={() => toggleLike(post)} aria-label="إعجاب">
            <Icon name="heart" size={16} /> {post.likeCount}</button>
          <button className="btn small" onClick={() => setOpenComments((o) => ({ ...o, [post.id]: !open }))} aria-label="التعليقات">
            <Icon name="chat" size={16} /> {post.commentCount}</button>
          <button className="btn small" onClick={() => sharePost(post)}><Icon name="share" size={16} /> مشاركة</button>
          {mine && <button className="btn small" onClick={() => setEditing({ id: post.id, body: post.body })}><Icon name="pencil" size={15} /> تعديل</button>}
          {mine && <button className="btn small danger" onClick={() => deletePost(post)}><Icon name="trash" size={15} /> حذف</button>}
          {!mine && <button className="btn small ghost" onClick={() => reportPost(post)}><Icon name="flag" size={15} /> إبلاغ</button>}
        </div>
        {open && <div className="social-comments">
          {postComments.map((c) => (<div key={c.id} className="social-comment">
            <AuthorTile icon={c.avatar_icon} color={c.avatar_color} size={34} />
            <div className="social-comment-body">
              <b>{c.author_name}</b> <small className="muted"><span dir="ltr">@{c.username}</span> · {timeAgoAr(c.created_at)}</small>
              <p>{c.body}</p>
              <div className="row wrap">
                <button className={`btn small ${c.likedByMe ? 'gold' : 'ghost'}`} onClick={() => toggleCommentLike(c)} aria-label="إعجاب بالتعليق">
                  <Icon name="heart" size={14} /> {c.likeCount}</button>
                <button className="btn small ghost" onClick={() => setCommentDrafts((d) => ({ ...d, [post.id]: mentionPrefill(c.username) }))}>رد</button>
                {(c.author_id === myId || mine) && <button className="btn small ghost danger" onClick={() => deleteComment(c)}>
                  <Icon name="trash" size={14} /> حذف</button>}
              </div>
            </div>
          </div>))}
          {!postComments.length && <p className="muted small">لا تعليقات بعد — كن أول من يعلّق.</p>}
          <div className="row social-comment-form">
            <AuthorTile icon={identity.avatar_icon} color={identity.avatar_color} size={34} />
            <input value={commentDrafts[post.id] || ''} placeholder={`علّق هنا… (+${COMMENT_POINTS} نقاط)`} aria-label="تعليقك" maxLength={1000}
              onChange={(e) => setCommentDrafts((d) => ({ ...d, [post.id]: e.target.value }))}
              onKeyDown={(e) => { if (e.key === 'Enter') addComment(post); }} />
            <button className="btn gold small" onClick={() => addComment(post)}><Icon name="send" size={15} /> علّق</button>
          </div>
        </div>}
      </article>);
    })}

    {viewer && <div className="social-viewer" role="dialog" aria-label="عارض الصور" onClick={() => setViewer(null)}>
      <img src={viewer.urls[viewer.idx]} alt={`صورة ${viewer.idx + 1} من ${viewer.urls.length}`} />
      <div className="row wrap center-row" onClick={(e) => e.stopPropagation()}>
        <button className="btn small" disabled={viewer.idx === 0}
          onClick={() => setViewer({ ...viewer, idx: viewer.idx - 1 })}>السابق</button>
        <span className="pill">{viewer.idx + 1} / {viewer.urls.length}</span>
        <button className="btn small" disabled={viewer.idx >= viewer.urls.length - 1}
          onClick={() => setViewer({ ...viewer, idx: viewer.idx + 1 })}>التالي</button>
        <button className="btn small gold" onClick={() => setViewer(null)}>إغلاق</button>
      </div>
    </div>}
  </div>);
}

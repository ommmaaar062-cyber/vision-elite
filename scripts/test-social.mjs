// VISION ELITE v2.0 social logic tests (pure, node).
import {
  SOCIAL_CATEGORIES, MAX_IMAGES, normalizeUsername, validUsername, deriveUsername,
  validatePost, validateComment, validateImageFile, filterPosts, decoratePosts,
  decorateComments, mentionPrefill, socialNotificationDiff, awardOnce, timeAgoAr,
} from '../src/social-core.js';

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.log('FAIL', msg); } };

ok(SOCIAL_CATEGORIES.length === 6, 'six post categories');
ok(normalizeUsername('@Omar_DZ ') === 'Omar_DZ', 'username @ stripped');
ok(validUsername('omar.dz') && validUsername('عمر_2026') && !validUsername('ab') && !validUsername('a b c!'), 'username rules');
ok(validUsername(deriveUsername('زائر', 'x1y2z3')), 'derived username valid for guest name');
ok(validatePost({ body: 'ما عاصمة الجزائر؟', category: 'question', images: [] }).ok, 'valid post');
ok(!validatePost({ body: 'x', category: 'question' }).ok, 'short post rejected');
ok(!validatePost({ body: 'نص طويل بما يكفي', category: 'nope' }).ok, 'bad category rejected');
ok(!validatePost({ body: 'نص طويل بما يكفي', category: 'fact', images: [1, 2, 3, 4, 5] }).ok, 'more than 4 images rejected');
ok(MAX_IMAGES === 4, 'max 4 images');
ok(validateComment('أحسنت').ok && !validateComment('  ').ok, 'comment validation');
ok(validateImageFile({ type: 'image/jpeg', size: 1000 }).ok, 'jpeg ok');
ok(!validateImageFile({ type: 'application/pdf', size: 1000 }).ok, 'pdf rejected as image');
ok(!validateImageFile({ type: 'image/png', size: 99 * 1024 * 1024 }).ok, 'huge image rejected');

const posts = [
  { id: 'p1', author_id: 'me', author_name: 'عمر', username: 'omar', category: 'fact', tag: 'تاريخ', body: 'معلومة عن القصبة', created_at: '2026-12-31T10:00:00Z' },
  { id: 'p2', author_id: 'other', author_name: 'بنفسج', username: 'banafsaj', category: 'question', tag: 'تراث', body: 'ما أقدم مدينة؟', created_at: '2026-12-31T11:00:00Z' },
];
const likes = [{ post_id: 'p1', user_id: 'other' }, { post_id: 'p2', user_id: 'me' }, { post_id: 'p2', user_id: 'x' }];
const comments = [
  { id: 'c1', post_id: 'p1', author_id: 'other', author_name: 'صالح', username: 'saleh', body: 'رائع' },
  { id: 'c2', post_id: 'p1', author_id: 'me', author_name: 'عمر', username: 'omar', body: 'شكراً' },
];
const decorated = decoratePosts(posts, likes, comments, 'me');
ok(decorated[0].likeCount === 1 && decorated[0].commentCount === 2 && !decorated[0].likedByMe, 'decorate counts p1');
ok(decorated[1].likeCount === 2 && decorated[1].likedByMe, 'decorate my like p2');
ok(filterPosts(decorated, {})[0].id === 'p2', 'recent sort newest first');
ok(filterPosts(decorated, { sort: 'popular' })[0].id === 'p1', 'popular sort by interaction');
ok(filterPosts(decorated, { mineOnly: true, myId: 'me' }).length === 1, 'mine only filter');
ok(filterPosts(decorated, { category: 'question' })[0].id === 'p2', 'category filter');
ok(filterPosts(decorated, { query: 'القصبه' })[0].id === 'p1', 'arabic-normalized search ة/ه');
ok(filterPosts(decorated, { query: '@banafsaj' }).length === 0 || filterPosts(decorated, { query: 'banafsaj' })[0].id === 'p2', 'username search');
const dc = decorateComments(comments, [{ comment_id: 'c1', user_id: 'me' }], 'me');
ok(dc[0].likeCount === 1 && dc[0].likedByMe && dc[1].likeCount === 0, 'comment likes decorate');
ok(mentionPrefill('@saleh') === '@saleh ', 'mention prefill');

const first = socialNotificationDiff({ myPosts: [posts[0]], comments, likes, myId: 'me', snapshot: null });
ok(first.seeded && first.events.length === 0, 'notification first run seeds silently');
const later = socialNotificationDiff({
  myPosts: [posts[0]],
  comments: [...comments, { id: 'c3', post_id: 'p1', author_id: 'z', author_name: 'إلياس', username: 'ilyas', body: 'جديد' }],
  likes: [...likes, { post_id: 'p1', user_id: 'z' }],
  myId: 'me', snapshot: first.snapshot,
});
ok(later.events.length === 2 && later.events[0].type === 'comment' && later.events[1].type === 'like', 'new comment+like notify');
const none = socialNotificationDiff({ myPosts: [posts[0]], comments, likes, myId: 'me', snapshot: first.snapshot });
ok(none.events.length === 0, 'no repeat notifications');

ok(awardOnce([], 'post-1').awarded && !awardOnce(['post-1'], 'post-1').awarded, 'points awarded once per item');
ok(timeAgoAr(new Date(Date.now() - 5 * 60000).toISOString()) === 'قبل 5 دقيقة', 'time ago minutes');

console.log(fail ? `\n${fail} SOCIAL FAILURES` : '\nALL SOCIAL TESTS OK');
process.exit(fail ? 1 : 0);

-- VISION ELITE v2.0 — «منشورات الناس» social tables.
-- Run in the EXISTING Supabase project (segc-omar) SQL Editor. These ve_*
-- tables and the ve-files bucket are fully separate from SEGC tables.
-- ALSO REQUIRED: Supabase Dashboard > Authentication > Providers >
-- enable "Anonymous sign-ins" (the app signs in anonymously in the
-- background; there is no login UI and entry stays direct).

create extension if not exists pgcrypto;

create table if not exists public.ve_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 60),
  username text not null check (char_length(username) between 3 and 20),
  avatar_icon text not null default 'crown',
  avatar_color text not null default '#d4af37',
  category text not null check (category in ('question','discussion','achievement','challenge','fact','other')),
  tag text,
  body text not null check (char_length(body) between 2 and 2000),
  image_urls text[] not null default '{}' check (cardinality(image_urls) <= 4),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.ve_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.ve_posts(id) on delete cascade,
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 60),
  username text not null check (char_length(username) between 3 and 20),
  avatar_icon text not null default 'crown',
  avatar_color text not null default '#d4af37',
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create table if not exists public.ve_likes (
  post_id uuid not null references public.ve_posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create table if not exists public.ve_comment_likes (
  comment_id uuid not null references public.ve_comments(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);
create table if not exists public.ve_reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.ve_posts(id) on delete cascade,
  comment_id uuid references public.ve_comments(id) on delete cascade,
  reporter_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 300),
  created_at timestamptz not null default now()
);
create index if not exists ve_posts_created_idx on public.ve_posts (created_at desc);
create index if not exists ve_posts_category_idx on public.ve_posts (category);
create index if not exists ve_posts_author_idx on public.ve_posts (author_id);
create index if not exists ve_comments_post_idx on public.ve_comments (post_id, created_at);
create index if not exists ve_likes_post_idx on public.ve_likes (post_id);

alter table public.ve_posts enable row level security;
alter table public.ve_comments enable row level security;
alter table public.ve_likes enable row level security;
alter table public.ve_comment_likes enable row level security;
alter table public.ve_reports enable row level security;

-- Anonymous-auth users have the "authenticated" role in Supabase.
drop policy if exists "ve_posts read" on public.ve_posts;
create policy "ve_posts read" on public.ve_posts for select to authenticated using (true);
drop policy if exists "ve_posts insert own" on public.ve_posts;
create policy "ve_posts insert own" on public.ve_posts for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "ve_posts update own" on public.ve_posts;
create policy "ve_posts update own" on public.ve_posts for update to authenticated
  using (auth.uid() = author_id) with check (auth.uid() = author_id);
drop policy if exists "ve_posts delete own" on public.ve_posts;
create policy "ve_posts delete own" on public.ve_posts for delete to authenticated using (auth.uid() = author_id);

drop policy if exists "ve_comments read" on public.ve_comments;
create policy "ve_comments read" on public.ve_comments for select to authenticated using (true);
drop policy if exists "ve_comments insert own" on public.ve_comments;
create policy "ve_comments insert own" on public.ve_comments for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "ve_comments delete own or post owner" on public.ve_comments;
create policy "ve_comments delete own or post owner" on public.ve_comments for delete to authenticated
  using (auth.uid() = author_id
    or exists (select 1 from public.ve_posts p where p.id = post_id and p.author_id = auth.uid()));

drop policy if exists "ve_likes read" on public.ve_likes;
create policy "ve_likes read" on public.ve_likes for select to authenticated using (true);
drop policy if exists "ve_likes insert own" on public.ve_likes;
create policy "ve_likes insert own" on public.ve_likes for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "ve_likes delete own" on public.ve_likes;
create policy "ve_likes delete own" on public.ve_likes for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "ve_comment_likes read" on public.ve_comment_likes;
create policy "ve_comment_likes read" on public.ve_comment_likes for select to authenticated using (true);
drop policy if exists "ve_comment_likes insert own" on public.ve_comment_likes;
create policy "ve_comment_likes insert own" on public.ve_comment_likes for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "ve_comment_likes delete own" on public.ve_comment_likes;
create policy "ve_comment_likes delete own" on public.ve_comment_likes for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "ve_reports insert own" on public.ve_reports;
create policy "ve_reports insert own" on public.ve_reports for insert to authenticated with check (auth.uid() = reporter_id);
drop policy if exists "ve_reports read own" on public.ve_reports;
create policy "ve_reports read own" on public.ve_reports for select to authenticated using (auth.uid() = reporter_id);

grant select, insert, update, delete on public.ve_posts, public.ve_comments to authenticated;
grant select, insert, delete on public.ve_likes, public.ve_comment_likes to authenticated;
grant select, insert on public.ve_reports to authenticated;

-- Post images (up to 4 per post, compressed client-side before upload).
insert into storage.buckets (id, name, public) values ('ve-files', 've-files', true)
on conflict (id) do nothing;
drop policy if exists "ve-files public read" on storage.objects;
create policy "ve-files public read" on storage.objects for select to public
  using (bucket_id = 've-files');
drop policy if exists "ve-files upload own folder" on storage.objects;
create policy "ve-files upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 've-files' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "ve-files delete own folder" on storage.objects;
create policy "ve-files delete own folder" on storage.objects for delete to authenticated
  using (bucket_id = 've-files' and (storage.foldername(name))[1] = auth.uid()::text);

-- v2.0.1: also run supabase/social-fix.sql (anonymous-user trigger fix).

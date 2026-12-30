-- VISION ELITE — Supabase (PostgreSQL) schema for the cloud phase.
-- Run in Supabase SQL Editor, then set VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
-- (GitHub repo: Settings > Secrets and variables > Actions).
-- Free tier exists; paid tiers may apply at large scale (100k questions, many users, file storage).

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null default 'user' check (role in ('admin','moderator','editor','user')),
  points int not null default 0,
  current_stage int not null default 1 check (current_stage between 1 and 100),
  master boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.questions (
  id text primary key,
  text text not null,
  options jsonb not null check (jsonb_array_length(options) = 4),
  correct int not null check (correct between 0 and 3),
  explanation text not null default '',
  category text not null,
  subcategory text not null,
  difficulty int not null check (difficulty between 1 and 10),
  source text not null,
  lang text not null default 'ar' check (lang in ('ar','fr','en')),
  published boolean not null default true,
  ai_generated boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists questions_cat_diff_idx on public.questions (category, difficulty, lang);
create unique index if not exists questions_text_lang_uidx on public.questions (lower(text), lang);

create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null,
  stage int,
  correct int not null, total int not null, points int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists results_user_time_idx on public.results (user_id, created_at desc);

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  opponent_id uuid references public.profiles(id) on delete set null,
  seed bigint not null, question_count int not null default 20,
  creator_score int, opponent_score int,
  status text not null default 'open' check (status in ('open','done','expired')),
  created_at timestamptz not null default now()
);

create table if not exists public.review_queue (
  id uuid primary key default gen_random_uuid(),
  payload jsonb not null,
  submitted_by uuid references public.profiles(id) on delete set null,
  ai_generated boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  question_id text not null,
  reason text not null,
  reported_by uuid references public.profiles(id) on delete set null,
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.questions enable row level security;
alter table public.results enable row level security;
alter table public.challenges enable row level security;
alter table public.review_queue enable row level security;
alter table public.reports enable row level security;

create policy "profiles readable" on public.profiles for select using (true);
create policy "own profile update" on public.profiles for update using (auth.uid() = id);
create policy "published questions readable" on public.questions for select using (published);
create policy "editors manage questions" on public.questions for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin','moderator','editor')));
create policy "own results" on public.results for all using (auth.uid() = user_id);
create policy "results readable for leaderboard" on public.results for select using (true);
create policy "challenges readable" on public.challenges for select using (true);
create policy "create challenge" on public.challenges for insert with check (auth.uid() = creator_id);
create policy "join challenge" on public.challenges for update using (true);
create policy "submit for review" on public.review_queue for insert with check (auth.uid() = submitted_by);
create policy "moderators review" on public.review_queue for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin','moderator','editor')));
create policy "submit report" on public.reports for insert with check (auth.uid() = reported_by);
create policy "moderators reports" on public.reports for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin','moderator')));

-- After creating your account, promote yourself to admin:
-- update public.profiles set role = 'admin' where id = '<your-user-uuid>';

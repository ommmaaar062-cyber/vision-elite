-- VISION ELITE v2.0.1 fix — run once in Supabase SQL Editor (project segc-omar).
-- Root cause: SEGC's handle_new_user() trigger inserts a profiles row using
-- split_part(new.email,'@',1) as username. Anonymous users (VISION ELITE
-- «منشورات الناس» silent sign-in) have NO email, so username becomes NULL,
-- violating profiles.username NOT NULL -> "Database error creating
-- anonymous user" (HTTP 500) -> app falls back to local-only posts.
-- Fix: skip SEGC profile creation for anonymous / email-less users.
-- SEGC student registration (username@users.segc.app synthetic email) is
-- unaffected.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(new.is_anonymous, false) or coalesce(new.email, '') = '' then
    return new; -- VISION ELITE anonymous user: no SEGC profile
  end if;
  insert into public.profiles (id, username, name, email, university, level, dept_id, specialty, role, active)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'username',''), split_part(new.email,'@',1)),
    coalesce(nullif(new.raw_user_meta_data->>'name',''), split_part(new.email,'@',1)),
    coalesce(new.email,''),
    coalesce(nullif(new.raw_user_meta_data->>'university',''), 'general'),
    coalesce(nullif(new.raw_user_meta_data->>'level',''), '1L'),
    coalesce(nullif(new.raw_user_meta_data->>'dept_id',''), 'economics'),
    coalesce(nullif(new.raw_user_meta_data->>'specialty',''), 'جذع مشترك'),
    'student', true
  )
  on conflict (id) do nothing;
  return new;
end $$;

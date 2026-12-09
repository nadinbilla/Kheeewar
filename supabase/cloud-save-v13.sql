-- Run once in the existing Kheewar Supabase project. Safe to rerun.
create table if not exists public.kheewar_saves_v13 (
  user_id uuid primary key references auth.users(id) on delete cascade,
  profile jsonb not null check (jsonb_typeof(profile) = 'object'),
  progress jsonb not null check (jsonb_typeof(progress) = 'object'),
  revision bigint not null default 0 check (revision >= 0),
  updated_at timestamptz not null default now()
);
alter table public.kheewar_saves_v13 enable row level security;
revoke all on public.kheewar_saves_v13 from anon, authenticated;
grant select, insert, update on public.kheewar_saves_v13 to authenticated;
drop policy if exists kheewar_save_read_own on public.kheewar_saves_v13;
drop policy if exists kheewar_save_insert_own on public.kheewar_saves_v13;
drop policy if exists kheewar_save_update_own on public.kheewar_saves_v13;
create policy kheewar_save_read_own on public.kheewar_saves_v13 for select to authenticated using ((select auth.uid()) = user_id and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false));
create policy kheewar_save_insert_own on public.kheewar_saves_v13 for insert to authenticated with check ((select auth.uid()) = user_id and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false));
create policy kheewar_save_update_own on public.kheewar_saves_v13 for update to authenticated using ((select auth.uid()) = user_id and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false)) with check ((select auth.uid()) = user_id and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false));

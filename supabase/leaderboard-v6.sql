-- Optional global leaderboard. Run in Supabase SQL Editor once.
-- The app uses anonymous Supabase auth for room membership. Local profiles and XP
-- are still browser-side; this is a community scoreboard, not a verified competition.
create table if not exists public.kheewar_leaderboard_v6 (
  owner_id uuid not null references auth.users(id) on delete cascade,
  profile_id text not null check (length(profile_id) between 1 and 100),
  display_name text not null check (length(display_name) between 1 and 50),
  xp integer not null check (xp between 0 and 10000000),
  updated_at timestamptz not null default now(),
  primary key (owner_id,profile_id)
);
alter table public.kheewar_leaderboard_v6 enable row level security;
revoke all on public.kheewar_leaderboard_v6 from anon, public;
grant select,insert,update on public.kheewar_leaderboard_v6 to authenticated;
drop policy if exists "rank read" on public.kheewar_leaderboard_v6;
create policy "rank read" on public.kheewar_leaderboard_v6 for select to authenticated using (true);
drop policy if exists "rank insert self" on public.kheewar_leaderboard_v6;
create policy "rank insert self" on public.kheewar_leaderboard_v6 for insert to authenticated with check (auth.uid()=owner_id);
drop policy if exists "rank update self" on public.kheewar_leaderboard_v6;
create policy "rank update self" on public.kheewar_leaderboard_v6 for update to authenticated using (auth.uid()=owner_id) with check (auth.uid()=owner_id);
create index if not exists kheewar_rank_v6_xp_idx on public.kheewar_leaderboard_v6 (xp desc,updated_at asc);

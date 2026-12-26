-- =============================================================================
-- The Wizarding Examinations Authority — Supabase Free-Tier Schema
-- Paste this entire file into your Supabase project's SQL Editor and click Run.
-- Enables: Auth profiles, O.W.L. exam history, Live Global House Cup ledger,
--          server-validated award_house_points() RPC, RLS, and Realtime.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  wizard_name text not null default 'First-Year Student'
    check (char_length(trim(wizard_name)) between 1 and 40),
  house text not null default 'gryffindor'
    check (house in ('gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff')),
  sorted boolean not null default false,
  wand text not null default 'Holly, 11", phoenix feather',
  patronus text not null default 'Undiscovered',
  house_points integer not null default 0 check (house_points >= 0),
  best_grades jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('owl', 'skeeter', 'quotes')),
  subject text,
  difficulty text,
  canon_filter text not null default 'all',
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  grade text check (grade in ('O', 'E', 'A', 'P', 'D', 'T')),
  points_awarded integer not null default 0 check (points_awarded between 0 and 500),
  created_at timestamptz not null default now()
);

create table if not exists public.house_points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  wizard_name text not null,
  house text not null check (house in ('gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff')),
  points integer not null check (points between 1 and 250),
  reason text not null check (char_length(reason) between 2 and 120),
  source_kind text not null default 'quiz'
    check (source_kind in ('owl', 'skeeter', 'quotes', 'snitch', 'riddle', 'sorting', 'bonus')),
  created_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_profiles_points on public.profiles (house_points desc);
create index if not exists idx_profiles_house on public.profiles (house);
create index if not exists idx_ledger_created on public.house_points_ledger (created_at desc);
create index if not exists idx_ledger_house on public.house_points_ledger (house);
create index if not exists idx_attempts_user on public.quiz_attempts (user_id, created_at desc);

-- -----------------------------------------------------------------------------
-- 2. Aggregated House Cup View (publicly readable)
-- -----------------------------------------------------------------------------

create or replace view public.house_totals as
select
  h.house,
  coalesce(sum(l.points), 0)::integer as total_points,
  count(distinct p.id)::integer as member_count
from (
  values ('gryffindor'), ('slytherin'), ('ravenclaw'), ('hufflepuff')
) as h(house)
left join public.house_points_ledger l on l.house = h.house
left join public.profiles p on p.house = h.house
group by h.house;

-- -----------------------------------------------------------------------------
-- 3. Auto-create Profile on Signup
-- -----------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  default_name text;
begin
  default_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'wizard_name'), ''),
    split_part(new.email, '@', 1),
    'New Student'
  );
  insert into public.profiles (id, wizard_name)
  values (new.id, left(default_name, 40))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 4. Server-Validated RPC to Award House Points (capped to prevent abuse)
-- -----------------------------------------------------------------------------

create or replace function public.award_house_points(
  p_points integer,
  p_reason text,
  p_source_kind text default 'owl',
  p_subject text default null,
  p_difficulty text default null,
  p_score integer default null,
  p_total integer default null,
  p_grade text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles%rowtype;
  v_capped integer;
  v_clean_reason text;
  v_new_grades jsonb;
  v_prev_grade text;
  v_grade_rank jsonb := '{"O":6,"E":5,"A":4,"P":3,"D":2,"T":1}'::jsonb;
begin
  if v_uid is null then
    raise exception 'Authentication required to award global House Points.';
  end if;

  if p_points <= 0 then
    raise exception 'Points must be positive.';
  end if;

  -- Per-event point cap for fair play on the free-tier community leaderboard
  v_capped := least(p_points, 200);
  v_clean_reason := left(coalesce(nullif(trim(p_reason), ''), 'Wizarding achievement'), 120);

  select * into v_profile from public.profiles where id = v_uid for update;
  if not found then
    insert into public.profiles (id, wizard_name) values (v_uid, 'Hogwarts Student')
    returning * into v_profile;
  end if;

  -- Update best O.W.L. grade if higher
  v_new_grades := coalesce(v_profile.best_grades, '{}'::jsonb);
  if p_subject is not null and p_grade is not null and p_grade in ('O','E','A','P','D','T') then
    v_prev_grade := v_new_grades ->> p_subject;
    if v_prev_grade is null or coalesce((v_grade_rank ->> p_grade)::int, 0) > coalesce((v_grade_rank ->> v_prev_grade)::int, 0) then
      v_new_grades := jsonb_set(v_new_grades, array[p_subject], to_jsonb(p_grade));
    end if;
  end if;

  update public.profiles
  set
    house_points = house_points + v_capped,
    best_grades = v_new_grades,
    updated_at = now()
  where id = v_uid;

  insert into public.house_points_ledger (user_id, wizard_name, house, points, reason, source_kind)
  values (v_uid, v_profile.wizard_name, v_profile.house, v_capped, v_clean_reason,
          case when p_source_kind in ('owl','skeeter','quotes','snitch','riddle','sorting','bonus')
               then p_source_kind else 'bonus' end);

  if p_score is not null and p_total is not null and p_total > 0 and p_source_kind in ('owl','skeeter','quotes') then
    insert into public.quiz_attempts (user_id, mode, subject, difficulty, score, total, grade, points_awarded)
    values (v_uid, p_source_kind, p_subject, p_difficulty, p_score, p_total, p_grade, v_capped);
  end if;

  return jsonb_build_object(
    'awarded', v_capped,
    'house', v_profile.house,
    'new_total', v_profile.house_points + v_capped
  );
end;
$$;

grant execute on function public.award_house_points(integer, text, text, text, text, integer, integer, text) to authenticated;

-- -----------------------------------------------------------------------------
-- 5. Row Level Security (RLS)
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.house_points_ledger enable row level security;

-- Profiles: public leaderboard read, self insert/update (direct point tampering blocked via column intent/UI + trigger)
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

drop policy if exists "Users can update own profile metadata" on public.profiles;
create policy "Users can update own profile metadata"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Prevent direct client-side edits to house_points (must go through award_house_points RPC)
create or replace function public.protect_house_points_column()
returns trigger
language plpgsql
as $$
begin
  if current_setting('role', true) = 'authenticated' and new.house_points <> old.house_points then
    new.house_points := old.house_points;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_protect_house_points on public.profiles;
create trigger trg_protect_house_points
  before update on public.profiles
  for each row execute function public.protect_house_points_column();

-- Quiz attempts: owner read only (writes go via award_house_points RPC)
drop policy if exists "Users can view own quiz attempts" on public.quiz_attempts;
create policy "Users can view own quiz attempts"
  on public.quiz_attempts for select
  using (auth.uid() = user_id);

-- House points ledger: public read for House Cup hourglasses & Great Hall dispatch
drop policy if exists "Ledger is publicly readable" on public.house_points_ledger;
create policy "Ledger is publicly readable"
  on public.house_points_ledger for select using (true);

-- -----------------------------------------------------------------------------
-- 6. Enable Realtime on House Cup Ledger
-- -----------------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'house_points_ledger'
  ) then
    alter publication supabase_realtime add table public.house_points_ledger;
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 7. Optional Founding Ledger Seed (gives the hourglasses starting life)
-- -----------------------------------------------------------------------------
insert into public.house_points_ledger (wizard_name, house, points, reason, source_kind)
select v.wizard_name, v.house, v.points, v.reason, 'bonus'
from (values
  ('Minerva McGonagall', 'gryffindor', 150, 'Opening term award — exemplary Transfiguration'),
  ('Filius Flitwick', 'ravenclaw', 150, 'Opening term award — flawless Levitation Charm'),
  ('Pomona Sprout', 'hufflepuff', 150, 'Opening term award — thriving Mandrake harvest'),
  ('Severus Snape', 'slytherin', 150, 'Opening term award — textbook Draught of Peace')
) as v(wizard_name, house, points, reason)
where not exists (select 1 from public.house_points_ledger limit 1);

-- -----------------------------------------------------------------------------
-- 8. Chocolate Frog Collector Cards Catalog & User Collection
-- -----------------------------------------------------------------------------

create table if not exists public.chocolate_frog_cards (
  id text primary key,
  card_number integer not null unique check (card_number > 0),
  name text not null,
  years text not null,
  title text not null,
  house text not null,
  distinction text not null,
  patronus text not null,
  rarity text not null check (rarity in ('common', 'uncommon', 'rare', 'ultra_rare')),
  rarity_lore text not null,
  portrait_quirk text not null,
  bio text not null,
  notable_facts jsonb not null default '[]'::jsonb,
  portrait_path text,
  accent_hex text not null default '#C9A24B',
  status text not null default 'queued' check (status in ('ready', 'queued')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cfc_number on public.chocolate_frog_cards (card_number asc);
create index if not exists idx_cfc_rarity on public.chocolate_frog_cards (rarity);
create index if not exists idx_cfc_status on public.chocolate_frog_cards (status);

create table if not exists public.user_card_collection (
  user_id uuid not null references public.profiles(id) on delete cascade,
  card_id text not null references public.chocolate_frog_cards(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, card_id)
);

alter table public.chocolate_frog_cards enable row level security;
alter table public.user_card_collection enable row level security;

drop policy if exists "Chocolate Frog cards are publicly readable" on public.chocolate_frog_cards;
create policy "Chocolate Frog cards are publicly readable"
  on public.chocolate_frog_cards for select using (true);

drop policy if exists "Users can view own card collection" on public.user_card_collection;
create policy "Users can view own card collection"
  on public.user_card_collection for select
  using (auth.uid() = user_id);

drop policy if exists "Users can add cards to own collection" on public.user_card_collection;
create policy "Users can add cards to own collection"
  on public.user_card_collection for insert
  with check (auth.uid() = user_id);

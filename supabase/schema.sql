-- ============================================================
-- Golf Charity Platform — Supabase SQL Schema
-- Run this entire file in Supabase → SQL Editor
-- ============================================================

-- ── 1. Extensions ────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── 2. Profiles (extends auth.users) ─────────────────────────
create table public.profiles (
  id                          uuid references auth.users on delete cascade primary key,
  email                       text,
  full_name                   text,
  avatar_url                  text,
  role                        text not null default 'subscriber'
                                check (role in ('subscriber','admin')),
  stripe_customer_id          text unique,
  subscription_status         text not null default 'inactive'
                                check (subscription_status in ('active','inactive','cancelled','past_due')),
  subscription_plan           text check (subscription_plan in ('monthly','yearly')),
  subscription_end_date       timestamptz,
  selected_charity_id         uuid,
  charity_contribution_percent int not null default 10
                                check (charity_contribution_percent >= 10 and charity_contribution_percent <= 100),
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

-- ── 3. Charities ─────────────────────────────────────────────
create table public.charities (
  id          uuid default gen_random_uuid() primary key,
  name        text not null,
  description text,
  image_url   text,
  website     text,
  is_featured boolean not null default false,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- FK: profiles → charities
alter table public.profiles
  add constraint fk_profiles_charity
  foreign key (selected_charity_id) references public.charities(id) on delete set null;

-- ── 4. Golf Scores ────────────────────────────────────────────
create table public.golf_scores (
  id         uuid default gen_random_uuid() primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  score      int  not null check (score >= 1 and score <= 45),
  played_at  date not null,
  created_at timestamptz not null default now()
);

create index idx_golf_scores_user_date on public.golf_scores (user_id, played_at desc);

-- ── 5. Draws ──────────────────────────────────────────────────
create table public.draws (
  id                  uuid default gen_random_uuid() primary key,
  month               int  not null check (month >= 1 and month <= 12),
  year                int  not null check (year >= 2024),
  draw_type           text not null default 'random'
                        check (draw_type in ('random','algorithmic')),
  winning_numbers     int[],
  status              text not null default 'pending'
                        check (status in ('pending','simulated','published')),
  jackpot_amount      numeric(10,2) not null default 0,
  pool_4match         numeric(10,2) not null default 0,
  pool_3match         numeric(10,2) not null default 0,
  rolled_over_jackpot numeric(10,2) not null default 0,
  created_at          timestamptz not null default now(),
  unique (month, year)
);

-- ── 6. Draw Entries ───────────────────────────────────────────
create table public.draw_entries (
  id          uuid default gen_random_uuid() primary key,
  draw_id     uuid not null references public.draws(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  numbers     int[] not null,
  match_count int  not null default 0,
  is_winner   boolean not null default false,
  prize_amount numeric(10,2) not null default 0,
  created_at  timestamptz not null default now(),
  unique (draw_id, user_id)
);

-- ── 7. Winners ────────────────────────────────────────────────
create table public.winners (
  id                  uuid default gen_random_uuid() primary key,
  draw_id             uuid not null references public.draws(id) on delete cascade,
  user_id             uuid not null references public.profiles(id) on delete cascade,
  match_type          text not null check (match_type in ('5-match','4-match','3-match')),
  prize_amount        numeric(10,2) not null,
  proof_url           text,
  verification_status text not null default 'pending'
                        check (verification_status in ('pending','approved','rejected')),
  payment_status      text not null default 'pending'
                        check (payment_status in ('pending','paid')),
  created_at          timestamptz not null default now()
);

-- ── 8. Subscription Events Log ────────────────────────────────
create table public.subscription_events (
  id             uuid default gen_random_uuid() primary key,
  user_id        uuid references public.profiles(id) on delete set null,
  stripe_event_id text unique,
  event_type     text not null,
  plan           text,
  amount         numeric(10,2),
  created_at     timestamptz not null default now()
);

-- ── 9. Row Level Security ─────────────────────────────────────
alter table public.profiles            enable row level security;
alter table public.golf_scores         enable row level security;
alter table public.charities           enable row level security;
alter table public.draws               enable row level security;
alter table public.draw_entries        enable row level security;
alter table public.winners             enable row level security;
alter table public.subscription_events enable row level security;

-- Profiles
create policy "Users can read own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "Admins can read all profiles"
  on public.profiles for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Golf scores
create policy "Users can read own scores"
  on public.golf_scores for select using (auth.uid() = user_id);
create policy "Users can insert own scores"
  on public.golf_scores for insert with check (auth.uid() = user_id);
create policy "Users can delete own scores"
  on public.golf_scores for delete using (auth.uid() = user_id);

-- Charities — public read
create policy "Anyone can view active charities"
  on public.charities for select using (is_active = true);

-- Draws — public read for published
create policy "Anyone can view published draws"
  on public.draws for select using (status = 'published');
create policy "Admins can view all draws"
  on public.draws for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Draw entries
create policy "Users can view own entries"
  on public.draw_entries for select using (auth.uid() = user_id);

-- Winners
create policy "Users can view own winnings"
  on public.winners for select using (auth.uid() = user_id);

-- ── 10. Functions & Triggers ──────────────────────────────────

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', null)
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Rolling 5-score enforcement
create or replace function public.enforce_score_limit()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_count int;
  v_oldest_id uuid;
begin
  select count(*) into v_count
  from public.golf_scores
  where user_id = new.user_id;

  if v_count >= 5 then
    select id into v_oldest_id
    from public.golf_scores
    where user_id = new.user_id
    order by played_at asc, created_at asc
    limit 1;

    delete from public.golf_scores where id = v_oldest_id;
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_golf_score_limit on public.golf_scores;
create trigger enforce_golf_score_limit
  before insert on public.golf_scores
  for each row execute function public.enforce_score_limit();

-- Auto-update updated_at
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- ── 11. Seed Data — Sample charities ─────────────────────────
insert into public.charities (name, description, website, is_featured, is_active) values
  ('Cancer Research UK',      'World''s leading cancer research charity. Funding life-saving research for 50+ years.',      'https://www.cancerresearchuk.org',  true,  true),
  ('Macmillan Cancer Support','Providing medical, emotional, practical and financial support to people with cancer.',        'https://www.macmillan.org.uk',      true,  true),
  ('British Heart Foundation','Fighting cardiovascular disease — the UK''s single biggest killer.',                          'https://www.bhf.org.uk',            false, true),
  ('Alzheimer''s Society',    'The UK''s leading dementia charity. Supporting people living with dementia.',                 'https://www.alzheimers.org.uk',     false, true),
  ('British Red Cross',       'Providing emergency response and disaster relief across the UK and internationally.',        'https://www.redcross.org.uk',       false, true),
  ('Oxfam',                   'A global movement of people working together to end the injustice of poverty.',              'https://www.oxfam.org.uk',          false, true),
  ('RNLI',                    'The Royal National Lifeboat Institution saves lives at sea around the UK and Ireland.',      'https://rnli.org',                  false, true),
  ('Age UK',                  'The UK''s leading charity for older people, providing vital support and services.',          'https://www.ageuk.org.uk',          false, true)
on conflict do nothing;

-- ── 12. Make first user admin (run after first signup) ────────
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'your@email.com';

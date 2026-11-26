-- GATE CSE Tracker - Supabase Postgres Schema & Row Level Security
-- Safe to run multiple times (idempotent).

create table if not exists public.user_tracker_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  progress_json jsonb not null default '{}'::jsonb,
  focus_json jsonb not null default '{}'::jsonb,
  prefs_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_tracker_state enable row level security;

drop policy if exists "Users can view own tracker state" on public.user_tracker_state;
create policy "Users can view own tracker state"
  on public.user_tracker_state
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own tracker state" on public.user_tracker_state;
create policy "Users can insert own tracker state"
  on public.user_tracker_state
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own tracker state" on public.user_tracker_state;
create policy "Users can update own tracker state"
  on public.user_tracker_state
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own tracker state" on public.user_tracker_state;
create policy "Users can delete own tracker state"
  on public.user_tracker_state
  for delete
  to authenticated
  using (auth.uid() = user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_tracker_state_updated_at on public.user_tracker_state;
create trigger trg_user_tracker_state_updated_at
  before update on public.user_tracker_state
  for each row
  execute function public.set_updated_at();

-- Minimal keepalive table for Vercel daily cron health checks (no user data)
create table if not exists public.app_health (
  id integer primary key default 1 check (id = 1),
  last_ping_at timestamptz not null default now()
);

alter table public.app_health enable row level security;

insert into public.app_health (id, last_ping_at)
values (1, now())
on conflict (id) do nothing;

-- Email-keyed initial progress seeds (strictly server/trigger-only, zero client policies)
create table if not exists public.account_seeds (
  email text primary key,
  display_name text,
  progress_json jsonb not null default '{}'::jsonb,
  focus_json jsonb not null default '{}'::jsonb,
  prefs_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.account_seeds enable row level security;

-- Explicit PostgREST / Supabase API grants (needed when running DDL via postgres pooler)
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on table public.user_tracker_state to authenticated, service_role;
grant select, insert, update, delete on table public.app_health to service_role;
grant all on table public.account_seeds to service_role;

-- Automatically create user_tracker_state row on signup/OAuth first login
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  seed_rec public.account_seeds%rowtype;
  clean_email text;
  fallback_name text;
begin
  clean_email := lower(coalesce(new.email, ''));
  fallback_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(clean_email, '@', 1), ''),
    'Aspirant'
  );

  select * into seed_rec
  from public.account_seeds
  where lower(email) = clean_email
  limit 1;

  if found then
    insert into public.user_tracker_state (
      user_id, email, display_name, progress_json, focus_json, prefs_json
    )
    values (
      new.id,
      clean_email,
      coalesce(nullif(seed_rec.display_name, ''), fallback_name),
      coalesce(seed_rec.progress_json, '{}'::jsonb),
      coalesce(seed_rec.focus_json, '{}'::jsonb),
      coalesce(seed_rec.prefs_json, '{}'::jsonb)
    )
    on conflict (user_id) do nothing;
  else
    insert into public.user_tracker_state (
      user_id, email, display_name, progress_json, focus_json, prefs_json
    )
    values (
      new.id,
      clean_email,
      fallback_name,
      '{}'::jsonb,
      '{}'::jsonb,
      '{}'::jsonb
    )
    on conflict (user_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_auth_user();


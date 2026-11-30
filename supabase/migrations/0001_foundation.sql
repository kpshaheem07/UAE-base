-- UAE Journey OS · Migration 0001 · Foundation
-- Run once in Supabase → SQL Editor.

-- 1. Profiles and settings
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);
create table public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'dark' check (theme in ('dark','light')),
  primary_currency text not null default 'AED',
  secondary_currency text not null default 'INR',
  updated_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id);
  insert into public.user_settings (user_id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Helper
create function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- 3. Core tables (more columns and tables arrive in later phases)
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null, industry text, website text, address text, emirate text,
  lat double precision, lng double precision,
  hr_name text, hr_email text, hr_phone text, notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  title text not null,
  status text not null default 'interested' check (status in
    ('interested','saved','applied','hr_contacted','interview_scheduled','interview_completed','selected','rejected','on_hold','no_response')),
  applied_on date, notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table public.interviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  application_id uuid references public.job_applications(id) on delete set null,
  position text, interview_date date not null, start_time time, end_time time,
  attendance_status text not null default 'scheduled' check (attendance_status in
    ('scheduled','attended','rescheduled','cancelled','missed')),
  result_status text not null default 'awaiting_result' check (result_status in
    ('awaiting_result','selected','rejected','second_round','on_hold','no_response')),
  notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null, description text,
  status text not null default 'pending' check (status in
    ('pending','in_progress','completed','postponed','cancelled')),
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  due_date date, completed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table public.financial_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null, currency text not null,
  opening_balance numeric(14,2) not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  account_id uuid references public.financial_accounts(id) on delete restrict,
  type text not null check (type in ('income','expense','transfer','refund')),
  name text not null,
  amount numeric(14,2) not null check (amount >= 0),
  currency text not null,
  exchange_rate_used numeric(18,8),
  tx_date date not null default current_date,
  category text, notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table public.saved_locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null, category text, address text,
  lat double precision not null, lng double precision not null, notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table public.journeys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text, journey_date date not null default current_date,
  path_type text not null default 'manual' check (path_type in ('gps','routed','manual')),
  notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null, category text, storage_path text,
  issue_date date, expiry_date date, notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 4. Indexes
create index on public.job_applications (user_id, status);
create index on public.interviews (user_id, interview_date);
create index on public.tasks (user_id, due_date);
create index on public.transactions (user_id, tx_date);

-- 5. Row Level Security + updated_at triggers
do $$
declare t text;
begin
  foreach t in array array['companies','job_applications','interviews','tasks',
    'financial_accounts','transactions','saved_locations','journeys','documents'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "own rows" on public.%I for all to authenticated
      using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('create trigger touch before update on public.%I
      for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

alter table public.profiles enable row level security;
create policy "own profile" on public.profiles for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
alter table public.user_settings enable row level security;
create policy "own settings" on public.user_settings for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

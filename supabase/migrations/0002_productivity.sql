-- Migration 0002 · Calendar, tasks, activities, habits, journal
alter table public.tasks
  add column if not exists category text,
  add column if not exists start_time time,
  add column if not exists end_time time,
  add column if not exists company_id uuid references public.companies(id) on delete set null;

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null, description text,
  activity_date date not null, start_time time, location_text text,
  cost numeric(14,2), status text not null default 'planned'
    check (status in ('planned','done','cancelled')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  log_date date not null,
  created_at timestamptz not null default now(),
  unique (habit_id, log_date)
);
create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  entry_date date not null default current_date,
  title text, category text, body text not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index on public.activities (user_id, activity_date);
create index on public.journal_entries (user_id, entry_date);

do $$
declare t text;
begin
  foreach t in array array['activities','habits','habit_logs','journal_entries'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "own rows" on public.%I for all to authenticated
      using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
  foreach t in array array['activities','habits','journal_entries'] loop
    execute format('create trigger touch before update on public.%I
      for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;
grant select, insert, update, delete on all tables in schema public to authenticated;

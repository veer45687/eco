create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'member' check (role in ('member','volunteer','organizer','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.volunteer_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  interests text[] not null default '{}',
  skills text,
  availability text,
  status text not null default 'submitted' check (status in ('submitted','under_review','approved','declined')),
  created_at timestamptz not null default now()
);

create table if not exists public.environmental_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  title text not null,
  description text not null,
  area text,
  status text not null default 'submitted' check (status in ('submitted','under_review','in_progress','resolved')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.volunteer_applications enable row level security;
alter table public.environmental_reports enable row level security;

create policy "Users can read own profile"
on public.profiles for select to authenticated
using (auth.uid() = id);

create policy "Users can create own profile"
on public.profiles for insert to authenticated
with check (auth.uid() = id);

create policy "Users can update own profile"
on public.profiles for update to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Users can submit own volunteer application"
on public.volunteer_applications for insert to authenticated
with check (auth.uid() = user_id);

create policy "Users can read own volunteer applications"
on public.volunteer_applications for select to authenticated
using (auth.uid() = user_id);

create policy "Users can submit own environmental report"
on public.environmental_reports for insert to authenticated
with check (auth.uid() = user_id);

create policy "Users can read own environmental reports"
on public.environmental_reports for select to authenticated
using (auth.uid() = user_id);

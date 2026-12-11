-- EcoHub database schema. Run this file in the Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'member' check (role in ('member','volunteer','organizer','admin')),
  city text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.has_ecohub_role(allowed_roles text[])
returns boolean language sql stable security definer set search_path = public
as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = any(allowed_roles));
$$;

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text not null,
  image_url text,
  benefits text[] not null default '{}',
  published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  program_id uuid references public.programs(id) on delete set null,
  title text not null,
  description text,
  venue text,
  event_date timestamptz not null,
  capacity integer check (capacity is null or capacity > 0),
  published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'registered' check (status in ('registered','attended','cancelled')),
  created_at timestamptz not null default now(),
  unique(event_id,user_id)
);

-- Serialize registrations per event and enforce publication, timing and capacity
-- in the database (not only in the browser).
create or replace function public.guard_event_registration()
returns trigger
language plpgsql
security definer
set search_path = public
as $ecohub_guard$
declare
  target_event public.events%rowtype;
  active_registrations integer;
begin
  if new.status <> 'registered' then
    return new;
  end if;

  select * into target_event
  from public.events
  where id = new.event_id
  for update;

  if not found or target_event.published is not true then
    raise exception 'This event is not open for registration.';
  end if;

  if target_event.event_date <= now() then
    raise exception 'Registration for this event has closed.';
  end if;

  if target_event.capacity is not null then
    select count(*) into active_registrations
    from public.event_registrations
    where event_id = new.event_id
      and status <> 'cancelled'
      and id <> new.id;

    if active_registrations >= target_event.capacity then
      raise exception 'This event has reached its registration capacity.';
    end if;
  end if;

  return new;
end;
$ecohub_guard$;

drop trigger if exists enforce_event_registration on public.event_registrations;
create trigger enforce_event_registration
before insert or update of event_id, status on public.event_registrations
for each row execute function public.guard_event_registration();

create table if not exists public.volunteer_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  contact_number text,
  city text,
  interests text[] not null default '{}',
  skills text,
  preferred_programs text,
  availability text,
  cleanliness_drives boolean not null default false,
  status text not null default 'submitted' check (status in ('submitted','under_review','approved','declined')),
  created_at timestamptz not null default now()
);

alter table public.volunteer_applications add column if not exists contact_number text;
alter table public.volunteer_applications add column if not exists city text;
alter table public.volunteer_applications add column if not exists preferred_programs text;
alter table public.volunteer_applications add column if not exists cleanliness_drives boolean not null default false;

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

create table if not exists public.contribution_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity text not null,
  quantity numeric,
  unit text,
  verified boolean not null default false,
  verified_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.programs enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.volunteer_applications enable row level security;
alter table public.environmental_reports enable row level security;
alter table public.contribution_records enable row level security;
alter table public.contact_messages enable row level security;

-- Profiles: users can view their own profile. Role changes are reserved for trusted SQL/admin operations.
drop policy if exists "Users can create own profile" on public.profiles;
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles for select to authenticated using (auth.uid() = id or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id and role = 'member' or auth.uid() = id and public.has_ecohub_role(array['admin','organizer']));

-- Public visitors can read only published programs/events.
drop policy if exists "Published programs are public" on public.programs;
create policy "Published programs are public" on public.programs for select using (published = true or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Organizers manage programs" on public.programs;
create policy "Organizers manage programs" on public.programs for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));

drop policy if exists "Published events are public" on public.events;
create policy "Published events are public" on public.events for select using (published = true or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Organizers manage events" on public.events;
create policy "Organizers manage events" on public.events for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));

drop policy if exists "Users manage own event registrations" on public.event_registrations;
drop policy if exists "Users read own event registrations" on public.event_registrations;
drop policy if exists "Users create own event registrations" on public.event_registrations;
drop policy if exists "Organizers manage event registrations" on public.event_registrations;
create policy "Users read own event registrations" on public.event_registrations for select to authenticated using (auth.uid() = user_id or public.has_ecohub_role(array['admin','organizer']));
create policy "Users create own event registrations" on public.event_registrations
for insert to authenticated
with check (
  auth.uid() = user_id
  and exists (
    select 1 from public.events e
    where e.id = event_registrations.event_id
      and e.published = true
      and e.event_date > now()
  )
);
create policy "Organizers manage event registrations" on public.event_registrations for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));

drop policy if exists "Users manage own volunteer applications" on public.volunteer_applications;
drop policy if exists "Users read own volunteer applications" on public.volunteer_applications;
drop policy if exists "Users submit own volunteer applications" on public.volunteer_applications;
drop policy if exists "Organizers manage volunteer applications" on public.volunteer_applications;
create policy "Users read own volunteer applications" on public.volunteer_applications for select to authenticated using (auth.uid() = user_id or public.has_ecohub_role(array['admin','organizer']));
create policy "Users submit own volunteer applications" on public.volunteer_applications for insert to authenticated with check (auth.uid() = user_id);
create policy "Organizers manage volunteer applications" on public.volunteer_applications for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));

drop policy if exists "Users manage own environmental reports" on public.environmental_reports;
drop policy if exists "Users read own environmental reports" on public.environmental_reports;
drop policy if exists "Users submit own environmental reports" on public.environmental_reports;
drop policy if exists "Organizers manage environmental reports" on public.environmental_reports;
create policy "Users read own environmental reports" on public.environmental_reports for select to authenticated using (auth.uid() = user_id or public.has_ecohub_role(array['admin','organizer']));
create policy "Users submit own environmental reports" on public.environmental_reports for insert to authenticated with check (auth.uid() = user_id);
create policy "Organizers manage environmental reports" on public.environmental_reports for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));

drop policy if exists "Users read own contributions" on public.contribution_records;
create policy "Users read own contributions" on public.contribution_records for select to authenticated using (auth.uid() = user_id or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Organizers manage contributions" on public.contribution_records;
create policy "Organizers manage contributions" on public.contribution_records for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));

drop policy if exists "Anyone can send a contact message" on public.contact_messages;
create policy "Anyone can send a contact message"
on public.contact_messages
for insert to anon, authenticated
with check (
  length(trim(name)) between 2 and 100
  and email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
  and length(trim(subject)) between 2 and 160
  and length(trim(message)) between 5 and 5000
);
grant insert on public.contact_messages to anon, authenticated;

drop policy if exists "Organizers read contact messages" on public.contact_messages;
create policy "Organizers read contact messages" on public.contact_messages for select to authenticated using (public.has_ecohub_role(array['admin','organizer']));

-- Indexes for the common listing, dashboard and organizer queries.
create index if not exists programs_published_created_idx
  on public.programs (published, created_at desc);
create index if not exists events_published_date_idx
  on public.events (published, event_date);
create index if not exists event_registrations_user_created_idx
  on public.event_registrations (user_id, created_at desc);
create index if not exists event_registrations_event_status_idx
  on public.event_registrations (event_id, status);
create index if not exists volunteer_applications_user_created_idx
  on public.volunteer_applications (user_id, created_at desc);
create index if not exists volunteer_applications_status_created_idx
  on public.volunteer_applications (status, created_at desc);
create index if not exists environmental_reports_user_created_idx
  on public.environmental_reports (user_id, created_at desc);
create index if not exists environmental_reports_status_created_idx
  on public.environmental_reports (status, created_at desc);
create index if not exists contribution_records_verified_activity_idx
  on public.contribution_records (verified, activity);

-- Backfill profiles for accounts that existed before this schema was installed.
insert into public.profiles (id, full_name)
select id, coalesce(raw_user_meta_data->>'full_name','')
from auth.users
on conflict (id) do nothing;

create or replace function public.get_public_impact()
returns jsonb
language sql
stable
security definer
set search_path = public
as $ecohub$
  select jsonb_build_object(
    'verified_actions', (select count(*) from public.contribution_records where verified = true),
    'tree_records', (select count(*) from public.contribution_records where verified = true and lower(activity) like '%tree%'),
    'waste_records', (select count(*) from public.contribution_records where verified = true and lower(activity) like '%waste%'),
    'approved_volunteers', (select count(*) from public.volunteer_applications where status = 'approved')
  );
$ecohub$;

grant execute on function public.get_public_impact() to anon, authenticated;

-- Add the first admin safely after creating your account, by running:
-- update public.profiles set role = 'admin' where id = 'YOUR_AUTH_USER_UUID';

  and length(trim(subject)) between 2 and 160
  and length(trim(message)) between 5 and 5000
);
grant insert on public.contact_messages to anon, authenticated;
drop policy if exists "Organizers read contact messages" on public.contact_messages;
create policy "Organizers read contact messages" on public.contact_messages for select to authenticated using (public.has_ecohub_role(array['admin','organizer']));

-- Indexes for the common listing, dashboard and organizer queries.
create index if not exists programs_published_created_idx
  on public.programs (published, created_at desc);
create index if not exists events_published_date_idx
  on public.events (published, event_date);
create index if not exists event_registrations_user_created_idx
  on public.event_registrations (user_id, created_at desc);
create index if not exists event_registrations_event_status_idx
  on public.event_registrations (event_id, status);
create index if not exists volunteer_applications_user_created_idx
  on public.volunteer_applications (user_id, created_at desc);
create index if not exists volunteer_applications_status_created_idx
  on public.volunteer_applications (status, created_at desc);
create index if not exists environmental_reports_user_created_idx
  on public.environmental_reports (user_id, created_at desc);
create index if not exists environmental_reports_status_created_idx
  on public.environmental_reports (status, created_at desc);
create index if not exists contribution_records_verified_activity_idx
  on public.contribution_records (verified, activity);

-- Backfill profiles for accounts that existed before this schema was installed.
insert into public.profiles (id, full_name)
select id, coalesce(raw_user_meta_data->>'full_name','')
from auth.users
on conflict (id) do nothing;

create or replace function public.get_public_impact()
returns jsonb
language sql
stable
security definer
set search_path = public
as $ecohub$
  select jsonb_build_object(
    'verified_actions', (select count(*) from public.contribution_records where verified = true),
    'tree_records', (select count(*) from public.contribution_records where verified = true and lower(activity) like '%tree%'),
    'waste_records', (select count(*) from public.contribution_records where verified = true and lower(activity) like '%waste%'),
    'approved_volunteers', (select count(*) from public.volunteer_applications where status = 'approved')
  );
$ecohub$;

grant execute on function public.get_public_impact() to anon, authenticated;

-- Add the first admin safely after creating your account, by running:
-- update public.profiles set role = 'admin' where id = 'YOUR_AUTH_USER_UUID';

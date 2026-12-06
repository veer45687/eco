-- EcoHub advanced ecosystem foundation.
-- Additive and re-runnable migration. Apply after supabase/schema.sql.
create extension if not exists pgcrypto;

alter table public.profiles
  add column if not exists preferred_language text not null default 'en' check (preferred_language in ('en','hi')),
  add column if not exists interests text[] not null default '{}',
  add column if not exists skills text[] not null default '{}',
  add column if not exists availability text,
  add column if not exists location_label text,
  add column if not exists notification_preferences jsonb not null default '{"email":true,"events":true,"challenges":true,"community":true}'::jsonb;

alter table public.environmental_reports
  add column if not exists photo_path text,
  add column if not exists latitude double precision,
  add column if not exists longitude double precision,
  add column if not exists resolution_note text;
alter table public.environmental_reports
  drop constraint if exists environmental_reports_status_check;
alter table public.environmental_reports
  add constraint environmental_reports_status_check
  check (status in ('submitted','under_review','in_progress','resolved','rejected'));

alter table public.events
  add column if not exists latitude double precision,
  add column if not exists longitude double precision,
  add column if not exists category text,
  add column if not exists reminder_enabled boolean not null default true;

create table if not exists public.eco_points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  points integer not null check (points > 0 and points <= 10000),
  reason text not null,
  source_type text not null check (source_type in ('contribution','challenge','organizer_adjustment')),
  source_id uuid,
  awarded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(source_type, source_id)
);

create table if not exists public.eco_challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  points integer not null default 10 check (points between 1 and 500),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  cadence text not null default 'daily' check (cadence in ('daily','weekly','monthly','one_time')),
  published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.challenge_completions (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.eco_challenges(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  evidence_note text,
  evidence_path text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique(challenge_id,user_id)
);

create table if not exists public.eco_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  group_type text not null check (group_type in ('school','college','ngo','community','other')),
  city text,
  contact_email text,
  created_by uuid not null references auth.users(id) on delete cascade,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.eco_group_members (
  group_id uuid not null references public.eco_groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  member_role text not null default 'member' check (member_role in ('member','coordinator')),
  status text not null default 'pending' check (status in ('pending','approved','left')),
  created_at timestamptz not null default now(),
  primary key(group_id,user_id)
);

create table if not exists public.eco_locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('cleanliness_drive','recycling_centre','tree_plantation','ngo','waste_facility','community_project')),
  description text,
  address text not null,
  city text,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  external_url text,
  verified boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 100),
  description text not null check (char_length(description) between 10 and 2000),
  category text not null,
  condition text not null default 'good' check (condition in ('new','good','usable','materials')),
  photo_path text,
  city text,
  contact_method text not null default 'in_app' check (contact_method in ('in_app','email')),
  status text not null default 'pending' check (status in ('pending','approved','rejected','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null,
  category text not null,
  language text not null default 'en' check (language in ('en','hi')),
  content text not null,
  resource_url text,
  published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.eco_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  category text not null default 'community',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.eco_certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id uuid references public.events(id) on delete set null,
  title text not null,
  certificate_code text not null unique,
  issued_by uuid references auth.users(id) on delete set null,
  issued_at timestamptz not null default now()
);

create table if not exists public.eco_gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_path text not null,
  event_id uuid references public.events(id) on delete set null,
  uploaded_by uuid not null references auth.users(id) on delete cascade,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.eco_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists eco_points_user_created_idx on public.eco_points_ledger(user_id,created_at desc);
create index if not exists eco_challenges_active_idx on public.eco_challenges(published,starts_at,ends_at);
create index if not exists challenge_completions_review_idx on public.challenge_completions(status,created_at desc);
create index if not exists eco_locations_category_city_idx on public.eco_locations(category,city);
create index if not exists marketplace_status_created_idx on public.marketplace_listings(status,created_at desc);
create index if not exists notifications_user_created_idx on public.eco_notifications(user_id,created_at desc);
create index if not exists certificates_user_issued_idx on public.eco_certificates(user_id,issued_at desc);
create index if not exists gallery_approved_created_idx on public.eco_gallery(approved,created_at desc);

alter table public.eco_points_ledger enable row level security;
alter table public.eco_challenges enable row level security;
alter table public.challenge_completions enable row level security;
alter table public.eco_groups enable row level security;
alter table public.eco_group_members enable row level security;
alter table public.eco_locations enable row level security;
alter table public.marketplace_listings enable row level security;
alter table public.learning_resources enable row level security;
alter table public.eco_notifications enable row level security;
alter table public.eco_certificates enable row level security;
alter table public.eco_gallery enable row level security;
alter table public.eco_announcements enable row level security;

-- Public, read-only discovery surfaces.
drop policy if exists "Published challenges are visible" on public.eco_challenges;
create policy "Published challenges are visible" on public.eco_challenges for select using (published = true or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Published learning resources are visible" on public.learning_resources;
create policy "Published learning resources are visible" on public.learning_resources for select using (published = true or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Organizers manage challenges" on public.eco_challenges;
create policy "Organizers manage challenges" on public.eco_challenges for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Organizers manage learning resources" on public.learning_resources;
create policy "Organizers manage learning resources" on public.learning_resources for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Verified locations are visible" on public.eco_locations;
create policy "Verified locations are visible" on public.eco_locations for select using (verified = true or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Approved groups are visible" on public.eco_groups;
create policy "Approved groups are visible" on public.eco_groups for select using (approved = true or created_by = auth.uid() or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Approved marketplace listings are visible" on public.marketplace_listings;
create policy "Approved marketplace listings are visible" on public.marketplace_listings for select using (status = 'approved' or user_id = auth.uid() or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Approved gallery is visible" on public.eco_gallery;
create policy "Approved gallery is visible" on public.eco_gallery for select using (approved = true or uploaded_by = auth.uid() or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Published announcements are visible" on public.eco_announcements;
create policy "Published announcements are visible" on public.eco_announcements for select using (published = true or public.has_ecohub_role(array['admin','organizer']));

-- User-owned records and organizer review.
drop policy if exists "Users read own points" on public.eco_points_ledger;
create policy "Users read own points" on public.eco_points_ledger for select to authenticated using (user_id = auth.uid() or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Organizers award points" on public.eco_points_ledger;
create policy "Organizers award points" on public.eco_points_ledger for insert to authenticated with check (public.has_ecohub_role(array['admin','organizer']) and awarded_by = auth.uid());
drop policy if exists "Users read own challenge completions" on public.challenge_completions;
create policy "Users read own challenge completions" on public.challenge_completions for select to authenticated using (user_id = auth.uid() or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Users submit challenge evidence" on public.challenge_completions;
create policy "Users submit challenge evidence" on public.challenge_completions for insert to authenticated with check (user_id = auth.uid() and status = 'pending');
drop policy if exists "Organizers review challenge evidence" on public.challenge_completions;
create policy "Organizers review challenge evidence" on public.challenge_completions for update to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']) and reviewed_by = auth.uid());
drop policy if exists "Group creators manage groups" on public.eco_groups;
create policy "Group creators manage groups" on public.eco_groups for insert to authenticated with check (created_by = auth.uid());
drop policy if exists "Organizers manage groups" on public.eco_groups;
create policy "Organizers manage groups" on public.eco_groups for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Users manage own group membership" on public.eco_group_members;
create policy "Users manage own group membership" on public.eco_group_members for all to authenticated using (user_id = auth.uid() or public.has_ecohub_role(array['admin','organizer'])) with check ((user_id = auth.uid() and member_role = 'member' and status in ('pending','left')) or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Organizers manage locations" on public.eco_locations;
create policy "Organizers manage locations" on public.eco_locations for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Users create own marketplace listings" on public.marketplace_listings;
create policy "Users create own marketplace listings" on public.marketplace_listings for insert to authenticated with check (user_id = auth.uid() and status = 'pending');
drop policy if exists "Users update own pending listings" on public.marketplace_listings;
create policy "Users update own pending listings" on public.marketplace_listings for update to authenticated using (user_id = auth.uid() and status in ('pending','rejected')) with check (user_id = auth.uid() and status in ('pending','rejected'));
drop policy if exists "Organizers moderate marketplace listings" on public.marketplace_listings;
create policy "Organizers moderate marketplace listings" on public.marketplace_listings for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Users read own notifications" on public.eco_notifications;
create policy "Users read own notifications" on public.eco_notifications for select to authenticated using (user_id = auth.uid());
drop policy if exists "Users update own notifications" on public.eco_notifications;
create policy "Users update own notifications" on public.eco_notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "Organizers send notifications" on public.eco_notifications;
create policy "Organizers send notifications" on public.eco_notifications for insert to authenticated with check (public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Users read own certificates" on public.eco_certificates;
create policy "Users read own certificates" on public.eco_certificates for select to authenticated using (user_id = auth.uid() or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Organizers issue certificates" on public.eco_certificates;
create policy "Organizers issue certificates" on public.eco_certificates for insert to authenticated with check (public.has_ecohub_role(array['admin','organizer']) and issued_by = auth.uid());
drop policy if exists "Users submit gallery photos" on public.eco_gallery;
create policy "Users submit gallery photos" on public.eco_gallery for insert to authenticated with check (uploaded_by = auth.uid() and approved = false);
drop policy if exists "Organizers moderate gallery" on public.eco_gallery;
create policy "Organizers moderate gallery" on public.eco_gallery for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Organizers manage announcements" on public.eco_announcements;
create policy "Organizers manage announcements" on public.eco_announcements for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));

-- A completion earns points only after an organizer approves it. The unique
-- source constraint makes the award idempotent if the review is retried.
create or replace function public.award_challenge_points()
returns trigger language plpgsql security definer set search_path = public
as $ecohub_award$
declare challenge_points integer;
begin
  if new.status = 'approved' and (tg_op = 'INSERT' or old.status is distinct from 'approved') then
    select points into challenge_points from public.eco_challenges where id = new.challenge_id and published = true;
    if challenge_points is not null then
      insert into public.eco_points_ledger(user_id,points,reason,source_type,source_id,awarded_by)
      values(new.user_id,challenge_points,'Approved challenge: '||coalesce((select title from public.eco_challenges where id=new.challenge_id),'Eco challenge'),'challenge',new.id,new.reviewed_by)
      on conflict (source_type,source_id) do nothing;
    end if;
  end if;
  return new;
end;
$ecohub_award$;
drop trigger if exists award_points_after_challenge_review on public.challenge_completions;
create trigger award_points_after_challenge_review
after insert or update of status on public.challenge_completions
for each row execute function public.award_challenge_points();

-- Contribution points are similarly issued only on the transition to verified.
create or replace function public.award_verified_contribution_points()
returns trigger language plpgsql security definer set search_path = public
as $ecohub_contribution$
begin
  if new.verified = true and (tg_op = 'INSERT' or old.verified is distinct from true) then
    insert into public.eco_points_ledger(user_id,points,reason,source_type,source_id,awarded_by)
    values(new.user_id,10,'Verified contribution: '||new.activity,'contribution',new.id,new.verified_by)
    on conflict (source_type,source_id) do nothing;
  end if;
  return new;
end;
$ecohub_contribution$;
drop trigger if exists award_points_after_contribution_verification on public.contribution_records;
create trigger award_points_after_contribution_verification
after insert or update of verified on public.contribution_records
for each row execute function public.award_verified_contribution_points();

-- Prevent a volunteer from approving their own challenge evidence or changing
-- its status directly; only an organizer can set reviewed fields.
create or replace function public.guard_challenge_review()
returns trigger language plpgsql security definer set search_path = public
as $ecohub_review$
begin
  if tg_op = 'UPDATE' and not public.has_ecohub_role(array['admin','organizer']) then
    raise exception 'Only an organizer can review challenge evidence.';
  end if;
  if new.status <> 'pending' and not public.has_ecohub_role(array['admin','organizer']) then
    raise exception 'Challenge evidence must be reviewed by an organizer.';
  end if;
  if new.status = 'approved' and new.reviewed_by is null then
    raise exception 'A reviewer is required for approval.';
  end if;
  return new;
end;
$ecohub_review$;
drop trigger if exists guard_challenge_review_before_write on public.challenge_completions;
create trigger guard_challenge_review_before_write
before insert or update on public.challenge_completions
for each row execute function public.guard_challenge_review();

-- Private storage buckets. Objects remain private; access is mediated by
-- authenticated user ownership and organizer role policies.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values
 ('ecohub-report-evidence','ecohub-report-evidence',false,5242880,array['image/jpeg','image/png','image/webp']),
 ('ecohub-marketplace','ecohub-marketplace',false,5242880,array['image/jpeg','image/png','image/webp']),
 ('ecohub-gallery','ecohub-gallery',false,8388608,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "Users upload report evidence to own folder" on storage.objects;
create policy "Users upload report evidence to own folder" on storage.objects for insert to authenticated
with check (bucket_id = 'ecohub-report-evidence' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users read own report evidence" on storage.objects;
create policy "Users read own report evidence" on storage.objects for select to authenticated
using (bucket_id = 'ecohub-report-evidence' and ((storage.foldername(name))[1] = auth.uid()::text or public.has_ecohub_role(array['admin','organizer'])));
drop policy if exists "Users upload marketplace photos to own folder" on storage.objects;
create policy "Users upload marketplace photos to own folder" on storage.objects for insert to authenticated
with check (bucket_id = 'ecohub-marketplace' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Approved marketplace photos are readable by signed-in users" on storage.objects;
create policy "Approved marketplace photos are readable by signed-in users" on storage.objects for select to authenticated
using (bucket_id = 'ecohub-marketplace' and (
  (storage.foldername(name))[1] = auth.uid()::text
  or public.has_ecohub_role(array['admin','organizer'])
  or exists(select 1 from public.marketplace_listings l where l.photo_path = name and l.status = 'approved')
));
drop policy if exists "Users upload gallery photos to own folder" on storage.objects;
create policy "Users upload gallery photos to own folder" on storage.objects for insert to authenticated
with check (bucket_id = 'ecohub-gallery' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Organizers review gallery photos" on storage.objects;
create policy "Organizers review gallery photos" on storage.objects for select to authenticated
using (bucket_id = 'ecohub-gallery' and (
  (storage.foldername(name))[1] = auth.uid()::text
  or public.has_ecohub_role(array['admin','organizer'])
  or exists(select 1 from public.eco_gallery g where g.image_path = name and g.approved = true)
));

-- Dashboard RPC returns only the signed-in user's verified aggregates.
create or replace function public.get_my_eco_summary()
returns jsonb language sql stable security invoker set search_path = public
as $ecohub_summary$
  select jsonb_build_object(
    'eco_points', coalesce((select sum(points) from public.eco_points_ledger where user_id=auth.uid()),0),
    'verified_contributions', coalesce((select count(*) from public.contribution_records where user_id=auth.uid() and verified=true),0),
    'volunteer_hours', coalesce((select sum(quantity) from public.contribution_records where user_id=auth.uid() and verified=true and lower(activity) like '%volunteer%hour%'),0),
    'trees_planted', coalesce((select sum(quantity) from public.contribution_records where user_id=auth.uid() and verified=true and lower(activity) like '%tree%'),0),
    'waste_recycled', coalesce((select sum(quantity) from public.contribution_records where user_id=auth.uid() and verified=true and lower(activity) like '%recycl%'),0),
    'water_saved', coalesce((select sum(quantity) from public.contribution_records where user_id=auth.uid() and verified=true and lower(activity) like '%water%'),0),
    'programs_attended', coalesce((select count(*) from public.event_registrations where user_id=auth.uid() and status='attended'),0)
  );
$ecohub_summary$;
grant execute on function public.get_my_eco_summary() to authenticated;


-- Preference-aware in-app notifications. These are database records, not push
-- notifications or email; delivery channels can be connected separately.
create or replace function public.create_eco_notification(
  p_user_id uuid,
  p_title text,
  p_message text,
  p_category text,
  p_preference_key text
)
returns void
language plpgsql
security definer
set search_path = public
as $ecohub_notify$
begin
  insert into public.eco_notifications(user_id,title,message,category)
  select p_user_id,p_title,p_message,p_category
  from public.profiles
  where id=p_user_id
    and coalesce(notification_preferences->>p_preference_key,'true') <> 'false';
end;
$ecohub_notify$;
revoke all on function public.create_eco_notification(uuid,text,text,text,text) from public, anon, authenticated;

create or replace function public.notify_event_registration()
returns trigger language plpgsql security definer set search_path = public
as $ecohub_event_notice$
declare event_title text;
begin
  if new.status='registered' then
    select title into event_title from public.events where id=new.event_id;
    perform public.create_eco_notification(new.user_id,'Registration confirmed',coalesce(event_title,'Your EcoHub event')||' registration is confirmed.','event','events');
  end if;
  return new;
end;
$ecohub_event_notice$;
drop trigger if exists eco_notify_event_registration on public.event_registrations;
create trigger eco_notify_event_registration after insert on public.event_registrations
for each row execute function public.notify_event_registration();

create or replace function public.notify_application_status()
returns trigger language plpgsql security definer set search_path = public
as $ecohub_application_notice$
begin
  if new.status is distinct from old.status then
    perform public.create_eco_notification(new.user_id,'Volunteer application update','Your volunteer application status is now: '||new.status||'.','community','community');
  end if;
  return new;
end;
$ecohub_application_notice$;
drop trigger if exists eco_notify_application_status on public.volunteer_applications;
create trigger eco_notify_application_status after update of status on public.volunteer_applications
for each row execute function public.notify_application_status();

create or replace function public.notify_report_status()
returns trigger language plpgsql security definer set search_path = public
as $ecohub_report_notice$
begin
  if new.status is distinct from old.status then
    perform public.create_eco_notification(new.user_id,'Environmental report update','Your report "'||new.title||'" is now: '||new.status||'.','report','community');
  end if;
  return new;
end;
$ecohub_report_notice$;
drop trigger if exists eco_notify_report_status on public.environmental_reports;
create trigger eco_notify_report_status after update of status on public.environmental_reports
for each row execute function public.notify_report_status();

create or replace function public.notify_challenge_review()
returns trigger language plpgsql security definer set search_path = public
as $ecohub_challenge_notice$
declare challenge_title text;
begin
  if new.status is distinct from old.status then
    select title into challenge_title from public.eco_challenges where id=new.challenge_id;
    perform public.create_eco_notification(new.user_id,'Challenge evidence reviewed',coalesce(challenge_title,'Your challenge')||' evidence was '||new.status||'.','challenge','challenges');
  end if;
  return new;
end;
$ecohub_challenge_notice$;
drop trigger if exists eco_notify_challenge_review on public.challenge_completions;
create trigger eco_notify_challenge_review after update of status on public.challenge_completions
for each row execute function public.notify_challenge_review();

create or replace function public.notify_published_announcement()
returns trigger language plpgsql security definer set search_path = public
as $ecohub_announcement_notice$
begin
  if new.published = true and (tg_op='INSERT' or old.published is distinct from true) then
    insert into public.eco_notifications(user_id,title,message,category)
    select id,new.title,new.body,'community'
    from public.profiles
    where coalesce(notification_preferences->>'community','true') <> 'false';
  end if;
  return new;
end;
$ecohub_announcement_notice$;
drop trigger if exists eco_notify_published_announcement on public.eco_announcements;
create trigger eco_notify_published_announcement after insert or update of published on public.eco_announcements
for each row execute function public.notify_published_announcement();


create table if not exists public.eco_daily_slogans (
  id uuid primary key default gen_random_uuid(),
  slogan text not null check (char_length(slogan) between 8 and 240),
  active_date date not null,
  published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(active_date)
);
alter table public.eco_daily_slogans enable row level security;
drop policy if exists "Published daily slogans are public" on public.eco_daily_slogans;
create policy "Published daily slogans are public" on public.eco_daily_slogans for select using (published = true or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Organizers manage daily slogans" on public.eco_daily_slogans;
create policy "Organizers manage daily slogans" on public.eco_daily_slogans for all to authenticated using (public.has_ecohub_role(array['admin','organizer'])) with check (public.has_ecohub_role(array['admin','organizer']));
create index if not exists eco_daily_slogans_date_idx on public.eco_daily_slogans(active_date desc,published);

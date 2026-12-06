-- EcoHub verified drive impact dashboard.
-- Run after supabase/schema.sql and supabase/advanced_features.sql.
create table if not exists public.drive_impact_records (
  id uuid primary key default gen_random_uuid(),
  drive_name text not null check (length(trim(drive_name)) between 3 and 120),
  category text not null,
  area text not null check (length(trim(area)) between 2 and 120),
  event_date date not null,
  people_reached integer not null default 0 check (people_reached >= 0),
  waste_collected_kg numeric(12,2) not null default 0 check (waste_collected_kg >= 0),
  trees_planted integer not null default 0 check (trees_planted >= 0),
  water_saved_litres numeric(14,2) not null default 0 check (water_saved_litres >= 0),
  notes text,
  verified boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.drive_impact_records enable row level security;

drop policy if exists "Public can read verified drive impact" on public.drive_impact_records;
create policy "Public can read verified drive impact"
  on public.drive_impact_records for select to anon, authenticated
  using (verified = true or public.has_ecohub_role(array['admin','organizer']));

drop policy if exists "Organizers can add drive impact" on public.drive_impact_records;
create policy "Organizers can add drive impact"
  on public.drive_impact_records for insert to authenticated
  with check (public.has_ecohub_role(array['admin','organizer']) and created_by = auth.uid());

drop policy if exists "Organizers can verify drive impact" on public.drive_impact_records;
create policy "Organizers can verify drive impact"
  on public.drive_impact_records for update to authenticated
  using (public.has_ecohub_role(array['admin','organizer']))
  with check (public.has_ecohub_role(array['admin','organizer']));

grant select on public.drive_impact_records to anon, authenticated;
grant insert, update on public.drive_impact_records to authenticated;

create index if not exists drive_impact_verified_date_idx
  on public.drive_impact_records (verified, event_date desc);
create index if not exists drive_impact_area_idx
  on public.drive_impact_records (area);

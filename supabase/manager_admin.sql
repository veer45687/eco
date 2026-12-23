-- EcoHub manager role and secure account administration.
-- Run after schema.sql and repair_profiles.sql.
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('member','volunteer','organizer','admin','manager'));
create or replace function public.has_ecohub_role(allowed_roles text[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles where id = auth.uid()
      and (role = any(allowed_roles) or (role = 'manager' and ('admin' = any(allowed_roles) or 'organizer' = any(allowed_roles))))
  );
$$;
revoke all on function public.has_ecohub_role(text[]) from public;
grant execute on function public.has_ecohub_role(text[]) to anon, authenticated;

create table if not exists public.manager_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  target_user_id uuid references auth.users(id) on delete set null,
  action text not null check (action in ('set_role','suspend_access','restore_access')),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.manager_audit_logs enable row level security;
revoke all on public.manager_audit_logs from anon, authenticated;
grant all on public.manager_audit_logs to service_role;
create index if not exists manager_audit_logs_created_idx on public.manager_audit_logs(created_at desc);
create index if not exists manager_audit_logs_target_idx on public.manager_audit_logs(target_user_id,created_at desc);
-- Bootstrap the first trusted manager after normal sign-up:
-- update public.profiles set role = 'manager' where id = 'YOUR_AUTH_USER_UUID';

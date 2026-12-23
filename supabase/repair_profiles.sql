-- Repair/bootstrap EcoHub profiles and role helper.
-- Safe to run when public.profiles is missing or already exists.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'member',
  city text,
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists role text not null default 'member';
alter table public.profiles add column if not exists city text;
alter table public.profiles add column if not exists created_at timestamptz not null default now();
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('member','volunteer','organizer','admin','manager'));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name','')) on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
insert into public.profiles (id, full_name) select id, coalesce(raw_user_meta_data->>'full_name','') from auth.users on conflict (id) do nothing;

create or replace function public.has_ecohub_role(allowed_roles text[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles where id = auth.uid()
      and (role = any(allowed_roles) or (role = 'manager' and ('admin' = any(allowed_roles) or 'organizer' = any(allowed_roles))))
  );
$$;
revoke all on function public.has_ecohub_role(text[]) from public;
grant execute on function public.has_ecohub_role(text[]) to anon, authenticated;

alter table public.profiles enable row level security;
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles for select to authenticated using (auth.uid() = id or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update to authenticated using (auth.uid() = id)
with check (auth.uid() = id and (role = 'member' or public.has_ecohub_role(array['admin','organizer'])));
grant select, update on public.profiles to authenticated;

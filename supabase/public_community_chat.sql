-- EcoHub public community discussion board.
-- Run once in Supabase SQL Editor after supabase/schema.sql.
create table if not exists public.eco_public_messages (
 id uuid primary key default gen_random_uuid(),
 parent_id uuid references public.eco_public_messages(id) on delete cascade,
 title text,
 category text check(category is null or category in ('environment','cleanliness','water','roads','safety','education','social','ideas')),
 area text check(area is null or length(area)<=120),
 content text not null check(length(trim(content)) between 1 and 3000),
 author_id uuid not null references auth.users(id) on delete cascade,
 author_name text not null check(length(trim(author_name)) between 1 and 80),
 status text not null default 'published' check(status in ('published','hidden')),
 created_at timestamptz not null default now(),
 constraint eco_public_message_shape check(
  (parent_id is null and title is not null and length(trim(title)) between 3 and 120 and category is not null)
  or (parent_id is not null and title is null and category is null and area is null and length(content)<=1500)
 )
);
create table if not exists public.eco_discussion_reports (
 id uuid primary key default gen_random_uuid(),
 message_id uuid not null references public.eco_public_messages(id) on delete cascade,
 reporter_id uuid not null references auth.users(id) on delete cascade,
 reason text not null check(length(trim(reason)) between 3 and 500),
 status text not null default 'open' check(status in ('open','reviewed','dismissed')),
 created_at timestamptz not null default now(),
 unique(message_id,reporter_id)
);
alter table public.eco_public_messages enable row level security;
alter table public.eco_discussion_reports enable row level security;
drop policy if exists "Public can read published community messages" on public.eco_public_messages;
create policy "Public can read published community messages" on public.eco_public_messages for select to anon,authenticated using(status='published' or author_id=auth.uid() or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Members can publish community messages" on public.eco_public_messages;
create policy "Members can publish community messages" on public.eco_public_messages for insert to authenticated with check(
 author_id=auth.uid() and status='published' and
 ((parent_id is null and title is not null and category is not null)
 or exists(select 1 from public.eco_public_messages p where p.id=parent_id and p.parent_id is null and p.status='published'))
);
drop policy if exists "Authors and moderators can hide messages" on public.eco_public_messages;
create policy "Authors and moderators can hide messages" on public.eco_public_messages for update to authenticated using(author_id=auth.uid() or public.has_ecohub_role(array['admin','organizer'])) with check((author_id=auth.uid() and status='hidden') or public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Members can report community messages" on public.eco_discussion_reports;
create policy "Members can report community messages" on public.eco_discussion_reports for insert to authenticated with check(reporter_id=auth.uid() and exists(select 1 from public.eco_public_messages m where m.id=message_id and m.status='published'));
drop policy if exists "Moderators review community reports" on public.eco_discussion_reports;
create policy "Moderators review community reports" on public.eco_discussion_reports for select to authenticated using(public.has_ecohub_role(array['admin','organizer']));
drop policy if exists "Moderators update community reports" on public.eco_discussion_reports;
create policy "Moderators update community reports" on public.eco_discussion_reports for update to authenticated using(public.has_ecohub_role(array['admin','organizer'])) with check(public.has_ecohub_role(array['admin','organizer']));
grant select on public.eco_public_messages to anon,authenticated;
grant insert,update on public.eco_public_messages to authenticated;
grant insert,select,update on public.eco_discussion_reports to authenticated;
create index if not exists eco_public_messages_parent_created_idx on public.eco_public_messages(parent_id,created_at);
create index if not exists eco_public_messages_category_created_idx on public.eco_public_messages(category,created_at desc);
create index if not exists eco_discussion_reports_status_idx on public.eco_discussion_reports(status,created_at desc);
do $$ begin
 if exists(select 1 from pg_publication where pubname='supabase_realtime')
 and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='eco_public_messages') then
  alter publication supabase_realtime add table public.eco_public_messages;
 end if;
end $$;

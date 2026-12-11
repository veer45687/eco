-- EcoHub AI foundation: private chat quota + public AI replies to community threads.
-- Run in Supabase SQL Editor after schema.sql and public_community_chat.sql.
create table if not exists public.eco_ai_usage (
 user_id uuid not null references auth.users(id) on delete cascade,
 usage_date date not null default (timezone('utc',now())::date),
 request_count integer not null default 0 check(request_count between 0 and 100),
 primary key(user_id,usage_date)
);
alter table public.eco_ai_usage enable row level security;
revoke all on public.eco_ai_usage from anon,authenticated;
grant all on public.eco_ai_usage to service_role;
create or replace function public.consume_eco_ai_quota(p_user_id uuid,p_daily_limit integer default 10)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_count integer;
begin
 if p_user_id is null or p_daily_limit<1 or p_daily_limit>50 then return false; end if;
 insert into public.eco_ai_usage(user_id,usage_date,request_count) values(p_user_id,timezone('utc',now())::date,1)
 on conflict(user_id,usage_date) do update set request_count=public.eco_ai_usage.request_count+1
 where public.eco_ai_usage.request_count<p_daily_limit returning request_count into v_count;
 return found;
end; $$;
revoke all on function public.consume_eco_ai_quota(uuid,integer) from public,anon,authenticated;
grant execute on function public.consume_eco_ai_quota(uuid,integer) to service_role;
create table if not exists public.eco_ai_responses (
 id uuid primary key default gen_random_uuid(),
 message_id uuid not null references public.eco_public_messages(id) on delete cascade,
 requester_id uuid not null references auth.users(id) on delete cascade,
 response text not null check(length(trim(response)) between 1 and 5000),
 status text not null default 'published' check(status in ('published','hidden')),
 created_at timestamptz not null default now()
);
alter table public.eco_ai_responses enable row level security;
drop policy if exists "Public can read published EcoAI replies" on public.eco_ai_responses;
create policy "Public can read published EcoAI replies" on public.eco_ai_responses for select to anon,authenticated using(status='published' and exists(select 1 from public.eco_public_messages m where m.id=message_id and m.parent_id is null and m.status='published'));
drop policy if exists "Moderators can hide EcoAI replies" on public.eco_ai_responses;
create policy "Moderators can hide EcoAI replies" on public.eco_ai_responses for update to authenticated using(public.has_ecohub_role(array['admin','organizer'])) with check(public.has_ecohub_role(array['admin','organizer']));
revoke insert,delete on public.eco_ai_responses from anon,authenticated;
grant select on public.eco_ai_responses to anon,authenticated;
grant update on public.eco_ai_responses to authenticated;
grant all on public.eco_ai_responses to service_role;
create index if not exists eco_ai_responses_message_created_idx on public.eco_ai_responses(message_id,created_at);

-- Integration smoke tests for the event-registration RLS policy and trigger.
-- Run after schema.sql in a disposable PostgreSQL database with the Supabase auth stubs.
insert into auth.users (id, raw_user_meta_data) values
  ('11111111-1111-4111-8111-111111111111', '{"full_name":"Volunteer One"}'),
  ('22222222-2222-4222-8222-222222222222', '{"full_name":"Volunteer Two"}')
on conflict (id) do nothing;

insert into public.events (id,title,event_date,capacity,published) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','Capacity Test',now()+interval '2 days',1,true),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','Unpublished Test',now()+interval '2 days',5,false),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccc','Past Event Test',now()-interval '1 day',5,true)
on conflict (id) do nothing;

grant usage on schema public to anon, authenticated;
grant select on public.events to authenticated;
grant select,insert,update on public.event_registrations to authenticated;
grant select on public.eco_notifications to authenticated;
grant execute on function auth.uid() to anon, authenticated;

set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
insert into public.event_registrations (event_id,user_id)
values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111');

do $test_notice$
begin
  if (select count(*) from public.eco_notifications where user_id='11111111-1111-4111-8111-111111111111' and category='event') <> 1 then
    raise exception 'TEST FAILED: event registration notification was not created';
  end if;
end;
$test_notice$;

select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
do $$
begin
  begin
    insert into public.event_registrations (event_id,user_id)
    values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','22222222-2222-4222-8222-222222222222');
    raise exception 'TEST FAILED: capacity limit was bypassed';
  exception when others then
    if sqlerrm like 'TEST FAILED:%' then raise; end if;
  end;
end;
$$;

do $$
begin
  begin
    insert into public.event_registrations (event_id,user_id)
    values ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','22222222-2222-4222-8222-222222222222');
    raise exception 'TEST FAILED: unpublished event accepted a registration';
  exception when others then
    if sqlerrm like 'TEST FAILED:%' then raise; end if;
  end;
end;
$$;

do $$
begin
  begin
    insert into public.event_registrations (event_id,user_id)
    values ('cccccccc-cccc-4ccc-8ccc-cccccccccccc','22222222-2222-4222-8222-222222222222');
    raise exception 'TEST FAILED: past event accepted a registration';
  exception when others then
    if sqlerrm like 'TEST FAILED:%' then raise; end if;
  end;
end;
$$;

reset role;
update public.event_registrations
set status='cancelled'
where event_id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
  and user_id='11111111-1111-4111-8111-111111111111';

set role authenticated;
insert into public.event_registrations (event_id,user_id)
values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','22222222-2222-4222-8222-222222222222');

reset role;
do $$
begin
  if (select count(*) from public.event_registrations
      where event_id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
        and status='registered') <> 1 then
    raise exception 'TEST FAILED: cancelled registration did not release capacity';
  end if;
end;
$$;

select 'Event registration database checks passed.' as result;

-- Integration tests for organizer-reviewed challenge awards and verified contribution points.
insert into auth.users(id,raw_user_meta_data) values
 ('11111111-1111-4111-8111-111111111111','{"full_name":"Eco Volunteer"}'),
 ('99999999-9999-4999-8999-999999999999','{"full_name":"Eco Organizer"}')
on conflict(id) do nothing;

update public.profiles set role='admin' where id='99999999-9999-4999-8999-999999999999';

insert into public.eco_challenges(id,title,description,category,points,starts_at,ends_at,published)
values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','Waste sorting mission','Separate household waste','Waste',25,now()-interval '1 day',now()+interval '7 days',true);

grant usage on schema public to authenticated;
grant select,insert,update on public.challenge_completions to authenticated;
grant select,insert,update on public.eco_challenges to authenticated;
grant select,insert,update on public.eco_points_ledger to authenticated;
grant select,insert,update on public.contribution_records to authenticated;
grant execute on function auth.uid() to authenticated;
grant execute on function public.get_my_eco_summary() to authenticated;

set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
insert into public.challenge_completions(challenge_id,user_id,evidence_note)
values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111','Completed sorting activity');

do $$
begin
  if (select count(*) from public.eco_points_ledger where user_id='11111111-1111-4111-8111-111111111111') <> 0 then
    raise exception 'TEST FAILED: pending challenge earned points';
  end if;
  update public.challenge_completions set status='approved',reviewed_by='11111111-1111-4111-8111-111111111111'
  where user_id='11111111-1111-4111-8111-111111111111';
  if (select status from public.challenge_completions where user_id='11111111-1111-4111-8111-111111111111') <> 'pending' then
    raise exception 'TEST FAILED: volunteer changed their own challenge review status';
  end if;
end;
$$;

select set_config('request.jwt.claim.sub','99999999-9999-4999-8999-999999999999',false);
update public.challenge_completions
set status='approved',reviewed_by='99999999-9999-4999-8999-999999999999',reviewed_at=now()
where challenge_id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
  and user_id='11111111-1111-4111-8111-111111111111';

reset role;
insert into public.contribution_records(user_id,activity,quantity,unit,verified,verified_by)
values('11111111-1111-4111-8111-111111111111','Trees planted',2,'trees',true,'99999999-9999-4999-8999-999999999999');

do $$
begin
  if (select coalesce(sum(points),0) from public.eco_points_ledger where user_id='11111111-1111-4111-8111-111111111111') <> 35 then
    raise exception 'TEST FAILED: verified point total should be 35';
  end if;
  if (select count(*) from public.eco_points_ledger where source_type='challenge' and source_id=(select id from public.challenge_completions where challenge_id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')) <> 1 then
    raise exception 'TEST FAILED: challenge points were not idempotent';
  end if;
end;
$$;

set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
do $$
declare summary jsonb;
begin
  summary:=public.get_my_eco_summary();
  if (summary->>'eco_points')::integer <> 35 or (summary->>'trees_planted')::numeric <> 2 then
    raise exception 'TEST FAILED: personal impact summary does not match verified records: %',summary;
  end if;
end;
$$;
reset role;

select 'Advanced EcoHub verification checks passed.' as result;

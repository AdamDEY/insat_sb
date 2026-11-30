-- Rules for contribution points. Run the whole file in one query of its own, after the
-- migrations: it makes throwaway accounts and rows, checks the rules, and rolls them back.

begin;

delete from public.admin_roles;

insert into auth.users (id, email, raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000004' || n)::uuid, 'con-' || n || '@insat.ucar.tn',
  jsonb_build_object(
    'first_name', 'Test', 'last_name', 'Contributor ' || n, 'phone', '20000000',
    'birth_date', '2003-01-01', 'study_field', 'gl', 'study_year', 3, 'has_consented', true)
from generate_series(1, 4) as n;

-- 1 = CS admin, 2 = branch admin, 3 and 4 = members.
insert into public.admin_roles (subunit_id, user_id)
values ('cs', '00000000-0000-4000-8000-000000000041'),
  ('sb', '00000000-0000-4000-8000-000000000042');

insert into public.events
  (host_id, kind, status, title, location, event_date, end_date, starts_at, ends_at,
   seats, registration_closes)
select t.host, 'workshop', 'published', t.title, 'Lab', private.today(), private.today(),
  '09:00', '12:00', 5, private.today()
from (values ('cs', 'con cs'), ('ras', 'con ras')) as t (host, title);

-- Only the rows made here, since real awards may already exist.
create temporary view test_awards with (security_invoker = true) as
  select * from public.point_awards
  where user_id::text like '00000000-0000-4000-8000-00000000004_';
grant select on test_awards to authenticated;

set local role authenticated;

-- A member can't award, search members, read the log or write the table.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000043","role":"authenticated"}', true);

do $$
begin
  begin
    perform public.award_points(
      array['00000000-0000-4000-8000-000000000044']::uuid[], 'lead', null, '');
    raise exception 'member awarded points';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.point_awards (user_id, host_id, rule_id, points)
    values ('00000000-0000-4000-8000-000000000043', 'cs', 'lead', 25);
    raise exception 'member wrote an award directly';
  exception when insufficient_privilege then null;
  end;

  assert (select count(*) from public.search_members('Contributor', null)) = 0,
    'member searched members';
  assert (select count(*) from public.list_points_log()) = 0, 'member read the log';
end;
$$;

-- The CS admin.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000041","role":"authenticated"}', true);

do $$
declare
  cs_event uuid := (select id from public.events where title = 'con cs');
  ras_event uuid := (select id from public.events where title = 'con ras');
  both_members constant uuid[] := array[
    '00000000-0000-4000-8000-000000000043', '00000000-0000-4000-8000-000000000044'];
  one constant uuid[] := array['00000000-0000-4000-8000-000000000043'];
begin
  assert (select count(*) from public.search_members('con-3@', null)) = 1, 'email search';
  assert (select count(*) from public.search_members('Contributor 1', null)) = 0,
    'admin found themselves';

  begin
    perform public.award_points(
      array['00000000-0000-4000-8000-000000000041']::uuid[], 'lead', null, '');
    raise exception 'admin awarded themselves';
  exception when check_violation then
    assert sqlerrm = 'own_award', 'wrong reason: ' || sqlerrm;
  end;

  begin
    perform public.award_points(one, 'lead', ras_event, '');
    raise exception 'awarded for another subunit';
  exception when insufficient_privilege then null;
  end;

  perform public.award_points(one, 'organizer', cs_event, 'Ran the desk');

  -- The group is refused whole, because one member already has it.
  begin
    perform public.award_points(both_members, 'organizer', cs_event, '');
    raise exception 'awarded twice for an event';
  exception when unique_violation then
    assert sqlerrm = 'already_awarded', 'wrong reason: ' || sqlerrm;
  end;
  assert (select count(*) from test_awards) = 1, 'part of a group was saved';

  perform public.award_points(both_members, 'logistics', null, '');

  begin
    perform public.award_points(one, 'logistics', null, '');
    raise exception 'awarded twice in a day';
  exception when unique_violation then null;
  end;

  begin
    perform public.revoke_award(
      (select id from test_awards where rule_id = 'organizer'), '  ');
    raise exception 'revoked without a reason';
  exception when check_violation then
    assert sqlerrm = 'reason_required', 'wrong reason: ' || sqlerrm;
  end;

  perform public.revoke_award(
    (select id from test_awards where rule_id = 'organizer'), 'Duplicate');
  perform public.award_points(one, 'organizer', cs_event, '');
  assert (select count(*) from public.list_points_log()
          where member_name like 'Test Contributor %') = 4, 'log is incomplete';
end;
$$;

-- The branch admin awards for any subunit.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000042","role":"authenticated"}', true);

select public.award_points(array['00000000-0000-4000-8000-000000000044']::uuid[], 'trainer',
  (select id from public.events where title = 'con ras'), '');

-- The CS admin sees that award but can't take it back, nor an old one of their own.
reset role;
update public.point_awards set awarded_at = now() - interval '8 days'
where rule_id = 'logistics' and user_id::text like '00000000-0000-4000-8000-00000000004_';
set local role authenticated;

select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000041","role":"authenticated"}', true);

do $$
begin
  assert (select count(*) from public.list_points_log()
          where rule_id = 'trainer' and member_name = 'Test Contributor 4') = 1,
    'branch award missing from the log';

  begin
    perform public.revoke_award(
      (select id from test_awards where rule_id = 'trainer'), 'No');
    raise exception 'revoked another subunit''s award';
  exception when insufficient_privilege then null;
  end;

  begin
    perform public.revoke_award(
      (select id from test_awards where rule_id = 'logistics' limit 1), 'Late');
    raise exception 'revoked after 7 days';
  exception when check_violation then
    assert sqlerrm = 'revoke_expired', 'wrong reason: ' || sqlerrm;
  end;
end;
$$;

-- A member reads only their own awards, revoked ones included.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000043","role":"authenticated"}', true);

do $$
begin
  assert (select count(*) from test_awards) = 3, 'member 3 awards';
  assert (select count(*) from test_awards where revoked_at is not null) = 1,
    'revoked award hidden';
end;
$$;

rollback;

select 'contribution rules passed' as result;

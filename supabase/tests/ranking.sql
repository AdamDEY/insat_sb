-- Rules for the TSYP ranking. Run the whole file in one query of its own, after the
-- migrations: it makes throwaway accounts and rows, checks the rules, and rolls them back.
-- Don't run it on 1 August, when yesterday's event belongs to the season before.

begin;

insert into auth.users (id, email, raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000006' || n)::uuid, 'rank-' || n || '@insat.ucar.tn',
  jsonb_build_object(
    'first_name', 'Ranked', 'last_name', 'Member ' || n, 'phone', '20000000',
    'birth_date', '2003-01-01', 'study_field', 'gl', 'study_year', 3, 'has_consented', true)
from generate_series(1, 6) as n;

insert into public.events
  (host_id, kind, status, title, location, event_date, end_date, starts_at, ends_at,
   seats, registration_closes)
select 'cs', 'gathering', 'published', 'rank gathering', 'Lab', private.today() - 1,
  private.today() - 1, '09:00', '12:00', 10, private.today() - 1;

-- 1 and 2 attend, 2 for longer. 3 is a no-show.
insert into public.registrations (event_id, user_id, status)
select e.id, ('00000000-0000-4000-8000-00000000006' || n)::uuid, 'confirmed'
from public.events e cross join generate_series(1, 3) as n
where e.title = 'rank gathering';

insert into public.attendance (event_id, user_id, checked_in_at, checked_out_at)
select e.id, ('00000000-0000-4000-8000-00000000006' || a.n)::uuid,
  (e.event_date + time '09:00') at time zone 'Africa/Tunis',
  (e.event_date + a.went::time) at time zone 'Africa/Tunis'
from public.events e
cross join (values (1, '10:00'), (2, '11:00')) as a (n, went)
where e.title = 'rank gathering';

-- Awards large enough to lead any real ones. 4 and 5 are level, and 6's was revoked.
insert into public.point_awards
  (user_id, host_id, rule_id, points, awarded_on, revoked_at, revoke_reason)
select ('00000000-0000-4000-8000-00000000006' || a.n)::uuid, a.host, 'lead', a.points,
  a.day, case when a.is_revoked then now() end, case when a.is_revoked then 'test' end
from (values
  (1, 'ras', 100000, private.today(), false),
  (2, 'ras', 100000, private.today(), false),
  (4, 'wie', 90000, private.today(), false),
  (5, 'wie', 90000, private.today(), false),
  (6, 'wie', 200000, private.today(), true),
  -- Last season doesn't count.
  (3, 'wie', 300000, private.season_start(private.today()) - 1, false)
) as a (n, host, points, day, is_revoked);

do $$
begin
  assert private.season_start('2027-07-31') = '2026-08-01', 'July belongs to last August';
  assert private.season_start('2027-08-01') = '2027-08-01', 'August starts a season';
end;
$$;

set local role authenticated;

select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000062","role":"authenticated"}', true);

do $$
declare
  got text := (select string_agg(place || ' ' || last_name, ', ' order by place, last_name)
    from public.ranking() where first_name = 'Ranked');
begin
  assert got = '1 Member 2, 2 Member 1, 3 Member 4, 3 Member 5', 'ranking: ' || got;
  assert (select score = 100005 and subunit_ids = array['ras', 'cs'] and is_me
          from public.ranking() where place = 1), 'first line is wrong';
  assert (select count(*) from public.ranking() where is_me) = 1, 'more than one is me';
  assert (select count(*) from public.my_points() where title = 'rank gathering') = 1,
    'my points show other members';

  begin
    perform private.attendance_points(null);
    raise exception 'member read everyone''s attendance';
  exception when insufficient_privilege then null;
  end;
end;
$$;

-- Someone below zero isn't ranked, and still sees why.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000063","role":"authenticated"}', true);

do $$
begin
  assert (select count(*) from public.ranking() where is_me) = 0, 'ranked below zero';
  assert (select points from public.my_points() where title = 'rank gathering') = -5,
    'no-show missing';
end;
$$;

set local role anon;

do $$
begin
  begin
    perform public.ranking();
    raise exception 'signed-out caller read the ranking';
  exception when insufficient_privilege then null;
  end;
end;
$$;

rollback;

select 'ranking rules passed' as result;

-- Rules for points from attendance. Run the whole file in one query of its own, after the
-- migrations: it makes throwaway accounts and rows, checks the rules, and rolls them back.

begin;

insert into auth.users (id, email, raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000003' || n)::uuid, 'pts-' || n || '@insat.ucar.tn',
  jsonb_build_object(
    'first_name', 'Test', 'last_name', 'Member ' || n, 'phone', '20000000',
    'birth_date', '2003-01-01', 'study_field', 'gl', 'study_year', 3, 'has_consented', true)
from generate_series(1, 5) as n;

insert into public.events
  (host_id, kind, status, title, location, event_date, end_date, starts_at, ends_at,
   seats, registration_closes)
select 'cs', t.kind, 'published', t.title, 'Lab', begins::date, finishes::date,
  begins::time, finishes::time, t.seats, begins::date
from (
  select title, kind, seats, today + from_day as begins, today + to_day as finishes
  from (select private.today()::timestamp as today) as clock
  cross join (values
    ('pts workshop', 'workshop', 10, interval '-3 days 9 hours', interval '-3 days 12 hours'),
    ('pts hackathon', 'hackathon', 10, interval '-6 days 9 hours', interval '-5 days 9 hours'),
    ('pts gathering', 'gathering', 10, interval '-4 days 18 hours', interval '-4 days 20 hours'),
    ('pts unscanned', 'workshop', 10, interval '-2 days 9 hours', interval '-2 days 12 hours')
  ) as list (title, kind, seats, from_day, to_day)
) as t;

-- Starts in two hours, with one seat.
insert into public.events
  (host_id, kind, status, title, location, event_date, end_date, starts_at, ends_at,
   seats, registration_closes)
select 'cs', 'workshop', 'published', 'pts soon', 'Lab', begins::date, finishes::date,
  begins::time, finishes::time, 1, begins::date
from (
  select (now() at time zone 'Africa/Tunis') + interval '2 hours' as begins,
    (now() at time zone 'Africa/Tunis') + interval '3 hours' as finishes
) as t;

-- Members 1 to 4 hold seats, member 5 waits.
insert into public.registrations (event_id, user_id, status)
select e.id, ('00000000-0000-4000-8000-00000000003' || n)::uuid,
  case when n = 5 then 'waitlisted' else 'confirmed' end
from public.events e cross join generate_series(1, 5) as n
where e.title = 'pts workshop';

insert into public.registrations (event_id, user_id, status)
select e.id, '00000000-0000-4000-8000-000000000031', 'confirmed'
from public.events e where e.title in ('pts hackathon', 'pts gathering', 'pts unscanned');

insert into public.registrations (event_id, user_id, status, registered_at)
select e.id, r.user_id::uuid, r.status, now() - r.age
from public.events e
cross join (values
  ('00000000-0000-4000-8000-000000000034', 'confirmed', interval '2 days'),
  ('00000000-0000-4000-8000-000000000035', 'waitlisted', interval '1 day')
) as r (user_id, status, age)
where e.title = 'pts soon';

insert into public.attendance (event_id, user_id, checked_in_at, checked_out_at)
select e.id, ('00000000-0000-4000-8000-00000000003' || a.n)::uuid,
  (e.event_date + a.came::time) at time zone 'Africa/Tunis',
  (e.end_date + a.went::time) at time zone 'Africa/Tunis'
from public.events e
join (values
  ('pts workshop', 1, '09:00', '12:00'),
  ('pts workshop', 2, '09:10', '10:44'),
  ('pts workshop', 3, '09:00', null),
  ('pts hackathon', 1, '09:00', '09:00'),
  ('pts gathering', 1, '18:05', null)
) as a (title, n, came, went) on a.title = e.title;

set local role authenticated;

-- Member 4 gives up the only seat two hours ahead, then member 5, who has just got it.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000034","role":"authenticated"}', true);
select public.cancel_registration((select id from public.events where title = 'pts soon'));

do $$
begin
  assert (select count(*) from public.late_cancellations) = 1, 'late cancellation not kept';

  begin
    delete from public.late_cancellations;
    raise exception 'member removed a late cancellation';
  exception when insufficient_privilege then null;
  end;
end;
$$;

select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000035","role":"authenticated"}', true);
select public.cancel_registration((select id from public.events where title = 'pts soon'));

do $$
begin
  assert (select count(*) from public.late_cancellations) = 0,
    'penalised for a seat received at the last minute';
end;
$$;

-- The event runs and someone else is scanned.
reset role;

update public.events set event_date = private.today() - 1, end_date = private.today() - 1,
  starts_at = '09:00', ends_at = '10:00', registration_closes = private.today() - 1
where title = 'pts soon';

insert into public.registrations (event_id, user_id, status)
select id, '00000000-0000-4000-8000-000000000031', 'confirmed'
from public.events where title = 'pts soon';

insert into public.attendance (event_id, user_id, checked_in_at, checked_out_at)
select id, '00000000-0000-4000-8000-000000000031',
  (event_date + starts_at) at time zone 'Africa/Tunis',
  (end_date + ends_at) at time zone 'Africa/Tunis'
from public.events where title = 'pts soon';

set local role authenticated;

select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000031","role":"authenticated"}', true);

do $$
declare
  got text := (select string_agg(title || ' ' || outcome || ' ' || points, ', ' order by title)
    from public.my_points() where title like 'pts %');
begin
  assert got = 'pts gathering attended 5, pts hackathon attended 25, '
    || 'pts soon attended 10, pts workshop attended 10', 'member 1: ' || got;
end;
$$;

do $$
declare
  expected record;
  got text;
begin
  for expected in
    select * from (values
      (2, 'pts workshop left_early 0'),
      (3, 'pts workshop no_check_out 0'),
      (4, 'pts soon late_cancel -5, pts workshop no_show -5'),
      (5, null)
    ) as list (n, result)
  loop
    perform set_config('request.jwt.claims', format(
      '{"sub":"00000000-0000-4000-8000-00000000003%s","role":"authenticated"}', expected.n), true);

    got := (select string_agg(title || ' ' || outcome || ' ' || points, ', ' order by title)
      from public.my_points() where title like 'pts %');

    assert got is not distinct from expected.result,
      'member ' || expected.n || ': ' || coalesce(got, 'nothing');
  end loop;
end;
$$;

rollback;

select 'points rules passed' as result;

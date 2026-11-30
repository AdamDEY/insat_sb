-- Rules for ticket scans and the attendance list. Run the whole file in one go:
-- it makes throwaway accounts and rows, checks the rules, and rolls everything back.

begin;

delete from public.admin_roles;

insert into auth.users (id, email, raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000002' || n)::uuid, 'att-' || n || '@insat.ucar.tn',
  jsonb_build_object(
    'first_name', 'Test', 'last_name', 'Member ' || n, 'phone', '20000000',
    'birth_date', '2003-01-01', 'study_field', 'gl', 'study_year', 3, 'has_consented', true)
from generate_series(1, 4) as n;

-- 1 = CS admin, 2 = RAS admin, 3 and 4 = members.
insert into public.admin_roles (subunit_id, user_id)
values ('cs', '00000000-0000-4000-8000-000000000021'),
  ('ras', '00000000-0000-4000-8000-000000000022');

-- Written directly: the app can't register for an event that is already running.
insert into public.events
  (host_id, kind, status, title, location, event_date, end_date, starts_at, ends_at,
   seats, registration_closes)
select 'cs', 'workshop', 'published', t.title, 'Lab', private.today() + t.days,
  private.today() + t.days, '00:00', '23:59', 1, private.today() + t.days
from (values ('att later', 5)) as t (title, days);

-- Running now, whatever the time of day.
insert into public.events
  (host_id, kind, status, title, location, event_date, end_date, starts_at, ends_at,
   seats, registration_closes)
select 'cs', 'workshop', 'published', 'att today', 'Lab', begins::date, finishes::date,
  begins::time, finishes::time, 1, begins::date
from (
  select (now() at time zone 'Africa/Tunis') - interval '1 hour' as begins,
    (now() at time zone 'Africa/Tunis') + interval '1 hour' as finishes
) as t;

-- Either side of the window's two edges.
insert into public.events
  (host_id, kind, status, title, location, event_date, end_date, starts_at, ends_at,
   seats, registration_closes)
select 'cs', 'workshop', 'published', t.title, 'Lab', t.begins::date, t.finishes::date,
  t.begins::time, t.finishes::time, 1, t.begins::date
from (
  select title, local_now + start_in as begins, local_now + end_in as finishes
  from (select now() at time zone 'Africa/Tunis' as local_now) as clock
  cross join (values
    ('att soon', interval '20 minutes', interval '80 minutes'),
    ('att not yet', interval '40 minutes', interval '100 minutes'),
    ('att just over', interval '-80 minutes', interval '-20 minutes'),
    ('att long over', interval '-100 minutes', interval '-40 minutes')
  ) as windows (title, start_in, end_in)
) as t;

insert into public.registrations (event_id, user_id, status, ticket_code)
select e.id, r.user_id::uuid, r.status, r.code || '-' || e.title
from public.events e
cross join (values
  ('00000000-0000-4000-8000-000000000023', 'confirmed', 'TKT-SEAT'),
  ('00000000-0000-4000-8000-000000000024', 'waitlisted', 'TKT-WAIT')
) as r (user_id, status, code)
where e.title in ('att today', 'att later');

-- Codes are compared in upper case.
update public.registrations set ticket_code = upper(replace(ticket_code, ' ', '-'))
where ticket_code like 'TKT-SEAT-%' or ticket_code like 'TKT-WAIT-%';

set local role authenticated;

-- A member can't scan, list or write attendance.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000023","role":"authenticated"}', true);

do $$
declare
  today_event uuid := (select id from public.events where title = 'att today');
begin
  begin
    perform public.scan_ticket(today_event, 'TKT-SEAT-ATT-TODAY', 'in');
    raise exception 'member scanned a ticket';
  exception when insufficient_privilege then null;
  end;

  assert (select count(*) from public.list_attendance(today_event)) = 0, 'member listed people';

  begin
    insert into public.attendance (event_id, user_id)
    values (today_event, '00000000-0000-4000-8000-000000000023');
    raise exception 'member wrote attendance directly';
  exception when insufficient_privilege then null;
  end;
end;
$$;

-- Another subunit's admin can't either.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000022","role":"authenticated"}', true);

do $$
declare
  today_event uuid := (select id from public.events where title = 'att today');
begin
  begin
    perform public.scan_ticket(today_event, 'TKT-SEAT-ATT-TODAY', 'in');
    raise exception 'another admin scanned a ticket';
  exception when insufficient_privilege then null;
  end;

  assert (select count(*) from public.list_attendance(today_event)) = 0, 'another admin listed';
end;
$$;

-- The event's admin.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000021","role":"authenticated"}', true);

do $$
declare
  today_event uuid := (select id from public.events where title = 'att today');
  later_event uuid := (select id from public.events where title = 'att later');
  seat constant text := 'TKT-SEAT-ATT-TODAY';
begin
  begin
    perform public.scan_ticket(later_event, 'TKT-SEAT-ATT-LATER', 'in');
    raise exception 'scanned days early';
  exception when check_violation then
    assert sqlerrm = 'scan_closed', 'wrong reason: ' || sqlerrm;
  end;

  -- An unknown code shows whether the window let the scan through, without recording it.
  assert public.scan_ticket((select id from public.events where title = 'att soon'),
    'TKT-NONE', 'in') ->> 'result' = 'not_registered', 'closed 20 minutes before the start';
  assert public.scan_ticket((select id from public.events where title = 'att just over'),
    'TKT-NONE', 'out') ->> 'result' = 'not_registered', 'closed 20 minutes after the end';

  begin
    perform public.scan_ticket(
      (select id from public.events where title = 'att not yet'), 'TKT-NONE', 'in');
    raise exception 'scanned 40 minutes early';
  exception when check_violation then
    assert sqlerrm = 'scan_closed', 'wrong reason: ' || sqlerrm;
  end;

  begin
    perform public.scan_ticket(
      (select id from public.events where title = 'att long over'), 'TKT-NONE', 'out');
    raise exception 'scanned 40 minutes late';
  exception when check_violation then
    assert sqlerrm = 'scan_closed', 'wrong reason: ' || sqlerrm;
  end;

  assert public.scan_ticket(today_event, 'TKT-NONE', 'in') ->> 'result' = 'not_registered';
  assert public.scan_ticket(today_event, 'TKT-SEAT-ATT-LATER', 'in') ->> 'result'
    = 'not_registered', 'another event''s ticket got in';
  assert public.scan_ticket(today_event, 'TKT-WAIT-ATT-TODAY', 'in') ->> 'result'
    = 'waitlisted';
  assert public.scan_ticket(today_event, seat, 'out') ->> 'result' = 'not_checked_in';
  assert public.scan_ticket(today_event, ' ' || lower(seat) || ' ', 'in') ->> 'result'
    = 'checked_in';
  assert public.scan_ticket(today_event, seat, 'in') ->> 'result' = 'already_checked_in';
  assert public.scan_ticket(today_event, seat, 'out') ->> 'result' = 'checked_out';
  assert public.scan_ticket(today_event, seat, 'out') ->> 'result' = 'already_checked_out';
  assert public.scan_ticket(today_event, seat, 'in') ->> 'result' = 'already_checked_out';

  assert (select count(*) from public.list_attendance(today_event)
          where checked_in is not null and checked_out is not null) = 1, 'list is wrong';
  assert (select count(*) from public.list_attendance(today_event)) = 1, 'waitlist listed';
end;
$$;

rollback;

select 'attendance rules passed' as result;

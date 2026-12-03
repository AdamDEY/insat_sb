-- Rules for deleting an account. Run the whole file in one go: it makes throwaway accounts
-- and rows, checks the rules, and rolls everything back.

begin;

delete from public.admin_roles;

insert into auth.users (id, email, raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000004' || n)::uuid, 'del-' || n || '@insat.ucar.tn',
  jsonb_build_object(
    'first_name', 'Test', 'last_name', 'Member ' || n, 'phone', '20000000',
    'birth_date', '2003-01-01', 'study_field', 'gl', 'study_year', 3, 'has_consented', true)
from generate_series(1, 4) as n;

-- 1 = CS admin, 2 = the member who leaves, 3 and 4 wait for a seat.
insert into public.admin_roles (subunit_id, user_id)
values ('cs', '00000000-0000-4000-8000-000000000041');

insert into public.events
  (host_id, kind, status, title, location, event_date, end_date, starts_at, ends_at,
   seats, registration_closes, created_by)
select 'cs', 'workshop', 'published', 'del later', 'Lab', private.today() + 5,
  private.today() + 5, '10:00', '12:00', 1, private.today() + 5,
  '00000000-0000-4000-8000-000000000042';

-- Running now, whatever the time of day: the seat was the member's to use, not to give away.
insert into public.events
  (host_id, kind, status, title, location, event_date, end_date, starts_at, ends_at,
   seats, registration_closes)
select 'cs', 'workshop', 'published', 'del today', 'Lab', begins::date, finishes::date,
  begins::time, finishes::time, 1, begins::date
from (
  select (now() at time zone 'Africa/Tunis') - interval '1 hour' as begins,
    (now() at time zone 'Africa/Tunis') + interval '1 hour' as finishes
) as t;

insert into public.registrations (event_id, user_id, status, ticket_code, registered_at)
select e.id, r.user_id::uuid, r.status, upper(r.code || '-' || replace(e.title, ' ', '-')),
  now() - r.waited
from public.events e
cross join (values
  ('00000000-0000-4000-8000-000000000042', 'confirmed', 'DEL-SEAT', interval '3 days'),
  ('00000000-0000-4000-8000-000000000043', 'waitlisted', 'DEL-FIRST', interval '2 days'),
  ('00000000-0000-4000-8000-000000000044', 'waitlisted', 'DEL-NEXT', interval '1 day')
) as r (user_id, status, code, waited)
where e.title in ('del later', 'del today');

set local role authenticated;

-- An admin is refused until their role is removed.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000041","role":"authenticated"}', true);

do $$
begin
  perform public.delete_account();
  raise exception 'an admin deleted their account';
exception when check_violation then
  assert sqlerrm = 'admin_role', 'wrong reason: ' || sqlerrm;
end;
$$;

-- The member leaves.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000042","role":"authenticated"}', true);

select public.delete_account();

reset role;

do $$
declare
  leaver constant uuid := '00000000-0000-4000-8000-000000000042';
  first_waiting constant uuid := '00000000-0000-4000-8000-000000000043';
  later_event uuid := (select id from public.events where title = 'del later');
  today_event uuid := (select id from public.events where title = 'del today');
begin
  assert not exists (select 1 from auth.users where id = leaver), 'account kept';
  assert not exists (select 1 from public.profiles where id = leaver), 'profile kept';
  assert not exists (select 1 from public.registrations where user_id = leaver),
    'registrations kept';
  assert not exists (select 1 from public.late_cancellations where user_id = leaver),
    'penalised';
  assert exists (select 1 from auth.users where id = '00000000-0000-4000-8000-000000000041'),
    'the admin was deleted too';

  -- Whoever waited longest gets the seat at the event still to come, and is told.
  assert (select status from public.registrations
          where event_id = later_event and user_id = first_waiting) = 'confirmed',
    'seat not given to the waitlist';
  assert (select count(*) from public.registrations
          where event_id = later_event and status = 'confirmed') = 1, 'seat given twice';
  assert exists (select 1 from public.notifications
                 where user_id = first_waiting and kind = 'seat_confirmed'
                   and event_id = later_event), 'promotion not notified';
  assert (select confirmed_count from public.events where id = later_event) = 1,
    'seat count is wrong';

  -- Not at the event that has started.
  assert not exists (select 1 from public.registrations
                     where event_id = today_event and status = 'confirmed'),
    'a seat was given away after the start';

  -- What they made for others stays, without their name.
  assert (select created_by from public.events where id = later_event) is null,
    'event lost or still named';
end;
$$;

rollback;

select 'delete account rules passed' as result;

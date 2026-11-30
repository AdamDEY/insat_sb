-- Access rules for events, registrations and open calls. Run the whole file in one go:
-- it makes throwaway accounts and rows, checks the rules, and rolls everything back.

begin;

delete from public.admin_roles;

insert into auth.users (id, email, raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000001' || n)::uuid, 'rls-' || n || '@insat.ucar.tn',
  jsonb_build_object(
    'first_name', 'Test', 'last_name', 'Member ' || n, 'phone', '20000000',
    'birth_date', '2003-01-01', 'study_field', 'gl', 'study_year', 3, 'has_consented', true)
from generate_series(1, 4) as n;

-- 1 = CS admin, 2 to 4 = members.
insert into public.admin_roles (subunit_id, user_id)
values ('cs', '00000000-0000-4000-8000-000000000011');

set local role authenticated;

select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000011","role":"authenticated"}', true);

do $$
declare
  new_call uuid;
begin
  insert into public.events
    (host_id, kind, status, title, location, event_date, end_date, starts_at, ends_at,
     seats, registration_closes)
  values
    ('cs', 'workshop', 'published', 'rls open', 'Lab', current_date + 30, current_date + 30,
     '09:00', '12:00', 1, current_date + 20),
    ('cs', 'workshop', 'draft', 'rls draft', 'Lab', current_date + 30, current_date + 30,
     '09:00', '12:00', 5, current_date + 20),
    ('cs', 'workshop', 'published', 'rls ended', 'Lab', current_date - 1, current_date - 1,
     '09:00', '12:00', 5, current_date - 1);

  begin
    insert into public.events
      (host_id, kind, title, location, event_date, end_date, starts_at, ends_at, seats,
       registration_closes)
    values ('ras', 'workshop', 'rls other', 'Lab', current_date + 30, current_date + 30,
      '09:00', '12:00', 5, current_date + 20);
    raise exception 'admin created for another subunit';
  exception when insufficient_privilege then null;
  end;

  new_call := public.create_open_call('cs', 'rls call', '', current_date + 10,
    '[{"title":"Logistics","seats":1},{"title":"Media","seats":2}]');
  assert (select count(*) from public.call_positions p where p.call_id = new_call) = 2,
    'positions missing';
end;
$$;

-- Member 2 takes the only seat and applies to both positions.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000012","role":"authenticated"}', true);

do $$
declare
  open_event uuid := (select id from public.events where title = 'rls open');
  the_call uuid := (select id from public.open_calls where title = 'rls call');
begin
  assert (select count(*) from public.events where title = 'rls draft') = 0, 'member sees a draft';

  begin
    perform public.register_for_event((select id from public.events where title = 'rls ended'));
    raise exception 'registered for an ended event';
  exception when check_violation then
    assert sqlerrm = 'event_ended', 'wrong reason: ' || sqlerrm;
  end;

  assert public.register_for_event(open_event) = 'confirmed', 'first seat not confirmed';
  assert public.register_for_event(open_event) = 'confirmed', 'second tap changed status';

  begin
    update public.events set status = 'cancelled' where id = open_event;
    assert (select status from public.events where id = open_event) = 'published',
      'member cancelled an event';
  end;

  begin
    insert into public.registrations (event_id, user_id, status)
    values (open_event, '00000000-0000-4000-8000-000000000012', 'confirmed');
    raise exception 'member wrote a registration directly';
  exception when insufficient_privilege then null;
  end;

  begin
    perform public.create_open_call('cs', 'nope', '', current_date + 10,
      '[{"title":"X","seats":1}]');
    raise exception 'member opened a call';
  exception when insufficient_privilege then null;
  end;

  perform public.apply_to_call(the_call,
    array(select id from public.call_positions where call_id = the_call), 'I want to help');
  assert (select count(*) from public.applications) = 2, 'two applications expected';
  assert (select count(*) from public.list_applicants(the_call)) = 0, 'member listed applicants';

  update public.applications set status = 'accepted';
  assert (select count(*) from public.applications where status = 'accepted') = 0,
    'member accepted themselves';
end;
$$;

-- Member 3 joins the waitlist and sees nothing of member 2.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000013","role":"authenticated"}', true);

do $$
declare
  open_event uuid := (select id from public.events where title = 'rls open');
  the_call uuid := (select id from public.open_calls where title = 'rls call');
begin
  assert public.register_for_event(open_event) = 'waitlisted', 'second member not waitlisted';
  assert (select count(*) from public.registrations) = 1, 'member sees other registrations';
  assert (select count(*) from public.applications) = 0, 'member sees other applications';

  perform public.apply_to_call(the_call,
    array(select id from public.call_positions where call_id = the_call and title = 'Logistics'),
    'Me too');
end;
$$;

-- Member 2 cancels, so member 3 moves up.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000012","role":"authenticated"}', true);

do $$
declare
  open_event uuid := (select id from public.events where title = 'rls open');
begin
  perform public.cancel_registration(open_event);
  assert (select confirmed_count = 1 and waitlist_count = 0 from public.events
          where id = open_event), 'waitlist was not promoted';
end;
$$;

-- The admin reviews, within the seats of each position.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000011","role":"authenticated"}', true);

do $$
declare
  the_call uuid := (select id from public.open_calls where title = 'rls call');
  logistics uuid[] := array(
    select a.application_id from public.list_applicants(
      (select id from public.open_calls where title = 'rls call')) a
    join public.call_positions p on p.id = a.position_id
    where p.title = 'Logistics');
begin
  assert (select count(*) from public.list_applicants(the_call)) = 3, 'admin applicant list';
  update public.applications set status = 'accepted' where id = logistics[1];

  begin
    update public.applications set status = 'accepted' where id = logistics[2];
    raise exception 'position over capacity';
  exception when check_violation then null;
  end;

  delete from public.events where title = 'rls open';
  assert (select count(*) from public.events where title = 'rls open') = 1,
    'published event was deleted';
end;
$$;

rollback;

select 'events and open calls rules passed' as result;

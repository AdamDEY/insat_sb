-- Rules for notifications. Run the whole file in one query of its own, after the
-- migrations: it makes throwaway accounts and rows, checks the rules, and rolls them back.

begin;

delete from public.admin_roles;

-- 2 follows CS, 3 follows RAS, 4 follows nothing.
insert into auth.users (id, email, raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000007' || m.n)::uuid, 'ntf-' || m.n || '@insat.ucar.tn',
  jsonb_build_object(
    'first_name', 'Notified', 'last_name', 'Member ' || m.n, 'phone', '20000000',
    'birth_date', '2003-01-01', 'study_field', 'gl', 'study_year', 3, 'has_consented', true,
    'interest_ids', m.follows::jsonb)
from (values (1, '["cs"]'), (2, '["cs"]'), (3, '["ras"]'), (4, '[]')) as m (n, follows);

insert into public.admin_roles (subunit_id, user_id)
values ('cs', '00000000-0000-4000-8000-000000000071');

create temporary view test_notes with (security_invoker = true) as
  select * from public.notifications
  where user_id::text like '00000000-0000-4000-8000-00000000007_';
grant select on test_notes to authenticated;

insert into public.events
  (host_id, kind, status, title, location, event_date, end_date, starts_at, ends_at,
   seats, registration_closes, created_by)
values ('cs', 'workshop', 'draft', 'ntf cs', 'Lab', private.today() + 30,
  private.today() + 30, '09:00', '12:00', 1, private.today() + 20,
  '00000000-0000-4000-8000-000000000071');

do $$
begin
  assert (select count(*) from test_notes) = 0, 'a draft notified';
end;
$$;

update public.events set status = 'published' where title = 'ntf cs';

do $$
begin
  assert (select string_agg(right(user_id::text, 1), ',' order by user_id)
          from test_notes where kind = 'new_event') = '2',
    'only the follower hears, and not the author';
end;
$$;

-- The branch board's events reach everyone.
insert into public.events
  (host_id, kind, status, title, location, event_date, end_date, starts_at, ends_at,
   seats, registration_closes)
values ('sb', 'gathering', 'published', 'ntf sb', 'Hall', private.today() + 30,
  private.today() + 30, '09:00', '12:00', 100, private.today() + 20);

do $$
begin
  assert (select count(*) from test_notes where subject = 'ntf sb') = 4, 'branch event';
end;
$$;

-- 3 holds the only seat and 4 waits, until 3 gives it up.
insert into public.registrations (event_id, user_id, status)
select e.id, r.user_id::uuid, r.status
from public.events e
cross join (values
  ('00000000-0000-4000-8000-000000000073', 'confirmed'),
  ('00000000-0000-4000-8000-000000000074', 'waitlisted')
) as r (user_id, status)
where e.title = 'ntf cs';

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000073","role":"authenticated"}', true);
select public.cancel_registration((select id from public.events where title = 'ntf cs'));
reset role;

update public.events set status = 'cancelled' where title = 'ntf cs';

insert into public.open_calls (host_id, title, apply_by)
values ('cs', 'ntf call', private.today() + 10);

insert into public.call_positions (call_id, title, seats)
select id, 'ntf media', 1 from public.open_calls where title = 'ntf call';

insert into public.applications (position_id, user_id, motivation)
select id, '00000000-0000-4000-8000-000000000072', 'Me'
from public.call_positions where title = 'ntf media';

update public.applications set status = 'accepted'
where user_id = '00000000-0000-4000-8000-000000000072';
update public.applications set status = 'under_review'
where user_id = '00000000-0000-4000-8000-000000000072';

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000071","role":"authenticated"}', true);
select public.award_points(
  array['00000000-0000-4000-8000-000000000072']::uuid[], 'media', null, '');
select public.revoke_award(
  (select id from public.point_awards
   where user_id = '00000000-0000-4000-8000-000000000072'), 'Test');
reset role;

do $$
declare
  got text := (select string_agg(
      right(user_id::text, 1) || ' ' || kind || coalesce(' ' || state, ''), ', '
      order by user_id, created_at)
    from test_notes where subject <> 'ntf sb');
begin
  assert got = '2 new_event, 2 application accepted, 2 points added, 2 points revoked, '
    || '4 seat_confirmed, 4 event_cancelled', 'notifications: ' || got;
end;
$$;

-- A member reads and marks only their own, and writes nothing else.
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000072","role":"authenticated"}', true);

do $$
begin
  assert (select count(*) from public.notifications
          where user_id <> '00000000-0000-4000-8000-000000000072') = 0,
    'read someone else''s';

  update public.notifications set read_at = now()
  where user_id = '00000000-0000-4000-8000-000000000074';
  update public.notifications set read_at = now()
  where user_id = '00000000-0000-4000-8000-000000000072';

  begin
    update public.notifications set subject = 'changed';
    raise exception 'member rewrote a notification';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.notifications (user_id, kind, host_id, subject)
    values ('00000000-0000-4000-8000-000000000072', 'points', 'cs', 'lead');
    raise exception 'member wrote a notification';
  exception when insufficient_privilege then null;
  end;
end;
$$;

reset role;

do $$
begin
  assert (select count(*) from test_notes
          where user_id = '00000000-0000-4000-8000-000000000074' and read_at is not null) = 0,
    'marked someone else''s as read';
  assert (select count(*) from test_notes
          where user_id = '00000000-0000-4000-8000-000000000072' and read_at is null) = 0,
    'own not marked';
end;
$$;

rollback;

select 'notification rules passed' as result;

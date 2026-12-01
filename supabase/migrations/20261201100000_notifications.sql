-- Notifications inside the app, written by the database as things happen.
-- A member hears about: a new event from a subunit they follow (every member for the SB
-- board's), the cancellation of an event they registered for, a seat from the waitlist, a
-- decision on their application, and contribution or position points added or revoked.

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in (
    'new_event', 'event_cancelled', 'seat_confirmed', 'application', 'points')),
  host_id text not null,
  -- The event or position it's about, or the points rule.
  subject text not null,
  -- The application's new status, or whether points were added or revoked.
  state text,
  points integer,
  event_id uuid references public.events (id) on delete cascade,
  created_at timestamptz not null default clock_timestamp(),
  read_at timestamptz
);

create index notifications_user_idx on public.notifications (user_id, created_at desc);
create index notifications_event_idx on public.notifications (event_id);

alter table public.notifications enable row level security;

-- Rows are only written by the triggers below. A member can only mark theirs as read.
revoke all on table public.notifications from anon, authenticated;
grant select on table public.notifications to authenticated;
grant update (read_at) on table public.notifications to authenticated;

create policy "Read own notifications" on public.notifications
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Mark own notifications read" on public.notifications
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create function private.notify_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status <> 'published') then
    insert into public.notifications (user_id, kind, host_id, subject, event_id)
    select p.id, 'new_event', new.host_id, new.title, new.id
    from public.profiles p
    where p.id is distinct from new.created_by
      and (new.host_id = 'sb' or p.interest_ids && (new.host_id || new.co_host_ids));
  elsif tg_op = 'UPDATE' and new.status = 'cancelled' and old.status <> 'cancelled' then
    insert into public.notifications (user_id, kind, host_id, subject, event_id)
    select r.user_id, 'event_cancelled', new.host_id, new.title, new.id
    from public.registrations r
    where r.event_id = new.id;
  end if;

  return null;
end;
$$;

create trigger events_notify
  after insert or update of status on public.events
  for each row execute function private.notify_event();

create function private.notify_seat()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status = 'waitlisted' and new.status = 'confirmed' then
    insert into public.notifications (user_id, kind, host_id, subject, event_id)
    select new.user_id, 'seat_confirmed', e.host_id, e.title, e.id
    from public.events e
    where e.id = new.event_id;
  end if;

  return null;
end;
$$;

create trigger registrations_notify
  after update of status on public.registrations
  for each row execute function private.notify_seat();

create function private.notify_application()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status <> old.status and new.status in ('shortlisted', 'accepted', 'not_selected') then
    insert into public.notifications (user_id, kind, host_id, subject, state)
    select new.user_id, 'application', c.host_id, p.title, new.status
    from public.call_positions p
    join public.open_calls c on c.id = p.call_id
    where p.id = new.position_id;
  end if;

  return null;
end;
$$;

create trigger applications_notify
  after update of status on public.applications
  for each row execute function private.notify_application();

create function private.notify_award()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or (old.revoked_at is null and new.revoked_at is not null) then
    insert into public.notifications (user_id, kind, host_id, subject, state, points)
    values (new.user_id, 'points', new.host_id, new.rule_id,
      case when tg_op = 'INSERT' then 'added' else 'revoked' end, new.points);
  end if;

  return null;
end;
$$;

create trigger point_awards_notify
  after insert or update of revoked_at on public.point_awards
  for each row execute function private.notify_award();

revoke execute on function
  private.notify_event(), private.notify_seat(), private.notify_application(),
  private.notify_award()
from public;

-- The bell updates while the app is open. Row level security still applies.
alter publication supabase_realtime add table public.notifications;

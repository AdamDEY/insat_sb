-- Attendance from ticket scans: one check-in and one check-out per registration.
-- Rules: the event's admin scans, on the event's days only, and only confirmed tickets get in.
-- A missing check-out stays missing.

create table public.attendance (
  event_id uuid not null,
  user_id uuid not null,
  checked_in_at timestamptz not null default clock_timestamp(),
  checked_out_at timestamptz,
  checked_in_by uuid default auth.uid() references public.profiles (id) on delete set null,
  checked_out_by uuid references public.profiles (id) on delete set null,
  primary key (event_id, user_id),
  foreign key (event_id, user_id)
    references public.registrations (event_id, user_id) on delete cascade,
  check (checked_out_at >= checked_in_at)
);

create index attendance_checked_in_by_idx on public.attendance (checked_in_by);
create index attendance_checked_out_by_idx on public.attendance (checked_out_by);

alter table public.attendance enable row level security;

-- Rows are only written by the scan function below.
revoke all on table public.attendance from anon, authenticated;
grant select on table public.attendance to authenticated;

create policy "Read own attendance, or that of events you manage" on public.attendance
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.events e
      where e.id = event_id and private.can_manage(e.host_id)
    )
  );

-- Times are shown as the branch's wall clock.
create function private.clock(moment timestamptz)
returns text
language sql
stable
set search_path = ''
as $$ select to_char(moment at time zone 'Africa/Tunis', 'HH24:MI'); $$;

create function private.minutes_between(came timestamptz, went timestamptz)
returns integer
language sql
immutable
set search_path = ''
as $$ select floor(extract(epoch from went - came) / 60)::integer; $$;

-- Share of the event spent in the room. Only one-day workshops and trainings are measured:
-- the 80% rule is theirs, and a span over several days would count the nights.
create function private.attended_percent(ev public.events, came timestamptz, went timestamptz)
returns integer
language sql
stable
set search_path = ''
as $$
  select case
    when went is null or ev.kind not in ('workshop', 'training') or ev.end_date <> ev.event_date
      then null
    else floor(100 * greatest(0, extract(epoch from
        least(went at time zone 'Africa/Tunis', ev.end_date + ev.ends_at)
        - greatest(came at time zone 'Africa/Tunis', ev.event_date + ev.starts_at)))
      / extract(epoch from
        (ev.end_date + ev.ends_at) - (ev.event_date + ev.starts_at)))::integer
  end;
$$;

create function private.scan_ticket(target_event uuid, ticket text, direction text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  ev public.events;
  reg public.registrations;
  seen public.attendance;
  outcome text;
begin
  -- Shared, so a cancellation can't slip between the checks and the record.
  select * into ev from public.events where id = target_event for share;

  if ev.id is null or not private.can_manage(ev.host_id) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  if direction is null or direction not in ('in', 'out') then
    raise exception 'invalid_direction' using errcode = '23514';
  end if;

  if ev.status <> 'published' then
    raise exception 'event_unavailable' using errcode = 'P0002';
  end if;

  if private.today() not between ev.event_date and ev.end_date then
    raise exception 'not_event_day' using errcode = '23514';
  end if;

  -- The lock makes two scans of the same ticket take turns.
  select * into reg from public.registrations
  where event_id = target_event and ticket_code = upper(btrim(ticket))
  for update;

  if reg.user_id is null then
    return jsonb_build_object('result', 'not_registered');
  end if;

  select * into seen from public.attendance
  where event_id = target_event and user_id = reg.user_id;

  if reg.status <> 'confirmed' then
    outcome := 'waitlisted';
  elsif direction = 'in' then
    if seen.user_id is null then
      insert into public.attendance (event_id, user_id)
      values (target_event, reg.user_id)
      returning * into seen;
      outcome := 'checked_in';
    elsif seen.checked_out_at is null then
      outcome := 'already_checked_in';
    else
      outcome := 'already_checked_out';
    end if;
  elsif seen.user_id is null then
    outcome := 'not_checked_in';
  elsif seen.checked_out_at is null then
    update public.attendance
    set checked_out_at = clock_timestamp(), checked_out_by = (select auth.uid())
    where event_id = target_event and user_id = reg.user_id
    returning * into seen;
    outcome := 'checked_out';
  else
    outcome := 'already_checked_out';
  end if;

  return (
    select jsonb_build_object(
      'result', outcome,
      'first_name', p.first_name,
      'last_name', p.last_name,
      'study_field', p.study_field,
      'study_year', p.study_year,
      'ticket_code', reg.ticket_code,
      'checked_in', private.clock(seen.checked_in_at),
      'checked_out', private.clock(seen.checked_out_at),
      'stayed_minutes', private.minutes_between(seen.checked_in_at, seen.checked_out_at),
      'attended_percent',
        private.attended_percent(ev, seen.checked_in_at, seen.checked_out_at))
    from public.profiles p where p.id = reg.user_id
  );
end;
$$;

-- Everyone holding a seat, for the admins of the event and nobody else.
create function private.list_attendance(target_event uuid)
returns table (
  user_id uuid, first_name text, last_name text, study_field text, study_year smallint,
  checked_in text, checked_out text, stayed_minutes integer, attended_percent integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select r.user_id, p.first_name, p.last_name, p.study_field, p.study_year,
    private.clock(a.checked_in_at), private.clock(a.checked_out_at),
    private.minutes_between(a.checked_in_at, a.checked_out_at),
    private.attended_percent(e, a.checked_in_at, a.checked_out_at)
  from public.registrations r
  join public.events e on e.id = r.event_id
  join public.profiles p on p.id = r.user_id
  left join public.attendance a on a.event_id = r.event_id and a.user_id = r.user_id
  where r.event_id = target_event and r.status = 'confirmed' and private.can_manage(e.host_id)
  order by p.first_name, p.last_name;
$$;

-- Someone already scanned in can't cancel, which would erase the record.
create or replace function private.cancel_registration(target_event uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  member uuid := (select auth.uid());
  ev public.events;
  removed text;
begin
  select * into ev from public.events where id = target_event for update;

  if (ev.event_date + ev.starts_at) <= (now() at time zone 'Africa/Tunis') then
    raise exception 'event_started' using errcode = '23514';
  end if;

  if exists (
    select 1 from public.attendance where event_id = target_event and user_id = member
  ) then
    raise exception 'already_checked_in' using errcode = '23514';
  end if;

  delete from public.registrations
  where event_id = target_event and user_id = member
  returning status into removed;

  -- A freed seat goes to whoever has waited longest.
  if removed = 'confirmed' then
    update public.registrations set status = 'confirmed'
    where event_id = target_event and user_id = (
      select user_id from public.registrations
      where event_id = target_event and status = 'waitlisted'
      order by registered_at
      limit 1
    );
  end if;
end;
$$;

revoke execute on function
  private.clock(timestamptz), private.minutes_between(timestamptz, timestamptz),
  private.attended_percent(public.events, timestamptz, timestamptz),
  private.scan_ticket(uuid, text, text), private.list_attendance(uuid)
from public;
grant execute on function
  private.scan_ticket(uuid, text, text), private.list_attendance(uuid)
to authenticated;

-- The API only sees `public`, so these wrappers run as the caller.
create function public.scan_ticket(target_event uuid, ticket text, direction text)
returns jsonb language sql security invoker set search_path = ''
as $$ select private.scan_ticket(target_event, ticket, direction); $$;

create function public.list_attendance(target_event uuid)
returns table (
  user_id uuid, first_name text, last_name text, study_field text, study_year smallint,
  checked_in text, checked_out text, stayed_minutes integer, attended_percent integer
)
language sql stable security invoker set search_path = ''
as $$ select * from private.list_attendance(target_event); $$;

revoke execute on function
  public.scan_ticket(uuid, text, text), public.list_attendance(uuid)
from public, anon;
grant execute on function
  public.scan_ticket(uuid, text, text), public.list_attendance(uuid)
to authenticated;

-- Keeps the live list current across phones. Row level security still applies.
alter publication supabase_realtime add table public.attendance;

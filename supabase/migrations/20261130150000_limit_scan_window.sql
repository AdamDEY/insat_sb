-- Scanning opens 30 minutes before an event starts and closes 30 minutes after it ends,
-- instead of lasting the whole of its days.

create or replace function private.scan_ticket(target_event uuid, ticket text, direction text)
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

  if (now() at time zone 'Africa/Tunis') not between
    (ev.event_date + ev.starts_at) - interval '30 minutes'
    and (ev.end_date + ev.ends_at) + interval '30 minutes' then
    raise exception 'scan_closed' using errcode = '23514';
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

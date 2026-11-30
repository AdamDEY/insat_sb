-- Registration stops when the event is over, even on the last registration day.

create or replace function private.register_for_event(target_event uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  member uuid := (select auth.uid());
  ev public.events;
  outcome text;
begin
  if not exists (select 1 from public.profiles where id = member) then
    raise exception 'profile_required' using errcode = '42501';
  end if;

  -- The lock makes people queue for the last seat.
  select * into ev from public.events where id = target_event for update;

  if ev.id is null or ev.status <> 'published' then
    raise exception 'event_unavailable' using errcode = 'P0002';
  end if;

  if (ev.end_date + ev.ends_at) <= (now() at time zone 'Africa/Tunis') then
    raise exception 'event_ended' using errcode = '23514';
  end if;

  if private.today() > ev.registration_closes then
    raise exception 'registration_closed' using errcode = '23514';
  end if;

  select status into outcome from public.registrations
  where event_id = target_event and user_id = member;

  if outcome is not null then
    return outcome;
  end if;

  if ev.confirmed_count < ev.seats then
    outcome := 'confirmed';
  elsif ev.has_waitlist then
    outcome := 'waitlisted';
  else
    raise exception 'event_full' using errcode = '23514';
  end if;

  insert into public.registrations (event_id, user_id, status)
  values (target_event, member, outcome);

  return outcome;
end;
$$;

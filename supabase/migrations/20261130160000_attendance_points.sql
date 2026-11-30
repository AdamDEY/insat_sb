-- Points from attendance. Nothing is stored as a score: it's worked out from the scans each
-- time, so every point shows where it came from.
-- Rules: an event counts once its scanning has closed. 80% of a workshop, training or
-- hackathon earns its points; a gathering only needs the check-in. A confirmed member who
-- never checks in, or cancels less than 24 hours before the start, loses 5. A missing
-- check-out earns and costs nothing. An event where nobody was scanned counts for nobody.

-- A seat taken from the waitlist in the last 24 hours can be given up without a penalty.
alter table public.registrations add column promoted_at timestamptz;

create table public.late_cancellations (
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  cancelled_at timestamptz not null default clock_timestamp(),
  primary key (event_id, user_id)
);

create index late_cancellations_user_idx on public.late_cancellations (user_id);

alter table public.late_cancellations enable row level security;

-- Rows are only written by the cancellation function.
revoke all on table public.late_cancellations from anon, authenticated;
grant select on table public.late_cancellations to authenticated;

create policy "Read own late cancellations" on public.late_cancellations
  for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function private.cancel_registration(target_event uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  member uuid := (select auth.uid());
  ev public.events;
  removed public.registrations;
  penalty_from timestamp;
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
  returning * into removed;

  if removed.status = 'confirmed' then
    penalty_from := (ev.event_date + ev.starts_at) - interval '24 hours';

    if (now() at time zone 'Africa/Tunis') > penalty_from
      and coalesce(removed.promoted_at at time zone 'Africa/Tunis' <= penalty_from, true)
    then
      insert into public.late_cancellations (event_id, user_id)
      values (target_event, member)
      on conflict do nothing;
    end if;

    -- A freed seat goes to whoever has waited longest.
    update public.registrations set status = 'confirmed', promoted_at = clock_timestamp()
    where event_id = target_event and user_id = (
      select user_id from public.registrations
      where event_id = target_event and status = 'waitlisted'
      order by registered_at
      limit 1
    );
  end if;
end;
$$;

-- Hackathons and events over several days are measured too, from the first start to the
-- last end, nights included.
create or replace function private.attended_percent(
  ev public.events, came timestamptz, went timestamptz
)
returns integer
language sql
stable
set search_path = ''
as $$
  select case
    when went is null or ev.kind = 'gathering' then null
    else floor(100 * greatest(0, extract(epoch from
        least(went at time zone 'Africa/Tunis', ev.end_date + ev.ends_at)
        - greatest(came at time zone 'Africa/Tunis', ev.event_date + ev.starts_at)))
      / extract(epoch from
        (ev.end_date + ev.ends_at) - (ev.event_date + ev.starts_at)))::integer
  end;
$$;

-- The caller's own points, newest first. It runs as its owner only to know whether anyone
-- at all was scanned at an event.
create function private.my_points()
returns table (
  event_id uuid, title text, host_id text, ends_on date, outcome text, points integer,
  checked_in text, checked_out text, stayed_minutes integer, attended_percent integer
)
language sql
stable
security definer
set search_path = ''
as $$
  with counted as (
    select e.* from public.events e
    where e.status = 'published'
      and (now() at time zone 'Africa/Tunis')
        > (e.end_date + e.ends_at) + interval '30 minutes'
      and exists (select 1 from public.attendance a where a.event_id = e.id)
  ),
  seats as (
    select e.id, e.title, e.host_id, e.end_date, e.ends_at, e.kind,
      a.checked_in_at, a.checked_out_at,
      private.attended_percent(ev, a.checked_in_at, a.checked_out_at) as share
    from public.registrations r
    join counted e on e.id = r.event_id
    join public.events ev on ev.id = e.id
    left join public.attendance a on a.event_id = r.event_id and a.user_id = r.user_id
    where r.user_id = (select auth.uid()) and r.status = 'confirmed'
  ),
  judged as (
    select s.*,
      case
        when s.checked_in_at is null then 'no_show'
        when s.kind = 'gathering' then 'attended'
        when s.checked_out_at is null then 'no_check_out'
        when s.share >= 80 then 'attended'
        else 'left_early'
      end as result
    from seats s
    union all
    select e.id, e.title, e.host_id, e.end_date, e.ends_at, e.kind,
      null, null, null, 'late_cancel'
    from public.late_cancellations l
    join counted e on e.id = l.event_id
    where l.user_id = (select auth.uid())
      -- Taking a seat again undoes the cancellation.
      and not exists (
        select 1 from public.registrations r
        where r.event_id = l.event_id and r.user_id = l.user_id and r.status = 'confirmed'
      )
  )
  select j.id, j.title, j.host_id, j.end_date, j.result,
    -- The values in the app's rulebook (src/data/points-rules.ts).
    case
      when j.result in ('no_show', 'late_cancel') then -5
      when j.result <> 'attended' then 0
      when j.kind = 'hackathon' then 25
      when j.kind = 'gathering' then 5
      else 10
    end,
    private.clock(j.checked_in_at), private.clock(j.checked_out_at),
    private.minutes_between(j.checked_in_at, j.checked_out_at), j.share
  from judged j
  order by j.end_date desc, j.ends_at desc;
$$;

revoke execute on function private.my_points() from public;
grant execute on function private.my_points() to authenticated;

create function public.my_points()
returns table (
  event_id uuid, title text, host_id text, ends_on date, outcome text, points integer,
  checked_in text, checked_out text, stayed_minutes integer, attended_percent integer
)
language sql stable security invoker set search_path = ''
as $$ select * from private.my_points(); $$;

revoke execute on function public.my_points() from public, anon;
grant execute on function public.my_points() to authenticated;

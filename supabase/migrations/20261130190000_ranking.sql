-- The TSYP ranking, and one shared source for attendance points.
-- Rules: members with a score above zero this season (August to July) are ranked. Ties go
-- to hours in the room, then show-up rate; anyone still level shares the place. Every
-- member sees every ranked name.

-- The rules that lived in `my_points`, for one member or, with `null`, for everyone. Only
-- the functions below call it.
create function private.attendance_points(only_member uuid)
returns table (
  user_id uuid, event_id uuid, title text, host_id text, ends_on date, ends_at time,
  outcome text, points integer, checked_in text, checked_out text, stayed_minutes integer,
  attended_percent integer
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
    select r.user_id, e.id, e.title, e.host_id, e.end_date, e.ends_at, e.kind,
      a.checked_in_at, a.checked_out_at,
      private.attended_percent(ev, a.checked_in_at, a.checked_out_at) as share
    from public.registrations r
    join counted e on e.id = r.event_id
    join public.events ev on ev.id = e.id
    left join public.attendance a on a.event_id = r.event_id and a.user_id = r.user_id
    where r.status = 'confirmed' and (only_member is null or r.user_id = only_member)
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
    select l.user_id, e.id, e.title, e.host_id, e.end_date, e.ends_at, e.kind,
      null, null, null, 'late_cancel'
    from public.late_cancellations l
    join counted e on e.id = l.event_id
    where (only_member is null or l.user_id = only_member)
      -- Taking a seat again undoes the cancellation.
      and not exists (
        select 1 from public.registrations r
        where r.event_id = l.event_id and r.user_id = l.user_id and r.status = 'confirmed'
      )
  )
  select j.user_id, j.id, j.title, j.host_id, j.end_date, j.ends_at, j.result,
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
  from judged j;
$$;

create or replace function private.my_points()
returns table (
  event_id uuid, title text, host_id text, ends_on date, outcome text, points integer,
  checked_in text, checked_out text, stayed_minutes integer, attended_percent integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.event_id, p.title, p.host_id, p.ends_on, p.outcome, p.points, p.checked_in,
    p.checked_out, p.stayed_minutes, p.attended_percent
  -- A signed-out caller matches nobody, rather than everybody.
  from private.attendance_points(
    coalesce((select auth.uid()), '00000000-0000-0000-0000-000000000000')) as p
  order by p.ends_on desc, p.ends_at desc;
$$;

-- The first day of the season the given day belongs to.
create function private.season_start(day date)
returns date
language sql
immutable
set search_path = ''
as $$
  select make_date(
    extract(year from day)::integer - case when extract(month from day) >= 8 then 0 else 1 end,
    8, 1);
$$;

-- The top of the ranking, and the caller's own line wherever it is.
create function private.ranking()
returns table (
  place integer, ranked integer, first_name text, last_name text, subunit_ids text[],
  score integer, is_me boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  with season as (
    select private.season_start(private.today()) as starts_on
  ),
  events as (
    select p.* from private.attendance_points(null) as p, season s
    where p.ends_on >= s.starts_on
  ),
  changes as (
    select e.user_id, e.host_id, e.points from events e
    union all
    select a.user_id, a.host_id, a.points
    from public.point_awards a, season s
    where a.revoked_at is null and a.awarded_on >= s.starts_on
  ),
  by_host as (
    select c.user_id, c.host_id, sum(c.points) as points
    from changes c
    group by c.user_id, c.host_id
  ),
  scores as (
    select h.user_id, sum(h.points)::integer as score,
      -- The two subunits that gave the most.
      coalesce((array_agg(h.host_id order by h.points desc, h.host_id)
        filter (where h.points > 0))[1:2], '{}') as subunit_ids
    from by_host h
    group by h.user_id
  ),
  presence as (
    select e.user_id, coalesce(sum(e.stayed_minutes), 0) as minutes,
      count(e.checked_in)::numeric / count(*) as show_up
    from events e
    group by e.user_id
  ),
  places as (
    select s.user_id, s.score, s.subunit_ids,
      rank() over (
        order by s.score desc, coalesce(p.minutes, 0) desc, coalesce(p.show_up, 0) desc
      )::integer as place,
      count(*) over ()::integer as ranked
    from scores s
    left join presence p on p.user_id = s.user_id
    where s.score > 0
  )
  select r.place, r.ranked, m.first_name, m.last_name, r.subunit_ids, r.score,
    r.user_id = (select auth.uid())
  from places r
  join public.profiles m on m.id = r.user_id
  where (select auth.uid()) is not null
    and (r.place <= 100 or r.user_id = (select auth.uid()))
  order by r.place, m.first_name, m.last_name;
$$;

revoke execute on function
  private.attendance_points(uuid), private.season_start(date), private.ranking()
from public;
grant execute on function private.ranking() to authenticated;

create function public.ranking()
returns table (
  place integer, ranked integer, first_name text, last_name text, subunit_ids text[],
  score integer, is_me boolean
)
language sql stable security invoker set search_path = ''
as $$ select * from private.ranking(); $$;

revoke execute on function public.ranking() from public, anon;
grant execute on function public.ranking() to authenticated;

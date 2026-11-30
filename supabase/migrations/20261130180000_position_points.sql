-- Points for positions, kept with the other awards.
-- Rules: only the branch admin gives or takes them back, which is the board's approval.
-- Semester 1 runs August to December and semester 2 January to July. One position per
-- member, per subunit and per semester, never to oneself.

-- E.g. "2026-S2" is January to July 2027: the year is the one the season started in.
create function private.semester(day date)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when extract(month from day) >= 8 then extract(year from day)::integer || '-S1'
    else (extract(year from day)::integer - 1) || '-S2'
  end;
$$;

alter table public.point_awards
  add column semester text check (semester ~ '^[0-9]{4}-S[12]$'),
  drop constraint point_awards_rule_id_check,
  add constraint point_awards_rule_id_check check (rule_id in (
    'lead', 'trainer', 'organizer', 'media', 'logistics', 'sb-board', 'chair', 'committee')),
  add constraint point_awards_position_check check (
    (semester is not null) = (rule_id in ('sb-board', 'chair', 'committee'))
    and (semester is null or event_id is null));

drop index public.point_awards_once_per_day;
create unique index point_awards_once_per_day
  on public.point_awards (user_id, rule_id, awarded_on)
  where event_id is null and semester is null and revoked_at is null;
create unique index point_awards_once_per_semester
  on public.point_awards (user_id, host_id, semester)
  where semester is not null and revoked_at is null;

create function private.award_position(
  member_ids uuid[], rule text, subunit text, note text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  worth integer;
begin
  if not private.is_sb_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  -- The values in the app's rulebook (src/data/points-rules.ts).
  worth := case rule when 'sb-board' then 40 when 'chair' then 30 when 'committee' then 20 end;

  if worth is null then
    raise exception 'invalid_rule' using errcode = '23514';
  end if;

  -- The board's positions are the branch's, and a chair belongs to one of the subunits.
  if subunit is null
    or (rule = 'sb-board' and subunit <> 'sb')
    or (rule = 'chair' and subunit = 'sb')
  then
    raise exception 'invalid_subunit' using errcode = '23514';
  end if;

  if coalesce(cardinality(member_ids), 0) not between 1 and 100 then
    raise exception 'members_required' using errcode = '23514';
  end if;

  if (select auth.uid()) = any (member_ids) then
    raise exception 'own_award' using errcode = '23514';
  end if;

  begin
    insert into public.point_awards (user_id, host_id, rule_id, points, note, semester)
    select distinct chosen.id, subunit, rule, worth,
      btrim(coalesce(award_position.note, '')), private.semester(private.today())
    from unnest(member_ids) as chosen (id);
  exception when unique_violation then
    raise exception 'position_taken' using errcode = '23505';
  end;
end;
$$;

-- As before, except that positions are for the branch admin to take back.
create or replace function private.revoke_award(target_award uuid, reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  award public.point_awards;
begin
  select * into award from public.point_awards where id = target_award for update;

  if award.id is null or not private.can_manage(award.host_id)
    or (award.semester is not null and not private.is_sb_admin())
  then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  if award.revoked_at is not null then
    raise exception 'already_revoked' using errcode = '23514';
  end if;

  if award.awarded_at < now() - interval '7 days' then
    raise exception 'revoke_expired' using errcode = '23514';
  end if;

  if char_length(btrim(coalesce(reason, ''))) = 0 then
    raise exception 'reason_required' using errcode = '23514';
  end if;

  update public.point_awards
  set revoked_at = clock_timestamp(), revoked_by = (select auth.uid()),
    revoke_reason = btrim(reason)
  where id = target_award;
end;
$$;

-- The log gains the subunit and semester, which changes what it returns.
drop function public.list_points_log();
drop function private.list_points_log();

create function private.list_points_log()
returns table (
  id uuid, rule_id text, points integer, member_name text, event_title text,
  awarded_by_name text, awarded_at timestamptz, revoked_by_name text, revoke_reason text,
  can_revoke boolean, host_id text, semester text
)
language sql
stable
security definer
set search_path = ''
as $$
  select a.id, a.rule_id, a.points, m.first_name || ' ' || m.last_name, e.title,
    g.first_name || ' ' || g.last_name, a.awarded_at,
    r.first_name || ' ' || r.last_name, a.revoke_reason,
    a.revoked_at is null and a.awarded_at >= now() - interval '7 days'
      and private.can_manage(a.host_id)
      and (a.semester is null or private.is_sb_admin()),
    a.host_id, a.semester
  from public.point_awards a
  join public.profiles m on m.id = a.user_id
  left join public.profiles g on g.id = a.awarded_by
  left join public.profiles r on r.id = a.revoked_by
  left join public.events e on e.id = a.event_id
  where private.is_admin()
  order by a.awarded_at desc
  limit 100;
$$;

revoke execute on function
  private.semester(date), private.award_position(uuid[], text, text, text),
  private.list_points_log()
from public;
grant execute on function
  private.award_position(uuid[], text, text, text), private.list_points_log()
to authenticated;

create function public.award_position(
  member_ids uuid[], rule text, subunit text, note text
)
returns void language sql security invoker set search_path = ''
as $$ select private.award_position(member_ids, rule, subunit, note); $$;

create function public.list_points_log()
returns table (
  id uuid, rule_id text, points integer, member_name text, event_title text,
  awarded_by_name text, awarded_at timestamptz, revoked_by_name text, revoke_reason text,
  can_revoke boolean, host_id text, semester text
)
language sql stable security invoker set search_path = ''
as $$ select * from private.list_points_log(); $$;

revoke execute on function
  public.award_position(uuid[], text, text, text), public.list_points_log()
from public, anon;
grant execute on function
  public.award_position(uuid[], text, text, text), public.list_points_log()
to authenticated;

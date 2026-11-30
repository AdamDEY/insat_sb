-- Contribution points added by hand, with their audit log.
-- Rules: admins award for their own subunit and the branch admin for any, never to
-- themselves. One award per member, per event and category; without an event, once a day.
-- An award can be taken back within 7 days with a written reason. Nothing is ever deleted
-- by the app, so the log is the table itself.

create table public.point_awards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  host_id text not null
    check (host_id in ('sb', 'cs', 'ras', 'ias', 'pes', 'aess', 'sight', 'embs', 'wie')),
  rule_id text not null
    check (rule_id in ('lead', 'trainer', 'organizer', 'media', 'logistics')),
  points integer not null check (points > 0),
  event_id uuid references public.events (id),
  note text not null default '' check (char_length(note) <= 300),
  awarded_on date not null default private.today(),
  awarded_at timestamptz not null default clock_timestamp(),
  awarded_by uuid default auth.uid() references public.profiles (id) on delete set null,
  revoked_at timestamptz,
  revoked_by uuid references public.profiles (id) on delete set null,
  revoke_reason text check (char_length(btrim(revoke_reason)) between 1 and 300),
  check ((revoked_at is null) = (revoke_reason is null))
);

-- A revoked award no longer counts, so it can be given again.
create unique index point_awards_once_per_event
  on public.point_awards (user_id, event_id, rule_id)
  where event_id is not null and revoked_at is null;
create unique index point_awards_once_per_day
  on public.point_awards (user_id, rule_id, awarded_on)
  where event_id is null and revoked_at is null;

create index point_awards_user_idx on public.point_awards (user_id);
create index point_awards_event_idx on public.point_awards (event_id);
create index point_awards_awarded_at_idx on public.point_awards (awarded_at desc);
create index point_awards_awarded_by_idx on public.point_awards (awarded_by);
create index point_awards_revoked_by_idx on public.point_awards (revoked_by);

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_roles where user_id = (select auth.uid()));
$$;

alter table public.point_awards enable row level security;

-- Rows are only written by the functions below.
revoke all on table public.point_awards from anon, authenticated;
grant select on table public.point_awards to authenticated;

create policy "Read own awards, or all of them as an admin" on public.point_awards
  for select to authenticated
  using (user_id = (select auth.uid()) or private.is_admin());

create function private.award_points(
  member_ids uuid[], rule text, target_event uuid, note text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  admin uuid := (select auth.uid());
  host text;
  worth integer;
begin
  -- Someone holding the branch role acts as the branch.
  select subunit_id into host from public.admin_roles
  where user_id = admin order by (subunit_id = 'sb') desc limit 1;

  if host is null then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  if target_event is not null then
    select e.host_id into host from public.events e
    where e.id = target_event and e.status = 'published';

    if host is null then
      raise exception 'event_unavailable' using errcode = 'P0002';
    end if;

    if not private.can_manage(host) then
      raise exception 'not_allowed' using errcode = '42501';
    end if;
  end if;

  -- The values in the app's rulebook (src/data/points-rules.ts).
  worth := case rule
    when 'lead' then 25
    when 'trainer' then 20
    when 'organizer' then 15
    when 'media' then 10
    when 'logistics' then 5
  end;

  if worth is null then
    raise exception 'invalid_rule' using errcode = '23514';
  end if;

  if coalesce(cardinality(member_ids), 0) not between 1 and 100 then
    raise exception 'members_required' using errcode = '23514';
  end if;

  if admin = any (member_ids) then
    raise exception 'own_award' using errcode = '23514';
  end if;

  -- All or nothing: one member who already has it stops the whole group.
  begin
    insert into public.point_awards (user_id, host_id, rule_id, points, event_id, note)
    select distinct chosen.id, host, rule, worth, target_event, btrim(coalesce(award_points.note, ''))
    from unnest(member_ids) as chosen (id);
  exception when unique_violation then
    raise exception 'already_awarded' using errcode = '23505';
  end;
end;
$$;

create function private.revoke_award(target_award uuid, reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  award public.point_awards;
begin
  select * into award from public.point_awards where id = target_award for update;

  if award.id is null or not private.can_manage(award.host_id) then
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

-- Members an admin can award. Email and IEEE number can be searched but are not returned.
create function private.search_members(search text, target_event uuid)
returns table (
  user_id uuid, first_name text, last_name text, study_field text, study_year smallint,
  checked_in boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  with found as (
    select p.id, p.first_name, p.last_name, p.study_field, p.study_year,
      exists (
        select 1 from public.attendance a
        join public.events e on e.id = a.event_id
        where a.event_id = target_event and a.user_id = p.id and private.can_manage(e.host_id)
      ) as was_there
    from public.profiles p
    join auth.users u on u.id = p.id
    where private.is_admin()
      and p.id <> (select auth.uid())
      and (
        btrim(coalesce(search, '')) = ''
        or strpos(lower(p.first_name || ' ' || p.last_name), lower(btrim(search))) > 0
        or strpos(lower(u.email), lower(btrim(search))) > 0
        or strpos(lower(coalesce(p.ieee_number, '')), lower(btrim(search))) > 0
      )
  )
  select * from found order by was_there desc, first_name, last_name limit 20;
$$;

-- The branch's latest awards, for admins.
create function private.list_points_log()
returns table (
  id uuid, rule_id text, points integer, member_name text, event_title text,
  awarded_by_name text, awarded_at timestamptz, revoked_by_name text, revoke_reason text,
  can_revoke boolean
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
  private.is_admin(), private.award_points(uuid[], text, uuid, text),
  private.revoke_award(uuid, text), private.search_members(text, uuid),
  private.list_points_log()
from public;
grant execute on function
  private.is_admin(), private.award_points(uuid[], text, uuid, text),
  private.revoke_award(uuid, text), private.search_members(text, uuid),
  private.list_points_log()
to authenticated;

-- The API only sees `public`, so these wrappers run as the caller.
create function public.award_points(
  member_ids uuid[], rule text, target_event uuid, note text
)
returns void language sql security invoker set search_path = ''
as $$ select private.award_points(member_ids, rule, target_event, note); $$;

create function public.revoke_award(target_award uuid, reason text)
returns void language sql security invoker set search_path = ''
as $$ select private.revoke_award(target_award, reason); $$;

create function public.search_members(search text, target_event uuid)
returns table (
  user_id uuid, first_name text, last_name text, study_field text, study_year smallint,
  checked_in boolean
)
language sql stable security invoker set search_path = ''
as $$ select * from private.search_members(search, target_event); $$;

create function public.list_points_log()
returns table (
  id uuid, rule_id text, points integer, member_name text, event_title text,
  awarded_by_name text, awarded_at timestamptz, revoked_by_name text, revoke_reason text,
  can_revoke boolean
)
language sql stable security invoker set search_path = ''
as $$ select * from private.list_points_log(); $$;

revoke execute on function
  public.award_points(uuid[], text, uuid, text), public.revoke_award(uuid, text),
  public.search_members(text, uuid), public.list_points_log()
from public, anon;
grant execute on function
  public.award_points(uuid[], text, uuid, text), public.revoke_award(uuid, text),
  public.search_members(text, uuid), public.list_points_log()
to authenticated;

-- Members see new and revoked awards without reopening the app.
alter publication supabase_realtime add table public.point_awards;

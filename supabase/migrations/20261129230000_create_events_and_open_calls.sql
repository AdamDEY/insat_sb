-- Events and registration, then open calls and applications.
-- Rules: an admin manages their own subunit; the branch admin manages every subunit.

create function private.can_manage(target_host text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_roles
    where user_id = (select auth.uid()) and subunit_id in (target_host, 'sb')
  );
$$;

-- Dates and times are local to the branch.
create function private.today()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Africa/Tunis')::date;
$$;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  host_id text not null
    check (host_id in ('sb', 'cs', 'ras', 'ias', 'pes', 'aess', 'sight', 'embs', 'wie')),
  co_host_ids text[] not null default '{}'
    check (co_host_ids <@ array['sb', 'cs', 'ras', 'ias', 'pes', 'aess', 'sight', 'embs', 'wie']),
  kind text not null check (kind in ('workshop', 'training', 'hackathon', 'gathering')),
  status text not null default 'draft' check (status in ('draft', 'published', 'cancelled')),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 4000),
  location text not null check (char_length(btrim(location)) between 1 and 120),
  event_date date not null,
  end_date date not null,
  starts_at time not null,
  ends_at time not null,
  seats integer not null check (seats between 1 and 5000),
  registration_closes date not null,
  has_waitlist boolean not null default true,
  what_to_bring text not null default '' check (char_length(what_to_bring) <= 500),
  trainers text not null default '' check (char_length(trainers) <= 500),
  confirmed_count integer not null default 0,
  waitlist_count integer not null default 0,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check (end_date >= event_date),
  check (end_date > event_date or ends_at > starts_at),
  check (registration_closes <= event_date)
);

create index events_status_date_idx on public.events (status, event_date);
create index events_host_idx on public.events (host_id);
create index events_created_by_idx on public.events (created_by);

alter table public.events enable row level security;

revoke all on table public.events from anon, authenticated;
grant select, delete on table public.events to authenticated;
-- The counts, author and id are never written by the app.
grant insert (
  host_id, co_host_ids, kind, status, title, description, location, event_date, end_date,
  starts_at, ends_at, seats, registration_closes, has_waitlist, what_to_bring, trainers
) on table public.events to authenticated;
grant update (status) on table public.events to authenticated;

create policy "Read published events, or those you manage" on public.events
  for select to authenticated
  using (status <> 'draft' or private.can_manage(host_id));

create policy "Admins create events" on public.events
  for insert to authenticated
  with check (status in ('draft', 'published') and private.can_manage(host_id));

create policy "Admins change event status" on public.events
  for update to authenticated
  using (private.can_manage(host_id))
  with check (private.can_manage(host_id));

-- Only drafts disappear. A published event is cancelled, so registrations keep their history.
create policy "Admins delete drafts" on public.events
  for delete to authenticated
  using (status = 'draft' and private.can_manage(host_id));

create function private.check_event_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status <> old.status and not (
    (old.status = 'draft' and new.status = 'published')
    or (old.status = 'published' and new.status = 'cancelled')
  ) then
    raise exception 'invalid_status_change' using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger events_check_status
  before update of status on public.events
  for each row execute function private.check_event_status();

create table public.registrations (
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null check (status in ('confirmed', 'waitlisted')),
  -- E.g. TKT-7F3K-92QX. Random, so a code can't be guessed from another one.
  ticket_code text not null unique default (
    'TKT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 4))
    || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 4))
  ),
  registered_at timestamptz not null default clock_timestamp(),
  primary key (event_id, user_id)
);

create index registrations_user_idx on public.registrations (user_id);

alter table public.registrations enable row level security;

-- Rows are only written by the functions below, which hold the seat limit.
revoke all on table public.registrations from anon, authenticated;
grant select on table public.registrations to authenticated;

create policy "Read own registrations, or those of events you manage" on public.registrations
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.events e
      where e.id = event_id and private.can_manage(e.host_id)
    )
  );

create function private.count_registrations()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target uuid := coalesce(new.event_id, old.event_id);
begin
  update public.events set
    confirmed_count = (
      select count(*) from public.registrations where event_id = target and status = 'confirmed'),
    waitlist_count = (
      select count(*) from public.registrations where event_id = target and status = 'waitlisted')
  where id = target;

  return null;
end;
$$;

create trigger registrations_count
  after insert or update or delete on public.registrations
  for each row execute function private.count_registrations();

create function private.register_for_event(target_event uuid)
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

create function private.cancel_registration(target_event uuid)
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

create table public.open_calls (
  id uuid primary key default gen_random_uuid(),
  host_id text not null
    check (host_id in ('sb', 'cs', 'ras', 'ias', 'pes', 'aess', 'sight', 'embs', 'wie')),
  event_id uuid references public.events (id) on delete set null,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 4000),
  apply_by date not null,
  status text not null default 'published' check (status in ('published', 'closed')),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index open_calls_host_idx on public.open_calls (host_id);
create index open_calls_event_idx on public.open_calls (event_id);
create index open_calls_created_by_idx on public.open_calls (created_by);

create table public.call_positions (
  id uuid primary key default gen_random_uuid(),
  call_id uuid not null references public.open_calls (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  seats integer not null check (seats between 1 and 500),
  sort_order smallint not null default 0
);

create index call_positions_call_idx on public.call_positions (call_id);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  position_id uuid not null references public.call_positions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  motivation text not null check (char_length(btrim(motivation)) between 1 and 1000),
  status text not null default 'under_review'
    check (status in ('under_review', 'shortlisted', 'accepted', 'not_selected')),
  created_at timestamptz not null default now(),
  unique (position_id, user_id)
);

create index applications_user_idx on public.applications (user_id);

alter table public.open_calls enable row level security;
alter table public.call_positions enable row level security;
alter table public.applications enable row level security;

revoke all on table public.open_calls, public.call_positions, public.applications
  from anon, authenticated;
grant select on table public.open_calls, public.call_positions, public.applications
  to authenticated;
grant insert (host_id, event_id, title, description, apply_by) on table public.open_calls
  to authenticated;
grant update (status) on table public.open_calls to authenticated;
grant insert (call_id, title, seats, sort_order) on table public.call_positions to authenticated;
grant update (status) on table public.applications to authenticated;
grant delete on table public.applications to authenticated;

create function private.can_review(target_position uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.call_positions p
    join public.open_calls c on c.id = p.call_id
    where p.id = target_position and private.can_manage(c.host_id)
  );
$$;

create policy "Members read calls" on public.open_calls
  for select to authenticated using (true);

create policy "Admins open calls" on public.open_calls
  for insert to authenticated with check (private.can_manage(host_id));

create policy "Admins close calls" on public.open_calls
  for update to authenticated
  using (private.can_manage(host_id))
  with check (private.can_manage(host_id));

create policy "Members read positions" on public.call_positions
  for select to authenticated using (true);

create policy "Admins add positions" on public.call_positions
  for insert to authenticated
  with check (exists (
    select 1 from public.open_calls c where c.id = call_id and private.can_manage(c.host_id)
  ));

create policy "Read own applications, or those you review" on public.applications
  for select to authenticated
  using (user_id = (select auth.uid()) or private.can_review(position_id));

create policy "Admins decide on applications" on public.applications
  for update to authenticated
  using (private.can_review(position_id))
  with check (private.can_review(position_id));

-- A member can withdraw until someone has acted on the application.
create policy "Members withdraw pending applications" on public.applications
  for delete to authenticated
  using (user_id = (select auth.uid()) and status = 'under_review');

create function private.check_position_seats()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  capacity integer;
begin
  if new.status = 'accepted' and old.status <> 'accepted' then
    select seats into capacity from public.call_positions
    where id = new.position_id for update;

    if (select count(*) from public.applications
        where position_id = new.position_id and status = 'accepted') >= capacity then
      raise exception 'position_full' using errcode = '23514';
    end if;
  end if;

  return new;
end;
$$;

create trigger applications_check_seats
  before update of status on public.applications
  for each row execute function private.check_position_seats();

-- One application per chosen position, all or nothing.
create function private.apply_to_call(target_call uuid, position_ids uuid[], motivation text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  member uuid := (select auth.uid());
  target public.open_calls;
begin
  if not exists (select 1 from public.profiles where id = member) then
    raise exception 'profile_required' using errcode = '42501';
  end if;

  select * into target from public.open_calls where id = target_call;

  if target.id is null or target.status <> 'published' or private.today() > target.apply_by then
    raise exception 'call_closed' using errcode = '23514';
  end if;

  if coalesce(cardinality(position_ids), 0) = 0 or exists (
    select 1 from unnest(position_ids) as chosen (id)
    where not exists (
      select 1 from public.call_positions p where p.id = chosen.id and p.call_id = target_call)
  ) then
    raise exception 'invalid_positions' using errcode = '23514';
  end if;

  insert into public.applications (position_id, user_id, motivation)
  select distinct chosen.id, member, btrim(apply_to_call.motivation)
  from unnest(position_ids) as chosen (id)
  on conflict (position_id, user_id) do nothing;
end;
$$;

-- Applicant details for the people reviewing a call, and nobody else.
create function private.list_applicants(target_call uuid)
returns table (
  application_id uuid, position_id uuid, status text, motivation text, first_name text,
  last_name text, study_field text, study_year smallint, email text
)
language sql
stable
security definer
set search_path = ''
as $$
  select a.id, a.position_id, a.status, a.motivation, p.first_name, p.last_name,
    p.study_field, p.study_year, u.email::text
  from public.applications a
  join public.call_positions cp on cp.id = a.position_id
  join public.open_calls c on c.id = cp.call_id
  join public.profiles p on p.id = a.user_id
  join auth.users u on u.id = a.user_id
  where c.id = target_call and private.can_manage(c.host_id)
  order by a.created_at;
$$;

revoke execute on all functions in schema private from public;
grant execute on function
  private.is_sb_admin(), private.list_admins(), private.grant_admin(text, text),
  private.can_manage(text), private.can_review(uuid), private.register_for_event(uuid),
  private.cancel_registration(uuid), private.apply_to_call(uuid, uuid[], text),
  private.list_applicants(uuid)
to authenticated;

-- The API only sees `public`, so these wrappers run as the caller.
create function public.register_for_event(target_event uuid)
returns text language sql security invoker set search_path = ''
as $$ select private.register_for_event(target_event); $$;

create function public.cancel_registration(target_event uuid)
returns void language sql security invoker set search_path = ''
as $$ select private.cancel_registration(target_event); $$;

create function public.apply_to_call(target_call uuid, position_ids uuid[], motivation text)
returns void language sql security invoker set search_path = ''
as $$ select private.apply_to_call(target_call, position_ids, motivation); $$;

create function public.list_applicants(target_call uuid)
returns table (
  application_id uuid, position_id uuid, status text, motivation text, first_name text,
  last_name text, study_field text, study_year smallint, email text
)
language sql stable security invoker set search_path = ''
as $$ select * from private.list_applicants(target_call); $$;

-- Creates a call and its positions together. Row level security decides who may.
create function public.create_open_call(
  host_id text, title text, description text, apply_by date, positions jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  new_id uuid := gen_random_uuid();
begin
  if coalesce(jsonb_array_length(positions), 0) = 0 then
    raise exception 'positions_required' using errcode = '23514';
  end if;

  if apply_by < (now() at time zone 'Africa/Tunis')::date then
    raise exception 'deadline_passed' using errcode = '23514';
  end if;

  insert into public.open_calls (host_id, title, description, apply_by)
  values (
    create_open_call.host_id, create_open_call.title,
    create_open_call.description, create_open_call.apply_by
  )
  returning id into new_id;

  insert into public.call_positions (call_id, title, seats, sort_order)
  select new_id, item.value ->> 'title', (item.value ->> 'seats')::integer, item.ordinality
  from jsonb_array_elements(positions) with ordinality as item (value, ordinality);

  return new_id;
end;
$$;

revoke execute on function
  public.register_for_event(uuid), public.cancel_registration(uuid),
  public.apply_to_call(uuid, uuid[], text), public.list_applicants(uuid),
  public.create_open_call(text, text, text, date, jsonb)
from public, anon;
grant execute on function
  public.register_for_event(uuid), public.cancel_registration(uuid),
  public.apply_to_call(uuid, uuid[], text), public.list_applicants(uuid),
  public.create_open_call(text, text, text, date, jsonb)
to authenticated;

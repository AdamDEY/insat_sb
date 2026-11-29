-- Who administers the branch ('sb') and each subunit: the Vice Chair Technical Activities.
-- The primary key keeps one admin per subunit; a person holds at most one role.

create table public.admin_roles (
  subunit_id text primary key
    check (subunit_id in ('sb', 'cs', 'ras', 'ias', 'pes', 'aess', 'sight', 'embs', 'wie')),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  granted_by uuid references public.profiles (id) on delete set null,
  granted_at timestamptz not null default now()
);

create index admin_roles_granted_by_idx on public.admin_roles (granted_by);

alter table public.admin_roles enable row level security;

-- Security definer so policies can ask this without reading the table through itself.
create function private.is_sb_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_roles
    where subunit_id = 'sb' and user_id = (select auth.uid())
  );
$$;

-- The app can read and remove roles. They are only added through grant_admin below, and the
-- branch admin's own row is set directly in the database.
revoke all on table public.admin_roles from anon, authenticated;
grant select, delete on table public.admin_roles to authenticated;

create policy "Read own role, or all as branch admin" on public.admin_roles
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_sb_admin()));

create policy "Branch admin removes subunit admins" on public.admin_roles
  for delete to authenticated
  using (subunit_id <> 'sb' and (select private.is_sb_admin()));

-- Names and emails of the admins. Returns nothing to anyone but the branch admin, so other
-- members' profiles stay closed.
create function private.list_admins()
returns table (subunit_id text, user_id uuid, first_name text, last_name text, email text)
language sql
stable
security definer
set search_path = ''
as $$
  select r.subunit_id, r.user_id, p.first_name, p.last_name, u.email::text
  from public.admin_roles r
  join public.profiles p on p.id = r.user_id
  join auth.users u on u.id = r.user_id
  where private.is_sb_admin()
  order by r.subunit_id;
$$;

-- Gives a subunit's admin role to the member with this email, replacing whoever held it.
create function private.grant_admin(target_subunit text, target_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_id uuid;
begin
  if not private.is_sb_admin() then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  if target_subunit = 'sb' then
    raise exception 'branch_role_is_fixed' using errcode = '42501';
  end if;

  select p.id into target_id
  from auth.users u
  join public.profiles p on p.id = u.id
  where lower(u.email) = lower(btrim(target_email));

  if target_id is null then
    raise exception 'member_not_found' using errcode = 'P0002';
  end if;

  if exists (
    select 1 from public.admin_roles r
    where r.user_id = target_id and r.subunit_id <> target_subunit
  ) then
    raise exception 'already_admin' using errcode = '23505';
  end if;

  insert into public.admin_roles (subunit_id, user_id, granted_by)
  values (target_subunit, target_id, (select auth.uid()))
  on conflict (subunit_id) do update
    set user_id = excluded.user_id,
        granted_by = excluded.granted_by,
        granted_at = now();
end;
$$;

revoke execute on function private.is_sb_admin() from public;
revoke execute on function private.list_admins() from public;
revoke execute on function private.grant_admin(text, text) from public;
grant usage on schema private to authenticated;
grant execute on function private.is_sb_admin() to authenticated;
grant execute on function private.list_admins() to authenticated;
grant execute on function private.grant_admin(text, text) to authenticated;

-- The API only sees `public`, so these thin wrappers run as the caller.
create function public.list_admins()
returns table (subunit_id text, user_id uuid, first_name text, last_name text, email text)
language sql
stable
security invoker
set search_path = ''
as $$
  select * from private.list_admins();
$$;

create function public.grant_admin(target_subunit text, target_email text)
returns void
language sql
security invoker
set search_path = ''
as $$
  select private.grant_admin(target_subunit, target_email);
$$;

revoke execute on function public.list_admins() from public, anon;
revoke execute on function public.grant_admin(text, text) from public, anon;
grant execute on function public.list_admins() to authenticated;
grant execute on function public.grant_admin(text, text) to authenticated;

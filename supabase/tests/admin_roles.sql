-- Access rules for admin_roles. Run the whole file in one go: it makes throwaway accounts,
-- checks what each can do, and rolls everything back. A broken rule raises an error.
-- Needs the branch role to be free inside the transaction, so it clears the table first.

begin;

delete from public.admin_roles;

insert into auth.users (id, email, raw_user_meta_data)
select id, email, jsonb_build_object(
  'first_name', 'Test', 'last_name', 'Member', 'phone', '20000000',
  'birth_date', '2003-01-01', 'study_field', 'gl', 'study_year', 3, 'has_consented', true)
from (values
  ('00000000-0000-4000-8000-000000000001'::uuid, 'rls-board@insat.ucar.tn'),
  ('00000000-0000-4000-8000-000000000002'::uuid, 'rls-chapter@insat.ucar.tn'),
  ('00000000-0000-4000-8000-000000000003'::uuid, 'rls-member@insat.ucar.tn')
) as t (id, email);

insert into public.admin_roles (subunit_id, user_id)
values ('sb', '00000000-0000-4000-8000-000000000001');

set local role authenticated;

-- A normal member sees nothing and can change nothing.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000003","role":"authenticated"}', true);

do $$
begin
  assert (select count(*) from public.admin_roles) = 0, 'member can read roles';
  assert (select count(*) from public.list_admins()) = 0, 'member can list admins';

  begin
    perform public.grant_admin('cs', 'rls-member@insat.ucar.tn');
    raise exception 'member could grant access';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.admin_roles (subunit_id, user_id)
    values ('cs', '00000000-0000-4000-8000-000000000003');
    raise exception 'member could insert a role';
  exception when insufficient_privilege then null;
  end;

  delete from public.admin_roles;
end;
$$;

-- The branch admin grants a subunit role, but can't touch the branch role.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}', true);

do $$
begin
  assert (select count(*) from public.admin_roles) = 1, 'member removed the branch admin';
  perform public.grant_admin('cs', ' RLS-Chapter@insat.ucar.tn ');
  assert (select count(*) from public.list_admins()) = 2, 'grant did not work';

  begin
    perform public.grant_admin('sb', 'rls-member@insat.ucar.tn');
    raise exception 'branch role could be reassigned';
  exception when insufficient_privilege then null;
  end;

  begin
    perform public.grant_admin('ras', 'rls-chapter@insat.ucar.tn');
    raise exception 'one person got two roles';
  exception when unique_violation then null;
  end;

  begin
    perform public.grant_admin('ras', 'nobody@insat.ucar.tn');
    raise exception 'granted to an unknown email';
  exception when no_data_found then null;
  end;

  delete from public.admin_roles where subunit_id = 'sb';
  assert (select count(*) from public.admin_roles) = 2, 'branch admin was removed';
end;
$$;

-- A subunit admin sees only their own role and can't manage others.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000002","role":"authenticated"}', true);

do $$
begin
  assert (select count(*) from public.admin_roles) = 1, 'subunit admin sees other roles';
  assert (select count(*) from public.list_admins()) = 0, 'subunit admin can list admins';

  begin
    perform public.grant_admin('ras', 'rls-member@insat.ucar.tn');
    raise exception 'subunit admin could grant access';
  exception when insufficient_privilege then null;
  end;

  delete from public.admin_roles;
  assert (select count(*) from public.admin_roles) = 1, 'subunit admin removed a role';
end;
$$;

-- The branch admin removes the subunit admin.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}', true);

do $$
begin
  delete from public.admin_roles where subunit_id = 'cs';
  assert (select count(*) from public.admin_roles) = 1, 'branch admin could not remove access';
end;
$$;

rollback;

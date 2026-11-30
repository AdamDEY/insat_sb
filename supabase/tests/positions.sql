-- Rules for position points. Run the whole file in one query of its own, after the
-- migrations: it makes throwaway accounts and rows, checks the rules, and rolls them back.

begin;

delete from public.admin_roles;

insert into auth.users (id, email, raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000005' || n)::uuid, 'pos-' || n || '@insat.ucar.tn',
  jsonb_build_object(
    'first_name', 'Test', 'last_name', 'Officer ' || n, 'phone', '20000000',
    'birth_date', '2003-01-01', 'study_field', 'gl', 'study_year', 3, 'has_consented', true)
from generate_series(1, 4) as n;

-- 1 = CS admin, 2 = branch admin, 3 and 4 = members.
insert into public.admin_roles (subunit_id, user_id)
values ('cs', '00000000-0000-4000-8000-000000000051'),
  ('sb', '00000000-0000-4000-8000-000000000052');

do $$
begin
  assert private.semester('2026-08-01') = '2026-S1', 'August starts semester 1';
  assert private.semester('2026-12-31') = '2026-S1', 'December ends semester 1';
  assert private.semester('2027-01-01') = '2026-S2', 'January starts semester 2';
  assert private.semester('2027-07-31') = '2026-S2', 'July ends semester 2';
end;
$$;

create temporary view test_awards with (security_invoker = true) as
  select * from public.point_awards
  where user_id::text like '00000000-0000-4000-8000-00000000005_';
grant select on test_awards to authenticated;

set local role authenticated;

-- A subunit admin can't give positions.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000051","role":"authenticated"}', true);

do $$
begin
  begin
    perform public.award_position(
      array['00000000-0000-4000-8000-000000000053']::uuid[], 'committee', 'cs', '');
    raise exception 'subunit admin gave a position';
  exception when insufficient_privilege then null;
  end;
end;
$$;

-- The branch admin.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000052","role":"authenticated"}', true);

do $$
declare
  one constant uuid[] := array['00000000-0000-4000-8000-000000000053'];
  wrong record;
begin
  begin
    perform public.award_position(
      array['00000000-0000-4000-8000-000000000052']::uuid[], 'sb-board', 'sb', '');
    raise exception 'admin gave themselves a position';
  exception when check_violation then
    assert sqlerrm = 'own_award', 'wrong reason: ' || sqlerrm;
  end;

  for wrong in
    select * from (values ('sb-board', 'cs'), ('chair', 'sb'), ('committee', null))
      as list (rule, subunit)
  loop
    begin
      perform public.award_position(one, wrong.rule, wrong.subunit, '');
      raise exception 'accepted % in %', wrong.rule, wrong.subunit;
    exception when check_violation then
      assert sqlerrm = 'invalid_subunit', 'wrong reason: ' || sqlerrm;
    end;
  end loop;

  perform public.award_position(one, 'committee', 'cs', '');

  begin
    perform public.award_position(one, 'chair', 'cs', '');
    raise exception 'two positions in one subunit';
  exception when unique_violation then
    assert sqlerrm = 'position_taken', 'wrong reason: ' || sqlerrm;
  end;

  -- Another subunit in the same semester is allowed.
  perform public.award_position(one, 'chair', 'ras', '');
  assert (select sum(points) from test_awards) = 50, 'points are wrong';
end;
$$;

-- The CS admin sees the CS position but can't take it back.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000051","role":"authenticated"}', true);

do $$
begin
  assert (select not can_revoke from public.list_points_log()
          where member_name = 'Test Officer 3' and host_id = 'cs'), 'offered to revoke';

  begin
    perform public.revoke_award((select id from test_awards where host_id = 'cs'), 'No');
    raise exception 'subunit admin revoked a position';
  exception when insufficient_privilege then null;
  end;
end;
$$;

-- Once revoked, the position can be given again.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-000000000052","role":"authenticated"}', true);

do $$
begin
  perform public.revoke_award((select id from test_awards where host_id = 'cs'), 'Changed');
  perform public.award_position(
    array['00000000-0000-4000-8000-000000000053']::uuid[], 'chair', 'cs', '');
  assert (select count(*) from test_awards) = 3, 'award count';
end;
$$;

rollback;

select 'position rules passed' as result;

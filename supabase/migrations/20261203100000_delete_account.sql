-- Members delete their own account, as the App Store and Google Play require.
-- Everything that is theirs goes with it through the foreign keys: profile, registrations,
-- attendance, points, applications and notifications. What they did for others, such as
-- events they created or points they gave, stays without their name.
-- Rules: an admin has their role removed first, so the SB board admin can't delete their
-- account from the app. A seat at an event that hasn't started goes to the waitlist, as with a
-- cancellation, without the late-cancellation penalty.

create function private.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  member uuid := (select auth.uid());
  freed uuid;
begin
  if member is null then
    raise exception 'not_allowed' using errcode = '42501';
  end if;

  if exists (select 1 from public.admin_roles where user_id = member) then
    raise exception 'admin_role' using errcode = '23514';
  end if;

  -- The event rows are locked as a cancellation locks them, so seats can't be counted twice.
  -- A ticket already scanned in means the seat was used.
  for freed in
    select e.id from public.events e
    join public.registrations r on r.event_id = e.id
    where r.user_id = member and r.status = 'confirmed' and e.status = 'published'
      and (e.event_date + e.starts_at) > (now() at time zone 'Africa/Tunis')
      and not exists (
        select 1 from public.attendance a where a.event_id = e.id and a.user_id = member)
    order by e.id
    for update of e
  loop
    delete from public.registrations where event_id = freed and user_id = member;

    update public.registrations set status = 'confirmed', promoted_at = clock_timestamp()
    where event_id = freed and user_id = (
      select user_id from public.registrations
      where event_id = freed and status = 'waitlisted'
      order by registered_at
      limit 1
    );
  end loop;

  -- Also ends the account's sessions. A token already issued keeps working until it expires,
  -- but there is nothing left for it to read.
  delete from auth.users where id = member;
end;
$$;

revoke execute on function private.delete_account() from public;
grant execute on function private.delete_account() to authenticated;

-- The API only sees `public`, so this wrapper runs as the caller.
create function public.delete_account()
returns void language sql security invoker set search_path = ''
as $$ select private.delete_account(); $$;

revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;

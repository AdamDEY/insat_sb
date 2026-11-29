-- One profile per account, filled from the sign-up form.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null check (char_length(btrim(first_name)) between 1 and 80),
  last_name text not null check (char_length(btrim(last_name)) between 1 and 80),
  phone text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  birth_date date not null check (birth_date >= date '1900-01-01'),
  study_field text not null
    check (study_field in ('rt', 'gl', 'iia', 'imi', 'mpi', 'cba', 'ch', 'bio')),
  study_year smallint not null check (study_year between 1 and 5),
  ieee_number text check (char_length(ieee_number) <= 20),
  interest_ids text[] not null default '{}'
    check (interest_ids <@ array['cs', 'ras', 'ias', 'pes', 'aess', 'sight', 'embs', 'wie']),
  consented_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- People read and edit only their own profile. Rows are created by the trigger below,
-- and the consent date can't be changed from the app.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (
  first_name, last_name, phone, birth_date, study_field, study_year, ieee_number, interest_ids
) on table public.profiles to authenticated;

create policy "Read own profile" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "Update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Kept out of the exposed schemas so it can't be called through the API.
create schema if not exists private;

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- Security definer because there is no session yet while email confirmation is pending.
-- The metadata is typed by the user, so it only ever fills that user's own profile and
-- must never be used to decide what someone is allowed to do.
create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := new.raw_user_meta_data;
begin
  -- Accounts made elsewhere (e.g. the dashboard) have no form data.
  if meta ->> 'first_name' is null then
    return new;
  end if;

  insert into public.profiles (
    id, first_name, last_name, phone, birth_date, study_field, study_year,
    ieee_number, interest_ids, consented_at
  )
  values (
    new.id,
    meta ->> 'first_name',
    meta ->> 'last_name',
    meta ->> 'phone',
    (meta ->> 'birth_date')::date,
    meta ->> 'study_field',
    (meta ->> 'study_year')::smallint,
    nullif(meta ->> 'ieee_number', ''),
    array(select jsonb_array_elements_text(coalesce(meta -> 'interest_ids', '[]'::jsonb))),
    -- Null, and so rejected, unless the box was ticked.
    case when (meta ->> 'has_consented')::boolean then now() end
  );

  return new;
end;
$$;

revoke execute on function private.set_updated_at() from public;
revoke execute on function private.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

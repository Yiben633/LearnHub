begin;

create type public.account_status as enum ('active', 'blocked');
alter table public.profiles
  add column account_status public.account_status not null default 'active';
revoke insert, update, delete, truncate on public.profiles
  from public, anon, authenticated, service_role;

-- Let the migration fail atomically on legacy multi-admin databases.
do $$
begin
  if (select count(*) from public.profiles where role = 'admin') > 1 then
    raise exception 'Multiple existing administrators. Reconcile verified identities before deploying U03.';
  end if;
end;
$$;
create unique index profiles_single_admin_idx on public.profiles (role)
  where role = 'admin';

create table private.registration_settings (
  singleton boolean primary key default true check (singleton),
  admin_email text not null check (
    admin_email = pg_catalog.lower(pg_catalog.btrim(admin_email)) and admin_email like '%_@gmail.com'
  ),
  instructor_signup_enabled boolean not null default false,
  bootstrap_user_id uuid
);
create table private.account_authority_audit (
  id bigint generated always as identity primary key,
  subject_id uuid not null,
  actor_id uuid,
  operator_role name not null default session_user,
  action text not null check (action in ('bootstrap_admin', 'repair_profile', 'block', 'unblock')),
  created_at timestamptz not null default now()
);
alter table private.registration_settings enable row level security;
alter table private.account_authority_audit enable row level security;
revoke all on private.registration_settings, private.account_authority_audit
  from public, anon, authenticated, service_role;

create function private.configure_registration(p_admin_email text, p_instructor_signup_enabled boolean)
returns void language plpgsql set search_path = '' as $$
declare reserved text := pg_catalog.lower(pg_catalog.btrim(p_admin_email));
begin
  if reserved is null or reserved !~ '^[^@[:space:]]+@gmail[.]com$'
    or p_instructor_signup_enabled is null then
    raise sqlstate 'PT400' using message = 'Invalid registration settings';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(37004);
  if exists (
    select from public.profiles p join auth.users u on u.id = p.id
    where p.role = 'admin' and pg_catalog.lower(pg_catalog.btrim(u.email)) is distinct from reserved
  ) then
    raise sqlstate 'PT409' using message = 'Existing administrator differs from the configured identity';
  end if;
  insert into private.registration_settings (admin_email, instructor_signup_enabled)
  values (reserved, p_instructor_signup_enabled)
  on conflict (singleton) do update set
    bootstrap_user_id = case when private.registration_settings.admin_email = excluded.admin_email
      then private.registration_settings.bootstrap_user_id end,
    admin_email = excluded.admin_email,
    instructor_signup_enabled = excluded.instructor_signup_enabled;
end;
$$;

create function private.authorize_admin_identity(p_user_id uuid) returns void
language plpgsql set search_path = '' as $$
declare reserved text;
begin
  perform pg_catalog.pg_advisory_xact_lock(37004);
  select admin_email into reserved from private.registration_settings where singleton for update;
  if p_user_id is null or reserved is null then
    raise sqlstate 'PT400' using message = 'Configure registration and supply an Auth UUID';
  end if;
  if exists (select from auth.users u where u.id = p_user_id or pg_catalog.lower(pg_catalog.btrim(u.email)) = reserved)
    or exists (select from public.profiles p where p.role = 'admin') then
    raise sqlstate 'PT409' using message = 'Existing identity requires explicit approval';
  end if;
  update private.registration_settings set bootstrap_user_id = p_user_id where singleton;
end;
$$;

create function private.guard_registration() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  settings private.registration_settings;
  normalized_email text := pg_catalog.lower(pg_catalog.btrim(new.email));
  intent text := new.raw_user_meta_data ->> 'requested_role';
begin
  select * into settings from private.registration_settings where singleton;
  if tg_op = 'UPDATE' then
    if exists (select from public.profiles p where p.id = old.id and p.role = 'admin')
      and (new.email is distinct from old.email or new.email_change is distinct from old.email_change
        or new.email_confirmed_at is null or new.deleted_at is not null
        or new.banned_until > pg_catalog.now()) then
      raise sqlstate 'PT403' using message = 'Administrator identity change unavailable';
    end if;
    if new.email is not distinct from old.email and new.email_change is not distinct from old.email_change then
      return new;
    end if;
    if settings.admin_email is null or normalized_email = settings.admin_email
      or pg_catalog.lower(pg_catalog.btrim(new.email_change)) = settings.admin_email then
      raise sqlstate 'PT403' using message = 'Account change unavailable';
    end if;
    return new;
  end if;

  -- Only the Auth Admin create endpoint accepts a caller-supplied Auth UUID.
  if normalized_email = settings.admin_email
    and new.id = settings.bootstrap_user_id
    and new.email_confirmed_at is null
    and intent is null then
    return new;
  end if;
  if settings.admin_email is null or normalized_email is null
    or normalized_email = settings.admin_email
    or (intent is not null and (
      intent not in ('student', 'instructor')
      or normalized_email !~ '^[^@[:space:]]+@gmail[.]com$'
      or (intent = 'instructor' and not settings.instructor_signup_enabled)
    )) then
    raise sqlstate 'PT403' using message = 'Registration unavailable';
  end if;
  return new;
end;
$$;
create trigger learnhub_auth_registration_guard
  before insert or update of email, email_change, email_confirmed_at, banned_until, deleted_at on auth.users
  for each row execute function private.guard_registration();

create or replace function private.provision_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(nullif(pg_catalog.left(pg_catalog.btrim(new.raw_user_meta_data ->> 'full_name'), 80), ''), 'Học viên'),
    case when new.raw_user_meta_data ->> 'requested_role' = 'instructor'
      then 'instructor'::public.app_role else 'student'::public.app_role end
  );
  return new;
end;
$$;

create or replace function private.actor_role() returns public.app_role
language sql stable security definer set search_path = '' as $$
  select p.role
  from public.profiles p join auth.users u on u.id = p.id
  where p.id = (select auth.uid()) and p.account_status = 'active'
    and u.email_confirmed_at is not null and u.deleted_at is null
    and (u.banned_until is null or u.banned_until <= pg_catalog.now())
    and coalesce((select auth.jwt()) ->> 'is_anonymous', 'false') <> 'true'
$$;

create function private.verified_actor() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := auth.uid();
begin
  if actor is null or coalesce(auth.jwt() ->> 'is_anonymous', 'false') = 'true' then
    raise sqlstate 'PT401' using message = 'Sign-in required';
  end if;
  if not exists (
    select from auth.users u where u.id = actor and u.email_confirmed_at is not null and u.deleted_at is null
      and (u.banned_until is null or u.banned_until <= pg_catalog.now())
  ) then
    raise sqlstate 'PT403' using message = 'Account unavailable';
  end if;
  return actor;
end;
$$;

create or replace function private.require_role(expected public.app_role, lock_role boolean default false)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := private.verified_actor();
  actual public.app_role;
begin
  if lock_role then
    select p.role into actual from public.profiles p where p.id = actor and p.account_status = 'active' for share;
  else
    select p.role into actual from public.profiles p where p.id = actor and p.account_status = 'active';
  end if;
  if actual is distinct from expected then
    raise sqlstate 'PT403' using message = 'Role denied';
  end if;
  return actor;
end;
$$;

create or replace function public.get_my_profile() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  actor uuid := private.verified_actor();
  profile public.profiles;
begin
  select * into profile from public.profiles p where p.id = actor;
  if not found then raise sqlstate 'PT404' using message = 'Profile unavailable'; end if;
  if profile.account_status <> 'active' then
    raise sqlstate 'PT403' using message = 'Account blocked';
  end if;
  return pg_catalog.jsonb_build_object('id', profile.id, 'displayName', profile.full_name,
    'avatarUrl', profile.avatar_url, 'role', profile.role, 'accountStatus', profile.account_status);
end;
$$;

create function private.protect_admin_status() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.role = 'admin' and new.account_status <> 'active' then
    raise sqlstate 'PT409' using message = 'Cannot block the administrator';
  end if;
  return new;
end;
$$;
create trigger profiles_protect_admin_status
  before update of account_status on public.profiles
  for each row execute function private.protect_admin_status();

create function private.bootstrap_admin(p_user_id uuid, p_allow_legacy boolean default false) returns boolean
language plpgsql set search_path = '' as $$
declare
  reserved text;
  identity auth.users;
  profile_role public.app_role;
begin
  perform pg_catalog.pg_advisory_xact_lock(37004);
  select admin_email into reserved from private.registration_settings where singleton for share;
  select * into identity from auth.users where id = p_user_id for update;
  if reserved is null or pg_catalog.lower(pg_catalog.btrim(identity.email)) is distinct from reserved
    or identity.email_confirmed_at is null or identity.deleted_at is not null
    or identity.banned_until > pg_catalog.now() then
    raise sqlstate 'PT403' using message = 'Verified bootstrap identity required';
  end if;
  select p.role into profile_role from public.profiles p where p.id = p_user_id for update;
  if profile_role = 'admin' then return false; end if;
  if exists (select from public.profiles p where p.role = 'admin') then
    raise sqlstate 'PT409' using message = 'Administrator already assigned';
  end if;
  if p_user_id is distinct from (
    select bootstrap_user_id from private.registration_settings where singleton
  )
    and p_allow_legacy is not true then
    raise sqlstate 'PT409' using message = 'Existing identity requires explicit approval';
  end if;
  if profile_role is null then
    insert into public.profiles (id, full_name, role) values (p_user_id, 'Quản trị viên', 'admin');
  else
    update public.profiles set role = 'admin', account_status = 'active' where id = p_user_id;
  end if;
  insert into private.account_authority_audit (subject_id, action) values (p_user_id, 'bootstrap_admin');
  return true;
end;
$$;

create function private.repair_student_profile(p_user_id uuid) returns boolean
language plpgsql set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  select u.id, 'Học viên' from auth.users u
    join private.registration_settings s on s.singleton
  where u.id = p_user_id and u.email_confirmed_at is not null and u.deleted_at is null
    and pg_catalog.lower(pg_catalog.btrim(u.email)) <> s.admin_email
  on conflict (id) do nothing;
  if not found then return false; end if;
  insert into private.account_authority_audit (subject_id, action) values (p_user_id, 'repair_profile');
  return true;
end;
$$;

create function public.set_account_status(p_user_id uuid, p_status public.account_status) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare actor uuid := private.require_role('admin', true); current_status public.account_status;
begin
  if p_user_id is null or p_status is null then
    raise sqlstate 'PT400' using message = 'Invalid account status';
  end if;
  select p.account_status into current_status from public.profiles p
  where p.id = p_user_id and p.role <> 'admin' for update;
  if not found then raise sqlstate 'PT404' using message = 'Account unavailable'; end if;
  if current_status is distinct from p_status then
    update public.profiles set account_status = p_status where id = p_user_id;
    insert into private.account_authority_audit (subject_id, actor_id, action)
    values (p_user_id, actor, case when p_status = 'blocked' then 'block' else 'unblock' end);
  end if;
  return pg_catalog.jsonb_build_object('id', p_user_id, 'accountStatus', p_status);
end;
$$;

revoke execute on function private.configure_registration(text, boolean), private.authorize_admin_identity(uuid), private.guard_registration(),
  private.verified_actor(), private.protect_admin_status(), private.bootstrap_admin(uuid, boolean),
  private.repair_student_profile(uuid) from public, anon, authenticated, service_role;
revoke execute on function public.set_account_status(uuid, public.account_status) from public, anon, authenticated, service_role;
grant execute on function public.set_account_status(uuid, public.account_status) to authenticated;

commit;

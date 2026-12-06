begin;

alter table private.registration_settings
  add column root_admin_id uuid references auth.users(id) on delete restrict,
  add column require_registration_terms boolean not null default true;

-- V2 allowed one Admin. Preserve that identity only when its authority and
-- confirmed Auth identity agree with the recorded bootstrap and reservation.
do $$
begin
  update private.registration_settings s set root_admin_id = p.id
  from public.profiles p join auth.users u on u.id = p.id
  where s.singleton and p.role = 'admin' and p.account_status = 'active'
    and u.email_confirmed_at is not null and u.deleted_at is null
    and (u.banned_until is null or u.banned_until <= pg_catalog.now())
    and pg_catalog.lower(pg_catalog.btrim(u.email)) = s.admin_email
    and exists (select 1 from private.account_authority_audit a
      where a.subject_id = p.id and a.action = 'bootstrap_admin');
  if exists (select 1 from public.profiles where role = 'admin')
    and not exists (select 1 from private.registration_settings where root_admin_id is not null) then
    raise exception 'Reconcile the existing administrator UUID before enabling admin applications';
  end if;
end;
$$;
-- The settings singleton now anchors one root. Additional Admins can only be
-- created through audited approval once the root is active.
drop index public.profiles_single_admin_idx;

create table private.admin_registration_requests (
  user_id uuid primary key references auth.users(id) on delete restrict,
  registered_email text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  submitted_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid references public.profiles(id) on delete restrict,
  check ((status = 'pending' and decided_at is null and decided_by is null)
      or (status <> 'pending' and decided_at is not null and decided_by is not null))
);
alter table private.admin_registration_requests enable row level security;
revoke all on private.admin_registration_requests from public, anon, authenticated, service_role;
create index admin_registration_pending_idx on private.admin_registration_requests (submitted_at, user_id)
  where status = 'pending';

create table private.registration_terms_acceptances (
  user_id uuid primary key references auth.users(id) on delete cascade,
  version text not null check (version = 'learnhub-registration-v1'),
  accepted_at timestamptz not null default now()
);
alter table private.registration_terms_acceptances enable row level security;
revoke all on private.registration_terms_acceptances from public, anon, authenticated, service_role;

alter table private.account_authority_audit drop constraint account_authority_audit_action_check;
alter table private.account_authority_audit add constraint account_authority_audit_action_check
  check (action in ('bootstrap_admin', 'repair_profile', 'block', 'unblock', 'approve_admin_request', 'reject_admin_request'));

-- Gmail alias equivalence is used only to deny access to the reserved mailbox.
-- The trusted bootstrap and review still bind an exact email and UUID.
create function private.gmail_mailbox(address text) returns text
language sql immutable strict set search_path = '' as $$
  select case when pg_catalog.lower(pg_catalog.btrim(address)) ~ '^[^@[:space:]]+@gmail[.]com$'
    then pg_catalog.replace(pg_catalog.split_part(pg_catalog.split_part(pg_catalog.lower(pg_catalog.btrim(address)), '@', 1), '+', 1), '.', '')
  end
$$;

create or replace function private.configure_registration(p_admin_email text, p_instructor_signup_enabled boolean)
returns void language plpgsql set search_path = '' as $$
declare reserved text := pg_catalog.lower(pg_catalog.btrim(p_admin_email));
begin
  if private.gmail_mailbox(reserved) is null or p_instructor_signup_enabled is null then
    raise sqlstate 'PT400' using message = 'Invalid registration settings';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(37004);
  if exists (select 1 from private.registration_settings s
    where s.root_admin_id is not null and s.admin_email is distinct from reserved) then
    raise sqlstate 'PT409' using message = 'Root administrator identity cannot be replaced';
  end if;
  insert into private.registration_settings (admin_email, instructor_signup_enabled)
  values (reserved, p_instructor_signup_enabled)
  on conflict (singleton) do update set
    bootstrap_user_id = case when private.registration_settings.admin_email = excluded.admin_email
      then private.registration_settings.bootstrap_user_id end,
    admin_email = excluded.admin_email, instructor_signup_enabled = excluded.instructor_signup_enabled;
end;
$$;

create or replace function private.guard_registration() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  settings private.registration_settings;
  normalized_email text := pg_catalog.lower(pg_catalog.btrim(new.email));
  intent text := new.raw_user_meta_data ->> 'requested_role';
  terms text := new.raw_user_meta_data ->> 'terms_version';
begin
  select * into settings from private.registration_settings where singleton;
  if tg_op = 'UPDATE' then
    if exists (select 1 from public.profiles p where p.id = old.id and p.role = 'admin')
      and (new.email is distinct from old.email or new.email_change is distinct from old.email_change
        or new.email_confirmed_at is null or new.deleted_at is not null or new.banned_until > pg_catalog.now()) then
      raise sqlstate 'PT403' using message = 'Administrator identity change unavailable';
    end if;
    if new.email is not distinct from old.email and new.email_change is not distinct from old.email_change then
      return new;
    end if;
    if settings.admin_email is null
      or private.gmail_mailbox(normalized_email) = private.gmail_mailbox(settings.admin_email)
      or private.gmail_mailbox(new.email_change) = private.gmail_mailbox(settings.admin_email) then
      raise sqlstate 'PT403' using message = 'Account change unavailable';
    end if;
    return new;
  end if;

  if normalized_email = settings.admin_email and new.id = settings.bootstrap_user_id
    and new.email_confirmed_at is null and intent is null then
    return new;
  end if;
  if settings.admin_email is null or private.gmail_mailbox(normalized_email) is null
    or private.gmail_mailbox(normalized_email) = private.gmail_mailbox(settings.admin_email)
    or (intent is not null and intent not in ('student', 'instructor', 'admin'))
    or (intent = 'instructor' and not settings.instructor_signup_enabled)
    or ((intent = 'admin' or settings.require_registration_terms or terms is not null)
      and terms is distinct from 'learnhub-registration-v1') then
    raise sqlstate 'PT403' using message = 'Registration unavailable';
  end if;

  if pg_catalog.length(new.raw_user_meta_data ->> 'school') > 120
    or pg_catalog.length(new.raw_user_meta_data ->> 'student_code') > 40
    or pg_catalog.length(new.raw_user_meta_data ->> 'study_level') > 80
    or pg_catalog.length(new.raw_user_meta_data ->> 'organization') > 120
    or pg_catalog.length(new.raw_user_meta_data ->> 'specialty') > 120
    or pg_catalog.length(new.raw_user_meta_data ->> 'bio') > 500 then
    raise sqlstate 'PT400' using message = 'Registration unavailable';
  end if;
  return new;
end;
$$;

create or replace function private.provision_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  intent text := new.raw_user_meta_data ->> 'requested_role';
  terms text := new.raw_user_meta_data ->> 'terms_version';
begin
  if terms = 'learnhub-registration-v1' then
    insert into private.registration_terms_acceptances (user_id, version) values (new.id, terms);
  end if;
  if intent = 'admin' then
    insert into private.admin_registration_requests (user_id, registered_email)
    values (new.id, pg_catalog.lower(pg_catalog.btrim(new.email)));
    return new;
  end if;
  insert into public.profiles (id, full_name, role)
  values (new.id,
    coalesce(nullif(pg_catalog.left(pg_catalog.btrim(new.raw_user_meta_data ->> 'full_name'), 80), ''), 'Học viên'),
    case when intent = 'instructor' then 'instructor'::public.app_role else 'student'::public.app_role end);
  return new;
end;
$$;

-- Keep V2's operator repair escape hatch from accidentally granting a role to
-- any application that is deliberately missing a profile.
create or replace function private.repair_student_profile(p_user_id uuid) returns boolean
language plpgsql set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  select u.id, 'Học viên' from auth.users u join private.registration_settings s on s.singleton
  where u.id = p_user_id and u.email_confirmed_at is not null and u.deleted_at is null
    and private.gmail_mailbox(u.email) is distinct from private.gmail_mailbox(s.admin_email)
    and not exists (select 1 from private.admin_registration_requests r where r.user_id = u.id)
  on conflict (id) do nothing;
  if not found then return false; end if;
  insert into private.account_authority_audit (subject_id, action) values (p_user_id, 'repair_profile');
  return true;
end;
$$;

create or replace function public.get_my_profile() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  actor uuid := private.verified_actor();
  profile public.profiles;
  request_status text;
begin
  select * into profile from public.profiles p where p.id = actor;
  if not found then
    select status into request_status from private.admin_registration_requests where user_id = actor;
    if request_status = 'pending' then raise sqlstate 'PT403' using message = 'Admin request pending'; end if;
    if request_status = 'rejected' then raise sqlstate 'PT403' using message = 'Admin request rejected'; end if;
    raise sqlstate 'PT404' using message = 'Profile unavailable';
  end if;
  if profile.account_status <> 'active' then raise sqlstate 'PT403' using message = 'Account blocked'; end if;
  return pg_catalog.jsonb_build_object('id', profile.id, 'displayName', profile.full_name,
    'avatarUrl', profile.avatar_url, 'role', profile.role, 'accountStatus', profile.account_status);
end;
$$;

-- Existing bootstrap validates exact UUID, email and Auth verification.
-- Record its root marker in the very same transaction when it writes audit.
create function private.record_bootstrapped_root() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update private.registration_settings set root_admin_id = new.subject_id
    where singleton and root_admin_id is null;
  if not found then raise sqlstate 'PT409' using message = 'Root administrator already assigned'; end if;
  return new;
end;
$$;
create trigger record_bootstrapped_root after insert on private.account_authority_audit
  for each row when (new.action = 'bootstrap_admin') execute function private.record_bootstrapped_root();

create function public.list_admin_registration_requests(p_page integer default 1, p_page_size integer default 20) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare offset_rows bigint := private.page_offset(p_page, p_page_size);
begin
  perform private.require_role('admin');
  return (
    with pending as materialized (
      select r.user_id, u.email, r.submitted_at
      from private.admin_registration_requests r join auth.users u on u.id = r.user_id
      where r.status = 'pending' and u.email_confirmed_at is not null and u.deleted_at is null
        and (u.banned_until is null or u.banned_until <= pg_catalog.now())
        and pg_catalog.lower(pg_catalog.btrim(u.email)) = r.registered_email
    ), page as (
      select * from pending order by submitted_at, user_id limit p_page_size offset offset_rows
    )
    select pg_catalog.jsonb_build_object('items', coalesce(pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object('id', user_id, 'email', email, 'submittedAt', submitted_at)
      order by submitted_at, user_id), '[]'::jsonb),
      'total', (select pg_catalog.count(*) from pending), 'page', p_page, 'pageSize', p_page_size)
    from page
  );
end;
$$;

create function public.decide_admin_registration(p_user_id uuid, p_decision text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := private.require_role('admin', true);
  settings private.registration_settings;
  request private.admin_registration_requests;
  identity auth.users;
begin
  if p_user_id is null or p_user_id = actor or p_decision is null or p_decision not in ('approve', 'reject') then
    raise sqlstate 'PT400' using message = 'Invalid application decision';
  end if;
  if not exists (
    select 1 from auth.sessions s where s.id::text = (auth.jwt() ->> 'session_id')
      and s.user_id = actor
      and (coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
        or s.created_at >= pg_catalog.now() - interval '15 minutes')
      and (s.not_after is null or s.not_after > pg_catalog.now())
  ) then
    raise sqlstate 'PT403' using message = 'Recent administrator session required';
  end if;
  select * into settings from private.registration_settings where singleton for share;
  if not exists (select 1 from public.profiles p join auth.users u on u.id = p.id
    where p.id = settings.root_admin_id and p.role = 'admin' and p.account_status = 'active'
      and u.email_confirmed_at is not null and u.deleted_at is null
      and (u.banned_until is null or u.banned_until <= pg_catalog.now())
      and pg_catalog.lower(pg_catalog.btrim(u.email)) = settings.admin_email) then
    raise sqlstate 'PT403' using message = 'Root administrator unavailable';
  end if;
  select * into request from private.admin_registration_requests where user_id = p_user_id for update;
  if not found then raise sqlstate 'PT404' using message = 'Application unavailable'; end if;
  if request.status <> 'pending' then raise sqlstate 'PT409' using message = 'Application already decided'; end if;
  select * into identity from auth.users where id = p_user_id for share;
  if identity.email_confirmed_at is null or identity.deleted_at is not null
    or identity.banned_until > pg_catalog.now()
    or pg_catalog.lower(pg_catalog.btrim(identity.email)) is distinct from request.registered_email
    or private.gmail_mailbox(identity.email) = private.gmail_mailbox(settings.admin_email)
    or exists (select 1 from public.profiles where id = p_user_id) then
    raise sqlstate 'PT403' using message = 'Application identity unavailable';
  end if;
  if p_decision = 'approve' then
    insert into public.profiles (id, role, full_name) values (p_user_id, 'admin', 'Quản trị viên');
  end if;
  update private.admin_registration_requests
    set status = case when p_decision = 'approve' then 'approved' else 'rejected' end,
        decided_at = pg_catalog.now(), decided_by = actor where user_id = p_user_id
    returning * into request;
  insert into private.account_authority_audit (subject_id, actor_id, action)
    values (p_user_id, actor, case when p_decision = 'approve' then 'approve_admin_request' else 'reject_admin_request' end);
  return pg_catalog.jsonb_build_object('id', request.user_id, 'status', request.status);
end;
$$;

revoke execute on function private.gmail_mailbox(text), private.record_bootstrapped_root()
  from public, anon, authenticated, service_role;
revoke execute on function public.list_admin_registration_requests(integer, integer),
  public.decide_admin_registration(uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.list_admin_registration_requests(integer, integer),
  public.decide_admin_registration(uuid, text) to authenticated;

commit;

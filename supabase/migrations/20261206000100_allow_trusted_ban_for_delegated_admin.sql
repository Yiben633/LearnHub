begin;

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
    -- Auth operators can ban a delegated Admin through Supabase Auth. Keep
    -- every Admin identity immutable and protect the verified root from bans.
    if exists (select 1 from public.profiles p where p.id = old.id and p.role = 'admin')
      and (new.email is distinct from old.email or new.email_change is distinct from old.email_change
        or new.email_confirmed_at is null or new.deleted_at is not null
        or (new.banned_until > pg_catalog.now()
          and (settings.root_admin_id is null or old.id = settings.root_admin_id))) then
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

commit;

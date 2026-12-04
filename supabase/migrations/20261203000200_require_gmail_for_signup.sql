begin;

create function private.require_signup_gmail() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.email is null
    or pg_catalog.lower(pg_catalog.btrim(new.email)) !~ '^[^@[:space:]]+@gmail[.]com$' then
    raise sqlstate 'PT403' using message = 'Registration unavailable';
  end if;
  return new;
end;
$$;

-- Existing Auth identities are left as-is. This also covers old clients without intent.
create trigger learnhub_auth_require_signup_gmail
  before insert on auth.users
  for each row execute function private.require_signup_gmail();

revoke execute on function private.require_signup_gmail()
  from public, anon, authenticated, service_role;

commit;

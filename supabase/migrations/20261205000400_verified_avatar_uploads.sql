begin;

drop policy avatars_owner_upload on storage.objects;
create policy avatars_owner_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and private.owns_profile_media(name)
    and pg_catalog.split_part(name, '/', 2) = 'cover');

-- The authenticated client can clear an avatar or replace a cover. Only the
-- trusted image worker can publish a new avatar after decoding its bytes.
create or replace function public.set_my_profile_media(p_kind text, p_path text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare actor uuid := private.verified_actor(); profile public.profiles; previous text;
begin
  select * into profile from public.profiles where id = actor and account_status = 'active' for update;
  if not found or p_kind is null or p_kind not in ('avatar','cover')
    or (p_kind = 'cover' and profile.role = 'admin')
    or (p_kind = 'avatar' and p_path is not null) then
    raise sqlstate 'PT403' using message = 'Media unavailable';
  end if;
  if p_path is not null then
    if not private.owns_profile_media(p_path) or pg_catalog.split_part(p_path,'/',2) <> 'cover' then
      raise sqlstate 'PT403' using message = 'Media unavailable';
    end if;
    perform 1 from storage.objects where bucket_id = 'avatars' and name = p_path for key share;
    if not found then raise sqlstate 'PT404' using message = 'Media unavailable'; end if;
  end if;
  if p_kind = 'avatar' then
    previous := profile.avatar_path;
    update public.profiles set avatar_path = null, avatar_url = null where id = actor;
  else
    previous := profile.cover_path;
    update public.profiles set cover_path = p_path where id = actor;
  end if;
  return pg_catalog.jsonb_build_object('previousPath', previous);
end;
$$;

create function public.commit_verified_avatar(p_actor uuid, p_path text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare previous text;
begin
  if p_actor is null or p_path is null or p_path !~ (
    '^' || p_actor::text || '/avatar/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'
  ) then raise sqlstate 'PT403' using message = 'Avatar unavailable'; end if;

  select p.avatar_path into previous from public.profiles p join auth.users u on p.id = u.id
    where p.id = p_actor and p.account_status = 'active' and u.email_confirmed_at is not null
      and u.deleted_at is null and (u.banned_until is null or u.banned_until <= pg_catalog.now())
    for update of p;
  if not found then raise sqlstate 'PT403' using message = 'Avatar unavailable'; end if;
  perform 1 from storage.objects where bucket_id = 'avatars' and name = p_path for key share;
  if not found then raise sqlstate 'PT404' using message = 'Avatar unavailable'; end if;
  update public.profiles set avatar_path = p_path, avatar_url = null where id = p_actor;
  return pg_catalog.jsonb_build_object('previousPath', previous);
end;
$$;

revoke execute on function public.commit_verified_avatar(uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.commit_verified_avatar(uuid, text) to service_role;

create or replace function public.get_my_profile() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.verified_actor(); profile public.profiles; request_status text;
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
    'avatarPath', profile.avatar_path, 'avatarUrl', profile.avatar_url,
    'role', profile.role, 'accountStatus', profile.account_status);
end;
$$;

commit;

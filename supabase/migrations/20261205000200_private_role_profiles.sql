begin;

alter table public.profiles add column avatar_path text, add column cover_path text;
alter table public.profiles add constraint profiles_media_paths_check check (
  (avatar_path is null or avatar_path ~ ('^' || id::text || '/avatar/[a-f0-9-]+\.(jpg|png|webp)$')) and
  (cover_path is null or cover_path ~ ('^' || id::text || '/cover/[a-f0-9-]+\.(jpg|png|webp)$'))
);

create table private.student_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  phone text, birth_date date, school text, major text, class_name text,
  student_code text, study_level text, bio text, interests text, learning_goals text
);
create table private.instructor_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  phone text, organization text, job_title text, department text, degree text,
  specialty text, experience_years integer check (experience_years between 0 and 80),
  bio text, skills text, website text
);
alter table private.student_profiles enable row level security;
alter table private.instructor_profiles enable row level security;
revoke all on private.student_profiles, private.instructor_profiles from public, anon, authenticated, service_role;

-- Preserve the authority and profile ID. Historical unverified signup metadata
-- stays in Auth and is not copied into editable profiles without consent.
insert into private.student_profiles (user_id) select id from public.profiles where role = 'student';
insert into private.instructor_profiles (user_id) select id from public.profiles where role = 'instructor';

create function private.profile_text(fields jsonb, field text, max_length integer) returns text
language plpgsql immutable set search_path = '' as $$
declare value text;
begin
  if fields -> field is null or pg_catalog.jsonb_typeof(fields -> field) = 'null' then return null; end if;
  if pg_catalog.jsonb_typeof(fields -> field) <> 'string' then
    raise sqlstate 'PT400' using message = 'Invalid profile value';
  end if;
  value := nullif(pg_catalog.btrim(fields ->> field, e' \t\r\n'), '');
  if pg_catalog.char_length(value) > max_length or value ~ '[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]' then
    raise sqlstate 'PT400' using message = 'Invalid profile value';
  end if;
  return value;
end;
$$;

create function public.get_my_profile_details() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.verified_actor(); profile public.profiles; details jsonb := '{}'::jsonb; stats jsonb := '{}'::jsonb;
begin
  select * into profile from public.profiles where id = actor and account_status = 'active';
  if not found then raise sqlstate 'PT403' using message = 'Profile unavailable'; end if;
  if profile.role = 'student' then
    select to_jsonb(s) - 'user_id' into details from private.student_profiles s where s.user_id = actor;
    select pg_catalog.jsonb_build_object(
      'enrolled', (select count(*) from public.enrollments e where e.user_id = actor),
      'completedLessons', (select count(*) from public.lesson_progress p where p.user_id = actor),
      'quizAttempts', (select count(*) from public.quiz_attempts q where q.user_id = actor)
    ) into stats;
  elsif profile.role = 'instructor' then
    select to_jsonb(i) - 'user_id' into details from private.instructor_profiles i where i.user_id = actor;
    select pg_catalog.jsonb_build_object(
      'courses', count(*), 'published', count(*) filter (where c.status = 'published'),
      'pending', count(*) filter (where c.status = 'pending_review'),
      'draft', count(*) filter (where c.status = 'draft'), 'rejected', count(*) filter (where c.status = 'rejected'),
      'archived', count(*) filter (where c.status = 'archived'),
      'learners', (select count(distinct e.user_id) from public.enrollments e
        join public.courses owned on owned.id = e.course_id where owned.instructor_id = actor)
    ) into stats from public.courses c where c.instructor_id = actor;
  end if;
  return pg_catalog.jsonb_build_object('id', actor, 'role', profile.role,
    'avatarPath', profile.avatar_path, 'coverPath', case when profile.role <> 'admin' then profile.cover_path end,
    'details', coalesce(details, '{}'::jsonb), 'stats', stats);
end;
$$;

create function public.save_my_profile_details(p_role public.app_role, p_display_name text, p_details jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := private.verified_actor(); actual public.app_role;
  allowed text[]; v_phone text; v_birth_date date; raw_date text; years integer; url text;
begin
  select role into actual from public.profiles where id = actor and account_status = 'active' for update;
  if actual is null or actual = 'admin' or actual is distinct from p_role then
    raise sqlstate 'PT403' using message = 'Profile fields unavailable';
  end if;
  allowed := case when actual = 'student' then array['phone','birth_date','school','major','class_name','student_code','study_level','bio','interests','learning_goals']
    else array['phone','organization','job_title','department','degree','specialty','experience_years','bio','skills','website'] end;
  if pg_catalog.jsonb_typeof(p_details) is distinct from 'object' or exists (
    select from pg_catalog.jsonb_object_keys(p_details) k where not (k = any(allowed))
  ) or coalesce(pg_catalog.char_length(pg_catalog.btrim(p_display_name)), 0) not between 1 and 80 then
    raise sqlstate 'PT400' using message = 'Invalid profile fields';
  end if;
  v_phone := private.profile_text(p_details, 'phone', 24);
  if v_phone is not null and (v_phone !~ '^\+?[0-9(). -]+$'
    or char_length(pg_catalog.regexp_replace(v_phone, '[^0-9]', '', 'g')) not between 7 and 15) then
    raise sqlstate 'PT400' using message = 'Invalid phone number';
  end if;
  if actual = 'student' then
    raw_date := private.profile_text(p_details, 'birth_date', 10);
    if raw_date is not null then
      if raw_date !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' or not pg_catalog.pg_input_is_valid(raw_date, 'date') then
        raise sqlstate 'PT400' using message = 'Invalid date of birth';
      end if;
      v_birth_date := raw_date::date;
      if v_birth_date < date '1900-01-01' or v_birth_date > current_date then
        raise sqlstate 'PT400' using message = 'Invalid date of birth';
      end if;
    end if;
    insert into private.student_profiles values (actor, v_phone, v_birth_date,
      private.profile_text(p_details,'school',120), private.profile_text(p_details,'major',120),
      private.profile_text(p_details,'class_name',80), private.profile_text(p_details,'student_code',40),
      private.profile_text(p_details,'study_level',80), private.profile_text(p_details,'bio',500),
      private.profile_text(p_details,'interests',500), private.profile_text(p_details,'learning_goals',500))
    on conflict (user_id) do update set phone=excluded.phone, birth_date=excluded.birth_date,
      school=excluded.school, major=excluded.major, class_name=excluded.class_name, student_code=excluded.student_code,
      study_level=excluded.study_level, bio=excluded.bio, interests=excluded.interests, learning_goals=excluded.learning_goals;
  else
    if coalesce(pg_catalog.jsonb_typeof(p_details -> 'experience_years'), 'null') <> 'null' then
      if pg_catalog.jsonb_typeof(p_details -> 'experience_years') <> 'number' or
        p_details ->> 'experience_years' !~ '^(0|[1-9][0-9]?)$' then
        raise sqlstate 'PT400' using message = 'Invalid years of experience';
      end if;
      years := (p_details ->> 'experience_years')::integer;
      if years > 80 then raise sqlstate 'PT400' using message = 'Invalid years of experience'; end if;
    end if;
    url := private.profile_text(p_details, 'website', 300);
    if url is not null and (url !~* '^https://([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}([/?#].*)?$'
      or url ~ '[[:space:][:cntrl:]\\]') then
      raise sqlstate 'PT400' using message = 'Invalid portfolio URL';
    end if;
    insert into private.instructor_profiles values (actor, v_phone,
      private.profile_text(p_details,'organization',120), private.profile_text(p_details,'job_title',120),
      private.profile_text(p_details,'department',120), private.profile_text(p_details,'degree',120),
      private.profile_text(p_details,'specialty',120), years, private.profile_text(p_details,'bio',500),
      private.profile_text(p_details,'skills',500), url)
    on conflict (user_id) do update set phone=excluded.phone, organization=excluded.organization,
      job_title=excluded.job_title, department=excluded.department, degree=excluded.degree, specialty=excluded.specialty,
      experience_years=excluded.experience_years, bio=excluded.bio, skills=excluded.skills, website=excluded.website;
  end if;
  update public.profiles set full_name = pg_catalog.btrim(p_display_name) where id = actor;
  return public.get_my_profile();
end;
$$;

create or replace function public.update_my_profile(p_display_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare actor uuid := private.verified_actor();
begin
  if coalesce(pg_catalog.char_length(pg_catalog.btrim(p_display_name)), 0) not between 1 and 80 then
    raise sqlstate 'PT400' using message = 'Invalid profile name';
  end if;
  update public.profiles set full_name = pg_catalog.btrim(p_display_name)
    where id = actor and role <> 'admin' and account_status = 'active';
  if not found then raise sqlstate 'PT403' using message = 'Profile fields unavailable'; end if;
  return public.get_my_profile();
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 3145728, array['image/jpeg','image/png','image/webp']);

create function private.owns_profile_media(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and private.actor_role() = p.role
    and object_name ~ ('^' || p.id::text || '/(avatar|cover)/[a-f0-9-]+\.(jpg|png|webp)$')
    and (p.role <> 'admin' or pg_catalog.split_part(object_name, '/', 2) = 'avatar'));
$$;

create policy avatars_owner_read on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and private.owns_profile_media(name));
create policy avatars_owner_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and private.owns_profile_media(name));
create policy avatars_owner_cleanup on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and private.owns_profile_media(name)
    and not exists (select 1 from public.profiles p where p.id = auth.uid() and (p.avatar_path = name or p.cover_path = name)));

create function public.set_my_profile_media(p_kind text, p_path text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare actor uuid := private.verified_actor(); profile public.profiles; previous text; object_id uuid;
begin
  select * into profile from public.profiles where id = actor and account_status = 'active' for update;
  if not found or p_kind is null or p_kind not in ('avatar','cover') or (p_kind = 'cover' and profile.role = 'admin') then
    raise sqlstate 'PT403' using message = 'Media unavailable';
  end if;
  if p_path is not null then
    if not private.owns_profile_media(p_path) or pg_catalog.split_part(p_path,'/',2) <> p_kind then
      raise sqlstate 'PT403' using message = 'Media unavailable';
    end if;
    select id into object_id from storage.objects where bucket_id = 'avatars' and name = p_path for key share;
    if not found then raise sqlstate 'PT404' using message = 'Media unavailable'; end if;
  end if;
  previous := case when p_kind = 'avatar' then profile.avatar_path else profile.cover_path end;
  if p_kind = 'avatar' then
    update public.profiles set avatar_path = p_path, avatar_url = null where id = actor;
  else
    update public.profiles set cover_path = p_path where id = actor;
  end if;
  return pg_catalog.jsonb_build_object('previousPath', previous);
end;
$$;

revoke execute on function private.profile_text(jsonb,text,integer), private.owns_profile_media(text),
  public.get_my_profile_details(), public.save_my_profile_details(public.app_role,text,jsonb),
  public.set_my_profile_media(text,text) from public, anon, authenticated, service_role;
grant execute on function private.owns_profile_media(text), public.get_my_profile_details(),
  public.save_my_profile_details(public.app_role,text,jsonb), public.set_my_profile_media(text,text) to authenticated;

commit;

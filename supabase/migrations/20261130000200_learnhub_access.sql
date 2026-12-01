begin;

create function private.actor_role() returns public.app_role
language sql stable security definer set search_path = '' as $$
  select p.role from public.profiles p where p.id = (select auth.uid())
    and coalesce((select auth.jwt()) ->> 'is_anonymous', 'false') <> 'true'
$$;

create function private.require_role(expected public.app_role, lock_role boolean default false)
returns uuid language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); actual public.app_role;
begin
  if actor is null or coalesce(auth.jwt() ->> 'is_anonymous', 'false') = 'true' then
    raise sqlstate 'PT401' using message = 'Sign-in required';
  end if;
  if lock_role then
    select p.role into actual from public.profiles p where p.id = actor for share;
  else
    select p.role into actual from public.profiles p where p.id = actor;
  end if;
  if actual is distinct from expected then
    raise sqlstate 'PT403' using message = 'Role denied';
  end if;
  return actor;
end;
$$;

create function private.owns_course(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.actor_role() = 'instructor' and exists (
    select from public.courses c where c.id = target and c.instructor_id = (select auth.uid())
  )
$$;

create function private.can_learn(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.actor_role() = 'student' and exists (
    select from public.enrollments e join public.courses c on c.id = e.course_id
    where e.course_id = target and e.user_id = (select auth.uid())
      and c.status in ('published', 'archived')
  )
$$;

create function private.can_preview(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.owns_course(target) or (
    private.actor_role() = 'admin' and exists (
      select from public.courses c where c.id = target and c.status <> 'draft'
    )
  )
$$;

create function private.can_read_quiz(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select from public.quizzes q where q.id = target
    and (private.can_preview(q.course_id) or private.can_learn(q.course_id)))
$$;

create function private.can_read_options(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select from public.questions q where q.id = target and private.can_read_quiz(q.quiz_id))
$$;

create function private.can_read_media(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select from public.lessons l
    where (l.video_path = object_name or l.captions_path = object_name)
      and (private.can_preview(l.course_id) or private.can_learn(l.course_id))
  )
$$;

-- Direct writes are intentionally denied. Mutation RPCs own state and column checks.
grant select on public.profiles, public.categories, public.courses, public.course_reviews,
  public.sections, public.enrollments, public.lesson_progress, public.quizzes,
  public.questions, public.answer_options, public.quiz_attempts to authenticated;
grant select (id, section_id, course_id, title, content, duration_seconds, position)
  on public.lessons to authenticated;

create policy profiles_read_self on public.profiles for select to authenticated
  using (id = (select auth.uid()) and (select private.actor_role()) is not null);
create policy categories_read_authoring on public.categories for select to authenticated
  using ((select private.actor_role()) in ('instructor', 'admin'));
create policy courses_read_preview on public.courses for select to authenticated
  using (private.can_preview(id));
create policy reviews_read_preview on public.course_reviews for select to authenticated
  using (private.can_preview(course_id));
create policy sections_read_scoped on public.sections for select to authenticated
  using (private.can_preview(course_id) or private.can_learn(course_id));
create policy lessons_read_scoped on public.lessons for select to authenticated
  using (private.can_preview(course_id) or private.can_learn(course_id));
create policy enrollments_read_scoped on public.enrollments for select to authenticated
  using ((user_id = (select auth.uid()) and (select private.actor_role()) = 'student')
    or private.owns_course(course_id));
create policy progress_read_scoped on public.lesson_progress for select to authenticated
  using ((user_id = (select auth.uid()) and (select private.actor_role()) = 'student')
    or private.owns_course(course_id));
create policy quizzes_read_scoped on public.quizzes for select to authenticated
  using (private.can_preview(course_id) or private.can_learn(course_id));
create policy questions_read_scoped on public.questions for select to authenticated
  using (private.can_read_quiz(quiz_id));
create policy options_read_scoped on public.answer_options for select to authenticated
  using (private.can_read_options(question_id));
create policy attempts_read_scoped on public.quiz_attempts for select to authenticated
  using ((user_id = (select auth.uid()) and (select private.actor_role()) = 'student')
    or private.owns_course(course_id));

insert into storage.buckets (id, name, public, allowed_mime_types)
values ('lesson-media', 'lesson-media', false, array['video/mp4', 'video/webm', 'text/vtt'])
on conflict (id) do nothing;

create policy lesson_media_read_scoped on storage.objects for select to authenticated
  using (bucket_id = 'lesson-media' and private.can_read_media(name));

create function public.get_my_profile() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare result jsonb;
begin
  select jsonb_build_object('id', p.id, 'displayName', p.full_name, 'avatarUrl', p.avatar_url, 'role', p.role)
  into result from public.profiles p where p.id = auth.uid() and private.actor_role() is not null;
  if result is null then raise sqlstate 'PT401' using message = 'Sign-in required'; end if;
  return result;
end;
$$;

create function public.update_my_profile(p_display_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if private.actor_role() is null then raise sqlstate 'PT401' using message = 'Sign-in required'; end if;
  if p_display_name is null or char_length(btrim(p_display_name)) not between 1 and 80 then
    raise sqlstate 'PT400' using message = 'Invalid display name';
  end if;
  update public.profiles set full_name = btrim(p_display_name) where id = auth.uid();
  return public.get_my_profile();
end;
$$;

create function public.set_instructor_access(p_user_id uuid, p_enabled boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare actor uuid := private.require_role('admin', true); target_role public.app_role;
begin
  if p_user_id is null or p_enabled is null then raise sqlstate 'PT400' using message = 'Invalid role change'; end if;
  if p_user_id = actor then raise sqlstate 'PT403' using message = 'Admin role is not editable here'; end if;
  target_role := case when p_enabled then 'instructor' else 'student' end;
  update public.profiles set role = target_role where id = p_user_id and role in ('student', 'instructor');
  if not found then raise sqlstate 'PT404' using message = 'User not found'; end if;
  return jsonb_build_object('id', p_user_id, 'role', target_role);
end;
$$;

create function private.keep_last_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'admin' then
    if tg_op = 'DELETE' then
      perform pg_catalog.pg_advisory_xact_lock(37004);
      if not exists (select from public.profiles p where p.role = 'admin' and p.id <> old.id) then
        raise sqlstate 'PT409' using message = 'Cannot remove the last admin';
      end if;
    elsif new.role <> 'admin' then
      perform pg_catalog.pg_advisory_xact_lock(37004);
      if not exists (select from public.profiles p where p.role = 'admin' and p.id <> old.id) then
        raise sqlstate 'PT409' using message = 'Cannot remove the last admin';
      end if;
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
create trigger profiles_keep_last_admin before update of role or delete on public.profiles
for each row execute function private.keep_last_admin();

revoke execute on all functions in schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.actor_role(), private.owns_course(uuid), private.can_preview(uuid),
  private.can_learn(uuid), private.can_read_quiz(uuid), private.can_read_options(uuid),
  private.can_read_media(text) to authenticated;
revoke execute on function public.get_my_profile(), public.update_my_profile(text),
  public.set_instructor_access(uuid, boolean) from public, anon, authenticated;
grant execute on function public.get_my_profile(), public.update_my_profile(text),
  public.set_instructor_access(uuid, boolean) to authenticated;
commit;

begin;

create function public.list_authoring_categories() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_role('instructor');
  return (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name) order by c.name, c.id), '[]'::jsonb)
    from public.categories c);
end;
$$;

create function public.list_owned_courses(p_q text default null, p_status public.course_status default null,
  p_page integer default 1, p_page_size integer default 12) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.require_role('instructor'); start_at bigint := private.page_offset(p_page, p_page_size); result jsonb;
begin
  if char_length(btrim(p_q)) > 100 then raise sqlstate 'PT400' using message = 'Invalid search'; end if;
  with matching as materialized (
    select c.id from public.courses c where c.instructor_id = actor and (p_status is null or c.status = p_status)
     and (nullif(btrim(p_q), '') is null or strpos(lower(c.title), lower(btrim(p_q))) > 0)
  ), page_rows as (
    select c as course, c.updated_at, c.id from public.courses c join matching m on c.id = m.id
    order by c.updated_at desc, c.id offset start_at limit p_page_size
  ) select private.page_result(jsonb_agg(private.course_summary(p.course) order by p.updated_at desc, p.id),
    p_page, p_page_size, (select count(*) from matching)) into result from page_rows p;
  return result;
end;
$$;

create function public.get_owned_course(p_course_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.require_role('instructor'); course public.courses;
begin
  select * into course from public.courses c where c.id = p_course_id and c.instructor_id = actor;
  if not found then raise sqlstate 'PT404' using message = 'Course not found'; end if;
  return private.course_summary(course) || jsonb_build_object(
    'description', course.description, 'thumbnailUrl', course.thumbnail_url, 'rejectionReason', course.rejection_reason,
    'reviewRound', course.review_round, 'curriculum', private.curriculum(course.id, true),
    'quiz', (select private.quiz_contents(q.id) from public.quizzes q where q.course_id = course.id));
end;
$$;

create function public.get_instructor_dashboard() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.require_role('instructor');
begin
  return jsonb_build_object(
    'countsByStatus', (select jsonb_object_agg(states.status, (select count(*) from public.courses c
      where c.instructor_id = actor and c.status = states.status))
      from unnest(enum_range(null::public.course_status)) as states(status)),
    'recentCourses', public.list_owned_courses(null, null, 1, 5) -> 'items');
end;
$$;

create function public.list_course_learners(p_course_id uuid, p_page integer default 1, p_page_size integer default 12)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.require_role('instructor'); start_at bigint := private.page_offset(p_page, p_page_size);
begin
  if not exists (select from public.courses c where c.id = p_course_id and c.instructor_id = actor) then
    raise sqlstate 'PT404' using message = 'Course not found';
  end if;
  return private.page_result((select jsonb_agg(jsonb_build_object(
    'learnerId', p.user_id, 'displayName', profile.full_name, 'enrolledAt', p.enrolled_at,
    'progress', private.course_progress(p.course_id, p.id)
  ) order by p.enrolled_at desc, p.id) from (
    select e.* from public.enrollments e where e.course_id = p_course_id
    order by e.enrolled_at desc, e.id offset start_at limit p_page_size
  ) p join public.profiles profile on profile.id = p.user_id), p_page, p_page_size,
  (select count(*) from public.enrollments e where e.course_id = p_course_id));
end;
$$;

create function public.list_course_attempts(p_course_id uuid, p_learner_id uuid default null,
  p_page integer default 1, p_page_size integer default 12)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.require_role('instructor'); start_at bigint := private.page_offset(p_page, p_page_size);
begin
  if not exists (select from public.courses c where c.id = p_course_id and c.instructor_id = actor) then
    raise sqlstate 'PT404' using message = 'Course not found';
  end if;
  return private.page_result((select jsonb_agg(private.attempt_summary(p.attempt) ||
    jsonb_build_object('learnerId', p.user_id, 'displayName', profile.full_name) order by p.submitted_at desc, p.id)
    from (select a as attempt, a.id, a.submitted_at, a.user_id from public.quiz_attempts a
      where a.course_id = p_course_id and (p_learner_id is null or a.user_id = p_learner_id)
      order by a.submitted_at desc, a.id offset start_at limit p_page_size
    ) p join public.profiles profile on profile.id = p.user_id), p_page, p_page_size,
    (select count(*) from public.quiz_attempts a where a.course_id = p_course_id and (p_learner_id is null or a.user_id = p_learner_id)));
end;
$$;

create function public.list_review_courses(p_status public.course_status default 'pending_review',
  p_page integer default 1, p_page_size integer default 12)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare start_at bigint := private.page_offset(p_page, p_page_size);
begin
  perform private.require_role('admin');
  return private.page_result((select jsonb_agg(private.course_summary(p.course) ||
    jsonb_build_object('authorName', profile.full_name, 'reviewRound', p.review_round, 'submittedAt', p.submitted_at)
    order by p.updated_at desc, p.id)
    from (select c as course, c.* from public.courses c where c.status <> 'draft' and (p_status is null or c.status = p_status)
      order by c.updated_at desc, c.id offset start_at limit p_page_size
    ) p join public.profiles profile on profile.id = p.instructor_id), p_page, p_page_size,
    (select count(*) from public.courses c where c.status <> 'draft' and (p_status is null or c.status = p_status)));
end;
$$;

create function public.get_course_review(p_course_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare course public.courses;
begin
  perform private.require_role('admin');
  select * into course from public.courses c where c.id = p_course_id and c.status <> 'draft';
  if not found then raise sqlstate 'PT404' using message = 'Course not found'; end if;
  return private.course_summary(course) || jsonb_build_object(
    'authorName', (select p.full_name from public.profiles p where p.id = course.instructor_id),
    'description', course.description, 'thumbnailUrl', course.thumbnail_url, 'reviewRound', course.review_round, 'submittedAt', course.submitted_at,
    'curriculum', private.curriculum(course.id, true),
    'quiz', (select private.quiz_contents(q.id) || jsonb_build_object('validForReview',
      course.status in ('pending_review', 'published', 'archived')) from public.quizzes q where q.course_id = course.id),
    'history', (select coalesce(jsonb_agg(jsonb_build_object('reviewRound', r.review_round,
      'decision', r.decision, 'reason', r.reason, 'decidedAt', r.decided_at) order by r.review_round desc), '[]'::jsonb)
      from public.course_reviews r where r.course_id = course.id)
  );
end;
$$;

create function public.list_users(p_q text default null, p_role public.app_role default null,
  p_page integer default 1, p_page_size integer default 12)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare start_at bigint := private.page_offset(p_page, p_page_size); result jsonb;
begin
  perform private.require_role('admin');
  if char_length(btrim(p_q)) > 100 then raise sqlstate 'PT400' using message = 'Invalid search'; end if;
  with matching as materialized (
    select p.id from public.profiles p where (p_role is null or p.role = p_role)
      and (nullif(btrim(p_q), '') is null or strpos(lower(p.full_name), lower(btrim(p_q))) > 0)
  ), page_rows as (
    select p.* from public.profiles p join matching m on p.id = m.id
    order by p.created_at desc, p.id offset start_at limit p_page_size
  ) select private.page_result(jsonb_agg(jsonb_build_object('id', p.id, 'displayName', p.full_name,
    'role', p.role, 'createdAt', p.created_at) order by p.created_at desc, p.id), p_page, p_page_size,
    (select count(*) from matching)) into result from page_rows p;
  return result;
end;
$$;

create function public.list_admin_categories(p_page integer default 1, p_page_size integer default 12)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare start_at bigint := private.page_offset(p_page, p_page_size);
begin
  perform private.require_role('admin');
  return private.page_result((select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name) order by p.name, p.id)
    from (select c.id, c.name from public.categories c order by c.name, c.id offset start_at limit p_page_size) p),
    p_page, p_page_size, (select count(*) from public.categories));
end;
$$;

create function public.save_category(p_name text, p_category_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare actor uuid := private.require_role('admin', true); category public.categories;
begin
  if p_category_id is null then
    insert into public.categories (name) values (btrim(p_name)) returning * into category;
  else
    update public.categories set name = btrim(p_name) where id = p_category_id returning * into category;
    if not found then raise sqlstate 'PT404' using message = 'Category not found'; end if;
  end if;
  return jsonb_build_object('id', category.id, 'name', category.name);
end;
$$;

create function public.delete_category(p_category_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare actor uuid := private.require_role('admin', true);
begin
  delete from public.categories where id = p_category_id;
  if not found then raise sqlstate 'PT404' using message = 'Category not found'; end if;
  return jsonb_build_object('id', p_category_id);
end;
$$;

create function public.get_admin_dashboard() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_role('admin');
  return jsonb_build_object(
    'userCount', (select count(*) from public.profiles),
    'publishedCourseCount', (select count(*) from public.courses c where c.status = 'published'),
    'pendingCourseCount', (select count(*) from public.courses c where c.status = 'pending_review'),
    'enrollmentCount', (select count(*) from public.enrollments),
    'quizAttemptCount', (select count(*) from public.quiz_attempts));
end;
$$;

do $$
declare fn regprocedure;
begin
  for fn in select p.oid::regprocedure from pg_catalog.pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname in (
      'list_authoring_categories', 'list_owned_courses', 'get_owned_course', 'get_instructor_dashboard', 'list_course_learners',
      'list_course_attempts', 'list_review_courses', 'get_course_review', 'list_users',
      'list_admin_categories', 'save_category', 'delete_category', 'get_admin_dashboard'
    )
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', fn);
    execute format('grant execute on function %s to authenticated', fn);
  end loop;
end;
$$;
commit;

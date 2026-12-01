begin;

create function private.page_offset(page_number integer, page_size integer) returns bigint
language plpgsql immutable set search_path = '' as $$
begin
  if page_number is null or page_number < 1 or page_size is null or page_size not between 1 and 50 then
    raise sqlstate 'PT400' using message = 'Invalid pagination';
  end if;
  return (page_number::bigint - 1) * page_size;
end;
$$;

create function private.page_result(items jsonb, page_number integer, page_size integer, total bigint) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_build_object('items', coalesce(items, '[]'::jsonb), 'page', page_number, 'pageSize', page_size, 'total', total)
$$;

create function private.public_course_card(course public.courses) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', course.id, 'title', course.title, 'level', course.level,
    'category', (select jsonb_build_object('id', c.id, 'name', c.name) from public.categories c where c.id = course.category_id),
    'thumbnailUrl', course.thumbnail_url, 'publishedAt', course.published_at,
    'instructorName', (select p.full_name from public.profiles p where p.id = course.instructor_id),
    'durationSeconds', (select coalesce(sum(l.duration_seconds), 0) from public.lessons l where l.course_id = course.id)
  )
$$;

create function public.list_public_categories() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name) order by c.name, c.id), '[]'::jsonb)
  from public.categories c where exists (select from public.courses course where course.category_id = c.id and course.status = 'published')
$$;

create function public.list_public_courses(
  p_q text default null, p_category_id uuid default null, p_level public.course_level default null,
  p_sort text default 'newest', p_page integer default 1, p_page_size integer default 12
) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare start_at bigint := private.page_offset(p_page, p_page_size); result jsonb;
begin
  if p_sort is null or p_sort not in ('newest', 'title_asc') or char_length(btrim(p_q)) > 100 then
    raise sqlstate 'PT400' using message = 'Invalid course filters';
  end if;
  with matching as materialized (
    select c.id from public.courses c where c.status = 'published'
      and (p_category_id is null or c.category_id = p_category_id)
      and (p_level is null or c.level = p_level)
      and (nullif(btrim(p_q), '') is null or strpos(lower(c.title), lower(btrim(p_q))) > 0)
  ), page_rows as (
    select c as course, row_number() over (order by
      case when p_sort = 'title_asc' then lower(c.title) end,
      case when p_sort = 'newest' then c.published_at end desc, c.id) as position
    from public.courses c join matching m on m.id = c.id order by position offset start_at limit p_page_size
  )
  select private.page_result(jsonb_agg(private.public_course_card(p.course) order by p.position), p_page, p_page_size,
    (select count(*) from matching)) into result from page_rows p;
  return result;
end;
$$;

create function public.get_public_course(p_course_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare course public.courses; outline jsonb;
begin
  select * into course from public.courses c where c.id = p_course_id and c.status = 'published';
  if not found then raise sqlstate 'PT404' using message = 'Course not found'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('title', s.title, 'lessons', (
    select coalesce(jsonb_agg(jsonb_build_object('title', l.title, 'durationSeconds', l.duration_seconds) order by l.position), '[]'::jsonb)
    from public.lessons l where l.section_id = s.id
  )) order by s.position), '[]'::jsonb)
  into outline from public.sections s where s.course_id = course.id;
  return private.public_course_card(course) || jsonb_build_object('description', course.description, 'curriculum', outline);
end;
$$;

create function private.course_progress(target uuid, enrollment uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'completedLessons', count(p.lesson_id), 'totalLessons', count(*),
    'percent', coalesce(round(100.0 * count(p.lesson_id) / nullif(count(*), 0)), 0)
  ) from public.lessons l left join public.lesson_progress p on p.lesson_id = l.id and p.enrollment_id = enrollment
  where l.course_id = target
$$;

create function private.resume_lesson(target uuid, enrollment uuid) returns uuid
language sql stable set search_path = '' as $$
  with ordered as (
    select l.id, row_number() over (order by s.position, l.position) as position, p.completed_at
    from public.sections s join public.lessons l on l.section_id = s.id
    left join public.lesson_progress p on p.enrollment_id = enrollment and p.lesson_id = l.id
    where s.course_id = target
  ), last_done as (
    select position from ordered where completed_at is not null order by completed_at desc, position desc limit 1
  )
  select id from ordered order by
    case when completed_at is null and position > (select position from last_done) then 0
         when completed_at is null then 1 else 2 end, position limit 1
$$;

create function private.student_enrollment(target uuid, actor uuid) returns public.enrollments
language plpgsql stable set search_path = '' as $$
declare enrollment public.enrollments;
begin
  select e.* into enrollment from public.enrollments e join public.courses c on c.id = e.course_id
  where e.course_id = target and e.user_id = actor and c.status in ('published', 'archived');
  if not found then raise sqlstate 'PT404' using message = 'Learning resource not found'; end if;
  return enrollment;
end;
$$;

create function public.enroll_in_course(p_course_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare actor uuid := private.require_role('student', true); enrollment public.enrollments;
begin
  perform 1 from public.courses c where c.id = p_course_id and c.status = 'published' for share;
  if not found then raise sqlstate 'PT404' using message = 'Course not available'; end if;
  insert into public.enrollments (user_id, course_id) values (actor, p_course_id)
  on conflict (user_id, course_id) do nothing;
  select e.* into enrollment from public.enrollments e where e.user_id = actor and e.course_id = p_course_id;
  return jsonb_build_object('id', enrollment.id, 'courseId', enrollment.course_id, 'enrolledAt', enrollment.enrolled_at);
end;
$$;

create function public.get_my_enrollment(p_course_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.require_role('student'); result jsonb;
begin
  select jsonb_build_object('id', e.id, 'enrolledAt', e.enrolled_at,
    'resumeLessonId', private.resume_lesson(e.course_id, e.id)) into result
  from public.enrollments e join public.courses c on c.id = e.course_id
  where e.user_id = actor and e.course_id = p_course_id and c.status = 'published';
  return result;
end;
$$;

create function public.get_learning_lesson(p_course_id uuid, p_lesson_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.require_role('student');
  enrollment public.enrollments := private.student_enrollment(p_course_id, actor);
  lesson public.lessons; outline jsonb;
begin
  select * into lesson from public.lessons l where l.id = p_lesson_id and l.course_id = p_course_id;
  if not found then raise sqlstate 'PT404' using message = 'Lesson not found'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'title', s.title, 'lessons', (
    select coalesce(jsonb_agg(jsonb_build_object('id', l.id, 'title', l.title,
      'completed', p.lesson_id is not null) order by l.position), '[]'::jsonb)
    from public.lessons l left join public.lesson_progress p on p.lesson_id = l.id and p.enrollment_id = enrollment.id
    where l.section_id = s.id
  )) order by s.position), '[]'::jsonb)
  into outline from public.sections s where s.course_id = p_course_id;
  return jsonb_build_object(
    'lesson', jsonb_build_object('id', lesson.id, 'title', lesson.title, 'text', lesson.content,
    'durationSeconds', lesson.duration_seconds, 'hasVideo', lesson.video_path is not null, 'hasCaptions', lesson.captions_path is not null),
    'curriculum', outline, 'quizId', (select q.id from public.quizzes q where q.course_id = p_course_id),
    'progress', private.course_progress(p_course_id, enrollment.id)
  );
end;
$$;

create function public.get_lesson_media_paths(p_course_id uuid, p_lesson_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare lesson public.lessons;
begin
  if not coalesce(private.can_preview(p_course_id) or private.can_learn(p_course_id), false) then
    raise sqlstate 'PT404' using message = 'Lesson not found';
  end if;
  select * into lesson from public.lessons l where l.id = p_lesson_id and l.course_id = p_course_id;
  if not found then raise sqlstate 'PT404' using message = 'Lesson not found'; end if;
  return jsonb_build_object('videoPath', lesson.video_path, 'captionsPath', lesson.captions_path);
end;
$$;

create function public.complete_lesson(p_course_id uuid, p_lesson_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare actor uuid := private.require_role('student', true);
  enrollment public.enrollments := private.student_enrollment(p_course_id, actor); completed timestamptz;
begin
  if not exists (select from public.lessons l where l.id = p_lesson_id and l.course_id = p_course_id) then
    raise sqlstate 'PT404' using message = 'Lesson not found';
  end if;
  insert into public.lesson_progress (enrollment_id, user_id, course_id, lesson_id)
  values (enrollment.id, actor, p_course_id, p_lesson_id) on conflict (enrollment_id, lesson_id) do nothing;
  select p.completed_at into completed from public.lesson_progress p where p.enrollment_id = enrollment.id and p.lesson_id = p_lesson_id;
  return jsonb_build_object('lessonId', p_lesson_id, 'completedAt', completed, 'progress', private.course_progress(p_course_id, enrollment.id));
end;
$$;

create function private.attempt_summary(attempt public.quiz_attempts) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', attempt.id, 'quizId', attempt.quiz_id,
    'quizTitle', (select q.title from public.quizzes q where q.id = attempt.quiz_id),
    'score', attempt.score, 'passingScore', attempt.passing_score, 'passed', attempt.passed, 'submittedAt', attempt.submitted_at)
$$;

create function public.get_quiz_for_student(p_quiz_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.require_role('student'); target_course uuid;
begin
  select q.course_id into target_course from public.quizzes q where q.id = p_quiz_id;
  perform private.student_enrollment(target_course, actor);
  return private.quiz_contents(p_quiz_id);
end;
$$;

create function public.submit_quiz(p_quiz_id uuid, p_submission_id uuid, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := private.require_role('student', true);
  quiz public.quizzes; enrollment public.enrollments; attempt public.quiz_attempts;
  total integer; matched integer; distinct_questions integer; correct integer; grade numeric(5,2);
  normalized jsonb; prior jsonb;
begin
  select * into quiz from public.quizzes q where q.id = p_quiz_id;
  enrollment := private.student_enrollment(quiz.course_id, actor);
  if p_submission_id is null or jsonb_typeof(p_answers) is distinct from 'array' then
    raise sqlstate 'PT400' using message = 'Invalid submission';
  end if;
  if jsonb_array_length(p_answers) not between 1 and 50 then raise sqlstate 'PT400' using message = 'Invalid answer count'; end if;
  if exists (select from jsonb_array_elements(p_answers) item(value)
    where jsonb_typeof(item.value) is distinct from 'object'
      or not coalesce(pg_catalog.pg_input_is_valid(item.value ->> 'questionId', 'uuid'), false)
      or not coalesce(pg_catalog.pg_input_is_valid(item.value ->> 'optionId', 'uuid'), false)) then
    raise sqlstate 'PT400' using message = 'Invalid answer identifiers';
  end if;

  -- Serialize submissions for this enrollment before looking up the idempotency key.
  perform 1 from public.enrollments e where e.id = enrollment.id for update;
  select jsonb_agg(jsonb_build_array(a."questionId", a."optionId") order by a."questionId", a."optionId")
    into normalized from jsonb_to_recordset(p_answers) as a("questionId" uuid, "optionId" uuid);
  select * into attempt from public.quiz_attempts a where a.user_id = actor and a.quiz_id = quiz.id and a.submission_id = p_submission_id;
  if found then
    select jsonb_agg(jsonb_build_array(a.question_id, a.option_id) order by a.question_id, a.option_id)
    into prior from public.attempt_answers a where a.attempt_id = attempt.id;
    if prior is distinct from normalized then raise sqlstate 'PT409' using message = 'Submission already used'; end if;
    return private.attempt_summary(attempt);
  end if;

  select count(*) into total from public.questions q where q.quiz_id = quiz.id;
  if total = 0 or total <> jsonb_array_length(p_answers) then raise sqlstate 'PT400' using message = 'Answer every question'; end if;
  select count(*), count(distinct q.id), count(*) filter (where k.correct_option_id = o.id)
    into matched, distinct_questions, correct
  from jsonb_to_recordset(p_answers) as a("questionId" uuid, "optionId" uuid)
  join public.questions q on q.id = a."questionId" and q.quiz_id = quiz.id
  join public.answer_options o on o.id = a."optionId" and o.question_id = q.id
  join private.quiz_answer_keys k on k.question_id = q.id;
  if matched <> total or distinct_questions <> total then raise sqlstate 'PT400' using message = 'Invalid quiz answers'; end if;
  grade := round(100.0 * correct / total, 2);
  insert into public.quiz_attempts (enrollment_id, user_id, course_id, quiz_id, submission_id, score, passing_score, passed)
  values (enrollment.id, actor, quiz.course_id, quiz.id, p_submission_id, grade, quiz.passing_score, grade >= quiz.passing_score)
  returning * into attempt;
  insert into public.attempt_answers (attempt_id, quiz_id, question_id, option_id)
  select attempt.id, quiz.id, a."questionId", a."optionId"
  from jsonb_to_recordset(p_answers) as a("questionId" uuid, "optionId" uuid);
  return private.attempt_summary(attempt);
end;
$$;

create function public.get_my_result(p_attempt_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.require_role('student'); attempt public.quiz_attempts;
begin
  select * into attempt from public.quiz_attempts a where a.id = p_attempt_id and a.user_id = actor;
  if not found then raise sqlstate 'PT404' using message = 'Result not found'; end if;
  return private.attempt_summary(attempt);
end;
$$;

create function public.list_my_results(p_page integer default 1, p_page_size integer default 12) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.require_role('student'); start_at bigint := private.page_offset(p_page, p_page_size);
begin
  return private.page_result(
    (select jsonb_agg(private.attempt_summary(p.attempt) order by p.at desc, p.id)
     from (select a as attempt, a.submitted_at as at, a.id from public.quiz_attempts a where a.user_id = actor
      order by a.submitted_at desc, a.id offset start_at limit p_page_size) p),
    p_page, p_page_size, (select count(*) from public.quiz_attempts a where a.user_id = actor));
end;
$$;

create function public.list_my_courses(p_page integer default 1, p_page_size integer default 12) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.require_role('student'); start_at bigint := private.page_offset(p_page, p_page_size);
begin
  return private.page_result((select jsonb_agg(jsonb_build_object(
    'courseId', p.course_id, 'title', p.title, 'status', p.status, 'enrolledAt', p.enrolled_at,
    'progress', private.course_progress(p.course_id, p.id), 'resumeLessonId', private.resume_lesson(p.course_id, p.id)
  ) order by p.enrolled_at desc, p.id) from (
    select e.*, c.title, c.status from public.enrollments e join public.courses c on c.id = e.course_id
    where e.user_id = actor and c.status in ('published', 'archived') order by e.enrolled_at desc, e.id offset start_at limit p_page_size
  ) p), p_page, p_page_size, (select count(*) from public.enrollments e join public.courses c on c.id = e.course_id
    where e.user_id = actor and c.status in ('published', 'archived')));
end;
$$;

create function public.get_student_dashboard() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('enrolledCount', courses -> 'total', 'recentCourses', courses -> 'items',
    'recentResults', public.list_my_results(1, 5) -> 'items')
  from (select public.list_my_courses(1, 5) as courses) page
$$;

revoke execute on function private.page_offset(integer, integer), private.page_result(jsonb, integer, integer, bigint),
  private.public_course_card(public.courses), private.course_progress(uuid, uuid), private.resume_lesson(uuid, uuid),
  private.student_enrollment(uuid, uuid), private.attempt_summary(public.quiz_attempts) from public, anon, authenticated;

do $$
declare fn record;
begin
  for fn in select p.oid::regprocedure as signature, p.proname from pg_catalog.pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname in (
      'list_public_categories', 'list_public_courses', 'get_public_course', 'enroll_in_course', 'get_my_enrollment',
      'get_learning_lesson', 'get_lesson_media_paths', 'complete_lesson', 'get_quiz_for_student',
      'submit_quiz', 'get_my_result', 'list_my_results', 'list_my_courses', 'get_student_dashboard'
    )
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', fn.signature);
    execute format('grant execute on function %s to authenticated', fn.signature);
    if fn.proname in ('list_public_categories', 'list_public_courses', 'get_public_course') then
      execute format('grant execute on function %s to anon', fn.signature);
    end if;
  end loop;
end;
$$;
commit;

begin;

create function private.editable_course(target uuid) returns public.courses
language plpgsql security definer set search_path = '' as $$
declare actor uuid := private.require_role('instructor', true); course public.courses;
begin
  select * into course from public.courses c where c.id = target and c.instructor_id = actor for update;
  if not found then raise sqlstate 'PT404' using message = 'Course not found'; end if;
  if course.status not in ('draft', 'rejected') then
    raise sqlstate 'PT409' using message = 'Course is not editable';
  end if;
  return course;
end;
$$;

create function private.course_summary(course public.courses) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', course.id, 'title', course.title, 'categoryId', course.category_id,
    'level', course.level, 'status', course.status, 'updatedAt', course.updated_at
  )
$$;

create function private.curriculum(target uuid, include_content boolean default false) returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(
    jsonb_build_object('id', s.id, 'title', s.title, 'lessons', (
      select coalesce(jsonb_agg(
        jsonb_build_object('id', l.id, 'title', l.title, 'durationSeconds', l.duration_seconds)
        || case when include_content then jsonb_build_object(
          'text', l.content, 'videoPath', l.video_path, 'captionsPath', l.captions_path
        ) else '{}'::jsonb end
        order by l.position
      ), '[]'::jsonb) from public.lessons l where l.section_id = s.id
    )) order by s.position
  ), '[]'::jsonb) from public.sections s where s.course_id = target
$$;

create function public.create_course(
  p_title text, p_description text default null, p_category_id uuid default null,
  p_level public.course_level default null, p_thumbnail_url text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := private.require_role('instructor', true); course public.courses;
begin
  if p_title is null or char_length(btrim(p_title)) not between 1 and 120 then
    raise sqlstate 'PT400' using message = 'Invalid course title';
  end if;
  insert into public.courses (instructor_id, title, description, category_id, level, thumbnail_url)
  values (actor, btrim(p_title), p_description, p_category_id, p_level, p_thumbnail_url)
  returning * into course;
  return private.course_summary(course);
end;
$$;

create function public.update_course(p_course_id uuid, p_patch jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare course public.courses := private.editable_course(p_course_id);
begin
  if jsonb_typeof(p_patch) is distinct from 'object'
    or (p_patch - array['title', 'description', 'categoryId', 'level', 'thumbnailUrl']) <> '{}'::jsonb then
    raise sqlstate 'PT400' using message = 'Invalid course fields';
  end if;
  update public.courses set
    title = case when p_patch ? 'title' then btrim(p_patch ->> 'title') else course.title end,
    description = case when p_patch ? 'description' then p_patch ->> 'description' else course.description end,
    category_id = case when p_patch ? 'categoryId' then (p_patch ->> 'categoryId')::uuid else course.category_id end,
    level = case when p_patch ? 'level' then (p_patch ->> 'level')::public.course_level else course.level end,
    thumbnail_url = case when p_patch ? 'thumbnailUrl' then p_patch ->> 'thumbnailUrl' else course.thumbnail_url end
  where id = course.id returning * into course;
  return private.course_summary(course);
end;
$$;

create function public.delete_draft_course(p_course_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare course public.courses := private.editable_course(p_course_id);
begin
  if course.status <> 'draft' or course.review_round <> 0 or exists (
    select from public.enrollments e where e.course_id = course.id
  ) then raise sqlstate 'PT409' using message = 'Course has history'; end if;
  delete from public.courses where id = course.id;
  return jsonb_build_object('id', course.id);
end;
$$;

create function public.save_section(p_course_id uuid, p_title text, p_section_id uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare course public.courses := private.editable_course(p_course_id); section public.sections;
begin
  if p_section_id is null then
    insert into public.sections (course_id, title, position)
    values (course.id, btrim(p_title), (select coalesce(max(s.position), 0) + 1 from public.sections s where s.course_id = course.id))
    returning * into section;
  else
    update public.sections s set title = btrim(p_title) where s.id = p_section_id and s.course_id = course.id returning * into section;
    if not found then raise sqlstate 'PT404' using message = 'Section not found'; end if;
  end if;
  return to_jsonb(section);
end;
$$;

create function public.delete_section(p_course_id uuid, p_section_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare course public.courses := private.editable_course(p_course_id);
begin
  delete from public.sections where id = p_section_id and course_id = course.id;
  if not found then raise sqlstate 'PT404' using message = 'Section not found'; end if;
  return jsonb_build_object('id', p_section_id);
end;
$$;

create function public.reorder_sections(p_course_id uuid, p_ids uuid[]) returns uuid[]
language plpgsql security definer set search_path = '' as $$
declare course public.courses := private.editable_course(p_course_id);
begin
  if p_ids is null or cardinality(p_ids) <> (select count(*) from public.sections s where s.course_id = course.id)
    or cardinality(p_ids) <> (select count(*) from public.sections s where s.course_id = course.id and s.id = any(p_ids)) then
    raise sqlstate 'PT400' using message = 'Invalid section order';
  end if;
  update public.sections s set position = position_list.ordinality
  from unnest(p_ids) with ordinality as position_list(id, ordinality) where s.id = position_list.id and s.course_id = course.id;
  return p_ids;
end;
$$;

create function private.assert_section(target uuid, parent uuid) returns void
language plpgsql set search_path = '' as $$
begin
  if not exists (select from public.sections s where s.id = target and s.course_id = parent) then
    raise sqlstate 'PT404' using message = 'Section not found';
  end if;
end;
$$;

create function public.save_lesson(
  p_course_id uuid, p_section_id uuid, p_title text, p_duration_seconds integer, p_lesson_id uuid default null,
  p_text text default null, p_video_path text default null, p_captions_path text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare course public.courses := private.editable_course(p_course_id); lesson public.lessons;
begin
  perform private.assert_section(p_section_id, course.id);
  if p_lesson_id is null then
    insert into public.lessons (section_id, course_id, title, content, video_path, captions_path, duration_seconds, position)
    values (p_section_id, course.id, btrim(p_title), p_text, p_video_path, p_captions_path, p_duration_seconds,
      (select coalesce(max(l.position), 0) + 1 from public.lessons l where l.section_id = p_section_id))
    returning * into lesson;
  else
    update public.lessons l set title = btrim(p_title), content = p_text, video_path = p_video_path,
      captions_path = p_captions_path, duration_seconds = p_duration_seconds
    where l.id = p_lesson_id and l.course_id = course.id and l.section_id = p_section_id returning * into lesson;
    if not found then raise sqlstate 'PT404' using message = 'Lesson not found'; end if;
  end if;
  return to_jsonb(lesson);
end;
$$;

create function public.delete_lesson(p_course_id uuid, p_section_id uuid, p_lesson_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare course public.courses := private.editable_course(p_course_id);
begin
  delete from public.lessons where id = p_lesson_id and course_id = course.id and section_id = p_section_id;
  if not found then raise sqlstate 'PT404' using message = 'Lesson not found'; end if;
  return jsonb_build_object('id', p_lesson_id);
end;
$$;

create function public.reorder_lessons(p_course_id uuid, p_section_id uuid, p_ids uuid[]) returns uuid[]
language plpgsql security definer set search_path = '' as $$
declare course public.courses := private.editable_course(p_course_id);
begin
  perform private.assert_section(p_section_id, course.id);
  if p_ids is null or cardinality(p_ids) <> (select count(*) from public.lessons l where l.section_id = p_section_id)
    or cardinality(p_ids) <> (select count(*) from public.lessons l where l.section_id = p_section_id and l.id = any(p_ids)) then
    raise sqlstate 'PT400' using message = 'Invalid lesson order';
  end if;
  update public.lessons l set position = position_list.ordinality
  from unnest(p_ids) with ordinality as position_list(id, ordinality)
  where l.id = position_list.id and l.section_id = p_section_id;
  return p_ids;
end;
$$;

create function private.quiz_contents(target uuid, include_keys boolean default false) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', q.id, 'title', q.title, 'passingScore', q.passing_score,
    'questions', coalesce((select jsonb_agg(
      jsonb_build_object('id', item.id, 'text', item.content,
        'options', coalesce((select jsonb_agg(jsonb_build_object('id', opt.id, 'text', opt.content) order by opt.position)
          from public.answer_options opt where opt.question_id = item.id), '[]'::jsonb))
      || case when include_keys then jsonb_build_object('correctOptionId', (
        select k.correct_option_id from private.quiz_answer_keys k where k.question_id = item.id
      )) else '{}'::jsonb end order by item.position)
      from public.questions item where item.quiz_id = q.id), '[]'::jsonb)
  ) from public.quizzes q where q.id = target
$$;

create function public.get_editable_quiz(p_course_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare course public.courses := private.editable_course(p_course_id);
begin
  return private.quiz_contents((select q.id from public.quizzes q where q.course_id = course.id), true);
end;
$$;

create function public.save_course_quiz(p_course_id uuid, p_title text, p_passing_score integer, p_questions jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  course public.courses := private.editable_course(p_course_id);
  target_quiz uuid;
  item record;
  opt record;
  target_question uuid;
  option_id uuid;
  correct_id uuid;
begin
  if jsonb_typeof(p_questions) is distinct from 'array' then raise sqlstate 'PT400' using message = 'Invalid questions'; end if;
  if jsonb_array_length(p_questions) not between 1 and 50 then raise sqlstate 'PT400' using message = 'Invalid question count'; end if;
  insert into public.quizzes (course_id, title, passing_score) values (course.id, btrim(p_title), p_passing_score)
  on conflict (course_id) do update set title = excluded.title, passing_score = excluded.passing_score
  returning id into target_quiz;

  for item in select value from jsonb_array_elements(p_questions) loop
    target_question := (item.value ->> 'id')::uuid;
    if target_question is null or exists (
      select from public.questions q where q.id = target_question and q.quiz_id <> target_quiz
    ) or jsonb_typeof(item.value -> 'options') is distinct from 'array' then
      raise sqlstate 'PT400' using message = 'Invalid question';
    end if;
    if jsonb_array_length(item.value -> 'options') not between 2 and 6 then
      raise sqlstate 'PT400' using message = 'Invalid option count';
    end if;
    correct_id := (item.value ->> 'correctOptionId')::uuid;
    if correct_id is null or not exists (
      select from jsonb_array_elements(item.value -> 'options') as choices(value)
      where (choices.value ->> 'id')::uuid = correct_id
    ) then raise sqlstate 'PT400' using message = 'Missing correct option'; end if;
    for opt in select value from jsonb_array_elements(item.value -> 'options') loop
      option_id := (opt.value ->> 'id')::uuid;
      if option_id is null or exists (
        select from public.answer_options o where o.id = option_id and o.question_id <> target_question
      ) then raise sqlstate 'PT400' using message = 'Invalid option'; end if;
    end loop;
  end loop;

  delete from public.questions q where q.quiz_id = target_quiz;
  for item in select value, ordinality from jsonb_array_elements(p_questions) with ordinality loop
    target_question := (item.value ->> 'id')::uuid;
    insert into public.questions (id, quiz_id, content, position)
    values (target_question, target_quiz, btrim(item.value ->> 'text'), item.ordinality);
    for opt in select value, ordinality from jsonb_array_elements(item.value -> 'options') with ordinality loop
      insert into public.answer_options (id, question_id, content, position)
      values ((opt.value ->> 'id')::uuid, target_question, btrim(opt.value ->> 'text'), opt.ordinality);
    end loop;
    insert into private.quiz_answer_keys (question_id, correct_option_id)
    values (target_question, (item.value ->> 'correctOptionId')::uuid);
  end loop;
  return private.quiz_contents(target_quiz, true);
end;
$$;

create function public.delete_course_quiz(p_course_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare course public.courses := private.editable_course(p_course_id); deleted_id uuid;
begin
  delete from public.quizzes q where q.course_id = course.id returning id into deleted_id;
  if not found then raise sqlstate 'PT404' using message = 'Quiz not found'; end if;
  return jsonb_build_object('id', deleted_id);
end;
$$;

create function public.submit_course_for_review(p_course_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare course public.courses := private.editable_course(p_course_id); target_quiz uuid;
begin
  if course.category_id is null or course.level is null or nullif(btrim(course.description), '') is null
    or not exists (select from public.lessons l where l.course_id = course.id)
    or exists (select from public.lessons l where l.course_id = course.id and l.video_path is not null
      and (not exists(select from storage.objects o where o.bucket_id = 'lesson-media' and o.name = l.video_path)
        or (l.captions_path is not null and not exists(select from storage.objects o where o.bucket_id = 'lesson-media' and o.name = l.captions_path))))
  then raise sqlstate 'PT400' using message = 'Course details or lessons incomplete'; end if;

  select q.id into target_quiz from public.quizzes q where q.course_id = course.id;
  if target_quiz is not null then
    if (select count(*) from public.questions q where q.quiz_id = target_quiz) not between 1 and 50 or exists (
      select from public.questions q where q.quiz_id = target_quiz and (
        not exists (select from private.quiz_answer_keys k where k.question_id = q.id)
        or (select count(*) from public.answer_options o where o.question_id = q.id) not between 2 and 6
      )
    ) then raise sqlstate 'PT400' using message = 'Quiz incomplete'; end if;
  end if;
  update public.courses c set status = 'pending_review', review_round = c.review_round + 1,
    rejection_reason = null, submitted_at = now() where c.id = course.id returning * into course;
  return jsonb_build_object('courseId', course.id, 'status', course.status, 'reviewRound', course.review_round);
end;
$$;

create function public.decide_course_review(p_course_id uuid, p_review_round integer, p_decision text, p_reason text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := private.require_role('admin', true);
  course public.courses;
  reason text;
  decided timestamptz := now();
begin
  if p_decision is null or p_decision not in ('approve', 'reject') then
    raise sqlstate 'PT400' using message = 'Invalid moderation decision';
  end if;
  if p_decision = 'reject' then
    reason := btrim(p_reason);
    if reason is null or char_length(reason) not between 1 and 1000 then
      raise sqlstate 'PT400' using message = 'Rejection reason required';
    end if;
  end if;
  select * into course from public.courses c where c.id = p_course_id and c.status <> 'draft' for update;
  if not found then raise sqlstate 'PT404' using message = 'Course not found'; end if;
  if course.status <> 'pending_review' or course.review_round is distinct from p_review_round then
    raise sqlstate 'PT409' using message = 'Review round already changed';
  end if;
  insert into public.course_reviews (course_id, review_round, admin_id, decision, reason, decided_at)
  values (course.id, course.review_round, actor, p_decision, reason, decided);
  update public.courses set
    status = case when p_decision = 'approve' then 'published'::public.course_status else 'rejected'::public.course_status end,
    rejection_reason = reason,
    published_at = case when p_decision = 'approve' then decided end
  where id = course.id returning * into course;
  return jsonb_build_object('courseId', course.id, 'status', course.status, 'reviewRound', course.review_round, 'decidedAt', decided);
end;
$$;

create function public.archive_course(p_course_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare actor uuid := private.require_role('admin', true);
begin
  update public.courses set status = 'archived' where id = p_course_id and status = 'published';
  if not found then raise sqlstate 'PT409' using message = 'Course is not published'; end if;
  return jsonb_build_object('courseId', p_course_id, 'status', 'archived');
end;
$$;

revoke execute on function private.editable_course(uuid), private.course_summary(public.courses),
  private.curriculum(uuid, boolean), private.assert_section(uuid, uuid), private.quiz_contents(uuid, boolean)
  from public, anon, authenticated;

do $$
declare fn regprocedure;
begin
  for fn in select p.oid::regprocedure from pg_catalog.pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname in (
      'create_course', 'update_course', 'delete_draft_course', 'save_section', 'delete_section', 'reorder_sections',
      'save_lesson', 'delete_lesson', 'reorder_lessons', 'get_editable_quiz', 'save_course_quiz', 'delete_course_quiz',
      'submit_course_for_review', 'decide_course_review', 'archive_course'
    )
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', fn);
    execute format('grant execute on function %s to authenticated', fn);
  end loop;
end;
$$;
commit;

-- V5.1.4: additive lesson resources. Existing media paths and records remain intact.
alter table public.lessons
  add column youtube_id text,
  add column reference_links jsonb not null default '[]'::jsonb,
  add column attachments jsonb not null default '[]'::jsonb;

-- The original content constraint prevents reference-only and YouTube-only lessons.
do $$
declare constraint_name text;
begin
  select conname into constraint_name from pg_constraint
  where conrelid = 'public.lessons'::regclass and contype = 'c'
    and lower(pg_get_constraintdef(oid)) like '%nullif(btrim(content)%video_path%';
  if constraint_name is null then
    raise exception 'Original lesson content constraint not found';
  end if;
  execute format('alter table public.lessons drop constraint %I', constraint_name);
end $$;

alter table public.lessons
  add constraint lessons_learning_content check (
    nullif(btrim(content), '') is not null or video_path is not null
    or youtube_id is not null or jsonb_array_length(reference_links) > 0
    or jsonb_array_length(attachments) > 0
  ),
  add constraint lessons_youtube_id check (youtube_id is null or youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  add constraint lessons_reference_array check (jsonb_typeof(reference_links) = 'array'),
  add constraint lessons_attachment_array check (jsonb_typeof(attachments) = 'array');

create index lessons_attachments_gin on public.lessons using gin (attachments jsonb_path_ops);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lesson-files', 'lesson-files', false, 20971520,
  array['application/pdf', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public = false, file_size_limit = 20971520,
  allowed_mime_types = excluded.allowed_mime_types;

create function private.can_upload_lesson_file(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select from public.lessons l join public.courses c on c.id = l.course_id
    where object_name ~ ('^' || l.course_id::text || '/' || l.id::text || '/[0-9a-f-]{36}\.(pdf|pptx|docx)$')
      and c.instructor_id = auth.uid() and c.status in ('draft', 'rejected')
      and private.actor_role() = 'instructor'
  )
$$;

create function private.can_read_lesson_file(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select from public.lessons l
    where l.attachments @> jsonb_build_array(jsonb_build_object('path', object_name))
      and (private.can_preview(l.course_id) or private.can_learn(l.course_id))
  )
$$;

create function private.can_cleanup_lesson_file(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select from public.courses c
    where object_name ~ ('^' || c.id::text || '/[0-9a-f-]{36}/[0-9a-f-]{36}\.(pdf|pptx|docx)$')
      and c.instructor_id = auth.uid() and c.status in ('draft', 'rejected')
      and private.actor_role() = 'instructor'
  )
$$;

revoke all on function private.can_upload_lesson_file(text), private.can_read_lesson_file(text),
  private.can_cleanup_lesson_file(text)
  from public, anon;
grant execute on function private.can_upload_lesson_file(text), private.can_read_lesson_file(text),
  private.can_cleanup_lesson_file(text)
  to authenticated;

create policy lesson_files_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'lesson-files' and private.can_upload_lesson_file(name));
create policy lesson_files_read on storage.objects for select to authenticated
  using (bucket_id = 'lesson-files' and
    (private.can_read_lesson_file(name) or private.can_upload_lesson_file(name)
      or private.can_cleanup_lesson_file(name)));
create policy lesson_files_cleanup on storage.objects for delete to authenticated
  using (bucket_id = 'lesson-files' and private.can_cleanup_lesson_file(name)
    and not private.can_read_lesson_file(name));

create function public.save_lesson_content(
  p_course_id uuid, p_section_id uuid, p_title text, p_duration_seconds integer,
  p_lesson_id uuid default null, p_text text default null, p_video_path text default null,
  p_captions_path text default null, p_youtube_id text default null,
  p_reference_links jsonb default '[]'::jsonb, p_attachments jsonb default '[]'::jsonb
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare course public.courses := private.editable_course(p_course_id);
  lesson public.lessons; item jsonb;
begin
  perform private.assert_section(p_section_id, course.id);
  if p_title is null or char_length(btrim(p_title)) not between 1 and 120
    or p_duration_seconds is null or p_duration_seconds < 0
    or char_length(coalesce(p_text, '')) > 100000
    or (p_youtube_id is not null and p_youtube_id !~ '^[A-Za-z0-9_-]{11}$')
    or jsonb_typeof(p_reference_links) is distinct from 'array'
    or jsonb_typeof(p_attachments) is distinct from 'array'
    or jsonb_array_length(p_reference_links) > 20
    or jsonb_array_length(p_attachments) > 20 then
    raise sqlstate 'PT400' using message = 'Invalid lesson fields';
  end if;
  for item in select value from jsonb_array_elements(p_reference_links) loop
    if jsonb_typeof(item) is distinct from 'object'
      or (item - array['title', 'url']) <> '{}'::jsonb
      or char_length(btrim(coalesce(item ->> 'title', ''))) not between 1 and 120
      or char_length(coalesce(item ->> 'url', '')) > 2048
      or coalesce(item ->> 'url', '') !~ '^https://[A-Za-z0-9.-]+(:[0-9]+)?([/?][^[:space:]]*)?$' then
      raise sqlstate 'PT400' using message = 'Invalid reference link';
    end if;
  end loop;
  for item in select value from jsonb_array_elements(p_attachments) loop
    if p_lesson_id is null or jsonb_typeof(item) is distinct from 'object'
      or (item - array['name', 'path']) <> '{}'::jsonb
      or char_length(btrim(coalesce(item ->> 'name', ''))) not between 1 and 160
      or coalesce(item ->> 'path', '') !~ ('^' || course.id::text || '/' || p_lesson_id::text || '/[0-9a-f-]{36}\.(pdf|pptx|docx)$')
      or not exists (select from storage.objects o where o.bucket_id = 'lesson-files' and o.name = item ->> 'path') then
      raise sqlstate 'PT400' using message = 'Invalid attachment';
    end if;
  end loop;
  if nullif(btrim(coalesce(p_text, '')), '') is null and p_video_path is null
    and p_youtube_id is null and jsonb_array_length(p_reference_links) = 0
    and jsonb_array_length(p_attachments) = 0 then
    raise sqlstate 'PT400' using message = 'Lesson content required';
  end if;
  if p_lesson_id is null then
    insert into public.lessons (section_id, course_id, title, content, video_path,
      captions_path, duration_seconds, position, youtube_id, reference_links, attachments)
    values (p_section_id, course.id, btrim(p_title), p_text, p_video_path,
      p_captions_path, p_duration_seconds,
      (select coalesce(max(l.position), 0) + 1 from public.lessons l where l.section_id = p_section_id),
      p_youtube_id, p_reference_links, p_attachments) returning * into lesson;
  else
    update public.lessons l set title = btrim(p_title), content = p_text,
      video_path = p_video_path, captions_path = p_captions_path,
      duration_seconds = p_duration_seconds, youtube_id = p_youtube_id,
      reference_links = p_reference_links, attachments = p_attachments
    where l.id = p_lesson_id and l.course_id = course.id and l.section_id = p_section_id
    returning * into lesson;
    if not found then raise sqlstate 'PT404' using message = 'Lesson not found'; end if;
  end if;
  return to_jsonb(lesson);
end;
$$;

revoke all on function public.save_lesson_content(uuid, uuid, text, integer, uuid, text, text, text, text, jsonb, jsonb)
  from public, anon;
grant execute on function public.save_lesson_content(uuid, uuid, text, integer, uuid, text, text, text, text, jsonb, jsonb)
  to authenticated;

create or replace function private.curriculum(target uuid, include_content boolean default false) returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(
    jsonb_build_object('id', s.id, 'title', s.title, 'lessons', (
      select coalesce(jsonb_agg(
        jsonb_build_object('id', l.id, 'title', l.title, 'durationSeconds', l.duration_seconds)
        || case when include_content then jsonb_build_object(
          'text', l.content, 'videoPath', l.video_path, 'captionsPath', l.captions_path,
          'youtubeId', l.youtube_id, 'references', l.reference_links, 'attachments', l.attachments
        ) else '{}'::jsonb end order by l.position
      ), '[]'::jsonb) from public.lessons l where l.section_id = s.id
    )) order by s.position
  ), '[]'::jsonb) from public.sections s where s.course_id = target
$$;

create or replace function public.get_learning_lesson(p_course_id uuid, p_lesson_id uuid) returns jsonb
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
    'durationSeconds', lesson.duration_seconds, 'hasVideo', lesson.video_path is not null,
    'hasCaptions', lesson.captions_path is not null, 'youtubeId', lesson.youtube_id,
    'references', lesson.reference_links, 'attachments', lesson.attachments),
    'curriculum', outline, 'quizId', (select q.id from public.quizzes q where q.course_id = p_course_id),
    'progress', private.course_progress(p_course_id, enrollment.id)
  );
end;
$$;

begin;

-- The catalog exposes a course attribution, without a browsable identity table.
create view private.published_course_instructor_names with (security_invoker = true) as
  select c.id as course_id, p.full_name as display_name
  from public.courses c join public.profiles p on p.id = c.instructor_id
  where c.status = 'published';

revoke all on private.published_course_instructor_names from public, anon, authenticated, service_role;

create or replace function private.public_course_card(course public.courses) returns jsonb
language sql stable set search_path = '' as $$
  select pg_catalog.jsonb_build_object(
    'id', course.id, 'title', course.title, 'level', course.level,
    'category', (select pg_catalog.jsonb_build_object('id', c.id, 'name', c.name) from public.categories c where c.id = course.category_id),
    'thumbnailUrl', course.thumbnail_url, 'publishedAt', course.published_at,
    'instructorName', (select i.display_name from private.published_course_instructor_names i where i.course_id = course.id),
    'durationSeconds', (select coalesce(sum(l.duration_seconds), 0) from public.lessons l where l.course_id = course.id)
  );
$$;

commit;

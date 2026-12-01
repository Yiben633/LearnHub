begin;

-- Existing objects keep their paths. Public URLs must never serve this bucket.
update storage.buckets
set public = false
where id = 'lesson-media' and public is distinct from false;

create or replace function public.update_course(p_course_id uuid, p_patch jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare course public.courses := private.editable_course(p_course_id);
begin
  if jsonb_typeof(p_patch) is distinct from 'object'
    or (p_patch - array['title', 'description', 'categoryId', 'level', 'thumbnailUrl']) <> '{}'::jsonb then
    raise sqlstate 'PT400' using message = 'Invalid course fields';
  end if;
  if exists (
    select from jsonb_each(p_patch) f(key, value)
    where jsonb_typeof(f.value) <> 'string'
      and (f.key = 'title' or jsonb_typeof(f.value) <> 'null')
  ) then
    raise sqlstate 'PT400' using message = 'Invalid course field types';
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

revoke execute on function public.update_course(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.update_course(uuid, jsonb) to authenticated;
commit;

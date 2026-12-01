begin;

create or replace function public.get_instructor_dashboard() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.require_role('instructor');
begin
  return jsonb_build_object(
    'countsByStatus', (select jsonb_object_agg(states.status, (select count(*)
      from public.courses c where c.instructor_id = actor and c.status = states.status))
      from unnest(enum_range(null::public.course_status)) as states(status)),
    'recentCourses', public.list_owned_courses(null, null, 1, 5) -> 'items',
    'enrollmentCount', (select count(*) from public.enrollments e
      join public.courses c on c.id = e.course_id where c.instructor_id = actor)
  );
end;
$$;

revoke execute on function public.get_instructor_dashboard() from public, anon;
grant execute on function public.get_instructor_dashboard() to authenticated;

commit;

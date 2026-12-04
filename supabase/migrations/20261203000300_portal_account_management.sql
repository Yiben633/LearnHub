begin;

-- Public registration sets the role. Retire the V1 browser role mutation.
revoke execute on function public.set_instructor_access(uuid, boolean)
  from public, anon, authenticated, service_role;

create or replace function public.list_users(p_q text default null, p_role public.app_role default null,
  p_page integer default 1, p_page_size integer default 12) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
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
  ) select private.page_result(jsonb_agg(jsonb_build_object(
    'id', p.id, 'displayName', p.full_name, 'role', p.role,
    'accountStatus', p.account_status, 'createdAt', p.created_at
  ) order by p.created_at desc, p.id), p_page, p_page_size, (select count(*) from matching))
    into result from page_rows p;
  return result;
end;
$$;

-- Keep the existing RPC signature available to older clients and the dashboard.
create function public.list_owned_courses(
  p_sort text, p_q text default null, p_status public.course_status default null,
  p_page integer default 1, p_page_size integer default 12
) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := private.require_role('instructor'); start_at bigint := private.page_offset(p_page, p_page_size); result jsonb;
begin
  if char_length(btrim(p_q)) > 100 then raise sqlstate 'PT400' using message = 'Invalid search'; end if;
  if p_sort is null or p_sort not in ('newest', 'oldest') then
    raise sqlstate 'PT400' using message = 'Invalid sort';
  end if;
  with matching as materialized (
    select c.id from public.courses c where c.instructor_id = actor and (p_status is null or c.status = p_status)
      and (nullif(btrim(p_q), '') is null or strpos(lower(c.title), lower(btrim(p_q))) > 0)
  ), page_rows as (
    select c as course, c.id,
      case when p_sort = 'newest' then c.updated_at end as newest,
      case when p_sort = 'oldest' then c.updated_at end as oldest
    from public.courses c join matching m on c.id = m.id
    order by newest desc, oldest asc, c.id offset start_at limit p_page_size
  ) select private.page_result(jsonb_agg(private.course_summary(p.course) order by p.newest desc, p.oldest asc, p.id),
    p_page, p_page_size, (select count(*) from matching)) into result from page_rows p;
  return result;
end;
$$;

revoke execute on function public.list_owned_courses(text, text, public.course_status, integer, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.list_owned_courses(text, text, public.course_status, integer, integer)
  to authenticated;

create or replace function public.list_owned_courses(p_q text default null, p_status public.course_status default null,
  p_page integer default 1, p_page_size integer default 12) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select public.list_owned_courses('newest', p_q, p_status, p_page, p_page_size)
$$;

commit;

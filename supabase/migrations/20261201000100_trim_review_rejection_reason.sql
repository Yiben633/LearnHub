begin;

create or replace function public.decide_course_review(p_course_id uuid, p_review_round integer, p_decision text, p_reason text default null)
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
    reason := pg_catalog.regexp_replace(p_reason, '^[[:space:]]+|[[:space:]]+$', '', 'g');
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

commit;

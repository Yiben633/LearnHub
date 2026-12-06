do $$
declare
  v_course uuid;
  v_category uuid;
  v_section uuid;
  v_quiz uuid;
  v_question uuid;
  v_option_a uuid;
begin
  select id into v_course from public.courses where title = 'ReactJs' order by created_at desc limit 1;
  if v_course is null then raise exception 'Demo course not found'; end if;

  insert into public.categories (name)
  values ('Lập trình Web')
  on conflict ((lower(btrim(name)))) do update set name = excluded.name
  returning id into v_category;

  update public.courses
  set title = 'React căn bản cho người mới',
      category_id = v_category,
      description = 'Khóa học demo phục vụ báo cáo: xây dựng giao diện React, quản lý state và tổ chức component theo feature.',
      thumbnail_url = 'https://learnhub-omega.vercel.app/assets/learnhub-study-hero-1120-CxjZwk3T.webp',
      level = 'beginner',
      status = 'draft',
      rejection_reason = null,
      review_round = 0,
      submitted_at = null,
      published_at = null
  where id = v_course;

  select id into v_section from public.sections where course_id = v_course order by position limit 1;
  if v_section is null then
    insert into public.sections (course_id, title, position)
    values (v_course, 'Nền tảng React', 1)
    returning id into v_section;
  else
    update public.sections set title = 'Nền tảng React' where id = v_section;
  end if;

  if not exists (select 1 from public.lessons where section_id = v_section) then
    insert into public.lessons (section_id, course_id, title, content, duration_seconds, position)
    values
      (v_section, v_course, 'React là gì và cấu trúc component', 'Tìm hiểu JSX, component và cách tổ chức một ứng dụng React.', 420, 1),
      (v_section, v_course, 'Props và state trong thực tế', 'Thực hành truyền dữ liệu bằng props và quản lý state với useState.', 540, 2),
      (v_section, v_course, 'Tổ chức dự án theo feature', 'Áp dụng cấu trúc feature-based để xây dựng ứng dụng dễ mở rộng.', 480, 3);
  end if;

  select id into v_quiz from public.quizzes where course_id = v_course;
  if v_quiz is null then
    insert into public.quizzes (course_id, title, passing_score)
    values (v_course, 'Kiểm tra React căn bản', 70)
    returning id into v_quiz;

    insert into public.questions (quiz_id, content, position)
    values (v_quiz, 'Hook nào dùng để quản lý state cục bộ?', 1)
    returning id into v_question;
    insert into public.answer_options (question_id, content, position)
    values (v_question, 'useState', 1), (v_question, 'useRoute', 2), (v_question, 'useFetch', 3);
    select id into v_option_a from public.answer_options where question_id = v_question and position = 1;
    insert into private.quiz_answer_keys (question_id, correct_option_id) values (v_question, v_option_a);

    insert into public.questions (quiz_id, content, position)
    values (v_quiz, 'JSX được dùng để làm gì?', 2)
    returning id into v_question;
    insert into public.answer_options (question_id, content, position)
    values (v_question, 'Mô tả giao diện trong JavaScript', 1),
      (v_question, 'Kết nối cơ sở dữ liệu trực tiếp', 2),
      (v_question, 'Thay thế hoàn toàn CSS', 3);
    select id into v_option_a from public.answer_options where question_id = v_question and position = 1;
    insert into private.quiz_answer_keys (question_id, correct_option_id) values (v_question, v_option_a);
  end if;
end $$;

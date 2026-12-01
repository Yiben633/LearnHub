begin;

create schema private;
revoke all on schema private from public, anon, authenticated;

create type public.app_role as enum ('student', 'instructor', 'admin');
create type public.course_level as enum ('beginner', 'intermediate', 'advanced');
create type public.course_status as enum ('draft', 'pending_review', 'published', 'rejected', 'archived');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 80),
  avatar_url text check (avatar_url is null or avatar_url ~ '^https://'),
  role public.app_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index categories_normalized_name_uidx on public.categories (lower(btrim(name)));

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  instructor_id uuid not null references public.profiles(id) on delete restrict,
  category_id uuid references public.categories(id) on delete restrict,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  description text check (char_length(description) <= 10000),
  thumbnail_url text check (thumbnail_url is null or thumbnail_url ~ '^https://'),
  level public.course_level,
  status public.course_status not null default 'draft',
  rejection_reason text,
  review_round integer not null default 0 check (review_round >= 0),
  submitted_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'draft') = (review_round = 0)),
  check ((review_round > 0) = (submitted_at is not null)),
  check ((status in ('published', 'archived')) = (published_at is not null)),
  check (
    (status = 'rejected' and rejection_reason is not null
      and char_length(btrim(rejection_reason)) between 1 and 1000)
    or (status <> 'rejected' and rejection_reason is null)
  )
);

create table public.course_reviews (
  course_id uuid not null references public.courses(id) on delete restrict,
  review_round integer not null check (review_round > 0),
  admin_id uuid not null references public.profiles(id) on delete restrict,
  decision text not null check (decision in ('approve', 'reject')),
  reason text,
  decided_at timestamptz not null default now(),
  primary key (course_id, review_round),
  check (
    (decision = 'reject' and reason is not null and char_length(btrim(reason)) between 1 and 1000)
    or (decision = 'approve' and reason is null)
  )
);

create table public.sections (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  position integer not null check (position >= 1),
  unique (id, course_id),
  unique (course_id, position) deferrable initially deferred
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null,
  course_id uuid not null,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  content text check (char_length(content) <= 100000),
  video_path text,
  captions_path text,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  position integer not null check (position >= 1),
  foreign key (section_id, course_id) references public.sections(id, course_id) on delete cascade,
  unique (id, course_id),
  unique (section_id, position) deferrable initially deferred,
  check (nullif(btrim(content), '') is not null or video_path is not null),
  check (captions_path is null or video_path is not null),
  check (video_path is null or (video_path ~ ('^' || course_id::text || '/[A-Za-z0-9_-]+/[A-Za-z0-9_-]+\.(mp4|webm)$'))),
  check (captions_path is null or (captions_path ~ ('^' || course_id::text || '/[A-Za-z0-9_-]+/[A-Za-z0-9_-]+\.vtt$')))
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  course_id uuid not null references public.courses(id) on delete restrict,
  enrolled_at timestamptz not null default now(),
  unique (user_id, course_id),
  unique (id, user_id, course_id)
);

create table public.lesson_progress (
  enrollment_id uuid not null,
  user_id uuid not null,
  course_id uuid not null,
  lesson_id uuid not null,
  completed_at timestamptz not null default now(),
  primary key (enrollment_id, lesson_id),
  unique (user_id, lesson_id),
  foreign key (enrollment_id, user_id, course_id) references public.enrollments(id, user_id, course_id) on delete restrict,
  foreign key (lesson_id, course_id) references public.lessons(id, course_id) on delete restrict
);

create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null unique references public.courses(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  passing_score integer not null check (passing_score between 0 and 100),
  unique (id, course_id)
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  content text not null check (char_length(btrim(content)) between 1 and 1000),
  position integer not null check (position >= 1),
  unique (id, quiz_id),
  unique (quiz_id, position) deferrable initially deferred
);

create table public.answer_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  content text not null check (char_length(btrim(content)) between 1 and 500),
  position integer not null check (position >= 1),
  unique (id, question_id),
  unique (question_id, position) deferrable initially deferred
);

create table private.quiz_answer_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  correct_option_id uuid not null,
  foreign key (correct_option_id, question_id)
    references public.answer_options(id, question_id) on delete no action
    deferrable initially deferred
);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null,
  user_id uuid not null,
  course_id uuid not null,
  quiz_id uuid not null,
  submission_id uuid not null,
  score numeric(5,2) not null check (score between 0 and 100),
  passing_score integer not null check (passing_score between 0 and 100),
  passed boolean not null check (passed = (score >= passing_score)),
  submitted_at timestamptz not null default now(),
  unique (user_id, quiz_id, submission_id),
  unique (id, quiz_id),
  foreign key (enrollment_id, user_id, course_id) references public.enrollments(id, user_id, course_id) on delete restrict,
  foreign key (quiz_id, course_id) references public.quizzes(id, course_id) on delete restrict
);

create table public.attempt_answers (
  attempt_id uuid not null,
  quiz_id uuid not null,
  question_id uuid not null,
  option_id uuid not null,
  primary key (attempt_id, question_id),
  foreign key (attempt_id, quiz_id) references public.quiz_attempts(id, quiz_id) on delete restrict,
  foreign key (question_id, quiz_id) references public.questions(id, quiz_id) on delete restrict,
  foreign key (option_id, question_id) references public.answer_options(id, question_id) on delete restrict
);

create index profiles_role_created_idx on public.profiles (role, created_at desc, id);
create index courses_owner_updated_idx on public.courses (instructor_id, updated_at desc, id);
create index courses_status_updated_idx on public.courses (status, updated_at desc, id);
create index courses_category_idx on public.courses (category_id);
create index courses_public_recent_idx on public.courses (published_at desc, id) where status = 'published';
create index courses_public_filters_idx on public.courses (category_id, level, published_at desc, id) where status = 'published';
create index lessons_course_idx on public.lessons (course_id);
create index lessons_video_path_idx on public.lessons (video_path) where video_path is not null;
create index lessons_captions_path_idx on public.lessons (captions_path) where captions_path is not null;
create index enrollments_course_recent_idx on public.enrollments (course_id, enrolled_at desc, id);
create index enrollments_user_recent_idx on public.enrollments (user_id, enrolled_at desc, id);
create index progress_lesson_idx on public.lesson_progress (lesson_id);
create index attempts_enrollment_recent_idx on public.quiz_attempts (enrollment_id, submitted_at desc, id);
create index attempts_course_recent_idx on public.quiz_attempts (course_id, submitted_at desc, id);
create index answers_question_idx on public.attempt_answers (question_id, option_id);

do $$
declare entry record;
begin
  for entry in select schemaname, tablename from pg_catalog.pg_tables
    where schemaname in ('public', 'private') and tablename in (
      'profiles', 'categories', 'courses', 'course_reviews', 'sections', 'lessons',
      'enrollments', 'lesson_progress', 'quizzes', 'questions', 'answer_options',
      'quiz_answer_keys', 'quiz_attempts', 'attempt_answers'
    )
  loop
    execute format('alter table %I.%I enable row level security', entry.schemaname, entry.tablename);
    execute format('revoke all on table %I.%I from public, anon, authenticated', entry.schemaname, entry.tablename);
  end loop;
end;
$$;

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_updated before update on public.profiles for each row execute function private.touch_updated_at();
create trigger categories_updated before update on public.categories for each row execute function private.touch_updated_at();
create trigger courses_updated before update on public.courses for each row execute function private.touch_updated_at();

create function private.provision_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(nullif(left(btrim(new.raw_user_meta_data ->> 'full_name'), 80), ''), 'Học viên'), 'student');
  return new;
end;
$$;

create trigger learnhub_auth_user_created after insert on auth.users
for each row execute function private.provision_profile();

insert into public.profiles (id, full_name, role)
select id, coalesce(nullif(left(btrim(raw_user_meta_data ->> 'full_name'), 80), ''), 'Học viên'), 'student'
from auth.users on conflict (id) do nothing;

revoke execute on all functions in schema private from public, anon, authenticated;
commit;

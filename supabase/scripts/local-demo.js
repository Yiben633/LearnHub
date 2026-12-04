import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { log } from 'node:console';
import { randomBytes, randomUUID } from 'node:crypto';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';

import { createClient } from '@supabase/supabase-js';

import {
  frontendCategory,
  getOrCreateLocalCategory,
} from './local-categories.mjs';

const verify = process.argv.includes('--verify');
const url = process.env.LEARNHUB_LOCAL_SUPABASE_URL ?? 'http://127.0.0.1:54321';
const publicKey = process.env.LEARNHUB_LOCAL_SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.LEARNHUB_LOCAL_SUPABASE_SECRET_KEY;
assert.ok(
  url === 'http://127.0.0.1:54321' || url === 'http://127.0.0.1:54321/',
  'Use the CLI stack on loopback only.',
);
assert.ok(
  publicKey && secretKey,
  'Set both local Supabase keys before running the demo.',
);
assert.ok(
  verify || process.env.LEARNHUB_DEMO_PASSWORD,
  'Set LEARNHUB_DEMO_PASSWORD for accounts you want to sign into manually.',
);
const password =
  process.env.LEARNHUB_DEMO_PASSWORD ?? randomBytes(24).toString('base64url');
const runId = randomUUID().slice(0, 8);
const clientOptions = {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
};
const anon = createClient(url, publicKey, clientOptions);
const operator = createClient(url, secretKey, clientOptions);

function value(response, label) {
  assert.ok(
    !response.error,
    `${label}: ${response.error?.code ?? response.error?.status ?? 'API error'}`,
  );
  return response.data;
}

async function rpc(client, name, args = {}) {
  return value(await client.rpc(name, args), name);
}

async function reject(request, code) {
  const result = await request;
  assert.equal(
    result.error?.code,
    code,
    'Expected a denied or invalid operation.',
  );
}

function localDatabase(sql) {
  return execFileSync(
    'docker',
    [
      'exec',
      '-i',
      'supabase_db_learnhub-lms',
      'psql',
      '-XAtq',
      '-v',
      'ON_ERROR_STOP=1',
      '-U',
      'postgres',
      '-d',
      'postgres',
    ],
    {
      input: sql,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    },
  ).trim();
}

async function account(label, name, desiredRole) {
  const email = `learnhub-${runId}-${label}@example.test`;
  const { user } = value(
    await operator.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: name, role: 'admin' },
    }),
    'Create local Auth account',
  );
  assert.match(user.id, /^[0-9a-f-]{36}$/);
  const client = createClient(url, publicKey, clientOptions);
  value(
    await client.auth.signInWithPassword({ email, password }),
    'Local Auth sign-in',
  );
  assert.equal((await rpc(client, 'get_my_profile')).role, 'student');
  if (desiredRole !== 'student') {
    // The local database owner provisions non-student roles outside public signup.
    localDatabase(
      `update public.profiles set role = '${desiredRole}' where id = '${user.id}';`,
    );
  }
  assert.equal((await rpc(client, 'get_my_profile')).role, desiredRole);
  return { client, id: user.id, email };
}

async function makeDraft(client, title, categoryId) {
  const course = await rpc(client, 'create_course', {
    p_title: title,
    p_description: 'Nội dung hư cấu để kiểm thử local.',
    p_category_id: categoryId,
    p_level: 'beginner',
  });
  const section = await rpc(client, 'save_section', {
    p_course_id: course.id,
    p_title: 'Bắt đầu',
  });
  const lesson = await rpc(client, 'save_lesson', {
    p_course_id: course.id,
    p_section_id: section.id,
    p_title: 'Bài đầu',
    p_duration_seconds: 120,
    p_text: 'Bài học chỉ dành cho người có quyền.',
  });
  return { course, section, lesson };
}

function makeQuestion(text) {
  const correctOptionId = randomUUID();
  return {
    id: randomUUID(),
    text,
    correctOptionId,
    options: [
      { id: correctOptionId, text: 'Đúng' },
      { id: randomUUID(), text: 'Sai' },
    ],
  };
}

async function main() {
  const student = await account('student-a', 'Học viên A', 'student');
  const otherStudent = await account('student-b', 'Học viên B', 'student');
  const author = await account('instructor-a', 'Giảng viên A', 'instructor');
  const otherAuthor = await account(
    'instructor-b',
    'Giảng viên B',
    'instructor',
  );
  const admin = await account('admin', 'Quản trị viên', 'admin');
  const category = await getOrCreateLocalCategory(
    admin.client,
    frontendCategory,
  );
  const { course, section, lesson } = await makeDraft(
    author.client,
    `React local ${runId}`,
    category.id,
  );
  const nextLesson = await rpc(author.client, 'save_lesson', {
    p_course_id: course.id,
    p_section_id: section.id,
    p_title: 'Bài tiếp theo',
    p_duration_seconds: 60,
    p_text: 'Bài thứ hai để kiểm tra tiến độ một phần.',
  });
  const unrelated = await makeDraft(
    otherAuthor.client,
    `Bản nháp ${runId}`,
    category.id,
  );
  const questions = [makeQuestion('Câu một'), makeQuestion('Câu hai')];
  const quizArgs = {
    p_course_id: course.id,
    p_title: 'Quiz nền tảng',
    p_passing_score: 50,
    p_questions: questions,
  };
  const quiz = await rpc(author.client, 'save_course_quiz', quizArgs);
  const savedQuiz = await rpc(author.client, 'save_course_quiz', quizArgs);
  assert.equal(savedQuiz.questions[0].id, questions[0].id);
  assert.equal(
    (await rpc(author.client, 'get_editable_quiz', { p_course_id: course.id }))
      .questions[0].correctOptionId,
    questions[0].correctOptionId,
  );
  const courseArgs = { p_course_id: course.id };
  const lessonArgs = { ...courseArgs, p_lesson_id: lesson.id };
  await reject(anon.rpc('get_learning_lesson', lessonArgs), '42501');

  // Local Storage fixture. Keep the text version available. This tests signing, not video playback.
  const captionsPath = `${course.id}/v1/sample.vtt`;
  const videoPath = `${course.id}/v1/sample.mp4`;
  if (verify) {
    value(
      await operator.storage
        .from('lesson-media')
        .upload(
          captionsPath,
          Buffer.from('WEBVTT\n\n00:00.000 --> 00:01.000\nLearnHub local\n'),
          { contentType: 'text/vtt' },
        ),
      'Provision local captions',
    );
    value(
      await operator.storage
        .from('lesson-media')
        .upload(videoPath, Buffer.from([0, 0, 0, 8, 102, 116, 121, 112]), {
          contentType: 'video/mp4',
        }),
      'Provision local media policy fixture',
    );
    await rpc(author.client, 'save_lesson', {
      ...lessonArgs,
      p_section_id: section.id,
      p_title: lesson.title,
      p_duration_seconds: 120,
      p_text: 'Bản văn bản dành cho người có quyền.',
      p_video_path: videoPath,
      p_captions_path: captionsPath,
    });
  }

  await reject(anon.rpc('get_public_course', courseArgs), 'PT404');
  await reject(anon.from('lessons').select('content'), '42501');
  await reject(anon.rpc('get_my_profile'), '42501');
  await reject(
    anon.rpc('update_my_profile', { p_display_name: 'Anonymous fixture' }),
    '42501',
  );
  assert.deepEqual(
    value(
      await student.client
        .from('profiles')
        .select('id')
        .eq('id', otherStudent.id),
      'Read another profile',
    ),
    [],
  );
  const updatedProfile = await rpc(student.client, 'update_my_profile', {
    p_display_name: '  Học viên A đã cập nhật  ',
  });
  assert.equal(updatedProfile.id, student.id);
  assert.equal(updatedProfile.displayName, 'Học viên A đã cập nhật');
  assert.equal(updatedProfile.role, 'student');
  await reject(
    student.client.rpc('update_my_profile', { p_display_name: '  ' }),
    'PT400',
  );
  await reject(
    anon.rpc('submit_quiz', {
      p_quiz_id: quiz.id,
      p_submission_id: randomUUID(),
      p_answers: [],
    }),
    '42501',
  );
  await reject(
    student.client
      .from('profiles')
      .update({ role: 'admin' })
      .eq('id', student.id),
    '42501',
  );
  await reject(
    student.client
      .from('courses')
      .update({ status: 'published' })
      .eq('id', course.id),
    '42501',
  );
  await reject(student.client.rpc('enroll_in_course', courseArgs), 'PT404');
  await reject(
    student.client.rpc('set_instructor_access', {
      p_user_id: student.id,
      p_enabled: true,
    }),
    'PT403',
  );
  await reject(
    otherAuthor.client.rpc('update_course', {
      ...courseArgs,
      p_patch: { title: 'Ngoài sở hữu' },
    }),
    'PT404',
  );
  if (verify) {
    for (const p_patch of [
      { title: 42 },
      { description: { text: 'Sai kiểu' } },
      { status: 'published' },
    ]) {
      await reject(
        author.client.rpc('update_course', { ...courseArgs, p_patch }),
        'PT400',
      );
    }
    assert.equal(
      (await rpc(author.client, 'get_owned_course', courseArgs)).title,
      course.title,
    );
  }
  await reject(
    otherAuthor.client.rpc('get_editable_quiz', courseArgs),
    'PT404',
  );
  await reject(
    author.client.rpc('reorder_sections', {
      ...courseArgs,
      p_ids: [unrelated.section.id],
    }),
    'PT400',
  );
  assert.equal(
    (await rpc(author.client, 'list_owned_courses')).items.every(
      (row) => row.id !== unrelated.course.id,
    ),
    true,
  );

  const review = await rpc(
    author.client,
    'submit_course_for_review',
    courseArgs,
  );
  await reject(
    author.client.rpc('update_course', {
      ...courseArgs,
      p_patch: { title: 'Sau khi gửi' },
    }),
    'PT409',
  );
  assert.equal(
    (await rpc(admin.client, 'list_review_courses')).items.some(
      (row) => row.id === course.id,
    ),
    true,
  );
  const preview = await rpc(admin.client, 'get_course_review', courseArgs);
  assert.equal(preview.quiz.validForReview, true);
  assert.equal(JSON.stringify(preview).includes('correctOptionId'), false);
  await reject(admin.client.rpc('get_editable_quiz', courseArgs), 'PT403');
  await reject(
    author.client.rpc('decide_course_review', {
      ...courseArgs,
      p_review_round: review.reviewRound,
      p_decision: 'approve',
    }),
    'PT403',
  );
  await reject(
    admin.client.rpc('decide_course_review', {
      ...courseArgs,
      p_review_round: review.reviewRound,
      p_decision: 'reject',
    }),
    'PT400',
  );
  await reject(
    admin.client.rpc('decide_course_review', {
      ...courseArgs,
      p_review_round: review.reviewRound,
      p_decision: 'reject',
      p_reason: ' \t\r\n ',
    }),
    'PT400',
  );
  await rpc(admin.client, 'decide_course_review', {
    ...courseArgs,
    p_review_round: review.reviewRound,
    p_decision: 'reject',
    p_reason: '\t Cần xem lại nội dung. \r\n',
  });
  const rejectedReview = await rpc(
    admin.client,
    'get_course_review',
    courseArgs,
  );
  assert.equal(rejectedReview.quiz.validForReview, false);
  assert.equal(rejectedReview.history[0].reason, 'Cần xem lại nội dung.');
  const resubmitted = await rpc(
    author.client,
    'submit_course_for_review',
    courseArgs,
  );
  await reject(
    admin.client.rpc('decide_course_review', {
      ...courseArgs,
      p_review_round: review.reviewRound,
      p_decision: 'approve',
    }),
    'PT409',
  );
  await rpc(admin.client, 'decide_course_review', {
    ...courseArgs,
    p_review_round: resubmitted.reviewRound,
    p_decision: 'approve',
  });
  const catalog = await rpc(anon, 'list_public_courses', {
    p_q: runId,
    p_sort: 'title_asc',
  });
  assert.equal(catalog.total, 1);
  assert.equal(catalog.items[0].id, course.id);
  if (verify) {
    const duplicateTitle = await makeDraft(
      otherAuthor.client,
      catalog.items[0].title,
      category.id,
    );
    const duplicateArgs = { p_course_id: duplicateTitle.course.id };
    const duplicateReview = await rpc(
      otherAuthor.client,
      'submit_course_for_review',
      duplicateArgs,
    );
    await rpc(admin.client, 'decide_course_review', {
      ...duplicateArgs,
      p_review_round: duplicateReview.reviewRound,
      p_decision: 'approve',
    });
    const filters = {
      p_q: runId.toUpperCase(),
      p_category_id: category.id,
      p_level: 'beginner',
      p_sort: 'title_asc',
      p_page_size: 1,
    };
    const pages = await Promise.all(
      [1, 2, 3].map((p_page) =>
        rpc(anon, 'list_public_courses', { ...filters, p_page }),
      ),
    );
    assert.deepEqual(
      pages.map((page) => page.total),
      [2, 2, 2],
    );
    assert.deepEqual(
      pages.flatMap((page) => page.items.map((item) => item.id)),
      [course.id, duplicateTitle.course.id].sort(),
    );
    assert.equal(
      (
        await rpc(anon, 'list_public_courses', {
          ...filters,
          p_level: 'advanced',
        })
      ).total,
      0,
    );
    assert.ok(
      (await rpc(anon, 'list_public_categories')).some(
        (item) => item.id === category.id,
      ),
    );
    await reject(
      anon.rpc('get_public_course', { p_course_id: unrelated.course.id }),
      'PT404',
    );
    log(
      'PASS local catalog search, category and level, stable pagination, and draft visibility.',
    );
  }
  const publicDetail = await rpc(anon, 'get_public_course', courseArgs);
  assert.deepEqual(Object.keys(publicDetail.curriculum[0].lessons[0]).sort(), [
    'durationSeconds',
    'title',
  ]);
  await reject(
    otherStudent.client.rpc('get_learning_lesson', lessonArgs),
    'PT404',
  );
  assert.deepEqual(
    value(
      await otherStudent.client
        .from('lessons')
        .select('content')
        .eq('id', lesson.id),
      'Foreign lesson RLS',
    ),
    [],
  );

  const enrollments = await Promise.all([
    rpc(student.client, 'enroll_in_course', courseArgs),
    rpc(student.client, 'enroll_in_course', courseArgs),
  ]);
  await reject(anon.rpc('enroll_in_course', courseArgs), '42501');
  await reject(anon.rpc('get_my_enrollment', courseArgs), '42501');
  await reject(author.client.rpc('enroll_in_course', courseArgs), 'PT403');
  await reject(admin.client.rpc('enroll_in_course', courseArgs), 'PT403');
  assert.equal(
    (await rpc(student.client, 'get_my_enrollment', courseArgs)).id,
    enrollments[0].id,
  );
  assert.equal(
    await rpc(otherStudent.client, 'get_my_enrollment', courseArgs),
    null,
  );
  await reject(
    student.client
      .from('enrollments')
      .insert({ user_id: student.id, course_id: unrelated.course.id }),
    '42501',
  );
  assert.equal(enrollments[0].id, enrollments[1].id);
  const learning = await rpc(student.client, 'get_learning_lesson', lessonArgs);
  assert.equal(learning.progress.percent, 0);
  await reject(
    student.client.rpc('complete_lesson', {
      ...courseArgs,
      p_lesson_id: unrelated.lesson.id,
    }),
    'PT404',
  );
  const completion = await rpc(student.client, 'complete_lesson', lessonArgs);
  assert.deepEqual(completion.progress, {
    completedLessons: 1,
    totalLessons: 2,
    percent: 50,
  });
  assert.equal(
    (await rpc(student.client, 'complete_lesson', lessonArgs)).completedAt,
    completion.completedAt,
  );
  const fullProgress = await rpc(student.client, 'complete_lesson', {
    ...courseArgs,
    p_lesson_id: nextLesson.id,
  });
  assert.equal(fullProgress.progress.percent, 100);
  await reject(
    student.client.from('lessons').select('video_path').eq('id', lesson.id),
    '42501',
  );
  if (verify) {
    const signed = value(
      await student.client.storage
        .from('lesson-media')
        .createSignedUrl(captionsPath, 120),
      'Allowed Storage signing',
    );
    assert.equal((await globalThis.fetch(signed.signedUrl)).status, 200);
    const { data: publicMedia } = anon.storage
      .from('lesson-media')
      .getPublicUrl(captionsPath);
    assert.equal((await globalThis.fetch(publicMedia.publicUrl)).ok, false);
    assert.ok(
      (
        await otherStudent.client.storage
          .from('lesson-media')
          .createSignedUrl(captionsPath, 120)
      ).error,
    );
    assert.ok(
      (
        await otherAuthor.client.storage
          .from('lesson-media')
          .createSignedUrl(captionsPath, 120)
      ).error,
    );
    const deniedRemoval = await author.client.storage
      .from('lesson-media')
      .remove([captionsPath]);
    assert.ok(deniedRemoval.error || !deniedRemoval.data?.length);
    assert.equal((await globalThis.fetch(signed.signedUrl)).status, 200);

    const bucket = student.client.storage.from('lesson-media');
    const expiring = value(
      await bucket.createSignedUrl(captionsPath, 3),
      'Short-lived Storage link',
    );
    const readWithoutCache = async (media) => {
      const response = await globalThis.fetch(media.signedUrl, {
        cache: 'no-store',
      });
      await response.arrayBuffer();
      return response.ok;
    };
    assert.equal(await readWithoutCache(expiring), true);
    await delay(4_000);
    assert.equal(await readWithoutCache(expiring), false);
    const renewed = value(
      await bucket.createSignedUrl(captionsPath, 120),
      'Renewed Storage link',
    );
    assert.equal(await readWithoutCache(renewed), true);
    log('PASS local signed Storage link expiry and renewal.');
  }

  const getQuizArgs = { p_quiz_id: quiz.id };
  const delivery = await rpc(
    student.client,
    'get_quiz_for_student',
    getQuizArgs,
  );
  assert.equal(JSON.stringify(delivery).includes('correctOptionId'), false);
  const answers = questions.map((question, index) => ({
    questionId: question.id,
    optionId: index === 0 ? question.correctOptionId : question.options[1].id,
  }));
  const submission = {
    ...getQuizArgs,
    p_submission_id: randomUUID(),
    p_answers: answers,
  };
  await reject(
    student.client.rpc('submit_quiz', {
      ...submission,
      p_answers: [answers[0], { ...answers[1], optionId: answers[0].optionId }],
    }),
    'PT400',
  );
  await reject(
    student.client.rpc('submit_quiz', {
      ...submission,
      p_answers: [answers[0], answers[0]],
    }),
    'PT400',
  );
  await reject(
    student.client.rpc('submit_quiz', {
      ...submission,
      p_answers: [answers[0]],
    }),
    'PT400',
  );
  assert.equal((await rpc(student.client, 'list_my_results')).total, 0);
  const [attempt, replay] = await Promise.all([
    rpc(student.client, 'submit_quiz', submission),
    rpc(student.client, 'submit_quiz', {
      ...submission,
      p_answers: [...answers].reverse(),
    }),
  ]);
  assert.deepEqual(attempt, replay);
  assert.equal(attempt.score, 50);
  assert.equal(attempt.passed, true);
  await reject(
    student.client.rpc('submit_quiz', {
      ...submission,
      p_answers: [
        answers[0],
        { ...answers[1], optionId: questions[1].correctOptionId },
      ],
    }),
    'PT409',
  );
  await reject(
    otherStudent.client.rpc('get_my_result', { p_attempt_id: attempt.id }),
    'PT404',
  );
  await reject(
    student.client
      .from('quiz_attempts')
      .update({ score: 100 })
      .eq('id', attempt.id),
    '42501',
  );
  await reject(
    student.client
      .from('attempt_answers')
      .select('*')
      .eq('attempt_id', attempt.id),
    '42501',
  );
  assert.deepEqual(
    value(
      await otherStudent.client
        .from('quiz_attempts')
        .select('id')
        .eq('id', attempt.id),
      'Foreign attempt RLS',
    ),
    [],
  );
  assert.equal(
    (await rpc(author.client, 'list_course_attempts', courseArgs)).total,
    1,
  );
  assert.equal(
    (await rpc(author.client, 'list_course_learners', courseArgs)).items[0]
      .progress.percent,
    100,
  );
  await reject(
    otherAuthor.client.rpc('list_course_attempts', courseArgs),
    'PT404',
  );
  assert.equal(
    (await rpc(student.client, 'get_student_dashboard')).recentResults[0].id,
    attempt.id,
  );
  const instructorDashboard = await rpc(
    author.client,
    'get_instructor_dashboard',
  );
  assert.equal(instructorDashboard.countsByStatus.published, 1);
  assert.equal(instructorDashboard.enrollmentCount, 1);
  assert.equal(
    (await rpc(otherAuthor.client, 'get_instructor_dashboard')).enrollmentCount,
    0,
  );
  assert.ok(
    (await rpc(admin.client, 'get_admin_dashboard')).quizAttemptCount >= 1,
  );
  assert.ok(
    (await rpc(admin.client, 'list_users', { p_role: 'admin' })).total >= 1,
  );

  if (verify) {
    await reject(
      admin.client.rpc('set_instructor_access', {
        p_user_id: admin.id,
        p_enabled: false,
      }),
      'PT403',
    );
    const secondAdmin = await account(
      'protected-admin',
      'Quản trị dự phòng',
      'admin',
    );
    await reject(
      admin.client.rpc('set_instructor_access', {
        p_user_id: secondAdmin.id,
        p_enabled: false,
      }),
      'PT404',
    );
    await reject(author.client.rpc('get_admin_dashboard'), 'PT403');
    await reject(student.client.rpc('list_users'), 'PT403');
    await reject(anon.rpc('list_admin_categories'), '42501');
    const categoryName = `Danh mục quản trị ${runId}`;
    const added = await rpc(admin.client, 'save_category', {
      p_name: categoryName,
    });
    await reject(
      admin.client.rpc('save_category', {
        p_name: `  ${categoryName.toUpperCase()}  `,
      }),
      '23505',
    );
    const renamed = await rpc(admin.client, 'save_category', {
      p_category_id: added.id,
      p_name: `${categoryName} đã sửa`,
    });
    assert.equal(renamed.name, `${categoryName} đã sửa`);
    assert.equal(
      (await rpc(admin.client, 'delete_category', { p_category_id: added.id }))
        .id,
      added.id,
    );
    const disposable = await rpc(author.client, 'create_course', {
      p_title: `Bản nháp kiểm thử xóa ${runId}`,
    });
    const disposableArgs = { p_course_id: disposable.id };
    await reject(
      otherAuthor.client.rpc('delete_draft_course', disposableArgs),
      'PT404',
    );
    assert.equal(
      (await rpc(author.client, 'delete_draft_course', disposableArgs)).id,
      disposable.id,
    );
    await reject(
      author.client.rpc('get_owned_course', disposableArgs),
      'PT404',
    );
    await reject(author.client.rpc('archive_course', courseArgs), 'PT403');

    await rpc(admin.client, 'set_instructor_access', {
      p_user_id: author.id,
      p_enabled: false,
    });
    await reject(author.client.rpc('get_owned_course', courseArgs), 'PT403');
    await rpc(admin.client, 'set_instructor_access', {
      p_user_id: author.id,
      p_enabled: true,
    });
    await reject(
      admin.client.rpc('delete_category', { p_category_id: category.id }),
      '23503',
    );
    await rpc(admin.client, 'archive_course', courseArgs);
    await reject(anon.rpc('get_public_course', courseArgs), 'PT404');
    await reject(
      otherStudent.client.rpc('enroll_in_course', courseArgs),
      'PT404',
    );
    assert.equal(
      (await rpc(student.client, 'get_learning_lesson', lessonArgs)).progress
        .percent,
      100,
    );
    assert.equal((await rpc(student.client, 'list_my_results')).total, 1);
    assert.equal(
      localDatabase(
        `select count(*) from public.attempt_answers where attempt_id = '${attempt.id}';`,
      ),
      '2',
    );
    assert.equal(
      localDatabase(
        "select has_table_privilege('authenticated', 'private.quiz_answer_keys', 'SELECT');",
      ),
      'f',
    );
    assert.equal(
      localDatabase(
        `select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and c.relname in ('profiles','categories','courses','course_reviews','sections','lessons','enrollments','lesson_progress','quizzes','questions','answer_options','quiz_attempts','attempt_answers') and c.relrowsecurity;`,
      ),
      '13',
    );
    log(
      'PASS local Auth, projection, RLS, ownership, storage, transactional grading, replay, role changes and archive.',
    );
  } else {
    log(
      'Local demo accounts (use the password supplied in LEARNHUB_DEMO_PASSWORD):',
    );
    for (const item of [student, otherStudent, author, otherAuthor, admin])
      log(item.email);
  }
}

await main();

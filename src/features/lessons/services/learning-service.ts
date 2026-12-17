import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { AppError } from '@/services/app-error';
import {
  pageArgs,
  pageSchema,
  readRpc,
  type PageInput,
} from '@/services/rpc-result';
import { getSupabaseClient } from '@/services/supabase-client';
import type { Database } from '@/types/database.types';

import { validateSignedMedia } from '../signed-media';

export const progressSchema = z.object({
  completedLessons: z.number().int().nonnegative(),
  totalLessons: z.number().int().nonnegative(),
  percent: z.number().min(0).max(100),
});
const enrollment = z.object({
  id: z.string(),
  courseId: z.string(),
  enrolledAt: z.string(),
});
const personalEnrollment = enrollment
  .omit({ courseId: true })
  .extend({ resumeLessonId: z.string().nullable() });
const enrolledCourse = z.object({
  courseId: z.string(),
  title: z.string(),
  status: z.enum(['published', 'archived']),
  enrolledAt: z.string(),
  progress: progressSchema,
  resumeLessonId: z.string().nullable(),
});
const lessonResult = z.object({
  lesson: z.object({
    id: z.string(),
    title: z.string(),
    text: z.string().nullable(),
    durationSeconds: z.number().nonnegative(),
    hasVideo: z.boolean(),
    hasCaptions: z.boolean(),
    youtubeId: z.string().nullable().optional(),
    references: z
      .array(z.object({ title: z.string(), url: z.string() }))
      .optional(),
    attachments: z
      .array(z.object({ name: z.string(), path: z.string() }))
      .optional(),
  }),
  curriculum: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      lessons: z.array(
        z.object({ id: z.string(), title: z.string(), completed: z.boolean() }),
      ),
    }),
  ),
  quizId: z.string().nullable(),
  progress: progressSchema,
});
export const attemptSchema = z.object({
  id: z.string(),
  quizId: z.string(),
  quizTitle: z.string(),
  score: z.number().min(0).max(100),
  passingScore: z.number().int().min(0).max(100),
  passed: z.boolean(),
  submittedAt: z.string(),
});
export const quizSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    passingScore: z.number().int().min(0).max(100),
    questions: z.array(
      z
        .object({
          id: z.string(),
          text: z.string(),
          options: z.array(
            z.object({ id: z.string(), text: z.string() }).strict(),
          ),
        })
        .strict(),
    ),
  })
  .strict();
const mediaPaths = z.object({
  videoPath: z.string().nullable(),
  captionsPath: z.string().nullable(),
});
const signedMedia = z.object({ signedUrl: z.url() });

export type LearningQuiz = z.infer<typeof quizSchema>;
export type QuizAttempt = z.infer<typeof attemptSchema>;
export type LearningProgress = z.infer<typeof progressSchema>;
export type EnrolledCourse = z.infer<typeof enrolledCourse>;
export type LearningLesson = z.infer<typeof lessonResult>;
export interface QuizSubmission {
  quizId: string;
  submissionId: string;
  answers: { questionId: string; optionId: string }[];
}

export const learningKeys = {
  account: (accountId: string) => ['account', accountId, 'learning'] as const,
  enrollment: (accountId: string, courseId: string) =>
    ['account', accountId, 'learning', 'enrollment', courseId] as const,
  library: (accountId: string, page: PageInput) =>
    ['account', accountId, 'learning', 'library', page] as const,
  lesson: (accountId: string, courseId: string, lessonId: string) =>
    ['account', accountId, 'learning', 'lesson', courseId, lessonId] as const,
  media: (accountId: string, courseId: string, lessonId: string) =>
    ['account', accountId, 'learning', 'media', courseId, lessonId] as const,
  quiz: (accountId: string, quizId: string) =>
    ['account', accountId, 'learning', 'quiz', quizId] as const,
  results: (accountId: string, page: PageInput) =>
    ['account', accountId, 'learning', 'results', page] as const,
  result: (accountId: string, attemptId: string) =>
    ['account', accountId, 'learning', 'result', attemptId] as const,
  dashboard: (accountId: string) =>
    ['account', accountId, 'learning', 'dashboard'] as const,
};

export function createLearningService(
  client: SupabaseClient<Database> = getSupabaseClient(),
) {
  async function signMedia(
    courseId: string,
    lessonId: string,
    signal?: AbortSignal,
  ) {
    const request = client.rpc('get_lesson_media_paths', {
      p_course_id: courseId,
      p_lesson_id: lessonId,
    });
    const paths = await readRpc(
      signal ? request.abortSignal(signal) : request,
      mediaPaths,
    );
    signal?.throwIfAborted();
    if (!paths.videoPath) throw new AppError('NOT_FOUND');
    const config = __LEARNHUB_SUPABASE_CONFIG__;
    if (!config) throw new AppError('CONFIGURATION');
    const origin = new URL(config.url).origin;
    const ttlSeconds = 120;
    const requestedAt = Date.now();
    const bucket = client.storage.from('lesson-media');
    const [video, captions] = await Promise.all([
      readRpc(bucket.createSignedUrl(paths.videoPath, ttlSeconds), signedMedia),
      paths.captionsPath
        ? readRpc(
            bucket.createSignedUrl(paths.captionsPath, ttlSeconds),
            signedMedia,
          )
        : null,
    ]);
    signal?.throwIfAborted();
    return {
      videoUrl: validateSignedMedia(video.signedUrl, origin, 'video'),
      captionsUrl: captions
        ? validateSignedMedia(captions.signedUrl, origin, 'captions')
        : null,
      expiresAt: new Date(requestedAt + ttlSeconds * 1000).toISOString(),
    };
  }

  return {
    enroll: (courseId: string) =>
      readRpc(
        client.rpc('enroll_in_course', { p_course_id: courseId }),
        enrollment,
      ),
    getEnrollment(courseId: string, signal?: AbortSignal) {
      const request = client.rpc('get_my_enrollment', {
        p_course_id: courseId,
      });
      return readRpc(
        signal ? request.abortSignal(signal) : request,
        personalEnrollment.nullable(),
      );
    },
    listCourses(page?: PageInput, signal?: AbortSignal) {
      const request = client.rpc('list_my_courses', pageArgs(page));
      return readRpc(
        signal ? request.abortSignal(signal) : request,
        pageSchema(enrolledCourse),
      );
    },
    getLesson(courseId: string, lessonId: string, signal?: AbortSignal) {
      const request = client.rpc('get_learning_lesson', {
        p_course_id: courseId,
        p_lesson_id: lessonId,
      });
      return readRpc(
        signal ? request.abortSignal(signal) : request,
        lessonResult,
      );
    },
    completeLesson: (courseId: string, lessonId: string) =>
      readRpc(
        client.rpc('complete_lesson', {
          p_course_id: courseId,
          p_lesson_id: lessonId,
        }),
        z.object({
          lessonId: z.string(),
          completedAt: z.string(),
          progress: progressSchema,
        }),
      ),
    signMedia,
    getQuiz(quizId: string, signal?: AbortSignal) {
      const request = client.rpc('get_quiz_for_student', { p_quiz_id: quizId });
      return readRpc(
        signal ? request.abortSignal(signal) : request,
        quizSchema,
      );
    },
    submitQuiz: (input: QuizSubmission) =>
      readRpc(
        client.rpc('submit_quiz', {
          p_quiz_id: input.quizId,
          p_submission_id: input.submissionId,
          p_answers: input.answers,
        }),
        attemptSchema,
      ),
    listResults(page?: PageInput, signal?: AbortSignal) {
      const request = client.rpc('list_my_results', pageArgs(page));
      return readRpc(
        signal ? request.abortSignal(signal) : request,
        pageSchema(attemptSchema),
      );
    },
    getResult(attemptId: string, signal?: AbortSignal) {
      const request = client.rpc('get_my_result', { p_attempt_id: attemptId });
      return readRpc(
        signal ? request.abortSignal(signal) : request,
        attemptSchema,
      );
    },
    getDashboard(signal?: AbortSignal) {
      const request = client.rpc('get_student_dashboard');
      return readRpc(
        signal ? request.abortSignal(signal) : request,
        z.object({
          enrolledCount: z.number().int().nonnegative(),
          recentCourses: z.array(enrolledCourse),
          recentResults: z.array(attemptSchema),
        }),
      );
    },
  };
}

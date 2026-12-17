import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { attachmentPath } from '@/features/lessons/lesson-resources';

import {
  attemptSchema,
  progressSchema,
  quizSchema,
} from '@/features/lessons/services/learning-service';
import {
  pageArgs,
  pageSchema,
  readRpc,
  type PageInput,
} from '@/services/rpc-result';
import { getSupabaseClient } from '@/services/supabase-client';
import type { Database } from '@/types/database.types';

export const courseStatus = z.enum([
  'draft',
  'pending_review',
  'published',
  'rejected',
  'archived',
]);
export const courseSummary = z.object({
  id: z.string(),
  title: z.string(),
  categoryId: z.string().nullable(),
  level: z.enum(['beginner', 'intermediate', 'advanced']).nullable(),
  status: courseStatus,
  updatedAt: z.string(),
});
export const editorCurriculum = z.array(
  z.object({
    id: z.string(),
    title: z.string(),
    lessons: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        durationSeconds: z.number(),
        text: z.string().nullable(),
        videoPath: z.string().nullable(),
        captionsPath: z.string().nullable(),
        youtubeId: z.string().nullable().optional(),
        references: z
          .array(z.object({ title: z.string(), url: z.string() }))
          .optional(),
        attachments: z
          .array(z.object({ name: z.string(), path: z.string() }))
          .optional(),
      }),
    ),
  }),
);
const quizEditor = quizSchema.extend({
  questions: z.array(
    quizSchema.shape.questions.element.extend({ correctOptionId: z.string() }),
  ),
});
const ownedCourse = courseSummary.extend({
  description: z.string().nullable(),
  thumbnailUrl: z.string().nullable(),
  rejectionReason: z.string().nullable(),
  reviewRound: z.number().int(),
  curriculum: editorCurriculum,
  quiz: quizSchema.nullable(),
});
const sectionRow = z.object({
  id: z.string(),
  course_id: z.string(),
  title: z.string(),
  position: z.number().int(),
});
const lessonRow = sectionRow.extend({
  section_id: z.string(),
  content: z.string().nullable(),
  video_path: z.string().nullable(),
  captions_path: z.string().nullable(),
  duration_seconds: z.number().int(),
});
const idOnly = z.object({ id: z.string() });

export type CourseStatus = z.infer<typeof courseStatus>;
export type CourseSummary = z.infer<typeof courseSummary>;
export type EditableQuiz = z.infer<typeof quizEditor>;
export type OwnedCourse = z.infer<typeof ownedCourse>;
export interface CourseDraft {
  title: string;
  description?: string;
  categoryId?: string;
  level?: NonNullable<CourseSummary['level']>;
  thumbnailUrl?: string;
}
export type CoursePatch = {
  [Field in keyof CourseDraft]?: Field extends 'title'
    ? CourseDraft[Field]
    : CourseDraft[Field] | null;
};
export interface LessonDraft {
  courseId: string;
  sectionId: string;
  lessonId?: string;
  title: string;
  durationSeconds: number;
  text?: string;
  videoPath?: string;
  captionsPath?: string;
  youtubeId?: string;
  references: { title: string; url: string }[];
  attachments: { name: string; path: string }[];
}
export const ownedCourseSort = z.enum(['newest', 'oldest']);

export interface OwnedCourseFilters extends PageInput {
  query?: string;
  status?: CourseStatus;
  sort?: z.infer<typeof ownedCourseSort>;
}

export const authoringKeys = {
  account: (accountId: string) => ['account', accountId, 'authoring'] as const,
  courses: (accountId: string, filters: OwnedCourseFilters) =>
    ['account', accountId, 'authoring', 'courses', filters] as const,
  course: (accountId: string, id: string) =>
    ['account', accountId, 'authoring', 'course', id] as const,
  quiz: (accountId: string, courseId: string) =>
    ['account', accountId, 'authoring', 'quiz', courseId] as const,
  learners: (accountId: string, courseId: string, page: PageInput) =>
    ['account', accountId, 'authoring', 'learners', courseId, page] as const,
  attempts: (
    accountId: string,
    courseId: string,
    learnerId: string | undefined,
    page: PageInput,
  ) =>
    [
      'account',
      accountId,
      'authoring',
      'attempts',
      courseId,
      learnerId,
      page,
    ] as const,
  dashboard: (accountId: string) =>
    ['account', accountId, 'authoring', 'dashboard'] as const,
  categories: (accountId: string) =>
    ['account', accountId, 'authoring', 'categories'] as const,
};

export function createAuthoringService(
  client: SupabaseClient<Database> = getSupabaseClient(),
) {
  return {
    async uploadAttachment(courseId: string, lessonId: string, file: File) {
      const extension = file.name.split('.').at(-1)?.toLowerCase();
      const mime: Record<string, string> = {
        pdf: 'application/pdf',
        pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      };
      if (!extension || !mime[extension])
        throw new Error('Chỉ chấp nhận tệp PDF, PPTX hoặc DOCX.');
      if (file.type !== mime[extension])
        throw new Error('Loại tệp không khớp phần mở rộng.');
      if (file.size === 0 || file.size > 20 * 1024 * 1024)
        throw new Error('Tệp phải có nội dung và không vượt quá 20 MB.');
      const path = attachmentPath(courseId, lessonId, extension);
      await readRpc(
        client.storage.from('lesson-files').upload(path, file, {
          contentType: mime[extension],
          upsert: false,
        }),
        z.object({ path: z.string() }),
      );
      return { name: file.name.slice(0, 160), path };
    },
    async removeAttachment(path: string) {
      await readRpc(
        client.storage.from('lesson-files').remove([path]),
        z.array(z.unknown()),
      );
    },
    listCourses: (filters: OwnedCourseFilters = {}) =>
      readRpc(
        client.rpc('list_owned_courses', {
          ...pageArgs(filters),
          p_q: filters.query,
          p_sort: filters.sort,
          p_status: filters.status,
        }),
        pageSchema(courseSummary),
      ),
    getCourse: (id: string) =>
      readRpc(client.rpc('get_owned_course', { p_course_id: id }), ownedCourse),
    createCourse: (draft: CourseDraft) =>
      readRpc(
        client.rpc('create_course', {
          p_title: draft.title,
          p_description: draft.description,
          p_category_id: draft.categoryId,
          p_level: draft.level,
          p_thumbnail_url: draft.thumbnailUrl,
        }),
        courseSummary,
      ),
    patchCourse: (id: string, patch: CoursePatch) =>
      readRpc(
        client.rpc('update_course', { p_course_id: id, p_patch: patch }),
        courseSummary,
      ),
    deleteDraft: (id: string) =>
      readRpc(client.rpc('delete_draft_course', { p_course_id: id }), idOnly),
    saveSection: (courseId: string, title: string, sectionId?: string) =>
      readRpc(
        client.rpc('save_section', {
          p_course_id: courseId,
          p_title: title,
          p_section_id: sectionId,
        }),
        sectionRow,
      ),
    async deleteSection(courseId: string, sectionId: string) {
      const course = await readRpc(
        client.rpc('get_owned_course', { p_course_id: courseId }),
        ownedCourse,
      );
      const paths =
        course.curriculum
          .find((item) => item.id === sectionId)
          ?.lessons.flatMap((item) => item.attachments ?? [])
          .map((item) => item.path) ?? [];
      const result = await readRpc(
        client.rpc('delete_section', {
          p_course_id: courseId,
          p_section_id: sectionId,
        }),
        idOnly,
      );
      await Promise.allSettled(
        paths.map((path) => client.storage.from('lesson-files').remove([path])),
      );
      return result;
    },
    reorderSections: (courseId: string, ids: string[]) =>
      readRpc(
        client.rpc('reorder_sections', {
          p_course_id: courseId,
          p_ids: ids,
        }),
        z.array(z.string()),
      ),
    saveLesson: (draft: LessonDraft) =>
      readRpc(
        client.rpc('save_lesson_content', {
          p_course_id: draft.courseId,
          p_section_id: draft.sectionId,
          p_lesson_id: draft.lessonId,
          p_title: draft.title,
          p_duration_seconds: draft.durationSeconds,
          p_text: draft.text,
          p_video_path: draft.videoPath,
          p_captions_path: draft.captionsPath,
          p_youtube_id: draft.youtubeId,
          p_reference_links: draft.references,
          p_attachments: draft.attachments,
        }),
        lessonRow,
      ),
    async deleteLesson(courseId: string, sectionId: string, lessonId: string) {
      const course = await readRpc(
        client.rpc('get_owned_course', { p_course_id: courseId }),
        ownedCourse,
      );
      const paths =
        course.curriculum
          .find((item) => item.id === sectionId)
          ?.lessons.find((item) => item.id === lessonId)
          ?.attachments?.map((item) => item.path) ?? [];
      const result = await readRpc(
        client.rpc('delete_lesson', {
          p_course_id: courseId,
          p_section_id: sectionId,
          p_lesson_id: lessonId,
        }),
        idOnly,
      );
      await Promise.allSettled(
        paths.map((path) => client.storage.from('lesson-files').remove([path])),
      );
      return result;
    },
    reorderLessons: (courseId: string, sectionId: string, ids: string[]) =>
      readRpc(
        client.rpc('reorder_lessons', {
          p_course_id: courseId,
          p_section_id: sectionId,
          p_ids: ids,
        }),
        z.array(z.string()),
      ),
    getQuiz(courseId: string, signal?: AbortSignal) {
      const request = client.rpc('get_editable_quiz', {
        p_course_id: courseId,
      });
      return readRpc(
        signal ? request.abortSignal(signal) : request,
        quizEditor.nullable(),
      );
    },
    saveQuiz: (courseId: string, quiz: Omit<EditableQuiz, 'id'>) =>
      readRpc(
        client.rpc('save_course_quiz', {
          p_course_id: courseId,
          p_title: quiz.title,
          p_passing_score: quiz.passingScore,
          p_questions: quiz.questions,
        }),
        quizEditor,
      ),
    deleteQuiz: (courseId: string) =>
      readRpc(
        client.rpc('delete_course_quiz', { p_course_id: courseId }),
        idOnly,
      ),
    submit: (courseId: string) =>
      readRpc(
        client.rpc('submit_course_for_review', { p_course_id: courseId }),
        z.object({
          courseId: z.string(),
          status: z.literal('pending_review'),
          reviewRound: z.number().int(),
        }),
      ),
    listCategories: () =>
      readRpc(
        client.rpc('list_authoring_categories'),
        z.array(idOnly.extend({ name: z.string() })),
      ),
    getDashboard: () =>
      readRpc(
        client.rpc('get_instructor_dashboard'),
        z.object({
          countsByStatus: z.record(
            courseStatus,
            z.number().int().nonnegative(),
          ),
          recentCourses: z.array(courseSummary),
          enrollmentCount: z.number().int().nonnegative(),
        }),
      ),
    listLearners: (courseId: string, page?: PageInput) =>
      readRpc(
        client.rpc('list_course_learners', {
          ...pageArgs(page),
          p_course_id: courseId,
        }),
        pageSchema(
          z.object({
            learnerId: z.string(),
            displayName: z.string(),
            enrolledAt: z.string(),
            progress: progressSchema,
          }),
        ),
      ),
    listAttempts: (courseId: string, page?: PageInput, learnerId?: string) =>
      readRpc(
        client.rpc('list_course_attempts', {
          ...pageArgs(page),
          p_course_id: courseId,
          p_learner_id: learnerId,
        }),
        pageSchema(
          attemptSchema.extend({
            learnerId: z.string(),
            displayName: z.string(),
          }),
        ),
      ),
  };
}

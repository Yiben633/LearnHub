import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import {
  roleSchema,
  type UserRole,
} from '@/features/auth/services/profile-service';
import {
  courseStatus,
  courseSummary,
  editorCurriculum,
  type CourseStatus,
} from '@/features/courses/services/authoring-service';
import { quizSchema } from '@/features/lessons/services/learning-service';
import {
  pageArgs,
  pageSchema,
  readRpc,
  type PageInput,
} from '@/services/rpc-result';
import { getSupabaseClient } from '@/services/supabase-client';
import type { Database } from '@/types/database.types';

const reviewSummary = courseSummary.extend({
  authorName: z.string(),
  reviewRound: z.number().int(),
  submittedAt: z.string(),
});
const reviewDecision = z.enum(['approve', 'reject']);
const review = reviewSummary.extend({
  description: z.string(),
  thumbnailUrl: z.string().nullable(),
  curriculum: editorCurriculum,
  quiz: quizSchema.extend({ validForReview: z.boolean() }).nullable(),
  history: z.array(
    z.object({
      reviewRound: z.number().int(),
      decision: reviewDecision,
      reason: z.string().nullable(),
      decidedAt: z.string(),
    }),
  ),
});
const category = z.object({ id: z.string(), name: z.string() });
const accountStatus = z.enum(['active', 'blocked']);
export type AccountStatus = z.infer<typeof accountStatus>;
export type ReviewFilter = PageInput & { status?: CourseStatus };
export type UserFilter = PageInput & { query?: string; role?: UserRole };
export type CourseReview = z.infer<typeof review>;

export interface ModerationInput {
  courseId: string;
  reviewRound: number;
  decision: z.infer<typeof reviewDecision>;
  reason?: string;
}

export const adminKeys = {
  account: (accountId: string) => ['account', accountId, 'admin'] as const,
  reviews: (accountId: string, filters: ReviewFilter) =>
    ['account', accountId, 'admin', 'reviews', filters] as const,
  review: (accountId: string, courseId: string) =>
    ['account', accountId, 'admin', 'review', courseId] as const,
  users: (accountId: string, filters: UserFilter) =>
    ['account', accountId, 'admin', 'users', filters] as const,
  categories: (accountId: string, page: PageInput) =>
    ['account', accountId, 'admin', 'categories', page] as const,
  dashboard: (accountId: string) =>
    ['account', accountId, 'admin', 'dashboard'] as const,
};

export function createAdminService(
  client: SupabaseClient<Database> = getSupabaseClient(),
) {
  return {
    listReviews: (filters: ReviewFilter = {}) =>
      readRpc(
        client.rpc('list_review_courses', {
          ...pageArgs(filters),
          p_status: filters.status,
        }),
        pageSchema(reviewSummary),
      ),
    getReview(id: string, signal?: AbortSignal) {
      const request = client.rpc('get_course_review', { p_course_id: id });
      return readRpc(signal ? request.abortSignal(signal) : request, review);
    },
    decide: (input: ModerationInput) =>
      readRpc(
        client.rpc('decide_course_review', {
          p_course_id: input.courseId,
          p_review_round: input.reviewRound,
          p_decision: input.decision,
          p_reason: input.reason,
        }),
        z.object({
          courseId: z.string(),
          status: courseStatus,
          reviewRound: z.number().int(),
          decidedAt: z.string(),
        }),
      ),
    archive: (courseId: string) =>
      readRpc(
        client.rpc('archive_course', { p_course_id: courseId }),
        z.object({ courseId: z.string(), status: z.literal('archived') }),
      ),
    listUsers: (filters: UserFilter = {}) =>
      readRpc(
        client.rpc('list_users', {
          ...pageArgs(filters),
          p_q: filters.query,
          p_role: filters.role,
        }),
        pageSchema(
          z.object({
            id: z.string(),
            displayName: z.string(),
            role: roleSchema,
            accountStatus,
            createdAt: z.string(),
          }),
        ),
      ),
    setAccountStatus: (userId: string, status: AccountStatus) =>
      readRpc(
        client.rpc('set_account_status', {
          p_user_id: userId,
          p_status: status,
        }),
        z.object({ id: z.string(), accountStatus }),
      ),
    listCategories: (page?: PageInput) =>
      readRpc(
        client.rpc('list_admin_categories', pageArgs(page)),
        pageSchema(category),
      ),
    saveCategory: (name: string, categoryId?: string) =>
      readRpc(
        client.rpc('save_category', {
          p_category_id: categoryId,
          p_name: name,
        }),
        category,
      ),
    deleteCategory: (categoryId: string) =>
      readRpc(
        client.rpc('delete_category', {
          p_category_id: categoryId,
        }),
        category.pick({ id: true }),
      ),
    getDashboard: () =>
      readRpc(
        client.rpc('get_admin_dashboard'),
        z.object({
          userCount: z.number(),
          publishedCourseCount: z.number(),
          pendingCourseCount: z.number(),
          enrollmentCount: z.number(),
          quizAttemptCount: z.number(),
        }),
      ),
  };
}

import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import {
  pageArgs,
  pageSchema,
  readRpc,
  type PageInput,
} from '@/services/rpc-result';
import { getSupabaseClient } from '@/services/supabase-client';
import type { Database } from '@/types/database.types';

const category = z.object({ id: z.string(), name: z.string() });
const publicCard = z.object({
  id: z.string(),
  title: z.string(),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  category,
  thumbnailUrl: z.string().nullable(),
  publishedAt: z.string(),
  instructorName: z.string(),
  durationSeconds: z.number().nonnegative(),
});
const publicDetail = publicCard.extend({
  description: z.string(),
  curriculum: z.array(
    z.object({
      title: z.string(),
      lessons: z.array(
        z.object({
          title: z.string(),
          durationSeconds: z.number().nonnegative(),
        }),
      ),
    }),
  ),
});

export type CatalogCourse = z.infer<typeof publicCard>;
export type CatalogDetail = z.infer<typeof publicDetail>;
export interface CatalogFilters extends PageInput {
  query?: string;
  categoryId?: string;
  level?: CatalogCourse['level'];
  sort?: 'newest' | 'title_asc';
}

export const catalogKeys = {
  all: ['catalog'] as const,
  courses: (filters: CatalogFilters) =>
    ['catalog', 'courses', filters] as const,
  detail: (courseId: string) => ['catalog', 'detail', courseId] as const,
  categories: () => ['catalog', 'categories'] as const,
};

export function createCatalogService(
  client: SupabaseClient<Database> = getSupabaseClient(),
) {
  return {
    listCategories(signal: AbortSignal) {
      return readRpc(
        client.rpc('list_public_categories').abortSignal(signal),
        z.array(category),
      );
    },
    listCourses(filters: CatalogFilters, signal: AbortSignal) {
      return readRpc(
        client
          .rpc('list_public_courses', {
            ...pageArgs(filters),
            p_q: filters.query,
            p_category_id: filters.categoryId,
            p_level: filters.level,
            p_sort: filters.sort ?? 'newest',
          })
          .abortSignal(signal),
        pageSchema(publicCard),
      );
    },
    getCourse(courseId: string, signal: AbortSignal) {
      return readRpc(
        client
          .rpc('get_public_course', { p_course_id: courseId })
          .abortSignal(signal),
        publicDetail,
      );
    },
  };
}

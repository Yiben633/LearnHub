import { isCourseId } from '@/features/courses/course-path';

export const adminUsersPath = '/admin/users';
export const adminCoursesPath = '/admin/courses';
export const adminCategoriesPath = '/admin/categories';
export const adminReviewPath = (id: string) => `${adminCoursesPath}/${id}`;

export function isAdminPath(path: string | undefined) {
  const normalized = path?.replace(/\/+$/, '');
  return (
    normalized === adminUsersPath ||
    normalized === adminCoursesPath ||
    normalized === adminCategoriesPath ||
    (normalized?.startsWith(`${adminCoursesPath}/`) &&
      isCourseId(normalized.slice(adminCoursesPath.length + 1)))
  );
}

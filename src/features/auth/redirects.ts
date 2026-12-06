import { isAdminPath } from '@/features/admin/admin-paths';
import { isCourseDetailPath } from '@/features/courses/course-path';
import { isInstructorPath } from '@/features/instructor/instructor-paths';
import { isStudentLearningPath } from '@/features/lessons/learning-paths';

import type { UserRole } from './services/profile-service';

export const roleLabels: Record<UserRole, string> = {
  student: 'Học viên',
  instructor: 'Giảng viên',
  admin: 'Quản trị viên',
};

export function dashboardPath(role: UserRole) {
  return `/${role}/dashboard`;
}

export function intendedDestination(state: unknown, role: UserRole) {
  const fallback = dashboardPath(role);
  const next =
    state && typeof state === 'object' && 'next' in state ? state.next : null;
  if (
    typeof next !== 'string' ||
    !next.startsWith('/') ||
    next.startsWith('//') ||
    next
      .split('')
      .some(
        (character) =>
          character === '\\' ||
          character.charCodeAt(0) <= 32 ||
          character.charCodeAt(0) === 127,
      )
  )
    return fallback;

  const path = next.split(/[?#]/, 1)[0];
  return path === '/profile' ||
    path === `/${role}/profile` ||
    path === `/${role}` ||
    path === fallback ||
    (role === 'student' && isStudentLearningPath(path)) ||
    (role === 'instructor' && isInstructorPath(path)) ||
    (role === 'admin' && isAdminPath(path)) ||
    isCourseDetailPath(path)
    ? next
    : fallback;
}

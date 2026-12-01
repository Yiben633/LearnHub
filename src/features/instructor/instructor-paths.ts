import { isCourseId } from '@/features/courses/course-path';

export const instructorCoursesPath = '/instructor/courses';
export const createCoursePath = `${instructorCoursesPath}/create`;
export const editCoursePath = (id: string) =>
  `${instructorCoursesPath}/${id}/edit`;
export const courseStudentsPath = (id: string) =>
  `${instructorCoursesPath}/${id}/students`;

export function isInstructorPath(path: string | undefined) {
  const normalized = path?.replace(/\/+$/, '');
  if (
    normalized === instructorCoursesPath ||
    normalized === createCoursePath ||
    normalized === `${instructorCoursesPath}/new`
  )
    return true;
  if (!normalized?.startsWith(`${instructorCoursesPath}/`)) return false;
  const [id, action, extra] = normalized
    .slice(instructorCoursesPath.length + 1)
    .split('/');
  return (
    isCourseId(id) &&
    extra === undefined &&
    (action === 'edit' || action === 'students')
  );
}

import { isCourseId } from '@/features/courses/course-path';

export const studentCoursesPath = '/student/my-courses';
export const studentResultsPath = '/student/results';

export function lessonPath(courseId: string, lessonId: string) {
  return `/learn/${courseId}/${lessonId}`;
}

export function quizPath(quizId: string) {
  return `/quiz/${quizId}`;
}

export function resultPath(attemptId: string) {
  return `${studentResultsPath}?attempt=${encodeURIComponent(attemptId)}`;
}

export function isStudentLearningPath(path: string | undefined) {
  if (!path) return false;
  const route = path.replace(/\/+$/, '');
  if (route === studentCoursesPath || route === studentResultsPath) return true;
  const [, group, first, second, ...extra] = route.split('/');
  return (
    (group === 'learn' &&
      isCourseId(first) &&
      isCourseId(second) &&
      extra.length === 0) ||
    (group === 'quiz' && isCourseId(first) && second === undefined)
  );
}

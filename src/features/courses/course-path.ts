const courseIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function isCourseId(value: string | null | undefined): value is string {
  return (
    typeof value === 'string' &&
    value.length === 36 &&
    courseIdPattern.test(value)
  );
}

export function coursePath(courseId: string) {
  return `/courses/${courseId}`;
}

export function isCourseDetailPath(path: string | undefined) {
  return path?.startsWith('/courses/') && isCourseId(path.slice(9));
}

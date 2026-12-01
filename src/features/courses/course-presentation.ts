export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';

export const levelLabels: Record<CourseLevel, string> = {
  beginner: 'Cơ bản',
  intermediate: 'Trung cấp',
  advanced: 'Nâng cao',
};

export function formatCourseDuration(seconds: number) {
  if (seconds > 0 && seconds < 60) return 'Dưới 1 phút';
  const minutes = Math.ceil(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} phút`;
  return rest ? `${hours} giờ ${rest} phút` : `${hours} giờ`;
}

export function publicImageUrl(value: string | null | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password)
      return url.href;
  } catch {
    // An invalid thumbnail is displayed with the shared fallback.
  }
  return undefined;
}

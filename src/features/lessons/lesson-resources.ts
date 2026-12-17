export interface LessonReference {
  title: string;
  url: string;
}
export interface LessonAttachment {
  name: string;
  path: string;
}

export function safeHttpsUrl(raw: string): string | null {
  try {
    const url = new URL(raw.trim());
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      !url.hostname ||
      !/^[a-z0-9.-]+$/i.test(url.hostname) ||
      url.href.length > 2048
    )
      return null;
    return url.href;
  } catch {
    return null;
  }
}

export function youtubeId(raw: string): string | null {
  if (!raw.trim()) return null;
  const safe = safeHttpsUrl(raw);
  if (!safe) return null;
  const url = new URL(safe);
  const host = url.hostname.toLowerCase();
  let id: string | null = null;
  if (host === 'youtu.be' && /^\/[A-Za-z0-9_-]{11}\/?$/.test(url.pathname))
    id = url.pathname.split('/')[1] ?? null;
  if (
    (host === 'youtube.com' ||
      host === 'www.youtube.com' ||
      host === 'm.youtube.com') &&
    url.pathname === '/watch'
  )
    id = url.searchParams.get('v');
  if (
    (host === 'youtube.com' || host === 'www.youtube.com') &&
    /^\/(embed|shorts)\/[A-Za-z0-9_-]{11}\/?$/.test(url.pathname)
  )
    id = url.pathname.split('/')[2] ?? null;
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}

export function attachmentPath(
  courseId: string,
  lessonId: string,
  extension: string,
) {
  return `${courseId}/${lessonId}/${crypto.randomUUID()}.${extension}`;
}

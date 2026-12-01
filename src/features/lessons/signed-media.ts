import { AppError } from '@/services/app-error';

export function validateSignedMedia(
  raw: string,
  supabaseUrl: string,
  kind: 'video' | 'captions',
) {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new AppError('INVALID_RESPONSE');
  }
  const prefix = '/storage/v1/object/sign/lesson-media/';
  const extension = kind === 'video' ? /\.(mp4|webm)$/i : /\.vtt$/i;
  if (
    url.origin !== supabaseUrl ||
    url.username ||
    url.password ||
    url.hash ||
    !url.pathname.startsWith(prefix) ||
    !extension.test(url.pathname) ||
    !url.searchParams.get('token')
  ) {
    throw new AppError('INVALID_RESPONSE');
  }
  return url.href;
}

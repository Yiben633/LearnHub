import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { AppError } from '@/services/app-error';
import { readRpc } from '@/services/rpc-result';
import { getSupabaseClient } from '@/services/supabase-client';
import type { Database } from '@/types/database.types';

export function validateSignedAttachment(
  raw: string,
  origin: string,
  path: string,
) {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new AppError('INVALID_RESPONSE');
  }
  if (
    parsed.origin !== origin ||
    parsed.username ||
    parsed.password ||
    parsed.hash ||
    parsed.pathname !== `/storage/v1/object/sign/lesson-files/${path}` ||
    !parsed.searchParams.get('token')
  )
    throw new AppError('INVALID_RESPONSE');
  return parsed.href;
}

export function createAttachmentService(
  client: SupabaseClient<Database> = getSupabaseClient(),
) {
  return {
    async sign(courseId: string, lessonId: string, path: string, name: string) {
      const prefix = `${courseId}/${lessonId}/`;
      if (
        !path.startsWith(prefix) ||
        !/^[-0-9a-f]{36}\.(pdf|pptx|docx)$/.test(path.slice(prefix.length))
      )
        throw new AppError('VALIDATION');
      const result = await readRpc(
        client.storage.from('lesson-files').createSignedUrl(path, 120, {
          download: name,
        }),
        z.object({ signedUrl: z.url() }),
      );
      const config = __LEARNHUB_SUPABASE_CONFIG__;
      if (!config) throw new AppError('CONFIGURATION');
      return validateSignedAttachment(
        result.signedUrl,
        new URL(config.url).origin,
        path,
      );
    },
  };
}

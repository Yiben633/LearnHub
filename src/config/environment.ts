import { z } from 'zod';

const urlSchema = z.url({ protocol: /^https?$/ }).pipe(
  z.string().refine((value) => {
    const url = new URL(value);
    return url.href === `${url.origin}/`;
  }),
);

const publishableKeySchema = z
  .string()
  .regex(/^sb_publishable_[A-Za-z0-9_-]+$/);

const localHosts = new Set(['localhost', '127.0.0.1', '[::1]']);

export interface PublicSupabaseConfig {
  url: string;
  publishableKey: string;
}

export function readPublicSupabaseConfig(
  env: Readonly<Record<string, string | undefined>>,
  production: boolean,
) {
  const issues = validateEnvironment(env, production);
  const url = env.VITE_SUPABASE_URL?.trim();
  const publishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  const config: PublicSupabaseConfig | null =
    issues.length === 0 && url && publishableKey
      ? { url, publishableKey }
      : null;
  return { config, issues };
}

export function validateEnvironment(
  env: Readonly<Record<string, string | undefined>>,
  production: boolean,
): string[] {
  const url = env.VITE_SUPABASE_URL?.trim() ?? '';
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';

  if (!production && !url && !key) {
    return [];
  }

  const issues: string[] = [];
  const parsedUrl = urlSchema.safeParse(url);

  if (!parsedUrl.success) {
    issues.push('VITE_SUPABASE_URL phải là URL gốc của dự án Supabase.');
  } else {
    const { protocol, hostname } = new URL(parsedUrl.data);

    if (protocol !== 'https:' && (production || !localHosts.has(hostname))) {
      issues.push(
        'VITE_SUPABASE_URL phải dùng HTTPS (trừ Supabase local khi chạy dev).',
      );
    }
  }

  if (!publishableKeySchema.safeParse(key).success) {
    issues.push(
      'VITE_SUPABASE_PUBLISHABLE_KEY phải là khóa công khai của dự án Supabase.',
    );
  }

  return issues;
}

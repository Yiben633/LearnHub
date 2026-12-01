import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/types/database.types';

import { AppError } from './app-error';

let client: SupabaseClient<Database> | undefined;

export function getSupabaseClient(): SupabaseClient<Database> {
  const config = __LEARNHUB_SUPABASE_CONFIG__;
  if (!config) throw new AppError('CONFIGURATION');

  client ??= createClient<Database>(config.url, config.publishableKey, {
    auth: { flowType: 'pkce', detectSessionInUrl: false },
  });
  return client;
}

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/types/database.types';

import { AppError } from './app-error';

let client: SupabaseClient<Database> | undefined;

export function getSupabaseClient(): SupabaseClient<Database> {
  const config = __LEARNHUB_SUPABASE_CONFIG__;
  if (!config) throw new AppError('CONFIGURATION');

  client ??= createClient<Database>(config.url, config.publishableKey, {
    auth: {
      flowType: 'pkce',
      detectSessionInUrl: false,
      // The SDK shares verified sessions with other tabs on this origin.
      // Recovery authority still requires a recovery callback in this tab.
      persistSession: true,
    },
  });
  return client;
}

export function createSignupVerificationClient(): SupabaseClient<Database> {
  const config = __LEARNHUB_SUPABASE_CONFIG__;
  if (!config) throw new AppError('CONFIGURATION');

  return createClient<Database>(config.url, config.publishableKey, {
    auth: {
      storageKey: `learnhub-verify-${crypto.randomUUID()}`,
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

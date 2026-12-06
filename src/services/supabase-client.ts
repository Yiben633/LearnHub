import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/types/database.types';

import { AppError } from './app-error';

let client: SupabaseClient<Database> | undefined;

function tabAuthStorage(url: string) {
  const legacyKey = `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;
  try {
    const legacy = window.localStorage;
    for (let i = legacy.length - 1; i >= 0; i--) {
      const key = legacy.key(i);
      if (
        key &&
        (key === legacyKey ||
          key === `${legacyKey}-user` ||
          (key.startsWith(`${legacyKey}-`) && key.endsWith('-code-verifier')))
      ) {
        legacy.removeItem(key);
      }
    }
  } catch {
    // Restricted browser storage cannot be read or cleared.
  }
  try {
    const storage = window.sessionStorage;
    const tabKey = `${legacyKey}-tab`;
    const tabId = storage.getItem(tabKey) ?? crypto.randomUUID();
    storage.setItem(tabKey, tabId);
    const savedKey = `${tabKey}-${tabId}`;
    // Duplicating a tab can copy sessionStorage. Keep the SDK broadcast channel
    // unique per document while preserving its own storage across reloads.
    const storageKey = `${tabKey}-${crypto.randomUUID()}`;
    const savedSlot = (key: string) => savedKey + key.slice(storageKey.length);
    return {
      storageKey,
      storage: {
        getItem: (key: string) => storage.getItem(savedSlot(key)),
        setItem: (key: string, value: string) =>
          storage.setItem(savedSlot(key), value),
        removeItem: (key: string) => storage.removeItem(savedSlot(key)),
      },
    };
  } catch {
    return { persistSession: false };
  }
}

export function getSupabaseClient(): SupabaseClient<Database> {
  const config = __LEARNHUB_SUPABASE_CONFIG__;
  if (!config) throw new AppError('CONFIGURATION');

  client ??= createClient<Database>(config.url, config.publishableKey, {
    auth: {
      flowType: 'pkce',
      detectSessionInUrl: false,
      ...tabAuthStorage(config.url),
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

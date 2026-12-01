import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { readRpc } from '@/services/rpc-result';
import { getSupabaseClient } from '@/services/supabase-client';
import type { Database } from '@/types/database.types';

export const roleSchema = z.enum(['student', 'instructor', 'admin']);
const profile = z.object({
  id: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  role: roleSchema,
});
export type UserRole = z.infer<typeof roleSchema>;
export type Profile = z.infer<typeof profile>;

export const profileKeys = {
  current: (accountId: string) => ['account', accountId, 'profile'] as const,
};

export function createProfileService(
  client: SupabaseClient<Database> = getSupabaseClient(),
) {
  return {
    getProfile: (signal?: AbortSignal) => {
      const request = client.rpc('get_my_profile');
      return readRpc(signal ? request.abortSignal(signal) : request, profile);
    },
    updateDisplayName: (name: string) =>
      readRpc(
        client.rpc('update_my_profile', { p_display_name: name }),
        profile,
      ),
  };
}

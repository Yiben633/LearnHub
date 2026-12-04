import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { AppError, toAppError } from '@/services/app-error';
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
    async getProfile(signal: AbortSignal, accountId: string) {
      const { data, error } = await client.auth.getUser();
      signal.throwIfAborted();
      if (
        error?.name === 'AuthSessionMissingError' ||
        error?.code === 'session_not_found' ||
        error?.code === 'bad_jwt' ||
        error?.code === 'refresh_token_not_found' ||
        error?.code === 'refresh_token_already_used'
      )
        throw new AppError('UNAUTHENTICATED');
      if (error) throw toAppError(error);
      if (!data.user || data.user.is_anonymous)
        throw new AppError('UNAUTHENTICATED');
      if (data.user.id !== accountId) throw new AppError('FORBIDDEN');
      if (!data.user.email_confirmed_at) throw new AppError('EMAIL_UNVERIFIED');

      return readRpc(
        client
          .rpc('get_my_profile')
          .abortSignal(signal)
          .then((response) => {
            if (
              response.error?.code === 'PT403' &&
              response.error.message === 'Account blocked'
            )
              throw new AppError('ACCOUNT_BLOCKED');
            if (
              response.error?.code === 'PT404' &&
              response.error.message === 'Profile unavailable'
            )
              throw new AppError('PROFILE_MISSING');
            return response;
          }),
        profile,
      );
    },
    updateDisplayName: (name: string) =>
      readRpc(
        client.rpc('update_my_profile', { p_display_name: name }),
        profile,
      ),
  };
}

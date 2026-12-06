import { z } from 'zod';

import { pageArgs, pageSchema, readRpc } from '@/services/rpc-result';
import { getSupabaseClient } from '@/services/supabase-client';

const registrationRequest = z.object({
  id: z.uuid(),
  email: z.email(),
  submittedAt: z.iso.datetime({ offset: true }),
});

export type AdminRegistrationRequest = z.infer<typeof registrationRequest>;
export type AdminRegistrationDecision = 'approve' | 'reject';

export function createAdminRegistrationService(client = getSupabaseClient()) {
  return {
    list(page: number, signal: AbortSignal) {
      return readRpc(
        client
          .rpc('list_admin_registration_requests', pageArgs({ page }))
          .abortSignal(signal),
        pageSchema(registrationRequest),
      );
    },
    async decide(id: string, decision: AdminRegistrationDecision) {
      const result = await client.rpc('decide_admin_registration', {
        p_user_id: id,
        p_decision: decision,
      });
      if (
        result.error?.code === 'PT403' &&
        result.error.message === 'Recent administrator session required'
      )
        throw new Error(
          'Hãy đăng xuất rồi đăng nhập lại hoặc xác thực MFA trước khi duyệt.',
        );
      return readRpc(
        Promise.resolve(result),
        z.object({ id: z.uuid(), status: z.enum(['approved', 'rejected']) }),
      );
    },
  };
}

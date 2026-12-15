import { createClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import type { Database } from '@/types/database.types';

import { createAuthService } from './auth-service';

const registration = {
  intent: 'instructor',
  email: 'instructor@gmail.com',
  displayName: 'Giảng viên mẫu',
  password: 'synthetic-password',
  specialty: 'React',
} as const;

function serviceWith(response: Response) {
  const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(response);
  const client = createClient<Database>(
    'http://127.0.0.1:54321',
    'sb_publishable_unit_test',
    {
      auth: {
        persistSession: false,
        storageKey: `auth-service-test-${crypto.randomUUID()}`,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: { fetch },
    },
  );
  return { client, fetch, service: createAuthService(client) };
}

describe('registration Auth adapter', () => {
  it.each([
    [200, { id: 'synthetic-user', identities: [] }],
    [422, { code: 'user_already_exists' }],
    [422, { code: 'email_exists' }],
  ])(
    'returns the same check-email result for HTTP %s',
    async (status, payload) => {
      const { fetch, service } = serviceWith(
        Response.json(payload, {
          status,
          headers: { 'X-Supabase-Api-Version': '2024-01-01' },
        }),
      );

      await expect(service.signUp(registration)).resolves.toBeUndefined();
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/auth/v1/signup'),
        expect.objectContaining({
          body: expect.stringContaining('"requested_role":"instructor"'),
        }),
      );
    },
  );

  it('returns a safe rate limit error for a retryable submission', async () => {
    const { service } = serviceWith(
      Response.json(
        {
          code: 'over_email_send_rate_limit',
          msg: 'Sensitive upstream details',
        },
        { status: 429 },
      ),
    );
    await expect(service.signUp(registration)).rejects.toMatchObject({
      code: 'RATE_LIMIT',
    });
  });

  it('keeps server failures retryable without exposing upstream details', async () => {
    const { service } = serviceWith(
      Response.json(
        { code: 'unexpected_failure', msg: 'Sensitive upstream details' },
        { status: 500 },
      ),
    );
    await expect(service.signUp(registration)).rejects.toMatchObject({
      code: 'UNAVAILABLE',
      message: 'Dịch vụ tạm thời chưa khả dụng.',
    });
  });

  it('discards an unexpected signup session before publishing an identity', async () => {
    const { client, fetch, service } = serviceWith(
      new Response(null, { status: 204 }),
    );
    fetch.mockResolvedValueOnce(
      Response.json({
        access_token: 'synthetic-access',
        refresh_token: 'synthetic-refresh',
        expires_in: 3600,
        token_type: 'bearer',
        user: { id: 'synthetic-user', email: registration.email },
      }),
    );
    const onSession = vi.fn();
    const unsubscribe = service.subscribe(onSession);
    try {
      await expect(service.signUp(registration)).rejects.toMatchObject({
        code: 'CONFIGURATION',
      });
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/auth/v1/logout?scope=local'),
        expect.anything(),
      );
      expect((await client.auth.getSession()).data.session).toBeNull();
      expect(onSession).not.toHaveBeenCalledWith(
        'SIGNED_IN',
        expect.anything(),
      );
    } finally {
      unsubscribe();
    }
  });
});

describe('password recovery Auth adapter', () => {
  it('requests provider recovery email without a link redirect', async () => {
    const { fetch, service } = serviceWith(Response.json({}));
    await service.sendRecovery('student@example.test');
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/v1/recover'),
      expect.objectContaining({
        body: expect.stringContaining('"email":"student@example.test"'),
      }),
    );
    expect(fetch.mock.calls[0]?.[1]?.body).not.toContain('redirect_to');
  });
});

describe('trusted profile lookup', () => {
  function verifyUser(
    client: ReturnType<typeof serviceWith>['client'],
    confirmed: boolean,
  ) {
    vi.spyOn(client.auth, 'getUser').mockResolvedValue({
      data: {
        user: {
          id: 'expected-account',
          aud: 'authenticated',
          app_metadata: { role: 'admin' },
          user_metadata: { role: 'admin' },
          created_at: '2026-12-03T00:00:00Z',
          email_confirmed_at: confirmed ? '2026-12-03T00:00:00Z' : undefined,
        },
      },
      error: null,
    });
  }

  it('reads the current server role for the SDK-verified UUID', async () => {
    const { client, fetch, service } = serviceWith(
      Response.json({
        id: 'expected-account',
        displayName: 'Learner',
        avatarUrl: null,
        role: 'student',
      }),
    );
    verifyUser(client, true);
    const signal = new AbortController().signal;
    await expect(
      service.getProfile(signal, 'expected-account'),
    ).resolves.toMatchObject({ role: 'student' });
    expect(fetch).toHaveBeenCalledOnce();
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/rest/v1/rpc/get_my_profile'),
      expect.objectContaining({ signal }),
    );
  });

  it.each([
    [true, 'other-account', 'FORBIDDEN'],
    [false, 'expected-account', 'EMAIL_UNVERIFIED'],
  ] as const)(
    'rejects SDK user mismatch or unverified email before the profile RPC',
    async (confirmed, account, code) => {
      const { client, fetch, service } = serviceWith(new Response(null));
      verifyUser(client, confirmed);
      await expect(
        service.getProfile(new AbortController().signal, account),
      ).rejects.toMatchObject({ code });
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it.each([
    [403, 'PT403', 'Account blocked', 'ACCOUNT_BLOCKED'],
    [404, 'PT404', 'Profile unavailable', 'PROFILE_MISSING'],
    [403, 'PT403', 'Account unavailable', 'FORBIDDEN'],
  ] as const)(
    'maps the profile RPC response %s %s without guessing a role',
    async (status, code, message, expected) => {
      const { client, service } = serviceWith(
        Response.json({ code, message }, { status }),
      );
      verifyUser(client, true);
      await expect(
        service.getProfile(new AbortController().signal, 'expected-account'),
      ).rejects.toMatchObject({ code: expected });
    },
  );
});

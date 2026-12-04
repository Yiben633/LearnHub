import type {
  AuthChangeEvent,
  Session,
  SupabaseClient,
} from '@supabase/supabase-js';

import { AppError, toAppError } from '@/services/app-error';
import { getSupabaseClient } from '@/services/supabase-client';
import type { Database } from '@/types/database.types';

import type { LoginInput, RegistrationRequest } from '../schemas';
import { createProfileService } from './profile-service';

export type Identity = Pick<Session['user'], 'id' | 'email'>;
export type AuthEvent = AuthChangeEvent;

function identity(session: Session | null): Identity | null {
  return session ? { id: session.user.id, email: session.user.email } : null;
}

function callbackUrl() {
  return new URL('/auth/callback', window.location.origin).href;
}

export class AuthFormError extends Error {
  constructor(
    readonly field: 'email' | 'password' | null,
    message: string,
    readonly code?: 'email_not_confirmed',
  ) {
    super(message);
    this.name = 'AuthFormError';
  }
}

function authError(
  error: { code?: string; status?: number },
  action: 'login' | 'password' | 'other',
) {
  if (error.code === 'weak_password' && action === 'password') {
    return new AuthFormError(
      'password',
      'Mật khẩu chưa đáp ứng chính sách bảo mật.',
    );
  }
  if (action === 'login') {
    if (
      error.code === 'invalid_credentials' ||
      (error.status === 400 && !error.code)
    ) {
      return new AuthFormError(null, 'Email hoặc mật khẩu không đúng.');
    }
    if (error.code === 'email_not_confirmed') {
      return new AuthFormError(
        null,
        'Vui lòng xác nhận email trước khi đăng nhập.',
        'email_not_confirmed',
      );
    }
  }
  return toAppError(error);
}

export function createAuthService(
  client: SupabaseClient<Database> = getSupabaseClient(),
) {
  let registering = false;
  return {
    ...createProfileService(client),
    subscribe(listener: (event: AuthEvent, session: Identity | null) => void) {
      const { data } = client.auth.onAuthStateChange((event, session) => {
        if (registering && session) return;
        listener(event, identity(session));
      });
      return () => data.subscription.unsubscribe();
    },
    async signIn(input: LoginInput) {
      const { data, error } = await client.auth.signInWithPassword(input);
      if (error) throw authError(error, 'login');
      const user = identity(data.session);
      if (!user) throw new AppError('UNAUTHENTICATED');
      return user;
    },
    async signUp({
      email,
      password,
      displayName,
      intent,
      organization,
      specialty,
    }: RegistrationRequest) {
      if (registering) throw new AppError('RATE_LIMIT');
      registering = true;
      try {
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: displayName,
              requested_role: intent,
              ...(intent === 'instructor' && organization && { organization }),
              ...(intent === 'instructor' && specialty && { specialty }),
            },
            emailRedirectTo: callbackUrl(),
          },
        });
        if (error) {
          if (
            error.code === 'user_already_exists' ||
            error.code === 'email_exists'
          )
            return;
          throw authError(error, 'password');
        }
        if (data.session) {
          await client.auth.signOut({ scope: 'local' });
          throw new AppError('CONFIGURATION');
        }
      } finally {
        registering = false;
      }
    },
    async signOut(scope: 'local' | 'global' = 'local') {
      const { error } = await client.auth.signOut({ scope });
      if (error) throw authError(error, 'other');
    },
    async exchange(code: string, flowId?: string) {
      const { data, error } = await client.auth.exchangeCodeForSession(
        code,
        flowId ? { flowId } : undefined,
      );
      if (error?.name === 'AuthPKCECodeVerifierMissingError')
        throw new AuthFormError(
          null,
          'Mở liên kết trong tab LearnHub đã gửi yêu cầu.',
        );
      if (error) throw authError(error, 'other');
      const user = identity(data.session);
      if (!user) throw new AppError('UNAUTHENTICATED');
      return {
        user,
        recovery: 'redirectType' in data && data.redirectType === 'recovery',
      };
    },
    async resendSignupEmail(email: string) {
      const { error } = await client.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: callbackUrl() },
      });
      if (
        error &&
        error.code !== 'user_not_found' &&
        error.code !== 'email_exists'
      )
        throw authError(error, 'other');
    },
    async sendRecovery(email: string) {
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: callbackUrl(),
      });
      if (error && error.code !== 'user_not_found')
        throw authError(error, 'other');
    },
    async updatePassword(password: string) {
      const { error } = await client.auth.updateUser({ password });
      if (error) throw authError(error, 'password');
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;

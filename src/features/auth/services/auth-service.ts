import type {
  AuthChangeEvent,
  Session,
  SupabaseClient,
} from '@supabase/supabase-js';

import { AppError, toAppError } from '@/services/app-error';
import {
  createSignupVerificationClient,
  getSupabaseClient,
} from '@/services/supabase-client';
import type { Database } from '@/types/database.types';

import {
  registrationTermsVersion,
  type LoginInput,
  type RegistrationRequest,
} from '../schemas';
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

  async function verifyProfileOwner(expected: {
    id: string;
    email: string;
    requireMfa?: boolean;
  }) {
    const { data, error } = await client.auth.getUser();
    if (error) throw authError(error, 'other');
    const user = data.user;
    if (
      !user ||
      user.id !== expected.id ||
      user.is_anonymous ||
      !user.email_confirmed_at ||
      user.email?.toLowerCase() !== expected.email
    )
      throw new AppError('FORBIDDEN');
    if (expected.requireMfa) {
      const assurance = await client.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assurance.error) throw authError(assurance.error, 'other');
      if (assurance.data.currentLevel !== 'aal2')
        throw new AuthFormError(
          null,
          'Đổi mật khẩu từ hồ sơ Admin yêu cầu phiên đã xác thực đa yếu tố. Liên hệ bộ phận vận hành nếu cần hỗ trợ.',
        );
    }
  }

  return {
    ...createProfileService(client),
    async currentUser() {
      const { data, error } = await client.auth.getUser();
      if (error) throw authError(error, 'other');
      return data.user ? { id: data.user.id, email: data.user.email } : null;
    },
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
      acceptedTerms,
      school,
      studentCode,
      studyLevel,
      bio,
    }: RegistrationRequest) {
      if (registering) throw new AppError('RATE_LIMIT');
      registering = true;
      try {
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: {
            data: {
              ...(intent !== 'admin' &&
                displayName && { full_name: displayName }),
              requested_role: intent,
              ...(acceptedTerms && { terms_version: registrationTermsVersion }),
              ...(intent === 'student' && school && { school }),
              ...(intent === 'student' &&
                studentCode && { student_code: studentCode }),
              ...(intent === 'student' &&
                studyLevel && { study_level: studyLevel }),
              ...(intent === 'instructor' && organization && { organization }),
              ...(intent === 'instructor' && specialty && { specialty }),
              ...(intent === 'instructor' && bio && { bio }),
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
    async confirmSignup(tokenHash: string, email: string, signal: AbortSignal) {
      async function requireEmptySession() {
        const { data, error } = await client.auth.getSession();
        if (error) throw authError(error, 'other');
        if (data.session) throw new AppError('SIGNUP_SESSION_EXISTS');
        signal.throwIfAborted();
      }
      await requireEmptySession();
      const verifier = createSignupVerificationClient();
      const { data, error } = await verifier.auth.verifyOtp({
        token_hash: tokenHash,
        type: 'signup',
      });
      if (error?.code === 'user_banned') throw new AppError('ACCOUNT_BLOCKED');
      if (error) {
        const failure = authError(error, 'other');
        throw failure instanceof AppError && failure.retryable
          ? failure
          : new AppError('SIGNUP_LINK_INVALID');
      }
      if (!data.session) throw new AppError('UNAUTHENTICATED');
      try {
        signal.throwIfAborted();
        const { data: verified, error: verificationError } =
          await verifier.auth.getUser(data.session.access_token);
        if (verificationError) throw authError(verificationError, 'other');
        const user = verified.user;
        if (
          !user ||
          user.is_anonymous ||
          !user.email_confirmed_at ||
          user.id !== data.session.user.id
        )
          throw new AppError('SIGNUP_LINK_INVALID');
        if (user.email?.trim().toLowerCase() !== email)
          throw new AppError('SIGNUP_WRONG_EMAIL');
        await requireEmptySession();
        const { data: accepted, error: sessionError } =
          await client.auth.setSession({
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
          });
        if (sessionError) throw authError(sessionError, 'other');
        const confirmed = identity(accepted.session);
        if (!confirmed || confirmed.id !== user.id)
          throw new AppError('UNAUTHENTICATED');
        return confirmed;
      } catch (failure) {
        // Revoke only the unused verification session. The main client has its own storage.
        await verifier.auth.signOut({ scope: 'local' }).catch(() => {});
        throw failure;
      }
    },
    async verifySignupCode(email: string, code: string, signal: AbortSignal) {
      async function requireEmptySession() {
        const { data, error } = await client.auth.getSession();
        if (error) throw authError(error, 'other');
        if (data.session) throw new AppError('SIGNUP_SESSION_EXISTS');
        signal.throwIfAborted();
      }
      await requireEmptySession();
      const verifier = createSignupVerificationClient();
      try {
        const { data, error } = await verifier.auth.verifyOtp({
          email: email.trim(),
          token: code,
          type: 'email',
        });
        if (error?.code === 'user_banned')
          throw new AppError('ACCOUNT_BLOCKED');
        if (error) {
          const failure = authError(error, 'other');
          throw failure instanceof AppError && failure.retryable
            ? failure
            : new AuthFormError(
                null,
                'Mã không hợp lệ hoặc đã hết hạn. Vui lòng thử lại hoặc yêu cầu mã mới.',
              );
        }
        if (!data.session) throw new AppError('UNAUTHENTICATED');
        signal.throwIfAborted();
        const verified = await verifier.auth.getUser(data.session.access_token);
        if (verified.error) throw authError(verified.error, 'other');
        const user = verified.data.user;
        if (
          !user ||
          user.is_anonymous ||
          !user.email_confirmed_at ||
          user.id !== data.session.user.id ||
          user.email?.trim().toLowerCase() !== email.trim().toLowerCase()
        )
          throw new AppError('FORBIDDEN');
        await requireEmptySession();
        const accepted = await client.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });
        if (accepted.error) throw authError(accepted.error, 'other');
        const confirmed = identity(accepted.data.session);
        if (!confirmed || confirmed.id !== user.id)
          throw new AppError('UNAUTHENTICATED');
        return confirmed;
      } catch (failure) {
        await verifier.auth.signOut({ scope: 'local' }).catch(() => {});
        throw failure;
      }
    },
    async exchange(code: string, flowId?: string) {
      const current = await client.auth.getSession();
      if (current.error) throw authError(current.error, 'other');
      if (current.data.session) throw new AppError('SIGNUP_SESSION_EXISTS');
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
      const { error } = await client.auth.resetPasswordForEmail(email);
      if (error && error.code !== 'user_not_found')
        throw authError(error, 'other');
    },
    async sendProfileRecovery(
      expected: Parameters<typeof verifyProfileOwner>[0],
    ) {
      await verifyProfileOwner(expected);
      const { error } = await client.auth.resetPasswordForEmail(expected.email);
      if (error) throw authError(error, 'other');
    },
    async verifyRecoveryCode(email: string, code: string, expectedId?: string) {
      const current = await client.auth.getSession();
      if (current.error) throw authError(current.error, 'other');
      if (current.data.session) throw new AppError('SIGNUP_SESSION_EXISTS');
      const { data, error } = await client.auth.verifyOtp({
        email,
        token: code,
        type: 'recovery',
      });
      if (error?.code === 'user_banned') throw new AppError('ACCOUNT_BLOCKED');
      if (error) {
        const failure = authError(error, 'other');
        throw failure instanceof AppError && failure.retryable
          ? failure
          : new AuthFormError(
              null,
              'Mã không hợp lệ hoặc đã hết hạn. Vui lòng thử lại hoặc yêu cầu mã mới.',
            );
      }
      if (!data.session) throw new AppError('UNAUTHENTICATED');
      try {
        const verified = await client.auth.getUser();
        if (verified.error) throw authError(verified.error, 'other');
        const user = verified.data.user;
        if (
          !user ||
          user.is_anonymous ||
          !user.email_confirmed_at ||
          user.id !== data.session.user.id ||
          user.email?.trim().toLowerCase() !== email.trim().toLowerCase() ||
          (expectedId && user.id !== expectedId)
        )
          throw new AppError('FORBIDDEN');
        return identity(data.session)!;
      } catch (failure) {
        await client.auth.signOut({ scope: 'local' }).catch(() => {});
        throw failure;
      }
    },
    async verifyRecovery(tokenHash: string) {
      const current = await client.auth.getSession();
      if (current.error) throw authError(current.error, 'other');
      if (current.data.session) throw new AppError('SIGNUP_SESSION_EXISTS');
      const { data, error } = await client.auth.verifyOtp({
        token_hash: tokenHash,
        type: 'recovery',
      });
      if (error) {
        if (error.code === 'user_banned') throw new AppError('ACCOUNT_BLOCKED');
        const failure = authError(error, 'other');
        throw failure instanceof AppError && failure.retryable
          ? failure
          : new AppError('RECOVERY_LINK_INVALID');
      }
      if (!data.session) throw new AppError('UNAUTHENTICATED');
      try {
        const verified = await client.auth.getUser();
        if (verified.error) throw authError(verified.error, 'other');
        if (
          !verified.data.user ||
          verified.data.user.id !== data.session.user.id ||
          !verified.data.user.email_confirmed_at
        )
          throw new AppError('FORBIDDEN');
        return identity(data.session)!;
      } catch (failure) {
        await client.auth.signOut({ scope: 'local' }).catch(() => {});
        throw failure;
      }
    },
    async updatePassword(password: string) {
      const { error } = await client.auth.updateUser({ password });
      if (error) throw authError(error, 'password');
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;

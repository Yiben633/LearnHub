import { createContext, useContext } from 'react';

import type { PrivateProfile } from '@/features/profile/private-profile-service';
import type {
  ProfileMedia,
  ProfileValues,
} from '@/features/profile/profile-schema';

import type { LoginInput, RegistrationRequest } from './schemas';
import type { Identity } from './services/auth-service';
import type { Profile } from './services/profile-service';

export type AuthState =
  | {
      status:
        | 'initializing'
        | 'loadingProfile'
        | 'anonymous'
        | 'unavailable'
        | 'recovering'
        | 'confirmingSignup'
        | 'unverified'
        | 'blocked'
        | 'forbidden';
    }
  | { status: 'error'; message: string }
  | {
      status: 'pendingApproval';
      decision: 'pending' | 'rejected';
      user: Identity;
    }
  | { status: 'authenticated'; user: Identity; profile: Profile };

export function isAuthPending(state: AuthState) {
  return (
    state.status === 'initializing' ||
    state.status === 'loadingProfile' ||
    state.status === 'confirmingSignup'
  );
}

interface AuthContextValue {
  state: AuthState;
  recoveryEnabled: boolean;
  profileRecoveryReady: boolean;
  signIn: (input: LoginInput) => Promise<void>;
  signUp: (input: RegistrationRequest) => Promise<void>;
  signOut: (scope?: 'local' | 'global') => Promise<void>;
  exchange: (code: string, flowId?: string) => Promise<'signup' | 'recovery'>;
  confirmSignup: (
    tokenHash: string,
    email: string,
    signal: AbortSignal,
  ) => Promise<void>;
  verifySignupCode: (
    email: string,
    code: string,
    signal: AbortSignal,
  ) => Promise<void>;
  resendSignupEmail: (email: string) => Promise<void>;
  sendRecovery: (email: string, profileRecovery?: boolean) => Promise<void>;
  verifyRecoveryCode: (
    email: string,
    code: string,
    profileRecovery?: boolean,
  ) => Promise<void>;
  verifyRecovery: (tokenHash: string) => Promise<void>;
  sendProfileRecovery: (signal: AbortSignal) => Promise<void>;
  resetPassword: (password: string) => Promise<void>;
  readPrivateProfile: (signal: AbortSignal) => Promise<PrivateProfile>;
  savePrivateProfile: (values: ProfileValues) => Promise<Profile>;
  signProfileMedia: (path: string) => Promise<string>;
  saveProfileMedia: (kind: ProfileMedia, file: File | null) => Promise<void>;
  retryProfile: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('AuthProvider is missing');
  return context;
}

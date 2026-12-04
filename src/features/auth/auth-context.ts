import { createContext, useContext } from 'react';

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
        | 'unverified'
        | 'blocked';
    }
  | { status: 'error'; message: string }
  | { status: 'authenticated'; user: Identity; profile: Profile };

export function isAuthPending(state: AuthState) {
  return state.status === 'initializing' || state.status === 'loadingProfile';
}

interface AuthContextValue {
  state: AuthState;
  recoveryEnabled: boolean;
  signIn: (input: LoginInput) => Promise<void>;
  signUp: (input: RegistrationRequest) => Promise<void>;
  signOut: (scope?: 'local' | 'global') => Promise<void>;
  exchange: (code: string, flowId?: string) => Promise<'signup' | 'recovery'>;
  resendSignupEmail: (email: string) => Promise<void>;
  sendRecovery: (email: string) => Promise<void>;
  resetPassword: (password: string) => Promise<void>;
  updateProfile: (name: string) => Promise<Profile>;
  retryProfile: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('AuthProvider is missing');
  return context;
}

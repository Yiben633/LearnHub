import { createContext, useContext } from 'react';

import type { LoginInput, RegisterInput } from './schemas';
import type { Identity } from './services/auth-service';
import type { Profile } from './services/profile-service';

export type AuthState =
  | { status: 'loading' | 'anonymous' | 'unavailable' | 'recovering' }
  | { status: 'error'; message: string }
  | { status: 'ready'; user: Identity; profile: Profile };

interface AuthContextValue {
  state: AuthState;
  recoveryEnabled: boolean;
  signIn: (input: LoginInput) => Promise<void>;
  signUp: (input: RegisterInput) => Promise<boolean>;
  signOut: () => Promise<void>;
  exchange: (code: string, flowId?: string) => Promise<void>;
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

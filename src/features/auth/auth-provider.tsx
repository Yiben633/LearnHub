import {
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { Toast, ToastProvider, ToastViewport } from '@/components/ui/toast';
import { AppError, toAppError } from '@/services/app-error';

import { AuthContext, type AuthState } from './auth-context';
import {
  createAuthService,
  type AuthService,
  type Identity,
} from './services/auth-service';
import { profileKeys, type Profile } from './services/profile-service';

const recoveryKey = 'learnhub:password-recovery';

function recoveryAccount(id?: string | null) {
  try {
    if (id === undefined) return window.sessionStorage.getItem(recoveryKey);
    if (id) window.sessionStorage.setItem(recoveryKey, id);
    else window.sessionStorage.removeItem(recoveryKey);
  } catch {
    // Recovery still works in the current tab if its storage is restricted.
  }
  return null;
}

function clearAccountCache(client: QueryClient, keepProfileOf?: string) {
  const scope = {
    predicate: (query: { queryKey: readonly unknown[] }) =>
      query.queryKey[0] === 'account' &&
      !(
        keepProfileOf &&
        query.queryKey[1] === keepProfileOf &&
        query.queryKey[2] === 'profile'
      ),
  };
  void client.cancelQueries(scope);
  client.removeQueries(scope);
  const mutations = client.getMutationCache();
  for (const mutation of mutations.getAll()) {
    if (mutation.options.mutationKey?.[0] === 'account')
      mutations.remove(mutation);
  }
}

interface AuthProviderProps extends PropsWithChildren {
  service?: AuthService | null;
  recoveryEnabled?: boolean;
}

export function AuthProvider({
  children,
  service,
  recoveryEnabled = __LEARNHUB_AUTH_RECOVERY_ENABLED__,
}: AuthProviderProps) {
  const [api] = useState(() =>
    service === undefined
      ? __LEARNHUB_SUPABASE_CONFIG__
        ? createAuthService()
        : null
      : service,
  );
  const client = useQueryClient();
  const active = useRef<Identity | null>(null);
  const recoveryIdentity = useRef<string | null>(null);
  const role = useRef<Profile['role'] | null>(null);
  const accessVersion = useRef(0);
  const [session, setSession] = useState<{
    user: Identity | null;
    recovery: boolean;
  } | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone?: 'error' } | null>(
    null,
  );
  const currentId = session?.recovery ? undefined : session?.user?.id;

  const acceptSession = useCallback(
    (user: Identity | null, passwordRecovery = false) => {
      const changedAccount = user?.id !== active.current?.id;
      const enteringRecovery =
        passwordRecovery && user && recoveryIdentity.current !== user.id;
      if (changedAccount || enteringRecovery) {
        accessVersion.current += 1;
        clearAccountCache(client);
        role.current = null;
        setNotice(null);
      }
      active.current = user;
      if (!user) {
        recoveryIdentity.current = null;
        recoveryAccount(null);
      } else if (passwordRecovery) {
        recoveryIdentity.current = user.id;
        recoveryAccount(user.id);
      } else if (recoveryIdentity.current !== user.id) {
        recoveryIdentity.current =
          recoveryAccount() === user.id ? user.id : null;
        if (!recoveryIdentity.current) recoveryAccount(null);
      }
      const recovery = Boolean(user && recoveryIdentity.current === user.id);
      setSession({ user, recovery });
    },
    [client],
  );

  useEffect(() => {
    if (!api) return;
    let recheck: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = api.subscribe((event, user) => {
      acceptSession(user, event === 'PASSWORD_RECOVERY');
      if (user && event === 'TOKEN_REFRESHED') {
        clearTimeout(recheck);
        recheck = setTimeout(() => {
          if (active.current?.id === user.id) {
            void client.invalidateQueries({
              queryKey: profileKeys.current(user.id),
            });
          }
        }, 0);
      }
    });
    return () => {
      unsubscribe();
      clearTimeout(recheck);
    };
  }, [api, acceptSession, client]);

  function requireService() {
    if (!api) throw new AppError('CONFIGURATION');
    return api;
  }

  const applyProfile = useCallback(
    (profile: Profile, account: string | undefined) => {
      if (!account || account !== active.current?.id || profile.id !== account)
        throw new AppError('FORBIDDEN');
      if (role.current && profile.role !== role.current) {
        accessVersion.current += 1;
        clearAccountCache(client, account);
      }
      role.current = profile.role;
      return profile;
    },
    [client],
  );

  const profileQuery = useQuery({
    queryKey: currentId
      ? profileKeys.current(currentId)
      : ['auth', 'no-profile'],
    enabled: Boolean(api && currentId && !signingOut),
    retry: false,
    staleTime: 30_000,
    queryFn: async ({ signal }) => {
      if (!api) throw new AppError('CONFIGURATION');
      const profile = await api.getProfile(signal);
      signal.throwIfAborted();
      return applyProfile(profile, currentId);
    },
  });

  const exchange = useCallback(
    async (code: string, flowId?: string) => {
      if (!api) throw new AppError('CONFIGURATION');
      acceptSession(await api.exchange(code, flowId));
    },
    [api, acceptSession],
  );

  async function signOut() {
    accessVersion.current += 1;
    setSigningOut(true);
    clearAccountCache(client);
    try {
      await requireService().signOut();
      acceptSession(null);
      setNotice({ text: 'Đã đăng xuất.' });
    } catch (error) {
      setNotice({ text: toAppError(error).message, tone: 'error' });
      throw error;
    } finally {
      setSigningOut(false);
    }
  }

  let state: AuthState;
  if (!api) state = { status: 'unavailable' };
  else if (!session || signingOut) state = { status: 'loading' };
  else if (session.recovery) state = { status: 'recovering' };
  else if (!session.user) state = { status: 'anonymous' };
  else if (profileQuery.isPending) state = { status: 'loading' };
  else if (profileQuery.isError)
    state = {
      status: 'error',
      message: toAppError(profileQuery.error).message,
    };
  else
    state = { status: 'ready', user: session.user, profile: profileQuery.data };

  return (
    <AuthContext.Provider
      value={{
        state,
        recoveryEnabled,
        exchange,
        signOut,
        signIn: async (input) => {
          const user = await requireService().signIn(input);
          recoveryIdentity.current = null;
          recoveryAccount(null);
          acceptSession(user);
          setNotice({ text: 'Đã đăng nhập.' });
        },
        signUp: async (input) => {
          const user = await requireService().signUp(input);
          if (!user) return false;
          acceptSession(user);
          setNotice({ text: 'Đã tạo tài khoản.' });
          return true;
        },
        sendRecovery: (email) => requireService().sendRecovery(email),
        resetPassword: async (password) => {
          if (!session?.recovery) throw new AppError('FORBIDDEN');
          await requireService().updatePassword(password);
          await signOut();
          setNotice({ text: 'Đã đổi mật khẩu. Hãy đăng nhập lại.' });
        },
        updateProfile: async (name) => {
          const account = currentId;
          if (!account) throw new AppError('UNAUTHENTICATED');
          const version = accessVersion.current;
          const savedProfile = await requireService().updateDisplayName(name);
          if (version !== accessVersion.current)
            throw new AppError('FORBIDDEN');
          const profile = applyProfile(savedProfile, account);
          client.setQueryData(profileKeys.current(account), profile);
          setNotice({ text: 'Đã lưu hồ sơ.' });
          return profile;
        },
        retryProfile: () => {
          void profileQuery.refetch();
        },
      }}
    >
      <ToastProvider duration={5000}>
        {children}
        <Toast
          title={notice?.text ?? ''}
          tone={notice?.tone}
          open={Boolean(notice)}
          onOpenChange={(open) => {
            if (!open) setNotice(null);
          }}
        />
        <ToastViewport />
      </ToastProvider>
    </AuthContext.Provider>
  );
}

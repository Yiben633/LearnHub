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
import { personalProfileKey } from '@/features/profile/private-profile-service';
import { AppError, toAppError } from '@/services/app-error';

import { AuthContext, type AuthState } from './auth-context';
import {
  createAuthService,
  type AuthService,
  type Identity,
} from './services/auth-service';
import { profileKeys, type Profile } from './services/profile-service';
import { rememberSignupEmail } from './signup-email';

function differentAccount(current: Identity | null, confirmed: Identity) {
  return Boolean(current && current.id !== confirmed.id);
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
  const profileRecoveryTarget = useRef<Identity | null>(null);
  const [profileRecoveryReady, setProfileRecoveryReady] = useState(false);
  const role = useRef<Profile['role'] | null>(null);
  const accessVersion = useRef(0);
  const credentialTask = useRef<Promise<unknown> | null>(null);
  const credentialVersion = useRef(0);
  const logoutPending = useRef(false);
  const [session, setSession] = useState<{
    user: Identity | null;
    recovery: boolean;
  } | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [confirmingSignup, setConfirmingSignup] = useState(false);
  const [historyRevision, setHistoryRevision] = useState(0);
  const [notice, setNotice] = useState<{ text: string; tone?: 'error' } | null>(
    null,
  );
  const currentId = session?.recovery ? undefined : session?.user?.id;
  const profileKey = currentId
    ? [...profileKeys.current(currentId), historyRevision]
    : ['auth', 'no-profile'];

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
        rememberSignupEmail(null);
      }
      active.current = user;
      if (!user) {
        recoveryIdentity.current = null;
      } else if (passwordRecovery) {
        recoveryIdentity.current = user.id;
      } else if (recoveryIdentity.current !== user.id) {
        recoveryIdentity.current = null;
      }
      const recovery = Boolean(user && recoveryIdentity.current === user.id);
      setSession({ user, recovery });
    },
    [client],
  );

  useEffect(() => {
    if (!api) return;
    let recheck: ReturnType<typeof setTimeout> | undefined;
    function queueRecheck(accountId: string) {
      clearTimeout(recheck);
      recheck = setTimeout(() => {
        if (!logoutPending.current && active.current?.id === accountId) {
          void client.invalidateQueries(
            { queryKey: profileKeys.current(accountId) },
            { cancelRefetch: false },
          );
        }
      }, 0);
    }
    function checkRestoredPage(event: PageTransitionEvent) {
      if (
        !event.persisted ||
        !active.current ||
        recoveryIdentity.current ||
        logoutPending.current
      )
        return;
      clearTimeout(recheck);
      accessVersion.current += 1;
      clearAccountCache(client);
      setHistoryRevision((revision) => revision + 1);
    }
    const unsubscribe = api.subscribe((event, user) => {
      if (logoutPending.current && user) return;
      // Credential operations publish only after their own verification finishes.
      if (
        credentialTask.current &&
        (event === 'SIGNED_IN' || event === 'PASSWORD_RECOVERY')
      )
        return;
      if (event === 'SIGNED_OUT') credentialVersion.current += 1;
      acceptSession(user, event === 'PASSWORD_RECOVERY');
      if (user && (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED'))
        queueRecheck(user.id);
    });
    window.addEventListener('pageshow', checkRestoredPage);
    return () => {
      unsubscribe();
      clearTimeout(recheck);
      window.removeEventListener('pageshow', checkRestoredPage);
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
    queryKey: profileKey,
    enabled: Boolean(api && currentId && !signingOut && !confirmingSignup),
    retry: false,
    staleTime: 30_000,
    refetchOnWindowFocus: 'always',
    refetchOnReconnect: 'always',
    queryFn: async ({ signal }) => {
      if (!api || !currentId) throw new AppError('CONFIGURATION');
      const version = accessVersion.current;
      try {
        const profile = await api.getProfile(signal, currentId);
        signal.throwIfAborted();
        if (version !== accessVersion.current || logoutPending.current)
          throw new AppError('FORBIDDEN');
        return applyProfile(profile, currentId);
      } catch (error) {
        if (
          !signal.aborted &&
          version === accessVersion.current &&
          active.current?.id === currentId
        ) {
          accessVersion.current += 1;
          clearAccountCache(client, currentId);
        }
        throw error;
      }
    },
  });

  const runCredentials = useCallback(
    async <T,>(operation: (version: number) => Promise<T>) => {
      if (logoutPending.current || credentialTask.current)
        throw new AppError('CONFLICT');
      const task = operation(credentialVersion.current);
      credentialTask.current = task;
      try {
        return await task;
      } finally {
        credentialTask.current = null;
      }
    },
    [],
  );

  const exchange = useCallback(
    (code: string, flowId?: string) =>
      runCredentials(async (version): Promise<'signup' | 'recovery'> => {
        if (!api) throw new AppError('CONFIGURATION');
        if (active.current) throw new AppError('SIGNUP_SESSION_EXISTS');
        const { user, recovery } = await api.exchange(code, flowId);
        if (
          version !== credentialVersion.current ||
          logoutPending.current ||
          differentAccount(active.current, user)
        )
          throw new AppError('CONFLICT');
        if (!recovery) {
          recoveryIdentity.current = null;
          profileRecoveryTarget.current = null;
          setProfileRecoveryReady(false);
          rememberSignupEmail(null);
        }
        acceptSession(user, recovery);
        return recovery ? 'recovery' : 'signup';
      }),
    [api, acceptSession, runCredentials],
  );

  const confirmSignup = useCallback(
    (tokenHash: string, email: string, signal: AbortSignal) =>
      runCredentials(async (version) => {
        if (!api) throw new AppError('CONFIGURATION');
        if (active.current) throw new AppError('SIGNUP_SESSION_EXISTS');
        setConfirmingSignup(true);
        try {
          const user = await api.confirmSignup(tokenHash, email, signal);
          if (
            version !== credentialVersion.current ||
            logoutPending.current ||
            differentAccount(active.current, user)
          )
            throw new AppError('CONFLICT');
          acceptSession(user);
        } finally {
          setConfirmingSignup(false);
        }
      }),
    [api, acceptSession, runCredentials],
  );

  const verifySignupCode = useCallback(
    (email: string, code: string, signal: AbortSignal) =>
      runCredentials(async (version) => {
        if (!api) throw new AppError('CONFIGURATION');
        if (active.current) throw new AppError('SIGNUP_SESSION_EXISTS');
        setConfirmingSignup(true);
        try {
          const user = await api.verifySignupCode(email, code, signal);
          if (
            version !== credentialVersion.current ||
            logoutPending.current ||
            differentAccount(active.current, user)
          )
            throw new AppError('CONFLICT');
          rememberSignupEmail(null);
          acceptSession(user);
        } finally {
          setConfirmingSignup(false);
        }
      }),
    [api, acceptSession, runCredentials],
  );

  async function signOut(scope?: 'local' | 'global') {
    if (logoutPending.current) throw new AppError('CONFLICT');
    logoutPending.current = true;
    credentialVersion.current += 1;
    accessVersion.current += 1;
    setSigningOut(true);
    clearAccountCache(client);
    rememberSignupEmail(null);
    try {
      await credentialTask.current?.catch(() => {});
      if (scope) await requireService().signOut(scope);
      else await requireService().signOut();
      acceptSession(null);
      setNotice({ text: 'Đã đăng xuất.' });
    } catch (error) {
      setNotice({ text: toAppError(error).message, tone: 'error' });
      throw error;
    } finally {
      logoutPending.current = false;
      setSigningOut(false);
    }
  }

  const profileError = profileQuery.error
    ? toAppError(profileQuery.error)
    : null;
  useEffect(() => {
    if (!api || !currentId || profileError?.code !== 'UNAUTHENTICATED') return;
    const timer = setTimeout(() => {
      if (
        active.current?.id !== currentId ||
        logoutPending.current ||
        credentialTask.current
      )
        return;
      logoutPending.current = true;
      acceptSession(null);
      // The SDK owns persisted credentials. Its local sign-out also clears
      // an expired result that arrived from PostgREST rather than an event.
      void api
        .signOut('local')
        .catch(() => {})
        .finally(() => {
          logoutPending.current = false;
        });
    }, 0);
    return () => clearTimeout(timer);
  }, [api, acceptSession, currentId, profileError?.code]);

  let state: AuthState;
  if (!api) state = { status: 'unavailable' };
  else if (!session || signingOut) state = { status: 'initializing' };
  else if (confirmingSignup) state = { status: 'confirmingSignup' };
  else if (session.recovery) state = { status: 'recovering' };
  else if (!session.user) state = { status: 'anonymous' };
  else if (profileQuery.isPending) state = { status: 'loadingProfile' };
  else if (profileQuery.isError) {
    if (profileError?.code === 'UNAUTHENTICATED')
      state = { status: 'anonymous' };
    else if (profileError?.code === 'EMAIL_UNVERIFIED')
      state = { status: 'unverified' };
    else if (profileError?.code === 'ACCOUNT_BLOCKED')
      state = { status: 'blocked' };
    else if (profileError?.code === 'PROFILE_INVALID_ROLE')
      state = { status: 'forbidden' };
    else if (
      profileError?.code === 'ADMIN_REQUEST_PENDING' ||
      profileError?.code === 'ADMIN_REQUEST_REJECTED'
    )
      state = {
        status: 'pendingApproval',
        user: session.user,
        decision:
          profileError.code === 'ADMIN_REQUEST_PENDING'
            ? 'pending'
            : 'rejected',
      };
    else
      state = {
        status: 'error',
        message: (profileError ?? new AppError('UNKNOWN')).message,
      };
  } else
    state = {
      status: 'authenticated',
      user: session.user,
      profile: profileQuery.data,
    };

  async function authorizeProfileRecovery(signal: AbortSignal) {
    if (state.status !== 'authenticated' || !state.user.email)
      throw new AppError('FORBIDDEN');
    const expectedRole = state.profile.role;
    const expected = {
      id: state.user.id,
      email: state.user.email.toLowerCase(),
      ...(expectedRole === 'admin' && { requireMfa: true }),
    };
    const version = accessVersion.current;
    const api = requireService();
    async function confirmOwner() {
      signal.throwIfAborted();
      if (
        version !== accessVersion.current ||
        logoutPending.current ||
        active.current?.id !== expected.id
      )
        throw new AppError('FORBIDDEN');
      const current = await api.getProfile(signal, expected.id);
      signal.throwIfAborted();
      if (
        version !== accessVersion.current ||
        current.id !== expected.id ||
        current.role !== expectedRole
      )
        throw new AppError('FORBIDDEN');
    }
    await confirmOwner();
    return { expected, api };
  }

  return (
    <AuthContext.Provider
      value={{
        state,
        recoveryEnabled,
        profileRecoveryReady,
        exchange,
        confirmSignup,
        verifySignupCode,
        signOut,
        signIn: (input) =>
          runCredentials(async (version) => {
            const user = await requireService().signIn(input);
            if (
              version !== credentialVersion.current ||
              logoutPending.current ||
              (active.current && active.current.id !== user.id)
            )
              throw new AppError('CONFLICT');
            recoveryIdentity.current = null;
            profileRecoveryTarget.current = null;
            setProfileRecoveryReady(false);
            rememberSignupEmail(null);
            acceptSession(user);
          }),
        signUp: (input) => requireService().signUp(input),
        resendSignupEmail: (email) => requireService().resendSignupEmail(email),
        sendRecovery: async (email, preserveProfileTarget = false) => {
          if (active.current) throw new AppError('SIGNUP_SESSION_EXISTS');
          if (
            !preserveProfileTarget ||
            profileRecoveryTarget.current?.email?.toLowerCase() !==
              email.toLowerCase()
          )
            profileRecoveryTarget.current = null;
          if (!profileRecoveryTarget.current) setProfileRecoveryReady(false);
          await requireService().sendRecovery(email);
        },
        verifyRecoveryCode: (email, code, profileRecovery = false) =>
          runCredentials(async (version) => {
            const target = profileRecoveryTarget.current;
            if (
              profileRecovery &&
              (!target || target.email?.toLowerCase() !== email.toLowerCase())
            )
              throw new AppError('FORBIDDEN');
            if (!profileRecovery && active.current)
              throw new AppError('SIGNUP_SESSION_EXISTS');
            const user = await requireService().verifyRecoveryCode(
              email,
              code,
              profileRecovery ? target?.id : undefined,
            );
            if (
              version !== credentialVersion.current ||
              logoutPending.current ||
              (profileRecovery && target?.id !== user.id)
            )
              throw new AppError('CONFLICT');
            profileRecoveryTarget.current = null;
            setProfileRecoveryReady(false);
            acceptSession(user, true);
          }),
        verifyRecovery: (tokenHash) =>
          runCredentials(async (version) => {
            const user = await requireService().verifyRecovery(tokenHash);
            if (version !== credentialVersion.current || logoutPending.current)
              throw new AppError('CONFLICT');
            acceptSession(user, true);
          }),
        sendProfileRecovery: async (signal) => {
          const { api, expected } = await authorizeProfileRecovery(signal);
          await api.sendProfileRecovery(expected);
          profileRecoveryTarget.current = {
            id: expected.id,
            email: expected.email,
          };
          setProfileRecoveryReady(true);
        },
        resetPassword: async (password) => {
          if (!session?.recovery) throw new AppError('FORBIDDEN');
          const expectedId = session.user?.id;
          const version = accessVersion.current;
          const verified = await requireService().currentUser();
          if (
            !verified ||
            verified.id !== expectedId ||
            version !== accessVersion.current ||
            active.current?.id !== expectedId ||
            recoveryIdentity.current !== expectedId
          )
            throw new AppError('FORBIDDEN');
          await requireService().updatePassword(password);
        },
        readPrivateProfile: async (signal) => {
          if (state.status !== 'authenticated')
            throw new AppError('UNAUTHENTICATED');
          const version = accessVersion.current;
          const details = await requireService().readPrivateProfile(signal);
          signal.throwIfAborted();
          if (
            version !== accessVersion.current ||
            details.id !== state.user.id ||
            details.role !== state.profile.role
          )
            throw new AppError('FORBIDDEN');
          return details;
        },
        savePrivateProfile: async (values) => {
          const account = currentId;
          if (!account || state.status !== 'authenticated')
            throw new AppError('UNAUTHENTICATED');
          const expectedRole = state.profile.role;
          if (expectedRole === 'admin') throw new AppError('FORBIDDEN');
          const version = accessVersion.current;
          const savedProfile = await requireService().savePrivateProfile(
            expectedRole,
            values,
          );
          if (
            version !== accessVersion.current ||
            savedProfile.role !== expectedRole
          )
            throw new AppError('FORBIDDEN');
          const profile = applyProfile(savedProfile, account);
          client.setQueryData(profileKey, profile);
          void client.invalidateQueries({
            queryKey: personalProfileKey(account, expectedRole),
          });
          setNotice({ text: 'Đã lưu hồ sơ.' });
          return profile;
        },
        signProfileMedia: async (path) => {
          if (
            state.status !== 'authenticated' ||
            !path.startsWith(`${state.user.id}/`)
          )
            throw new AppError('FORBIDDEN');
          const version = accessVersion.current;
          const url = await requireService().signProfileMedia(path);
          if (version !== accessVersion.current)
            throw new AppError('FORBIDDEN');
          return url;
        },
        saveProfileMedia: async (kind, file) => {
          if (state.status !== 'authenticated')
            throw new AppError('UNAUTHENTICATED');
          const version = accessVersion.current;
          const avatarPath = await requireService().saveProfileMedia(
            state.user.id,
            kind,
            file,
          );
          if (version !== accessVersion.current)
            throw new AppError('FORBIDDEN');
          if (avatarPath !== undefined) {
            client.setQueryData<Profile>(profileKey, (profile) =>
              profile ? { ...profile, avatarPath, avatarUrl: null } : profile,
            );
          }
          await client.invalidateQueries({
            queryKey: personalProfileKey(state.user.id, state.profile.role),
          });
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

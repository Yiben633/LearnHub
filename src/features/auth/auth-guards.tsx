import { Navigate, Outlet, useLocation } from 'react-router';

import { AccountLayout } from './account-layout';
import { isAuthPending, useAuth } from './auth-context';
import {
  AuthPending,
  AuthUnavailable,
  ProfileUnavailable,
} from './auth-feedback';
import type { UserRole } from './services/profile-service';

export function ProtectedRoute() {
  const { state, recoveryEnabled } = useAuth();
  const location = useLocation();
  if (isAuthPending(state))
    return (
      <main>
        <AuthPending />
      </main>
    );
  if (state.status === 'unavailable')
    return (
      <main>
        <AuthUnavailable />
      </main>
    );
  if (state.status === 'error')
    return (
      <main>
        <ProfileUnavailable message={state.message} />
      </main>
    );
  if (state.status === 'recovering')
    return (
      <Navigate
        to={recoveryEnabled ? '/reset-password' : '/auth/callback'}
        replace
      />
    );
  if (state.status === 'blocked')
    return <Navigate to="/account-blocked" replace />;
  if (state.status === 'anonymous' || state.status === 'unverified') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ next: location.pathname + location.search + location.hash }}
      />
    );
  }
  return state.status === 'authenticated' ? (
    <Outlet key={`${state.user.id}:${state.profile.role}`} />
  ) : null;
}

export function RoleGuard({ role }: { role: UserRole }) {
  const { state } = useAuth();
  if (state.status !== 'authenticated') return null;
  return state.profile.role === role ? (
    <AccountLayout />
  ) : (
    <Navigate to="/403" replace />
  );
}

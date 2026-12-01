import { Navigate, Outlet, useLocation } from 'react-router';

import { useAuth } from './auth-context';
import {
  AuthPending,
  AuthUnavailable,
  ProfileUnavailable,
} from './auth-feedback';
import type { UserRole } from './services/profile-service';

export function ProtectedRoute() {
  const { state, recoveryEnabled } = useAuth();
  const location = useLocation();
  if (state.status === 'loading')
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
  if (state.status === 'anonymous') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ next: location.pathname + location.search + location.hash }}
      />
    );
  }
  return state.status === 'ready' ? (
    <Outlet key={`${state.user.id}:${state.profile.role}`} />
  ) : null;
}

export function RoleGuard({ role }: { role: UserRole }) {
  const { state } = useAuth();
  if (state.status !== 'ready') return null;
  return state.profile.role === role ? (
    <Outlet />
  ) : (
    <Navigate to="/403" replace />
  );
}

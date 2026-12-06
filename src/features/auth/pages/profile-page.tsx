import { Navigate, useLocation } from 'react-router';

import { useAuth } from '../auth-context';

export function LegacyProfileRedirect() {
  const { state } = useAuth();
  const { search, hash } = useLocation();
  if (state.status !== 'authenticated') return null;
  return (
    <Navigate
      to={{ pathname: `/${state.profile.role}/profile`, search, hash }}
      replace
    />
  );
}

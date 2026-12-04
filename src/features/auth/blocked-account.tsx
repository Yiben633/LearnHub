import { Link, Navigate } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';

import { isAuthPending, useAuth } from './auth-context';
import {
  AuthPending,
  AuthUnavailable,
  ProfileUnavailable,
} from './auth-feedback';
import { dashboardPath } from './redirects';

export function BlockedAccount({ onSignOut }: { onSignOut?: () => void }) {
  return (
    <PageIntro
      title="Tài khoản bị khóa"
      description="Hãy liên hệ quản trị viên LearnHub để được hỗ trợ truy cập."
    >
      {onSignOut ? (
        <Button variant="outline" onClick={onSignOut}>
          Đăng xuất
        </Button>
      ) : (
        <Button asChild variant="outline">
          <Link to="/login">Về trang đăng nhập</Link>
        </Button>
      )}
    </PageIntro>
  );
}

export function BlockedAccountPage() {
  const { state, signOut } = useAuth();
  if (isAuthPending(state)) return <AuthPending />;
  if (state.status === 'unavailable') return <AuthUnavailable />;
  if (state.status === 'error')
    return <ProfileUnavailable message={state.message} />;
  if (state.status === 'authenticated')
    return <Navigate to={dashboardPath(state.profile.role)} replace />;
  if (state.status !== 'blocked') return <Navigate to="/login" replace />;
  return <BlockedAccount onSignOut={() => void signOut().catch(() => {})} />;
}

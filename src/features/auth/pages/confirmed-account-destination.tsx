import { Link, Navigate } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';

import { isAuthPending, useAuth } from '../auth-context';
import { AuthPending, ProfileUnavailable } from '../auth-feedback';
import { dashboardPath } from '../redirects';

export function ConfirmedAccountDestination() {
  const { state } = useAuth();
  if (isAuthPending(state)) return <AuthPending />;
  if (state.status === 'authenticated')
    return <Navigate to={dashboardPath(state.profile.role)} replace />;
  if (state.status === 'pendingApproval')
    return <Navigate to="/auth/pending-approval" replace />;
  if (state.status === 'blocked')
    return <Navigate to="/account-blocked" replace />;
  if (state.status === 'forbidden') return <Navigate to="/403" replace />;
  if (state.status === 'error')
    return <ProfileUnavailable message={state.message} />;
  return (
    <PageIntro
      title="Chưa thể mở phiên đăng nhập"
      description="LearnHub chưa nhận được phiên đã xác minh. Hãy vào trang đăng nhập hoặc yêu cầu thư mới."
    >
      <Button asChild>
        <Link to="/login">Đến trang đăng nhập</Link>
      </Button>
    </PageIntro>
  );
}

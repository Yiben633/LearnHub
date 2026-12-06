import { useState } from 'react';
import { Navigate } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';

import { isAuthPending, useAuth } from '../auth-context';
import { AuthPending, ProfileUnavailable } from '../auth-feedback';
import { intendedDestination } from '../redirects';

export function PendingApprovalPage() {
  const { state, retryProfile, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  if (isAuthPending(state)) return <AuthPending />;
  if (state.status === 'authenticated')
    return (
      <Navigate to={intendedDestination(null, state.profile.role)} replace />
    );
  if (state.status === 'blocked')
    return <Navigate to="/account-blocked" replace />;
  if (state.status === 'error')
    return <ProfileUnavailable message={state.message} />;
  if (state.status !== 'pendingApproval')
    return <Navigate to="/login" replace />;

  return (
    <PageIntro
      title={
        state.decision === 'pending'
          ? 'Yêu cầu đang chờ duyệt'
          : 'Yêu cầu đã bị từ chối'
      }
      description={
        state.decision === 'pending'
          ? 'Email đã xác nhận. Bạn có thể làm mới trạng thái sau khi quản trị viên xem xét yêu cầu.'
          : 'Bạn chưa được cấp quyền quản trị. Nếu cần đối soát, hãy liên hệ quản trị viên LearnHub đã hướng dẫn bạn đăng ký.'
      }
    >
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={retryProfile}>
          Làm mới trạng thái
        </Button>
        <Button
          disabled={signingOut}
          onClick={() => {
            setSigningOut(true);
            void signOut()
              .catch(() => {})
              .finally(() => setSigningOut(false));
          }}
        >
          Đăng xuất
        </Button>
      </div>
    </PageIntro>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';

import { useAuth } from '../auth-context';
import {
  AuthPending,
  AuthUnavailable,
  ProfileUnavailable,
} from '../auth-feedback';
import { dashboardPath } from '../redirects';

export function AuthCallbackPage() {
  const { state, exchange, recoveryEnabled, signOut } = useAuth();
  const location = useLocation();
  const [params] = useState(() => new URLSearchParams(location.search));
  const code = params.get('code');
  const flowId = params.get('sb_flow_id') ?? undefined;
  const unavailable = state.status === 'unavailable';
  const pending = useRef<Promise<void> | null>(null);
  const [result, setResult] = useState<'pending' | 'confirmed' | 'failed'>(
    code ? 'pending' : 'failed',
  );

  useEffect(() => {
    if (window.location.search || window.location.hash) {
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname,
      );
    }
    if (!code || unavailable) return;
    let active = true;
    pending.current ??= exchange(code, flowId);
    void pending.current.then(
      () => {
        if (active) setResult('confirmed');
      },
      () => {
        if (active) setResult('failed');
      },
    );
    return () => {
      active = false;
    };
  }, [code, flowId, exchange, unavailable]);

  if (unavailable) return <AuthUnavailable />;
  if (result === 'confirmed' && state.status === 'ready')
    return <Navigate to={dashboardPath(state.profile.role)} replace />;
  if (result === 'confirmed' && state.status === 'anonymous')
    return <Navigate to="/login" replace />;
  if (state.status === 'recovering' && recoveryEnabled)
    return <Navigate to="/reset-password" replace />;
  if (state.status === 'recovering' && !recoveryEnabled)
    return (
      <PageIntro
        title="Chưa bật khôi phục mật khẩu"
        description="Liên hệ quản trị viên để được hỗ trợ."
      >
        <Button
          onClick={() => {
            void signOut().catch(() => {});
          }}
        >
          Đăng xuất
        </Button>
      </PageIntro>
    );
  if (result === 'confirmed' && state.status === 'error')
    return <ProfileUnavailable message={state.message} />;
  if (result === 'pending' || result === 'confirmed') return <AuthPending />;
  return (
    <PageIntro
      title="Liên kết chưa hợp lệ"
      description={
        <span role="alert">
          Liên kết đã hết hạn, đã sử dụng hoặc được mở trong trình duyệt khác.
        </span>
      }
    >
      <Button asChild variant="outline">
        <Link to="/login">Đến trang đăng nhập</Link>
      </Button>
    </PageIntro>
  );
}

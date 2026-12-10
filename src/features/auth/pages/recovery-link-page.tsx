import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';

import { isAuthPending, useAuth } from '../auth-context';
import { AuthPending } from '../auth-feedback';
import { formErrorMessage } from './form-error';

function readRecoveryToken(search: string, hash: string) {
  const params = new URLSearchParams(hash.slice(1));
  const token = params.get('token_hash');
  return !search &&
    params.size === 2 &&
    params.get('type') === 'recovery' &&
    token &&
    /^[A-Za-z0-9_-]{20,128}$/.test(token)
    ? token
    : null;
}

export function RecoveryLinkPage() {
  const location = useLocation();
  const { state, verifyRecovery, signOut } = useAuth();
  const [token] = useState(() =>
    readRecoveryToken(location.search, location.hash),
  );
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const attempt = useRef(false);

  useEffect(() => {
    if (window.location.hash || window.location.search)
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname,
      );
  }, []);

  if (state.status === 'recovering')
    return <Navigate to="/reset-password" replace />;
  if (isAuthPending(state)) return <AuthPending />;

  return (
    <PageIntro
      title="Xác nhận đặt lại mật khẩu"
      description={
        token
          ? 'Chỉ tiếp tục nếu bạn đã yêu cầu thay đổi mật khẩu.'
          : 'Liên kết thiếu thông tin, đã hết hạn hoặc đã được sử dụng.'
      }
    >
      {token && state.status === 'anonymous' && (
        <Button
          disabled={busy}
          onClick={() => {
            if (attempt.current) return;
            attempt.current = true;
            setBusy(true);
            setError(undefined);
            void verifyRecovery(token).catch((failure: unknown) => {
              attempt.current = false;
              setError(formErrorMessage(failure));
              setBusy(false);
            });
          }}
        >
          {busy ? 'Đang xác minh…' : 'Tiếp tục đặt lại mật khẩu'}
        </Button>
      )}
      {token && state.status !== 'anonymous' && (
        <>
          <p role="alert" className="text-sm text-danger">
            Hãy đăng xuất tài khoản đang mở trước khi dùng liên kết này.
          </p>
          <Button
            onClick={() =>
              void signOut('local').catch((failure: unknown) =>
                setError(formErrorMessage(failure)),
              )
            }
          >
            Đăng xuất tài khoản đang mở
          </Button>
        </>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button asChild variant="outline">
        <Link to="/forgot-password">Yêu cầu liên kết mới</Link>
      </Button>
    </PageIntro>
  );
}

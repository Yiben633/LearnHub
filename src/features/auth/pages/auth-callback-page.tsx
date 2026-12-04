import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';
import { AppError } from '@/services/app-error';

import { useAuth } from '../auth-context';
import { AuthPending, AuthUnavailable } from '../auth-feedback';
import { AuthFormError } from '../services/auth-service';

const incompatibleParams = [
  'error',
  'error_code',
  'error_description',
  'token_hash',
  'type',
  'access_token',
  'refresh_token',
];

function readCallback(search: string, hash: string) {
  const params = new URLSearchParams(search);
  const fragment = new URLSearchParams(hash.slice(1));
  const [code] = params.getAll('code');
  const [flowId] = params.getAll('sb_flow_id');
  if (
    !code ||
    !/^[A-Za-z0-9_-]{8,128}$/.test(code) ||
    params.getAll('code').length !== 1 ||
    params.getAll('sb_flow_id').length > 1 ||
    fragment.has('code') ||
    fragment.has('sb_flow_id') ||
    (flowId !== undefined && !/^[A-Za-z0-9_-]{8,64}$/.test(flowId)) ||
    incompatibleParams.some((key) => params.has(key) || fragment.has(key))
  ) {
    return null;
  }
  return { code, flowId };
}

const invalidLink =
  'Liên kết thiếu thông tin, đã hết hạn hoặc đã được sử dụng.';

export function AuthCallbackPage() {
  const location = useLocation();
  return (
    <AuthCallbackAttempt
      key={location.key}
      search={location.search}
      hash={location.hash}
    />
  );
}

function AuthCallbackAttempt({
  search,
  hash,
}: {
  search: string;
  hash: string;
}) {
  const { state, exchange, recoveryEnabled, signOut } = useAuth();
  const [callback] = useState(() => readCallback(search, hash));
  const unavailable = state.status === 'unavailable';
  const pending = useRef<Promise<'signup' | 'recovery'> | null>(null);
  const feedback = useRef<HTMLSpanElement>(null);
  const [result, setResult] = useState(() =>
    !callback ? 'failed' : navigator.onLine ? 'pending' : 'offline',
  );
  const [message, setMessage] = useState(invalidLink);

  useEffect(() => {
    if (!feedback.current) return;
    const frame = window.requestAnimationFrame(() => feedback.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [result, unavailable]);

  useEffect(() => {
    if (window.location.search || window.location.hash) {
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname,
      );
    }
    if (!callback || unavailable || result !== 'pending') return;
    let active = true;
    pending.current ??= exchange(callback.code, callback.flowId);
    void pending.current.then(
      (kind) => {
        if (active) setResult(kind);
      },
      (error: unknown) => {
        if (!active) return;
        if (error instanceof AuthFormError) setMessage(error.message);
        else if (error instanceof AppError && error.retryable)
          setMessage(
            'Kết nối bị gián đoạn. Hãy kiểm tra mạng và yêu cầu liên kết mới.',
          );
        setResult('failed');
      },
    );
    return () => {
      active = false;
    };
  }, [callback, exchange, result, unavailable]);

  if (unavailable) return <AuthUnavailable />;
  if (result === 'pending') return <AuthPending />;
  if (result === 'signup')
    return (
      <PageIntro
        title="Đã xác nhận email"
        description={
          <span ref={feedback} tabIndex={-1}>
            Địa chỉ email đã được xác nhận. Chọn tiếp tục để mở trang đăng nhập
            LearnHub.
          </span>
        }
      >
        <Button asChild>
          <Link to="/login">Đến trang đăng nhập</Link>
        </Button>
      </PageIntro>
    );
  if (result === 'recovery' || (!callback && state.status === 'recovering')) {
    if (recoveryEnabled) return <Navigate to="/reset-password" replace />;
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
  }
  if (result === 'offline')
    return (
      <PageIntro
        title="Chưa có kết nối"
        description={
          <span ref={feedback} tabIndex={-1}>
            Kiểm tra kết nối mạng rồi thử xác nhận lại.
          </span>
        }
      >
        <Button
          onClick={() => {
            if (navigator.onLine) setResult('pending');
          }}
        >
          Thử lại
        </Button>
      </PageIntro>
    );
  return (
    <PageIntro
      title="Liên kết chưa hợp lệ"
      description={
        <span ref={feedback} role="alert" tabIndex={-1}>
          {message}
        </span>
      }
    >
      <Button asChild variant="outline">
        <Link to="/auth/check-email">Yêu cầu thư xác nhận</Link>
      </Button>
      {recoveryEnabled && (
        <Button asChild variant="outline">
          <Link to="/forgot-password">Yêu cầu đặt lại mật khẩu</Link>
        </Button>
      )}
      <Button asChild variant="ghost">
        <Link to="/login">Đến trang đăng nhập</Link>
      </Button>
    </PageIntro>
  );
}

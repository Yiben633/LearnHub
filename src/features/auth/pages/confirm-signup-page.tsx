import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation } from 'react-router';
import { z } from 'zod';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { AppError, toAppError } from '@/services/app-error';

import { isAuthPending, useAuth } from '../auth-context';
import { AuthPending, AuthUnavailable } from '../auth-feedback';
import { gmail } from '../schemas';
import { ConfirmedAccountDestination } from './confirmed-account-destination';

const emailForm = z.object({ email: gmail });

function readSignupLink(search: string, hash: string) {
  const params = new URLSearchParams(hash.slice(1));
  const [token] = params.getAll('token_hash');
  if (
    search ||
    params.size !== 2 ||
    params.get('type') !== 'signup' ||
    !token ||
    !/^[A-Za-z0-9_-]{20,128}$/.test(token)
  )
    return null;
  return token;
}

export function ConfirmSignupPage() {
  const location = useLocation();
  return (
    <SignupLinks
      key={location.key}
      search={location.search}
      hash={location.hash}
    />
  );
}

function SignupLinks(initial: { search: string; hash: string }) {
  const [visit, setVisit] = useState({ ...initial, revision: 0 });

  useEffect(() => {
    function onHashChange() {
      const { pathname, search, hash } = window.location;
      if (pathname !== '/auth/confirm' || (!search && !hash)) return;
      window.history.replaceState(window.history.state, '', pathname);
      setVisit((current) => ({ search, hash, revision: current.revision + 1 }));
    }
    // Native fragment navigation can reuse the history key after replaceState.
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <SignupAttempt
      key={visit.revision}
      search={visit.search}
      hash={visit.hash}
    />
  );
}

function SignupAttempt({ search, hash }: { search: string; hash: string }) {
  const { state, confirmSignup } = useAuth();
  const [token, setToken] = useState(() => readSignupLink(search, hash));
  const [complete, setComplete] = useState(false);
  const [failure, setFailure] = useState<AppError | null>(null);
  const attempt = useRef<AbortController | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(emailForm),
    defaultValues: { email: '' },
  });

  useEffect(() => {
    if (window.location.search || window.location.hash)
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname,
      );
    return () => attempt.current?.abort();
  }, []);

  if (state.status === 'unavailable') return <AuthUnavailable />;
  if (state.status === 'confirmingSignup' || (token && isAuthPending(state)))
    return <AuthPending />;
  if (complete) return <ConfirmedAccountDestination />;
  if (failure?.code === 'ACCOUNT_BLOCKED')
    return <Navigate to="/account-blocked" replace />;
  if (!token) {
    return (
      <PageIntro
        title="Không thể dùng liên kết xác nhận"
        description={
          failure?.code === 'SIGNUP_WRONG_EMAIL'
            ? 'Gmail đã nhập khác với địa chỉ nhận thư. Hãy đăng nhập bằng Gmail đã đăng ký hoặc yêu cầu thư mới.'
            : (failure?.message ??
              'Hãy mở liên kết mới nhất trong Gmail hoặc yêu cầu gửi lại thư.')
        }
      >
        <Button asChild variant="outline">
          <Link to="/auth/check-email">Yêu cầu thư xác nhận</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link to="/login">Đến trang đăng nhập</Link>
        </Button>
      </PageIntro>
    );
  }
  if (state.status !== 'anonymous') {
    return (
      <PageIntro
        title="Phiên LearnHub đang hoạt động"
        description="Để giữ an toàn cho tài khoản đang mở, hãy dùng cửa sổ riêng tư để mở lại liên kết trong Gmail hoặc đăng xuất tài khoản hiện tại trước."
      >
        <Button asChild variant="outline">
          <Link to="/login">Về tài khoản hiện tại</Link>
        </Button>
      </PageIntro>
    );
  }

  return (
    <PageIntro
      title="Xác nhận tài khoản LearnHub"
      description="Nhập đúng Gmail nhận thư. Sau khi xác nhận, LearnHub sẽ mở tài khoản tương ứng."
    >
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(event) =>
          void handleSubmit(async ({ email }) => {
            if (attempt.current) return;
            if (!navigator.onLine) {
              setFailure(new AppError('NETWORK'));
              return;
            }
            const operation = new AbortController();
            attempt.current = operation;
            setFailure(null);
            try {
              await confirmSignup(token, email, operation.signal);
              if (!operation.signal.aborted) {
                setToken(null);
                setComplete(true);
              }
            } catch (error) {
              if (!operation.signal.aborted) {
                setFailure(toAppError(error));
                setToken(null);
              }
            } finally {
              attempt.current = null;
            }
          })(event)
        }
      >
        <Field label="Gmail nhận thư" error={errors.email?.message}>
          {(props) => (
            <Input
              {...props}
              {...register('email')}
              type="email"
              autoComplete="email"
              required
            />
          )}
        </Field>
        {failure && (
          <p role="alert" className="text-sm text-danger">
            {failure.message}
          </p>
        )}
        <Button type="submit">Xác nhận và vào LearnHub</Button>
      </form>
    </PageIntro>
  );
}

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordInput } from './password-input';

import { isAuthPending, useAuth } from '../auth-context';
import { AuthPending } from '../auth-feedback';
import { forgotPasswordSchema, resetPasswordSchema } from '../schemas';
import { AuthFormError } from '../services/auth-service';
import { formErrorMessage } from './form-error';

function nextResendAt() {
  return Date.now() + 60_000;
}

export function ForgotPasswordPage() {
  const { state, sendRecovery } = useAuth();
  const location = useLocation();
  const [sent, setSent] = useState(
    location.state?.profileRecoverySent === true,
  );
  const [sentEmail, setSentEmail] = useState(
    typeof location.state?.email === 'string' ? location.state.email : '',
  );
  const [resendAt, setResendAt] = useState(
    typeof location.state?.sentAt === 'number'
      ? location.state.sentAt + 60_000
      : 0,
  );
  const [now, setNow] = useState(Date.now);
  const [resendError, setResendError] = useState<string>();
  const resendPending = useRef(false);
  const [resendBusy, setResendBusy] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });
  useEffect(() => {
    if (!resendAt || now >= resendAt) return;
    const timer = window.setTimeout(() => setNow(Date.now()), 1000);
    return () => window.clearTimeout(timer);
  }, [now, resendAt]);
  if (state.status === 'recovering')
    return <Navigate to="/reset-password" replace />;
  if (location.state?.finishProfilePasswordChange === true) {
    if (state.status === 'anonymous')
      return (
        <Navigate
          to="/login"
          replace
          state={{
            passwordReset: true,
            sessionsRevocationUnconfirmed:
              location.state.sessionsRevoked !== true,
          }}
        />
      );
    return <RecoverySignOut passwordChanged ready={!isAuthPending(state)} />;
  }
  if (
    location.state?.signOutForRecovery === true &&
    state.status !== 'anonymous'
  )
    return <RecoverySignOut ready={!isAuthPending(state)} />;
  if (sent)
    return (
      <PageIntro
        title="Kiểm tra email"
        description={
          <span role="status">
            Nếu email đủ điều kiện, bạn sẽ nhận được liên kết đặt lại mật khẩu.
            Hãy mở thư mới nhất để xác nhận. Nếu liên kết mở ở tab khác, vui
            lòng tiếp tục ở tab xác nhận.
          </span>
        }
      >
        <Button
          variant="outline"
          disabled={!sentEmail || now < resendAt || resendBusy}
          onClick={() => {
            if (resendPending.current || now < resendAt) return;
            resendPending.current = true;
            setResendBusy(true);
            setResendError(undefined);
            void sendRecovery(sentEmail)
              .then(() => {
                setResendAt(nextResendAt());
                setNow(Date.now());
              })
              .catch((error: unknown) =>
                setResendError(formErrorMessage(error)),
              )
              .finally(() => {
                resendPending.current = false;
                setResendBusy(false);
              });
          }}
        >
          {now < resendAt
            ? `Gửi lại sau ${Math.ceil((resendAt - now) / 1000)} giây`
            : 'Gửi lại liên kết'}
        </Button>
        {resendError && (
          <p role="alert" className="text-sm text-danger">
            {resendError}
          </p>
        )}
        <Button asChild variant="outline">
          <Link to="/login">Về trang đăng nhập</Link>
        </Button>
      </PageIntro>
    );
  return (
    <PageIntro
      title="Quên mật khẩu"
      description="Nhập email để yêu cầu liên kết đặt lại mật khẩu."
    >
      <form
        className="grid w-full max-w-md gap-4"
        noValidate
        onSubmit={handleSubmit(async ({ email }) => {
          try {
            await sendRecovery(email);
            setSentEmail(email);
            setResendAt(nextResendAt());
            setSent(true);
          } catch (error) {
            setError('root', { message: formErrorMessage(error) });
          }
        })}
        aria-busy={isSubmitting}
      >
        <Field label="Email" error={errors.email?.message}>
          {(props) => (
            <Input
              {...props}
              {...register('email')}
              autoComplete="email"
              type="email"
              required
            />
          )}
        </Field>
        {state.status === 'unavailable' && (
          <p role="alert" className="text-sm text-danger">
            Chưa cấu hình kết nối Supabase.
          </p>
        )}
        {errors.root?.message && (
          <p role="alert" className="text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <Button
          type="submit"
          disabled={state.status === 'unavailable' || isSubmitting}
        >
          {isSubmitting ? 'Đang gửi…' : 'Gửi liên kết đặt lại'}
        </Button>
      </form>
    </PageIntro>
  );
}

function RecoverySignOut({
  ready,
  passwordChanged = false,
}: {
  ready: boolean;
  passwordChanged?: boolean;
}) {
  const { signOut } = useAuth();
  const task = useRef<Promise<void>>(null);
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!ready) return;
    let active = true;
    task.current ??= signOut('local');
    void task.current.catch((failure: unknown) => {
      if (active) setError(formErrorMessage(failure));
    });
    return () => {
      active = false;
    };
  }, [ready, signOut, attempt]);

  if (!error) return <AuthPending />;
  return (
    <PageIntro
      title={
        passwordChanged
          ? 'Đã đổi mật khẩu. Chưa thể đóng phiên hiện tại'
          : 'Chưa thể đăng xuất'
      }
      description={<span role="alert">{error}</span>}
    >
      <Button
        onClick={() => {
          task.current = null;
          setError(undefined);
          setAttempt((current) => current + 1);
        }}
      >
        Thử đăng xuất lại
      </Button>
      {!passwordChanged && (
        <Button variant="outline" asChild>
          <Link to="/profile">Về hồ sơ</Link>
        </Button>
      )}
    </PageIntro>
  );
}

export function ResetPasswordPage() {
  const { state, resetPassword, signOut } = useAuth();
  const navigate = useNavigate();
  const [changed, setChanged] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [exitError, setExitError] = useState<string>();
  const submitting = useRef(false);
  const exiting = useRef(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });
  async function closeRecovery() {
    if (exiting.current) return;
    exiting.current = true;
    setExitError(undefined);
    try {
      await signOut('global');
      setCompleted(true);
    } catch (error) {
      setExitError(formErrorMessage(error));
    } finally {
      exiting.current = false;
    }
  }

  if (completed)
    return <Navigate to="/login" replace state={{ passwordReset: true }} />;
  if (changed)
    return (
      <PageIntro
        title="Đã đổi mật khẩu"
        description="LearnHub cần kết thúc các phiên đăng nhập trước khi bạn đăng nhập lại."
      >
        {exitError ? (
          <>
            <p role="alert" className="text-sm text-danger">
              {exitError}
            </p>
            <Button onClick={() => void closeRecovery()}>
              Thử kết thúc phiên lại
            </Button>
          </>
        ) : (
          <p role="status">Đang kết thúc phiên…</p>
        )}
      </PageIntro>
    );
  if (isAuthPending(state) && !isSubmitting) return <AuthPending />;
  if (state.status !== 'recovering' && !isSubmitting)
    return (
      <PageIntro
        title="Cần liên kết đặt lại mật khẩu"
        description="Hãy yêu cầu liên kết mới và mở ở tab đã yêu cầu."
      >
        <Button asChild variant="outline">
          <Link to="/forgot-password">Yêu cầu liên kết</Link>
        </Button>
      </PageIntro>
    );
  return (
    <PageIntro
      title="Đặt lại mật khẩu"
      description="Chọn mật khẩu mới rồi đăng nhập lại."
    >
      <form
        className="grid w-full max-w-md gap-4"
        noValidate
        onSubmit={(event) => {
          if (submitting.current) {
            event.preventDefault();
            return;
          }
          submitting.current = true;
          void handleSubmit(async ({ password }) => {
            try {
              await resetPassword(password);
              reset();
              setChanged(true);
              await closeRecovery();
            } catch (error) {
              if (error instanceof AuthFormError && error.field === 'password')
                setError(
                  'password',
                  { message: error.message },
                  { shouldFocus: true },
                );
              else setError('root', { message: formErrorMessage(error) });
            }
          })(event).finally(() => {
            submitting.current = false;
          });
        }}
        aria-busy={isSubmitting}
      >
        <Field
          label="Mật khẩu mới"
          hint="Ít nhất 8 ký tự."
          error={errors.password?.message}
        >
          {(props) => (
            <PasswordInput
              {...props}
              {...register('password')}
              autoComplete="new-password"
              visibilityLabel="Hiện hoặc ẩn mật khẩu mới"
              required
            />
          )}
        </Field>
        <Field
          label="Xác nhận mật khẩu mới"
          error={errors.confirmPassword?.message}
        >
          {(props) => (
            <PasswordInput
              {...props}
              {...register('confirmPassword')}
              autoComplete="new-password"
              visibilityLabel="Hiện hoặc ẩn mật khẩu xác nhận"
              required
            />
          )}
        </Field>
        {errors.root?.message && (
          <p role="alert" className="text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Đang cập nhật…' : 'Đổi mật khẩu'}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={() => {
            void signOut('global')
              .then(() => navigate('/login', { replace: true }))
              .catch((error: unknown) =>
                setError('root', { message: formErrorMessage(error) }),
              );
          }}
        >
          Hủy đặt lại mật khẩu
        </Button>
      </form>
    </PageIntro>
  );
}

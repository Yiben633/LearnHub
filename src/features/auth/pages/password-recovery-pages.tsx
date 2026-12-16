import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, ShieldCheck } from 'lucide-react';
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
import { isValidRecoveryOtp, RECOVERY_OTP_LENGTH } from '../recovery-otp';
import { AuthFormError } from '../services/auth-service';
import { formErrorMessage } from './form-error';

function nextResendAt() {
  return Date.now() + 60_000;
}

function maskedEmail(email: string) {
  const [name, domain] = email.split('@');
  return name && domain
    ? `${name.slice(0, 2)}${'•'.repeat(Math.max(2, name.length - 2))}@${domain}`
    : 'email đã nhập';
}

export function ForgotPasswordPage() {
  const {
    state,
    sendRecovery,
    verifyRecoveryCode,
    signOut,
    profileRecoveryReady,
  } = useAuth();
  const location = useLocation();
  const [sent, setSent] = useState(
    profileRecoveryReady && location.state?.profileRecoverySent === true,
  );
  const [profileRecovery, setProfileRecovery] = useState(
    profileRecoveryReady && location.state?.profileRecoverySent === true,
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
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string>();
  const [verifying, setVerifying] = useState(false);
  const [exitBusy, setExitBusy] = useState(false);
  const [exitError, setExitError] = useState<string>();
  const verifyPending = useRef(false);
  const codeField = useRef<HTMLInputElement>(null);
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
  if (isAuthPending(state)) return <AuthPending />;
  if (state.status !== 'anonymous' && state.status !== 'unavailable')
    return (
      <PageIntro
        title="Đăng xuất trước khi khôi phục"
        description="Kết thúc phiên hiện tại trước khi yêu cầu mã cho tài khoản cần khôi phục."
      >
        <Button
          disabled={exitBusy}
          onClick={() => {
            setExitBusy(true);
            setExitError(undefined);
            void signOut('local')
              .catch((error: unknown) => setExitError(formErrorMessage(error)))
              .finally(() => setExitBusy(false));
          }}
        >
          {exitBusy ? 'Đang đăng xuất…' : 'Đăng xuất và tiếp tục'}
        </Button>
        {exitError && <p role="alert">{exitError}</p>}
      </PageIntro>
    );
  if (sent)
    return (
      <PageIntro
        title="Xác minh email"
        description={
          <span role="status">
            Nếu địa chỉ email có thể khôi phục tài khoản, hệ thống sẽ gửi mã xác
            nhận. Kiểm tra hộp thư và thư rác, rồi nhập mã tại đây.
          </span>
        }
      >
        <p className="text-sm text-muted-foreground">
          Mã gửi đến <strong>{maskedEmail(sentEmail)}</strong>
        </p>
        <p className="text-xs font-semibold text-primary">
          1 Email → 2 Xác minh → 3 Mật khẩu
        </p>
        <form
          className="grid w-full max-w-md gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (verifyPending.current) return;
            if (!isValidRecoveryOtp(code)) {
              setCodeError('Vui lòng nhập đủ 8 chữ số.');
              codeField.current?.focus();
              return;
            }
            verifyPending.current = true;
            setVerifying(true);
            setCodeError(undefined);
            void verifyRecoveryCode(sentEmail, code, profileRecovery)
              .catch((error: unknown) => {
                setCodeError(formErrorMessage(error));
                codeField.current?.focus();
              })
              .finally(() => {
                verifyPending.current = false;
                setVerifying(false);
              });
          }}
          aria-busy={verifying}
        >
          <Field
            label="Mã xác nhận"
            hint="Nhập mã xác nhận gồm 8 chữ số trong email."
            error={codeError}
          >
            {(props) => (
              <Input
                {...props}
                ref={codeField}
                value={code}
                onChange={(event) => {
                  const next = event.target.value;
                  if (
                    /^[0-9]*$/.test(next) &&
                    next.length <= RECOVERY_OTP_LENGTH
                  ) {
                    setCode(next);
                    setCodeError(undefined);
                  }
                }}
                onPaste={(event) => {
                  const pasted = event.clipboardData
                    .getData('text')
                    .replace(/\s/g, '');
                  event.preventDefault();
                  if (isValidRecoveryOtp(pasted)) {
                    setCode(pasted);
                    setCodeError(undefined);
                  } else {
                    setCode('');
                    setCodeError('Dán đúng 8 chữ số của mã xác nhận.');
                  }
                }}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{8}"
                className="h-12 text-center font-mono text-xl tracking-[0.3em]"
                required
              />
            )}
          </Field>
          <Button
            type="submit"
            disabled={verifying || !isValidRecoveryOtp(code)}
          >
            <ShieldCheck className="size-4" aria-hidden="true" />
            {verifying ? 'Đang xác minh…' : 'Xác minh mã'}
          </Button>
        </form>
        <Button
          variant="outline"
          disabled={!sentEmail || now < resendAt || resendBusy || verifying}
          onClick={() => {
            if (resendPending.current || now < resendAt) return;
            resendPending.current = true;
            setResendBusy(true);
            setResendError(undefined);
            void sendRecovery(sentEmail, profileRecovery)
              .then(() => {
                setCode('');
                setCodeError(undefined);
                const next = nextResendAt();
                setResendAt(next);
                setNow(next - 60_000);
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
            : 'Gửi lại mã'}
        </Button>
        {resendError && (
          <p role="alert" className="text-sm text-danger">
            {resendError}
          </p>
        )}
        <Button
          variant="ghost"
          disabled={verifying || resendBusy}
          onClick={() => {
            setSent(false);
            setProfileRecovery(false);
            setCode('');
            setCodeError(undefined);
          }}
        >
          Đổi email
        </Button>
        <Button asChild variant="outline">
          <Link to="/login">Về trang đăng nhập</Link>
        </Button>
      </PageIntro>
    );
  return (
    <PageIntro
      title="Quên mật khẩu"
      description="Nhập email để nhận mã xác nhận đặt lại mật khẩu."
    >
      <form
        className="grid w-full max-w-md gap-4"
        noValidate
        onSubmit={handleSubmit(async ({ email }) => {
          try {
            await sendRecovery(email);
            setSentEmail(email.trim());
            const next = nextResendAt();
            setResendAt(next);
            setNow(next - 60_000);
            setSent(true);
          } catch (error) {
            setError('root', { message: formErrorMessage(error) });
          }
        })}
        aria-busy={isSubmitting}
      >
        <Mail className="size-5 text-primary" aria-hidden="true" />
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
          {isSubmitting ? 'Đang gửi…' : 'Gửi mã xác nhận'}
        </Button>
        <Button asChild variant="ghost">
          <Link to="/login">Về trang đăng nhập</Link>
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
        title="Cần xác minh mã đặt lại mật khẩu"
        description="Hãy yêu cầu mã mới và xác minh trong cùng tab."
      >
        <Button asChild variant="outline">
          <Link to="/forgot-password">Yêu cầu mã mới</Link>
        </Button>
      </PageIntro>
    );
  return (
    <PageIntro
      title="Đặt lại mật khẩu"
      description="Nhập mật khẩu mới rồi đăng nhập lại."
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
          {isSubmitting ? 'Đang cập nhật…' : 'Cập nhật mật khẩu'}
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

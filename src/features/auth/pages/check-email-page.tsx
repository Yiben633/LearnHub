import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

import { useAuth } from '../auth-context';
import { gmail } from '../schemas';
import { isValidSignupOtp, SIGNUP_OTP_LENGTH } from '../signup-otp';
import {
  emailCooldownMs,
  readSignupEmail,
  rememberSignupEmail,
} from '../signup-email';
import { ConfirmationInbox } from './confirmation-inbox';
import { ConfirmedAccountDestination } from './confirmed-account-destination';
import { formErrorMessage } from './form-error';

export function CheckEmailPage() {
  const { state, resendSignupEmail, verifySignupCode, recoveryEnabled } =
    useAuth();
  const location = useLocation();
  const status = useRef<HTMLSpanElement>(null);
  const inFlight = useRef(false);
  const [request, setRequest] = useState(readSignupEmail);
  const [now, setNow] = useState(Date.now);
  const [pending, setPending] = useState(false);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string>();
  const [verifying, setVerifying] = useState(false);
  const verification = useRef<AbortController | null>(null);
  const codeField = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{
    error: boolean;
    message: string;
  }>();
  const remaining = request
    ? Math.max(
        0,
        Math.ceil((request.requestedAt + emailCooldownMs - now) / 1000),
      )
    : 0;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => status.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, []);
  useEffect(() => () => verification.current?.abort(), []);
  useEffect(() => {
    if (!remaining) return;
    const timer = window.setTimeout(() => setNow(Date.now()), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining, now]);

  async function resend(email: string) {
    if (state.status === 'unavailable' || remaining || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setFeedback(undefined);
    setRequest(rememberSignupEmail(email));
    setNow(Date.now());
    try {
      await resendSignupEmail(email);
      setCode('');
      setCodeError(undefined);
      setFeedback({
        error: false,
        message:
          'Nếu địa chỉ đủ điều kiện, bạn sẽ nhận được mã mới. Dùng thư mới nhất.',
      });
    } catch (error) {
      setFeedback({ error: true, message: formErrorMessage(error) });
    } finally {
      setPending(false);
      inFlight.current = false;
    }
  }

  function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!request || verification.current || pending) return;
    if (!isValidSignupOtp(code)) {
      setCodeError('Vui lòng nhập đủ 8 chữ số.');
      codeField.current?.focus();
      return;
    }
    const attempt = new AbortController();
    verification.current = attempt;
    setVerifying(true);
    setCodeError(undefined);
    void verifySignupCode(request.email, code, attempt.signal)
      .catch((error: unknown) => {
        if (attempt.signal.aborted) return;
        setCodeError(formErrorMessage(error));
        codeField.current?.focus();
      })
      .finally(() => {
        verification.current = null;
        if (!attempt.signal.aborted) setVerifying(false);
      });
  }

  if (
    request &&
    state.status === 'authenticated' &&
    state.user.email?.toLowerCase() === request.email.toLowerCase()
  )
    return <ConfirmedAccountDestination />;
  if (
    request &&
    state.status === 'pendingApproval' &&
    state.user.email?.toLowerCase() === request.email.toLowerCase()
  )
    return <Navigate to="/auth/pending-approval" replace />;

  return (
    <PageIntro
      title="Nhập mã đăng ký"
      description={
        <span ref={status} role="status" tabIndex={-1}>
          {request ? (
            <>
              Nếu địa chỉ đủ điều kiện, mã đăng ký sẽ đến{' '}
              <bdi className="font-medium">{request.email}</bdi>. Nhập mã trong
              thư mới nhất để hoàn tất đăng ký.
            </>
          ) : (
            'Nhập Gmail đã đăng ký để yêu cầu mã mới.'
          )}
        </span>
      }
    >
      <div className="grid gap-4">
        <p className="text-sm text-muted-foreground">
          Kiểm tra hộp thư đến, Thư rác và Quảng cáo. Nếu đã có tài khoản, bạn
          có thể đăng nhập.
        </p>
        <ConfirmationInbox />
        {request && (
          <form
            className="grid gap-4"
            noValidate
            onSubmit={verifyCode}
            aria-busy={verifying}
          >
            <Field
              label="Mã đăng ký"
              hint="Nhập mã gồm 8 chữ số trong email."
              error={codeError}
            >
              {(props) => (
                <Input
                  {...props}
                  ref={codeField}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{8}"
                  value={code}
                  onChange={(event) => {
                    const next = event.target.value;
                    if (
                      /^[0-9]*$/.test(next) &&
                      next.length <= SIGNUP_OTP_LENGTH
                    ) {
                      setCode(next);
                      setCodeError(undefined);
                    }
                  }}
                  onPaste={(event) => {
                    event.preventDefault();
                    const pasted = event.clipboardData
                      .getData('text')
                      .replace(/\s/g, '');
                    if (isValidSignupOtp(pasted)) {
                      setCode(pasted);
                      setCodeError(undefined);
                    } else {
                      setCode('');
                      setCodeError('Dán đúng 8 chữ số của mã đăng ký.');
                    }
                  }}
                  required
                />
              )}
            </Field>
            <Button
              type="submit"
              disabled={verifying || pending || !isValidSignupOtp(code)}
            >
              {verifying ? 'Đang xác minh…' : 'Xác minh mã và vào LearnHub'}
            </Button>
          </form>
        )}
        {request ? (
          <Button
            variant="outline"
            className="justify-self-start"
            disabled={
              state.status === 'unavailable' ||
              pending ||
              verifying ||
              remaining > 0
            }
            onClick={() => void resend(request.email)}
          >
            {pending
              ? 'Đang gửi…'
              : remaining > 0
                ? `Gửi lại sau ${remaining} giây`
                : 'Gửi lại mã'}
          </Button>
        ) : (
          <form
            className="grid gap-3"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              const input = new FormData(event.currentTarget).get('email');
              const parsed = gmail.safeParse(input);
              if (!parsed.success) {
                setFeedback({
                  error: true,
                  message: 'Nhập địa chỉ @gmail.com đã đăng ký.',
                });
                return;
              }
              void resend(parsed.data);
            }}
          >
            <Field label="Gmail đã đăng ký">
              {(props) => (
                <Input
                  {...props}
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                />
              )}
            </Field>
            <Button
              type="submit"
              variant="outline"
              className="justify-self-start"
              disabled={state.status === 'unavailable'}
            >
              Gửi lại mã
            </Button>
          </form>
        )}
        {feedback && (
          <p
            role={feedback.error ? 'alert' : 'status'}
            className={
              feedback.error
                ? 'text-sm text-danger'
                : 'text-sm text-muted-foreground'
            }
          >
            {feedback.message}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/register" onClick={() => rememberSignupEmail(null)}>
              Dùng Gmail khác hoặc bắt đầu lại
            </Link>
          </Button>
          <Button asChild>
            <Link to="/login" state={location.state}>
              Đến trang đăng nhập
            </Link>
          </Button>
          {recoveryEnabled && (
            <Button asChild variant="ghost">
              <Link to="/forgot-password">Quên mật khẩu?</Link>
            </Button>
          )}
        </div>
      </div>
    </PageIntro>
  );
}

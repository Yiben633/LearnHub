import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';

import { useAuth } from '../auth-context';
import {
  emailCooldownMs,
  maskSignupEmail,
  readSignupEmail,
  rememberSignupEmail,
} from '../signup-email';
import { ConfirmationInbox } from './confirmation-inbox';
import { formErrorMessage } from './form-error';

export function CheckEmailPage() {
  const { state, resendSignupEmail, recoveryEnabled } = useAuth();
  const location = useLocation();
  const status = useRef<HTMLSpanElement>(null);
  const inFlight = useRef(false);
  const [request, setRequest] = useState(readSignupEmail);
  const [now, setNow] = useState(Date.now);
  const [pending, setPending] = useState(false);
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
  useEffect(() => {
    if (!remaining) return;
    const timer = window.setTimeout(() => setNow(Date.now()), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining, now]);

  async function resend() {
    if (!request || remaining || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setFeedback(undefined);
    setRequest(rememberSignupEmail(request.email));
    setNow(Date.now());
    try {
      await resendSignupEmail(request.email);
      setFeedback({
        error: false,
        message: 'Nếu địa chỉ đủ điều kiện, bạn sẽ nhận được liên kết mới.',
      });
    } catch (error) {
      setFeedback({ error: true, message: formErrorMessage(error) });
    } finally {
      setPending(false);
      inFlight.current = false;
    }
  }

  return (
    <PageIntro
      title="Kiểm tra email"
      description={
        <span ref={status} role="status" tabIndex={-1}>
          {request ? (
            <>
              Nếu có thư xác nhận, thư sẽ đến{' '}
              <bdi className="font-medium">
                {maskSignupEmail(request.email)}
              </bdi>
              . Sao chép liên kết trong thư và mở ở tab LearnHub đã đăng ký.
            </>
          ) : (
            'Hãy quay lại trang đăng ký nếu bạn cần yêu cầu liên kết xác nhận.'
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
        {request ? (
          <Button
            variant="outline"
            className="justify-self-start"
            disabled={
              state.status === 'unavailable' || pending || remaining > 0
            }
            onClick={() => void resend()}
          >
            {pending
              ? 'Đang gửi…'
              : remaining > 0
                ? `Gửi lại sau ${remaining} giây`
                : 'Gửi lại thư xác nhận'}
          </Button>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/register/student">Đăng ký học viên</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/register/instructor">Đăng ký giảng viên</Link>
            </Button>
          </div>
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

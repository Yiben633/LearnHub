import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/features/auth/auth-context';
import { formErrorMessage } from '@/features/auth/pages/form-error';
import { PasswordInput } from '@/features/auth/pages/password-input';
import { resetPasswordSchema } from '@/features/auth/schemas';
import { maskSignupEmail } from '@/features/auth/signup-email';
import { AppError } from '@/services/app-error';

const resendDelay = 60_000;

export function ProfilePasswordCodeDialog({
  email,
  length,
}: {
  email: string;
  length: number;
}) {
  const [open, setOpen] = useState(false);
  const busy = useRef(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!busy.current) setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="justify-self-start">
          Đổi mật khẩu
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogTitle>Đổi mật khẩu qua email đã xác minh</DialogTitle>
        <DialogDescription>
          Dùng mã khôi phục gửi đến {maskSignupEmail(email)}. Sau khi đổi mật
          khẩu, bạn sẽ đăng xuất khỏi các phiên hiện có.
        </DialogDescription>
        {open && <PasswordCodeForm length={length} busy={busy} />}
      </DialogContent>
    </Dialog>
  );
}

function PasswordCodeForm({
  length,
  busy,
}: {
  length: number;
  busy: { current: boolean };
}) {
  const navigate = useNavigate();
  const { sendProfileRecovery, changePasswordWithRecoveryCode } = useAuth();
  const request = useRef<AbortController>(null);
  const [pending, setPending] = useState(false);
  const [requested, setRequested] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const {
    register,
    handleSubmit,
    reset,
    resetField,
    setError,
    clearErrors,
    setFocus,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(
      resetPasswordSchema.safeExtend({
        code: z
          .string()
          .regex(
            new RegExp(`^[0-9]{${length}}$`),
            `Nhập đúng ${length} chữ số.`,
          ),
      }),
    ),
    defaultValues: { code: '', password: '', confirmPassword: '' },
  });

  useEffect(
    () => () => {
      request.current?.abort();
      busy.current = false;
    },
    [busy],
  );

  useEffect(() => {
    if (requested) setFocus('code');
  }, [requested, setFocus]);

  useEffect(() => {
    if (!resendAt) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [resendAt]);

  async function run(operation: (signal: AbortSignal) => Promise<void>) {
    if (busy.current) return;
    const controller = new AbortController();
    request.current = controller;
    busy.current = true;
    setPending(true);
    clearErrors('root');
    try {
      await operation(controller.signal);
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error instanceof AppError && error.code === 'RATE_LIMIT')
        startCooldown();
      if (
        error instanceof AppError &&
        ['RECOVERY_CODE_INVALID', 'RECOVERY_PASSWORD_REJECTED'].includes(
          error.code,
        )
      ) {
        resetField('code');
        setFocus('code');
      }
      setError('root', { message: formErrorMessage(error) });
    } finally {
      if (!controller.signal.aborted) {
        busy.current = false;
        setPending(false);
      }
    }
  }

  function startCooldown() {
    setSeconds(resendDelay / 1000);
    setResendAt(Date.now() + resendDelay);
  }

  return (
    <form
      className="grid min-w-0 gap-4"
      noValidate
      aria-busy={pending}
      onSubmit={(event) => {
        if (!requested) {
          event.preventDefault();
          return;
        }
        void handleSubmit(({ code, password }) =>
          run(async (signal) => {
            const { sessionsRevoked } = await changePasswordWithRecoveryCode(
              code,
              password,
              signal,
            );
            if (signal.aborted) return;
            reset();
            void navigate('/forgot-password', {
              replace: true,
              state: { finishProfilePasswordChange: true, sessionsRevoked },
            });
          }),
        )(event);
      }}
    >
      <Button
        type="button"
        variant="outline"
        disabled={pending || seconds > 0}
        onClick={() =>
          void run(async (signal) => {
            await sendProfileRecovery(signal);
            if (signal.aborted) return;
            setRequested(true);
            resetField('code');
            startCooldown();
          })
        }
      >
        {requested ? 'Gửi lại mã' : 'Gửi mã xác nhận'}
        {seconds > 0 && ` (${seconds} giây)`}
      </Button>
      {requested && (
        <>
          <p role="status" className="text-sm text-muted-foreground">
            Đã yêu cầu gửi mã. Hãy kiểm tra hộp thư đến hoặc thư rác.
          </p>
          <Field label="Mã xác nhận" error={errors.code?.message}>
            {(props) => (
              <Input
                {...props}
                {...register('code')}
                required
                inputMode="numeric"
                autoComplete="one-time-code"
              />
            )}
          </Field>
          <Field label="Mật khẩu mới" error={errors.password?.message}>
            {(props) => (
              <PasswordInput
                {...props}
                {...register('password')}
                required
                autoComplete="new-password"
                visibilityLabel="Hiện hoặc ẩn mật khẩu mới"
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
                required
                autoComplete="new-password"
                visibilityLabel="Hiện hoặc ẩn mật khẩu xác nhận"
              />
            )}
          </Field>
          <Button type="submit" disabled={pending}>
            {pending ? 'Đang xử lý…' : 'Xác nhận đổi mật khẩu'}
          </Button>
        </>
      )}
      {errors.root?.message && (
        <p role="alert" className="text-sm text-danger">
          {errors.root.message}
        </p>
      )}
    </form>
  );
}

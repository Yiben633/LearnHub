import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

import { useAuth } from '../auth-context';
import { AuthPending } from '../auth-feedback';
import { forgotPasswordSchema, resetPasswordSchema } from '../schemas';
import { AuthFormError } from '../services/auth-service';
import { formErrorMessage } from './form-error';

export function ForgotPasswordPage() {
  const { state, sendRecovery } = useAuth();
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });
  if (state.status === 'recovering')
    return <Navigate to="/reset-password" replace />;
  if (sent)
    return (
      <PageIntro
        title="Kiểm tra email"
        description={
          <span role="status">
            Nếu email đủ điều kiện, bạn sẽ nhận được liên kết đặt lại mật khẩu.
            Hãy mở liên kết trong cùng trình duyệt.
          </span>
        }
      >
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

export function ResetPasswordPage() {
  const { state, resetPassword } = useAuth();
  const [completed, setCompleted] = useState(false);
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
  if (completed) return <Navigate to="/login" replace />;
  if (state.status === 'loading' && !isSubmitting) return <AuthPending />;
  if (state.status !== 'recovering' && !isSubmitting)
    return (
      <PageIntro
        title="Cần liên kết đặt lại mật khẩu"
        description="Hãy yêu cầu liên kết mới và mở trong cùng trình duyệt."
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
        onSubmit={handleSubmit(async ({ password }) => {
          try {
            await resetPassword(password);
            reset();
            setCompleted(true);
          } catch (error) {
            if (error instanceof AuthFormError && error.field === 'password')
              setError(
                'password',
                { message: error.message },
                { shouldFocus: true },
              );
            else setError('root', { message: formErrorMessage(error) });
          }
        })}
        aria-busy={isSubmitting}
      >
        <Field
          label="Mật khẩu mới"
          hint="Ít nhất 8 ký tự."
          error={errors.password?.message}
        >
          {(props) => (
            <Input
              {...props}
              {...register('password')}
              autoComplete="new-password"
              type="password"
              required
            />
          )}
        </Field>
        <Field
          label="Xác nhận mật khẩu mới"
          error={errors.confirmPassword?.message}
        >
          {(props) => (
            <Input
              {...props}
              {...register('confirmPassword')}
              autoComplete="new-password"
              type="password"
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
      </form>
    </PageIntro>
  );
}

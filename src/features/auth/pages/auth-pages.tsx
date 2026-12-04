import { zodResolver } from '@hookform/resolvers/zod';

import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

import { isAuthPending, useAuth } from '../auth-context';
import {
  AuthPending,
  ProfileUnavailable,
  UnverifiedAccount,
} from '../auth-feedback';
import { intendedDestination } from '../redirects';
import { loginSchema } from '../schemas';
import { AuthFormError } from '../services/auth-service';
import { ConfirmationInbox } from './confirmation-inbox';
import { formErrorMessage } from './form-error';
import { PasswordInput } from './password-input';

export function LoginPage() {
  const auth = useAuth();
  const location = useLocation();
  const {
    register,
    handleSubmit,
    setError,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  if (auth.state.status === 'authenticated')
    return (
      <Navigate
        to={intendedDestination(location.state, auth.state.profile.role)}
        replace
      />
    );
  if (isAuthPending(auth.state) && !isSubmitting) return <AuthPending />;
  if (auth.state.status === 'blocked')
    return <Navigate to="/account-blocked" replace />;
  if (auth.state.status === 'unverified') return <UnverifiedAccount />;
  if (auth.state.status === 'error')
    return <ProfileUnavailable message={auth.state.message} />;
  if (auth.state.status === 'recovering')
    return (
      <Navigate
        to={auth.recoveryEnabled ? '/reset-password' : '/auth/callback'}
        replace
      />
    );
  const unavailable = auth.state.status === 'unavailable';
  const passwordReset = location.state?.passwordReset === true;

  return (
    <PageIntro
      title="Đăng nhập"
      description="Dùng email và mật khẩu để truy cập tài khoản LearnHub."
    >
      <form
        className="grid w-full gap-5"
        noValidate
        onSubmit={handleSubmit(async (values) => {
          try {
            await auth.signIn(values);
            resetField('password');
          } catch (error) {
            setError('root', {
              message: formErrorMessage(error),
              type: error instanceof AuthFormError ? error.code : undefined,
            });
          }
        })}
        aria-busy={isSubmitting}
      >
        {passwordReset && (
          <p role="status" className="text-sm text-muted-foreground">
            Đã đổi mật khẩu. Hãy đăng nhập bằng mật khẩu mới.
          </p>
        )}
        <Field label="Email" error={errors.email?.message}>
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
        <Field label="Mật khẩu" error={errors.password?.message}>
          {(props) => (
            <PasswordInput
              {...props}
              {...register('password')}
              visibilityLabel="Hiện mật khẩu LearnHub"
              autoComplete="current-password"
              required
            />
          )}
        </Field>
        {unavailable && (
          <p role="alert" className="text-sm text-danger">
            Chưa cấu hình kết nối Supabase.
          </p>
        )}
        {errors.root?.message && (
          <div className="grid gap-2">
            <p role="alert" className="text-sm text-danger">
              {errors.root.message}
            </p>
            {errors.root.type === 'email_not_confirmed' && (
              <>
                <p className="text-sm text-muted-foreground">
                  Mở liên kết xác nhận trong tab đã đăng ký.
                </p>
                <ConfirmationInbox />
              </>
            )}
          </div>
        )}
        <Button type="submit" disabled={unavailable || isSubmitting}>
          {isSubmitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </Button>
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <Link
            className="focus-ring rounded-sm text-primary underline underline-offset-4"
            to="/register/student"
            state={location.state}
          >
            Đăng ký học viên
          </Link>
          <Link
            className="focus-ring rounded-sm text-primary underline underline-offset-4"
            to="/register/instructor"
          >
            Đăng ký giảng viên
          </Link>
          {auth.recoveryEnabled && (
            <Link
              className="focus-ring rounded-sm text-primary underline underline-offset-4"
              to="/forgot-password"
            >
              Quên mật khẩu?
            </Link>
          )}
        </div>
      </form>
    </PageIntro>
  );
}

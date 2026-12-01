import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

import { useAuth } from '../auth-context';
import { AuthPending, ProfileUnavailable } from '../auth-feedback';
import { intendedDestination } from '../redirects';
import { loginSchema, registerSchema } from '../schemas';
import { AuthFormError } from '../services/auth-service';
import { formErrorMessage } from './form-error';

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
  if (auth.state.status === 'ready')
    return (
      <Navigate
        to={intendedDestination(location.state, auth.state.profile.role)}
        replace
      />
    );
  if (auth.state.status === 'loading' && !isSubmitting) return <AuthPending />;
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

  return (
    <PageIntro
      title="Đăng nhập"
      description="Dùng email và mật khẩu để truy cập tài khoản LearnHub."
    >
      <form
        className="grid w-full max-w-md gap-4"
        noValidate
        onSubmit={handleSubmit(async (values) => {
          try {
            await auth.signIn(values);
            resetField('password');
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
              type="email"
              autoComplete="email"
              required
            />
          )}
        </Field>
        <Field label="Mật khẩu" error={errors.password?.message}>
          {(props) => (
            <Input
              {...props}
              {...register('password')}
              type="password"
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
          <p role="alert" className="text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" disabled={unavailable || isSubmitting}>
          {isSubmitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </Button>
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <Link
            className="focus-ring rounded-sm text-primary underline underline-offset-4"
            to="/register"
            state={location.state}
          >
            Tạo tài khoản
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

export function RegisterPage() {
  const auth = useAuth();
  const location = useLocation();
  const [awaitingEmail, setAwaitingEmail] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', displayName: '' },
  });
  if (auth.state.status === 'ready')
    return (
      <Navigate
        to={intendedDestination(location.state, auth.state.profile.role)}
        replace
      />
    );
  if (auth.state.status === 'loading' && !isSubmitting) return <AuthPending />;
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

  if (awaitingEmail)
    return (
      <PageIntro
        title="Kiểm tra email"
        description={
          <span role="status">
            Nếu yêu cầu được chấp nhận, bạn sẽ nhận được liên kết xác nhận. Hãy
            mở liên kết trong cùng trình duyệt.
          </span>
        }
      >
        <Button asChild variant="outline">
          <Link to="/login" state={location.state}>
            Đến trang đăng nhập
          </Link>
        </Button>
      </PageIntro>
    );
  return (
    <PageIntro
      title="Đăng ký"
      description="Tạo tài khoản học viên để bắt đầu học trên LearnHub."
    >
      <form
        className="grid w-full max-w-md gap-4"
        noValidate
        onSubmit={handleSubmit(async (values) => {
          try {
            const signedIn = await auth.signUp(values);
            reset();
            if (!signedIn) setAwaitingEmail(true);
          } catch (error) {
            if (error instanceof AuthFormError && error.field)
              setError(
                error.field,
                { message: error.message },
                { shouldFocus: true },
              );
            else setError('root', { message: formErrorMessage(error) });
          }
        })}
        aria-busy={isSubmitting}
      >
        <Field label="Tên hiển thị" error={errors.displayName?.message}>
          {(props) => (
            <Input
              {...props}
              {...register('displayName')}
              autoComplete="name"
              required
            />
          )}
        </Field>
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
        <Field
          label="Mật khẩu"
          hint="Ít nhất 8 ký tự."
          error={errors.password?.message}
        >
          {(props) => (
            <Input
              {...props}
              {...register('password')}
              type="password"
              autoComplete="new-password"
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
          <p role="alert" className="text-sm text-danger">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" disabled={unavailable || isSubmitting}>
          {isSubmitting ? 'Đang gửi…' : 'Tạo tài khoản học viên'}
        </Button>
        <Link
          className="focus-ring w-fit rounded-sm text-sm text-primary underline underline-offset-4"
          to="/login"
          state={location.state}
        >
          Đã có tài khoản? Đăng nhập
        </Link>
      </form>
    </PageIntro>
  );
}

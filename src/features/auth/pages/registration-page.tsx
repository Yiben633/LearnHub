import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

import { isAuthPending, useAuth } from '../auth-context';
import { AuthPending, ProfileUnavailable } from '../auth-feedback';
import { intendedDestination } from '../redirects';
import { registerSchema, type RegistrationIntent } from '../schemas';
import { AuthFormError } from '../services/auth-service';
import { rememberSignupEmail } from '../signup-email';
import { formErrorMessage } from './form-error';
import { PasswordInput } from './password-input';

const linkClass =
  'focus-ring w-fit rounded-sm text-sm text-primary underline underline-offset-4';

export function RegistrationPage({ intent }: { intent: RegistrationIntent }) {
  const auth = useAuth();
  const location = useLocation();
  const inFlight = useRef(false);

  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      displayName: '',
      password: '',
      confirmPassword: '',
    },
  });
  const instructor = intent === 'instructor';
  const unavailable = auth.state.status === 'unavailable';

  if (submitted)
    return <Navigate to="/auth/check-email" state={location.state} replace />;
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
  if (auth.state.status === 'unverified')
    return <Navigate to="/login" replace />;
  if (auth.state.status === 'error')
    return <ProfileUnavailable message={auth.state.message} />;
  if (auth.state.status === 'recovering')
    return (
      <Navigate
        to={auth.recoveryEnabled ? '/reset-password' : '/auth/callback'}
        replace
      />
    );

  return (
    <PageIntro
      title={instructor ? 'Đăng ký giảng viên' : 'Đăng ký'}
      description={
        instructor
          ? 'Tạo tài khoản giảng viên để soạn bài và gửi khóa học để duyệt.'
          : 'Tạo tài khoản học viên để bắt đầu học trên LearnHub.'
      }
    >
      <form
        className="grid w-full gap-5"
        noValidate
        aria-busy={isSubmitting}
        onSubmit={(event) => {
          if (inFlight.current || unavailable) {
            event.preventDefault();
            return;
          }
          inFlight.current = true;
          void handleSubmit(async (values) => {
            try {
              await auth.signUp({
                intent,
                email: values.email,
                displayName: values.displayName,
                password: values.password,
                ...(instructor && {
                  organization: values.organization,
                  specialty: values.specialty,
                }),
              });
              reset();
              rememberSignupEmail(values.email);
              setSubmitted(true);
            } catch (error) {
              if (error instanceof AuthFormError && error.field)
                setError(
                  error.field,
                  { message: error.message },
                  { shouldFocus: true },
                );
              else setError('root', { message: formErrorMessage(error) });
            }
          })(event).finally(() => {
            inFlight.current = false;
          });
        }}
      >
        <Field label="Họ và tên" error={errors.displayName?.message}>
          {(props) => (
            <Input
              {...props}
              {...register('displayName')}
              autoComplete="name"
              required
            />
          )}
        </Field>
        <Field label="Gmail" error={errors.email?.message}>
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
          label="Mật khẩu LearnHub"
          hint="Dùng mật khẩu riêng cho LearnHub, ít nhất 8 ký tự."
          error={errors.password?.message}
        >
          {(props) => (
            <PasswordInput
              {...props}
              {...register('password')}
              visibilityLabel="Hiện mật khẩu LearnHub"
              autoComplete="new-password"
              required
            />
          )}
        </Field>
        <Field
          label="Xác nhận mật khẩu"
          error={errors.confirmPassword?.message}
        >
          {(props) => (
            <PasswordInput
              {...props}
              {...register('confirmPassword')}
              visibilityLabel="Hiện mật khẩu xác nhận"
              autoComplete="new-password"
              required
            />
          )}
        </Field>
        {instructor && (
          <>
            <Field
              label="Đơn vị công tác (không bắt buộc)"
              error={errors.organization?.message}
            >
              {(props) => (
                <Input
                  {...props}
                  {...register('organization')}
                  autoComplete="organization"
                />
              )}
            </Field>
            <Field
              label="Chuyên môn (không bắt buộc)"
              error={errors.specialty?.message}
            >
              {(props) => <Input {...props} {...register('specialty')} />}
            </Field>
          </>
        )}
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
          {isSubmitting
            ? 'Đang gửi…'
            : instructor
              ? 'Tạo tài khoản giảng viên'
              : 'Tạo tài khoản học viên'}
        </Button>
        <Link className={linkClass} to="/login" state={location.state}>
          Đã có tài khoản? Đăng nhập
        </Link>
        <Link
          className={linkClass}
          to={instructor ? '/register/student' : '/register/instructor'}
          state={location.state}
        >
          {instructor
            ? 'Bạn là học viên? Đăng ký học viên'
            : 'Bạn là giảng viên? Đăng ký giảng viên'}
        </Link>
      </form>
    </PageIntro>
  );
}

export function RegisterPage() {
  return <RegistrationPage intent="student" />;
}

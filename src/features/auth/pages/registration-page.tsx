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
import { registrationFormSchema, type RegistrationIntent } from '../schemas';
import { AuthFormError } from '../services/auth-service';
import { rememberSignupEmail } from '../signup-email';
import { formErrorMessage } from './form-error';
import { PasswordInput } from './password-input';

const linkClass =
  'focus-ring w-fit rounded-sm text-sm text-primary underline underline-offset-4';

const registrationCopy = {
  student: {
    title: 'Đăng ký',
    description: 'Tạo tài khoản học viên để bắt đầu học trên LearnHub.',
    submit: 'Tạo tài khoản học viên',
  },
  instructor: {
    title: 'Đăng ký giảng viên',
    description:
      'Tạo tài khoản giảng viên để soạn bài và gửi khóa học để duyệt.',
    submit: 'Tạo tài khoản giảng viên',
  },
  admin: {
    title: 'Đăng ký quản trị viên',
    description: 'Xác nhận Gmail và chờ quản trị viên xem xét yêu cầu của bạn.',
    submit: 'Gửi yêu cầu quản trị viên',
  },
} satisfies Record<
  RegistrationIntent,
  { title: string; description: string; submit: string }
>;

const registrationFields = {
  student: [
    { name: 'school', label: 'Trường học' },
    { name: 'studentCode', label: 'Mã học viên' },
    { name: 'studyLevel', label: 'Trình độ' },
  ],
  instructor: [
    {
      name: 'organization',
      label: 'Đơn vị công tác',
      autoComplete: 'organization',
    },
    { name: 'specialty', label: 'Chuyên môn' },
    { name: 'bio', label: 'Giới thiệu ngắn' },
  ],
  admin: [],
} as const;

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
    resolver: zodResolver(registrationFormSchema(intent)),
    defaultValues: {
      email: '',
      displayName: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: false,
    },
  });
  const instructor = intent === 'instructor';
  const copy = registrationCopy[intent];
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
  if (auth.state.status === 'pendingApproval')
    return <Navigate to="/auth/pending-approval" replace />;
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
    <PageIntro title={copy.title} description={copy.description}>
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
                acceptedTerms: values.acceptedTerms,
                ...(intent === 'student' && {
                  school: values.school,
                  studentCode: values.studentCode,
                  studyLevel: values.studyLevel,
                }),
                ...(instructor && {
                  organization: values.organization,
                  specialty: values.specialty,
                  bio: values.bio,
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
        {intent !== 'admin' && (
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
        )}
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
        {registrationFields[intent].map((field) => (
          <Field
            key={field.name}
            label={`${field.label} (không bắt buộc)`}
            error={errors[field.name]?.message}
          >
            {(props) => (
              <Input
                {...props}
                {...register(field.name)}
                autoComplete={
                  'autoComplete' in field ? field.autoComplete : undefined
                }
              />
            )}
          </Field>
        ))}
        <div className="grid gap-2 text-sm">
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              className="focus-ring mt-1 size-4 shrink-0 accent-primary"
              {...register('acceptedTerms')}
              aria-invalid={Boolean(errors.acceptedTerms)}
              aria-describedby={
                errors.acceptedTerms
                  ? 'registration-terms registration-terms-error'
                  : 'registration-terms'
              }
            />
            Tôi đồng ý điều khoản đăng ký LearnHub.
          </label>
          <p id="registration-terms" className="text-muted-foreground">
            Dùng Gmail của bạn, giữ riêng mật khẩu và dùng tài khoản theo quyền
            được cấp. Yêu cầu quản trị cần được duyệt riêng.
          </p>
          {errors.acceptedTerms && (
            <p
              id="registration-terms-error"
              role="alert"
              className="text-danger"
            >
              {errors.acceptedTerms.message}
            </p>
          )}
        </div>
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
          {isSubmitting ? 'Đang gửi…' : copy.submit}
        </Button>
        <Link className={linkClass} to="/login" state={location.state}>
          Đã có tài khoản? Đăng nhập
        </Link>
        {intent === 'admin' ? (
          <Link className={linkClass} to="/register" state={location.state}>
            Xem các cách đăng ký
          </Link>
        ) : (
          <Link
            className={linkClass}
            to={instructor ? '/register/student' : '/register/instructor'}
            state={location.state}
          >
            {instructor
              ? 'Bạn là học viên? Đăng ký học viên'
              : 'Bạn là giảng viên? Đăng ký giảng viên'}
          </Link>
        )}
      </form>
    </PageIntro>
  );
}

export function RegisterPage() {
  return <RegistrationPage intent="student" />;
}

export function AdminRegistrationPage() {
  return <RegistrationPage intent="admin" />;
}

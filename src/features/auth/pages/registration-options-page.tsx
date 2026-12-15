import { ArrowRight, BookOpen, GraduationCap } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';

import { isAuthPending, useAuth } from '../auth-context';
import { AuthPending } from '../auth-feedback';
import { intendedDestination } from '../redirects';

const registrationOptions = [
  {
    to: '/register/student',
    title: 'Tài khoản Học viên',
    description: 'Ghi danh khóa học miễn phí, học bài và làm quiz.',
    icon: BookOpen,
  },
  {
    to: '/register/instructor',
    title: 'Tài khoản Giảng viên',
    description: 'Soạn khóa học, bài giảng và gửi duyệt xuất bản.',
    icon: GraduationCap,
  },
] as const;

export function RegistrationOptionsPage() {
  const { state } = useAuth();
  const location = useLocation();
  if (isAuthPending(state)) return <AuthPending />;
  if (state.status === 'authenticated')
    return (
      <Navigate
        to={intendedDestination(location.state, state.profile.role)}
        replace
      />
    );
  if (state.status === 'pendingApproval')
    return <Navigate to="/auth/pending-approval" replace />;
  if (state.status === 'blocked')
    return <Navigate to="/account-blocked" replace />;

  return (
    <PageIntro
      title="Tạo tài khoản LearnHub"
      description="Chọn không gian phù hợp để bắt đầu. Tài khoản quản trị viên được cấp riêng qua quy trình bảo mật."
    >
      <div className="grid gap-3">
        {registrationOptions.map(({ to, title, description, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            state={location.state}
            className="focus-ring group flex min-h-24 items-center gap-4 rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary hover:bg-accent motion-reduce:transition-none"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block font-display text-base">{title}</strong>
              <span className="mt-1 block text-sm text-muted-foreground">
                {description}
              </span>
            </span>
            <ArrowRight
              className="size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
          </Link>
        ))}
        <Button asChild variant="ghost" className="justify-start">
          <Link to="/login" state={location.state}>
            Đã có tài khoản? Đăng nhập
          </Link>
        </Button>
      </div>
    </PageIntro>
  );
}

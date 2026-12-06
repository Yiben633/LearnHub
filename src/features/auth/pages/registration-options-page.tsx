import { Link, Navigate, useLocation } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';

import { isAuthPending, useAuth } from '../auth-context';
import { AuthPending } from '../auth-feedback';
import { intendedDestination } from '../redirects';

const registrationOptions = [
  { to: '/register/student', title: 'Đăng ký học viên' },
  { to: '/register/instructor', title: 'Đăng ký giảng viên' },
  { to: '/register/admin', title: 'Đăng ký quản trị viên' },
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
      title="Đăng ký LearnHub"
      description="Chọn loại tài khoản bạn muốn đăng ký. Yêu cầu quản trị viên cần được duyệt."
    >
      <div className="grid gap-3">
        {registrationOptions.map(({ to, title }) => (
          <Button key={to} asChild variant="outline" className="justify-start">
            <Link to={to} state={location.state}>
              {title}
            </Link>
          </Button>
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

import { Link } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';

import { useAuth } from '../auth-context';
import { roleLabels } from '../redirects';
import type { UserRole } from '../services/profile-service';

const titles: Record<UserRole, string> = {
  student: 'Tổng quan học viên',
  instructor: 'Tổng quan giảng viên',
  admin: 'Tổng quan quản trị',
};

export function DashboardPage() {
  const { state } = useAuth();
  if (state.status !== 'authenticated') return null;

  return (
    <PageIntro
      title={titles[state.profile.role]}
      description={`Xin chào ${state.profile.displayName}. Vai trò của bạn là ${roleLabels[state.profile.role]}.`}
    >
      <Button asChild variant="outline">
        <Link to="/profile">Xem hồ sơ</Link>
      </Button>
    </PageIntro>
  );
}

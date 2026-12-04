import { Link } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/auth-context';
import { dashboardPath } from '@/features/auth/redirects';

export function ForbiddenPage() {
  const { state } = useAuth();
  const dashboard =
    state.status === 'authenticated' ? dashboardPath(state.profile.role) : null;
  return (
    <PageIntro title="Bạn không có quyền truy cập" description="Mã lỗi 403.">
      <Button asChild variant="outline">
        <Link to={dashboard ?? '/'}>
          {dashboard ? 'Về tổng quan' : 'Về trang chủ'}
        </Link>
      </Button>
    </PageIntro>
  );
}

export function NotFoundPage() {
  return (
    <PageIntro
      title="Không tìm thấy trang"
      description="Mã lỗi 404. Hãy kiểm tra lại đường dẫn."
    >
      <Button asChild variant="outline">
        <Link to="/">Về trang chủ</Link>
      </Button>
    </PageIntro>
  );
}

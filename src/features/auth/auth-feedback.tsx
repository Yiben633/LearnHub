import { Link } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

import { useAuth } from './auth-context';

export function AuthPending() {
  return (
    <div aria-busy="true" className="mx-auto max-w-3xl p-4 sm:p-8">
      <PageIntro
        title="Đang xác thực"
        description="LearnHub đang kiểm tra phiên và quyền truy cập."
      >
        <Skeleton className="h-10 w-full max-w-sm" />
      </PageIntro>
    </div>
  );
}

export function UnverifiedAccount() {
  const { signOut } = useAuth();
  return (
    <PageIntro
      title="Cần xác nhận email"
      description="Nhập mã đăng ký trong email LearnHub trước khi vào khu vực tài khoản."
    >
      <Button asChild variant="outline">
        <Link to="/auth/check-email">Nhập mã đăng ký</Link>
      </Button>
      <Button variant="ghost" onClick={() => void signOut().catch(() => {})}>
        Đổi tài khoản
      </Button>
    </PageIntro>
  );
}

export function ProfileUnavailable({ message }: { message: string }) {
  const { retryProfile, signOut } = useAuth();
  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-8">
      <PageIntro
        title="Chưa tải được hồ sơ"
        description={<span role="alert">{message}</span>}
      >
        <Button onClick={retryProfile}>Thử lại</Button>
        <Button
          variant="outline"
          onClick={() => {
            void signOut().catch(() => {});
          }}
        >
          Đăng xuất
        </Button>
      </PageIntro>
    </div>
  );
}

export function AuthUnavailable() {
  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-8">
      <PageIntro
        title="Chưa cấu hình xác thực"
        description="Cần URL và khóa công khai của Supabase để truy cập."
      >
        <Button asChild variant="outline">
          <Link to="/">Về trang chủ</Link>
        </Button>
      </PageIntro>
    </div>
  );
}

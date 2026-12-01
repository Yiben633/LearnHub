import { Link } from 'react-router';

import { PageIntro } from '@/components/common/page-intro';
import { Button } from '@/components/ui/button';

import { useAuth } from './auth-context';

export function AuthPending() {
  return (
    <div aria-busy="true" className="mx-auto max-w-3xl p-4 sm:p-8">
      <PageIntro
        title="Đang xác thực"
        description="LearnHub đang kiểm tra phiên và quyền truy cập."
      />
    </div>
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

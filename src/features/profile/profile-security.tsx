import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/features/auth/auth-context';

import { ProfilePasswordCodeDialog } from './password-change-dialog';

export function AccountSecurity({ email }: { email: string }) {
  const { recoveryEnabled } = useAuth();
  return (
    <section
      className="portal-panel grid gap-4 p-4 sm:p-6"
      aria-labelledby="profile-security-title"
    >
      <h2 className="text-xl font-bold" id="profile-security-title">
        Bảo mật tài khoản
      </h2>
      <Field label="Email" hint="Email đăng nhập đã xác minh, chỉ đọc.">
        {(props) => <Input {...props} type="email" value={email} readOnly />}
      </Field>
      {recoveryEnabled ? (
        __LEARNHUB_AUTH_PROFILE_CODE_LENGTH__ === null ? (
          <PasswordChangeDialog />
        ) : (
          <ProfilePasswordCodeDialog
            email={email}
            length={__LEARNHUB_AUTH_PROFILE_CODE_LENGTH__}
          />
        )
      ) : (
        <p className="text-sm text-muted-foreground">
          Liên hệ bộ phận hỗ trợ nếu bạn cần đặt lại mật khẩu.
        </p>
      )}
    </section>
  );
}

function PasswordChangeDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="justify-self-start">
          Đổi mật khẩu
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Đổi mật khẩu qua email đã xác minh</DialogTitle>
        <DialogDescription>
          LearnHub sẽ đăng xuất phiên hiện tại rồi mở trang khôi phục. Hãy nhập
          email đăng nhập và mở liên kết mới trong cùng tab.
        </DialogDescription>
        <Button asChild>
          <Link
            to="/forgot-password"
            replace
            state={{ signOutForRecovery: true }}
          >
            Đăng xuất và tiếp tục
          </Link>
        </Button>
      </DialogContent>
    </Dialog>
  );
}

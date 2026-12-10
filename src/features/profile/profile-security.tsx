import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/features/auth/auth-context';

import { ProfilePasswordChange } from './profile-password-change';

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
        <ProfilePasswordChange email={email} />
      ) : (
        <p className="text-sm text-muted-foreground">
          Liên hệ bộ phận hỗ trợ nếu bạn cần đặt lại mật khẩu.
        </p>
      )}
    </section>
  );
}

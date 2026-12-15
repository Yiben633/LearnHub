import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/auth-context';
import { formErrorMessage } from '@/features/auth/pages/form-error';

export function ProfilePasswordChange({ email }: { email: string }) {
  const { sendProfileRecovery } = useAuth();
  const navigate = useNavigate();
  const pending = useRef(false);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  return (
    <div className="grid justify-items-start gap-2">
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={() => {
          if (pending.current) return;
          pending.current = true;
          setBusy(true);
          setError(undefined);
          const controller = new AbortController();
          void (async () => {
            try {
              await sendProfileRecovery(controller.signal);
              navigate('/forgot-password', {
                replace: true,
                state: {
                  profileRecoverySent: true,
                  signOutForRecovery: true,
                  email,
                  sentAt: Date.now(),
                },
              });
            } catch (failure) {
              setError(formErrorMessage(failure));
            } finally {
              pending.current = false;
              setBusy(false);
            }
          })();
        }}
      >
        {busy ? 'Đang gửi…' : 'Đổi mật khẩu'}
      </Button>
      <p className="text-sm text-muted-foreground">
        Mã xác nhận sẽ gửi đến email đăng nhập đã xác minh. Sau khi gửi, phiên
        này sẽ đăng xuất để bạn nhập mã trong cùng tab.
      </p>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

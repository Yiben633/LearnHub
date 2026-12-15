import type { PropsWithChildren } from 'react';
import { Link } from 'react-router';

import { PageIntro } from '../../../components/common/page-intro.tsx';

export function LoginIntro({ children }: PropsWithChildren) {
  return (
    <PageIntro
      title="Đăng nhập"
      description="Dùng email và mật khẩu để truy cập tài khoản LearnHub."
    >
      {children}
    </PageIntro>
  );
}

export function LoginLinks({
  recoveryEnabled,
  state,
}: {
  recoveryEnabled: boolean;
  state?: unknown;
}) {
  const linkClass =
    'focus-ring rounded-sm text-primary underline underline-offset-4';
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-border pt-4 text-sm">
      <Link className={linkClass} to="/register/student" state={state}>
        Đăng ký học viên
      </Link>
      <Link className={linkClass} to="/register/instructor">
        Đăng ký giảng viên
      </Link>
      <Link className={linkClass} to="/register" state={state}>
        Xem tất cả cách đăng ký
      </Link>
      {recoveryEnabled && (
        <Link className={linkClass} to="/forgot-password">
          Quên mật khẩu?
        </Link>
      )}
    </div>
  );
}

export function LoginPlaceholder({
  recoveryEnabled,
}: {
  recoveryEnabled: boolean;
}) {
  return (
    <div className="grid w-full gap-5">
      <span className="sr-only" role="status">
        Đang chuẩn bị biểu mẫu đăng nhập…
      </span>
      <div className="grid gap-5" aria-hidden="true">
        <div className="grid gap-1.5">
          <div className="h-5 w-12 rounded bg-muted" />
          <div className="h-11 rounded-xl bg-muted" />
        </div>
        <div className="grid gap-1.5">
          <div className="h-5 w-20 rounded bg-muted" />
          <div className="h-11 rounded-xl bg-muted" />
        </div>
        <div className="h-11 rounded-md bg-muted" />
      </div>
      <div className="invisible" aria-hidden="true" inert>
        <LoginLinks recoveryEnabled={recoveryEnabled} />
      </div>
    </div>
  );
}

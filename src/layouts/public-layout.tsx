import { useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router';

import { useAuth } from '@/features/auth/auth-context';
import { dashboardPath } from '@/features/auth/redirects';

import { PublicFrame } from './public-frame';

export function PublicLayout() {
  const { pathname } = useLocation();
  const { state } = useAuth();
  const links =
    state.status === 'ready'
      ? [
          { to: '/courses', label: 'Khóa học' },
          { to: dashboardPath(state.profile.role), label: 'Tổng quan' },
          { to: '/profile', label: 'Hồ sơ' },
        ]
      : undefined;
  const previousPathname = useRef(pathname);
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    if (previousPathname.current !== pathname) {
      previousPathname.current = pathname;
      main.current?.focus();
    }
  }, [pathname]);

  return (
    <PublicFrame
      links={links}
      mainRef={main}
      footer={
        <footer className="border-t border-border bg-background">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-muted-foreground sm:px-8">
            <span>LearnHub · Nền tảng học trực tuyến</span>
            <Link
              to="/courses"
              className="focus-ring rounded-sm hover:text-primary hover:underline"
            >
              Danh mục khóa học
            </Link>
            {__LEARNHUB_UI_KIT_ENABLED__ && (
              <Link
                to="/dev/ui-kit"
                className="focus-ring rounded-sm font-semibold text-primary underline underline-offset-4"
              >
                Bộ giao diện
              </Link>
            )}
          </div>
        </footer>
      }
    >
      <Outlet />
    </PublicFrame>
  );
}

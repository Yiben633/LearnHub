import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router';

import { SiteBrand } from '../components/common/site-brand.tsx';
import { SkipLink } from '../components/common/skip-link.tsx';
import { PageBackdrop } from './page-backdrop.tsx';

const guestLinks = [
  { to: '/courses', label: 'Khóa học' },
  { to: '/login', label: 'Đăng nhập' },
  { to: '/register/student', label: 'Đăng ký học viên' },
  { to: '/register/instructor', label: 'Trở thành giảng viên' },
];

export function PublicFrame({
  links = guestLinks,
  children,
  footer,
  account,
}: {
  links?: typeof guestLinks;
  children: ReactNode;
  footer?: ReactNode;
  account?: boolean;
}) {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-canvas">
      {!account && isHome && <PageBackdrop key={pathname} />}
      <SkipLink />
      <header className="border-b border-border bg-background/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-8">
          <SiteBrand />
          <nav
            className={
              isHome
                ? 'flex w-full flex-wrap gap-1 rounded-2xl border border-indigo-700 bg-primary p-1 text-primary-foreground shadow-sm sm:w-auto'
                : 'flex flex-wrap gap-1 rounded-2xl border border-border bg-muted/55 p-1'
            }
            aria-label="Điều hướng chính"
          >
            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={
                  isHome
                    ? 'inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-2 text-center text-sm font-semibold hover:bg-white/15 focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-white aria-[current=page]:bg-white aria-[current=page]:text-indigo-800 aria-[current=page]:focus-visible:outline-indigo-800 sm:flex-none sm:px-4'
                    : 'focus-ring inline-flex min-h-11 items-center rounded-xl px-2.5 text-sm font-semibold text-muted-foreground hover:bg-background aria-[current=page]:bg-accent aria-[current=page]:text-primary sm:px-4'
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className={
          account
            ? 'account-entry mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-8 sm:px-8'
            : 'mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-12'
        }
      >
        {children}
      </main>
      {footer}
    </div>
  );
}

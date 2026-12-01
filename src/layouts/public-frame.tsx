import type { ReactNode, Ref } from 'react';
import { NavLink } from 'react-router';

import { SiteBrand } from '../components/common/site-brand.tsx';
import { SkipLink } from '../components/common/skip-link.tsx';

const guestLinks = [
  { to: '/courses', label: 'Khóa học' },
  { to: '/login', label: 'Đăng nhập' },
  { to: '/register', label: 'Đăng ký' },
];

export function PublicFrame({
  links = guestLinks,
  mainRef,
  children,
  footer,
}: {
  links?: typeof guestLinks;
  mainRef?: Ref<HTMLElement>;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <SkipLink />
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-8">
          <SiteBrand />
          <nav className="flex flex-wrap gap-1" aria-label="Điều hướng chính">
            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className="focus-ring inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-muted-foreground hover:bg-accent aria-[current=page]:bg-accent aria-[current=page]:text-primary sm:px-3"
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main
        ref={mainRef}
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-8 sm:py-16"
      >
        {children}
      </main>
      {footer}
    </div>
  );
}

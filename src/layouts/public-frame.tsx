import { Menu } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router';

import { SiteBrand } from '../components/common/site-brand.tsx';
import { SkipLink } from '../components/common/skip-link.tsx';
import { Button } from '../components/ui/button.tsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog.tsx';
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
  const [menuOpen, setMenuOpen] = useState(false);

  function navLinks(mobile = false) {
    return links.map(({ to, label }) => (
      <NavLink
        key={to}
        to={to}
        onClick={() => setMenuOpen(false)}
        className={({ isActive }) => {
          const base =
            'focus-ring inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold transition-colors motion-reduce:transition-none';
          if (isActive) return `${base} bg-accent text-primary`;
          if (!mobile && isHome && to === '/register/student')
            return `${base} bg-white text-indigo-700 hover:bg-indigo-100`;
          if (!mobile && isHome && to === '/register/instructor')
            return `${base} border border-white text-white hover:bg-white/15`;
          return `${base} ${mobile || !isHome ? 'text-muted-foreground hover:bg-accent hover:text-primary' : 'text-white hover:bg-white/15'}`;
        }}
      >
        {label}
      </NavLink>
    ));
  }

  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-canvas">
      {!account && isHome && <PageBackdrop key={pathname} />}
      <SkipLink />
      <header
        className={
          isHome
            ? 'border-b border-indigo-800 bg-indigo-700 text-white'
            : 'border-b border-border bg-background/95'
        }
      >
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
          <SiteBrand inverse={isHome} />
          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Điều hướng chính"
          >
            {navLinks()}
          </nav>
          <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
            <DialogTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className={
                  isHome
                    ? 'text-white hover:bg-indigo-600 md:hidden'
                    : 'md:hidden'
                }
                aria-label="Mở menu điều hướng"
              >
                <Menu className="size-5" aria-hidden="true" />
              </Button>
            </DialogTrigger>
            <DialogContent placement="left">
              <DialogTitle className="font-display text-lg font-bold">
                Điều hướng
              </DialogTitle>
              <DialogDescription className="sr-only">
                Chọn trang trong LearnHub.
              </DialogDescription>
              <nav
                aria-label="Điều hướng chính trên điện thoại"
                className="mt-3 grid gap-1"
              >
                {navLinks(true)}
              </nav>
            </DialogContent>
          </Dialog>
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

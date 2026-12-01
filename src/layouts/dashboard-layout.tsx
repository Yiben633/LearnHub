import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router';

import type { BreadcrumbItem } from '@/components/common/breadcrumb';
import { SiteBrand } from '@/components/common/site-brand';
import { SkipLink } from '@/components/common/skip-link';

import { Sidebar, type SidebarItem } from './sidebar';
import { Topbar } from './topbar';

interface DashboardLayoutProps {
  items: readonly SidebarItem[];
  navigationLabel: string;
  breadcrumbs: readonly BreadcrumbItem[];
  actions?: ReactNode;
  children: ReactNode;
}

export function DashboardLayout({
  items,
  navigationLabel,
  breadcrumbs,
  actions,
  children,
}: DashboardLayoutProps) {
  const { pathname } = useLocation();
  const previousPathname = useRef(pathname);
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    if (previousPathname.current !== pathname) {
      previousPathname.current = pathname;
      main.current?.focus();
    }
  }, [pathname]);

  return (
    <div className="min-h-dvh bg-canvas lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <SkipLink />
      <aside className="hidden border-r border-border bg-background lg:sticky lg:top-0 lg:block lg:h-dvh lg:overflow-y-auto">
        <div className="border-b border-border px-5 py-4">
          <SiteBrand />
        </div>
        <div className="px-3 py-5">
          <Sidebar items={items} label={navigationLabel} />
        </div>
      </aside>
      <div className="min-w-0">
        <Topbar
          items={items}
          navigationLabel={navigationLabel}
          breadcrumbs={breadcrumbs}
          actions={actions}
        />
        <main
          ref={main}
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full min-w-0 max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

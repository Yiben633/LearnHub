import type { ReactNode } from 'react';
import { useLocation } from 'react-router';

import type { BreadcrumbItem } from '@/components/common/breadcrumb';
import { SiteBrand } from '@/components/common/site-brand';
import { SkipLink } from '@/components/common/skip-link';
import { useOptionalEventTheme } from '@/features/event-theme/event-theme-context';
import '@/features/event-theme/event-theme.css';
import { EventDecorationLayer } from '@/features/event-theme/event-decoration-layer';
import { cn } from '@/lib/utils';

import { PageBackdrop } from './page-backdrop';
import { Sidebar, type SidebarItem } from './sidebar';
import { Topbar } from './topbar';

interface DashboardLayoutProps {
  items: readonly SidebarItem[];
  navigationLabel: string;
  breadcrumbs: readonly BreadcrumbItem[];
  actions?: ReactNode;
  navigationAction?: ReactNode;
  background?: ReactNode;
  portal?: 'student' | 'instructor' | 'admin';
  children: ReactNode;
}

export function DashboardLayout({
  items,
  navigationLabel,
  breadcrumbs,
  actions,
  navigationAction,
  background,
  portal,
  children,
}: DashboardLayoutProps) {
  const { pathname } = useLocation();
  const eventTheme = useOptionalEventTheme()?.settings;
  const theme = eventTheme?.activeTheme ?? 'default';
  const quietTask =
    pathname.startsWith('/quiz/') || pathname.startsWith('/learn/');
  const student = portal === 'student';
  return (
    <div
      data-portal={portal}
      data-event-theme={theme}
      data-event-cursor={
        !quietTask && eventTheme?.cursorEnabled && theme !== 'default'
          ? theme
          : undefined
      }
      className={cn(
        'min-h-dvh bg-canvas',
        background && 'authenticated-portal isolate',
        !student &&
          'lg:grid lg:grid-cols-[var(--portal-rail,15rem)_minmax(0,1fr)]',
      )}
    >
      {background}
      <EventDecorationLayer
        theme={theme}
        effectsEnabled={Boolean(eventTheme?.effectsEnabled)}
      />
      <SkipLink />
      {!student && (
        <aside
          className={cn(
            'portal-rail z-10 hidden border-r border-border lg:sticky lg:top-0 lg:block lg:h-dvh lg:overflow-y-auto',
          )}
        >
          <div className="mx-4 border-b border-border px-2 py-4">
            <SiteBrand />
          </div>
          <div className="px-4 py-6">
            {navigationAction && <div className="mb-5">{navigationAction}</div>}
            <Sidebar items={items} label={navigationLabel} inverse={false} />
          </div>
        </aside>
      )}
      <div className={cn('relative isolate min-w-0', background && 'z-10')}>
        {!portal && <PageBackdrop key={pathname} quiet />}
        <Topbar
          items={items}
          navigationLabel={navigationLabel}
          breadcrumbs={breadcrumbs}
          actions={actions}
          showBrand={student}
          opaque={Boolean(background)}
        />
        {student && (
          <div className="hidden border-b border-border bg-background lg:block">
            <div className="mx-auto max-w-7xl px-8 py-2">
              <Sidebar items={items} label={navigationLabel} horizontal />
            </div>
          </div>
        )}
        <main
          id="main-content"
          tabIndex={-1}
          className="portal-main mx-auto w-full min-w-0 max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

import { LogOut } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router';

import { AuthenticatedBackground } from '@/components/common/authenticated-background';
import { Button } from '@/components/ui/button';
import { EventDecorationLayer } from '@/features/event-theme/event-decoration-layer';
import { useEventTheme } from '@/features/event-theme/event-theme-context';
import { EventThemeProvider } from '@/features/event-theme/event-theme-provider';
import { AvatarImage } from '@/features/profile/avatar-image';
import {
  AdminLayout,
  InstructorLayout,
  StudentLayout,
} from '@/layouts/portal-layouts';

import { useAuth } from './auth-context';
import type { UserRole } from './services/profile-service';

const layouts = {
  student: StudentLayout,
  instructor: InstructorLayout,
  admin: AdminLayout,
};

export function AccountLayout() {
  const { state, signOut } = useAuth();
  if (state.status !== 'authenticated') return null;
  return (
    <AccountPortal
      key={state.user.id}
      accountId={state.user.id}
      role={state.profile.role}
      avatarPath={state.profile.avatarPath}
      avatarName={
        state.profile.role === 'admin'
          ? state.user.email?.charAt(0)
          : state.profile.displayName
      }
      signOut={signOut}
    />
  );
}

function AccountPortal({
  accountId,
  role,
  avatarPath,
  avatarName,
  signOut,
}: {
  accountId: string;
  role: UserRole;
  avatarPath?: string | null;
  avatarName?: string;
  signOut: () => Promise<void>;
}) {
  return (
    <EventThemeProvider accountId={accountId}>
      <AccountPortalContent
        role={role}
        avatarPath={avatarPath}
        avatarName={avatarName}
        signOut={signOut}
      />
    </EventThemeProvider>
  );
}

function AccountPortalContent({
  role,
  avatarPath,
  avatarName,
  signOut,
}: {
  role: UserRole;
  avatarPath?: string | null;
  avatarName?: string;
  signOut: () => Promise<void>;
}) {
  const { settings, error: themeError, retry: retryTheme } = useEventTheme();
  const { pathname } = useLocation();
  const quietTask =
    pathname.startsWith('/quiz/') || pathname.startsWith('/learn/');
  const Layout = layouts[role];
  return (
    <Layout
      background={
        <>
          <AuthenticatedBackground />
          {role !== 'admin' && (
            <EventDecorationLayer
              theme={settings.activeTheme}
              effectsEnabled={settings.effectsEnabled && !quietTask}
            />
          )}
        </>
      }
      profileIcon={
        <AvatarImage
          path={avatarPath}
          name={avatarName}
          className="size-4 text-[8px]"
          decorative
        />
      }
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {themeError && (
            <>
              <span role="alert" className="text-xs text-muted-foreground">
                Chưa đồng bộ giao diện sự kiện.
              </span>
              <Button variant="outline" onClick={retryTheme}>
                Thử lại
              </Button>
            </>
          )}
          <Button asChild size="icon" variant="ghost">
            <Link to={`/${role}/profile`} aria-label="Mở hồ sơ cá nhân">
              <AvatarImage
                path={avatarPath}
                name={avatarName}
                className="size-8 text-xs"
                decorative
              />
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => void signOut().catch(() => {})}
          >
            <LogOut className="size-4" aria-hidden="true" />
            Đăng xuất
          </Button>
        </div>
      }
    >
      <Outlet />
    </Layout>
  );
}

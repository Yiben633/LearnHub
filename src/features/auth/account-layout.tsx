import { LogOut } from 'lucide-react';
import { Link, Outlet } from 'react-router';

import { AuthenticatedBackground } from '@/components/common/authenticated-background';
import { Button } from '@/components/ui/button';
import { AvatarImage } from '@/features/profile/avatar-image';
import {
  AdminLayout,
  InstructorLayout,
  StudentLayout,
} from '@/layouts/portal-layouts';

import { useAuth } from './auth-context';
import type { UserRole } from './services/profile-service';
import { usePortalMotion } from './use-portal-motion';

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
  const motion = usePortalMotion(accountId);
  const Layout = layouts[role];
  return (
    <Layout
      background={<AuthenticatedBackground animate={motion.enabled} />}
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
            role="switch"
            aria-checked={motion.preference}
            aria-describedby="portal-motion-help"
            onClick={motion.toggle}
          >
            Chuyển động nền: {motion.preference ? 'Bật' : 'Tắt'}
          </Button>
          <span id="portal-motion-help" className="sr-only">
            {motion.allowed
              ? 'Bật hiệu ứng chuyển động trang trí của nền. Tắt để nền đứng yên.'
              : 'Thiết bị đang giảm chuyển động; nền sẽ đứng yên.'}
          </span>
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

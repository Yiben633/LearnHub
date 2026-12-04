import { LogOut } from 'lucide-react';
import { Outlet } from 'react-router';

import { Button } from '@/components/ui/button';
import {
  AdminLayout,
  InstructorLayout,
  StudentLayout,
} from '@/layouts/portal-layouts';

import { useAuth } from './auth-context';

const layouts = {
  student: StudentLayout,
  instructor: InstructorLayout,
  admin: AdminLayout,
};

export function AccountLayout() {
  const { state, signOut } = useAuth();
  if (state.status !== 'authenticated') return null;
  const Layout = layouts[state.profile.role];
  return (
    <Layout
      actions={
        <Button
          variant="outline"
          onClick={() => void signOut().catch(() => {})}
        >
          <LogOut className="size-4" aria-hidden="true" />
          Đăng xuất
        </Button>
      }
    >
      <Outlet />
    </Layout>
  );
}

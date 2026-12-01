import {
  BookOpen,
  ClipboardCheck,
  LayoutDashboard,
  ListTree,
  LogOut,
  UserRound,
  UsersRound,
} from 'lucide-react';
import { Outlet, useLocation } from 'react-router';

import { Button } from '@/components/ui/button';
import {
  adminCategoriesPath,
  adminCoursesPath,
  adminUsersPath,
} from '@/features/admin/admin-paths';
import { instructorCoursesPath } from '@/features/instructor/instructor-paths';
import {
  studentCoursesPath,
  studentResultsPath,
} from '@/features/lessons/learning-paths';
import { DashboardLayout } from '@/layouts/dashboard-layout';

import { useAuth } from './auth-context';
import { dashboardPath, roleLabels } from './redirects';

export function AccountLayout() {
  const { state, signOut } = useAuth();
  const { pathname } = useLocation();
  if (state.status !== 'ready') return null;
  const dashboard = dashboardPath(state.profile.role);
  const label =
    pathname === '/profile'
      ? 'Hồ sơ cá nhân'
      : pathname === studentCoursesPath
        ? 'Khóa học của tôi'
        : pathname === studentResultsPath
          ? 'Kết quả học tập'
          : pathname.startsWith('/learn/')
            ? 'Bài học'
            : pathname.startsWith('/quiz/')
              ? 'Quiz'
              : pathname === adminUsersPath
                ? 'Người dùng'
                : pathname.startsWith(adminCoursesPath)
                  ? 'Duyệt khóa học'
                  : pathname === adminCategoriesPath
                    ? 'Danh mục'
                    : pathname.startsWith(instructorCoursesPath)
                      ? 'Khóa học của tôi'
                      : 'Tổng quan';
  return (
    <DashboardLayout
      items={[
        { label: 'Tổng quan', to: dashboard, icon: LayoutDashboard },
        ...(state.profile.role === 'student'
          ? [
              {
                label: 'Khóa học của tôi',
                to: studentCoursesPath,
                icon: BookOpen,
              },
              {
                label: 'Kết quả học tập',
                to: studentResultsPath,
                icon: ClipboardCheck,
              },
            ]
          : []),
        ...(state.profile.role === 'instructor'
          ? [
              {
                label: 'Khóa học của tôi',
                to: instructorCoursesPath,
                icon: BookOpen,
              },
            ]
          : []),
        ...(state.profile.role === 'admin'
          ? [
              { label: 'Người dùng', to: adminUsersPath, icon: UsersRound },
              {
                label: 'Duyệt khóa học',
                to: adminCoursesPath,
                icon: ClipboardCheck,
              },
              { label: 'Danh mục', to: adminCategoriesPath, icon: ListTree },
            ]
          : []),
        { label: 'Hồ sơ cá nhân', to: '/profile', icon: UserRound },
      ]}
      navigationLabel={roleLabels[state.profile.role]}
      breadcrumbs={[{ label: 'Trang chủ', to: '/' }, { label }]}
      actions={
        <Button
          variant="outline"
          onClick={() => {
            void signOut().catch(() => {});
          }}
        >
          <LogOut className="size-4" aria-hidden="true" /> Đăng xuất
        </Button>
      }
    >
      <Outlet />
    </DashboardLayout>
  );
}

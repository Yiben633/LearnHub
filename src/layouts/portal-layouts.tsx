import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Folder,
  GraduationCap,
  LayoutDashboard,
  ListTree,
  Plus,
  UserRound,
  UsersRound,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';

import { Button } from '@/components/ui/button';
import {
  createCoursePath,
  instructorCoursesPath,
} from '@/features/instructor/instructor-paths';

import { DashboardLayout } from './dashboard-layout';
import { getSidebarItem, type SidebarItem } from './sidebar-items';

const profile = (role: 'student' | 'instructor' | 'admin') => ({
  label: 'Hồ sơ',
  to: `/${role}/profile`,
  icon: UserRound,
});
const portalItems = {
  student: [
    { label: 'Tổng quan', to: '/student/dashboard', icon: LayoutDashboard },
    { label: 'Khóa học của tôi', to: '/student/my-courses', icon: BookOpen },
    { label: 'Kết quả quiz', to: '/student/results', icon: ClipboardCheck },
    { label: 'Danh mục khóa học', to: '/courses', icon: Folder },
    profile('student'),
  ],
  instructor: [
    { label: 'Tổng quan', to: '/instructor/dashboard', icon: LayoutDashboard },
    { label: 'Khóa học', to: instructorCoursesPath, icon: BookOpen },
    {
      label: 'Bài giảng',
      to: instructorCoursesPath + '?view=lessons',
      icon: ListTree,
    },
    {
      label: 'Bài kiểm tra',
      to: instructorCoursesPath + '?view=quizzes',
      icon: ClipboardCheck,
    },
    {
      label: 'Học viên',
      to: instructorCoursesPath + '?view=learners',
      icon: UsersRound,
    },
    {
      label: 'Thống kê',
      to: '/instructor/dashboard?view=stats',
      icon: BarChart3,
    },
    profile('instructor'),
  ],
  admin: [
    { label: 'Tổng quan', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Người dùng', to: '/admin/users', icon: UsersRound },
    {
      label: 'Yêu cầu quản trị',
      to: '/admin/registration-requests',
      icon: UserRound,
    },
    {
      label: 'Giảng viên',
      to: '/admin/users?role=instructor',
      icon: GraduationCap,
    },
    { label: 'Khóa học chờ duyệt', to: '/admin/courses', icon: ClipboardCheck },
    { label: 'Danh mục', to: '/admin/categories', icon: Folder },
    { label: 'Thống kê', to: '/admin/dashboard?view=stats', icon: BarChart3 },
    profile('admin'),
  ],
} satisfies Record<string, readonly SidebarItem[]>;

const portalNames = {
  student: 'Khu vực học tập',
  instructor: 'Không gian giảng dạy',
  admin: 'Quản trị LearnHub',
};

interface PortalProps {
  actions?: ReactNode;
  background?: ReactNode;
  profileIcon?: ReactNode;
  children: ReactNode;
}

function PortalLayout({
  role,
  actions,
  background,
  profileIcon,
  children,
}: PortalProps & { role: keyof typeof portalItems }) {
  const { pathname, search } = useLocation();
  const items = profileIcon
    ? portalItems[role].map((item) =>
        item.to === `/${role}/profile`
          ? { ...item, visual: profileIcon }
          : item,
      )
    : portalItems[role];
  const current =
    getSidebarItem(items, pathname, search) ??
    items.find(({ to }) => pathname.startsWith(to.split('?')[0] + '/'));
  const title = current?.label ?? portalNames[role];
  return (
    <DashboardLayout
      portal={role}
      items={items}
      navigationLabel={portalNames[role]}
      breadcrumbs={[{ label: 'Trang chủ', to: '/' }, { label: title }]}
      actions={actions}
      background={background}
      navigationAction={
        role === 'instructor' && (
          <Button asChild className="w-full">
            <Link to={createCoursePath}>
              <Plus aria-hidden="true" className="size-4" />
              Khóa học mới
            </Link>
          </Button>
        )
      }
    >
      {children}
    </DashboardLayout>
  );
}

export function StudentLayout(props: PortalProps) {
  return <PortalLayout {...props} role="student" />;
}

export function InstructorLayout(props: PortalProps) {
  return <PortalLayout {...props} role="instructor" />;
}

export function AdminLayout(props: PortalProps) {
  return <PortalLayout {...props} role="admin" />;
}

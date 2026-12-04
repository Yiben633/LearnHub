import { Outlet } from 'react-router';

import { PublicFrame } from './public-frame';

const authLinks = [
  { to: '/courses', label: 'Khóa học' },
  { to: '/login', label: 'Đăng nhập' },
];

export function AuthLayout() {
  return (
    <PublicFrame links={authLinks} account>
      <Outlet />
    </PublicFrame>
  );
}

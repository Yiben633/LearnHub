import type { PropsWithChildren } from 'react';
import { Outlet } from 'react-router';

import { PublicFrame } from './public-frame.tsx';

const authLinks = [
  { to: '/courses', label: 'Khóa học' },
  { to: '/login', label: 'Đăng nhập' },
];

export function AuthLayout() {
  return (
    <AuthFrame>
      <Outlet />
    </AuthFrame>
  );
}

export function AuthFrame({ children }: PropsWithChildren) {
  return (
    <PublicFrame links={authLinks} account>
      {children}
    </PublicFrame>
  );
}

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { MemoryRouter, useLocation } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AppRoutes } from '@/app/router/app-routes';

import { AuthProvider } from './auth-provider';
import { intendedDestination } from './redirects';
import type { AuthEvent, AuthService, Identity } from './services/auth-service';
import type { Profile, UserRole } from './services/profile-service';

function fixtures(role: UserRole = 'student', initial = false, manual = false) {
  let listener: ((event: AuthEvent, user: Identity | null) => void) | undefined;
  const account = { id: `id-${role}`, email: `${role}@example.test` };
  const profile: Profile = {
    ...account,
    displayName: 'Người dùng kiểm thử',
    role,
    avatarUrl: null,
  };
  const emit = (event: AuthEvent, user: Identity | null) =>
    listener?.(event, user);
  const unsubscribe = vi.fn();
  const service = {
    subscribe: vi.fn<AuthService['subscribe']>((next) => {
      listener = next;
      if (!manual) emit('INITIAL_SESSION', initial ? account : null);
      return () => {
        if (listener === next) listener = undefined;
        unsubscribe();
      };
    }),
    getProfile: vi.fn<AuthService['getProfile']>().mockResolvedValue(profile),
    signIn: vi.fn<AuthService['signIn']>().mockResolvedValue(account),
    signUp: vi.fn<AuthService['signUp']>().mockResolvedValue(null),
    signOut: vi.fn<AuthService['signOut']>().mockImplementation(async () => {
      emit('SIGNED_OUT', null);
    }),
    exchange: vi.fn<AuthService['exchange']>().mockResolvedValue(account),
    sendRecovery: vi
      .fn<AuthService['sendRecovery']>()
      .mockResolvedValue(undefined),
    updatePassword: vi
      .fn<AuthService['updatePassword']>()
      .mockResolvedValue(undefined),
    updateDisplayName: vi
      .fn<AuthService['updateDisplayName']>()
      .mockImplementation(async (name) => ({ ...profile, displayName: name })),
  } satisfies AuthService;
  return { service, account, profile, emit, unsubscribe };
}

function LocationProbe() {
  const { pathname, search } = useLocation();
  return (
    <output data-testid="route">
      {pathname}
      {search}
    </output>
  );
}

function mount(
  path: string,
  service: AuthService | null,
  recoveryEnabled = false,
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const result = render(
    <StrictMode>
      <MemoryRouter initialEntries={[path]}>
        <QueryClientProvider client={queryClient}>
          <AuthProvider service={service} recoveryEnabled={recoveryEnabled}>
            <AppRoutes />
            <LocationProbe />
          </AuthProvider>
        </QueryClientProvider>
      </MemoryRouter>
    </StrictMode>,
  );
  return { ...result, queryClient };
}

function pending<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

beforeEach(() => window.sessionStorage.clear());

describe('Phase 05 account flow', () => {
  it('hides protected content until both SDK restore and the server profile finish', async () => {
    const { service, account, profile, emit, unsubscribe } = fixtures(
      'student',
      true,
      true,
    );
    const response = pending<Profile>();
    service.getProfile.mockReturnValueOnce(response.promise);
    const view = mount('/student/dashboard', service);
    expect(
      screen.getByRole('heading', { name: 'Đang xác thực' }),
    ).toBeInTheDocument();
    act(() => emit('INITIAL_SESSION', account));
    expect(screen.queryByText(/Xin chào/)).not.toBeInTheDocument();
    await act(async () => {
      response.resolve(profile);
    });
    expect(
      await screen.findByRole('heading', { name: 'Tổng quan học viên' }),
    ).toBeInTheDocument();
    view.unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(
      service.subscribe.mock.calls.length,
    );
  });

  it.each([
    ['student', 'Tổng quan học viên'],
    ['instructor', 'Tổng quan giảng viên'],
    ['admin', 'Tổng quan quản trị'],
  ] as const)(
    'allows an existing %s to enter the matching route directly',
    async (role, title) => {
      mount(`/${role}`, fixtures(role, true).service);
      expect(
        await screen.findByRole('heading', { name: title }, { timeout: 3000 }),
      ).toBeInTheDocument();
      expect(screen.getByTestId('route')).toHaveTextContent(
        `/${role}/dashboard`,
      );
    },
  );

  it('uses 403 for the wrong role and 404 for unknown protected-looking routes', async () => {
    const view = mount('/admin/dashboard', fixtures('student', true).service);
    expect(
      await screen.findByRole('heading', {
        name: 'Bạn không có quyền truy cập',
      }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('route')).toHaveTextContent('/403');
    view.unmount();
    mount('/admin/unknown', fixtures('student').service);
    expect(
      screen.getByRole('heading', { name: 'Không tìm thấy trang' }),
    ).toBeInTheDocument();
  });

  it('validates login input, disables submission while waiting and resumes an allowed route', async () => {
    const { service, account } = fixtures('student');
    const signIn = pending<Identity>();
    service.signIn.mockReturnValueOnce(signIn.promise);
    mount('/profile?tab=details', service);
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Đăng nhập' }));
    expect(
      await screen.findByText('Nhập địa chỉ email hợp lệ.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Nhập mật khẩu.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveFocus();
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(
      'Nhập địa chỉ email hợp lệ.',
    );
    expect(service.signIn).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText('Email'), 'student@example.test');
    await user.type(screen.getByLabelText('Mật khẩu'), 'synthetic-login-value');
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(
      await screen.findByRole('button', { name: 'Đang đăng nhập…' }),
    ).toBeDisabled();
    await act(async () => {
      signIn.resolve(account);
    });
    expect(
      await screen.findByRole('heading', { name: 'Hồ sơ cá nhân' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('route')).toHaveTextContent(
      '/profile?tab=details',
    );
  });

  it('allows editing the display name only and cancels private queries on logout', async () => {
    const { service, account } = fixtures('student', true);
    const { queryClient } = mount('/profile', service);
    const name = await screen.findByLabelText('Tên hiển thị');
    const user = userEvent.setup();
    expect(screen.getByLabelText('Email')).toHaveAttribute('readonly');
    await user.clear(name);
    await user.type(name, 'Tên mới');
    await user.click(screen.getByRole('button', { name: 'Lưu hồ sơ' }));
    await waitFor(() =>
      expect(service.updateDisplayName).toHaveBeenCalledWith('Tên mới'),
    );
    const privateKey = ['account', account.id, 'lesson'] as const;
    const abort = vi.fn();
    const query = queryClient
      .fetchQuery({
        queryKey: privateKey,
        queryFn: ({ signal }) =>
          new Promise((_, reject) =>
            signal.addEventListener('abort', () => {
              abort();
              reject(signal.reason);
            }),
          ),
      })
      .catch(() => {});
    queryClient.setQueryData(['catalog', 'public'], 'public fixture');
    await user.click(screen.getByRole('button', { name: 'Đăng xuất' }));
    expect(
      await screen.findByRole('heading', { name: 'Đăng nhập' }),
    ).toBeInTheDocument();
    await query;
    expect(abort).toHaveBeenCalledOnce();
    expect(queryClient.getQueriesData({ queryKey: ['account'] })).toEqual([]);
    expect(queryClient.getQueryData(['catalog', 'public'])).toBe(
      'public fixture',
    );
  });

  it('drops a late profile response after switching accounts', async () => {
    const { service, account, profile, emit } = fixtures('student', true, true);
    const stale = pending<Profile>();
    const other = { id: 'second-account', email: 'second@example.test' };
    service.getProfile
      .mockReturnValueOnce(stale.promise)
      .mockResolvedValueOnce({
        ...profile,
        id: other.id,
        displayName: 'Tài khoản thứ hai',
      });
    const { queryClient } = mount('/student/dashboard', service);
    act(() => emit('INITIAL_SESSION', account));
    await waitFor(() => expect(service.getProfile).toHaveBeenCalled());
    act(() => emit('SIGNED_IN', other));
    expect(await screen.findByText(/Tài khoản thứ hai/)).toBeInTheDocument();
    await act(async () => {
      stale.resolve(profile);
    });
    expect(
      queryClient.getQueriesData({ queryKey: ['account', account.id] }),
    ).toEqual([]);
    expect(screen.queryByText(/Người dùng kiểm thử/)).not.toBeInTheDocument();
  });

  it('preserves an unsaved profile edit while refreshing the same role', async () => {
    const { service, account, profile, emit } = fixtures('student', true);
    const { queryClient } = mount('/profile', service);
    const name = await screen.findByLabelText('Tên hiển thị');
    const user = userEvent.setup();
    await user.clear(name);
    await user.type(name, 'Tên chưa lưu');
    const refresh = pending<Profile>();
    service.getProfile.mockReturnValueOnce(refresh.promise);

    act(() => emit('TOKEN_REFRESHED', account));
    await waitFor(() => expect(service.getProfile).toHaveBeenCalledTimes(2));
    expect(screen.getByLabelText('Tên hiển thị')).toHaveValue('Tên chưa lưu');
    await act(async () => {
      refresh.resolve(profile);
    });
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    expect(screen.getByLabelText('Tên hiển thị')).toHaveValue('Tên chưa lưu');
  });

  it('keeps the newer server role when an earlier profile save finishes late', async () => {
    const { service, account, profile, emit } = fixtures('instructor', true);
    const previousSave = pending<Profile>();
    service.updateDisplayName.mockReturnValueOnce(previousSave.promise);
    const { queryClient } = mount('/profile', service);
    const name = await screen.findByLabelText('Tên hiển thị');
    const user = userEvent.setup();
    await user.clear(name);
    await user.type(name, 'Tên đang lưu');
    await user.click(screen.getByRole('button', { name: 'Lưu hồ sơ' }));
    await waitFor(() => expect(service.updateDisplayName).toHaveBeenCalled());
    queryClient.setQueryData(['account', account.id, 'owned-courses'], []);

    service.getProfile.mockResolvedValueOnce({ ...profile, role: 'student' });
    act(() => emit('TOKEN_REFRESHED', account));
    await waitFor(() =>
      expect(
        screen.getAllByRole('link', { name: 'Tổng quan' })[0],
      ).toHaveAttribute('href', '/student/dashboard'),
    );
    await act(async () => {
      previousSave.resolve({ ...profile, displayName: 'Tên đang lưu' });
    });
    expect(
      screen.getAllByRole('link', { name: 'Tổng quan' })[0],
    ).toHaveAttribute('href', '/student/dashboard');
    expect(
      queryClient.getQueryData(['account', account.id, 'owned-courses']),
    ).toBeUndefined();
  });

  it('evicts private data when an established account enters recovery', async () => {
    const { service, account, emit } = fixtures('student', true);
    const { queryClient } = mount('/student/dashboard', service, true);
    await screen.findByRole('heading', { name: 'Tổng quan học viên' });
    queryClient.setQueryData(['account', account.id, 'results'], []);

    act(() => emit('PASSWORD_RECOVERY', account));
    expect(
      await screen.findByRole('heading', { name: 'Đặt lại mật khẩu' }),
    ).toBeInTheDocument();
    expect(queryClient.getQueriesData({ queryKey: ['account'] })).toEqual([]);
  });

  it('shows email confirmation instructions without guessing an authenticated session', async () => {
    const { service } = fixtures('student');
    mount('/register', service);
    const user = userEvent.setup();
    await user.type(
      await screen.findByLabelText('Tên hiển thị'),
      'Học viên mới',
    );
    await user.type(screen.getByLabelText('Email'), 'new@example.test');
    await user.type(
      screen.getByLabelText('Mật khẩu'),
      'synthetic-register-value',
    );
    await user.click(
      screen.getByRole('button', { name: 'Tạo tài khoản học viên' }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Kiểm tra email' }),
    ).toBeInTheDocument();
    expect(service.signUp).toHaveBeenCalledWith({
      email: 'new@example.test',
      displayName: 'Học viên mới',
      password: 'synthetic-register-value',
    });
    expect(service.getProfile).not.toHaveBeenCalled();
  });

  it('exchanges the recovery code once and gives only the recovery form', async () => {
    const { service, account, emit } = fixtures('student');
    service.exchange.mockImplementationOnce(async () => {
      await Promise.resolve();
      emit('PASSWORD_RECOVERY', account);
      return account;
    });
    mount(
      '/auth/callback?code=synthetic-code&sb_flow_id=synthetic-flow',
      service,
      true,
    );
    expect(
      await screen.findByRole('heading', { name: 'Đặt lại mật khẩu' }),
    ).toBeInTheDocument();
    expect(service.exchange).toHaveBeenCalledExactlyOnceWith(
      'synthetic-code',
      'synthetic-flow',
    );
    expect(service.getProfile).not.toHaveBeenCalled();
  });

  it('explains missing Auth configuration on a direct callback URL', () => {
    mount('/auth/callback?code=synthetic-code', null);
    expect(
      screen.getByRole('heading', { name: 'Chưa cấu hình xác thực' }),
    ).toBeInTheDocument();
  });

  it('moves focus to the main landmark when opening the profile from a dashboard', async () => {
    mount('/student/dashboard', fixtures('student', true).service);
    const link = await screen.findByRole('link', { name: 'Xem hồ sơ' });
    link.focus();
    await userEvent.setup().keyboard('{Enter}');
    expect(
      await screen.findByRole('heading', { name: 'Hồ sơ cá nhân' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveFocus();
  });
});

describe('intended destination', () => {
  it.each([
    'https://example.test/profile',
    '//example.test',
    '/\\example.test',
    '/%2Fexample.test',
    '/admin/dashboard',
    '/student/missing',
    '/auth/callback',
  ])('ignores %s after student login', (next) =>
    expect(intendedDestination({ next }, 'student')).toBe('/student/dashboard'),
  );
  it('preserves the query on an implemented protected route', () => {
    expect(
      intendedDestination({ next: '/profile?tab=details#title' }, 'student'),
    ).toBe('/profile?tab=details#title');
  });
});

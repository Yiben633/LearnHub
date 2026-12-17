import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { BrowserRouter, Link, MemoryRouter, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AppRoutes } from '@/app/router/app-routes';
import '@/features/admin/admin-dashboard';
import '@/features/instructor/instructor-pages';
import '@/features/lessons/pages/student-pages';
import '@/features/profile/profile-page';

// Warm the real lazy screens before measuring auth and navigation behavior.
import './pages/auth-pages';
import './pages/confirm-signup-page';
import './pages/registration-page';
import './pages/instructor-registration';
import './pages/password-recovery-pages';
import './pages/recovery-link-page';
import './pages/pending-approval-page';
import './pages/profile-page';

import { AuthProvider } from './auth-provider';
import { AppError } from '@/services/app-error';
import { intendedDestination } from './redirects';
import {
  AuthFormError,
  type AuthEvent,
  type AuthService,
  type Identity,
} from './services/auth-service';
import type { Profile, UserRole } from './services/profile-service';
import { rememberSignupEmail } from './signup-email';

afterEach(() => vi.unstubAllGlobals());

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
    signUp: vi.fn<AuthService['signUp']>().mockResolvedValue(undefined),
    signOut: vi.fn<AuthService['signOut']>().mockImplementation(async () => {
      emit('SIGNED_OUT', null);
    }),
    exchange: vi.fn<AuthService['exchange']>().mockResolvedValue({
      user: account,
      recovery: false,
    }),
    confirmSignup: vi
      .fn<AuthService['confirmSignup']>()
      .mockResolvedValue(account),
    verifySignupCode: vi
      .fn<AuthService['verifySignupCode']>()
      .mockResolvedValue(account),
    resendSignupEmail: vi
      .fn<AuthService['resendSignupEmail']>()
      .mockResolvedValue(undefined),
    sendRecovery: vi
      .fn<AuthService['sendRecovery']>()
      .mockResolvedValue(undefined),
    verifyRecovery: vi
      .fn<AuthService['verifyRecovery']>()
      .mockResolvedValue(account),
    verifyRecoveryCode: vi
      .fn<AuthService['verifyRecoveryCode']>()
      .mockResolvedValue(account),
    currentUser: vi.fn<AuthService['currentUser']>().mockResolvedValue(account),
    sendProfileRecovery: vi
      .fn<AuthService['sendProfileRecovery']>()
      .mockResolvedValue(undefined),
    updatePassword: vi
      .fn<AuthService['updatePassword']>()
      .mockResolvedValue(undefined),
    updateDisplayName: vi
      .fn<AuthService['updateDisplayName']>()
      .mockImplementation(async (name) => ({ ...profile, displayName: name })),
    readPrivateProfile: vi
      .fn<AuthService['readPrivateProfile']>()
      .mockResolvedValue({
        id: account.id,
        role,
        avatarPath: null,
        coverPath: null,
        details: {},
        stats: {},
      }),
    savePrivateProfile: vi
      .fn<AuthService['savePrivateProfile']>()
      .mockImplementation(async (_, values) => ({
        ...profile,
        displayName: values.displayName,
      })),
    signProfileMedia: vi.fn(),
    saveProfileMedia: vi.fn(),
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

it('sends a profile recovery code before closing the portal session', async () => {
  const { service, account } = fixtures('student', true);
  mount('/student/profile', service, true);

  await userEvent.click(
    await screen.findByRole('button', { name: 'Đổi mật khẩu' }),
  );
  await waitFor(() => expect(service.signOut).toHaveBeenCalledWith('local'));
  expect(service.sendProfileRecovery).toHaveBeenCalledWith(account);
  expect(
    await screen.findByRole('heading', { name: 'Xác minh email' }),
  ).toBeVisible();
  expect(screen.getByTestId('route')).toHaveTextContent('/forgot-password');
  await userEvent.type(screen.getByLabelText('Mã xác nhận'), '00123456');
  await userEvent.click(screen.getByRole('button', { name: 'Xác minh mã' }));
  expect(service.verifyRecoveryCode).toHaveBeenCalledExactlyOnceWith(
    account.email,
    '00123456',
    account.id,
  );
});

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
  it('keeps one static background across dashboard and profile without the old motion switch', async () => {
    const { service } = fixtures('student', true);
    const view = mount('/student/dashboard', service);
    await screen.findByRole('heading', { name: /Chào/ });
    const layer = view.container.querySelector('.authenticated-background');
    expect(layer).toHaveAttribute('aria-hidden', 'true');
    expect(
      screen.queryByRole('switch', { name: /Chuyển động nền/ }),
    ).toBeNull();
    await userEvent.click(screen.getByRole('link', { name: 'Hồ sơ' }));
    expect(
      await screen.findByRole('heading', { name: 'Hồ sơ cá nhân' }),
    ).toBeVisible();
    expect(
      view.container.querySelectorAll('.authenticated-background'),
    ).toHaveLength(1);
    expect(view.container.querySelector('.authenticated-background')).toBe(
      layer,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }));
    expect(
      await screen.findByRole('heading', { name: 'Đăng nhập' }),
    ).toBeVisible();
    expect(
      view.container.querySelector('.authenticated-background'),
    ).toBeNull();
  });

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
    expect(
      screen.queryByText(/tiếp tục lộ trình học hôm nay/),
    ).not.toBeInTheDocument();
    await act(async () => {
      response.resolve(profile);
      await vi.dynamicImportSettled();
    });
    expect(
      await screen.findByRole('heading', {
        name: /^Chào .*, tiếp tục lộ trình học hôm nay$/,
      }),
    ).toBeInTheDocument();
    view.unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(
      service.subscribe.mock.calls.length,
    );
  });

  it('keeps the login description mounted while restoring an anonymous session', async () => {
    const { service, emit } = fixtures('student', false, true);
    mount('/login', service);

    const heading = screen.getByRole('heading', { name: 'Đăng nhập' });
    const descriptionText =
      'Dùng email và mật khẩu để truy cập tài khoản LearnHub.';
    const description = screen.getByText(descriptionText);
    expect(screen.queryByRole('textbox', { name: 'Email' })).toBeNull();
    act(() => emit('INITIAL_SESSION', null));

    expect(await screen.findByRole('textbox', { name: 'Email' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Đăng nhập' })).toBe(heading);
    expect(screen.getByText(descriptionText)).toBe(description);
  });

  it.each([
    ['student', /^Chào .*, tiếp tục lộ trình học hôm nay$/],
    ['instructor', 'Bảng điều khiển Giảng viên'],
    ['admin', 'Bảng điều khiển hệ thống'],
  ] as const)(
    'allows an existing %s to enter the matching route directly',
    async (role, title) => {
      await act(async () => {
        mount(`/${role}`, fixtures(role, true).service);
        await vi.dynamicImportSettled();
      });
      expect(
        await screen.findByRole('heading', { name: title }),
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
    expect(screen.getByRole('link', { name: 'Về tổng quan' })).toHaveAttribute(
      'href',
      '/student/dashboard',
    );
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
      '/student/profile?tab=details',
    );
  });

  it('explains where to complete confirmation when sign-in returns an unconfirmed email', async () => {
    vi.stubGlobal('__LEARNHUB_AUTH_GMAIL_INBOX_ENABLED__', true);
    const { service } = fixtures('student');
    service.signIn.mockRejectedValueOnce(
      new AuthFormError(
        null,
        'Vui lòng xác nhận email trước khi đăng nhập.',
        'email_not_confirmed',
      ),
    );
    mount('/login', service);
    const user = userEvent.setup();
    await user.type(
      await screen.findByLabelText('Email'),
      'student@example.test',
    );
    await user.type(screen.getByLabelText('Mật khẩu'), 'synthetic-login-value');
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Vui lòng xác nhận email trước khi đăng nhập.',
    );
    expect(screen.getByRole('link', { name: 'Gmail' })).toHaveAttribute(
      'href',
      'https://mail.google.com/',
    );
    expect(
      screen.getByText('Mở liên kết xác nhận trong tab đã đăng ký.'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('route')).toHaveTextContent('/login');
  });

  it('saves the editable profile without changing its identity and cancels private queries on logout', async () => {
    const { service, account } = fixtures('student', true);
    const { queryClient } = mount('/profile', service);
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Sửa hồ sơ' }));
    const name = screen.getByLabelText('Tên hiển thị');
    expect(screen.getByLabelText('Email')).toHaveAttribute('readonly');
    await user.clear(name);
    await user.type(name, 'Tên mới');
    await user.click(screen.getByRole('button', { name: 'Lưu hồ sơ' }));
    await waitFor(() =>
      expect(service.savePrivateProfile).toHaveBeenCalledWith(
        'student',
        expect.objectContaining({ displayName: 'Tên mới' }),
      ),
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

  it('keeps the administrator profile limited to avatar and verified email', async () => {
    const { service, account } = fixtures('admin', true);
    mount('/profile', service, true);
    expect(
      await screen.findByRole('button', { name: 'Đổi ảnh đại diện' }),
    ).toBeVisible();
    expect(screen.getByTestId('route')).toHaveTextContent('/admin/profile');
    expect(
      screen.queryByRole('link', { name: 'Yêu cầu quản trị' }),
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveValue(account.email);
    expect(
      screen.queryByRole('button', { name: 'Sửa hồ sơ' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Đổi ảnh bìa' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Người dùng kiểm thử')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Đổi mật khẩu' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Đổi mật khẩu' }));
    await waitFor(() => expect(service.sendProfileRecovery).toHaveBeenCalled());
    expect(
      await screen.findByRole('heading', { name: 'Xác minh email' }),
    ).toBeVisible();
    expect(screen.getByTestId('route')).toHaveTextContent('/forgot-password');
    expect(service.signOut).toHaveBeenCalledExactlyOnceWith('local');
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

  it.each([
    ['ACCOUNT_BLOCKED', '/account-blocked', 'Tài khoản bị khóa'],
    ['EMAIL_UNVERIFIED', '/login', 'Cần xác nhận email'],
    ['PROFILE_MISSING', '/student/dashboard', 'Chưa tải được hồ sơ'],
    ['FORBIDDEN', '/student/dashboard', 'Chưa tải được hồ sơ'],
  ] as const)(
    'fails closed for %s without exposing the portal',
    async (code, route, heading) => {
      const { service } = fixtures('student', true);
      service.getProfile.mockRejectedValueOnce(new AppError(code));
      const { container } = mount('/student/dashboard', service);
      expect(
        await screen.findByRole('heading', { name: heading }),
      ).toBeVisible();
      expect(screen.getByTestId('route')).toHaveTextContent(route);
      expect(container.querySelector('[data-portal]')).toBeNull();
    },
  );

  it('evicts private cache when the verified session expires', async () => {
    const { service, account, emit } = fixtures('student', true);
    const { queryClient } = mount('/student/dashboard', service);
    await screen.findByRole('heading', {
      name: /^Chào .*, tiếp tục lộ trình học hôm nay$/,
    });
    queryClient.setQueryData(
      ['account', account.id, 'private-fixture'],
      'private',
    );
    service.getProfile.mockRejectedValueOnce(new AppError('UNAUTHENTICATED'));
    act(() => emit('TOKEN_REFRESHED', account));
    expect(
      await screen.findByRole('heading', { name: 'Đăng nhập' }),
    ).toBeVisible();
    await waitFor(() =>
      expect(service.signOut).toHaveBeenCalledExactlyOnceWith('local'),
    );
    expect(queryClient.getQueriesData({ queryKey: ['account'] })).toEqual([]);
  });

  it('revalidates browser history restores before keeping the previous role', async () => {
    const { service, profile } = fixtures('instructor', true);
    const refresh = pending<Profile>();
    const { container, queryClient } = mount('/instructor/dashboard', service);
    await screen.findByRole('heading', { name: 'Bảng điều khiển Giảng viên' });
    const privateKey = ['account', profile.id, 'private-fixture'] as const;
    queryClient.setQueryData(privateKey, 'private');
    service.getProfile.mockReturnValueOnce(refresh.promise);
    const restored = new Event('pageshow');
    Object.defineProperty(restored, 'persisted', { value: true });
    act(() => window.dispatchEvent(restored));
    expect(
      screen.getByRole('heading', { name: 'Đang xác thực' }),
    ).toBeVisible();
    expect(container.querySelector('[data-portal]')).toBeNull();
    expect(queryClient.getQueryData(privateKey)).toBeUndefined();
    await act(async () => refresh.resolve({ ...profile, role: 'student' }));
    expect(
      await screen.findByRole('heading', {
        name: 'Bạn không có quyền truy cập',
      }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Về tổng quan' })).toHaveAttribute(
      'href',
      '/student/dashboard',
    );
    expect(service.getProfile).toHaveBeenCalledTimes(2);
  });

  it('ignores stale SDK refresh notifications while logout is pending', async () => {
    const { service, account, emit } = fixtures('student', true);
    const request = pending<void>();
    service.signOut.mockReturnValueOnce(request.promise);
    const { queryClient } = mount('/profile', service);
    await screen.findByRole('heading', { name: 'Hồ sơ cá nhân' });
    queryClient.setQueryData(
      ['account', account.id, 'private-fixture'],
      'private',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }));
    await waitFor(() => expect(service.signOut).toHaveBeenCalledOnce());
    act(() => emit('TOKEN_REFRESHED', account));
    expect(
      screen.queryByRole('heading', { name: 'Hồ sơ cá nhân' }),
    ).not.toBeInTheDocument();
    expect(service.getProfile).toHaveBeenCalledOnce();
    await act(async () => request.resolve());
    expect(
      await screen.findByRole('heading', { name: 'Đăng nhập' }),
    ).toBeVisible();
    expect(queryClient.getQueriesData({ queryKey: ['account'] })).toEqual([]);
  });

  it('preserves an unsaved profile edit while refreshing the same role', async () => {
    const { service, account, profile, emit } = fixtures('student', true);
    const { queryClient } = mount('/profile', service);
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Sửa hồ sơ' }));
    const name = screen.getByLabelText('Tên hiển thị');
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
    service.savePrivateProfile.mockReturnValueOnce(previousSave.promise);
    const { queryClient } = mount('/profile', service);
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Sửa hồ sơ' }));
    const name = screen.getByLabelText('Tên hiển thị');
    await user.clear(name);
    await user.type(name, 'Tên đang lưu');
    await user.click(screen.getByRole('button', { name: 'Lưu hồ sơ' }));
    await waitFor(() => expect(service.savePrivateProfile).toHaveBeenCalled());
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
    await screen.findByRole('heading', {
      name: /^Chào .*, tiếp tục lộ trình học hôm nay$/,
    });
    queryClient.setQueryData(['account', account.id, 'results'], []);

    act(() => emit('PASSWORD_RECOVERY', account));
    expect(
      await screen.findByRole('heading', { name: 'Đặt lại mật khẩu' }),
    ).toBeInTheDocument();
    expect(queryClient.getQueriesData({ queryKey: ['account'] })).toEqual([]);
  });

  it.each([
    ['/register/student', 'student', 'Tạo tài khoản học viên'],
    ['/register/instructor', 'instructor', 'Tạo tài khoản giảng viên'],
  ])(
    'submits %s once with its own intent, then shows check email',
    async (path, intent, button) => {
      const { service } = fixtures('student');
      const request = pending<void>();
      service.signUp.mockReturnValueOnce(request.promise);
      mount(path, service, true);
      const user = userEvent.setup();
      await user.type(await screen.findByLabelText('Gmail'), 'New@GMAIL.COM');
      if (intent === 'admin')
        expect(screen.queryByLabelText('Họ và tên')).not.toBeInTheDocument();
      else await user.type(screen.getByLabelText('Họ và tên'), 'Học viên mới');
      await user.type(
        screen.getByLabelText('Mật khẩu LearnHub', { selector: 'input' }),
        'synthetic-register-value',
      );
      await user.type(
        screen.getByLabelText('Xác nhận mật khẩu'),
        'synthetic-register-value',
      );
      if (intent === 'instructor') {
        await user.type(
          screen.getByLabelText('Chuyên môn', { exact: false }),
          'React',
        );
      }
      const submit = screen.getByRole('button', { name: button });
      await user.click(screen.getByRole('checkbox'));
      const form = submit.closest('form');
      if (!form) throw new Error('Expected registration form');
      fireEvent.submit(form);
      fireEvent.submit(form);
      expect(
        await screen.findByRole('button', { name: 'Đang gửi…' }),
      ).toBeDisabled();
      expect(service.signUp).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          intent,
          email: 'new@gmail.com',
          ...(intent !== 'admin' && { displayName: 'Học viên mới' }),
          password: 'synthetic-register-value',
          acceptedTerms: true,
          ...(intent === 'instructor' && { specialty: 'React' }),
        }),
      );
      expect(service.signUp.mock.calls[0]?.[0]).not.toHaveProperty(
        'confirmPassword',
      );
      await act(async () => request.resolve());
      expect(
        await screen.findByRole('heading', { name: 'Nhập mã đăng ký' }),
      ).toBeInTheDocument();
      expect(screen.getByText('new@gmail.com')).toBeInTheDocument();
      expect(screen.getByTestId('route')).toHaveTextContent(
        '/auth/check-email',
      );
      await waitFor(() =>
        expect(screen.getByText(/mã đăng ký sẽ đến/)).toHaveFocus(),
      );
      expect(
        screen.getByRole('link', { name: 'Quên mật khẩu?' }),
      ).toBeVisible();
      expect(service.getProfile).not.toHaveBeenCalled();
    },
  );

  it('grants access only after refreshing an approved server profile', async () => {
    const { service, profile } = fixtures('admin', true);
    service.getProfile.mockRejectedValue(new AppError('ADMIN_REQUEST_PENDING'));
    mount('/admin/dashboard', service);
    expect(
      await screen.findByRole('heading', { name: 'Yêu cầu đang chờ duyệt' }),
    ).toBeVisible();
    expect(
      screen.queryByRole('heading', { name: 'Bảng điều khiển hệ thống' }),
    ).not.toBeInTheDocument();
    service.getProfile.mockResolvedValue(profile);
    await userEvent.click(
      screen.getByRole('button', { name: 'Làm mới trạng thái' }),
    );
    await waitFor(() =>
      expect(screen.getByTestId('route')).toHaveTextContent('/admin/dashboard'),
    );
  });

  it('keeps a rejected applicant out and lets them sign out', async () => {
    const { service } = fixtures('admin', true);
    service.getProfile.mockRejectedValue(
      new AppError('ADMIN_REQUEST_REJECTED'),
    );
    mount('/admin/dashboard', service);
    expect(
      await screen.findByRole('heading', { name: 'Yêu cầu đã bị từ chối' }),
    ).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }));
    expect(
      await screen.findByRole('heading', { name: 'Đăng nhập' }),
    ).toBeVisible();
    expect(service.signOut).toHaveBeenCalledOnce();
  });

  it('validates the Gmail boundary and confirmation, supports visibility, and shows a safe request error', async () => {
    const { service } = fixtures();
    service.signUp.mockRejectedValueOnce(new AppError('NETWORK'));
    mount('/register/student', service);
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Họ và tên'), 'Học viên mới');
    const email = screen.getByLabelText('Gmail');
    const password = screen.getByLabelText('Mật khẩu LearnHub', {
      selector: 'input',
    });
    const confirmation = screen.getByLabelText('Xác nhận mật khẩu');
    await user.type(email, 'new@gmail.com.example.test');
    await user.type(password, 'synthetic-register-value');
    await user.type(confirmation, 'different-password');
    const toggle = screen.getByRole('button', {
      name: 'Hiện mật khẩu LearnHub',
    });
    await user.click(toggle);
    expect(password).toHaveAttribute('type', 'text');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(password).toHaveAttribute('type', 'password');
    const submit = screen.getByRole('button', {
      name: 'Tạo tài khoản học viên',
    });
    await user.click(submit);
    expect(await screen.findByText('Dùng địa chỉ @gmail.com.')).toBeVisible();
    expect(confirmation).toHaveAccessibleDescription('Hai mật khẩu chưa khớp.');
    expect(service.signUp).not.toHaveBeenCalled();
    await user.clear(email);
    await user.type(email, 'new@gmail.com');
    await user.clear(confirmation);
    await user.type(confirmation, 'synthetic-register-value');
    await user.click(screen.getByRole('checkbox'));
    await user.click(submit);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Không thể kết nối.',
    );
    expect(submit).toBeEnabled();
  });

  it('exchanges recovery once, rejects repeat submissions and retries only sign-out', async () => {
    const { service, account, emit } = fixtures('student');
    service.signOut.mockRejectedValueOnce(new AppError('NETWORK'));
    service.exchange.mockImplementationOnce(async () => {
      await Promise.resolve();
      emit('PASSWORD_RECOVERY', account);
      return { user: account, recovery: true };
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
    const user = userEvent.setup();
    const passwordInput = screen.getByLabelText('Mật khẩu mới', {
      exact: true,
    });
    const confirmationInput = screen.getByLabelText('Xác nhận mật khẩu mới');
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(confirmationInput).toHaveAttribute('type', 'password');
    await user.click(
      screen.getByRole('button', { name: 'Hiện hoặc ẩn mật khẩu mới' }),
    );
    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(confirmationInput).toHaveAttribute('type', 'password');
    await user.type(passwordInput, 'new-synthetic-password');
    await user.type(
      screen.getByLabelText('Xác nhận mật khẩu mới'),
      'new-synthetic-password',
    );
    const form = screen
      .getByRole('button', { name: 'Cập nhật mật khẩu' })
      .closest('form');
    if (!form) throw new Error('Expected the password reset form');
    fireEvent.submit(form);
    fireEvent.submit(form);
    await user.click(
      await screen.findByRole('button', { name: 'Thử kết thúc phiên lại' }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Đăng nhập' }),
    ).toBeVisible();
    expect(service.updatePassword).toHaveBeenCalledExactlyOnceWith(
      'new-synthetic-password',
    );
    expect(service.signOut.mock.calls).toEqual([['global'], ['global']]);
  });

  it('keeps recovery code entry in the same tab and verifies leading zeroes once', async () => {
    const { service, account } = fixtures('student');
    mount('/forgot-password', service, true);
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Email'), account.email);
    await user.click(screen.getByRole('button', { name: 'Gửi mã xác nhận' }));
    expect(
      await screen.findByRole('heading', { name: 'Xác minh email' }),
    ).toBeVisible();
    expect(screen.getByTestId('route')).toHaveTextContent('/forgot-password');
    const code = screen.getByLabelText('Mã xác nhận');
    fireEvent.paste(code, {
      clipboardData: { getData: () => '00 123456' },
    });
    expect(code).toHaveValue('00123456');
    const verify = screen.getByRole('button', { name: 'Xác minh mã' });
    await user.click(verify);
    expect(service.verifyRecoveryCode).toHaveBeenCalledExactlyOnceWith(
      account.email,
      '00123456',
      undefined,
    );
    expect(
      await screen.findByRole('heading', { name: 'Đặt lại mật khẩu' }),
    ).toBeVisible();
    expect(screen.getByTestId('route')).toHaveTextContent('/reset-password');
  });

  it('accepts an eight-digit provider recovery code without dropping leading zeroes', async () => {
    const { service, account } = fixtures('student');
    mount('/forgot-password', service, true);
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Email'), account.email);
    await user.click(screen.getByRole('button', { name: 'Gửi mã xác nhận' }));
    const code = await screen.findByLabelText('Mã xác nhận');
    fireEvent.paste(code, { clipboardData: { getData: () => '00 123456' } });
    expect(code).toHaveValue('00123456');
    await user.click(screen.getByRole('button', { name: 'Xác minh mã' }));
    expect(service.verifyRecoveryCode).toHaveBeenCalledExactlyOnceWith(
      account.email,
      '00123456',
      undefined,
    );
    expect(
      await screen.findByRole('heading', { name: 'Đặt lại mật khẩu' }),
    ).toBeVisible();
  });

  it('rejects malformed paste and an invalid code without opening reset', async () => {
    const { service, account } = fixtures('student');
    service.verifyRecoveryCode.mockRejectedValueOnce(
      new AuthFormError(null, 'Mã không hợp lệ hoặc đã hết hạn.'),
    );
    mount('/forgot-password', service, true);
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Email'), account.email);
    await user.click(screen.getByRole('button', { name: 'Gửi mã xác nhận' }));
    const code = await screen.findByLabelText('Mã xác nhận');
    fireEvent.paste(code, { clipboardData: { getData: () => '12x34567' } });
    expect(code).toHaveValue('');
    expect(service.verifyRecoveryCode).not.toHaveBeenCalled();
    await user.type(code, '123456');
    expect(screen.getByRole('button', { name: 'Xác minh mã' })).toBeDisabled();
    fireEvent.submit(code.closest('form')!);
    expect(service.verifyRecoveryCode).not.toHaveBeenCalled();
    await user.type(code, '78');
    await user.click(screen.getByRole('button', { name: 'Xác minh mã' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Mã không hợp lệ',
    );
    expect(screen.getByTestId('route')).toHaveTextContent('/forgot-password');
  });

  it('rejects long pasted codes instead of truncating them', async () => {
    const { service, account } = fixtures('student');
    mount('/forgot-password', service, true);
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Email'), account.email);
    await user.click(screen.getByRole('button', { name: 'Gửi mã xác nhận' }));
    const code = await screen.findByLabelText('Mã xác nhận');
    fireEvent.paste(code, { clipboardData: { getData: () => '001234567' } });
    expect(code).toHaveValue('');
    expect(screen.getByRole('alert')).toHaveTextContent('Dán đúng 8 chữ số');
    expect(service.verifyRecoveryCode).not.toHaveBeenCalled();
  });

  it('requires a user action and a Supabase recovery verification before showing reset', async () => {
    const { service } = fixtures('student');
    mount(
      '/auth/recovery#token_hash=abcdefghijklmnopqrstuv&type=recovery',
      service,
      true,
    );
    expect(
      await screen.findByRole('heading', { name: 'Xác nhận đặt lại mật khẩu' }),
    ).toBeVisible();
    expect(service.verifyRecovery).not.toHaveBeenCalled();
    await userEvent.click(
      screen.getByRole('button', { name: 'Tiếp tục đặt lại mật khẩu' }),
    );
    expect(service.verifyRecovery).toHaveBeenCalledExactlyOnceWith(
      'abcdefghijklmnopqrstuv',
    );
    expect(
      await screen.findByRole('heading', { name: 'Đặt lại mật khẩu' }),
    ).toBeVisible();
  });

  it('rejects a direct recovery page without a provider link', async () => {
    const { service } = fixtures('student');
    mount('/auth/recovery', service, true);
    expect(
      await screen.findByRole('heading', { name: 'Xác nhận đặt lại mật khẩu' }),
    ).toBeVisible();
    expect(
      screen.queryByRole('button', { name: 'Tiếp tục đặt lại mật khẩu' }),
    ).not.toBeInTheDocument();
    expect(service.verifyRecovery).not.toHaveBeenCalled();
  });

  it('shows the recipient and enforces a resend cooldown without exposing account state', async () => {
    const { service } = fixtures();
    vi.spyOn(Date, 'now').mockReturnValueOnce(Date.now() - 61_000);
    rememberSignupEmail('student@gmail.com');
    mount('/auth/check-email', service);
    const resend = screen.getByRole('button', { name: 'Gửi lại mã' });
    fireEvent.click(resend);
    fireEvent.click(resend);
    expect(
      await screen.findByText(
        'Nếu địa chỉ đủ điều kiện, bạn sẽ nhận được mã mới. Dùng thư mới nhất.',
      ),
    ).toBeVisible();
    expect(service.resendSignupEmail).toHaveBeenCalledExactlyOnceWith(
      'student@gmail.com',
    );
    expect(screen.getByText('student@gmail.com')).toBeVisible();
    expect(screen.getByRole('button', { name: /Gửi lại sau/ })).toBeDisabled();
  });

  it.each(['student', 'instructor'] as const)(
    'verifies %s signup with an eight-digit email code in the same tab',
    async (role) => {
      const { service, account } = fixtures(role);
      rememberSignupEmail(account.email);
      mount('/auth/check-email', service);
      const user = userEvent.setup();
      const code = await screen.findByLabelText('Mã đăng ký');
      await user.type(code, '001234');
      const submit = screen.getByRole('button', {
        name: 'Xác minh mã và vào LearnHub',
      });
      expect(submit).toBeDisabled();
      fireEvent.submit(code.closest('form')!);
      expect(service.verifySignupCode).not.toHaveBeenCalled();
      fireEvent.paste(code, { clipboardData: { getData: () => '00 123456' } });
      expect(code).toHaveValue('00123456');
      await user.click(submit);
      expect(service.verifySignupCode).toHaveBeenCalledExactlyOnceWith(
        account.email,
        '00123456',
        expect.any(AbortSignal),
      );
      await waitFor(() =>
        expect(screen.getByTestId('route')).toHaveTextContent(
          role === 'student' ? '/student' : '/instructor',
        ),
      );
    },
  );

  it('rejects malformed signup code paste without calling Supabase', async () => {
    const { service, account } = fixtures('student');
    rememberSignupEmail(account.email);
    mount('/auth/check-email', service);
    const code = await screen.findByLabelText('Mã đăng ký');
    fireEvent.paste(code, { clipboardData: { getData: () => '001234567' } });
    expect(code).toHaveValue('');
    expect(screen.getByRole('alert')).toHaveTextContent('Dán đúng 8 chữ số');
    expect(service.verifySignupCode).not.toHaveBeenCalled();
  });

  it('opens the verified portal after legacy signup and ignores an external redirect', async () => {
    const { service } = fixtures();
    mount(
      '/auth/callback?code=signup-test-code&next=https://example.test',
      service,
    );
    expect(
      await screen.findByRole('heading', {
        name: /^Chào .*, tiếp tục lộ trình học hôm nay$/,
      }),
    ).toBeVisible();
    expect(service.exchange).toHaveBeenCalledExactlyOnceWith(
      'signup-test-code',
      undefined,
    );
    expect(screen.getByTestId('route')).toHaveTextContent('/student/dashboard');
  });

  const signupHash = 'synthetic-confirmation-token-hash';
  const signupLink = `/auth/confirm#token_hash=${signupHash}&type=signup`;

  it.each([
    ['student', '/student/dashboard', undefined],
    ['instructor', '/instructor/dashboard', undefined],
    ['admin', '/admin/dashboard', undefined],
    ['student', '/auth/pending-approval', 'ADMIN_REQUEST_PENDING'],
    ['student', '/account-blocked', 'ACCOUNT_BLOCKED'],
    ['student', '/403', 'PROFILE_INVALID_ROLE'],
  ] as const)(
    'confirms a %s signup into %s after user action and a server profile check',
    async (role, route, denied) => {
      const { service } = fixtures(role);
      if (denied) service.getProfile.mockRejectedValue(new AppError(denied));
      mount(signupLink, service);
      const email = await screen.findByLabelText('Gmail nhận thư');
      expect(service.confirmSignup).not.toHaveBeenCalled();
      await userEvent.type(email, 'New@GMAIL.COM');
      const submit = screen.getByRole('button', {
        name: 'Xác nhận và vào LearnHub',
      });
      fireEvent.click(submit);
      fireEvent.click(submit);
      await waitFor(() =>
        expect(screen.getByTestId('route')).toHaveTextContent(route),
      );
      expect(service.confirmSignup).toHaveBeenCalledExactlyOnceWith(
        signupHash,
        'new@gmail.com',
        expect.any(AbortSignal),
      );
      expect(service.signIn).not.toHaveBeenCalled();
      expect(service.getProfile).toHaveBeenCalled();
    },
  );

  it('keeps a live account in place when another signup link is opened', async () => {
    const { service } = fixtures('instructor', true);
    mount(signupLink, service);
    expect(
      await screen.findByRole('heading', {
        name: 'Phiên LearnHub đang hoạt động',
      }),
    ).toBeVisible();
    expect(service.confirmSignup).not.toHaveBeenCalled();
    expect(service.signOut).not.toHaveBeenCalled();
  });

  it('scrubs a native fragment navigation and uses only the latest signup token', async () => {
    const { service } = fixtures();
    const previous = { url: window.location.href, state: window.history.state };
    const nextToken = 'second-synthetic-confirmation-token';
    window.history.replaceState(null, '', signupLink);
    const view = render(
      <StrictMode>
        <BrowserRouter>
          <QueryClientProvider
            client={
              new QueryClient({ defaultOptions: { queries: { retry: false } } })
            }
          >
            <AuthProvider service={service}>
              <AppRoutes />
            </AuthProvider>
          </QueryClientProvider>
        </BrowserRouter>
      </StrictMode>,
    );
    try {
      await screen.findByLabelText('Gmail nhận thư');
      expect(window.location.hash).toBe('');
      act(() => {
        window.history.replaceState(
          window.history.state,
          '',
          `/auth/confirm#token_hash=${nextToken}&type=signup`,
        );
        window.dispatchEvent(new Event('hashchange'));
      });
      expect(window.location.hash).toBe('');
      await userEvent.type(
        screen.getByLabelText('Gmail nhận thư'),
        'new@gmail.com',
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'Xác nhận và vào LearnHub' }),
      );
      await waitFor(() =>
        expect(window.location.pathname).toBe('/student/dashboard'),
      );
      expect(service.confirmSignup).toHaveBeenCalledExactlyOnceWith(
        nextToken,
        'new@gmail.com',
        expect.any(AbortSignal),
      );
    } finally {
      view.unmount();
      window.history.replaceState(previous.state, '', previous.url);
    }
  });

  it.each(['SIGNUP_LINK_INVALID', 'SIGNUP_WRONG_EMAIL'] as const)(
    'offers safe recovery for %s without loading a portal',
    async (code) => {
      const { service } = fixtures();
      service.confirmSignup.mockRejectedValue(new AppError(code));
      mount(signupLink, service);
      await userEvent.type(
        await screen.findByLabelText('Gmail nhận thư'),
        'user@gmail.com',
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'Xác nhận và vào LearnHub' }),
      );
      expect(
        await screen.findByRole('heading', {
          name: 'Không thể dùng liên kết xác nhận',
        }),
      ).toBeVisible();
      expect(
        screen.getByRole('link', { name: 'Yêu cầu mã đăng ký' }),
      ).toHaveAttribute('href', '/auth/check-email');
      expect(service.getProfile).not.toHaveBeenCalled();
    },
  );

  it.each([
    '/auth/confirm',
    `/auth/confirm#token_hash=${signupHash}&type=recovery`,
    `/auth/confirm#token_hash=${signupHash}&type=signup&next=/admin`,
    `/auth/confirm?token_hash=${signupHash}&type=signup`,
  ])('fails closed on malformed signup callback %s', async (route) => {
    const { service } = fixtures();
    mount(route, service);
    expect(
      await screen.findByRole('heading', {
        name: 'Không thể dùng liên kết xác nhận',
      }),
    ).toBeVisible();
    expect(service.confirmSignup).not.toHaveBeenCalled();
    expect(service.exchange).not.toHaveBeenCalled();
  });

  it.each(['already confirmed', 'still pending'] as const)(
    'validates and scrubs a new callback on the same route when the previous one is %s',
    async (previousAttempt) => {
      const { service, account } = fixtures();
      const firstExchange =
        pending<Awaited<ReturnType<AuthService['exchange']>>>();
      if (previousAttempt === 'still pending') {
        service.exchange.mockReturnValueOnce(firstExchange.promise);
      }
      const user = userEvent.setup();
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      });
      const originalUrl = window.location.href;
      const originalState = window.history.state;
      window.history.replaceState(
        null,
        '',
        '/auth/callback?code=first-callback-code',
      );
      const view = render(
        <StrictMode>
          <BrowserRouter>
            <QueryClientProvider client={queryClient}>
              <AuthProvider service={service}>
                <AppRoutes />
                <Link to="/auth/callback?code=second-callback-code#code=other-code">
                  Mở callback không hợp lệ
                </Link>
                <Link to="/auth/callback?code=third-callback-code">
                  Mở callback mới
                </Link>
              </AuthProvider>
            </QueryClientProvider>
          </BrowserRouter>
        </StrictMode>,
      );
      try {
        await waitFor(() =>
          expect(service.exchange).toHaveBeenCalledExactlyOnceWith(
            'first-callback-code',
            undefined,
          ),
        );
        if (previousAttempt === 'already confirmed') {
          expect(
            await screen.findByRole('heading', {
              name: /^Chào .*, tiếp tục lộ trình học hôm nay$/,
            }),
          ).toBeVisible();
        }
        fireEvent.click(
          screen.getByRole('link', { name: 'Mở callback không hợp lệ' }),
        );
        expect(
          await screen.findByRole('heading', { name: 'Liên kết chưa hợp lệ' }),
        ).toBeVisible();
        expect(window.location.search).toBe('');
        expect(window.location.hash).toBe('');
        expect(service.exchange).toHaveBeenCalledExactlyOnceWith(
          'first-callback-code',
          undefined,
        );
        if (previousAttempt === 'still pending') {
          await act(async () =>
            firstExchange.resolve({ user: account, recovery: false }),
          );
          expect(
            screen.getByRole('heading', { name: 'Liên kết chưa hợp lệ' }),
          ).toBeVisible();
        }
        fireEvent.click(screen.getByRole('link', { name: 'Mở callback mới' }));
        expect(
          await screen.findByText(/đăng xuất tài khoản hiện tại/),
        ).toBeVisible();
        expect(window.location.search).toBe('');
        expect(service.exchange.mock.calls).toEqual([
          ['first-callback-code', undefined],
        ]);
        await waitFor(() =>
          expect(
            screen.getByText(/đăng xuất tài khoản hiện tại/),
          ).toHaveFocus(),
        );
        screen.getByRole('link', { name: 'Chuyển đến nội dung' }).focus();
        await user.keyboard('{Enter}');
        expect(screen.getByRole('main')).toHaveFocus();
        expect(window.location.hash).toBe('');
        expect(
          screen.getByRole('heading', { name: 'Liên kết chưa hợp lệ' }),
        ).toBeVisible();
      } finally {
        view.unmount();
        window.history.replaceState(originalState, '', originalUrl);
      }
    },
  );

  it('waits for a usable connection and exchanges the saved PKCE code once on retry', async () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    try {
      const { service } = fixtures();
      mount('/auth/callback?code=signup-test-code', service);
      expect(
        screen.getByRole('heading', { name: 'Chưa có kết nối' }),
      ).toBeVisible();
      const retry = screen.getByRole('button', { name: 'Thử lại' });
      fireEvent.click(retry);
      expect(service.exchange).not.toHaveBeenCalled();
      online.mockReturnValue(true);
      fireEvent.click(retry);
      expect(
        await screen.findByRole('heading', {
          name: /^Chào .*, tiếp tục lộ trình học hôm nay$/,
        }),
      ).toBeVisible();
      expect(service.exchange).toHaveBeenCalledExactlyOnceWith(
        'signup-test-code',
        undefined,
      );
      expect(screen.getByTestId('route')).toHaveTextContent(
        '/student/dashboard',
      );
    } finally {
      online.mockRestore();
    }
  });

  it.each([
    '/auth/callback',
    '/auth/callback?code=signup-test-code&code=another-code',
    '/auth/callback?code=signup-test-code&access_token=placeholder',
    '/auth/callback?code=signup-test-code#refresh_token=placeholder',
    '/auth/callback?code=signup-test-code#code=another-code',
    '/auth/callback?code=signup-test-code#sb_flow_id=another-flow',
    '/auth/callback?type=recovery&token_hash=placeholder',
    '/auth/callback?error_code=otp_expired',
  ])('does not exchange invalid PKCE input at %s', (path) => {
    const { service } = fixtures();
    mount(path, service);
    expect(
      screen.getByRole('heading', { name: 'Liên kết chưa hợp lệ' }),
    ).toBeVisible();
    expect(service.exchange).not.toHaveBeenCalled();
  });

  it('explains missing Auth configuration on a direct callback URL', () => {
    mount('/auth/callback?code=synthetic-code', null);
    expect(
      screen.getByRole('heading', { name: 'Chưa cấu hình xác thực' }),
    ).toBeInTheDocument();
  });

  it('moves focus to the main landmark when opening the profile from a dashboard', async () => {
    mount('/student/dashboard', fixtures('student', true).service);
    const link = await screen.findByRole('link', { name: 'Mở hồ sơ cá nhân' });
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

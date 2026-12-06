import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { validateEnvironment } from '@/config/environment';
import '@/features/auth/pages/auth-pages';
import '@/features/auth/pages/instructor-registration';
import '@/features/auth/pages/registration-options-page';
import '@/features/auth/pages/registration-page';

import { App } from './app';
import { AppErrorBoundary } from './app-error-boundary';

function renderApp(path: string, environmentIssues: readonly string[] = []) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App environmentIssues={environmentIssues} />
    </MemoryRouter>,
  );
}

describe('application shell', () => {
  it.each([
    ['/', 'Học cùng LearnHub'],
    ['/login', 'Đăng nhập'],
    ['/register', 'Đăng ký LearnHub'],
    ['/register/student', 'Đăng ký'],
    ['/register/instructor', 'Đăng ký giảng viên'],
    ['/register/admin', 'Đăng ký quản trị viên'],
    ['/courses', 'Khóa học'],
    ['/403', 'Bạn không có quyền truy cập'],
    ['/unknown', 'Không tìm thấy trang'],
  ])('renders %s inside the public layout', async (path, title) => {
    await act(async () => renderApp(path));
    await act(async () => vi.dynamicImportSettled());

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: title },
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(title));
    expect(
      screen.getByRole('navigation', { name: 'Điều hướng chính' }),
    ).toBeInTheDocument();
  });

  it('shows the separate instructor form and cross-link to student registration', async () => {
    renderApp('/register/instructor');
    expect(
      await screen.findByRole('heading', { name: 'Đăng ký giảng viên' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Chuyên môn (không bắt buộc)')).toBeVisible();
    expect(
      screen.getByRole('link', { name: 'Bạn là học viên? Đăng ký học viên' }),
    ).toHaveAttribute('href', '/register/student');
    expect(
      screen.queryByRole('button', { name: 'Tạo tài khoản học viên' }),
    ).not.toBeInTheDocument();
  });

  it('links to all three application forms from the public registration page', async () => {
    renderApp('/register');
    const links = [
      ['Đăng ký học viên', '/register/student'],
      ['Đăng ký giảng viên', '/register/instructor'],
      ['Đăng ký quản trị viên', '/register/admin'],
    ];
    for (const [name, path] of links) {
      expect(await screen.findByRole('link', { name })).toHaveAttribute(
        'href',
        path,
      );
    }
  });

  it('moves focus to the catalog content when the home action is activated by keyboard', async () => {
    const user = userEvent.setup();
    renderApp('/');

    screen.getByRole('link', { name: 'Xem khóa học' }).focus();
    await user.keyboard('{Enter}');

    expect(
      screen.getByRole('heading', { name: 'Khóa học' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Khóa học' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('main')).toHaveFocus();
    expect(document.title).toBe('Khóa học');
  });

  it('moves focus to the new landmark when navigating between Public and Auth', async () => {
    const user = userEvent.setup();
    renderApp('/');

    screen.getByRole('link', { name: 'Đăng nhập' }).focus();
    await user.keyboard('{Enter}');
    expect(
      await screen.findByRole('heading', { name: 'Đăng nhập' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveFocus();

    screen.getByRole('link', { name: 'Khóa học' }).focus();
    await user.keyboard('{Enter}');
    expect(
      screen.getByRole('heading', { name: 'Khóa học' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('shows the production configuration error before rendering routes', () => {
    renderApp('/courses', validateEnvironment({}, true));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Cấu hình LearnHub chưa hợp lệ',
    );
    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('alert'),
    );
    expect(document.title).toBe('Cấu hình LearnHub chưa hợp lệ');
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('renders the root fallback when a child crashes', () => {
    function BrokenPage(): never {
      throw new Error('Synthetic render failure');
    }

    render(
      <AppErrorBoundary>
        <BrokenPage />
      </AppErrorBoundary>,
      { onCaughtError: () => {} },
    );

    expect(
      screen.getByRole('heading', { name: 'Đã xảy ra lỗi' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Tải lại trang để thử lại.',
    );
    expect(screen.queryByText('Synthetic render failure')).toBeNull();
    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('alert'),
    );
    expect(
      screen.getByRole('button', { name: 'Tải lại trang' }),
    ).toBeInTheDocument();
  });
});

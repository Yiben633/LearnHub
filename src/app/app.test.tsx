import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { validateEnvironment } from '@/config/environment';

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
    ['/register', 'Đăng ký'],
    ['/courses', 'Khóa học'],
    ['/403', 'Bạn không có quyền truy cập'],
    ['/unknown', 'Không tìm thấy trang'],
  ])('renders %s inside the public layout', async (path, title) => {
    renderApp(path);

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: title },
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();
    expect(document.title).toBe(title);
    expect(
      screen.getByRole('navigation', { name: 'Điều hướng chính' }),
    ).toBeInTheDocument();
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

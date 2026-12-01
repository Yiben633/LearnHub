import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { CourseBrowser } from './course-browser';

describe('preview catalog', () => {
  it('matches unaccented search, reports an empty result, and resets both filters', async () => {
    const user = userEvent.setup();
    render(<CourseBrowser />);
    const search = screen.getByRole('searchbox', { name: 'Tìm khóa học' });
    const level = screen.getByRole('combobox', { name: 'Cấp độ' });

    await user.type(search, 'thiet ke');
    expect(
      screen.getByRole('heading', { name: 'Thiết kế giao diện với Figma' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(1);
    await user.selectOptions(level, 'advanced');
    expect(screen.getByText('Không tìm thấy khóa học')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }));
    expect(search).toHaveValue('');
    expect(level).toHaveValue('');
    expect(level).toHaveFocus();
    expect(screen.getAllByRole('article')).toHaveLength(3);
  });

  it('clears the search field and restores its focus', async () => {
    const user = userEvent.setup();
    render(<CourseBrowser />);
    const search = screen.getByRole('searchbox', { name: 'Tìm khóa học' });

    await user.type(search, 'React');
    await user.click(
      screen.getByRole('button', { name: 'Xóa từ khóa tìm kiếm' }),
    );
    expect(search).toHaveValue('');
    expect(search).toHaveFocus();
  });

  it('paginates results and returns to the first page when filters change', async () => {
    const user = userEvent.setup();
    render(<CourseBrowser />);
    const previous = screen.getByRole('button', { name: 'Trang trước' });
    const next = screen.getByRole('button', { name: 'Trang tiếp theo' });

    expect(previous).toHaveAttribute('aria-disabled', 'true');
    await user.click(next);
    expect(screen.getByText('Trang 2 / 2')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Dữ liệu ứng dụng với Supabase' }),
    ).toBeInTheDocument();
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByText('Trang 2 / 2')).toBeInTheDocument();

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Cấp độ' }),
      'beginner',
    );
    expect(
      screen.queryByRole('navigation', { name: 'Phân trang khóa học' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'React từ nền tảng đến dự án' }),
    ).toBeInTheDocument();
  });
});

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { App } from '@/app/app';

import './ui-kit-page';

describe('UI kit', () => {
  it('loads the development route and changes the sample menu by role', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/dev/ui-kit']}>
        <App environmentIssues={[]} />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole(
        'heading',
        { name: 'Bộ giao diện LearnHub' },
        { timeout: 4000 },
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Khóa học của tôi' }),
    ).toHaveAttribute('href', '#catalog');
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Vai trò xem trước' }),
      'admin',
    );
    expect(
      screen.getByRole('link', { name: 'Hàng đợi kiểm duyệt' }),
    ).toHaveAttribute('href', '#records');
    expect(
      screen.queryByRole('link', { name: 'Khóa học của tôi' }),
    ).not.toBeInTheDocument();

    const table = screen.getByRole('table', { name: 'Khóa học mẫu' });
    expect(
      within(table).getByRole('columnheader', { name: 'Trạng thái' }),
    ).toHaveAttribute('scope', 'col');
    expect(
      within(table).getByRole('cell', { name: 'Đã xuất bản' }),
    ).toBeInTheDocument();
  });

  it('associates validation with fields, saves preview data, and restores the error example', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/dev/ui-kit']}>
        <App environmentIssues={[]} />
      </MemoryRouter>,
    );
    const save = await screen.findByRole('button', {
      name: 'Lưu bản xem trước',
    });
    const name = screen.getByRole('textbox', { name: 'Tên hiển thị' });

    await user.click(save);
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription(
      'Dùng tên hư cấu cho bản xem trước. Nhập ít nhất 2 ký tự.',
    );
    await user.type(name, 'Học viên Mẫu');
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Cấp độ học tập' }),
      'Cơ bản',
    );
    await user.click(save);
    expect(
      screen.getByText('Bản xem trước đã lưu · Học viên Mẫu · Cơ bản'),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('button', { name: 'Đóng thông báo' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Trạng thái' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Không tải được danh sách',
    );
    await user.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(
      screen.getByRole('region', { name: 'Khôi phục dữ liệu mẫu' }),
    ).toHaveFocus();
    expect(screen.getByText('Đã khôi phục dữ liệu mẫu.')).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Xem lại trạng thái lỗi' }),
    );
    expect(
      screen.getByRole('region', { name: 'Khôi phục dữ liệu mẫu' }),
    ).toHaveFocus();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Không tải được danh sách',
    );
  });
});

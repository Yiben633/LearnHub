import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

import { ConfirmDialog } from './confirm-dialog';

describe('portal dialogs', () => {
  it('keeps keyboard focus inside the dialog and restores it on Escape', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Mở chi tiết</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Chi tiết khóa học</DialogTitle>
          <DialogDescription>Nội dung trong hộp thoại.</DialogDescription>
          <Button>Hành động</Button>
        </DialogContent>
      </Dialog>,
    );
    const trigger = screen.getByRole('button', { name: 'Mở chi tiết' });

    await user.click(trigger);
    const dialog = await screen.findByRole('dialog', {
      name: 'Chi tiết khóa học',
    });
    expect(container).not.toContainElement(dialog);
    expect(dialog).toHaveAccessibleDescription('Nội dung trong hộp thoại.');
    for (let step = 0; step < 4; step++) {
      await user.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }

    await user.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('focuses cancel first and only runs the action after confirmation', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        title="Đặt lại dữ liệu?"
        description="Thao tác này xóa dữ liệu mẫu."
        trigger={<Button>Mở xác nhận</Button>}
        confirmLabel="Đặt lại"
        onConfirm={onConfirm}
      />,
    );
    const trigger = screen.getByRole('button', { name: 'Mở xác nhận' });

    await user.click(trigger);
    let dialog = await screen.findByRole('alertdialog', {
      name: 'Đặt lại dữ liệu?',
    });
    const cancel = within(dialog).getByRole('button', { name: 'Hủy' });
    expect(cancel).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onConfirm).not.toHaveBeenCalled();
    await waitFor(() => expect(trigger).toHaveFocus());

    await user.click(trigger);
    dialog = await screen.findByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: 'Đặt lại' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});

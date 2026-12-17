import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '@/app/app';
import './admin-dashboard';
import './admin-lists';
import './admin-review-page';
import type { AuthService } from '@/features/auth/services/auth-service';
import type { UserRole } from '@/features/auth/services/profile-service';
import {
  createAdminService,
  type CourseReview,
  type ModerationInput,
} from '@/features/users/services/admin-service';
import { AppError } from '@/services/app-error';

import {
  adminCategoriesPath,
  adminReviewPath,
  adminUsersPath,
} from './admin-paths';

vi.mock(
  import('@/features/users/services/admin-service'),
  async (original) => ({
    ...(await original()),
    createAdminService: vi.fn(),
  }),
);
vi.mock(import('@/features/lessons/lesson-video'), () => ({
  LessonVideo: () => <video aria-label="Video bài học" />,
}));

const courseId = '80000000-0000-4000-8000-000000000001';
const date = '2026-12-01T12:00:00Z';
const course: CourseReview = {
  id: courseId,
  title: 'Khóa chờ kiểm thử',
  categoryId: null,
  description: 'Mô tả để duyệt.',
  level: 'beginner',
  thumbnailUrl: null,
  status: 'pending_review',
  updatedAt: date,
  submittedAt: date,
  authorName: 'Giảng viên kiểm thử',
  reviewRound: 2,
  curriculum: [],
  quiz: null,
  history: [],
};
const api = {
  listReviews: vi.fn(),
  getReview: vi.fn(),
  decide: vi.fn(),
  archive: vi.fn(),
  listUsers: vi.fn(),
  setAccountStatus: vi.fn(),
  listCategories: vi.fn(),
  saveCategory: vi.fn(),
  deleteCategory: vi.fn(),
  getDashboard: vi.fn(),
} satisfies ReturnType<typeof createAdminService>;

function mount(route: string, role: UserRole = 'admin') {
  const identity = { id: 'fixture-account', email: 'account@example.test' };
  const auth: AuthService = {
    subscribe(listener) {
      listener('INITIAL_SESSION', identity);
      return () => {};
    },
    signIn: vi.fn(),
    signUp: vi.fn(),
    resendSignupEmail: vi.fn(),
    signOut: vi.fn(),
    sendProfileRecovery: vi.fn(),
    exchange: vi.fn(),
    confirmSignup: vi.fn(),
    verifySignupCode: vi.fn(),
    sendRecovery: vi.fn(),
    verifyRecovery: vi.fn(),
    verifyRecoveryCode: vi.fn(),
    currentUser: vi.fn(),
    updatePassword: vi.fn(),
    updateDisplayName: vi.fn(),
    readPrivateProfile: vi.fn(),
    savePrivateProfile: vi.fn(),
    signProfileMedia: vi.fn(),
    saveProfileMedia: vi.fn(),
    getProfile: vi.fn().mockResolvedValue({
      id: identity.id,
      role,
      displayName: 'Quản trị thử',
      avatarUrl: null,
    }),
  };
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App environmentIssues={[]} authService={auth} />
    </MemoryRouter>,
  );
}

async function mountAdminRoute(route: string) {
  await act(async () => {
    mount(route);
    await vi.dynamicImportSettled();
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(createAdminService).mockReturnValue(api);
  api.getReview.mockResolvedValue(course);
  api.listCategories.mockResolvedValue({
    items: [],
    page: 1,
    pageSize: 12,
    total: 0,
  });
});

describe('Admin workflows', () => {
  it.each(['student', 'instructor'] as const)(
    'blocks the %s role before querying Admin data',
    async (role) => {
      await act(async () => {
        mount(adminUsersPath, role);
      });
      expect(
        await screen.findByRole('heading', {
          name: 'Bạn không có quyền truy cập',
        }),
      ).toBeInTheDocument();
      expect(api.listUsers).not.toHaveBeenCalled();
    },
  );

  it('protects administrators and confirms blocking and unblocking without changing the role', async () => {
    const user = userEvent.setup();
    const own = {
      id: 'fixture-account',
      displayName: 'Quản trị thử',
      role: 'admin',
      accountStatus: 'active',
      createdAt: date,
    };
    const student = {
      id: 'student-id',
      displayName: 'Học viên mẫu',
      role: 'student',
      accountStatus: 'active',
      createdAt: date,
    };
    api.listUsers.mockResolvedValue({
      items: [own, student],
      page: 1,
      pageSize: 12,
      total: 2,
    });
    let finishStatusRequest!: () => void;
    api.setAccountStatus.mockImplementation(async (_id, accountStatus) => {
      await new Promise<void>((resolve) => {
        finishStatusRequest = resolve;
      });
      api.listUsers.mockResolvedValue({
        items: [own, { ...student, accountStatus }],
        page: 1,
        pageSize: 12,
        total: 2,
      });
      return { id: student.id, accountStatus };
    });
    await mountAdminRoute(adminUsersPath);
    expect(await screen.findByText('Được bảo vệ')).toBeInTheDocument();
    const action = screen.getByRole('button', {
      name: 'Khóa tài khoản: Học viên mẫu',
    });
    fireEvent.click(action);
    expect(api.setAccountStatus).not.toHaveBeenCalled();
    fireEvent.click(
      within(screen.getByRole('alertdialog')).getByRole('button', {
        name: 'Khóa tài khoản',
      }),
    );
    async function checkPendingAction(button: HTMLElement, calls: number) {
      await waitFor(() => {
        expect(api.setAccountStatus).toHaveBeenCalledTimes(calls);
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
        expect(button).toHaveAttribute('aria-disabled', 'true');
        expect(button).toHaveFocus();
      });
      fireEvent.click(button);
      await user.keyboard('{Enter}');
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
      expect(api.setAccountStatus).toHaveBeenCalledTimes(calls);
    }

    await checkPendingAction(action, 1);
    await act(async () => finishStatusRequest());
    const unblock = await screen.findByRole('button', {
      name: 'Mở khóa tài khoản: Học viên mẫu',
    });
    expect(unblock).toHaveFocus();
    const row = within(unblock.closest('tr')!);
    expect(row.getByText('Bị khóa')).toBeInTheDocument();
    expect(row.getByText('Học viên')).toBeInTheDocument();
    expect(api.setAccountStatus).toHaveBeenCalledExactlyOnceWith(
      student.id,
      'blocked',
    );
    fireEvent.click(unblock);
    fireEvent.click(
      within(screen.getByRole('alertdialog')).getByRole('button', {
        name: 'Mở khóa tài khoản',
      }),
    );
    await checkPendingAction(unblock, 2);
    await act(async () => finishStatusRequest());
    expect(await row.findByText('Hoạt động')).toBeInTheDocument();
    expect(action).toHaveFocus();
    expect(api.setAccountStatus).toHaveBeenLastCalledWith(student.id, 'active');
  });

  it('opens the instructor list with a role filter from the navigation URL', async () => {
    api.listUsers.mockResolvedValue({
      items: [],
      page: 1,
      pageSize: 12,
      total: 0,
    });
    await mountAdminRoute(adminUsersPath + '?role=instructor');
    expect(
      await screen.findByRole('heading', { name: 'Danh sách giảng viên' }),
    ).toBeInTheDocument();
    expect(api.listUsers).toHaveBeenCalledWith({
      query: undefined,
      role: 'instructor',
      page: 1,
    });
  });

  it('uses the active review round when approving a pending course', async () => {
    api.decide.mockImplementation(async (input: ModerationInput) => {
      api.getReview.mockResolvedValue({ ...course, status: 'published' });
      return {
        courseId: input.courseId,
        reviewRound: input.reviewRound,
        status: 'published',
        decidedAt: date,
      };
    });
    await mountAdminRoute(adminReviewPath(courseId));
    const approve = await screen.findByRole(
      'button',
      { name: 'Duyệt và xuất bản' },
      { timeout: 3000 },
    );
    fireEvent.click(approve);
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận duyệt' }));
    expect(
      await screen.findByText('Đã xuất bản', { exact: true }),
    ).toBeInTheDocument();
    expect(api.decide).toHaveBeenCalledExactlyOnceWith({
      courseId,
      reviewRound: 2,
      decision: 'approve',
    });
  });

  it('requires a rejection reason and sends it with the review decision', async () => {
    const user = userEvent.setup();
    api.decide.mockImplementation(async (input: ModerationInput) => {
      api.getReview.mockResolvedValue({
        ...course,
        status: 'rejected',
        history: [
          {
            reviewRound: 2,
            decision: 'reject',
            reason: input.reason,
            decidedAt: date,
          },
        ],
      });
      return { courseId, reviewRound: 2, status: 'rejected', decidedAt: date };
    });
    await mountAdminRoute(adminReviewPath(courseId));
    const decline = await screen.findByRole(
      'button',
      { name: 'Từ chối khóa học' },
      { timeout: 3000 },
    );
    await user.click(decline);
    const dialog = screen.getByRole('dialog');
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Xác nhận từ chối' }),
    );
    expect(
      await within(dialog).findByText('Nhập lý do từ chối.'),
    ).toBeInTheDocument();
    expect(api.decide).not.toHaveBeenCalled();
    fireEvent.change(within(dialog).getByLabelText('Lý do từ chối'), {
      target: { value: '  Thiếu nội dung.  ' },
    });
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Xác nhận từ chối' }),
    );
    expect(await screen.findByText('Thiếu nội dung.')).toBeInTheDocument();
    expect(api.decide).toHaveBeenCalledExactlyOnceWith({
      courseId,
      reviewRound: 2,
      decision: 'reject',
      reason: 'Thiếu nội dung.',
    });
  }, 10_000);

  it('shows the server conflict for a duplicate category', async () => {
    api.saveCategory.mockRejectedValue(new AppError('CONFLICT'));
    await mountAdminRoute(adminCategoriesPath);
    const field = await screen.findByLabelText(
      'Tên danh mục',
      {},
      { timeout: 3000 },
    );
    fireEvent.change(field, { target: { value: 'Danh mục trùng' } });
    fireEvent.click(screen.getByRole('button', { name: 'Thêm danh mục' }));
    expect(
      await screen.findByText('Tên danh mục đã tồn tại.'),
    ).toBeInTheDocument();
    await waitFor(() => expect(field).toBeEnabled());
  });

  it('unmounts private media when the lesson preview is collapsed', async () => {
    api.getReview.mockResolvedValue({
      ...course,
      curriculum: [
        {
          id: 'section',
          title: 'Chương mẫu',
          position: 1,
          lessons: [
            {
              id: 'lesson',
              title: 'Bài mẫu',
              text: null,
              position: 1,
              durationSeconds: 120,
              videoPath: 'video.mp4',
              captionsPath: null,
            },
          ],
        },
      ],
    });
    await mountAdminRoute(adminReviewPath(courseId));
    const summary = await screen.findByText(/^Bài mẫu/, {}, { timeout: 3000 });
    fireEvent.click(summary);
    fireEvent.click(screen.getByRole('button', { name: 'Mở video xem trước' }));
    const video = screen.getByLabelText('Video bài học');
    fireEvent.click(summary);
    await waitFor(() => expect(video).not.toBeInTheDocument());
  });

  it('shows reference-only lessons to the reviewer', async () => {
    api.getReview.mockResolvedValue({
      ...course,
      curriculum: [
        {
          id: 'section',
          title: 'Chương mẫu',
          lessons: [
            {
              id: 'lesson',
              title: 'Bài tài liệu',
              text: null,
              durationSeconds: 60,
              videoPath: null,
              captionsPath: null,
              youtubeId: null,
              references: [{ title: 'React', url: 'https://react.dev/learn' }],
              attachments: [],
            },
          ],
        },
      ],
    });
    await mountAdminRoute(adminReviewPath(courseId));
    fireEvent.click(await screen.findByText(/^Bài tài liệu/));
    expect(screen.getByRole('link', { name: 'React' })).toHaveAttribute(
      'href',
      'https://react.dev/learn',
    );
  });

  it('moves focus to the category editor and restores it on cancel', async () => {
    api.listCategories.mockResolvedValue({
      items: [{ id: 'category', name: 'Frontend' }],
      page: 1,
      pageSize: 12,
      total: 1,
    });
    await mountAdminRoute(adminCategoriesPath);
    const edit = await screen.findByRole(
      'button',
      { name: 'Sửa danh mục Frontend' },
      { timeout: 3000 },
    );
    edit.focus();
    fireEvent.click(edit);
    expect(screen.getByLabelText('Tên danh mục')).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Hủy sửa' }));
    expect(edit).toHaveFocus();
  });
});

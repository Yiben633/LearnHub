import {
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
  setInstructorAccess: vi.fn(),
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
    signOut: vi.fn(),
    exchange: vi.fn(),
    sendRecovery: vi.fn(),
    updatePassword: vi.fn(),
    updateDisplayName: vi.fn(),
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
      mount(adminUsersPath, role);
      expect(
        await screen.findByRole(
          'heading',
          { name: 'Bạn không có quyền truy cập' },
          { timeout: 3000 },
        ),
      ).toBeInTheDocument();
      expect(api.listUsers).not.toHaveBeenCalled();
    },
  );

  it('protects administrators and confirms a Student-to-Instructor change', async () => {
    const own = {
      id: 'fixture-account',
      displayName: 'Quản trị thử',
      role: 'admin',
      createdAt: date,
    };
    const student = {
      id: 'student-id',
      displayName: 'Học viên mẫu',
      role: 'student',
      createdAt: date,
    };
    api.listUsers.mockResolvedValue({
      items: [own, student],
      page: 1,
      pageSize: 12,
      total: 2,
    });
    api.setInstructorAccess.mockImplementation(async () => {
      api.listUsers.mockResolvedValue({
        items: [own, { ...student, role: 'instructor' }],
        page: 1,
        pageSize: 12,
        total: 2,
      });
      return { id: student.id, role: 'instructor' };
    });
    mount(adminUsersPath);
    expect(
      await screen.findByText('Được bảo vệ', {}, { timeout: 3000 }),
    ).toBeInTheDocument();
    const action = screen.getByRole('button', {
      name: 'Cấp quyền giảng viên: Học viên mẫu',
    });
    fireEvent.click(action);
    expect(api.setInstructorAccess).not.toHaveBeenCalled();
    fireEvent.click(
      within(screen.getByRole('alertdialog')).getByRole('button', {
        name: 'Xác nhận đổi quyền',
      }),
    );
    expect(
      await screen.findByRole('button', {
        name: 'Thu hồi quyền giảng viên: Học viên mẫu',
      }),
    ).toBeInTheDocument();
    expect(api.setInstructorAccess).toHaveBeenCalledExactlyOnceWith(
      student.id,
      true,
    );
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
    mount(adminReviewPath(courseId));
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
    mount(adminReviewPath(courseId));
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
    mount(adminCategoriesPath);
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
    mount(adminReviewPath(courseId));
    const summary = await screen.findByText(/^Bài mẫu/, {}, { timeout: 3000 });
    fireEvent.click(summary);
    fireEvent.click(screen.getByRole('button', { name: 'Mở video xem trước' }));
    const video = screen.getByLabelText('Video bài học');
    fireEvent.click(summary);
    await waitFor(() => expect(video).not.toBeInTheDocument());
  });

  it('moves focus to the category editor and restores it on cancel', async () => {
    api.listCategories.mockResolvedValue({
      items: [{ id: 'category', name: 'Frontend' }],
      page: 1,
      pageSize: 12,
      total: 1,
    });
    mount(adminCategoriesPath);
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

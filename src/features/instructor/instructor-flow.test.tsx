import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '@/app/app';
import './course-editor-page';
import './instructor-pages';
import type { AuthService } from '@/features/auth/services/auth-service';
import {
  createAuthoringService,
  type OwnedCourse,
} from '@/features/courses/services/authoring-service';
import { AppError } from '@/services/app-error';

import {
  courseFormSchema,
  lessonFormSchema,
  quizEditorSchema,
} from './authoring-schemas';
import {
  createCoursePath,
  editCoursePath,
  instructorCoursesPath,
} from './instructor-paths';
import { youtubeId } from '@/features/lessons/lesson-resources';

vi.mock(
  import('@/features/courses/services/authoring-service'),
  async (original) => ({
    ...(await original()),
    createAuthoringService: vi.fn(),
  }),
);

const id = '70000000-0000-4000-8000-000000000001';
const categoryId = '70000000-0000-4000-8000-000000000002';
const draft: OwnedCourse = {
  id,
  title: 'Khóa thử nghiệm',
  description: 'Mô tả khóa học',
  categoryId,
  level: 'beginner',
  thumbnailUrl: null,
  rejectionReason: null,
  reviewRound: 0,
  status: 'draft',
  updatedAt: '2026-12-01T12:00:00Z',
  quiz: null,
  curriculum: [
    {
      id: 'section',
      title: 'Chương một',
      lessons: [
        {
          id: 'lesson',
          title: 'Bài đầu',
          text: 'Văn bản',
          durationSeconds: 120,
          videoPath: null,
          captionsPath: null,
        },
      ],
    },
  ],
};
const api = {
  uploadAttachment:
    vi.fn<ReturnType<typeof createAuthoringService>['uploadAttachment']>(),
  removeAttachment:
    vi.fn<ReturnType<typeof createAuthoringService>['removeAttachment']>(),
  getCourse: vi.fn(),
  createCourse: vi.fn(),
  patchCourse: vi.fn(),
  listCourses: vi.fn(),
  deleteDraft: vi.fn(),
  saveSection: vi.fn(),
  deleteSection: vi.fn(),
  reorderSections: vi.fn(),
  saveLesson: vi.fn(),
  deleteLesson: vi.fn(),
  reorderLessons: vi.fn(),
  getQuiz: vi.fn<ReturnType<typeof createAuthoringService>['getQuiz']>(),
  saveQuiz: vi.fn(),
  deleteQuiz: vi.fn(),
  submit: vi.fn(),
  listCategories: vi.fn(),
  getDashboard: vi.fn(),
  listLearners: vi.fn(),
  listAttempts: vi.fn(),
} satisfies ReturnType<typeof createAuthoringService>;

function mount(path: string) {
  const identity = {
    id: 'fixture-instructor',
    email: 'instructor@example.test',
  };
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
      role: 'instructor',
      displayName: 'Giảng viên A',
      avatarUrl: null,
    }),
  };
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App environmentIssues={[]} authService={auth} />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(createAuthoringService).mockReturnValue(api);
  api.getCourse.mockResolvedValue(draft);
  api.listCategories.mockResolvedValue([
    { id: categoryId, name: 'Danh mục thử' },
  ]);
});

describe('instructor portal', () => {
  it('sorts filtered owned courses from page one and preserves the workspace', async () => {
    api.listCourses.mockResolvedValue({
      items: [],
      page: 2,
      pageSize: 12,
      total: 24,
    });
    mount(instructorCoursesPath + '?view=lessons&q=React&status=draft&page=2');
    expect(
      await screen.findByRole('heading', { name: 'Bài giảng' }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(api.listCourses).toHaveBeenCalledWith({
        query: 'React',
        status: 'draft',
        sort: 'newest',
        page: 2,
      }),
    );
    fireEvent.change(screen.getByLabelText('Sắp xếp'), {
      target: { value: 'oldest' },
    });
    await waitFor(() =>
      expect(api.listCourses).toHaveBeenLastCalledWith({
        query: 'React',
        status: 'draft',
        sort: 'oldest',
        page: 1,
      }),
    );
    await userEvent.click(
      await screen.findByRole('button', { name: 'Xóa bộ lọc' }),
    );
    expect(
      screen.getByRole('heading', { name: 'Bài giảng' }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(api.listCourses).toHaveBeenLastCalledWith({
        query: undefined,
        status: undefined,
        sort: 'newest',
        page: 1,
      }),
    );
  });

  it('validates a draft before using the server result to open its editor', async () => {
    let finish!: (course: OwnedCourse) => void;
    api.createCourse.mockReturnValue(
      new Promise<OwnedCourse>((resolve) => {
        finish = resolve;
      }),
    );
    await act(async () => {
      mount(createCoursePath);
      await vi.dynamicImportSettled();
    });
    const create = await screen.findByRole('button', { name: 'Tạo bản nháp' });
    fireEvent.click(create);
    expect(await screen.findByText('Nhập tiêu đề.')).toBeInTheDocument();
    expect(api.createCourse).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('Tiêu đề khóa học'), {
      target: { value: draft.title },
    });
    const form = create.closest('form');
    if (!form) throw new Error('Missing draft form');
    await act(async () => {
      fireEvent.submit(form);
      fireEvent.submit(form);
    });
    expect(api.createCourse).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('Tiêu đề khóa học')).toBeDisabled();
    await act(async () => finish(draft));
    await act(async () => vi.dynamicImportSettled());
    expect(
      await screen.findByRole('heading', { name: draft.title }),
    ).toBeInTheDocument();
    expect(api.createCourse).toHaveBeenCalledWith(
      expect.objectContaining({ title: draft.title }),
    );
  });

  it('uses an ownership denial to hide editing and quiz key requests', async () => {
    api.getCourse.mockRejectedValue(new AppError('NOT_FOUND'));
    mount(editCoursePath(id));
    expect(
      await screen.findByRole(
        'heading',
        { name: 'Không tìm thấy khóa học' },
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Quiz' })).toBeNull();
    expect(api.getQuiz).not.toHaveBeenCalled();
    expect(api.patchCourse).not.toHaveBeenCalled();
  });

  it('submits after confirmation and refreshes the editor into read-only pending status', async () => {
    const user = userEvent.setup();
    api.submit.mockImplementation(async () => {
      api.getCourse.mockResolvedValue({
        ...draft,
        status: 'pending_review',
        reviewRound: 1,
      });
      return { courseId: id, status: 'pending_review', reviewRound: 1 };
    });
    mount(editCoursePath(id));
    await user.click(
      await screen.findByRole(
        'button',
        { name: 'Gửi duyệt' },
        { timeout: 3000 },
      ),
    );
    await user.click(
      screen.getByRole('button', { name: 'Xác nhận gửi duyệt' }),
    );
    expect(await screen.findByText('Chờ duyệt')).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.queryByRole('button', { name: 'Lưu thông tin' }),
      ).toBeNull(),
    );
    expect(api.submit).toHaveBeenCalledExactlyOnceWith(id);
    await waitFor(() =>
      expect(
        screen.getByRole('status', { name: 'Trạng thái khóa học' }),
      ).toHaveFocus(),
    );
  });

  it('aborts the private quiz lookup when the editor tab closes', async () => {
    api.getQuiz.mockReturnValue(new Promise(() => {}));
    mount(editCoursePath(id));
    const quiz = await screen.findByRole(
      'tab',
      { name: 'Quiz' },
      { timeout: 3000 },
    );
    fireEvent.keyDown(quiz, { key: 'Enter' });
    await waitFor(() => expect(api.getQuiz).toHaveBeenCalledOnce());
    const signal = api.getQuiz.mock.calls[0]?.at(1);
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Nội dung' }), {
      key: 'Enter',
    });
    expect(signal).toBeInstanceOf(AbortSignal);
    expect(signal).toHaveProperty('aborted', true);
  });

  it('rejects unsafe lesson media, non-HTTPS thumbnails, and a quiz without a selected answer', () => {
    const base = {
      title: 'Bài đầu',
      duration: '10',
      text: '',
      videoPath: '',
      captionsPath: '',
    };
    expect(
      lessonFormSchema(id).safeParse({
        ...base,
        references: [{ title: 'React', url: 'https://react.dev/learn' }],
      }).success,
    ).toBe(true);
    expect(
      lessonFormSchema(id).safeParse({
        ...base,
        references: [{ title: 'X', url: 'javascript:alert(1)' }],
      }).success,
    ).toBe(false);
    expect(
      lessonFormSchema(id).safeParse({
        ...base,
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      }).success,
    ).toBe(true);
    expect(
      lessonFormSchema(id).safeParse({
        ...base,
        youtubeUrl: 'https://evil.test/watch?v=dQw4w9WgXcQ',
      }).success,
    ).toBe(false);
    expect(youtubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(
      lessonFormSchema(id).safeParse({
        title: 'Bài đầu',
        duration: '10',
        text: '',
        videoPath: 'https://example.test/video.webm',
        captionsPath: '',
      }).success,
    ).toBe(false);
    expect(
      lessonFormSchema(id).safeParse({
        title: 'Bài đầu',
        duration: '10',
        text: '',
        videoPath: id + '/v1/video.webm',
        captionsPath: '',
      }).success,
    ).toBe(true);
    expect(
      courseFormSchema.safeParse({
        title: 'Khóa',
        description: '',
        categoryId: '',
        level: '',
        thumbnailUrl: 'http://example.test/cover.jpg',
      }).success,
    ).toBe(false);
    expect(
      quizEditorSchema.safeParse({
        title: 'Quiz',
        passingScore: 100,
        questions: [
          {
            id,
            text: 'Câu hỏi',
            correctOptionId: '',
            options: [
              { id, text: 'A' },
              { id: categoryId, text: 'B' },
            ],
          },
        ],
      }).success,
    ).toBe(false);
  });
});

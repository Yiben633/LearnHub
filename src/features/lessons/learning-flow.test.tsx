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
import '@/features/auth/pages/auth-pages';

import './pages/lesson-page';
import './pages/quiz-page';
import './pages/student-pages';
import { intendedDestination } from '@/features/auth/redirects';
import type { AuthService } from '@/features/auth/services/auth-service';
import { AppError } from '@/services/app-error';

import { lessonPath, quizPath } from './learning-paths';
import { ProgressMeter } from './progress-meter';
import {
  createLearningService,
  type LearningLesson,
  type LearningQuiz,
  type QuizAttempt,
} from './services/learning-service';
import { validateSignedMedia } from './signed-media';

vi.mock(import('./services/learning-service'), async (original) => ({
  ...(await original()),
  createLearningService: vi.fn(),
}));

const courseId = '50000000-0000-4000-8000-000000000001';
const lessonId = '50000000-0000-4000-8000-000000000002';
const quizId = '50000000-0000-4000-8000-000000000003';
const attemptId = '50000000-0000-4000-8000-000000000004';
const progress = { completedLessons: 0, totalLessons: 1, percent: 0 };
const lessonText = '<strong>Nội dung thuần văn bản</strong>';
const lesson: LearningLesson = {
  lesson: {
    id: lessonId,
    title: 'Bài kiểm thử',
    text: lessonText,
    durationSeconds: 120,
    hasVideo: false,
    hasCaptions: false,
  },
  curriculum: [
    {
      id: 'section',
      title: 'Chương một',
      lessons: [{ id: lessonId, title: 'Bài kiểm thử', completed: false }],
    },
  ],
  quizId,
  progress,
};
const quiz: LearningQuiz = {
  id: quizId,
  title: 'Quiz kiểm thử',
  passingScore: 75,
  questions: [
    {
      id: 'q1',
      text: 'Chọn câu một',
      options: [
        { id: 'q1-a', text: 'Lựa chọn một' },
        { id: 'q1-b', text: 'Lựa chọn khác' },
      ],
    },
    {
      id: 'q2',
      text: 'Chọn câu hai',
      options: [{ id: 'q2-a', text: 'Lựa chọn hai' }],
    },
  ],
};
const attempt: QuizAttempt = {
  id: attemptId,
  quizId,
  quizTitle: quiz.title,
  score: 100,
  passingScore: 75,
  passed: true,
  submittedAt: '2026-12-01T12:00:00Z',
};
const service = {
  enroll: vi.fn(),
  getEnrollment: vi.fn(),
  listCourses: vi.fn(),
  getLesson: vi.fn<ReturnType<typeof createLearningService>['getLesson']>(),
  completeLesson:
    vi.fn<ReturnType<typeof createLearningService>['completeLesson']>(),
  signMedia: vi.fn<ReturnType<typeof createLearningService>['signMedia']>(),
  getQuiz: vi.fn<ReturnType<typeof createLearningService>['getQuiz']>(),
  submitQuiz: vi.fn<ReturnType<typeof createLearningService>['submitQuiz']>(),
  listResults: vi.fn(),
  getResult: vi.fn(),
  getDashboard: vi.fn(),
} satisfies ReturnType<typeof createLearningService>;

function mount(
  path: string,
  role: 'student' | 'instructor' | null = 'student',
) {
  const identity = { id: 'synthetic-learner', email: 'learner@example.test' };
  const auth: AuthService = {
    subscribe(listener) {
      listener('INITIAL_SESSION', role ? identity : null);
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
      displayName: 'Học viên kiểm thử',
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
  vi.mocked(createLearningService).mockReturnValue(service);
  service.getLesson.mockResolvedValue(lesson);
  service.getQuiz.mockResolvedValue(quiz);
  service.getResult.mockResolvedValue(attempt);
  service.listResults.mockResolvedValue({
    items: [attempt],
    page: 1,
    pageSize: 12,
    total: 1,
  });
});

describe('Phase 07 student workflow', () => {
  it('shows a document-only lesson without a video player', async () => {
    service.getLesson.mockResolvedValueOnce({
      ...lesson,
      lesson: {
        ...lesson.lesson,
        text: null,
        references: [
          { title: 'Tài liệu React', url: 'https://react.dev/learn' },
        ],
        attachments: [],
        youtubeId: null,
      },
    });
    mount(lessonPath(courseId, lessonId));
    expect(
      await screen.findByRole('link', { name: 'Tài liệu React' }),
    ).toHaveAttribute('href', 'https://react.dev/learn');
    expect(screen.queryByLabelText('Video bài học')).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Đánh dấu hoàn thành' }),
    ).toBeInTheDocument();
  });

  it('uses a fixed YouTube embed origin and a direct fallback link', async () => {
    service.getLesson.mockResolvedValueOnce({
      ...lesson,
      lesson: { ...lesson.lesson, youtubeId: 'dQw4w9WgXcQ' },
    });
    const { container } = mount(lessonPath(courseId, lessonId));
    const frame = await screen.findByTitle('Video YouTube: Bài kiểm thử');
    expect(frame).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    );
    expect(
      screen.getByRole('link', { name: /Mở video trên YouTube/ }),
    ).toHaveAttribute('href', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(container.querySelector('video')).toBeNull();
  });

  it('renders lines, lists and HTTPS links without interpreting author HTML', async () => {
    service.getLesson.mockResolvedValueOnce({
      ...lesson,
      lesson: {
        ...lesson.lesson,
        text: '- React\n1. TypeScript\nhttps://react.dev/learn\n<script>alert(1)</script>',
      },
    });
    const { container } = mount(lessonPath(courseId, lessonId));
    expect(
      await screen.findByRole('link', { name: 'https://react.dev/learn' }),
    ).toHaveAttribute('href', 'https://react.dev/learn');
    expect(screen.getByText('<script>alert(1)</script>')).toBeInTheDocument();
    expect(container.querySelector('script')).toBeNull();
    expect(screen.getByText('1.')).toBeInTheDocument();
  });
  it('returns a Student to a deep link with a trailing slash after login', () => {
    const path = lessonPath(courseId, lessonId) + '/';
    expect(intendedDestination({ next: path }, 'student')).toBe(path);
    expect(intendedDestination({ next: path }, 'instructor')).toBe(
      '/instructor/dashboard',
    );
  });

  it('reports zero for a course without lessons', () => {
    render(
      <ProgressMeter
        label="Tiến độ khóa trống"
        progress={{ completedLessons: 0, totalLessons: 0, percent: 0 }}
      />,
    );
    expect(screen.getByRole('progressbar')).toHaveAttribute('value', '0');
    expect(screen.getByText('0/0 bài hoàn thành')).toBeInTheDocument();
  });

  it('redirects a guest and blocks a wrong role before requesting lesson or quiz data', async () => {
    const guest = mount(lessonPath(courseId, lessonId), null);
    expect(
      await screen.findByRole('heading', { name: 'Đăng nhập' }),
    ).toBeInTheDocument();
    guest.unmount();
    mount(quizPath(quizId), 'instructor');
    expect(
      await screen.findByRole('heading', {
        name: 'Bạn không có quyền truy cập',
      }),
    ).toBeInTheDocument();
    expect(service.getLesson).not.toHaveBeenCalled();
    expect(service.getQuiz).not.toHaveBeenCalled();
  });

  it('renders lesson text literally and updates progress from the server after completion', async () => {
    const user = userEvent.setup();
    mount(lessonPath(courseId, lessonId));
    const complete = await screen.findByRole('button', {
      name: 'Đánh dấu hoàn thành',
    });
    expect(screen.getByText(lessonText)).toBeInTheDocument();
    expect(screen.queryByText('Nội dung thuần văn bản')).toBeNull();
    const updated = { completedLessons: 1, totalLessons: 1, percent: 100 };
    service.completeLesson.mockResolvedValueOnce({
      lessonId,
      completedAt: attempt.submittedAt,
      progress: updated,
    });
    service.getLesson.mockResolvedValueOnce({
      ...lesson,
      progress: updated,
      curriculum: [
        {
          id: 'section',
          title: 'Chương một',
          lessons: [
            { id: lessonId, title: lesson.lesson.title, completed: true },
          ],
        },
      ],
    });
    complete.focus();
    await user.keyboard('{Enter}');
    expect(await screen.findByText('1/1 bài hoàn thành')).toBeInTheDocument();
    expect(
      screen.getByRole('progressbar', { name: 'Tiến độ khóa học' }),
    ).toHaveAttribute('value', '100');
    expect(
      screen.getByRole('status', { name: 'Trạng thái hoàn thành' }),
    ).toHaveFocus();
    expect(service.completeLesson).toHaveBeenCalledExactlyOnceWith(
      courseId,
      lessonId,
    );
  });

  it('restarts the media element when Storage returns an identical signed URL', async () => {
    const user = userEvent.setup();
    service.getLesson.mockResolvedValueOnce({
      ...lesson,
      lesson: { ...lesson.lesson, hasVideo: true },
    });
    const signed = {
      videoUrl:
        'https://learnhub.example.test/storage/v1/object/sign/lesson-media/course/video.webm?token=synthetic',
      captionsUrl: null,
      expiresAt: new Date(Date.now() + 120_000).toISOString(),
    };
    service.signMedia.mockResolvedValue(signed);
    const { container } = mount(lessonPath(courseId, lessonId));
    const renew = await screen.findByRole('button', {
      name: 'Tải lại nguồn phát',
    });
    const original = container.querySelector('video');
    if (!original) throw new Error('Video did not mount');
    original.currentTime = 3;
    fireEvent.error(original);
    await user.click(renew);
    await waitFor(() => {
      expect(service.signMedia).toHaveBeenCalledTimes(2);
      expect(container.querySelector('video')).not.toBe(original);
    });
    const replacement = container.querySelector('video');
    if (!replacement) throw new Error('Replacement video did not mount');
    fireEvent.loadedMetadata(replacement);
    expect(replacement.currentTime).toBe(3);
  });

  it('cancels the signed media lookup on logout and ignores a late response', async () => {
    const user = userEvent.setup();
    service.getLesson.mockResolvedValueOnce({
      ...lesson,
      lesson: { ...lesson.lesson, hasVideo: true },
    });
    type Media = Awaited<ReturnType<typeof service.signMedia>>;
    let finish!: (media: Media) => void;
    service.signMedia.mockReturnValueOnce(
      new Promise<Media>((resolve) => {
        finish = resolve;
      }),
    );
    const { container } = mount(lessonPath(courseId, lessonId));
    await waitFor(() => expect(service.signMedia).toHaveBeenCalledOnce(), {
      timeout: 3000,
    });
    const signal = service.signMedia.mock.calls[0]?.[2];
    await user.click(screen.getByRole('button', { name: 'Đăng xuất' }));
    expect(
      await screen.findByRole('heading', { name: 'Đăng nhập' }),
    ).toBeInTheDocument();
    expect(signal?.aborted).toBe(true);
    await act(async () =>
      finish({
        videoUrl:
          'https://learnhub.example.test/storage/v1/object/sign/lesson-media/course/video.webm?token=synthetic',
        captionsUrl: null,
        expiresAt: new Date(Date.now() + 120_000).toISOString(),
      }),
    );
    expect(container.querySelector('video')).toBeNull();
  });

  it('focuses the updated question heading when navigating with the keyboard', async () => {
    const user = userEvent.setup();
    mount(quizPath(quizId));
    const first = await screen.findByRole(
      'heading',
      { name: 'Câu 1/2' },
      { timeout: 3000 },
    );
    const focusedTitles: string[] = [];
    first.addEventListener('focus', () =>
      focusedTitles.push(first.textContent),
    );
    screen.getByRole('button', { name: 'Câu tiếp theo' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { name: 'Câu 2/2' })).toHaveFocus();
    expect(focusedTitles).toEqual(['Câu 2/2']);
  });

  it('blocks unanswered questions, then retries the identical quiz submission after a network failure', async () => {
    const user = userEvent.setup();
    service.submitQuiz
      .mockRejectedValueOnce(new AppError('NETWORK'))
      .mockResolvedValueOnce(attempt);
    mount(quizPath(quizId));
    const submit = await screen.findByRole('button', { name: 'Nộp bài' });
    expect(submit).toBeDisabled();
    await user.click(screen.getByRole('radio', { name: 'Lựa chọn một' }));
    await user.click(screen.getByRole('radio', { name: 'Lựa chọn khác' }));
    expect(
      screen.getByRole('radio', { name: 'Lựa chọn một' }),
    ).not.toBeChecked();
    expect(submit).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Câu tiếp theo' }));
    await user.click(screen.getByRole('radio', { name: 'Lựa chọn hai' }));
    await user.click(submit);
    await user.click(screen.getByRole('button', { name: 'Xác nhận nộp' }));
    const retry = await screen.findByRole('button', {
      name: 'Gửi lại lần nộp này',
    });
    expect(screen.getByRole('radio', { name: 'Lựa chọn hai' })).toBeDisabled();
    await user.click(retry);
    expect(
      await screen.findByRole('heading', { name: 'Chi tiết kết quả' }),
    ).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByText('100%')).toHaveLength(2));
    expect(service.submitQuiz).toHaveBeenCalledTimes(2);
    expect(service.submitQuiz.mock.calls[0]).toEqual(
      service.submitQuiz.mock.calls[1],
    );
    expect(service.submitQuiz.mock.calls[0]?.[0]).toEqual({
      quizId,
      submissionId: expect.any(String),
      answers: [
        { questionId: 'q1', optionId: 'q1-b' },
        { questionId: 'q2', optionId: 'q2-a' },
      ],
    });
  });

  it('does not show a submit action for an empty quiz', async () => {
    service.getQuiz.mockResolvedValueOnce({ ...quiz, questions: [] });
    mount(quizPath(quizId));
    expect(await screen.findByText('Quiz chưa khả dụng')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Nộp bài' })).toBeNull();
  });
});

describe('signed media allowlist', () => {
  const origin = 'https://learnhub.example.test';
  const route =
    '/storage/v1/object/sign/lesson-media/course/rev/video.webm?token=synthetic';
  it('accepts only an expected origin, bucket and media type', () => {
    expect(validateSignedMedia(origin + route, origin, 'video')).toBe(
      origin + route,
    );
    expect(() =>
      validateSignedMedia(
        'https://other.example.test' + route,
        origin,
        'video',
      ),
    ).toThrow(AppError);
    expect(() =>
      validateSignedMedia(
        origin + route.replace('lesson-media', 'other-bucket'),
        origin,
        'video',
      ),
    ).toThrow(AppError);
    expect(() =>
      validateSignedMedia(origin + route, origin, 'captions'),
    ).toThrow(AppError);
    expect(() =>
      validateSignedMedia(origin + route.split('?')[0], origin, 'video'),
    ).toThrow(AppError);
  });
});

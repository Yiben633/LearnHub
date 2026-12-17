import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation, useNavigate } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '@/app/app';
import '@/features/auth/pages/auth-pages';
import '@/features/lessons/pages/lesson-page';
import '@/features/lessons/pages/student-pages';
import type { AuthService } from '@/features/auth/services/auth-service';
import { createLearningService } from '@/features/lessons/services/learning-service';
import { lessonPath } from '@/features/lessons/learning-paths';
import { AppError } from '@/services/app-error';

import { coursePath } from './course-path';
import { readCourseFilters } from './hooks/use-course-filters';
import {
  createCatalogService,
  type CatalogDetail,
} from './services/catalog-service';

vi.mock(import('./services/catalog-service'), async (original) => ({
  ...(await original()),
  createCatalogService: vi.fn(),
}));
vi.mock(
  import('@/features/lessons/services/learning-service'),
  async (original) => ({
    ...(await original()),
    createLearningService: vi.fn(),
  }),
);

const category = {
  id: '50000000-0000-4000-8000-000000000001',
  name: 'Lập trình',
};
const course: CatalogDetail = {
  id: '50000000-0000-4000-8000-000000000002',
  title: 'React nhập môn',
  category,
  level: 'beginner',
  instructorName: 'Giảng viên kiểm thử',
  publishedAt: '2026-12-01T00:00:00Z',
  thumbnailUrl: 'https://example.test/cover.jpg',
  durationSeconds: 1800,
  description: 'Làm quen với component.',
  curriculum: [
    {
      title: 'Chương nhập môn',
      lessons: [{ title: 'Component đầu tiên', durationSeconds: 1800 }],
    },
  ],
};
const path = coursePath(course.id);
const account = {
  id: 'catalog-fixture-account',
  email: 'catalog@example.test',
};
const getEnrollment =
  vi.fn<ReturnType<typeof createLearningService>['getEnrollment']>();
const enroll = vi.fn<ReturnType<typeof createLearningService>['enroll']>();
const listCourses =
  vi.fn<ReturnType<typeof createCatalogService>['listCourses']>();
const getCourse = vi.fn<ReturnType<typeof createCatalogService>['getCourse']>();
const listCategories =
  vi.fn<ReturnType<typeof createCatalogService>['listCategories']>();

function authService(role?: 'student' | 'instructor'): AuthService {
  const profile = {
    id: account.id,
    displayName: 'Tài khoản kiểm thử',
    role: role ?? 'student',
    avatarUrl: null,
  };
  return {
    subscribe(listener) {
      listener('INITIAL_SESSION', role ? account : null);
      return () => {};
    },
    signIn: vi.fn().mockResolvedValue(account),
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
    getProfile: vi.fn().mockResolvedValue(profile),
    updateDisplayName: vi.fn(),
    readPrivateProfile: vi.fn(),
    savePrivateProfile: vi.fn(),
    signProfileMedia: vi.fn(),
    saveProfileMedia: vi.fn(),
  };
}

function LocationProbe() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <output data-testid="catalog-location">{pathname + search}</output>
      <button type="button" onClick={() => void navigate(-1)}>
        Quay lại lịch sử
      </button>
    </>
  );
}

function mount(route: string, auth = authService()) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App environmentIssues={[]} authService={auth} />
      <LocationProbe />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(createCatalogService).mockReturnValue({
    listCourses,
    getCourse,
    listCategories,
  });
  vi.mocked(createLearningService).mockReturnValue({
    enroll,
    getEnrollment,
    signMedia: vi.fn(),
    listCourses: vi.fn(),
    getLesson: vi.fn(),
    completeLesson: vi.fn(),
    getQuiz: vi.fn(),
    submitQuiz: vi.fn(),
    listResults: vi.fn(),
    getResult: vi.fn(),
    getDashboard: vi.fn(),
  });
  listCategories.mockResolvedValue([category]);
  listCourses.mockImplementation(async ({ page = 1, pageSize = 12 }) => ({
    page,
    pageSize,
    total: 13,
    items: [page === 1 ? course : { ...course, title: 'React trang hai' }],
  }));
  getCourse.mockResolvedValue(course);
  getEnrollment.mockResolvedValue(null);
});

describe('Phase 06 public catalog', () => {
  it('announces loading until the server response and requests the first page once', async () => {
    type Page = Awaited<ReturnType<typeof listCourses>>;
    let finish!: (page: Page) => void;
    listCourses.mockReturnValueOnce(
      new Promise<Page>((resolve) => {
        finish = resolve;
      }),
    );
    mount('/courses');
    expect(await screen.findByText('Đang tải khóa học…')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: course.title })).toBeNull();
    await act(async () =>
      finish({ page: 1, pageSize: 12, total: 1, items: [course] }),
    );
    expect(
      await screen.findByRole('link', { name: course.title }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Đang tải khóa học…')).toBeNull();
    expect(listCourses).toHaveBeenCalledTimes(1);
  });

  it('normalizes URL search text without splitting characters or sending NUL to PostgreSQL', () => {
    const query = 'a'.repeat(99) + '📘';
    expect(
      readCourseFilters(new URLSearchParams({ q: '\0' + query + 'z' })).query,
    ).toBe(query);
  });

  it('loads featured courses and links published categories to URL filters', async () => {
    const user = userEvent.setup();
    mount('/');
    expect(
      await screen.findByRole('link', { name: course.title }),
    ).toHaveAttribute('href', path);
    expect(listCourses).toHaveBeenCalledWith(
      { page: 1, pageSize: 3, sort: 'newest' },
      expect.any(AbortSignal),
    );
    await user.click(screen.getByRole('link', { name: category.name }));
    expect(screen.getByTestId('catalog-location')).toHaveTextContent(
      '/courses?category=' + category.id,
    );
    expect(screen.getByRole('combobox', { name: 'Danh mục' })).toHaveValue(
      category.id,
    );
  });

  it('restores URL filters, requests a server page and restores state on Back', async () => {
    const user = userEvent.setup();
    mount(
      '/courses?q=React&level=beginner&sort=title_asc&category=' + category.id,
    );
    const next = await screen.findByRole('button', { name: 'Trang tiếp theo' });
    expect(listCourses).toHaveBeenLastCalledWith(
      {
        query: 'React',
        level: 'beginner',
        sort: 'title_asc',
        categoryId: category.id,
        page: 1,
        pageSize: 12,
      },
      expect.any(AbortSignal),
    );
    next.focus();
    await user.keyboard('{Enter}');
    expect(
      await screen.findByRole('link', { name: 'React trang hai' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Kết quả' })).toHaveFocus();
    expect(screen.getByTestId('catalog-location')).toHaveTextContent('page=2');
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Trình độ' }),
      'advanced',
    );
    expect(screen.getByTestId('catalog-location')).not.toHaveTextContent(
      'page=',
    );
    await user.click(screen.getByRole('button', { name: 'Quay lại lịch sử' }));
    expect(
      await screen.findByRole('link', { name: 'React trang hai' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Trình độ' })).toHaveValue(
      'beginner',
    );
  });

  it('debounces search, resets the page and recovers from an empty result', async () => {
    const user = userEvent.setup();
    mount('/courses?page=2');
    await screen.findByRole('link', { name: 'React trang hai' });
    listCourses.mockResolvedValueOnce({
      page: 1,
      pageSize: 12,
      total: 0,
      items: [],
    });
    const search = screen.getByRole('searchbox', { name: 'Tìm khóa học' });
    fireEvent.change(search, { target: { value: 'Re' } });
    fireEvent.change(search, { target: { value: 'React' } });
    expect(listCourses).toHaveBeenCalledTimes(1);
    const clear = await screen.findByRole('button', { name: 'Xóa bộ lọc' });
    expect(listCourses).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('catalog-location')).toHaveTextContent(
      '/courses?q=React',
    );
    expect(listCourses).toHaveBeenLastCalledWith(
      expect.objectContaining({ query: 'React', page: 1 }),
      expect.any(AbortSignal),
    );
    await user.click(clear);
    expect(
      await screen.findByRole('link', { name: course.title }),
    ).toBeInTheDocument();
    expect(search).toHaveValue('');
  });

  it('renders a recoverable catalog error', async () => {
    const user = userEvent.setup();
    listCourses.mockRejectedValueOnce(new AppError('NETWORK'));
    mount('/courses');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Chưa tải được khóa học',
    );
    screen.getByRole('button', { name: 'Thử lại' }).focus();
    await user.keyboard('{Enter}');
    expect(
      await screen.findByRole('link', { name: course.title }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Kết quả' })).toHaveFocus();
  });

  it('shows public metadata, falls back after an image error and returns from login', async () => {
    const user = userEvent.setup();
    const { container } = mount(path + '?from=catalog');
    expect(
      await screen.findByRole('heading', { name: course.title }),
    ).toBeInTheDocument();
    expect(screen.getByText('Component đầu tiên')).toBeInTheDocument();
    expect(
      document.head.querySelector('[property="og:title"]'),
    ).toHaveAttribute('content', course.title);
    const thumbnail = container.querySelector('img');
    expect(thumbnail).toBeTruthy();
    if (thumbnail) fireEvent.error(thumbnail);
    expect(
      container.querySelector('[data-slot="course-cover-fallback"]'),
    ).toBeInTheDocument();
    expect(getEnrollment).not.toHaveBeenCalled();
    await user.click(
      screen.getByRole('link', { name: 'Đăng nhập để ghi danh' }),
    );
    await user.type(
      await screen.findByLabelText('Email'),
      'catalog@example.test',
    );
    await user.type(screen.getByLabelText('Mật khẩu'), 'synthetic-local-value');
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(
      await screen.findByRole('button', { name: 'Ghi danh miễn phí' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('catalog-location')).toHaveTextContent(
      path + '?from=catalog',
    );
  });

  it('shows 404 for a valid but unavailable course', async () => {
    getCourse.mockRejectedValueOnce(new AppError('NOT_FOUND'));
    mount(path);
    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy khóa học' }),
    ).toBeInTheDocument();
    expect(document.head.querySelector('[name="robots"]')).toHaveAttribute(
      'content',
      'noindex',
    );
  });

  it('enrolls a Student via the mutation and shows the enrolled action after server revalidation', async () => {
    const user = userEvent.setup();
    enroll.mockResolvedValueOnce({
      id: 'enrollment-fixture',
      courseId: course.id,
      enrolledAt: course.publishedAt,
    });
    mount(path, authService('student'));
    const button = await screen.findByRole('button', {
      name: 'Ghi danh miễn phí',
    });
    const resumeLessonId = '50000000-0000-4000-8000-000000000003';
    getEnrollment.mockResolvedValueOnce({
      id: 'enrollment-fixture',
      enrolledAt: course.publishedAt,
      resumeLessonId,
    });
    await user.click(button);
    expect(
      await screen.findByRole('link', { name: 'Tiếp tục học' }),
    ).toHaveAttribute('href', lessonPath(course.id, resumeLessonId));
    expect(enroll).toHaveBeenCalledExactlyOnceWith(course.id);
    expect(getEnrollment).toHaveBeenCalledTimes(2);
  });

  it('shows metadata without querying private enrollment for an Instructor', async () => {
    mount(path, authService('instructor'));
    const panel = await screen.findByRole('complementary', {
      name: 'Ghi danh và thông tin khóa học',
    });
    await waitFor(() =>
      expect(
        within(panel).getByText('Khóa học này dành cho học viên ghi danh.'),
      ).toBeInTheDocument(),
    );
    expect(getEnrollment).not.toHaveBeenCalled();
    expect(enroll).not.toHaveBeenCalled();
  });

  it('revalidates public detail when the course is archived before enrollment', async () => {
    const user = userEvent.setup();
    await act(async () => {
      mount(path, authService('student'));
    });
    const enrollAction = await screen.findByRole('button', {
      name: 'Ghi danh miễn phí',
    });
    enroll.mockRejectedValueOnce(new AppError('NOT_FOUND'));
    getCourse.mockRejectedValueOnce(new AppError('NOT_FOUND'));
    await user.click(enrollAction);
    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy khóa học' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Ghi danh miễn phí' }),
    ).toBeNull();
  });

  it('discards a late enrollment lookup when the viewer switches accounts', async () => {
    const auth = authService('student');
    const secondAccount = {
      id: 'second-catalog-account',
      email: 'second@example.test',
    };
    const listener =
      vi.fn<(event: 'SIGNED_IN', user: typeof account) => void>();
    auth.subscribe = (notify) => {
      notify('INITIAL_SESSION', account);
      listener.mockImplementation(notify);
      return () => {};
    };
    auth.getProfile = vi
      .fn()
      .mockResolvedValueOnce({
        id: account.id,
        displayName: 'Học viên A',
        role: 'student',
        avatarUrl: null,
      })
      .mockResolvedValueOnce({
        id: secondAccount.id,
        displayName: 'Học viên B',
        role: 'student',
        avatarUrl: null,
      });
    type Enrollment = Awaited<ReturnType<typeof getEnrollment>>;
    let completeLookup!: (value: Enrollment) => void;
    getEnrollment.mockReturnValueOnce(
      new Promise<Enrollment>((resolve) => {
        completeLookup = resolve;
      }),
    );
    mount(path, auth);
    await waitFor(() => expect(getEnrollment).toHaveBeenCalledTimes(1));
    const originalSignal = getEnrollment.mock.calls[0]?.[1];
    act(() => listener('SIGNED_IN', secondAccount));
    await screen.findByRole('button', { name: 'Ghi danh miễn phí' });
    expect(originalSignal?.aborted).toBe(true);
    await act(async () => {
      completeLookup({
        id: 'previous-enrollment',
        enrolledAt: course.publishedAt,
        resumeLessonId: null,
      });
    });
    expect(screen.queryByRole('link', { name: 'Tiếp tục học' })).toBeNull();
  });
});

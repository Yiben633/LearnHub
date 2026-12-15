import { useQuery } from '@tanstack/react-query';
import { useRef } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';

import {
  DataTable,
  type DataTableColumn,
} from '@/components/common/data-table';
import { EmptyState } from '@/components/common/feedback-state';
import { Pagination } from '@/components/common/pagination';
import { SearchInput } from '@/components/common/search-input';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { isCourseId } from '@/features/courses/course-path';
import { levelLabels } from '@/features/courses/course-presentation';
import {
  courseStatus,
  ownedCourseSort,
  type CourseSummary,
  type createAuthoringService,
} from '@/features/courses/services/authoring-service';
import { ProgressMeter } from '@/features/lessons/progress-meter';
import { AppError } from '@/services/app-error';

import { instructorQueries, useInstructorId } from './authoring-queries';
import { instructorDate, statusLabels } from './authoring-presentation';
import {
  AuthoringError,
  AuthoringLoading,
  CourseStatusBadge,
} from './authoring-ui';
import { CourseForm } from './course-form';
import {
  courseStudentsPath,
  createCoursePath,
  editCoursePath,
  instructorCoursesPath,
} from './instructor-paths';

function parsePage(value: string | null) {
  return value && /^[1-9][0-9]*$/.test(value) && Number(value) <= 2_147_483_647
    ? Number(value)
    : 1;
}

const courseColumns: DataTableColumn<CourseSummary>[] = [
  {
    id: 'course',
    header: 'Khóa học',
    cell: (course) => (
      <Link
        className="focus-ring rounded-sm font-semibold wrap-anywhere text-primary underline"
        to={editCoursePath(course.id)}
      >
        {course.title}
      </Link>
    ),
  },
  {
    id: 'status',
    header: 'Trạng thái',
    cell: (course) => <CourseStatusBadge status={course.status} />,
  },
  {
    id: 'level',
    header: 'Trình độ',
    cell: (course) => (course.level ? levelLabels[course.level] : 'Chưa chọn'),
  },
  {
    id: 'updated',
    header: 'Cập nhật',
    cell: (course) => instructorDate.format(new Date(course.updatedAt)),
  },
  {
    id: 'students',
    header: 'Học viên',
    cell: (course) => (
      <Link
        className="focus-ring rounded-sm text-primary underline"
        to={courseStudentsPath(course.id)}
        aria-label={`Xem học viên khóa ${course.title}`}
      >
        Xem học viên
      </Link>
    ),
  },
];

export function InstructorDashboardPage() {
  const account = useInstructorId();
  const [params] = useSearchParams();
  const stats = params.get('view') === 'stats';
  const dashboard = useQuery(instructorQueries.dashboard(account));
  return (
    <div className="grid gap-6">
      <header className="portal-intro grid gap-3 border-b border-border pb-5">
        <h1 className="text-3xl font-bold">
          {stats ? 'Thống kê giảng dạy' : 'Bảng điều khiển Giảng viên'}
        </h1>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link to={createCoursePath}>Tạo khóa học</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/profile">Xem hồ sơ</Link>
          </Button>
        </div>
      </header>
      {dashboard.isPending ? (
        <AuthoringLoading />
      ) : dashboard.isError ? (
        <AuthoringError
          error={dashboard.error}
          retry={() => void dashboard.refetch()}
        />
      ) : (
        <>
          <section
            aria-label="Số liệu khóa học thuộc sở hữu"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            <p className="grid gap-1 rounded-xl border border-border bg-background p-4">
              <strong className="text-2xl">
                {dashboard.data.enrollmentCount}
              </strong>
              Lượt ghi danh
            </p>
            {courseStatus.options.map((status) => (
              <p
                key={status}
                className="grid gap-1 rounded-xl border border-border bg-background p-4"
              >
                <strong className="text-2xl">
                  {dashboard.data.countsByStatus[status]}
                </strong>
                {statusLabels[status]}
              </p>
            ))}
          </section>
          {!stats && (
            <section className="grid gap-3" aria-labelledby="instructor-recent">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="instructor-recent" className="text-xl font-semibold">
                  Khóa học gần đây
                </h2>
                <Link
                  to={instructorCoursesPath}
                  className="focus-ring rounded-sm text-primary underline"
                >
                  Tất cả khóa học
                </Link>
              </div>
              <DataTable
                caption="Khóa học gần đây"
                rows={dashboard.data.recentCourses}
                columns={courseColumns}
                getRowKey={({ id }) => id}
              />
            </section>
          )}
        </>
      )}
    </div>
  );
}

export function InstructorCoursesPage() {
  const account = useInstructorId();
  const [params, setParams] = useSearchParams();
  const workspace = params.get('view');
  const task =
    workspace === 'lessons'
      ? {
          title: 'Bài giảng',
          label: 'Mở bài giảng',
          path: (id: string) => editCoursePath(id) + '?tab=curriculum',
        }
      : workspace === 'quizzes'
        ? {
            title: 'Bài kiểm tra',
            label: 'Mở bài kiểm tra',
            path: (id: string) => editCoursePath(id) + '?tab=quiz',
          }
        : workspace === 'learners'
          ? {
              title: 'Học viên',
              label: 'Xem học viên',
              path: courseStudentsPath,
            }
          : undefined;
  const columns: typeof courseColumns = task
    ? [
        ...courseColumns.filter(({ id }) => id !== 'students'),
        {
          id: 'task',
          header: 'Thao tác',
          cell: (course) => (
            <Link
              className="focus-ring rounded-sm text-primary underline"
              to={task.path(course.id)}
              aria-label={task.label + ' ' + course.title}
            >
              {task.label}
            </Link>
          ),
        },
      ]
    : courseColumns;
  const query = Array.from((params.get('q') ?? '').replaceAll('\0', '').trim())
    .slice(0, 100)
    .join('');
  const status = courseStatus.safeParse(params.get('status'));
  const sort = ownedCourseSort.safeParse(params.get('sort')).data ?? 'newest';
  const page = parsePage(params.get('page'));
  const courses = useQuery(
    instructorQueries.courses(account, {
      query: query || undefined,
      status: status.data,
      page,
      sort,
    }),
  );
  const heading = useRef<HTMLHeadingElement>(null);
  function change(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== 'page') next.delete('page');
    if (name === 'page') heading.current?.focus();
    setParams(next, { replace: name === 'q', preventScrollReset: true });
  }
  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold">
          {task?.title ?? 'Khóa học của tôi'}
        </h1>
        <Button asChild>
          <Link to={createCoursePath}>Tạo khóa học</Link>
        </Button>
      </header>
      <div className="grid gap-3 rounded-xl border border-border bg-background p-4 sm:grid-cols-3">
        <SearchInput
          label="Tìm khóa học của tôi"
          value={(params.get('q') ?? '').replaceAll('\0', '')}
          onChange={(value) =>
            change('q', Array.from(value).slice(0, 100).join(''))
          }
        />
        <Field label="Trạng thái">
          {(props) => (
            <Select
              {...props}
              value={status.data ?? ''}
              onChange={(event) => change('status', event.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              {courseStatus.options.map((value) => (
                <option key={value} value={value}>
                  {statusLabels[value]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Sắp xếp">
          {(props) => (
            <Select
              {...props}
              value={sort}
              onChange={(event) =>
                change(
                  'sort',
                  event.target.value === 'newest' ? '' : event.target.value,
                )
              }
            >
              <option value="newest">Cập nhật gần nhất</option>
              <option value="oldest">Cập nhật lâu nhất</option>
            </Select>
          )}
        </Field>
      </div>
      {courses.isPending ? (
        <AuthoringLoading />
      ) : courses.isError ? (
        <AuthoringError
          error={courses.error}
          retry={() => void courses.refetch()}
        />
      ) : (
        <>
          {courses.data.items.length ? (
            <DataTable
              caption="Khóa học của giảng viên"
              rows={courses.data.items}
              columns={columns}
              getRowKey={({ id }) => id}
            />
          ) : (
            <EmptyState
              title="Không có khóa học phù hợp"
              description="Thử thay đổi bộ lọc hoặc tạo bản nháp."
              action={
                query || status.success || page > 1 || sort !== 'newest' ? (
                  <Button
                    variant="outline"
                    onClick={() =>
                      setParams(task && workspace ? { view: workspace } : {})
                    }
                  >
                    Xóa bộ lọc
                  </Button>
                ) : undefined
              }
            />
          )}
          <Pagination
            page={page}
            pageCount={Math.ceil(courses.data.total / courses.data.pageSize)}
            onPageChange={(next) =>
              change('page', next > 1 ? String(next) : '')
            }
          />
        </>
      )}
    </div>
  );
}

export function CreateCoursePage() {
  const account = useInstructorId();
  const navigate = useNavigate();
  return (
    <div className="grid gap-4">
      <h1 className="text-3xl font-bold">Tạo khóa học</h1>
      <CourseForm
        account={account}
        onCreated={(id) => void navigate(editCoursePath(id), { replace: true })}
      />
    </div>
  );
}

type AuthoringService = ReturnType<typeof createAuthoringService>;
type Learner = Awaited<
  ReturnType<AuthoringService['listLearners']>
>['items'][number];
type Attempt = Awaited<
  ReturnType<AuthoringService['listAttempts']>
>['items'][number];
const learnerColumns: DataTableColumn<Learner>[] = [
  { id: 'name', header: 'Học viên', cell: (item) => item.displayName },
  {
    id: 'date',
    header: 'Ghi danh lúc',
    cell: (item) => instructorDate.format(new Date(item.enrolledAt)),
  },
  {
    id: 'progress',
    header: 'Tiến độ',
    cell: (item) => (
      <ProgressMeter
        label={`Tiến độ của ${item.displayName}`}
        progress={item.progress}
      />
    ),
  },
];
const attemptColumns: DataTableColumn<Attempt>[] = [
  { id: 'name', header: 'Học viên', cell: (item) => item.displayName },
  { id: 'quiz', header: 'Quiz', cell: (item) => item.quizTitle },
  {
    id: 'result',
    header: 'Kết quả',
    cell: (item) => `${item.score}% · ${item.passed ? 'Đạt' : 'Chưa đạt'}`,
  },
  {
    id: 'date',
    header: 'Nộp lúc',
    cell: (item) => instructorDate.format(new Date(item.submittedAt)),
  },
];

function CourseStudents({ id }: { id: string }) {
  const account = useInstructorId();
  const [params, setParams] = useSearchParams();
  const learnerPage = parsePage(params.get('learners'));
  const attemptPage = parsePage(params.get('attempts'));
  const course = useQuery(instructorQueries.course(account, id));
  const learners = useQuery({
    ...instructorQueries.learners(account, id, learnerPage),
    enabled: course.isSuccess,
  });
  const attempts = useQuery({
    ...instructorQueries.attempts(account, id, attemptPage),
    enabled: course.isSuccess,
  });
  function paginate(key: string, page: number) {
    const next = new URLSearchParams(params);
    next.set(key, String(page));
    setParams(next, { preventScrollReset: true });
  }
  if (course.isPending) return <AuthoringLoading />;
  if (course.isError)
    return (
      <AuthoringError
        error={course.error}
        retry={() => void course.refetch()}
      />
    );
  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <h1 className="text-3xl font-bold wrap-anywhere">
          Học viên · {course.data.title}
        </h1>
        <Link
          to={editCoursePath(id)}
          className="focus-ring w-fit rounded-sm text-primary underline"
        >
          Quay lại khóa học
        </Link>
      </header>
      <section aria-labelledby="course-learners" className="grid gap-3">
        <h2 id="course-learners" className="text-xl font-semibold">
          Danh sách ghi danh
        </h2>
        {learners.isPending ? (
          <AuthoringLoading />
        ) : learners.isError ? (
          <AuthoringError
            error={learners.error}
            retry={() => void learners.refetch()}
          />
        ) : (
          <>
            <DataTable
              caption="Danh sách ghi danh"
              rows={learners.data.items}
              columns={learnerColumns}
              getRowKey={({ learnerId }) => learnerId}
            />
            <Pagination
              label="Phân trang ghi danh"
              page={learnerPage}
              pageCount={Math.ceil(
                learners.data.total / learners.data.pageSize,
              )}
              onPageChange={(next) => paginate('learners', next)}
            />
          </>
        )}
      </section>
      <section aria-labelledby="course-attempts" className="grid gap-3">
        <h2 id="course-attempts" className="text-xl font-semibold">
          Kết quả quiz
        </h2>
        {attempts.isPending ? (
          <AuthoringLoading />
        ) : attempts.isError ? (
          <AuthoringError
            error={attempts.error}
            retry={() => void attempts.refetch()}
          />
        ) : (
          <>
            <DataTable
              caption="Kết quả quiz của khóa học"
              rows={attempts.data.items}
              columns={attemptColumns}
              getRowKey={({ id }) => id}
            />
            <Pagination
              label="Phân trang kết quả"
              page={attemptPage}
              pageCount={Math.ceil(
                attempts.data.total / attempts.data.pageSize,
              )}
              onPageChange={(next) => paginate('attempts', next)}
            />
          </>
        )}
      </section>
    </div>
  );
}

export function CourseStudentsPage() {
  const { id } = useParams();
  return isCourseId(id) ? (
    <CourseStudents id={id.toLowerCase()} />
  ) : (
    <AuthoringError error={new AppError('NOT_FOUND')} />
  );
}

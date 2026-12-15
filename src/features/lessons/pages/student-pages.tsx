import { useQuery } from '@tanstack/react-query';
import { BookOpen, ClipboardCheck } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router';

import { EmptyState } from '@/components/common/feedback-state';
import { Pagination } from '@/components/common/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/auth-context';
import { isCourseId } from '@/features/courses/course-path';

import { LearningError, LearningLoading } from '../learning-feedback';
import {
  lessonPath,
  resultPath,
  studentCoursesPath,
  studentResultsPath,
} from '../learning-paths';
import { learningQueries, useStudentId } from '../learning-queries';
import { ProgressMeter } from '../progress-meter';
import type { EnrolledCourse, QuizAttempt } from '../services/learning-service';

const dateFormat = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'short',
});

function CourseList({ courses }: { courses: EnrolledCourse[] }) {
  if (courses.length === 0)
    return (
      <EmptyState
        title="Bạn chưa ghi danh khóa học nào"
        description="Chọn khóa học miễn phí phù hợp với bạn."
        action={
          <Button asChild>
            <Link to="/courses">Khám phá khóa học</Link>
          </Button>
        }
      />
    );
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {courses.map((course) => (
        <li
          key={course.courseId}
          className="grid min-w-0 content-start gap-3 rounded-xl border border-border bg-background p-4"
        >
          <h3 className="text-lg font-semibold wrap-anywhere">
            {course.title}
          </h3>
          {course.status === 'archived' && (
            <Badge tone="warning" className="w-fit">
              Đã lưu trữ
            </Badge>
          )}
          <ProgressMeter
            progress={course.progress}
            label={`Tiến độ ${course.title}`}
          />
          {course.resumeLessonId ? (
            <Button asChild variant="outline" className="justify-self-start">
              <Link
                to={lessonPath(course.courseId, course.resumeLessonId)}
                aria-label={`Tiếp tục học ${course.title}`}
              >
                Tiếp tục học
              </Link>
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">
              Khóa học chưa có bài.
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function AttemptSummary({ attempt }: { attempt: QuizAttempt }) {
  return (
    <>
      <h3 className="font-semibold wrap-anywhere">{attempt.quizTitle}</h3>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Badge tone={attempt.passed ? 'success' : 'warning'}>
          {attempt.passed ? 'Đạt' : 'Chưa đạt'}
        </Badge>
        <span>
          <strong>{attempt.score}%</strong> · Ngưỡng {attempt.passingScore}%
        </span>
        <time dateTime={attempt.submittedAt} className="text-muted-foreground">
          {dateFormat.format(new Date(attempt.submittedAt))}
        </time>
      </div>
    </>
  );
}

function AttemptList({ attempts }: { attempts: QuizAttempt[] }) {
  if (!attempts.length)
    return (
      <EmptyState
        title="Chưa có kết quả"
        description="Kết quả xuất hiện sau khi nộp quiz."
      />
    );
  return (
    <ul className="grid gap-3">
      {attempts.map((attempt) => (
        <li
          key={attempt.id}
          className="grid gap-2 rounded-xl border border-border bg-background p-4"
        >
          <AttemptSummary attempt={attempt} />
          <Link
            to={resultPath(attempt.id)}
            className="focus-ring w-fit rounded-sm font-medium text-primary underline"
            aria-label={`Xem kết quả ${attempt.quizTitle}`}
          >
            Xem kết quả
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function StudentDashboardPage() {
  const account = useStudentId();
  const { state } = useAuth();
  const dashboard = useQuery(learningQueries.dashboard(account));
  return (
    <div className="grid gap-7">
      <header className="portal-intro student-welcome rounded-2xl border border-border p-5 sm:p-7">
        <p className="mb-2 text-sm font-semibold text-primary">
          Không gian học tập
        </p>
        <h1 className="max-w-3xl text-3xl font-bold tracking-tight">
          Chào{' '}
          {state.status === 'authenticated' && state.profile.displayName.trim()
            ? state.profile.displayName
            : 'bạn'}
          , tiếp tục lộ trình học hôm nay
        </h1>
        <p className="mt-3 text-muted-foreground wrap-anywhere">
          Theo dõi các khóa học đã ghi danh và tiếp tục từ bài học gần nhất.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/courses">Tìm khóa học</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to={studentCoursesPath}>Khóa học của tôi</Link>
          </Button>
        </div>
      </header>
      {dashboard.isPending ? (
        <LearningLoading />
      ) : dashboard.isError ? (
        <LearningError
          error={dashboard.error}
          retry={() => void dashboard.refetch()}
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <p className="portal-panel grid gap-2 p-5">
              <BookOpen aria-hidden="true" className="size-5 text-primary" />
              <strong className="text-3xl tabular-nums">
                {dashboard.data.enrolledCount}
              </strong>
              <span className="text-sm text-muted-foreground">
                Khóa đã ghi danh
              </span>
            </p>
            <p className="portal-panel grid gap-2 p-5">
              <ClipboardCheck
                aria-hidden="true"
                className="size-5 text-primary"
              />
              <strong className="text-3xl tabular-nums">
                {dashboard.data.recentResults.length}
              </strong>
              <span className="text-sm text-muted-foreground">
                Kết quả gần đây
              </span>
            </p>
          </div>
          <section aria-labelledby="recent-courses" className="grid gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="recent-courses" className="text-xl font-semibold">
                Tiếp tục học
              </h2>
              <Button asChild variant="outline">
                <Link to={studentCoursesPath}>Tất cả khóa đã ghi danh</Link>
              </Button>
            </div>
            <CourseList courses={dashboard.data.recentCourses} />
          </section>
          <section aria-labelledby="recent-results" className="grid gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="recent-results" className="text-xl font-semibold">
                Kết quả gần đây
              </h2>
              <Button asChild variant="outline">
                <Link to={studentResultsPath}>Xem lịch sử</Link>
              </Button>
            </div>
            <AttemptList attempts={dashboard.data.recentResults} />
          </section>
        </>
      )}
    </div>
  );
}

function usePortalPage() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('page') ?? '';
  const value = Number(raw);
  const page = /^[1-9][0-9]*$/.test(raw) && value <= 2_147_483_647 ? value : 1;
  const heading = useRef<HTMLHeadingElement>(null);
  function changePage(next: number) {
    const search = new URLSearchParams(params);
    if (next > 1) search.set('page', String(next));
    else search.delete('page');
    heading.current?.focus();
    setParams(search, { preventScrollReset: true });
  }
  return { page, params, heading, changePage };
}

export function MyCoursesPage() {
  const account = useStudentId();
  const { page, heading, changePage } = usePortalPage();
  const courses = useQuery(learningQueries.courses(account, page));
  return (
    <div className="grid gap-5">
      <h1
        ref={heading}
        tabIndex={-1}
        className="text-3xl font-bold tracking-tight"
      >
        Khóa học của tôi
      </h1>
      {courses.isPending ? (
        <LearningLoading />
      ) : courses.isError ? (
        <LearningError
          error={courses.error}
          retry={() => void courses.refetch()}
        />
      ) : (
        <section className="grid gap-4" aria-label="Danh sách khóa đã ghi danh">
          <h2 className="sr-only">Khóa đã ghi danh</h2>
          {courses.data.items.length || page === 1 ? (
            <CourseList courses={courses.data.items} />
          ) : (
            <EmptyState
              title="Trang này không có khóa học"
              description="Quay về trang đầu để xem danh sách."
              action={<Button onClick={() => changePage(1)}>Về trang 1</Button>}
            />
          )}
          {courses.data.items.length > 0 && (
            <Pagination
              label="Phân trang khóa đã ghi danh"
              page={page}
              pageCount={Math.ceil(courses.data.total / courses.data.pageSize)}
              onPageChange={changePage}
            />
          )}
        </section>
      )}
    </div>
  );
}

function SelectedAttempt({ id, account }: { id: string; account: string }) {
  const attempt = useQuery(learningQueries.attempt(account, id));
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!attempt.isPending) heading.current?.focus();
  }, [attempt.isPending]);
  return (
    <section
      className="grid gap-3 rounded-xl border border-primary/30 bg-accent/40 p-4"
      aria-labelledby="selected-attempt"
    >
      <h2
        id="selected-attempt"
        ref={heading}
        tabIndex={-1}
        className="text-xl font-semibold"
      >
        Chi tiết kết quả
      </h2>
      {attempt.isPending ? (
        <LearningLoading />
      ) : attempt.isError ? (
        <p role="alert" className="text-danger">
          Không xem được kết quả. {attempt.error.message}
        </p>
      ) : (
        <AttemptSummary attempt={attempt.data} />
      )}
    </section>
  );
}

export function StudentResultsPage() {
  const account = useStudentId();
  const { page, params, heading, changePage } = usePortalPage();
  const results = useQuery(learningQueries.attempts(account, page));
  const attempt = params.get('attempt');
  return (
    <div className="grid gap-5">
      <h1
        ref={heading}
        tabIndex={-1}
        className="text-3xl font-bold tracking-tight"
      >
        Kết quả học tập
      </h1>
      {isCourseId(attempt) ? (
        <SelectedAttempt key={attempt} id={attempt} account={account} />
      ) : attempt !== null ? (
        <p role="alert" className="text-danger">
          Không tìm thấy kết quả.
        </p>
      ) : null}
      <section aria-labelledby="attempt-history" className="grid gap-3">
        <h2 id="attempt-history" className="text-xl font-semibold">
          Lịch sử nộp quiz
        </h2>
        {results.isPending ? (
          <LearningLoading />
        ) : results.isError ? (
          <LearningError
            error={results.error}
            retry={() => void results.refetch()}
          />
        ) : (
          <>
            {results.data.items.length || page === 1 ? (
              <AttemptList attempts={results.data.items} />
            ) : (
              <EmptyState
                title="Trang này không có kết quả"
                description="Quay về trang đầu để xem lịch sử."
                action={
                  <Button onClick={() => changePage(1)}>Về trang 1</Button>
                }
              />
            )}
            {results.data.items.length > 0 && (
              <Pagination
                label="Phân trang lịch sử quiz"
                page={page}
                pageCount={Math.ceil(
                  results.data.total / results.data.pageSize,
                )}
                onPageChange={changePage}
              />
            )}
          </>
        )}
      </section>
    </div>
  );
}

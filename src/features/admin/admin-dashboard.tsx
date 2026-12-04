import { useQuery } from '@tanstack/react-query';
import { lazy, Suspense } from 'react';
import { Link, useSearchParams } from 'react-router';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

import { adminCoursesPath, adminUsersPath } from './admin-paths';
import { adminQueries, useAdminId } from './admin-queries';
import { AdminError, AdminLoading } from './admin-ui';

const CourseStatusChart = lazy(() => import('./course-status-chart'));

export function AdminDashboardPage() {
  const account = useAdminId();
  const [params] = useSearchParams();
  const stats = params.get('view') === 'stats';
  const query = useQuery(adminQueries.dashboard(account));
  const data = query.data;
  const chart = data
    ? [
        { name: 'Đã xuất bản', count: data.publishedCourseCount },
        { name: 'Chờ duyệt', count: data.pendingCourseCount },
      ]
    : [];

  return (
    <div className="grid gap-6">
      <header className="portal-intro grid gap-3 border-b border-border pb-4">
        <h1 className="text-3xl font-bold">
          {stats ? 'Thống kê hệ thống' : 'Tổng quan quản trị'}
        </h1>
        {!stats && (
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link to={adminCoursesPath}>Mở hàng đợi duyệt</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={adminUsersPath}>Quản lý người dùng</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/profile">Xem hồ sơ</Link>
            </Button>
          </div>
        )}
      </header>
      {query.isPending ? (
        <AdminLoading />
      ) : query.isError ? (
        <AdminError error={query.error} retry={() => void query.refetch()} />
      ) : (
        data && (
          <>
            <dl
              aria-label="Số liệu hệ thống"
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
            >
              {(
                [
                  ['Người dùng', data.userCount],
                  ['Khóa đã xuất bản', data.publishedCourseCount],
                  ['Khóa chờ duyệt', data.pendingCourseCount],
                  ['Lượt ghi danh', data.enrollmentCount],
                  ['Lượt nộp quiz', data.quizAttemptCount],
                ] as const
              ).map(([label, count]) => (
                <div key={label} className="portal-panel grid gap-1 p-4">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="text-2xl font-bold text-foreground tabular-nums">
                    {count.toLocaleString('vi-VN')}
                  </dd>
                </div>
              ))}
            </dl>
            <figure
              className="portal-panel min-w-0 p-4 sm:p-6"
              aria-labelledby="admin-chart-title"
            >
              <figcaption
                id="admin-chart-title"
                className="mb-3 text-xl font-semibold"
              >
                Khóa học theo trạng thái
              </figcaption>
              {chart.every(({ count }) => count === 0) ? (
                <p className="text-muted-foreground">
                  Chưa có khóa đã xuất bản hoặc đang chờ duyệt.
                </p>
              ) : (
                <Suspense fallback={<Skeleton className="h-60" />}>
                  <CourseStatusChart data={chart} />
                </Suspense>
              )}
            </figure>
          </>
        )
      )}
    </div>
  );
}

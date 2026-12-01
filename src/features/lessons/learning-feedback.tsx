import { Link } from 'react-router';

import { ErrorState } from '@/components/common/feedback-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AppError } from '@/services/app-error';

import { studentCoursesPath } from './learning-paths';

export function LearningLoading() {
  return (
    <div aria-busy="true" className="grid gap-3">
      <p role="status" className="sr-only">
        Đang tải dữ liệu học tập…
      </p>
      <Skeleton className="h-20 rounded-xl" />
      <Skeleton className="h-28 rounded-xl" />
    </div>
  );
}

export function LearningNotFound() {
  return (
    <section className="grid justify-items-start gap-4 rounded-2xl border border-border bg-background p-6">
      <h1 className="text-2xl font-bold">Không tìm thấy tài nguyên học tập</h1>
      <p role="alert" className="text-muted-foreground">
        Mã lỗi 404. Hãy kiểm tra đường dẫn và trạng thái ghi danh.
      </p>
      <Button asChild variant="outline">
        <Link to={studentCoursesPath}>Về khóa học của tôi</Link>
      </Button>
    </section>
  );
}

export function LearningError({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  if (error instanceof AppError && error.code === 'NOT_FOUND')
    return <LearningNotFound />;
  return (
    <ErrorState
      title="Chưa tải được dữ liệu học tập"
      description={error.message}
      onRetry={retry}
    />
  );
}

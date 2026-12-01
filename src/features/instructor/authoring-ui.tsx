import { Link } from 'react-router';

import { ErrorState } from '@/components/common/feedback-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { CourseStatus } from '@/features/courses/services/authoring-service';
import { AppError } from '@/services/app-error';

import { statusLabels } from './authoring-presentation';
import { instructorCoursesPath } from './instructor-paths';

const tones = {
  draft: 'neutral',
  pending_review: 'warning',
  published: 'success',
  rejected: 'danger',
  archived: 'neutral',
} as const;

export function CourseStatusBadge({ status }: { status: CourseStatus }) {
  return <Badge tone={tones[status]}>{statusLabels[status]}</Badge>;
}

export function AuthoringLoading() {
  return (
    <div aria-busy="true" className="grid gap-4">
      <span role="status" className="sr-only">
        Đang tải dữ liệu…
      </span>
      <Skeleton className="h-20" />
      <Skeleton className="h-32" />
    </div>
  );
}

export function AuthoringError({
  error,
  retry,
}: {
  error: Error;
  retry?: () => void;
}) {
  if (
    error instanceof AppError &&
    (error.code === 'NOT_FOUND' || error.code === 'FORBIDDEN')
  ) {
    return (
      <div className="grid justify-items-start gap-4 rounded-xl border border-border bg-background p-6">
        <h1 className="text-2xl font-bold">Không tìm thấy khóa học</h1>
        <p role="alert">
          Khóa học không tồn tại hoặc nằm ngoài quyền truy cập của bạn.
        </p>
        <Button asChild variant="outline">
          <Link to={instructorCoursesPath}>Về khóa học của tôi</Link>
        </Button>
      </div>
    );
  }
  return (
    <ErrorState
      title="Chưa tải được dữ liệu giảng viên"
      description={error.message}
      onRetry={retry}
    />
  );
}

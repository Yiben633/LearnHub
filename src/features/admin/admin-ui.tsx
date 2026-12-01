import { EmptyState, ErrorState } from '@/components/common/feedback-state';
import { Pagination } from '@/components/common/pagination';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function AdminLoading() {
  return (
    <div aria-busy="true" className="grid gap-3">
      <p role="status" className="sr-only">
        Đang tải dữ liệu quản trị…
      </p>
      <Skeleton className="h-16" />
      <Skeleton className="h-32" />
    </div>
  );
}

export function AdminError({
  error,
  retry,
}: {
  error: Error;
  retry?: () => void;
}) {
  return (
    <ErrorState
      title="Chưa tải được dữ liệu quản trị"
      description={error.message}
      onRetry={retry}
    />
  );
}

export function AdminPaging({
  label,
  page,
  total,
  pageSize,
  onChange,
}: {
  label: string;
  page: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
}) {
  const count = Math.ceil(total / pageSize);
  if (page > Math.max(1, count))
    return (
      <EmptyState
        title="Trang này không còn dữ liệu"
        description="Quay lại trang đầu để xem danh sách."
        action={<Button onClick={() => onChange(1)}>Về trang 1</Button>}
      />
    );
  return (
    <Pagination
      label={label}
      page={page}
      pageCount={count}
      onPageChange={onChange}
    />
  );
}

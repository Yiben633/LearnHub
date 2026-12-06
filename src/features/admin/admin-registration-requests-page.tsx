import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';

import { ConfirmDialog } from '@/components/common/confirm-dialog';
import {
  DataTable,
  type DataTableColumn,
} from '@/components/common/data-table';
import { EmptyState } from '@/components/common/feedback-state';
import { Button } from '@/components/ui/button';
import { instructorDate } from '@/features/instructor/authoring-presentation';
import { adminKeys } from '@/features/users/services/admin-service';

import { useAdminId, useAdminMutation } from './admin-queries';
import {
  createAdminRegistrationService,
  type AdminRegistrationDecision,
  type AdminRegistrationRequest,
} from './admin-registration-service';
import { AdminError, AdminLoading, AdminPaging } from './admin-ui';

const decisions = [
  {
    value: 'approve',
    label: 'Duyệt yêu cầu',
    description: 'Tài khoản đã xác minh sẽ được cấp quyền quản trị.',
  },
  {
    value: 'reject',
    label: 'Từ chối yêu cầu',
    description:
      'Tài khoản sẽ thấy trạng thái bị từ chối và không được cấp quyền.',
  },
] as const;

export function AdminRegistrationRequestsPage() {
  const account = useAdminId();
  const [page, setPage] = useState(1);
  const decisionInFlight = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const requests = useQuery({
    queryKey: [...adminKeys.account(account), 'registration-requests', page],
    queryFn: ({ signal }) =>
      createAdminRegistrationService().list(page, signal),
    retry: false,
  });
  const decide = useAdminMutation(
    account,
    'registration-requests',
    ({ id, decision }: { id: string; decision: AdminRegistrationDecision }) =>
      createAdminRegistrationService().decide(id, decision),
    'Đã cập nhật yêu cầu quản trị viên.',
  );
  const columns: DataTableColumn<AdminRegistrationRequest>[] = [
    {
      id: 'email',
      header: 'Email đã xác minh',
      cell: (item) => <bdi className="wrap-anywhere">{item.email}</bdi>,
    },
    {
      id: 'submitted',
      header: 'Ngày gửi',
      cell: (item) => instructorDate.format(new Date(item.submittedAt)),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (item) => (
        <div className="flex flex-wrap gap-2">
          {decisions.map(({ value, label, description }) => (
            <ConfirmDialog
              key={value}
              trigger={
                <Button
                  variant="outline"
                  aria-disabled={decide.isPending}
                  aria-label={`${label}: ${item.email}`}
                  onClick={(event) => {
                    if (decide.isPending) event.preventDefault();
                  }}
                >
                  {label}
                </Button>
              }
              title={label}
              description={description}
              confirmLabel={label}
              destructive={value === 'reject'}
              onConfirm={() => {
                if (decisionInFlight.current) return;
                decisionInFlight.current = true;
                void decide
                  .mutateAsync({ id: item.id, decision: value })
                  .then(() => heading.current?.focus())
                  .catch(() => {})
                  .finally(() => {
                    decisionInFlight.current = false;
                  });
              }}
            />
          ))}
        </div>
      ),
    },
  ];
  return (
    <section className="grid gap-5">
      <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold">
        Yêu cầu quản trị viên
      </h1>
      {decide.error && (
        <p role="alert" className="text-sm text-danger">
          {decide.error.message}
        </p>
      )}
      {requests.isPending && <AdminLoading />}
      {requests.error && (
        <AdminError
          error={requests.error}
          retry={() => void requests.refetch()}
        />
      )}
      {requests.data && (
        <>
          {requests.data.items.length > 0 ? (
            <DataTable
              caption="Yêu cầu quản trị viên"
              columns={columns}
              rows={requests.data.items}
              getRowKey={(item) => item.id}
            />
          ) : (
            page === 1 && (
              <EmptyState
                title="Chưa có yêu cầu chờ duyệt"
                description="Yêu cầu đã xác minh email sẽ xuất hiện tại đây."
              />
            )
          )}
          <AdminPaging
            label="Trang yêu cầu quản trị"
            page={page}
            pageSize={requests.data.pageSize}
            total={requests.data.total}
            onChange={setPage}
          />
        </>
      )}
    </section>
  );
}

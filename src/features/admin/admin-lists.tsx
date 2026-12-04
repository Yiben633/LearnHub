import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { z } from 'zod';

import { ConfirmDialog } from '@/components/common/confirm-dialog';
import {
  DataTable,
  type DataTableColumn,
} from '@/components/common/data-table';
import { SearchInput } from '@/components/common/search-input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { roleLabels } from '@/features/auth/redirects';
import { roleSchema } from '@/features/auth/services/profile-service';
import {
  statusLabels,
  instructorDate,
} from '@/features/instructor/authoring-presentation';
import { CourseStatusBadge } from '@/features/instructor/authoring-ui';
import {
  createAdminService,
  type AccountStatus,
} from '@/features/users/services/admin-service';
import { AppError } from '@/services/app-error';

import { useAdminPage } from './admin-page-state';
import { adminReviewPath } from './admin-paths';
import { adminQueries, useAdminId, useAdminMutation } from './admin-queries';
import { AdminError, AdminLoading, AdminPaging } from './admin-ui';

type AdminApi = ReturnType<typeof createAdminService>;
type UserRow = Awaited<ReturnType<AdminApi['listUsers']>>['items'][number];
type ReviewRow = Awaited<ReturnType<AdminApi['listReviews']>>['items'][number];
type Category = Awaited<ReturnType<AdminApi['saveCategory']>>;

export function AdminUsersPage() {
  const account = useAdminId();
  const { params, page, change, heading, goToPage } = useAdminPage();
  const term = Array.from((params.get('q') ?? '').replaceAll('\0', ''))
    .slice(0, 100)
    .join('');
  const role = roleSchema.safeParse(params.get('role')).data;
  const instructorsOnly = role === 'instructor';
  const users = useQuery(
    adminQueries.users(account, {
      query: term.trim() || undefined,
      role,
      page,
    }),
  );
  const updateStatus = useAdminMutation(
    account,
    'users',
    ({ id, status }: { id: string; status: AccountStatus }) =>
      createAdminService().setAccountStatus(id, status),
    'Đã cập nhật trạng thái tài khoản.',
  );
  const columns: DataTableColumn<UserRow>[] = [
    {
      id: 'name',
      header: 'Tên hiển thị',
      cell: (user) => (
        <strong className="wrap-anywhere">{user.displayName}</strong>
      ),
    },
    {
      id: 'role',
      header: 'Vai trò',
      cell: (user) => (
        <Badge tone={user.role === 'admin' ? 'warning' : 'neutral'}>
          {roleLabels[user.role]}
        </Badge>
      ),
    },
    {
      id: 'joined',
      header: 'Ngày tạo',
      cell: (user) => instructorDate.format(new Date(user.createdAt)),
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (user) => (
        <Badge tone={user.accountStatus === 'blocked' ? 'warning' : 'neutral'}>
          {user.accountStatus === 'blocked' ? 'Bị khóa' : 'Hoạt động'}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (user) => {
        if (user.role === 'admin' || user.id === account)
          return (
            <span className="text-sm text-muted-foreground">Được bảo vệ</span>
          );
        const blocking = user.accountStatus === 'active';
        const label = blocking ? 'Khóa tài khoản' : 'Mở khóa tài khoản';
        return (
          <ConfirmDialog
            trigger={
              <Button
                variant="outline"
                className="aria-disabled:opacity-50"
                aria-disabled={updateStatus.isPending}
                aria-label={`${label}: ${user.displayName}`}
                onClick={(event) => {
                  // The dialog returns focus to this trigger while the RPC runs.
                  if (updateStatus.isPending) event.preventDefault();
                }}
              >
                {label}
              </Button>
            }
            title={label}
            description={
              blocking
                ? `${user.displayName} sẽ mất quyền truy cập các chức năng cần đăng nhập.`
                : `${user.displayName} sẽ truy cập lại theo vai trò hiện tại.`
            }
            confirmLabel={label}
            destructive={blocking}
            onConfirm={() =>
              updateStatus.mutate({
                id: user.id,
                status: blocking ? 'blocked' : 'active',
              })
            }
          />
        );
      },
    },
  ];
  return (
    <div className="grid gap-5">
      <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold">
        {instructorsOnly ? 'Danh sách giảng viên' : 'Quản lý người dùng'}
      </h1>
      <div className="grid gap-3 rounded-xl border border-border bg-background p-4 sm:grid-cols-2">
        <SearchInput
          label="Tìm người dùng theo tên"
          value={term}
          onChange={(value) =>
            change('q', Array.from(value).slice(0, 100).join(''))
          }
        />
        <Field label="Vai trò">
          {(props) => (
            <Select
              {...props}
              value={role ?? ''}
              onChange={(event) => change('role', event.target.value)}
            >
              <option value="">Tất cả vai trò</option>
              {roleSchema.options.map((item) => (
                <option key={item} value={item}>
                  {roleLabels[item]}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      {updateStatus.error && (
        <p role="alert" className="text-sm text-danger">
          {updateStatus.error.message}
        </p>
      )}
      {users.isPending ? (
        <AdminLoading />
      ) : users.isError ? (
        <AdminError error={users.error} retry={() => void users.refetch()} />
      ) : (
        <>
          <DataTable
            caption={
              instructorsOnly ? 'Giảng viên LearnHub' : 'Người dùng LearnHub'
            }
            columns={columns}
            rows={users.data.items}
            getRowKey={(item) => item.id}
            emptyMessage="Không có người dùng phù hợp."
          />
          <AdminPaging
            label="Phân trang người dùng"
            page={page}
            total={users.data.total}
            pageSize={users.data.pageSize}
            onChange={goToPage}
          />
        </>
      )}
    </div>
  );
}

const reviewStatuses = [
  'pending_review',
  'published',
  'rejected',
  'archived',
] as const;
const reviewStatusSchema = z.enum(reviewStatuses);
const reviewColumns: DataTableColumn<ReviewRow>[] = [
  {
    id: 'title',
    header: 'Khóa học',
    cell: (course) => (
      <Link
        to={adminReviewPath(course.id)}
        className="focus-ring rounded-sm font-semibold wrap-anywhere text-primary underline"
      >
        {course.title}
      </Link>
    ),
  },
  { id: 'author', header: 'Giảng viên', cell: (course) => course.authorName },
  {
    id: 'status',
    header: 'Trạng thái',
    cell: (course) => <CourseStatusBadge status={course.status} />,
  },
  { id: 'round', header: 'Vòng duyệt', cell: (course) => course.reviewRound },
  {
    id: 'submitted',
    header: 'Ngày gửi',
    cell: (course) => instructorDate.format(new Date(course.submittedAt)),
  },
];

export function AdminCoursesPage() {
  const account = useAdminId();
  const { params, page, change, heading, goToPage } = useAdminPage();
  const status =
    reviewStatusSchema.safeParse(params.get('status')).data ?? 'pending_review';
  const reviews = useQuery(adminQueries.courses(account, { status, page }));
  return (
    <div className="grid gap-5">
      <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold">
        Duyệt khóa học
      </h1>
      <div className="max-w-sm rounded-xl border border-border bg-background p-4">
        <Field label="Trạng thái khóa học">
          {(props) => (
            <Select
              {...props}
              value={status}
              onChange={(event) =>
                change(
                  'status',
                  event.target.value === 'pending_review'
                    ? ''
                    : event.target.value,
                )
              }
            >
              {reviewStatuses.map((value) => (
                <option key={value} value={value}>
                  {statusLabels[value]}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      {reviews.isPending ? (
        <AdminLoading />
      ) : reviews.isError ? (
        <AdminError
          error={reviews.error}
          retry={() => void reviews.refetch()}
        />
      ) : (
        <>
          <DataTable
            caption="Khóa học đã gửi duyệt"
            columns={reviewColumns}
            rows={reviews.data.items}
            getRowKey={(item) => item.id}
            emptyMessage="Không có khóa học ở trạng thái này."
          />
          <AdminPaging
            label="Phân trang khóa gửi duyệt"
            page={page}
            total={reviews.data.total}
            pageSize={reviews.data.pageSize}
            onChange={goToPage}
          />
        </>
      )}
    </div>
  );
}

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nhập tên danh mục.')
    .max(80, 'Tên danh mục tối đa 80 ký tự.'),
});
function CategoryForm({
  account,
  selected,
  onClose,
  blocked,
}: {
  account: string;
  selected?: Category;
  onClose: () => void;
  blocked: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: selected?.name ?? '' },
  });
  const latch = useRef(false);
  const save = useAdminMutation(
    account,
    'categories',
    (name: string) => createAdminService().saveCategory(name, selected?.id),
    selected ? 'Đã cập nhật danh mục.' : 'Đã tạo danh mục.',
  );
  async function persist({ name }: z.infer<typeof categorySchema>) {
    if (blocked || latch.current) return;
    latch.current = true;
    try {
      await save.mutateAsync(name, {
        onSuccess: () => {
          reset({ name: '' });
          onClose();
        },
      });
    } catch {
      // Feedback remains visible beside the form.
    } finally {
      latch.current = false;
    }
  }
  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(persist)(event)}
      className="grid gap-3 rounded-xl border border-border bg-background p-4 sm:p-5"
    >
      <h2 className="text-lg font-semibold">
        {selected ? 'Sửa danh mục' : 'Tạo danh mục'}
      </h2>
      <Field label="Tên danh mục" error={errors.name?.message}>
        {(props) => (
          <Input
            {...props}
            {...register('name')}
            autoFocus={Boolean(selected)}
            disabled={blocked || save.isPending}
            required
          />
        )}
      </Field>
      {save.error && (
        <p role="alert" className="text-sm text-danger">
          {save.error instanceof AppError && save.error.code === 'CONFLICT'
            ? 'Tên danh mục đã tồn tại.'
            : save.error.message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={blocked || save.isPending}>
          {selected ? 'Lưu danh mục' : 'Thêm danh mục'}
        </Button>
        {selected && (
          <Button variant="outline" disabled={save.isPending} onClick={onClose}>
            Hủy sửa
          </Button>
        )}
      </div>
    </form>
  );
}

export function AdminCategoriesPage() {
  const account = useAdminId();
  const { page, heading, goToPage } = useAdminPage();
  const [selected, setSelected] = useState<Category>();
  const editTrigger = useRef<HTMLButtonElement>(null);
  const categories = useQuery(adminQueries.categories(account, page));
  const remove = useAdminMutation(
    account,
    'categories',
    (id: string) => createAdminService().deleteCategory(id),
    'Đã xóa danh mục.',
  );
  const columns: DataTableColumn<Category>[] = [
    {
      id: 'name',
      header: 'Danh mục',
      cell: (item) => (
        <span className="font-semibold wrap-anywhere">{item.name}</span>
      ),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (item) => (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={remove.isPending}
            aria-label={`Sửa danh mục ${item.name}`}
            onClick={(event) => {
              remove.reset();
              editTrigger.current = event.currentTarget;
              setSelected(item);
            }}
          >
            Sửa
          </Button>
          <ConfirmDialog
            trigger={
              <Button
                variant="outline"
                disabled={remove.isPending}
                aria-label={`Xóa danh mục ${item.name}`}
              >
                Xóa
              </Button>
            }
            title="Xóa danh mục?"
            description={`Xóa “${item.name}” nếu không còn khóa học tham chiếu.`}
            confirmLabel="Xác nhận xóa danh mục"
            onConfirm={() =>
              remove.mutate(item.id, {
                onSuccess: () =>
                  setSelected((old) => (old?.id === item.id ? undefined : old)),
              })
            }
          />
        </div>
      ),
    },
  ];
  return (
    <div className="grid gap-5">
      <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold">
        Quản lý danh mục
      </h1>
      <CategoryForm
        key={selected?.id ?? 'create'}
        account={account}
        blocked={remove.isPending}
        selected={selected}
        onClose={() => {
          setSelected(undefined);
          if (!selected) return;
          if (editTrigger.current?.isConnected) editTrigger.current.focus();
          else heading.current?.focus();
        }}
      />
      {remove.error && (
        <p role="alert" className="text-sm text-danger">
          {remove.error instanceof AppError && remove.error.code === 'CONFLICT'
            ? 'Danh mục đang có khóa học liên quan nên không thể xóa.'
            : remove.error.message}
        </p>
      )}
      {categories.isPending ? (
        <AdminLoading />
      ) : categories.isError ? (
        <AdminError
          error={categories.error}
          retry={() => void categories.refetch()}
        />
      ) : (
        <>
          <DataTable
            caption="Danh mục khóa học"
            columns={columns}
            rows={categories.data.items}
            getRowKey={(item) => item.id}
            emptyMessage="Chưa có danh mục ở trang này."
          />
          <AdminPaging
            label="Phân trang danh mục"
            page={page}
            total={categories.data.total}
            pageSize={categories.data.pageSize}
            onChange={goToPage}
          />
        </>
      )}
    </div>
  );
}

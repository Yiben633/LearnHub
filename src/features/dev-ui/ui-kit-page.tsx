import { BookOpen, ClipboardList, PanelsTopLeft } from 'lucide-react';
import { useEffect, useState } from 'react';

import {
  DataTable,
  type DataTableColumn,
} from '@/components/common/data-table';
import { Badge } from '@/components/ui/badge';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import type { SidebarItem } from '@/layouts/sidebar';

import { ComponentShowcase } from './component-showcase';
import { CourseBrowser } from './course-browser';
import { previewRecords } from './fixtures';

const roles = ['student', 'instructor', 'admin'] as const;
type PreviewRole = (typeof roles)[number];

const roleLabels: Record<PreviewRole, string> = {
  student: 'Học viên',
  instructor: 'Giảng viên',
  admin: 'Quản trị viên',
};

const menus: Record<PreviewRole, readonly SidebarItem[]> = {
  student: [
    { label: 'Khóa học của tôi', to: '#catalog', icon: BookOpen },
    { label: 'Kết quả học tập', to: '#records', icon: ClipboardList },
    { label: 'Mẫu tương tác', to: '#patterns', icon: PanelsTopLeft },
  ],
  instructor: [
    { label: 'Khóa học giảng dạy', to: '#catalog', icon: BookOpen },
    { label: 'Bảng theo dõi khóa học', to: '#records', icon: ClipboardList },
    { label: 'Mẫu tương tác', to: '#patterns', icon: PanelsTopLeft },
  ],
  admin: [
    { label: 'Danh mục khóa học', to: '#catalog', icon: BookOpen },
    { label: 'Hàng đợi kiểm duyệt', to: '#records', icon: ClipboardList },
    { label: 'Mẫu tương tác', to: '#patterns', icon: PanelsTopLeft },
  ],
};

type PreviewRecord = (typeof previewRecords)[number];

const columns: readonly DataTableColumn<PreviewRecord>[] = [
  {
    id: 'title',
    header: 'Khóa học',
    cell: (course) => <span className="font-semibold">{course.title}</span>,
  },
  {
    id: 'instructor',
    header: 'Giảng viên',
    cell: (course) => course.instructor,
  },
  { id: 'duration', header: 'Thời lượng', cell: (course) => course.duration },
  {
    id: 'status',
    header: 'Trạng thái',
    cell: (course) => (
      <Badge
        tone={
          course.status === 'Đã xuất bản'
            ? 'success'
            : course.status === 'Chờ duyệt'
              ? 'warning'
              : 'neutral'
        }
      >
        {course.status}
      </Badge>
    ),
  },
];

export default function UiKitPage() {
  const [role, setRole] = useState<PreviewRole>('student');

  useEffect(() => {
    document.title = 'Bộ giao diện LearnHub';
  }, []);

  return (
    <DashboardLayout
      items={menus[role]}
      navigationLabel="Menu vai trò mẫu"
      breadcrumbs={[{ label: 'Trang chủ', to: '/' }, { label: 'Bộ giao diện' }]}
      actions={
        <div className="min-w-0">
          <Field label="Vai trò xem trước">
            {(control) => (
              <Select
                {...control}
                value={role}
                onChange={(event) => {
                  const selected = roles.find(
                    (option) => option === event.target.value,
                  );
                  if (selected) setRole(selected);
                }}
              >
                {roles.map((option) => (
                  <option key={option} value={option}>
                    {roleLabels[option]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
      }
    >
      <header className="mb-7 rounded-2xl border border-border bg-background px-5 py-6 sm:px-7">
        <Badge tone="primary">Chỉ dành cho phát triển</Badge>
        <h1 className="mt-3 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
          Bộ giao diện LearnHub
        </h1>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
          Duyệt thành phần và trạng thái bằng dữ liệu hư cấu. Bộ chọn vai trò
          chỉ thay đổi menu xem trước.
        </p>
      </header>
      <div className="grid min-w-0 gap-9">
        <section
          id="catalog"
          tabIndex={-1}
          aria-labelledby="catalog-title"
          className="focus-ring grid min-w-0 gap-4 rounded-xl"
        >
          <h2
            id="catalog-title"
            className="text-xl font-semibold tracking-tight sm:text-2xl"
          >
            Danh mục khóa học
          </h2>
          <CourseBrowser />
        </section>
        <section
          id="records"
          tabIndex={-1}
          aria-labelledby="records-title"
          className="focus-ring grid min-w-0 gap-4 rounded-xl"
        >
          <h2
            id="records-title"
            className="text-xl font-semibold tracking-tight sm:text-2xl"
          >
            Bảng dữ liệu mẫu
          </h2>
          <DataTable
            caption="Khóa học mẫu"
            columns={columns}
            rows={previewRecords}
            getRowKey={(course) => course.id}
          />
        </section>
        <section
          id="patterns"
          tabIndex={-1}
          aria-labelledby="patterns-title"
          className="focus-ring min-w-0 rounded-xl"
        >
          <h2
            id="patterns-title"
            className="mb-4 text-xl font-semibold tracking-tight sm:text-2xl"
          >
            Mẫu tương tác
          </h2>
          <ComponentShowcase />
        </section>
      </div>
    </DashboardLayout>
  );
}

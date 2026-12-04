import { Link, useParams } from 'react-router';

import { EmptyState } from '@/components/common/feedback-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BlockedAccount } from '@/features/auth/blocked-account';
import {
  AdminLayout,
  InstructorLayout,
  StudentLayout,
} from '@/layouts/portal-layouts';

const previews = {
  student: {
    layout: StudentLayout,
    title: 'Tổng quan học viên',
    section: 'Tiếp tục học',
    empty: 'Chưa có khóa đã ghi danh',
    detail: 'Khóa đã ghi danh và tiến độ sẽ xuất hiện tại đây.',
    to: '/courses',
    action: 'Khám phá khóa học',
  },
  instructor: {
    layout: InstructorLayout,
    title: 'Tổng quan giảng viên',
    section: 'Khóa học gần đây',
    empty: 'Chưa có khóa đang soạn',
    detail: 'Theo dõi bản nháp, bài giảng và trạng thái duyệt của từng khóa.',
    to: '/instructor/courses/create',
    action: 'Tạo khóa học',
  },
  admin: {
    layout: AdminLayout,
    title: 'Tổng quan quản trị',
    section: 'Hàng đợi duyệt',
    empty: 'Chưa có khóa chờ duyệt',
    detail: 'Khóa do giảng viên gửi duyệt sẽ xuất hiện trong hàng đợi.',
    to: '/admin/courses',
    action: 'Mở hàng đợi duyệt',
  },
};

export default function PortalPreview() {
  const { role } = useParams();
  if (role === 'blocked')
    return (
      <main className="mx-auto max-w-xl p-6">
        <p className="mb-3 text-sm text-muted-foreground">
          Bản xem trước giao diện
        </p>
        <BlockedAccount />
      </main>
    );
  if (role !== 'student' && role !== 'instructor' && role !== 'admin')
    return <main className="p-6">Không tìm thấy bản xem trước.</main>;
  const preview = previews[role];
  const Layout = preview.layout;
  return (
    <Layout>
      <div className="grid gap-6">
        <header
          className={
            role === 'student'
              ? 'student-welcome rounded-2xl border border-border p-6'
              : 'border-b border-border pb-5'
          }
        >
          <Badge>Bản xem trước · Không có quyền truy cập</Badge>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            {preview.title}
          </h1>
        </header>
        <section
          className="grid gap-3"
          aria-labelledby="portal-preview-section"
        >
          <h2 id="portal-preview-section" className="text-xl font-semibold">
            {preview.section}
          </h2>
          <EmptyState
            title={preview.empty}
            description={preview.detail}
            action={
              <Button asChild variant="outline">
                <Link to={preview.to}>{preview.action}</Link>
              </Button>
            }
          />
        </section>
      </div>
    </Layout>
  );
}

import type { CourseStatus } from '@/features/courses/services/authoring-service';

export const statusLabels: Record<CourseStatus, string> = {
  draft: 'Bản nháp',
  pending_review: 'Chờ duyệt',
  published: 'Đã xuất bản',
  rejected: 'Bị từ chối',
  archived: 'Đã lưu trữ',
};

export const instructorDate = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'short',
});

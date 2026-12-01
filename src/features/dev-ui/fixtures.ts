import type { CourseCardData } from '@/features/courses/components/course-card';

export type PreviewCourse = CourseCardData & { coverIndex: 0 | 1 | 2 | 3 };

export const previewCourses: readonly PreviewCourse[] = [
  {
    id: 'react',
    title: 'React từ nền tảng đến dự án',
    description:
      'Xây giao diện tương tác với component, state và React Router.',
    instructor: 'Minh An',
    level: 'beginner',
    durationMinutes: 495,
    progress: 68,
    coverIndex: 0,
  },
  {
    id: 'design',
    title: 'Thiết kế giao diện với Figma',
    description: 'Từ bản phác thảo đến thư viện component có thể tái sử dụng.',
    instructor: 'Hà Vân',
    level: 'intermediate',
    durationMinutes: 360,
    progress: 35,
    coverIndex: 1,
  },
  {
    id: 'typescript',
    title: 'TypeScript cho Frontend',
    description:
      'Dùng kiểu dữ liệu, generic và validation trong ứng dụng thực tế.',
    instructor: 'Quang Lâm',
    level: 'intermediate',
    durationMinutes: 405,
    progress: 12,
    coverIndex: 2,
  },
  {
    id: 'data',
    title: 'Dữ liệu ứng dụng với Supabase',
    description: 'Mô hình hóa dữ liệu và xây dựng truy vấn có phân quyền.',
    instructor: 'Bảo Nam',
    level: 'advanced',
    durationMinutes: 510,
    progress: 0,
    coverIndex: 3,
  },
  {
    id: 'testing',
    title: 'Kiểm thử giao diện React',
    description:
      'Kiểm tra tương tác và truy cập bằng bàn phím với Vitest và RTL.',
    instructor: 'Minh An',
    level: 'advanced',
    durationMinutes: 255,
    progress: 0,
    coverIndex: 0,
  },
  {
    id: 'tailwind',
    title: 'Giao diện responsive với Tailwind',
    description:
      'Tạo bố cục tự thích ứng bằng lưới, khoảng cách và design token.',
    instructor: 'Hà Vân',
    level: 'beginner',
    durationMinutes: 280,
    progress: 0,
    coverIndex: 1,
  },
];

export const previewRecords = [
  {
    id: 'LH101',
    title: 'React từ nền tảng đến dự án',
    instructor: 'Minh An',
    duration: '8 giờ 15 phút',
    status: 'Đã xuất bản',
  },
  {
    id: 'LH102',
    title: 'Thiết kế giao diện với Figma',
    instructor: 'Hà Vân',
    duration: '6 giờ',
    status: 'Chờ duyệt',
  },
  {
    id: 'LH103',
    title: 'TypeScript cho Frontend',
    instructor: 'Quang Lâm',
    duration: '6 giờ 45 phút',
    status: 'Bản nháp',
  },
] as const;

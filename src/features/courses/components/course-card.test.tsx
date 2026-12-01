import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CourseCard, type CourseCardData } from './course-card';

const course: CourseCardData = {
  id: 'course-test',
  title: 'Nhập môn React',
  description: 'Tìm hiểu component và state.',
  instructor: 'Giảng viên mẫu',
  level: 'beginner',
  durationMinutes: 75,
  imageUrl: '/course-sample.png',
  imageAlt: 'Minh họa khóa học',
  progress: 42,
};

describe('CourseCard', () => {
  it('shows the thumbnail, course metadata and named native progress', () => {
    render(<CourseCard course={course} />);

    expect(
      screen.getByRole('heading', { name: course.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(course.description)).toBeInTheDocument();
    expect(screen.getByText(course.instructor)).toBeInTheDocument();
    expect(screen.getByText('Cơ bản')).toBeInTheDocument();
    expect(screen.getByText('1 giờ 15 phút')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'Minh họa khóa học' }),
    ).toHaveAttribute('src', course.imageUrl);
    expect(
      screen.getByRole('progressbar', { name: 'Tiến độ Nhập môn React' }),
    ).toHaveValue(42);
  });

  it('replaces an unavailable cover and clamps progress to its valid range', () => {
    const { container } = render(
      <CourseCard course={{ ...course, progress: 120 }} />,
    );

    fireEvent.error(screen.getByRole('img', { name: 'Minh họa khóa học' }));
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="course-cover-fallback"]'),
    ).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveValue(100);
  });
});

import { Link } from 'react-router';

import { Skeleton } from '@/components/ui/skeleton';

import { coursePath } from '../course-path';
import { publicImageUrl } from '../course-presentation';
import type { CatalogCourse } from '../services/catalog-service';
import { CourseCard } from './course-card';

const gridClass = 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3';

export function CatalogCourseGrid({ courses }: { courses: CatalogCourse[] }) {
  return (
    <ul className={gridClass}>
      {courses.map((course) => (
        <li key={course.id} className="min-w-0">
          <CourseCard
            course={{
              id: course.id,
              title: course.title,
              description: course.category.name,
              instructor: course.instructorName,
              durationMinutes: Math.ceil(course.durationSeconds / 60),
              level: course.level,
              imageUrl: publicImageUrl(course.thumbnailUrl),
            }}
            titleLink={
              <Link
                to={coursePath(course.id)}
                className="focus-ring rounded-sm hover:text-primary hover:underline"
              >
                {course.title}
              </Link>
            }
          />
        </li>
      ))}
    </ul>
  );
}

export function CatalogGridSkeleton() {
  return (
    <div className={gridClass} aria-busy="true">
      <span className="sr-only" role="status">
        Đang tải khóa học…
      </span>
      {[1, 2, 3].map((item) => (
        <Skeleton key={item} className="h-64 rounded-2xl" />
      ))}
    </div>
  );
}

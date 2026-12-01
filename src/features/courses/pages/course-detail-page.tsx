import { BookOpen, Clock3, UserRound } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { Breadcrumb } from '@/components/common/breadcrumb';
import { EmptyState, ErrorState } from '@/components/common/feedback-state';
import { PageIntro } from '@/components/common/page-intro';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AppError } from '@/services/app-error';

import { CourseCover } from '../components/course-cover';
import { CourseEnrollment } from '../components/course-enrollment';
import { PublicMetadata } from '../components/public-metadata';
import { isCourseId } from '../course-path';
import {
  formatCourseDuration,
  levelLabels,
  publicImageUrl,
} from '../course-presentation';
import { useCatalogDetail } from '../hooks/use-catalog';

function CourseNotFound() {
  return (
    <>
      <PublicMetadata
        title="Không tìm thấy khóa học"
        description="Khóa học không tồn tại hoặc không còn công khai."
        noIndex
      />
      <PageIntro
        title="Không tìm thấy khóa học"
        description="Mã lỗi 404. Khóa học không tồn tại hoặc không còn công khai."
      >
        <Button asChild variant="outline">
          <Link to="/courses">Về danh mục khóa học</Link>
        </Button>
      </PageIntro>
    </>
  );
}

export function CourseDetailPage() {
  const courseId = (useParams().courseId ?? '').toLowerCase();
  const detail = useCatalogDetail(courseId);

  if (!isCourseId(courseId)) return <CourseNotFound />;
  if (detail.isError) {
    if (detail.error instanceof AppError && detail.error.code === 'NOT_FOUND')
      return <CourseNotFound />;
    return (
      <div className="grid gap-4">
        <PublicMetadata
          title="Chi tiết khóa học"
          description="Thông tin khóa học trên LearnHub."
        />
        <h1 className="text-3xl font-bold">Chi tiết khóa học</h1>
        <ErrorState
          title="Chưa tải được khóa học"
          description={detail.error.message}
          onRetry={() => void detail.refetch()}
        />
      </div>
    );
  }
  if (detail.isPending)
    return (
      <div className="grid gap-4" aria-busy="true">
        <PublicMetadata
          title="Chi tiết khóa học"
          description="Thông tin khóa học trên LearnHub."
        />
        <h1 className="text-3xl font-bold">Chi tiết khóa học</h1>
        <p role="status" className="sr-only">
          Đang tải khóa học…
        </p>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );

  const course = detail.data;
  const image = publicImageUrl(course.thumbnailUrl);
  const lessonCount = course.curriculum.reduce(
    (total, section) => total + section.lessons.length,
    0,
  );

  return (
    <div className="grid gap-6">
      <PublicMetadata
        title={course.title}
        description={course.description
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 160)}
        image={image}
      />
      <Breadcrumb
        items={[
          { label: 'Trang chủ', to: '/' },
          { label: 'Khóa học', to: '/courses' },
          { label: course.title },
        ]}
      />
      <header className="rounded-3xl border border-border bg-gradient-to-br from-accent/85 to-background p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">{levelLabels[course.level]}</Badge>
          <span className="min-w-0 text-sm font-medium wrap-anywhere text-muted-foreground">
            {course.category.name}
          </span>
        </div>
        <h1 className="mt-4 max-w-4xl text-3xl leading-tight font-bold tracking-tight wrap-anywhere sm:text-5xl">
          {course.title}
        </h1>
        <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium wrap-anywhere">
          <UserRound
            className="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          Giảng viên {course.instructorName}
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,22rem)]">
        <aside
          aria-label="Ghi danh và thông tin khóa học"
          className="overflow-hidden rounded-2xl border border-border bg-background lg:col-start-2 lg:row-start-1"
        >
          <CourseCover imageUrl={image} eager />
          <div className="grid gap-5 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">Miễn phí</h2>
              <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock3 size={16} aria-hidden="true" />
                {formatCourseDuration(course.durationSeconds)}
              </span>
            </div>
            <CourseEnrollment courseId={course.id} />
          </div>
        </aside>

        <div className="grid min-w-0 gap-6 lg:col-start-1 lg:row-start-1">
          <section
            aria-labelledby="course-about"
            className="rounded-2xl border border-border bg-background p-5 sm:p-7"
          >
            <h2
              id="course-about"
              className="text-2xl font-semibold tracking-tight"
            >
              Giới thiệu khóa học
            </h2>
            <p className="mt-3 leading-relaxed wrap-anywhere whitespace-pre-wrap text-muted-foreground">
              {course.description}
            </p>
          </section>
          <section
            aria-labelledby="course-curriculum"
            className="grid gap-4 rounded-2xl border border-border bg-background p-5 sm:p-7"
          >
            <div>
              <h2
                id="course-curriculum"
                tabIndex={-1}
                className="scroll-mt-4 text-2xl font-semibold tracking-tight"
              >
                Đề cương khóa học
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {course.curriculum.length} chương · {lessonCount} bài học
              </p>
            </div>
            {course.curriculum.length === 0 ? (
              <EmptyState
                title="Chưa có đề cương"
                description="Đề cương sẽ hiển thị khi khóa học có chương hoặc bài học."
              />
            ) : (
              <Accordion type="multiple" defaultValue={['section-0']}>
                {course.curriculum.map((section, index) => (
                  <AccordionItem
                    value={`section-${index}`}
                    key={`section-${index}`}
                  >
                    <AccordionTrigger className="wrap-anywhere">
                      {section.title}
                    </AccordionTrigger>
                    <AccordionContent>
                      {section.lessons.length ? (
                        <ul className="grid gap-2">
                          {section.lessons.map((lesson, lessonIndex) => (
                            <li
                              key={lessonIndex}
                              className="flex justify-between gap-3 rounded-lg bg-muted/50 px-3 py-2"
                            >
                              <span className="flex min-w-0 items-center gap-2 wrap-anywhere">
                                <BookOpen
                                  size={16}
                                  className="shrink-0"
                                  aria-hidden="true"
                                />
                                {lesson.title}
                              </span>
                              <span className="shrink-0 text-xs">
                                {formatCourseDuration(lesson.durationSeconds)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p>Chương này chưa có bài học.</p>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

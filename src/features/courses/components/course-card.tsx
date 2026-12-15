import { Clock3, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';

import {
  formatCourseDuration,
  levelLabels,
  type CourseLevel,
} from '../course-presentation';
import { CourseCover } from './course-cover';

export type { CourseLevel } from '../course-presentation';

const levelTones = {
  beginner: 'success',
  intermediate: 'primary',
  advanced: 'warning',
} as const;

export interface CourseCardData {
  id: string;
  title: string;
  description: string;
  instructor: string;
  level: CourseLevel;
  durationMinutes: number;
  imageUrl?: string;
  imageAlt?: string;
  progress?: number;
}

interface CourseCardProps {
  course: CourseCardData;
  cover?: ReactNode;
  action?: ReactNode;
  titleLink?: ReactNode;
}

export function CourseCard({
  course,
  cover,
  action,
  titleLink,
}: CourseCardProps) {
  const progress =
    typeof course.progress === 'number' && Number.isFinite(course.progress)
      ? Math.max(0, Math.min(100, Math.round(course.progress)))
      : undefined;
  return (
    <article className="lms-panel flex h-full min-w-0 flex-col overflow-hidden transition-[border-color,transform] duration-150 focus-within:border-primary/50 hover:border-primary/50 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none">
      {cover ? (
        <div className="relative aspect-[3/2] overflow-hidden bg-accent">
          {cover}
        </div>
      ) : (
        <CourseCover imageUrl={course.imageUrl} alt={course.imageAlt} />
      )}
      <div className="flex flex-1 flex-col p-4 lg:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone={levelTones[course.level]}>
            {levelLabels[course.level]}
          </Badge>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Clock3 className="size-4 shrink-0" aria-hidden="true" />
            {formatCourseDuration(course.durationMinutes * 60)}
          </span>
        </div>
        <h3 className="mt-3 font-display text-lg leading-snug font-bold tracking-tight wrap-anywhere">
          {titleLink ?? course.title}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed wrap-anywhere text-muted-foreground">
          {course.description}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <p className="flex items-center gap-2 text-sm font-medium wrap-anywhere">
            <UserRound
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            {course.instructor}
          </p>
          {progress === undefined && (
            <span className="text-sm font-bold text-primary">Miễn phí</span>
          )}
        </div>
        {progress !== undefined && (
          <div className="mt-4 border-t border-border pt-3">
            <div className="mb-1.5 flex justify-between gap-2 text-xs font-medium">
              <span className="text-muted-foreground">Tiến độ</span>
              <span>{progress}%</span>
            </div>
            <progress
              className="course-progress block h-2 w-full overflow-hidden rounded-full border-0 bg-muted accent-primary"
              max={100}
              value={progress}
              aria-label={`Tiến độ ${course.title}`}
            />
          </div>
        )}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </article>
  );
}

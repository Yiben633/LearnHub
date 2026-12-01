import type { LearningProgress } from './services/learning-service';

export function ProgressMeter({
  progress,
  label,
}: {
  progress: LearningProgress;
  label: string;
}) {
  const percent = progress.totalLessons === 0 ? 0 : progress.percent;
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap justify-between gap-2 text-sm">
        <span className="text-muted-foreground">
          {progress.completedLessons}/{progress.totalLessons} bài hoàn thành
        </span>
        <span className="font-semibold">{percent}%</span>
      </div>
      <progress
        className="course-progress block h-2 w-full rounded-full accent-primary"
        aria-label={label}
        max={100}
        value={percent}
      />
    </div>
  );
}

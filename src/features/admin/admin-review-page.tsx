import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router';
import { z } from 'zod';

import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { EmptyState } from '@/components/common/feedback-state';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { CourseCover } from '@/features/courses/components/course-cover';
import { isCourseId } from '@/features/courses/course-path';
import {
  formatCourseDuration,
  levelLabels,
  publicImageUrl,
} from '@/features/courses/course-presentation';
import { instructorDate } from '@/features/instructor/authoring-presentation';
import { CourseStatusBadge } from '@/features/instructor/authoring-ui';
import { AttachmentDownload } from '@/features/lessons/attachment-download';
import { safeHttpsUrl } from '@/features/lessons/lesson-resources';
import { LessonVideo } from '@/features/lessons/lesson-video';
import {
  createAdminService,
  type CourseReview,
} from '@/features/users/services/admin-service';
import { AppError } from '@/services/app-error';

import { adminCoursesPath } from './admin-paths';
import { adminQueries, useAdminId, useAdminMutation } from './admin-queries';
import { AdminError, AdminLoading } from './admin-ui';

const reasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'Nhập lý do từ chối.')
    .max(1000, 'Lý do tối đa 1.000 ký tự.'),
});

function ReviewActions({
  account,
  course,
  focusStatus,
  refresh,
}: {
  account: string;
  course: CourseReview;
  focusStatus: () => void;
  refresh: () => void;
}) {
  const [rejectOpen, setRejectOpen] = useState(false);
  const rejectionLatch = useRef(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(reasonSchema),
    defaultValues: { reason: '' },
  });
  const input = { courseId: course.id, reviewRound: course.reviewRound };
  const approve = useAdminMutation(
    account,
    'reviews',
    () => createAdminService().decide({ ...input, decision: 'approve' }),
    'Đã xuất bản khóa học.',
    course.id,
  );
  const reject = useAdminMutation(
    account,
    'reviews',
    (reason: string) =>
      createAdminService().decide({ ...input, decision: 'reject', reason }),
    'Đã từ chối khóa học.',
    course.id,
  );
  const archive = useAdminMutation(
    account,
    'reviews',
    () => createAdminService().archive(course.id),
    'Đã lưu trữ khóa học.',
    course.id,
  );
  const busy = approve.isPending || reject.isPending || archive.isPending;
  const decisionError = approve.error ?? archive.error;

  async function decline({ reason }: z.infer<typeof reasonSchema>) {
    if (rejectionLatch.current || busy) return;
    rejectionLatch.current = true;
    try {
      await reject.mutateAsync(reason, {
        onSuccess: () => {
          setRejectOpen(false);
          reset();
          focusStatus();
        },
      });
    } catch {
      // Keep the dialog open with the server response.
    } finally {
      rejectionLatch.current = false;
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {course.status === 'pending_review' && (
          <>
            <ConfirmDialog
              trigger={<Button disabled={busy}>Duyệt và xuất bản</Button>}
              title="Duyệt và xuất bản khóa học?"
              description="Khóa học sẽ xuất hiện trong catalog khi server xác nhận duyệt."
              confirmLabel="Xác nhận duyệt"
              onConfirm={() =>
                approve.mutate(undefined, { onSuccess: focusStatus })
              }
            />
            <Dialog
              open={rejectOpen}
              onOpenChange={(open) => {
                if (!reject.isPending) {
                  setRejectOpen(open);
                  if (open) {
                    reject.reset();
                    approve.reset();
                  }
                }
              }}
            >
              <DialogTrigger asChild>
                <Button variant="outline" disabled={busy}>
                  Từ chối khóa học
                </Button>
              </DialogTrigger>
              <DialogContent
                onCloseAutoFocus={(event) => {
                  if (reject.isSuccess) {
                    event.preventDefault();
                    focusStatus();
                  }
                }}
              >
                <DialogTitle className="pr-10 text-xl font-semibold">
                  Từ chối khóa học
                </DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground">
                  Lý do sẽ được lưu trong lịch sử duyệt và hiển thị cho giảng
                  viên.
                </DialogDescription>
                <form
                  noValidate
                  className="grid gap-3"
                  aria-busy={reject.isPending}
                  onSubmit={(event) => void handleSubmit(decline)(event)}
                >
                  <Field label="Lý do từ chối" error={errors.reason?.message}>
                    {(props) => (
                      <textarea
                        {...props}
                        {...register('reason')}
                        disabled={reject.isPending}
                        rows={4}
                        required
                        className="focus-ring min-w-0 rounded-md border border-input bg-background p-3"
                      />
                    )}
                  </Field>
                  {reject.error && (
                    <p role="alert" className="text-sm text-danger">
                      {reject.error.message}
                    </p>
                  )}
                  {reject.error instanceof AppError &&
                    reject.error.code === 'CONFLICT' && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setRejectOpen(false);
                          reject.reset();
                          refresh();
                          focusStatus();
                        }}
                      >
                        Tải trạng thái mới
                      </Button>
                    )}
                  <Button
                    type="submit"
                    variant="destructive"
                    disabled={reject.isPending}
                  >
                    Xác nhận từ chối
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </>
        )}
        {course.status === 'published' && (
          <ConfirmDialog
            trigger={
              <Button variant="outline" disabled={busy}>
                Lưu trữ khóa học
              </Button>
            }
            title="Lưu trữ khóa học?"
            description="Khóa học sẽ rời catalog. Người đã ghi danh vẫn giữ quyền học."
            confirmLabel="Xác nhận lưu trữ"
            onConfirm={() =>
              archive.mutate(undefined, { onSuccess: focusStatus })
            }
          />
        )}
      </div>
      {decisionError && (
        <p role="alert" className="text-sm text-danger">
          {decisionError.message}
        </p>
      )}
      {decisionError instanceof AppError &&
        decisionError.code === 'CONFLICT' && (
          <Button
            variant="outline"
            onClick={() => {
              approve.reset();
              archive.reset();
              refresh();
              focusStatus();
            }}
          >
            Tải trạng thái mới
          </Button>
        )}
    </>
  );
}

function CoursePreview({
  account,
  course,
}: {
  account: string;
  course: CourseReview;
}) {
  const [playing, setPlaying] = useState<string>();
  const thumbnail = publicImageUrl(course.thumbnailUrl);
  return (
    <>
      <section
        aria-labelledby="review-description"
        className="grid gap-4 rounded-xl border border-border bg-background p-4 sm:p-6 sm:grid-cols-[minmax(0,1fr)_14rem]"
      >
        <div>
          <h2 id="review-description" className="text-xl font-semibold">
            Thông tin khóa học
          </h2>
          <p className="mt-2 whitespace-pre-wrap wrap-anywhere">
            {course.description}
          </p>
          {course.level && (
            <p className="mt-2 text-sm text-muted-foreground">
              Trình độ {levelLabels[course.level]}
            </p>
          )}
        </div>
        {thumbnail && (
          <CourseCover imageUrl={thumbnail} className="rounded-lg" />
        )}
      </section>
      <section
        aria-labelledby="review-curriculum"
        className="grid gap-3 rounded-xl border border-border bg-background p-4 sm:p-6"
      >
        <h2 id="review-curriculum" className="text-xl font-semibold">
          Nội dung bài học
        </h2>
        {!course.curriculum.length && (
          <p className="text-muted-foreground">Chưa có chương.</p>
        )}
        {course.curriculum.map((section) => (
          <div key={section.id} className="grid gap-2">
            <h3 className="font-semibold wrap-anywhere">{section.title}</h3>
            {section.lessons.map((lesson) => (
              <details
                key={lesson.id}
                className="rounded-lg border border-border p-3"
                onToggle={(event) => {
                  if (!event.currentTarget.open) {
                    setPlaying((active) =>
                      active === lesson.id ? undefined : active,
                    );
                  }
                }}
              >
                <summary className="focus-ring cursor-pointer rounded-sm py-1 font-medium wrap-anywhere">
                  {lesson.title} ·{' '}
                  {formatCourseDuration(lesson.durationSeconds)}
                </summary>
                {lesson.text && (
                  <p className="mt-3 whitespace-pre-wrap wrap-anywhere">
                    {lesson.text}
                  </p>
                )}
                {lesson.youtubeId &&
                  /^[A-Za-z0-9_-]{11}$/.test(lesson.youtubeId) && (
                    <div className="mt-3 grid gap-2">
                      <iframe
                        title={`Video YouTube: ${lesson.title}`}
                        className="aspect-video w-full rounded-lg border-0"
                        src={`https://www.youtube-nocookie.com/embed/${lesson.youtubeId}`}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                      <a
                        href={`https://www.youtube.com/watch?v=${lesson.youtubeId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline"
                      >
                        Mở trên YouTube
                      </a>
                    </div>
                  )}
                {Boolean(lesson.references?.length) && (
                  <ul className="mt-3 list-disc space-y-1 pl-5">
                    {lesson.references?.map((reference, index) => {
                      const url = safeHttpsUrl(reference.url);
                      return (
                        url && (
                          <li key={index}>
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary underline wrap-anywhere"
                            >
                              {reference.title}
                            </a>
                          </li>
                        )
                      );
                    })}
                  </ul>
                )}
                {Boolean(lesson.attachments?.length) && (
                  <ul className="mt-3 grid gap-2">
                    {lesson.attachments?.map((item) => (
                      <AttachmentDownload
                        key={item.path}
                        course={course.id}
                        lesson={lesson.id}
                        path={item.path}
                        name={item.name}
                      />
                    ))}
                  </ul>
                )}
                {lesson.videoPath && (
                  <div className="mt-3 grid gap-3">
                    <Button
                      variant="outline"
                      onClick={() =>
                        setPlaying((active) =>
                          active === lesson.id ? undefined : lesson.id,
                        )
                      }
                      className="justify-self-start"
                    >
                      {playing === lesson.id
                        ? 'Đóng video xem trước'
                        : 'Mở video xem trước'}
                    </Button>
                    {playing === lesson.id && (
                      <LessonVideo
                        account={account}
                        course={course.id}
                        lesson={lesson.id}
                      />
                    )}
                  </div>
                )}
              </details>
            ))}
          </div>
        ))}
      </section>
      <section
        aria-labelledby="review-quiz"
        className="grid gap-3 rounded-xl border border-border bg-background p-4 sm:p-6"
      >
        <h2 id="review-quiz" className="text-xl font-semibold">
          Quiz
        </h2>
        {course.quiz ? (
          <>
            <p className="font-semibold wrap-anywhere">{course.quiz.title}</p>
            <p className="text-sm text-muted-foreground">
              Ngưỡng đạt {course.quiz.passingScore}% ·{' '}
              {course.quiz.validForReview
                ? 'Hợp lệ tại vòng này'
                : 'Cần kiểm tra ở vòng gửi tiếp theo'}
            </p>
            <ol className="grid list-decimal gap-2 ps-5">
              {course.quiz.questions.map((question) => (
                <li key={question.id} className="wrap-anywhere">
                  {question.text}
                  <ul className="list-disc ps-5 text-sm text-muted-foreground">
                    {question.options.map((option) => (
                      <li key={option.id}>{option.text}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p className="text-muted-foreground">Khóa học không có quiz.</p>
        )}
      </section>
    </>
  );
}

function Review({ id }: { id: string }) {
  const account = useAdminId();
  const query = useQuery(adminQueries.review(account, id));
  const status = useRef<HTMLDivElement>(null);
  if (query.isPending) return <AdminLoading />;
  if (query.isError)
    return (
      <AdminError error={query.error} retry={() => void query.refetch()} />
    );
  const course = query.data;
  return (
    <div className="grid gap-5">
      <header className="grid gap-3 rounded-xl border border-border bg-accent/40 p-5">
        <Link
          to={adminCoursesPath}
          className="focus-ring w-fit rounded-sm text-primary underline"
        >
          Về danh sách duyệt
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="min-w-0 text-3xl font-bold wrap-anywhere">
            {course.title}
          </h1>
          <div
            ref={status}
            tabIndex={-1}
            role="status"
            aria-label="Trạng thái khóa học"
            className="focus-ring rounded-sm"
          >
            <CourseStatusBadge status={course.status} />
          </div>
        </div>
        <p className="text-sm wrap-anywhere text-muted-foreground">
          Giảng viên {course.authorName} · Vòng {course.reviewRound} ·{' '}
          {instructorDate.format(new Date(course.submittedAt))}
        </p>
        <ReviewActions
          key={course.reviewRound}
          account={account}
          course={course}
          focusStatus={() => status.current?.focus()}
          refresh={() => void query.refetch()}
        />
      </header>
      <CoursePreview account={account} course={course} />
      <section
        aria-labelledby="review-history"
        className="grid gap-3 rounded-xl border border-border bg-background p-4 sm:p-6"
      >
        <h2 id="review-history" className="text-xl font-semibold">
          Lịch sử duyệt
        </h2>
        {course.history.length ? (
          <ol className="grid gap-2">
            {course.history.map((record) => (
              <li
                key={record.reviewRound}
                className="rounded-lg bg-muted/60 p-3"
              >
                <p className="font-medium">
                  Vòng {record.reviewRound} ·{' '}
                  {record.decision === 'approve' ? 'Đã duyệt' : 'Từ chối'}
                </p>
                {record.reason && (
                  <p className="mt-1 whitespace-pre-wrap wrap-anywhere">
                    {record.reason}
                  </p>
                )}
                <time
                  dateTime={record.decidedAt}
                  className="text-sm text-muted-foreground"
                >
                  {instructorDate.format(new Date(record.decidedAt))}
                </time>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState
            title="Chưa có quyết định"
            description="Quyết định của từng vòng sẽ xuất hiện ở đây."
          />
        )}
      </section>
    </div>
  );
}

export function AdminReviewPage() {
  const { id } = useParams();
  return isCourseId(id) ? (
    <Review key={id} id={id.toLowerCase()} />
  ) : (
    <AdminError error={new AppError('NOT_FOUND')} />
  );
}

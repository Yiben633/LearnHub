import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Check, List } from 'lucide-react';
import { useRef } from 'react';
import { Link, useParams } from 'react-router';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { isCourseId } from '@/features/courses/course-path';
import { formatCourseDuration } from '@/features/courses/course-presentation';
import { safeHttpsUrl } from '@/features/lessons/lesson-resources';
import { cn } from '@/lib/utils';
import { AttachmentDownload } from '../attachment-download';

import {
  LearningError,
  LearningLoading,
  LearningNotFound,
} from '../learning-feedback';
import { lessonPath, quizPath, studentCoursesPath } from '../learning-paths';
import { learningQueries, useStudentId } from '../learning-queries';
import { LessonVideo } from '../lesson-video';
import { ProgressMeter } from '../progress-meter';
import {
  createLearningService,
  learningKeys,
  type LearningLesson,
} from '../services/learning-service';

function LessonText({ text }: { text: string }) {
  return (
    <div className="grid gap-2 leading-relaxed wrap-anywhere">
      {text.split('\n').map((line, index) => {
        const bullet = /^\s*[-*] (.*)$/.exec(line);
        const numbered = /^\s*(\d+\.)\s+(.*)$/.exec(line);
        const content = bullet ? bullet[1] : numbered ? numbered[2] : line;
        const parts = (content ?? '').split(/(https:\/\/[^\s<>]+)/g);
        const children = parts.map((part, partIndex) => {
          const url = part.startsWith('https://') ? safeHttpsUrl(part) : null;
          return url ? (
            <a
              key={partIndex}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              {part}
            </a>
          ) : (
            part
          );
        });
        return (
          <p
            key={index}
            className={bullet || numbered ? 'pl-5' : line ? '' : 'min-h-2'}
          >
            {bullet && (
              <span aria-hidden="true" className="mr-2">
                •
              </span>
            )}
            {numbered && <span className="mr-2">{numbered[1]}</span>}
            {children}
          </p>
        );
      })}
    </div>
  );
}

function Curriculum({
  course,
  current,
  sections,
  drawer = false,
}: {
  course: string;
  current: string;
  sections: LearningLesson['curriculum'];
  drawer?: boolean;
}) {
  return (
    <nav aria-label="Đề cương học tập">
      <Accordion type="multiple" defaultValue={sections.map(({ id }) => id)}>
        {sections.map((section) => (
          <AccordionItem key={section.id} value={section.id}>
            <AccordionTrigger className="wrap-anywhere">
              {section.title}
            </AccordionTrigger>
            <AccordionContent>
              <ul className="grid gap-1">
                {section.lessons.map((lesson) => {
                  const link = (
                    <Link
                      to={lessonPath(course, lesson.id)}
                      aria-current={lesson.id === current ? 'page' : undefined}
                      className={cn(
                        'focus-ring flex min-h-11 items-center gap-2 rounded-lg px-2 py-2 text-sm wrap-anywhere hover:bg-accent',
                        lesson.id === current &&
                          'bg-accent font-semibold text-primary',
                      )}
                    >
                      {lesson.completed ? (
                        <Check
                          className="size-4 shrink-0 text-success"
                          aria-hidden="true"
                        />
                      ) : (
                        <BookOpen
                          className="size-4 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className="min-w-0">
                        {lesson.title}
                        {lesson.completed && (
                          <span className="sr-only">, đã hoàn thành</span>
                        )}
                      </span>
                    </Link>
                  );
                  return (
                    <li key={lesson.id}>
                      {drawer ? (
                        <DialogClose asChild>{link}</DialogClose>
                      ) : (
                        link
                      )}
                    </li>
                  );
                })}
              </ul>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </nav>
  );
}

function LessonContent({
  account,
  course,
  data,
}: {
  account: string;
  course: string;
  data: LearningLesson;
}) {
  const client = useQueryClient();
  const submitting = useRef(false);
  const completionStatus = useRef<HTMLDivElement>(null);
  const lesson = data.lesson;
  const ordered = data.curriculum.flatMap((section) => section.lessons);
  const current = ordered.findIndex((entry) => entry.id === lesson.id);
  const previous = current > 0 ? ordered[current - 1] : undefined;
  const next = current >= 0 ? ordered[current + 1] : undefined;
  const completed = ordered[current]?.completed === true;
  const complete = useMutation({
    mutationKey: [
      ...learningKeys.account(account),
      'complete',
      course,
      lesson.id,
    ],
    mutationFn: () => createLearningService().completeLesson(course, lesson.id),
    networkMode: 'always',
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: learningKeys.dashboard(account) }),
        client.invalidateQueries({
          queryKey: [...learningKeys.account(account), 'library'],
        }),
        client.invalidateQueries({
          queryKey: learningKeys.enrollment(account, course),
        }),
        client.invalidateQueries({
          queryKey: [...learningKeys.account(account), 'lesson', course],
        }),
      ]),
    onSettled: () => {
      submitting.current = false;
    },
  });

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[18rem_minmax(0,1fr)]">
      <aside className="lms-panel hidden min-w-0 p-4 xl:block">
        <h2 className="mb-3 font-semibold">Đề cương</h2>
        <Curriculum
          course={course}
          current={lesson.id}
          sections={data.curriculum}
        />
      </aside>
      <article className="grid min-w-0 gap-5">
        <header className="learning-banner grid gap-3 p-4 sm:p-6">
          <Link
            to={studentCoursesPath}
            className="focus-ring w-fit rounded-md text-sm font-semibold text-primary hover:underline"
          >
            ← Khóa học của tôi
          </Link>
          <h1 className="text-3xl font-bold tracking-tight wrap-anywhere">
            {lesson.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            {formatCourseDuration(lesson.durationSeconds)}
          </p>
          <ProgressMeter progress={data.progress} label="Tiến độ khóa học" />
          <Dialog key={lesson.id}>
            <DialogTrigger asChild>
              <Button
                className="justify-self-start xl:hidden"
                variant="outline"
              >
                <List className="size-4" aria-hidden="true" /> Đề cương bài học
              </Button>
            </DialogTrigger>
            <DialogContent placement="left">
              <DialogTitle className="pr-8 text-lg font-semibold">
                Đề cương bài học
              </DialogTitle>
              <DialogDescription className="sr-only">
                Chọn một bài trong khóa học.
              </DialogDescription>
              <Curriculum
                drawer
                course={course}
                current={lesson.id}
                sections={data.curriculum}
              />
            </DialogContent>
          </Dialog>
        </header>
        {lesson.hasVideo && (
          <LessonVideo account={account} course={course} lesson={lesson.id} />
        )}
        {lesson.text && (
          <section
            className="lms-panel grid gap-3 p-4 sm:p-6"
            aria-labelledby="lesson-text"
          >
            <h2 id="lesson-text" className="text-lg font-semibold">
              Nội dung bài học
            </h2>
            <LessonText text={lesson.text} />
          </section>
        )}
        {lesson.youtubeId && /^[A-Za-z0-9_-]{11}$/.test(lesson.youtubeId) && (
          <section
            className="lms-panel grid gap-3 p-4 sm:p-6"
            aria-label="Video YouTube"
          >
            <h2 className="text-lg font-semibold">Video YouTube</h2>
            <iframe
              title={`Video YouTube: ${lesson.title}`}
              className="aspect-video w-full rounded-xl border-0 bg-black"
              src={`https://www.youtube-nocookie.com/embed/${lesson.youtubeId}`}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              loading="lazy"
            />
            <a
              href={`https://www.youtube.com/watch?v=${lesson.youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring w-fit text-sm text-primary underline"
            >
              Mở video trên YouTube nếu không phát được tại đây
            </a>
          </section>
        )}
        {Boolean(lesson.references?.length) && (
          <section
            className="lms-panel grid gap-3 p-4 sm:p-6"
            aria-labelledby="lesson-references"
          >
            <h2 id="lesson-references" className="text-lg font-semibold">
              Tài liệu tham khảo
            </h2>
            <ul className="grid list-disc gap-2 pl-5">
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
          </section>
        )}
        {Boolean(lesson.attachments?.length) && (
          <section
            className="lms-panel grid gap-3 p-4 sm:p-6"
            aria-labelledby="lesson-attachments"
          >
            <h2 id="lesson-attachments" className="text-lg font-semibold">
              Tệp đính kèm
            </h2>
            <ul className="grid gap-2">
              {lesson.attachments?.map((item) => (
                <AttachmentDownload
                  key={item.path}
                  course={course}
                  lesson={lesson.id}
                  path={item.path}
                  name={item.name}
                />
              ))}
            </ul>
          </section>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <div
            ref={completionStatus}
            role="status"
            aria-label="Trạng thái hoàn thành"
            tabIndex={-1}
            className={completed ? '' : 'sr-only'}
          >
            {completed ? (
              <Badge tone="success">Đã hoàn thành</Badge>
            ) : complete.isPending ? (
              'Đang lưu tiến độ'
            ) : null}
          </div>
          {!completed && (
            <Button
              disabled={complete.isPending || complete.isSuccess}
              onClick={() => {
                if (submitting.current) return;
                submitting.current = true;
                completionStatus.current?.focus();
                complete.mutate();
              }}
            >
              {complete.isPending ? 'Đang lưu…' : 'Đánh dấu hoàn thành'}
            </Button>
          )}
          {data.quizId && (
            <Button variant="outline" asChild>
              <Link to={quizPath(data.quizId)}>Làm quiz của khóa học</Link>
            </Button>
          )}
          {complete.isError && (
            <p role="alert" className="text-sm text-danger">
              {complete.error.message}
            </p>
          )}
        </div>
        <nav aria-label="Điều hướng bài học" className="flex flex-wrap gap-2">
          {previous && (
            <Button variant="outline" asChild>
              <Link to={lessonPath(course, previous.id)}>Bài trước</Link>
            </Button>
          )}
          {next && (
            <Button variant="outline" asChild>
              <Link to={lessonPath(course, next.id)}>Bài tiếp theo</Link>
            </Button>
          )}
        </nav>
      </article>
    </div>
  );
}

function AuthorizedLesson({
  course,
  lesson,
}: {
  course: string;
  lesson: string;
}) {
  const account = useStudentId();
  const query = useQuery(learningQueries.lesson(account, course, lesson));
  if (query.isPending) return <LearningLoading />;
  if (query.isError)
    return (
      <LearningError error={query.error} retry={() => void query.refetch()} />
    );
  return (
    <LessonContent
      key={lesson}
      account={account}
      course={course}
      data={query.data}
    />
  );
}

export function LessonPage() {
  const { courseId, lessonId } = useParams();
  if (!isCourseId(courseId) || !isCourseId(lessonId))
    return <LearningNotFound />;
  return (
    <AuthorizedLesson
      course={courseId.toLowerCase()}
      lesson={lessonId.toLowerCase()}
    />
  );
}

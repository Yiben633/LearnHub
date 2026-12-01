import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { EmptyState } from '@/components/common/feedback-state';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { formatCourseDuration } from '@/features/courses/course-presentation';
import {
  createAuthoringService,
  type OwnedCourse,
} from '@/features/courses/services/authoring-service';

import { useAuthoringMutation } from './authoring-queries';
import { lessonFormSchema, titleField } from './authoring-schemas';

type Section = OwnedCourse['curriculum'][number];
type Lesson = Section['lessons'][number];
const sectionSchema = z.object({ title: titleField });

function SectionForm({
  account,
  courseId,
  section,
  onClose,
}: {
  account: string;
  courseId: string;
  section?: Section;
  onClose: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(sectionSchema),
    defaultValues: { title: section?.title ?? '' },
  });
  const save = useAuthoringMutation(
    account,
    courseId,
    'save-section',
    (title: string) =>
      createAuthoringService().saveSection(courseId, title, section?.id),
  );
  return (
    <form
      className="grid gap-3 rounded-lg border border-border bg-muted/30 p-3"
      noValidate
      onSubmit={handleSubmit(({ title }) =>
        save.mutate(title, { onSuccess: onClose }),
      )}
    >
      <Field label="Tiêu đề chương" error={errors.title?.message}>
        {(props) => <Input {...props} {...register('title')} required />}
      </Field>
      {save.isError && (
        <p role="alert" className="text-sm text-danger">
          {save.error.message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Đang lưu…' : 'Lưu chương'}
        </Button>
        <Button variant="outline" disabled={save.isPending} onClick={onClose}>
          Hủy
        </Button>
      </div>
    </form>
  );
}

function LessonForm({
  account,
  courseId,
  sectionId,
  lesson,
  onClose,
}: {
  account: string;
  courseId: string;
  sectionId: string;
  lesson?: Lesson;
  onClose: () => void;
}) {
  const schema = lessonFormSchema(courseId);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: lesson?.title ?? '',
      duration: String(lesson?.durationSeconds ?? 0),
      text: lesson?.text ?? '',
      videoPath: lesson?.videoPath ?? '',
      captionsPath: lesson?.captionsPath ?? '',
    },
  });
  const save = useAuthoringMutation(
    account,
    courseId,
    'save-lesson',
    (values: z.infer<typeof schema>) =>
      createAuthoringService().saveLesson({
        courseId,
        sectionId,
        lessonId: lesson?.id,
        title: values.title,
        durationSeconds: Number(values.duration),
        text: values.text || undefined,
        videoPath: values.videoPath || undefined,
        captionsPath: values.captionsPath || undefined,
      }),
  );
  return (
    <form
      className="grid gap-3 rounded-lg border border-border bg-muted/30 p-3"
      noValidate
      onSubmit={handleSubmit((values) =>
        save.mutate(values, { onSuccess: onClose }),
      )}
    >
      <Field label="Tiêu đề bài học" error={errors.title?.message}>
        {(props) => <Input {...props} {...register('title')} required />}
      </Field>
      <Field label="Thời lượng (giây)" error={errors.duration?.message}>
        {(props) => (
          <Input {...props} {...register('duration')} inputMode="numeric" />
        )}
      </Field>
      <Field label="Văn bản bài học" error={errors.text?.message}>
        {(props) => (
          <textarea
            {...props}
            {...register('text')}
            rows={4}
            className="focus-ring w-full rounded-md border border-input bg-background p-3"
          />
        )}
      </Field>
      <Field
        label="Đường dẫn video riêng"
        hint={`Tùy chọn. Ví dụ ${courseId}/v1/bai-01.webm. Dùng tệp đã được cấp trong bucket lesson-media.`}
        error={errors.videoPath?.message}
      >
        {(props) => <Input {...props} {...register('videoPath')} />}
      </Field>
      <Field
        label="Đường dẫn phụ đề"
        hint="Thêm VTT nếu video có lời thoại ghi sẵn."
        error={errors.captionsPath?.message}
      >
        {(props) => <Input {...props} {...register('captionsPath')} />}
      </Field>
      {save.isError && (
        <p role="alert" className="text-sm text-danger">
          {save.error.message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Đang lưu…' : 'Lưu bài học'}
        </Button>
        <Button variant="outline" disabled={save.isPending} onClick={onClose}>
          Hủy
        </Button>
      </div>
    </form>
  );
}

function movedIds(
  items: readonly { id: string }[],
  index: number,
  direction: -1 | 1,
) {
  const ids = items.map(({ id }) => id);
  const target = index + direction;
  const currentId = ids[index];
  const targetId = ids[target];
  if (currentId && targetId) {
    ids[index] = targetId;
    ids[target] = currentId;
  }
  return ids;
}

function MoveButtons({
  title,
  index,
  count,
  disabled,
  onMove,
}: {
  title: string;
  index: number;
  count: number;
  disabled: boolean;
  onMove: (direction: -1 | 1) => void;
}) {
  return (
    <>
      <Button
        variant="outline"
        aria-label={`Đưa ${title} lên`}
        disabled={disabled || index === 0}
        onClick={() => onMove(-1)}
      >
        Lên
      </Button>
      <Button
        variant="outline"
        aria-label={`Đưa ${title} xuống`}
        disabled={disabled || index >= count - 1}
        onClick={() => onMove(1)}
      >
        Xuống
      </Button>
    </>
  );
}

type CurriculumChange =
  | { kind: 'move-section'; ids: string[] }
  | { kind: 'move-lesson'; sectionId: string; ids: string[] }
  | { kind: 'delete-section'; sectionId: string }
  | { kind: 'delete-lesson'; sectionId: string; lessonId: string };
type ActiveForm = {
  sectionId?: string;
  lesson?: Lesson;
  kind: 'section' | 'lesson';
};

export function CurriculumEditor({
  account,
  course,
  editable,
}: {
  account: string;
  course: OwnedCourse;
  editable: boolean;
}) {
  const [form, setForm] = useState<ActiveForm>();
  const change = useAuthoringMutation(
    account,
    course.id,
    'change-curriculum',
    async (input: CurriculumChange) => {
      const api = createAuthoringService();
      switch (input.kind) {
        case 'move-section':
          return api.reorderSections(course.id, input.ids);
        case 'move-lesson':
          return api.reorderLessons(course.id, input.sectionId, input.ids);
        case 'delete-section':
          return api.deleteSection(course.id, input.sectionId);
        case 'delete-lesson':
          return api.deleteLesson(course.id, input.sectionId, input.lessonId);
      }
    },
  );
  const busy = change.isPending || Boolean(form);
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Đề cương khóa học</h2>
        {editable && (
          <Button disabled={busy} onClick={() => setForm({ kind: 'section' })}>
            Thêm chương
          </Button>
        )}
      </div>
      {editable && form?.kind === 'section' && !form.sectionId && (
        <SectionForm
          account={account}
          courseId={course.id}
          onClose={() => setForm(undefined)}
        />
      )}
      {change.isError && (
        <p role="alert" className="text-sm text-danger">
          {change.error.message}
        </p>
      )}
      {!course.curriculum.length && (
        <EmptyState
          title="Chưa có chương"
          description="Đề cương sẽ hiển thị sau khi thêm chương và bài học."
        />
      )}
      {course.curriculum.map((section, sectionIndex) => (
        <section
          key={section.id}
          className="grid gap-3 rounded-xl border border-border bg-background p-4"
        >
          <h3 className="text-lg font-semibold wrap-anywhere">
            {section.title}
          </h3>
          {editable && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={busy}
                onClick={() =>
                  setForm({ kind: 'section', sectionId: section.id })
                }
              >
                Sửa chương
              </Button>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() =>
                  setForm({ kind: 'lesson', sectionId: section.id })
                }
              >
                Thêm bài học
              </Button>
              <MoveButtons
                title={section.title}
                index={sectionIndex}
                count={course.curriculum.length}
                disabled={busy}
                onMove={(direction) =>
                  change.mutate({
                    kind: 'move-section',
                    ids: movedIds(course.curriculum, sectionIndex, direction),
                  })
                }
              />
              <ConfirmDialog
                trigger={
                  <Button variant="outline" disabled={busy}>
                    Xóa chương
                  </Button>
                }
                title="Xóa chương?"
                description="Tất cả bài học trong chương này sẽ bị xóa."
                confirmLabel="Xóa chương"
                onConfirm={() =>
                  change.mutate({
                    kind: 'delete-section',
                    sectionId: section.id,
                  })
                }
              />
            </div>
          )}
          {editable &&
            form?.kind === 'section' &&
            form.sectionId === section.id && (
              <SectionForm
                account={account}
                courseId={course.id}
                section={section}
                onClose={() => setForm(undefined)}
              />
            )}
          {editable &&
            form?.kind === 'lesson' &&
            form.sectionId === section.id &&
            !form.lesson && (
              <LessonForm
                account={account}
                courseId={course.id}
                sectionId={section.id}
                onClose={() => setForm(undefined)}
              />
            )}
          <ul className="grid gap-2">
            {section.lessons.map((lesson, index) => (
              <li
                key={lesson.id}
                className="grid gap-2 rounded-lg bg-muted/60 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="wrap-anywhere">{lesson.title}</strong>
                  <span className="text-sm text-muted-foreground">
                    {formatCourseDuration(lesson.durationSeconds)}
                  </span>
                </div>
                {editable && (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() =>
                        setForm({
                          kind: 'lesson',
                          sectionId: section.id,
                          lesson,
                        })
                      }
                    >
                      Sửa bài học
                    </Button>
                    <MoveButtons
                      title={lesson.title}
                      index={index}
                      count={section.lessons.length}
                      disabled={busy}
                      onMove={(direction) =>
                        change.mutate({
                          kind: 'move-lesson',
                          sectionId: section.id,
                          ids: movedIds(section.lessons, index, direction),
                        })
                      }
                    />
                    <ConfirmDialog
                      trigger={
                        <Button variant="outline" disabled={busy}>
                          Xóa bài học
                        </Button>
                      }
                      title="Xóa bài học?"
                      description="Bài học sẽ bị xóa khỏi đề cương."
                      confirmLabel="Xóa bài học"
                      onConfirm={() =>
                        change.mutate({
                          kind: 'delete-lesson',
                          sectionId: section.id,
                          lessonId: lesson.id,
                        })
                      }
                    />
                  </div>
                )}
                {editable &&
                  form?.kind === 'lesson' &&
                  form.lesson?.id === lesson.id && (
                    <LessonForm
                      account={account}
                      courseId={course.id}
                      sectionId={section.id}
                      lesson={lesson}
                      onClose={() => setForm(undefined)}
                    />
                  )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

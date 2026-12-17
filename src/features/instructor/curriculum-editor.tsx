import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';

import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { EmptyState } from '@/components/common/feedback-state';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { formatCourseDuration } from '@/features/courses/course-presentation';
import { safeHttpsUrl, youtubeId } from '@/features/lessons/lesson-resources';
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
      className="grid min-w-0 gap-3 rounded-lg border border-border bg-muted/30 p-3 wrap-anywhere"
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
  onSaved,
}: {
  account: string;
  courseId: string;
  sectionId: string;
  lesson?: Lesson;
  onClose: () => void;
  onSaved: () => void;
}) {
  const schema = lessonFormSchema(courseId);
  const {
    register,
    handleSubmit,
    control,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: lesson?.title ?? '',
      duration: String(lesson?.durationSeconds ?? 0),
      text: lesson?.text ?? '',
      videoPath: lesson?.videoPath ?? '',
      captionsPath: lesson?.captionsPath ?? '',
      youtubeUrl: lesson?.youtubeId
        ? `https://www.youtube.com/watch?v=${lesson.youtubeId}`
        : '',
      references: lesson?.references ?? [],
      attachments: lesson?.attachments ?? [],
    },
  });
  const references = useFieldArray({ control, name: 'references' });
  const attachments = useFieldArray({ control, name: 'attachments' });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [newPaths, setNewPaths] = useState<string[]>([]);
  const [removedPaths, setRemovedPaths] = useState<string[]>([]);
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
        youtubeId: youtubeId(values.youtubeUrl) ?? undefined,
        references: values.references.map((item) => ({
          title: item.title,
          url: safeHttpsUrl(item.url) ?? item.url,
        })),
        attachments: values.attachments,
      }),
  );
  async function upload(file: File) {
    if (!lesson || uploading || save.isPending) return;
    setUploading(true);
    setUploadError('');
    try {
      const item = await createAuthoringService().uploadAttachment(
        courseId,
        lesson.id,
        file,
      );
      attachments.append(item);
      setNewPaths((paths) => [...paths, item.path]);
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : 'Không tải được tệp.',
      );
    } finally {
      setUploading(false);
    }
  }
  async function cancel() {
    const api = createAuthoringService();
    await Promise.allSettled(
      newPaths.map((path) => api.removeAttachment(path)),
    );
    onClose();
  }
  return (
    <form
      className="grid min-w-0 gap-3 rounded-lg border border-border bg-muted/30 p-3 wrap-anywhere"
      noValidate
      onSubmit={handleSubmit((values) =>
        save.mutate(values, {
          onSuccess: async () => {
            const api = createAuthoringService();
            const unused = newPaths.filter(
              (path) => !values.attachments.some((item) => item.path === path),
            );
            await Promise.allSettled(
              [...removedPaths, ...unused].map((path) =>
                api.removeAttachment(path),
              ),
            );
            onSaved();
            onClose();
          },
        }),
      )}
    >
      <Field label="Tiêu đề bài học" error={errors.title?.message}>
        {(props) => <Input {...props} {...register('title')} required />}
      </Field>
      <Field
        label="Thời lượng (giây)"
        hint="Ví dụ: 600 giây tương đương khoảng 10 phút."
        error={errors.duration?.message}
      >
        {(props) => (
          <Input {...props} {...register('duration')} inputMode="numeric" />
        )}
      </Field>
      <h3 className="font-semibold">Nội dung bài học</h3>
      <Field
        label="Văn bản bài học"
        hint="Có thể xuống dòng và thêm liên kết HTTPS; nội dung được hiển thị an toàn."
        error={errors.text?.message}
      >
        {(props) => (
          <textarea
            {...props}
            {...register('text')}
            rows={8}
            className="focus-ring w-full rounded-md border border-input bg-background p-3"
          />
        )}
      </Field>
      <h3 className="font-semibold">Video</h3>
      <Field
        label="Đường dẫn video riêng"
        hint={`Tùy chọn. Ví dụ ${courseId}/v1/bai-01.webm. Dùng tệp đã được cấp trong bucket lesson-media.`}
        error={errors.videoPath?.message}
      >
        {(props) => <Input {...props} {...register('videoPath')} />}
      </Field>
      <Field
        label="Video YouTube"
        hint="Dán URL YouTube HTTPS của video công khai hoặc cho phép nhúng."
        error={errors.youtubeUrl?.message}
      >
        {(props) => (
          <Input
            {...props}
            {...register('youtubeUrl')}
            placeholder="https://www.youtube.com/watch?v=..."
          />
        )}
      </Field>
      <Field
        label="Đường dẫn phụ đề"
        hint="Thêm VTT nếu video có lời thoại ghi sẵn."
        error={errors.captionsPath?.message}
      >
        {(props) => <Input {...props} {...register('captionsPath')} />}
      </Field>
      <h3 className="font-semibold">Tài liệu học tập</h3>
      <div className="grid gap-3">
        <span className="text-sm font-medium">Tài liệu tham khảo</span>
        {references.fields.map((item, index) => (
          <div
            key={item.id}
            className="grid min-w-0 gap-2 rounded-md border border-border p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]"
          >
            <Field
              label={`Tên tài liệu ${index + 1}`}
              error={errors.references?.[index]?.title?.message}
            >
              {(props) => (
                <Input {...props} {...register(`references.${index}.title`)} />
              )}
            </Field>
            <Field
              label="URL HTTPS"
              error={errors.references?.[index]?.url?.message}
            >
              {(props) => (
                <Input {...props} {...register(`references.${index}.url`)} />
              )}
            </Field>
            <Button
              type="button"
              variant="outline"
              className="self-end"
              disabled={save.isPending}
              onClick={() => references.remove(index)}
            >
              Xóa
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          className="justify-self-start"
          disabled={references.fields.length >= 20 || save.isPending}
          onClick={() => references.append({ title: '', url: '' })}
        >
          Thêm tài liệu
        </Button>
      </div>
      <div className="grid gap-2">
        <span className="text-sm font-medium">Tệp đính kèm</span>
        {attachments.fields.map((item, index) => (
          <div
            key={item.id}
            className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-md border border-border p-2"
          >
            <span className="min-w-0 wrap-anywhere text-sm">{item.name}</span>
            <Button
              type="button"
              variant="outline"
              disabled={save.isPending || uploading}
              onClick={() => {
                const path = getValues(`attachments.${index}.path`);
                if (path && !newPaths.includes(path))
                  setRemovedPaths((paths) => [...paths, path]);
                attachments.remove(index);
              }}
            >
              Xóa
            </Button>
          </div>
        ))}
        {lesson ? (
          <Field
            label="Tải tệp PDF, PPTX hoặc DOCX"
            hint="Tối đa 20 MB mỗi tệp. Lưu bài học để công bố tệp đã tải lên."
          >
            {(props) => (
              <Input
                {...props}
                type="file"
                accept=".pdf,.pptx,.docx"
                disabled={
                  uploading || save.isPending || attachments.fields.length >= 20
                }
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void upload(file);
                  event.target.value = '';
                }}
              />
            )}
          </Field>
        ) : (
          <p className="text-sm text-muted-foreground">
            Lưu bài học trước khi thêm tệp đính kèm.
          </p>
        )}
        {uploading && (
          <p role="status" className="text-sm">
            Đang tải tệp…
          </p>
        )}
        {uploadError && (
          <p role="alert" className="text-sm text-danger">
            {uploadError}
          </p>
        )}
      </div>
      {save.isError && (
        <p role="alert" className="text-sm text-danger">
          {save.error.message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={save.isPending || uploading}>
          {save.isPending ? 'Đang lưu…' : 'Lưu bài học'}
        </Button>
        <Button
          variant="outline"
          disabled={save.isPending || uploading}
          onClick={() => void cancel()}
        >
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
  const [notice, setNotice] = useState('');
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
      {notice && (
        <p role="status" className="text-sm text-success">
          {notice}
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
                onSaved={() => setNotice('Đã lưu bài học.')}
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
                      onSaved={() => setNotice('Đã lưu bài học.')}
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

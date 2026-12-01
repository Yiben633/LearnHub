import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  levelLabels,
  publicImageUrl,
} from '@/features/courses/course-presentation';
import {
  createAuthoringService,
  type OwnedCourse,
} from '@/features/courses/services/authoring-service';

import { instructorQueries, useAuthoringMutation } from './authoring-queries';
import { courseFormSchema } from './authoring-schemas';

type CourseFields = ReturnType<typeof courseFormSchema.parse>;

export function CourseForm({
  account,
  course,
  onCreated,
}: {
  account: string;
  course?: OwnedCourse;
  onCreated?: (id: string) => void;
}) {
  const categories = useQuery(instructorQueries.categories(account));
  const saving = useRef(false);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CourseFields>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      title: course?.title ?? '',
      description: course?.description ?? '',
      categoryId: course?.categoryId ?? '',
      level: course?.level ?? '',
      thumbnailUrl: course?.thumbnailUrl ?? '',
    },
  });
  const save = useAuthoringMutation(
    account,
    course?.id ?? 'new',
    'save-course',
    async (data: CourseFields) => {
      const api = createAuthoringService();
      if (course)
        return api.patchCourse(course.id, {
          title: data.title,
          description: data.description || null,
          level: data.level || null,
          categoryId: data.categoryId || null,
          thumbnailUrl: data.thumbnailUrl || null,
        });
      return api.createCourse({
        title: data.title,
        description: data.description || undefined,
        level: data.level || undefined,
        categoryId: data.categoryId || undefined,
        thumbnailUrl: data.thumbnailUrl || undefined,
      });
    },
  );

  async function persist(values: CourseFields) {
    if (saving.current || (course && !categories.isSuccess)) return;
    saving.current = true;
    try {
      await save.mutateAsync(values, {
        onSuccess: (saved) => {
          reset(values);
          onCreated?.(saved.id);
        },
      });
    } catch {
      // The mutation error is rendered next to the save action.
    } finally {
      saving.current = false;
    }
  }

  return (
    <form
      className="grid max-w-3xl gap-4 rounded-xl border border-border bg-background p-4 sm:p-6"
      noValidate
      aria-busy={save.isPending}
      onSubmit={(event) => void handleSubmit(persist)(event)}
    >
      <fieldset disabled={save.isPending} className="grid min-w-0 gap-4">
        <Field label="Tiêu đề khóa học" error={errors.title?.message}>
          {(props) => <Input {...props} {...register('title')} required />}
        </Field>
        <Field label="Mô tả khóa học" error={errors.description?.message}>
          {(props) => (
            <textarea
              {...props}
              {...register('description')}
              rows={4}
              className="focus-ring w-full rounded-md border border-input bg-background p-3"
            />
          )}
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Danh mục khóa học" error={errors.categoryId?.message}>
            {(props) => (
              <Controller
                name="categoryId"
                control={control}
                render={({ field }) => (
                  <Select
                    {...props}
                    {...field}
                    disabled={categories.isPending || categories.isError}
                  >
                    <option value="">Chọn danh mục</option>
                    {categories.data?.map(({ id, name }) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </Select>
                )}
              />
            )}
          </Field>
          <Field label="Trình độ khóa học" error={errors.level?.message}>
            {(props) => (
              <Select {...props} {...register('level')}>
                <option value="">Chọn trình độ</option>
                {Object.entries(levelLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        {categories.isError && (
          <div className="flex flex-wrap items-center gap-2">
            <p role="alert" className="text-sm text-danger">
              {categories.error.message}
            </p>
            <Button variant="outline" onClick={() => void categories.refetch()}>
              Tải lại danh mục
            </Button>
          </div>
        )}
        <Field
          label="URL ảnh bìa"
          hint="Tùy chọn, dùng địa chỉ HTTPS công khai."
          error={errors.thumbnailUrl?.message}
        >
          {(props) => (
            <Input {...props} {...register('thumbnailUrl')} type="url" />
          )}
        </Field>
        {publicImageUrl(course?.thumbnailUrl) && (
          <a
            className="focus-ring w-fit rounded-sm text-primary underline"
            href={publicImageUrl(course?.thumbnailUrl)}
            target="_blank"
            rel="noreferrer"
          >
            Mở ảnh bìa đã lưu
          </a>
        )}
        {save.isError && (
          <p role="alert" className="text-sm text-danger">
            {save.error.message}
          </p>
        )}
        {save.isSuccess && course && (
          <p role="status" className="text-sm text-success">
            Đã lưu thông tin khóa học.
          </p>
        )}
        <Button
          type="submit"
          disabled={save.isPending || (!!course && !categories.isSuccess)}
          className="justify-self-start"
        >
          {save.isPending
            ? 'Đang lưu…'
            : course
              ? 'Lưu thông tin'
              : 'Tạo bản nháp'}
        </Button>
      </fieldset>
    </form>
  );
}

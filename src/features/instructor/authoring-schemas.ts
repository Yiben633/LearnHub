import { z } from 'zod';

import type { OwnedCourse } from '@/features/courses/services/authoring-service';
import { safeHttpsUrl, youtubeId } from '@/features/lessons/lesson-resources';

export const titleField = z
  .string()
  .trim()
  .min(1, 'Nhập tiêu đề.')
  .max(120, 'Tiêu đề tối đa 120 ký tự.');
export const courseFormSchema = z.object({
  title: titleField,
  description: z.string().trim().max(10_000, 'Mô tả tối đa 10.000 ký tự.'),
  categoryId: z.union([z.uuid(), z.literal('')]),
  level: z.enum(['', 'beginner', 'intermediate', 'advanced']),
  thumbnailUrl: z
    .string()
    .trim()
    .refine((value) => {
      if (!value) return true;
      try {
        const url = new URL(value);
        return url.protocol === 'https:' && !url.username && !url.password;
      } catch {
        return false;
      }
    }, 'Nhập URL ảnh HTTPS hợp lệ, không chứa thông tin đăng nhập.'),
});

export function lessonFormSchema(courseId: string) {
  const video = new RegExp(
    `^${courseId}/[A-Za-z0-9_-]+/[A-Za-z0-9_-]+\\.(mp4|webm)$`,
  );
  const captions = new RegExp(
    `^${courseId}/[A-Za-z0-9_-]+/[A-Za-z0-9_-]+\\.vtt$`,
  );
  return z
    .object({
      title: titleField,
      duration: z
        .string()
        .trim()
        .refine(
          (value) => /^\d+$/.test(value) && Number(value) <= 2_147_483_647,
          'Nhập số giây nguyên từ 0 trở lên.',
        ),
      text: z.string().trim().max(100_000, 'Nội dung tối đa 100.000 ký tự.'),
      videoPath: z
        .string()
        .trim()
        .refine(
          (value) => !value || video.test(value),
          'Dùng đường dẫn MP4 hoặc WebM trong thư mục của khóa học.',
        ),
      captionsPath: z
        .string()
        .trim()
        .refine(
          (value) => !value || captions.test(value),
          'Dùng đường dẫn VTT trong thư mục của khóa học.',
        ),
      youtubeUrl: z
        .string()
        .trim()
        .refine(
          (value) => !value || youtubeId(value) !== null,
          'Nhập URL YouTube HTTPS hợp lệ.',
        )
        .default(''),
      references: z
        .array(
          z.object({
            title: z
              .string()
              .trim()
              .min(1, 'Nhập tên tài liệu.')
              .max(120, 'Tên tài liệu tối đa 120 ký tự.'),
            url: z
              .string()
              .trim()
              .refine(
                (value) => safeHttpsUrl(value) !== null,
                'Nhập URL HTTPS hợp lệ, tối đa 2.048 ký tự.',
              ),
          }),
        )
        .max(20, 'Tối đa 20 tài liệu.')
        .default([]),
      attachments: z
        .array(z.object({ name: z.string(), path: z.string() }))
        .max(20, 'Tối đa 20 tệp.')
        .default([]),
    })
    .refine(
      (draft) =>
        draft.text ||
        draft.videoPath ||
        draft.youtubeUrl ||
        draft.references.length > 0 ||
        draft.attachments.length > 0,
      {
        path: ['text'],
        message: 'Thêm văn bản, video, tài liệu hoặc tệp đính kèm.',
      },
    )
    .refine((draft) => !draft.captionsPath || draft.videoPath, {
      path: ['captionsPath'],
      message: 'Chọn video trước khi thêm phụ đề.',
    });
}

export const quizEditorSchema = z.object({
  title: titleField,
  passingScore: z.number().int().min(0).max(100),
  questions: z
    .array(
      z
        .object({
          id: z.uuid(),
          text: z.string().trim().min(1).max(1000),
          options: z
            .array(
              z.object({
                id: z.uuid(),
                text: z.string().trim().min(1).max(500),
              }),
            )
            .min(2)
            .max(6),
          correctOptionId: z.uuid(),
        })
        .refine(
          ({ options, correctOptionId }) =>
            options.filter(({ id }) => id === correctOptionId).length === 1,
          'Chọn đúng một đáp án.',
        ),
    )
    .min(1)
    .max(50),
});

export function reviewRequirements(course: OwnedCourse) {
  const missing: string[] = [];
  if (!course.description?.trim()) missing.push('mô tả');
  if (!course.categoryId) missing.push('danh mục');
  if (!course.level) missing.push('trình độ');
  if (
    !course.curriculum.some(({ lessons }) =>
      lessons.some(
        (lesson) =>
          lesson.text?.trim() ||
          lesson.videoPath ||
          lesson.youtubeId ||
          lesson.references?.length ||
          lesson.attachments?.length,
      ),
    )
  )
    missing.push('ít nhất một bài có nội dung');
  return missing;
}

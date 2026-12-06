import { z } from 'zod';

export const detailKeys = [
  'phone',
  'birth_date',
  'school',
  'major',
  'class_name',
  'student_code',
  'study_level',
  'bio',
  'interests',
  'learning_goals',
  'organization',
  'job_title',
  'department',
  'degree',
  'specialty',
  'experience_years',
  'skills',
  'website',
] as const;

export type DetailKey = (typeof detailKeys)[number];
export type EditableRole = 'student' | 'instructor';
export type ProfileMedia = 'avatar' | 'cover';
export type ProfileValues = { displayName: string } & Partial<
  Record<DetailKey, string>
>;

function hasControlCharacters(value: string) {
  return [...value].some((character) => {
    const code = character.charCodeAt(0);
    return (code < 32 && ![9, 10, 13].includes(code)) || code === 127;
  });
}
const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Tối đa ${max} ký tự.`)
    .refine(
      (value) => !hasControlCharacters(value),
      'Nội dung chứa ký tự không hợp lệ.',
    )
    .optional();

const phone = z
  .string()
  .trim()
  .refine((value) => {
    const digits = value.replace(/\D/g, '').length;
    return (
      !value ||
      (value.length <= 24 &&
        /^\+?[0-9(). -]+$/.test(value) &&
        digits >= 7 &&
        digits <= 15)
    );
  }, 'Nhập số điện thoại hợp lệ.')
  .optional();

const birthDate = z
  .string()
  .refine((value) => {
    if (!value) return true;
    const today = new Date();
    const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    return (
      z.iso.date().safeParse(value).success &&
      value >= '1900-01-01' &&
      value <= localToday
    );
  }, 'Nhập ngày sinh hợp lệ, từ 1900 đến hôm nay.')
  .optional();

const website = z
  .string()
  .trim()
  .max(300, 'Tối đa 300 ký tự.')
  .refine(
    (value) =>
      !value ||
      (z.url().safeParse(value).success &&
        !/[\s\\]/.test(value) &&
        /^https:\/\/([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}([/?#].*)?$/i.test(
          value,
        )),
    'Nhập URL HTTPS của website.',
  )
  .optional();

export const profileEditSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, 'Nhập tên hiển thị.')
    .max(80, 'Tối đa 80 ký tự.'),
  phone,
  birth_date: birthDate,
  school: text(120),
  major: text(120),
  class_name: text(80),
  student_code: text(40),
  study_level: text(80),
  bio: text(500),
  interests: text(500),
  learning_goals: text(500),
  organization: text(120),
  job_title: text(120),
  department: text(120),
  degree: text(120),
  specialty: text(120),
  experience_years: z
    .string()
    .refine(
      (value) =>
        !value || (/^(0|[1-9]\d?)$/.test(value) && Number(value) <= 80),
      'Nhập số năm nguyên từ 0 đến 80.',
    )
    .optional(),
  skills: text(500),
  website,
}) satisfies z.ZodType<ProfileValues>;

export const storedDetails = z.partialRecord(
  z.enum(detailKeys),
  z.union([z.string(), z.number(), z.null()]),
);

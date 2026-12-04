import { z } from 'zod';

const email = z.string().trim().pipe(z.email('Nhập địa chỉ email hợp lệ.'));
const gmail = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Nhập địa chỉ Gmail hợp lệ.'))
  .refine((value) => value.endsWith('@gmail.com'), 'Dùng địa chỉ @gmail.com.');
const newPassword = z.string().min(8, 'Mật khẩu cần ít nhất 8 ký tự.');
const displayName = z
  .string()
  .trim()
  .min(1, 'Nhập tên hiển thị.')
  .max(80, 'Tên hiển thị tối đa 80 ký tự.');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Nhập mật khẩu.'),
});
export const registerSchema = z
  .object({
    email: gmail,
    password: newPassword,
    confirmPassword: z.string().min(1, 'Nhập lại mật khẩu.'),
    displayName,
    organization: z
      .string()
      .trim()
      .max(120, 'Đơn vị tối đa 120 ký tự.')
      .optional(),
    specialty: z
      .string()
      .trim()
      .max(120, 'Chuyên môn tối đa 120 ký tự.')
      .optional(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Hai mật khẩu chưa khớp.',
  });
export const profileSchema = z.object({ displayName });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z
  .object({ password: newPassword, confirmPassword: z.string() })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Hai mật khẩu chưa khớp.',
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type RegistrationIntent = 'student' | 'instructor';
export type RegistrationRequest = Omit<RegisterInput, 'confirmPassword'> & {
  intent: RegistrationIntent;
};

import { z } from 'zod';

export const SIGNUP_OTP_LENGTH = 8;
export const signupOtpSchema = z
  .string()
  .length(SIGNUP_OTP_LENGTH)
  .regex(/^[0-9]+$/);

export function isValidSignupOtp(value: string) {
  return signupOtpSchema.safeParse(value).success;
}

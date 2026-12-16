import { z } from 'zod';

export const RECOVERY_OTP_LENGTH = 8;
export const recoveryOtpSchema = z
  .string()
  .length(RECOVERY_OTP_LENGTH)
  .regex(/^[0-9]+$/);

export function isValidRecoveryOtp(value: string) {
  return recoveryOtpSchema.safeParse(value).success;
}

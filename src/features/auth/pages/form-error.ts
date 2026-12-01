import { AppError } from '@/services/app-error';

import { AuthFormError } from '../services/auth-service';

export function formErrorMessage(error: unknown) {
  return error instanceof AuthFormError || error instanceof AppError
    ? error.message
    : 'Không thể hoàn tất thao tác. Vui lòng thử lại.';
}

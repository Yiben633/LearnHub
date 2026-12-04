const messages = {
  CONFIGURATION: 'Chưa cấu hình kết nối Supabase.',
  VALIDATION: 'Dữ liệu gửi đi chưa hợp lệ.',
  UNAUTHENTICATED: 'Vui lòng đăng nhập để tiếp tục.',
  EMAIL_UNVERIFIED: 'Vui lòng xác nhận email trước khi tiếp tục.',
  ACCOUNT_BLOCKED: 'Tài khoản của bạn đang bị khóa.',
  PROFILE_MISSING:
    'Tài khoản chưa có hồ sơ LearnHub. Hãy liên hệ quản trị viên.',
  FORBIDDEN: 'Bạn không có quyền thực hiện thao tác này.',
  NOT_FOUND: 'Không tìm thấy dữ liệu.',
  CONFLICT: 'Dữ liệu đã thay đổi hoặc đang được sử dụng.',
  RATE_LIMIT: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau.',
  NETWORK: 'Không thể kết nối. Vui lòng kiểm tra mạng.',
  UNAVAILABLE: 'Dịch vụ tạm thời chưa khả dụng.',
  INVALID_RESPONSE: 'Dịch vụ trả về dữ liệu không hợp lệ.',
  UNKNOWN: 'Không thể hoàn tất thao tác.',
} as const;

export type AppErrorCode = keyof typeof messages;

export class AppError extends Error {
  readonly messageKey: string;
  readonly retryable: boolean;

  constructor(readonly code: AppErrorCode) {
    super(messages[code]);
    this.name = 'AppError';
    this.messageKey = `errors.${code.toLowerCase()}`;
    this.retryable = ['NETWORK', 'UNAVAILABLE', 'RATE_LIMIT'].includes(code);
  }
}

export function toAppError(error: unknown, responseStatus?: number): AppError {
  if (error instanceof AppError) return error;
  const source = typeof error === 'object' && error !== null ? error : {};
  const code = 'code' in source ? source.code : undefined;
  const name = 'name' in source ? source.name : undefined;
  const status =
    responseStatus ?? ('status' in source ? Number(source.status) : undefined);
  if (code === 'PT401' || code === 'PGRST301' || status === 401)
    return new AppError('UNAUTHENTICATED');
  if (code === 'PT403' || code === '42501' || status === 403)
    return new AppError('FORBIDDEN');
  if (code === 'PT404' || status === 404) return new AppError('NOT_FOUND');
  if (
    code === 'PT409' ||
    code === '23503' ||
    code === '23505' ||
    status === 409
  )
    return new AppError('CONFLICT');
  if (
    code === 'PT400' ||
    code === '22P02' ||
    code === '23502' ||
    code === '23514' ||
    status === 400
  )
    return new AppError('VALIDATION');
  if (code === 'PT429' || status === 429) return new AppError('RATE_LIMIT');
  if (status !== undefined && status >= 500) return new AppError('UNAVAILABLE');
  if (
    status === 0 ||
    code === 'ERR_NETWORK' ||
    name === 'AuthRetryableFetchError'
  )
    return new AppError('NETWORK');
  return new AppError('UNKNOWN');
}

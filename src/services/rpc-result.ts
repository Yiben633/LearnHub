import { z } from 'zod';

import { AppError, toAppError } from './app-error';

interface RpcResponse {
  data: unknown;
  error: unknown;
  status?: number;
}

export async function readRpc<T extends z.ZodType>(
  request: PromiseLike<RpcResponse>,
  schema: T,
): Promise<z.output<T>> {
  let response: RpcResponse;
  try {
    response = await request;
  } catch (error) {
    throw toAppError(error);
  }
  if (response.error) throw toAppError(response.error, response.status);
  const parsed = schema.safeParse(response.data);
  if (!parsed.success) throw new AppError('INVALID_RESPONSE');
  return parsed.data;
}

export function pageSchema<T extends z.ZodType>(item: T) {
  return z.object({
    items: z.array(item),
    page: z.number().int().positive(),
    pageSize: z.number().int().min(1).max(50),
    total: z.number().int().nonnegative(),
  });
}

export interface PageInput {
  page?: number;
  pageSize?: number;
}

export function pageArgs(input: PageInput = {}) {
  return { p_page: input.page ?? 1, p_page_size: input.pageSize ?? 12 };
}

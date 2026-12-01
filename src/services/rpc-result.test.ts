import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { pageSchema, readRpc } from './rpc-result';

describe('RPC boundary', () => {
  it('returns a typed page and rejects a malformed response', async () => {
    const schema = pageSchema(z.string());
    await expect(
      readRpc(
        Promise.resolve({
          data: { items: ['Course'], page: 1, pageSize: 12, total: 1 },
          error: null,
        }),
        schema,
      ),
    ).resolves.toEqual({ items: ['Course'], page: 1, pageSize: 12, total: 1 });
    await expect(
      readRpc(
        Promise.resolve({
          data: { items: null, page: 1, pageSize: 12, total: 1 },
          error: null,
        }),
        schema,
      ),
    ).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });

  it('normalizes database errors without carrying provider messages', async () => {
    const message = 'Synthetic private database detail';
    await expect(
      readRpc(
        Promise.resolve({
          data: null,
          error: { code: '23503', message },
          status: 409,
        }),
        z.null(),
      ),
    ).rejects.toMatchObject({
      code: 'CONFLICT',
      message: 'Dữ liệu đã thay đổi hoặc đang được sử dụng.',
    });
    await expect(
      readRpc(
        Promise.resolve({ data: null, error: { message }, status: 0 }),
        z.null(),
      ),
    ).rejects.toMatchObject({ code: 'NETWORK', retryable: true });
  });
});

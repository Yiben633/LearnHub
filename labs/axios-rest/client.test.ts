import { AxiosError, AxiosHeaders, type AxiosAdapter } from 'axios';
import { describe, expect, it, vi } from 'vitest';

import { createRestLabClient } from './client';

describe('Axios REST lab', () => {
  it('does not request a token or send a request to a different origin', async () => {
    const adapter = vi.fn<AxiosAdapter>();
    const getToken = vi.fn(() => 'synthetic-access-token');
    const lab = createRestLabClient({
      baseURL: 'https://example.test',
      getToken,
      adapter,
    });

    await expect(
      lab.get('https://other.example.test/demo'),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
    expect(getToken).not.toHaveBeenCalled();
    expect(adapter).not.toHaveBeenCalled();
  });

  it('reads the current token for each request and removes stale authorization', async () => {
    const getToken = vi
      .fn<() => Promise<string | null>>()
      .mockResolvedValueOnce('synthetic-access-token')
      .mockResolvedValueOnce(null);
    const adapter: AxiosAdapter = async (config) => ({
      config,
      data: { authorization: config.headers.get('Authorization') },
      headers: new AxiosHeaders(),
      status: 200,
      statusText: 'OK',
    });
    const lab = createRestLabClient({
      baseURL: 'https://example.test',
      getToken,
      adapter,
    });

    expect((await lab.get('/demo')).data).toEqual({
      authorization: 'Bearer synthetic-access-token',
    });
    expect(
      (await lab.get('/demo', { headers: { Authorization: 'Bearer stale' } }))
        .data,
    ).toEqual({ authorization: undefined });
    expect(getToken).toHaveBeenCalledTimes(2);
  });

  it.each([
    [401, 'UNAUTHENTICATED'],
    [403, 'FORBIDDEN'],
  ])('maps %s without replaying the request', async (status, code) => {
    const adapter = vi.fn<AxiosAdapter>((config) =>
      Promise.reject(
        new AxiosError(
          'Synthetic internal message',
          AxiosError.ERR_BAD_REQUEST,
          config,
          undefined,
          {
            config,
            data: {},
            headers: new AxiosHeaders(),
            status,
            statusText: 'Denied',
          },
        ),
      ),
    );
    const getToken = vi.fn(() => null);
    const lab = createRestLabClient({
      baseURL: 'https://example.test',
      getToken,
      adapter,
    });

    await expect(lab.get('/demo')).rejects.toMatchObject({
      code,
      retryable: false,
    });
    expect(adapter).toHaveBeenCalledTimes(1);
    expect(getToken).toHaveBeenCalledTimes(1);
  });
});

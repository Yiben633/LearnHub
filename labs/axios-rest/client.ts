import axios, { type AxiosAdapter } from 'axios';

import { AppError, toAppError } from '@/services/app-error';

interface RestLabOptions {
  baseURL: string;
  getToken: () => string | null | Promise<string | null>;
  adapter?: AxiosAdapter;
}

export function createRestLabClient({
  baseURL,
  getToken,
  adapter,
}: RestLabOptions) {
  const origin = new URL(baseURL).origin;
  const client = axios.create({ baseURL, timeout: 8_000, adapter });
  client.interceptors.request.use(async (request) => {
    const target = new URL(request.url ?? '', request.baseURL ?? baseURL);
    if (target.origin !== origin) throw new AppError('FORBIDDEN');
    const token = await getToken();
    if (token) request.headers.set('Authorization', `Bearer ${token}`);
    else request.headers.delete('Authorization');
    return request;
  });
  client.interceptors.response.use(
    (response) => response,
    (error: unknown) =>
      Promise.reject(
        toAppError(
          error,
          axios.isAxiosError(error) ? error.response?.status : undefined,
        ),
      ),
  );
  return client;
}

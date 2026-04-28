import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from './api-error';
import { apiGetJson } from './http';

describe('apiGetJson', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('returns parsed success envelope', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
    globalThis.fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ data: { status: 'ok' } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    ) as unknown as typeof fetch;

    const out = await apiGetJson<{ status: string }>('/api/health');
    expect(out.data.status).toBe('ok');
  });

  it('throws ApiError when success body is not a JSON object with data', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
    globalThis.fetch = vi.fn(
      async () =>
        new Response('not json', {
          status: 200,
          headers: { 'Content-Type': 'text/plain' },
        }),
    ) as unknown as typeof fetch;

    await expect(apiGetJson('/api/health')).rejects.toMatchObject({
      name: 'ApiError',
      code: 'INVALID_RESPONSE',
    });
  });

  it('throws ApiError when success JSON omits data', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
    globalThis.fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({}), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    ) as unknown as typeof fetch;

    await expect(apiGetJson('/api/health')).rejects.toBeInstanceOf(ApiError);
  });
});

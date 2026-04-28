import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from './api-error';
import { apiDeleteJson, apiGetJson, apiPatchJson, apiPostJson } from './http';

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

describe('apiPostJson', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('returns parsed success envelope for 201', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
    const created = {
      id: '550e8400-e29b-41d4-a716-446655440001',
      description: 'New',
      completed: false,
      createdAt: '2026-04-28T12:00:00.000Z',
    };
    globalThis.fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ data: created }), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        }),
    ) as unknown as typeof fetch;

    const out = await apiPostJson<typeof created>('/api/todos', {
      description: 'New',
    });
    expect(out.data.description).toBe('New');
  });

  it('throws ApiError on 400 error envelope', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
    globalThis.fetch = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            error: { code: 'BAD_REQUEST', message: 'Description is required' },
          }),
          { status: 400, headers: { 'Content-Type': 'application/json' } },
        ),
    ) as unknown as typeof fetch;

    await expect(
      apiPostJson('/api/todos', { description: '' }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      code: 'BAD_REQUEST',
      message: 'Description is required',
    });
  });
});

describe('apiPatchJson', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('returns parsed success envelope for 200', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
    const updated = {
      id: '550e8400-e29b-41d4-a716-446655440001',
      description: 'Task',
      completed: true,
      createdAt: '2026-04-28T12:00:00.000Z',
    };
    globalThis.fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ data: updated }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    ) as unknown as typeof fetch;

    const out = await apiPatchJson<typeof updated>(
      '/api/todos/550e8400-e29b-41d4-a716-446655440001',
      { completed: true },
    );
    expect(out.data.completed).toBe(true);
  });

  it('throws ApiError on 404 error envelope', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
    globalThis.fetch = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            error: { code: 'NOT_FOUND', message: 'Todo not found' },
          }),
          { status: 404, headers: { 'Content-Type': 'application/json' } },
        ),
    ) as unknown as typeof fetch;

    await expect(
      apiPatchJson('/api/todos/550e8400-e29b-41d4-a716-446655440099', {
        completed: true,
      }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      code: 'NOT_FOUND',
      message: 'Todo not found',
    });
  });
});

describe('apiDeleteJson', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('returns parsed success envelope for 200 with data null', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
    globalThis.fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ data: null }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    ) as unknown as typeof fetch;

    const out = await apiDeleteJson('/api/todos/550e8400-e29b-41d4-a716-446655440001');
    expect(out.data).toBeNull();
  });

  it('throws ApiError on 404 error envelope', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
    globalThis.fetch = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            error: { code: 'NOT_FOUND', message: 'Todo not found' },
          }),
          { status: 404, headers: { 'Content-Type': 'application/json' } },
        ),
    ) as unknown as typeof fetch;

    await expect(
      apiDeleteJson('/api/todos/550e8400-e29b-41d4-a716-446655440099'),
    ).rejects.toMatchObject({
      name: 'ApiError',
      code: 'NOT_FOUND',
      message: 'Todo not found',
    });
  });
});

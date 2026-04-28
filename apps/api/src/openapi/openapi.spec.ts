import Fastify from 'fastify';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { app } from '../app/app';

describe('OpenAPI (swagger)', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    delete process.env['OPENAPI_ENABLED'];
  });

  it('GET /api/docs/json returns spec with /api/health and /api/todos when OPENAPI_ENABLED=true', async () => {
    vi.stubEnv('OPENAPI_ENABLED', 'true');
    const fastify = Fastify({ logger: false });
    await fastify.register(app);
    await fastify.ready();

    const res = await fastify.inject({ method: 'GET', url: '/api/docs/json' });
    expect(res.statusCode).toBe(200);
    const doc = JSON.parse(res.payload) as { paths: Record<string, unknown> };
    expect(doc.paths).toHaveProperty('/api/health');
    expect(doc.paths).toHaveProperty('/api/todos');

    await fastify.close();
  });

  it('does not expose /api/docs/json when OPENAPI_ENABLED=false', async () => {
    vi.stubEnv('OPENAPI_ENABLED', 'false');
    const fastify = Fastify({ logger: false });
    await fastify.register(app);
    await fastify.ready();

    const res = await fastify.inject({ method: 'GET', url: '/api/docs/json' });
    expect(res.statusCode).toBe(404);

    await fastify.close();
  });
});

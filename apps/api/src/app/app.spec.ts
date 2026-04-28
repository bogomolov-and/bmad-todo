import Fastify from 'fastify';
import { afterEach, describe, expect, it } from 'vitest';
import { app } from './app';

async function buildTestApp() {
  const fastify = Fastify({ logger: false });
  await fastify.register(app);
  await fastify.ready();
  return fastify;
}

describe('app (inject)', () => {
  let fastify: Awaited<ReturnType<typeof buildTestApp>> | undefined;

  afterEach(async () => {
    if (fastify) {
      await fastify.close();
      fastify = undefined;
    }
  });

  it('GET /api/health returns success envelope', async () => {
    fastify = await buildTestApp();
    const res = await fastify.inject({ method: 'GET', url: '/api/health' });
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.payload)).toEqual({ data: { status: 'ok' } });
  });

  it('unknown route returns error envelope (404)', async () => {
    fastify = await buildTestApp();
    const res = await fastify.inject({
      method: 'GET',
      url: '/api/no-such-route-for-test',
    });
    expect(res.statusCode).toBe(404);
    const body = JSON.parse(res.payload) as { error: { code: string; message: string } };
    expect(body.error.code).toBe('NOT_FOUND');
    expect(body.error.message).toBeDefined();
    expect(body.error).not.toHaveProperty('stack');
  });
});

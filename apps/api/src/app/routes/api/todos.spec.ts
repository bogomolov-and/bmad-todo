import type { PrismaClient } from '@prisma/client';
import Fastify from 'fastify';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../../app';
import { createPrismaClient } from '../../../lib/prisma';
import { TODO_DESCRIPTION_MAX_LENGTH } from '../../../schemas/todo.schemas';

const run = process.env['DATABASE_URL'] ? describe : describe.skip;

run('Todo REST /api/todos (requires DATABASE_URL)', () => {
  let prisma: PrismaClient;
  let fastify: Awaited<ReturnType<typeof buildTestApp>>;

  async function buildTestApp() {
    const instance = Fastify({ logger: false });
    await instance.register(app);
    await instance.ready();
    return instance;
  }

  beforeAll(async () => {
    prisma = createPrismaClient();
    fastify = await buildTestApp();
  });

  afterEach(async () => {
    await prisma.todo.deleteMany();
  });

  afterAll(async () => {
    await prisma.todo.deleteMany();
    await prisma.$disconnect();
    await fastify.close();
  });

  it('returns empty list', async () => {
    const res = await fastify.inject({ method: 'GET', url: '/api/todos' });
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.payload)).toEqual({ data: [] });
  });

  it('returns todos ordered by createdAt asc then id asc', async () => {
    const older = await prisma.todo.create({
      data: {
        description: 'older',
        createdAt: new Date('2026-01-01T12:00:00.000Z'),
      },
    });
    const newer = await prisma.todo.create({
      data: {
        description: 'newer',
        createdAt: new Date('2026-01-02T12:00:00.000Z'),
      },
    });
    const res = await fastify.inject({ method: 'GET', url: '/api/todos' });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload) as {
      data: Array<{
        id: string;
        description: string;
        completed: boolean;
        createdAt: string;
      }>;
    };
    expect(body.data).toHaveLength(2);
    expect(body.data[0].id).toBe(older.id);
    expect(body.data[0].description).toBe('older');
    expect(body.data[0].completed).toBe(false);
    expect(body.data[0].createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(body.data[1].id).toBe(newer.id);
    expect(body.data[1].description).toBe('newer');
  });

  it('POST creates todo with 201 and expected shape', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { description: 'New task' },
    });
    expect(res.statusCode).toBe(201);
    const body = JSON.parse(res.payload) as {
      data: { id: string; description: string; completed: boolean; createdAt: string };
    };
    expect(body.data.description).toBe('New task');
    expect(body.data.completed).toBe(false);
    expect(body.data.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(body.data.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('POST rejects empty description with 400 BAD_REQUEST', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { description: '' },
    });
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.payload) as { error: { code: string } };
    expect(body.error.code).toBe('BAD_REQUEST');
  });

  it('POST rejects missing description with 400 BAD_REQUEST', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: {},
    });
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.payload) as { error: { code: string } };
    expect(body.error.code).toBe('BAD_REQUEST');
  });

  it('POST rejects description over max length with 400 BAD_REQUEST', async () => {
    const res = await fastify.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { description: 'x'.repeat(TODO_DESCRIPTION_MAX_LENGTH + 1) },
    });
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.payload) as { error: { code: string } };
    expect(body.error.code).toBe('BAD_REQUEST');
  });

  it('PATCH sets completed to true with 200', async () => {
    const row = await prisma.todo.create({
      data: { description: 'toggle me', completed: false },
    });
    const res = await fastify.inject({
      method: 'PATCH',
      url: `/api/todos/${row.id}`,
      payload: { completed: true },
    });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload) as {
      data: { id: string; description: string; completed: boolean; createdAt: string };
    };
    expect(body.data.id).toBe(row.id);
    expect(body.data.description).toBe('toggle me');
    expect(body.data.completed).toBe(true);
    expect(body.data.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    const fromDb = await prisma.todo.findUnique({ where: { id: row.id } });
    expect(fromDb?.completed).toBe(true);
  });

  it('PATCH returns 404 for unknown todo id', async () => {
    const res = await fastify.inject({
      method: 'PATCH',
      url: '/api/todos/6ba7b810-9dad-11d1-80b4-00c04fd430c8',
      payload: { completed: true },
    });
    expect(res.statusCode).toBe(404);
    const body = JSON.parse(res.payload) as { error: { code: string } };
    expect(body.error.code).toBe('NOT_FOUND');
  });

  it('PATCH returns 400 for empty body', async () => {
    const row = await prisma.todo.create({ data: { description: 'x' } });
    const res = await fastify.inject({
      method: 'PATCH',
      url: `/api/todos/${row.id}`,
      payload: {},
    });
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.payload) as { error: { code: string } };
    expect(body.error.code).toBe('BAD_REQUEST');
  });

  it('PATCH returns 400 for invalid id param', async () => {
    const res = await fastify.inject({
      method: 'PATCH',
      url: '/api/todos/not-a-uuid',
      payload: { completed: true },
    });
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.payload) as { error: { code: string } };
    expect(body.error.code).toBe('BAD_REQUEST');
  });

  it('PATCH rejects description over max length with 400 BAD_REQUEST', async () => {
    const row = await prisma.todo.create({ data: { description: 'patched' } });
    const res = await fastify.inject({
      method: 'PATCH',
      url: `/api/todos/${row.id}`,
      payload: { description: 'x'.repeat(TODO_DESCRIPTION_MAX_LENGTH + 1) },
    });
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.payload) as { error: { code: string } };
    expect(body.error.code).toBe('BAD_REQUEST');
  });

  it('DELETE returns 200 with data null and todo absent from list', async () => {
    const keep = await prisma.todo.create({ data: { description: 'keep' } });
    const remove = await prisma.todo.create({ data: { description: 'remove' } });
    const del = await fastify.inject({ method: 'DELETE', url: `/api/todos/${remove.id}` });
    expect(del.statusCode).toBe(200);
    expect(JSON.parse(del.payload)).toEqual({ data: null });
    expect(await prisma.todo.findUnique({ where: { id: remove.id } })).toBeNull();
    const list = await fastify.inject({ method: 'GET', url: '/api/todos' });
    expect(list.statusCode).toBe(200);
    const body = JSON.parse(list.payload) as { data: Array<{ id: string }> };
    expect(body.data.map((t) => t.id)).toEqual([keep.id]);
  });

  it('DELETE returns 404 for unknown todo id', async () => {
    const res = await fastify.inject({
      method: 'DELETE',
      url: '/api/todos/6ba7b810-9dad-11d1-80b4-00c04fd430c8',
    });
    expect(res.statusCode).toBe(404);
    const body = JSON.parse(res.payload) as { error: { code: string } };
    expect(body.error.code).toBe('NOT_FOUND');
  });

  it('DELETE returns 400 for invalid id param', async () => {
    const res = await fastify.inject({
      method: 'DELETE',
      url: '/api/todos/not-a-uuid',
    });
    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.payload) as { error: { code: string } };
    expect(body.error.code).toBe('BAD_REQUEST');
  });

  it('DELETE again on same id returns 404', async () => {
    const row = await prisma.todo.create({ data: { description: 'once' } });
    const first = await fastify.inject({ method: 'DELETE', url: `/api/todos/${row.id}` });
    expect(first.statusCode).toBe(200);
    const second = await fastify.inject({ method: 'DELETE', url: `/api/todos/${row.id}` });
    expect(second.statusCode).toBe(404);
    const body = JSON.parse(second.payload) as { error: { code: string } };
    expect(body.error.code).toBe('NOT_FOUND');
  });
});

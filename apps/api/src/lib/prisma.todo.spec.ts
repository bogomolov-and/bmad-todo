import type { PrismaClient } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createPrismaClient } from './prisma';

const run = process.env['DATABASE_URL'] ? describe : describe.skip;

run('Prisma Todo (requires DATABASE_URL)', () => {
  let prisma: PrismaClient;

  beforeAll(() => {
    prisma = createPrismaClient();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('persists and reads a todo with mapped columns', async () => {
    let id: string | undefined;
    try {
      const created = await prisma.todo.create({
        data: { description: 'prisma integration probe' },
      });
      id = created.id;
      expect(created.completed).toBe(false);
      expect(created.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );

      const row = await prisma.todo.findUniqueOrThrow({ where: { id: created.id } });
      expect(row.description).toBe('prisma integration probe');
    } finally {
      if (id) {
        await prisma.todo.delete({ where: { id } }).catch(() => undefined);
      }
    }
  });
});

import type { PrismaClient } from '@prisma/client';
import type { Todo } from '@prisma/client';

export async function findAllTodosForList(prisma: PrismaClient): Promise<Todo[]> {
  return prisma.todo.findMany({
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  });
}

import type { PrismaClient } from '@prisma/client';
import type { Todo } from '@prisma/client';

export async function findAllTodosForList(prisma: PrismaClient): Promise<Todo[]> {
  return prisma.todo.findMany({
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  });
}

export async function createTodo(prisma: PrismaClient, description: string): Promise<Todo> {
  return prisma.todo.create({
    data: { description },
  });
}

export type TodoPatchFields = {
  description?: string;
  completed?: boolean;
};

/**
 * Applies partial fields when a row with `id` exists.
 * Uses `updateMany` so a missing id yields `null` without a separate read–update race.
 */
export async function patchTodoById(
  prisma: PrismaClient,
  id: string,
  patch: TodoPatchFields,
): Promise<Todo | null> {
  const data: { description?: string; completed?: boolean } = {};
  if (patch.description !== undefined) {
    data.description = patch.description;
  }
  if (patch.completed !== undefined) {
    data.completed = patch.completed;
  }
  const result = await prisma.todo.updateMany({
    where: { id },
    data,
  });
  if (result.count === 0) {
    return null;
  }
  return prisma.todo.findUnique({ where: { id } });
}

export async function deleteTodoById(prisma: PrismaClient, id: string): Promise<boolean> {
  const result = await prisma.todo.deleteMany({ where: { id } });
  return result.count > 0;
}

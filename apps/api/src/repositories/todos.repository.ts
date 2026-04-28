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

export async function findTodoById(prisma: PrismaClient, id: string): Promise<Todo | null> {
  return prisma.todo.findUnique({ where: { id } });
}

export type TodoPatchFields = {
  description?: string;
  completed?: boolean;
};

export async function updateTodo(
  prisma: PrismaClient,
  id: string,
  patch: TodoPatchFields,
): Promise<Todo> {
  const data: { description?: string; completed?: boolean } = {};
  if (patch.description !== undefined) {
    data.description = patch.description;
  }
  if (patch.completed !== undefined) {
    data.completed = patch.completed;
  }
  return prisma.todo.update({
    where: { id },
    data,
  });
}

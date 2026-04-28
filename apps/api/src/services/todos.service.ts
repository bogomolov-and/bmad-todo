import type { PrismaClient } from '@prisma/client';
import { findAllTodosForList } from '../repositories/todos.repository';

export type TodoListItemJson = {
  id: string;
  description: string;
  completed: boolean;
  createdAt: string;
};

function toListJson(todo: {
  id: string;
  description: string;
  completed: boolean;
  createdAt: Date;
}): TodoListItemJson {
  return {
    id: todo.id,
    description: todo.description,
    completed: todo.completed,
    createdAt: todo.createdAt.toISOString(),
  };
}

export async function listTodos(prisma: PrismaClient): Promise<TodoListItemJson[]> {
  const rows = await findAllTodosForList(prisma);
  return rows.map(toListJson);
}

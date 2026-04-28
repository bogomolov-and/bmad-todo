import type { PrismaClient } from '@prisma/client';
import type { TodoPatchBody } from '../schemas/todo.schemas';
import {
  createTodo as persistTodo,
  deleteTodoById as deleteTodoRow,
  findAllTodosForList,
  patchTodoById,
} from '../repositories/todos.repository';

export type TodoListItemJson = {
  id: string;
  description: string;
  completed: boolean;
  createdAt: string;
};

function todoToJson(todo: {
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
  return rows.map(todoToJson);
}

export async function createTodo(prisma: PrismaClient, description: string): Promise<TodoListItemJson> {
  const row = await persistTodo(prisma, description);
  return todoToJson(row);
}

export async function updateTodoById(
  prisma: PrismaClient,
  id: string,
  patch: TodoPatchBody,
): Promise<{ ok: true; todo: TodoListItemJson } | { ok: false; reason: 'not_found' }> {
  const row = await patchTodoById(prisma, id, patch);
  if (!row) {
    return { ok: false, reason: 'not_found' };
  }
  return { ok: true, todo: todoToJson(row) };
}

export async function removeTodoById(
  prisma: PrismaClient,
  id: string,
): Promise<{ ok: true } | { ok: false; reason: 'not_found' }> {
  const deleted = await deleteTodoRow(prisma, id);
  if (!deleted) {
    return { ok: false, reason: 'not_found' };
  }
  return { ok: true };
}

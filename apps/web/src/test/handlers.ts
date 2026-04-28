import { http, HttpResponse } from 'msw';

import type { Todo } from '../features/todos/types';

/**
 * Matches tests that `vi.stubEnv('VITE_API_URL', 'http://localhost:3000')` — see `api/http.ts` `joinUrl`.
 */
export const MSW_API_BASE = 'http://localhost:3000';

const todos: Todo[] = [];

/** Clears in-memory todos between tests (with `server.resetHandlers()`). */
export function resetMswTodoStore(): void {
  todos.length = 0;
}

/**
 * Default MSW handlers mirroring API envelopes: success `{ data }`, errors `{ error }`.
 * In-memory list starts empty; POST appends; PATCH updates by id; DELETE removes (200 + `{ data: null }`).
 */
export const handlers = [
  http.get(`${MSW_API_BASE}/api/health`, () =>
    HttpResponse.json({ data: { status: 'ok' as const } }),
  ),

  http.get(`${MSW_API_BASE}/api/todos`, () =>
    HttpResponse.json({ data: [...todos] }),
  ),

  http.post(`${MSW_API_BASE}/api/todos`, async ({ request }) => {
    const body = (await request.json()) as { description?: string };
    if (typeof body.description !== 'string' || body.description.length === 0) {
      return HttpResponse.json(
        { error: { code: 'BAD_REQUEST', message: 'Invalid input' } },
        { status: 400 },
      );
    }
    const todo: Todo = {
      id: crypto.randomUUID(),
      description: body.description,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    todos.push(todo);
    return HttpResponse.json({ data: todo }, { status: 201 });
  }),

  http.patch(`${MSW_API_BASE}/api/todos/:id`, async ({ params, request }) => {
    const id = String(params.id);
    const idx = todos.findIndex((t) => t.id === id);
    if (idx === -1) {
      return HttpResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Todo not found' } },
        { status: 404 },
      );
    }
    const body = (await request.json()) as {
      description?: string;
      completed?: boolean;
    };
    const current = todos[idx];
    const next: Todo = {
      ...current,
      ...(typeof body.description === 'string'
        ? { description: body.description }
        : {}),
      ...(typeof body.completed === 'boolean'
        ? { completed: body.completed }
        : {}),
    };
    todos[idx] = next;
    return HttpResponse.json({ data: next });
  }),

  http.delete(`${MSW_API_BASE}/api/todos/:id`, ({ params }) => {
    const id = String(params.id);
    const idx = todos.findIndex((t) => t.id === id);
    if (idx === -1) {
      return HttpResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Todo not found' } },
        { status: 404 },
      );
    }
    todos.splice(idx, 1);
    return HttpResponse.json({ data: null });
  }),
];

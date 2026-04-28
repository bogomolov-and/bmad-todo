import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TodoListScreen } from './todo-list-screen';
import type { Todo } from './types';

function renderWithQuery(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

function urlString(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (input instanceof Request) return input.url;
  return input.href;
}

function methodOf(
  input: RequestInfo | URL,
  init?: RequestInit,
): string {
  if (init?.method) return init.method;
  if (input instanceof Request) return input.method;
  return 'GET';
}

describe('Todo delete', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('DELETE removes row after list refetch', async () => {
    const idA = '550e8400-e29b-41d4-a716-446655440020';
    const idB = '550e8400-e29b-41d4-a716-446655440021';
    const a: Todo = {
      id: idA,
      description: 'First task',
      completed: false,
      createdAt: '2026-04-28T12:00:00.000Z',
    };
    const b: Todo = {
      id: idB,
      description: 'Second task',
      completed: false,
      createdAt: '2026-04-28T12:00:00.000Z',
    };
    let list: Todo[] = [{ ...a }, { ...b }];

    globalThis.fetch = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = urlString(input);
        const method = methodOf(input, init);
        if (url.includes('/api/todos')) {
          if (method === 'DELETE' && url.includes(idA)) {
            list = list.filter((t) => t.id !== idA);
            return new Response(JSON.stringify({ data: null }), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            });
          }
          return new Response(JSON.stringify({ data: list }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(JSON.stringify({ data: { status: 'ok' } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      },
    ) as unknown as typeof fetch;

    renderWithQuery(<TodoListScreen />);

    expect(await screen.findByText('First task')).toBeTruthy();
    expect(screen.getByText('Second task')).toBeTruthy();

    const deleteFirst = screen.getByRole('button', {
      name: /delete "first task"/i,
    });
    fireEvent.click(deleteFirst);

    await waitFor(() => {
      expect(screen.queryByText('First task')).toBeNull();
    });
    expect(screen.getByText('Second task')).toBeTruthy();

    const deleteCalls = vi.mocked(globalThis.fetch).mock.calls.filter(
      (args) => methodOf(args[0] as RequestInfo, args[1] as RequestInit) === 'DELETE',
    );
    expect(deleteCalls.length).toBeGreaterThanOrEqual(1);
    const lastDelete = deleteCalls[deleteCalls.length - 1]?.[0];
    expect(urlString(lastDelete as RequestInfo | URL)).toContain(idA);
  });

  it('shows row error when DELETE returns 404', async () => {
    const todoId = '550e8400-e29b-41d4-a716-446655440022';
    const item: Todo = {
      id: todoId,
      description: 'Stale',
      completed: false,
      createdAt: '2026-04-28T12:00:00.000Z',
    };
    const list: Todo[] = [item];

    globalThis.fetch = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = urlString(input);
        const method = methodOf(input, init);
        if (url.includes('/api/todos')) {
          if (method === 'DELETE') {
            return new Response(
              JSON.stringify({
                error: { code: 'NOT_FOUND', message: 'Todo not found' },
              }),
              { status: 404, headers: { 'Content-Type': 'application/json' } },
            );
          }
          return new Response(JSON.stringify({ data: list }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(JSON.stringify({ data: { status: 'ok' } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      },
    ) as unknown as typeof fetch;

    renderWithQuery(<TodoListScreen />);

    const btn = await screen.findByRole('button', {
      name: /delete "stale"/i,
    });
    fireEvent.click(btn);

    expect(await screen.findByText(/todo not found/i)).toBeTruthy();
  });
});

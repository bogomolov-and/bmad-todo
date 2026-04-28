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

describe('Todo completion toggle', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('PATCH toggles completed and refetched list updates checkbox', async () => {
    const todoId = '550e8400-e29b-41d4-a716-446655440010';
    const base: Todo = {
      id: todoId,
      description: 'Write docs',
      completed: false,
      createdAt: '2026-04-28T12:00:00.000Z',
    };
    let list: Todo[] = [{ ...base }];

    globalThis.fetch = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = urlString(input);
        const method = methodOf(input, init);
        if (url.includes('/api/todos')) {
          if (method === 'PATCH' && url.includes(todoId)) {
            const body = JSON.parse(String(init?.body ?? '{}')) as {
              completed?: boolean;
            };
            expect(body).toEqual({ completed: true });
            const updated = { ...base, completed: true };
            list = [updated];
            return new Response(JSON.stringify({ data: updated }), {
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

    const checkbox = await screen.findByRole('checkbox', {
      name: /mark "write docs" as done/i,
    });
    expect((checkbox as HTMLInputElement).checked).toBe(false);

    fireEvent.click(checkbox);

    await waitFor(() => {
      expect((checkbox as HTMLInputElement).checked).toBe(true);
    });

    const patchCalls = vi.mocked(globalThis.fetch).mock.calls.filter(
      (args) => methodOf(args[0] as RequestInfo, args[1] as RequestInit) === 'PATCH',
    );
    expect(patchCalls.length).toBeGreaterThanOrEqual(1);
    const patchInit = patchCalls[patchCalls.length - 1]?.[1] as RequestInit;
    expect(JSON.parse(String(patchInit.body))).toEqual({ completed: true });
  });

  it('shows row error when PATCH returns 404', async () => {
    const todoId = '550e8400-e29b-41d4-a716-446655440011';
    const item: Todo = {
      id: todoId,
      description: 'Gone',
      completed: false,
      createdAt: '2026-04-28T12:00:00.000Z',
    };
    const list: Todo[] = [item];

    globalThis.fetch = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = urlString(input);
        const method = methodOf(input, init);
        if (url.includes('/api/todos')) {
          if (method === 'PATCH') {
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

    const checkbox = await screen.findByRole('checkbox', {
      name: /mark "gone" as done/i,
    });
    fireEvent.click(checkbox);

    expect(await screen.findByText(/todo not found/i)).toBeTruthy();
  });

  it('PATCH succeeds after a failed PATCH when user retries', async () => {
    const todoId = '550e8400-e29b-41d4-a716-446655440012';
    const base = {
      id: todoId,
      description: 'Retry me',
      completed: false,
      createdAt: '2026-04-28T12:00:00.000Z',
    };
    let list: Todo[] = [{ ...base }];
    let patchCount = 0;

    globalThis.fetch = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = urlString(input);
        const method = methodOf(input, init);
        if (url.includes('/api/todos')) {
          if (method === 'PATCH' && url.includes(todoId)) {
            patchCount += 1;
            if (patchCount === 1) {
              return new Response(
                JSON.stringify({
                  error: { code: 'NOT_FOUND', message: 'Todo not found' },
                }),
                { status: 404, headers: { 'Content-Type': 'application/json' } },
              );
            }
            const updated = { ...base, completed: true };
            list = [updated];
            return new Response(JSON.stringify({ data: updated }), {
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

    const checkbox = await screen.findByRole('checkbox', {
      name: /mark "retry me" as done/i,
    });
    fireEvent.click(checkbox);
    expect(await screen.findByText(/todo not found/i)).toBeTruthy();

    fireEvent.click(checkbox);

    await waitFor(() => {
      expect((checkbox as HTMLInputElement).checked).toBe(true);
    });
  });
});

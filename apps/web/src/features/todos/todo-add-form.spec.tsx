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

describe('Add todo (TodoListScreen + POST)', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('after successful POST, refetched list shows the new todo', async () => {
    let list: Todo[] = [];

    globalThis.fetch = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = urlString(input);
        const method = methodOf(input, init);
        if (url.includes('/api/todos')) {
          if (method === 'POST') {
            const body = JSON.parse(String(init?.body ?? '{}')) as {
              description?: string;
            };
            const t: Todo = {
              id: '550e8400-e29b-41d4-a716-446655440099',
              description: body.description ?? '',
              completed: false,
              createdAt: '2026-04-28T12:00:00.000Z',
            };
            list = [t];
            return new Response(JSON.stringify({ data: t }), {
              status: 201,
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

    await screen.findByLabelText(/new todo/i);

    fireEvent.change(screen.getByLabelText(/new todo/i), {
      target: { value: 'Write tests' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^add$/i }));

    await waitFor(() => {
      expect(screen.getByText('Write tests')).toBeTruthy();
    });
    expect(screen.getByRole('list', { name: /todo list/i })).toBeTruthy();
  });

  it('shows API validation message when POST returns 400', async () => {
    globalThis.fetch = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = urlString(input);
        const method = methodOf(input, init);
        if (url.includes('/api/todos')) {
          if (method === 'POST') {
            return new Response(
              JSON.stringify({
                error: {
                  code: 'BAD_REQUEST',
                  message: 'Description is required',
                },
              }),
              { status: 400, headers: { 'Content-Type': 'application/json' } },
            );
          }
          return new Response(JSON.stringify({ data: [] }), {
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

    await screen.findByLabelText(/new todo/i);
    fireEvent.change(screen.getByLabelText(/new todo/i), {
      target: { value: 'x' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^add$/i }));

    await waitFor(() => {
      expect(screen.getByText('Description is required')).toBeTruthy();
    });
  });

  it('Try again clears create error so a later submit can succeed', async () => {
    let postCount = 0;
    let list: Todo[] = [];

    globalThis.fetch = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = urlString(input);
        const method = methodOf(input, init);
        if (url.includes('/api/todos')) {
          if (method === 'POST') {
            postCount += 1;
            if (postCount === 1) {
              return new Response(
                JSON.stringify({
                  error: { code: 'INTERNAL', message: 'Server error' },
                }),
                { status: 500, headers: { 'Content-Type': 'application/json' } },
              );
            }
            const body = JSON.parse(String(init?.body ?? '{}')) as {
              description?: string;
            };
            const t: Todo = {
              id: '550e8400-e29b-41d4-a716-4466554400cc',
              description: body.description ?? '',
              completed: false,
              createdAt: '2026-04-28T12:00:00.000Z',
            };
            list = [t];
            return new Response(JSON.stringify({ data: t }), {
              status: 201,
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

    await screen.findByLabelText(/new todo/i);
    fireEvent.change(screen.getByLabelText(/new todo/i), {
      target: { value: 'Good task' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^add$/i }));

    expect(await screen.findByText(/server error/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /^try again$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^add$/i }));

    await waitFor(() => {
      expect(screen.getByText('Good task')).toBeTruthy();
    });
  });
});

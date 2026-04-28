import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { beforeEach, vi } from 'vitest';

import App from './app';

function renderWithProviders(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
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

describe('App', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
    const todos: { id: string; description: string; completed: boolean; createdAt: string }[] =
      [];
    globalThis.fetch = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = urlString(input);
        const method =
          init?.method ??
          (input instanceof Request ? input.method : 'GET');
        if (url.includes('/api/todos')) {
          if (method === 'POST') {
            const body = JSON.parse(String(init?.body ?? '{}')) as {
              description?: string;
            };
            const t = {
              id: '550e8400-e29b-41d4-a716-4466554400aa',
              description: body.description ?? '',
              completed: false,
              createdAt: '2026-04-28T12:00:00.000Z',
            };
            todos.length = 0;
            todos.push(t);
            return new Response(JSON.stringify({ data: t }), {
              status: 201,
              headers: { 'Content-Type': 'application/json' },
            });
          }
          if (method === 'PATCH') {
            const idMatch = /\/api\/todos\/([^/?#]+)/.exec(url);
            const id = idMatch?.[1];
            const body = JSON.parse(String(init?.body ?? '{}')) as {
              completed?: boolean;
            };
            const idx = todos.findIndex((t) => t.id === id);
            if (idx < 0 || typeof body.completed !== 'boolean') {
              return new Response(
                JSON.stringify({
                  error: { code: 'NOT_FOUND', message: 'Todo not found' },
                }),
                { status: 404, headers: { 'Content-Type': 'application/json' } },
              );
            }
            const updated = { ...todos[idx], completed: body.completed };
            todos[idx] = updated;
            return new Response(JSON.stringify({ data: updated }), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            });
          }
          if (method === 'DELETE') {
            const idMatch = /\/api\/todos\/([^/?#]+)/.exec(url);
            const id = idMatch?.[1];
            const idx = todos.findIndex((t) => t.id === id);
            if (idx < 0) {
              return new Response(
                JSON.stringify({
                  error: { code: 'NOT_FOUND', message: 'Todo not found' },
                }),
                { status: 404, headers: { 'Content-Type': 'application/json' } },
              );
            }
            todos.splice(idx, 1);
            return new Response(JSON.stringify({ data: null }), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            });
          }
          return new Response(JSON.stringify({ data: [...todos] }), {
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
  });

  it('should render successfully', () => {
    const { baseElement } = renderWithProviders(<App />);
    expect(baseElement).toBeTruthy();
  });

  it('should show app title', () => {
    const { getByRole } = renderWithProviders(<App />);
    expect(getByRole('heading', { name: /nf-todo/i })).toBeTruthy();
  });
});

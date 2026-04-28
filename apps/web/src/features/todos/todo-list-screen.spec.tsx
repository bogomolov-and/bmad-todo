import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TodoListScreen } from './todo-list-screen';

function renderWithQuery(ui: ReactElement) {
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

describe('TodoListScreen', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('shows loading before todos resolve', async () => {
    let releaseTodos!: (r: Response) => void;
    const todosGate = new Promise<Response>((resolve) => {
      releaseTodos = resolve;
    });

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = urlString(input);
      if (url.includes('/api/todos')) {
        return todosGate;
      }
      return new Response(JSON.stringify({ data: { status: 'ok' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as unknown as typeof fetch;

    renderWithQuery(<TodoListScreen />);

    expect(
      await screen.findByRole('progressbar', { name: /loading todos/i }),
    ).toBeTruthy();

    releaseTodos!(
      new Response(JSON.stringify({ data: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await waitFor(() => {
      expect(screen.getByText(/no todos yet/i)).toBeTruthy();
    });
  });

  it('shows empty state when API returns an empty list', async () => {
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = urlString(input);
      if (url.includes('/api/todos')) {
        return new Response(JSON.stringify({ data: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ data: { status: 'ok' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as unknown as typeof fetch;

    renderWithQuery(<TodoListScreen />);

    expect(await screen.findByText(/no todos yet/i)).toBeTruthy();
    expect(
      screen.getByText(/add a task using the field above/i),
    ).toBeTruthy();
  });

  it('renders list items when API returns todos', async () => {
    const todo = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      description: 'Buy milk',
      completed: false,
      createdAt: '2026-04-28T12:00:00.000Z',
    };

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = urlString(input);
      if (url.includes('/api/todos')) {
        return new Response(JSON.stringify({ data: [todo] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ data: { status: 'ok' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as unknown as typeof fetch;

    const { container } = renderWithQuery(<TodoListScreen />);

    const list = await screen.findByRole('list', { name: /todo list/i });
    expect(list).toBeTruthy();
    expect(screen.getByText('Buy milk')).toBeTruthy();
    expect(screen.getByText('Active')).toBeTruthy();
    expect(
      container.querySelector('time[dateTime="2026-04-28T12:00:00.000Z"]'),
    ).toBeTruthy();
    expect(within(list).getByText(/Created/i)).toBeTruthy();
  });

  it('Retry refetches todos after list GET fails', async () => {
    const todo = {
      id: '550e8400-e29b-41d4-a716-4466554400bb',
      description: 'Recovered',
      completed: false,
      createdAt: '2026-04-28T12:00:00.000Z',
    };
    let getCount = 0;

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = urlString(input);
      if (url.includes('/api/todos')) {
        getCount += 1;
        if (getCount === 1) {
          return new Response(
            JSON.stringify({
              error: { code: 'BAD_GATEWAY', message: 'Bad gateway' },
            }),
            { status: 502, headers: { 'Content-Type': 'application/json' } },
          );
        }
        return new Response(JSON.stringify({ data: [todo] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ data: { status: 'ok' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as unknown as typeof fetch;

    renderWithQuery(<TodoListScreen />);

    expect(await screen.findByText(/bad gateway/i)).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: /retry loading todos/i }),
    );

    await waitFor(() => {
      expect(screen.getByText('Recovered')).toBeTruthy();
    });
    expect(screen.getByRole('list', { name: /todo list/i })).toBeTruthy();
  });
});

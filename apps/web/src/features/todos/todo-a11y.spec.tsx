import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { axe } from 'vitest-axe';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TodoListScreen } from './todo-list-screen';
import type { Todo } from './types';

function renderWithQuery(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

function urlString(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (input instanceof Request) return input.url;
  return input.href;
}

describe('Todo shell a11y (axe)', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('has no detectable axe violations on loaded list + form', async () => {
    const todo: Todo = {
      id: '550e8400-e29b-41d4-a716-446655440030',
      description: 'Accessibility regression target',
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

    await waitFor(() => {
      expect(
        document.querySelector('[aria-label="Todo list"]'),
      ).toBeTruthy();
    });

    /**
     * jsdom does not resolve CSS contrast like a browser; `color-contrast` is
     * disabled per axe guidance for non-layout unit contexts (WCAG 1.4.3 is
     * still covered by design tokens + manual smoke in README).
     */
    expect(
      await axe(container, {
        rules: { 'color-contrast': { enabled: false } },
      }),
    ).toHaveNoViolations();
  });
});

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCreateTodo } from './use-create-todo';
import { useTodosList } from './use-todos-list';

function createTestWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  }
  return Wrapper;
}

describe('useCreateTodo (MSW)', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('invalidates list query so todos refetch after create', async () => {
    const { result } = renderHook(
      () => {
        const list = useTodosList();
        const create = useCreateTodo();
        return { list, create };
      },
      { wrapper: createTestWrapper() },
    );

    await waitFor(() => expect(result.current.list.isSuccess).toBe(true));
    expect(result.current.list.data).toEqual([]);

    await result.current.create.mutateAsync('Buy milk');

    await waitFor(() =>
      expect(
        result.current.list.data?.some((t) => t.description === 'Buy milk'),
      ).toBe(true),
    );
  });
});

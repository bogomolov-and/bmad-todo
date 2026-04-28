import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiPostJson } from '../../api/http';
import { todoQueryKeys } from './todo-query-keys';
import type { Todo } from './types';

/**
 * Creates a todo via `POST /api/todos` and invalidates the list query on success.
 */
export function useCreateTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (description: string) => {
      const res = await apiPostJson<Todo>('/api/todos', { description });
      return res.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: todoQueryKeys.list() });
    },
    retry: false,
  });
}

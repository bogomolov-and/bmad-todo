import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiDeleteJson } from '../../api/http';
import { todoQueryKeys } from './todo-query-keys';

export type DeleteTodoVars = { id: string };

/**
 * DELETE a todo by id; invalidates list on success (no optimistic update).
 */
export function useDeleteTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id }: DeleteTodoVars) => {
      await apiDeleteJson(`/api/todos/${id}`);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: todoQueryKeys.list() });
    },
    retry: false,
  });
}

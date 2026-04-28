import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiPatchJson } from '../../api/http';
import { todoQueryKeys } from './todo-query-keys';
import type { Todo } from './types';

export type UpdateTodoCompletionVars = { id: string; completed: boolean };

/**
 * PATCH `completed` for a todo; invalidates list on success (no optimistic update).
 */
export function useUpdateTodoCompletion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, completed }: UpdateTodoCompletionVars) => {
      const res = await apiPatchJson<Todo>(`/api/todos/${id}`, { completed });
      return res.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: todoQueryKeys.list() });
    },
    retry: false,
  });
}

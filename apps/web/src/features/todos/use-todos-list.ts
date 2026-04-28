import { useQuery } from '@tanstack/react-query';
import { apiGetJson } from '../../api/http';
import { todoQueryKeys } from './todo-query-keys';
import type { Todo } from './types';

/**
 * Server state for `GET /api/todos`. Returns `Todo[]` in `data` on success.
 * `staleTime` 30s matches health smoke query; `retry` comes from root `QueryClient`.
 */
export function useTodosList() {
  return useQuery({
    queryKey: todoQueryKeys.list(),
    queryFn: async () => {
      const res = await apiGetJson<Todo[]>('/api/todos');
      return res.data;
    },
    staleTime: 30_000,
  });
}

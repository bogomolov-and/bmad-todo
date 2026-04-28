import { useQuery } from '@tanstack/react-query';
import { apiGetJson } from './http';

export type ApiHealthData = { status: 'ok' | string };

/**
 * Smoke query for `GET /api/health` (Story 1.3). Epic 2+ will add todo queries here or under `features/todos`.
 */
export function useApiHealth() {
  return useQuery({
    queryKey: ['api', 'health'],
    queryFn: () => apiGetJson<ApiHealthData>('/api/health'),
    staleTime: 30_000,
  });
}

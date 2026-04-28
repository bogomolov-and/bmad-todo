/** Centralized TanStack Query keys for todos (architecture: single namespace). */
export const todoQueryKeys = {
  all: ['todos'] as const,
  list: () => [...todoQueryKeys.all, 'list'] as const,
};

/**
 * Mirrors `apps/api` `todoResponseSchema` JSON shape (camelCase, ISO `createdAt`).
 * Do not import API internals from `web` — duplicate type here.
 */
export type Todo = {
  id: string;
  description: string;
  completed: boolean;
  createdAt: string;
};

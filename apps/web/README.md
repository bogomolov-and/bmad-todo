# `apps/web` — React SPA (Vite, MUI, TanStack Query)

Normative API and envelopes: [`apps/api/README.md`](../apps/api/README.md). Root setup, Nx, and CI: [README.md](../README.md).

## Todo metadata (`createdAt`)

- Every todo from **`GET /api/todos`** (and create/patch responses) includes **`createdAt`** as an ISO 8601 string.
- **`TodoListScreen`** renders rows in API order (**`createdAt` ascending**, then **`id`** — same as the API).
- **`TodoListItem`** shows **Created** plus a **locale-aware** date/time using `<time dateTime="{createdAt}">` for semantics and accessibility.
- Formatting helper: `src/features/todos/format-todo-created-at.ts`.

# Story 3.1: Build Todo List View with Empty and Loading States

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **user**,
I want **a clear initial screen**,
so that **I understand app state immediately**.

## Acceptance Criteria

1. **Fetch on load:** On initial app load, the SPA requests **`GET /api/todos`** and uses the success payload to drive the UI (contract: **`{ "data": Todo[] }`** with each todo **`id`**, **`description`**, **`completed`**, **`createdAt`** as ISO string — [Source: `apps/api/src/schemas/todo.schemas.ts` — `todoResponseSchema` / `todoListResponseSchema`], [Source: `_bmad-output/planning-artifacts/architecture.md` — Pattern Examples]).
2. **Rendered list:** When **`data.length > 0`**, todos are shown in a readable list (description visible; completion state may be read-only text/badge for this story — **Story 3.3** owns toggle UX).
3. **Empty state:** When the fetch succeeds and **`data.length === 0`**, show an explicit empty state (copy + layout), not a blank screen.
4. **Loading state:** While the list query has no successful data yet (**TanStack Query `isPending`** for the initial fetch — [Source: `architecture.md` — Loading State Patterns]), show a clear loading indicator (MUI **`CircularProgress`**, skeleton, or equivalent — pick one pattern and reuse elsewhere in Epic 3).
5. **Responsive layout:** Layout reads correctly at **narrow** (~375px) and **wide** desktop widths (MUI **`Stack`** / **`Container`** / breakpoints — no horizontal overflow for normal-length descriptions within **500** char max).
6. **Tests:** **`nx test web`** green. Add RTL tests that mock **`fetch`** (same style as [Source: `apps/web/src/app/app.spec.tsx`]) proving: loading UI appears before resolve; empty state when **`{ data: [] }`**; list rows when **`{ data: […] }`**. Stub **`VITE_API_URL`** in tests.
7. **No regressions:** **`nx test api`** remains green. Do not change API contracts in this story unless a discovered bug blocks the UI (unlikely).

## Tasks / Subtasks

- [x] **AC1 — Query module** (AC: 1, 4, 6)
  - [x] Add **`apps/web/src/features/todos/todo-query-keys.ts`** (or equivalent) exporting stable **`queryKey`** factory for the list — [Source: `architecture.md` — Frontend server state → centralize query keys].
  - [x] Add **`useTodosList`** (name flexible) under **`apps/web/src/features/todos/`** using **`useQuery`** + **`apiGetJson`** from [Source: `apps/web/src/api/http.ts`]; **`queryFn`**: **`apiGetJson<Todo[]>('/api/todos')`** then use **`.data`** from **`ApiSuccess`** (shape **`{ data: T }`** — the API list returns **`{ data: Todo[] }`**, so the generic **`T`** for this call is **`Todo[]`**).
  - [x] Use **`staleTime`** appropriate for a list (e.g. tens of seconds) or document why **`0`**; keep **`retry: false`** aligned with [Source: `apps/web/src/main.tsx`] unless you have a strong reason and document it.
- [x] **AC2 — Types** (AC: 1)
  - [x] Define a **`Todo`** (or **`TodoListItem`**) TypeScript type in **`features/todos`** matching the API **`todoResponseSchema`** fields — **do not** import **`apps/api`** into **`apps/web`** ([Source: `architecture.md` — Forbidden cross-imports]). Duplicating the shape is acceptable; a future **`libs/shared-types`** is optional out of scope unless already present.
- [x] **AC3 — UI** (AC: 2, 3, 4, 5)
  - [x] Implement list + empty + loading UI in **`apps/web/src/features/todos/`** (presentational split encouraged: e.g. **`TodoListScreen.tsx`** + small subcomponents).
  - [x] Wire **`App`** (or a thin **`App` → `TodoListScreen`**) in [Source: `apps/web/src/app/app.tsx`] so the todo list is the primary content; keep or relocate the health line as you prefer (footer/caption is fine) — **do not remove** health check without replacement if tests rely on it; update **`app.spec.tsx`** expectations if headings/copy change.
- [x] **AC4 — Accessibility baseline prep** (AC: 2, 5)
  - [x] Use semantic structure sensible for a list (**`ul`/`li`** or **`role="list"`** / **`role="listitem"`** if using **`div`s**) — full **WCAG** hardening is **Story 3.5**; avoid obvious landmines (no **`div`**-only fake buttons for actions this story does not add).
- [x] **AC5 — Verification** (AC: 6, 7)
  - [x] Run **`nx test web`** and **`nx test api`**.

## Dev Notes

### Epic and dependencies

- **Epic 3** — Core Todo UX; this is the **first** Epic 3 story ([Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Story 3.1]).
- **Depends on Story 2.1:** **`GET /api/todos`** is implemented and stable — [Source: `apps/api/src/app/routes/api/todos.ts`].
- **Out of scope:** Add todo (**3.2**), completion toggle (**3.3**), delete (**3.4**), **eslint-plugin-jsx-a11y** / axe baselines (**3.5**). **Story 4.1** deepens global error/retry UX — for **3.1**, a minimal **`isError`** affordance (e.g. short MUI **`Alert`**) is acceptable so the screen does not silently fail; polish and full flows are later.

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| TanStack Query v5 only for server state | `architecture.md` — Frontend server state |
| `src/api/` for **`apiGetJson`** + hooks stay thin | `architecture.md` — `apps/web` structure |
| `src/features/todos/` for todo feature | `architecture.md` — Structure Patterns |
| Success **`{ data }`**, errors throw **`ApiError`** | `apps/web/src/api/http.ts`, `api-error.ts` |
| Loading = **`isPending`** for first-load skeletons | `architecture.md` — Loading State Patterns |
| MUI for UI; presentation vs data separation | `architecture.md` — ADR / Structure |

**Path reality:** The architecture diagram once referenced **`httpClient.ts`** — the implemented module is **`apps/web/src/api/http.ts`**. Follow the **repo**.

### Previous work (Epic 2, continuity)

- **Story 2.5** documented persistence: list durability is **server-side**; refresh re-fetches — [Source: `_bmad-output/implementation-artifacts/2-5-ensure-persistence-durability-across-sessions.md`].
- **`useApiHealth`** pattern — [Source: `apps/web/src/api/use-api-health.ts`]: **`useQuery`** + **`apiGetJson`**, **`queryKey`** namespace **`['api','health']`**. Mirror that style for todos (**`['todos','list']`** or similar).

### Suggested file touch list

**New (typical)**

- `apps/web/src/features/todos/todo-query-keys.ts`
- `apps/web/src/features/todos/use-todos-list.ts` (or `useTodosList.ts` — match repo naming: kebab vs camel for files; existing uses **`use-api-health.ts`**)
- `apps/web/src/features/todos/todo-list-screen.tsx` (+ optional `todo-list-item.tsx`)
- `apps/web/src/features/todos/types.ts` or colocated types
- `apps/web/src/features/todos/*.spec.tsx` — list/empty/loading tests

**Update**

- `apps/web/src/app/app.tsx` — compose todo list + existing chrome
- `apps/web/src/app/app.spec.tsx` — mocks / assertions if UI structure changes

### Testing requirements

- **RTL + Vitest:** Mock **`globalThis.fetch`** to return controlled **`Response`** bodies; avoid hitting a real API in unit tests ([Source: `apps/web/src/app/app.spec.tsx`]).
- Stub **`import.meta.env.VITE_API_URL`** via **`vi.stubEnv`** in **`beforeEach`**.
- Coverage: architecture targets **≥ 70% meaningful** coverage for **`web`** when changing code — run **`nx test web --coverage`** before merge if practical.

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Epic 3, Story 3.1]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — Structure Patterns, Communication Patterns, Pattern Examples]
- [Source: `apps/api/src/schemas/todo.schemas.ts` — response shapes]
- [Source: `apps/api/src/app/routes/api/todos.ts` — `GET /todos`]
- [Source: `_bmad-output/implementation-artifacts/1-3-basic-app-health-and-error-conventions.md` — Query + HTTP conventions]

## Dev Agent Record

### Agent Model Used

Composer (Cursor agent)

### Debug Log References

### Completion Notes List

- Implemented **`useTodosList`** with **`todoQueryKeys.list()`**, **`staleTime: 30_000`**, **`queryFn`** returning **`apiGetJson<Todo[]>('/api/todos').data`**.
- **`TodoListScreen`**: **`isPending`** → **`CircularProgress`** + **`aria-live`/`role="status"`** wrapper; **`isError`** → MUI **`Alert`**; empty copy block; **`List`/`ListItem`** as **`ul`/`li`** with completion **`Chip`** (read-only).
- **`App`**: **`Container maxWidth="sm"`**, divider between health header and list; **`app.spec.tsx`** fetch branches **`/api/todos`** vs **`/api/health`**.
- Tests: **`todo-list-screen.spec.tsx`** (deferred todos response, empty list, one-item list); **`nx run web:test`** and **`nx run api:test`** green.

### File List

- `apps/web/src/features/todos/types.ts`
- `apps/web/src/features/todos/todo-query-keys.ts`
- `apps/web/src/features/todos/use-todos-list.ts`
- `apps/web/src/features/todos/todo-list-screen.tsx`
- `apps/web/src/features/todos/todo-list-screen.spec.tsx`
- `apps/web/src/app/app.tsx`
- `apps/web/src/app/app.spec.tsx`

### Review Findings

Code review (`CR`, 2026-04-28).

**Outcome:** Approve — meets Story **3.1** acceptance criteria; TanStack Query + envelope usage match architecture.

**Dismissed:** **`urlString`** duplicated in **`app.spec.tsx`** and **`todo-list-screen.spec.tsx`** — low cost; extract only if a third copy appears.

**Dismissed:** No RTL test for **`isError`** / **`Alert`** — AC6 required loading, empty, and list; minimal error UI is acceptable per story Dev Notes.

**Note:** AC5 (narrow/wide) is not covered by automated viewport tests — reasonable manual smoke before release until **4.2** / E2E coverage grows.

## Project context reference

- No **`project-context.md`** in repo; **`architecture.md`** + epics + prior story files are normative.

## Story completion status

**done** — Code review passed (**2026-04-28**).

## Change Log

- **2026-04-28:** Dev-story — todo list query + empty/loading/error UI + RTL tests (**Story 3.1**).
- **2026-04-28 (CR):** Adversarial review — approve; sprint **`3-1` → done**.

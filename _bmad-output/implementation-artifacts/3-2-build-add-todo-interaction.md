# Story 3.2: Build Add Todo Interaction

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **user**,
I want **to add todos from the UI**,
so that **I can manage tasks without friction**.

## Acceptance Criteria

1. **Submit from UI:** User can enter a description and submit a new todo via a clear control (e.g. MUI **`TextField`** + **`Button`** or icon **`Button`** with accessible name — [Source: `_bmad-output/planning-artifacts/architecture.md` — Accessibility intent]).
2. **API contract:** Client calls **`POST /api/todos`** with JSON **`{ "description": string }`** (camelCase). Success is **HTTP 201** with **`{ "data": Todo }`** matching **`todoResponseSchema`** — [Source: `apps/api/README.md` — REST contract, Create], [Source: `apps/api/src/schemas/todo.schemas.ts` — `todoCreateBodySchema` / `todoResponseSchema`].
3. **Immediate list update:** After successful create, the visible list includes the new todo **without a full page reload** — use TanStack Query **`useMutation`** and **`invalidateQueries`** (or optimistic update) for **`todoQueryKeys.list()`** — [Source: `_bmad-output/planning-artifacts/architecture.md` — Frontend server state → mutations invalidate lists].
4. **Invalid input feedback:** For **client-recognizable** issues (empty/whitespace-only, over max length **500** per [Source: `apps/api/src/schemas/todo.schemas.ts` — `TODO_DESCRIPTION_MAX_LENGTH`]) show **inline or contextual** feedback before calling the API when practical. For **API 400** validation responses, surface **`ApiError.message`** (and optionally **`code`**) in the same area or a small **`Alert`** — user-safe text only; no raw stacks — [Source: `apps/web/src/api/api-error.ts`], Story **1.3** patterns.
5. **Loading / double-submit:** While the create request is in flight, prevent accidental double submits (e.g. disable submit control or ignore duplicate clicks) — align with Epic **3** quality expectations.
6. **Tests:** **`nx test web`** green. RTL tests with mocked **`fetch`** (branch on URL like [Source: `apps/web/src/features/todos/todo-list-screen.spec.tsx`]) covering at least: successful **POST** → list refresh shows new item (assert **`invalidateQueries`** effect via refetched **GET** mock or by asserting UI after mutation settles); validation / **400** path shows user-visible message. Stub **`VITE_API_URL`**.
7. **No regressions:** **`nx test api`** remains green. Prefer **no API route changes** unless you find a contract bug.

## Tasks / Subtasks

- [x] **AC1 — HTTP POST helper** (AC: 2, 6)
  - [x] Add **`apiPostJson<T>(path, body)`** (name flexible) in [Source: `apps/web/src/api/http.ts`] mirroring **`apiGetJson`**: **`joinUrl`**, **`Content-Type: application/json`**, **`JSON.stringify(body)`**, parse JSON, **`res.ok`** else **`parseApiErrorBody`**, require success envelope **`{ data }`** for **2xx** including **201** — [Source: `apps/api/README.md` — success envelope].
- [x] **AC2 — Mutation hook** (AC: 2, 3, 5)
  - [x] Add **`useCreateTodo`** (or equivalent) under **`apps/web/src/features/todos/`** using **`useMutation`** from **`@tanstack/react-query`**, calling **`apiPostJson<Todo>('/api/todos', { description })`** (trimmed string).
  - [x] On **`onSuccess`**: **`queryClient.invalidateQueries({ queryKey: todoQueryKeys.list() })`** (import **`todoQueryKeys`** from [Source: `apps/web/src/features/todos/todo-query-keys.ts`]). Use **`useQueryClient`** from the app tree already wrapped in [Source: `apps/web/src/main.tsx`].
  - [x] Expose **`isPending`** (or **`isPending`** from mutation v5) for submit UX; **`retry: false`** for mutation unless documented.
- [x] **AC3 — Form UI** (AC: 1, 4, 5)
  - [x] Implement **`TodoAddForm`** (or extend **`TodoListScreen`** with a composable section) in **`features/todos/`**: controlled text state, submit handler, clear input on success (recommended for “without friction”).
  - [x] Wire the form above or beside the list in [Source: `apps/web/src/features/todos/todo-list-screen.tsx`] or **`App`** — keep **`TodoListScreen`** readable; avoid duplicating list query logic in unrelated files.
- [x] **AC4 — Constants / validation** (AC: 4)
  - [x] Reuse or define **`TODO_DESCRIPTION_MAX_LENGTH = 500`** in **`web`** (duplicate constant is OK; do **not** import **`apps/api`** — [Source: `architecture.md` — Forbidden cross-imports]). Trim input before submit; block empty string after trim client-side with **`helperText`** or inline error.
- [x] **AC5 — Accessibility prep** (AC: 1)
  - [x] Text field has an associated **visible label** (MUI **`label`** prop or **`aria-label`**). Submit control has clear accessible name.
- [x] **AC6 — Verification** (AC: 6, 7)
  - [x] Run **`nx test web`** and **`nx test api`**.

## Dev Notes

### Epic and dependencies

- **Epic 3** — Core Todo UX ([Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Story 3.2]).
- **Depends on Story 3.1:** List query + **`todoQueryKeys`** + **`TodoListScreen`** — [Source: `_bmad-output/implementation-artifacts/3-1-build-todo-list-view-with-empty-and-loading-states.md`].
- **Depends on Story 2.2:** **`POST /api/todos`** implemented — [Source: `apps/api/src/app/routes/api/todos.ts`], [Source: `_bmad-output/implementation-artifacts/2-2-implement-create-todo-endpoint.md`].
- **Out of scope:** Completion toggle (**3.3**), delete (**3.4**), full a11y / eslint-plugin-jsx-a11y (**3.5**), global error/retry product polish (**4.1**).

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| TanStack Query for server state + mutations | `architecture.md` — Frontend server state |
| Invalidate list after create | `architecture.md` — mutations invalidate lists |
| `src/api/` for transport | `architecture.md` — `apps/web` structure |
| `src/features/todos/` for feature | `architecture.md` — Structure Patterns |
| Success **`{ data }`**, errors → **`ApiError`** | `http.ts`, `api-error.ts` |

**Path reality:** Use **`apps/web/src/api/http.ts`** (not **`httpClient.ts`**).

### Previous story intelligence (3.1)

- **`useTodosList`**, **`todoQueryKeys.list()`**, **`types.ts`** **`Todo`** — extend, do not break list loading/empty/error behavior.
- **`todo-list-screen.spec.tsx`** — **`urlString`**, **`vi.stubEnv('VITE_API_URL', …)`**, **`fetch`** branching on **`/api/todos`** vs other paths — copy patterns for new tests.
- **`app.spec.tsx`** must keep mocking **both** **`GET /api/health`** and **`GET /api/todos`** if **`App`** still composes both; add **`POST`** branch when **`App`** triggers create in tests.

### Suggested file touch list

**New / updated (typical)**

- `apps/web/src/api/http.ts` — **UPDATE** (`apiPostJson`)
- `apps/web/src/api/http.spec.ts` — **UPDATE** (POST success **201**, **400** error envelope)
- `apps/web/src/features/todos/use-create-todo.ts` — **NEW** (or `useCreateTodo.ts`)
- `apps/web/src/features/todos/todo-add-form.tsx` — **NEW** (optional file name)
- `apps/web/src/features/todos/todo-list-screen.tsx` — **UPDATE** (compose form)
- `apps/web/src/features/todos/*.spec.tsx` — **UPDATE** or new spec for add flow
- `apps/web/src/app/app.spec.tsx` — **UPDATE** if integration behavior changes

### Testing requirements

- Mock **`fetch`** by URL: **`GET /api/todos`** returns evolving list after **POST**; **`POST /api/todos`** returns **201** + **`{ data: <new Todo> }`** per contract.
- Use **`@testing-library/react`** patterns already in **`apps/web`** (e.g. **`fireEvent`**) — **`@testing-library/user-event`** is not a root dependency today; add it only if the team agrees.

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Epic 3, Story 3.2]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — Communication Patterns]
- [Source: `apps/api/README.md` — Create row in REST table]
- [Source: `apps/api/src/schemas/todo.schemas.ts`]
- [Source: `_bmad-output/implementation-artifacts/3-1-build-todo-list-view-with-empty-and-loading-states.md`]

## Dev Agent Record

### Agent Model Used

Composer (Cursor agent)

### Debug Log References

### Completion Notes List

- **`apiPostJson`** + shared **`parseResponseJson`** / **`ensureSuccessEnvelope`** in **`http.ts`**; **`http.spec.ts`**: **201** + **400** cases.
- **`constants.ts`**: **`TODO_DESCRIPTION_MAX_LENGTH`**; **`use-create-todo`**: **`useMutation`**, **`invalidateQueries`** on **`todoQueryKeys.list()`**, **`retry: false`**.
- **`TodoAddForm`**: labeled **`TextField`**, **`slotProps.htmlInput.maxLength`**, **`helperText`** for client + **`ApiError`** server messages; submit disabled when empty / pending; clears input on success.
- **`TodoListScreen`**: form always visible; list/empty/error below; empty copy points to field above.
- **`todo-add-form.spec.tsx`**: POST → list refresh; **400** message; **`app.spec.tsx`** / **`todo-list-screen.spec.tsx`** updated for **POST** + copy.

### File List

- `apps/web/src/api/http.ts`
- `apps/web/src/api/http.spec.ts`
- `apps/web/src/features/todos/constants.ts`
- `apps/web/src/features/todos/use-create-todo.ts`
- `apps/web/src/features/todos/todo-add-form.tsx`
- `apps/web/src/features/todos/todo-add-form.spec.tsx`
- `apps/web/src/features/todos/todo-list-screen.tsx`
- `apps/web/src/features/todos/todo-list-screen.spec.tsx`
- `apps/web/src/app/app.spec.tsx`

### Review Findings

Code review (`CR`, 2026-04-28).

**Outcome:** Approve — Story **3.2** acceptance criteria satisfied; **`apiPostJson`**, mutation + **`invalidateQueries`**, form UX, and RTL coverage match architecture and **`apps/api`** contract.

**Dismissed:** **`urlString`** / **`methodOf`** helpers duplicated across spec files — acceptable until a shared test util exists (same pattern as Story **3.1**).

**Dismissed:** **`lengthError`** (trimmed **> 500**) is largely redundant with **`slotProps.htmlInput.maxLength`** — defensive if constraints change; not worth churn.

## Project context reference

- No **`project-context.md`** in repo; **`architecture.md`** + epics + prior story files are normative.

## Story completion status

**done** — Code review passed (**2026-04-28**).

## Change Log

- **2026-04-28:** Dev-story — add todo form, **`apiPostJson`**, mutation + invalidate, RTL tests (**Story 3.2**).
- **2026-04-28 (CR):** Adversarial review — approve; sprint **`3-2` → done**.

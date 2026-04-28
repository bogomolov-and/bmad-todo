# Story 3.3: Build Completion Toggle Interaction

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **user**,
I want **visual completion controls**,
so that **I can track done vs active tasks**.

## Acceptance Criteria

1. **Toggle from list:** Each todo row exposes a control to **flip `completed`** (e.g. MUI **`Checkbox`**, **`Switch`**, or **`IconButton`** with clear accessible name). Toggling calls **`PATCH /api/todos/:id`** with JSON **`{ "completed": <boolean> }`** (camelCase) — only **`completed`** is required for this story’s primary path; **`todoPatchBodySchema`** allows **`description`** optionally — [Source: `apps/api/README.md` — Update row], [Source: `apps/api/src/schemas/todo.schemas.ts` — `todoPatchBodySchema`].
2. **API success:** Success is **HTTP 200** with **`{ "data": Todo }`** (updated **`Todo`**). Client must accept the server-returned row as source of truth for that **`id`** — [Source: `apps/api/src/app/routes/api/todos.ts` — `PATCH /todos/:id`].
3. **List consistency:** After success, the list reflects the new completion state **without full page reload** — **`invalidateQueries({ queryKey: todoQueryKeys.list() })`** (same pattern as Story **3.2**) or a well-tested optimistic update; pick one and document in Dev Agent Record — [Source: `_bmad-output/planning-artifacts/architecture.md` — mutations invalidate lists].
4. **Visual distinction:** Completed items are **visually distinct** from active (beyond color alone where feasible): e.g. **`Chip`** styling already present — add **strikethrough** / muted text on description for **`completed: true`**, or equivalent MUI **`sx`** — aligns with Epic **3.5** prep (state not by color only).
5. **In-flight / errors:** While a patch is in flight for a row, prevent double-toggle for **that** row (e.g. disable control when **`useMutation`** **`isPending`** and **`variables`** match that **`id`**). On **4xx/5xx**, show a **short, user-safe** message (**`ApiError.message`**) without breaking the whole list (e.g. row-level **`Alert`** or **`FormHelperText`**), then allow retry — [Source: `apps/web/src/api/api-error.ts`].
6. **Tests:** **`nx test web`** green. RTL + mocked **`fetch`**: assert **PATCH** is invoked with correct **`method`**, URL containing todo **`id`**, and body **`{ completed: … }`**; after **200** + invalidate, UI shows updated checked state / strikethrough. Cover at least one error path (**404** or **400**) with visible message. Stub **`VITE_API_URL`**.
7. **No regressions:** **`nx test api`** remains green. **Do not** change **`PATCH`** contract or route behavior unless you find a bug.

## Tasks / Subtasks

- [x] **AC1 — HTTP PATCH helper** (AC: 1, 2, 6)
  - [x] Add **`apiPatchJson<T>(path, body)`** in [Source: `apps/web/src/api/http.ts`] mirroring **`apiPostJson`**: **`method: 'PATCH'`**, **`Content-Type: application/json`**, parse **`{ data }`** on **2xx** (typically **200**), else **`parseApiErrorBody`**.
  - [x] Extend **`http.spec.ts`** with at least one **PATCH** success and one error response case.
- [x] **AC2 — Mutation hook** (AC: 1–3, 5)
  - [x] Add **`useUpdateTodoCompletion`** (name flexible) under **`apps/web/src/features/todos/`**: **`useMutation`** accepting **`{ id: string; completed: boolean }`**, calling **`apiPatchJson<Todo>(`/api/todos/${id}`, { completed })`** (encode path safely — UUIDs are URL-safe).
  - [x] **`onSuccess`**: **`invalidateQueries({ queryKey: todoQueryKeys.list() })`**; **`retry: false`**.
  - [x] Expose **`isPending`**, **`variables`**, **`error`** / reset for row-level UX per AC5.
- [x] **AC3 — Row UI** (AC: 1, 4, 5)
  - [x] Extract or implement **`TodoListItem`** (or inline in **`todo-list-screen.tsx`** if small): toggle control + description + status **`Chip`**; apply **`sx`** for completed vs active (e.g. **`textDecoration: completed ? 'line-through' : none`**, **`color: 'text.secondary'`** when completed).
  - [x] Wire **`TodoListScreen`** list map to use the new row component — [Source: `apps/web/src/features/todos/todo-list-screen.tsx`].
- [x] **AC4 — Accessibility prep** (AC: 1, 4)
  - [x] Toggle has an **accessible name** on the real input (MUI **9**: **`slotProps={{ input: { 'aria-label': … } }}`**, not **`inputProps`** alone). Prefer **`Checkbox`** + **`ListItemIcon`** / **`ListItemSecondaryAction`** patterns from MUI docs.
- [x] **AC5 — Integration tests** (AC: 6)
  - [x] New or extended **`*.spec.tsx`** under **`features/todos/`**; update **`app.spec.tsx`** **`fetch`** mock to handle **`PATCH`** if full-app tests exercise toggles.
- [x] **AC6 — Verification** (AC: 7)
  - [x] Run **`nx test web`** and **`nx test api`**.

## Dev Notes

### Epic and dependencies

- **Epic 3** — Story **3.3** [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md`].
- **Depends on Story 3.2:** Add form + list + **`useCreateTodo`** — [Source: `_bmad-output/implementation-artifacts/3-2-build-add-todo-interaction.md`].
- **Depends on Story 2.3:** **`PATCH /api/todos/:id`** — [Source: `apps/api/src/app/routes/api/todos.ts`], [Source: `_bmad-output/implementation-artifacts/2-3-implement-update-completion-endpoint.md`].
- **Out of scope:** Delete (**3.4**), full **WCAG** / **jsx-a11y** / axe baseline (**3.5**), global error UX (**4.1**). Do **not** implement description edit via **`PATCH`** unless you split scope with an explicit follow-up story.

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| TanStack Query mutations + invalidation | `architecture.md` — Frontend server state |
| `src/api/` for **`apiPatchJson`** | `architecture.md` — `apps/web` structure |
| `src/features/todos/` for feature UI | `architecture.md` — Structure Patterns |
| Success **`{ data }`**, errors → **`ApiError`** | `http.ts`, `api-error.ts` |

### Previous story intelligence (3.1 / 3.2)

- **`todoQueryKeys.list()`**, **`useTodosList`**, **`apiPostJson`** pattern — mirror for **`apiPatchJson`** + **`useMutation`**.
- Spec **`fetch`** mocks: branch on **`method`** (**`GET`**, **`POST`**, **`PATCH`**) and URL — see [Source: `apps/web/src/features/todos/todo-add-form.spec.tsx` — `methodOf`].

### Suggested file touch list

- `apps/web/src/api/http.ts` — **UPDATE**
- `apps/web/src/api/http.spec.ts` — **UPDATE**
- `apps/web/src/features/todos/use-update-todo-completion.ts` — **NEW** (or equivalent name)
- `apps/web/src/features/todos/todo-list-item.tsx` — **NEW** (optional)
- `apps/web/src/features/todos/todo-list-screen.tsx` — **UPDATE**
- `apps/web/src/features/todos/*.spec.tsx` — **UPDATE** / **NEW**
- `apps/web/src/app/app.spec.tsx` — **UPDATE** if needed

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Story 3.3]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — Communication Patterns, Accessibility intent]
- [Source: `apps/api/README.md` — Update]
- [Source: `apps/api/src/schemas/todo.schemas.ts` — `todoPatchBodySchema`]
- [Source: `apps/api/src/app/routes/api/todos.ts`]

## Dev Agent Record

### Agent Model Used

Composer (Cursor agent)

### Debug Log References

### Completion Notes List

- **`apiPatchJson`** in **`http.ts`**; **`http.spec.ts`**: **200** + **404** PATCH cases.
- **`use-update-todo-completion`**: **`useMutation`**, **`apiPatchJson`**, **`invalidateQueries`** on **`todoQueryKeys.list()`** — **no optimistic update** (server list refetch is source of truth).
- **`TodoListItem`**: **`Checkbox`** with **`slotProps.input['aria-label']`** (MUI **9**); **`ListItem`** **`secondaryAction`**; strikethrough + **`text.secondary`** on primary when **`completed`**; row **`Alert`** on **`PATCH`** error; **`disabled={patch.isPending}`** on all rows (shared mutation avoids overlapping PATCHes); **`patch.reset()`** before retry when errored.
- **`todo-completion-toggle.spec.tsx`**: PATCH body + refetch UI; **404** row message; **`app.spec.tsx`** **`PATCH`** mock for future UI tests.

### File List

- `apps/web/src/api/http.ts`
- `apps/web/src/api/http.spec.ts`
- `apps/web/src/features/todos/use-update-todo-completion.ts`
- `apps/web/src/features/todos/todo-list-item.tsx`
- `apps/web/src/features/todos/todo-list-screen.tsx`
- `apps/web/src/features/todos/todo-completion-toggle.spec.tsx`
- `apps/web/src/app/app.spec.tsx`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

## Project context reference

- No **`project-context.md`** in repo; **`architecture.md`** + epics + prior story files are normative.

## Story completion status

**done** — Code review passed (**2026-04-28**).

## Change Log

- **2026-04-28:** Dev-story — **`apiPatchJson`**, completion mutation, **`TodoListItem`** + tests (**Story 3.3**).
- **2026-04-28:** CR — Approve; checkbox **`disabled={patch.isPending}`** (all rows) to avoid concurrent PATCH with one **`useMutation`**; sprint **`3-3` → `done`**.

# Story 3.4: Build Delete Todo Interaction

Status: ready-for-dev

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **user**,
I want **to remove tasks from the UI**,
so that **my list stays focused**.

## Acceptance Criteria

1. **Delete control from list:** Each todo row exposes an explicit **delete** affordance (e.g. MUI **`IconButton`** with **`Delete`** icon, or **`Button`** variant **`text`** / **`outlined`**) that does **not** rely on color alone for meaning — pair icon with **`aria-label`** (and optional **`Tooltip`**) including enough context (e.g. truncated description) so assistive tech users know which row is targeted — [Source: `_bmad-output/planning-artifacts/architecture.md` — Accessibility intent].
2. **API contract:** Client calls **`DELETE /api/todos/:id`** (no request body). **Success:** **HTTP 200** with **`{ "data": null }`** — same envelope shape as other routes (**`data` key always present**) — [Source: `apps/api/README.md` — Delete row], [Source: `apps/api/src/app/routes/api/todos.ts` — `DELETE /todos/:id`]. **404:** unknown UUID → **`ApiError`** with user-safe **`message`** (e.g. “Todo not found”). **400:** malformed **`id`** → **`BAD_REQUEST`** — do **not** change API behavior in this story.
3. **List consistency:** After successful delete, the todo **disappears from the list without a full page reload** — **`useMutation`** + **`invalidateQueries({ queryKey: todoQueryKeys.list() })`** on success (same pattern as **3.2** / **3.3**) — [Source: `_bmad-output/planning-artifacts/architecture.md` — mutations invalidate lists].
4. **HTTP client helper:** Add **`apiDeleteJson`** (name flexible) in [Source: `apps/web/src/api/http.ts`] next to **`apiGetJson` / `apiPostJson` / `apiPatchJson`**: **`method: 'DELETE'`**, **`joinUrl(path)`**, parse JSON, **`res.ok`** else **`parseApiErrorBody`**, then validate success envelope. Success body is **`{ "data": null }`** — **`ensureSuccessEnvelope`** must still pass (the **`data` property exists**; value is **`null`**) — extend or reuse the same guard used by other helpers; add **`http.spec.ts`** cases: **200** + **`{ data: null }`**, and at least one error (**404** or **400**).
5. **Mutation hook:** Add **`useDeleteTodo`** (or equivalent) under **`apps/web/src/features/todos/`**: **`useMutation`** accepting **`{ id: string }`**, calling **`apiDeleteJson`** for **`/api/todos/${id}`**; **`onSuccess`**: **`invalidateQueries({ queryKey: todoQueryKeys.list() })`**; **`retry: false`**. UUIDs are URL-safe; if you ever pass arbitrary strings, use **`encodeURIComponent(id)`** in the path segment.
6. **Concurrent mutations with completion toggle:** **`TodoListItem`** already wires a shared **`useUpdateTodoCompletion`** and disables the checkbox while **`patch.isPending`** (**CR fix** — avoids overlapping **`PATCH`**). The delete mutation introduces the same class of issue for **`DELETE`**, and **two** mutation families can overlap (toggle then delete, etc.). **Requirement:** While **either** mutation is pending, **disable both** the completion control **and** all delete controls (every row), mirroring the established **`patch.isPending`** pattern extended with delete pending — simplest: lift both hooks in **`TodoListScreen`** and pass **`completionDisabled={patch.isPending || remove.isPending}`** and **`deleteDisabled={patch.isPending || remove.isPending}`** (or equivalent booleans) into **`TodoListItem`**. Row-level delete error UI should key off **`remove.variables?.id === todo.id`** like the patch error pattern in [Source: `apps/web/src/features/todos/todo-list-item.tsx`].
7. **Failure UX:** On delete **4xx/5xx**, show a **short, user-safe** message (**`ApiError.message`** where applicable) **without** tearing down the whole list — row-level **`Alert`** (or inline text) consistent with Story **3.3**; allow retry (e.g. **`remove.reset()`** before next **`mutate`** on click, same idea as patch toggle).
8. **Tests:** **`nx test web`** green. RTL + mocked **`fetch`**: assert **DELETE** is invoked with correct **`method`** and URL containing the todo **`id`**; after **200** + invalidate, the row is gone. Cover at least one error path (**404** or **400**) with visible message. Stub **`VITE_API_URL`**. Extend **`app.spec.tsx`** **`fetch`** mock with **`DELETE`** for **`/api/todos/:id`** if needed for future full-app tests.
9. **No regressions:** **`nx test api`** remains green. **Do not** change **`DELETE`** route behavior unless you find a contract bug.

## Tasks / Subtasks

- [ ] **AC1 — `apiDeleteJson`** (AC: 2, 4, 8)
  - [ ] Implement **`apiDeleteJson`** in **`http.ts`**; **`http.spec.ts`**: **200** **`{ data: null }`** and error case (**404** or **400**).
- [ ] **AC2 — `useDeleteTodo`** (AC: 2–3, 5, 6)
  - [ ] New hook under **`features/todos/`**; **`invalidateQueries`** on **`todoQueryKeys.list()`**; **`retry: false`**.
- [ ] **AC3 — Row UI + wiring** (AC: 1, 3, 6–7)
  - [ ] Extend **`TodoListItem`** (or split subcomponents) to render delete control with accessible name; wire **`useDeleteTodo`** from **`TodoListScreen`**; pass combined **`disabled`** flags so **patch** and **delete** do not overlap in flight.
  - [ ] Row-level delete error **`Alert`** keyed to **`remove.variables?.id`**.
- [ ] **AC4 — Integration tests** (AC: 8)
  - [ ] New **`*.spec.tsx`** (e.g. **`todo-delete.spec.tsx`**) and/or extend existing todo specs; update **`app.spec.tsx`** **`fetch`** stub for **`DELETE`** if appropriate.
- [ ] **AC5 — Verification** (AC: 9)
  - [ ] Run **`nx test web`** and **`nx test api`**.

## Dev Notes

### Epic and dependencies

- **Epic 3** — Story **3.4** [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Story 3.4].
- **Depends on Story 3.3:** **`TodoListItem`**, completion **`PATCH`**, shared pending pattern — [Source: `_bmad-output/implementation-artifacts/3-3-build-completion-toggle-interaction.md`].
- **Depends on Story 2.4:** **`DELETE /api/todos/:id`**, **200** **`{ data: null }`** — [Source: `_bmad-output/implementation-artifacts/2-4-implement-delete-todo-endpoint.md`], [Source: `apps/api/src/app/routes/api/todos.ts`].
- **Out of scope:** Undo / soft-delete, confirmation modal (not required by epics for **3.4**), **`eslint-plugin-jsx-a11y`** / axe baseline (**3.5**), global error shell (**4.1**). If you add a confirm dialog, keep it minimal and tested.

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| TanStack Query mutations + invalidation | `architecture.md` — Frontend server state |
| `src/api/` for HTTP helpers | `architecture.md` — `apps/web` structure |
| `src/features/todos/` for todo UI + hooks | `architecture.md` — Structure Patterns |
| Success **`{ data }`**, errors → **`ApiError`** | `http.ts`, `api-error.ts` |
| No **`apps/web`** → **`apps/api`** imports | `architecture.md` — Forbidden cross-imports |

### Previous story intelligence (3.3)

- **`apiPatchJson`**, **`parseApiErrorBody`**, **`ensureSuccessEnvelope`** — mirror for **`DELETE`**; success **`data`** is **`null`**.
- **`TodoListItem`** today: **`ListItem`** + **`secondaryAction`** = **`Checkbox`** only; adding delete likely requires a small **`Stack`** / **`Box`** in **`secondaryAction`** (row end: delete icon + checkbox, order per design — reading order should feel natural for keyboard users).
- **`patch.reset()`** before retry when errored — mirror for **`remove`**.
- **`fetch`** mocks: branch on **`method`** (**`GET`**, **`POST`**, **`PATCH`**, **`DELETE`**) — see [Source: `apps/web/src/features/todos/todo-completion-toggle.spec.tsx` — `methodOf` / `urlString`].

### Git intelligence (recent commits)

- **`aa5e646`**: Story **3.3** completion toggle + **`apiPatchJson`**, **`TodoListItem`**, **`todo-completion-toggle.spec.tsx`**, **`app.spec.tsx`** **`PATCH`** mock.
- **`af7be7c`**: Cursor rule for post-**CR** commits (no code impact on **3.4**).

### Suggested file touch list

- `apps/web/src/api/http.ts` — **UPDATE**
- `apps/web/src/api/http.spec.ts` — **UPDATE**
- `apps/web/src/features/todos/use-delete-todo.ts` — **NEW** (or equivalent name)
- `apps/web/src/features/todos/todo-list-item.tsx` — **UPDATE**
- `apps/web/src/features/todos/todo-list-screen.tsx` — **UPDATE**
- `apps/web/src/features/todos/todo-delete.spec.tsx` — **NEW** (name flexible)
- `apps/web/src/app/app.spec.tsx` — **UPDATE** (optional **`DELETE`** branch)

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Story 3.4]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — Communication Patterns, Accessibility]
- [Source: `apps/api/README.md` — Delete / REST table]
- [Source: `apps/api/src/app/routes/api/todos.ts`]

## Dev Agent Record

### Agent Model Used

_(filled by dev agent)_

### Debug Log References

### Completion Notes List

### File List

## Project context reference

- No **`project-context.md`** in repo; **`architecture.md`** + epics + prior story files are normative.

## Story completion status

**ready-for-dev** — Ultimate context engine analysis completed; run **`[DS]`** / **`dev-story`** on this file, then **`[CR]`**.

## Change Log

- **2026-04-28:** Create-story (**CS**) — Story **3.4** delete interaction pack.

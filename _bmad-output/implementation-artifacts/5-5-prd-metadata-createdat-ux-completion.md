# Story 5.5: PRD Metadata (`createdAt`) UX Completion

Status: done

## Story

As a **user**,
I want **creation time to be a reliable, visible or behaviorally meaningful part of the todo experience**,
so that **the PRD “basic metadata such as creation time” requirement is fully satisfied**, not only in the API payload.

## Acceptance Criteria

1. **API:** **`createdAt`** is **consistently present** in todo API responses where a todo entity is returned (list, create, patch, and any other todo-shaped payloads). Align with [`apps/api/README.md`](../../apps/api/README.md) and Zod/Prisma contracts.
2. **UI:** In **`apps/web`**, **`createdAt`** is either **visibly rendered** (accessible, localized or ISO-consistent per product choice) **or** explicitly used in **sorting** (e.g. newest-first) so users experience ordering by creation time. Pick at least one; document the choice.
3. **Documentation:** **README** (root and/or **`apps/web/README.md`**) includes a **short metadata behavior** note (what users see vs what is implicit).
4. **Tests:** Add or update **unit / integration / component** tests proving the chosen behavior (API contract test, RTL assertion on visible text, or test that list order matches policy).

## Tasks / Subtasks

- [x] **AC1** — Verify API paths return `createdAt`; fix any drift vs PRD.
- [x] **AC2** — Implement UI: display **or** sort-by-`createdAt`; ensure a11y if displayed.
- [x] **AC3** — README metadata note.
- [x] **AC4** — Tests + **`npm run check`** (or story AC verification commands).

## Dev Notes

- **PRD source:** metadata wording in [`todo-app-prd.md`](../planning-artifacts/todo-app-prd.md).
- **Depends on:** Epic 2/3 baseline (already shipped); may touch **`todo.schemas`**, list components, query keys.

## Dev Agent Record

### Agent Model Used

Cursor agent (Composer)

### Debug Log References

_(none)_

### Completion Notes List

- **UI choice:** visible **Created {localized}** via `<time dateTime="{ISO}">` in **`TodoListItem`**; list order unchanged (**oldest first**, matches API **`GET`**).
- **Formatter:** `format-todo-created-at.ts` + unit spec; **`todo-list-screen.spec.tsx`** asserts `<time>` + **Created** inside the todo **list** (`within`).
- **API:** PATCH integration test now asserts **`createdAt`** string shape; list/create already covered.
- **Docs:** root **`README.md`**, **`apps/web/README.md`**, **`apps/api/README.md`** cross-link.
- **CR:** **`prd-compliance-matrix.md`** **FR-1** → **met**; test scoping per review.

### File List

- `apps/web/src/features/todos/format-todo-created-at.ts`
- `apps/web/src/features/todos/format-todo-created-at.spec.ts`
- `apps/web/src/features/todos/todo-list-item.tsx`
- `apps/web/src/features/todos/todo-list-screen.spec.tsx`
- `apps/web/README.md`
- `apps/api/README.md`
- `apps/api/src/app/routes/api/todos.spec.ts`
- `README.md`
- `_bmad-output/implementation-artifacts/prd-compliance-matrix.md`
- `_bmad-output/implementation-artifacts/5-5-prd-metadata-createdat-ux-completion.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

## Project context reference

- Normative: **`todo-app-prd.md`**, **`apps/api/README.md`**.

## Story completion status

**done** — Accepted after code review; matrix **FR-1** updated.

## Change Log

- **2026-04-28:** Create-story — Story **5.5**; sprint **`ready-for-dev`**.
- **2026-04-28:** Dev-story (**DS**) — Visible **`createdAt`**, tests, READMEs; sprint **`in-progress` → `review`**.
- **2026-04-28:** Code review — **`within(list)`** for **Created** assertion; **`prd-compliance-matrix`** **FR-1** **met**; story + sprint **`done`**.

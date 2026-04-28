# Story 5.5: PRD Metadata (`createdAt`) UX Completion

Status: ready-for-dev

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

- [ ] **AC1** — Verify API paths return `createdAt`; fix any drift vs PRD.
- [ ] **AC2** — Implement UI: display **or** sort-by-`createdAt`; ensure a11y if displayed.
- [ ] **AC3** — README metadata note.
- [ ] **AC4** — Tests + **`npm run check`** (or story AC verification commands).

## Dev Notes

- **PRD source:** metadata wording in [`todo-app-prd.md`](../planning-artifacts/todo-app-prd.md).
- **Depends on:** Epic 2/3 baseline (already shipped); may touch **`todo.schemas`**, list components, query keys.

## Dev Agent Record

### Agent Model Used

_(filled by dev agent)_

### Completion Notes List

### File List

## Change Log

- **2026-04-28:** Create-story — Story **5.5**; sprint **`5-5-prd-metadata-createdat-ux-completion` → `ready-for-dev`**.

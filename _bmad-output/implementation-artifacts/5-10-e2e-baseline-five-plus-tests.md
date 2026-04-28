# Story 5.10: E2E Baseline to 5+ Tests

Status: ready-for-dev

## Story

As a **team**,
I want **at least five distinct Playwright journeys** covering core MVP flows and **error handling**,
so that **regressions on list/create/complete/delete/empty/error paths are caught in CI**.

## Acceptance Criteria

1. **`apps/web-e2e`:** Contains **at least 5** Playwright tests (distinct **`test`** blocks or files; not duplicate assertions).
2. **Journeys:** Coverage includes **create**, **complete** (toggle), **delete**, **empty state**, and **error handling** (aligned with existing error UX from Epic 4).
3. **CI:** All new/updated tests **pass** in **`.github/workflows/ci.yml`** (or documented equivalent) on PR/push.

## Tasks / Subtasks

- [ ] **AC1** — Audit existing E2E specs; gap-fill to five+ journeys without flaky timing.
- [ ] **AC2** — Use stable selectors (roles/labels per testing best practices in repo).
- [ ] **AC3** — Run **`nx run web-e2e:e2e`** locally and confirm CI matrix matches.

## Dev Notes

- See **`architecture.md`** and Story **4.4** for E2E + axe policy; extend, do not replace, axe coverage if already on mainline journey.
- Coordinate with Story **5.6** if viewport-specific E2E is added later.

## Dev Agent Record

### Agent Model Used

_(filled by dev agent)_

### Completion Notes List

### File List

## Change Log

- **2026-04-28:** Create-story — Story **5.10**; sprint **`5-10-e2e-baseline-five-plus-tests` → `ready-for-dev`**.

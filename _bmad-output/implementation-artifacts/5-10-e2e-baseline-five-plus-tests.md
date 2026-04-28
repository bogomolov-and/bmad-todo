# Story 5.10: E2E Baseline to 5+ Tests

Status: done

## Story

As a **team**,
I want **at least five distinct Playwright journeys** covering core MVP flows and **error handling**,
so that **regressions on list/create/complete/delete/empty/error paths are caught in CI**.

## Acceptance Criteria

1. **`apps/web-e2e`:** Contains **at least 5** Playwright tests (distinct **`test`** blocks or files; not duplicate assertions).
2. **Journeys:** Coverage includes **create**, **complete** (toggle), **delete**, **empty state**, and **error handling** (aligned with existing error UX from Epic 4).
3. **CI:** All new/updated tests **pass** in **`.github/workflows/ci.yml`** (or documented equivalent) on PR/push.

## Tasks / Subtasks

- [x] **AC1** — Audit existing E2E specs; gap-fill to five+ journeys without flaky timing.
- [x] **AC2** — Use stable selectors (roles/labels per testing best practices in repo).
- [x] **AC3** — Run **`nx run web-e2e:e2e`** locally and confirm CI matrix matches.

## Dev Notes

- See **`architecture.md`** and Story **4.4** for E2E + axe policy; extend, do not replace, axe coverage if already on mainline journey.
- Coordinate with Story **5.6** if viewport-specific E2E is added later.

## Senior Developer Review (AI)

**Outcome:** Approve  
**Date:** 2026-04-29  

**Summary:** Five **`todo-flows`** journeys map cleanly to empty + **axe**, create, toggle, delete, and list-load **Retry**; **`beforeEach`** API clears keep tests independent. **CR:** file header comment for maintainers; UAT appendix clarifies **11** = **Chromium** (CI) only.

**Action items:** None.

## Dev Agent Record

### Agent Model Used

Cursor agent (Composer)

### Debug Log References

_(none)_

### Completion Notes List

- Split **`todo-flows.spec.ts`** into **5** named journeys: **empty** + helper copy + **axe**; **create**; **toggle** → **Done**; **delete** → empty; **list GET** failure + **Retry** (unchanged route stub). **`mobile-viewports.spec.ts`** unchanged (**6** tests). **Chromium (CI):** **11** tests total — `CI=true VITE_API_URL=http://127.0.0.1:3000 npm run e2e` → **11 passed**.
- **`prd-compliance-matrix.md`** §8 non-blocking bullet + **Last updated**; **`uat-core-flows.md`** Appendix A counts/date.
- **CI:** `.github/workflows/ci.yml` already runs **`npx nx run web-e2e:e2e -- --project=chromium`** — no workflow change required.
- **CR 5-10:** `todo-flows` maintainer comment; UAT **Chromium-only** note; matrix **Last updated**; story + sprint + **epic-5** **`done`**.

### File List

- `apps/web-e2e/src/todo-flows.spec.ts`
- `_bmad-output/implementation-artifacts/5-10-e2e-baseline-five-plus-tests.md`
- `_bmad-output/implementation-artifacts/prd-compliance-matrix.md`
- `_bmad-output/implementation-artifacts/uat-core-flows.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

## Change Log

- **2026-04-28:** Create-story — Story **5.10**; sprint **`ready-for-dev`**.
- **2026-04-29:** Dev-story (**DS**) — split **`todo-flows`** into five core journeys; matrix + UAT appendix; sprint **`review`**.
- **2026-04-29:** Code review (**CR 5-10**) — doc/comment polish; story + sprint + **Epic 5** **`done`**.

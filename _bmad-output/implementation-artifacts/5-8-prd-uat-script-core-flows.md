# Story 5.8: PRD UAT Script (No-Onboarding Success)

Status: done

## Story

As a **QA or PM**,
I want **a scripted UAT walkthrough for core flows**,
so that **we can validate the PRD success criterion: a user completes core actions without guidance**.

## Acceptance Criteria

1. **Artifact:** Add **`_bmad-output/implementation-artifacts/uat-core-flows.md`**.
2. **Scenario:** Covers end-to-end: **open app → view list → create → complete (toggle) → delete → error recovery** (define one concrete error trigger, e.g. API down or invalid state, matching existing UX).
3. **Steps:** Each step lists **actions** and **expected outcome** (observable UI or API).
4. **Verdict:** Document includes a **final verdict** on whether the app feels like a **complete, usable product** for the MVP scope (honest pass/partial/fail with reasons).

## Tasks / Subtasks

- [x] **AC1** — Draft steps against current UI copy and routes (update if UI changes).
- [x] **AC2** — Run UAT once; record results / notes in the doc or appendix.
- [x] **AC3** — Link from **`prd-compliance-matrix.md`** or release checklist if applicable (Story **5-4**).

## Dev Notes

- This is **process + documentation**; optional to attach dates and tester name fields.
- Do not scope-creep into full formal UAT sign-off tooling.

## Senior Developer Review (AI)

**Outcome:** Approve  
**Date:** 2026-04-28  

**Summary:** UAT artifact meets ACs; CR tightened traceability (**G-1** evidence), matrix intro accuracy, delete-step alignment with **`aria-label`**, appendix test-count breakdown, and explicit limits of “Pass” vs usability lab.

**Action items:** None.

## Dev Agent Record

### Agent Model Used

Cursor agent (Composer)

### Debug Log References

_(none)_

### Completion Notes List

- Added **`uat-core-flows.md`**: preconditions, step table (open → view → create → toggle → delete → error recovery with list-load / Retry), **Pass** verdict with explicit MVP limits, **Appendix A** with **`npm run e2e`** result (**8 passed**, Chromium / CI).
- **`prd-compliance-matrix.md`**: **G-1**, **SM-1**, **SM-4** → **met** with UAT link; §8 follow-up bullet trimmed; **Last updated**.
- **`mvp-release-readiness.md`**: §4 links to formal UAT script.
- **Regression:** `npm run lint`; `nx run-many -t test -p web,api` with **`DATABASE_URL`** (local Postgres).
- **CR 5-8:** Matrix scope line; **G-1** evidence column; UAT reviewer note, step 5 delete control, appendix breakdown, maintainer note.

### File List

- `_bmad-output/implementation-artifacts/uat-core-flows.md`
- `_bmad-output/implementation-artifacts/5-8-prd-uat-script-core-flows.md`
- `_bmad-output/implementation-artifacts/prd-compliance-matrix.md`
- `_bmad-output/implementation-artifacts/mvp-release-readiness.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

## Change Log

- **2026-04-28:** Create-story — Story **5.8**; sprint **`5-8-prd-uat-script-core-flows` → `ready-for-dev`**.
- **2026-04-28:** Dev-story (**DS**) — UAT artifact, matrix + readiness links, E2E appendix; sprint **`review`**.
- **2026-04-28:** Code review (**CR 5-8**) — Doc + matrix clarifications; story + sprint **`done`**.

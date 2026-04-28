# Story 5.8: PRD UAT Script (No-Onboarding Success)

Status: ready-for-dev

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

- [ ] **AC1** — Draft steps against current UI copy and routes (update if UI changes).
- [ ] **AC2** — Run UAT once; record results / notes in the doc or appendix.
- [ ] **AC3** — Link from **`prd-compliance-matrix.md`** or release checklist if applicable (Story **5.4**).

## Dev Notes

- This is **process + documentation**; optional to attach dates and tester name fields.
- Do not scope-creep into full formal UAT sign-off tooling.

## Dev Agent Record

### Agent Model Used

_(filled by dev agent)_

### Completion Notes List

### File List

## Change Log

- **2026-04-28:** Create-story — Story **5.8**; sprint **`5-8-prd-uat-script-core-flows` → `ready-for-dev`**.

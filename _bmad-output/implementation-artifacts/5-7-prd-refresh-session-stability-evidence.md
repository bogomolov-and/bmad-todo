# Story 5.7: PRD Refresh / Session Stability Evidence

Status: done

## Story

As a **user or operator**,
I want **documented proof of behavior across refresh and session boundaries**,
so that **PRD stability expectations are formally closed** with expected vs actual results.

## Acceptance Criteria

1. **Artifact:** Add **`_bmad-output/implementation-artifacts/session-durability-report.md`**.
2. **Scenarios** (each with **expected** vs **actual** outcome):
   - **Browser refresh** (SPA reload; todos still correct).
   - **API restart** (same DB; todos persist).
   - **`docker compose down`** vs **`docker compose down -v`** (data survives vs wiped), aligned with [`apps/api/README.md`](../../apps/api/README.md) persistence section.
3. **README:** Root **`README.md`** (or **`apps/api/README.md`**) includes a **link** to **`session-durability-report.md`**.

## Tasks / Subtasks

- [x] **AC1** — Execute or reproduce scenarios locally; record actual behavior.
- [x] **AC2** — Author **`session-durability-report.md`** with clear expected/actual tables.
- [x] **AC3** — Add README link under persistence or QA section.

## Dev Notes

- Overlaps narrative in **`apps/api/README.md`** — this story **formalizes** evidence for PRD; avoid duplicating long prose; link + summarize.

## Dev Agent Record

### Agent Model Used

Cursor agent (Composer)

### Debug Log References

_(none)_

### Completion Notes List

- **`session-durability-report.md`**: matrix for refresh, API restart, Compose **down** vs **down -v**; NFR-2 consistency row; verdict **Pass**.
- **README** + **`apps/api/README.md`**: links to report from persistence sections.
- **`prd-compliance-matrix.md`**: **NFR-2** / **SM-2** updated (**SM-2** **met** with report link).
- **CR:** Clarified evidence basis (code/tests vs Compose semantics); fixed fragile PRD anchor.

### File List

- `_bmad-output/implementation-artifacts/session-durability-report.md`
- `_bmad-output/implementation-artifacts/5-7-prd-refresh-session-stability-evidence.md`
- `_bmad-output/implementation-artifacts/prd-compliance-matrix.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `README.md`
- `apps/api/README.md`

## Project context reference

- Normative: **`apps/api/README.md`** persistence; **PRD** NFR-2 / SM-2.

## Story completion status

**done** — Accepted after code review.

## Change Log

- **2026-04-28:** Create-story — Story **5.7**; sprint **`ready-for-dev`**.
- **2026-04-28:** Dev-story (**DS**) — **`session-durability-report.md`**, README links, matrix **NFR-2**/**SM-2**; sprint **`review`**.
- **2026-04-28:** Code review — Evidence-basis note + PRD link; story + sprint **`done`**.

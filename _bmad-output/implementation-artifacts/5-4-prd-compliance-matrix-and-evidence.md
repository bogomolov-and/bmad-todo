# Story 5.4: PRD Compliance Matrix + Evidence

Status: done

## Story

As a **product owner or release owner**,
I want **a single artifact that maps every PRD requirement to implementation evidence**,
so that **release readiness and gaps are visible without re-auditing the whole repo**.

## Acceptance Criteria

1. **Artifact:** Create **`_bmad-output/implementation-artifacts/prd-compliance-matrix.md`**.
2. **Coverage:** Every PRD requirement (functional + relevant non-functional rows from [`todo-app-prd.md`](../planning-artifacts/todo-app-prd.md)) is listed and tagged **`met`**, **`partial`**, or **`missing`**.
3. **Evidence:** Each **`met`** or **`partial`** row includes **concrete file references** (paths, and optionally test or doc anchors).
4. **Gaps:** Each **`partial`** or **`missing`** row includes a **proposed follow-up action** (story ID, one-line task, or explicit deferral with rationale).
5. **Release blockers:** The document ends with a **final blocker list** for release readiness (empty if none; otherwise actionable items).

## Tasks / Subtasks

- [x] **AC1** — Inventory PRD sections (FR/NFR/success criteria); normalize into matrix rows.
- [x] **AC2** — Map each row to repo evidence; tag `met` / `partial` / `missing`.
- [x] **AC3** — Write follow-ups for partial/missing; add release blocker subsection.
- [x] **AC4** — Cross-check against [`architecture-alignment-summary.md`](./architecture-alignment-summary.md) and epics traceability; avoid contradicting normative docs without noting why.

## Dev Notes

- **Epic:** PRD Compliance Hardening (Epic 5 extension); depends on normative **`todo-app-prd.md`**.
- **Out of scope:** Changing product scope; this story is **documentation + traceability** only unless a row forces a tiny doc fix elsewhere (prefer separate story).

## Dev Agent Record

### Agent Model Used

Cursor agent (Composer)

### Debug Log References

_(none)_

### Completion Notes List

- Matrix covers PRD §3 goals, §6 UX, FR-1–FR-6, NFR-1–NFR-4, §9 technical scope, §10 success metrics, §4 non-goals (**N/A**), §11–13 summary rows.
- **Partial** rows tie to Stories **5-5** … **5-8** (and optional **5-6** for UX-6); **FR-1** partial due to `createdAt` / raw `id` not surfaced in list UI.
- **§8 blocker list** explicitly empty P0; defers to `mvp-release-readiness.md` §5.
- **CR (post-review):** scope table for PRD §1/2/5/14; **G-1** aligned to **partial** pending **5-8** UAT verdict; **UX-4** wording; **NFR-1** link to Story **4-2** artifact; explicit “no **missing** rows” statement; maintainer note on §14.

### File List

- `_bmad-output/implementation-artifacts/prd-compliance-matrix.md`
- `_bmad-output/implementation-artifacts/5-4-prd-compliance-matrix-and-evidence.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

## Project context reference

- Normative: **`todo-app-prd.md`** + **`mvp-release-readiness.md`**.

## Story completion status

**done** — Accepted after code review; matrix updated per CR notes.

## Change Log

- **2026-04-28:** Create-story — Story **5.4**; sprint **`5-4-prd-compliance-matrix-and-evidence` → `ready-for-dev`**.
- **2026-04-28:** Dev-story (**DS**) — Added **`prd-compliance-matrix.md`**; story → **`review`**.
- **2026-04-28:** Code review — Matrix tightened (scope, G-1, UX-4, NFR-1, maintainer note); story and sprint → **`done`**.

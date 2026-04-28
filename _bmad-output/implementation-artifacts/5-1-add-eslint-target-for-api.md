# Story 5.1: Add ESLint target for API application

Status: review

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **team**,
I want **`apps/api` to have a first-class Nx `lint` target and ESLint flat config**,
so that **`npm run lint` and CI lint both apps** without silent no-ops and we stay aligned with **`architecture.md`** enforcement (“lint for affected projects”).

## Acceptance Criteria

1. **`apps/api` ESLint flat config:** Add **`eslint.config.mjs`** (or equivalent) under **`apps/api`**, scoped to **`src/**/*.ts`** (and tests under **`src/**`** if present), using **`typescript-eslint`** + **`@eslint/js`** recommended rules appropriate for **Node** (no React/jsx-a11y plugins required for the API). Ignore **`dist/**`**, **`coverage/**`**, and `*.config.*` if needed to match **`web`** hygiene. [Source: `architecture.md` — Enforcement; `apps/web/eslint.config.mjs` as pattern reference]

2. **Nx `lint` target:** Extend **`apps/api/project.json`** with a **`lint`** target using **`@nx/eslint:lint`** and **`lintFilePatterns`** covering API source (mirror **`apps/web/project.json`** structure). **`npx nx run api:lint`** must succeed with **zero errors** on the current tree (warnings only if explicitly justified and documented in the story Dev Notes). [Source: Nx `@nx/eslint` executor]

3. **Root scripts + README:** Update root **`package.json`** **`lint`** script to **`nx run-many -t lint -p web,api`** (or equivalent) so both projects lint. Update the **npm scripts** table in **`README.md`** to remove the “web only” caveat for **`npm run lint`**. [Source: `architecture-alignment-summary.md` §2 / §5 item 6]

4. **CI alignment:** **`.github/workflows/ci.yml`** already runs **`nx run-many -t lint -p web,api`** — confirm it **executes real lint on `api`** after this story (no config change needed if already correct; if the workflow used a different pattern, align it). [Source: `.github/workflows/ci.yml`]

5. **Architecture alignment doc:** Update **`_bmad-output/implementation-artifacts/architecture-alignment-summary.md`**: move the **“ESLint `lint` target on `api`”** row from **Partial** to **Met** (or remove from Partial table and add to Met) with evidence paths. [Source: same file — §2 checklist]

6. **Verification:** **`npm run lint`**, **`npm run check`** (or at minimum **`lint`** + **`test:coverage`** if **`check`** is slow locally), and **`npx nx run-many -t lint -p web,api`** succeed from repo root.

## Tasks / Subtasks

- [x] **AC1 — ESLint config** (AC: 1, 6)
  - [x] Add **`apps/api/eslint.config.mjs`** (Node + TypeScript flat config; no secrets).
- [x] **AC2 — Nx lint target** (AC: 2, 6)
  - [x] Add **`lint`** to **`apps/api/project.json`**; run **`nx run api:lint`** until clean.
- [x] **AC3 — Root lint script + README** (AC: 3, 6)
  - [x] **`package.json`** **`lint`** → both **`web`** and **`api`**; refresh README npm scripts row.
- [x] **AC4 — CI** (AC: 4, 6)
  - [x] Verify **`.github/workflows/ci.yml`** lint step behavior; adjust only if required.
- [x] **AC5 — Alignment doc** (AC: 5)
  - [x] Patch **`architecture-alignment-summary.md`** checklist.

## Dev Notes

### Epic and dependencies

- **Epic 5** — Quality / DX hardening (seeded from **`architecture-alignment-summary.md` §5**; not yet in **`todo-app-epics-and-stories.md`** — treat this story as **brownfield** until epics doc is updated).
- **Depends on:** stable **`apps/api`** tree (Epics **1–4** complete).
- **Unlocks:** cleaner **`npm run check`**, honest CI **`lint`** for **`api`**, follow-up stories (MSW, OpenAPI, nightly) with less footgun debt.

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| Lint + CI gates | `architecture.md` — Enforcement, CI Gates |
| Vitest-only API tests unchanged | `architecture.md` — Test Strategy |
| Conventional Commits | `architecture.md` — Git Workflow |

### Previous context (alignment review)

- **`npm run lint`** was narrowed to **`web` only`** to avoid Nx “no configuration for target” noise for **`api`** — this story **restores** dual-app linting. [Source: `architecture-alignment-summary.md`]

### Suggested file touch list

- `apps/api/eslint.config.mjs` — **NEW**
- `apps/api/project.json` — **UPDATE** (`lint` target)
- `package.json` — **UPDATE** (`lint` script)
- `README.md` — **UPDATE** (npm scripts table)
- `.github/workflows/ci.yml` — **UPDATE** only if needed
- `_bmad-output/implementation-artifacts/architecture-alignment-summary.md` — **UPDATE**

### References

- [Source: `architecture.md` — Enforcement Guidelines, CI Gates]
- [Source: `architecture-alignment-summary.md` — §2, §5]
- [Source: `apps/web/project.json`, `apps/web/eslint.config.mjs` — patterns]

## Dev Agent Record

### Agent Model Used

Composer (DS workflow)

### Debug Log References

- Initial `eslint.config.mjs` block comment contained `**/.` which closed the `/**` comment early (`*/`); fixed with a single-line comment.

### Completion Notes List

- Added **`apps/api/eslint.config.mjs`**: `@eslint/js` + `typescript-eslint` recommended, `globals.node` + `globals.vitest` for **`src/**/*.ts`**, ignores aligned with **`web`** (dist, coverage, `*.config.*`, vite config).
- **`apps/api/project.json`**: **`lint`** target **`@nx/eslint:lint`** with **`apps/api/src/**/*.ts`**.
- Root **`lint`** script: **`nx run-many -t lint -p web,api`**; README table updated.
- **`ci.yml`**: already **`nx run-many -t lint -p web,api`** — no change; **`api:lint`** now runs real ESLint.
- **`architecture-alignment-summary.md`**: checklist row **Met**; §5 item 6 marked done.
- Verified: **`npm run lint`**, **`npm run check`**, **`npx nx run-many -t lint -p web,api`**.

### File List

- `apps/api/eslint.config.mjs`
- `apps/api/project.json`
- `package.json`
- `README.md`
- `_bmad-output/implementation-artifacts/architecture-alignment-summary.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `_bmad-output/implementation-artifacts/5-1-add-eslint-target-for-api.md`

## Senior Developer Review (AI)

**Date:** 2026-04-28  
**Outcome:** **Approve**

### Acceptance audit (AC1–AC6)

| AC | Verdict |
|----|--------|
| 1 Flat ESLint under `apps/api`, `src/**/*.ts`, ignores, no React plugins | **Met** — `apps/api/eslint.config.mjs` matches intent. |
| 2 Nx `lint` target, `api:lint` clean | **Met** — `project.json` + `nx run api:lint` passes (re-checked in CR). |
| 3 Root `lint` + README | **Met** — `package.json` `lint` runs web + api; README row updated. |
| 4 CI | **Met** — `ci.yml` already `run-many -t lint -p web,api`. |
| 5 Alignment doc | **Met** — checklist updated in prior DS. |
| 6 Verification | **Met** — implied by green `api:lint`; re-run in CR succeeded. |

### Blind Hunter (real defects)

- **None found.** Config loads (single-line header avoids `*/` in block comments). No secrets or unsafe ignores beyond stated patterns.

### Edge Case Hunter

- **Low — Vitest globals on all `src/**/*.ts`:** `describe` / `it` / `expect` are globals for application files too, so typos that look like test calls in non-`*.spec` files would not be caught by `no-undef`. Optional follow-up: split ESLint `files` blocks so only `*.spec.ts` get `globals.vitest`.

### Action items (blocking)

- None.

## Project context reference

- **`architecture.md`** + alignment summary are normative for this story until **`todo-app-epics-and-stories.md`** gains Epic **5**.

## Story completion status

**done** — AI code review (**CR 5-1**) approved.

## Change Log

- **2026-04-28:** Create-story (**CS**) — Story **5.1** API ESLint / Nx **`lint`**; sprint **`5-1` → `ready-for-dev`**; **Epic 5** opened (**in-progress**).
- **2026-04-28:** Dev-story (**DS**) — ESLint flat config, Nx **`api:lint`**, root **`lint`**, README + alignment doc; **`npm run check`** green; status **review**.
- **2026-04-28:** Code-review (**CR 5-1**) — Approve; optional note on scoping Vitest globals; status **done**.

# Story 5.1: Add ESLint target for API application

Status: ready-for-dev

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

- [ ] **AC1 — ESLint config** (AC: 1, 6)
  - [ ] Add **`apps/api/eslint.config.mjs`** (Node + TypeScript flat config; no secrets).
- [ ] **AC2 — Nx lint target** (AC: 2, 6)
  - [ ] Add **`lint`** to **`apps/api/project.json`**; run **`nx run api:lint`** until clean.
- [ ] **AC3 — Root lint script + README** (AC: 3, 6)
  - [ ] **`package.json`** **`lint`** → both **`web`** and **`api`**; refresh README npm scripts row.
- [ ] **AC4 — CI** (AC: 4, 6)
  - [ ] Verify **`.github/workflows/ci.yml`** lint step behavior; adjust only if required.
- [ ] **AC5 — Alignment doc** (AC: 5)
  - [ ] Patch **`architecture-alignment-summary.md`** checklist.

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

_(filled by dev agent)_

### Debug Log References

### Completion Notes List

### File List

## Project context reference

- **`architecture.md`** + alignment summary are normative for this story until **`todo-app-epics-and-stories.md`** gains Epic **5**.

## Story completion status

**ready-for-dev** — Run **`[DS]`** / **`dev-story`**, then **`[CR]`**.

## Change Log

- **2026-04-28:** Create-story (**CS**) — Story **5.1** API ESLint / Nx **`lint`**; sprint **`5-1` → `ready-for-dev`**; **Epic 5** opened (**in-progress**).

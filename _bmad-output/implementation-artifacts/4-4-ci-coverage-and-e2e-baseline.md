# Story 4.4: CI, Coverage, and E2E Baseline

Status: done

## Story

As a **team**,
I want **automated quality gates**,
so that **regressions are caught early and merges match the architecture test strategy**.

## Acceptance Criteria

1. **GitHub Actions:** Workflow on **PR** and **`main`** runs **`nx`** **lint**, **Vitest** tests for **`web`** and **`api`**, and **`nx build`** for deploy-relevant apps, aligned with **`architecture.md`** → **CI Gates**. [Source: `todo-app-epics-and-stories.md` — Story 4.4]

2. **Coverage:** **`nx … test --coverage`** (Vitest **`v8`**) enforces **≥ 70% statements** over meaningful `src/` surfaces for **`web`** and **`api`** when the full suite runs (API integration tests require **`DATABASE_URL`** + Postgres in CI). [Source: `architecture.md` — Coverage targets, Anti-gaming]

3. **Playwright E2E:** **`apps/web-e2e`** exercises **list**, **create**, **toggle**, **delete**, and **at least one error path** (routed failure). **`@axe-core/playwright`** scan on the loaded todo shell. **Chromium** in CI; multi-browser optional locally. [Source: `architecture.md` — E2E gating, Accessibility automated checks]

4. **Migrations:** **`prisma migrate deploy`** succeeds against a **fresh** Postgres service in CI (same pipeline as tests / E2E). [Source: `todo-app-epics-and-stories.md` — Story 4.4; `architecture.md` — Migrations]

5. **Verification:** **`nx run web:lint`**, **`nx test web|api`**, **`nx build web|api`**, and **`nx run web-e2e:e2e`** (with API + web) pass locally when Postgres is available.

## Tasks / Subtasks

- [x] **AC1 — Vitest thresholds** (AC: 2, 5)
  - [x] Add **`coverage.thresholds.statements`** ≥ **70** in **`apps/web/vite.config.mts`** and **`apps/api/vitest.config.mts`** (statements-only per architecture “pick one metric”).
- [x] **AC2 — GitHub Actions `ci.yml`** (AC: 1, 2, 4, 5)
  - [x] Postgres **service**; **`DATABASE_URL`**; **`prisma generate`** + **`migrate deploy`**; **`CORS_ORIGINS`** + **`VITE_API_URL`** for browser→API; **lint**, **test --coverage**, **build**; start **`api`** then **`nx run web-e2e:e2e`** (Chromium).
- [x] **AC3 — Playwright specs + axe** (AC: 3, 5)
  - [x] **`todo-flows.spec.ts`**: happy path + list GET error / **Retry** visibility; **`@axe-core/playwright`**; **`playwright.config`**: **Chromium-only** when **`CI`**.
- [x] **AC4 — Docs** (AC: 1, 5)
  - [x] Root **`README.md`**: link / short note for **CI** behavior and local **E2E** prerequisites (**API** + **`VITE_API_URL`** on **`nx build web`**).

## Dev Notes

- **Epic 4** — Story **4.4** [Source: `todo-app-epics-and-stories.md` — Suggested Delivery Order before **4.3** / **4.5** in epics doc; sprint file may list **4-3** first — dependencies: **4.3** needs **4.4**].
- **Dependencies:** Stories **2.1–2.4**, **3.1–3.4**, **1.1**, **2.5** (satisfied).
- **Out of scope for this pass:** Nightly-only jobs, `nx affected` optimization (follow-up), Terraform deploy.

## Dev Agent Record

### Agent Model Used

Composer (Cursor agent).

### Debug Log References

_(none)_

### Completion Notes List

- **Coverage:** **`statements: 70`** on **`web`** always when using **`--coverage`**. **`api`** applies the same threshold only when **`DATABASE_URL`** or **`CI`** is set so local **`nx test api`** without Postgres stays usable.
- **CI:** **`.github/workflows/ci.yml`** — single job with Postgres, migrate, lint, coverage tests, builds, API background, **`web-e2e`** Playwright Chromium.
- **`App`:** **`Container component="main"`** for document landmark (Playwright **axe** + WCAG alignment).
- **E2E:** **`todo-flows.spec.ts`** + axe; DB cleanup in **`beforeEach`** via **`request`**; removed **`example.spec.ts`**.
- **Playwright:** **`projects`** = Chromium only when **`CI`**; **`webServer`** runs **`nx run web:preview`** (**`reuseExistingServer: true`**). **`nx run web-e2e:e2e`** depends on **`web:preview`** per Nx plugin.

### Code review record

- **2026-04-28:** **[CR]** Adversarial review — **0** patch / **0** defer / **0** decision-needed after triage. Sprint **`4-4` → `done`**.

### File List

- `apps/web/src/app/app.tsx`
- `.github/workflows/ci.yml`
- `apps/web/vite.config.mts`
- `apps/api/vitest.config.mts`
- `apps/web-e2e/playwright.config.ts`
- `apps/web-e2e/src/todo-flows.spec.ts`
- `apps/web-e2e/src/example.spec.ts` (removed)
- `README.md`
- `package.json` / `package-lock.json` (**`@axe-core/playwright`**)
- `_bmad-output/implementation-artifacts/4-4-ci-coverage-and-e2e-baseline.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `_bmad-output/implementation-artifacts/ai-integration-log.md`

## Story completion status

**done** — **`[CR]`** complete (clean review).

## Change Log

- **2026-04-28:** Create-story (**CS**) + Dev-story (**DS**) — CI workflow, coverage thresholds, Playwright + axe, README.
- **2026-04-28:** Code review (**CR**) — approve; sprint **`4-4` → `done`**.

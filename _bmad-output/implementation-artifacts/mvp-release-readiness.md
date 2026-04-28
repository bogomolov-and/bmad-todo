# MVP release readiness — nf-todo

**Date:** 2026-04-28  
**Scope:** Todo MVP (PRD + `architecture.md` alignment). This document is the **canonical** acceptance record for Story **4.3**.

---

## 1. PRD functional traceability (FR-1 … FR-6)

| FR | PRD intent (short) | Implementation stories | Evidence (routes / UI) |
|----|--------------------|--------------------------|------------------------|
| **FR-1** | List todos on load | `2-1`, `3-1` | `GET /api/todos` — [`apps/api/src/app/routes/api/todos.ts`](../../apps/api/src/app/routes/api/todos.ts); list + empty/loading — [`apps/web/src/features/todos/todo-list-screen.tsx`](../../apps/web/src/features/todos/todo-list-screen.tsx), [`use-todos-list.ts`](../../apps/web/src/features/todos/use-todos-list.ts) |
| **FR-2** | Create todo | `2-2`, `3-2` | `POST /api/todos` — same `todos.ts`; [`TodoAddForm`](../../apps/web/src/features/todos/todo-add-form.tsx), `useCreateTodo` |
| **FR-3** | Toggle completion | `2-3`, `3-3` | `PATCH /api/todos/:id` — `todos.ts`; checkbox + `useUpdateTodoCompletion` |
| **FR-4** | Delete todo | `2-4`, `3-4` | `DELETE /api/todos/:id` — `todos.ts`; delete control + `useDeleteTodo` |
| **FR-5** | API CRUD contract | `2-1` … `2-4` | Full CRUD under `/api/todos`; [`apps/api/README.md`](../../apps/api/README.md) contract table |
| **FR-6** | Error handling | `1-3`, `4-1` | Error envelope plugin — [`apps/api/src/app/plugins/error-handler.ts`](../../apps/api/src/app/plugins/error-handler.ts); client [`http.ts`](../../apps/web/src/api/http.ts), list **Retry**, row **Try again** / health `Alert` — Story **4.1** |

Epics traceability snapshot matches this table; no story-key adjustment required. **Story 3.5** (accessibility baseline) is reflected under **§2** (jsx-a11y, Vitest axe, Playwright axe), not as a separate FR row—PRD FRs are functional; a11y is architecture/NFR.

---

## 2. Architecture compliance matrix

| Requirement | Status | Evidence |
|-------------|--------|----------|
| Todo API under **`/api/todos`** | **Met** | [`app.ts`](../../apps/api/src/app/app.ts) registers `apiTodosRoutes` with `prefix: '/api'`; routes use `/todos` |
| Health **`GET /api/health`** | **Met** | [`health.ts`](../../apps/api/src/app/routes/api/health.ts) + `prefix: '/api'` → `/api/health`; [`app.spec.ts`](../../apps/api/src/app/app.spec.ts) |
| Success envelope **`{ data: … }`** | **Met** | Health returns `{ data: { status: 'ok' } }`; todos routes return `{ data }` / `{ data: null }` |
| Error envelope **`{ error: { code, message, … } }`** | **Met** | [`error-handler.ts`](../../apps/api/src/app/plugins/error-handler.ts); web parses via `http.ts` / `api-error` |
| Vitest for **`web`** and **`api`** | **Met** | `apps/web` — Vitest in [`vite.config.mts`](../../apps/web/vite.config.mts); `apps/api` — [`vitest.config.mts`](../../apps/api/vitest.config.mts) |
| Playwright E2E + policy | **Met** | [`apps/web-e2e`](../../apps/web-e2e); [`todo-flows.spec.ts`](../../apps/web-e2e/src/todo-flows.spec.ts); gated in [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) |
| **≥ 70%** statement coverage (meaningful) | **Met** | Web: `thresholds.statements: 70` in `vite.config.mts`. API: `thresholds.statements: 70` when `DATABASE_URL` or `CI` set — `vitest.config.mts`. CI sets both — `ci.yml` |
| **eslint-plugin-jsx-a11y** on `web` | **Met** | [`apps/web/eslint.config.mjs`](../../apps/web/eslint.config.mjs); `npx nx run web:lint` |
| Vitest **axe** on todo shell | **Met** | [`todo-a11y.spec.tsx`](../../apps/web/src/features/todos/todo-a11y.spec.tsx) (`vitest-axe`) |
| Playwright **axe** on journey | **Met** | `AxeBuilder` in `todo-flows.spec.ts` |
| Conventional Commits | **Met** | Team practice documented — [README § Conventional Commits](../../README.md#conventional-commits); `architecture.md` Git Workflow |
| Root **README** (setup, Prisma, Nx, CI, deploy) | **Met** | [README.md](../../README.md) — includes CI, Deploy (GCP), links to `infra/terraform` |
| **AI integration log** | **Met** | [`ai-integration-log.md`](./ai-integration-log.md); append-only table; spot-check: no credentials in rows |
| **Terraform + deploy + Dockerfile** | **Met** | [`infra/terraform/`](../../infra/terraform/), [`deploy.yml`](../../.github/workflows/deploy.yml), [`apps/api/Dockerfile`](../../apps/api/Dockerfile); Story **4.5**; `lifecycle.ignore_changes` on Cloud Run template — [`main.tf`](../../infra/terraform/main.tf) |

**Deferred:** None for this MVP slice (GCP baseline is implemented; orgs without GCP still use local Compose + documented `deploy.yml` prerequisites).

**CORS / env:** [`.env.example`](../../.env.example), [`apps/api/README.md`](../../apps/api/README.md) — `CORS_ORIGINS`, `DATABASE_URL`, `VITE_API_URL`.

---

## 3. Non-goals (PRD §4)

| PRD non-goal | Status |
|--------------|--------|
| User authentication and multi-user account management | **Not implemented** (single-user local + same API for SPA) |
| Collaboration or shared task lists | **Not implemented** |
| Task prioritization, due dates, reminders, notifications | **Not implemented** |
| Advanced filtering, tagging, analytics, or automation workflows | **Not implemented** |

---

## 4. Demo script (no onboarding) — ~5 minutes

Local URLs: **`http://localhost:4200`** (web), **`http://localhost:3000`** (API). Requires **`docker compose up -d`**, **`.env`** / **`DATABASE_URL`**, **`npx nx serve api`** and **`npx nx serve web`** (or preview build with `VITE_API_URL`).

**Formal step-by-step UAT** (actions + expected + verdict): [`uat-core-flows.md`](./uat-core-flows.md).

1. Open the app: see **Todo** shell; empty state **“No todos yet”** (or list if data exists).
2. **Add:** type a short description → **Add** → new row appears.
3. **Toggle:** mark complete → row shows completed styling / **Done** label.
4. **Delete:** remove the row → item disappears from list.
5. **Persistence:** refresh the browser → todos still match server state (Postgres via Compose).
6. **Error path:** stop the API (or point `VITE_API_URL` at a dead host and restart web). Observe health warning and list **Retry** / actions **Try again** per [README — Error states](../../README.md#error-states-manual-qa).
7. **Recovery:** restart API (fix URL if changed) → **Retry** / repeat action → list and mutations succeed again.

---

## 5. Known issues

- **npm audit:** upstream advisories may appear on `npm install` / CI; not tracked as P0 for MVP (address in a dedicated chore if policy requires).
- **E2E local:** full Playwright run needs API + built web + Chromium install; easy to skip locally — rely on **CI** for the canonical E2E + axe pass (see §7).

**P0 blockers for “ship MVP”:** None documented at this time.

---

## 6. Post-MVP backlog (high level)

1. Authentication and multi-tenant / per-user lists (PRD non-goals).
2. Collaboration, due dates, notifications, filters, analytics (PRD non-goals).
3. Numeric **SLO** for API latency (PRD §13 — defer).
4. Optional **soft delete** if product later requires undo/history (today: hard `DELETE`).
5. Hardening: pin GitHub Actions to commit SHAs; expand `terraform providers lock` platforms if multi-arch CI is required.

---

## 7. Verification commands (Story 4.3 AC7)

Executed **2026-04-28** on the dev machine (representative of a clean workspace with `npm ci` already applied).

```bash
npx nx run web:lint
DATABASE_URL=postgresql://todo:todo@localhost:5432/todo CI=true npx nx run web:test --coverage
DATABASE_URL=postgresql://todo:todo@localhost:5432/todo CI=true npx nx run api:test --coverage
npx nx run-many -t build -p web,api
```

**Results:** All completed successfully. Web statements **~94%** (threshold **70%**). Api statements **~83%** (threshold **70%** when `DATABASE_URL` + `CI`).

**Terraform format:**

```bash
docker run --rm -v "$PWD/infra/terraform":/tf -w /tf hashicorp/terraform:1.9 fmt -check
```

**Result:** Success (exit 0). Use the same image for `terraform validate` as in [`infra/terraform/README.md`](../../infra/terraform/README.md).

**E2E (Playwright + axe):** **Not re-run** in this DS session (requires long-running API + browser install). **Canonical gate:** [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) — job **E2E (Chromium)** runs `npx nx run web-e2e:e2e -- --project=chromium` after API health check; includes **axe** in `todo-flows.spec.ts`.

---

## 8. PRD §13 open questions — decisions (documentation only)

| Open question (PRD) | Decision for MVP | Pointer |
|---------------------|------------------|---------|
| Completion toggle undo / optimistic | Mutations use TanStack Query with **invalidate** on settled success; no separate “undo” control. Toggle can be reversed by clicking again. | `useUpdateTodoCompletion`, `TodoListItem` |
| Acceptable max CRUD latency | No fixed ms in code; **release** expectations ~sub-second perceived under normal load — [README — Performance baseline](../../README.md#performance-and-responsiveness-baseline-release). | Story **4.2** |
| Soft delete vs permanent | **Permanent delete** via `DELETE /api/todos/:id` (200 + `data: null`). | `todos.ts`, PRD FR-4 |

---

## 9. Deploy baseline (summary — no secrets)

- **IaC:** `infra/terraform` — Artifact Registry, Cloud Run, runtime SA, Secret Manager secret resource `DATABASE_URL`, public invoker for MVP API.
- **CI deploy:** `.github/workflows/deploy.yml` — OIDC, `nx build api`, Docker push, `prisma migrate deploy`, `gcloud run deploy` with Secret Manager reference.
- **Details:** [README — Deploy (GCP baseline)](../../README.md#deploy-gcp-baseline), [`infra/terraform/README.md`](../../infra/terraform/README.md).

---

## 10. Sign-off

| Role | Action |
|------|--------|
| Engineering | Complete checklist above; keep this file updated when architecture or PRD changes. |
| Product / stakeholder | Run **§4 Demo script** before external “MVP complete” communication. |

After team acceptance of this document and merge of Story **4.3**, update **`sprint-status.yaml`**: story **`4-3`** → **`done`**, optionally **`epic-4`** → **`done`**. _(Done in-repo after CR **2026-04-28**.)_

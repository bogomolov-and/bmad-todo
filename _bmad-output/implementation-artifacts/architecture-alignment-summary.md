# Architecture alignment summary — nf-todo

**Date:** 2026-04-28  
**Normative doc:** [`architecture.md`](../planning-artifacts/architecture.md)  
**Purpose:** Validate the repo against the architecture decision document: what is **implemented**, what is **partially** aligned, what is **explicitly deferred** by the architecture (not “missing by accident”), and what sits **outside MVP** per the PRD.

---

## 1. High-level verdict

| Area | Alignment |
|------|-------------|
| Stack (Nx, React/Vite, Fastify, Prisma, Postgres, MUI, TanStack Query) | **Aligned** |
| API shape (`/api/todos`, envelopes, Zod at boundary) | **Aligned** |
| Testing (Vitest, coverage ≥70% in CI, Playwright + axe on mainline) | **Aligned** |
| CI/CD + deploy (GHA, Terraform baseline, Dockerfile, migrate deploy) | **Aligned** |
| Accessibility (jsx-a11y, Vitest axe, Playwright axe, manual smoke in README) | **Aligned** |
| Docs (README, app READMEs, AI integration log) | **Aligned** |
| Optional / phased items in `architecture.md` | **Partial or not started** (expected) |

---

## 2. Checklist vs `architecture.md` (detail)

| Topic | Expected (architecture) | Repo status |
|--------|-------------------------|-------------|
| Nx monorepo, `web` + `api` | ADR-001–003 | **Met** |
| Prisma + migrate dev/deploy | ADR-004–006, ORM section | **Met** (`apps/api/prisma`, CI `migrate deploy`) |
| REST under `/api/todos`, health | API patterns | **Met** (`app.ts` prefixes, `health.ts`, `todos.ts`) |
| JSON `data` / `error` envelopes | API patterns | **Met** (plugins + client `http.ts`) |
| TanStack Query v5 | Frontend | **Met** |
| Zod at route boundary | Core decisions | **Met** (`todo.schemas`, routes) |
| MUI + separation presentation / data | ADR-007–008 | **Met** (`features/todos/*`) |
| Vitest web + api | Test strategy | **Met** |
| Coverage v8, ≥70% statements in CI | Cross-cutting rules | **Met** (`vite.config.mts`, `vitest.config.mts`, `ci.yml`) |
| Playwright E2E + axe journeys | Test strategy, a11y | **Met** (`web-e2e`, `todo-flows.spec.ts`, CI) |
| Vitest a11y on todo shell | Accessibility (`vitest-axe` *or* `@axe-core/react`) | **Met** (`vitest-axe`, `todo-a11y.spec.tsx`) |
| eslint-plugin-jsx-a11y | Accessibility | **Met** (`eslint.config.mjs`) |
| Docker Compose Postgres | Infrastructure local | **Met** |
| GHA: lint, test+coverage, build, E2E | CI gates | **Met** (`.github/workflows/ci.yml`) |
| Image build, push, migrate, Cloud Run | CI/CD, IaC | **Met** (Story 4.5; `deploy.yml`, `infra/terraform`) |
| Fastify logging to stdout | Observability | **Met** |
| Conventional Commits | Git workflow | **Met** (team practice + README) |
| **ESLint `lint` target on `api`** | CI runs `lint` for affected apps | **Met** — `apps/api/eslint.config.mjs`, **`lint`** in `apps/api/project.json`, root **`npm run lint`** runs **`web`** + **`api`**. |
| **MSW** for hook/API mocking in `web` tests | Test strategy (“preferred”) | **Met** — `apps/web/src/test/handlers.ts`, `msw-server.ts`, **`vitest-setup.ts`** lifecycle, example **`use-create-todo.spec.tsx`**. |
| **OpenAPI** from Fastify schemas | API doc phased plan (“after CRUD stabilizes”) | **Met** — Story **5-3**: **`@fastify/swagger`** + **`@fastify/swagger-ui`** in **`apps/api/src/app/app.ts`**, Zod-derived schemas in **`apps/api/src/openapi/route-schemas.ts`**, gating in **`apps/api/src/lib/openapi-enabled.ts`**, UI/spec at **`/api/docs`** / **`/api/docs/json`**; tests in **`apps/api/src/openapi/openapi.spec.ts`**. |
| **Nightly** full test + E2E sweep | CI gates (“optional nightly”) | **Not implemented** — only PR/push `ci.yml`. *Optional per architecture.* |
| **@axe-core/react** in Vitest | Accessibility (alternative to vitest-axe) | **N/A** — **vitest-axe** used; architecture allows either. |
| Auth, rate limits, Redis, public OpenAPI portal | Deferred / post-MVP in architecture | **Out of scope** (see §3). |

---

## 3. PRD / product out of scope (not architecture “gaps”)

From [`todo-app-prd.md`](../planning-artifacts/todo-app-prd.md) §4 — intentionally **not** in the MVP build:

- Authentication and multi-user accounts  
- Collaboration / shared lists  
- Prioritization, due dates, reminders, notifications  
- Advanced filtering, tagging, analytics, automation  

Confirmed in [`mvp-release-readiness.md`](./mvp-release-readiness.md) §3.

---

## 4. What was not implemented (and why it is OK)

| Item | Why it is not a defect |
|------|-------------------------|
| MSW | **In repo** (Story **5-2**); RTL specs may still use **`fetch`** mocks where convenient. |
| Nightly CI workflow | **Optional** in architecture. |
| `@react/react` axe wrapper | **vitest-axe** satisfies the same acceptance intent. |
| Third-party WCAG audit | Architecture: full audit **not** required for MVP. |
| `api` in Docker Compose | Architecture allows **`web` outside Compose**; Postgres (+ optional api) in Compose is the pattern used here (`docker-compose.yml` Postgres only is fine). |

---

## 5. Suggested follow-up epic (DX & test hardening)

Use this as seed material when you run **create-epics** / **correct-course** — not formal scope until PM accepts.

1. **Developer experience:** extend **`package.json` scripts** (already added: `dev`, `dev:stack`, `test:*`, `check`, Prisma helpers); optional **Nx run targets** or **concurrently**-based variants if `run-many serve` is not enough on some shells.  
2. **MSW** baseline for `apps/web` query-hook tests — **Done** (Story **`5-2`**).  
3. **OpenAPI** — **Done** (Story **`5-3`**): **`@fastify/swagger`** + **`@fastify/swagger-ui`**, **`openapi-enabled.ts`**, **`openapi/route-schemas.ts`**, **`/api/docs`**. Optional follow-up: hardened public portal, auth on docs, or publish pipeline beyond the repo.  
4. **Nightly** workflow (full `nx` graph test + E2E against Compose) per optional CI gate.  
5. **npm audit / supply chain** chore or Dependabot policy (called out as known issue in MVP readiness).  
6. **ESLint on `api`:** **Done** (Story **`5-1`**) — `apps/api/eslint.config.mjs` + Nx **`lint`**; same pattern as **`web`**.

---

## 6. Maintainer note

Re-run this alignment when **`architecture.md`** changes (new ADR, CI policy, or stack upgrade). Update this file or regenerate from a future **`document-project`** / **`IR`** run.

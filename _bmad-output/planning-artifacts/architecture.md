---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - "_bmad-output/planning-artifacts/todo-app-prd.md"
  - "_bmad-output/planning-artifacts/todo-app-epics-and-stories.md"
workflowType: "architecture"
project_name: "nf-todo"
user_name: "Andrei"
date: "2026-04-28"
lastStep: 8
status: "complete"
completedAt: "2026-04-28"
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
The product requires a minimal but complete CRUD lifecycle for todo management:
- Retrieve and display todos on initial load with stable, predictable data shape (`id`, `description`, `completed`, `createdAt`)
- Create todos with validation and immediate visibility after persistence
- Toggle completion state with clear visual distinction between active and completed tasks
- Delete todos and ensure removal is reflected both in UI and persistence
- Maintain consistent API contracts for frontend/backend integration
- Provide graceful error handling paths across all CRUD operations

Architecturally, this implies:
- Clear API boundary between client and server
- Stable domain model and endpoint contracts early
- Explicit state transition handling for create/update/delete flows
- Deterministic error response shape shared across tiers

**Non-Functional Requirements:**
The architecture must be shaped by:
- Performance: interactions should feel near-instant in normal conditions
- Reliability/Durability: data must persist across refreshes and sessions without conflicting states
- Maintainability: code structure should remain simple and understandable for future contributors
- Extensibility: initial design must not block future authentication and multi-user evolution

**Scale & Complexity:**
This is a focused MVP with moderate quality expectations and low domain complexity.

- Primary domain: Full-stack web CRUD application
- Complexity level: Low to medium
- Estimated architectural components: 6 to 9 (UI layer, state/data-fetch layer, API layer, domain/service layer, persistence layer, validation/error handling utilities, and optional test/support modules)

### Technical Constraints & Dependencies

- Scope is intentionally constrained to single-user MVP behavior
- No authentication/authorization in MVP, but architecture must preserve upgrade path
- Mobile and desktop responsive behavior is required
- UX must include empty, loading, and error states for asynchronous operations
- API must support durable CRUD persistence and predictable contracts
- Validation rules for todo description are required and should be enforced consistently

### Cross-Cutting Concerns Identified

- Consistent validation strategy across client and server
- Unified error contract and user-safe failure handling
- Data consistency between UI state and persisted state during async operations
- Responsiveness and perceived performance for core interactions
- Separation of concerns to preserve maintainability and extensibility
- Basic observability/logging for debugging and operational clarity

## Starter Template Evaluation

### Primary Technology Domain

Full-stack web application based on project requirements analysis.

### Starter Options Considered

1) **Official Nx-first approach (selected)**  
- Nx workspace orchestration  
- React + Vite frontend app  
- Fastify REST backend app  
- PostgreSQL + Prisma ORM  

**Pros:** Strong monorepo orchestration, task graph and affected runs, clear backend/frontend boundaries, typed ORM and migration workflow, clean CI integration.  
**Trade-offs:** Slightly more setup than ad-hoc dual-project repos.

2) **`@fastify/vite` integrated approach**  
**Pros:** Tight Fastify+Vite integration; good for SSR/hybrid.  
**Trade-offs:** More coupling than needed for this CRUD MVP; less explicit separation for independent frontend/backend evolution.

3) **Community full-stack templates**  
**Pros:** Faster initial scaffold.  
**Trade-offs:** Maintenance variability; opinionated defaults may conflict with your infra strategy.

### Selected Starter: Nx Monorepo + React/Vite + Fastify + Prisma + MUI

**Rationale:** Best fit for explicit preferences (TypeScript, React+Vite, Fastify REST, Postgres, Docker, GitHub Actions, Terraform on GCP) while keeping the architecture modular, maintainable, and extensible for future auth/multi-user features.

### Architecture Decision Records (ADR Summary)

| ADR | Decision | Outcome |
|-----|----------|---------|
| ADR-001 | Nx as monorepo orchestrator | Shared tooling, affected builds/tests, scalable CI task graph |
| ADR-002 | `@nx/react:application` with `--bundler=vite` | Fast dev/build and strong TypeScript DX for `web` |
| ADR-003 | `@nx/node:application` with `--framework=fastify`, REST | Performant API with simple integration contracts for `api` |
| ADR-004 | Prisma ORM + PostgreSQL + Prisma Migrate | Typed data access; `migrate dev` in dev, `migrate deploy` in CI/prod |
| ADR-005 | Prisma as primary DB access path in app code | Single persistence abstraction |
| ADR-006 | Docker local, GitHub Actions CI/CD, Terraform on GCP | Reproducible envs and auditable deploys |
| ADR-007 | Material UI + Emotion theming | Polished, accessible, consistent UI (empty/loading/error) |
| ADR-008 | MUI presentation separate from data-fetch/mutation logic | Cleaner boundaries and easier testing |

### Initialization Commands

```bash
npx create-nx-workspace@latest nf-todo --preset=apps

# from workspace root
nx add @nx/vitest

nx g @nx/react:application web --bundler=vite --unitTestRunner=vitest --e2eTestRunner=playwright
nx g @nx/node:application api --framework=fastify --unitTestRunner=none

# add Vitest to the Fastify API project (Vitest-only policy)
nx g @nx/vitest:configuration --project=api --testEnvironment=node

# frontend (MUI)
cd apps/web
npm i @mui/material @emotion/react @emotion/styled @mui/icons-material

# backend (Prisma + Postgres)
cd ../api
npm i @prisma/client
npm i -D prisma
npx prisma init --datasource-provider postgresql
# define Todo model in prisma/schema.prisma, set DATABASE_URL
npx prisma migrate dev --name init
```

**CI/production migration:** `npx prisma migrate deploy`

**Note:** Workspace + app scaffolding and first migration should map to the first implementation stories (foundation + domain contract + persistence).

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Runtime baseline for `api` and CI.
- API error shape and CORS policy for browser client.
- Prisma as the single write path and migration commands per environment.

**Important Decisions (Shape Architecture):**
- TanStack Query v5 for remote state in `web`.
- Zod at route boundary for request validation.

**Deferred Decisions (Post-MVP):**
- Authentication and multi-user model.
- Rate limiting and API keys.
- Redis/cache layer.
- Public hosted OpenAPI developer portal (versioning, access control).
- Advanced observability stack.

### Data Architecture

- **Database:** PostgreSQL (already selected).
- **ORM and migrations:** Prisma. Use `prisma migrate dev` locally and `prisma migrate deploy` in CI/production before app start.
- **Modeling:** `Todo` entity in `schema.prisma` aligned with PRD fields (`id`, `description`, `completed`, `createdAt`).
- **Caching:** None for MVP.

### Authentication and Security

- **Authentication:** Not included in MVP (explicitly deferred).
- **Transport security:** HTTPS at managed runtime (Cloud Run).
- **Browser API access:** CORS allowlist restricted to deployed `web` origin(s).
- **Secrets:** `DATABASE_URL` and future secrets via environment variables, moving to GCP secret integration in infra stories.

### API and Communication Patterns

- **Style:** REST JSON under `/todos` (or `/api/todos`; choose one prefix and keep it consistent).
- **Errors:** Stable JSON envelope: `code`, `message`, optional `details`; 4xx for client faults, 5xx for server faults.
- **Documentation (phased):**
  - **MVP:** Treat the REST contract as authoritative: stable paths, methods, status codes, and the error envelope above. Prefer **integration tests** (Vitest + `fastify.inject`) as the executable contract. Optionally add a short **`apps/api` README** (or `_bmad-output` handoff table) listing endpoints and example JSON bodies if that speeds frontend/backend parallel work.
  - **After CRUD stabilizes:** Add **OpenAPI 3.x** as the machine-readable source of truth—typically by generating a spec from **Fastify route JSON Schemas** (aligned with validation) using **`@fastify/swagger`**, and browsing it locally with **`@fastify/swagger-ui`** or **Scalar** (dev or non-prod only until hardened). Avoid maintaining two divergent models; if Zod remains the validator, use a workflow that keeps **Zod and OpenAPI in sync** (e.g. shared schema generation or a single conversion step) rather than duplicating fields by hand.
  - **Post-MVP:** Align with deferred **public hosted OpenAPI developer portal**: versioned spec artifacts in CI, static or internal docs site, access policy as needed, plus optional contract tests against the published spec.

### Frontend Architecture

- **UI:** Material UI + Emotion theme.
- **Server state:** TanStack Query v5 (`@tanstack/react-query`).
- **Routing:** Single-page app with minimal route complexity for MVP.
- **Performance baseline:** Vite production build defaults, avoid over-fetching, keep list interactions responsive.

### Accessibility

- **Baseline and scope:** **[WCAG 2.2](https://www.w3.org/TR/WCAG22/)** conformance is evaluated against **running `apps/web` UI** (DOM, keyboard behavior, announcements)—not against this architecture document or pre-code planning. Until navigable screens exist, there is **no** WCAG audit artifact; these bullets are **implementation targets**. Once the todo shell is in place, wire **jsx-a11y** + **axe** and treat the first **CI-stable, triage-clean** automated run as the **accessibility baseline** for regressions (document any accepted exceptions with rationale).
- **Target:** Meet **[WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/)** intent for MVP UI (keyboard operability, perceivable states, understandable errors, robust semantics). Full third-party audit is **not** required for MVP; treat the items below as **Definition of Ready / Done** for `web` features.
- **Keyboard:** Every flow (add todo, toggle completion, delete, recover from error) is usable **without a pointer**; tab order follows reading order; **visible focus** is never suppressed for interactive controls.
- **Semantics & labels:** Prefer **React Testing Library**’s `getByRole` / accessible names in tests to drive correct semantics. Text fields and buttons have **exposed names** (`label`, `aria-label`, or MUI-equivalent). **Icon-only** controls require an accessible name.
- **Lists & state:** Todo list uses appropriate **list/listitem** (or single `list` with labeled items) so assistive tech can navigate; completion changes are reflected in **checked** / **aria-checked** (or equivalent) where applicable, not color alone.
- **Async feedback:** Loading and error surfaces are **programmatically exposed** (e.g. `role="alert"` or `aria-live` for errors, clear busy/disabled states) so screen reader users get the same information as sighted users.
- **Linting:** Enable **`eslint-plugin-jsx-a11y`** (or equivalent) for `apps/web` with project-appropriate rule severity; fix or justify violations in PR review.
- **Automated checks:** Run **`@axe-core/react`** (Vitest) on mounted **todo shell** / critical components; add **`@axe-core/playwright`** scans on **core E2E journeys** once Playwright is stable (PR or nightly—match the E2E gating policy).
- **Manual smoke:** Before release, one **keyboard-only** pass through list → create → toggle → delete, plus quick **VoiceOver** (macOS) or **NVDA** (Windows) spot-check on the same path.

### Infrastructure and Deployment

- **Local:** Docker Compose for `postgres` + `api`; `web` can run outside Compose during development.
- **CI/CD:** install -> lint/test -> build -> image push -> `prisma migrate deploy` -> deploy.
- **IaC:** Terraform-managed GCP resources (Artifact Registry, Cloud Run, IAM, and supporting infra).
- **Observability:** Fastify logger to stdout, consumed by Cloud Run logging.

### Decision Impact Analysis

**Implementation Sequence:**
1. Scaffold Nx workspace and generate `web` + `api`.
2. Define Prisma schema and run initial migration.
3. Implement backend REST contract and error envelope.
4. Implement frontend Query hooks and MUI screens.
5. Add Compose, GitHub Actions pipeline, and Terraform deploy workflow.

**Cross-Component Dependencies:**
- `DATABASE_URL` must exist before `prisma migrate deploy`.
- CORS allowlist must match deployed frontend URL.
- Node 24 baseline must be aligned across Docker image and GitHub Actions runtime.

## Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:** five major areas where AI agents could diverge without explicit rules:

1. Naming (DB, API, code, files)
2. Structure (Nx apps vs libs, feature folders)
3. API and data formats (envelopes, casing, dates)
4. Communication (Query keys, logging events)
5. Process (errors, loading, Git commits)

### Naming Patterns

**Database Naming Conventions:**

- Tables: plural `snake_case` (example: `todos`)
- Columns: `snake_case` (examples: `created_at`, `is_completed`)
- Primary keys: `id` (UUID or auto-increment; pick one in Prisma schema and keep it)
- Foreign keys: `<entity>_id`

Prisma mapping rule: Prisma model fields use `camelCase`; map to DB `snake_case` with `@map("column_name")` when they differ.

**API Naming Conventions:**

- Base path: `/api/todos` (use this prefix consistently; do not mix `/todos` and `/api/todos`)
- Route params: `:id` style in Fastify route strings
- Query params: `camelCase`
- Custom headers: prefer standard headers; if custom, document as lowercase `x-` prefix in API notes

**Code Naming Conventions:**

- TypeScript variables and functions: `camelCase`
- React components and types: `PascalCase`
- Files:
  - React components: `PascalCase.tsx`
  - Non-component modules: `kebab-case.ts`
- Tests: co-locate `*.spec.ts` / `*.spec.tsx` next to source unless Nx generator places them differently; then follow Nx defaults consistently

### Structure Patterns

**Project Organization (Nx):**

- `apps/web`: React + Vite + MUI SPA
- `apps/api`: Fastify REST API
- `libs/*`: optional shared packages (example: `libs/shared-types` for DTO types if needed)
- Forbidden: importing `apps/api` internals from `apps/web` (only HTTP client boundaries)

**Backend (`apps/api`) structure:**

- `src/routes/`: HTTP route registration
- `src/services/`: business logic
- `src/repositories/`: Prisma persistence
- `src/schemas/`: Zod request/response validators
- `prisma/schema.prisma` and `prisma/migrations/`

**Frontend (`apps/web`) structure:**

- `src/features/todos/`: todo feature module
- `src/components/`: shared presentational components
- `src/api/`: fetch clients + TanStack Query hooks
- `src/theme/`: MUI theme configuration

### Format Patterns

**API Response Formats:**

- Success single entity: `{ "data": { ... } }`
- Success list: `{ "data": [ ... ] }` (optional `meta` later)
- Error: `{ "error": { "code": "STRING_CODE", "message": "Human readable", "details": {} } }`

**Data Exchange Formats:**

- JSON field names in API payloads: `camelCase`
- Dates in JSON: ISO 8601 strings
- Booleans: JSON `true` / `false`
- Avoid leaking `undefined` in serialized JSON; prefer omission or explicit `null` where semantically correct

### Communication Patterns

**Frontend server state:**

- TanStack Query v5 is the only remote state mechanism for todos
- Centralize query keys (example module: `todoQueryKeys.ts`)
- Mutations must invalidate affected lists and detail queries deterministically

**Backend logging:**

- Structured logs with stable keys: `event`, `requestId`, `route`, `statusCode`
- Event naming style: `todo.created`, `todo.updated`, `todo.deleted`

### Process Patterns

**Error Handling Patterns:**

- Route handlers do not return raw exception stacks
- Map known failures to stable `error.code` values
- UI shows user-safe messaging; technical detail stays in logs

**Loading State Patterns:**

- Use TanStack Query `isPending` for first-load skeletons
- Use `isFetching` for subtle refresh indicators
- Standardize MUI patterns for empty, loading, and error states

### Git Workflow Patterns

**Conventional Commits (required):**

- Format: `type(scope): subject`
- Allowed MVP types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `build`, `ci`
- Examples:
  - `feat(api): add create todo endpoint`
  - `fix(web): correct empty list layout on mobile`
  - `ci(infra): add terraform plan workflow`
- Breaking changes: use `!` after type and/or a `BREAKING CHANGE:` footer when applicable

**PR hygiene:**

- Prefer small PRs mapped to stories
- Squash merge is optional; merged commits should still read as Conventional Commits when possible

### Repository documentation and AI traceability

- **Root `README.md` (required):** Keep accurate **local setup** for humans and AI agents: Node version (`.nvmrc`), install (`npm ci` / workspace equivalent), **Docker Compose** steps for PostgreSQL, copying **`.env.example`** to `.env` and required variables (`DATABASE_URL`, any `web`→`api` base URL), **Prisma** (`migrate dev` / generate), and common **Nx** commands (`serve`, `test` with coverage, `e2e`, `build`). Link to **`_bmad-output/planning-artifacts/`** (PRD, epics/stories, this architecture) as the product and technical source of truth. When setup changes (new service, new env var, new target), **update the same PR** that introduces the change.
- **App READMEs (recommended):** Short **`apps/api`** (and optionally **`apps/web`**) READMEs for app-specific ports, env vars, and deep links—especially the API contract table already mentioned under API documentation.
- **AI integration log (required for agent-heavy delivery):** Maintain an append-only **`_bmad-output/implementation-artifacts/ai-integration-log.md`** (create the folder on first use). Each meaningful **AI-assisted implementation chunk** (e.g. end of session, merged PR, or completed story) adds one entry with: **ISO date**, **story/PR id** if applicable, **one-line goal**, **areas touched** (`web` / `api` / `infra`), **notable decisions or caveats**, and **follow-ups** left for humans. This complements **git history** and Conventional Commits; it does not replace them. Omit micro-edits; avoid secrets or tokens in the log.

### Enforcement Guidelines

**All AI Agents MUST:**

- Follow API envelope and naming rules exactly
- Keep Fastify route layer thin; push logic to services and repositories
- Use Prisma as the only persistence path in MVP
- Use TanStack Query for todo server state in `web`
- Use Conventional Commits for all commits
- Keep **≥ 70% meaningful** Vitest coverage for `web` and `api` when implementing or changing code under those projects (configure thresholds in each app’s Vitest config)
- For `web`, follow **Accessibility** rules: keyboard operable flows, exposed names, list/checkbox semantics, live regions for errors; do not merge obvious **WCAG 2.2 AA** violations (e.g. missing `aria-label` on icon-only buttons, click-only `div` controls)
- Keep **root `README.md`** accurate when setup or commands change; append a row to **`_bmad-output/implementation-artifacts/ai-integration-log.md`** when completing substantive agent-driven implementation (per **Repository documentation and AI traceability**)

**Pattern Enforcement:**

- PR review checklist includes pattern conformance
- CI runs lint, test (with **≥ 70% meaningful coverage** for affected `web` / `api`), and build targets before merge
- Pattern changes require an explicit architecture doc update in the same PR

### Pattern Examples

**Good Examples:**

- `GET /api/todos` returns `{ data: [{ id, description, completed, createdAt }] }`
- Prisma field `createdAt` maps to DB column `created_at`
- `feat(web): add todo list query hook`

**Anti-Patterns:**

- Mixed response shapes (`{ todos: [...] }` vs `{ data: [...] }`)
- Raw SQL scattered across route handlers bypassing repositories
- Ad hoc `fetch` calls in random components bypassing Query hooks
- Non-conventional commit messages like `wip` or `fix stuff` without type and scope
- **Accessibility:** `onClick`-only `div`/`span` for actions; icon buttons without accessible names; relying on **color alone** for completed vs active; stripping focus outlines without an equivalent visible focus style

## Project Structure & Boundaries

### Complete Project Directory Structure

```text
nf-todo/
├── README.md
├── package.json
├── nx.json
├── tsconfig.base.json
├── .nvmrc
├── .editorconfig
├── .gitignore
├── .env.example
├── docker-compose.yml
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
├── _bmad-output/
│   ├── planning-artifacts/
│   │   ├── architecture.md
│   │   ├── todo-app-prd.md
│   │   └── todo-app-epics-and-stories.md
│   └── implementation-artifacts/
│       └── ai-integration-log.md
├── apps/
│   ├── web/
│   │   ├── project.json
│   │   ├── vite.config.ts
│   │   ├── index.html
│   │   └── src/
│   │       ├── main.tsx
│   │       ├── app/
│   │       │   └── App.tsx
│   │       ├── theme/
│   │       │   └── theme.ts
│   │       ├── api/
│   │       │   ├── httpClient.ts
│   │       │   └── todos.queries.ts
│   │       ├── features/
│   │       │   └── todos/
│   │       │       ├── TodoList.tsx
│   │       │       ├── TodoItem.tsx
│   │       │       └── CreateTodoForm.tsx
│   │       └── components/
│   │           └── AppShell.tsx
│   └── api/
│       ├── project.json
│       ├── Dockerfile
│       ├── prisma/
│       │   ├── schema.prisma
│       │   └── migrations/
│       └── src/
│           ├── main.ts
│           ├── app.ts
│           ├── plugins/
│           │   ├── env.ts
│           │   ├── prisma.ts
│           │   └── error-handler.ts
│           ├── routes/
│           │   └── todos.routes.ts
│           ├── services/
│           │   └── todo.service.ts
│           ├── repositories/
│           │   └── todo.repository.ts
│           └── schemas/
│               └── todo.schemas.ts
├── libs/
│   └── shared-types/
│       ├── project.json
│       └── src/
│           └── index.ts
└── infra/
    └── terraform/
        ├── README.md
        ├── main.tf
        ├── variables.tf
        ├── outputs.tf
        └── modules/
            ├── artifact-registry/
            └── cloud-run/
```

### Architectural Boundaries

**API Boundaries:**
- Public HTTP surface is in `apps/api` under `/api/todos`.
- Database access happens only through repositories using Prisma.
- Frontend calls backend through `apps/web/src/api/httpClient.ts`.

**Component Boundaries:**
- Todo UX belongs to `apps/web/src/features/todos`.
- Shared presentational UI belongs to `apps/web/src/components`.
- Theme and design tokens belong to `apps/web/src/theme`.

**Service Boundaries:**
- Routes validate and translate HTTP input/output.
- Services contain business logic.
- Repositories encapsulate persistence concerns.

**Data Boundaries:**
- Schema and migrations are in `apps/api/prisma`.
- `DATABASE_URL` is required by API runtime and migration jobs.

### Requirements to Structure Mapping

**Feature/Epic Mapping:**
- Epic 1 (Foundation): root config, Nx files, CI workflows.
- Epic 2 (Core API + Persistence): `apps/api/src/**`, `apps/api/prisma/**`, `docker-compose.yml`.
- Epic 3 (Core UX): `apps/web/src/features/todos/**`, `apps/web/src/api/**`, `apps/web/src/theme/**`.
- Epic 4 (Quality/Readiness): CI workflows, test targets, release checklist docs.

**Cross-Cutting Concerns:**
- Validation: `apps/api/src/schemas`.
- Error handling/logging: `apps/api/src/plugins/error-handler.ts` and route/service usage.
- Shared types (if needed): `libs/shared-types`.

### Integration Points

**Internal Communication:**
- Web to API over HTTP via typed client module.
- API route -> service -> repository chain for request handling.
- Prisma repository layer is the only DB integration path.

**External Integrations:**
- PostgreSQL for persistence.
- GCP Artifact Registry/Cloud Run for deployment.
- Terraform for infrastructure state and provisioning.

**Data Flow:**
1. UI action triggers TanStack Query mutation/query.
2. HTTP request to `/api/todos`.
3. Route validates payload.
4. Service applies rules.
5. Repository persists/fetches with Prisma.
6. API returns standardized envelope.
7. Query cache updates UI states.

### File Organization Patterns

**Configuration Files:**
- Root-level environment and tooling config.
- Workflow files under `.github/workflows`.
- Infrastructure config under `infra/terraform`.

**Source Organization:**
- App-specific code in `apps/web` and `apps/api`.
- Shared logic only in `libs/*` when reused by both apps.

**Test Organization:**
- Prefer co-located unit tests by default (`*.spec.ts[x]`) unless Nx generator conventions differ.
- Integration/E2E tests can be grouped per app target.

**Asset Organization:**
- Frontend static assets under `apps/web` conventions.
- No backend static assets unless explicitly needed.

### Development Workflow Integration

**Development Server Structure:**
- Run frontend and backend independently via Nx targets.
- Start database via Docker Compose for local parity.

**Build Process Structure:**
- Nx orchestrates app builds and test/lint targets.
- API image build includes Prisma client generation and runtime artifacts.

**Deployment Structure:**
- CI pipeline builds and pushes image.
- Migration deploy runs before app rollout.
- Terraform controls cloud resources and service wiring.

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:**
- Chosen technologies are compatible and production-proven together: Nx workspace, React + Vite frontend, Fastify backend, Prisma + PostgreSQL, MUI, TanStack Query, Docker, GitHub Actions, Terraform, and GCP targets.
- No architectural contradictions were identified between stack selection, deployment flow, and implementation boundaries.

**Pattern Consistency:**
- Naming, API format, and persistence patterns align with the selected stack.
- Consistency rules enforce predictable behavior across frontend, backend, data, and delivery workflows.
- Conventional Commits requirement integrates with multi-agent collaboration and CI review discipline.

**Structure Alignment:**
- The directory tree and boundaries support all selected decisions.
- Service boundaries (route -> service -> repository) align with backend stack and validation/error rules.
- Frontend feature and API client structure align with MUI + TanStack Query patterns.

### Requirements Coverage Validation ✅

**Epic/Feature Coverage:**
- All defined epics are architecturally mapped:
  - Foundation and setup
  - Core API and persistence
  - Core UX flows
  - Quality/readiness concerns

**Functional Requirements Coverage:**
- CRUD requirements are directly supported by REST structure, Prisma model strategy, and UI feature organization.
- Error handling and state consistency requirements are covered by explicit response/error envelope and frontend loading/error conventions.

**Non-Functional Requirements Coverage:**
- Performance: lightweight stack, Vite build pipeline, and query-driven state handling.
- Reliability/durability: PostgreSQL with controlled migrations and deployment sequencing.
- Maintainability/extensibility: clear layering, Nx workspace boundaries, and deferred-path decisions documented.
- Accessibility: **WCAG 2.2 AA**-aligned expectations for `web` are captured under **Accessibility** (keyboard, semantics, async feedback, lint + axe automation, manual smoke).

### Implementation Readiness Validation ✅

**Decision Completeness:**
- Critical implementation decisions are documented and ready to execute.
- Deferred items are explicitly marked as post-MVP to avoid ambiguity.

**Structure Completeness:**
- Complete project tree with concrete files/directories is defined.
- Integration boundaries and flow points are documented.

**Pattern Completeness:**
- Conflict-prone areas (naming, formatting, structure, process, commits) are covered with enforceable rules and examples.

### Gap Analysis Results

**Critical Gaps:** None identified.

**Important Gaps (intentionally deferred):**
- Authentication/authorization model
- Hosted OpenAPI spec publishing and versioning workflow (beyond local `/docs`)
- Rate limiting and advanced API hardening
- Expanded observability and alerting strategy

**Nice-to-Have Gaps:**
- Additional shared libs once implementation reveals reuse hotspots
- Extended release automation/reporting
- Formal external **WCAG** audit or VPAT-style evidence (beyond lint, axe, and manual smoke)

### Validation Issues Addressed

- Consolidated API prefix consistency rule (`/api/todos`) to avoid route drift.
- Enforced single persistence path through Prisma repositories to prevent mixed data-access approaches.
- Added Conventional Commits as a consistency rule to improve cross-agent delivery quality.

### Architecture Completeness Checklist

**✅ Requirements Analysis**
- [x] Project context analyzed
- [x] Scale/complexity assessed
- [x] Constraints and cross-cutting concerns identified

**✅ Architectural Decisions**
- [x] Core stack and boundaries documented
- [x] Integration and deployment model defined
- [x] Deferred decisions explicitly tracked

**✅ Implementation Patterns**
- [x] Naming/format/structure conventions defined
- [x] Communication and process rules documented
- [x] Enforcement guidance included

**✅ Project Structure**
- [x] Complete directory tree specified
- [x] Requirement-to-structure mapping completed
- [x] Integration points and data flow documented

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION

**Confidence Level:** High

**Key Strengths:**
- Cohesive, modern full-stack architecture with clear boundaries
- Strong consistency rules for multi-agent implementation
- Concrete project structure and deployment path
- Explicit MVP scope control with deferred enhancements tracked

**Areas for Future Enhancement:**
- Authentication and authorization architecture expansion
- API governance (OpenAPI publishing and stricter runtime policies)
- Observability and operational maturity layers

### Implementation Handoff

**AI Agent Guidelines:**
- Follow architectural decisions and patterns as the default source of truth.
- Keep route/service/repository and web feature/API-client boundaries intact.
- Preserve response envelope and naming conventions consistently.
- Use Conventional Commits for all implementation commits.
- Maintain **root `README.md`** setup instructions and the **AI integration log** (`_bmad-output/implementation-artifacts/ai-integration-log.md`) as described under **Repository documentation and AI traceability**.

**First Implementation Priority:**
- Execute workspace scaffolding and initial app generation commands from the Starter section, then establish Prisma schema + first migration before feature coding.

## Test Strategy

### Goals

- Prove PRD FR-1 through FR-6 with fast feedback loops.
- Keep tests aligned with Nx project boundaries (`web`, `api`) and repository layering.
- Gate merges with CI: lint, unit/integration tests, **coverage thresholds** (see below), and build targets.

### Tooling decisions (pinned)

These are the default test tools for this repo unless a later ADR explicitly changes them:

- **Monorepo test orchestration:** Nx test targets (`nx test web`, `nx test api`, plus affected runs in CI).
- **`apps/web` unit/component tests:** **Vitest** + **React Testing Library** + **jsdom**; **@axe-core/react** (or **vitest-axe**) for automated accessibility regression on key mounted trees.
- **`apps/web` API mocking (hook tests):** **MSW** (preferred) or an equivalent HTTP mock layer.
- **`apps/web` E2E:** **Playwright** (matches Nx React app generator default when enabled); **@axe-core/playwright** for journey-level scans when E2E is wired.
- **`apps/api` unit/integration tests:** **Vitest** (Node test environment) + **Fastify `inject`** for HTTP-level integration tests.
- **`apps/api` database tests:** real **PostgreSQL** via local **Docker Compose** (or a CI service container), with Prisma migrations applied before suites.
- **Coverage:** **Vitest `v8` coverage** for both `web` and `api` (consistent tooling and reporting). Enforce **minimum 70% meaningful code coverage** per app on PR/mainline CI (see Cross-Cutting Test Rules for what counts as meaningful and exclusions).

Generator alignment is already reflected in the **Initialization Commands** under `## Starter Template Evaluation` (canonical copy).

### Test Pyramid (MVP)

1. **Unit tests (largest share):** pure logic, Zod schemas, service rules, small UI components.
2. **Integration tests (medium):** Fastify routes with real Prisma + PostgreSQL (or test DB) via `fastify.inject`.
3. **End-to-end tests (smallest, high value):** critical user journeys (list, create, toggle, delete, error states) using **Playwright** against a running stack (local Compose or ephemeral CI environment).

### Backend (`apps/api`) Testing

- **Test runner:** **Vitest** for `apps/api` unit and integration tests (Nx `test` target).
- **Repositories:** test Prisma queries against a disposable database schema (migrate up before suite; truncate between tests or use transactions where practical).
- **Services:** unit test business rules with repositories mocked or using lightweight fakes.
- **Routes:** integration tests assert HTTP status, response envelope shape (`{ data }` / `{ error }`), and persistence side effects via repository/DB assertions.
- **Migrations:** verify `prisma migrate deploy` succeeds in CI against a fresh database at least on mainline pipelines (smoke job).

### Frontend (`apps/web`) Testing

- **Test runner:** **Vitest** for `apps/web` unit tests (Nx `test` target).
- **Components:** React Testing Library for presentational components (empty/loading/error states, completed styling).
- **Hooks / Query integration:** test query hooks with MSW (or equivalent) to mock `/api/todos` responses and assert cache invalidation behavior.
- **E2E:** **Playwright** for the four core flows, executed via Nx `e2e` targets for the `web` project.

### Cross-Cutting Test Rules

- **Naming:** follow `*.spec.ts` / `*.spec.tsx` conventions already defined in patterns.
- **Determinism:** avoid time-based flake; if asserting `createdAt`, freeze clock or assert shape instead of exact wall clock.
- **Data setup:** prefer factories/builders for todos rather than duplicating JSON literals across tests.
- **Coverage targets:** **≥ 70% meaningful code coverage** per project (`web`, `api`) on coverage-enabled test runs. Use **statements** (or **lines**, but pick one metric per repo and keep it consistent in Vitest `coverage.thresholds`). **Meaningful** means coverage is computed only over **application logic** under each app’s `src/` tree, with **`coverage.exclude`** (or equivalent) omitting tests, mocks, pure config, and **generated** artifacts (e.g. Prisma client output if generated under the tree). **Anti-gaming:** do not add hollow tests whose only purpose is to touch lines without asserting behavior; reviewers treat suspicious coverage-only changes like any other low-value diff. **Still required:** every new route and every new mutation path must have at least one test that asserts real outcomes (status, envelope, persistence, or UI behavior), even where the global percentage already passes.

### CI Gates

- **Required on PR:** `nx` lint + `nx test` for affected projects (**Vitest** for both `web` and `api`), plus **`nx test` with coverage** (or a dedicated coverage target) for each **affected** `web` / `api` change such that **≥ 70% meaningful** thresholds pass, plus `nx build` for `web` and `api` packaging paths used in deploy.
- **E2E gating (recommended once stable):** `nx e2e web` (Playwright) against a Compose-backed stack on mainline or nightly schedules; include **axe** scans in those suites when practical so regressions fail CI rather than only manual QA.
- **Optional nightly:** full workspace test sweep and E2E against Compose stack.

### Definition of Done (Testing)

- Each story ships with tests at the lowest practical layer (unit vs integration vs E2E).
- Error paths have at least one automated test where user-visible behavior changes.
- **`web` UI changes:** meet **Accessibility** section rules (keyboard path, names, semantics); new interactive surfaces covered by **jsx-a11y** clean run and **axe** on the affected tree or E2E path where the team has wired automation.
- No merge without green CI for required gates (including coverage when those projects are affected).

# Epics and Stories - Todo App (MVP)

## Document Control
- Source PRD: `_bmad-output/planning-artifacts/todo-app-prd.md`
- Normative architecture: `_bmad-output/planning-artifacts/architecture.md` (stack, API shape, testing, accessibility, CI, documentation)
- Date: 2026-04-28
- Status: Draft v2

## Planning Principles
- Keep scope strictly within MVP non-goals.
- Deliver user-visible value in small, testable increments.
- Maintain clean separation of frontend UI and backend API concerns.

## Epic Overview

### Epic 1 - Foundation and Project Setup
Establish a stable technical baseline for a full-stack Todo app with clear conventions and basic quality guardrails.

### Epic 2 - Core Todo API and Persistence
Implement a minimal, reliable backend CRUD API with durable storage for todo entities.

### Epic 3 - Core Todo UX and Frontend Flows
Implement the responsive frontend experience for viewing, creating, completing, and deleting todos.

### Epic 4 - Quality, Error Handling, and MVP Readiness
Harden the app with error states, reliability checks, automated quality gates (tests, coverage, CI, optional E2E), deploy baseline per architecture, and release-readiness validation against PRD success criteria.

### Epic 5 - Quality, DX, API Contract, and PRD Compliance Hardening
Close tooling and contract gaps (**5.1–5.3**), then produce **PRD traceability, metadata UX, responsive/session/UAT evidence**, optional **Compose full-stack parity**, and a **stronger E2E baseline** (**5.4–5.10**). Implementation artifacts: `_bmad-output/implementation-artifacts/5-*.md` and `sprint-status.yaml`.

## Detailed Stories

## Epic 1 - Foundation and Project Setup

### Story 1.1 - Initialize Full-Stack Project Structure
As a developer, I want a clear frontend/backend project structure so implementation can proceed consistently.

**Acceptance Criteria**
- Repository is an **Nx** monorepo with **`apps/web`** (React + Vite + MUI) and **`apps/api`** (Fastify), matching the **Initialization Commands** in `architecture.md` (including **Vitest** for both apps and **Playwright** for `web` E2E).
- **Docker Compose** provides **PostgreSQL** for local development; API can run against it with documented `DATABASE_URL`.
- Shared conventions for scripts, environment configuration, and run commands are defined (Nx targets preferred over ad-hoc scripts).
- **Root `README.md`** matches **Repository documentation and AI traceability** in `architecture.md`: `.nvmrc`, install, Compose, **`.env.example`**, Prisma migrate/generate, common **`nx serve` / `nx test` (with coverage)** / `nx e2e web` / `nx build`, and links to **`_bmad-output/planning-artifacts/`** (PRD, this epics doc, architecture).
- **`_bmad-output/implementation-artifacts/`** exists when agent-heavy implementation starts; **`ai-integration-log.md`** is created per architecture (append-only log for substantive AI-assisted chunks).

**Dependencies**
- None

### Story 1.2 - Define Todo Domain Contract
As a developer, I want an explicit Todo schema and API contract so frontend/backend integration is predictable.

**Acceptance Criteria**
- Todo entity fields are defined: `id`, `description`, `completed`, `createdAt` (aligned with Prisma + PRD; DB columns **`snake_case`**, API **`camelCase`** with `@map` as in `architecture.md`).
- CRUD contracts are documented under base path **`/api/todos`** with stable **JSON envelopes**: success **`{ "data": ... }`**, error **`{ "error": { "code", "message", "details?" } }`**, HTTP status conventions (4xx client, 5xx server).
- Validation rules for todo description are defined (required and short text), enforced with **Zod at the route boundary** on the API.

**Dependencies**
- Story 1.1

### Story 1.3 - Basic App Health and Error Conventions
As a developer, I want baseline logging and error response conventions so failures are debuggable and UX-safe.

**Acceptance Criteria**
- Backend returns structured error responses for expected failures (stable **`error.code`**, user-safe **`message`**, no raw stack traces to clients).
- Frontend error handling contract is aligned with backend **error envelope**; **TanStack Query** is the mechanism for todo server state (no ad-hoc `fetch` in feature components).
- **CORS** policy documented for browser access (allowlist deployed `web` origins as in `architecture.md`).
- Basic **structured logging** for the API is documented (stable keys such as `event`, `requestId`, `route`, `statusCode` per architecture).

**Dependencies**
- Story 1.2

## Epic 2 - Core Todo API and Persistence

### Story 2.1 - Implement List Todos Endpoint
As a user, I want to retrieve my todos when the app loads so I can see my tasks immediately.

**Acceptance Criteria**
- `GET` list endpoint returns persisted todos in stable order.
- Response includes all required Todo fields.
- Empty dataset returns successful empty list.

**Dependencies**
- Story 1.2

### Story 2.2 - Implement Create Todo Endpoint
As a user, I want to add a new todo so I can capture tasks quickly.

**Acceptance Criteria**
- `POST` create endpoint validates description and persists new todo.
- Created response includes generated `id`, `createdAt`, and default `completed=false`.
- Invalid input returns clear validation error.

**Dependencies**
- Story 2.1

### Story 2.3 - Implement Update Completion Endpoint
As a user, I want to mark tasks complete or active so I can track progress.

**Acceptance Criteria**
- Update endpoint toggles `completed` state for an existing todo.
- Non-existent todo id returns not-found error.
- Updated todo is returned in response.

**Dependencies**
- Story 2.2

### Story 2.4 - Implement Delete Todo Endpoint
As a user, I want to remove todos I no longer need so my list stays relevant.

**Acceptance Criteria**
- Delete endpoint removes todo by id.
- Non-existent todo id returns not-found error.
- Deleted todo is no longer returned by list endpoint.

**Dependencies**
- Story 2.3

### Story 2.5 - Ensure Persistence Durability Across Sessions
As a user, I want my todos to remain after refresh and restart so I trust the app.

**Acceptance Criteria**
- Todos survive browser refresh and backend restart scenarios as designed.
- CRUD operations preserve data consistency without conflicting states.
- Basic persistence behavior is documented.

**Dependencies**
- Stories 2.1 to 2.4

## Epic 3 - Core Todo UX and Frontend Flows

### Story 3.1 - Build Todo List View with Empty and Loading States
As a user, I want a clear initial screen so I understand app state immediately.

**Acceptance Criteria**
- App fetches and renders todo list on initial load.
- Empty state is shown when there are no todos.
- Loading state is shown during fetch.
- Layout works on desktop and mobile widths.

**Dependencies**
- Story 2.1

### Story 3.2 - Build Add Todo Interaction
As a user, I want to add todos from the UI so I can manage tasks without friction.

**Acceptance Criteria**
- User can submit a new todo from input control.
- Successful creation updates list immediately.
- Invalid input shows clear inline or contextual feedback.

**Dependencies**
- Story 3.1, Story 2.2

### Story 3.3 - Build Completion Toggle Interaction
As a user, I want visual completion controls so I can track done vs active tasks.

**Acceptance Criteria**
- User can toggle completion state from list item UI.
- Completed items are visually distinct from active items.
- UI reflects updates quickly and remains consistent after response.

**Dependencies**
- Story 3.2, Story 2.3

### Story 3.4 - Build Delete Todo Interaction
As a user, I want to remove tasks from UI so my list stays focused.

**Acceptance Criteria**
- User can delete a todo from list item UI.
- Todo disappears from list after successful deletion.
- Failure state communicates issue without breaking list interactions.

**Dependencies**
- Story 3.3, Story 2.4

### Story 3.5 - Accessibility Baseline for Todo Flows
As a user relying on keyboard or assistive technology, I want the core todo experience to be perceivable and operable so the app is usable without a mouse alone.

**Acceptance Criteria**
- Core flows (list, add, toggle, delete, error recovery) are **fully keyboard-operable** with **visible focus**; semantics follow **Accessibility** in `architecture.md` (**WCAG 2.2 Level AA** intent: list/listitem or equivalent, completion state not conveyed by color alone, icon-only actions named).
- Loading and error UI expose async status to assistive tech (e.g. **`aria-live`** / **`role="alert"`** where appropriate per architecture).
- **`eslint-plugin-jsx-a11y`** is enabled for `apps/web` with team-agreed severity; violations fixed or explicitly justified in PR.
- **Automated a11y regression:** **`@axe-core/react`** (or **vitest-axe**) on mounted **todo shell** / critical components; add **`@axe-core/playwright`** on core E2E journeys when Playwright suite exists.
- **Manual smoke** documented in release checklist: keyboard-only pass + one screen reader spot-check (VoiceOver or NVDA) on the core path.

**Dependencies**
- Story 3.4 (extend with **`@axe-core/playwright`** once Story **4.4** adds the Playwright baseline)

## Epic 4 - Quality, Error Handling, and MVP Readiness

### Story 4.1 - End-to-End Error State Coverage
As a user, I want graceful error handling so failures do not block core task flow.

**Acceptance Criteria**
- Frontend shows understandable error states for list/create/update/delete failures.
- Retry or recovery path is available where appropriate.
- No uncaught errors break core navigation or interaction flow.

**Dependencies**
- Stories 3.1 to 3.4, Story 1.3

### Story 4.2 - Validate Performance and Responsiveness Baseline
As a stakeholder, I want responsive interactions so the app feels fast for normal usage.

**Acceptance Criteria**
- Core interactions (list refresh, add, toggle, delete) are perceptibly quick in local testing.
- No major UI lag for personal-scale todo volumes.
- Performance observations are captured in release notes/checklist.

**Dependencies**
- Stories 2.1 to 2.5, Stories 3.1 to 3.4

### Story 4.4 - CI, Coverage, and E2E Baseline
As a team, I want automated quality gates so regressions are caught early and merges match the architecture test strategy.

**Acceptance Criteria**
- **GitHub Actions** (or equivalent) workflow runs on PR: **lint**, **`nx test`** with **Vitest** for affected **`web`** and **`api`**, **`nx build`** for deploy-relevant paths, per **CI Gates** in `architecture.md`.
- **Coverage:** **`nx test` with coverage** (or dedicated target) enforces **≥ 70% meaningful** thresholds per app when `web` or `api` is affected, using **Vitest `v8`** and exclusions described in architecture (no hollow coverage gaming).
- **Playwright** E2E project for **`web`** exercises core journeys (list, create, toggle, delete, at least one error path); **axe** scans included when suite is stable (PR or nightly per architecture).
- **`prisma migrate deploy`** smoke against a fresh database runs on an agreed cadence (e.g. mainline), per architecture **Backend Testing** / migration notes.

**Dependencies**
- Stories 2.1 to 2.4, Stories 3.1 to 3.4, Stories 1.1, 2.5 (for meaningful **`prisma migrate deploy`** smoke against a real schema)

### Story 4.5 - Deploy and Infrastructure Baseline (GCP)
As a team, I want a documented path from build to running services so MVP matches the architecture deployment model.

**Acceptance Criteria**
- **Terraform** under **`infra/terraform`** (or documented equivalent) provisions baseline GCP pieces from `architecture.md` (e.g. Artifact Registry, Cloud Run, IAM wiring) with a short **`infra/terraform/README.md`** for plan/apply and required variables.
- **CI/CD** builds container image for **`api`**, pushes to registry, runs **`prisma migrate deploy`** before rollout, deploys **`api`** (and **`web`** static hosting or Cloud Run as chosen) without undocumented manual-only steps.
- Secrets and env handling follow architecture (**`DATABASE_URL`**, no secrets in repo or AI log).

**Dependencies**
- Story 4.4, Story 2.5

### Story 4.3 - MVP Acceptance and Release Readiness Check
As a team, I want to verify PRD success metrics so we can confidently call MVP complete.

**Acceptance Criteria**
- All PRD functional requirements (FR-1 to FR-6) are mapped to implemented stories.
- **`architecture.md` compliance:** API prefix **`/api/todos`**, response envelopes, **Vitest-only** tests, **Playwright** E2E policy, **≥70% meaningful coverage**, **Accessibility** / **jsx-a11y** + **axe** baseline, **Conventional Commits**, **README** + **AI integration log** expectations are satisfied or explicitly documented as deferred with rationale.
- Non-goals remain out of scope in delivered MVP.
- Demo walkthrough confirms core actions require no onboarding.
- Known issues and post-MVP backlog items are documented.

**Dependencies**
- Stories 4.1, 4.2, 4.4, 4.5, Story 3.5

## Epic 5 - Quality, DX, API Contract, and PRD Compliance Hardening

### Story 5.1 - Add ESLint Target for API
As a team, I want ESLint on `apps/api` so CI and local lint cover the API.

**Acceptance Criteria** — See `_bmad-output/implementation-artifacts/5-1-add-eslint-target-for-api.md`.

**Dependencies** — Epics 1–4 baseline.

### Story 5.2 - Add MSW Baseline for Web Hook Tests
As a developer, I want MSW for TanStack Query hook tests so client tests match API shapes.

**Acceptance Criteria** — See `5-2-add-msw-baseline-for-web-hook-tests.md`.

**Dependencies** — Story 5.1 (recommended), stable web API client.

### Story 5.3 - Expose OpenAPI Docs for Fastify API
As an integrator, I want OpenAPI + Swagger UI (gated) so the HTTP contract is discoverable.

**Acceptance Criteria** — See `5-3-expose-openapi-docs-for-fastify-api.md`.

**Dependencies** — Epic 2 CRUD stable.

### Story 5.4 - PRD Compliance Matrix + Evidence
As a release owner, I want one matrix mapping every PRD requirement to evidence and gap follow-ups.

**Acceptance Criteria**
- Create `_bmad-output/implementation-artifacts/prd-compliance-matrix.md`.
- Every PRD requirement tagged `met` / `partial` / `missing`.
- `met` / `partial` rows include concrete file references; `partial` / `missing` include proposed follow-up.
- Document ends with a final release-readiness **blocker list**.

**Dependencies** — Story 4.3 (readiness context); normative PRD.

### Story 5.5 - PRD Metadata (`createdAt`) UX Completion
As a user, I want creation time reflected in API and UI (display or sort) per PRD metadata wording.

**Acceptance Criteria**
- `createdAt` consistently present in todo API responses.
- UI visibly renders `createdAt` **or** uses it in sorting (e.g. newest-first); choice documented.
- Tests cover the behavior; README notes metadata behavior.

**Dependencies** — Stories 2.x, 3.x list flows.

### Story 5.6 - PRD Mobile / Responsive Evidence
As a stakeholder, I want a written report proving desktop and mobile viewports for core flows.

**Acceptance Criteria**
- Add `_bmad-output/implementation-artifacts/mobile-responsiveness-report.md`.
- Validate at minimum **375px**, **768px**, and desktop; record list/add/toggle/delete/error outcomes.
- Final pass/fail plus defects and remediation plan.

**Dependencies** — Story 3.x UI complete.

### Story 5.7 - PRD Refresh / Session Stability Evidence
As an operator, I want expected vs actual outcomes for refresh, API restart, and Compose down vs down -v.

**Acceptance Criteria**
- Add `_bmad-output/implementation-artifacts/session-durability-report.md` with scenarios and expected vs actual.
- README links to the report.

**Dependencies** — Story 2.5 persistence narrative.

### Story 5.8 - PRD UAT Script (No-Onboarding Success)
As QA/PM, I want a scripted UAT for core flows including error recovery.

**Acceptance Criteria**
- Add `_bmad-output/implementation-artifacts/uat-core-flows.md`.
- Scenario: open app → list → create → complete → delete → error recovery; each step has expected outcome.
- Final verdict on complete, usable product feel for MVP.

**Dependencies** — Stories 3.x, 4.1 error UX.

### Story 5.9 - Docker Compose Full App Parity (Optional)
As a developer, I want Compose profiles for Postgres + api + web, healthchecks, and a multi-stage web Dockerfile.

**Acceptance Criteria**
- `docker-compose.yml` uses **profiles** for full stack; healthchecks on services.
- `apps/web/Dockerfile` multi-stage; README documents `docker compose up` full startup.

**Dependencies** — Stories 1.1, 4.5 patterns; optional if team prioritizes Nx-only dev.

### Story 5.10 - E2E Baseline to 5+ Tests
As a team, I want at least five Playwright journeys: create, complete, delete, empty state, error handling; all pass in CI.

**Acceptance Criteria**
- `apps/web-e2e` has ≥5 tests covering the listed journeys.
- CI green.

**Dependencies** — Story 4.4 E2E baseline.

## Suggested Delivery Order
1. Story 1.1
2. Story 1.2
3. Story 1.3
4. Story 2.1
5. Story 2.2
6. Story 3.1
7. Story 3.2
8. Story 2.3
9. Story 3.3
10. Story 2.4
11. Story 3.4
12. Story 3.5
13. Story 2.5
14. Story 4.4
15. Story 4.1
16. Story 4.2
17. Story 4.5
18. Story 4.3
19. Story 5.1 → 5.3 (tooling / contract; order flexible)
20. Story 5.4 (compliance matrix — informs 5.5–5.8 evidence rows)
21. Stories 5.5–5.8 (metadata, mobile report, session report, UAT — parallel where possible)
22. Story 5.10 (E2E expansion; may parallel 5.6–5.8)
23. Story 5.9 (Compose parity — optional / last if bandwidth)

## Traceability Snapshot (PRD to Stories)
- FR-1 List Todos -> Stories 2.1, 3.1
- FR-2 Create Todo -> Stories 2.2, 3.2
- FR-3 Update Completion -> Stories 2.3, 3.3
- FR-4 Delete Todo -> Stories 2.4, 3.4
- FR-5 API CRUD -> Stories 2.1, 2.2, 2.3, 2.4
- FR-6 Error Handling -> Stories 1.3, 4.1
- NFR Performance -> Story 4.2
- NFR Reliability/Durability -> Story 2.5, Story 4.3
- NFR Maintainability/Extensibility -> Stories 1.1, 1.2, 1.3
- NFR Accessibility (architecture) -> Story 3.5, Story 4.4 (E2E + axe), Story 4.3 (readiness)
- Architecture test strategy (Vitest, coverage, Playwright) -> Stories 1.1, 4.4, 4.3
- Architecture deploy/infra (Docker, GHA, Terraform, GCP) -> Stories 1.1, 4.4, 4.5, 4.3
- PRD compliance / evidence / metadata / responsive / session / UAT -> Stories 5.4, 5.5, 5.6, 5.7, 5.8
- PRD-adjacent full-stack Compose parity -> Story 5.9 (optional)
- E2E depth (≥5 journeys) -> Story 5.10

## Architecture alignment summary
Epic boundaries match **`architecture.md`** feature-to-structure mapping (Foundation → `apps/*` + tooling; API → `apps/api` + Prisma; UX → `apps/web` + TanStack Query + MUI; Quality → CI, tests, coverage, E2E, deploy, release). Stories **3.5**, **4.4**, and **4.5** close gaps that existed when stories only reflected the PRD. If MVP intentionally **excludes** cloud deploy, treat **4.5** as deferred in **4.3** with an explicit ADR-style note in-repo—otherwise implement per architecture.

## Notes
- **Normative technical source:** `_bmad-output/planning-artifacts/architecture.md` (keep stories and implementation aligned; update this doc when architecture ADRs change).
- **Implementation readiness:** run **`IR`** (implementation readiness) when your process requires sign-off after UX + architecture are stable.

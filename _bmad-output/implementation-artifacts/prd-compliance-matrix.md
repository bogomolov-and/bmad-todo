# PRD compliance matrix — nf-todo MVP

**Normative PRD:** [`todo-app-prd.md`](../planning-artifacts/todo-app-prd.md) (Draft v1, 2026-04-25)  
**Purpose:** Single traceability view: each PRD requirement → **met** / **partial** / **missing** (or **N/A** for explicit exclusions), with **evidence paths** and **follow-ups** where gaps exist.  
**Related:** [`architecture-alignment-summary.md`](./architecture-alignment-summary.md), [`mvp-release-readiness.md`](./mvp-release-readiness.md) §1–2, [`todo-app-epics-and-stories.md`](../planning-artifacts/todo-app-epics-and-stories.md).

**Legend**

| Status | Meaning |
|--------|---------|
| **met** | Implemented; evidence listed. |
| **partial** | Substantially met; gap is narrow and has a proposed follow-up (often a planned story). |
| **missing** | Not implemented and not an accepted PRD exclusion. |
| **N/A** | PRD **non-goal** or out-of-product scope; verify intentionally absent. |

### Scope of this matrix (PRD sections not given implementable rows)

| PRD section | Treatment |
|-------------|-----------|
| **§1** Problem, **§2** Vision, **§5** Target user | **N/A** for implementation traceability — product context; behavior is covered by goals (§3) and FR/UX rows. |
| **§14** Delivery recommendation | **Out of scope** — process guidance (“run CE / IR”), not a product requirement. |

At this date, **no** PRD-scoped requirement in §3–§13 is classified **`missing`**; remaining **`partial`** rows are in **§7** (PRD open questions), not unimplemented product behavior.

---

## 1. Product goals (PRD §3)

| ID | PRD text (abridged) | Status | Evidence | Follow-up (partial / missing) |
|----|---------------------|--------|----------|-------------------------------|
| G-1 | Create, view, complete, delete with **no onboarding** | **met** | Empty state + core flows — [`todo-list-screen.tsx`](../../apps/web/src/features/todos/todo-list-screen.tsx), [`todo-add-form.tsx`](../../apps/web/src/features/todos/todo-add-form.tsx), [`todo-list-item.tsx`](../../apps/web/src/features/todos/todo-list-item.tsx); demo — [`mvp-release-readiness.md`](./mvp-release-readiness.md) §4; **scripted UAT + verdict** — [`uat-core-flows.md`](./uat-core-flows.md). | Re-run / amend UAT when primary copy or routes change materially. |
| G-2 | Responsive UI with **immediate visual feedback** | **met** | MUI + mutations disable/retry — list screen, [`todo-list-item.tsx`](../../apps/web/src/features/todos/todo-list-item.tsx); TanStack Query hooks under `apps/web/src/features/todos/use-*.ts`; viewport evidence — [`mobile-responsiveness-report.md`](./mobile-responsiveness-report.md). | Re-run report when layout or interaction timing changes materially. |
| G-3 | **Persist** across refreshes and sessions | **met** | Postgres + Prisma — [`apps/api/README.md`](../../apps/api/README.md) persistence; [`apps/api/src/services/todos.service.ts`](../../apps/api/src/services/todos.service.ts); Story **2-5**; formal report — [`session-durability-report.md`](./session-durability-report.md). | Re-run report when persistence or fetch contract changes. |
| G-4 | **Maintainable / extensible** codebase | **met** | Nx monorepo, layered `web`/`api`, [`architecture.md`](../planning-artifacts/architecture.md), OpenAPI — [`apps/api/src/openapi/route-schemas.ts`](../../apps/api/src/openapi/route-schemas.ts) | Keep matrix updated when architecture changes (maintainer note in `architecture-alignment-summary.md` §6). |

---

## 2. User experience requirements (PRD §6)

| ID | PRD text (abridged) | Status | Evidence | Follow-up |
|----|---------------------|--------|----------|-----------|
| UX-1 | On first load: list or **clear empty state** | **met** | [`todo-list-screen.tsx`](../../apps/web/src/features/todos/todo-list-screen.tsx); [`todo-list-screen.spec.tsx`](../../apps/web/src/features/todos/todo-list-screen.spec.tsx) | — |
| UX-2 | Add todo with **short text** description | **met** | Zod + API — [`apps/api/src/schemas/todo.schemas.ts`](../../apps/api/src/schemas/todo.schemas.ts); form — [`todo-add-form.tsx`](../../apps/web/src/features/todos/todo-add-form.tsx) | — |
| UX-3 | Mark complete/incomplete with **obvious visual** differentiation | **met** | Checkbox + **Done** chip — [`todo-list-item.tsx`](../../apps/web/src/features/todos/todo-list-item.tsx); [`todo-completion-toggle.spec.tsx`](../../apps/web/src/features/todos/todo-completion-toggle.spec.tsx) | — |
| UX-4 | **Delete** safely and quickly | **met** | `DELETE` + dedicated per-row delete control (explicit action, no bulk-delete footgun) — [`todos.ts`](../../apps/api/src/app/routes/api/todos.ts); [`use-delete-todo.ts`](../../apps/web/src/features/todos/use-delete-todo.ts), [`todo-list-item.tsx`](../../apps/web/src/features/todos/todo-list-item.tsx) | — |
| UX-5 | **Loading and error** states for async ops | **met** | List loading/error + Retry — `todo-list-screen.tsx`; row errors — `todo-list-item.tsx`; E2E — [`apps/web-e2e/src/todo-flows.spec.ts`](../../apps/web-e2e/src/todo-flows.spec.ts) | — |
| UX-6 | **Responsive** across desktop and mobile viewports | **met** | MUI layout — [`app.tsx`](../../apps/web/src/app/app.tsx); multi-viewport Playwright — [`mobile-viewports.spec.ts`](../../apps/web-e2e/src/mobile-viewports.spec.ts); report — [`mobile-responsiveness-report.md`](./mobile-responsiveness-report.md). | Re-run report when shell or list layout changes. |

---

## 3. Functional requirements (PRD §7)

| ID | PRD text (abridged) | Status | Evidence | Follow-up |
|----|---------------------|--------|----------|-----------|
| **FR-1** | List todos on load; each todo **id, description, completed, createdAt** | **met** | **API** returns all fields — [`todos.ts`](../../apps/api/src/app/routes/api/todos.ts), [`todo.schemas.ts`](../../apps/api/src/schemas/todo.schemas.ts); **UI** — description + completion + **Created** line (`<time dateTime="…">`) — [`todo-list-item.tsx`](../../apps/web/src/features/todos/todo-list-item.tsx), [`format-todo-created-at.ts`](../../apps/web/src/features/todos/format-todo-created-at.ts); docs — [`apps/web/README.md`](../../apps/web/README.md#todo-metadata-createdat). Raw **`id`** not shown in list (acceptable for MVP). | Optional: show **id** if product requires it. |
| **FR-2** | Create by short text; **appears immediately** after persistence | **met** | `POST` — `todos.ts`; `useCreateTodo` + invalidation — `apps/web/src/features/todos/`; specs — `todo-add-form.spec.tsx` | — |
| **FR-3** | Toggle active/completed; **visually distinguishable** | **met** | `PATCH` — `todos.ts`; toggle UX — `todo-list-item.tsx` | — |
| **FR-4** | Remove from list and **backend** | **met** | `DELETE` — `todos.ts`; `use-delete-todo.ts` + list update | — |
| **FR-5** | Backend **CRUD**; consistent contracts | **met** | `/api/todos` — [`apps/api/README.md`](../../apps/api/README.md) REST table; client [`http.ts`](../../apps/web/src/api/http.ts) | OpenAPI — [`apps/api/README.md`](../../apps/api/README.md) § OpenAPI; [`openapi/route-schemas.ts`](../../apps/api/src/openapi/route-schemas.ts). |
| **FR-6** | Client/server failures **graceful**; clear feedback | **met** | API — [`error-handler.ts`](../../apps/api/src/app/plugins/error-handler.ts); web — `http.ts`, `ApiError`, list **Retry** / row **Try again**; Story **4-1** artifact | — |

---

## 4. Non-functional requirements (PRD §8)

| ID | PRD text (abridged) | Status | Evidence | Follow-up |
|----|---------------------|--------|----------|-----------|
| **NFR-1** | Performance: near-instant; avoid lag for typical volumes | **met** | Story **4-2** artifact — [`4-2-validate-performance-and-responsiveness-baseline.md`](./4-2-validate-performance-and-responsiveness-baseline.md); readiness — [`mvp-release-readiness.md`](./mvp-release-readiness.md) | Revisit if PRD §13 numeric latency target is answered. |
| **NFR-2** | Reliability: consistent across **refresh/sessions**; no conflicting UI/backend state | **met** | Persistence README; Prisma + Query invalidation; [**`session-durability-report.md`**](./session-durability-report.md). | Re-run report when persistence or fetch contract changes. |
| **NFR-3** | Maintainability: straightforward architecture; **FE/BE separation** | **met** | `architecture.md`; `apps/web` vs `apps/api`; alignment summary §1–2 | — |
| **NFR-4** | Extensibility: **not block** future auth / multi-user | **met** | UUID ids, service layer, Prisma schema — [`apps/api/prisma/schema.prisma`](../../apps/api/prisma/schema.prisma) | Auth remains **out of scope** per PRD §4. |

---

## 5. Technical scope & success metrics (PRD §9–10)

| ID | PRD text (abridged) | Status | Evidence | Follow-up |
|----|---------------------|--------|----------|-----------|
| TS-1 | §9 FE responsive CRUD + BE persistence + minimal schema | **met** | Stack per `architecture.md`; single `todos` table — `schema.prisma` | — |
| SM-1 | Core actions **without guidance** | **met** | Demo — `mvp-release-readiness.md` §4; E2E — [`todo-flows.spec.ts`](../../apps/web-e2e/src/todo-flows.spec.ts); **UAT script + Pass verdict** — [`uat-core-flows.md`](./uat-core-flows.md). | Update UAT when UX copy changes. |
| SM-2 | State **stable** across refreshes/sessions | **met** | Same evidence as **NFR-2** — [`session-durability-report.md`](./session-durability-report.md); **`apps/api/README.md`** persistence. | Re-run when UX or storage model changes. |
| SM-3 | **Clear** status / empty / loading / error | **met** | UX rows above; a11y — `todo-a11y.spec.tsx`, Playwright axe in `todo-flows.spec.ts` | — |
| SM-4 | MVP feels **complete and usable** within minimal scope | **met** | **4-3** readiness — `mvp-release-readiness.md`; explicit **UAT verdict (Pass)** for MVP scope — [`uat-core-flows.md`](./uat-core-flows.md). | Distinct **stakeholder / PM sign-off** remains team process outside this matrix. |

---

## 6. PRD non-goals (§4) — verification

| Topic | Status | Notes |
|-------|--------|-------|
| Auth, collaboration, prioritization/dates/notifications, advanced filtering/tags/analytics | **N/A** | Intentionally absent; see PRD §4 and [`mvp-release-readiness.md`](./mvp-release-readiness.md) §3. |

---

## 7. Assumptions, risks, open questions (PRD §11–13)

| ID | Topic | Status | Evidence / follow-up |
|----|-------|--------|----------------------|
| A-1 | §11 Assumptions (single-user, low/moderate load, basic logging) | **met** | Single-tenant API; structured logging — [`apps/api/README.md`](../../apps/api/README.md) logging; [`main.ts`](../../apps/api/src/main.ts) |
| R-1 | §12 Risks (scope creep, state inconsistency, future auth) | **met** | Non-goals enforced; error envelope + Zod; extensible ids — alignment doc §3 |
| OQ-1 | §13 Open questions (optimistic undo, latency target, soft delete) | **partial** | Documented in PRD; **no** single ADR in-repo closing numeric SLA or soft-delete policy | PM/architecture decision when tightening post-MVP; not MVP blockers unless team elevates. |

---

## 8. Release readiness — **blocker list**

Actionable **P0** items that must be cleared before calling the MVP “shipped” against this matrix:

1. _(none at authoring time — aligns with [`mvp-release-readiness.md`](./mvp-release-readiness.md) §5 “P0 blockers: None documented”.)_

**Non-blocking follow-ups (quality / evidence):**

- Refresh E2E / evidence when primary UX copy or flows change — **11** Chromium journeys in **`web-e2e`** (Story **5-10**): [`todo-flows.spec.ts`](../../apps/web-e2e/src/todo-flows.spec.ts), [`mobile-viewports.spec.ts`](../../apps/web-e2e/src/mobile-viewports.spec.ts). Compose **full** profile — Story **5-9**; [README](../../README.md#full-stack-in-docker-compose-profile-full), [`docker-compose.yml`](../../docker-compose.yml).
- Optional architecture item: **nightly** CI — [`architecture-alignment-summary.md`](./architecture-alignment-summary.md) §2 (not PRD-required).

---

## 9. Maintainer note

When the PRD or major features change, update this matrix in the same PR as the behavior change, or immediately after merge. Prefer linking new evidence files here rather than duplicating long prose from `mvp-release-readiness.md`. PRD **§14** remains process guidance, not a row in this matrix.

**Last updated:** 2026-04-29 (CR **5-10**: UAT appendix Chromium-only note; story **5-10** closed.)

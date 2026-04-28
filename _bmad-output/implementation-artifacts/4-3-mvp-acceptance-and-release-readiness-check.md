# Story 4.3: MVP Acceptance and Release Readiness Check

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **team**,
I want **to verify PRD success metrics and architecture readiness**,
so that **we can confidently call the Todo MVP complete and release without hidden gaps**.

## Acceptance Criteria

1. **PRD functional traceability:** Every PRD functional requirement **FR-1 through FR-6** is mapped to **implemented story keys** (and, where useful, to concrete routes/UI surfaces). The mapping is recorded in-repo in a **single canonical artifact** (see Tasks). [Source: `todo-app-epics-and-stories.md` — Story 4.3; `todo-app-prd.md` — §7]

2. **`architecture.md` compliance:** The following are **verified against the current repo** and documented as **satisfied** with evidence (file path, workflow name, or command), **or** explicitly **deferred** with a one-line **rationale** (ADR-style sentence is enough—no new formal ADR file required unless you choose to add one under `_bmad-output/planning-artifacts/`):
   - API base path and todo resource prefix (**`/api/todos`**, health at **`/api/health`**).
   - JSON **success / error envelopes** (`data` / `error.code` + message pattern).
   - **Vitest** as unit/integration test runner for **`web`** and **`api`**; **Playwright** E2E policy for **`apps/web-e2e`**.
   - **≥ 70% meaningful statement coverage** on coverage-enabled runs (match each app’s **`vitest.config.*`** thresholds and **`coverage.include`** / **`coverage.exclude`** intent in `architecture.md`).
   - **Accessibility:** **`eslint-plugin-jsx-a11y`** on **`web`**; **Vitest + axe** on todo shell; **Playwright + `@axe-core/playwright`** on agreed journeys (see **`.github/workflows/ci.yml`**).
   - **Conventional Commits** expectation and **PR hygiene** (document current team practice; no need to rewrite git history).
   - **Root `README.md`** accuracy for setup, **Prisma** commands, **Nx** commands, **CI**, **deploy** (links to **`infra/terraform`**, **`deploy.yml`**).
   - **`_bmad-output/implementation-artifacts/ai-integration-log.md`**: exists, append-only pattern, no secrets (spot-check recent rows).
   - **Deploy / IaC:** **`infra/terraform/`** + **`infra/terraform/README.md`** + **`.github/workflows/deploy.yml`** + **`apps/api/Dockerfile`** align with **Infrastructure and Deployment** / **CI/CD** sections in `architecture.md` (or document defer if org pivots off GCP—see Dev Notes). [Source: `architecture.md` — Implementation Patterns, Enforcement, CI Gates, Infrastructure; epics **Architecture alignment summary**]

3. **Non-goals:** PRD **§4 Non-Goals** items remain **out of scope** in the delivered product (no auth, no multi-user lists, no prioritization/due dates/notifications, etc.). The readiness artifact **lists each bullet** and states **“not implemented by design”** or links to **post-MVP** if work accidentally exists. [Source: `todo-app-prd.md` — §4]

4. **Demo / success metrics:** A **short demo script** (numbered steps, **≤ 10 steps**) proves PRD **§10 Success Metrics** without onboarding text: first load / empty state → add → list refresh → toggle completion → delete → refresh persistence → at least **one** intentional error path (e.g. API down or wrong base URL) with recovery consistent with Story **4.1**. Suitable for a stakeholder **5-minute** walkthrough. [Source: `todo-app-prd.md` — §10; Story **4.1**]

5. **Known issues and backlog:** **Known issues** (bugs, sharp edges, env quirks) and **post-MVP backlog** (ordered bullets or table) are captured in the same canonical artifact; none are **P0** blockers without an explicit “ship anyway” decision sentence for MVP. [Source: `todo-app-epics-and-stories.md` — Story 4.3]

6. **Discoverability:** Root **`README.md`** links to the **canonical MVP readiness document** under **`_bmad-output/implementation-artifacts/`** (new section **“MVP release readiness”** or equivalent—one paragraph + link). [Source: `architecture.md` — Repository documentation]

7. **Verification:** From a clean clone (or your machine), document that the following succeed (copy actual command block into the readiness doc after you run them): **`npx nx run web:lint`**, **`npx nx run web:test --coverage`**, **`npx nx run api:test --coverage`** (with **`DATABASE_URL`** or **`CI`** set per **`apps/api`** tests), **`npx nx run-many -t build -p web,api`**, and **`terraform fmt -check`** on **`infra/terraform`** (or the Docker-based equivalent from **`infra/terraform/README.md`** if Terraform CLI is absent). **E2E** full suite is optional in this story’s local run if CI already gates it—state clearly whether you ran **`npx nx run web-e2e:e2e`** locally or relied on **`.github/workflows/ci.yml`**. [Source: `architecture.md` — CI Gates; Story **4.4** intelligence]

## Tasks / Subtasks

- [x] **AC1 — Canonical readiness document** (AC: 1, 2, 3, 4, 5, 7)
  - [x] Add **`_bmad-output/implementation-artifacts/mvp-release-readiness.md`** (name exact) as the **single canonical** checklist: title, date, owner optional, sections below.
  - [x] **§ FR traceability:** Table **FR-1 … FR-6** → **story key(s)** (use epics **Traceability Snapshot** as starting truth; adjust if implementation used different story splits—justify in footnote if so).
- [x] **AC2 — Architecture compliance matrix** (AC: 2, 7)
  - [x] In the same doc, a **matrix or checklist**: requirement (quoted short) → **Status** (Met / Deferred) → **Evidence** (path, workflow, or “see README §x”).
  - [x] Include **coverage** (threshold / coverage config: **`apps/web/vite.config.mts`** (Vitest section), **`apps/api/vitest.config.mts`**), **E2E + axe** (**`apps/web-e2e`**, **`.github/workflows/ci.yml`**), **CORS / env** pointers (**`.env.example`**, **`apps/api/README.md`**).
  - [x] **Deploy:** Summarize **Story 4.5** deliverables (`infra/terraform`, `deploy.yml`, Dockerfile, Secret Manager / OIDC docs)—**do not paste secrets**.
  - [x] If anything is **Deferred**, add **rationale** (e.g. “org has no GCP yet”—only if true; otherwise mark **Met**).
- [x] **AC3 — Non-goals** (AC: 3)
  - [x] Subsection **Non-goals (PRD §4):** mirror each PRD bullet with **Not implemented** / **Partial** (should be none for MVP) / **Post-MVP note**.
- [x] **AC4 — Demo script** (AC: 4)
  - [x] Subsection **Demo script (no onboarding):** numbered steps, local or staging URLs as placeholders, include **persistence** (refresh) and **error recovery** path.
- [x] **AC5 — Known issues & post-MVP** (AC: 5)
  - [x] Subsections **Known issues** and **Post-MVP backlog**; keep honest (lint debt, open PRD questions, etc.).
- [x] **AC6 — README link** (AC: 6)
  - [x] Update root **`README.md`** with a short **MVP release readiness** pointer to **`mvp-release-readiness.md`** (path relative from repo root).
- [x] **AC7 — PRD open questions (optional closure)** (AC: 2, 5)
  - [x] In **`mvp-release-readiness.md`**, add a small **“PRD §13 open questions”** subsection: for each open question, either **state the product decision** implied by current behavior (with code/test pointer) or **defer** to post-MVP with one line (no scope creep—documentation only).

## Dev Notes

### Epic and dependencies

- **Epic 4** — Story **4.3** closes the epic when marked **done** (together with retrospective optional). [Source: `todo-app-epics-and-stories.md` — Story 4.3; **Suggested Delivery Order** position **18** (after **4.5**)]
- **Depends on:** **4.1**, **4.2**, **4.4**, **4.5**, **3.5** — all **`done`** in `sprint-status.yaml` at story creation time.
- **Human follow-up after DS:** Set **`epic-4: done`** in **`sprint-status.yaml`** when the team accepts the MVP readiness doc (can be same PR as story implementation or immediately after **`[CR]`**).

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| API routes, envelopes, naming | `architecture.md` — API & Data Patterns, Naming |
| Testing, coverage, E2E, axe | `architecture.md` — Testing, CI Gates |
| Accessibility | `architecture.md` — Accessibility; Story **3.5** |
| Git, README, AI log | `architecture.md` — Git Workflow, Repository documentation |
| Deploy, Terraform, secrets | `architecture.md` — Infrastructure; Story **4.5** |

### PRD traceability snapshot (starting truth — verify in repo)

| FR | PRD summary | Epics mapping (verify) |
|----|-------------|-------------------------|
| FR-1 | List todos | 2.1, 3.1 |
| FR-2 | Create | 2.2, 3.2 |
| FR-3 | Toggle completion | 2.3, 3.3 |
| FR-4 | Delete | 2.4, 3.4 |
| FR-5 | API CRUD | 2.1–2.4 |
| FR-6 | Error handling | 1.3, 4.1 |

### Previous story intelligence (4.5)

- **GCP baseline** is implemented: **`infra/terraform`**, **`deploy.yml`** (`workflow_dispatch`, OIDC), **`apps/api/Dockerfile`**, root README **Deploy** section, **`lifecycle.ignore_changes`** on Cloud Run template so CI and Terraform do not fight.
- **Do not** duplicate full deploy instructions inside **`mvp-release-readiness.md`**; **summarize + link** to **`README.md`** and **`infra/terraform/README.md`**.

### Git intelligence

- Recent epic-4 work: **`128c150`** (CI, coverage, Playwright + axe), **`5cb3a5b` / `6c36ebc`** (Terraform, Dockerfile, deploy workflow, CR lifecycle fix). Conventional Commit prefixes in use: **`feat`**, **`fix`**, **`chore`**, **`ci`**, **`build`**, **`docs`**, **`test`**, **`refactor`**.

### Suggested file touch list

- **`_bmad-output/implementation-artifacts/mvp-release-readiness.md`** — **NEW** (canonical deliverable)
- **`README.md`** — **UPDATE** (one link + short blurb)
- **`_bmad-output/implementation-artifacts/sprint-status.yaml`** — **UPDATE** (optional: **`epic-4: done`** when team signs off—may be separate from story PR per process)
- **`_bmad-output/implementation-artifacts/ai-integration-log.md`** — **UPDATE** (append row when story completes)

### References

- [Source: `todo-app-epics-and-stories.md` — Story 4.3, Traceability Snapshot, Architecture alignment summary]
- [Source: `todo-app-prd.md` — §4 Non-Goals, §7 FRs, §10 Success Metrics, §13 Open Questions]
- [Source: `architecture.md` — Enforcement Guidelines, CI Gates, Repository documentation, Infrastructure]
- [Source: `.github/workflows/ci.yml` — enforced quality gates]
- [Source: `_bmad-output/implementation-artifacts/4-5-deploy-and-infrastructure-baseline-gcp.md` — deploy baseline]

## Dev Agent Record

### Agent Model Used

Composer (DS / Story 4.3)

### Debug Log References

### Completion Notes List

- Added **`mvp-release-readiness.md`** with FR table, architecture matrix, non-goals, demo script, known issues, post-MVP, PRD §13 decisions, deploy summary, verification commands + outcomes.
- README **MVP release readiness** section links to canonical doc.
- Local verification: `nx web:lint`, `web:test` + `api:test` with coverage (`DATABASE_URL` + `CI`), `run-many build`; **`terraform fmt -check`** via Docker. E2E not re-run locally; CI is canonical gate.

### File List

- `_bmad-output/implementation-artifacts/mvp-release-readiness.md` (new)
- `README.md` (updated)
- `_bmad-output/implementation-artifacts/4-3-mvp-acceptance-and-release-readiness-check.md` (updated)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (updated)
- `_bmad-output/implementation-artifacts/ai-integration-log.md` (updated)

## Code review (CR)

**Verdict: Approve.**

| Layer | Severity | Finding | Resolution |
|-------|----------|---------|------------|
| Blind / accuracy | — | FR table, routes, coverage gates, CI/E2E claims match repo | No change required. |
| Edge / doc | Nit | jsx-a11y row cited “Web ESLint config” without path | **Patched:** link to **`apps/web/eslint.config.mjs`**. |
| Traceability | Nit | Story **3.5** not named in FR table (a11y is NFR/architecture) | **Patched:** footnote under §1 pointing to §2. |
| Process | Ack | E2E verification delegated to CI | Already explicit in **`mvp-release-readiness.md` §7** — acceptable. |

### File List (CR follow-up)

- `_bmad-output/implementation-artifacts/mvp-release-readiness.md` — jsx-a11y evidence path + Story 3.5 footnote + §10 sprint note
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — **`4-3`** / **`epic-4`** → **`done`**
- `_bmad-output/implementation-artifacts/ai-integration-log.md` — CR row

## Project context reference

- No **`project-context.md`** in repo; **`architecture.md`** + PRD + epics + this story are normative.

## Story completion status

**done** — CR approved; Epic **4** may be marked **done** in sprint when stakeholders accept the readiness doc (set in sprint-status with this CR).

## Change Log

- **2026-04-28:** Create-story (**CS**) — Story **4.3** MVP acceptance / release readiness pack; sprint **`4-3` → `ready-for-dev`**.
- **2026-04-28:** DS — Implemented **`mvp-release-readiness.md`**, README link, verification runs documented; sprint **`4-3` → `review`**.
- **2026-04-28:** CR — **Approve**; doc nits (eslint path, 3.5 footnote); sprint **`4-3` → `done`**, **`epic-4` → `done`**.

# Story 1.1: Initialize Full-Stack Project Structure

Status: done

## Story

As a **developer**,
I want an **Nx monorepo with `apps/web` (React+Vite+MUI) and `apps/api` (Fastify), PostgreSQL via Docker Compose, Vitest on both apps, Playwright for `web`, and a root README aligned with architecture**,
so that **the team can implement todo features on a consistent stack with documented local setup and traceability**.

## Acceptance Criteria

1. **Nx workspace** matches `_bmad-output/planning-artifacts/architecture.md` → **Initialization Commands** and **Project Structure**: `apps/web` (React, Vite, MUI deps installed), `apps/api` (Fastify), **`nx add @nx/vitest`**, `web` generated with `--unitTestRunner=vitest --e2eTestRunner=playwright`, `api` with `--unitTestRunner=none` then **`nx g @nx/vitest:configuration --project=api --testEnvironment=node`** (Vitest-only policy).
2. **Docker Compose** runs **PostgreSQL** locally; **`.env.example`** documents **`DATABASE_URL`** (and any **`web` → `api` base URL** env var you introduce, e.g. `VITE_*`); README explains how to start DB and wire env.
3. **Root `README.md`** follows architecture → **Repository documentation and AI traceability**: `.nvmrc` (**Node 24** per architecture cross-component note), install, Compose, env copy, **Prisma** commands as *documented* workflow, **`nx serve` / `nx test` (with coverage)** / **`nx e2e web`** / **`nx build`**, links to `_bmad-output/planning-artifacts/` (PRD, epics, architecture).
4. **`_bmad-output/implementation-artifacts/`** already exists; ensure **`ai-integration-log.md`** is present and README in that folder still accurate after any edits.
5. **Conventional Commits** for all commits in this story (`chore`, `feat`, `build`, etc. with scope).

### Scope boundary (avoid scope creep)

- **In scope:** Scaffold, tooling, Compose for Postgres, Vitest/Playwright wiring, README, `.gitignore` / editor basics as needed for a clean repo.
- **Defer to Story 1.2:** Todo **domain contract** in writing, **`/api/todos`** envelope spec, **Zod** route schemas, **Prisma `Todo` model + first migration** — do **not** implement full CRUD or final schema here unless you minimally stub `api` to compile (prefer leaving Prisma **init** / empty schema acceptable only if README states Story 1.2 completes the model).

## Tasks / Subtasks

- [x] **AC1 — Nx + apps** (AC: 1)
  - [x] Run / align with architecture init commands; verify `nx graph` and `nx run-many -t build --projects=web,api` (or per-app `build`) succeed.
  - [x] Install MUI packages in `apps/web` per architecture.
  - [x] Confirm Vitest targets exist for `web` and `api`; add minimal smoke tests if generators did not create any.
  - [x] Confirm Playwright project for `web` exists (`nx e2e web` target present; smoke test optional if CI not ready).
- [x] **AC2 — Data + env** (AC: 2)
  - [x] Add `docker-compose.yml` with PostgreSQL service (version pinned); document port and credentials in `.env.example`.
  - [x] No secrets committed; `.env` gitignored.
- [x] **AC3 — README** (AC: 3)
  - [x] Root README sections: prerequisites, install, database, env, common Nx commands, links to planning artifacts.
  - [x] Add `.nvmrc` with `24` (or full `24.x.x` if team pins patch).
- [x] **AC4 — Implementation artifacts** (AC: 4)
  - [x] Touch only if something in `implementation-artifacts/` must be updated for consistency.
- [x] **AC5 — Git hygiene** (AC: 5)
  - [x] Commit in small logical chunks with Conventional Commits.

## Dev Notes

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| Init command sequence, Vitest-only API | `_bmad-output/planning-artifacts/architecture.md` — **Initialization Commands**, ADR table |
| Directory tree target | Same file — **Complete Project Directory Structure** |
| Node 24 | Same file — **Cross-Component Dependencies** |
| README + AI log rules | Same file — **Repository documentation and AI traceability** |
| Conventional Commits | Same file — **Git Workflow Patterns** / **Enforcement Guidelines** |

### Technical requirements

- **Package manager:** Use the workspace default Nx creates (npm unless you intentionally adopt pnpm — document choice in README).
- **`api`:** Fastify app starts (`nx serve api` or equivalent); health route optional for smoke.
- **`web`:** Vite dev server starts; default app shell acceptable until Epic 3.
- **Testing:** Vitest **v8** coverage config may be minimal thresholds in this story; Story **4.4** hardens CI — but prefer adding baseline `coverage` thresholds placeholders if trivial.

### File / structure expectations (new or updated)

Primary new paths (align with architecture tree; adjust if Nx generator names differ slightly):

- `apps/web/**`, `apps/api/**`, `nx.json`, root `package.json`, `tsconfig.base.json`, `docker-compose.yml`, `.env.example`, `.nvmrc`, root `README.md`
- Optional: `apps/api/Dockerfile` skeleton if already in architecture tree (not required to run locally for 1.1)
- **Do not** remove `_bmad-output/`; planning artifacts stay source of truth.

### Testing requirements

- `nx test web` and `nx test api` exit 0.
- Optionally `nx e2e web` with default smoke (may be placeholder); document if skipped and why.

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Story 1.1]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — Starter Template Evaluation, Initialization Commands, Project Structure, Repository documentation and AI traceability]
- [Source: `_bmad-output/planning-artifacts/todo-app-prd.md` — §9 Technical Scope (context only)]

### Git intelligence (repo state)

- Latest commit: `fc970db` — initial import (BMad + planning only). **No Nx apps exist yet**; this story introduces the real app layout. Prefer **fresh scaffold** into repo root or follow Nx docs for “add to existing repo” if `create-nx-workspace` in empty folder — **choose one approach** and document in README (avoid nested `nf-todo/nf-todo`).

### Latest tech notes (sanity, not exhaustive)

- Prefer **current** `create-nx-workspace@latest` and matching `@nx/*` major versions; if CLI flags differ from architecture snippet, **update architecture in the same PR** per enforcement rules.
- **Playwright** version should match what `@nx/react` generator installs for the Nx version in use.

### Project context

- No `project-context.md` found; use **architecture.md** as the authoritative technical contract.

## Dev Agent Record

### Agent Model Used

Composer (Cursor) — DS / `bmad-dev-story` automation

### Debug Log References

- Initial `nx g @nx/react:application` hit sandbox **EPERM** on `.vscode`; resolved by moving `web` → `apps/web` with full permissions and fixing paths in `project.json`, `tsconfig*`, `vite.config.mts`.
- `@vitejs/plugin-react` missing until `npm install` completed; then Nx graph succeeded.
- Playwright: required `npx playwright install chromium` and updated `example.spec.ts` for MUI heading text.

### Completion Notes List

- Monorepo uses **`nx init`** on brownfield repo, then **`@nx/react:application`** / **`@nx/node:application`** with **`--directory=apps/api`**. Web was generated at repo root then moved to **`apps/web`** (and **`apps/web-e2e`**) to match architecture layout.
- **Prisma** not initialized in this story (per scope boundary → Story **1.2**).
- E2E target name is **`web-e2e`** (not `web`); command: `npx nx run web-e2e:e2e -- --project=chromium`.

### Code review (CR)

**Baseline:** `fc970db` → **`d10d1f5`** (`feat(repo): complete story 1.1…`).

| Layer | Result |
|--------|--------|
| **Acceptance** | All story ACs satisfied: Nx + `apps/web` / `apps/api`, Vitest both apps, Playwright E2E project, Compose + `.env.example`, README + `.nvmrc`, implementation tracking updates, Conventional Commit on merge. |
| **Blind Hunter** | No stray secrets in repo; `.env` gitignored. Compose uses fixed dev credentials — acceptable for **local-only**; call out in README if ever reused beyond dev laptops. |
| **Edge cases** | `apps/api/src/main.ts` mixes `console.log` with Fastify `logger` — cosmetic; optional follow-up use `server.log` only. `npm audit` reports moderate issues in transitive deps — defer hardening to Epic 4 / dependabot. |
| **Verdict** | **Approved** — no changes required to merge; story marked **done**. |

### File List

- `package.json`, `package-lock.json`, `nx.json`, `tsconfig.base.json`, `.gitignore`, `.prettierrc`, `.prettierignore`, `vitest.workspace.ts`
- `apps/web/**` (including `project.json`, `vite.config.mts`, `index.html`, `src/**`)
- `apps/web-e2e/**`
- `apps/api/**` (including `project.json`, `vitest.config.mts`, `src/**`)
- `.nvmrc`, `docker-compose.yml`, `.env.example`, `README.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`, `ai-integration-log.md`, `implementation-artifacts/README.md`
- `.vscode/launch.json` (from Nx generator)

---

**Story context:** Ultimate BMad create-story pass — comprehensive developer guide for Story **1.1** only; next story **1.2** owns API/Todo contract and Zod.

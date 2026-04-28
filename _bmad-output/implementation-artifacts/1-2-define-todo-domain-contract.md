# Story 1.2: Define Todo Domain Contract

Status: done

## Story

As a **developer**,
I want a **single source of truth for the Todo data model (Prisma + Postgres), Zod validation at the API boundary, and written CRUD contracts under `/api/todos` with stable JSON envelopes**,
so that **Epic 2 route work and Epic 3 client work stay aligned and testable**.

## Acceptance Criteria

1. **Prisma `Todo` model** in `apps/api/prisma/schema.prisma` matches PRD + architecture: fields **`id`**, **`description`**, **`completed`**, **`createdAt`**; table **`todos`** (`@@map`); DB columns **`snake_case`** with Prisma **`camelCase`** + **`@map(...)`** where names differ (e.g. `createdAt` → `created_at`, `completed` → `is_completed` per architecture naming examples).
2. **Initial migration** applied locally: `npx prisma migrate dev` from `apps/api` (or documented Nx-wrapped command) produces a migration folder; **`prisma generate`** wired so **`nx build api`** succeeds with client types available.
3. **Zod** modules under `apps/api/src/schemas/` (or equivalent path from architecture) define: **todo description** rules (**required**, **short** text — pick a concrete `maxLength` e.g. 500 and document it); **response DTOs** aligned with API **`camelCase`** and **ISO 8601** for `createdAt` in JSON.
4. **Contract doc** in **`apps/api/README.md`** (required for this story): base path **`/api/todos`**, for each operation **method + path**, **request body** (if any), **success envelope** `{ "data": ... }`, **error envelope** `{ "error": { "code", "message", "details?" } }`, and **HTTP status** conventions (**4xx** client, **5xx** server). Include at least one **example JSON** per operation (can be illustrative).
5. **No full CRUD route implementations** required here (that is Epic 2) — but **Zod schemas must be importable** by future route modules, and **Prisma Client** must be usable from a small **sanity check** (e.g. Vitest test with `DATABASE_URL` against Compose, or a documented manual `prisma db execute` step — pick one and document in README if tests are skipped in CI without DB).

## Tasks / Subtasks

- [x] **AC1 — Prisma model + migration** (AC: 1–2)
  - [x] Add `schema.prisma` + `migrate dev` + verify migration SQL matches `todos` / column naming rules.
  - [x] Ensure `DATABASE_URL` from `.env.example` / Compose still valid; document any new env vars (none expected).
- [x] **AC2 — Zod schemas** (AC: 3)
  - [x] Create `todo` (description, create payload, API response shape) Zod schemas; export inferred TypeScript types where helpful.
  - [x] Align with **Format Patterns** in architecture (success/error envelopes as *documentation* + types — routes will enforce in Epic 2).
- [x] **AC3 — API README** (AC: 4)
  - [x] `apps/api/README.md`: contract table + status code matrix + link to `architecture.md` and PRD FR/fields.
- [x] **AC4 — Verify + tests** (AC: 5)
  - [x] `nx build api` green; add minimal Vitest for Zod parsing; optional Prisma integration test behind `DATABASE_URL` (document skip when DB absent).
- [x] **AC5 — Root docs** (cross-cutting)
  - [x] Update **root `README.md`** Prisma subsection: `cd apps/api`, `npx prisma migrate dev`, `npx prisma generate`, link to `apps/api/README.md`.

## Dev Notes

### Carry-over from Story 1.1 (do not regress)

- Monorepo layout: **`apps/api`**, **`apps/web`**; Node **24**; Compose Postgres at **`DATABASE_URL`** in `.env`.
- **Vitest-only** on `api`; keep **`nx test api`** green after changes.
- **Conventional Commits** for this story’s commits.

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| DB + Prisma modeling | `architecture.md` — **Data Architecture**, **Naming Patterns** (tables `todos`, columns snake_case, Prisma `@map`) |
| API base path + envelopes | **API Naming** + **Format Patterns** — `/api/todos`, `{ data }`, `{ error: { code, message, details? } }` |
| Zod at route boundary | **Core decisions** + **Structure Patterns** — `apps/api/src/schemas/` |
| Dates in JSON | **ISO 8601** strings in API |
| UUID vs autoincrement | Architecture: *pick one and keep it* — **recommend `uuid()`** for `id` for future multi-user migration story |

### Out of scope (Epic 2 / 1.3)

- **Do not** implement production `GET/POST/PATCH/DELETE` route handlers beyond what’s needed for schema/test sanity (Story **2.1–2.4**).
- **Do not** implement global **error plugin** or **CORS** (Story **1.3**).
- **Do not** add **TanStack Query** hooks yet (Epic 3).

### Suggested file touch list

- `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/**`
- `apps/api/package.json` or root `package.json` — Prisma deps scoped per Nx convention in use (match Story 1.1 pattern)
- `apps/api/src/schemas/todo.schemas.ts` (name may vary; keep under `schemas/`)
- `apps/api/README.md`, root `README.md` (Prisma section)
- Optional: `apps/api/src/**/*.spec.ts` for Zod (+ optional Prisma)

### Testing requirements

- **Minimum:** Vitest tests that invalid description fails Zod and valid payload passes.
- **Coverage:** Story 1.1 did not set **70%** thresholds; if you add `vitest` coverage config for `api`, keep thresholds realistic for small schema-only code or defer threshold wiring to Story **4.4** (document choice in completion notes).

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Story 1.2]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — Data Architecture, API and Communication Patterns, Naming/Format/Structure patterns]
- [Source: `_bmad-output/planning-artifacts/todo-app-prd.md` — FR-1 field list, FR-5]
- [Source: `_bmad-output/implementation-artifacts/1-1-initialize-full-stack-project-structure.md` — prior layout and Prisma deferral]

### Project context

- No `project-context.md`; **`architecture.md`** remains normative.

## Dev Agent Record

### Agent Model Used

Composer (Cursor agent)

### Debug Log References

- Prisma ORM 7: `DATABASE_URL` belongs in `apps/api/prisma.config.ts` (not `schema.prisma`); `npx prisma … --config=apps/api/prisma.config.ts` from repo root.
- Runtime `PrismaClient` uses `@prisma/adapter-pg` + `pg`.

### Completion Notes List

- Description max length **500** (`TODO_DESCRIPTION_MAX_LENGTH` + README).
- Integration test `prisma.todo.spec.ts` uses `beforeAll` so skipped suites do not instantiate the client without `DATABASE_URL`.
- Root README Prisma commands use `--config=apps/api/prisma.config.ts` (not `cd apps/api` only) so one workflow matches Prisma 7 config resolution.

### File List

- `apps/api/prisma/schema.prisma`
- `apps/api/prisma/migrations/20260428152853_init/migration.sql`
- `apps/api/prisma.config.ts`
- `apps/api/project.json` (target `prisma-generate`, `build.dependsOn`)
- `apps/api/src/schemas/todo.schemas.ts`, `apps/api/src/schemas/todo.schemas.spec.ts`
- `apps/api/src/lib/prisma.ts`, `apps/api/src/lib/prisma.todo.spec.ts`
- `apps/api/README.md`
- `README.md` (root Prisma section)
- `package.json`, `package-lock.json` (prisma 7, zod 4, pg, adapter-pg, dotenv)

### Review Findings

Code review (`CR`, 2026-04-28) — Blind Hunter + Edge Case Hunter + Acceptance Auditor; 2 dismissed as noise.

- [x] [Review][Patch] Prisma integration test should always delete the created row — `apps/api/src/lib/prisma.todo.spec.ts` (fixed: `try` / `finally` + guarded delete so failed assertions do not orphan rows).

**Dismissed (noise / out of scope for this story):** `package-lock.json` volume only; `todoResponseSchema` allows empty `description` for outbound validation (DB is `NOT NULL` today; Epic 2 can tighten if responses are ever normalized separately).

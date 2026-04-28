# Story 2.1: Implement List Todos Endpoint

Status: done

## Story

As a **user**,
I want **to retrieve my todos when the app loads**,
so that **I can see my tasks immediately**.

## Acceptance Criteria

1. **`GET /api/todos`** returns **HTTP 200** with the success envelope **`{ "data": Todo[] }`**, where each **`Todo`** includes **`id`**, **`description`**, **`completed`**, **`createdAt`** (`camelCase` JSON; **`createdAt`** as **ISO 8601** string), matching [Source: `apps/api/README.md` — REST contract] and [Source: `apps/api/src/schemas/todo.schemas.ts` — `todoResponseSchema`].
2. **Stable ordering:** Every list response uses the **same deterministic order** — **`createdAt` ascending**, then **`id` ascending** as a tiebreaker — so refreshes and tests do not flap.
3. **Persistence:** Todos are read from **PostgreSQL via Prisma** (single persistence path per architecture). Empty table returns **`{ "data": [] }`** with **200** (not an error).
4. **Errors:** Database or unexpected server failures return **5xx** with the global **`{ error: { code, message, details? } }`** envelope (no stack in JSON); rely on existing Story **1.3** error handler unless a narrower code is clearly justified (e.g. log and rethrow as generic **500**).
5. **Tests:** **`nx test api`** green. Add **`fastify.inject`** tests for **`GET /api/todos`**: empty list; list with **≥1** row returns correct shape and order. Tests that need Postgres **`describe.skip`** when **`DATABASE_URL`** is unset (same pattern as `prisma.todo.spec.ts`), **or** use a single test module with **`beforeAll`** creating **`PrismaClient`** + **`try`/`finally`** cleanup so failed assertions do not orphan rows.

## Tasks / Subtasks

- [x] **AC1 — Repository** (AC: 2–3)
  - [x] Add **`apps/api/src/repositories/`** (or equivalent under `src/`) with a **todo** read function: **`findAllForList()`** (name may vary) using **`prisma.todo.findMany`** with **`orderBy: [{ createdAt: 'asc' }, { id: 'asc' }]`**.
  - [x] Use **`createPrismaClient()`** / **`getPrisma()`** from [Source: `apps/api/src/lib/prisma.ts`] — do not instantiate raw **`PrismaClient`** without the pg adapter (Prisma 7).
- [x] **AC2 — Service** (AC: 1–3)
  - [x] Add **`apps/api/src/services/`** (or equivalent) — thin **`listTodos()`** (or similar) calling the repository and returning domain-shaped objects suitable for JSON (map **`Date`** → ISO string in the route or a small mapper — keep one clear place).
- [x] **AC3 — Route** (AC: 1, 4)
  - [x] Register **`GET /api/todos`** in **`apps/api/src/app/routes/api/todos.ts`** (or split file per team taste) and **`await fastify.register(..., { prefix: '/api' })`** from [Source: `apps/api/src/app/app.ts`] — follow the same explicit registration pattern as **`health.ts`** (`get('/todos', …)` when the plugin is mounted with **`prefix: '/api'`**).
  - [x] Optionally validate outbound payload with **`todoListResponseSchema`** / **`todoResponseSchema`** (parse or safeParse in dev only — pick one approach and document in completion notes if you skip strict parse).
- [x] **AC4 — Docs** (AC: 1)
  - [x] Update **`apps/api/README.md`** contract table: mark **List** as implemented (or add a “Implemented” column / footnote) and ensure example JSON matches actual **`createdAt`** serialization (ISO string).
- [x] **AC5 — Tests** (AC: 5)
  - [x] Add **`fastify.inject`** tests (new or extend **`app.spec.ts`**) for empty + seeded list; guard DB tests when **`DATABASE_URL`** absent.

## Dev Notes

### Carry-over from Epic 1 (do not regress)

- **Error envelope, CORS, logging:** Story **1.3** — do not bypass **`setErrorHandler`** with raw stack responses.
- **Prisma 7:** **`prisma.config.ts`**, **`@prisma/adapter-pg`**, **`DATABASE_URL`** — [Source: Story `1-2` / `1-3` implementation artifacts].
- **Zod:** [Source: `apps/api/src/schemas/todo.schemas.ts`] — list story focuses on **read**; reuse **`todoResponseSchema`** where it reduces duplication.
- **Route registration:** **`app.ts`** uses **explicit** `fastify.register` (no **`@fastify/autoload`** for routes in this repo — Vitest + dynamic import issue documented in Story **1.3**). New routes: **import plugin + `register` with correct `prefix`**.

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| REST path + envelopes | `architecture.md` — **API Naming**, **Format Patterns**; `apps/api/README.md` |
| Thin routes → service → repository | `architecture.md` — **Structure Patterns** (`routes/`, `services/`, `repositories/`) |
| Prisma only persistence | `architecture.md` — **Enforcement Guidelines** |
| JSON **`camelCase`**, dates ISO 8601 | `architecture.md` — **Format Patterns** |

### Out of scope (later stories)

- **`POST` / `PATCH` / `DELETE`** — Stories **2.2–2.4**.
- **Web / TanStack Query list UI** — Epic **3** (you may add a placeholder hook later; not required here).
- **Pagination / `meta`** — optional later; not in MVP AC.

### Suggested file touch list

- `apps/api/src/repositories/todos.repository.ts` (or `todo.repository.ts` — match one naming style)
- `apps/api/src/services/todos.service.ts`
- `apps/api/src/app/routes/api/todos.ts`
- `apps/api/src/app/app.ts` — register todos routes
- `apps/api/README.md`
- `apps/api/src/app/app.spec.ts` or new `*.spec.ts` next to routes/services

### Testing requirements

- **Minimum:** `fastify.inject` **GET /api/todos** with **no DB** → skip or mock strategy documented in README if you cannot run without Postgres.
- **With DB:** Seed **1–2** rows, assert order and field names; **delete** in **`finally`** (Story **1.2** CR lesson).

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Epic 2, Story 2.1]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — Data Architecture, Structure Patterns, Format Patterns]
- [Source: `_bmad-output/planning-artifacts/todo-app-prd.md` — list / display FRs]
- [Source: `_bmad-output/implementation-artifacts/1-2-define-todo-domain-contract.md` — Prisma + Zod]
- [Source: `_bmad-output/implementation-artifacts/1-3-basic-app-health-and-error-conventions.md` — routes from `app.ts`, errors]

### Project context

- No `project-context.md`; **`architecture.md`** + **`apps/api/README.md`** are normative for API work.

## Dev Agent Record

### Agent Model Used

Composer (Cursor agent)

### Debug Log References

### Completion Notes List

- Outbound list validated with **`todoListResponseSchema.safeParse`**; schema mismatch → **500** + log event **`todo.list.schema_mismatch`**.
- **`todos.spec.ts`:** Prisma client created in **`beforeAll`** so skipped suites do not throw without **`DATABASE_URL`**.

### File List

- `apps/api/src/repositories/todos.repository.ts`
- `apps/api/src/services/todos.service.ts`
- `apps/api/src/app/routes/api/todos.ts`, `todos.spec.ts`
- `apps/api/src/app/app.ts`
- `apps/api/README.md`

### Review Findings

Code review (`CR`, 2026-04-28).

- [x] [Review][Patch] **`todos.spec.ts`** should clear todos after each test so a failed assertion after **`create`** does not leave rows — added **`afterEach`** `deleteMany` (same hygiene as Story **1.2** CR for Prisma tests).

- [x] [Review][Defer] **`getPrisma()`** singleton vs **`createPrismaClient()`** in tests uses two pools; acceptable for now. Consider a shared test **`decorate('prisma')`** hook in a later hardening story if connection limits bite.

**Dismissed:** List route returning plain object vs `reply.send` matches **`health`** pattern; no change.

---

## Previous story intelligence (1.3)

- Register new API route plugins in **`app.ts`** after **`apiHealthRoutes`** (or grouped with **`/api`** prefix — keep **one** consistent pattern).
- **`apiGetJson`** and **`useApiHealth`** live under **`apps/web/src/api/`** — Epic **3** will add todo queries; Story **2.1** is **API-only** unless you choose a smoke hook (optional).

## Previous story intelligence (1.2)

- **`todoResponseSchema`**, **`todoListResponseSchema`** already defined.
- Prisma **`Todo`** model and migrations exist — no schema change expected for list-only.

## Git intelligence

- Conventional Commits: **`feat(api): list todos endpoint`** (or similar).

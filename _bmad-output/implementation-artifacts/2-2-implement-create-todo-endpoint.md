# Story 2.2: Implement Create Todo Endpoint

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **user**,
I want **to add a new todo**,
so that **I can capture tasks quickly**.

## Acceptance Criteria

1. **`POST /api/todos`** accepts JSON **`{ "description": string }`** (camelCase). On success returns **HTTP 201** with **`{ "data": Todo }`**, where **`Todo`** matches **`todoResponseSchema`** in [Source: `apps/api/src/schemas/todo.schemas.ts`] — **`id`** (UUID), **`description`**, **`completed`: `false`**, **`createdAt`** as **ISO 8601** string. Align with [Source: `apps/api/README.md` — REST contract, Create — 201 example].
2. **Validation:** Request body is validated with **`todoCreateBodySchema`** at the **route boundary** (already defined — do not redefine rules). **Empty** description, **missing** `description`, **over max length** (500), or **wrong types** → **HTTP 400** with the global error envelope **`{ "error": { "code", "message", "details?" } }`**. **`message`** must be **user-safe and clear** (e.g. first Zod issue or a short joined summary); **`code`** should be **`BAD_REQUEST`** for 400s per [Source: `apps/api/src/app/plugins/error-handler.ts`]. Note: **`details`** is populated from Fastify’s **`validation`** field today — Zod-only handlers may omit **`details`** unless you extend the handler; prioritize **`message`** quality.
3. **Persistence:** New row is written via **Prisma** in the repository layer; **`completed`** defaults from the DB model (**`false`**), **`createdAt`** from **`@default(now())`** — do not accept client overrides for **`id`**, **`completed`**, or **`createdAt`** on create.
4. **Errors:** Unexpected DB/server failures → **5xx** with generic user-safe **`message`** (Story **1.3** pattern); log with structured keys (**`event`**, **`requestId`**, **`route`**, **`statusCode`**). Optional: log **`event: 'todo.created'`** on successful create per [Source: `architecture.md` — Backend logging].
5. **Regression:** **`GET /api/todos`** from Story **2.1** remains unchanged in behavior (ordering, envelope, tests still pass).
6. **Tests:** **`nx test api`** green. Add **`fastify.inject`** tests for **`POST /api/todos`**: valid create → **201**, body shape (**`completed` false**, ISO **`createdAt`**, UUID **`id`**); validation failures → **400** with **`error.code`** **`BAD_REQUEST`** (at least one case: empty string and missing `description`). **Same DB test guard** as list tests: **`describe.skip`** when **`DATABASE_URL`** unset; **`createPrismaClient()`** only in **`beforeAll`**; **`afterEach`** → **`prisma.todo.deleteMany()`** so failed assertions do not orphan rows [Source: Story **2.1** review / `todos.spec.ts`].

## Tasks / Subtasks

- [x] **AC1 — Repository** (AC: 3)
  - [x] Add **`createTodo`** (name may vary) in [Source: `apps/api/src/repositories/todos.repository.ts`] — **`prisma.todo.create({ data: { description } })`** only; rely on schema defaults for **`completed`** and **`createdAt`**.
- [x] **AC2 — Service** (AC: 1, 3)
  - [x] Add **`createTodo`** (or **`createTodoForApi`**) in [Source: `apps/api/src/services/todos.service.ts`] — call repository, return the same JSON-oriented shape as list items (**reuse `toListJson` pattern** or a shared mapper so **`createdAt`** is consistently ISO in one place).
- [x] **AC3 — Route** (AC: 1–4)
  - [x] In [Source: `apps/api/src/app/routes/api/todos.ts`], register **`fastify.post('/todos', …)`** (path is **`/api/todos`** with existing **`prefix: '/api'`**).
  - [x] Parse body with **`todoCreateBodySchema.safeParse`**. On failure → **`throw fastify.httpErrors.badRequest(...)`** with a clear **`message`** from Zod.
  - [x] On success: **`todoResponseSchema.safeParse`** on the DTO; on mismatch → log (e.g. **`event: 'todo.create.schema_mismatch'`**) and **500**, mirroring list behavior.
  - [x] Return **201** — use **`reply.code(201).send({ data: … })`** or equivalent so status is not default 200.
- [x] **AC4 — Docs** (AC: 1)
  - [x] Update [Source: `apps/api/README.md`] contract table: mark **Create** as implemented (✓) when behavior matches the doc.
- [x] **AC5 — Tests** (AC: 6)
  - [x] Extend **`todos.spec.ts`** (or add a focused spec) with POST cases; keep list tests and shared **`beforeAll`** / **`afterEach`** hygiene consistent.

## Dev Notes

### Carry-over from Story 2.1 (do not regress)

- **Layers:** route → **service** → **repository**; **`getPrisma()`** in routes [Source: `apps/api/src/lib/prisma.ts`].
- **List route:** outbound **`todoListResponseSchema.safeParse`**; ordering **`createdAt` asc**, **`id` asc** — unchanged.
- **Registration:** todos plugin already registered from **`app.ts`** with **`prefix: '/api'`** — extend the same plugin file unless the team splits routes later.

### Carry-over from Epic 1

- **Error envelope:** never return raw stacks in JSON [Source: `error-handler.ts`].
- **Zod:** **`todoCreateBodySchema`**, **`todoResponseSchema`** already exist — **import and reuse**.

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| REST path **`/api/todos`**, success **`{ data }`**, errors **`{ error }`** | `architecture.md` — Format Patterns; `apps/api/README.md` |
| Zod at route boundary | `architecture.md`; `todo.schemas.ts` |
| Thin routes, Prisma only in repositories | `architecture.md` — Structure Patterns |

### Out of scope (later stories)

- **`PATCH`** / **`DELETE`** — Stories **2.3**, **2.4**.
- **OpenAPI / Swagger** — deferred in architecture until CRUD stabilizes.
- **Frontend create UI** — Epic **3**.

### Suggested file touch list

- `apps/api/src/repositories/todos.repository.ts` — **UPDATE**
- `apps/api/src/services/todos.service.ts` — **UPDATE**
- `apps/api/src/app/routes/api/todos.ts` — **UPDATE**
- `apps/api/src/app/routes/api/todos.spec.ts` — **UPDATE**
- `apps/api/README.md` — **UPDATE**
- `apps/api/src/schemas/todo.schemas.ts` — **READ only** unless contract gap discovered (prefer not changing shared schemas without PM/architecture note)

### Testing requirements

- **Determinism:** For **`createdAt`**, assert **ISO shape** / **`z.iso.datetime()`** compatibility rather than wall-clock equality unless the clock is frozen.
- **Isolation:** **`afterEach` `deleteMany`** on **`todos`** table for DB-backed tests.

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Epic 2, Story 2.2]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — Structure Patterns, Format Patterns, Process Patterns]
- [Source: `_bmad-output/implementation-artifacts/2-1-implement-list-todos-endpoint.md` — patterns, CR learnings]
- [Source: `apps/api/prisma/schema.prisma` — `Todo` model defaults]

### Project context

- No **`project-context.md`** in repo; **`architecture.md`** + **`apps/api/README.md`** + this story are normative for API work.

## Dev Agent Record

### Agent Model Used

Composer (Cursor agent)

### Debug Log References

### Completion Notes List

- **`POST /api/todos`:** **`todoCreateBodySchema.safeParse`** → **`badRequest`** with first Zod issue message; **`createTodo`** service → repository **`prisma.todo.create({ data: { description } })`**; outbound **`todoResponseSchema.safeParse`**; mismatch → **`todo.create.schema_mismatch`** log + **500**.
- **201:** **`reply.code(201).send({ data })`**; **`request.log.info`** with **`event: 'todo.created'`**, **`todoId`**.
- **Mapper:** Renamed private **`toListJson`** → **`todoToJson`**; shared by **`listTodos`** and **`createTodo`**.
- **Tests:** POST cases (201 shape, empty / missing / over-max **`description`**); suite renamed to **`Todo REST /api/todos`**. **`nx run api:test`** with **`DATABASE_URL`** (skip cache): **15** passed after CR max-length test; **`nx run api:build`** green.

### File List

- `apps/api/src/repositories/todos.repository.ts`
- `apps/api/src/services/todos.service.ts`
- `apps/api/src/app/routes/api/todos.ts`
- `apps/api/src/app/routes/api/todos.spec.ts`
- `apps/api/README.md`

### Review Findings

Code review (`CR`, 2026-04-28).

- [x] [Review][Patch] **AC2** requires **400** for description **over max length** (500) — suite only covered empty and missing; added **`POST`** inject case using **`TODO_DESCRIPTION_MAX_LENGTH + 1`** in **`todos.spec.ts`**.

- [x] [Review][Dismiss] **`firstZodIssueMessage`** exposes only the first Zod issue; acceptable for MVP. **`todoCreateBodySchema`** strips unknown keys (no **`.strict()`**) — intentional; extra fields do not override **`completed`**.

**Defer:** Invalid JSON body / non-object **`request.body`** handling is whatever Fastify + Zod produce; no change. **`error.details`** for Zod-only 400s still empty per global error handler — story already noted.

## Change Log

- **2026-04-28:** Implemented Story 2.2 — create todo repository, service, POST route, inject tests, README ✓ on Create.

---

## Previous story intelligence (2.1)

- **`todos.spec.ts`:** **`run`** = **`process.env.DATABASE_URL` ? describe : describe.skip`**; Prisma in **`beforeAll`** only; **`afterEach`** + **`afterAll`** cleanup.
- **Outbound validation:** **`safeParse`** + log + **500** on list DTO mismatch.
- **Commits:** `feat(api): add GET /api/todos list endpoint`; follow **`feat(api): add create todo endpoint`** per architecture Git examples.

## Git intelligence summary

- Recent API work: list endpoint + spec hygiene; error envelope and plugins unchanged since Story **1.3**.
- Prefer **Conventional Commits** with **`feat(api):`** for this story.

## Latest technical information

- Stack versions are pinned by the repo (**Fastify**, **Prisma 7** with **`@prisma/adapter-pg`**, **Zod**). No version bump required for this story; follow existing **`createPrismaClient` / `getPrisma`** usage.

---

**Ultimate context engine analysis completed — comprehensive developer guide created.**

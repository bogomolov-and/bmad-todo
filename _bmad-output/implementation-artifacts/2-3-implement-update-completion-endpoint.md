# Story 2.3: Implement Update Completion Endpoint

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **user**,
I want **to mark tasks complete or active**,
so that **I can track progress**.

## Acceptance Criteria

1. **`PATCH /api/todos/:id`** (full path **`/api/todos/:id`** with existing **`prefix: '/api'`** on the todos plugin) accepts JSON with **at least one** of **`description`** (string, same rules as create) or **`completed`** (boolean), per **`todoPatchBodySchema`** in [Source: `apps/api/src/schemas/todo.schemas.ts`]. On success returns **HTTP 200** with **`{ "data": Todo }`**, where **`Todo`** matches **`todoResponseSchema`** (**`id`**, **`description`**, **`completed`**, **`createdAt`** ISO string). Align with [Source: `apps/api/README.md` — REST contract, Update row].
2. **Completion behavior:** For an **existing** todo, **`PATCH`** with **`{ "completed": true }`** or **`{ "completed": false }`** persists that **`completed`** value and returns the **updated** row (**`createdAt`** unchanged; **`description`** unchanged unless also sent in the same request). Epic intent is **progress tracking** — support **idempotent** “set state” (client sends desired **`completed`**), not a mystery server-side flip without a body.
3. **`description`** updates (optional in this story but same endpoint): If **`description`** is present in the body, apply it with the same validation as create (**non-empty**, max **500** via schema). **`PATCH`** with **only** **`description`** is valid per **`todoPatchBodySchema`**; **`PATCH`** with **neither** field fails **400** (refine message already in schema).
4. **Not found:** **`id`** that is a **well-formed UUID** but **does not exist** in the database → **HTTP 404** with error envelope **`code: 'NOT_FOUND'`** (or equivalent user-safe message) per [Source: `apps/api/src/app/plugins/error-handler.ts`]. Use **`fastify.httpErrors.notFound(...)`** or consistent pattern with other routes.
5. **Malformed `id`:** If the **`:id`** param is **not** a valid **UUID** string, return **400** **`BAD_REQUEST`** with a clear **`message`** (validate early so Prisma is not called with invalid id shape — avoids ambiguous DB errors). [Source: `architecture.md` — route params **`:id`**; Prisma **`Todo.id`** is UUID.]
6. **Errors:** Validation failures → **400** **`BAD_REQUEST`** (reuse **`firstZodIssueMessage`** pattern from [Source: `apps/api/src/app/routes/api/todos.ts`]); unexpected server/DB errors → **5xx** with generic **`message`**, structured **`http.request.error`** logging (Story **1.3**). Optional success log: **`event: 'todo.updated'`** with **`todoId`** per [Source: `architecture.md` — Backend logging].
7. **Regression:** **`GET /api/todos`** and **`POST /api/todos`** behaviors from Stories **2.1** and **2.2** remain unchanged (same ordering, **201** on create, envelopes).
8. **Tests:** **`nx test api`** green. Extend **`todos.spec.ts`** (or co-located spec) with **`fastify.inject`** cases: **200** — patch **`completed`** **false → true** (assert response and optional DB read); **404** — random UUID with no row; **400** — empty body **`{}`** (violates refine); **400** — invalid **`id`** segment (non-UUID). **Same DB guard** as prior stories: skip when **`DATABASE_URL`** unset; **`createPrismaClient()`** in **`beforeAll`** only; **`afterEach`** **`prisma.todo.deleteMany()`**.

## Tasks / Subtasks

- [x] **AC1 — Repository** (AC: 2, 4)
  - [x] Add **`patchTodoById`**: **`prisma.todo.updateMany`** with **`where: { id }`** and partial **`data`** (**`completed`** and/or **`description`** only). If **`count === 0`**, return **`null`**; else **`findUnique`** and return **`Todo`** (or **`null`** on vanishingly rare race).
- [x] **AC2 — Service** (AC: 2, 4)
  - [x] Add **`updateTodoById`**: call **`patchTodoById`**; on **`null`** return **`{ ok: false, reason: 'not_found' }`**; else **`{ ok: true, todo: todoToJson(row) }`** (same mapper as list/create).
- [x] **AC3 — Route** (AC: 1, 3–6)
  - [x] Register **`fastify.patch('/todos/:id', …)`**; read **`request.params['id']`** (or typed params).
  - [x] **UUID check** on param before Prisma → **400** if invalid.
  - [x] **`todoPatchBodySchema.safeParse(request.body)`** → **400** with **`firstZodIssueMessage`** on failure.
  - [x] If todo missing → **404**; else update → **`todoResponseSchema.safeParse`** on outbound DTO → on mismatch log **`event: 'todo.update.schema_mismatch'`** (or similar) + **500**.
  - [x] Return **200** with **`{ data: … }`** (same envelope as list item).
- [x] **AC4 — Docs** (AC: 1)
  - [x] Update [Source: `apps/api/README.md`] — mark **Update** as implemented (**✓**) when behavior matches the table.
- [x] **AC5 — Tests** (AC: 8)
  - [x] Add inject tests listed in AC8; keep existing list/create tests green.

## Dev Notes

### Carry-over from Stories 2.1–2.2

- **Patterns:** **`getPrisma()`**, **`firstZodIssueMessage`**, outbound **`safeParse`**, **`reply.code(201)`** only on create — **PATCH** uses default **200**.
- **Tests:** **`TODO_DESCRIPTION_MAX_LENGTH`** import pattern from create CR for max-length cases if you add **description** patch tests; **`afterEach`** cleanup is mandatory [Source: `apps/api/src/app/routes/api/todos.spec.ts`].
- **Naming collision:** Route file imports **`createTodo`** from service; new service symbols should avoid shadowing **`FastifyRequest`** helpers — use distinct names (**`updateTodoById`** etc.).

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| **`/api/todos`**, **`{ data }`**, **`{ error }`** | `architecture.md` — Format Patterns; `apps/api/README.md` |
| Zod at route boundary | `architecture.md`; **`todoPatchBodySchema`** already defined |
| Route → service → repository | `architecture.md` — Structure Patterns |

### Out of scope (later stories)

- **`DELETE /api/todos/:id`** — Story **2.4**.
- **PATCH** that only changes fields not in MVP contract beyond **`description` / `completed`** — none planned.
- **Frontend toggle** — Epic **3**.

### Suggested file touch list

- `apps/api/src/repositories/todos.repository.ts` — **UPDATE**
- `apps/api/src/services/todos.service.ts` — **UPDATE**
- `apps/api/src/app/routes/api/todos.ts` — **UPDATE**
- `apps/api/src/app/routes/api/todos.spec.ts` — **UPDATE**
- `apps/api/README.md` — **UPDATE**
- `apps/api/src/schemas/todo.schemas.ts` — **READ** unless **`todoPatchBodySchema`** is genuinely wrong (prefer story note + PM if change needed)

### Testing requirements

- Seed a todo with **`prisma.todo.create`**, **`PATCH`** with **`completed: true`**, assert **200** and **`body.data.completed === true`**; optionally **`findUnique`** to confirm persistence.
- **404** test: use a random UUID v4 string that was never inserted.
- **400** invalid id: e.g. **`not-a-uuid`** or **`123`** as **`:id`**.

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Epic 2, Story 2.3]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — API Naming, Structure Patterns, logging]
- [Source: `_bmad-output/implementation-artifacts/2-2-implement-create-todo-endpoint.md` — POST patterns, review hygiene]
- [Source: `apps/api/prisma/schema.prisma` — `Todo` model]

### Project context

- No **`project-context.md`**; **`architecture.md`** + **`apps/api/README.md`** + this story are normative.

## Dev Agent Record

### Agent Model Used

Composer (Cursor agent)

### Debug Log References

### Completion Notes List

- **`PATCH /api/todos/:id`:** **`z.uuid().safeParse`** on param → **400**; **`todoPatchBodySchema.safeParse`** on body → **400**; **`updateTodoById`** → repository **`patchTodoById`** (**`updateMany`** then **`findUnique`**; **`null`** → **404** **`notFound`**); outbound **`todoResponseSchema.safeParse`**; mismatch → **`todo.update.schema_mismatch`** + **500**.
- **`todo.updated`** info log with **`todoId`**.
- **Tests:** PATCH cases include 200 toggle + DB check, 404 unknown UUID, 400 empty body, 400 invalid id, **400** over-max **`description`** (post-CR). **`nx run api:test`** with **`DATABASE_URL`**: **20** passed after CR; **`nx run api:build`** green.

### File List

- `apps/api/src/repositories/todos.repository.ts`
- `apps/api/src/services/todos.service.ts`
- `apps/api/src/app/routes/api/todos.ts`
- `apps/api/src/app/routes/api/todos.spec.ts`
- `apps/api/README.md`

### Review Findings

Code review (`CR`, 2026-04-28).

- [x] [Review][Patch] **Read–update gap:** **`findTodoById`** then **`prisma.todo.update`** could turn a concurrent delete into Prisma **P2025** (**500**). Replaced with **`patchTodoById`**: **`updateMany`** (**`count === 0`** → not found) then **`findUnique`** for the response row; removed unused **`findTodoById`**.

- [x] [Review][Patch] **AC3 / parity with POST CR:** **`PATCH`** with **`description`** over **500** chars must return **400** — added inject test using **`TODO_DESCRIPTION_MAX_LENGTH + 1`**.

**Dismissed:** **`todo.updated`** logged after outbound **`safeParse`** (same pattern as create); acceptable.

**Defer:** **`findUnique`** **null** after **`updateMany`** success (vanishingly rare delete race) still returns **404** — acceptable for MVP.

## Change Log

- **2026-04-28:** Implemented Story 2.3 — **`patchTodoById`** / **`updateTodoById`**, **`PATCH`** route, inject tests, README ✓ on Update.
- **2026-04-28 (CR):** **`patchTodoById`** semantics + PATCH over-max **`description`** test.

---

## Previous story intelligence (2.2)

- **`POST`** uses **`todoCreateBodySchema`**, **`reply.code(201)`**, **`todo.created`** log, outbound **`todoResponseSchema.safeParse`**.
- **Tests:** six route tests including max-length **400** for create; suite title **`Todo REST /api/todos`**.

## Git intelligence summary

- Use **`feat(api):`** scope for the update endpoint (e.g. **`feat(api): add PATCH todo update endpoint`**) per architecture Conventional Commits examples.

## Latest technical information

- **Fastify** dynamic route **`/todos/:id`** with **`prefix: '/api'`** → **`PATCH /api/todos/:id`**. Confirm **`params`** typing if using **`FastifyRequest`** generics.

---

**Ultimate context engine analysis completed — comprehensive developer guide created.**

# Story 2.4: Implement Delete Todo Endpoint

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **user**,
I want **to remove todos I no longer need**,
so that **my list stays relevant**.

## Acceptance Criteria

1. **`DELETE /api/todos/:id`** (full path with existing **`prefix: '/api'`** on the todos plugin) removes the row for **`id`** when it exists. **Success response:** **HTTP 200** with **`{ "data": null }`** so the success envelope matches list/create/update (**`{ "data": … }`**) and keeps **`fastify.inject`** / JSON clients consistent (README table lists success **`data`** as **`null`**; the prose “**Delete — 204**” note is superseded by this decision — update the README example section accordingly in AC4).
2. **Not found:** Well-formed **UUID** that does **not** exist → **HTTP 404**, **`error.code`** **`NOT_FOUND`**, user-safe **`message`** — same pattern as **`PATCH`** [Source: `apps/api/src/app/routes/api/todos.ts`].
3. **Malformed `id`:** Non-UUID **`:id`** → **HTTP 400** **`BAD_REQUEST`** — reuse **`z.uuid().safeParse`** + **`firstZodIssueMessage`** as for **`PATCH`** (do not rely on Prisma for invalid id shapes).
4. **Persistence:** Use **Prisma** in the repository layer. Prefer **`deleteMany({ where: { id } })`** and inspect **`count`** (or equivalent) so a missing row returns **`0`** without **`delete`** throwing **P2025** — mirrors **`patchTodoById`** semantics [Source: `apps/api/src/repositories/todos.repository.ts`].
5. **List invariant:** After a successful delete, **`GET /api/todos`** does **not** include that **`id`** (add or extend a test that creates **≥1** row, deletes one, then lists).
6. **Errors:** Unexpected DB failures → **5xx** + global error envelope (Story **1.3**). Optional structured log on success: **`event: 'todo.deleted'`** with **`todoId`** per [Source: `architecture.md` — Backend logging].
7. **Regression:** **`GET`**, **`POST`**, **`PATCH`** behaviors from Stories **2.1–2.3** unchanged.
8. **Tests:** **`nx test api`** green. Extend **`todos.spec.ts`**: **200** delete existing row → **`{ data: null }`** + **`findUnique`** is **`null`**; **404** unknown UUID; **400** invalid id. **`DATABASE_URL`** guard, **`beforeAll`** Prisma, **`afterEach`** **`deleteMany`** unchanged.

## Tasks / Subtasks

- [x] **AC1 — Repository** (AC: 1, 4)
  - [x] Add **`deleteTodoById`**: **`prisma.todo.deleteMany({ where: { id } })`**; return **`true`** iff **`count > 0`**.
- [x] **AC2 — Service** (AC: 1, 4)
  - [x] Add **`removeTodoById`**: call repository **`deleteTodoById`** (imported as **`deleteTodoRow`**); return **`{ ok: true } | { ok: false, reason: 'not_found' }`**.
- [x] **AC3 — Route** (AC: 1–3, 6–7)
  - [x] Register **`fastify.delete('/todos/:id', …)`** after **`PATCH`**.
  - [x] **UUID** param validation → **400**; **`not_found`** → **404**; success **`reply.send({ data: null })`** **200**.
  - [x] **`todo.deleted`** info log with **`todoId`**.
- [x] **AC4 — Docs** (AC: 1)
  - [x] **`apps/api/README.md`**: **Delete** ✓; **Delete — 200** + JSON example **`{ "data": null }`**; table notes **`400`** bad id.
- [x] **AC5 — Tests** (AC: 5, 8)
  - [x] Inject tests: delete + list invariant, **404**, **400** invalid id.

## Dev Notes

### Carry-over from Story 2.3

- **`:id` handling:** **`z.uuid().safeParse`**, **`firstZodIssueMessage`**, **`httpErrors.notFound` / `badRequest`** — copy the **`PATCH`** param flow for consistency.
- **Repository:** **`updateMany`** / **`deleteMany`** + **`count`** avoids throw-on-missing for idempotent **404** semantics.
- **Tests:** Eleven+ route tests today — keep **`afterEach`** hygiene [Source: `apps/api/src/app/routes/api/todos.spec.ts`].

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| **`/api/todos`**, **`{ data }`**, **`{ error }`** | `architecture.md`; `apps/api/README.md` |
| Route → service → repository | `architecture.md` — Structure Patterns |

### Out of scope

- **Story 2.5** — durability documentation / cross-session narrative.
- **Epic 3** — UI delete interaction.

### Suggested file touch list

- `apps/api/src/repositories/todos.repository.ts` — **UPDATE**
- `apps/api/src/services/todos.service.ts` — **UPDATE**
- `apps/api/src/app/routes/api/todos.ts` — **UPDATE**
- `apps/api/src/app/routes/api/todos.spec.ts` — **UPDATE**
- `apps/api/README.md` — **UPDATE**

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Epic 2, Story 2.4]
- [Source: `_bmad-output/implementation-artifacts/2-3-implement-update-completion-endpoint.md` — PATCH patterns, **`patchTodoById`**]
- [Source: `apps/api/src/app/plugins/error-handler.ts` — **404** / **400** codes]

### Project context

- No **`project-context.md`**; **`architecture.md`** + **`apps/api/README.md`** + this story are normative.

## Dev Agent Record

### Agent Model Used

Composer (Cursor agent)

### Debug Log References

### Completion Notes List

- **`DELETE /api/todos/:id`:** **`deleteTodoById`** repo (**`deleteMany`**, boolean); **`removeTodoById`** service; route mirrors **`PATCH`** **`id`** validation; **200** **`{ data: null }`**; **`todo.deleted`** log.
- **Tests:** Delete + **GET** list invariant; **404** unknown / **400** bad id; **second DELETE** on same id → **404**. **`nx run api:test`** with **`DATABASE_URL`**: **24** passed after CR; **`nx run api:build`** green.

### File List

- `apps/api/src/repositories/todos.repository.ts`
- `apps/api/src/services/todos.service.ts`
- `apps/api/src/app/routes/api/todos.ts`
- `apps/api/src/app/routes/api/todos.spec.ts`
- `apps/api/README.md`

### Review Findings

Code review (`CR`, 2026-04-28).

- [x] [Review][Patch] **Idempotent contract:** Second **`DELETE`** on the same **`id`** must return **404** (row already gone). Added inject test **`DELETE again on same id returns 404`**.

**Dismissed:** **`PATCH`** and **`DELETE`** duplicate **`z.uuid()`** param parsing — small DRY opportunity; defer to a later refactor.

**Defer:** Some APIs return **204** on successful delete — this story standardizes on **200** with **`{ data: null }`** per README; no change.

## Change Log

- **2026-04-28:** Implemented Story 2.4 — **`deleteTodoById`**, **`removeTodoById`**, **`DELETE`** route, tests, README ✓ and **Delete — 200** example.
- **2026-04-28 (CR):** Double-**`DELETE`** → **404** test.

---

## Previous story intelligence (2.3)

- **`PATCH`:** **`patchTodoById`**, **`updateTodoById`** result union, **`todo.updated`** log, outbound **`todoResponseSchema.safeParse`**.
- **Route file:** **`z`** + **`ZodError`** import pattern for **`id`** validation.

## Git intelligence summary

- **`feat(api): add DELETE todo endpoint`** (or similar) per Conventional Commits.

## Latest technical information

- **Fastify** **`fastify.delete('/todos/:id', …)`** with **`prefix: '/api'`** → **`DELETE /api/todos/:id`**.

---

**Ultimate context engine analysis completed — comprehensive developer guide created.**

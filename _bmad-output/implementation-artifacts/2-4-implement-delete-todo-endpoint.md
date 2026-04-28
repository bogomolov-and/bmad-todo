# Story 2.4: Implement Delete Todo Endpoint

Status: ready-for-dev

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

- [ ] **AC1 — Repository** (AC: 1, 4)
  - [ ] Add **`deleteTodoById`** (name may vary): **`prisma.todo.deleteMany({ where: { id } })`** (or **`delete`** with explicit not-found handling — prefer **`deleteMany`** + **`count`**). Return whether a row was removed (**`boolean`** or **`{ deleted: boolean }`**).
- [ ] **AC2 — Service** (AC: 1, 4)
  - [ ] Add **`removeTodoById`** (or **`deleteTodoById`** — avoid clashing with repository name): call repository; return **`{ ok: true } | { ok: false, reason: 'not_found' }`** (or throw mapping in route only — keep one clear pattern).
- [ ] **AC3 — Route** (AC: 1–3, 6–7)
  - [ ] Register **`fastify.delete('/todos/:id', …)`** after **`PATCH`** or in an order that does not break routing (same **`/todos/:id`** param style).
  - [ ] **UUID** param validation → **400**; on **`not_found`** → **404**; on success **`reply.send({ data: null })`** with status **200** (explicit if needed).
  - [ ] Optional **`todo.deleted`** info log with **`todoId`**.
- [ ] **AC4 — Docs** (AC: 1)
  - [ ] **`apps/api/README.md`**: mark **Delete** row with **✓**; replace **“Delete — 204”** prose with **Delete — 200** + **`{ "data": null }`** example JSON matching implementation.
- [ ] **AC5 — Tests** (AC: 5, 8)
  - [ ] Implement inject tests in AC8; verify list excludes deleted id.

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

_(filled at implementation)_

### Debug Log References

### Completion Notes List

### File List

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

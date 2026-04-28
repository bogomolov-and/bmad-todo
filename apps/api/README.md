# `apps/api` — Fastify REST API

Normative product and technical context: [PRD](../../_bmad-output/planning-artifacts/todo-app-prd.md), [Architecture](../../_bmad-output/planning-artifacts/architecture.md) (API naming, format patterns, data model).

## Prisma and Postgres

- Schema: `prisma/schema.prisma` (table `todos`, snake_case columns, Prisma `camelCase` + `@map`).
- Prisma ORM 7 uses `prisma.config.ts` (this folder) for the database URL and migration path; `DATABASE_URL` matches [`.env.example`](../../.env.example) when using Docker Compose from the repo root.
- From the **repository root**:

  ```bash
  docker compose up -d
  npx prisma migrate dev --config=apps/api/prisma.config.ts
  npx prisma generate --config=apps/api/prisma.config.ts
  ```

- **Vitest:** `src/lib/prisma.todo.spec.ts` runs only when `DATABASE_URL` is set (e.g. local Compose). In environments without Postgres, that suite is skipped; Zod tests still run.

## Domain validation (Zod)

- `src/schemas/todo.schemas.ts` — todo description (**required**, max **500** characters), create/patch request shapes, and response DTOs (`createdAt` as **ISO 8601** string). Import these from route modules in Epic 2.

## REST contract: `/api/todos`

Base path **`/api/todos`**. Success bodies use **`{ "data": … }`**. Errors use **`{ "error": { "code": string, "message": string, "details"?: unknown } }`**. Use **4xx** for client mistakes (validation, not found) and **5xx** for server failures.

| Operation | Method & path | Request body | Success `data` | Typical errors |
|-----------|---------------|--------------|------------------|----------------|
| List | `GET /api/todos` | — | `Todo[]` | `500` `{ error: { code, message } }` |
| Create | `POST /api/todos` | `{ "description": string }` | `Todo` | `400` validation; `500` server |
| Update | `PATCH /api/todos/:id` | `{ "description"?: string, "completed"?: boolean }` (≥1 field) | `Todo` | `400` validation; `404` not found; `500` server |
| Delete | `DELETE /api/todos/:id` | — | `null` or deleted id (TBD in routes) | `404`; `500` |

`Todo` JSON shape (camelCase):

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "description": "Pick up dry cleaning",
  "completed": false,
  "createdAt": "2026-04-28T12:00:00.000Z"
}
```

### Example envelopes

**List — 200**

```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "description": "Example",
      "completed": false,
      "createdAt": "2026-04-28T12:00:00.000Z"
    }
  ]
}
```

**Create — 201**

```json
{
  "data": {
    "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
    "description": "New task",
    "completed": false,
    "createdAt": "2026-04-28T12:05:00.000Z"
  }
}
```

**Update — 200**

```json
{
  "data": {
    "id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
    "description": "Updated text",
    "completed": true,
    "createdAt": "2026-04-28T12:05:00.000Z"
  }
}
```

**Delete — 204**  
No body (or `{ "data": null }` if the implementation standardizes on JSON — decide in Epic 2).

**Client error — 400**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body",
    "details": { "field": "description", "issue": "too_long" }
  }
}
```

**Not found — 404**

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Todo not found"
  }
}
```

Route handlers and global error formatting are **Story 1.3 / Epic 2**; this document is the contract reference for parallel work.

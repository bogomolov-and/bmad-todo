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

- **Vitest:** `src/lib/prisma.todo.spec.ts` and `src/app/routes/api/todos.spec.ts` run only when **`DATABASE_URL`** is set (e.g. local Compose). Without Postgres, those suites are skipped; other tests still run.

## CORS

- Env: **`CORS_ORIGINS`** — comma-separated list (e.g. `http://localhost:4200,https://app.example.com`). If unset, the API defaults to allowing **`http://localhost:4200`** for local Vite (`nx serve web` on port **4200**).
- Non-browser clients (no `Origin` header) are allowed so `curl` and **`fastify.inject`** tests keep working.

## Logging (structured)

Server logs (Fastify / pino) should carry stable keys for operations and tracing:

| Key | When |
|-----|------|
| **`requestId`** | Every request (`genReqId` in `main.ts`, overridable with header **`x-request-id`**) |
| **`route`** | Request path / router template where available |
| **`statusCode`** | Response status (e.g. on `http.request.complete`) |
| **`event`** | e.g. `http.request.complete`, `http.request.error`, `http.request.not_found` |

## Domain validation (Zod)

- `src/schemas/todo.schemas.ts` — todo description (**required**, max **500** characters), create/patch request shapes, and response DTOs (`createdAt` as **ISO 8601** string). Import these from route modules in Epic 2.

## REST contract: `/api/todos`

Base path **`/api/todos`**. Success bodies use **`{ "data": … }`**. Errors use **`{ "error": { "code": string, "message": string, "details"?: unknown } }`**. Use **4xx** for client mistakes (validation, not found) and **5xx** for server failures.

Global **`setErrorHandler`** / **`setNotFoundHandler`** map failures to that error JSON. **5xx** responses use a generic user-safe **`message`**; details and stacks stay in logs, not in the response body.

### Health

| Operation | Method & path | Success `data` |
|-----------|---------------|----------------|
| Health | `GET /api/health` | `{ "status": "ok" }` |

**200 example**

```json
{
  "data": {
    "status": "ok"
  }
}
```

| Operation | Method & path | Request body | Success `data` | Typical errors |
|-----------|---------------|--------------|------------------|----------------|
| List | `GET /api/todos` ✓ | — | `Todo[]` (ordered **`createdAt` asc**, **`id` asc**) | `500` `{ error: { code, message } }` |
| Create | `POST /api/todos` ✓ | `{ "description": string }` | `Todo` | `400` validation; `500` server |
| Update | `PATCH /api/todos/:id` ✓ | `{ "description"?: string, "completed"?: boolean }` (≥1 field) | `Todo` | `400` validation; `404` not found; `500` server |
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

**Story 1.3** adds health, CORS, structured logging hooks, and the global error envelope. **Story 2.1** implements **`GET /api/todos`** (list). **`POST` / `PATCH` / `DELETE`** are stories **2.2–2.4**. Routes are registered from `src/app/app.ts` (explicit `register` for predictable plugin order and reliable **Vitest** runs).

## Web client (reference)

The SPA uses **`VITE_API_URL`** and **TanStack Query**; API errors are parsed into a shared **`ApiError`** shape in **`apps/web/src/api/`** (see architecture — server state).

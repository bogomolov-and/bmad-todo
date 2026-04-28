# Story 5.3: Expose OpenAPI docs for the Fastify API

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **developer or integrator**,
I want **a machine-readable OpenAPI 3.x description and browsable docs for the existing `/api` routes**,
so that **the HTTP contract stays discoverable without hand-maintaining a second spec**, in line with **`architecture.md`** (post-CRUD OpenAPI phase).

## Acceptance Criteria

1. **Dependencies:** Add **`@fastify/swagger`** and **`@fastify/swagger-ui`** (versions compatible with **`fastify` ~5.2** in this repo — verify peer ranges on install). No public portal or auth hardening required for this story (local / gated only; see AC3). [Source: `architecture.md` — API Documentation & Evolution]

2. **Single source of truth from Zod:** Existing validation lives in **`apps/api/src/schemas/todo.schemas.ts`** and route handlers (`safeParse`, etc.). OpenAPI route **`schema`** (body, params, response) must be **derived from the same Zod definitions** — e.g. **`z.toJSONSchema()`** (Zod v4) and/or composable wrappers — so fields are **not duplicated by hand** in parallel models. If a schema construct does not convert cleanly, document the exception in Dev Notes and use the smallest hand-written JSON Schema fragment only where necessary. [Source: `architecture.md` — avoid two divergent models]

3. **Non-production gating:** Swagger UI and spec JSON must **not** be exposed in production deployments by default. Acceptable patterns (pick one, document in **`apps/api/README.md`** and root **`README.md`**):
   - register docs plugins only when **`OPENAPI_ENABLED=true`** (or equivalent), **or**
   - register only when **`NODE_ENV !== 'production'`**.  
   Production **`nx build api`** / Cloud Run image must default to **no** public `/docs` unless the operator explicitly opts in. [Source: `architecture.md` — “dev or non-prod only until hardened”]

4. **Coverage:** OpenAPI (or merged spec) must describe at minimum:
   - **`GET /api/health`**
   - **`GET /api/todos`**, **`POST /api/todos`**, **`PATCH /api/todos/:id`**, **`DELETE /api/todos/:id`**  
   Success shapes should reflect **`{ data: … }`** where applicable; document **`error`** envelope at a high level (global error handler) if full per-status schemas are out of scope.

5. **Registration order:** Swagger plugins integrate with Fastify’s route lifecycle — register **`@fastify/swagger`** (and UI) in **`apps/api/src/app/app.ts`** (or a dedicated **`plugins/openapi.ts`** `fastify-plugin`) in an order that does **not** break **`cors`**, **`error-handler`**, or existing **`/api`** routes. UI base path must avoid clashing with **`/api/todos`** (e.g. **`/api/docs`** UI + **`/api/docs/json`** or the plugin defaults — document the chosen URLs).

6. **Tests:** Add or extend **`apps/api`** tests so that when OpenAPI is **enabled** (test env flag), **`fastify.inject`** against the **raw OpenAPI JSON** route (whatever **`@fastify/swagger`** exposes) returns **200** and a JSON body whose **`paths`** includes **`/api/todos`** and **`/api/health`** (or the prefixed paths your app uses — assert consistently with registration). When disabled in “prod-like” config, assert **UI** route is **not** registered or returns **404** — choose one explicit behavior and document it.

7. **Docs + alignment:** Update **`apps/api/README.md`** (new subsection: OpenAPI / local docs, env flags, URLs). Update **`_bmad-output/implementation-artifacts/architecture-alignment-summary.md`**: move **OpenAPI** from **Not implemented** to **Met** (with file references), and adjust §4 / §5 bullets that still say OpenAPI is missing.

8. **Verification:** **`npx nx run api:test`**, **`npm run check`**, and **`npx nx build api`** succeed.

## Tasks / Subtasks

- [x] **AC1 — Dependencies** (AC: 1, 8)
  - [x] Add **`@fastify/swagger`** and **`@fastify/swagger-ui`**; resolve peer warnings; update lockfile.
- [x] **AC2 — Zod → JSON Schema bridge** (AC: 2, 4)
  - [x] Introduce a small module (e.g. `src/openapi/` or next to `todo.schemas.ts`) that exports JSON Schema fragments / route `schema` objects built from **`todo.schemas`** (+ envelopes).
- [x] **AC3 — Register plugins + gating** (AC: 3, 5, 8)
  - [x] Wire registration in **`app.ts`** (or plugin); implement env gating; confirm **`main.ts`** / deploy path defaults safe for prod.
- [x] **AC4 — Route schemas** (AC: 4, 5)
  - [x] Attach **`schema`** to todo + health routes (or equivalent swagger route definitions) so generated spec lists operations and bodies/responses.
- [x] **AC5 — Tests** (AC: 6, 8)
  - [x] Add **`fastify.inject`** coverage for spec route(s) enabled vs disabled.
- [x] **AC6 — README + alignment** (AC: 7, 8)
  - [x] Update **`apps/api/README.md`**, **`architecture-alignment-summary.md`**, and a short pointer in root **`README.md`** if helpful.

## Dev Notes

### Epic and dependencies

- **Epic 5** — Quality / DX / contract hardening; **`sprint-status.yaml`** is source of truth until epics markdown lists Epic 5.
- **Story 5-2** may still be **`ready-for-dev` / `in-progress`** — no hard dependency; OpenAPI is API-only.
- **Story 5-1** (ESLint): **`eslint.config.mjs`** — avoid `*/` inside block comments when documenting glob paths.

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| OpenAPI after CRUD; `@fastify/swagger` + local UI | `architecture.md` — API Documentation & Evolution |
| Zod at boundary; avoid duplicate models | `architecture.md`; existing **`todo.schemas.ts`** |
| JSON **`data`** / **`error`** envelopes | `apps/api/README.md`, route plugins |

### Current code (do not guess — read before edit)

- **`apps/api/src/app/app.ts`** — plugin order and route prefixes.
- **`apps/api/src/app/routes/api/todos.ts`**, **`health.ts`** — handlers use **`safeParse`**; adding Fastify **`schema`** should align with actual status codes (**201** on create, etc.).
- **`apps/api/src/main.ts`** — how **`NODE_ENV`** or env vars are read today (if at all).

### Optional research (no mandate to adopt)

- **`fastify-lor-zod`** integrates Zod v4 with **`@fastify/swagger`** but may require **newer Fastify** than **5.2.x** — evaluate in implementation; prefer staying on current Fastify unless the team accepts a minor bump with full regression test.
- Zod v4 **`toJSONSchema`** / per-schema **`.toJSONSchema()`** — see Zod **JSON Schema** docs for **`target`** (`draft-07` / `openapi-3.0`) compatibility with **`@fastify/swagger`**.

### References

- [Source: `_bmad-output/planning-artifacts/architecture.md` — API Documentation & Evolution]
- [Source: `_bmad-output/implementation-artifacts/architecture-alignment-summary.md` — §2 OpenAPI row, §5 item 3]
- [Source: `@fastify/swagger` README](https://github.com/fastify/fastify-swagger)
- [Source: `@fastify/swagger-ui` README](https://github.com/fastify/fastify-swagger-ui)

## Dev Agent Record

### Agent Model Used

Cursor agent (Composer)

### Debug Log References

_(none)_

### Completion Notes List

- **`OPENAPI_ENABLED`** + **`NODE_ENV`** gating in **`openapi-enabled.ts`**; prod defaults off unless **`OPENAPI_ENABLED=true`**.
- **`/api/docs`** (UI) and **`/api/docs/json`** (spec); **`@fastify/swagger`** before **`/api`** routes, UI after.
- **`route-schemas.ts`**: Zod **`toJSONSchema({ target: 'openapi-3.0' })`**; small hand-written **`PATCH`** body schema (≥1 property).
- **`openapi.spec.ts`**: enabled → **200** + paths; disabled → **404** on **`/api/docs/json`**.

### File List

- `package.json`, `package-lock.json` — **`@fastify/swagger`**, **`@fastify/swagger-ui`**
- `apps/api/src/lib/openapi-enabled.ts`
- `apps/api/src/openapi/route-schemas.ts`
- `apps/api/src/openapi/openapi.spec.ts`
- `apps/api/src/app/app.ts`
- `apps/api/src/app/routes/api/health.ts`
- `apps/api/src/app/routes/api/todos.ts`
- `apps/api/README.md`
- `.env.example`
- `README.md`
- `_bmad-output/implementation-artifacts/architecture-alignment-summary.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

## Project context reference

- Normative: **`architecture.md`** + **`apps/api/README.md`**.

## Story completion status

**done** — Accepted after review; merged to **`main`** (commit **`a030b6d`**).

## Change Log

- **2026-04-28:** Create-story (**CS**) — Story **5.3** OpenAPI for Fastify API; sprint **`5-3-expose-openapi-docs-for-fastify-api` → `ready-for-dev`**.
- **2026-04-28:** Dev-story (**DS**) — OpenAPI wired, tests, READMEs, alignment summary, sprint → **`review`**.
- **2026-04-28:** Story and sprint marked **`done`**; **Epic 5** complete in **`sprint-status.yaml`**.

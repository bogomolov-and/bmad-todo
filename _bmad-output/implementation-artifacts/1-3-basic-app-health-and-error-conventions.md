# Story 1.3: Basic App Health and Error Conventions

Status: done

<!-- Ultimate context engine analysis completed — comprehensive developer guide for Story 1.3 -->

## Story

As a **developer**,
I want **baseline API health visibility, structured logging, consistent JSON error envelopes on the API, CORS that matches how the SPA calls the API in dev, and TanStack Query as the only server-state surface on the web — with a shared client-side understanding of API errors**,
so that **failures are debuggable in logs, safe for users in JSON, and Epic 2/3 work does not fight ad-hoc `fetch` or divergent error shapes**.

## Acceptance Criteria

1. **Structured API errors (no stack leakage):** For handled failures surfaced to the client as JSON, responses use the contract from [Source: `apps/api/README.md` — REST contract] and [Source: `_bmad-output/planning-artifacts/architecture.md` — Format Patterns]: **`{ "error": { "code": string, "message": string, "details"?: unknown } }`**. User-facing **`message`** is safe (no raw stack traces, no internal exception strings in production-style paths). **`code`** is a stable machine-oriented string (e.g. `VALIDATION_ERROR`, `NOT_FOUND`, `INTERNAL_ERROR`). Technical detail belongs in **server logs**, not the JSON body.
2. **API health:** A simple **readiness-style** HTTP endpoint exists under the **`/api`** prefix (e.g. **`GET /api/health`**) returning the **success envelope** (e.g. `{ "data": { "status": "ok" } }` or equivalent minimal payload) with **200** when the process is up. Document it in **`apps/api/README.md`** next to the existing contract section.
3. **Structured logging:** API logs include **stable keys** per [Source: `_bmad-output/planning-artifacts/architecture.md` — Communication Patterns → Backend logging]: at minimum **`requestId`** (generated per request if absent), **`route`** (or method+url pattern), and **`statusCode`** on the response path; use **`event`** naming where you emit domain-style events (e.g. `http.request.complete`). Prefer **Fastify child loggers** or serializers rather than ad-hoc `console.log` in request paths.
4. **CORS:** Register **`@fastify/cors`** with an **explicit allowlist** driven by environment (e.g. comma-separated origins). Defaults must cover **local dev**: Vite **`http://localhost:4200`** calling API **`http://localhost:3000`**. Document variable(s) in **`.env.example`**, **`apps/api/README.md`**, and root **`README.md`** if new keys are added.
5. **Web + TanStack Query:** Add **`@tanstack/react-query`** (v5, aligned with [Source: `_bmad-output/planning-artifacts/architecture.md` — Frontend server state]). Wrap the app with **`QueryClientProvider`**. Introduce **`apps/web/src/api/`** with: a small **HTTP helper** for calling the API base URL (`import.meta.env.VITE_API_URL` per [Source: `.env.example`]); a **typed parser** that maps non-OK JSON responses to a **`ApiError`** (or similarly named) shape matching **`error.code` / `error.message` / `error.details`**. **Do not** add ad-hoc `fetch` for remote data in feature components — any demo query (e.g. against **`GET /api/health`**) must go through **Query** (e.g. `useQuery`) to prove the wiring.
6. **Tests:** **`nx test api`** remains green; add **`fastify.inject`** tests proving **`GET /api/health`** and at least **one** error path returns the **error envelope** (e.g. trigger a **404** via `httpErrors` from `@fastify/sensible` or a throw mapped by your error handler). **`nx test web`** remains green; add a **unit test** for the API error JSON → **`ApiError`** parser (valid error body, malformed body fallback).

## Tasks / Subtasks

- [x] **AC1 — Global error handling** (AC: 1)
  - [x] Add Fastify plugin `apps/api/src/app/plugins/error-handler.ts` registered from **`app.ts`** (with sensible + CORS before routes); implement **`setErrorHandler`** (and if needed **`setNotFoundHandler`**) so unknown routes and thrown errors serialize to the **error envelope** and correct status codes.
  - [x] Ensure **5xx** responses do not include **`stack`** in JSON; log full error server-side with `requestId` correlation.
- [x] **AC2 — Health route** (AC: 2)
  - [x] Register **`GET /api/health`** (new route module under `apps/api/src/app/routes/`, consistent with [Source: `apps/api/src/app/app.ts` — AutoLoad routes pattern]).
  - [x] Update **`apps/api/README.md`** with health row + example JSON.
- [x] **AC3 — Logging** (AC: 3)
  - [x] Configure **`genReqId`**, serializers, or a small logging plugin so request logs carry **`requestId`**, **`route`**, **`statusCode`** (and **`event`** where appropriate). Extend **`apps/api/README.md`** with a short “Logging” subsection listing the stable keys.
- [x] **AC4 — CORS** (AC: 4)
  - [x] Add **`@fastify/cors`** dependency; register in `app/plugins` with allowlist from env.
  - [x] Document **`CORS_ORIGINS`** (or chosen name) in `.env.example`, **`apps/api/README.md`**, and root **`README.md`**.
- [x] **AC5 — Web Query + error contract** (AC: 5–6)
  - [x] Add **`@tanstack/react-query`**; wrap **`apps/web/src/main.tsx`** or `app.tsx` tree with **`QueryClientProvider`** (sensible defaults: no excessive refetch in dev unless you document why).
  - [x] Implement **`apps/web/src/api/`** (`http.ts`, `api-error.ts` or equivalent **kebab-case** modules per architecture naming).
  - [x] Add a minimal **`useApiHealth`** (or similar) hook using **`useQuery`** calling **`GET /api/health`** (can render nothing in UI for this story — hook existence + test is enough; optional one-line dev label is fine).
  - [x] Vitest tests for parser + keep **`app.spec.tsx`** passing (update if provider wrap affects RTL).

## Dev Notes

### Carry-over from Stories 1.1–1.2 (do not regress)

- **Nx layout:** `apps/api`, `apps/web`; **Node 24**; Vitest for both; no new test runners.
- **Prisma 7:** Keep **`prisma.config.ts`** and **`--config=apps/api/prisma.config.ts`** workflow untouched unless this story requires a doc tweak.
- **API contract:** Success **`{ data }`**, errors **`{ error: { code, message, details? } }`** — [Source: `apps/api/README.md`].
- **Zod:** Lives in `apps/api/src/schemas/` for Epic 2; this story does **not** need new Zod schemas except if you factor shared error types (optional).

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| Error JSON shape + no stacks to client | `architecture.md` — **Format Patterns**, **Process Patterns → Error Handling** |
| Backend logging keys | `architecture.md` — **Communication Patterns → Backend logging** |
| CORS allowlist | `architecture.md` — **Authentication and Security → Browser API access** |
| TanStack Query only for remote todo state | `architecture.md` — **Communication Patterns → Frontend server state** |
| Web `src/api/` for clients + hooks | `architecture.md` — **Structure Patterns → Frontend** |

**Path reality check:** Generated Fastify layout uses **`apps/api/src/app/plugins/`** and **`apps/api/src/app/routes/`** (see `@fastify/autoload` in `app.ts`). Architecture diagrams sometimes say `src/plugins/` — **follow the repo**, not the diagram, unless you intentionally refactor (out of scope).

### Out of scope (explicit)

- **Epic 2:** Full **`/api/todos`** CRUD routes, Prisma writes in handlers, full Zod validation on routes (beyond what you need to test error serialization).
- **Epic 3:** Real todo UI, list screens, MUI error state polish (beyond minimal provider + optional dev smoke).
- **Story 1.3 scope boundary:** Do not add **global OpenAPI/Swagger** here unless architecture explicitly required it for this story (it does not).

### Suggested file touch list

**API (new/updated)**

- `apps/api/src/app/plugins/error-handler.ts` (new)
- `apps/api/src/app/plugins/cors.ts` or merge into existing plugin order (new; **register CORS before routes** per Fastify docs)
- `apps/api/src/app/routes/health.ts` or `api/health.ts` matching autoload file naming (new)
- `apps/api/src/main.ts` — only if you centralize logger config at root instance (optional)
- `apps/api/README.md` — health, CORS env, logging keys, error behavior
- `apps/api/**/*.spec.ts` — inject tests

**Web (new/updated)**

- `package.json` (root) — add `@tanstack/react-query`, `@fastify/cors` (api-side cors is root workspace in this repo)
- `apps/web/src/api/*.ts` — HTTP + error parsing
- `apps/web/src/main.tsx` and/or `apps/web/src/app/app.tsx` — `QueryClientProvider`
- `apps/web/src/**/*.spec.ts` / `*.spec.tsx` — parser + adjust app test if needed

**Repo**

- `.env.example` — CORS origins (and confirm `VITE_API_URL` still documented)
- `README.md` — CORS / health pointer to `apps/api/README.md` if useful

### Testing requirements

- **API:** Prefer **`fastify.inject`** without binding a port; assert headers/body JSON for `/api/health` and one error case.
- **Web:** Unit-test the error parser in isolation (fixture JSON strings).
- **Coverage:** Architecture mentions **≥ 70%** long-term; for this story, do not introduce failing thresholds — if you add coverage config, keep thresholds at or below current measured coverage or leave defaults unchanged and note in completion notes.

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Epic 1, Story 1.3]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — API errors, CORS, logging, Structure/Format/Communication patterns]
- [Source: `_bmad-output/planning-artifacts/todo-app-prd.md` — reliability / error expectations where applicable]
- [Source: `_bmad-output/implementation-artifacts/1-2-define-todo-domain-contract.md` — API envelope + README contract]
- [Source: `apps/api/src/app/app.ts` — plugin + route registration order]
- [Source: `apps/api/src/app/plugins/sensible.ts` — existing plugin pattern]

### Project context

- No `project-context.md`; **`architecture.md`** remains normative.

## Dev Agent Record

### Agent Model Used

Composer (Cursor agent)

### Debug Log References

- **`@fastify/autoload`** for routes failed under **Vitest** (`import` of `.ts` as ESM in CJS package). Routes are **`register`ed explicitly** from `app.ts` instead; **`@fastify/autoload`** removed from workspace `package.json` as unused.

### Completion Notes List

- **`useApiHealth`** uses **`staleTime: 30_000`** (documented in story “latest tech notes”).
- **`CORS_ORIGINS`** defaults to `http://localhost:4200` when unset; missing **`Origin`** allowed for non-browser clients.

### File List

- `apps/api/src/main.ts` — `genReqId`, `x-request-id`
- `apps/api/src/app/app.ts` — explicit plugin + route registration
- `apps/api/src/app/plugins/cors.ts`, `error-handler.ts`, `request-log.ts`, `sensible.ts`
- `apps/api/src/app/routes/api/health.ts`
- `apps/api/src/app/app.spec.ts`
- `apps/web/src/main.tsx`, `apps/web/src/app/app.tsx`, `apps/web/src/app/app.spec.tsx`
- `apps/web/src/api/api-error.ts`, `http.ts`, `http.spec.ts`, `use-api-health.ts`, `api-error.spec.ts`
- `apps/api/README.md`, `README.md`, `.env.example`
- `package.json`, `package-lock.json` — `@tanstack/react-query`, `@fastify/cors`; removed `@fastify/autoload`

### Review Findings

Code review (`CR`, 2026-04-28) — Blind Hunter + Edge Case Hunter + Acceptance Auditor.

- [x] [Review][Patch] **`apiGetJson`** must reject **200** responses that are not valid `{ data }` JSON — `apps/web/src/api/http.ts` (fixed: throw **`ApiError` `INVALID_RESPONSE`**; tests in `http.spec.ts`).

- [x] [Review][Defer] **4xx `error.message`** is passed through from `err.message` on the API; some libraries could surface verbose text on **400**. Defer tightening to per-route mappers in **Epic 2** when Zod/validation errors are standardized.

**Dismissed:** Dropping **`@fastify/autoload`** is an intentional tradeoff (documented in Dev Agent Record); reintroduce with a Vitest-safe strategy if route count warrants it.

---

## Previous story intelligence (1.2)

- **Prisma 7 + `prisma.config.ts`:** Do not move `DATABASE_URL` back into `schema.prisma`.
- **`PrismaClient`:** Use `@prisma/adapter-pg` + `pg` when adding DB code later; **`apps/api/src/lib/prisma.ts`** is the factory/singleton pattern.
- **Tests:** DB integration tests must **`describe.skip`** when `DATABASE_URL` is unset and avoid creating clients at module scope (use **`beforeAll`**). Use **`try`/`finally`** for cleanup when mutating the database.
- **Docs:** Keep **`apps/api/README.md`** the deep contract; root README stays high-level.

## Git intelligence (recent patterns)

- Conventional Commits: `feat(api): …`, `fix(api): …`, `chore(repo): …`.
- Story 1.2 introduced workspace deps at **root** `package.json` — add new packages the same way unless you split per-app `package.json` later (not required now).

## Latest tech notes (sanity)

- **Fastify 5** + **`@fastify/cors`** — use current major compatible with Fastify 5 (npm will resolve); register CORS early.
- **TanStack Query v5** — use `QueryClient`, `QueryClientProvider`, `useQuery`; default `staleTime` for health can be short (e.g. 30s) or `0` for dev visibility — document choice briefly.

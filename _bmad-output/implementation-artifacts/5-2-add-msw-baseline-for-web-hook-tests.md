# Story 5.2: Add MSW baseline for web hook / API tests

Status: review

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **team**,
I want **Mock Service Worker (MSW) wired into `apps/web` Vitest** with shared handlers for **`/api/*`**,
so that **TanStack Query hooks can be tested against realistic HTTP** (including **cache invalidation**) per **`architecture.md`**, without ad-hoc **`fetch`** stubs everywhere.

## Acceptance Criteria

1. **Dependency:** Add **`msw`** (current **v2** line) as a **root `devDependency`** (monorepo installs once; Vitest resolves from workspace). Lock to a **stable semver** compatible with **Node 24** and **Vitest ~4.1** used in this repo. [Source: `package.json`; [MSW Vitest integration](https://mswjs.io/docs/integrations/node)]

2. **Handlers + server:** Under **`apps/web/src/`**, add a small **test-only** module layout (names flexible but keep colocation clear), for example:
   - **`handlers.ts`** — default **`http.*`** handlers for **`GET /api/health`**, **`GET /api/todos`**, **`POST /api/todos`**, **`PATCH /api/todos/:id`**, **`DELETE /api/todos/:id`** using the **same JSON envelopes** as the real API (`{ data: … }` success; error envelope shape when you test errors).
   - **`msw-server.ts`** (or equivalent) — export **`setupServer(...handlers)`** instance; **no** `msw`/`setupServer` imports in production bundles (only from specs + **`vitest-setup`**).
   - Handlers must match how **`joinUrl`** in **`apps/web/src/api/http.ts`** builds URLs: when **`VITE_API_URL`** is set (e.g. **`http://localhost:3000`**), requests are **absolute** to that origin — tests should **`vi.stubEnv('VITE_API_URL', 'http://localhost:3000')`** (existing pattern) and handlers should target that base (helper constant is fine).

3. **Vitest lifecycle:** Extend **`apps/web/src/vitest-setup.ts`** (already referenced from **`apps/web/vite.config.mts`** `test.setupFiles`) to **`beforeAll` → `server.listen({ onUnhandledRequest: 'error' })`**, **`afterEach` → `server.resetHandlers()`**, **`afterAll` → `server.close()`** (or the MSW-recommended Vitest recipe you adopt). **`onUnhandledRequest: 'error'`** is preferred so new tests fail fast if a route is missing. [Source: MSW docs; current `setupFiles` in `vite.config.mts`]

4. **Proof test (hooks + invalidation):** Add **at least one** new spec (e.g. **`use-create-todo.spec.tsx`** or focused **`todo-query-msw.spec.tsx`**) that:
   - Renders **`QueryClientProvider`** + **`renderHook`** (or RTL mount) for **`useCreateTodo`** (and optionally **`useTodosList`**),
   - Uses **MSW** (not **`vi.fn` on `globalThis.fetch`**) for **`POST /api/todos`** and **`GET /api/todos`**,
   - Asserts that after a successful create, **`todoQueryKeys.list()`** data **refetches** or updates as expected (e.g. **`waitFor`** list length / description from **invalidation** path in **`use-create-todo.ts`**).

5. **No regressions:** **`npx nx run web:test`**, **`npm run test`**, and **`npm run check`** pass. Existing specs may keep **`fetch` mocks** for this story; **do not** break them. Optional stretch (not required): convert **one** existing **`fetch`** mock test to MSW if it reduces duplication.

6. **Architecture alignment doc:** Update **`_bmad-output/implementation-artifacts/architecture-alignment-summary.md`**: change the **MSW** row in §2 from **Not implemented** to **Met** with concrete paths (`handlers`, `vitest-setup`, new spec). Adjust §4 / §5 bullets that say “no MSW” so they stay accurate (e.g. §5 item 2 becomes **done** or points to this story).

7. **README (short):** Add **one** sentence or bullet under **npm scripts** / testing area noting that **Vitest** can use **MSW** for `/api` (link to `src/...` handler entry is enough). Keeps onboarding honest with CI.

## Tasks / Subtasks

- [x] **AC1 — Install MSW** (AC: 1, 5)
  - [x] Add **`msw`** to root **`package.json`** `devDependencies`; run **`npm install`**; commit lockfile updates.
- [x] **AC2 — Handlers + server module** (AC: 2, 5)
  - [x] Implement default handlers + **`setupServer`** export under **`apps/web/src/`** (test-oriented path); document default fixture data (empty list vs sample todos) in Dev Notes.
- [x] **AC3 — Vitest setup** (AC: 3, 5)
  - [x] Wire **`vitest-setup.ts`** lifecycle; verify **unhandled** requests fail in a deliberate “missing handler” spike (local sanity) then restore.
- [x] **AC4 — Hook invalidation spec** (AC: 4, 5)
  - [x] Add new **`*.spec.tsx`** proving **MSW** + **invalidateQueries** behavior for **`useCreateTodo`** (and list query).
- [x] **AC5 — Docs** (AC: 6, 7)
  - [x] Patch **`architecture-alignment-summary.md`** and **`README.md`** as above.

## Dev Notes

### Epic and dependencies

- **Epic 5** — Quality / DX hardening (same epic as **5-1**; **`todo-app-epics-and-stories.md`** may not list Epic 5 yet — brownfield tracking in **`sprint-status.yaml`**).
- **Depends on:** nothing from **5-1** for compilation; **5-1** can remain **`review`** while this ships.
- **Previous story (5-1) intelligence:** Root **`lint`** is **`nx run-many -t lint -p web,api`**; avoid **`*/`** inside **`/**`** block comments in **`eslint.config.mjs`** (glob text can terminate the comment).

### Default MSW fixture (implementation)

- In-memory **`todos`** array starts **empty** each test via **`resetMswTodoStore()`** + **`server.resetHandlers()`** + **`server.close()` / `listen()`** so specs that replace **`globalThis.fetch`** do not leave **`fetch`** detached from MSW for the next test.

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| MSW preferred for hook/query tests | `architecture.md` — **Test Strategy** → Frontend → *Hooks / Query integration* |
| JSON **`data`** / **`error`** envelopes | `architecture.md` — API patterns; mirror **`apps/api`** route tests + **`http.ts`** |
| Vitest + RTL, jsdom | `architecture.md`; **`vite.config.mts`** |
| Coverage ≥70% statements (web) | Existing **`coverage.thresholds`** — **`coverage.exclude`: `src/test/**`** keeps MSW harness out of the app coverage ratio (architecture “omit mocks”). |

### Project structure notes

- **Query hooks to know:** `apps/web/src/features/todos/use-todos-list.ts`, `use-create-todo.ts`, `use-update-todo-completion.ts`, `use-delete-todo.ts`; keys in **`todo-query-keys.ts`**.
- **HTTP client:** `apps/web/src/api/http.ts` — **`apiBaseUrl()`** uses **`import.meta.env.VITE_API_URL`**; tests already **`vi.stubEnv('VITE_API_URL', 'http://localhost:3000')`** in several specs — **keep that** so MSW sees absolute URLs.
- **Existing tests:** Heavy **`globalThis.fetch = vi.fn(...)`** pattern in **`todo-list-screen.spec.tsx`**, **`http.spec.ts`**, etc. **Leave as-is** unless you explicitly take the optional migration (AC5).

### Testing requirements

- Prefer **`renderHook`** from **`@testing-library/react`** with a fresh **`QueryClient`** per test (`retry: false` on queries/mutations where needed).
- Use **`waitFor`** for async assertions after mutations.
- **`server.use(...)`** for per-test overrides (e.g. force **500** once) if you add negative-path coverage; not required for minimal AC4.

### Library / version notes

- **MSW 2.x** uses **`http.get` / `http.post`** from **`msw`**, **`setupServer`** from **`msw/node`**. Do not use legacy **`rest.*`** from v1.
- If TypeScript complains about **`Request`/`Response`**, align with **Vitest** / **DOM** lib already in **`apps/web` tsconfig**.

### References

- [Source: `_bmad-output/planning-artifacts/architecture.md` — Test Strategy (MSW, hooks)]
- [Source: `_bmad-output/implementation-artifacts/architecture-alignment-summary.md` — §2 MSW row, §5 item 2]
- [Source: `apps/web/src/api/http.ts`, `apps/web/vite.config.mts`, `apps/web/src/vitest-setup.ts`]
- [Source: MSW — Node / Vitest setup](https://mswjs.io/docs/integrations/node)

## Dev Agent Record

### Agent Model Used

Composer (DS 5-2)

### Debug Log References

### Completion Notes List

- Added **`msw` ^2.7** root **`devDependency`** (`package-lock.json` updated).
- **`apps/web/src/test/handlers.ts`**: **`MSW_API_BASE`**, in-memory todos, **`resetMswTodoStore`**, handlers for health + todos CRUD (DELETE returns **`{ data: null }`** like Fastify).
- **`apps/web/src/test/msw-server.ts`**: **`setupServer(...handlers)`**.
- **`vitest-setup.ts`**: **`beforeAll` listen** with **`onUnhandledRequest: 'error'`**; **`afterEach`** reset store, **`resetHandlers`**, **`close`/`listen`** to restore MSW after tests that replace **`fetch`**; **`afterAll` close**.
- **`use-create-todo.spec.tsx`**: **`renderHook`** with **`useTodosList`** + **`useCreateTodo`**, asserts list refetch after **`mutateAsync`**.
- **`vite.config.mts`**: **`coverage.exclude`** for **`src/test/**`**.
- **`README.md`** + **`architecture-alignment-summary.md`** updated per AC6–7.
- Verified **`npm run check`**.

### File List

- `package.json`
- `package-lock.json`
- `apps/web/src/test/handlers.ts`
- `apps/web/src/test/msw-server.ts`
- `apps/web/src/vitest-setup.ts`
- `apps/web/src/features/todos/use-create-todo.spec.tsx`
- `apps/web/vite.config.mts`
- `README.md`
- `_bmad-output/implementation-artifacts/architecture-alignment-summary.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `_bmad-output/implementation-artifacts/5-2-add-msw-baseline-for-web-hook-tests.md`

## Senior Developer Review (AI)

**Date:** 2026-04-28  
**Outcome:** **Approve**

### Acceptance audit (5-2 AC1–AC7)

| AC | Verdict |
|----|--------|
| 1 `msw` v2 devDependency | **Met** — present in root `package.json` / lockfile. |
| 2 Handlers + `setupServer`, absolute base URL | **Met** — `src/test/handlers.ts`, `msw-server.ts`, matches `VITE_API_URL` stub pattern. |
| 3 Vitest lifecycle, `onUnhandledRequest: 'error'` | **Met** — `vitest-setup.ts`; `close`/`listen` in `afterEach` correctly restores MSW after tests that replace `fetch`. |
| 4 Hook invalidation proof | **Met** — `use-create-todo.spec.tsx` exercises list + create + refetch. |
| 5 No regressions | **Met** — `nx run web:test` re-run in CR: 30/30 passed. |
| 6 Alignment doc | **Met** (in working tree with MSW row + §5). |
| 7 README note | **Met** — `npm run test` row mentions MSW paths. |

### Related diff (not 5-2 story scope, reviewed here)

- **`apps/api/src/app/plugins/cors.ts`** — explicit **`methods`** including **PATCH**/**DELETE** fixes real cross-origin preflight failures with `@fastify/cors` defaults. **Approve.** Prefer a **separate commit** / mention in release notes so it is not attributed only to “MSW story”.

### Blind Hunter

- **None blocking.** MSW harness is test-only; production `vite build` does not pull `vitest-setup` / handlers.

### Edge Case Hunter

- **Low:** MSW **PATCH** handler accepts an empty JSON body and returns **200** with unchanged todo; real API returns **400** when neither field is provided. Acceptable for baseline mocks until a test needs stricter parity.
- **Low:** POST does not enforce **500**-char max like Zod; fine for current tests.

### Action items (blocking)

- None.

## Project context reference

- No **`project-context.md`** in repo; normative: **`architecture.md`** + **`architecture-alignment-summary.md`**.

## Story completion status

**done** — AI code review (**CR**) approved.

## Change Log

- **2026-04-28:** Create-story (**CS**) — Story **5.2** MSW baseline for **`apps/web`**; sprint **`5-2-add-msw-baseline-for-web-hook-tests` → `ready-for-dev`**.
- **2026-04-28:** Dev-story (**DS 5-2**) — MSW handlers, server, Vitest lifecycle, **`use-create-todo.spec.tsx`**, docs, coverage exclude for **`src/test/**`**; **`npm run check`** green; status **review**.
- **2026-04-28:** Code-review (**CR**) — Approve; note optional PATCH parity + commit split for CORS; status **done**.

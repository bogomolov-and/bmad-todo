# AI integration log

Append-only log for **substantive** AI-assisted implementation (session end, merged PR, or completed story). See `_bmad-output/planning-artifacts/architecture.md` → **Repository documentation and AI traceability**.

| ISO date | Story / PR | One-line goal | Areas (`web` / `api` / `infra`) | Decisions / caveats | Follow-ups for humans |
|----------|------------|---------------|----------------------------------|---------------------|------------------------|
| 2026-04-28 | Story 1.1 `1-1-initialize-full-stack-project-structure` | Nx + `apps/web` + `apps/api` + Compose + README | web, api | Brownfield `nx init` then generators; apps live under `apps/`; E2E project `web-e2e`. Prisma/Todo deferred to 1.2. | Run `npx playwright install chromium` locally if E2E fails. |
| 2026-04-28 | CR / `d10d1f5` | Adversarial code review for story 1.1 | — | Approved; sprint `1-1` → **done**; optional: unify `main.ts` logging, npm audit in Epic 4. | — |
| 2026-04-28 | CS Story 1.2 | Create-story pack for domain + Prisma + Zod + API README | api | Sprint `1-2` → **ready-for-dev**; Epic 2 routes still out of scope. | Run **`[DS]`** to implement. |
| 2026-04-28 | Story 1.2 `1-2-define-todo-domain-contract` | Prisma `Todo` + migration, Zod schemas, API README, `prisma-generate` before `nx build api` | api | Prisma 7: `prisma.config.ts` + `@prisma/adapter-pg`/`pg`; Vitest skips Prisma suite without `DATABASE_URL`. | Human: merge review; Epic 2 wires routes to Zod + `getPrisma`. |
| 2026-04-28 | CR / Story 1.2 | Adversarial code review; 1 patch (test cleanup), 2 dismissed | api | Sprint `1-2` → **done**; integration test uses `finally` to avoid orphan rows on assertion failure. | — |
| 2026-04-28 | CS Story 1.3 | Create-story pack for health, errors, CORS, logging, TanStack Query | api, web | Sprint `1-3` → **ready-for-dev**; Epic 2 CRUD still out of scope. | Run **`[DS]`** / `dev-story` to implement. |
| 2026-04-28 | Story 1.3 `1-3-basic-app-health-and-error-conventions` | Health, error envelope, CORS, logging, Query + `src/api` | api, web | Sprint `1-3` → **review**; explicit `app.ts` route `register` (Vitest vs autoload dynamic import). | **`[CR]`**; Epic 2 adds todos routes. |
| 2026-04-28 | CR / Story 1.3 | Adversarial review; `apiGetJson` success-body guard + `http.spec.ts` | web | Sprint `1-3` → **done**; defer per-route 4xx message hardening to Epic 2. | — |
| 2026-04-28 | CS Story 2.1 | Create-story pack for `GET /api/todos` + Prisma list | api | Sprint `2-1` → **ready-for-dev**; Epic **2** → **in-progress**. | Run **`[DS]`** to implement. |
| 2026-04-28 | Story 2.1 `2-1-implement-list-todos-endpoint` | `GET /api/todos`, repository + service + route, Zod safeParse | api | Sprint `2-1` → **review**; inject tests skip without `DATABASE_URL`. | **`[CR]`**; then story **2.2** create. |
| 2026-04-28 | CR / Story 2.1 | Test hygiene `afterEach` deleteMany; defer dual Prisma pool in tests | api | Sprint `2-1` → **done**. | CS **2.2** when ready. |
| 2026-04-28 | CS Story 2.2 | Create-story pack for `POST /api/todos` (201, Zod, tests) | api | Sprint `2-2` → **ready-for-dev**. | Run **`[DS]`** / `dev-story` on `2-2-implement-create-todo-endpoint.md`. |
| 2026-04-28 | Story 2.2 `2-2-implement-create-todo-endpoint` | `POST /api/todos` 201, repo/service/route, Zod + tests | api | Sprint `2-2` → **review**; `todo.created` log on success. | **`[CR]`**; then CS **2.3** or DS **2.3**. |
| 2026-04-28 | CR / Story 2.2 | Max-length **400** inject test; dismiss first-issue / strip-unknown | api | Sprint `2-2` → **done**. | CS / DS **2.3** when ready. |
| 2026-04-28 | CS Story 2.3 | Create-story pack for **`PATCH /api/todos/:id`** (completion + schema) | api | Sprint `2-3` → **ready-for-dev**. | Run **`[DS]`** / `dev-story` on `2-3-implement-update-completion-endpoint.md`. |
| 2026-04-28 | Story 2.3 `2-3-implement-update-completion-endpoint` | **`PATCH /api/todos/:id`**, find/update repo, **`updateTodoById`**, Zod + 404/400 | api | Sprint `2-3` → **review**; `todo.updated` log. | **`[CR]`**; then CS/DS **2.4**. |
| 2026-04-28 | CR / Story 2.3 | **`patchTodoById`** (`updateMany` + fetch); PATCH max-**`description`** **400** test | api | Sprint `2-3` → **done**. | CS/DS **2.4**. |
| 2026-04-28 | CS Story 2.4 | Create-story pack for **`DELETE /api/todos/:id`** (200 **`data: null`**, tests) | api | Sprint `2-4` → **ready-for-dev**. | Run **`[DS]`** on `2-4-implement-delete-todo-endpoint.md`. |
| 2026-04-28 | Story 2.4 `2-4-implement-delete-todo-endpoint` | **`DELETE /api/todos/:id`**, **`deleteMany`**, 200 **`data: null`**, list test | api | Sprint `2-4` → **review**; `todo.deleted` log. | **`[CR]`**; CS/DS **2.5**. |
| 2026-04-28 | CR / Story 2.4 | Double-**`DELETE`** → **404** inject test | api | Sprint `2-4` → **done**. | CS/DS **2.5** (epic 2 almost complete). |
| 2026-04-28 | CS Story 2.5 | Create-story pack for persistence / durability docs (Postgres, volumes) | api, docs | Sprint `2-5` → **ready-for-dev**. | Run **`[DS]`** on `2-5-ensure-persistence-durability-across-sessions.md`. |
| 2026-04-28 | Story 2.5 `2-5-ensure-persistence-durability-across-sessions` | Persistence section in **`apps/api/README`**, root README link | api, docs | Sprint `2-5` → **review**. | **`[CR]`**; then **`epic-2: done`** per story AC4. |
| 2026-04-28 | CR / Story 2.5 | Concurrency doc wording; **`epic-2` → done** | api, docs | Sprint `2-5` → **done**; Epic **2** complete. | Epic **2** retrospective optional; CS **3.1**. |
| 2026-04-28 | Sprint hygiene | Reordered Epic **4** keys to match epics **Suggested Delivery Order** (4.4 → 4.1…) | — | `sprint-status.yaml` comments + order. | **`[CS]`** will pick **`4-4`** first for Epic **4**. |
| 2026-04-28 | Sprint hygiene | Epic **4** story lines in `sprint-status.yaml` set to **numeric key order** (4-1 … 4-5) per team preference | — | Comment still points to epics doc for dependency / delivery order. | **`[CS]`** “next backlog” may pick **`4-1`** first; use explicit story path when that conflicts with dependencies. |
| 2026-04-28 | Story 3.1 `3-1-build-todo-list-view-with-empty-and-loading-states` | **`GET /api/todos`** via TanStack Query; empty / loading / minimal error UI; MUI list | web | Sprint **`3-1` → `review`**; `features/todos/*`, `App` + **`Container`**. | **`[CR]`**; then CS **`3-2`**. |
| 2026-04-28 | CR / Story 3.1 | Adversarial review (AC + architecture); **approve** | web | Sprint **`3-1` → `done`**; Epic **3** remains **`in-progress`**. | CS **`3-2`** when ready. |
| 2026-04-28 | CS Story 3.2 | Create-story pack for add-todo UI (**`POST`**, mutation, invalidate list) | web | Sprint **`3-2` → `ready-for-dev`**. | Run **`[DS]`** on `3-2-build-add-todo-interaction.md`. |
| 2026-04-28 | Story 3.2 `3-2-build-add-todo-interaction` | **`apiPostJson`**, **`useCreateTodo`**, **`TodoAddForm`**, list invalidate | web | Sprint **`3-2` → `review`**. | **`[CR]`**; then CS **`3-3`**. |
| 2026-04-28 | CR / Story 3.2 | Adversarial review (AC + contract); **approve** | web | Sprint **`3-2` → `done`**. | CS **`3-3`** when ready. |
| 2026-04-28 | CS Story 3.3 | Create-story pack for completion toggle (**`PATCH`**, mutation, list refresh) | web | Sprint **`3-3` → `ready-for-dev`**. | Run **`[DS]`** on `3-3-build-completion-toggle-interaction.md`. |
| 2026-04-28 | Story 3.3 `3-3-build-completion-toggle-interaction` | **`apiPatchJson`**, **`useUpdateTodoCompletion`**, **`TodoListItem`** checkbox + row errors | web | Sprint **`3-3` → `review`**. | **`[CR]`**; then CS **`3-4`**. |
| 2026-04-28 | CR / Story 3.3 | Adversarial review; **approve**; **`disabled={patch.isPending}`** on all completion checkboxes | web | Sprint **`3-3` → `done`**; avoids overlapping PATCH when **`variables`** tracks only the latest mutation. | CS **`3-4`** when ready. |

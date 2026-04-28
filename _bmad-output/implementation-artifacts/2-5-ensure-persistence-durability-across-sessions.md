# Story 2.5: Ensure Persistence Durability Across Sessions

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **user**,
I want **my todos to remain after refresh and restart**,
so that **I trust the app**.

## Acceptance Criteria

1. **Documented persistence model:** **`apps/api/README.md`** gains a clear **Persistence & durability** (or equivalent) section stating: todos live in **PostgreSQL** only (no in-memory todo store in the API); **`DATABASE_URL`** points at the DB; **Prisma migrations** define the durable schema; **`GET` / `POST` / `PATCH` / `DELETE`** all go through **Prisma** to the same database. Align wording with [Source: `_bmad-output/planning-artifacts/architecture.md` — data / persistence] where applicable.
2. **Restart semantics:** Document that **API process restart** (e.g. stop and start **`nx serve api`**) does **not** lose data as long as **`DATABASE_URL`** still targets the **same** Postgres instance with existing data. Document that **Postgres** in this repo uses a **named Docker volume** (**`nf-todo-pgdata`** in [Source: `docker-compose.yml`]) so **`docker compose down`** (without **`-v`**) keeps the data directory; **`docker compose down -v`** wipes the volume and data — call out explicitly so operators are not surprised.
3. **Browser refresh:** State that a **browser refresh** re-runs the SPA and re-fetches from the API; durability of displayed todos is therefore **server persistence** + correct **`VITE_API_URL`** / **`DATABASE_URL`** configuration (Epic **3** owns the actual list UI; this story only documents the contract).
4. **Consistency (no conflicting states):** In one short paragraph, document MVP behavior: **one row per `id`**; **`PATCH`** updates fields on that row; **`DELETE`** removes the row; concurrent requests are handled by Postgres (last committed write wins per transaction); the API does not maintain a second source of truth for todo rows.
5. **Regression:** **`nx test api`** and **`nx test web`** remain green (no breaking changes). If you only add docs, no new tests are **required**; if you add a trivial code comment or export solely for docs, keep the suite green.
6. **Root README cross-link:** Add a concise bullet or sentence under **Database** or **Planning** pointing maintainers to **`apps/api/README.md`** for persistence / Compose / volume behavior (avoid duplicating long prose in two places).

## Tasks / Subtasks

- [x] **AC1 — API README** (AC: 1, 2, 3, 4)
  - [x] Add **Persistence and durability** to [Source: `apps/api/README.md`] with Postgres, **`DATABASE_URL`**, migrations, restart / volume semantics, browser refresh note, consistency paragraph; footnote in REST section pointing to anchor.
- [x] **AC2 — Root README** (AC: 6)
  - [x] Update [Source: `README.md`] with cross-link to **`apps/api/README.md#persistence-and-durability`** under **Database**.
- [x] **AC3 — Verification** (AC: 5)
  - [x] Run **`npx nx test api`** and **`npx nx test web`** — green (DB suites may skip without **`DATABASE_URL`**).
- [x] **AC4 — Sprint / epic (on completion)** (optional but recommended when marking story **done**)
  - [x] After **`[CR]`** approves this story, set **`epic-2: done`** in [Source: `_bmad-output/implementation-artifacts/sprint-status.yaml`] if all Epic **2** stories are **done**, and consider **`epic-2-retrospective: optional`** unchanged.

## Dev Notes

### Carry-over from Stories 2.1–2.4

- Full **CRUD** is implemented under **`/api/todos`**; persistence is already **Postgres + Prisma** — this story is primarily **documentation and operator clarity**, not new endpoints.
- **Vitest:** DB-backed **`todos.spec.ts`** already proves CRUD against a real DB when **`DATABASE_URL`** is set.

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| Single persistence path | `architecture.md` — Prisma / Postgres |
| Repository documentation | `architecture.md` — Repository documentation and AI traceability |

### Out of scope

- **Epic 3** — list UI on load, loading states, TanStack Query cache (refresh behavior in the SPA).
- **Multi-region / replicas / backups** — not MVP.
- **New migrations** — only if you discover a schema gap (unlikely); prefer a follow-up story if schema work appears.

### Suggested file touch list

- `apps/api/README.md` — **UPDATE**
- `README.md` (repo root) — **UPDATE** (small)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — **UPDATE** when closing epic (typically at story **done** + CR, not mandatory in first DS commit)

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Epic 2, Story 2.5]
- [Source: `docker-compose.yml` — Postgres service and volume]
- [Source: `_bmad-output/implementation-artifacts/2-4-implement-delete-todo-endpoint.md` — CRUD complete]

### Project context

- No **`project-context.md`**; **`architecture.md`** + **`apps/api/README.md`** are normative for API behavior.

## Dev Agent Record

### Agent Model Used

Composer (Cursor agent)

### Debug Log References

### Completion Notes List

- Added **`## Persistence and durability`** to **`apps/api/README.md`** (Postgres-only truth, **`DATABASE_URL`**, Prisma migrations, API restart, **`nf-todo-pgdata`** / **`compose down`** vs **`down -v`**, browser refresh + Epic **3**, consistency paragraph). REST footer links to section.
- Root **`README.md`**: **Persistence** bullet → **`apps/api/README.md#persistence-and-durability`**.
- **`nx run api:test`** and **`nx run web:test`** (skip cache): green.
- **AC4:** **`epic-2: done`** and **`2-5` → `done`** in **`sprint-status.yaml`** (CR closure).

### File List

- `apps/api/README.md`
- `README.md`

### Review Findings

Code review (`CR`, 2026-04-28).

- [x] [Review][Patch] **Consistency** paragraph implied strict “last write wins per row” ordering; with default **READ COMMITTED** that is oversimplified. Reworded to **Postgres** transaction semantics + no in-memory merge layer.

**Dismissed:** Root vs API README split is appropriate; no duplicate volume essay in root.

**Defer:** Production backup / HA — out of MVP scope.

## Change Log

- **2026-04-28:** Implemented Story 2.5 — persistence / durability documentation (API + root README).
- **2026-04-28 (CR):** Wording fix for concurrency; **`epic-2`** closed in sprint status.

---

## Previous story intelligence (2.4)

- **`DELETE`:** **`deleteTodoById`** (**`deleteMany`**), **200** **`{ data: null }`**, double-delete **404** test.

## Git intelligence summary

- **`docs(api):`** or **`docs:`** scope for README-only changes per team habit; **`feat`** not required if no runtime code changes.

## Latest technical information

- Prisma **7** + **`prisma.config.ts`** — persistence path unchanged from Story **1.2**.

---

**Ultimate context engine analysis completed — comprehensive developer guide created.**

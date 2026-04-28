# Story 4.1: End-to-End Error State Coverage

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **user**,
I want **graceful error handling**,
so that **failures do not block core task flow**.

## Acceptance Criteria

1. **List fetch failure:** When **`GET /api/todos`** fails (network, **5xx**, or malformed success envelope after **`apiGetJson`**), the UI shows a **clear, user-safe** message (reuse or refine copy in [Source: `apps/web/src/features/todos/todo-list-screen.tsx`]) and offers a **Retry** action that **refetches** the list without a full page reload — e.g. **`refetch()`** from **`useTodosList`** or **`queryClient.invalidateQueries`** / **`refetchQueries`** on **`todoQueryKeys.list()`**. Retry must be **keyboard-operable** and labeled for AT (**`Button`** with visible text or **`aria-label`**). [Source: `_bmad-output/planning-artifacts/architecture.md` — empty/loading/error, Async feedback]

2. **Create todo failure:** When **`POST /api/todos`** fails after submit, the user still sees **`ApiError.message`** (or fallback) via existing **`TodoAddForm`** helper text — verify path. Add an explicit **retry affordance** where appropriate: e.g. **“Try again”** **`Button`** next to the field or ensure **submit** remains usable after error without requiring a full refresh (**`create.reset()`** already partially used — align with AC). [Source: `apps/web/src/features/todos/todo-add-form.tsx`]

3. **Completion / delete row failures:** Row-level **`Alert`**s already exist from Epic **3** — verify **4xx/5xx** messages remain user-safe and that **retry** is obvious: toggling again or clicking delete after error should work (**`reset()`** patterns from Stories **3.3** / **3.4**). If UX is unclear, add a compact **“Retry”** control on the row when **`isError`**.

4. **API health strip (optional hardening):** [Source: `apps/web/src/app/app.tsx`] shows **`useApiHealth`** outcome as plain text — on persistent **`isError`**, consider non-blocking **`Alert`** + short guidance (“API unreachable — todos may not load”) without crashing the tree. Keep scope minimal; do not build a global toast system unless justified in Dev Agent Record.

5. **No uncaught React errors:** Mutations/queries must not throw unhandled promise rejections into the console for covered paths; use existing **`ApiError`** handling — [Source: `apps/web/src/api/api-error.ts`], [Source: `apps/web/src/api/http.ts`].

6. **Tests:** **`nx test web`** green. Add or extend RTL specs with mocked **`fetch`**: at least **(a)** list **GET** fails then **Retry** succeeds and list appears; **(b)** one mutation error path still allows recovery (reuse or extend [Source: `apps/web/src/features/todos/todo-completion-toggle.spec.tsx`], **`todo-delete.spec.tsx`**, **`todo-add-form.spec.tsx`**). Stub **`VITE_API_URL`**.

7. **Lint & API regression:** **`nx run web:lint`** green. **`nx test api`** green. **Do not** weaken API error contracts.

8. **Documentation:** One short bullet in [Source: `README.md`] under implementation or troubleshooting: how to simulate API down / list retry (e.g. stop **`nx serve api`** or wrong **`VITE_API_URL`**) for manual QA — optional if README already sufficient.

## Tasks / Subtasks

- [x] **AC1 — List error + Retry** (AC: 1, 6)
  - [x] Wire **`useTodosList`** **`refetch`** (or equivalent) into **`TodoListScreen`** error UI; **`Button`** “Retry” / **`aria-label`**.
- [x] **AC2 — Create + row errors** (AC: 2–3, 6)
  - [x] Audit **`TodoAddForm`** and **`TodoListItem`**; tighten copy or add **Retry** where AC requires.
- [x] **AC3 — App health (optional)** (AC: 4)
  - [x] Minimal **`Alert`** or copy tweak in **`App`** if health fails — or document “no change” with rationale in Dev Agent Record.
- [x] **AC4 — Tests** (AC: 6–7)
  - [x] New **`*.spec.tsx`** or extend existing todo specs for list retry + one recovery path.
- [x] **AC5 — README (optional)** (AC: 8)
  - [x] Add manual simulation note if missing.
- [x] **AC6 — Verification** (AC: 7)
  - [x] Run **`nx run web:lint`**, **`nx test web`**, **`nx test api`**.

## Dev Notes

### Epic and dependencies

- **Epic 4** — Story **4.1** [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Story 4.1].
- **Epics suggested delivery order** lists **Story 4.4** before **4.1** [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Suggested Delivery Order]. **`sprint-status.yaml`** enumerates **4-1** before **4-4**; this CS run follows **sprint file order**. If the team prefers **CI/E2E first**, run **`[CS]`** on **`4-4-ci-coverage-and-e2e-baseline`** and **`[DS]`** there before **4.1** — adjust sprint rows accordingly.
- **Depends on:** Stories **3.1–3.4**, **1.3** per epic — **3.5** is also **done**; dependencies satisfied.

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| Error envelope, user-safe **`message`** | `architecture.md` — Communication Patterns |
| TanStack Query for server state | `architecture.md` — Frontend server state |
| MUI empty / loading / error | `architecture.md` — Implementation Patterns |
| Accessibility (retry controls named) | `architecture.md` — Accessibility |
| **`apps/web`** structure | `architecture.md` — `features/todos/` |

### Previous story intelligence (3.5)

- **`nx run web:lint`** + **jsx-a11y** — new UI must stay lint-clean.
- Row **`Alert`** + form **`role="alert"`** on API errors — extend consistently for list retry region.

### Git intelligence

- Recent Epic **3** close-out: **`6f06a6e`** (DS **3.5**), **`7e3ad9b`** (CR **3.5** + eslint deps).

### Suggested file touch list

- `apps/web/src/features/todos/todo-list-screen.tsx` — **UPDATE**
- `apps/web/src/features/todos/use-todos-list.ts` — **UPDATE** (only if exposing **`refetch`** / options needs change)
- `apps/web/src/features/todos/todo-add-form.tsx` — **UPDATE** (optional)
- `apps/web/src/features/todos/todo-list-item.tsx` — **UPDATE** (optional)
- `apps/web/src/app/app.tsx` — **UPDATE** (optional)
- `apps/web/src/features/todos/*.spec.tsx` — **UPDATE** / **NEW**
- `README.md` — **UPDATE** (optional)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — **UPDATE**

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Story 4.1, Suggested Delivery Order]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — Error Handling Patterns, Accessibility]
- [Source: `apps/web/src/main.tsx` — `QueryClient` defaults]
- [Source: `_bmad-output/implementation-artifacts/1-3-basic-app-health-and-error-conventions.md`]

## Dev Agent Record

### Agent Model Used

Composer (Cursor agent).

### Debug Log References

_(none)_

### Completion Notes List

- **`TodoListScreen`:** list error uses **`ApiError.message`** when applicable; **Retry** calls **`query.refetch()`**, **`aria-label="Retry loading todos"`**, disabled while **`query.isFetching`**.
- **`TodoAddForm`:** after failed create, **Try again** **`create.reset()`**; submit remains usable.
- **`TodoListItem`:** existing toggle/delete **`reset()`** before **`mutate`** satisfies obvious retry (AC3); no extra row button added.
- **`App`:** **`Alert`** when **`useApiHealth`** **`isError`** (API unreachable guidance).
- **Tests:** list GET fail → Retry → list; POST fail → Try again → success; PATCH fail → second toggle succeeds.
- **Verification:** **`nx run web:lint`**, **`nx test web`**, **`nx test api`** all green.

### Code review record

- **2026-04-28:** **[CR]** Adversarial review (Blind Hunter, Edge Case Hunter, Acceptance Auditor). Triage: **0** patch, **0** defer, **0** decision-needed; dismissed noise only. Sprint **`4-1` → `done`**.

### File List

- `apps/web/src/features/todos/todo-list-screen.tsx`
- `apps/web/src/features/todos/todo-add-form.tsx`
- `apps/web/src/app/app.tsx`
- `apps/web/src/features/todos/todo-list-screen.spec.tsx`
- `apps/web/src/features/todos/todo-add-form.spec.tsx`
- `apps/web/src/features/todos/todo-completion-toggle.spec.tsx`
- `README.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `_bmad-output/implementation-artifacts/ai-integration-log.md`

## Project context reference

- No **`project-context.md`** in repo; **`architecture.md`** + epics + prior story files are normative.

## Story completion status

**done** — **`[CR]`** complete (clean review).

## Change Log

- **2026-04-28:** Create-story (**CS**) — Story **4.1** error-state coverage pack.
- **2026-04-28:** Dev-story (**DS**) — list retry, create try-again, health **`Alert`**, RTL specs, README manual QA note; sprint **`4-1` → `review`**.
- **2026-04-28:** Code review (**CR**) — approve; sprint **`4-1` → `done`**.

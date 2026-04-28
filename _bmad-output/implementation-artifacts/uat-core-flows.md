# UAT script — core flows (no-onboarding success)

**Story:** **5-8** — PRD UAT script (core flows)  
**PRD trace:** **G-1** (core actions without guidance), **SM-1**, **SM-4** (MVP feels complete and usable).  
**Normative product docs:** [`prd-compliance-matrix.md`](./prd-compliance-matrix.md), demo outline — [`mvp-release-readiness.md`](./mvp-release-readiness.md) §4.

**Reviewer note (CR 5-8):** The row **delete** control is an **`IconButton`** (trash icon) whose accessible name is **`Delete "<description>"`** (description truncated after 80 characters — [`todo-list-item.tsx`](../../apps/web/src/features/todos/todo-list-item.tsx)). The **Pass** verdict below is based on this **scripted walkthrough** plus **Appendix A** (Playwright); it is **not** a substitute for a moderated usability study.

---

## Preconditions

| # | Check | Notes |
|---|--------|--------|
| P1 | **Postgres** running | e.g. `docker compose up -d` — see root [`docker-compose.yml`](../../docker-compose.yml). |
| P2 | **API** up with **`DATABASE_URL`** | Default local: `postgresql://todo:todo@localhost:5432/todo`; migrations applied (`npx prisma migrate deploy --config=apps/api/prisma.config.ts`). API listens on **`http://127.0.0.1:3000`** (or your chosen host/port). |
| P3 | **Web** points at that API | Dev: `npx nx serve web` with **`.env`** / **`VITE_API_URL`** matching the API. Or production build + preview per [README — Local E2E](../../README.md#ci-github-actions). |
| P4 | **Browser** | Chromium-based or any modern desktop/mobile browser supported by the stack. |

Optional: start from an **empty list** — delete existing todos via UI or `DELETE /api/todos/:id` so the empty-state copy is easy to verify.

---

## Scenario (end-to-end)

**Goal:** A tester who has **not** read internal docs can complete **view → create → complete → delete → error recovery** using only on-screen copy and controls.

**Concrete error trigger (aligned with shipping UX):** **List load failure** — user sees an **error message** and a **Retry loading todos** control; after the underlying problem is fixed, **Retry** restores the list. (Parity with Playwright: first `GET /api/todos` returns **502**, second succeeds — [`todo-flows.spec.ts`](../../apps/web-e2e/src/todo-flows.spec.ts).)

---

## Steps

| Step | Actions (tester) | Expected outcome |
|------|-------------------|------------------|
| **1 — Open app** | Navigate to the web root (**`/`**). | Page shows app shell; **heading** **“nf-todo”** (case-insensitive) is visible — [`app.tsx`](../../apps/web/src/app/app.tsx). |
| **2 — View list** | Wait for loading to finish (spinner may appear briefly). | Either **empty state**: prominent **“No todos yet”** and hint **“Add a task using the field above.”**, **or** a **“Todo list”** (`aria-label`) with one row per todo — [`todo-list-screen.tsx`](../../apps/web/src/features/todos/todo-list-screen.tsx). |
| **3 — Create** | Tab to or click the field labeled **“New todo”**; enter short text (e.g. `UAT buy milk`); activate **“Add”** (submit button). | New row appears with that **description**; list is no longer empty if it was before. |
| **4 — Complete (toggle)** | Activate the **checkbox** for that row (accessible name includes **Mark … as done** / **Mark … as not done**). | Row shows **completed** styling and a **“Done”** indicator when completed — [`todo-list-item.tsx`](../../apps/web/src/features/todos/todo-list-item.tsx). |
| **5 — Delete** | Activate the row’s **delete** control (trash **`IconButton`**; accessible name **`Delete "<your text>"`**, matching the todo description up to truncation). | Row **disappears**; if it was the last item, **empty state** returns. |
| **6 — Error recovery** | **Manual (no devtools):** Stop the API (or point **`VITE_API_URL`** at a dead host and restart web). Reload **`/`**. Then restore API / URL and click **“Retry loading todos”**. | **Alert** with a clear error; **Retry loading todos** visible — [`todo-list-screen.tsx`](../../apps/web/src/features/todos/todo-list-screen.tsx). After retry, list or empty state **matches server** (step 2 expectations). **Automated parity:** first `GET /api/todos` **502** then **Retry** — [`todo-flows.spec.ts`](../../apps/web-e2e/src/todo-flows.spec.ts); run **Appendix A**. |

---

## Final verdict (MVP scope)

**Verdict: Pass** — For the **declared MVP** (single-user, no auth, CRUD + empty/loading/error + retry), the product presents a **coherent, self-explanatory** shell: empty state instructs the user to add a task; row actions are labeled from the todo text; list-level failures expose **Retry**.  

**Honest limits:** This script does **not** substitute formal **PM/customer sign-off** or accessibility certification beyond existing CI (Vitest axe, Playwright axe). **Out of scope** per PRD: accounts, sharing, dates, filters — absence is intentional, not a bug.

---

## Appendix A — Automated run log (dev story execution)

**Date:** 2026-04-29 (Story **5-10** — split core journeys)  
**Environment:** Postgres via Compose; API `nx serve api` with `DATABASE_URL=postgresql://todo:todo@localhost:5432/todo`; command:

`CI=true VITE_API_URL=http://127.0.0.1:3000 npm run e2e`

**Result:** **11 passed** (Playwright **chromium** only in CI mode): **5** tests in **`todo-flows.spec.ts`** (empty + axe; create; toggle **Done**; delete → empty; list GET failure + **Retry**) and **6** in **`mobile-viewports.spec.ts`** (three viewports × CRUD + Retry each). **CR 5-10:** counts are **Chromium-only** (local non-CI may run extra browser projects).  

If this log goes stale, re-run **`npm run e2e`** per [README](../../README.md).

---

## Appendix B — Optional fields

| Field | Value |
|-------|--------|
| Tester name | _optional_ |
| Browser / version | _optional_ |
| Build / commit | _optional_ |

**Maintainer note:** Update **Appendix A** when Playwright test counts or names change; keep step copy aligned with `todo-list-screen`, `todo-add-form`, and `todo-list-item`.

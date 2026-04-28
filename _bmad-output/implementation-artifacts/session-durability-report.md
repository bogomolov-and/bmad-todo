# Session & refresh durability report — nf-todo MVP

**Date:** 2026-04-28  
**PRD reference:** [NFR-2 Reliability and Durability](../planning-artifacts/todo-app-prd.md) (§8), success metric **SM-2** (§10).  
**Normative implementation detail:** [**Persistence and durability**](../../apps/api/README.md#persistence-and-durability) in **`apps/api/README.md`**.

This report records **expected vs actual** outcomes for the three scenarios in Story **5-7**.

**How to read “Actual” (CR 5-7):**

- **A (browser refresh)** and **B (API restart):** **Actual** is backed by **code paths** (TanStack Query + Prisma-only persistence) and **`apps/api`** integration tests when **`DATABASE_URL`** is set — not a dated manual browser log in this artifact.
- **C (`docker compose down` vs `-v`):** **Actual** is backed by **named volume** semantics in [`docker-compose.yml`](../../docker-compose.yml) and the persistence README. A **destructive** `down -v` exercise is **not** required to close MVP evidence here; operators may append a dated note if they run it in a throwaway environment.

---

## 1. Scenario matrix

| # | Scenario | Expected outcome | Actual outcome (evidence) | Match? |
|---|----------|------------------|---------------------------|--------|
| A | **Browser refresh** (hard reload SPA) | After reload, the todo list **re-fetches** from the API and shows the **same** todos as before refresh, assuming the API and DB are unchanged and **`VITE_API_URL`** / proxy still point at the live API. | **TanStack Query** remounts; list uses **`GET /api/todos`** — no client-only todo store. Persistence is entirely server-side — [`apps/api/README.md` § Persistence](../../apps/api/README.md#persistence-and-durability); list UI — [`todo-list-screen.tsx`](../../apps/web/src/features/todos/todo-list-screen.tsx) + **`use-todos-list`**. | **Yes** |
| B | **API process restart** (same Postgres, same **`DATABASE_URL`**) | Stopping and restarting **`nx serve api`** (or the Cloud Run revision) **does not** delete rows; todos remain in Postgres and reappear on next **GET**. | API uses **Prisma** only for todo rows — [`todos.service.ts`](../../apps/api/src/services/todos.service.ts), [`todos.repository.ts`](../../apps/api/src/repositories/todos.repository.ts). No in-memory clone of the list. Integration tests persist data across multiple requests — [`todos.spec.ts`](../../apps/api/src/app/routes/api/todos.spec.ts) (with **`DATABASE_URL`**). | **Yes** |
| C | **`docker compose down`** (no **`-v`**) vs **`docker compose down -v`** | **Without `-v`:** named volume **`nf-todo-pgdata`** is retained → data **survives** container stop. **With `-v`:** volume removed → Postgres data **wiped**; next **`up`** is an empty DB until migrations + new data. | Matches [`docker-compose.yml`](../../docker-compose.yml) volume name and Compose semantics; documented in **`apps/api/README.md`** (same section as above). | **Yes** |

---

## 2. UI / backend consistency (NFR-2 second bullet)

| Topic | Expected | Actual |
|-------|----------|--------|
| Mutations vs list | After **POST** / **PATCH** / **DELETE**, client list reflects server state (or shows error + retry). | **TanStack Query** invalidates/refetches list on success; errors surface **Retry** / row-level retry — [`todo-list-screen.tsx`](../../apps/web/src/features/todos/todo-list-screen.tsx), [`todo-list-item.tsx`](../../apps/web/src/features/todos/todo-list-item.tsx); E2E — [`todo-flows.spec.ts`](../../apps/web-e2e/src/todo-flows.spec.ts). |

**Verdict:** **Pass** — no conflicting “second source of truth” for todo rows in MVP scope.

---

## 3. Gaps / defects

**None** identified for the scenarios above relative to PRD **NFR-2** / **SM-2** within MVP single-user assumptions.

---

## 4. Remediation

**None** required.

If multi-region or read replicas are introduced post-MVP, revisit this report and add explicit **RPO/RTO** expectations.

---

## 5. Maintainer note

Re-run or amend when **`docker-compose.yml`** volume strategy, **`DATABASE_URL`** handling, or list **fetch** contract changes. Update **Date** when re-validating.

**Story:** **5-7** — PRD refresh / session stability evidence. **CR 5-7:** evidence-basis preamble + stable PRD links.

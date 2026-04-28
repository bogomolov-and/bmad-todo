# Mobile / desktop responsiveness report — nf-todo MVP

**Date:** 2026-04-28  
**PRD reference:** [§6 User Experience Requirements](../planning-artifacts/todo-app-prd.md) — *“Responsive UI across desktop and mobile viewports.”*  
**Stack notes:** `apps/web` uses MUI **`Container maxWidth="sm"`** (~600px max content width), **`Stack`**, and list patterns that wrap on narrow widths. No custom breakpoint-only layouts; behavior is **fluid** inside the shell.

---

## 1. Viewports exercised

| Label | Width × height | Rationale |
|--------|----------------|-----------|
| **Mobile** | **375 × 667** | Common phone logical width (e.g. iPhone SE class). |
| **Tablet** | **768 × 1024** | iPad-style portrait. |
| **Desktop** | **1280 × 720** | Documented “desktop” width for this report (wide window). |

---

## 2. Evidence (automated)

Playwright specs under **`apps/web-e2e`** run against **preview build** + real API (see root **README** / CI **`ci.yml`**).

| Artifact | Purpose |
|----------|---------|
| [`apps/web-e2e/src/mobile-viewports.spec.ts`](../../apps/web-e2e/src/mobile-viewports.spec.ts) | For each viewport above: **list** (empty → content), **add**, **toggle** (complete), **delete**; **error** path (**502** on first list **GET** → **Retry** → empty list). Implementation uses shared helpers (`runCrudFlow`, route install) to avoid copy-paste drift (**CR 5-6**). |
| [`apps/web-e2e/src/todo-flows.spec.ts`](../../apps/web-e2e/src/todo-flows.spec.ts) | Baseline flows + axe (default Playwright viewport / **Desktop Chrome** in CI). |

**How to reproduce locally:** Start Postgres + **`npx nx serve api`** (or equivalent) so **`VITE_API_URL`** (default **`http://127.0.0.1:3000`** in CI — see [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)) responds. Then `npx nx run web-e2e:e2e -- --project=chromium` (or pass a file filter). Without a running API, **`beforeEach`** cleanup will fail with **ECONNREFUSED** (same as **`todo-flows.spec.ts`**).

---

## 3. Results matrix

### 3.1 Core flows (list / add / toggle / delete)

| Viewport | List & empty state | Add todo | Toggle complete | Delete | Result |
|----------|-------------------|----------|-------------------|--------|--------|
| 375 × 667 | Pass | Pass | Pass | Pass | **Pass** |
| 768 × 1024 | Pass | Pass | Pass | Pass | **Pass** |
| 1280 × 720 | Pass | Pass | Pass | Pass | **Pass** |

### 3.2 Error / recovery (list **GET** failure → **Retry**)

| Viewport | Error surfaced | Retry recovers | Result |
|----------|----------------|----------------|--------|
| 375 × 667 | Pass | Pass | **Pass** |
| 768 × 1024 | Pass | Pass | **Pass** |
| 1280 × 720 | Pass | Pass | **Pass** |

---

## 4. Defects observed

**None** during automated runs used to author this report.

---

## 5. Remediation plan

**None** — no defects filed.

If a future UI change regresses small viewports (e.g. overflow on **`ListItem`** actions), extend **`mobile-viewports.spec.ts`** or add a visual snapshot policy per team preference.

---

## 6. Overall verdict

| Area | Verdict |
|------|---------|
| PRD §6 responsive expectation for core flows | **Pass** (375 / 768 / 1280) |
| Error / recovery at multiple widths | **Pass** |

**Sign-off:** Evidence is **automated** and **repeatable** via the Playwright file cited above; CI runs **Chromium** on PR/push (`ci.yml`).

---

## 7. Maintainer note

Re-run or extend viewport table when **`TodoListScreen`**, **`TodoListItem`**, or global layout (**`app.tsx`**) changes materially. Update **Date** when re-validating. **CR 5-6:** deduplicated Playwright steps via shared helpers + viewport table drive.

# Story 3.5: Accessibility Baseline for Todo Flows

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **user relying on keyboard or assistive technology**,
I want **the core todo experience to be perceivable and operable**,
so that **the app is usable without a mouse alone**.

## Acceptance Criteria

1. **Keyboard + focus (WCAG 2.2 AA intent):** Core flows — **list**, **add**, **toggle completion**, **delete**, and **error recovery** (retry after a failed mutation) — are fully operable with **keyboard only** (Tab / Shift+Tab, Space/Enter on buttons and checkbox, no click-only controls). **Visible focus** is not removed or hidden for interactive controls (do not override MUI **`outline: none`** without a visible `:focus-visible` replacement — prefer defaults). Tab order follows a sensible reading order (e.g. add form → list items left-to-right within row: delete then completion per current layout, or adjust if you reorder controls — **document final order** in Dev Agent Record). [Source: `_bmad-output/planning-artifacts/architecture.md` — Accessibility → Keyboard]

2. **Semantics & list roles:** Todo list uses **`list` / `listitem`** (or equivalent) semantics. Today [Source: `apps/web/src/features/todos/todo-list-screen.tsx`] uses **`List component="ul"`** and **`ListItem component="li"`** — verify and fix any gaps (e.g. **`ListItemButton`** misuse, duplicate roles). **Completion** state is exposed to AT via the real **`checkbox`** / **`checked`** (already Story **3.3**); do **not** convey done/active **by color alone** — **`Chip`** + strikethrough already support this; keep or strengthen if audit finds gaps. [Source: `architecture.md` — Lists & state]

3. **Async / errors to assistive tech:** Loading and error surfaces are programmatically exposed per architecture: list load uses **`role="status"`** + **`aria-live="polite"`** + **`aria-busy`** (already present — verify). Row and form errors use **`role="alert"`** or equivalent (row **`Alert`** already has **`role="alert"`** — verify form path). Add or tighten **`aria-live`** only where it improves announcements without duplicate spam. [Source: `architecture.md` — Async feedback]

4. **`eslint-plugin-jsx-a11y`:** **`apps/web`** was bootstrapped with **`linter: "none"`** in [Source: `nx.json` — `@nx/react` generator]. Add **ESLint** (flat config) scoped to **`apps/web`** (and shared root wiring if required by Nx), enable **`eslint-plugin-jsx-a11y`** with **recommended** (or **`jsx-a11y/recommended`**) rules at **error** severity where practical; downgrade to **warn** only with **short inline rationale** in config or story File List for noisy rules. Wire **`nx run web:lint`** (or **`nx lint web`**) so CI/agents can run it; **`nx run web:test`** must remain green. [Source: `architecture.md` — Linting], [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Story 3.5]

5. **Automated a11y regression (Vitest):** Add **`vitest-axe`** *or* **`@axe-core/react`** + **`axe-core`** and at least **one** stable test that mounts the **todo shell** (e.g. **`TodoListScreen`** inside **`QueryClientProvider`** with mocked **`fetch`**, or **`App`** with the same) and runs **`expect(await axe(container)).toHaveNoViolations()`** (or the chosen API). Cover a representative DOM: non-empty list + form so list, buttons, checkbox, and icon button participate. Fix violations **or** document **accepted exceptions** with WCAG reference in test comment (prefer fixes). [Source: `architecture.md` — Automated checks]

6. **`@axe-core/playwright` (deferred):** Epics tie **Playwright axe** to **Story 4.4** when E2E is a baseline. **Do not** block Story **3.5** on E2E axe; if **4.4** is already available when implementing, you may add a minimal scan — otherwise leave a **single-line** note in README or Dev Agent Record: “E2E axe deferred to **4.4**.” [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Story 3.5 dependencies]

7. **Manual smoke (documented):** Add a short **“Accessibility smoke (release)”** subsection to [Source: `README.md`] (or **`apps/web/README.md`** if you add one) listing: **keyboard-only** path list → add → toggle → delete → trigger and recover from one error; plus one **screen reader** spot-check (**VoiceOver** or **NVDA**) on that path. No automation for manual steps — checklist only. [Source: `architecture.md` — Manual smoke]

8. **Tests & quality gates:** **`nx test web`** green; **`nx test api`** green. **`nx run web:lint`** (or equivalent) green after jsx-a11y enablement.

9. **No unrelated refactors:** Keep changes scoped to **`apps/web`**, config, and **`README`** for this story. Do **not** change API contracts.

## Tasks / Subtasks

- [x] **AC1 — Keyboard / semantics audit** (AC: 1–2, 3)
  - [x] Manually verify (or script via RTL where feasible) tab order and roles on **`TodoAddForm`**, **`TodoListScreen`**, **`TodoListItem`**; fix issues (e.g. missing **`id`/`htmlFor`**, wrong heading levels, **`ListSubheader`** if used).
- [x] **AC2 — Async / live regions** (AC: 3)
  - [x] Audit loading + list/form/row errors; align with architecture; avoid redundant **`aria-live`** noise.
- [x] **AC3 — ESLint + jsx-a11y** (AC: 4, 8)
  - [x] Add ESLint flat config for **`apps/web`**; **`eslint-plugin-jsx-a11y`**; Nx **`lint`** target for **`web`**; fix violations or document narrow eslint-disable with rationale.
- [x] **AC4 — Vitest axe** (AC: 5, 8)
  - [x] Install **`vitest-axe`** and/or **`@axe-core/react`** + **`axe-core`**; add **`*.spec.tsx`** (e.g. **`todo-a11y.spec.tsx`**) mounting todo UI with data; assert no violations (or scoped `toHaveNoViolations` with excludes documented).
- [x] **AC5 — Documentation** (AC: 6–7)
  - [x] README accessibility smoke subsection; Playwright axe deferral note if applicable.
- [x] **AC6 — Verification** (AC: 8–9)
  - [x] Run **`nx test web`**, **`nx test api`**, **`nx run web:lint`** (or **`nx lint web`**).

## Dev Notes

### Epic and dependencies

- **Epic 3** — Story **3.5** [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Story 3.5].
- **Depends on Story 3.4:** Full todo row interactions — [Source: `_bmad-output/implementation-artifacts/3-4-build-delete-todo-interaction.md`].
- **Soft dependency:** **Story 4.4** for **`@axe-core/playwright`** — optional in this story (see AC6).

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| WCAG 2.2 AA intent, keyboard, semantics, axe, jsx-a11y | `architecture.md` — **Accessibility** |
| `apps/web` testing stack | `architecture.md` — Frontend testing |
| RTL + Vitest | Existing `*.spec.tsx` patterns |

### Previous story intelligence (3.4)

- **`TodoListItem`**: **`IconButton`** with **`aria-label`**; **`Checkbox`** with **`slotProps.input['aria-label']`**; row **`Alert`**s for patch/delete — baseline is strong; axe/jsx-a11y may still flag color contrast or nesting — triage per AC.
- **`TodoListScreen`**: **`aria-label="Todo list"`** on **`List`**; loading **`CircularProgress`** with **`aria-label`** — keep when adjusting live regions.

### Brownfield note (lint)

- **`nx.json`** React app generator used **`"linter": "none"`** — ESLint may be absent project-wide. Story **3.5** is the right time to introduce **`apps/web`** linting without retro-fitting the entire monorepo unless Nx workspace defaults require root **`eslint.config`**.

### Suggested file touch list

- `apps/web/eslint.config.mjs` (or `.cjs`) — **UPDATE**
- `apps/web/project.json` — **UPDATE** (lint target if not inferred)
- `package.json` / `package-lock.json` — **UPDATE** (devDependencies)
- `apps/web/src/**/*.tsx` — **UPDATE** (fixes for a11y / lint)
- `apps/web/src/features/todos/todo-a11y.spec.tsx` — **UPDATE** (name flexible)
- `README.md` — **UPDATE** (manual smoke subsection)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — **UPDATE** (DS agent)

### References

- [Source: `_bmad-output/planning-artifacts/todo-app-epics-and-stories.md` — Story 3.5]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — Accessibility]
- [Source: `apps/web/src/features/todos/todo-list-screen.tsx`]
- [Source: `apps/web/src/features/todos/todo-list-item.tsx`]
- [Source: `apps/web/src/features/todos/todo-add-form.tsx`]

## Dev Agent Record

### Agent Model Used

Composer (Cursor agent); CR same.

### Debug Log References

### Completion Notes List

- **Tab order (keyboard):** Within each row, DOM order in **`secondaryAction`** is **Delete** (`IconButton`) then **completion** (`Checkbox`); above the list, **`TodoAddForm`** is **TextField** (“New todo”) then **Add** (`type="submit"`). **`List`** is **`ul`** with **`aria-label="Todo list"`**; **`ListItem`** is **`li`**. MUI default focus rings retained.
- **`eslint.config.mjs`:** **`@eslint/js`**, **`typescript-eslint`**, **`eslint-plugin-react-hooks`**, **`eslint-plugin-jsx-a11y`** **`flatConfigs.recommended`**; **`jsx-a11y/anchor-is-valid`** → **warn** (MUI / SPA). **`nx run web:lint`** via **`@nx/eslint:lint`** in **`project.json`**.
- **`vitest-setup.ts`** + **`expect.extend(vitest-axe/matchers)`**; **`todo-a11y.spec.tsx`**: axe on mounted **`TodoListScreen`** with todos; **`color-contrast`** disabled in axe options (jsdom + comment references WCAG **1.4.3** + README manual smoke).
- **`TodoAddForm`:** **`slotProps.formHelperText.role="alert"`** when **`serverError`** is shown (API failures announced; client-only validation unchanged).
- **README:** **Accessibility smoke (release)** + **`nx run web:lint`** in commands table; **E2E axe** deferred to **Story 4.4**.
- **CR:** Removed unused **`eslint-plugin-react`** (not referenced in **`eslint.config.mjs`**). Pinned **`@eslint/js`** to **9.x** to match **`eslint@9`** and avoid **`peerOptional` eslint@10** install failures.

### File List

- `apps/web/eslint.config.mjs`
- `apps/web/project.json`
- `apps/web/vite.config.mts`
- `apps/web/tsconfig.spec.json`
- `apps/web/src/vitest-setup.ts`
- `apps/web/src/features/todos/todo-a11y.spec.tsx`
- `apps/web/src/features/todos/todo-add-form.tsx`
- `package.json`
- `package-lock.json`
- `README.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `_bmad-output/implementation-artifacts/3-5-accessibility-baseline-for-todo-flows.md`
- `_bmad-output/implementation-artifacts/ai-integration-log.md`

## Project context reference

- No **`project-context.md`** in repo; **`architecture.md`** + epics + prior story files are normative.

## Story completion status

**done** — Code review passed (**2026-04-28**). Epic **3** complete (all stories **done**).

## Change Log

- **2026-04-28:** Create-story (**CS**) — Story **3.5** accessibility baseline pack.
- **2026-04-28:** Dev-story — ESLint + **jsx-a11y**, **vitest-axe**, README smoke, form **`role="alert"`** on API errors (**Story 3.5**).
- **2026-04-28:** CR — Approve; **`@eslint/js` 9.x** + drop unused **`eslint-plugin-react`**; sprint **`3-5` → `done`**, **`epic-3` → `done`**.

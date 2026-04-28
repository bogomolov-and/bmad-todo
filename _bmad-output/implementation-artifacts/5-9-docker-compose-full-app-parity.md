# Story 5.9: Docker Compose Full App Parity (Optional Hardening)

Status: done

## Story

As a **developer**,
I want **`docker compose` to optionally run Postgres plus API and web with healthchecks**,
so that **local and demo environments match a full-stack container story** without replacing the default Nx dev workflow.

## Acceptance Criteria

1. **`docker-compose.yml`:** Orchestrates **Postgres** and **app services** (**`api`**, **`web`**) using **Compose profiles** (default profile may remain Postgres-only for backward compatibility; document **`--profile`** usage).
2. **Healthchecks:** Container **healthchecks** for services where applicable (Postgres + app containers).
3. **Frontend image:** Add **`apps/web/Dockerfile`** (multi-stage: build + static or Node preview per team choice); align with how **`web`** is served in CI/E2E if relevant.
4. **Documentation:** Root **`README.md`** (or dedicated Compose section) documents **full startup** via **`docker compose up`** with profiles and env expectations (**`DATABASE_URL`**, **`VITE_API_URL`**, etc.).

## Tasks / Subtasks

- [x] **AC1** — Extend Compose with profiled `api` / `web` services; verify **`docker compose config`** validates.
- [x] **AC2** — Add healthchecks; tune `depends_on` with `condition: service_healthy` where used.
- [x] **AC3** — Multi-stage **`apps/web/Dockerfile`**; wire build context from repo root per existing **`apps/api/Dockerfile`** pattern.
- [x] **AC4** — README + optional **`.env.example`** notes for compose full stack.

## Dev Notes

- **Optional** relative to strict PRD MVP; treat as **DX / parity** hardening. If scope explodes, split **`web` Dockerfile** vs **Compose profiles** across stories with PM approval.
- Do not commit secrets; mirror **`apps/api/Dockerfile`** hygiene.

## Senior Developer Review (AI)

**Outcome:** Approve  
**Date:** 2026-04-29  

**Summary:** Profile **`full`**, healthchecks, nginx **`/api`** proxy, and **`dotenv`** as a runtime dependency are sound. CR tightened docs: **`stop`** must include **`--profile full`**; optional **Postgres `platform`** note for mixed-arch pulls; matrix §8 follow-up reflects **5-9** complete.

**Action items:** None.

## Dev Agent Record

### Agent Model Used

Cursor agent (Composer)

### Debug Log References

_(none)_

### Completion Notes List

- **`docker-compose.yml`:** Postgres **healthcheck**; **`api`** / **`web`** on profile **`full`**, **`depends_on`** with **`service_healthy`**; API **`PORT=3000`**, internal **`DATABASE_URL`**, **`CORS_ORIGINS`** includes **`http://localhost:4280`**; web maps **`4280→80`** (avoids clashing with **`nx serve web`** on **4200**).
- **`apps/web/Dockerfile`:** Node **build** stage (`npm install` + **`nx build web`** for Linux optional-deps parity) → **nginx:alpine** with **`apps/web/nginx.compose.conf`** proxying **`/api/`** to **`http://api:3000`** (same-origin SPA in browser).
- **`dotenv`** moved from **devDependencies** → **`dependencies`** so pruned **`dist/apps/api/package.json`** includes it for **`npm ci --omit=dev`** in **`apps/api/Dockerfile`** (fixes container crash **`MODULE_NOT_FOUND: 'dotenv'`**).
- **README** + **`.env.example`**: full-stack steps, **`COMPOSE_PROFILES`**, URLs, healthcheck / teardown notes.
- Verified: **`docker compose config`**, **`docker compose --profile full build`**, **`up`** + **`curl`** **`/api/health`** on **3000** and **4280**.
- **CR 5-9:** README **`stop`** command + platform note; **`prd-compliance-matrix.md`** §8 + **Last updated**.

### File List

- `docker-compose.yml`
- `apps/web/Dockerfile`
- `apps/web/nginx.compose.conf`
- `README.md`
- `.env.example`
- `package.json`
- `package-lock.json`
- `_bmad-output/implementation-artifacts/prd-compliance-matrix.md`
- `_bmad-output/implementation-artifacts/5-9-docker-compose-full-app-parity.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

## Change Log

- **2026-04-28:** Create-story — Story **5.9**; sprint **`ready-for-dev`**.
- **2026-04-29:** Dev-story (**DS**) — Compose **`full`** profile, web image + nginx proxy, healthchecks, **`dotenv`** runtime dep, docs; sprint **`review`**.
- **2026-04-29:** Code review (**CR 5-9**) — README / matrix follow-ups; story + sprint **`done`**.

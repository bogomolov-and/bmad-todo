# Story 5.9: Docker Compose Full App Parity (Optional Hardening)

Status: ready-for-dev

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

- [ ] **AC1** — Extend Compose with profiled `api` / `web` services; verify **`docker compose config`** validates.
- [ ] **AC2** — Add healthchecks; tune `depends_on` with `condition: service_healthy` where used.
- [ ] **AC3** — Multi-stage **`apps/web/Dockerfile`**; wire build context from repo root per existing **`apps/api/Dockerfile`** pattern.
- [ ] **AC4** — README + optional **`.env.example`** notes for compose full stack.

## Dev Notes

- **Optional** relative to strict PRD MVP; treat as **DX / parity** hardening. If scope explodes, split **`web` Dockerfile** vs **Compose profiles** across stories with PM approval.
- Do not commit secrets; mirror **`apps/api/Dockerfile`** hygiene.

## Dev Agent Record

### Agent Model Used

_(filled by dev agent)_

### Completion Notes List

### File List

## Change Log

- **2026-04-28:** Create-story — Story **5.9**; sprint **`5-9-docker-compose-full-app-parity` → `ready-for-dev`**.

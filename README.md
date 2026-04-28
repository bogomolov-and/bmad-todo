# nf-todo

Nx monorepo for the Todo MVP: **`apps/web`** (React, Vite, MUI, Vitest, Playwright) and **`apps/api`** (Fastify, Vitest). PostgreSQL runs locally via Docker Compose.

## Prerequisites

- **Node.js 24** (see [`.nvmrc`](./.nvmrc); use `nvm use` or your version manager)
- **npm** (workspace package manager)
- **Docker** (for PostgreSQL)

## Planning artifacts (source of truth)

- [PRD](./_bmad-output/planning-artifacts/todo-app-prd.md)
- [Epics & stories](./_bmad-output/planning-artifacts/todo-app-epics-and-stories.md)
- [Architecture](./_bmad-output/planning-artifacts/architecture.md)
- [Architecture alignment (implementation vs `architecture.md`)](./_bmad-output/implementation-artifacts/architecture-alignment-summary.md)

## Install

```bash
npm ci
```

For **Playwright** (first time on a machine):

```bash
npx playwright install chromium
```

## npm scripts (full stack & quality)

Run from the **repository root** (after `npm ci`). Uses the same **Compose** `DATABASE_URL` as [`.env.example`](./.env.example) for **`test:coverage`** so API integration tests and **≥ 70%** thresholds match CI.

| Script | Description |
|--------|-------------|
| `npm run db:up` | Start Postgres (`docker compose up -d`). |
| `npm run db:down` | Stop Compose services (`docker compose down`). |
| `npm run dev` | **Web + API** dev servers in parallel (`nx run-many` **serve** on **4200** + **3000**). Ensure DB is up if the API needs Postgres. |
| `npm run dev:stack` | **`db:up`** then **`dev`** (one command for local full stack processes). Copy **`.env.example`** → **`.env`** at the repo root so **`DATABASE_URL`** is set — the API loads that file on startup when run via Nx. |
| `npm run build` | Production **`nx build`** for **`web`** and **`api`**. |
| `npm run lint` | ESLint for **`web`** (incl. **jsx-a11y**) and **`api`** (`nx run-many -t lint -p web,api`). |
| `npm run test` | Vitest for **`web`** and **`api`** (no coverage thresholds on API unless `DATABASE_URL` / `CI` set — see `apps/api/vitest.config.mts`). **`web`** tests load **MSW** via **`apps/web/src/vitest-setup.ts`** and default **`apps/web/src/test/handlers.ts`** for **`/api/*`** (hook specs; other specs may still stub **`fetch`**). |
| `npm run test:web` / `npm run test:api` | Single-project tests. |
| `npm run test:coverage` | **`web` + `api`** tests **with** coverage; sets **`DATABASE_URL`** + **`CI`** for API threshold behavior (aligns with CI). |
| `npm run e2e` | Playwright **`web-e2e`** (Chromium). Requires API + production build of **`web`** with **`VITE_API_URL`** — see **Local E2E** under [**CI**](#ci-github-actions). |
| `npm run check` | **`lint`** → **`test:coverage`** → **`build`** (local “green bar” before push). |
| `npm run prisma:generate` / `npm run prisma:migrate` | Prisma CLI with **`apps/api/prisma.config.ts`** (DB must be reachable for migrate). |

## Database (Docker Compose)

```bash
docker compose up -d
```

Copy [`.env.example`](./.env.example) to `.env` and adjust if needed. Default `DATABASE_URL` matches the Compose service in [`docker-compose.yml`](./docker-compose.yml).

**`VITE_API_URL` and dev proxy:** If you start **`nx serve web`** without **`VITE_API_URL`**, the app calls **`/api/...`** on port **4200**. **`apps/web/vite.config.mts`** proxies those paths to **`http://127.0.0.1:3000`** (override with **`VITE_API_PROXY_TARGET`**). If you omit **`VITE_API_URL`** but the API is not running on **3000**, you will see HTML responses and errors like **“The server returned an unexpected response”** — start **`nx serve api`** (or **`npm run dev`**) and ensure Postgres is up. Setting **`VITE_API_URL=http://localhost:3000`** (as in **`.env.example`**) skips the proxy and uses direct cross-origin calls (CORS must allow **4200**).

**Persistence:** how data survives API restarts, Compose **down** vs **down -v**, and browser refresh vs server state — see [**Persistence and durability**](./apps/api/README.md#persistence-and-durability) in **`apps/api/README.md`**. Formal expected-vs-actual matrix: [**Session & refresh durability report**](./_bmad-output/implementation-artifacts/session-durability-report.md).

**Todo metadata (`createdAt`):** the API includes **`createdAt`** (ISO 8601) on every todo. The SPA shows **Created** with a localized date/time under each row (`<time dateTime="…">`). The list follows the API order (**oldest first** — `createdAt` ascending). See [**`apps/web/README.md`**](./apps/web/README.md#todo-metadata-createdat).

### Full stack in Docker (Compose profile `full`)

By default, **`docker compose up -d`** starts **Postgres only** (unchanged). To run **API + static web (nginx)** in containers as well, enable the **`full`** profile:

```bash
# 1) Database migrations (from repo root; DB must be reachable on localhost:5432)
docker compose up -d
export DATABASE_URL=postgresql://todo:todo@localhost:5432/todo
npx prisma migrate deploy --config=apps/api/prisma.config.ts

# 2) Production API bundle (required before building the API image — same as deploy.yml)
npx nx build api --configuration=production

# 3) Build and start API + web + Postgres
docker compose --profile full up -d --build
```

Equivalent without the **`--profile`** flag: set **`COMPOSE_PROFILES=full`** for that shell session.

| Service | Host URL | Notes |
|---------|----------|--------|
| **Web** (nginx + SPA) | **`http://localhost:4280`** | Serves the built **`web`** app; **`/api/*`** is **reverse-proxied** to the **`api`** container (browser uses **same-origin** `/api/...`; no **`VITE_API_URL`** needed for this layout). |
| **API** (direct) | **`http://localhost:3000`** | Fastify; **`GET /api/health`**. Stop **`nx serve api`** first if port **3000** is already in use. |
| **Postgres** | **`localhost:5432`** | Same as default Compose. |

**Healthchecks:** **`postgres`**, **`api`**, and **`web`** declare Compose **`healthchecks`**; **`api`** waits for **`postgres`**, **`web`** waits for **`api`**.

**Images:** **`apps/api/Dockerfile`** (unchanged contract) and **`apps/web/Dockerfile`** (multi-stage **Node build** → **nginx:alpine**). The web image runs **`npm install`** (not **`npm ci`**) inside Linux so optional native deps match the container OS; lockfile drift is still avoided at the workspace root via normal **`npm ci`** in CI.

**Tear down:** `docker compose --profile full down` stops and removes **all** project containers (including Postgres). To stop only **`web`** and **`api`** while keeping Postgres (and its volume), use **`docker compose --profile full stop web api`** (the **`full`** profile is required so Compose selects those services).

**Platform note:** If Docker warns that the **Postgres** image platform does not match your host (e.g. **linux/amd64** vs **arm64**), pull or pin an image digest for your architecture, or set an explicit Compose **`platform:`** on **`postgres`** per your team policy — not required for the default **Postgres-only** flow on matching pulls.

## Prisma (Todo model)

The API app keeps schema and migrations under **`apps/api/prisma/`**. Prisma CLI is invoked from the **repository root** with an explicit config path (Prisma ORM 7).

```bash
docker compose up -d
npx prisma migrate dev --config=apps/api/prisma.config.ts
npx prisma generate --config=apps/api/prisma.config.ts
```

`npx nx build api` runs **`prisma generate`** first so `@prisma/client` types exist. REST paths, JSON envelopes, and Zod rules are documented in [**`apps/api/README.md`**](./apps/api/README.md).

**CORS:** the API allowlists browser origins from **`CORS_ORIGINS`** (see [`.env.example`](./.env.example)). Defaults include the Vite dev origin **`http://localhost:4200`**. Details: **`apps/api/README.md`**.

**OpenAPI:** when enabled, Swagger UI and the raw spec are at **`/api/docs`** and **`/api/docs/json`** on the API origin. Production defaults to **off** unless **`OPENAPI_ENABLED=true`**. See [**OpenAPI (Swagger)**](./apps/api/README.md#openapi-swagger) in **`apps/api/README.md`**.

## Common Nx commands

| Command | Description |
|---------|-------------|
| `npx nx serve web` | Vite dev server (default port **4200**) |
| `npx nx serve api` | Fastify API (build + run; default port **3000**) |
| `npx nx test web` | Vitest (web, jsdom) |
| `npx nx run web:lint` | ESLint + **jsx-a11y** for **`apps/web`** |
| `npx nx test api` | Vitest (api, node) |
| `npx nx run web:test --coverage` | Web tests with **v8** coverage |
| `npx nx run api:test --coverage` | API tests with **v8** coverage (≥ **70%** statements when **`DATABASE_URL`** or **`CI`** is set) |
| `npx nx run web-e2e:e2e` | Playwright E2E for `web` (add `-- --project=chromium` to limit browsers) |
| `npx nx build web` | Production build for SPA |
| `npx nx build api` | Production build for API |
| `npx nx graph` | Project graph |

## Accessibility smoke (release)

Manual checks before release (see `architecture.md` → **Accessibility**):

1. **Keyboard only:** Tab through **New todo** → **Add** → list (**Delete** then completion **checkbox** per row) → complete add / toggle / delete flows; trigger a failing request and recover (e.g. retry after error).
2. **Screen reader:** One pass with **VoiceOver** (macOS) or **NVDA** (Windows) on the same path.

Automated: **`vitest-axe`** on the todo shell (`nx test web`), **`eslint-plugin-jsx-a11y`** (`nx run web:lint`). **E2E axe** (`@axe-core/playwright`) runs in **`apps/web-e2e`** (see **CI** below).

## CI (GitHub Actions)

Workflow [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) runs on **pull requests** and pushes to **`main`**: Postgres service, **`prisma migrate deploy`**, **`nx`** lint, **`nx … test --coverage`** for **`web`** and **`api`** (≥ **70%** statement coverage via Vitest **`v8`**), **`nx build`** for **`web`** and **`api`**, then starts the **API** and runs **Playwright** (**Chromium** only) + **axe** in **`web-e2e`**.

## Deploy (GCP baseline)

Infrastructure-as-code and the API container live under **[`infra/terraform`](./infra/terraform)** (Artifact Registry, Cloud Run, runtime service account, Secret Manager **secret resource** `DATABASE_URL`, public `run.invoker`). Root **`README`** stays free of real secrets; use GitHub **encrypted secrets** and GCP Secret Manager **versions** for connection strings.

**API image:** build the API with Nx, then build from the repo root (see [`apps/api/Dockerfile`](./apps/api/Dockerfile)):

```bash
npx nx build api --configuration=production
docker build -f apps/api/Dockerfile -t REGION-docker.pkg.dev/PROJECT/REPO/api:TAG .
```

**CI/CD:** [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) runs on **`workflow_dispatch`**: OIDC auth to GCP, **`nx build api`**, Docker push to Artifact Registry, **`prisma migrate deploy`** (uses GitHub secret **`DATABASE_URL`**), then **`gcloud run deploy`** with **`DATABASE_URL=DATABASE_URL:latest`** from **Secret Manager** (add at least one secret version in the GCP project after Terraform creates the secret). Required GitHub secrets and WIF setup are listed in **`infra/terraform/README.md`**. Optional repository variable **`CORS_ORIGINS`** is passed through for production allowlists (same semantics as [`.env.example`](./.env.example)).

**Web (MVP choice):** ship **`apps/web`** as **static assets** (for example **Firebase Hosting** or **Cloud Storage + HTTPS load balancer / Cloud CDN**), not a second Cloud Run service. At build time set **`VITE_API_URL`** to the **HTTPS** origin of the Cloud Run API (from Terraform output `cloud_run_service_uri` or the Cloud Console). Set the API’s **`CORS_ORIGINS`** (Terraform variable **`cors_origins`** and/or the **`CORS_ORIGINS`** Actions variable) to the **exact** browser origin(s) of the hosted SPA (comma-separated if multiple), matching how the API reads **`CORS_ORIGINS`** in development.

**Local E2E (against a real API):** With Compose up and **`DATABASE_URL`** set, run the API, build the SPA with a correct **`VITE_API_URL`**, then **`web-e2e`** (the target depends on **`web:preview`**, which serves the last production build):

```bash
docker compose up -d
export DATABASE_URL=postgresql://todo:todo@localhost:5432/todo
npx nx serve api
```

In a second terminal:

```bash
VITE_API_URL=http://localhost:3000 npx nx build web
npx nx run web-e2e:e2e -- --project=chromium
```

Install browsers once if needed: **`npx playwright install chromium`** (from repo root or **`apps/web-e2e`**).

## Performance and responsiveness baseline (release)

Manual checks before release (see `architecture.md` → **Performance** / **Cross-Cutting Concerns**). Stack already favors fast interactions: Vite, TanStack Query with a short list **`staleTime`** (see [`use-todos-list.ts`](./apps/web/src/features/todos/use-todos-list.ts)), MUI layout that wraps on narrow viewports.

1. **Production-shaped preview:** Run **`npx nx build web`** then **`npx nx preview web`** (or your static host). Confirm first paint and **Todo** shell load without multi-second blocking spinners on a warm API.
2. **Core CRUD latency:** With the API up, exercise **list** (initial load + **Retry** if tested), **add**, **toggle**, **delete** — each should complete in **under ~1s** perceived time on a typical laptop under normal load.
3. **Personal-scale list:** Seed **roughly 20–50** todos (repeat add or script **`POST /api/todos`**). Scroll and interact; there should be **no major UI freeze** or seconds-long stalls for this MVP scale.
4. **Narrow viewport:** Resize the browser below **400px** width (or use device emulation). **New todo** field and row actions should remain **reachable** without horizontal overflow breaking the layout.
5. **Observations (optional):** Record date, environment, and any latency or jank notes in the **AI integration log** or your release ticket if something misses the bar.

## Error states (manual QA)

- **API down / wrong base URL:** Stop **`npx nx serve api`** while **`web`** is running, or set **`VITE_API_URL`** in **`apps/web/.env`** to a host that is not serving the API (then restart **`nx serve web`**). Expect a non-blocking health warning when **`/api/health`** fails, list load error with **Retry** on the todo screen, and create/toggle/delete errors with **Try again** or a second action after the API is back.

## MVP release readiness

Before calling the Todo **MVP complete**, use the canonical checklist: [`mvp-release-readiness.md`](./_bmad-output/implementation-artifacts/mvp-release-readiness.md) (PRD FR traceability, `architecture.md` compliance matrix, non-goals, demo script, verification commands, known issues / post-MVP). It is maintained under **`_bmad-output/implementation-artifacts/`** per Story **4.3**.

## Implementation tracking

- Sprint: [`_bmad-output/implementation-artifacts/sprint-status.yaml`](./_bmad-output/implementation-artifacts/sprint-status.yaml)
- AI integration log: [`_bmad-output/implementation-artifacts/ai-integration-log.md`](./_bmad-output/implementation-artifacts/ai-integration-log.md)

## Conventional Commits

Use `type(scope): subject` (e.g. `feat(web): …`, `chore(repo): …`). See `architecture.md` → Git Workflow Patterns.

## Layout note (vs architecture diagram)

This repo was bootstrapped with **`nx init`** on an existing tree, then **`nx g @nx/react:application`** / **`nx g @nx/node:application`** so applications live under **`apps/web`** and **`apps/api`** (E2E: **`apps/web-e2e`**). Behavior matches the architecture; paths differ only if the doc shows `web-e2e` at repo root.

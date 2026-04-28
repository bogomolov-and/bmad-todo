# Story 4.5: Deploy and Infrastructure Baseline (GCP)

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **team**,
I want **a documented path from build to running services**,
so that **the MVP matches the architecture deployment model**.

## Acceptance Criteria

1. **Terraform baseline:** **`infra/terraform/`** (or documented equivalent under repo root) defines **baseline GCP** resources aligned with **`architecture.md`** — at minimum **Artifact Registry** (Docker repository for **`api`** image), **Cloud Run** service definition(s) for **`api`** (and optionally **`web`** if not using separate static hosting), and **IAM** wiring (e.g. runtime service account, least-privilege roles for Cloud Run to pull from Artifact Registry and to reach **Cloud SQL** / **`DATABASE_URL`** when applicable). [Source: `todo-app-epics-and-stories.md` — Story 4.5; `architecture.md` — IaC, GCP]

2. **Terraform docs:** **`infra/terraform/README.md`** explains **prerequisites** (GCP project, `gcloud` / Terraform auth), **required variables** (project id, region, repository id, image names — **no secrets** in repo), **`terraform plan`** / **`apply`** order, and **what is intentionally out of scope** for this MVP baseline (e.g. full VPC peering, multi-env workspaces) with pointers to follow-up epics if any.

3. **CI/CD path (documented + scaffold):** A **GitHub Actions** workflow (or extension of existing **`.github/workflows/`**) documents and implements a **mergeable** path: build **`api`** container image (Dockerfile under **`apps/api`** or repo root as chosen), push to **Artifact Registry**, run **`prisma migrate deploy`** against the **target** database **before** or as part of rollout (per architecture **Backend Testing** / migrations), then deploy **Cloud Run** revision — **without undocumented manual-only steps** for the happy path. If full GCP execution requires org secrets not yet available, the workflow may use **`workflow_dispatch`** + **clear inputs** and **document** required repository secrets (`GCP_WORKLOAD_IDENTITY_PROVIDER`, `GCP_SERVICE_ACCOUNT`, `DATABASE_URL` for migrate, etc.) in **`infra/terraform/README.md`** and root **`README.md`** under deploy. [Source: `todo-app-epics-and-stories.md` — Story 4.5; `architecture.md` — CI/CD, Migrations]

4. **`web` delivery:** Document and wire **one** chosen path: **(A)** static assets to **Cloud Storage + load balancer / Firebase Hosting**, or **(B)** **`web`** as a second **Cloud Run** (nginx or `serve-static`) — pick **one** for MVP and state **`VITE_API_URL`** / CORS implications in README. [Source: `architecture.md` — Frontend delivery; CORS]

5. **Secrets:** No **`DATABASE_URL`**, tokens, or SA keys committed to git or **`ai-integration-log.md`**. Use **GitHub Encrypted Secrets** / **GCP Secret Manager** references only; **`.env.example`** stays non-secret. [Source: `architecture.md` — Secrets; epics Story 4.5]

6. **Verification:** **`nx run web:lint`**, **`nx test web`**, **`nx test api`**, **`terraform fmt -check`** (or **`terraform validate`** with `-backend=false`** if no remote state yet) succeed locally from documented instructions. **`nx build web`** and **`api`** production build unchanged unless required for containerization.

## Tasks / Subtasks

- [x] **AC1 — Terraform layout** (AC: 1, 2, 5, 6)
  - [x] Add **`infra/terraform/`** with minimal modules or flat `.tf` files; **Artifact Registry** + **Cloud Run** + **IAM** baseline; variables for project/region.
- [x] **AC2 — Terraform README** (AC: 2, 5)
  - [x] **`infra/terraform/README.md`**: plan/apply, variables, auth, secrets policy, out-of-scope notes.
- [x] **AC3 — Container + API image** (AC: 3, 6)
  - [x] **`Dockerfile`** (or **`apps/api/Dockerfile`**) multi-stage: Node 24, **`prisma generate`**, **`nx build api`** or dist copy, runtime **`node`** entry; healthcheck optional; document **`DATABASE_URL`** at runtime for Cloud Run.
- [x] **AC4 — Deploy workflow** (AC: 3, 5)
  - [x] **`.github/workflows/`** deploy workflow: build/push image, migrate step, deploy Cloud Run; document required secrets; use **OIDC** to GCP where possible (no long-lived JSON keys in repo).
- [x] **AC5 — Web deploy path** (AC: 4)
  - [x] Document chosen **`web`** hosting path and env (**`VITE_API_URL`**, **`CORS_ORIGINS`**) in **`README.md`** and/or **`infra/terraform/README.md`**.
- [x] **AC6 — Verification** (AC: 6)
  - [x] Run **`nx`** lint/tests/build; **`terraform fmt -check`** on **`infra/terraform`**.

## Dev Notes

### Epic and dependencies

- **Epic 4** — Story **4.5** [Source: `todo-app-epics-and-stories.md` — Story 4.5; **Suggested Delivery Order** position **17** (before **4.3**)].
- **Depends on:** **Story 4.4** (**CI/E2E** — **done**), **Story 2.5** (persistence — **done**).
- **Unlocks:** **Story 4.3** (MVP acceptance checklist references deploy/infra compliance).

### Architecture compliance (must follow)

| Topic | Source |
|--------|--------|
| Terraform on GCP, Artifact Registry, Cloud Run | `architecture.md` — Infrastructure and Deployment, ADR-006 |
| **`prisma migrate deploy`** before app start in prod/CI | `architecture.md` — ORM and migrations |
| HTTPS / logging on Cloud Run | `architecture.md` — Transport security, Observability |
| Conventional Commits for infra | `architecture.md` — Git Workflow Patterns |
| No secrets in repo / AI log | `architecture.md` — Secrets; repo rules |

### Previous story intelligence (4.4)

- **`.github/workflows/ci.yml`** already runs **lint**, **tests + coverage**, **builds**, **Postgres**, **`migrate deploy`**, **Playwright** — extend or add **`deploy.yml`** without breaking **`ci.yml`**.
- **`CORS_ORIGINS`** and **`VITE_API_URL`** must stay consistent across **preview**, **E2E**, and **prod** docs.

### Git intelligence

- Recent infra-adjacent work: **`128c150`** (Story **4.4** CI + E2E).

### Suggested file touch list

- `infra/terraform/**/*.tf` — **NEW**
- `infra/terraform/README.md` — **NEW**
- `apps/api/Dockerfile` or `Dockerfile` — **NEW** or **UPDATE**
- `.github/workflows/deploy.yml` (or name per convention) — **NEW**
- `README.md` — **UPDATE** (deploy section, links to **`infra/terraform`**)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — **UPDATE**
- `_bmad-output/implementation-artifacts/ai-integration-log.md` — **UPDATE**

### References

- [Source: `todo-app-epics-and-stories.md` — Story 4.5, Suggested Delivery Order]
- [Source: `architecture.md` — Infrastructure and Deployment, CI/CD, Secrets]
- [Source: `docker-compose.yml` — local Postgres shape vs Cloud SQL later]

## Dev Agent Record

### Agent Model Used

Composer (DS / dev-story execution for Story 4.5)

### Debug Log References

### Completion Notes List

- Terraform baseline: Artifact Registry, Cloud Run v2, runtime SA + `logging.logWriter`, Secret Manager secret `DATABASE_URL` + `secretAccessor` for runtime SA, public `run.invoker` for MVP browser access.
- API image: `apps/api/Dockerfile` from repo root after `nx build api --configuration=production`; `prisma.container.config.ts` for image-time `prisma generate`; OpenSSL installed in slim image for Prisma engines.
- Deploy workflow: `workflow_dispatch`, OIDC auth, migrate via GitHub `DATABASE_URL`, Cloud Run deploy with Secret Manager `DATABASE_URL:latest` and optional `CORS_ORIGINS` repo variable.
- Web: README documents **static hosting** (Firebase or GCS+LB/CDN), `VITE_API_URL`, and `CORS_ORIGINS` alignment.

### File List

- `infra/terraform/main.tf`, `variables.tf`, `outputs.tf`, `versions.tf`, `README.md`, `.terraform.lock.hcl`
- `apps/api/Dockerfile`, `apps/api/prisma.container.config.ts`
- `.dockerignore`
- `.github/workflows/deploy.yml`
- `.gitignore` (ignore `**/.terraform/`)
- `README.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `_bmad-output/implementation-artifacts/ai-integration-log.md`
- `_bmad-output/implementation-artifacts/4-5-deploy-and-infrastructure-baseline-gcp.md`

## Project context reference

- No **`project-context.md`** in repo; **`architecture.md`** + epics + prior story files are normative.

## Code review (CR)

**Verdict: Approve** (one patch applied from review).

| Layer | Severity | Finding | Resolution |
|-------|----------|---------|------------|
| Acceptance / ops | **Blocker** | `google_cloud_run_v2_service` omits `DATABASE_URL` from HCL while CI adds it via `--set-secrets`; a later `terraform apply` would strip the secret (and could reset the image to `var.api_image`). | Added `lifecycle { ignore_changes = [template] }` on the Cloud Run service; documented in `infra/terraform/README.md`. |
| Edge case | Should-fix (doc) | `CORS_ORIGINS` can contain commas; `--set-env-vars` uses comma as delimiter and can break multi-origin values. | Document: use a single origin, or avoid commas in the variable until CI uses a different `gcloud` delimiter (e.g. `^|^`). |
| Supply chain | Nit | `actions/checkout@v4`, `google-github-actions/*@v2` are floating major tags, not commit SHAs. | Defer: pin to immutable SHAs in a hardening pass if org policy requires. |
| Terraform lock | Nit | `.terraform.lock.hcl` was generated on one platform; other arches may prompt on `terraform init`. | Defer: run `terraform providers lock` for required platforms in CI if needed. |
| Security | Acknowledged | `roles/run.invoker` for `allUsers` is correct for a public API MVP; orgs with `constraints/iam.allowedPolicyMemberDomains` may block `allUsers`. | Documented implicitly in README out-of-scope; tighten when auth lands. |

### File List (CR follow-up)

- `infra/terraform/main.tf` — `lifecycle.ignore_changes` for Cloud Run `template`
- `infra/terraform/README.md` — note on TF + CI ownership of the revision template

## Story completion status

**done** — CR approved; merge when ready.

## Change Log

- **2026-04-28:** Create-story (**CS**) — Story **4.5** GCP / Terraform / deploy baseline pack; sprint **`4-5` → `ready-for-dev`** (sprint keys reordered so **4-5** precedes **4-3** for dependency order).
- **2026-04-28:** DS — Terraform + Secret Manager wiring, API Dockerfile + Prisma container config, deploy workflow (OIDC), root README deploy + web static path; verification: `nx` lint/tests/build web+api, `terraform fmt -check` + `terraform validate` (Docker), Docker image build smoke.
- **2026-04-28:** CR — Approve; **patch** Cloud Run **`lifecycle.ignore_changes = [template]`** + README note (Terraform vs CI drift on revision template).

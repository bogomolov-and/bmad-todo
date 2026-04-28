# GCP baseline (Terraform) — nf-todo API

Defines **Artifact Registry** (Docker), a **Cloud Run (v2)** service for the API, a **runtime service account** with logging, and **public `run.invoker`** on the service (typical SPA + public API MVP). Aligns with `architecture.md` (IaC, Artifact Registry, Cloud Run).

## Prerequisites

- A **GCP project** with billing enabled (or free-tier limits you accept).
- APIs enabled (Terraform may prompt; enable manually if needed): **Artifact Registry**, **Cloud Run**, **IAM**.
- **Authentication** for Terraform:
  - **Local:** `gcloud auth application-default login` with a user or service account that can manage the resources above.
  - **CI:** not required here; GitHub Actions uses **Workload Identity Federation** (see root `README.md` → Deploy).

## Variables (no secrets in repo)

| Variable | Required | Description |
|----------|----------|-------------|
| `project_id` | yes | GCP project ID. |
| `region` | no | Default `europe-west1`. |
| `artifact_registry_repository_id` | no | Default `nf-todo-api`. |
| `cloud_run_service_name` | no | Default `nf-todo-api`. |
| `api_image` | no | Image URI for the Cloud Run revision. Default `gcr.io/cloudrun/hello` is only for **`terraform validate` / first apply**; replace with your Artifact Registry image after the first CI push (or set on first apply if you already have an image). |
| `cors_origins` | no | Optional static env for **`CORS_ORIGINS`** (comma-separated). **`DATABASE_URL`** should be supplied at deploy time (GitHub secret + `gcloud` / Cloud Run console), not in Terraform. |

Example `terraform.tfvars` (create locally; **do not commit**):

```hcl
project_id   = "my-gcp-project"
region       = "europe-west1"
cors_origins = "https://my-spa.example.com"
```

## Plan and apply

From repo root:

```bash
cd infra/terraform
terraform init
terraform plan -var="project_id=YOUR_PROJECT_ID"
terraform apply -var="project_id=YOUR_PROJECT_ID"
```

Remote state is **intentionally not** configured here; use a GCS backend or Terraform Cloud in a follow-up if you need shared state.

**Cloud Run + CI:** The `google_cloud_run_v2_service` resource uses **`lifecycle.ignore_changes = [template]`** so **`terraform apply`** does not overwrite revision fields that **GitHub Actions** sets (`--image`, `--set-secrets`, `--set-env-vars`). The first apply still creates the service from HCL; after that, change runtime settings via **CI** or temporarily remove the `lifecycle` block if you intentionally want Terraform to own the full template again (e.g. `cors_origins` updates).

Validation without a configured backend:

```bash
terraform fmt -check
terraform validate
```

With no credentials, `validate` still passes. With `-backend=false` and a dummy `project_id`, `plan` may still require provider credentials.

If **`terraform`** is not installed locally, you can run **`fmt -check`** and **`validate`** via Docker (from **`infra/terraform`**):

```bash
docker run --rm -v "$PWD":/tf -w /tf hashicorp/terraform:1.9 fmt -check
docker run --rm -v "$PWD":/tf -w /tf hashicorp/terraform:1.9 init -backend=false
docker run --rm -v "$PWD":/tf -w /tf hashicorp/terraform:1.9 validate
```

## Secrets policy

- **Never** commit `DATABASE_URL`, SA JSON keys, or tokens. Use **GitHub Actions encrypted secrets** and/or **GCP Secret Manager**; map secrets into Cloud Run via **`gcloud run services update`** or the console (see `.github/workflows/deploy.yml`).
- The **AI integration log** must not contain real secrets.

## Secret `DATABASE_URL` (first version)

Terraform creates the **Secret Manager secret** `DATABASE_URL` (empty until you add a version). Before the API can read it on Cloud Run, add a version (same connection string you will use for migrations), for example:

```bash
printf '%s' "postgresql://USER:PASS@HOST:5432/DB" | gcloud secrets versions add DATABASE_URL \
  --project=YOUR_PROJECT_ID --data-file=-
```

The GitHub Actions **`DATABASE_URL`** encrypted secret should reference the **same** database URL for `prisma migrate deploy` (migrations do not read GCP Secret Manager in the workflow).

## GitHub Actions / OIDC

The deploy workflow expects:

| Name | Type | Purpose |
|------|------|---------|
| `GCP_WORKLOAD_IDENTITY_PROVIDER` | secret | Full WIF provider resource name. |
| `GCP_SERVICE_ACCOUNT_EMAIL` | secret | Deployer service account email (`google-github-actions/auth` `service_account` input). |
| `GCP_PROJECT_ID` | secret | Target GCP project id. |
| `DATABASE_URL` | secret | Postgres URL for **`prisma migrate deploy`** in CI only. |
| `CORS_ORIGINS` | variable (optional) | Repository variable; production value for **`CORS_ORIGINS`** on Cloud Run. **Avoid commas inside a single origin** (the deploy step uses comma-separated `gcloud --set-env-vars`); for multiple origins, prefer a follow-up that uses an alternate delimiter or Secret Manager. |

Create a **Workload Identity Pool** + **provider** + **IAM binding** so the GitHub OIDC subject can impersonate the deployer SA. The deployer SA typically needs **`roles/run.admin`**, **`roles/artifactregistry.writer`** on the Docker repository (or project-level equivalent), and **`roles/iam.serviceAccountUser`** on the **runtime** service account Terraform outputs (`runtime_service_account_email`) so Cloud Run can be updated to use that identity.

See also: [OpenID Connect in GitHub Actions](https://docs.github.com/en/actions/deployment/security-hardening-your-deployments/about-security-hardening-with-openid-connect).

## What is out of scope (MVP baseline)

- **Remote Terraform state**, multi-env workspaces, VPC-SC, and full **VPC connector** patterns.
- **Cloud SQL** instance provisioning and **volume mounts** for the Cloud SQL Auth proxy on Cloud Run (documented follow-up: grant **`roles/cloudsql.client`** on the runtime SA and attach instances in Cloud Run when you move off a plain `DATABASE_URL`).
- **Web static hosting** (Cloud Storage + LB / Firebase): chosen path is documented in the root **`README.md`**; this folder only provisions the **API** runtime baseline.
- **Private** API (removing `allUsers` invoker): swap to authenticated invokers when you add auth.

## Outputs

After `apply`, use **`artifact_registry_docker_url`** for `docker tag` / `docker push`, and **`cloud_run_service_uri`** for **`VITE_API_URL`** in the web build.

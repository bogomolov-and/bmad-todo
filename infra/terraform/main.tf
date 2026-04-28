provider "google" {
  project = var.project_id
  region  = var.region
}

resource "google_artifact_registry_repository" "api" {
  location      = var.region
  repository_id = var.artifact_registry_repository_id
  description   = "Docker images for nf-todo API (Story 4.5 baseline)."
  format        = "DOCKER"
}

resource "google_service_account" "api_cloudrun" {
  account_id   = "nf-todo-api-cloudrun"
  display_name = "nf-todo API Cloud Run runtime"
}

resource "google_secret_manager_secret" "database_url" {
  secret_id = "DATABASE_URL"

  replication {
    auto {}
  }
}

resource "google_secret_manager_secret_iam_member" "database_url_accessor" {
  project   = var.project_id
  secret_id = google_secret_manager_secret.database_url.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.api_cloudrun.email}"
}

resource "google_project_iam_member" "api_cloudrun_logging" {
  project = var.project_id
  role    = "roles/logging.logWriter"
  member  = "serviceAccount:${google_service_account.api_cloudrun.email}"
}

resource "google_cloud_run_v2_service" "api" {
  name     = var.cloud_run_service_name
  location = var.region
  ingress  = "INGRESS_TRAFFIC_ALL"

  template {
    service_account                  = google_service_account.api_cloudrun.email
    max_instance_request_concurrency = 80

    containers {
      image = var.api_image
      ports {
        container_port = 8080
      }

      env {
        name  = "HOST"
        value = "0.0.0.0"
      }
      env {
        name  = "PORT"
        value = "8080"
      }

      dynamic "env" {
        for_each = var.cors_origins != "" ? [1] : []
        content {
          name  = "CORS_ORIGINS"
          value = var.cors_origins
        }
      }
    }
  }

  traffic {
    type    = "TRAFFIC_TARGET_ALLOCATION_TYPE_LATEST"
    percent = 100
  }

  depends_on = [
    google_project_iam_member.api_cloudrun_logging,
  ]

  # CI (`gcloud run deploy`) updates image, secrets, and env on the revision. Without
  # this, a later `terraform apply` would reconcile back to HCL and strip DATABASE_URL
  # (not declared here) and reset the image to `var.api_image`.
  lifecycle {
    ignore_changes = [template]
  }
}

resource "google_cloud_run_v2_service_iam_member" "api_invoker_public" {
  project  = var.project_id
  location = google_cloud_run_v2_service.api.location
  name     = google_cloud_run_v2_service.api.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}

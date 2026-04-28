output "artifact_registry_repository" {
  description = "Full repository name for docker push (use with gcloud / GitHub Actions)."
  value       = google_artifact_registry_repository.api.name
}

output "artifact_registry_docker_url" {
  description = "Docker registry host/path prefix for this repository (region-docker.pkg.dev/PROJECT/REPO)."
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.api.repository_id}"
}

output "cloud_run_service_uri" {
  description = "Deployed service URI (HTTPS) after a healthy revision exists."
  value       = google_cloud_run_v2_service.api.uri
}

output "cloud_run_service_name" {
  value = google_cloud_run_v2_service.api.name
}

output "runtime_service_account_email" {
  description = "Runtime service account; grant Cloud SQL client (already if instances set) and any Secret Manager access here."
  value       = google_service_account.api_cloudrun.email
}

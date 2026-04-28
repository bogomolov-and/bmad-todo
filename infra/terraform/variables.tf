variable "project_id" {
  type        = string
  description = "GCP project ID (no secrets)."
}

variable "region" {
  type        = string
  description = "GCP region for Artifact Registry and Cloud Run (e.g. europe-west1)."
  default     = "europe-west1"
}

variable "artifact_registry_repository_id" {
  type        = string
  description = "Artifact Registry repository id for API container images."
  default     = "nf-todo-api"
}

variable "cloud_run_service_name" {
  type        = string
  description = "Cloud Run (v2) service name for the API."
  default     = "nf-todo-api"
}

variable "api_image" {
  type        = string
  description = "Container image URI for the API revision (use your first pushed image or a known placeholder for first apply; CI updates revisions)."
  default     = "gcr.io/cloudrun/hello"
}

variable "cors_origins" {
  type        = string
  description = "Comma-separated browser origins for the API (non-secret; matches CORS_ORIGINS)."
  default     = ""
}

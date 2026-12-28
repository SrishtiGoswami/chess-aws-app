variable "region" {
  description = "AWS region"
  type        = string
  default     = "ap-south-1"
}

variable "name_prefix" {
  description = "Prefix for resource names. Must match the main stack."
  type        = string
  default     = "chess-app"
}

variable "github_subject_prefix" {
  description = "OIDC subject prefix: repo:OWNER@OWNER_ID/REPO@REPO_ID"
  type        = string

  validation {
    condition     = can(regex("^repo:[^/]+@[0-9]+/[^/]+@[0-9]+$", var.github_subject_prefix))
    error_message = "Expected repo:OWNER@OWNER_ID/REPO@REPO_ID."
  }
}

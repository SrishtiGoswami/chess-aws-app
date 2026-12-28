variable "region" {
  description = "AWS region"
  type        = string
  default     = "ap-south-1"
}

variable "name_prefix" {
  description = "Prefix for resource names. Must match bootstrap."
  type        = string
  default     = "chess-app"
}

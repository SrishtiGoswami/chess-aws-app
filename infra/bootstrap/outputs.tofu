output "plan_role_arn" {
  description = "Role assumed by pull request runs"
  value       = aws_iam_role.github["plan"].arn
}

output "apply_role_arn" {
  description = "Role assumed by runs on main"
  value       = aws_iam_role.github["apply"].arn
}

output "function_name" {
  description = "Lambda function serving the app"
  value       = aws_lambda_function.app.function_name
}

output "site_url" {
  description = "Public URL of the app"
  value       = aws_lambda_function_url.app.function_url
}

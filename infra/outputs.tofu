output "site_bucket_name" {
  description = "Bucket holding the built app"
  value       = aws_s3_bucket.site.id
}

output "distribution_id" {
  description = "CloudFront distribution ID"
  value       = aws_cloudfront_distribution.site.id
}

output "site_url" {
  description = "Public URL of the app"
  value       = "https://${aws_cloudfront_distribution.site.domain_name}"
}

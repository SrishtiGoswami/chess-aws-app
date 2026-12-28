data "aws_caller_identity" "current" {}

data "aws_iam_openid_connect_provider" "github" {
  url = "https://token.actions.githubusercontent.com"
}

locals {
  account_id       = data.aws_caller_identity.current.account_id
  state_bucket_arn = "arn:aws:s3:::tofu-state-${local.account_id}-${var.region}"
  state_key        = "assignment/terraform.tfstate"
  site_bucket_arn  = "arn:aws:s3:::${var.name_prefix}-site-${local.account_id}-${var.region}"
  cf_arn           = "arn:aws:cloudfront::${local.account_id}"

  roles = {
    plan  = "${var.github_subject_prefix}:pull_request"
    apply = "${var.github_subject_prefix}:ref:refs/heads/main"
  }
}

data "aws_iam_policy_document" "trust" {
  for_each = local.roles

  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [data.aws_iam_openid_connect_provider.github.arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = [each.value]
    }
  }
}

data "aws_iam_policy_document" "read" {
  statement {
    sid       = "StateList"
    actions   = ["s3:ListBucket"]
    resources = [local.state_bucket_arn]

    condition {
      test     = "StringLike"
      variable = "s3:prefix"
      values   = ["assignment/*", "env:/*"]
    }
  }

  statement {
    sid       = "StateRead"
    actions   = ["s3:GetObject"]
    resources = ["${local.state_bucket_arn}/${local.state_key}"]
  }

  statement {
    sid       = "StateLock"
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = ["${local.state_bucket_arn}/${local.state_key}.tflock"]
  }

  statement {
    sid = "SiteBucketRead"
    actions = [
      "s3:ListBucket",
      "s3:ListTagsForResource",
      "s3:GetBucket*",
      "s3:GetAccelerateConfiguration",
      "s3:GetEncryptionConfiguration",
      "s3:GetLifecycleConfiguration",
      "s3:GetReplicationConfiguration",
    ]
    resources = [local.site_bucket_arn]
  }

  statement {
    sid = "CloudFrontRead"
    actions = [
      "cloudfront:GetDistribution",
      "cloudfront:GetDistributionConfig",
      "cloudfront:GetOriginAccessControl",
      "cloudfront:ListTagsForResource",
    ]
    resources = [
      "${local.cf_arn}:distribution/*",
      "${local.cf_arn}:origin-access-control/*",
    ]
  }

  statement {
    sid = "CloudFrontManagedPolicies"
    actions = [
      "cloudfront:ListCachePolicies",
      "cloudfront:GetCachePolicy",
      "cloudfront:ListResponseHeadersPolicies",
      "cloudfront:GetResponseHeadersPolicy",
    ]
    resources = ["*"]
  }
}

data "aws_iam_policy_document" "apply" {
  source_policy_documents = [data.aws_iam_policy_document.read.json]

  statement {
    sid       = "StateWrite"
    actions   = ["s3:PutObject"]
    resources = ["${local.state_bucket_arn}/${local.state_key}"]
  }

  statement {
    sid = "SiteBucketWrite"
    actions = [
      "s3:CreateBucket",
      "s3:DeleteBucket",
      "s3:PutBucketPolicy",
      "s3:DeleteBucketPolicy",
      "s3:PutBucketPublicAccessBlock",
      "s3:PutBucketOwnershipControls",
      "s3:PutBucketVersioning",
      "s3:PutBucketTagging",
      "s3:PutEncryptionConfiguration",
      "s3:PutLifecycleConfiguration",
      "s3:TagResource",
      "s3:UntagResource",
      "s3:ListBucketVersions",
    ]
    resources = [local.site_bucket_arn]
  }

  statement {
    sid = "SiteObjects"
    actions = [
      "s3:GetObject",
      "s3:PutObject",
      "s3:DeleteObject",
      "s3:DeleteObjectVersion",
    ]
    resources = ["${local.site_bucket_arn}/*"]
  }

  statement {
    sid = "CloudFrontCreate"
    actions = [
      "cloudfront:CreateDistribution",
      "cloudfront:TagResource",
      "cloudfront:UntagResource",
      "cloudfront:GetInvalidation",
    ]
    resources = ["${local.cf_arn}:distribution/*"]
  }

  statement {
    sid = "CloudFrontChangeOwnDistribution"
    actions = [
      "cloudfront:UpdateDistribution",
      "cloudfront:DeleteDistribution",
      "cloudfront:CreateInvalidation",
    ]
    resources = ["${local.cf_arn}:distribution/*"]

    condition {
      test     = "StringEquals"
      variable = "aws:ResourceTag/Project"
      values   = [var.name_prefix]
    }
  }

  statement {
    sid = "CloudFrontOriginAccess"
    actions = [
      "cloudfront:CreateOriginAccessControl",
      "cloudfront:UpdateOriginAccessControl",
      "cloudfront:DeleteOriginAccessControl",
    ]
    resources = ["${local.cf_arn}:origin-access-control/*"]
  }
}

resource "aws_iam_role" "github" {
  for_each = local.roles

  name               = "${var.name_prefix}-${each.key}"
  assume_role_policy = data.aws_iam_policy_document.trust[each.key].json
}

resource "aws_iam_role_policy" "github" {
  for_each = local.roles

  name = "${var.name_prefix}-${each.key}"
  role = aws_iam_role.github[each.key].id
  policy = (each.key == "apply"
    ? data.aws_iam_policy_document.apply.json
  : data.aws_iam_policy_document.read.json)
}

# Chess on AWS

Two-player chess (React, TypeScript, chess.js) served by an AWS Lambda function URL,
provisioned with OpenTofu and deployed by GitHub Actions.

## Features
Legal move validation, turns, castling, en passant, promotion, check,
checkmate, stalemate, insufficient material, threefold repetition and
fifty-move draws (applied automatically), resignation, agreed draws, undo,
move history, board flip and saved games. Players share one screen.

## Architecture
```mermaid
flowchart LR
  Dev[Developer] --> GH[GitHub Actions]
  GH -- OIDC role --> AWS[OpenTofu]
  AWS --> L[Lambda: built React files]
  User -- HTTPS --> URL[Function URL] --> L
  L --> CW[CloudWatch Logs]
```

## Dependencies
Node 22+, OpenTofu 1.13, AWS provider 6.x, AWS CLI, GitHub CLI.
AWS prerequisites: an S3 state bucket `tofu-state-<account-id>-ap-south-1`
and the GitHub Actions OIDC provider.

## Local setup
```bash
cd app
npm ci
npm run dev
npm test
```

## Deployment
One-time bootstrap with admin credentials, from the repository root:
```bash
export STATE_BUCKET="tofu-state-$(aws sts get-caller-identity --query Account --output text)-ap-south-1"
export TF_VAR_github_subject_prefix="$(gh api 'repos/{owner}/{repo}' --jq '"repo:\(.owner.login)@\(.owner.id)/\(.name)@\(.id)"')"
tofu -chdir=infra/bootstrap init -backend-config="bucket=$STATE_BUCKET"
tofu -chdir=infra/bootstrap apply
gh variable set STATE_BUCKET --body "$STATE_BUCKET"
gh variable set AWS_PLAN_ROLE_ARN --body "$(tofu -chdir=infra/bootstrap output -raw plan_role_arn)"
gh variable set AWS_APPLY_ROLE_ARN --body "$(tofu -chdir=infra/bootstrap output -raw apply_role_arn)"
```
After that, pull requests run tests and a plan. Merging to `main` applies the
infrastructure, deploys the app and smoke-tests the URL (shown in the run summary).

## Teardown
Run the **Destroy** workflow and type `destroy`. Bootstrap roles are removed
separately with `tofu -chdir=infra/bootstrap destroy`.

## Security and limitations
HTTPS only, security headers, least-privilege execution role, short-lived OIDC credentials, separate
plan and apply roles. CloudFront was planned but AWS blocks it on this account until it is verified.
Not included: CDN, custom domain, WAF, online
multiplayer and branch protection.

## Live application
https://jtnhodihwoglvkhswdutpwrq7a0sqama.lambda-url.ap-south-1.on.aws/

## Repository layout
- `app/`: React chess game and tests
- `infra/`: OpenTofu (app stack and `bootstrap/`)
- `scripts/`: Lambda packaging
- `.github/workflows/`: CI/CD and destroy

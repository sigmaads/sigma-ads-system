# SIGMA ADS System

Business management platform for Sigma Ads.

## Applications

- apps/web: Admin and Worker web application
- apps/mobile: Admin and Worker Android application

## Shared packages

- packages/shared: Shared business logic
- packages/types: Shared TypeScript types
- packages/validation: Shared validation schemas

## Backend

- Supabase
- PostgreSQL
- Supabase Storage
- Supabase Edge Functions

## Development

Requirements:
- Node.js 24
- pnpm 10

Install dependencies:

    pnpm install

Validate applications:

    pnpm check

## CI/CD

GitHub Actions runs web lint, the web production build, and the mobile
TypeScript check on branch pushes and pull requests to `main`.

- Successful pushes to `main` deploy to production at `sigmaads.pages.dev`.
- Successful pushes to any non-main branch deploy to the shared staging site
  at `sigmaads-test.pages.dev`. The most recently completed staging deployment
  replaces the previous one; pull request events do not deploy.

To enable deployment:

1. Create Cloudflare Pages projects named `sigmaads` and `sigmaads-test`, each
   with `main` as its production branch.
2. Create a Cloudflare API token with Account / Cloudflare Pages / Edit
   permission.
3. Add these repository secrets under GitHub Settings → Secrets and variables
   → Actions:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`

Until both secrets are configured, CI still passes and the deploy job reports
that deployment was skipped. Never commit or share the API token.

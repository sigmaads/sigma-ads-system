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

### Local Supabase development

Docker Desktop and the Supabase CLI are required. From the repository root:

    supabase start
    supabase db reset --no-seed
    supabase test db

These commands use the local database. The repository is linked to the
staging project, but migrations are not sent to it until explicitly pushed.
Review migrations before running `supabase db push --linked`.

New Supabase Auth signups receive the `worker` role regardless of signup
metadata. Clients cannot change their own role. Promote the initial Admin
through a trusted database session, never through the client app. Workers
can read only projects to which an Admin assigns them. Projects use a
many-to-many membership table, so one project can have multiple Workers.

The web app uses one sign-in form and routes users to the Admin or Worker
workspace using their database profile role. Public signup creates Workers
only. To run the web app against local Supabase, copy
`apps/web/.env.example` to `apps/web/.env.local` and set
`VITE_SUPABASE_URL` plus the local public anon key from `supabase status -o env`.
Never put a service-role key in the web app.

To promote a local account to Admin, first sign up, then run this in the local
Supabase Studio SQL Editor with that account's email:

    update public.profiles p
    set role = 'admin'
    from auth.users u
    where p.id = u.id and u.email = 'you@example.com'
    returning p.id, p.display_name, p.role;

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

Non-main branch builds use the GitHub Actions `staging` environment. It
contains the `VITE_SUPABASE_URL` variable and `VITE_SUPABASE_ANON_KEY` secret
for the staging Supabase project, and the staging Auth URL configuration
allows `https://sigmaads-test.pages.dev`. Main builds do not receive staging
credentials; configure a separate production Supabase environment before
deploying the production app with Supabase integration. CI deploys the web
build only and does not apply database migrations.

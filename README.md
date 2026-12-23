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

These commands use the local database. Non-main branch pushes apply pending
migrations to the staging project automatically before the staging site deploys.
Do not run `supabase db push` locally against the shared staging project.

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

Until both secrets are configured, Cloudflare deployment is skipped. Never
commit or share the API token.

Non-main branch builds use the GitHub Actions `staging` environment. It
contains `VITE_SUPABASE_URL` and `SUPABASE_PROJECT_REF` variables, plus
`VITE_SUPABASE_ANON_KEY`, `SUPABASE_ACCESS_TOKEN`, and `SUPABASE_DB_PASSWORD`
secrets for the staging Supabase project. Non-main pushes apply pending
migrations before deploying to `https://sigmaads-test.pages.dev`; pull requests
and main pushes do not run staging migrations. Migration jobs are serialized,
and a failed migration blocks the staging deploy. Use a Supabase access token
scoped to the staging project. Never commit or share the access token or
database password.

The staging Auth URL configuration allows `https://sigmaads-test.pages.dev`.
Main builds do not receive staging credentials; configure a separate
production Supabase environment and migration job before deploying the
production app with Supabase integration.

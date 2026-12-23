# Sigma Ads --- Project Planning & Technical Setup

**Document purpose:** Consolidated record of the Sigma Ads
business-system requirements, infrastructure decisions, architecture,
CI/CD strategy, and initial Mac development setup discussed in this
conversation.

**Project:** Sigma Ads --- Outdoor Advertising Business Management
System\
**Document status:** Planning baseline; implementation has not yet been
completed.

------------------------------------------------------------------------

## 1. Business context and current workflow

Sigma Ads is an outdoor advertising business. The current workflow is:

1.  A client/company requests advertising work.
2.  The client supplies a list of shops where boards or signage must be
    installed.
3.  The owner and workers visit shops for survey/reccy.
4.  They take measurements and photos and mark proposed board placement
    on photos.
5.  The owner prepares an Excel quotation and a PowerPoint presentation.
6.  The client requests revisions; the owner updates the
    quotation/presentation.
7.  The client approves the proposal and issues a purchase order (PO).
8.  Boards are physically manufactured.
9.  Workers travel by van to shops and install the boards.
10. Workers upload installation proof photos.
11. The owner prepares final GST billing documents and a PowerPoint
    report with proof photos.
12. The client verifies the work and makes payment.

### Current pain points

-   The owner must constantly monitor workers; work can remain pending
    when he is not present.
-   The business needs practical route planning so workers can visit
    shops in a sensible sequence.
-   Admin needs worker location, arrival/departure times, task status
    and proof photos.
-   The system should record field expenses such as diesel, food and
    parking.
-   Salary is currently tracked in a notebook.
-   Existing tools include Excel, PowerPoint, WhatsApp and Google Maps.

------------------------------------------------------------------------

## 2. Confirmed business and user requirements

### Users, roles and platforms

-   Initially support approximately 5--10 workers.
-   There are only two roles: **Admin** and **Worker**.
-   There is no supervisor role.
-   Both Admin and Worker must have:
    -   A website interface.
    -   An Android mobile app interface.
-   Admin manages the system.
-   Workers see only their own permitted work and personal employment
    information.
-   There is no client portal; Admin handles client communication and
    approvals.
-   Installation teams must be flexible and created per
    project/shift/day. They are not permanently fixed teams.
-   Workers may be assigned individually or as part of a temporary team.
-   Salary types include both monthly and daily wage arrangements.
-   GPS tracking should run throughout an active shift, not outside
    working hours.

### Existing business tools

-   Excel
-   PowerPoint
-   WhatsApp
-   Google Maps

### Technology cost requirement

The user explicitly requires all technologies to be free. The plan
therefore prioritizes free tiers and free/open-source software, avoids
paid APIs where possible, and avoids mandatory subscriptions for core
operations.

**Important qualification:** Free software and free tiers do not
guarantee that a production business can operate forever at zero cost.
Storage, bandwidth, reliable hosting, backups, a domain, app-store
distribution, SMS/WhatsApp services and server compute may eventually
cost money. The initial target is ₹0 while within provider free-tier
limits and terms.

------------------------------------------------------------------------

## 3. Product vision

Build **SIGMA ADS -- Outdoor Advertising Business Management System**,
not merely a GPS tracking app.

The system has four user-facing interfaces backed by one shared backend:

1.  Admin website
2.  Admin Android app
3.  Worker website
4.  Worker Android app

Recommended implementation approach:

-   One shared web application with role-based interfaces.
-   One shared React Native Android application with role-based
    interfaces.
-   One backend and relational database.
-   Shared business logic and validation where practical.

Admin has full business access. Workers see only their own profile,
salary, attendance, expenses, assigned projects/shops, routes, location
status, installation evidence and work history.

------------------------------------------------------------------------

## 4. Complete project lifecycle

The system should support the entire lifecycle:

**Client order → Project creation → Shop list → Survey/reccy → Photo
marking and measurements → Quotation Excel/PPT → Revisions and approvals
→ PO upload → Production → Boards ready → Flexible team and vehicle
assignment → Route planning → Active shift and GPS → Shop
arrival/check-in → Installation → Proof upload → Admin verification →
Completion report/PPT → Final GST invoice → Client payment tracking →
Project closure.**

### Important workflow rules

-   Each shop and board must be a structured record.
-   Shop information should be entered once and reused throughout the
    workflow.
-   One shop may have multiple boards.
-   Original and revised measurements must be retained.
-   Quotation and presentation versions must be preserved.
-   Approved specifications should be the source for production.
-   Changes to approved specifications require confirmation.
-   Final billing should reflect actual approved completed quantities
    and agreed commercial terms, not automatically assume the quotation
    quantity is the final quantity.

------------------------------------------------------------------------

## 5. Admin modules

### 5.1 Dashboard

Show:

-   Active and pending projects.
-   Approval status.
-   Production status.
-   Installation progress.
-   Completed and pending shops.
-   Workers on duty.
-   Stale GPS indicators.
-   Expenses.
-   Salary payable.
-   Client outstanding payments.
-   Deadlines and quick actions.

### 5.2 Client management

Maintain company/client details, contacts and relevant commercial
information.

### 5.3 Project management

Use unique project IDs, for example `SIG-2026-001`.

Track client, project dates, shops, assigned employees, status,
documents and finances.

Suggested statuses:

-   New
-   Survey
-   Quotation
-   Approval
-   PO received
-   Production
-   Ready for installation
-   Installation in progress
-   Installation completed
-   Final billing
-   Payment pending
-   Closed
-   On Hold
-   Cancelled
-   Partially Completed

### 5.4 Shop and board management

Each shop should have:

-   Unique record and project association.
-   Name, address, contact details and GPS coordinates.
-   Shop photos.
-   Board sizes, type and quantity.
-   Survey, production and installation statuses.
-   Installation proof.

A shop may have multiple separate board records.

### 5.5 Survey/reccy

Admin assigns survey tasks to workers. Workers capture:

-   Shop photos.
-   GPS location.
-   Measurements.
-   Proposed board placement.
-   Board type and specifications.
-   Instructions and notes.

Photo annotation should support rectangles, arrows, text, labels and
undo. Preserve both original and marked photos. Admin can review and
approve survey data.

### 5.6 Quotation and presentation generation

Generate editable/downloadable Excel and PowerPoint outputs.

Excel quotation fields may include:

-   Shop-wise dimensions.
-   Area.
-   Quantity.
-   Unit rate.
-   Materials.
-   Installation.
-   Transport.
-   Other charges.
-   GST.
-   Totals.

Pricing formulas and rates should be configurable.

PowerPoint slides should include original and marked photos,
measurements, board type and notes.

Preserve versions such as V1, V2 and V3. Never overwrite a previously
approved version.

### 5.7 Purchase orders

Upload PO PDF/image and record PO number, date, approved amount,
validity and remarks.

Production should not be confirmed before required commercial approval.

### 5.8 Production management

Track each board using statuses:

`Not Started → In Production → Quality Check → Ready → Dispatched`

Record board ID, size, counts, ready quantity, production date and
dispatch information.

Only approved specifications should enter production. Changes require
confirmation.

### 5.9 Employee management

Maintain employee IDs, contact/profile information, joining date, salary
type and amount, emergency contact, payment details and
active/deactivated status.

### 5.10 Attendance

Support:

-   Present
-   Absent
-   Half-day
-   Leave
-   Holiday
-   Weekly off

Record check-in/out timestamps and GPS, work duration, correction
requests and approval.

Attendance is distinct from GPS shift tracking, but both should be
linked.

### 5.11 Salary

Support monthly and daily wage calculations, salary structures, payable
days, half-days, advances, approved deductions, bonuses, payment history
and outstanding balances.

Salary balance should be calculated from immutable transactions, not
manually overwritten. Expenses and reimbursements must remain separate
from salary.

### 5.12 Flexible team management

Create temporary teams per shift/project. Assign workers and vehicles.
Support multiple teams working concurrently and workers assigned
independently.

### 5.13 Route management

Admin should be able to select project, eligible shops with boards
ready, workers, vehicles, start/end points and route parameters.

Route optimization should eventually account for:

-   Road distance.
-   Traffic where available.
-   Shop opening hours.
-   Service duration.
-   Vehicle capacity and board dimensions.
-   Worker count.
-   Start/end points.

Admin reviews, adjusts and approves routes before publishing them to
workers.

Avoid relying on a simplistic nearest-neighbour algorithm as the final
routing solution.

### 5.14 Live GPS tracking

-   Start tracking when a worker starts an active shift.
-   Stop tracking when the shift ends.
-   Show active workers on an Admin map.
-   Show current/last location, last updated time and GPS accuracy.
-   Show shift times, assigned route, current shop, movement history and
    completed/pending jobs.
-   Never represent stale location as live.
-   Alert Admin if location permission is disabled or location becomes
    stale.
-   Use battery-conscious update intervals.
-   Restrict access to location history.
-   Android background location requires appropriate permissions,
    foreground service/notification and handling for battery
    restrictions, network loss and app restarts.
-   Tracking must not continue off shift. Workers should see a clear
    tracking indicator.

### 5.15 Installation verification

Worker workflow:

1.  Open assigned job.
2.  Navigate to shop.
3.  Check in.
4.  Record GPS and time.
5.  Install board.
6.  Take proof photo through the app.
7.  Upload and submit completion.

Admin can verify, reject or request a retake.

Flag suspicious conditions such as check-ins far from the shop,
unusually short visits or missing proof. Treat these as review signals,
not definitive proof.

Problem reporting should include shop closed, owner unavailable, board
damaged, wrong measurement, material missing and incorrect location.

### 5.16 Expenses

Categories include diesel, food, parking, repairs, loading/unloading,
materials and miscellaneous.

Record worker, shift, project where applicable, amount, date, category,
receipt and remarks.

Workflow:

`Submitted → Under Review → Approved/Rejected → Reimbursed`

Provide project-wise and employee-wise reports.

### 5.17 GST billing and payments

Invoice data may include customer/GSTIN, invoice number/date, place of
supply, HSN/SAC where applicable, taxable value, CGST/SGST/IGST, total,
amount received, outstanding, due date and adjustments/credit notes.

Generate PDF and Excel outputs.

Track partial payments and outstanding client balances.

### 5.18 Reports

-   Attendance.
-   Salary.
-   Daily work.
-   Project installation.
-   Pending shops.
-   Route performance.
-   Expenses.
-   Monthly revenue.
-   Client outstanding.
-   Project profitability.
-   GST sales.

### 5.19 Notifications, audit logs and settings

Provide in-app/push notifications and audit logs for important actions
and financial changes.

------------------------------------------------------------------------

## 6. Worker interfaces

Both Worker website and Android app should support corresponding worker
functions.

Suggested menu:

-   Home / today's summary
-   My Tasks
-   My Route
-   Attendance / Start and end shift
-   Location sharing status
-   Complete Installation / photo proof
-   Report Problem
-   My Salary / advances / payments / balance
-   My Expenses / submit
-   My History
-   Notifications
-   My Profile

Mobile should prioritize large buttons, minimal typing and simple
language.

Workers must not access:

-   Other employees' salaries.
-   Company-wide financials.
-   Other employees' personal records.
-   All-company expenses.
-   Admin reports.

------------------------------------------------------------------------

## 7. Initial database design

Proposed relational tables:

-   `users`
-   `employees`
-   `clients`
-   `projects`
-   `shops`
-   `shop_boards`
-   `surveys`
-   `survey_photos`
-   `quotations`
-   `quotation_items`
-   `approvals`
-   `purchase_orders`
-   `production_jobs`
-   `vehicles`
-   `work_shifts`
-   `teams`
-   `team_members`
-   `assignments`
-   `routes`
-   `route_stops`
-   `location_logs`
-   `attendance`
-   `installations`
-   `installation_photos`
-   `salary_structures`
-   `salary_transactions`
-   `expenses`
-   `expense_receipts`
-   `invoices`
-   `invoice_items`
-   `client_payments`
-   `notifications`
-   `audit_logs`

Core relationships:

-   Client → Projects → Shops → Boards.
-   Shop → Survey.
-   Project → Quotations, PO and Invoice.
-   Board → Production.
-   Employee → Shift, Location, Salary and Expenses.
-   Team → Team Members and Assignments.
-   Assignment → Route Stops → Installations → Photos.
-   Invoice → Payments.

Use PostgreSQL, relational constraints, audit logs, immutable financial
transaction records, Row Level Security (RLS) and controlled file
storage.

------------------------------------------------------------------------

## 8. Zero-cost technology and infrastructure decisions

### User's explicit infrastructure decisions

-   Hosting: **Free cloud services initially.**
-   Domain: **Use free hosting subdomain initially.**
-   Technology: **All technologies should be free.**

### Recommended stack

  Area                  Technology
  --------------------- -------------------------------------
  Website               React + Vite + TypeScript
  Android               React Native + Expo + TypeScript
  Backend/database      Supabase + PostgreSQL
  File storage          Supabase Storage initially
  Website hosting       Cloudflare Pages free tier
  Authentication        Supabase Auth
  Maps                  OpenStreetMap + Leaflet or MapLibre
  Routing               OSRM + VROOM later
  Push notifications    Firebase Cloud Messaging
  Excel                 ExcelJS
  PowerPoint            PptxGenJS
  PDF                   PDFKit
  Editor                VS Code
  Version control       Git + GitHub
  Package manager       pnpm
  Runtime               Node.js LTS
  Database migrations   Supabase CLI

### Hosting architecture

-   Website deployed to Cloudflare Pages.
-   Free subdomain initially, e.g. `sigma-ads.pages.dev`.
-   Supabase cloud for authentication, PostgreSQL and initial storage.
-   React Native Android app built with Expo tooling or local Android
    build tools.
-   GitHub for source control and CI/CD.
-   OpenStreetMap data for maps.
-   Google Maps can be opened through navigation links on workers'
    phones without relying on paid Google Maps APIs.

### Important free-tier qualifications

-   Free-tier allowances and terms can change; verify before deployment.
-   Supabase Free has finite database, storage and transfer allowances
    and may pause inactive projects.
-   Photo storage and GPS history are likely to be major resource
    consumers.
-   Compress photos, upload only necessary files, use sensible GPS
    intervals, archive old records and monitor usage.
-   Free tiers are suitable for development and a controlled pilot, not
    an unconditional uptime or backup guarantee.
-   Keep independent encrypted backups and test restoration.
-   OpenStreetMap data is free, but public tile, geocoding and routing
    endpoints have usage policies and are not unlimited production APIs.
-   OSRM and VROOM are open source, but running them reliably requires
    compute/server resources.
-   Firebase Cloud Messaging is available without a direct messaging
    charge, but other Firebase services may have separate pricing.
-   Expo Free has limited cloud build allowances; local Android builds
    can reduce dependence on them.
-   Direct APK distribution can be used for an initial pilot instead of
    requiring Google Play publication.
-   A custom domain, production hosting, large storage, backups,
    SMS/WhatsApp APIs and server compute may eventually cost money.
-   No mandatory paid third-party service is planned for core initial
    operations.

### Infrastructure recommendation

Use Cloudflare Pages for the web app and Supabase for the backend. Do
not use a hosting plan whose terms prohibit commercial business use.
Check current terms and limits before relying on a free tier for
production.

------------------------------------------------------------------------

## 9. GitHub and CI/CD strategy

The user confirmed:

-   Development computer: **Mac**
-   Git experience: **Advanced**
-   Developer: **User will develop it themselves with ChatGPT's help**

### Repository approach

Use one private monorepo:

`sigma-ads-system`

Proposed structure:

``` text
sigma-ads-system/
│
├── apps/
│   ├── web/                  # Admin + Worker website
│   └── mobile/               # Admin + Worker Android app
│
├── packages/
│   ├── shared/               # Shared business logic
│   ├── validation/           # Shared form validation
│   └── types/                # Shared TypeScript types
│
├── supabase/
│   ├── migrations/           # Database changes
│   ├── functions/            # Secure backend functions
│   └── config.toml
│
├── docs/
│   ├── requirements/
│   ├── architecture/
│   ├── database/
│   └── deployment/
│
├── .github/
│   └── workflows/            # CI/CD pipelines
│
├── package.json
├── pnpm-workspace.yaml
├── README.md
└── .gitignore
```

Use TypeScript throughout and pnpm workspaces. Avoid microservices and
Kubernetes at this stage.

### Branching model

Keep it simple:

-   `main`: production-ready code.
-   `feature/...`: new features.
-   `fix/...`: bug fixes.

Workflow:

1.  Create a feature branch.
2.  Implement and commit changes.
3.  Push branch to GitHub.
4.  Open a Pull Request.
5.  GitHub Actions runs checks.
6.  Review PR and preview deployment.
7.  Merge when required checks pass.
8.  Deploy approved changes.

A permanent `develop` branch is not necessary initially.

### CI/CD workflows

Separate the workflows:

1.  `ci.yml`: PR and push validation.
2.  `deploy-web.yml`: website deployment (Cloudflare Git integration may
    handle this automatically).
3.  `deploy-mobile.yml`: manual/version-tag Android release build.

CI should eventually run:

-   Formatting checks.
-   ESLint.
-   TypeScript type checks.
-   Unit tests.
-   Web production build.
-   Mobile project validation.
-   Database migration checks.
-   Security/dependency checks.

Do not build an Android APK on every push. Build it when an internal
test or release is needed.

### Production safeguards

-   Require PRs for `main`.
-   Require CI checks to pass.
-   Block force pushes and branch deletion.
-   Since there is one developer, required approval count can initially
    be zero.
-   Automate website deployment after merge.
-   Keep production database migrations behind manual approval
    initially.
-   Back up before risky database migrations.
-   Keep Android production releases manual and tested.

### Environments

  Environment   Purpose
  ------------- --------------------------------
  Local         Development on Mac
  Staging       Cloud testing with sample data
  Production    Real business data

Use separate credentials and configuration for each environment.
Supabase database branching is not assumed because it may require a paid
plan.

------------------------------------------------------------------------

## 10. Initial Mac development setup

### 10.1 Install tools

Open Terminal.

Check Xcode Command Line Tools:

``` bash
xcode-select -p
```

If missing:

``` bash
xcode-select --install
```

Install Homebrew if needed, following https://brew.sh/.

Install tools:

``` bash
brew install git gh nvm
```

Add NVM initialization to `~/.zshrc`:

``` bash
export NVM_DIR="$HOME/.nvm"
[ -s "$(brew --prefix nvm)/nvm.sh" ] && \. "$(brew --prefix nvm)/nvm.sh"
```

Reload:

``` bash
source ~/.zshrc
```

Install Node.js LTS:

``` bash
nvm install --lts
nvm use --lts
```

Enable pnpm using Corepack where supported by the installed Node
distribution:

``` bash
corepack enable
corepack prepare pnpm@latest --activate
```

Verify:

``` bash
git --version
gh --version
node --version
npm --version
pnpm --version
```

Install VS Code if needed: https://code.visualstudio.com/.

### 10.2 Authenticate GitHub CLI

``` bash
gh auth login
```

Choose GitHub.com, HTTPS and browser authentication.

Verify:

``` bash
gh auth status
```

### 10.3 Create the monorepo locally

``` bash
mkdir sigma-ads-system
cd sigma-ads-system

mkdir -p apps packages docs .github/workflows
mkdir -p packages/shared packages/types packages/validation
mkdir -p docs/requirements docs/architecture docs/database docs/deployment

git init
```

Create the web app:

``` bash
pnpm create vite apps/web --template react-ts
```

Create the Android app:

``` bash
pnpm dlx create-expo-app@latest apps/mobile --template blank-typescript
```

### 10.4 Configure pnpm workspace

Create `pnpm-workspace.yaml`:

``` yaml
packages:
  - "apps/*"
  - "packages/*"
```

Create root `package.json`:

``` json
{
  "name": "sigma-ads-system",
  "private": true,
  "version": "0.1.0",
  "scripts": {
    "check:web": "pnpm --filter web build",
    "check:mobile": "pnpm --filter mobile typecheck",
    "check": "pnpm check:web && pnpm check:mobile"
  }
}
```

In `apps/mobile/package.json`, add the following script to the existing
`scripts` section:

``` json
"typecheck": "tsc --noEmit"
```

Do not replace existing Expo scripts.

Set Node version:

``` bash
echo "24" > .nvmrc
nvm install
nvm use
```

Pin the exact installed pnpm version in root `package.json` using the
`packageManager` field. For example, replace the placeholder version
with the actual output of `pnpm --version`:

``` json
"packageManager": "pnpm@10.x.x"
```

Then:

``` bash
pnpm install
pnpm check
```

Both the web build and mobile type check should pass before proceeding.

### 10.5 Add Git ignore rules

Create `.gitignore`:

``` gitignore
# Dependencies
node_modules/
.pnpm-store/

# Build outputs
dist/
build/
.expo/
.expo-shared/

# Environment secrets
.env
.env.*
!.env.example

# Operating system
.DS_Store

# Editors
.vscode/
.idea/

# Logs
*.log

# Local databases and temporary files
*.db
*.sqlite
*.sqlite3
```

Create `.env.example` later with placeholder variable names only. Never
commit actual credentials.

### 10.6 Create README

Create `README.md`:

``` markdown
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
```

### 10.7 Initial CI workflow

Create `.github/workflows/ci.yml`:

``` yaml
name: Sigma Ads CI

on:
  push:
    branches:
      - main
  pull_request:
    branches:
      - main

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  validate:
    name: Validate applications
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: 10

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
          cache: pnpm

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Build web application
        run: pnpm check:web

      - name: Type-check mobile application
        run: pnpm check:mobile
```

Note: the `pnpm/action-setup` version must match the pinned package
manager major/minor version. For reproducibility, update the workflow's
pnpm version to match the exact version pinned in `package.json`.

### 10.8 Initial commit and GitHub push

Check workspace package names:

``` bash
pnpm --filter web exec pwd
pnpm --filter mobile exec pwd
```

Run checks:

``` bash
pnpm install
pnpm check
```

Commit:

``` bash
git branch -M main

git add .
git status

git commit -m "chore: initialize Sigma Ads monorepo"
```

Create the private GitHub repository:

``` bash
gh repo create sigma-ads-system \
  --private \
  --source=. \
  --remote=origin \
  --push
```

Open GitHub → repository → Actions. Verify that the `Sigma Ads CI`
workflow succeeds.

### 10.9 Protect `main`

In GitHub repository settings, create a ruleset targeting `main`:

-   Require pull requests.
-   Required approvals: 0 initially for a solo developer.
-   Require the CI status check.
-   Block force pushes.
-   Block branch deletion.

Use the actual check name shown in GitHub Actions, expected to be
`Validate applications`.

### 10.10 Feature branch example

``` bash
git checkout -b feature/project-management

# Make changes

git add .
git commit -m "feat: add project management foundation"
git push -u origin feature/project-management
```

Open PR:

``` bash
gh pr create \
  --base main \
  --head feature/project-management \
  --title "Add project management foundation" \
  --body "Initial implementation of project management."
```

Wait for CI, review and merge.

------------------------------------------------------------------------

## 11. Cloudflare Pages website deployment

After the first CI run is successful:

1.  Create/sign in to Cloudflare: https://dash.cloudflare.com/.
2.  Open Workers & Pages.
3.  Create an application and choose Pages / Connect to Git.
4.  Connect GitHub.
5.  Select `sigma-ads-system`.
6.  Configure the build.

Suggested settings:

  Field                    Value
  ------------------------ ---------------------------
  Project name             `sigma-ads`
  Production branch        `main`
  Framework preset         None / Vite
  Build command            `pnpm --filter web build`
  Build output directory   `apps/web/dist`
  Root directory           `/`
  Node version             `24`

Ensure Cloudflare uses the pnpm version pinned in the repository. The
initial deployment will show the default Vite starter page; the actual
Sigma Ads UI will be built later.

Expected production address:

`https://sigma-ads.pages.dev`

Cloudflare's Git integration can create PR preview deployments and
deploy `main` to production after merge. GitHub branch protection
ensures required CI checks pass before merge.

------------------------------------------------------------------------

## 12. Database and backend deployment plan

Do not connect production credentials or production business data during
the initial repository setup.

Next:

1.  Install and configure Supabase CLI.
2.  Set up local Supabase development.
3.  Create a cloud staging project.
4.  Design database schema and migrations.
5.  Configure Admin/Worker authentication.
6.  Implement and test RLS.
7.  Configure private storage buckets.
8.  Establish backup and restore procedures.
9.  Test migrations in staging.
10. Require controlled/manual approval for production migrations.

Example migration names:

``` text
supabase/migrations/
    001_initial_schema.sql
    002_clients_projects.sql
    003_shops_boards.sql
    004_employees_attendance.sql
    005_salary_expenses.sql
```

Keep production migration deployment separate from website deployment. A
faulty database migration can damage business records, so back up before
risky changes and test restoration.

------------------------------------------------------------------------

## 13. Development roadmap

1.  **Foundation:** UI/UX screens, clickable prototype, repository and
    CI.
2.  **Backend:** PostgreSQL schema, authentication, RLS, storage and
    migrations.
3.  **Admin operations:** clients, projects, shops, surveys,
    quotations/PPT, PO and production.
4.  **Worker operations:** attendance, salary, expenses, tasks, location
    and installation proof.
5.  **Field operations:** GPS, maps, routes, flexible teams and alerts.
6.  **Finance:** GST billing, payments and reports.
7.  **Pilot:** test with father and a few workers, including poor
    internet and offline uploads.
8.  **Production:** onboard the remaining workers after issues are
    resolved.

### Testing scenarios

-   Create project and shops.
-   Survey shops and revise measurements.
-   Generate quotation versions.
-   Record PO.
-   Mark boards ready.
-   Create multiple teams and routes.
-   Track GPS during active shift only.
-   Check in/out at shops.
-   Upload proof photos.
-   Queue offline uploads and sync later.
-   Submit expenses.
-   Calculate salary from transactions.
-   Generate invoice and record partial client payment.
-   Test role restrictions and backup restoration.

------------------------------------------------------------------------

## 14. Immediate next actions

The first setup should be completed in this order:

-   [ ] Install Xcode Command Line Tools, Homebrew and development
    tools.
-   [ ] Authenticate GitHub CLI.
-   [ ] Create the monorepo and scaffold both apps.
-   [ ] Configure pnpm workspace and run local checks.
-   [ ] Create the GitHub Actions CI workflow.
-   [ ] Push the private GitHub repository.
-   [ ] Verify the first CI run.
-   [ ] Protect the `main` branch.
-   [ ] Connect Cloudflare Pages and deploy the starter website.

**Current stopping point:** The user has provided their
Mac/Git/developer setup details and has been given the step-by-step
initial setup instructions. No repository, CI workflow or deployment has
been confirmed as created yet.

The next interaction should guide the user through completing Milestones
1--2, troubleshoot any local errors, and then proceed to GitHub Actions
and Cloudflare deployment. Do not assume any setup command has already
succeeded.

This is the github : https://github.com/sigmaads
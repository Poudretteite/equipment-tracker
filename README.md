# Equipment tracker

Small app for tracking company IT equipment: email/password login and a list of
devices with search, a status filter and an "add device" form.

**Live demo:** https://equipment-tracker-topaz.vercel.app
**Test account:** admin@company.pl / Haslo123

Next.js 16 (App Router, Server Actions), TypeScript, Supabase (Auth + Postgres), Vercel.

## Run locally

Requires Node.js 20.9+ and a free Supabase project.

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create the database schema and sample data with the Supabase CLI:
   ```bash
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push --remote --include-seed
   ```
3. In the Supabase dashboard create a user: Authentication → Users → Add user,
   tick "Auto Confirm User".
4. Set the environment variables (below) in `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
5. Start the app and open http://localhost:3000:
   ```bash
   npm run dev
   ```

## Environment variables

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → Data API → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → Publishable key (`sb_publishable_…`; the legacy `anon` key also works) |

Both are public by design: access to data is enforced by Row Level Security in
the database, not by hiding the key. Never use the `secret` / `service_role` key here.
On Vercel set the same two variables in Project Settings → Environment Variables.

The [Supabase workflow](.github/workflows/supabase.yml) applies migrations from
`main` and needs two GitHub repository secrets: `SUPABASE_ACCESS_TOKEN` and
`SUPABASE_PROJECT_ID`.

## How I used Claude Code

I used Claude Code as an implementation partner while keeping the engineering
decisions, the review and the git history in my hands.

- **Scoped, incremental work.** I split the task into stages (skeleton, Supabase
  connection, authentication, device list and form, search and filtering) and
  gave the agent one stage at a time. When a draft went beyond the current stage,
  I cut it back, so every pull request contains one reviewable change.
- **Ownership of git.** The agent proposed changes and commit messages; I staged,
  committed and merged them myself through pull requests.
- **Architecture decisions.** I decided that the database should deploy the same
  way as the app: schema changes live as migrations in git, pull requests get a
  dry run, and merging to `main` applies them through GitHub Actions. Claude Code
  implemented the workflow to that spec.
- **Verification against production.** I checked every result in the real
  system, not only in the code: the Supabase dashboard, the deployed app on
  Vercel and the CI runs. That is how I caught a migration that had not been
  applied and sample data that never reached an existing database (`seed.sql`
  runs only once), and had both fixed with proper migrations.
- **Root causes over workarounds.** For each issue I asked for a local
  reproduction first, e.g. the Vercel build failing on env vars during prerender,
  and "permission denied" caused by newer Supabase projects not granting table
  privileges by default.
- **Review and scope control.** At the end I had the code reviewed against the
  original task and chose what to keep. Larger ideas (assignment history, roles,
  a test suite) were deliberately left out to respect the scope of the exercise.
- **Guardrails.** Secrets stay in `.env` and GitHub Secrets, the app uses only
  the public key, and production data changes only through reviewed migrations.

## Design notes

- Security lives in the database: RLS lets only logged-in users read and add
  devices; the `anon` role has no table privileges.
- The database enforces data rules (an issued device has an employee, serial
  numbers are unique regardless of case); zod in the server action mirrors them
  to show clear messages.
- Employees are a separate table, picked from a list in the form, so the same
  person is never typed in two different ways. They are not app users: getting a
  device does not require an account. The list reads from a view that joins the
  employee's name, so search still covers it in a single query.
- The employees change follows expand/contract: the old text column stays until
  the new app version is live, and only then a follow-up migration drops it. The
  database and the app deploy at the same time, so for a moment the old app
  version runs against the new schema and must still be able to show the list.
- Search and filter are URL parameters applied in the SQL query, so a filtered
  view can be shared and works the same with many rows.
- Schema changes are migrations in git; seed data runs once per database, so new
  data for an existing database goes in a migration.

# Equipment tracker

Small app for tracking company IT equipment: email/password login and a list of
devices with search, a status filter and an "add device" form.

**Live demo:** https://equipment-tracker-topaz.vercel.app
**Test account:** _TODO: e-mail / password_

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

I used Claude Code in the desktop app as a pair programmer, one stage at a time,
and made the commits myself so the history follows those stages.

- **Planning and skeleton.** I asked for the dependency list and a file skeleton
  with TODO stubs first. When the first draft implemented too much at once, I
  asked to cut it back to a plain skeleton and keep logic for later commits.
- **Implementation by stage.** Supabase client and session refresh, then login
  and logout, then the device list and form, then search and filtering. After
  each stage I tested in the browser before moving on.
- **Debugging.** Claude Code reproduced problems locally and found the causes:
  the Vercel build failing on missing env vars during prerender, a table that
  existed but returned "permission denied" (newer Supabase projects do not grant
  table privileges to API roles by default), and sample data that never arrived
  because `seed.sql` runs only once per database.
- **Checking its claims.** Some answers were wrong at first, for example that the
  migration had already been applied or that an edited seed would run again. I
  asked it to verify against the real database, and it switched to read-only
  queries and dry runs before saying something worked.
- **Automation and review.** It set up the GitHub Actions workflow that deploys
  migrations, reviewed the code against the task, and I chose which suggestions
  to keep. Larger ideas (assignment history, roles, tests) stay out of scope.
- **Design.** Colours, layout and the favicon were iterated from my feedback
  ("softer for the eyes", "labels on fields"), with contrast checked against WCAG.

## Design notes

- Security lives in the database: RLS lets only logged-in users read and add
  devices; the `anon` role has no table privileges.
- The database enforces data rules (an issued device has an employee, serial
  numbers are unique regardless of case); zod in the server action mirrors them
  to show clear messages.
- Search and filter are URL parameters applied in the SQL query, so a filtered
  view can be shared and works the same with many rows.
- Schema changes are migrations in git; seed data runs once per database, so new
  data for an existing database goes in a migration.

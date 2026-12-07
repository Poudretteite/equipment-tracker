# Equipment tracker

Small app for tracking company IT equipment: login and a list of devices.

**Live demo:** https://equipment-tracker-topaz.vercel.app
**Test account:** _TODO: e-mail / password_

## Stack

Next.js 16 (App Router, Server Actions), TypeScript, Supabase (Auth + Postgres), Vercel, zod

## Features

- Email/password login and logout
- Devices list available only after login
- Add device form with server-side validation
- Search by name, serial number or employee, filter by status (kept in the URL)
- Database migrations deployed automatically from `main`

## Run locally

1. `npm install`
2. Create a Supabase project, then apply the schema and sample data with the Supabase CLI:
   ```bash
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push --remote --include-seed
   ```
   Migrations live in `supabase/migrations/`, sample data in `supabase/seed.sql`.
3. Create a user in Authentication → Users (tick "Auto Confirm User")
4. `cp .env.example .env.local` and fill in the values
5. `npm run dev`

## Deployment

Both the app and the database deploy from `main`:

- **App:** Vercel builds every push. Set `NEXT_PUBLIC_SUPABASE_URL` and
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the Vercel project settings.
- **Database:** the [Supabase workflow](.github/workflows/supabase.yml) runs when
  `supabase/` changes. Pull requests get a dry run listing pending migrations;
  pushes to `main` apply them with `supabase db push`. It needs two repository
  secrets: `SUPABASE_ACCESS_TOKEN` and `SUPABASE_PROJECT_ID`.

To change the schema, add a new file with `npx supabase migration new <name>`.
Never edit a migration that has already been applied.

`seed.sql` runs only once per database; later edits only update its stored hash.
To add data to an existing database, put it in a new migration.

## Design decisions

- **Security lives in the database.** Row Level Security allows reading and
  inserting devices only to the `authenticated` role; the `anon` role has no
  table privileges at all. The proxy redirect and the server-side session check
  on the page are convenience and defence in depth, not the actual protection.
  This is also why the public (publishable) key can safely ship to the browser.
- **Data rules are enforced in two places.** CHECK constraints guarantee that an
  issued device has an employee and a device in stock has none, and serial
  numbers are unique regardless of letter case. The zod schema in the server
  action mirrors those rules, so the user gets a clear message instead of a
  database error, but the database stays the source of truth.
- **Server Actions instead of an API layer.** Login, logout and adding a device
  run on the server with the user's session from cookies (`@supabase/ssr`), so
  every query is checked against RLS as that user. No client-side Supabase calls.
- **Session verified with `getClaims()`.** The JWT is checked locally against
  the project's cached signing keys, so a page view costs no round trip to the
  Auth server.
- **Filters in the URL.** Search and status filter are query parameters, read on
  the server and applied in the SQL query. A filtered view can be bookmarked or
  shared, and filtering works the same with thousands of rows. The search term
  is sanitized before it goes into the PostgREST filter.
- **Schema as code.** Migrations are versioned in git and applied by CI, like
  Vercel deploys the app, instead of running SQL by hand in the dashboard.
- **Minimal UI.** Plain CSS with a soft dark theme, visible labels on every
  field and contrast checked against WCAG AA.

## What I would add next

- **Issue and return with history.** A `device_assignments` table and database
  functions that change the status and write the history in one transaction,
  to answer "who had this laptop in March?".
- **Employees as a table.** Pick an employee from a list instead of free text, to
  avoid typos and to see everything a person holds (e.g. when they leave).
- **Roles.** Only IT admins can add or change devices, everyone else can view;
  enforced in RLS through a role claim.
- **Tests.** Unit tests for validation, pgTAP tests for the RLS policies and one
  end-to-end test (login, add a device, logout), all run in CI on every PR.
- **Generated types** from the database schema (`supabase gen types`) instead of
  the hand-written `Device` type.
- **Pagination** and a trigram index for search once the list grows.

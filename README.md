# Equipment tracker

Small app for tracking company equipment: login and a list of devices.

**Live demo:** _TODO_
**Test account:** _TODO_

## Stack

Next.js (App Router), TypeScript, Supabase (Auth + Postgres), Vercel

## Features

- Email/password login and logout
- Devices list available only after login
- Add device form with server-side validation

## Run locally

1. `npm install`
2. Create a Supabase project, then apply the schema and sample data with the Supabase CLI:
   ```bash
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push --remote --include-seed
   ```
   Migrations live in `supabase/migrations/`, sample data in `supabase/seed.sql`.
3. Create a user in Authentication → Users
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

_TODO_

## What I would add next

_TODO_

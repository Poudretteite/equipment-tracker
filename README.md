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

## Design decisions

_TODO_

## What I would add next

_TODO_

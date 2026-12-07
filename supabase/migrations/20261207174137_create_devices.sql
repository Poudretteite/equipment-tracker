-- Devices table with access limited to authenticated users.
-- Applied with: npx supabase db push --remote

create table public.devices (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  serial_number text not null unique,
  employee text,
  status text not null default 'in_stock'
    check (status in ('issued', 'in_stock')),
  created_at timestamptz not null default now(),
  constraint employee_matches_status check (
    (status = 'issued' and employee is not null) or
    (status = 'in_stock' and employee is null)
  )
);

-- Without RLS anyone holding the public anon key could read and write.
alter table public.devices enable row level security;

create policy "authenticated can read" on public.devices
  for select to authenticated using (true);

create policy "authenticated can insert" on public.devices
  for insert to authenticated with check (true);

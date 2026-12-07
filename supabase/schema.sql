-- Run in Supabase: SQL Editor -> New query.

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

-- Sample data
insert into public.devices (name, serial_number, employee, status) values
  ('Laptop Dell Latitude 5440', 'DL5440-0012', 'Anna Nowak', 'issued'),
  ('MacBook Air M2', 'MBA-M2-0007', null, 'in_stock'),
  ('Monitor LG 27UL500', 'LG27-0231', 'Jan Kowalski', 'issued'),
  ('iPhone 13', 'IP13-0045', null, 'in_stock'),
  ('Zestaw Logitech MX', 'LGT-0098', 'Ewa Wiśniewska', 'issued');

-- Logged-in users can add employees, the same way they add devices.

create policy "authenticated can insert" on public.employees
  for insert to authenticated with check (true);

grant insert on table public.employees to authenticated;

-- "anna nowak" and "Anna Nowak" are the same person. Violations raise 23505
-- like the existing constraint, so the app shows one "already exists" message.
create unique index employees_full_name_lower_key
  on public.employees (lower(full_name));

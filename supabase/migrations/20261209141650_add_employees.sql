-- Employees who receive devices, picked from a list instead of typed by hand.
-- Employees are not app users: they do not need an account to get a device.
--
-- Expand step of an expand/contract change: the old text column
-- devices.employee stays, so the app version still running during the deploy
-- can read the list. A later migration drops it once the new app is live.

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  full_name text not null unique check (length(trim(full_name)) > 0),
  created_at timestamptz not null default now()
);

alter table public.employees enable row level security;

create policy "authenticated can read" on public.employees
  for select to authenticated using (true);

grant select on table public.employees to authenticated;

-- Names already typed into devices become employees.
insert into public.employees (full_name)
select distinct trim(employee)
from public.devices
where employee is not null;

-- "restrict": an employee who still has a device cannot be deleted.
alter table public.devices
  add column employee_id uuid references public.employees (id) on delete restrict;

update public.devices d
set employee_id = e.id
from public.employees e
where e.full_name = trim(d.employee);

create index devices_employee_id_idx on public.devices (employee_id);

-- The status rule now checks the foreign key instead of the text column.
alter table public.devices drop constraint employee_matches_status;
alter table public.devices add constraint employee_matches_status check (
  (status = 'issued' and employee_id is not null) or
  (status = 'in_stock' and employee_id is null)
);

-- Device list with the employee's name, so search can match it in one query.
-- security_invoker: the view applies the RLS policies of the user querying it,
-- not those of its owner.
create view public.devices_with_employee
with (security_invoker = true) as
select
  d.id,
  d.name,
  d.serial_number,
  d.status,
  d.created_at,
  d.employee_id,
  e.full_name as employee
from public.devices d
left join public.employees e on e.id = d.employee_id;

grant select on public.devices_with_employee to authenticated;

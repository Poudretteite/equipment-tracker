-- Sample data. Safe to run more than once: existing rows are skipped.
-- Runs after all migrations, so devices refer to employees by id.
-- Rule enforced by the table: "issued" needs an employee, "in_stock" has none.

insert into public.employees (full_name) values
  ('Anna Nowak'),
  ('Ewa Wiśniewska'),
  ('Jan Kowalski'),
  ('Katarzyna Wójcik'),
  ('Magdalena Kamińska'),
  ('Michał Szymański'),
  ('Piotr Zieliński'),
  ('Tomasz Lewandowski')
on conflict (full_name) do nothing;

insert into public.devices (name, serial_number, employee_id, status)
select v.name, v.serial_number, e.id, v.status
from (values
  -- Laptops
  ('Laptop Dell Latitude 5440', 'DL5440-0012', 'Anna Nowak', 'issued'),
  ('MacBook Air M2', 'MBA-M2-0007', null, 'in_stock'),
  ('Lenovo ThinkPad T14 Gen 4', 'LTP-T14-0153', 'Piotr Zieliński', 'issued'),
  ('HP EliteBook 840 G10', 'HPE840-0081', 'Katarzyna Wójcik', 'issued'),
  ('MacBook Pro 14 M3', 'MBP14-M3-0022', 'Tomasz Lewandowski', 'issued'),
  ('Lenovo ThinkPad X1 Carbon', 'LTP-X1C-0034', null, 'in_stock'),

  -- Monitors
  ('Monitor LG 27UL500', 'LG27-0231', 'Jan Kowalski', 'issued'),
  ('Monitor Dell P2723QE', 'DP2723-0417', 'Anna Nowak', 'issued'),
  ('Monitor Samsung ViewFinity S6', 'SVF6-0098', null, 'in_stock'),

  -- Phones and tablets
  ('iPhone 13', 'IP13-0045', null, 'in_stock'),
  ('iPhone 15', 'IP15-0112', 'Magdalena Kamińska', 'issued'),
  ('Samsung Galaxy S23', 'SGS23-0067', 'Michał Szymański', 'issued'),
  ('iPad Air 5', 'IPAD-A5-0019', null, 'in_stock'),

  -- Accessories and other equipment
  ('Zestaw Logitech MX', 'LGT-0098', 'Ewa Wiśniewska', 'issued'),
  ('Stacja dokująca Dell WD19S', 'DWD19-0275', 'Piotr Zieliński', 'issued'),
  ('Słuchawki Jabra Evolve2 65', 'JBR-E265-0140', 'Katarzyna Wójcik', 'issued'),
  ('Kamera Logitech Brio 4K', 'LGT-BRIO-0056', null, 'in_stock'),
  ('Drukarka HP LaserJet Pro M404', 'HPLJ-M404-0009', null, 'in_stock'),
  ('Projektor Epson EB-W51', 'EPS-W51-0003', null, 'in_stock')
) as v (name, serial_number, employee, status)
left join public.employees e on e.full_name = v.employee
on conflict (serial_number) do nothing;

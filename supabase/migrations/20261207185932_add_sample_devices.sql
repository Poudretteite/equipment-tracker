-- More sample devices for the existing database.
-- seed.sql runs only once per database (later edits only update its stored hash),
-- so data added after the first deploy goes in a migration instead.
-- Safe on a fresh database too: seed.sql contains the same rows and conflicts are skipped.
insert into public.devices (name, serial_number, employee, status) values
  ('Lenovo ThinkPad T14 Gen 4', 'LTP-T14-0153', 'Piotr Zieliński', 'issued'),
  ('HP EliteBook 840 G10', 'HPE840-0081', 'Katarzyna Wójcik', 'issued'),
  ('MacBook Pro 14 M3', 'MBP14-M3-0022', 'Tomasz Lewandowski', 'issued'),
  ('Lenovo ThinkPad X1 Carbon', 'LTP-X1C-0034', null, 'in_stock'),
  ('Monitor Dell P2723QE', 'DP2723-0417', 'Anna Nowak', 'issued'),
  ('Monitor Samsung ViewFinity S6', 'SVF6-0098', null, 'in_stock'),
  ('iPhone 15', 'IP15-0112', 'Magdalena Kamińska', 'issued'),
  ('Samsung Galaxy S23', 'SGS23-0067', 'Michał Szymański', 'issued'),
  ('iPad Air 5', 'IPAD-A5-0019', null, 'in_stock'),
  ('Stacja dokująca Dell WD19S', 'DWD19-0275', 'Piotr Zieliński', 'issued'),
  ('Słuchawki Jabra Evolve2 65', 'JBR-E265-0140', 'Katarzyna Wójcik', 'issued'),
  ('Kamera Logitech Brio 4K', 'LGT-BRIO-0056', null, 'in_stock'),
  ('Drukarka HP LaserJet Pro M404', 'HPLJ-M404-0009', null, 'in_stock'),
  ('Projektor Epson EB-W51', 'EPS-W51-0003', null, 'in_stock')
on conflict (serial_number) do nothing;

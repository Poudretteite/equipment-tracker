-- Sample data. Safe to run more than once: existing serial numbers are skipped.
insert into public.devices (name, serial_number, employee, status) values
  ('Laptop Dell Latitude 5440', 'DL5440-0012', 'Anna Nowak', 'issued'),
  ('MacBook Air M2', 'MBA-M2-0007', null, 'in_stock'),
  ('Monitor LG 27UL500', 'LG27-0231', 'Jan Kowalski', 'issued'),
  ('iPhone 13', 'IP13-0045', null, 'in_stock'),
  ('Zestaw Logitech MX', 'LGT-0098', 'Ewa Wiśniewska', 'issued')
on conflict (serial_number) do nothing;

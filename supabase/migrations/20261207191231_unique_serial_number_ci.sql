-- Serial numbers are unique regardless of letter case: "abc-1" and "ABC-1"
-- are the same physical device. Violations raise 23505 like the existing
-- constraint, so the app shows the same "already exists" message.
--
-- The original case-sensitive constraint stays: seed.sql and data migrations
-- rely on it in "on conflict (serial_number)".
create unique index devices_serial_number_lower_key
  on public.devices (lower(serial_number));

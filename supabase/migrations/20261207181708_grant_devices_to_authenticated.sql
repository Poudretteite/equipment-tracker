-- Newer Supabase projects do not grant table privileges to API roles by default.
-- RLS policies only filter rows; the role still needs the table privilege itself.
-- Only logged-in users get access; the anon role stays without any privileges.
grant select, insert on table public.devices to authenticated;

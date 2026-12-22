-- Run once in Supabase SQL Editor (adds the settings table used by the WhatsApp button).
create table if not exists public.settings (
  key   text primary key,
  value text not null default ''
);
alter table public.settings enable row level security;  -- no policies: only the server can read it
insert into public.settings (key, value) values ('whatsapp_number', '') on conflict (key) do nothing;

-- Later, set your number (country code + number, digits only, no + or spaces), for example:
-- update public.settings set value = '919876543210' where key = 'whatsapp_number';
-- Or edit the row in Table Editor > settings.

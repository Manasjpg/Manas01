-- Run this once in Supabase: SQL Editor > New query > paste > Run.

create table if not exists public.bookings (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 1 and 120),
  email       text not null check (char_length(email) between 3 and 254),
  birth_date  date not null,
  birth_time  time,
  birth_place text not null check (char_length(birth_place) between 1 and 160),
  service     text not null check (service in (
                'Birth chart reading','Tarot reading','Compatibility reading',
                'Year-ahead forecast','One-card question')),
  question    text check (char_length(question) <= 2000),
  status      text not null default 'new'
                check (status in ('new','contacted','scheduled','completed','cancelled'))
);

create index if not exists bookings_email_created_idx on public.bookings (email, created_at desc);

-- Lock the table: with RLS on and no policies, the public (anon) key can neither read nor write.
-- Only the server (service role key, used by /api/bookings) can access it.
alter table public.bookings enable row level security;

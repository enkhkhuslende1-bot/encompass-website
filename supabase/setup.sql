-- ENCOMPASS Wishing Well: email reminders
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- It is safe to run again.

create table if not exists public.wish_subscribers (
  id            uuid primary key default gen_random_uuid(),
  email         text not null check (char_length(email) <= 200),
  lang          text not null default 'mn' check (lang in ('mn', 'en')),
  wish          text not null check (char_length(wish) <= 200),
  blocker       text not null,
  pref          text not null check (pref in ('want', 'could', 'todo', 'mix')),
  books_on      boolean not null default false,
  msgs          jsonb not null,          -- {"want": [...], "could": [...], "todo": [...]}
  signs         text,                    -- e.g. "♌ Leo · Fire Horse year" (the birthday itself is never sent)
  days          jsonb,                   -- the daily readings, one per date
  book_list     jsonb not null default '[]'::jsonb,
  confirm_token text unique,             -- cleared once confirmed
  unsub_token   text not null unique,
  created_at    timestamptz not null default now(),
  confirmed_at  timestamptz,             -- null until the visitor taps the link in the first email
  last_sent_on  date,                    -- Ulaanbaatar date of the last reminder
  sent_count    int not null default 0   -- after 30 reminders the row is deleted
);

-- for tables made before the daily readings were added
alter table public.wish_subscribers add column if not exists signs text;
alter table public.wish_subscribers add column if not exists days jsonb;

create index if not exists wish_subscribers_email_idx on public.wish_subscribers (lower(email));
create index if not exists wish_subscribers_due_idx on public.wish_subscribers (last_sent_on) where confirmed_at is not null;

-- Nobody can read or write this table from the website directly.
-- Only the "wish" Edge Function (which uses the service key) can.
alter table public.wish_subscribers enable row level security;
revoke all on public.wish_subscribers from anon, authenticated;

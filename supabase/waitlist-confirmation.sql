-- Run once, after waitlist.sql.
alter table public.waitlist
  add column confirm_token uuid not null unique default gen_random_uuid(),
  add column confirmed_at timestamptz,
  add column last_sent_at timestamptz;

grant select, insert, update on table public.waitlist to service_role;

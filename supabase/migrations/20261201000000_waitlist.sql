create table public.waitlist (
  id bigint generated always as identity primary key,
  email text not null unique check (char_length(email) <= 254),
  created_at timestamptz not null default now()
);

-- No policies on purpose: only the server, using the secret key, can read or write.
alter table public.waitlist enable row level security;

-- Lets the server (secret key) add rows through the Data API.
grant insert on table public.waitlist to service_role;
-- Double opt-in.
alter table public.waitlist
  add column confirm_token uuid not null unique default gen_random_uuid(),
  add column confirmed_at timestamptz,
  add column last_sent_at timestamptz;

grant select, insert, update on table public.waitlist to service_role;
-- Lets people unsubscribe.
grant delete on table public.waitlist to service_role;

-- Deletes unconfirmed signups after 7 days, checked every night.
create extension if not exists pg_cron;
select cron.schedule(
  'delete-unconfirmed-signups',
  '0 3 * * *',
  $$delete from public.waitlist where confirmed_at is null and created_at < now() - interval '7 days'$$
);

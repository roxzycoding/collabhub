create table public.waitlist (
  id bigint generated always as identity primary key,
  email text not null unique check (char_length(email) <= 254),
  created_at timestamptz not null default now()
);

-- No policies on purpose: only the server, using the secret key, can read or write.
alter table public.waitlist enable row level security;

-- Lets the server (secret key) add rows through the Data API.
grant insert on table public.waitlist to service_role;

-- Lets people unsubscribe.
grant delete on table public.waitlist to service_role;

-- Deletes unconfirmed signups after 7 days, checked every night.
create extension if not exists pg_cron;
select cron.schedule(
  'delete-unconfirmed-signups',
  '0 3 * * *',
  $$delete from public.waitlist where confirmed_at is null and created_at < now() - interval '7 days'$$
);

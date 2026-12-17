-- ENCOMPASS Wishing Well: run the daily reminders at 8:00 Ulaanbaatar time.
-- Before you run this in Supabase → SQL Editor, replace the two values below:
--   YOUR-PROJECT-REF   → the id in your project URL (https://YOUR-PROJECT-REF.supabase.co)
--   YOUR-CRON-SECRET   → the same random text you saved as the CRON_SECRET Edge Function secret
-- Ulaanbaatar is UTC+8, so 00:00–01:50 UTC is 08:00–09:50 there. The job runs every 10 minutes
-- in that window; each person gets at most one email a day, so the extra runs only pick up anything
-- an earlier run missed.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Keep the URL and secret in the Vault instead of in the job text.
select vault.create_secret('https://YOUR-PROJECT-REF.supabase.co/functions/v1/wish/daily', 'wish_daily_url')
where not exists (select 1 from vault.secrets where name = 'wish_daily_url');
select vault.create_secret('YOUR-CRON-SECRET', 'wish_cron_secret')
where not exists (select 1 from vault.secrets where name = 'wish_cron_secret');

select cron.schedule(
  'wish-daily',
  '*/10 0-1 * * *',
  $$
  select net.http_post(
    url     := (select decrypted_secret from vault.decrypted_secrets where name = 'wish_daily_url'),
    headers := jsonb_build_object(
                 'Content-Type', 'application/json',
                 'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'wish_cron_secret')),
    body    := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
  $$
);

-- To stop the job later:  select cron.unschedule('wish-daily');
-- To see recent runs:     select * from cron.job_run_details order by start_time desc limit 20;

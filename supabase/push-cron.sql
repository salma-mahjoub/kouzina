-- Timer notifications: the schedule. Replace BOTH placeholders below, or it will not work. Run once, AFTER push.sql and after deploying the
-- send-timers function (see README). Replace the two placeholders first:
--   <PROJECT_REF>   the part before .supabase.co in your project URL
--   <CRON_SECRET>   the same secret you gave the function (CRON_SECRET)

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Every 30 seconds, call the function, but only when an alert is due (3 s of grace so an open
-- app, which rings by itself and removes its alert, is never notified twice).
select cron.schedule(
  'kouzina-timer-alerts',
  '30 seconds',
  $$
  select net.http_post(
    url := 'https://<PROJECT_REF>.supabase.co/functions/v1/send-timers',
    headers := jsonb_build_object('x-cron-secret', '<CRON_SECRET>', 'content-type', 'application/json'),
    body := '{}'::jsonb
  )
  where exists (select 1 from public.timer_alerts where fire_at <= now() - interval '3 seconds');
  $$
);

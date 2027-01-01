-- Timer notifications: tables. Run once in the Supabase SQL editor.
-- A timer that is running writes an alert here; the send-timers function delivers it as a
-- push notification when it is due, even if the app is closed and the phone is locked.

create table if not exists public.push_subscriptions (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, endpoint)
);

create table if not exists public.timer_alerts (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null,
  fire_at timestamptz not null,
  title text not null,
  body text not null,
  url text not null default '/',
  primary key (user_id, key)
);

create index if not exists timer_alerts_due_idx on public.timer_alerts (fire_at);

alter table public.push_subscriptions enable row level security;
alter table public.timer_alerts enable row level security;

create policy "own push subscriptions" on public.push_subscriptions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own timer alerts" on public.timer_alerts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

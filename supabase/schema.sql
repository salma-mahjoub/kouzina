-- Recipes schema. Run once in the Supabase SQL editor.

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text,
  key text,
  created_at timestamptz not null default now(),
  check (name is not null or key is not null)
);

create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  category_id uuid references public.categories (id) on delete set null,
  ingredients text[] not null default '{}',
  steps text[] not null default '{}',
  notes text not null default '',
  source_url text,
  photo_path text,
  servings int not null default 4 check (servings > 0),
  deleted boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists recipes_user_idx on public.recipes (user_id, updated_at desc);

alter table public.categories enable row level security;
alter table public.recipes enable row level security;

create policy "own categories" on public.categories
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own recipes" on public.recipes
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Every new user starts with Sweet and Savory.
create or replace function public.seed_categories() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.categories (user_id, key) values (new.id, 'sweet'), (new.id, 'savory');
  return new;
end;
$$;

drop trigger if exists on_user_created on auth.users;
create trigger on_user_created after insert on auth.users
  for each row execute function public.seed_categories();

-- Private photo bucket, one folder per user.
insert into storage.buckets (id, name, public) values ('photos', 'photos', false)
  on conflict (id) do nothing;

create policy "own photos" on storage.objects
  for all using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

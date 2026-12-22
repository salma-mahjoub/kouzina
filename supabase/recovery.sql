-- Recovery codes: lets a user reset a forgotten password without any email service.
-- Run once in the Supabase SQL editor (after schema.sql). Safe to re-run.
--
-- How it works
--   * A user gets a random 16-character code (shown once in the app). Only its bcrypt hash is stored.
--   * reset_password(email, code, new_password) checks the code, sets the new password, signs out all
--     devices and rotates the code, which is returned to the app. After 5 wrong tries the account is
--     locked for 15 minutes.
--   * The tables have no policies, so nothing can read them directly: only these functions can.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.recovery_codes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  code_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.recovery_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  at timestamptz not null default now()
);

alter table public.recovery_codes enable row level security;
alter table public.recovery_attempts enable row level security;

-- Internal helper: creates (or replaces) a user's code and returns it formatted as XXXX-XXXX-XXXX-XXXX.
create or replace function public.issue_recovery_code(uid uuid) returns text
language plpgsql security definer set search_path = public, extensions, auth as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- 32 symbols, no 0/O/1/I
  bytes bytea := gen_random_bytes(16);
  raw text := '';
begin
  for i in 0..15 loop
    raw := raw || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
  end loop;
  insert into public.recovery_codes (user_id, code_hash)
    values (uid, crypt(raw, gen_salt('bf')))
    on conflict (user_id) do update set code_hash = excluded.code_hash, created_at = now();
  return substr(raw, 1, 4) || '-' || substr(raw, 5, 4) || '-' || substr(raw, 9, 4) || '-' || substr(raw, 13, 4);
end;
$$;

-- For a signed-in user: create or regenerate their own code.
create or replace function public.create_recovery_code() returns text
language plpgsql security definer set search_path = public, extensions, auth as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  return public.issue_recovery_code(auth.uid());
end;
$$;

-- For a signed-out user: returns a fresh code on success, null on any failure.
create or replace function public.reset_password(p_email text, p_code text, p_password text) returns text
language plpgsql security definer set search_path = public, extensions, auth as $$
declare
  uid uuid;
  stored text;
  code text := regexp_replace(upper(coalesce(p_code, '')), '[^A-Z0-9]', '', 'g');
begin
  select id into uid from auth.users where email = lower(trim(p_email));
  if uid is null then
    return null;
  end if;

  if (select count(*) from public.recovery_attempts
        where user_id = uid and at > now() - interval '15 minutes') >= 5 then
    return null;
  end if;

  select code_hash into stored from public.recovery_codes where user_id = uid;
  if stored is null or length(coalesce(p_password, '')) < 6 or crypt(code, stored) <> stored then
    insert into public.recovery_attempts (user_id) values (uid);
    return null;
  end if;

  update auth.users
    set encrypted_password = crypt(p_password, gen_salt('bf')), updated_at = now()
    where id = uid;
  delete from auth.sessions where user_id = uid;
  delete from public.recovery_attempts where user_id = uid;
  return public.issue_recovery_code(uid);
end;
$$;

revoke all on function public.issue_recovery_code(uuid) from public, anon, authenticated;
revoke all on function public.create_recovery_code() from public, anon;
revoke all on function public.reset_password(text, text, text) from public;
grant execute on function public.create_recovery_code() to authenticated;
grant execute on function public.reset_password(text, text, text) to anon, authenticated;

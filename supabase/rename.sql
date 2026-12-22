-- Lets a signed-in user change their username. Run once in the Supabase SQL editor. Safe to re-run.
-- The app re-checks the password before calling this, then refreshes the session.

create or replace function public.rename_user(p_new_email text) returns boolean
language plpgsql security definer set search_path = public, auth as $$
declare
  uid uuid := auth.uid();
  new_email text := lower(trim(p_new_email));
begin
  if uid is null or new_email !~ '^[a-z0-9_.-]{3,30}@recipes\.invalid$' then
    return false;
  end if;
  if exists (select 1 from auth.users where email = new_email and id <> uid) then
    return false;
  end if;

  update auth.users set email = new_email, updated_at = now() where id = uid;
  update auth.identities
    set identity_data = jsonb_set(identity_data, '{email}', to_jsonb(new_email)), updated_at = now()
    where user_id = uid and provider = 'email';
  return true;
end;
$$;

revoke all on function public.rename_user(text) from public, anon;
grant execute on function public.rename_user(text) to authenticated;

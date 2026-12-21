-- ============================================================
-- CVNova — Login records (email / Google / Facebook login info)
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent).
--
-- What is saved: email, full name, avatar, login method
-- (email / google / facebook) and the Facebook or Google user ID.
-- Passwords are NEVER saved here. Supabase Auth already stores a
-- secure one-way hash of each password in auth.users.
-- ============================================================

create table if not exists public.login_records (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  provider text not null default 'email',
  provider_id text,
  logged_in_at timestamptz not null default now()
);

create index if not exists login_records_user_idx on public.login_records (user_id, logged_in_at desc);

alter table public.login_records enable row level security;
revoke all on public.login_records from anon, authenticated;
revoke all on sequence public.login_records_id_seq from anon, authenticated;

-- Saves one login record for the signed-in user.
-- All values are read from auth.users / auth.identities on the server.
create or replace function public.record_login()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_name text;
  v_avatar text;
  v_provider text;
  v_pid text;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'not_signed_in');
  end if;

  select u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
         coalesce(u.raw_user_meta_data ->> 'avatar_url', ''),
         coalesce(u.raw_app_meta_data ->> 'provider', 'email')
    into v_email, v_name, v_avatar, v_provider
    from auth.users u
   where u.id = v_uid;

  select i.provider_id::text
    into v_pid
    from auth.identities i
   where i.user_id = v_uid and i.provider = v_provider
   limit 1;

  insert into public.login_records (user_id, email, full_name, avatar_url, provider, provider_id)
  values (v_uid, v_email, v_name, v_avatar, v_provider, v_pid);

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.record_login() from public, anon;
grant execute on function public.record_login() to authenticated;

notify pgrst, 'reload schema';

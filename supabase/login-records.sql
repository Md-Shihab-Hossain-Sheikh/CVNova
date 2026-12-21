-- ============================================================
-- CVNova — Login records (email / Google / Facebook login info)
-- Run supabase/admin-panel.sql first, then this file in
-- Supabase Dashboard -> SQL Editor -> New query -> Run.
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

-- Admin panel list: every user with email, login method and last login time.
-- Needs public.is_admin() from supabase/admin-panel.sql, so run that file first.
create or replace function public.admin_list_logins(p_limit int default 300)
returns table (
  user_id uuid,
  email text,
  full_name text,
  provider text,
  provider_id text,
  login_count bigint,
  last_login_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, auth
as $$
#variable_conflict use_column
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  return query
  select
    u.id as user_id,
    u.email::text as email,
    coalesce(nullif(u.raw_user_meta_data ->> 'full_name', ''), nullif(u.raw_user_meta_data ->> 'name', ''), '')::text as full_name,
    coalesce(
      (select lr.provider from public.login_records lr where lr.user_id = u.id order by lr.logged_in_at desc limit 1),
      coalesce(u.raw_app_meta_data ->> 'provider', 'email')
    )::text as provider,
    (select lr.provider_id from public.login_records lr where lr.user_id = u.id order by lr.logged_in_at desc limit 1)::text as provider_id,
    (select count(*) from public.login_records lr where lr.user_id = u.id) as login_count,
    coalesce(
      (select max(lr.logged_in_at) from public.login_records lr where lr.user_id = u.id),
      u.last_sign_in_at
    ) as last_login_at
  from auth.users u
  order by coalesce(
    (select max(lr.logged_in_at) from public.login_records lr where lr.user_id = u.id),
    u.last_sign_in_at
  ) desc nulls last
  limit least(coalesce(p_limit, 300), 1000);
end;
$$;

revoke all on function public.admin_list_logins(int) from public, anon;
grant execute on function public.admin_list_logins(int) to authenticated;

notify pgrst, 'reload schema';

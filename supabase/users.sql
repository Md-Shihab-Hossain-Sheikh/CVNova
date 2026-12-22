-- ============================================================
-- CVNova — Public users table (Google / Facebook / email accounts)
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent).
--
-- What this does:
--   When a person creates an account (email + password, Google or Facebook),
--   a database trigger on auth.users fills public.users automatically.
--   It saves: email (Gmail), full name, profile photo, login method
--   (email / google / facebook), Google/Facebook account ID, signup time,
--   last sign-in time, and password_saved.
--
-- About passwords:
--   Google and Facebook never share a password with CVNova, so there is no
--   password to save for those accounts (password_saved = false).
--   For email signup, Supabase Auth already stores the password as a secure
--   one-way hash in auth.users (password_saved = true).
--   Plain-text passwords are NEVER saved here.
-- ============================================================

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  provider text not null default 'email',
  provider_id text,
  password_saved boolean not null default false,
  email_confirmed boolean not null default false,
  created_at timestamptz not null default now(),
  last_sign_in_at timestamptz,
  updated_at timestamptz not null default now()
);

comment on table public.users is
  'One row per CVNova account: email (Gmail), name, login method (email/google/facebook). Plain-text passwords are never stored.';
comment on column public.users.password_saved is
  'true = email signup; Supabase Auth stores the password as a secure hash in auth.users. false = Google/Facebook account (no password on this site).';

create index if not exists users_email_idx on public.users (lower(email));
create index if not exists users_provider_idx on public.users (provider);

-- Only the trigger below (security definer) writes to this table.
-- Read it in Supabase Dashboard -> Table Editor -> users.
alter table public.users enable row level security;
revoke all on public.users from anon, authenticated;

-- 1. Copy one auth user into public.users --------------------
create or replace function public.sync_public_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_provider text;
  v_provider_id text;
  v_name text;
  v_avatar text;
begin
  v_provider := coalesce(nullif(new.raw_app_meta_data ->> 'provider', ''), 'email');
  v_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'name', ''),
    nullif(trim(concat_ws(' ', new.raw_user_meta_data ->> 'given_name', new.raw_user_meta_data ->> 'family_name')), ''),
    ''
  );
  v_avatar := coalesce(
    nullif(new.raw_user_meta_data ->> 'avatar_url', ''),
    nullif(new.raw_user_meta_data #>> '{picture,data,url}', ''),
    nullif(new.raw_user_meta_data ->> 'picture', ''),
    ''
  );
  select i.provider_id::text into v_provider_id
    from auth.identities i
   where i.user_id = new.id and i.provider = v_provider
   limit 1;

  insert into public.users (id, email, full_name, avatar_url, provider, provider_id,
                            password_saved, email_confirmed, created_at, last_sign_in_at, updated_at)
  values (new.id, new.email::text, v_name, v_avatar, v_provider, v_provider_id,
          (new.encrypted_password is not null), (new.email_confirmed_at is not null),
          coalesce(new.created_at, now()), new.last_sign_in_at, now())
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(nullif(excluded.full_name, ''), public.users.full_name),
    avatar_url = coalesce(nullif(excluded.avatar_url, ''), public.users.avatar_url),
    provider = excluded.provider,
    provider_id = coalesce(excluded.provider_id, public.users.provider_id),
    password_saved = excluded.password_saved,
    email_confirmed = excluded.email_confirmed,
    last_sign_in_at = excluded.last_sign_in_at,
    updated_at = now();

  return new;
end;
$$;

revoke all on function public.sync_public_user() from public, anon, authenticated;

-- 2. Triggers: run on account create and when the account changes ---
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.sync_public_user();

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update of email, raw_user_meta_data, raw_app_meta_data, last_sign_in_at, email_confirmed_at, encrypted_password on auth.users
  for each row execute function public.sync_public_user();

-- 3. Copy accounts that already exist --------------------------------
insert into public.users (id, email, full_name, avatar_url, provider, provider_id,
                          password_saved, email_confirmed, created_at, last_sign_in_at, updated_at)
select
  u.id,
  u.email::text,
  coalesce(
    nullif(u.raw_user_meta_data ->> 'full_name', ''),
    nullif(u.raw_user_meta_data ->> 'name', ''),
    nullif(trim(concat_ws(' ', u.raw_user_meta_data ->> 'given_name', u.raw_user_meta_data ->> 'family_name')), ''),
    ''
  ),
  coalesce(
    nullif(u.raw_user_meta_data ->> 'avatar_url', ''),
    nullif(u.raw_user_meta_data #>> '{picture,data,url}', ''),
    nullif(u.raw_user_meta_data ->> 'picture', ''),
    ''
  ),
  coalesce(nullif(u.raw_app_meta_data ->> 'provider', ''), 'email'),
  (select i.provider_id::text
     from auth.identities i
    where i.user_id = u.id
      and i.provider = coalesce(nullif(u.raw_app_meta_data ->> 'provider', ''), 'email')
    limit 1),
  (u.encrypted_password is not null),
  (u.email_confirmed_at is not null),
  coalesce(u.created_at, now()),
  u.last_sign_in_at,
  now()
from auth.users u
on conflict (id) do update set
  email = excluded.email,
  full_name = coalesce(nullif(excluded.full_name, ''), public.users.full_name),
  avatar_url = coalesce(nullif(excluded.avatar_url, ''), public.users.avatar_url),
  provider = excluded.provider,
  provider_id = coalesce(excluded.provider_id, public.users.provider_id),
  password_saved = excluded.password_saved,
  email_confirmed = excluded.email_confirmed,
  last_sign_in_at = excluded.last_sign_in_at,
  updated_at = now();

notify pgrst, 'reload schema';

-- 4. Admin panel list: every account with email, name, provider and password_saved ---
-- Needs public.is_admin() from supabase/admin-panel.sql / supabase/setup.sql.
create or replace function public.admin_list_accounts(p_limit int default 500)
returns table (
  user_id uuid,
  email text,
  full_name text,
  provider text,
  provider_id text,
  avatar_url text,
  password_saved boolean,
  email_confirmed boolean,
  created_at timestamptz,
  last_sign_in_at timestamptz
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
    u.email,
    u.full_name,
    u.provider,
    u.provider_id,
    u.avatar_url,
    u.password_saved,
    u.email_confirmed,
    u.created_at,
    u.last_sign_in_at
  from public.users u
  order by u.created_at desc nulls last
  limit least(coalesce(p_limit, 500), 2000);
end;
$$;

revoke all on function public.admin_list_accounts(int) from public, anon;
grant execute on function public.admin_list_accounts(int) to authenticated;

notify pgrst, 'reload schema';

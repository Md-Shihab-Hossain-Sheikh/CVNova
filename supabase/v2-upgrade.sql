-- ============================================================
-- CVNova — v2 upgrade: premium packages (7 days / 30 days / 12 months),
-- free CV download credits (1, 2, 3 or all), admin <-> Supabase sync,
-- 1,000 new CV template prices.
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent). Everything the admin panel changes is
-- stored in Supabase tables, so the admin panel and the Supabase dashboard
-- always show the same data.
-- ============================================================

-- 1) User access: free CV download credits + premium expiry
alter table public.user_access add column if not exists free_cv_credits int not null default 0;
alter table public.user_access add column if not exists premium_until timestamptz;

-- 2) Premium packages (editable from the admin panel AND Supabase Table Editor)
create table if not exists public.premium_packages (
  code text primary key,
  name text not null,
  days int not null check (days between 1 and 730),
  price int not null check (price between 1 and 100000),
  active boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.premium_packages enable row level security;
revoke all on public.premium_packages from anon, authenticated;

insert into public.premium_packages (code, name, days, price, active, sort) values
  ('7d',  '7 Days Premium',   7,   99,   true, 1),
  ('30d', '30 Days Premium',  30,  249,  true, 2),
  ('12m', '12 Months Premium', 365, 1499, true, 3)
on conflict (code) do nothing;

-- 3) Premium purchase requests (bKash payment, admin approves)
create table if not exists public.premium_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  email text,
  user_name text,
  package_code text not null,
  package_name text,
  days int not null,
  amount int not null,
  bkash_trx text,
  bkash_from text,
  status text not null default 'pending',
  admin_note text,
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by text,
  expires_at timestamptz
);
create unique index if not exists premium_requests_trx_uidx
  on public.premium_requests (upper(bkash_trx)) where bkash_trx is not null;
create index if not exists premium_requests_user_idx on public.premium_requests (user_id, created_at desc);
create index if not exists premium_requests_status_idx on public.premium_requests (status, created_at desc);
alter table public.premium_requests enable row level security;
revoke all on public.premium_requests from anon, authenticated;

-- 4) Current user's access: adds premium status and free CV credits
create or replace function public.get_my_access()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  rec public.user_access;
  v_email text;
  v_name text;
  v_is_admin boolean;
  v_pending int := 0;
  v_premium boolean := false;
begin
  if v_uid is null then
    return jsonb_build_object('authenticated', false);
  end if;

  select u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', '')
    into v_email, v_name
    from auth.users u where u.id = v_uid;

  rec := public.sync_user_access(v_uid, v_email, v_name);
  v_is_admin := public.is_admin();
  v_premium := rec.premium_until is not null and rec.premium_until > now();

  if v_is_admin then
    select count(*) into v_pending
      from public.download_requests
     where status = 'pending';
  end if;

  return jsonb_build_object(
    'authenticated', true,
    'user_id', v_uid,
    'email', v_email,
    'status', rec.status,
    'blocked_until', rec.blocked_until,
    'reason', rec.reason,
    'free_access', (coalesce(rec.free_access, false) or v_is_admin or v_premium),
    'free_items', case when (v_is_admin or v_premium)
      then '{"cv":true,"templates":true,"appointment":true,"application":true}'::jsonb
      else coalesce(rec.free_items, '{}'::jsonb) end,
    'free_cv_credits', coalesce(rec.free_cv_credits, 0),
    'premium_until', rec.premium_until,
    'premium_active', v_premium,
    'is_admin', v_is_admin,
    'pending_requests', v_pending,
    'server_now', now()
  );
end;
$$;

-- 5) CV download request: free for admin, all-free, free items, active premium,
--    or when the user has free CV download credits (1, 2, 3 … or -1 = all).
create or replace function public.request_download(
  p_resume_name text,
  p_template_name text default null,
  p_template_id text default null,
  p_design jsonb default null,
  p_bkash_trx text default null,
  p_bkash_from text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  rec public.user_access;
  v_email text;
  v_name text;
  req public.download_requests;
  v_resume text := left(coalesce(nullif(trim(p_resume_name), ''), 'Resume'), 120);
  v_tpl text := left(coalesce(nullif(trim(p_template_name), ''), ''), 80);
  v_trx text := upper(regexp_replace(coalesce(p_bkash_trx, ''), '\s+', '', 'g'));
  v_from text := left(nullif(regexp_replace(coalesce(p_bkash_from, ''), '\s+', '', 'g'), ''), 20);
  v_quote jsonb;
  v_amount int;
  v_recent int := 0;
  v_free boolean := false;
  v_premium boolean := false;
  v_credits int := 0;
  v_use_credit boolean := false;
  v_free_note text := 'Free access granted by admin';
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'not_signed_in');
  end if;

  select u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', '')
    into v_email, v_name
    from auth.users u where u.id = v_uid;

  rec := public.sync_user_access(v_uid, v_email, v_name);
  v_premium := rec.premium_until is not null and rec.premium_until > now();
  v_credits := coalesce(rec.free_cv_credits, 0);
  v_free := coalesce(rec.free_access, false) or public.is_admin() or v_premium;

  if rec.status = 'blocked' then
    return jsonb_build_object('ok', false, 'error', 'blocked', 'status', 'blocked',
      'blocked_until', rec.blocked_until, 'reason', rec.reason);
  end if;

  if rec.status = 'restricted' then
    return jsonb_build_object('ok', false, 'error', 'restricted', 'status', 'restricted', 'reason', rec.reason);
  end if;

  -- Reuse an approved request that was not used yet (same resume name).
  select * into req from public.download_requests
   where user_id = v_uid and resume_name = v_resume
     and status = 'approved' and used_at is null
   order by decided_at desc nulls last
   limit 1;
  if found then
    return jsonb_build_object('ok', true, 'id', req.id, 'status', 'approved', 'reused', true,
      'amount', req.amount, 'price', greatest(0, coalesce(req.amount, 5) - 5), 'service', 5,
      'free_cv_credits', v_credits);
  end if;

  -- Per-item free access (CV / paid templates) is checked BEFORE the TrxID
  -- check, so a user with free items never has to pay.
  if not v_free then
    v_free := coalesce((rec.free_items ->> 'cv')::boolean, false)
           or coalesce((rec.free_items ->> 'templates')::boolean, false);
    if v_free then v_free_note := 'Free items granted by admin'; end if;
  end if;

  -- Free CV download credits: 1, 2, 3 … or -1 (all).
  if not v_free and v_credits <> 0 then
    v_free := true;
    v_use_credit := true;
    v_free_note := 'Free CV download credit';
  end if;

  if not v_free then
    -- A new request needs a valid bKash TrxID.
    if v_trx = '' then
      return jsonb_build_object('ok', false, 'error', 'payment_required');
    end if;
    if v_trx !~ '^[A-Z0-9]{6,30}$' then
      return jsonb_build_object('ok', false, 'error', 'invalid_trx');
    end if;

    -- Same TrxID can only be submitted once.
    if exists (select 1 from public.download_requests d where d.bkash_trx = v_trx)
       or exists (select 1 from public.premium_requests p where upper(p.bkash_trx) = v_trx) then
      return jsonb_build_object('ok', false, 'error', 'duplicate_trx');
    end if;
  end if;

  -- Simple rate limit: stop spam and bot floods (max 6 requests per 15 minutes).
  -- Free downloads (admin / free access / premium / credits) are not limited.
  if not v_free then
    select count(*) into v_recent
      from public.download_requests
     where user_id = v_uid and created_at > now() - interval '15 minutes';
    if v_recent >= 6 then
      return jsonb_build_object('ok', false, 'error', 'rate_limited');
    end if;
  end if;

  if v_free then
    v_amount := 0;
  else
    -- Server-side amount (client amount is never trusted).
    v_quote := public.calc_download_quote(p_template_id, p_design);
    if not coalesce((v_quote ->> 'valid')::boolean, false) then
      return jsonb_build_object('ok', false, 'error', 'invalid_template');
    end if;
    v_amount := (v_quote ->> 'total')::int;
  end if;

  begin
    if v_free then
      insert into public.download_requests
        (user_id, email, user_name, resume_name, template_name, amount, bkash_trx, bkash_from,
         status, admin_note, decided_at, decided_by)
      values
        (v_uid, v_email, v_name, v_resume, v_tpl, 0, nullif(v_trx, ''), v_from,
         'approved', v_free_note, now(), 'admin-free')
      returning * into req;
    else
      insert into public.download_requests (user_id, email, user_name, resume_name, template_name, amount, bkash_trx, bkash_from)
      values (v_uid, v_email, v_name, v_resume, v_tpl, v_amount, v_trx, v_from)
      returning * into req;
    end if;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'duplicate_trx');
  end;

  if v_use_credit and v_credits > 0 then
    update public.user_access
       set free_cv_credits = greatest(0, coalesce(free_cv_credits, 0) - 1)
     where user_id = v_uid;
    v_credits := greatest(0, v_credits - 1);
  end if;

  if v_free then
    return jsonb_build_object('ok', true, 'id', req.id, 'status', 'approved', 'reused', false,
      'amount', 0, 'price', 0, 'service', 0, 'free', true, 'free_cv_credits', v_credits);
  end if;

  return jsonb_build_object('ok', true, 'id', req.id, 'status', 'pending', 'reused', false,
    'amount', v_amount, 'price', v_amount - 5, 'service', 5, 'free_cv_credits', v_credits);
end;
$$;

-- 6) Letter download request: premium users download letters free too.
create or replace function public.request_letter_download(
  p_resume_name text,
  p_template_name text default null,
  p_template_id text default null,
  p_bkash_trx text default null,
  p_bkash_from text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  rec public.user_access;
  v_email text;
  v_name text;
  req public.download_requests;
  tpl public.letter_prices;
  v_resume text := left(coalesce(nullif(trim(p_resume_name), ''), 'Letter'), 120);
  v_tname text := left(coalesce(nullif(trim(p_template_name), ''), ''), 80);
  v_trx text := upper(regexp_replace(coalesce(p_bkash_trx, ''), '\s+', '', 'g'));
  v_from text := left(nullif(regexp_replace(coalesce(p_bkash_from, ''), '\s+', '', 'g'), ''), 20);
  v_price int;
  v_recent int := 0;
  v_auto boolean := false;
  v_free boolean := false;
  v_premium boolean := false;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'not_signed_in');
  end if;

  select u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', '')
    into v_email, v_name
    from auth.users u where u.id = v_uid;

  rec := public.sync_user_access(v_uid, v_email, v_name);
  v_premium := rec.premium_until is not null and rec.premium_until > now();
  v_free := coalesce(rec.free_access, false) or public.is_admin() or v_premium;

  if rec.status = 'blocked' then
    return jsonb_build_object('ok', false, 'error', 'blocked', 'status', 'blocked',
      'blocked_until', rec.blocked_until, 'reason', rec.reason);
  end if;

  if rec.status = 'restricted' then
    return jsonb_build_object('ok', false, 'error', 'restricted', 'status', 'restricted', 'reason', rec.reason);
  end if;

  select * into tpl from public.letter_prices where template_id = coalesce(p_template_id, '');
  if tpl.template_id is null then
    return jsonb_build_object('ok', false, 'error', 'invalid_template');
  end if;

  -- Application letters: fixed ৳20 total and no admin approval.
  -- Appointment letters: template price + ৳5 service and admin approval.
  v_auto := (tpl.kind = 'application');
  if v_auto then
    v_price := 20;
  else
    v_price := greatest(20, least(300, tpl.price)) + 5;
  end if;

  if not v_free then
    v_free := coalesce((rec.free_items ->> case when v_auto then 'application' else 'appointment' end)::boolean, false);
  end if;

  if not v_free then
    if v_trx = '' then
      return jsonb_build_object('ok', false, 'error', 'payment_required');
    end if;
    if v_trx !~ '^[A-Z0-9]{6,30}$' then
      return jsonb_build_object('ok', false, 'error', 'invalid_trx');
    end if;

    -- Same TrxID can only be submitted once.
    if exists (select 1 from public.download_requests d where d.bkash_trx = v_trx)
       or exists (select 1 from public.premium_requests p where upper(p.bkash_trx) = v_trx) then
      return jsonb_build_object('ok', false, 'error', 'duplicate_trx');
    end if;
  end if;

  -- Simple rate limit: max 6 requests per 15 minutes. Free downloads are not limited.
  if not v_free then
    select count(*) into v_recent
      from public.download_requests
     where user_id = v_uid and created_at > now() - interval '15 minutes';
    if v_recent >= 6 then
      return jsonb_build_object('ok', false, 'error', 'rate_limited');
    end if;
  end if;

  if v_free then
    v_price := 0;
  end if;

  begin
    if v_free then
      insert into public.download_requests
        (user_id, email, user_name, resume_name, template_name, amount, bkash_trx, bkash_from,
         status, admin_note, decided_at, decided_by)
      values
        (v_uid, v_email, v_name, v_resume, v_tname, 0, nullif(v_trx, ''), v_from,
         'approved', 'Free access granted by admin', now(), 'admin-free')
      returning * into req;
    elseif v_auto then
      insert into public.download_requests
        (user_id, email, user_name, resume_name, template_name, amount, bkash_trx, bkash_from,
         status, admin_note, decided_at, decided_by)
      values
        (v_uid, v_email, v_name, v_resume, v_tname, v_price, v_trx, v_from,
         'approved', 'Auto-approved — Application Letter', now(), 'auto')
      returning * into req;
    else
      insert into public.download_requests
        (user_id, email, user_name, resume_name, template_name, amount, bkash_trx, bkash_from)
      values
        (v_uid, v_email, v_name, v_resume, v_tname, v_price, v_trx, v_from)
      returning * into req;
    end if;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'duplicate_trx');
  end;

  if v_free then
    return jsonb_build_object('ok', true, 'id', req.id, 'status', 'approved', 'reused', false,
      'amount', 0, 'price', 0, 'service', 0, 'free', true, 'auto', true);
  end if;

  return jsonb_build_object('ok', true, 'id', req.id, 'status', req.status,
    'auto', v_auto, 'amount', v_price, 'price', v_price);
end;
$$;

-- 7) Admin: set free CV download credits (-1 = all CVs free, 0 = off, 1/2/3 = count)
create or replace function public.admin_set_free_cv_credits(
  p_user_id uuid,
  p_credits int default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_admin text := public.current_email();
  v_email text;
  v_credits int := greatest(-1, coalesce(p_credits, 0));
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  select u.email into v_email from auth.users u where u.id = p_user_id;
  if v_email is null then
    raise exception 'User not found';
  end if;

  insert into public.user_access (user_id, email, full_name, status, free_cv_credits, updated_at, updated_by)
  select u.id, u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
         'active', v_credits, now(), v_admin
    from auth.users u
   where u.id = p_user_id
  on conflict (user_id) do update
    set free_cv_credits = excluded.free_cv_credits,
        updated_at = now(),
        updated_by = v_admin;

  insert into public.admin_logs (admin_email, action, target_user_id, target_email, details)
  values (v_admin, 'set_free_cv_credits', p_user_id, v_email, jsonb_build_object('credits', v_credits));

  return jsonb_build_object('ok', true, 'user_id', p_user_id, 'free_cv_credits', v_credits);
end;
$$;

-- 8) Admin users list (adds free credits + premium expiry)
drop function if exists public.admin_list_users();

create or replace function public.admin_list_users()
returns table (
  user_id uuid,
  email text,
  full_name text,
  status text,
  blocked_until timestamptz,
  reason text,
  free_access boolean,
  free_items jsonb,
  free_cv_credits int,
  premium_until timestamptz,
  joined_at timestamptz,
  last_sign_in_at timestamptz,
  updated_at timestamptz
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
    case
      when ua.status = 'blocked' and ua.blocked_until is not null and ua.blocked_until <= now() then 'active'
      else coalesce(ua.status, 'active')
    end as status,
    case
      when ua.status = 'blocked' and (ua.blocked_until is null or ua.blocked_until > now()) then ua.blocked_until
      else null
    end as blocked_until,
    case
      when ua.status = 'blocked' and (ua.blocked_until is null or ua.blocked_until > now()) then coalesce(ua.reason, '')
      when ua.status = 'restricted' then coalesce(ua.reason, '')
      else ''
    end as reason,
    coalesce(ua.free_access, false) as free_access,
    coalesce(ua.free_items, '{}'::jsonb) as free_items,
    coalesce(ua.free_cv_credits, 0) as free_cv_credits,
    ua.premium_until,
    u.created_at as joined_at,
    u.last_sign_in_at,
    ua.updated_at
  from auth.users u
  left join public.user_access ua on ua.user_id = u.id
  order by
    case
      when ua.status = 'blocked' and (ua.blocked_until is null or ua.blocked_until > now()) then 0
      when ua.status = 'restricted' then 1
      else 2
    end,
    u.created_at desc;
end;
$$;

-- 9) Premium: public package list
create or replace function public.get_premium_packages()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'code', code, 'name', name, 'days', days, 'price', price, 'active', active, 'sort', sort
  ) order by sort, days), '[]'::jsonb)
  from public.premium_packages
  where active = true;
$$;

-- 10) Premium: user sends a bKash payment request
create or replace function public.request_premium(
  p_package_code text,
  p_bkash_trx text default null,
  p_bkash_from text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  rec public.user_access;
  pkg public.premium_packages;
  v_email text;
  v_name text;
  v_trx text := upper(regexp_replace(coalesce(p_bkash_trx, ''), '\s+', '', 'g'));
  v_from text := left(nullif(regexp_replace(coalesce(p_bkash_from, ''), '\s+', '', 'g'), ''), 20);
  v_recent int := 0;
  req public.premium_requests;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'not_signed_in');
  end if;

  select u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', '')
    into v_email, v_name
    from auth.users u where u.id = v_uid;

  rec := public.sync_user_access(v_uid, v_email, v_name);
  if rec.status = 'blocked' then
    return jsonb_build_object('ok', false, 'error', 'blocked', 'status', 'blocked',
      'blocked_until', rec.blocked_until, 'reason', rec.reason);
  end if;

  select * into pkg from public.premium_packages
   where code = coalesce(nullif(trim(p_package_code), ''), '') and active = true;
  if pkg.code is null then
    return jsonb_build_object('ok', false, 'error', 'invalid_package');
  end if;

  if v_trx = '' then
    return jsonb_build_object('ok', false, 'error', 'payment_required');
  end if;
  if v_trx !~ '^[A-Z0-9]{6,30}$' then
    return jsonb_build_object('ok', false, 'error', 'invalid_trx');
  end if;

  if exists (select 1 from public.premium_requests p where upper(p.bkash_trx) = v_trx)
     or exists (select 1 from public.download_requests d where upper(d.bkash_trx) = v_trx) then
    return jsonb_build_object('ok', false, 'error', 'duplicate_trx');
  end if;

  select count(*) into v_recent
    from public.premium_requests
   where user_id = v_uid and created_at > now() - interval '15 minutes';
  if v_recent >= 6 then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;

  begin
    insert into public.premium_requests
      (user_id, email, user_name, package_code, package_name, days, amount, bkash_trx, bkash_from)
    values
      (v_uid, v_email, v_name, pkg.code, pkg.name, pkg.days, pkg.price, v_trx, v_from)
    returning * into req;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'duplicate_trx');
  end;

  return jsonb_build_object('ok', true, 'id', req.id, 'status', 'pending',
    'amount', pkg.price, 'days', pkg.days, 'package_name', pkg.name);
end;
$$;

-- 11) Premium: poll the caller's own request
create or replace function public.get_my_premium_request(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public, auth
as $$
  select jsonb_build_object(
    'id', r.id, 'status', r.status, 'package_name', r.package_name, 'days', r.days,
    'amount', r.amount, 'admin_note', r.admin_note, 'created_at', r.created_at,
    'decided_at', r.decided_at, 'expires_at', r.expires_at
  )
  from public.premium_requests r
  where r.id = p_id and r.user_id = auth.uid();
$$;

-- 12) Admin: list premium requests
create or replace function public.admin_list_premium_requests(p_status text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, auth
as $$
declare
  v_out jsonb;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc), '[]'::jsonb)
    into v_out
    from (
      select r.*
      from public.premium_requests r
      where coalesce(nullif(trim(p_status), ''), null) is null or r.status = p_status
    ) x;
  return v_out;
end;
$$;

-- 13) Admin: accept or reject a premium payment request
create or replace function public.admin_decide_premium_request(
  p_id uuid,
  p_decision text,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_admin text := public.current_email();
  req public.premium_requests;
  v_base timestamptz;
  v_until timestamptz;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  select * into req from public.premium_requests where id = p_id for update;
  if req.id is null then
    raise exception 'Request not found';
  end if;
  if req.status <> 'pending' then
    raise exception 'Request already decided';
  end if;

  if p_decision = 'approved' then
    select premium_until into v_base from public.user_access where user_id = req.user_id;
    v_until := greatest(coalesce(v_base, now()), now()) + make_interval(days => req.days);

    insert into public.user_access (user_id, email, full_name, status, premium_until, updated_at, updated_by)
    select u.id, u.email,
           coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
           'active', v_until, now(), v_admin
      from auth.users u where u.id = req.user_id
    on conflict (user_id) do update
      set premium_until = excluded.premium_until,
          updated_at = now(),
          updated_by = v_admin;

    update public.premium_requests
       set status = 'approved', admin_note = p_note, decided_at = now(),
           decided_by = v_admin, expires_at = v_until
     where id = p_id;

    insert into public.admin_logs (admin_email, action, target_user_id, target_email, details)
    values (v_admin, 'approve_premium', req.user_id, req.email,
            jsonb_build_object('package', req.package_code, 'days', req.days, 'until', v_until));

    return jsonb_build_object('ok', true, 'status', 'approved', 'expires_at', v_until);
  elsif p_decision = 'rejected' then
    update public.premium_requests
       set status = 'rejected', admin_note = p_note, decided_at = now(), decided_by = v_admin
     where id = p_id;
    insert into public.admin_logs (admin_email, action, target_user_id, target_email, details)
    values (v_admin, 'reject_premium', req.user_id, req.email,
            jsonb_build_object('package', req.package_code));
    return jsonb_build_object('ok', true, 'status', 'rejected');
  else
    raise exception 'Invalid decision';
  end if;
end;
$$;

-- 13b) Admin: list every premium package (active and inactive)
create or replace function public.admin_list_premium_packages()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;
  return (
    select coalesce(jsonb_agg(to_jsonb(p) order by p.sort, p.days), '[]'::jsonb)
    from public.premium_packages p
  );
end;
$$;

-- 14) Admin: give premium directly (no payment) for 7d / 30d / 12m
create or replace function public.admin_grant_premium(
  p_user_id uuid,
  p_package_code text default '30d'
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_admin text := public.current_email();
  pkg public.premium_packages;
  v_email text;
  v_base timestamptz;
  v_until timestamptz;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  select * into pkg from public.premium_packages where code = coalesce(nullif(trim(p_package_code), ''), '');
  if pkg.code is null then
    raise exception 'Package not found';
  end if;

  select u.email into v_email from auth.users u where u.id = p_user_id;
  if v_email is null then
    raise exception 'User not found';
  end if;

  select premium_until into v_base from public.user_access where user_id = p_user_id;
  v_until := greatest(coalesce(v_base, now()), now()) + make_interval(days => pkg.days);

  insert into public.user_access (user_id, email, full_name, status, premium_until, updated_at, updated_by)
  select u.id, u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
         'active', v_until, now(), v_admin
    from auth.users u where u.id = p_user_id
  on conflict (user_id) do update
    set premium_until = excluded.premium_until,
        updated_at = now(),
        updated_by = v_admin;

  insert into public.admin_logs (admin_email, action, target_user_id, target_email, details)
  values (v_admin, 'grant_premium', p_user_id, v_email,
          jsonb_build_object('package', pkg.code, 'days', pkg.days, 'until', v_until));

  return jsonb_build_object('ok', true, 'user_id', p_user_id, 'premium_until', v_until, 'package', pkg.code);
end;
$$;

-- 15) Admin: edit a premium package price / active state
create or replace function public.admin_update_premium_package(
  p_code text,
  p_price int,
  p_active boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_admin text := public.current_email();
  v_code text := coalesce(nullif(trim(p_code), ''), '');
  v_price int := greatest(1, least(100000, coalesce(p_price, 0)));
  pkg public.premium_packages;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  update public.premium_packages
     set price = v_price, active = coalesce(p_active, true), updated_at = now()
   where code = v_code
  returning * into pkg;
  if pkg.code is null then
    raise exception 'Package not found';
  end if;

  insert into public.admin_logs (admin_email, action, details)
  values (v_admin, 'update_premium_package',
          jsonb_build_object('code', pkg.code, 'price', pkg.price, 'active', pkg.active));

  return jsonb_build_object('ok', true, 'code', pkg.code, 'price', pkg.price, 'active', pkg.active);
end;
$$;

-- 16) Grants
revoke all on function public.get_my_access() from public, anon;
grant execute on function public.get_my_access() to authenticated;
revoke all on function public.request_download(text, text, text, jsonb, text, text) from public, anon;
grant execute on function public.request_download(text, text, text, jsonb, text, text) to authenticated;
revoke all on function public.request_letter_download(text, text, text, text, text) from public, anon;
grant execute on function public.request_letter_download(text, text, text, text, text) to authenticated;
revoke all on function public.admin_list_users() from public, anon;
grant execute on function public.admin_list_users() to authenticated;
revoke all on function public.admin_set_free_cv_credits(uuid, int) from public, anon;
grant execute on function public.admin_set_free_cv_credits(uuid, int) to authenticated;
revoke all on function public.get_premium_packages() from public;
grant execute on function public.get_premium_packages() to anon, authenticated;
revoke all on function public.request_premium(text, text, text) from public, anon;
grant execute on function public.request_premium(text, text, text) to authenticated;
revoke all on function public.get_my_premium_request(uuid) from public, anon;
grant execute on function public.get_my_premium_request(uuid) to authenticated;
revoke all on function public.admin_list_premium_requests(text) from public, anon;
grant execute on function public.admin_list_premium_requests(text) to authenticated;
revoke all on function public.admin_list_premium_packages() from public, anon;
grant execute on function public.admin_list_premium_packages() to authenticated;
revoke all on function public.admin_decide_premium_request(uuid, text, text) from public, anon;
grant execute on function public.admin_decide_premium_request(uuid, text, text) to authenticated;
revoke all on function public.admin_grant_premium(uuid, text) from public, anon;
grant execute on function public.admin_grant_premium(uuid, text) to authenticated;
revoke all on function public.admin_update_premium_package(text, int, boolean) from public, anon;
grant execute on function public.admin_update_premium_package(text, int, boolean) to authenticated;

notify pgrst, 'reload schema';

-- 17) Prices for all 1,700 CV templates (30–300 taka by design value:
--     category base + layout bonus — same formula as js/pricing.js)
alter table public.template_prices drop constraint if exists template_prices_price_check;
alter table public.template_prices add constraint template_prices_price_check check (price between 30 and 300);

-- 200 original templates
insert into public.template_prices (template_id, price, archetype, base_font, category) values
  ('aurora', 130, 'sidebar-left', 'inter', 'modern'),
  ('indigo-wave', 152, 'banner-split', 'plusjakarta', 'modern'),
  ('cobalt', 130, 'sidebar-right', 'librebaskerville', 'modern'),
  ('prism', 118, 'minimal-teal', 'spacegrotesk', 'modern'),
  ('slate', 122, 'classic-boxed', 'merriweather', 'modern'),
  ('nova', 136, 'timeline', 'poppins', 'modern'),
  ('vivid', 152, 'banner-split', 'outfit', 'modern'),
  ('lumen', 110, 'ats-pure', 'robotoslab', 'modern'),
  ('halo', 118, 'europass', 'ibmplex', 'modern'),
  ('apex', 126, 'bd-table', 'lora', 'modern'),
  ('orbit', 130, 'sidebar-right', 'montserrat', 'modern'),
  ('zenith', 146, 'banner-bd', 'manrope', 'modern'),
  ('drift', 118, 'minimal-teal', 'jetbrains', 'modern'),
  ('spectrum', 140, 'sidebar-bars', 'sourcesans', 'modern'),
  ('flux', 136, 'timeline', 'cormorant', 'modern'),
  ('nebula', 130, 'sidebar-left', 'dmsans', 'modern'),
  ('lattice-pro', 100, 'classic-boxed', 'playfair', 'professional'),
  ('corporate', 104, 'bd-table', 'inter', 'professional'),
  ('sterling', 124, 'banner-bd', 'plusjakarta', 'professional'),
  ('stockholm', 108, 'sidebar-left', 'librebaskerville', 'professional'),
  ('executive-line', 124, 'banner-bd', 'spacegrotesk', 'professional'),
  ('meridian', 104, 'bd-table', 'merriweather', 'professional'),
  ('vertex', 108, 'sidebar-right', 'poppins', 'professional'),
  ('portfolio-pro', 96, 'minimal-teal', 'outfit', 'professional'),
  ('classic-pro', 100, 'classic-boxed', 'robotoslab', 'professional'),
  ('summit', 124, 'banner-bd', 'ibmplex', 'professional'),
  ('chancery', 100, 'classic-boxed', 'lora', 'professional'),
  ('ledger', 104, 'bd-table', 'montserrat', 'professional'),
  ('regent', 108, 'sidebar-left', 'manrope', 'professional'),
  ('broadstreet', 124, 'banner-bd', 'jetbrains', 'professional'),
  ('whitespace', 42, 'ats-pure', 'sourcesans', 'minimal'),
  ('quill', 54, 'classic-boxed', 'cormorant', 'minimal'),
  ('muse', 50, 'minimal-teal', 'dmsans', 'minimal'),
  ('plain-mark', 42, 'ats-pure', 'playfair', 'minimal'),
  ('paper', 54, 'classic-boxed', 'inter', 'minimal'),
  ('ink', 42, 'ats-pure', 'plusjakarta', 'minimal'),
  ('quiet', 62, 'sidebar-left', 'librebaskerville', 'minimal'),
  ('serif', 50, 'europass', 'spacegrotesk', 'minimal'),
  ('air', 42, 'ats-pure', 'merriweather', 'minimal'),
  ('calm', 50, 'minimal-teal', 'poppins', 'minimal'),
  ('stone', 54, 'classic-boxed', 'outfit', 'minimal'),
  ('leaf', 62, 'sidebar-left', 'robotoslab', 'minimal'),
  ('sunset-pop', 183, 'minimal-teal', 'ibmplex', 'creative'),
  ('aurora-pop', 217, 'banner-split', 'lora', 'creative'),
  ('funky-bunch', 205, 'sidebar-bars', 'montserrat', 'creative'),
  ('palette', 195, 'sidebar-right', 'manrope', 'creative'),
  ('bold-studio', 217, 'banner-split', 'jetbrains', 'creative'),
  ('mosaic', 201, 'timeline', 'sourcesans', 'creative'),
  ('confetti', 217, 'banner-split', 'cormorant', 'creative'),
  ('bauhaus', 205, 'sidebar-bars', 'dmsans', 'creative'),
  ('inkwell', 187, 'classic-boxed', 'playfair', 'creative'),
  ('collage', 201, 'timeline', 'inter', 'creative'),
  ('wavelength', 217, 'banner-split', 'plusjakarta', 'creative'),
  ('neon-mint', 195, 'sidebar-right', 'librebaskerville', 'creative'),
  ('boardroom', 286, 'banner-bd', 'spacegrotesk', 'executive'),
  ('capstone', 266, 'bd-table', 'merriweather', 'executive'),
  ('director', 282, 'sidebar-dark', 'poppins', 'executive'),
  ('c-suite', 258, 'europass', 'outfit', 'executive'),
  ('legacy', 262, 'classic-boxed', 'robotoslab', 'executive'),
  ('chairman', 286, 'banner-bd', 'ibmplex', 'executive'),
  ('titan', 282, 'sidebar-dark', 'lora', 'executive'),
  ('pinnacle', 262, 'classic-boxed', 'montserrat', 'executive'),
  ('chancellor', 258, 'europass', 'manrope', 'executive'),
  ('magnate', 266, 'bd-table', 'jetbrains', 'executive'),
  ('fresh-grad', 63, 'minimal-teal', 'sourcesans', 'student'),
  ('campus-launch', 75, 'sidebar-left', 'cormorant', 'student'),
  ('newcomer', 81, 'timeline', 'dmsans', 'student'),
  ('intern', 55, 'ats-pure', 'playfair', 'student'),
  ('first-step', 67, 'classic-boxed', 'inter', 'student'),
  ('fresher', 75, 'sidebar-left', 'plusjakarta', 'student'),
  ('launchpad', 81, 'timeline', 'librebaskerville', 'student'),
  ('deans-list', 67, 'classic-boxed', 'spacegrotesk', 'student'),
  ('junior', 63, 'minimal-teal', 'merriweather', 'student'),
  ('pathfinder', 75, 'sidebar-left', 'poppins', 'student'),
  ('bright-start', 55, 'ats-pure', 'outfit', 'student'),
  ('campus-pro', 91, 'banner-bd', 'robotoslab', 'student'),
  ('scholar', 133, 'europass', 'ibmplex', 'academic'),
  ('researcher', 137, 'classic-boxed', 'lora', 'academic'),
  ('thesis', 141, 'bd-table', 'montserrat', 'academic'),
  ('dissertation', 137, 'classic-boxed', 'manrope', 'academic'),
  ('laureate', 133, 'europass', 'jetbrains', 'academic'),
  ('fellow', 145, 'sidebar-left', 'sourcesans', 'academic'),
  ('monograph', 141, 'bd-table', 'cormorant', 'academic'),
  ('syllabus', 137, 'classic-boxed', 'dmsans', 'academic'),
  ('tenure', 133, 'europass', 'playfair', 'academic'),
  ('citation', 125, 'ats-pure', 'inter', 'academic'),
  ('pure-ats', 30, 'ats-pure', 'plusjakarta', 'ats'),
  ('robot-ready', 30, 'ats-table', 'librebaskerville', 'ats'),
  ('bullet-proof', 42, 'classic-boxed', 'spacegrotesk', 'ats'),
  ('clear-text', 30, 'ats-pure', 'merriweather', 'ats'),
  ('keyword-pro', 30, 'ats-pure', 'poppins', 'ats'),
  ('recruiter', 42, 'classic-boxed', 'outfit', 'ats'),
  ('simple-scan', 30, 'ats-pure', 'robotoslab', 'ats'),
  ('plain-pro', 30, 'ats-table', 'ibmplex', 'ats'),
  ('fast-parse', 30, 'ats-pure', 'lora', 'ats'),
  ('core-ats', 30, 'ats-table', 'montserrat', 'ats'),
  ('applicant', 30, 'ats-pure', 'manrope', 'ats'),
  ('talent-scan', 42, 'classic-boxed', 'jetbrains', 'ats'),
  ('career-plain', 30, 'ats-pure', 'sourcesans', 'ats'),
  ('std-resume', 30, 'ats-table', 'cormorant', 'ats'),
  ('vertex-wave', 130, 'sidebar-left', 'dmsans', 'modern'),
  ('pulse', 136, 'timeline', 'playfair', 'modern'),
  ('beacon', 152, 'banner-split', 'inter', 'modern'),
  ('horizon', 118, 'minimal-teal', 'plusjakarta', 'modern'),
  ('quartz', 130, 'sidebar-right', 'librebaskerville', 'modern'),
  ('signal', 110, 'ats-pure', 'spacegrotesk', 'modern'),
  ('canvas-pro', 152, 'banner-split', 'merriweather', 'modern'),
  ('glacier', 118, 'europass', 'poppins', 'modern'),
  ('kinetic', 140, 'sidebar-bars', 'outfit', 'modern'),
  ('lucid', 122, 'classic-boxed', 'robotoslab', 'modern'),
  ('modular', 136, 'timeline', 'ibmplex', 'modern'),
  ('northstar', 130, 'sidebar-left', 'lora', 'modern'),
  ('polaris', 118, 'europass', 'montserrat', 'modern'),
  ('stripe-line', 126, 'bd-table', 'manrope', 'modern'),
  ('aldgate', 100, 'classic-boxed', 'jetbrains', 'professional'),
  ('archway', 104, 'bd-table', 'sourcesans', 'professional'),
  ('barrister', 124, 'banner-bd', 'cormorant', 'professional'),
  ('cambridge', 100, 'classic-boxed', 'dmsans', 'professional'),
  ('cardinal', 108, 'sidebar-left', 'playfair', 'professional'),
  ('charter', 96, 'europass', 'inter', 'professional'),
  ('civic', 104, 'bd-table', 'plusjakarta', 'professional'),
  ('clarendon', 100, 'classic-boxed', 'librebaskerville', 'professional'),
  ('concord', 124, 'banner-bd', 'spacegrotesk', 'professional'),
  ('cornwall', 108, 'sidebar-right', 'merriweather', 'professional'),
  ('guildhall', 100, 'classic-boxed', 'poppins', 'professional'),
  ('harvard-line', 124, 'banner-bd', 'outfit', 'professional'),
  ('jubilee', 104, 'bd-table', 'robotoslab', 'professional'),
  ('kensington', 108, 'sidebar-left', 'ibmplex', 'professional'),
  ('cotton', 42, 'ats-pure', 'lora', 'minimal'),
  ('dawn', 50, 'minimal-teal', 'montserrat', 'minimal'),
  ('fern', 54, 'classic-boxed', 'manrope', 'minimal'),
  ('linen', 50, 'europass', 'jetbrains', 'minimal'),
  ('mist', 42, 'ats-pure', 'sourcesans', 'minimal'),
  ('nordic', 62, 'sidebar-left', 'cormorant', 'minimal'),
  ('pebble', 54, 'classic-boxed', 'dmsans', 'minimal'),
  ('reed', 50, 'europass', 'playfair', 'minimal'),
  ('sage', 50, 'minimal-teal', 'inter', 'minimal'),
  ('still', 42, 'ats-pure', 'plusjakarta', 'minimal'),
  ('timber', 54, 'classic-boxed', 'librebaskerville', 'minimal'),
  ('willow', 62, 'sidebar-left', 'spacegrotesk', 'minimal'),
  ('artisan', 217, 'banner-split', 'merriweather', 'creative'),
  ('brushline', 183, 'minimal-teal', 'poppins', 'creative'),
  ('chroma', 205, 'sidebar-bars', 'outfit', 'creative'),
  ('doodle', 201, 'timeline', 'robotoslab', 'creative'),
  ('fresco', 187, 'classic-boxed', 'ibmplex', 'creative'),
  ('graffiti', 217, 'banner-split', 'lora', 'creative'),
  ('kairos', 195, 'sidebar-right', 'montserrat', 'creative'),
  ('lumen-pop', 201, 'timeline', 'manrope', 'creative'),
  ('mandala', 195, 'sidebar-left', 'jetbrains', 'creative'),
  ('papier', 183, 'europass', 'sourcesans', 'creative'),
  ('retro-print', 211, 'banner-bd', 'cormorant', 'creative'),
  ('studio-noir', 207, 'sidebar-dark', 'dmsans', 'creative'),
  ('boardroom-elite', 286, 'banner-bd', 'playfair', 'executive'),
  ('chair', 282, 'sidebar-dark', 'inter', 'executive'),
  ('chief', 258, 'europass', 'plusjakarta', 'executive'),
  ('echelon', 266, 'bd-table', 'librebaskerville', 'executive'),
  ('emeritus', 262, 'classic-boxed', 'spacegrotesk', 'executive'),
  ('grandee', 286, 'banner-bd', 'merriweather', 'executive'),
  ('helmsman', 270, 'sidebar-left', 'poppins', 'executive'),
  ('mandarin', 258, 'europass', 'outfit', 'executive'),
  ('premier', 266, 'bd-table', 'robotoslab', 'executive'),
  ('sovereign', 262, 'classic-boxed', 'ibmplex', 'executive'),
  ('apprentice', 67, 'classic-boxed', 'lora', 'student'),
  ('campus-ace', 63, 'minimal-teal', 'montserrat', 'student'),
  ('coed', 55, 'ats-pure', 'manrope', 'student'),
  ('college-pro', 75, 'sidebar-left', 'jetbrains', 'student'),
  ('freshman', 81, 'timeline', 'sourcesans', 'student'),
  ('grad-launch', 63, 'minimal-teal', 'cormorant', 'student'),
  ('headstart', 55, 'ats-pure', 'dmsans', 'student'),
  ('junior-pro', 91, 'banner-bd', 'playfair', 'student'),
  ('major', 67, 'classic-boxed', 'inter', 'student'),
  ('next-step', 75, 'sidebar-left', 'plusjakarta', 'student'),
  ('rookie', 81, 'timeline', 'librebaskerville', 'student'),
  ('scholar-start', 63, 'europass', 'spacegrotesk', 'student'),
  ('trainee', 55, 'ats-table', 'merriweather', 'student'),
  ('uni-starter', 67, 'classic-boxed', 'poppins', 'student'),
  ('citation-pro', 137, 'classic-boxed', 'outfit', 'academic'),
  ('dissertation-pro', 141, 'bd-table', 'robotoslab', 'academic'),
  ('lecturer', 133, 'europass', 'ibmplex', 'academic'),
  ('postdoc', 145, 'sidebar-left', 'lora', 'academic'),
  ('professor', 137, 'classic-boxed', 'montserrat', 'academic'),
  ('publication', 141, 'bd-table', 'manrope', 'academic'),
  ('research-pro', 133, 'europass', 'jetbrains', 'academic'),
  ('scholar-pro', 137, 'classic-boxed', 'sourcesans', 'academic'),
  ('thesis-pro', 125, 'ats-pure', 'cormorant', 'academic'),
  ('university', 133, 'europass', 'dmsans', 'academic'),
  ('ats-essential', 30, 'ats-pure', 'playfair', 'ats'),
  ('ats-first', 30, 'ats-table', 'inter', 'ats'),
  ('ats-ready', 30, 'ats-pure', 'plusjakarta', 'ats'),
  ('ats-standard', 30, 'ats-table', 'librebaskerville', 'ats'),
  ('ats-select', 30, 'ats-pure', 'spacegrotesk', 'ats'),
  ('ats-simple', 30, 'ats-pure', 'merriweather', 'ats'),
  ('ats-smart', 30, 'ats-pure', 'poppins', 'ats'),
  ('ats-sure', 42, 'classic-boxed', 'outfit', 'ats'),
  ('ats-trust', 30, 'ats-table', 'robotoslab', 'ats'),
  ('clean-track', 30, 'ats-pure', 'ibmplex', 'ats'),
  ('hire-ready', 42, 'classic-boxed', 'lora', 'ats'),
  ('plain-scan', 30, 'ats-pure', 'montserrat', 'ats'),
  ('resume-base', 30, 'ats-table', 'manrope', 'ats'),
  ('scan-pro', 30, 'ats-pure', 'jetbrains', 'ats')
on conflict (template_id) do update
  set price = excluded.price,
      archetype = excluded.archetype,
      base_font = excluded.base_font,
      category = excluded.category;

-- 500 named templates (js/templates-extra.js) — same formula as js/pricing.js
with adj(a, ai) as (
  select * from unnest(array['Aurel','Bold','Civic','Dawn','Elite','Grand','Halo','Ivy','Jade','Keen','Lumen','Mint','Noble','Onyx','Prime','Quill','Rise','Swift','Trust','Urban','Vista','Wave','Zen','Apex','Focus']) with ordinality as t(a, ai)
),
noun(n, ni) as (
  select * from unnest(array['Pro','Edge','Line','Craft','Frame','Grid','Path','Point','Works','Lab','Space','View','Star','Core','Flow','Form','Shift','Desk','Zone','Hub']) with ordinality as t(n, ni)
),
cats(c, ci) as (
  select * from unnest(array['modern','professional','minimal','creative','executive','student','academic','ats']) with ordinality as t(c, ci)
),
archs(a, ai) as (
  select * from unnest(array['sidebar-left','sidebar-right','minimal-teal','classic-boxed','timeline','banner-bd','banner-split','sidebar-bars','sidebar-dark','europass','bd-table','ats-pure','ats-table']) with ordinality as t(a, ai)
),
fonts(ft, fni) as (
  select * from unnest(array['inter','poppins','montserrat','dmsans','spacegrotesk','ibmplex','sourcesans','plusjakarta','outfit','manrope','playfair','merriweather','lora','cormorant','librebaskerville','robotoslab','jetbrains']) with ordinality as t(ft, fni)
),
g as (
  select i,
    (select a from adj where ai = (i % 25) + 1) as adjw,
    (select n from noun where ni = ((i / 25) % 20) + 1) as nounw,
    (select c from cats where ci = (i % 8) + 1) as cat,
    (select a from archs where ai = ((i * 5) % 13) + 1) as arch,
    (select ft from fonts where fni = ((((200 + i) * 7) % 17) + 1)) as font
  from generate_series(0, 499) as i
),
calc as (
  select
    'en-' || lower(regexp_replace(adjw || ' ' || nounw, '[^A-Za-z0-9]+', '-', 'g')) as template_id,
    least(300, greatest(30,
      (case cat when 'ats' then 30 when 'minimal' then 42 when 'student' then 55 when 'professional' then 88 when 'modern' then 110 when 'academic' then 125 when 'creative' then 175 when 'executive' then 250 end)
      + (case arch when 'ats-pure' then 0 when 'ats-table' then 0 when 'europass' then 8 when 'minimal-teal' then 8 when 'classic-boxed' then 12 when 'bd-table' then 16 when 'sidebar-left' then 20 when 'sidebar-right' then 20 when 'timeline' then 26 when 'sidebar-bars' then 30 when 'sidebar-dark' then 32 when 'banner-bd' then 36 when 'banner-split' then 42 end)
    )) as price,
    arch, font, cat
  from g
)
insert into public.template_prices (template_id, price, archetype, base_font, category)
select template_id, price, arch, font, cat from calc
on conflict (template_id) do update
  set price = excluded.price,
      archetype = excluded.archetype,
      base_font = excluded.base_font,
      category = excluded.category;

-- 1,000 BD-person templates (js/templates-extra2.js: Bangladeshi names, companies, serial text)
with firsts(f, fi) as (
  select * from unnest(array['Arif','Rahim','Karim','Nadia','Farhana','Tanvir','Sajid','Mim','Nusrat','Shakib','Mahmud','Sabbir','Imran','Rashed','Jannat','Ayesha','Fahim','Rakib','Sumaiya','Tahsin','Mehedi','Nazmul','Rezaul','Sahana','Tariq','Ullash','Wahid','Yasin','Zubair','Anika','Bappy','Chandan','Delwar','Ehsan','Faria','Golam','Habib','Ishita','Jamil','Kamrul','Liton','Mazhar','Nadim','Obayed','Parvez','Quddus','Rafiq','Shafiq','Tania','Utpal']) with ordinality as t(f, fi)
),
lasts(l, li) as (
  select * from unnest(array['Hasan','Hossain','Islam','Rahman','Ahmed','Chowdhury','Khan','Sarker','Mia','Uddin','Akter','Khatun','Ali','Alam','Mahbub','Siddique','Talukder','Bhuiyan','Mondal','Sheikh']) with ordinality as t(l, li)
),
cats(c, ci) as (
  select * from unnest(array['modern','professional','minimal','creative','executive','student','academic','ats']) with ordinality as t(c, ci)
),
archs(a, ai) as (
  select * from unnest(array['sidebar-left','sidebar-right','minimal-teal','classic-boxed','timeline','banner-bd','banner-split','sidebar-bars','sidebar-dark','europass','bd-table','ats-pure','ats-table']) with ordinality as t(a, ai)
),
fonts(ft, fni) as (
  select * from unnest(array['inter','poppins','montserrat','dmsans','spacegrotesk','ibmplex','sourcesans','plusjakarta','outfit','manrope','playfair','merriweather','lora','cormorant','librebaskerville','robotoslab','jetbrains']) with ordinality as t(ft, fni)
),
g as (
  select i,
    (select f from firsts where fi = (i % 50) + 1) as first_name,
    (select l from lasts where li = ((i / 50) % 20) + 1) as last_name,
    (select c from cats where ci = (i % 8) + 1) as cat,
    (select a from archs where ai = (((i * 5) + 3) % 13) + 1) as arch,
    (select ft from fonts where fni = ((((700 + i) * 7) % 17) + 1)) as font
  from generate_series(0, 999) as i
),
calc as (
  select
    'bd-' || lower(regexp_replace(first_name || '-' || last_name, '[^A-Za-z0-9]+', '-', 'g')) as template_id,
    least(300, greatest(30,
      (case cat when 'ats' then 30 when 'minimal' then 42 when 'student' then 55 when 'professional' then 88 when 'modern' then 110 when 'academic' then 125 when 'creative' then 175 when 'executive' then 250 end)
      + (case arch when 'ats-pure' then 0 when 'ats-table' then 0 when 'europass' then 8 when 'minimal-teal' then 8 when 'classic-boxed' then 12 when 'bd-table' then 16 when 'sidebar-left' then 20 when 'sidebar-right' then 20 when 'timeline' then 26 when 'sidebar-bars' then 30 when 'sidebar-dark' then 32 when 'banner-bd' then 36 when 'banner-split' then 42 end)
    )) as price,
    arch, font, cat
  from g
)
insert into public.template_prices (template_id, price, archetype, base_font, category)
select template_id, price, arch, font, cat from calc
on conflict (template_id) do update
  set price = excluded.price,
      archetype = excluded.archetype,
      base_font = excluded.base_font,
      category = excluded.category;

notify pgrst, 'reload schema';

-- 18) Price comes only from template_prices; client design JSON is ignored
create or replace function public.calc_download_quote(p_template_id text, p_design jsonb default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  tpl public.template_prices;
  v_price int;
begin
  -- The price comes ONLY from public.template_prices. The client design JSON
  -- (archetype, font, photoShow, extraSections ...) is ignored, so design
  -- changes made in the browser never change the amount.
  select * into tpl from public.template_prices where template_id = coalesce(p_template_id, '');
  if tpl.template_id is null then
    return jsonb_build_object('valid', false, 'error', 'invalid_template');
  end if;

  v_price := greatest(30, least(300, tpl.price));

  return jsonb_build_object(
    'valid', true,
    'template_id', tpl.template_id,
    'price', v_price,
    'service', 5,
    'total', v_price + 5
  );
end;
$$;

notify pgrst, 'reload schema';

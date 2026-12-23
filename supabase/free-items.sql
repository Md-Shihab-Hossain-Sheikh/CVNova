-- ============================================================
-- CVNova — Per-item free access (paid templates, CV, appointment/application letters)
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent). Only needed for installs that already ran
-- setup.sql before this feature existed. Fresh installs get it from setup.sql.
--
-- What it adds:
--   user_access.free_items = {"cv":true,"templates":true,"appointment":true,"application":true}
--   Admin (is_admin) always gets every CV and letter free.
--   Admin can give any user ID (or email) free CV, paid templates, appointment
--   letter, application letter — all or just some — from the admin panel Users tab.
-- ============================================================

alter table public.user_access add column if not exists free_access boolean not null default false;
alter table public.user_access add column if not exists free_items jsonb not null default '{}'::jsonb;

-- Current user's access (includes free items; admin is always free).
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
    'free_access', (coalesce(rec.free_access, false) or v_is_admin),
    'free_items', case when v_is_admin
      then '{"cv":true,"templates":true,"appointment":true,"application":true}'::jsonb
      else coalesce(rec.free_items, '{}'::jsonb) end,
    'is_admin', v_is_admin,
    'pending_requests', v_pending,
    'server_now', now()
  );
end;
$$;

-- CV download request: free when admin, all-free, free CV or free templates.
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
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'not_signed_in');
  end if;

  select u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', '')
    into v_email, v_name
    from auth.users u where u.id = v_uid;

  rec := public.sync_user_access(v_uid, v_email, v_name);
  v_free := coalesce(rec.free_access, false) or public.is_admin();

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
      'amount', req.amount, 'price', greatest(0, coalesce(req.amount, 5) - 5), 'service', 5);
  end if;

  -- Per-item free access (CV / paid templates) is checked BEFORE the TrxID
  -- check, so a user with free items never has to pay.
  if not v_free then
    v_free := coalesce((rec.free_items ->> 'cv')::boolean, false)
           or coalesce((rec.free_items ->> 'templates')::boolean, false);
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
    if exists (select 1 from public.download_requests d where d.bkash_trx = v_trx) then
      return jsonb_build_object('ok', false, 'error', 'duplicate_trx');
    end if;
  end if;

  -- Simple rate limit: stop spam and bot floods (max 6 requests per 15 minutes).
  -- Free downloads (admin / free access) are not limited.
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
         'approved', 'Free access granted by admin', now(), 'admin-free')
      returning * into req;
    else
      insert into public.download_requests (user_id, email, user_name, resume_name, template_name, amount, bkash_trx, bkash_from)
      values (v_uid, v_email, v_name, v_resume, v_tpl, v_amount, v_trx, v_from)
      returning * into req;
    end if;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'duplicate_trx');
  end;

  if v_free then
    return jsonb_build_object('ok', true, 'id', req.id, 'status', 'approved', 'reused', false,
      'amount', 0, 'price', 0, 'service', 0, 'free', true);
  end if;

  return jsonb_build_object('ok', true, 'id', req.id, 'status', 'pending', 'reused', false,
    'amount', v_amount, 'price', v_amount - 5, 'service', 5);
end;
$$;

-- Admin users list (adds free_items to the result).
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

-- Admin: give or take away all-free access.
create or replace function public.admin_grant_free_access(
  p_user_id uuid,
  p_free boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_admin text := public.current_email();
  v_email text;
  v_free boolean := coalesce(p_free, false);
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  if p_user_id = auth.uid() then
    -- allow admin to grant themselves too; no restriction
    null;
  end if;

  select u.email into v_email from auth.users u where u.id = p_user_id;
  if v_email is null then
    raise exception 'User not found';
  end if;

  insert into public.user_access (user_id, email, full_name, status, free_access, free_items, updated_at, updated_by)
  select u.id, u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
         'active', v_free,
         case when v_free then '{"cv":true,"templates":true,"appointment":true,"application":true}'::jsonb else '{}'::jsonb end,
         now(), v_admin
    from auth.users u
   where u.id = p_user_id
  on conflict (user_id) do update
    set free_access = excluded.free_access,
        free_items = excluded.free_items,
        updated_at = now(),
        updated_by = v_admin;

  insert into public.admin_logs (admin_email, action, target_user_id, target_email, details)
  values (v_admin, 'grant_free_access', p_user_id, v_email,
          jsonb_build_object('free_access', v_free));

  return jsonb_build_object('ok', true, 'user_id', p_user_id, 'free_access', v_free);
end;
$$;

-- Admin: set individual free items for any user ID.
create or replace function public.admin_set_free_items(
  p_user_id uuid,
  p_items jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_admin text := public.current_email();
  v_email text;
  v_items jsonb;
  v_all boolean;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  select u.email into v_email from auth.users u where u.id = p_user_id;
  if v_email is null then
    raise exception 'User not found';
  end if;

  v_items := jsonb_build_object(
    'cv', coalesce((p_items ->> 'cv')::boolean, false),
    'templates', coalesce((p_items ->> 'templates')::boolean, false),
    'appointment', coalesce((p_items ->> 'appointment')::boolean, false),
    'application', coalesce((p_items ->> 'application')::boolean, false)
  );
  v_all := coalesce((v_items ->> 'cv')::boolean, false)
       and coalesce((v_items ->> 'templates')::boolean, false)
       and coalesce((v_items ->> 'appointment')::boolean, false)
       and coalesce((v_items ->> 'application')::boolean, false);

  insert into public.user_access (user_id, email, full_name, status, free_access, free_items, updated_at, updated_by)
  select u.id, u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
         'active', v_all, v_items, now(), v_admin
    from auth.users u
   where u.id = p_user_id
  on conflict (user_id) do update
    set free_access = excluded.free_access,
        free_items = excluded.free_items,
        updated_at = now(),
        updated_by = v_admin;

  insert into public.admin_logs (admin_email, action, target_user_id, target_email, details)
  values (v_admin, 'set_free_items', p_user_id, v_email, v_items);

  return jsonb_build_object('ok', true, 'user_id', p_user_id, 'free_access', v_all, 'free_items', v_items);
end;
$$;

-- Letter download request: free when admin, all-free or that letter type is free.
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
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'not_signed_in');
  end if;

  select u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', '')
    into v_email, v_name
    from auth.users u where u.id = v_uid;

  rec := public.sync_user_access(v_uid, v_email, v_name);
  v_free := coalesce(rec.free_access, false) or public.is_admin();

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
    if exists (select 1 from public.download_requests d where d.bkash_trx = v_trx) then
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

revoke all on function public.admin_set_free_items(uuid, jsonb) from public, anon;
grant execute on function public.admin_set_free_items(uuid, jsonb) to authenticated;
revoke all on function public.get_my_access() from public, anon;
grant execute on function public.get_my_access() to authenticated;
revoke all on function public.request_download(text, text, text, jsonb, text, text) from public, anon;
grant execute on function public.request_download(text, text, text, jsonb, text, text) to authenticated;
revoke all on function public.admin_list_users() from public, anon;
grant execute on function public.admin_list_users() to authenticated;
revoke all on function public.admin_grant_free_access(uuid, boolean) from public, anon;
grant execute on function public.admin_grant_free_access(uuid, boolean) to authenticated;
revoke all on function public.request_letter_download(text, text, text, text, text) from public, anon;
grant execute on function public.request_letter_download(text, text, text, text, text) to authenticated;

notify pgrst, 'reload schema';

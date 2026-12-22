-- ============================================================
-- CVNova — One-time clean-download tokens (paid downloads)
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent). You can also re-run supabase/setup.sql.
--
-- How it works:
--   1. Admin approves a paid download (admin_decide_request).
--   2. complete_download() marks the request used and returns a random
--      one-time token. Only its SHA-256 hash is stored, for 15 minutes.
--   3. The browser must send the token to redeem_download_token() before it
--      builds the clean (no watermark) PDF. The token is marked used at that
--      moment, so it works once. Used, expired or unknown tokens fail.
--   Free downloads never use tokens: their PDF is always watermarked.
-- ============================================================

create table if not exists public.download_tokens (
  token_hash text primary key,
  request_id uuid not null references public.download_requests(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz
);

create index if not exists download_tokens_request_idx on public.download_tokens (request_id);
create index if not exists download_tokens_user_idx on public.download_tokens (user_id, created_at desc);

alter table public.download_tokens enable row level security;
revoke all on public.download_tokens from anon, authenticated;

-- Marks an approved request as used and issues ONE one-time token for the
-- clean PDF. Re-checks access before allowing the download.
create or replace function public.complete_download(p_id uuid)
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
  v_token text;
  v_expires timestamptz := now() + interval '15 minutes';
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

  if rec.status = 'restricted' then
    return jsonb_build_object('ok', false, 'error', 'restricted', 'status', 'restricted', 'reason', rec.reason);
  end if;

  update public.download_requests
     set used_at = now()
   where id = p_id and user_id = v_uid and status = 'approved' and used_at is null
  returning * into req;

  if req.id is null then
    return jsonb_build_object('ok', false, 'error', 'not_approved');
  end if;

  -- 244 random bits from two UUIDs (no extension needed).
  v_token := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');

  insert into public.download_tokens (token_hash, request_id, user_id, expires_at)
  values (encode(pg_catalog.sha256(convert_to(v_token, 'UTF8')), 'hex'), req.id, v_uid, v_expires);

  -- Clean old expired tokens so the table stays small.
  delete from public.download_tokens where expires_at < now() - interval '1 day';

  return jsonb_build_object('ok', true, 'token', v_token, 'expires_at', v_expires, 'request_id', req.id);
end;
$$;

-- Consumes a one-time token. Returns ok:true only for the owner, once, before
-- it expires. Everything else returns ok:false with a reason.
create or replace function public.redeem_download_token(p_token text)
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
  v_hash text;
  v_row public.download_tokens;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'not_signed_in');
  end if;

  if p_token is null or length(trim(p_token)) < 32 then
    return jsonb_build_object('ok', false, 'error', 'invalid_token');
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

  if rec.status = 'restricted' then
    return jsonb_build_object('ok', false, 'error', 'restricted', 'status', 'restricted', 'reason', rec.reason);
  end if;

  v_hash := encode(pg_catalog.sha256(convert_to(lower(trim(p_token)), 'UTF8')), 'hex');

  update public.download_tokens t
     set used_at = now()
   where t.token_hash = v_hash
     and t.user_id = v_uid
     and t.used_at is null
     and t.expires_at > now()
  returning * into v_row;

  if v_row.token_hash is null then
    select * into v_row from public.download_tokens t
     where t.token_hash = v_hash and t.user_id = v_uid
     limit 1;
    if v_row.token_hash is not null then
      return jsonb_build_object('ok', false, 'error',
        case when v_row.used_at is not null then 'token_used' else 'token_expired' end);
    end if;
    return jsonb_build_object('ok', false, 'error', 'invalid_token');
  end if;

  return jsonb_build_object('ok', true, 'request_id', v_row.request_id);
end;
$$;

-- Signed-in users only; the token check is inside the function.
revoke all on function public.complete_download(uuid) from public, anon;
revoke all on function public.redeem_download_token(text) from public, anon;
grant execute on function public.complete_download(uuid) to authenticated;
grant execute on function public.redeem_download_token(text) to authenticated;

notify pgrst, 'reload schema';

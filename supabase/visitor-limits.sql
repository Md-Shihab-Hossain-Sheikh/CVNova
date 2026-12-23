-- ============================================================
-- CVNova — Visitor tracking limits + data cleanup
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent). Also included in supabase/setup.sql
-- and supabase/admin-pro.sql.
--
-- Protects log_visit from spam and fake rows:
--   • Only a valid IPv4 / IPv6 address is stored. Bad text is dropped.
--   • Same browser + same page within 8 seconds is ignored (reload).
--   • Max 40 visits per browser (visitor_id) in 24 hours.
--   • Max 120 visits per IP address in 24 hours.
--   • Max 3000 visits in total in 24 hours (global safety cap).
--   • Visits older than 365 days are deleted automatically.
-- Limits are checked on the server. Over the limit, log_visit returns
-- { ok: true, limited: true } and saves nothing.
-- ============================================================

create or replace function public.log_visit(
  p_visitor_id text,
  p_page text default null,
  p_referrer text default null,
  p_ip text default null,
  p_city text default null,
  p_region text default null,
  p_country text default null,
  p_isp text default null,
  p_user_agent text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  c_visitor_daily constant int := 40;
  c_ip_daily constant int := 120;
  c_global_daily constant int := 3000;
  c_keep_days constant int := 365;
  v_visitor text := left(regexp_replace(coalesce(p_visitor_id, ''), '[^a-zA-Z0-9_-]', '', 'g'), 64);
  v_page text := left(coalesce(nullif(trim(p_page), ''), '/'), 160);
  v_ip text := null;
  v_uid uuid := auth.uid();
  v_email text;
  v_count int;
begin
  if length(v_visitor) < 8 then
    return jsonb_build_object('ok', false, 'error', 'invalid_visitor');
  end if;

  -- Accept only a real IP address (IPv4 or IPv6). Bad/fake text is dropped.
  begin
    if coalesce(trim(p_ip), '') <> '' then
      v_ip := host(trim(p_ip)::inet);
    end if;
  exception when others then
    v_ip := null;
  end;

  if v_uid is not null then
    select lower(u.email) into v_email from auth.users u where u.id = v_uid;
  end if;

  -- Ignore quick reloads of the same page by the same browser.
  if exists (
    select 1 from public.visitor_visits vv
    where vv.visitor_id = v_visitor
      and vv.page = v_page
      and vv.created_at > now() - interval '8 seconds'
  ) then
    return jsonb_build_object('ok', true, 'deduped', true);
  end if;

  -- Daily limits (rolling 24 hours), checked on the server.
  select count(*) into v_count
    from public.visitor_visits
   where visitor_id = v_visitor
     and created_at > now() - interval '24 hours';
  if v_count >= c_visitor_daily then
    return jsonb_build_object('ok', true, 'limited', 'visitor');
  end if;

  if v_ip is not null then
    select count(*) into v_count
      from public.visitor_visits
     where ip = v_ip
       and created_at > now() - interval '24 hours';
    if v_count >= c_ip_daily then
      return jsonb_build_object('ok', true, 'limited', 'ip');
    end if;
  end if;

  if v_ip is null then
    -- Without a valid IP, cap by browser only (already checked above) and
    -- also cap total no-IP rows so fake calls without an IP cannot flood.
    select count(*) into v_count
      from public.visitor_visits
     where ip is null
       and created_at > now() - interval '24 hours';
    if v_count >= c_visitor_daily * 5 then
      return jsonb_build_object('ok', true, 'limited', 'no_ip');
    end if;
  end if;

  select count(*) into v_count
    from public.visitor_visits
   where created_at > now() - interval '24 hours';
  if v_count >= c_global_daily then
    return jsonb_build_object('ok', true, 'limited', 'global');
  end if;

  insert into public.visitor_visits (
    visitor_id, user_id, email, ip, city, region, country, isp, page, referrer, user_agent
  ) values (
    v_visitor,
    v_uid,
    v_email,
    v_ip,
    left(coalesce(nullif(trim(p_city), ''), ''), 80),
    left(coalesce(nullif(trim(p_region), ''), ''), 80),
    left(coalesce(nullif(trim(p_country), ''), ''), 80),
    left(coalesce(nullif(trim(p_isp), ''), ''), 120),
    v_page,
    left(coalesce(nullif(trim(p_referrer), ''), ''), 300),
    left(coalesce(nullif(trim(p_user_agent), ''), ''), 300)
  );

  -- Keep only the last 365 days. Old rows are removed as new visits arrive.
  delete from public.visitor_visits where created_at < now() - (c_keep_days * interval '1 day');

  return jsonb_build_object('ok', true);
exception when others then
  return jsonb_build_object('ok', false, 'error', 'failed');
end;
$$;

-- Manual cleanup helper (run from SQL Editor or a scheduled job).
-- Deletes visits older than p_keep_days (30 to 400 days, default 365).
create or replace function public.cleanup_visitor_visits(p_keep_days int default 365)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_days int := greatest(30, least(coalesce(p_keep_days, 365), 400));
  v_deleted int := 0;
begin
  delete from public.visitor_visits
   where created_at < now() - (v_days * interval '1 day');
  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

revoke all on function public.log_visit(text, text, text, text, text, text, text, text, text) from public;
grant execute on function public.log_visit(text, text, text, text, text, text, text, text, text) to anon, authenticated;
revoke all on function public.cleanup_visitor_visits(int) from public, anon, authenticated;

notify pgrst, 'reload schema';

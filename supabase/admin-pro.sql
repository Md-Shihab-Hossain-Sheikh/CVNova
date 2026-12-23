-- ============================================================
-- CVNova — Admin Pro: visitor IP records, traffic stats (7 / 15 / 30 /
-- 60 / 365 days) and CV Gallery photo thumbnails.
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent). It is also at the end of supabase/setup.sql.
-- ============================================================

-- ---------- 1. CV Gallery: photo thumbnail column ----------

alter table public.cv_gallery add column if not exists photo_thumb text;

-- Save (or update) one CV in the gallery, now with a small thumbnail photo.
-- Old 8-argument version is replaced so the new p_photo_thumb argument works.
drop function if exists public.save_cv_gallery(text, text, text, text, text, text, jsonb, text);

create or replace function public.save_cv_gallery(
  p_visitor_id text,
  p_resume_key text,
  p_resume_name text default null,
  p_template_id text default null,
  p_template_name text default null,
  p_language text default 'en',
  p_data jsonb default null,
  p_photo text default null,
  p_photo_thumb text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_visitor text := left(regexp_replace(coalesce(p_visitor_id, ''), '[^a-zA-Z0-9_-]', '', 'g'), 64);
  v_key text := left(coalesce(nullif(trim(p_resume_key), ''), 'draft'), 80);
  v_data jsonb := coalesce(p_data, '{}'::jsonb);
  v_personal jsonb := coalesce(p_data -> 'personal', '{}'::jsonb);
  v_photo text := nullif(trim(coalesce(p_photo, '')), '');
  v_thumb text := nullif(trim(coalesce(p_photo_thumb, '')), '');
  v_row public.cv_gallery;
begin
  if length(v_visitor) < 8 then
    return jsonb_build_object('ok', false, 'error', 'invalid_visitor');
  end if;

  if jsonb_typeof(v_data) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'invalid_data');
  end if;

  if octet_length(v_data::text) > 200000 then
    return jsonb_build_object('ok', false, 'error', 'too_large');
  end if;

  if v_photo is not null then
    if length(v_photo) > 600000 or v_photo !~ '^data:image/(png|jpe?g|webp|gif);base64,' then
      v_photo := null;
    end if;
  end if;

  if v_thumb is not null then
    if length(v_thumb) > 160000 or v_thumb !~ '^data:image/(png|jpe?g|webp);base64,' then
      v_thumb := null;
    end if;
  end if;

  insert into public.cv_gallery (
    visitor_id, resume_key, user_id, full_name, job_title, email, phone, location,
    resume_name, template_id, template_name, language, photo, photo_thumb, data
  ) values (
    v_visitor, v_key, auth.uid(),
    left(coalesce(v_personal ->> 'fullName', ''), 120),
    left(coalesce(v_personal ->> 'title', ''), 120),
    left(coalesce(v_personal ->> 'email', ''), 160),
    left(coalesce(v_personal ->> 'phone', ''), 40),
    left(coalesce(v_personal ->> 'location', ''), 160),
    left(coalesce(nullif(trim(p_resume_name), ''), 'Resume'), 120),
    left(coalesce(nullif(trim(p_template_id), ''), ''), 80),
    left(coalesce(nullif(trim(p_template_name), ''), ''), 80),
    case when lower(coalesce(p_language, '')) = 'bn' then 'bn' else 'en' end,
    v_photo,
    v_thumb,
    v_data
  )
  on conflict (visitor_id, resume_key) do update set
    user_id = coalesce(excluded.user_id, public.cv_gallery.user_id),
    full_name = excluded.full_name,
    job_title = excluded.job_title,
    email = excluded.email,
    phone = excluded.phone,
    location = excluded.location,
    resume_name = excluded.resume_name,
    template_id = excluded.template_id,
    template_name = excluded.template_name,
    language = excluded.language,
    photo = coalesce(excluded.photo, public.cv_gallery.photo),
    photo_thumb = coalesce(excluded.photo_thumb, public.cv_gallery.photo_thumb),
    data = excluded.data,
    updated_at = now()
  returning * into v_row;

  delete from public.cv_gallery g
  where g.visitor_id = v_visitor
    and g.id not in (
      select k.id
      from public.cv_gallery k
      where k.visitor_id = v_visitor
      order by k.updated_at desc, k.id desc
      limit 5
    );

  return jsonb_build_object('ok', true, 'id', v_row.id);
end;
$$;

-- Admin: list of CVs in the gallery (serial = id) with a photo thumbnail.
drop function if exists public.admin_list_gallery(int);

create or replace function public.admin_list_gallery(p_limit int default 300)
returns table (
  id bigint,
  user_id uuid,
  full_name text,
  job_title text,
  email text,
  phone text,
  location text,
  resume_name text,
  template_id text,
  template_name text,
  language text,
  has_photo boolean,
  photo_thumb text,
  is_guest boolean,
  created_at timestamptz,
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
    g.id,
    g.user_id,
    coalesce(g.full_name, '')::text as full_name,
    coalesce(g.job_title, '')::text as job_title,
    coalesce(g.email, '')::text as email,
    coalesce(g.phone, '')::text as phone,
    coalesce(g.location, '')::text as location,
    coalesce(g.resume_name, 'Resume')::text as resume_name,
    coalesce(g.template_id, '')::text as template_id,
    coalesce(g.template_name, '')::text as template_name,
    coalesce(g.language, 'en')::text as language,
    (g.photo is not null) as has_photo,
    coalesce(g.photo_thumb, g.photo)::text as photo_thumb,
    (g.user_id is null) as is_guest,
    g.created_at,
    g.updated_at
  from public.cv_gallery g
  order by g.id desc
  limit least(coalesce(p_limit, 300), 1000);
end;
$$;

revoke all on function public.save_cv_gallery(text, text, text, text, text, text, jsonb, text, text) from public;
grant execute on function public.save_cv_gallery(text, text, text, text, text, text, jsonb, text, text) to anon, authenticated;
revoke all on function public.admin_list_gallery(int) from public, anon;
grant execute on function public.admin_list_gallery(int) to authenticated;

-- ---------- 2. Visitor visits (IP, device, page) ----------

create table if not exists public.visitor_visits (
  id bigserial primary key,
  visitor_id text not null,
  user_id uuid references auth.users(id) on delete set null,
  email text,
  ip text,
  city text,
  region text,
  country text,
  isp text,
  page text,
  referrer text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists visitor_visits_created_idx on public.visitor_visits (created_at desc);
create index if not exists visitor_visits_visitor_idx on public.visitor_visits (visitor_id, created_at desc);
create index if not exists visitor_visits_ip_idx on public.visitor_visits (ip);
create index if not exists visitor_visits_user_idx on public.visitor_visits (user_id, created_at desc);
create index if not exists visitor_visits_email_idx on public.visitor_visits (lower(email));

alter table public.visitor_visits enable row level security;
revoke all on public.visitor_visits from anon, authenticated;
revoke all on sequence public.visitor_visits_id_seq from anon, authenticated;

-- Save one page visit. Callable by guests (anon) and signed-in users.
-- The browser sends the public IP and city from a free IP lookup service
-- (see js/track.js) because the site is static. Signed-in users also store
-- their account id and email on the visit.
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

-- Admin: traffic summary for the last N days (7 / 15 / 30 / 60 / 365).
create or replace function public.admin_traffic_stats(p_days int default 7)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, auth
as $$
declare
  v_days int := greatest(1, least(coalesce(p_days, 7), 400));
  v_start timestamptz := date_trunc('day', now()) - ((greatest(1, least(coalesce(p_days, 7), 400)) - 1) * interval '1 day');
  v_result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'ok', true,
    'days', v_days,
    'range_start', v_start,
    'generated_at', now(),
    'total_visits', (select count(*)::int from public.visitor_visits where created_at >= v_start),
    'unique_visitors', (select count(distinct visitor_id)::int from public.visitor_visits where created_at >= v_start),
    'unique_ips', (select count(distinct ip)::int from public.visitor_visits where created_at >= v_start and ip is not null),
    'signed_in_visits', (select count(*)::int from public.visitor_visits where created_at >= v_start and user_id is not null),
    'guest_visits', (select count(*)::int from public.visitor_visits where created_at >= v_start and user_id is null),
    'today_visits', (select count(*)::int from public.visitor_visits where created_at >= date_trunc('day', now())),
    'by_day', coalesce((
      select jsonb_agg(jsonb_build_object(
        'day', d.day,
        'visits', coalesce(v.visits, 0),
        'visitors', coalesce(v.visitors, 0)
      ) order by d.day)
      from (
        select generate_series(
          date_trunc('day', now()) - ((v_days - 1) * interval '1 day'),
          date_trunc('day', now()),
          interval '1 day'
        )::date as day
      ) d
      left join (
        select created_at::date as day, count(*)::int as visits, count(distinct visitor_id)::int as visitors
        from public.visitor_visits
        where created_at >= v_start
        group by created_at::date
      ) v on v.day = d.day
    ), '[]'::jsonb),
    'top_pages', coalesce((
      select jsonb_agg(jsonb_build_object('page', page, 'visits', c) order by c desc)
      from (
        select coalesce(nullif(page, ''), '(unknown)') as page, count(*)::int as c
        from public.visitor_visits
        where created_at >= v_start
        group by coalesce(nullif(page, ''), '(unknown)')
        order by c desc
        limit 8
      ) p
    ), '[]'::jsonb),
    'top_ips', coalesce((
      select jsonb_agg(jsonb_build_object('ip', ip, 'visits', c, 'city', city, 'country', country) order by c desc)
      from (
        select ip, max(city) as city, max(country) as country, count(*)::int as c
        from public.visitor_visits
        where created_at >= v_start and ip is not null and ip <> ''
        group by ip
        order by c desc
        limit 8
      ) t
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

-- Admin: recent visits in the last N days (newest first).
create or replace function public.admin_list_visits(p_days int default 7, p_limit int default 300)
returns table (
  id bigint,
  visitor_id text,
  user_id uuid,
  email text,
  ip text,
  city text,
  region text,
  country text,
  isp text,
  page text,
  referrer text,
  user_agent text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, auth
as $$
#variable_conflict use_column
declare
  v_days int := greatest(1, least(coalesce(p_days, 7), 400));
  v_start timestamptz := date_trunc('day', now()) - ((v_days - 1) * interval '1 day');
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  return query
  select
    v.id,
    v.visitor_id,
    v.user_id,
    coalesce(v.email, '')::text as email,
    coalesce(v.ip, '')::text as ip,
    coalesce(v.city, '')::text as city,
    coalesce(v.region, '')::text as region,
    coalesce(v.country, '')::text as country,
    coalesce(v.isp, '')::text as isp,
    coalesce(v.page, '')::text as page,
    coalesce(v.referrer, '')::text as referrer,
    coalesce(v.user_agent, '')::text as user_agent,
    v.created_at
  from public.visitor_visits v
  where v.created_at >= v_start
  order by v.created_at desc, v.id desc
  limit least(coalesce(p_limit, 300), 2000);
end;
$$;

-- Admin: last IP and visit count for every signed-in user (keyed by user id
-- and by email so the Users, Logins and Accounts tabs can show the IP).
create or replace function public.admin_user_activity()
returns table (
  user_id uuid,
  email text,
  last_ip text,
  city text,
  region text,
  country text,
  isp text,
  visits bigint,
  last_visit_at timestamptz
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
    v.user_id,
    lower(coalesce(v.email, ''))::text as email,
    (array_agg(nullif(v.ip, '') order by v.created_at desc) filter (where nullif(v.ip, '') is not null))[1],
    (array_agg(nullif(v.city, '') order by v.created_at desc) filter (where nullif(v.city, '') is not null))[1],
    (array_agg(nullif(v.region, '') order by v.created_at desc) filter (where nullif(v.region, '') is not null))[1],
    (array_agg(nullif(v.country, '') order by v.created_at desc) filter (where nullif(v.country, '') is not null))[1],
    (array_agg(nullif(v.isp, '') order by v.created_at desc) filter (where nullif(v.isp, '') is not null))[1],
    count(*)::bigint as visits,
    max(v.created_at) as last_visit_at
  from public.visitor_visits v
  where v.user_id is not null or coalesce(v.email, '') <> ''
  group by v.user_id, lower(coalesce(v.email, ''));
end;
$$;

revoke all on function public.log_visit(text, text, text, text, text, text, text, text, text) from public;
grant execute on function public.log_visit(text, text, text, text, text, text, text, text, text) to anon, authenticated;

revoke all on function public.admin_traffic_stats(int) from public, anon;
revoke all on function public.admin_list_visits(int, int) from public, anon;
revoke all on function public.admin_user_activity() from public, anon;
grant execute on function public.admin_traffic_stats(int) to authenticated;
grant execute on function public.admin_list_visits(int, int) to authenticated;
grant execute on function public.admin_user_activity() to authenticated;

notify pgrst, 'reload schema';

-- ============================================================
-- CVNova — CV Gallery (saves every CV created on the site)
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent). It is also included in supabase/setup.sql.
--
-- Every CV edited or downloaded in the builder is saved here: name, email,
-- phone, photo and the full CV content. This also works when the visitor is
-- NOT signed in (a random visitor id is kept in the browser). Only admin
-- emails can read the gallery through the admin RPCs.
--
-- Anti-flood: one browser (visitor id) keeps at most 5 rows in the gallery.
-- Saving the same resume again updates its row; saving a 6th different CV
-- drops the oldest row of that browser.
--
-- Already ran an older version? Run this file again to turn the cap on.
-- ============================================================

create table if not exists public.cv_gallery (
  id bigserial primary key,
  visitor_id text not null,
  resume_key text not null,
  user_id uuid references auth.users(id) on delete set null,
  full_name text,
  job_title text,
  email text,
  phone text,
  location text,
  resume_name text,
  template_id text,
  template_name text,
  language text not null default 'en',
  photo text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (visitor_id, resume_key)
);

create index if not exists cv_gallery_user_idx on public.cv_gallery (user_id);
create index if not exists cv_gallery_created_idx on public.cv_gallery (created_at desc);
create index if not exists cv_gallery_template_idx on public.cv_gallery (template_id);
create index if not exists cv_gallery_visitor_idx on public.cv_gallery (visitor_id, updated_at desc);

alter table public.cv_gallery enable row level security;
revoke all on public.cv_gallery from anon, authenticated;
revoke all on sequence public.cv_gallery_id_seq from anon, authenticated;

-- Trim existing galleries: keep at most 5 rows per browser (newest 5 stay).
delete from public.cv_gallery g
using (
  select id, row_number() over (partition by visitor_id order by updated_at desc, id desc) as rn
  from public.cv_gallery
) t
where g.id = t.id and t.rn > 5;

-- Save (or update) one CV in the gallery. Callable by guests (anon) and
-- signed-in users. The same visitor + resume key updates the same row, and
-- each browser keeps at most 5 rows (oldest rows go first).
create or replace function public.save_cv_gallery(
  p_visitor_id text,
  p_resume_key text,
  p_resume_name text default null,
  p_template_id text default null,
  p_template_name text default null,
  p_language text default 'en',
  p_data jsonb default null,
  p_photo text default null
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

  insert into public.cv_gallery (
    visitor_id, resume_key, user_id, full_name, job_title, email, phone, location,
    resume_name, template_id, template_name, language, photo, data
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
    data = excluded.data,
    updated_at = now()
  returning * into v_row;

  -- Cap per browser: keep at most 5 CV rows per visitor. The row just saved
  -- is newest (updated_at = now()), so it stays and the oldest rows go first.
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

-- Admin: list of CVs in the gallery (newest first, serial = id).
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
    (g.user_id is null) as is_guest,
    g.created_at,
    g.updated_at
  from public.cv_gallery g
  order by g.id desc
  limit least(coalesce(p_limit, 300), 1000);
end;
$$;

-- Admin: full details of one gallery CV (photo + all sections).
create or replace function public.admin_get_gallery_item(p_id bigint)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, auth
as $$
declare
  g public.cv_gallery;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  select * into g from public.cv_gallery where id = p_id;
  if g.id is null then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  return jsonb_build_object('ok', true, 'item', jsonb_build_object(
    'id', g.id,
    'user_id', g.user_id,
    'full_name', coalesce(g.full_name, ''),
    'job_title', coalesce(g.job_title, ''),
    'email', coalesce(g.email, ''),
    'phone', coalesce(g.phone, ''),
    'location', coalesce(g.location, ''),
    'resume_name', coalesce(g.resume_name, ''),
    'template_id', coalesce(g.template_id, ''),
    'template_name', coalesce(g.template_name, ''),
    'language', coalesce(g.language, 'en'),
    'photo', g.photo,
    'data', g.data,
    'created_at', g.created_at,
    'updated_at', g.updated_at
  ));
end;
$$;

-- Save is open to everyone (guests too); listing/details are admin-only.
revoke all on function public.save_cv_gallery(text, text, text, text, text, text, jsonb, text) from public;
grant execute on function public.save_cv_gallery(text, text, text, text, text, text, jsonb, text) to anon, authenticated;

revoke all on function public.admin_list_gallery(int) from public, anon;
revoke all on function public.admin_get_gallery_item(bigint) from public, anon;
grant execute on function public.admin_list_gallery(int) to authenticated;
grant execute on function public.admin_get_gallery_item(bigint) to authenticated;

notify pgrst, 'reload schema';

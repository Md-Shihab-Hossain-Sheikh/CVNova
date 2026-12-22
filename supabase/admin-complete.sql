-- ============================================================
-- CVNova — Admin panel: remaining features
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent). Fresh installs get it from setup.sql.
--
-- Adds:
--   • Revoke / delete download requests
--   • Delete a CV from the gallery
--   • Add / remove admins (owner emails stay admin always)
--   • Admin activity logs list
-- ============================================================

-- 1. Requests: revoke an approved (not yet downloaded) request -------

create or replace function public.admin_revoke_request(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_admin text := public.current_email();
  req public.download_requests;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  update public.download_requests r
     set status = 'rejected',
         admin_note = coalesce(nullif(left(trim(coalesce(r.admin_note, '')), 300), ''), 'Revoked by admin'),
         decided_at = now(),
         decided_by = v_admin
   where r.id = p_id and r.status = 'approved' and r.used_at is null
  returning * into req;

  if req.id is null then
    if exists (select 1 from public.download_requests d where d.id = p_id and d.status = 'approved' and d.used_at is not null) then
      raise exception 'Request was already downloaded and cannot be revoked';
    end if;
    raise exception 'Request not found or not approved';
  end if;

  insert into public.admin_logs (admin_email, action, target_user_id, target_email, details)
  values (v_admin, 'revoke_request', req.user_id, req.email,
          jsonb_build_object('request_id', req.id, 'resume_name', req.resume_name));

  return jsonb_build_object('ok', true, 'id', req.id, 'status', 'rejected');
end;
$$;

-- 2. Requests: delete one request ------------------------------------

create or replace function public.admin_delete_request(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_admin text := public.current_email();
  req public.download_requests;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  delete from public.download_requests d where d.id = p_id returning * into req;
  if req.id is null then
    raise exception 'Request not found';
  end if;

  insert into public.admin_logs (admin_email, action, target_user_id, target_email, details)
  values (v_admin, 'delete_request', req.user_id, req.email,
          jsonb_build_object('request_id', req.id, 'resume_name', req.resume_name, 'status', req.status));

  return jsonb_build_object('ok', true, 'id', req.id);
end;
$$;

-- 3. Gallery: delete one CV ------------------------------------------

create or replace function public.admin_delete_gallery_item(p_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_admin text := public.current_email();
  g public.cv_gallery;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  delete from public.cv_gallery c where c.id = p_id returning * into g;
  if g.id is null then
    raise exception 'CV not found';
  end if;

  insert into public.admin_logs (admin_email, action, target_user_id, target_email, details)
  values (v_admin, 'delete_gallery_cv', g.user_id, g.email,
          jsonb_build_object('gallery_id', g.id, 'full_name', coalesce(g.full_name, '')));

  return jsonb_build_object('ok', true, 'id', g.id);
end;
$$;

-- 4. Admins list: owner emails + added admins -----------------------

create or replace function public.admin_list_admins()
returns table (
  email text,
  source text,
  created_at timestamptz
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
  select x.email, x.source, x.created_at
  from (
    select e::text as email, 'owner'::text as source, null::timestamptz as created_at
    from unnest(array['mdshihabshak5@gmail.com', 'mdshihabshak62@gmail.com']) as e
    union all
    select lower(a.email)::text as email, 'added'::text as source, a.created_at
    from public.admin_users a
    where lower(a.email) not in ('mdshihabshak5@gmail.com', 'mdshihabshak62@gmail.com')
  ) x
  order by (x.source = 'owner') desc, x.email;
end;
$$;

-- 5. Add an admin by email -------------------------------------------

create or replace function public.admin_add_admin(p_email text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_admin text := public.current_email();
  v_email text := lower(nullif(trim(coalesce(p_email, '')), ''));
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  if v_email is null or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Enter a valid email address';
  end if;

  if lower(v_email) in ('mdshihabshak5@gmail.com', 'mdshihabshak62@gmail.com')
     or exists (select 1 from public.admin_users a where lower(a.email) = v_email) then
    return jsonb_build_object('ok', true, 'email', v_email, 'already', true);
  end if;

  insert into public.admin_users (email) values (v_email)
  on conflict (email) do nothing;

  insert into public.admin_logs (admin_email, action, target_email, details)
  values (v_admin, 'add_admin', v_email, jsonb_build_object('email', v_email));

  return jsonb_build_object('ok', true, 'email', v_email, 'already', false);
end;
$$;

-- 6. Remove an added admin (owner emails and yourself are protected) --

create or replace function public.admin_remove_admin(p_email text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_admin text := public.current_email();
  v_email text := lower(nullif(trim(coalesce(p_email, '')), ''));
  v_removed text;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  if v_email is null then
    raise exception 'Enter an email address';
  end if;

  if v_email in ('mdshihabshak5@gmail.com', 'mdshihabshak62@gmail.com') then
    raise exception 'Owner admin emails cannot be removed';
  end if;

  if v_email = lower(coalesce(v_admin, '')) then
    raise exception 'You cannot remove your own admin access';
  end if;

  delete from public.admin_users a where lower(a.email) = v_email returning a.email into v_removed;
  if v_removed is null then
    raise exception 'That email is not in the added admin list';
  end if;

  insert into public.admin_logs (admin_email, action, target_email, details)
  values (v_admin, 'remove_admin', v_removed, jsonb_build_object('email', v_removed));

  return jsonb_build_object('ok', true, 'email', v_removed);
end;
$$;

-- 7. Admin activity logs ---------------------------------------------

create or replace function public.admin_list_logs(p_limit int default 200)
returns table (
  id bigint,
  admin_email text,
  action text,
  target_user_id uuid,
  target_email text,
  details jsonb,
  created_at timestamptz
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
    l.id,
    coalesce(l.admin_email, '')::text as admin_email,
    l.action,
    l.target_user_id,
    coalesce(l.target_email, '')::text as target_email,
    coalesce(l.details, '{}'::jsonb) as details,
    l.created_at
  from public.admin_logs l
  order by l.id desc
  limit least(coalesce(p_limit, 200), 1000);
end;
$$;

-- 8. Permissions -----------------------------------------------------

revoke all on function public.admin_revoke_request(uuid) from public, anon;
grant execute on function public.admin_revoke_request(uuid) to authenticated;
revoke all on function public.admin_delete_request(uuid) from public, anon;
grant execute on function public.admin_delete_request(uuid) to authenticated;
revoke all on function public.admin_delete_gallery_item(bigint) from public, anon;
grant execute on function public.admin_delete_gallery_item(bigint) to authenticated;
revoke all on function public.admin_list_admins() from public, anon;
grant execute on function public.admin_list_admins() to authenticated;
revoke all on function public.admin_add_admin(text) from public, anon;
grant execute on function public.admin_add_admin(text) to authenticated;
revoke all on function public.admin_remove_admin(text) from public, anon;
grant execute on function public.admin_remove_admin(text) to authenticated;
revoke all on function public.admin_list_logs(int) from public, anon;
grant execute on function public.admin_list_logs(int) to authenticated;

notify pgrst, 'reload schema';

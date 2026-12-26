-- ============================================================
-- CVNova — Photo vault (private folder for real-size CV photos)
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent).
--
-- When a user uploads a photo in the CV builder, the original file (real size,
-- not compressed) is also copied into a private storage bucket 'cv-photos'.
-- Only the photo file is stored there — no CV text, no contact details.
-- The bucket is NOT public: only admins can list, download or delete files,
-- through the admin panel (Photo vault tab).
--
-- The visitor's browser uploads the file directly with the anon key, so the
-- upload policy below allows insert only. Reading needs an admin account.
-- ============================================================

-- 1. Private bucket ------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cv-photos',
  'cv-photos',
  false,
  10485760, -- 10 MB per photo
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 2. Storage policies ---------------------------------------
-- setup.sql removes EXECUTE on public.is_admin() from every role. The storage
-- rules below run as the signed-in user, so give that role the check back.
-- Without this line a signed-in admin gets "permission denied for function
-- is_admin" and preview / download fail.
grant execute on function public.is_admin() to authenticated;

-- Anyone (guests too) may upload one photo file. Nobody but an admin may read.
drop policy if exists "cv photo vault upload" on storage.objects;
create policy "cv photo vault upload" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'cv-photos');

drop policy if exists "cv photo vault admin read" on storage.objects;
create policy "cv photo vault admin read" on storage.objects
  for select to authenticated
  using (bucket_id = 'cv-photos' and public.is_admin());

drop policy if exists "cv photo vault admin delete" on storage.objects;
create policy "cv photo vault admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'cv-photos' and public.is_admin());

-- 3. Index table: one row per saved photo (file name, size, path) ----------
create table if not exists public.cv_photo_vault (
  id bigserial primary key,
  visitor_id text not null,
  user_id uuid references auth.users(id) on delete set null,
  storage_path text not null unique,
  file_name text not null,
  mime_type text,
  size_bytes bigint,
  created_at timestamptz not null default now()
);

create index if not exists cv_photo_vault_created_idx on public.cv_photo_vault (created_at desc);
create index if not exists cv_photo_vault_visitor_idx on public.cv_photo_vault (visitor_id);

alter table public.cv_photo_vault enable row level security;
revoke all on public.cv_photo_vault from anon, authenticated;
revoke all on sequence public.cv_photo_vault_id_seq from anon, authenticated;

-- 4. Save the photo record after the file upload ---------------------------
-- Path shape: <visitor-id>/<yyyy-mm-dd>/<random-name>.<ext>
create or replace function public.save_cv_photo_vault(
  p_path text,
  p_file_name text default null,
  p_mime text default null,
  p_size bigint default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_path text := trim(coalesce(p_path, ''));
  v_id bigint;
begin
  if v_path !~ '^[a-zA-Z0-9_-]{8,64}/[0-9]{4}-[0-9]{2}-[0-9]{2}/[a-zA-Z0-9._-]{1,120}$' then
    return jsonb_build_object('ok', false, 'error', 'invalid_path');
  end if;

  if p_size is not null and p_size > 10485760 then
    return jsonb_build_object('ok', false, 'error', 'too_large');
  end if;

  insert into public.cv_photo_vault (visitor_id, user_id, storage_path, file_name, mime_type, size_bytes)
  values (
    split_part(v_path, '/', 1),
    auth.uid(),
    v_path,
    left(coalesce(nullif(trim(p_file_name), ''), split_part(v_path, '/', 3)), 160),
    left(coalesce(p_mime, ''), 80),
    p_size
  )
  on conflict (storage_path) do update set size_bytes = excluded.size_bytes
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

-- 5. Admin: list the vault (newest first) ---------------------------------
create or replace function public.admin_list_photo_vault(p_limit int default 300)
returns table (
  id bigint,
  storage_path text,
  file_name text,
  mime_type text,
  size_bytes bigint,
  visitor_id text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  return query
  select v.id, v.storage_path, v.file_name, coalesce(v.mime_type, ''),
         v.size_bytes, v.visitor_id, v.created_at
  from public.cv_photo_vault v
  order by v.id desc
  limit least(coalesce(p_limit, 300), 1000);
end;
$$;

-- 6. Admin: delete one photo (file + row) ---------------------------------
create or replace function public.admin_delete_photo_vault(p_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, storage
as $$
declare
  v_path text;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  select storage_path into v_path from public.cv_photo_vault where id = p_id;
  if v_path is null then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  delete from storage.objects where bucket_id = 'cv-photos' and name = v_path;
  delete from public.cv_photo_vault where id = p_id;

  return jsonb_build_object('ok', true);
end;
$$;

-- 7. Admin: delete every photo (files + rows) ----------------------------
-- Cleans the whole vault in one call. It also removes files that have no
-- table row (orphans), so the bucket starts empty.
create or replace function public.admin_clear_photo_vault()
returns jsonb
language plpgsql
security definer
set search_path = public, auth, storage
as $$
declare
  v_files int := 0;
  v_rows int := 0;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  delete from storage.objects where bucket_id = 'cv-photos';
  get diagnostics v_files = row_count;

  -- "where true" is needed: Supabase blocks a DELETE without WHERE.
  delete from public.cv_photo_vault where true;
  get diagnostics v_rows = row_count;

  return jsonb_build_object('ok', true, 'files', v_files, 'rows', v_rows);
end;
$$;

-- 8. Permissions ----------------------------------------------------------
revoke all on function public.save_cv_photo_vault(text, text, text, bigint) from public;
grant execute on function public.save_cv_photo_vault(text, text, text, bigint) to anon, authenticated;

revoke all on function public.admin_list_photo_vault(int) from public, anon;
revoke all on function public.admin_delete_photo_vault(bigint) from public, anon;
revoke all on function public.admin_clear_photo_vault() from public, anon;
grant execute on function public.admin_list_photo_vault(int) to authenticated;
grant execute on function public.admin_delete_photo_vault(bigint) to authenticated;
grant execute on function public.admin_clear_photo_vault() to authenticated;

notify pgrst, 'reload schema';

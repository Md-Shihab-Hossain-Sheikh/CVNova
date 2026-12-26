-- ============================================================
-- CVNova — Activity log cleanup
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent).
--
-- Adds two admin functions:
--   admin_delete_log(id)   – delete one activity log row
--   admin_clear_logs()     – delete every activity log row
-- Only admins can call them. The deletes are not logged (the point is a clean
-- log), so no new rows appear after clearing.
-- ============================================================

create or replace function public.admin_delete_log(p_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_count int := 0;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  delete from public.admin_logs where id = p_id;
  get diagnostics v_count = row_count;

  return jsonb_build_object('ok', true, 'deleted', v_count);
end;
$$;

create or replace function public.admin_clear_logs()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_count int := 0;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  -- "where true" is needed: Supabase blocks a DELETE without WHERE.
  delete from public.admin_logs where true;
  get diagnostics v_count = row_count;

  return jsonb_build_object('ok', true, 'deleted', v_count);
end;
$$;

revoke all on function public.admin_delete_log(bigint) from public, anon;
revoke all on function public.admin_clear_logs() from public, anon;
grant execute on function public.admin_delete_log(bigint) to authenticated;
grant execute on function public.admin_clear_logs() to authenticated;

notify pgrst, 'reload schema';

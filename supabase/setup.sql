-- ============================================================
-- CVNova — Complete Supabase setup (one file)
-- Run this whole file once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent). Old files supabase/admin-panel.sql and
-- supabase/login-records.sql are kept and still work on their own.
--
-- Includes: admin panel tables/RPCs (user access, download requests,
-- template prices) AND login records (email, login method, last login).
-- Passwords are NEVER stored here; Supabase Auth keeps them hashed.
-- ============================================================

-- ============================================================
-- PART 1 — Admin panel (from supabase/admin-panel.sql)
-- ============================================================

-- ============================================================
-- CVNova — Admin panel (user access + CV download approval)
-- Run this once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent).
-- ============================================================

-- 1. Tables ---------------------------------------------------

create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);

create table if not exists public.user_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  status text not null default 'active' check (status in ('active', 'restricted', 'blocked')),
  blocked_until timestamptz,
  reason text,
  updated_at timestamptz not null default now(),
  updated_by text
);

create table if not exists public.download_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text,
  user_name text,
  resume_name text not null default 'Resume',
  template_name text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by text,
  used_at timestamptz
);

alter table public.download_requests add column if not exists amount int;
alter table public.download_requests add column if not exists bkash_trx text;
alter table public.download_requests add column if not exists bkash_from text;

create unique index if not exists download_requests_trx_uidx
  on public.download_requests (bkash_trx) where bkash_trx is not null;

create index if not exists download_requests_user_idx on public.download_requests (user_id, created_at desc);
create index if not exists download_requests_status_idx on public.download_requests (status, created_at desc);

create table if not exists public.admin_logs (
  id bigserial primary key,
  admin_email text,
  action text not null,
  target_user_id uuid,
  target_email text,
  details jsonb,
  created_at timestamptz not null default now()
);

-- Lock the tables: only the security-definer functions below can read/write.
alter table public.admin_users enable row level security;
alter table public.user_access enable row level security;
alter table public.download_requests enable row level security;
alter table public.admin_logs enable row level security;

revoke all on public.admin_users from anon, authenticated;
revoke all on public.user_access from anon, authenticated;
revoke all on public.download_requests from anon, authenticated;
revoke all on public.admin_logs from anon, authenticated;
revoke all on sequence public.admin_logs_id_seq from anon, authenticated;

-- Authoritative template prices. The server (not the browser) decides the
-- amount: request_download() reads this table and ignores any client value.
create table if not exists public.template_prices (
  template_id text primary key,
  price int not null check (price between 30 and 300),
  archetype text not null,
  base_font text,
  category text,
  updated_at timestamptz not null default now()
);
-- Keep older installs in sync with the ৳30–৳300 range.
alter table public.template_prices drop constraint if exists template_prices_price_check;
alter table public.template_prices add constraint template_prices_price_check check (price between 30 and 300);
alter table public.template_prices enable row level security;
revoke all on public.template_prices from anon, authenticated;

insert into public.template_prices (template_id, price, archetype, base_font, category) values
  ('aurora', 155, 'sidebar-left', 'inter', 'modern'),
  ('indigo-wave', 168, 'banner-split', 'plusjakarta', 'modern'),
  ('cobalt', 146, 'sidebar-right', 'librebaskerville', 'modern'),
  ('prism', 134, 'minimal-teal', 'spacegrotesk', 'modern'),
  ('slate', 138, 'classic-boxed', 'merriweather', 'modern'),
  ('nova', 152, 'timeline', 'poppins', 'modern'),
  ('vivid', 160, 'banner-split', 'outfit', 'modern'),
  ('lumen', 118, 'ats-pure', 'robotoslab', 'modern'),
  ('halo', 126, 'europass', 'ibmplex', 'modern'),
  ('apex', 142, 'bd-table', 'lora', 'modern'),
  ('orbit', 146, 'sidebar-right', 'montserrat', 'modern'),
  ('zenith', 154, 'banner-bd', 'manrope', 'modern'),
  ('drift', 126, 'minimal-teal', 'jetbrains', 'modern'),
  ('spectrum', 148, 'sidebar-bars', 'sourcesans', 'modern'),
  ('flux', 144, 'timeline', 'cormorant', 'modern'),
  ('nebula', 138, 'sidebar-left', 'dmsans', 'modern'),
  ('lattice-pro', 125, 'classic-boxed', 'playfair', 'professional'),
  ('corporate', 129, 'bd-table', 'inter', 'professional'),
  ('sterling', 140, 'banner-bd', 'plusjakarta', 'professional'),
  ('stockholm', 124, 'sidebar-left', 'librebaskerville', 'professional'),
  ('executive-line', 140, 'banner-bd', 'spacegrotesk', 'professional'),
  ('meridian', 112, 'bd-table', 'merriweather', 'professional'),
  ('vertex', 116, 'sidebar-right', 'poppins', 'professional'),
  ('portfolio-pro', 104, 'minimal-teal', 'outfit', 'professional'),
  ('classic-pro', 116, 'classic-boxed', 'robotoslab', 'professional'),
  ('summit', 140, 'banner-bd', 'ibmplex', 'professional'),
  ('chancery', 108, 'classic-boxed', 'lora', 'professional'),
  ('ledger', 112, 'bd-table', 'montserrat', 'professional'),
  ('regent', 116, 'sidebar-left', 'manrope', 'professional'),
  ('broadstreet', 132, 'banner-bd', 'jetbrains', 'professional'),
  ('whitespace', 67, 'ats-pure', 'sourcesans', 'minimal'),
  ('quill', 70, 'classic-boxed', 'cormorant', 'minimal'),
  ('muse', 58, 'minimal-teal', 'dmsans', 'minimal'),
  ('plain-mark', 67, 'ats-pure', 'playfair', 'minimal'),
  ('paper', 70, 'classic-boxed', 'inter', 'minimal'),
  ('ink', 50, 'ats-pure', 'plusjakarta', 'minimal'),
  ('quiet', 70, 'sidebar-left', 'librebaskerville', 'minimal'),
  ('serif', 66, 'europass', 'spacegrotesk', 'minimal'),
  ('air', 50, 'ats-pure', 'merriweather', 'minimal'),
  ('calm', 58, 'minimal-teal', 'poppins', 'minimal'),
  ('stone', 62, 'classic-boxed', 'outfit', 'minimal'),
  ('leaf', 70, 'sidebar-left', 'robotoslab', 'minimal'),
  ('sunset-pop', 199, 'minimal-teal', 'ibmplex', 'creative'),
  ('aurora-pop', 233, 'banner-split', 'lora', 'creative'),
  ('funky-bunch', 213, 'sidebar-bars', 'montserrat', 'creative'),
  ('palette', 203, 'sidebar-right', 'manrope', 'creative'),
  ('bold-studio', 233, 'banner-split', 'jetbrains', 'creative'),
  ('mosaic', 209, 'timeline', 'sourcesans', 'creative'),
  ('confetti', 225, 'banner-split', 'cormorant', 'creative'),
  ('bauhaus', 213, 'sidebar-bars', 'dmsans', 'creative'),
  ('inkwell', 195, 'classic-boxed', 'playfair', 'creative'),
  ('collage', 201, 'timeline', 'inter', 'creative'),
  ('wavelength', 225, 'banner-split', 'plusjakarta', 'creative'),
  ('neon-mint', 203, 'sidebar-right', 'librebaskerville', 'creative'),
  ('boardroom', 300, 'banner-bd', 'spacegrotesk', 'executive'),
  ('capstone', 282, 'bd-table', 'merriweather', 'executive'),
  ('director', 298, 'sidebar-dark', 'poppins', 'executive'),
  ('c-suite', 274, 'europass', 'outfit', 'executive'),
  ('legacy', 278, 'classic-boxed', 'robotoslab', 'executive'),
  ('chairman', 300, 'banner-bd', 'ibmplex', 'executive'),
  ('titan', 290, 'sidebar-dark', 'lora', 'executive'),
  ('pinnacle', 270, 'classic-boxed', 'montserrat', 'executive'),
  ('chancellor', 266, 'europass', 'manrope', 'executive'),
  ('magnate', 274, 'bd-table', 'jetbrains', 'executive'),
  ('fresh-grad', 88, 'minimal-teal', 'sourcesans', 'student'),
  ('campus-launch', 91, 'sidebar-left', 'cormorant', 'student'),
  ('newcomer', 97, 'timeline', 'dmsans', 'student'),
  ('intern', 71, 'ats-pure', 'playfair', 'student'),
  ('first-step', 75, 'classic-boxed', 'inter', 'student'),
  ('fresher', 91, 'sidebar-left', 'plusjakarta', 'student'),
  ('launchpad', 97, 'timeline', 'librebaskerville', 'student'),
  ('deans-list', 75, 'classic-boxed', 'spacegrotesk', 'student'),
  ('junior', 71, 'minimal-teal', 'merriweather', 'student'),
  ('pathfinder', 83, 'sidebar-left', 'poppins', 'student'),
  ('bright-start', 63, 'ats-pure', 'outfit', 'student'),
  ('campus-pro', 99, 'banner-bd', 'robotoslab', 'student'),
  ('scholar', 149, 'europass', 'ibmplex', 'academic'),
  ('researcher', 153, 'classic-boxed', 'lora', 'academic'),
  ('thesis', 157, 'bd-table', 'montserrat', 'academic'),
  ('dissertation', 153, 'classic-boxed', 'manrope', 'academic'),
  ('laureate', 141, 'europass', 'jetbrains', 'academic'),
  ('fellow', 153, 'sidebar-left', 'sourcesans', 'academic'),
  ('monograph', 149, 'bd-table', 'cormorant', 'academic'),
  ('syllabus', 145, 'classic-boxed', 'dmsans', 'academic'),
  ('tenure', 141, 'europass', 'playfair', 'academic'),
  ('citation', 133, 'ats-pure', 'inter', 'academic'),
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
  ('vertex-wave', 138, 'sidebar-left', 'dmsans', 'modern'),
  ('pulse', 144, 'timeline', 'playfair', 'modern'),
  ('beacon', 160, 'banner-split', 'inter', 'modern'),
  ('horizon', 126, 'minimal-teal', 'plusjakarta', 'modern'),
  ('quartz', 138, 'sidebar-right', 'librebaskerville', 'modern'),
  ('signal', 118, 'ats-pure', 'spacegrotesk', 'modern'),
  ('canvas-pro', 160, 'banner-split', 'merriweather', 'modern'),
  ('glacier', 126, 'europass', 'poppins', 'modern'),
  ('kinetic', 140, 'sidebar-bars', 'outfit', 'modern'),
  ('lucid', 130, 'classic-boxed', 'robotoslab', 'modern'),
  ('modular', 136, 'timeline', 'ibmplex', 'modern'),
  ('northstar', 138, 'sidebar-left', 'lora', 'modern'),
  ('polaris', 118, 'europass', 'montserrat', 'modern'),
  ('stripe-line', 126, 'bd-table', 'manrope', 'modern'),
  ('aldgate', 108, 'classic-boxed', 'jetbrains', 'professional'),
  ('archway', 112, 'bd-table', 'sourcesans', 'professional'),
  ('barrister', 132, 'banner-bd', 'cormorant', 'professional'),
  ('cambridge', 108, 'classic-boxed', 'dmsans', 'professional'),
  ('cardinal', 116, 'sidebar-left', 'playfair', 'professional'),
  ('charter', 104, 'europass', 'inter', 'professional'),
  ('civic', 112, 'bd-table', 'plusjakarta', 'professional'),
  ('clarendon', 108, 'classic-boxed', 'librebaskerville', 'professional'),
  ('concord', 124, 'banner-bd', 'spacegrotesk', 'professional'),
  ('cornwall', 116, 'sidebar-right', 'merriweather', 'professional'),
  ('guildhall', 108, 'classic-boxed', 'poppins', 'professional'),
  ('harvard-line', 132, 'banner-bd', 'outfit', 'professional'),
  ('jubilee', 104, 'bd-table', 'robotoslab', 'professional'),
  ('kensington', 116, 'sidebar-left', 'ibmplex', 'professional'),
  ('cotton', 50, 'ats-pure', 'lora', 'minimal'),
  ('dawn', 50, 'minimal-teal', 'montserrat', 'minimal'),
  ('fern', 54, 'classic-boxed', 'manrope', 'minimal'),
  ('linen', 50, 'europass', 'jetbrains', 'minimal'),
  ('mist', 42, 'ats-pure', 'sourcesans', 'minimal'),
  ('nordic', 70, 'sidebar-left', 'cormorant', 'minimal'),
  ('pebble', 54, 'classic-boxed', 'dmsans', 'minimal'),
  ('reed', 50, 'europass', 'playfair', 'minimal'),
  ('sage', 50, 'minimal-teal', 'inter', 'minimal'),
  ('still', 42, 'ats-pure', 'plusjakarta', 'minimal'),
  ('timber', 54, 'classic-boxed', 'librebaskerville', 'minimal'),
  ('willow', 62, 'sidebar-left', 'spacegrotesk', 'minimal'),
  ('artisan', 225, 'banner-split', 'merriweather', 'creative'),
  ('brushline', 191, 'minimal-teal', 'poppins', 'creative'),
  ('chroma', 213, 'sidebar-bars', 'outfit', 'creative'),
  ('doodle', 201, 'timeline', 'robotoslab', 'creative'),
  ('fresco', 195, 'classic-boxed', 'ibmplex', 'creative'),
  ('graffiti', 217, 'banner-split', 'lora', 'creative'),
  ('kairos', 203, 'sidebar-right', 'montserrat', 'creative'),
  ('lumen-pop', 201, 'timeline', 'manrope', 'creative'),
  ('mandala', 195, 'sidebar-left', 'jetbrains', 'creative'),
  ('papier', 183, 'europass', 'sourcesans', 'creative'),
  ('retro-print', 211, 'banner-bd', 'cormorant', 'creative'),
  ('studio-noir', 215, 'sidebar-dark', 'dmsans', 'creative'),
  ('boardroom-elite', 294, 'banner-bd', 'playfair', 'executive'),
  ('chair', 290, 'sidebar-dark', 'inter', 'executive'),
  ('chief', 266, 'europass', 'plusjakarta', 'executive'),
  ('echelon', 274, 'bd-table', 'librebaskerville', 'executive'),
  ('emeritus', 270, 'classic-boxed', 'spacegrotesk', 'executive'),
  ('grandee', 294, 'banner-bd', 'merriweather', 'executive'),
  ('helmsman', 278, 'sidebar-left', 'poppins', 'executive'),
  ('mandarin', 266, 'europass', 'outfit', 'executive'),
  ('premier', 274, 'bd-table', 'robotoslab', 'executive'),
  ('sovereign', 270, 'classic-boxed', 'ibmplex', 'executive'),
  ('apprentice', 75, 'classic-boxed', 'lora', 'student'),
  ('campus-ace', 71, 'minimal-teal', 'montserrat', 'student'),
  ('coed', 63, 'ats-pure', 'manrope', 'student'),
  ('college-pro', 83, 'sidebar-left', 'jetbrains', 'student'),
  ('freshman', 89, 'timeline', 'sourcesans', 'student'),
  ('grad-launch', 71, 'minimal-teal', 'cormorant', 'student'),
  ('headstart', 63, 'ats-pure', 'dmsans', 'student'),
  ('junior-pro', 99, 'banner-bd', 'playfair', 'student'),
  ('major', 67, 'classic-boxed', 'inter', 'student'),
  ('next-step', 83, 'sidebar-left', 'plusjakarta', 'student'),
  ('rookie', 81, 'timeline', 'librebaskerville', 'student'),
  ('scholar-start', 71, 'europass', 'spacegrotesk', 'student'),
  ('trainee', 63, 'ats-table', 'merriweather', 'student'),
  ('uni-starter', 75, 'classic-boxed', 'poppins', 'student'),
  ('citation-pro', 145, 'classic-boxed', 'outfit', 'academic'),
  ('dissertation-pro', 149, 'bd-table', 'robotoslab', 'academic'),
  ('lecturer', 141, 'europass', 'ibmplex', 'academic'),
  ('postdoc', 153, 'sidebar-left', 'lora', 'academic'),
  ('professor', 145, 'classic-boxed', 'montserrat', 'academic'),
  ('publication', 141, 'bd-table', 'manrope', 'academic'),
  ('research-pro', 141, 'europass', 'jetbrains', 'academic'),
  ('scholar-pro', 145, 'classic-boxed', 'sourcesans', 'academic'),
  ('thesis-pro', 125, 'ats-pure', 'cormorant', 'academic'),
  ('university', 141, 'europass', 'dmsans', 'academic'),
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
      category = excluded.category,
      updated_at = now();

-- 2. Helpers --------------------------------------------------

create or replace function public.current_email()
returns text
language sql
stable
security definer
set search_path = public, auth
as $$
  select coalesce(
    nullif(auth.jwt() ->> 'email', ''),
    (select u.email from auth.users u where u.id = auth.uid())
  );
$$;

-- Owner emails are always admin. More admins can be added in public.admin_users.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select auth.uid() is not null and (
    lower(coalesce(public.current_email(), '')) in (
      'mdshihabshak5@gmail.com',
      'mdshihabshak62@gmail.com'
    )
    or exists (
      select 1 from public.admin_users a
      where lower(a.email) = lower(public.current_email())
    )
  );
$$;

-- Creates the access row for a user if missing, and lifts an expired block.
create or replace function public.sync_user_access(p_user_id uuid, p_email text, p_full_name text)
returns public.user_access
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  rec public.user_access;
begin
  insert into public.user_access (user_id, email, full_name)
  values (p_user_id, p_email, p_full_name)
  on conflict (user_id) do update
    set email = coalesce(excluded.email, user_access.email),
        full_name = coalesce(nullif(excluded.full_name, ''), user_access.full_name);

  select * into rec from public.user_access where user_id = p_user_id;

  if rec.status = 'blocked' and rec.blocked_until is not null and rec.blocked_until <= now() then
    update public.user_access
       set status = 'active',
           blocked_until = null,
           reason = null,
           updated_at = now(),
           updated_by = 'auto-unblock'
     where user_id = p_user_id
    returning * into rec;
  end if;

  return rec;
end;
$$;

-- 3. User RPCs ------------------------------------------------

-- Current user's effective status (block auto-lifts when blocked_until passes).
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
    'is_admin', v_is_admin,
    'pending_requests', v_pending,
    'server_now', now()
  );
end;
$$;

-- Server-side price calculator. Mirrors js/pricing.js priceForDesign().
-- The browser sends only the template id and the design choices (layout,
-- font, photo). The price is looked up in public.template_prices and the
-- amount is computed here — a tampered amount from the browser is ignored.
create or replace function public.calc_download_quote(p_template_id text, p_design jsonb default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  tpl public.template_prices;
  d jsonb;
  v_price int;
  v_extra int;
begin
  d := coalesce(p_design, jsonb_build_object());
  select * into tpl from public.template_prices where template_id = coalesce(p_template_id, '');
  if tpl.template_id is null then
    return jsonb_build_object('valid', false, 'error', 'invalid_template');
  end if;

  v_price := tpl.price;

  -- different layout (archetype) than the template default
  if coalesce(d ->> 'archetype', '') <> '' and (d ->> 'archetype') <> tpl.archetype then
    v_price := v_price + 10;
  end if;

  -- different font than the template default
  if coalesce(tpl.base_font, '') <> '' and coalesce(d ->> 'font', '') <> '' and (d ->> 'font') <> tpl.base_font then
    v_price := v_price + 4;
  end if;

  -- photo shown
  if lower(coalesce(d ->> 'photoShow', 'false')) in ('true', 't', '1') then
    v_price := v_price + 4;
  end if;

  -- extra sections (0..6 taka)
  begin
    v_extra := least(greatest(coalesce((d ->> 'extraSections')::int, 0), 0), 6);
  exception when others then
    v_extra := 0;
  end;
  v_price := v_price + v_extra;

  v_price := greatest(30, least(300, v_price));

  return jsonb_build_object(
    'valid', true,
    'template_id', tpl.template_id,
    'price', v_price,
    'service', 5,
    'total', v_price + 5
  );
end;
$$;

-- User asks admin to approve a download. A bKash payment (TrxID) is required
-- before a new request is created. The amount is ALWAYS calculated on the
-- server from the template + design; there is no amount parameter.
drop function if exists public.request_download(text, text);
drop function if exists public.request_download(text, text, int, text, text);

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

  -- A new request needs a valid bKash TrxID.
  if v_trx = '' then
    return jsonb_build_object('ok', false, 'error', 'payment_required');
  end if;
  if v_trx !~ '^[A-Z0-9]{6,30}$' then
    return jsonb_build_object('ok', false, 'error', 'invalid_trx');
  end if;

  -- Server-side amount (client amount is never trusted).
  v_quote := public.calc_download_quote(p_template_id, p_design);
  if not coalesce((v_quote ->> 'valid')::boolean, false) then
    return jsonb_build_object('ok', false, 'error', 'invalid_template');
  end if;
  v_amount := (v_quote ->> 'total')::int;

  -- Simple rate limit: stop spam and bot floods (max 6 requests per 15 minutes).
  select count(*) into v_recent
    from public.download_requests
   where user_id = v_uid and created_at > now() - interval '15 minutes';
  if v_recent >= 6 then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;

  -- Same TrxID can only be submitted once.
  if exists (select 1 from public.download_requests d where d.bkash_trx = v_trx) then
    return jsonb_build_object('ok', false, 'error', 'duplicate_trx');
  end if;

  begin
    insert into public.download_requests (user_id, email, user_name, resume_name, template_name, amount, bkash_trx, bkash_from)
    values (v_uid, v_email, v_name, v_resume, v_tpl, v_amount, v_trx, v_from)
    returning * into req;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'duplicate_trx');
  end;

  return jsonb_build_object('ok', true, 'id', req.id, 'status', 'pending', 'reused', false,
    'amount', v_amount, 'price', v_amount - 5, 'service', 5);
end;
$$;

-- Current state of one of the caller's own requests (used for polling).
create or replace function public.get_my_download_request(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public, auth
as $$
  select jsonb_build_object(
    'id', r.id,
    'status', r.status,
    'admin_note', coalesce(r.admin_note, ''),
    'resume_name', r.resume_name,
    'created_at', r.created_at,
    'decided_at', r.decided_at,
    'used', r.used_at is not null
  )
  from public.download_requests r
  where r.id = p_id and r.user_id = auth.uid();
$$;

-- Marks an approved request as used. Re-checks access before allowing the download.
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

  return jsonb_build_object('ok', true);
end;
$$;

-- 4. Admin RPCs (admin email check inside every function) -----

create or replace function public.admin_list_users()
returns table (
  user_id uuid,
  email text,
  full_name text,
  status text,
  blocked_until timestamptz,
  reason text,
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

drop function if exists public.admin_list_requests(text, int);

create or replace function public.admin_list_requests(p_status text default null, p_limit int default 200)
returns table (
  id uuid,
  user_id uuid,
  email text,
  user_name text,
  resume_name text,
  template_name text,
  status text,
  admin_note text,
  created_at timestamptz,
  decided_at timestamptz,
  decided_by text,
  used_at timestamptz,
  amount int,
  bkash_trx text,
  bkash_from text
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
    r.id,
    r.user_id,
    coalesce(r.email, '')::text as email,
    coalesce(r.user_name, '')::text as user_name,
    r.resume_name,
    coalesce(r.template_name, '')::text as template_name,
    r.status,
    coalesce(r.admin_note, '')::text as admin_note,
    r.created_at,
    r.decided_at,
    coalesce(r.decided_by, '')::text as decided_by,
    r.used_at,
    r.amount,
    r.bkash_trx,
    r.bkash_from
  from public.download_requests r
  where p_status is null or p_status = '' or r.status = p_status
  order by (r.status = 'pending') desc, r.created_at desc
  limit least(coalesce(p_limit, 200), 500);
end;
$$;

create or replace function public.admin_set_status(
  p_user_id uuid,
  p_status text,
  p_until timestamptz default null,
  p_reason text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_admin text := public.current_email();
  v_until timestamptz;
  v_reason text;
  v_email text;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  if p_status not in ('active', 'restricted', 'blocked') then
    raise exception 'Invalid status';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'You cannot change your own access status';
  end if;

  if p_status = 'blocked' then
    v_until := p_until;
    if v_until is not null and v_until <= now() then
      raise exception 'Unblock time must be in the future';
    end if;
  else
    v_until := null;
  end if;

  v_reason := nullif(left(trim(coalesce(p_reason, '')), 300), '');
  if p_status = 'active' then
    v_reason := null;
  end if;

  insert into public.user_access (user_id, email, full_name, status, blocked_until, reason, updated_at, updated_by)
  select u.id,
         u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
         p_status, v_until, v_reason, now(), v_admin
    from auth.users u
   where u.id = p_user_id
  on conflict (user_id) do update
    set status = excluded.status,
        blocked_until = excluded.blocked_until,
        reason = excluded.reason,
        updated_at = now(),
        updated_by = v_admin;

  if not found then
    raise exception 'User not found';
  end if;

  select u.email into v_email from auth.users u where u.id = p_user_id;

  insert into public.admin_logs (admin_email, action, target_user_id, target_email, details)
  values (v_admin, 'set_status', p_user_id, v_email,
          jsonb_build_object('status', p_status, 'blocked_until', v_until, 'reason', v_reason));

  return jsonb_build_object('ok', true, 'user_id', p_user_id, 'status', p_status,
    'blocked_until', v_until, 'reason', coalesce(v_reason, ''));
end;
$$;

create or replace function public.admin_decide_request(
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
  v_note text := nullif(left(trim(coalesce(p_note, '')), 300), '');
  req public.download_requests;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  if p_decision not in ('approved', 'rejected') then
    raise exception 'Invalid decision';
  end if;

  update public.download_requests r
     set status = p_decision,
         admin_note = v_note,
         decided_at = now(),
         decided_by = v_admin
   where r.id = p_id and r.status = 'pending'
  returning * into req;

  if req.id is null then
    raise exception 'Request not found or already decided';
  end if;

  insert into public.admin_logs (admin_email, action, target_user_id, target_email, details)
  values (v_admin, 'decide_request', req.user_id, req.email,
          jsonb_build_object('request_id', req.id, 'decision', p_decision,
                             'resume_name', req.resume_name, 'note', v_note));

  return jsonb_build_object('ok', true, 'id', req.id, 'status', p_decision);
end;
$$;

-- 5. Permissions ----------------------------------------------
-- Internal helpers: not callable directly by site visitors.
revoke all on function public.current_email() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon, authenticated;
revoke all on function public.sync_user_access(uuid, text, text) from public, anon, authenticated;
revoke all on function public.calc_download_quote(text, jsonb) from public, anon, authenticated;

-- Signed-in users only.
revoke all on function public.get_my_access() from public, anon;
revoke all on function public.request_download(text, text, text, jsonb, text, text) from public, anon;
revoke all on function public.get_my_download_request(uuid) from public, anon;
revoke all on function public.complete_download(uuid) from public, anon;
grant execute on function public.get_my_access() to authenticated;
grant execute on function public.request_download(text, text, text, jsonb, text, text) to authenticated;
grant execute on function public.get_my_download_request(uuid) to authenticated;
grant execute on function public.complete_download(uuid) to authenticated;

-- Admin RPCs: signed-in users may call them, but each function checks is_admin().
revoke all on function public.admin_list_users() from public, anon;
revoke all on function public.admin_list_requests(text, int) from public, anon;
revoke all on function public.admin_set_status(uuid, text, timestamptz, text) from public, anon;
revoke all on function public.admin_decide_request(uuid, text, text) from public, anon;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_list_requests(text, int) to authenticated;
grant execute on function public.admin_set_status(uuid, text, timestamptz, text) to authenticated;
grant execute on function public.admin_decide_request(uuid, text, text) to authenticated;

-- 6. Your admin email -----------------------------------------
-- Run this whole file once in Supabase SQL Editor. The two owner emails below
-- are always admin (also hard-coded in public.is_admin()).
-- To add another admin later, run:
--   insert into public.admin_users(email) values ('second-admin@example.com') on conflict do nothing;
insert into public.admin_users (email) values
  ('mdshihabshak5@gmail.com'),
  ('mdshihabshak62@gmail.com')
on conflict do nothing;


-- 7. Payment details (bKash) --------------------------------
-- Users pay the shown price + 5 taka service charge to bKash
-- +8801307082141, then submit the TrxID. The admin checks bKash
-- and clicks Accept. The PDF opens only after Accept.
-- Both owner emails above become admin automatically when they
-- sign in with those emails (see public.is_admin()).

-- Ask PostgREST (the Supabase API) to reload function signatures now.
notify pgrst, 'reload schema';

-- ============================================================

-- PART 2 — Login records + admin login list (from supabase/login-records.sql)

-- ============================================================


-- ============================================================
-- CVNova — Login records (email / Google / Facebook login info)
-- Run supabase/admin-panel.sql first, then this file in
-- Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again (idempotent).
--
-- What is saved: email, full name, avatar, login method
-- (email / google / facebook) and the Facebook or Google user ID.
-- Passwords are NEVER saved here. Supabase Auth already stores a
-- secure one-way hash of each password in auth.users.
-- ============================================================

create table if not exists public.login_records (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  provider text not null default 'email',
  provider_id text,
  logged_in_at timestamptz not null default now()
);

create index if not exists login_records_user_idx on public.login_records (user_id, logged_in_at desc);

alter table public.login_records enable row level security;
revoke all on public.login_records from anon, authenticated;
revoke all on sequence public.login_records_id_seq from anon, authenticated;

-- Saves one login record for the signed-in user.
-- All values are read from auth.users / auth.identities on the server.
create or replace function public.record_login()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_name text;
  v_avatar text;
  v_provider text;
  v_pid text;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'not_signed_in');
  end if;

  select u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
         coalesce(u.raw_user_meta_data ->> 'avatar_url', ''),
         coalesce(u.raw_app_meta_data ->> 'provider', 'email')
    into v_email, v_name, v_avatar, v_provider
    from auth.users u
   where u.id = v_uid;

  select i.provider_id::text
    into v_pid
    from auth.identities i
   where i.user_id = v_uid and i.provider = v_provider
   limit 1;

  insert into public.login_records (user_id, email, full_name, avatar_url, provider, provider_id)
  values (v_uid, v_email, v_name, v_avatar, v_provider, v_pid);

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.record_login() from public, anon;
grant execute on function public.record_login() to authenticated;

-- Admin panel list: every user with email, login method and last login time.
-- Needs public.is_admin() from supabase/admin-panel.sql, so run that file first.
create or replace function public.admin_list_logins(p_limit int default 300)
returns table (
  user_id uuid,
  email text,
  full_name text,
  provider text,
  provider_id text,
  login_count bigint,
  last_login_at timestamptz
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
    coalesce(
      (select lr.provider from public.login_records lr where lr.user_id = u.id order by lr.logged_in_at desc limit 1),
      coalesce(u.raw_app_meta_data ->> 'provider', 'email')
    )::text as provider,
    (select lr.provider_id from public.login_records lr where lr.user_id = u.id order by lr.logged_in_at desc limit 1)::text as provider_id,
    (select count(*) from public.login_records lr where lr.user_id = u.id) as login_count,
    coalesce(
      (select max(lr.logged_in_at) from public.login_records lr where lr.user_id = u.id),
      u.last_sign_in_at
    ) as last_login_at
  from auth.users u
  order by coalesce(
    (select max(lr.logged_in_at) from public.login_records lr where lr.user_id = u.id),
    u.last_sign_in_at
  ) desc nulls last
  limit least(coalesce(p_limit, 300), 1000);
end;
$$;

revoke all on function public.admin_list_logins(int) from public, anon;
grant execute on function public.admin_list_logins(int) to authenticated;

-- ============================================================
-- PART 3 — One-time clean-download tokens (same as supabase/paid-download-tokens.sql)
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

  v_token := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');

  insert into public.download_tokens (token_hash, request_id, user_id, expires_at)
  values (encode(pg_catalog.sha256(convert_to(v_token, 'UTF8')), 'hex'), req.id, v_uid, v_expires);

  delete from public.download_tokens where expires_at < now() - interval '1 day';

  return jsonb_build_object('ok', true, 'token', v_token, 'expires_at', v_expires, 'request_id', req.id);
end;
$$;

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

revoke all on function public.complete_download(uuid) from public, anon;
revoke all on function public.redeem_download_token(text) from public, anon;
grant execute on function public.complete_download(uuid) to authenticated;
grant execute on function public.redeem_download_token(text) to authenticated;

notify pgrst, 'reload schema';

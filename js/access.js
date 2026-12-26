// js/access.js
// CVNova — user access status (active / restricted / blocked) and CV download
// approval. All checks run in Supabase RPCs (see supabase/setup.sql).
// If the admin SQL is not installed yet, calls fail softly so the site keeps
// working for normal users.

import { supabase } from './supabaseClient.js';

let current = null;
let currentUid = null;

const cacheKey = (uid) => 'cvnova-access-' + uid;

function readCache(uid) {
  try {
    const raw = localStorage.getItem(cacheKey(uid));
    if (!raw) return null;
    const v = JSON.parse(raw);
    return v && typeof v === 'object' ? v : null;
  } catch (e) { return null; }
}
function writeCache(uid, access) {
  try { localStorage.setItem(cacheKey(uid), JSON.stringify(access)); } catch (e) {}
}

function isMissingFunction(error) {
  const m = String((error && (error.message || error.details || error.hint)) || '');
  return /could not find the function|schema cache|does not exist|PGRST202|PGRST205/i.test(m);
}

export function getCachedAccess() {
  return current;
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: 'numeric', minute: '2-digit'
  });
}

export function formatRemaining(iso) {
  if (!iso) return '';
  const ms = new Date(iso).getTime() - Date.now();
  if (!isFinite(ms)) return '';
  if (ms <= 0) return 'less than a minute left';
  const mins = Math.ceil(ms / 60000);
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  const parts = [];
  if (d) parts.push(d + 'd');
  if (h) parts.push(h + 'h');
  if (m && !d) parts.push(m + 'm');
  if (!parts.length) parts.push('1m');
  return parts.join(' ') + ' left';
}

/** Current user's access. Returns a safe "active" object if the RPC is missing. */
export async function getMyAccess({ force = false } = {}) {
  let session = null;
  try {
    const res = await supabase.auth.getSession();
    session = res && res.data && res.data.session;
  } catch (e) {}

  if (!session || !session.user) {
    current = { authenticated: false, status: 'active', is_admin: false, pending_requests: 0 };
    currentUid = null;
    return current;
  }

  const uid = session.user.id;

  if (!force) {
    if (current && currentUid === uid && current.authenticated) {
      if (current.fetchedAt && Date.now() - current.fetchedAt > 20000) {
        setTimeout(() => { getMyAccess({ force: true }).catch(() => {}); }, 0);
      }
      return current;
    }
    const cached = readCache(uid);
    if (cached) {
      current = cached;
      currentUid = uid;
      setTimeout(() => { getMyAccess({ force: true }).catch(() => {}); }, 0);
      return cached;
    }
  }

  let data = null;
  let error = null;
  try {
    const res = await supabase.rpc('get_my_access');
    data = res && res.data;
    error = res && res.error;
  } catch (err) {
    error = err;
  }

  if (error || !data || typeof data !== 'object') {
    const missing = isMissingFunction(error);
    const previous = cachedFallback(uid, session.user, !force);
    if (missing) {
      previous.not_setup = true;
    } else {
      previous.offline = true;
    }
    previous.fetchedAt = Date.now();
    current = previous;
    currentUid = uid;
    if (missing) {
      try { window.dispatchEvent(new CustomEvent('cvnova:access', { detail: previous })); } catch (e) {}
    }
    return previous;
  }

  const access = {
    authenticated: !!data.authenticated,
    user_id: data.user_id || uid,
    email: data.email || session.user.email || '',
    status: data.status || 'active',
    blocked_until: data.blocked_until || null,
    reason: data.reason || '',
    is_admin: !!data.is_admin,
    free_access: !!data.free_access,
    free_items: (data.free_items && typeof data.free_items === 'object') ? data.free_items : {},
    free_cv_credits: Number(data.free_cv_credits) || 0,
    premium_until: data.premium_until || null,
    premium_active: !!data.premium_active,
    pending_requests: Number(data.pending_requests) || 0,
    fetchedAt: Date.now(),
    not_setup: false,
    offline: false
  };

  current = access;
  currentUid = uid;
  writeCache(uid, access);
  try { window.dispatchEvent(new CustomEvent('cvnova:access', { detail: access })); } catch (e) {}
  return access;
}

function cachedFallback(uid, user, allowOld) {
  const old = allowOld ? (current && currentUid === uid ? current : readCache(uid)) : null;
  if (old && old.authenticated) return { ...old };
  return {
    authenticated: true,
    user_id: uid,
    email: (user && user.email) || '',
    status: 'active',
    blocked_until: null,
    reason: '',
    is_admin: false,
    free_access: false,
    free_items: {},
    free_cv_credits: 0,
    premium_until: null,
    premium_active: false,
    pending_requests: 0,
    fetchedAt: Date.now()
  };
}

/**
 * True when this access can download the given item for free.
 * kind: 'cv' | 'templates' | 'appointment' | 'application'
 * free_access (all free) and admin always count as free.
 */
export function freeFor(access, kind = 'cv') {
  if (!access) return false;
  if (access.free_access || access.is_admin) return true;
  const items = access.free_items || {};
  if (kind === 'cv') return !!(items.cv || items.templates);
  return !!items[kind];
}

export function clearAccessCache() {
  try {
    if (currentUid) localStorage.removeItem(cacheKey(currentUid));
  } catch (e) {}
  current = null;
  currentUid = null;
}

/**
 * Submit a paid download request (bKash TrxID) for admin approval.
 * The price is calculated on the server from templateId + design choices;
 * the browser never sends an amount.
 */
export async function requestDownload(resumeName, templateName, payment = {}) {
  try {
    const { data, error } = await supabase.rpc('request_download', {
      p_resume_name: resumeName || 'Resume',
      p_template_name: templateName || '',
      p_template_id: payment.templateId || null,
      p_design: payment.design || {},
      p_bkash_trx: payment.trx || null,
      p_bkash_from: payment.from || null
    });
    if (error) {
      if (isMissingFunction(error)) return { ok: false, error: 'unavailable' };
      return { ok: false, error: 'network', message: error.message || '' };
    }
    return data && typeof data === 'object' ? data : { ok: false, error: 'network' };
  } catch (err) {
    return { ok: false, error: 'network', message: (err && err.message) || '' };
  }
}

/**
 * Paid download request for an appointment letter or application letter.
 * The server decides the price from the letter template: appointment letters
 * need admin approval; application letters (৳20) are approved right away.
 */
export async function requestLetterDownload(resumeName, templateName, payment = {}) {
  try {
    const { data, error } = await supabase.rpc('request_letter_download', {
      p_resume_name: resumeName || 'Letter',
      p_template_name: templateName || '',
      p_template_id: payment.templateId || null,
      p_bkash_trx: payment.trx || null,
      p_bkash_from: payment.from || null
    });
    if (error) {
      if (isMissingFunction(error)) return { ok: false, error: 'unavailable' };
      return { ok: false, error: 'network', message: error.message || '' };
    }
    return data && typeof data === 'object' ? data : { ok: false, error: 'network' };
  } catch (err) {
    return { ok: false, error: 'network', message: (err && err.message) || '' };
  }
}

/** Poll one of the caller's own requests. Returns null on error / not found. */
export async function getDownloadStatus(id) {
  if (!id) return null;
  try {
    const { data, error } = await supabase.rpc('get_my_download_request', { p_id: id });
    if (error) return null;
    return data && typeof data === 'object' ? data : null;
  } catch (err) {
    return null;
  }
}

/**
 * Mark an approved request as used and get a one-time clean-download token.
 * The server returns { ok: true, token, expires_at }. The token is stored in
 * the database (hashed) and can be redeemed only once by the same user.
 */
export async function completeDownload(id) {
  try {
    const { data, error } = await supabase.rpc('complete_download', { p_id: id });
    if (error) {
      if (isMissingFunction(error)) return { ok: false, error: 'unavailable' };
      return { ok: false, error: 'network', message: error.message || '' };
    }
    return data && typeof data === 'object' ? data : { ok: false, error: 'network' };
  } catch (err) {
    return { ok: false, error: 'network', message: (err && err.message) || '' };
  }
}

/**
 * Redeem a one-time clean-download token issued by complete_download().
 * The server marks it used atomically; a second call with the same token fails.
 */
export async function redeemDownloadToken(token) {
  if (!token) return { ok: false, error: 'invalid_token' };
  try {
    const { data, error } = await supabase.rpc('redeem_download_token', { p_token: token });
    if (error) {
      if (isMissingFunction(error)) return { ok: false, error: 'unavailable' };
      return { ok: false, error: 'network', message: error.message || '' };
    }
    return data && typeof data === 'object' ? data : { ok: false, error: 'network' };
  } catch (err) {
    return { ok: false, error: 'network', message: (err && err.message) || '' };
  }
}

/* ---------- Admin RPCs ---------- */

export async function adminListUsers() {
  const { data, error } = await supabase.rpc('admin_list_users');
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function adminListRequests(status = '') {
  const { data, error } = await supabase.rpc('admin_list_requests', { p_status: status || null });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function adminSetStatus(userId, status, untilIso = null, reason = null) {
  const { data, error } = await supabase.rpc('admin_set_status', {
    p_user_id: userId,
    p_status: status,
    p_until: untilIso || null,
    p_reason: reason || null
  });
  if (error) throw error;
  return data || { ok: true };
}

export async function adminListLogins(limit = 300) {
  const { data, error } = await supabase.rpc('admin_list_logins', { p_limit: limit });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function adminListAccounts(limit = 500) {
  const { data, error } = await supabase.rpc('admin_list_accounts', { p_limit: limit });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/** Admin: CV Gallery list (newest first). Works for guest CVs too. */
export async function adminListGallery(limit = 300) {
  const { data, error } = await supabase.rpc('admin_list_gallery', { p_limit: limit });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/** Admin: full gallery CV (photo + all sections). */
export async function adminGetGalleryItem(id) {
  const { data, error } = await supabase.rpc('admin_get_gallery_item', { p_id: id });
  if (error) throw error;
  if (!data || !data.ok) throw new Error((data && data.error) || 'not_found');
  return data.item;
}

export async function adminGrantFreeAccess(userId, free = true) {
  const { data, error } = await supabase.rpc('admin_grant_free_access', {
    p_user_id: userId,
    p_free: !!free
  });
  if (error) throw error;
  return data || { ok: true };
}

export async function adminSetFreeItems(userId, items = {}) {
  const { data, error } = await supabase.rpc('admin_set_free_items', {
    p_user_id: userId,
    p_items: items || {}
  });
  if (error) throw error;
  return data || { ok: true };
}

export async function adminDecideRequest(id, decision, note = null) {
  const { data, error } = await supabase.rpc('admin_decide_request', {
    p_id: id,
    p_decision: decision,
    p_note: note || null
  });
  if (error) throw error;
  return data || { ok: true };
}

export async function adminRevokeRequest(id) {
  const { data, error } = await supabase.rpc('admin_revoke_request', { p_id: id });
  if (error) throw error;
  return data || { ok: true };
}

export async function adminDeleteRequest(id) {
  const { data, error } = await supabase.rpc('admin_delete_request', { p_id: id });
  if (error) throw error;
  return data || { ok: true };
}

export async function adminDeleteGalleryItem(id) {
  const { data, error } = await supabase.rpc('admin_delete_gallery_item', { p_id: id });
  if (error) throw error;
  return data || { ok: true };
}

export async function adminListAdmins() {
  const { data, error } = await supabase.rpc('admin_list_admins');
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function adminAddAdmin(email) {
  const { data, error } = await supabase.rpc('admin_add_admin', { p_email: email });
  if (error) throw error;
  return data || { ok: true };
}

export async function adminRemoveAdmin(email) {
  const { data, error } = await supabase.rpc('admin_remove_admin', { p_email: email });
  if (error) throw error;
  return data || { ok: true };
}

export async function adminListLogs(limit = 200) {
  const { data, error } = await supabase.rpc('admin_list_logs', { p_limit: limit });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/** Admin: delete one activity log row. */
export async function adminDeleteLog(id) {
  const { data, error } = await supabase.rpc('admin_delete_log', { p_id: id });
  if (error) throw error;
  return data || { ok: true };
}

/** Admin: delete every activity log row. */
export async function adminClearLogs() {
  const { data, error } = await supabase.rpc('admin_clear_logs');
  if (error) throw error;
  return data || { ok: true };
}

/** Admin: list the private real-size photo vault (newest first). */
export async function adminListPhotoVault(limit = 300) {
  const { data, error } = await supabase.rpc('admin_list_photo_vault', { p_limit: limit });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/** Admin: delete one photo from the private vault (file + row). */
export async function adminDeletePhotoVault(id) {
  const { data, error } = await supabase.rpc('admin_delete_photo_vault', { p_id: id });
  if (error) throw error;
  return data || { ok: true };
}

/** Admin: delete every photo from the private vault (files + rows). */
export async function adminClearPhotoVault() {
  const { data, error } = await supabase.rpc('admin_clear_photo_vault');
  if (error) throw error;
  return data || { ok: true };
}

/** Admin: traffic summary for the last N days (7 / 15 / 30 / 60 / 365). */
export async function adminTrafficStats(days = 7) {
  const { data, error } = await supabase.rpc('admin_traffic_stats', { p_days: days });
  if (error) throw error;
  return data && typeof data === 'object' ? data : null;
}

/** Admin: recent visits in the last N days (newest first). */
export async function adminListVisits(days = 7, limit = 300) {
  const { data, error } = await supabase.rpc('admin_list_visits', { p_days: days, p_limit: limit });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/** Admin: give free CV download credits (1, 2, 3 … or -1 = all CVs free, 0 = off). */
export async function adminSetFreeCredits(userId, credits) {
  const { data, error } = await supabase.rpc('admin_set_free_cv_credits', {
    p_user_id: userId,
    p_credits: Number(credits) || 0
  });
  if (error) throw error;
  return data || { ok: true };
}

/** Admin: give premium directly (7d / 30d / 12m). */
export async function adminGrantPremium(userId, code) {
  const { data, error } = await supabase.rpc('admin_grant_premium', {
    p_user_id: userId,
    p_package_code: code || '30d'
  });
  if (error) throw error;
  return data || { ok: true };
}

/** Admin: edit a premium package price / active state. */
export async function adminUpdatePremiumPackage(code, price, active = true) {
  const { data, error } = await supabase.rpc('admin_update_premium_package', {
    p_code: code,
    p_price: Number(price) || 0,
    p_active: !!active
  });
  if (error) throw error;
  return data || { ok: true };
}

/** Admin: list every premium package (active and inactive). */
export async function adminListPremiumPackages() {
  const { data, error } = await supabase.rpc('admin_list_premium_packages');
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/** Admin: list premium purchase requests. */
export async function adminListPremiumRequests(status = '') {
  const { data, error } = await supabase.rpc('admin_list_premium_requests', { p_status: status || null });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/** Admin: accept or reject a premium purchase request. */
export async function adminDecidePremiumRequest(id, decision, note = null) {
  const { data, error } = await supabase.rpc('admin_decide_premium_request', {
    p_id: id,
    p_decision: decision,
    p_note: note || null
  });
  if (error) throw error;
  return data || { ok: true };
}

/** Public: active premium packages (7 days / 30 days / 12 months). */
export async function getPremiumPackages() {
  try {
    const { data, error } = await supabase.rpc('get_premium_packages');
    if (error) return [];
    return Array.isArray(data) ? data : [];
  } catch (e) { return []; }
}

/** Premium: submit a bKash payment request for a package. */
export async function requestPremium(packageCode, payment = {}) {
  try {
    const { data, error } = await supabase.rpc('request_premium', {
      p_package_code: packageCode,
      p_bkash_trx: payment.trx || null,
      p_bkash_from: payment.from || null
    });
    if (error) {
      if (isMissingFunction(error)) return { ok: false, error: 'unavailable' };
      return { ok: false, error: 'network', message: error.message || '' };
    }
    return data && typeof data === 'object' ? data : { ok: false, error: 'network' };
  } catch (err) {
    return { ok: false, error: 'network', message: (err && err.message) || '' };
  }
}

/** Premium: poll the caller's own premium request. */
export async function getMyPremiumRequest(id) {
  if (!id) return null;
  try {
    const { data, error } = await supabase.rpc('get_my_premium_request', { p_id: id });
    if (error) return null;
    return data && typeof data === 'object' ? data : null;
  } catch (err) { return null; }
}

/** Admin: last IP and visit count for each signed-in user. */
export async function adminUserActivity() {
  const { data, error } = await supabase.rpc('admin_user_activity');
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

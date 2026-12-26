// js/admin.js
// CVNova — Admin panel: user access (block / unblock / restrict with auto
// unblock time) and CV download request approval.

import { supabase } from './supabaseClient.js';
import { TEMPLATES, designForTemplate } from './templates-data.js';
import { gatedDownload } from './download-gate.js';
import { exportResumePdf } from './pdf-export.js';
import {
  getMyAccess, adminListUsers, adminListRequests, adminListLogins, adminSetStatus, adminDecideRequest,
  adminListAccounts, adminListGallery, adminGetGalleryItem,
  adminGrantFreeAccess, adminSetFreeItems,
  adminRevokeRequest, adminDeleteRequest, adminDeleteGalleryItem,
  adminListAdmins, adminAddAdmin, adminRemoveAdmin, adminListLogs,
  adminDeleteLog, adminClearLogs, adminListPhotoVault, adminDeletePhotoVault, adminClearPhotoVault,
  adminTrafficStats, adminListVisits, adminUserActivity,
  adminSetFreeCredits, adminGrantPremium, adminUpdatePremiumPackage,
  adminListPremiumRequests, adminDecidePremiumRequest, adminListPremiumPackages,
  formatDateTime, formatRemaining
} from './access.js';

const $ = (id) => document.getElementById(id);

// The floating English/বাংলা pill belongs to public pages. It sits over the
// admin buttons, so drop it here even when the body class is missing.
function hidePublicLangPill() {
  document.body.classList.add('page-admin');
  const pill = document.querySelector('.lang-switch');
  if (pill) pill.remove();
}
hidePublicLangPill();
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', hidePublicLangPill);
} else {
  setTimeout(hidePublicLangPill, 300);
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

let me = null;
let users = [];
let requests = [];
let logins = [];
let loginsError = '';
let loginsSetupMissing = false;
let accounts = [];
let accountsError = '';
let accountsSetupMissing = false;
let accountQuery = '';
let gallery = [];
let galleryError = '';
let gallerySetupMissing = false;
let galleryQuery = '';
let gallerySort = 'serial-asc';
let trafficDays = 7;
let traffic = null;
let visits = [];
let visitQuery = '';
let trafficError = '';
let trafficSetupMissing = false;
let userActivity = [];
let galleryDetailOpen = false;
let premiumPackages = [];
let premiumRequests = [];
let premiumError = '';
let premiumSetupMissing = false;
let seenPendingReqs = null;
let seenPendingPrem = null;
let soundEnabled = true;
try { soundEnabled = localStorage.getItem('cvnova-admin-sound') !== 'off'; } catch (e) {}
let audioCtx = null;
let titleTimer = null;
const BASE_TITLE = document.title;
let reqFilter = 'pending';
let reqQuery = '';
let admins = [];
let adminsError = '';
let adminsSetupMissing = false;
let logs = [];
let logsError = '';
let logsSetupMissing = false;
let vault = [];
let vaultError = '';
let vaultSetupMissing = false;
let galleryOpenId = null;
let galleryCurrentItem = null;
let userQuery = '';
let loginQuery = '';
let loading = false;
let refreshTimer = null;
let blockTarget = null;
let modalOpen = false;
let toastTimer = null;

function toast(msg, type = '') {
  const el = $('adminToast');
  if (!el) return;
  el.textContent = msg;
  el.className = 'admin-toast show' + (type === 'error' ? ' error' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

function showNotice(text, type = 'warn') {
  const el = $('adminNotice');
  if (!el) return;
  el.hidden = !text;
  el.textContent = text || '';
  el.className = 'admin-notice' + (text ? ' show ' + type : '');
}

function showLocked(title, text) {
  $('adminContent').hidden = true;
  $('adminLocked').hidden = false;
  $('adminLockedTitle').textContent = title;
  $('adminLockedText').textContent = text;
  if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = null; }
}

function adminError(err) {
  const m = String((err && (err.message || err.details || err.hint)) || '');
  if (/admin only|42501/i.test(m)) return 'Admin access is required.';
  if (/future/i.test(m)) return 'Unblock time must be in the future.';
  if (/already decided/i.test(m)) return 'This request was already decided.';
  if (/invalid input syntax for type uuid/i.test(m)) return 'Enter a valid user ID (UUID) or an email.';
  if (/user not found/i.test(m)) return 'No user found with that ID or email.';
  if (/already downloaded/i.test(m)) return 'This request was already downloaded. It cannot be revoked.';
  if (/owner admin emails/i.test(m)) return 'Owner admin emails cannot be removed.';
  if (/your own admin access/i.test(m)) return 'You cannot remove your own admin access.';
  if (/not in the added admin list/i.test(m)) return 'That email is not in the added admin list.';
  if (/valid email address/i.test(m)) return 'Enter a valid email address.';
  if (/request not found|not approved/i.test(m)) return 'This request was not found or is not approved.';
  if (/cv not found/i.test(m)) return 'That CV was already deleted.';
  if (/package not found/i.test(m)) return 'That premium package was not found.';
  if (/request not found/i.test(m)) return 'This request was not found.';
  if (/could not find the function|schema cache|does not exist|PGRST202/i.test(m)) {
    return 'Admin database is not set up. Run supabase/setup.sql (or supabase/free-items.sql) in Supabase SQL Editor.';
  }
  if (/network|fetch|failed to fetch/i.test(m)) return 'Network problem. Check your connection and try again.';
  return m || 'Something went wrong. Please try again.';
}

function timeAgo(iso) {
  const t = new Date(iso).getTime();
  if (!isFinite(t)) return '';
  const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return m + ' min ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + ' hr ago';
  const d = Math.floor(h / 24);
  if (d < 30) return d + ' day' + (d === 1 ? '' : 's') + ' ago';
  return formatDateTime(iso);
}

function pill(kind, label) {
  return `<span class="pill ${esc(kind)}">${esc(label)}</span>`;
}

/* ---------------- Requests ---------------- */

function statusPill(status) {
  if (status === 'pending') return pill('pending', 'Pending');
  if (status === 'approved') return pill('approved', 'Approved');
  if (status === 'rejected') return pill('rejected', 'Rejected');
  return pill('active', status || '—');
}

function renderRequests() {
  const host = $('reqList');
  if (!host) return;
  const rq = reqQuery.trim().toLowerCase();
  const list = requests.filter((r) =>
    (reqFilter === 'all' || r.status === reqFilter) &&
    (!rq || [r.email, r.user_name, r.resume_name, r.template_name, r.bkash_trx, r.admin_note, r.email]
      .some((v) => String(v ?? '').toLowerCase().includes(rq))));
  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const badge = $('reqTabBadge');
  badge.textContent = pendingCount;
  badge.hidden = pendingCount === 0;

  if (!list.length) {
    const emptyMap = {
      pending: 'No pending download requests right now.',
      approved: 'No approved requests yet.',
      rejected: 'No rejected requests yet.',
      all: 'No download requests yet.'
    };
    host.innerHTML = `<div class="admin-empty">${emptyMap[reqFilter] || 'Nothing here yet.'}</div>`;
    return;
  }

  host.innerHTML = list.map((r) => {
    const who = r.email || 'Unknown user';
    const nameBit = r.user_name ? ` (${r.user_name})` : '';
    const meta = [
      who + nameBit,
      r.template_name ? 'Template: ' + r.template_name : '',
      'Requested ' + timeAgo(r.created_at)
    ].filter(Boolean).join(' · ');
    const payBits = [];
    if (r.amount != null && r.amount !== '') payBits.push('Amount: ৳' + esc(r.amount));
    if (r.bkash_trx) payBits.push('bKash TrxID: ' + esc(r.bkash_trx));
    if (r.bkash_from) payBits.push('From: ' + esc(r.bkash_from));
    const payLine = payBits.length
      ? `<div class="ar-pay">${payBits.join(' · ')} — check bKash before you accept.</div>`
      : '';

    let actions = '';
    const delBtn = `<button type="button" class="btn btn-ghost btn-sm admin-reject" data-req-act="delete" data-id="${esc(r.id)}">Delete</button>`;
    if (r.status === 'pending') {
      actions = `<button type="button" class="btn btn-primary btn-sm" data-req-act="approved" data-id="${esc(r.id)}">Accept</button>
        <button type="button" class="btn btn-secondary btn-sm admin-reject" data-req-act="rejected" data-id="${esc(r.id)}">Reject</button>${delBtn}`;
    } else {
      const bits = [];
      if (r.status === 'approved') bits.push(r.used_at ? 'Downloaded ' + formatDateTime(r.used_at) : 'Not downloaded yet');
      if (r.decided_at) bits.push((r.status === 'approved' ? 'Accepted ' : 'Rejected ') + formatDateTime(r.decided_at));
      if (r.decided_by === 'auto') bits.push('auto-approved (no admin approval needed)');
      else if (r.decided_by) bits.push('by ' + r.decided_by);
      const revokeBtn = (r.status === 'approved' && !r.used_at)
        ? `<button type="button" class="btn btn-secondary btn-sm admin-block-btn" data-req-act="revoke" data-id="${esc(r.id)}">Revoke</button>`
        : '';
      actions = `<div class="admin-decision">${esc(bits.join(' · '))}</div>${revokeBtn}${delBtn}`;
    }

    return `<div class="admin-row" data-req-id="${esc(r.id)}">
      <div class="ar-main">
        <div class="ar-title">${esc(r.resume_name || 'Resume')} ${statusPill(r.status)}</div>
        <div class="ar-meta">${esc(meta)}</div>
        ${payLine}
        ${r.admin_note ? `<div class="ar-note">Admin note: ${esc(r.admin_note)}</div>` : ''}
      </div>
      <div class="ar-actions">${actions}</div>
    </div>`;
  }).join('');
}

$('reqList').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-req-act]');
  if (!btn) return;
  const id = btn.dataset.id;
  const decision = btn.dataset.reqAct;
  if (decision === 'revoke' || decision === 'delete') {
    const isRevoke = decision === 'revoke';
    if (!window.confirm(isRevoke
      ? 'Revoke this approved request? The user will need to pay again to download.'
      : 'Delete this request permanently?')) return;
    const row = btn.closest('.admin-row');
    const oldLabel = btn.textContent;
    if (row) row.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    btn.textContent = isRevoke ? 'Revoking…' : 'Deleting…';
    try {
      if (isRevoke) await adminRevokeRequest(id);
      else await adminDeleteRequest(id);
      toast(isRevoke ? 'Request revoked.' : 'Request deleted.');
      await loadAll({ silent: true });
    } catch (err) {
      toast(adminError(err), 'error');
      if (row && row.isConnected) {
        row.querySelectorAll('button').forEach((b) => { b.disabled = false; });
        btn.textContent = oldLabel;
      }
    }
    return;
  }
  let note = null;
  if (decision === 'rejected') {
    note = window.prompt('Reason for rejecting this download (optional):', '');
    if (note === null) return;
  }
  const row = btn.closest('.admin-row');
  const oldLabel = btn.textContent;
  if (row) row.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  btn.textContent = decision === 'approved' ? 'Accepting…' : 'Rejecting…';
  try {
    await adminDecideRequest(id, decision, note);
    toast(decision === 'approved'
      ? 'Approved. The user can download the PDF now.'
      : 'Request rejected.');
    await loadAll({ silent: true });
  } catch (err) {
    toast(adminError(err), 'error');
    if (row && row.isConnected) {
      row.querySelectorAll('button').forEach((b) => { b.disabled = false; });
      btn.textContent = oldLabel;
    }
    if (/already decided/i.test(String((err && err.message) || ''))) await loadAll({ silent: true });
  }
});

$('reqFilters').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-filter]');
  if (!btn) return;
  reqFilter = btn.dataset.filter;
  $('reqFilters').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
  renderRequests();
});

$('reqSearch').addEventListener('input', (e) => {
  reqQuery = e.target.value;
  renderRequests();
});

/* ---------------- Users ---------------- */

function userStatus(u) {
  return (u && u.status) || 'active';
}

function userStatusPill(u) {
  const st = userStatus(u);
  if (st === 'blocked') {
    return pill('blocked', u.blocked_until ? 'Blocked' : 'Blocked · manual');
  }
  if (st === 'restricted') return pill('restricted', 'Restricted');
  return pill('active', 'Active');
}

function activityFor(userId, email) {
  const emailKey = String(email || '').trim().toLowerCase();
  let hit = null;
  if (userId) hit = userActivity.find((a) => a.user_id === userId) || null;
  if (!hit && emailKey) hit = userActivity.find((a) => String(a.email || '').trim().toLowerCase() === emailKey) || null;
  return hit;
}

function activityText(a) {
  if (!a || !a.last_ip) return '';
  const place = [a.city, a.country].filter(Boolean).join(', ');
  const seen = a.last_visit_at ? 'Last seen ' + timeAgo(a.last_visit_at) : '';
  return ['IP: ' + a.last_ip + (place ? ' (' + place + ')' : ''), a.isp || '', seen]
    .filter(Boolean).join(' · ');
}

function userMeta(u) {
  const bits = [];
  if (u.email) bits.push(u.email);
  if (u.joined_at) bits.push('Joined ' + formatDateTime(u.joined_at));
  if (u.last_sign_in_at) bits.push('Last sign in ' + timeAgo(u.last_sign_in_at));
  if (userStatus(u) === 'blocked') {
    if (u.blocked_until) {
      bits.push('Auto-unblocks ' + formatDateTime(u.blocked_until) + ' (' + formatRemaining(u.blocked_until) + ')');
    } else {
      bits.push('No end time — unblocks only when you click Unblock');
    }
  } else if (userStatus(u) === 'restricted') {
    bits.push('Download disabled');
  }
  return bits.join(' · ');
}

const FREE_ITEM_LABELS = {
  cv: 'CV',
  templates: 'Paid templates',
  appointment: 'Appointment letter',
  application: 'Application letter'
};

function freeItemsText(items) {
  if (!items || typeof items !== 'object') return [];
  return Object.keys(FREE_ITEM_LABELS).filter((k) => items[k]).map((k) => FREE_ITEM_LABELS[k]);
}

function userActions(u) {
  if (me && u.user_id === (me.id || me.user_id)) {
    return '<span class="admin-you">This is you</span>';
  }
  const st = userStatus(u);
  const id = esc(u.user_id);
  const buttons = [];
  if (u.free_access) {
    buttons.push(`<button type="button" class="btn btn-secondary btn-sm" data-user-act="free-off" data-id="${id}">Revoke free</button>`);
  } else {
    buttons.push(`<button type="button" class="btn btn-secondary btn-sm" data-user-act="free-on" data-id="${id}">Make free</button>`);
  }
  if (st !== 'active') {
    buttons.push(`<button type="button" class="btn btn-primary btn-sm" data-user-act="active" data-id="${id}">${st === 'blocked' ? 'Unblock' : 'Unrestrict'}</button>`);
  }
  if (st !== 'restricted') {
    buttons.push(`<button type="button" class="btn btn-secondary btn-sm" data-user-act="restricted" data-id="${id}">Restrict</button>`);
  }
  buttons.push(`<button type="button" class="btn btn-secondary btn-sm admin-block-btn" data-user-act="block" data-id="${id}">${st === 'blocked' ? 'Change time' : 'Block…'}</button>`);
  buttons.push(`<button type="button" class="btn btn-ghost btn-sm" data-user-act="pick" data-id="${id}" title="Put this user in the Give or change access box">Select ↑</button>`);
  return buttons.join('');
}

function renderUsers() {
  const host = $('userList');
  if (!host) return;
  const q = userQuery.trim().toLowerCase();
  const list = q
    ? users.filter((u) => (u.email || '').toLowerCase().includes(q) || (u.full_name || '').toLowerCase().includes(q))
    : users;

  $('userTabBadge').textContent = users.length;

  if (!users.length) {
    host.innerHTML = '<div class="admin-empty">No users found yet.</div>';
    return;
  }
  if (!list.length) {
    host.innerHTML = `<div class="admin-empty">No user matches “${esc(userQuery.trim())}”.</div>`;
    return;
  }

  host.innerHTML = list.map((u) => {
    const title = u.full_name || u.email || 'User';
    const meta = userMeta(u);
    const reason = u.reason && userStatus(u) !== 'active'
      ? `<div class="ar-note">Reason: ${esc(u.reason)}</div>` : '';
    const freeList = (!u.free_access && u.free_items) ? freeItemsText(u.free_items) : [];
    const extraBits = [];
    if (freeList.length) extraBits.push('Free items: ' + freeList.join(', '));
    if (Number(u.free_cv_credits) === -1) extraBits.push('All CVs free (admin offer)');
    else if (Number(u.free_cv_credits) > 0) extraBits.push(Number(u.free_cv_credits) + ' free CV download' + (Number(u.free_cv_credits) === 1 ? '' : 's') + ' left');
    const premActive = u.premium_until && new Date(u.premium_until).getTime() > Date.now();
    if (premActive) extraBits.push('Premium until ' + formatDateTime(u.premium_until) + ' (' + formatRemaining(u.premium_until) + ')');
    const freeLine = extraBits.length
      ? `<div class="ar-meta">${esc(extraBits.join(' · '))}</div>` : '';
    const premPill = premActive ? pill('approved', '⭐ Premium') : '';
    const ipInfo = activityText(activityFor(u.user_id, u.email));
    const ipLine = ipInfo ? `<div class="ar-meta ar-ip">${esc(ipInfo)}</div>` : '';
    return `<div class="admin-row" data-user-id="${esc(u.user_id)}">
      <div class="ar-main">
        <div class="ar-title">${esc(title)} ${userStatusPill(u)} ${u.free_access ? pill('approved', 'Free access') : ''} ${premPill}</div>
        <div class="ar-meta">${esc(meta)}</div>
        <div class="ar-meta" style="font-family:monospace;font-size:0.76rem;">User ID: ${esc(u.user_id)}</div>
        ${freeLine}
        ${ipLine}
        ${reason}
      </div>
      <div class="ar-actions">${userActions(u)}</div>
    </div>`;
  }).join('');
}

$('userList').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-user-act]');
  if (!btn) return;
  const id = btn.dataset.id;
  const act = btn.dataset.userAct;
  const user = users.find((u) => u.user_id === id);

  if (act === 'pick') {
    const input = $('freeAccessUserId');
    if (input) {
      input.value = id;
      input.dispatchEvent(new Event('input'));
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input.focus({ preventScroll: true });
      toast('This user is selected above. Tick the free items or click an action.');
    }
    return;
  }

  if (act === 'free-on' || act === 'free-off') {
    const free = act === 'free-on';
    btn.disabled = true;
    btn.textContent = free ? 'Granting…' : 'Revoking…';
    try {
      await adminGrantFreeAccess(id, free);
      toast(free ? 'Free access granted. This user can download paid items for free.' : 'Free access revoked.');
      await loadAll({ silent: true });
    } catch (err) {
      toast(adminError(err), 'error');
      btn.disabled = false;
      btn.textContent = free ? 'Make free' : 'Revoke free';
    }
    return;
  }

  if (!user) return;

  if (act === 'block') {
    openBlockModal(user);
    return;
  }

  let status = act;
  let reason = null;
  if (status === 'active') {
    const label = userStatus(user) === 'blocked' ? 'Unblock' : 'Remove restriction from';
    if (!window.confirm(`${label} ${user.email || 'this user'}?`)) return;
  } else if (status === 'restricted') {
    reason = 'Restricted by admin';
  }

  const row = btn.closest('.admin-row');
  const oldLabel = btn.textContent;
  if (row) row.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  btn.textContent = status === 'active' ? 'Updating…' : 'Restricting…';
  try {
    await adminSetStatus(id, status, null, reason);
    if (status === 'active') toast('User is active again.');
    else toast('User restricted. CV download is disabled.');
    await loadAll({ silent: true });
  } catch (err) {
    toast(adminError(err), 'error');
    if (row && row.isConnected) {
      row.querySelectorAll('button').forEach((b) => { b.disabled = false; });
      btn.textContent = oldLabel;
    }
  }
});

$('userSearch').addEventListener('input', (e) => {
  userQuery = e.target.value;
  renderUsers();
});

/* ---------------- Block modal ---------------- */

$('blockDuration').addEventListener('change', (e) => {
  const custom = e.target.value === 'custom';
  $('blockCustomWrap').hidden = !custom;
  if (custom && !$('blockUntil').value) {
    const d = new Date(Date.now() + 24 * 3600 * 1000);
    d.setSeconds(0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    $('blockUntil').value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
});

function openBlockModal(user) {
  blockTarget = user;
  modalOpen = true;
  const st = userStatus(user);
  $('blockModalTitle').textContent = st === 'blocked' ? 'Change block' : 'Block user';
  $('blockTarget').textContent = (user.full_name ? user.full_name + ' — ' : '') + (user.email || 'User');
  $('blockDuration').value = '86400';
  $('blockCustomWrap').hidden = true;
  $('blockUntil').value = '';
  $('blockReason').value = user.reason || '';
  $('blockErr').textContent = '';
  const btn = $('blockConfirm');
  btn.disabled = false;
  btn.textContent = st === 'blocked' ? 'Update block' : 'Block user';
  $('blockModal').hidden = false;
  setTimeout(() => $('blockDuration').focus(), 30);
}

function closeBlockModal() {
  modalOpen = false;
  blockTarget = null;
  $('blockModal').hidden = true;
}

$('blockCancel').addEventListener('click', closeBlockModal);
$('blockModal').addEventListener('click', (e) => {
  if (e.target === $('blockModal')) closeBlockModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (modalOpen) closeBlockModal();
  if (galleryDetailOpen) closeGalleryModal();
});

$('blockConfirm').addEventListener('click', async () => {
  if (!blockTarget) return;
  const errEl = $('blockErr');
  errEl.textContent = '';
  const choice = $('blockDuration').value;
  let untilIso = null;

  if (choice === 'custom') {
    const v = $('blockUntil').value;
    if (!v) { errEl.textContent = 'Pick the date and time when the block should lift.'; return; }
    const d = new Date(v);
    if (isNaN(d.getTime())) { errEl.textContent = 'Enter a valid date and time.'; return; }
    if (d.getTime() <= Date.now() + 5000) { errEl.textContent = 'Unblock time must be in the future.'; return; }
    untilIso = d.toISOString();
  } else if (choice !== 'forever') {
    const secs = Number(choice) || 0;
    untilIso = new Date(Date.now() + secs * 1000).toISOString();
  }

  const reason = $('blockReason').value.trim();
  const btn = $('blockConfirm');
  btn.disabled = true;
  btn.textContent = 'Blocking…';
  try {
    await adminSetStatus(blockTarget.user_id, 'blocked', untilIso, reason || null);
    closeBlockModal();
    toast(untilIso ? 'User blocked. The block will lift automatically at the set time.' : 'User blocked until you unblock them.');
    await loadAll({ silent: true });
  } catch (err) {
    errEl.textContent = adminError(err);
    btn.disabled = false;
    btn.textContent = 'Block user';
  }
});

/* ---------------- Logins ---------------- */

function providerInfo(provider) {
  const v = String(provider || 'email').toLowerCase();
  if (v === 'google') return { label: 'Google', cls: 'provider-google' };
  if (v === 'facebook') return { label: 'Facebook', cls: 'provider-facebook' };
  return { label: 'Email', cls: 'provider-email' };
}

function renderLogins() {
  const host = $('loginList');
  if (!host) return;
  $('loginTabBadge').textContent = logins.length;

  if (loginsSetupMissing) {
    host.innerHTML = `
      <div class="login-setup">
        <div class="ls-ico" aria-hidden="true">🔐</div>
        <h3>Login records are not set up yet</h3>
        <p>Run one SQL file in Supabase to turn this tab on. It takes about a minute.</p>
        <ol>
          <li>Open Supabase Dashboard → <strong>SQL Editor</strong> → <strong>New query</strong>.</li>
          <li>Paste the whole file <code>supabase/setup.sql</code>.</li>
          <li>Click <strong>Run</strong>.</li>
          <li>Come back here and click <strong>Check again</strong>.</li>
        </ol>
        <button type="button" class="btn btn-primary btn-sm" id="loginRetryBtn">↻ Check again</button>
      </div>`;
    const retry = $('loginRetryBtn');
    if (retry) retry.addEventListener('click', () => loadAll());
    return;
  }

  if (loginsError) {
    host.innerHTML = `<div class="admin-empty">${esc(loginsError)}</div>`;
    return;
  }

  if (!logins.length) {
    host.innerHTML = `
      <div class="login-setup">
        <div class="ls-ico" aria-hidden="true">👤</div>
        <h3>No login records yet</h3>
        <p>The tab is ready. A record is saved each time a user signs in with email, Google or Facebook. If someone signed in before this setup, it will show here after they sign in once more.</p>
      </div>`;
    return;
  }

  const q = loginQuery.trim().toLowerCase();
  const list = q
    ? logins.filter((l) => [l.email, l.full_name, providerInfo(l.provider).label, l.provider_id]
        .some((v) => String(v || '').toLowerCase().includes(q)))
    : logins;
  if (!list.length) {
    host.innerHTML = `<div class="admin-empty">No login matches “${esc(loginQuery.trim())}”.</div>`;
    return;
  }

  host.innerHTML = list.map((l) => {
    const pv = providerInfo(l.provider);
    const count = Number(l.login_count) || 0;
    const lastVal = l.last_login_at
      ? `${esc(formatDateTime(l.last_login_at))} <span class="lc-ago">· ${esc(timeAgo(l.last_login_at))}</span>`
      : '<span class="lc-never">Not recorded yet</span>';
    const cells = [
      `<div><dt>Last login</dt><dd>${lastVal}</dd></div>`,
      `<div><dt>Times logged in</dt><dd>${count}</dd></div>`
    ];
    if (l.full_name) cells.push(`<div><dt>Name</dt><dd>${esc(l.full_name)}</dd></div>`);
    if (l.provider_id) {
      const label = pv.label === 'Email' ? 'Account ID' : pv.label + ' ID';
      cells.push(`<div><dt>${esc(label)}</dt><dd>${esc(l.provider_id)}</dd></div>`);
    }
    const lIp = activityFor(l.user_id, l.email);
    if (lIp && lIp.last_ip) {
      const lPlace = [lIp.city, lIp.country].filter(Boolean).join(', ');
      cells.push(`<div><dt>Last IP</dt><dd><span class="mono">${esc(lIp.last_ip)}</span>${lPlace ? ` <span class="lc-ago">· ${esc(lPlace)}</span>` : ''}</dd></div>`);
    }
    return `<div class="login-card" data-login-id="${esc(l.user_id)}">
      <div class="lc-head">
        <div class="lc-email">${esc(l.email || l.full_name || 'User')}</div>
        <span class="pill ${pv.cls}">${esc(pv.label)} login</span>
      </div>
      <dl class="lc-grid">${cells.join('')}</dl>
    </div>`;
  }).join('');
}

$('loginSearch').addEventListener('input', (e) => {
  loginQuery = e.target.value;
  renderLogins();
});

/* ---------------- Accounts ---------------- */

function renderAccounts() {
  const host = $('accountList');
  if (!host) return;
  $('accountTabBadge').textContent = accounts.length;

  if (accountsSetupMissing) {
    host.innerHTML = `
      <div class="login-setup">
        <div class="ls-ico" aria-hidden="true">👤</div>
        <h3>Accounts list is not set up yet</h3>
        <p>Run one SQL file in Supabase to turn this tab on. It takes about a minute.</p>
        <ol>
          <li>Open Supabase Dashboard → <strong>SQL Editor</strong> → <strong>New query</strong>.</li>
          <li>Paste the whole file <code>supabase/users.sql</code> (or <code>supabase/setup.sql</code>).</li>
          <li>Click <strong>Run</strong>.</li>
          <li>Come back here and click <strong>Check again</strong>.</li>
        </ol>
        <button type="button" class="btn btn-primary btn-sm" id="accountRetryBtn">↻ Check again</button>
      </div>`;
    const retry = $('accountRetryBtn');
    if (retry) retry.addEventListener('click', () => loadAll());
    return;
  }

  if (accountsError) {
    host.innerHTML = `<div class="admin-empty">${esc(accountsError)}</div>`;
    return;
  }

  if (!accounts.length) {
    host.innerHTML = `
      <div class="login-setup">
        <div class="ls-ico" aria-hidden="true">👤</div>
        <h3>No accounts yet</h3>
        <p>Each account made with Email, Google or Facebook appears here automatically after signup.</p>
      </div>`;
    return;
  }

  const q = accountQuery.trim().toLowerCase();
  const list = q
    ? accounts.filter((a) => [a.email, a.full_name, providerInfo(a.provider).label, a.provider_id]
        .some((v) => String(v || '').toLowerCase().includes(q)))
    : accounts;
  if (!list.length) {
    host.innerHTML = `<div class="admin-empty">No account matches “${esc(accountQuery.trim())}”.</div>`;
    return;
  }

  host.innerHTML = list.map((a) => {
    const pv = providerInfo(a.provider);
    const pwPill = a.password_saved
      ? pill('approved', 'Password saved (hashed)')
      : pill('restricted', 'No password saved');
    const lastVal = a.last_sign_in_at
      ? `${esc(formatDateTime(a.last_sign_in_at))} <span class="lc-ago">· ${esc(timeAgo(a.last_sign_in_at))}</span>`
      : '<span class="lc-never">Never signed in</span>';
    const cells = [
      `<div><dt>Name</dt><dd>${esc(a.full_name || '—')}</dd></div>`,
      `<div><dt>Password saved</dt><dd>${a.password_saved ? 'Yes' : 'No'}</dd></div>`,
      `<div><dt>Created</dt><dd>${a.created_at ? esc(formatDateTime(a.created_at)) : '—'}</dd></div>`,
      `<div><dt>Last login</dt><dd>${lastVal}</dd></div>`
    ];
    if (a.provider_id) {
      const label = pv.label === 'Email' ? 'Account ID' : pv.label + ' ID';
      cells.push(`<div><dt>${esc(label)}</dt><dd>${esc(a.provider_id)}</dd></div>`);
    }
    cells.push(`<div><dt>Email confirmed</dt><dd>${a.email_confirmed ? 'Yes' : 'No'}</dd></div>`);
    const aIp = activityFor(a.user_id, a.email);
    if (aIp && aIp.last_ip) {
      const aPlace = [aIp.city, aIp.country].filter(Boolean).join(', ');
      cells.push(`<div><dt>Last IP</dt><dd><span class="mono">${esc(aIp.last_ip)}</span>${aPlace ? ` <span class="lc-ago">· ${esc(aPlace)}</span>` : ''}</dd></div>`);
    }
    return `<div class="login-card" data-account-id="${esc(a.user_id)}">
      <div class="lc-head">
        <div class="lc-email">${esc(a.email || a.full_name || 'User')}</div>
        <span class="pill ${pv.cls}">${esc(pv.label)}</span>
        ${pwPill}
      </div>
      <dl class="lc-grid">${cells.join('')}</dl>
    </div>`;
  }).join('');
}

$('accountSearch').addEventListener('input', (e) => {
  accountQuery = e.target.value;
  renderAccounts();
});

/* ---------------- CV Gallery ---------------- */

function gallerySectionHtml(sec) {
  if (!sec || typeof sec !== 'object') return '';
  const title = esc(sec.title || sec.type || 'Section');
  const plainTypes = ['summary', 'declaration', 'skills', 'interests'];
  if (plainTypes.includes(sec.type)) {
    let content = String(sec.content || '').trim();
    if (sec.type === 'skills' && content) {
      content = content.split(',').map(x => x.trim()).filter(Boolean).join(' · ');
    }
    return `<div class="gm-section"><h4>${title}</h4><p class="gm-item">${content ? esc(content) : '<span class="gm-sub">—</span>'}</p></div>`;
  }
  const items = Array.isArray(sec.items) ? sec.items : [];
  if (!items.length) return `<div class="gm-section"><h4>${title}</h4><p class="gm-item gm-sub">—</p></div>`;
  const rows = items.map((it) => {
    if (!it || typeof it !== 'object') return `<p class="gm-item">${esc(String(it))}</p>`;
    const main = it.role || it.degree || it.name || it.title || it.label || it.designation || '';
    const sub = [
      it.company || it.school || it.institution || it.issuer || it.organization || it.subtitle || '',
      it.location || '',
      it.dates || ''
    ].filter(Boolean).join(' · ');
    const extra = [it.description, it.details, it.link, it.email, it.phone, it.journal, it.authors]
      .filter(Boolean).join(' · ');
    const bullets = String(it.bullets || '').split('\n')
      .map(l => l.replace(/^[•\-*]\s*/, '').trim()).filter(Boolean);
    return `<p class="gm-item"><strong>${esc(main || '—')}</strong>${sub ? `<span class="gm-sub">${esc(sub)}</span>` : ''}${extra ? `<span class="gm-sub">${esc(extra)}</span>` : ''}${bullets.length ? `<ul>${bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</p>`;
  }).join('');
  return `<div class="gm-section"><h4>${title}</h4>${rows}</div>`;
}

function renderGallery() {
  const host = $('galleryList');
  if (!host) return;
  $('galleryTabBadge').textContent = gallery.length;

  if (gallerySetupMissing) {
    host.innerHTML = `
      <div class="gallery-setup">
        <div class="gs-ico" aria-hidden="true">🖼️</div>
        <h3>CV Gallery is not set up yet</h3>
        <p>Run one SQL file in Supabase to turn this tab on. It takes about a minute.</p>
        <ol style="text-align:left;max-width:460px;margin:0 auto 12px;font-size:0.9rem;">
          <li>Open Supabase Dashboard → <strong>SQL Editor</strong> → <strong>New query</strong>.</li>
          <li>Paste the whole file <code>supabase/cv-gallery.sql</code> (or <code>supabase/setup.sql</code>).</li>
          <li>Click <strong>Run</strong>.</li>
          <li>Come back here and click <strong>Check again</strong>.</li>
        </ol>
        <button type="button" class="btn btn-primary btn-sm" id="galleryRetryBtn">↻ Check again</button>
      </div>`;
    const retry = $('galleryRetryBtn');
    if (retry) retry.addEventListener('click', () => loadAll());
    return;
  }

  if (galleryError) {
    host.innerHTML = `<div class="admin-empty">${esc(galleryError)}</div>`;
    return;
  }

  if (!gallery.length) {
    host.innerHTML = `
      <div class="gallery-setup">
        <div class="gs-ico" aria-hidden="true">📄</div>
        <h3>No CVs in the gallery yet</h3>
        <p>Open the builder and create or edit a CV. It appears here by serial number with the name, contact, photo and full details — even if the visitor did not sign in.</p>
      </div>`;
    return;
  }

  const q = galleryQuery.trim().toLowerCase();
  const filtered = q
    ? gallery.filter((g) => [g.id, g.full_name, g.email, g.phone, g.job_title, g.resume_name, g.template_name, g.language]
        .some((v) => String(v ?? '').toLowerCase().includes(q)))
    : gallery;
  if (!filtered.length) {
    host.innerHTML = `<div class="admin-empty">No CV matches “${esc(galleryQuery.trim())}”.</div>`;
    return;
  }
  const dir = gallerySort === 'serial-desc' ? -1 : 1;
  const list = [...filtered].sort((a, b) => (Number(a.id) - Number(b.id)) * dir);

  host.innerHTML = list.map((g) => {
    const name = g.full_name || 'No name yet';
    const contact = [g.email, g.phone].filter(Boolean).join(' · ');
    const meta = [
      contact,
      g.resume_name ? 'Resume: ' + g.resume_name : '',
      g.template_name ? 'Template: ' + g.template_name : '',
      g.language === 'bn' ? 'বাংলা' : 'English',
      g.has_photo ? 'Photo ✓' : 'No photo',
      'Updated ' + timeAgo(g.updated_at || g.created_at)
    ].filter(Boolean).join(' · ');
    const accountPill = g.is_guest ? pill('guest', 'Guest (no login)') : pill('active', 'Signed in');
    const langPill = g.language === 'bn' ? pill('bn', 'বাংলা') : '';
    const thumb = g.photo_thumb
      ? `<img class="gal-thumb" src="${esc(g.photo_thumb)}" alt="Photo of ${esc(name)}" loading="lazy" />`
      : `<span class="gal-thumb gal-thumb-empty" aria-hidden="true">${g.has_photo ? '👤' : '—'}</span>`;
    return `<div class="admin-row gallery-row" data-gallery-id="${esc(g.id)}">
      <button type="button" class="gal-thumb-btn" data-gallery-view="${esc(g.id)}" aria-label="View CV #${esc(g.id)} photo and details">${thumb}</button>
      <div class="ar-main">
        <div class="ar-title"><span class="gal-serial">#${esc(g.id)}</span> ${esc(name)} ${accountPill} ${langPill}</div>
        <div class="ar-meta">${esc(meta)}</div>
      </div>
      <div class="ar-actions">
        <button type="button" class="btn btn-secondary btn-sm" data-gallery-view="${esc(g.id)}">View details</button>
        <button type="button" class="btn btn-ghost btn-sm admin-reject" data-gallery-delete="${esc(g.id)}">Delete</button>
      </div>
    </div>`;
  }).join('');
}

/* ---------------- Photo vault (private real-size photos) ---------------- */

const VAULT_BUCKET = 'cv-photos';
const vaultUrlCache = new Map(); // id -> { url, exp }
let vaultPreviewId = null;
let vaultThumbIO = null;

function sizeText(bytes) {
  const n = Number(bytes) || 0;
  if (!n) return 'size unknown';
  if (n < 1024) return n + ' B';
  if (n < 1048576) return (n / 1024).toFixed(0) + ' KB';
  return (n / 1048576).toFixed(1) + ' MB';
}

function renderVault() {
  const host = $('vaultList');
  if (!host) return;
  const badge = $('vaultTabBadge');
  if (badge) badge.textContent = vault.length;

  if (vaultSetupMissing) {
    host.innerHTML = `
      <div class="gallery-setup">
        <div class="gs-ico" aria-hidden="true">🔒</div>
        <h3>Photo vault is not set up yet</h3>
        <p>Run one SQL file in Supabase to turn this tab on. It takes about a minute.</p>
        <ol style="text-align:left;max-width:460px;margin:0 auto 12px;font-size:0.9rem;">
          <li>Open Supabase Dashboard → <strong>SQL Editor</strong> → <strong>New query</strong>.</li>
          <li>Paste the whole file <code>supabase/photo-vault.sql</code>.</li>
          <li>Click <strong>Run</strong>.</li>
          <li>Come back here and click <strong>↻ Refresh</strong>.</li>
        </ol>
      </div>`;
    return;
  }

  if (vaultError) {
    host.innerHTML = `<div class="admin-empty">${esc(vaultError)}</div>`;
    return;
  }

  if (!vault.length) {
    host.innerHTML = `
      <div class="gallery-setup">
        <div class="gs-ico" aria-hidden="true">🖼️</div>
        <h3>No photos in the vault yet</h3>
        <p>Upload a photo in the CV builder. The original photo then appears here at its real size.</p>
      </div>`;
    return;
  }

  host.innerHTML = vault.map((v) => {
    const meta = [
      sizeText(v.size_bytes),
      v.mime_type || 'image',
      'Saved ' + timeAgo(v.created_at)
    ].filter(Boolean).join(' · ');
    const thumbUrl = (vaultUrlCache.get(String(v.id)) || {}).url || '';
    const thumb = thumbUrl
      ? `<img src="${esc(thumbUrl)}" alt="" loading="lazy" decoding="async" />`
      : '<span aria-hidden="true">🖼️</span>';
    return `<div class="admin-row" data-vault-id="${esc(v.id)}">
      <button type="button" class="vault-thumb${thumbUrl ? ' ready' : ''}" data-vault-preview="${esc(v.id)}" aria-label="Preview photo #${esc(v.id)}">${thumb}</button>
      <div class="ar-main">
        <div class="ar-title">${esc(v.file_name || 'photo')} <span class="admin-badge muted">#${esc(v.id)}</span></div>
        <div class="ar-meta">${esc(meta)}</div>
      </div>
      <div class="ar-actions">
        <button type="button" class="btn btn-secondary btn-sm" data-vault-preview="${esc(v.id)}">👁 Preview</button>
        <button type="button" class="btn btn-secondary btn-sm" data-vault-download="${esc(v.id)}">⬇ Download</button>
        <button type="button" class="btn btn-ghost btn-sm admin-reject" data-vault-delete="${esc(v.id)}">Delete</button>
      </div>
    </div>`;
  }).join('');

  observeVaultThumbs();
}

/* Signed links are short-lived, so ask for one only when a photo is shown. */
async function vaultUrl(item) {
  const key = String(item.id);
  const hit = vaultUrlCache.get(key);
  if (hit && hit.exp > Date.now()) return hit.url;
  const { data, error } = await supabase.storage.from(VAULT_BUCKET).createSignedUrl(item.storage_path, 3600);
  if (error) throw error;
  const url = data && data.signedUrl;
  if (!url) throw new Error('Could not create a photo link.');
  vaultUrlCache.set(key, { url, exp: Date.now() + 3300 * 1000 });
  return url;
}

async function loadVaultThumb(btn) {
  const item = vault.find((v) => String(v.id) === btn.dataset.vaultPreview);
  if (!item || btn.classList.contains('ready')) return;
  try {
    const url = await vaultUrl(item);
    const img = document.createElement('img');
    img.src = url;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    btn.replaceChildren(img);
    btn.classList.add('ready');
  } catch {
    // Keep the placeholder. Preview and Download still report the real error.
  }
}

function observeVaultThumbs() {
  const thumbs = Array.from(document.querySelectorAll('#vaultList .vault-thumb:not(.ready)'));
  if (!thumbs.length) return;
  if (!('IntersectionObserver' in window)) {
    thumbs.forEach((t) => loadVaultThumb(t));
    return;
  }
  if (!vaultThumbIO) {
    vaultThumbIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        vaultThumbIO.unobserve(en.target);
        loadVaultThumb(en.target);
      });
    }, { rootMargin: '200px' });
  }
  thumbs.forEach((t) => vaultThumbIO.observe(t));
}

function openVaultPreview(id) {
  const item = vault.find((v) => String(v.id) === String(id));
  if (!item) return;
  const modal = $('vaultModal');
  if (!modal) return;
  vaultPreviewId = item.id;
  $('vaultModalTitle').textContent = item.file_name || 'Photo preview';
  $('vaultPreviewMeta').textContent = [
    '#' + item.id,
    sizeText(item.size_bytes),
    item.mime_type || 'image',
    'Saved ' + timeAgo(item.created_at)
  ].filter(Boolean).join(' · ');
  const img = $('vaultPreviewImg');
  img.removeAttribute('src');
  img.alt = 'Photo ' + (item.file_name || '#' + item.id);
  modal.hidden = false;
  vaultUrl(item)
    .then((url) => { img.src = url; })
    .catch((err) => { toast('Could not show the photo. ' + vaultHint(err), 'error'); });
}

function closeVaultPreview() {
  const modal = $('vaultModal');
  if (modal) modal.hidden = true;
  const img = $('vaultPreviewImg');
  if (img) img.removeAttribute('src');
  vaultPreviewId = null;
}

function vaultHint(err) {
  if (isMissingFunction(err)) {
    return 'Photo vault is not set up yet. Run supabase/photo-vault.sql in Supabase SQL Editor, then refresh this page.';
  }
  return adminError(err);
}

function vaultCleanHint(err) {
  if (isMissingFunction(err)) {
    return 'Delete all is not set up yet. Run supabase/photo-vault.sql again in Supabase SQL Editor, then refresh this page.';
  }
  return adminError(err);
}

async function downloadVaultPhoto(id) {
  const item = vault.find((v) => String(v.id) === String(id));
  if (!item) return;
  try {
    const { data, error } = await supabase.storage.from(VAULT_BUCKET).download(item.storage_path);
    if (error) throw error;
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.file_name || 'cv-photo.jpg';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    toast('Photo downloaded.');
  } catch (err) {
    toast('Could not download the photo. ' + vaultHint(err), 'error');
  }
}

async function deleteVaultPhoto(id) {
  if (!window.confirm('Delete photo #' + id + ' from the vault? The file is removed for good.')) return;
  try {
    await adminDeletePhotoVault(id);
    vault = vault.filter((v) => String(v.id) !== String(id));
    vaultUrlCache.delete(String(id));
    renderVault();
    toast('Photo #' + id + ' deleted.');
  } catch (err) {
    toast(vaultHint(err), 'error');
  }
}

async function clearVault() {
  if (!vault.length) { toast('There are no photos to delete.'); return; }
  if (!window.confirm('Delete all ' + vault.length + ' photos from the vault? Every file is removed for good.')) return;
  const btn = $('vaultClearBtn');
  const label = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = 'Deleting…'; }
  try {
    await adminClearPhotoVault();
    vault = [];
    vaultUrlCache.clear();
    closeVaultPreview();
    renderVault();
    toast('All vault photos deleted.');
  } catch (err) {
    toast(vaultCleanHint(err), 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = label; }
  }
}

$('vaultList').addEventListener('click', async (e) => {
  const pv = e.target.closest('[data-vault-preview]');
  if (pv) { openVaultPreview(pv.dataset.vaultPreview); return; }
  const dl = e.target.closest('[data-vault-download]');
  if (dl) { await downloadVaultPhoto(dl.dataset.vaultDownload); return; }
  const del = e.target.closest('[data-vault-delete]');
  if (del) { await deleteVaultPhoto(del.dataset.vaultDelete); return; }
});

$('vaultClearBtn').addEventListener('click', clearVault);
$('vaultModalClose').addEventListener('click', closeVaultPreview);
$('vaultModal').addEventListener('click', (e) => {
  if (e.target === $('vaultModal')) closeVaultPreview();
});
$('vaultModalDownload').addEventListener('click', () => {
  if (vaultPreviewId !== null) downloadVaultPhoto(vaultPreviewId);
});
$('vaultModalDelete').addEventListener('click', async () => {
  if (vaultPreviewId === null) return;
  const id = vaultPreviewId;
  await deleteVaultPhoto(id);
  if (!vault.some((v) => String(v.id) === String(id))) closeVaultPreview();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('vaultModal').hidden) closeVaultPreview();
});

/* ---------------- Traffic & visitors ---------------- */

function trafficStatCard(label, value, cls = '') {
  return `<div class="traffic-stat ${cls}"><div class="ts-num">${esc(value)}</div><div class="ts-label">${esc(label)}</div></div>`;
}

function shortDay(day, days) {
  const d = new Date(String(day) + 'T00:00:00');
  if (isNaN(d.getTime())) return String(day || '');
  if (days > 90) return d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function renderTraffic() {
  const host = $('visitList');
  if (!host) return;
  $('trafficTabBadge').textContent = visits.length;
  const setupHost = $('trafficSetup');
  const body = $('trafficBody');

  if (trafficSetupMissing) {
    body.hidden = true;
    setupHost.hidden = false;
    setupHost.innerHTML = `
      <div class="login-setup">
        <div class="ls-ico" aria-hidden="true">📈</div>
        <h3>Visitor tracking is not set up yet</h3>
        <p>Run one SQL file in Supabase to turn the Traffic tab, visitor IPs and CV photo thumbnails on. It takes about a minute.</p>
        <ol>
          <li>Open Supabase Dashboard → <strong>SQL Editor</strong> → <strong>New query</strong>.</li>
          <li>Paste the whole file <code>supabase/admin-pro.sql</code>.</li>
          <li>Click <strong>Run</strong>.</li>
          <li>Come back here and click <strong>Check again</strong>.</li>
        </ol>
        <button type="button" class="btn btn-primary btn-sm" id="trafficRetryBtn">↻ Check again</button>
      </div>`;
    const retry = $('trafficRetryBtn');
    if (retry) retry.addEventListener('click', () => loadAll());
    return;
  }

  setupHost.hidden = true;
  body.hidden = false;
  const statsHost = $('trafficStats');
  const chartHost = $('trafficChart');
  const pagesHost = $('trafficPages');
  const ipsHost = $('trafficIps');
  const rangeLabel = $('trafficRangeLabel');

  if (trafficError) {
    statsHost.innerHTML = `<div class="admin-empty">${esc(trafficError)}</div>`;
    chartHost.innerHTML = '';
    pagesHost.innerHTML = '';
    ipsHost.innerHTML = '';
    host.innerHTML = '';
    return;
  }

  const t = traffic || {};
  statsHost.innerHTML = [
    trafficStatCard('Total visits', Number(t.total_visits) || 0),
    trafficStatCard('Unique visitors', Number(t.unique_visitors) || 0, 'ok'),
    trafficStatCard('Unique IPs', Number(t.unique_ips) || 0, 'pending'),
    trafficStatCard('Signed-in visits', Number(t.signed_in_visits) || 0, 'ok'),
    trafficStatCard('Guest visits', Number(t.guest_visits) || 0, 'warn'),
    trafficStatCard('Today', Number(t.today_visits) || 0, 'pending')
  ].join('');

  const days = Number(t.days) || trafficDays;
  if (rangeLabel) rangeLabel.textContent = 'Last ' + days + ' days';
  const series = Array.isArray(t.by_day) ? t.by_day : [];
  const maxVisits = Math.max(1, ...series.map((d) => Number(d.visits) || 0));
  const step = Math.max(1, Math.ceil(series.length / 12));
  chartHost.innerHTML = series.length
    ? series.map((d, i) => {
        const v = Number(d.visits) || 0;
        const pct = Math.max(v > 0 ? 4 : 0, Math.round((v / maxVisits) * 100));
        const showLabel = i === 0 || i === series.length - 1 || i % step === 0;
        return `<div class="tc-col" title="${esc(shortDay(d.day, days))}: ${v} visits, ${Number(d.visitors) || 0} visitors">
          <div class="tc-bar-wrap"><span class="tc-bar${v ? '' : ' zero'}" style="height:${pct}%"></span></div>
          ${showLabel ? `<em>${esc(shortDay(d.day, days))}</em>` : '<em></em>'}
        </div>`;
      }).join('')
    : '<div class="admin-empty">No visits in this period yet.</div>';

  const topPages = Array.isArray(t.top_pages) ? t.top_pages : [];
  pagesHost.innerHTML = topPages.length
    ? topPages.map((p) => `<div class="tm-row"><span class="mono">${esc(p.page || '/')}</span><b>${Number(p.visits) || 0}</b></div>`).join('')
    : '<div class="admin-empty">No data yet.</div>';

  const topIps = Array.isArray(t.top_ips) ? t.top_ips : [];
  ipsHost.innerHTML = topIps.length
    ? topIps.map((p) => `<div class="tm-row"><span><span class="mono">${esc(p.ip || '—')}</span>${p.city || p.country ? ` <span class="lc-ago">· ${esc([p.city, p.country].filter(Boolean).join(', '))}</span>` : ''}</span><b>${Number(p.visits) || 0}</b></div>`).join('')
    : '<div class="admin-empty">No data yet.</div>';

  const q = visitQuery.trim().toLowerCase();
  const list = q
    ? visits.filter((v) => [v.ip, v.email, v.city, v.region, v.country, v.isp, v.page, v.visitor_id, v.user_agent, v.referrer]
        .some((x) => String(x ?? '').toLowerCase().includes(q)))
    : visits;
  if (!list.length) {
    host.innerHTML = `<div class="admin-empty">${q ? `No visitor matches “${esc(visitQuery.trim())}”.` : 'No visits in this period yet. Visits appear here when someone opens any page of the site.'}</div>`;
    return;
  }
  host.innerHTML = list.map((v) => {
    const who = v.email
      ? `${pill('active', 'Signed in')} <span class="visit-email">${esc(v.email)}</span>`
      : pill('guest', 'Guest');
    const place = [v.city, v.region, v.country].filter(Boolean).join(', ');
    const line1 = [place, v.isp, v.page ? 'Page: ' + v.page : ''].filter(Boolean).join(' · ');
    const line2 = [formatDateTime(v.created_at), timeAgo(v.created_at)].filter(Boolean).join(' · ');
    return `<div class="admin-row visit-row" data-visit-id="${esc(v.id)}">
      <div class="ar-main">
        <div class="ar-title"><span class="visit-ip mono">${esc(v.ip || 'IP not captured')}</span> ${who}</div>
        ${line1 ? `<div class="ar-meta">${esc(line1)}</div>` : ''}
        <div class="ar-meta">${esc(line2)}${v.visitor_id ? ` · Visitor ID: ${esc(v.visitor_id)}` : ''}</div>
      </div>
    </div>`;
  }).join('');
}

/* ---------------- CV Gallery ---------------- */

$('gallerySort').addEventListener('change', (e) => {
  gallerySort = e.target.value === 'serial-desc' ? 'serial-desc' : 'serial-asc';
  renderGallery();
});

$('trafficRange').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-days]');
  if (!btn) return;
  const days = Number(btn.dataset.days) || 7;
  if (days === trafficDays) return;
  trafficDays = days;
  $('trafficRange').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
  renderTraffic();
  const label = $('trafficRangeLabel');
  if (label) label.textContent = 'Loading last ' + days + ' days…';
  await loadAll({ silent: true });
});

$('visitSearch').addEventListener('input', (e) => {
  visitQuery = e.target.value;
  renderTraffic();
});

async function openGalleryItem(id) {
  galleryDetailOpen = true;
  galleryOpenId = String(id);
  galleryCurrentItem = null;
  const modal = $('galleryModal');
  const body = $('galleryModalBody');
  $('galleryModalTitle').textContent = 'CV #' + id; 
  body.innerHTML = '<div class="admin-empty">Loading CV details…</div>';
  modal.hidden = false;
  try {
    const item = await adminGetGalleryItem(id);
    galleryCurrentItem = item || null;
    const data = (item && item.data) || {};
    const p = data.personal || {};
    const sections = Array.isArray(data.sections) ? data.sections : [];
    $('galleryModalTitle').textContent = 'CV #' + item.id + ' — ' + (p.fullName || item.full_name || 'CV');
    const photo = item.photo
      ? `<img class="gm-photo" src="${esc(item.photo)}" alt="Photo of ${esc(p.fullName || item.full_name || 'candidate')}">`
      : '<div class="gm-photo-empty" aria-hidden="true">👤</div>';
    const personalRows = [
      ['Full name', p.fullName || item.full_name], ['Job title', p.title || item.job_title],
      ['Email', p.email || item.email], ['Phone', p.phone || item.phone],
      ['Location', p.location || item.location], ['LinkedIn', p.linkedin],
      ['GitHub', p.github], ['Website', p.website]
    ].filter(([, v]) => String(v || '').trim());
    const kv = personalRows.map(([k, v]) => `<div><b>${esc(k)}</b>${esc(v)}</div>`).join('');
    const infoRows = [
      ['Resume name', item.resume_name], ['Template', item.template_name || item.template_id],
      ['Template ID', item.template_id], ['Language', item.language === 'bn' ? 'বাংলা (Bangla)' : 'English'],
      ['Account', item.user_id ? 'Signed in (' + (item.email || item.user_id) + ')' : 'Guest (no login)'],
      ['First saved', formatDateTime(item.created_at)], ['Last updated', formatDateTime(item.updated_at)]
    ].filter(([, v]) => String(v || '').trim());
    const infoKv = infoRows.map(([k, v]) => `<div><b>${esc(k)}</b>${esc(v)}</div>`).join('');
    const sectionsHtml = sections.map(gallerySectionHtml).join('');
    body.innerHTML = `
      <div class="gm-top">
        ${photo}
        <div class="gm-meta">
          <div class="gm-name">${esc(p.fullName || item.full_name || 'No name yet')}</div>
          <div class="gm-line">${esc([p.title || item.job_title, p.email || item.email, p.phone || item.phone].filter(Boolean).join(' · ') || 'No contact details yet')}</div>
          <div class="gm-line">Resume: ${esc(item.resume_name || '—')} · Template: ${esc(item.template_name || item.template_id || '—')}</div>
        </div>
      </div>
      <div class="gm-section"><h4>Contact &amp; personal</h4><div class="gm-kv">${kv || '<div>—</div>'}</div></div>
      <div class="gm-section"><h4>CV details</h4><div class="gm-kv">${infoKv}</div></div>
      ${sectionsHtml || '<div class="gm-section"><h4>CV content</h4><p class="gm-item gm-sub">No sections saved yet.</p></div>'}`;
  } catch (err) {
    body.innerHTML = `<div class="admin-empty">${esc(adminError(err))}</div>`;
  }
}

function closeGalleryModal() {
  galleryDetailOpen = false;
  galleryOpenId = null;
  galleryCurrentItem = null;
  $('galleryModal').hidden = true;
}

async function downloadGalleryItem() {
  const item = galleryCurrentItem;
  if (!item) { toast('Open a CV from the gallery first.', 'error'); return; }
  const tpl = TEMPLATES.find(t => t.id === item.template_id) || TEMPLATES[0];
  const data = JSON.parse(JSON.stringify(item.data || {}));
  data.personal = data.personal || {};
  if (item.photo) data.personal.photo = item.photo;
  const design = designForTemplate(tpl);
  const payload = {
    data,
    design,
    templateId: tpl.id,
    archetype: design.archetype || tpl.archetype,
    name: item.resume_name || (tpl.name + ' resume')
  };
  const resumeName = item.resume_name ||
    ((data.personal.fullName || 'CV') + ' - Resume');
  await gatedDownload({
    resumeName,
    templateName: item.template_name || tpl.name,
    templateId: tpl.id,
    design: {
      archetype: design.archetype || tpl.archetype,
      font: design.font || '',
      photoShow: !!item.photo,
      extraSections: 0
    },
    quote: { price: 0, service: 0, total: 0 },
    priceLabel: 'Admin free download',
    category: 'cv',
    onFree: () => { exportResumePdf(payload, { watermark: true }); },
    onApproved: async (token) => {
      toast('Opening clean PDF — admin free download…');
      const ok = await exportResumePdf(payload, { watermark: false, token });
      if (!ok) toast('Clean PDF locked — the download token was not accepted. Try again.', 'error');
    }
  });
}

async function deleteGalleryById(id) {
  if (!id) return;
  if (!window.confirm('Delete CV #' + id + ' permanently? This cannot be undone.')) return;
  try {
    await adminDeleteGalleryItem(id);
    toast('CV #' + id + ' deleted.');
    if (galleryDetailOpen) closeGalleryModal();
    await loadAll({ silent: true });
  } catch (err) {
    toast(adminError(err), 'error');
  }
}

$('galleryList').addEventListener('click', async (e) => {
  const del = e.target.closest('[data-gallery-delete]');
  if (del) { await deleteGalleryById(del.dataset.galleryDelete); return; }
  const btn = e.target.closest('[data-gallery-view]');
  if (!btn) return;
  openGalleryItem(btn.dataset.galleryView);
});

$('galleryModalDelete').addEventListener('click', () => deleteGalleryById(galleryOpenId));
const galleryDownloadBtn = $('galleryModalDownload');
if (galleryDownloadBtn) galleryDownloadBtn.addEventListener('click', downloadGalleryItem);

$('gallerySearch').addEventListener('input', (e) => {
  galleryQuery = e.target.value;
  renderGallery();
});

$('galleryModalClose').addEventListener('click', closeGalleryModal);
$('galleryModal').addEventListener('click', (e) => {
  if (e.target === $('galleryModal')) closeGalleryModal();
});

/* ---------------- Admins ---------------- */

function renderAdmins() {
  const host = $('adminList');
  if (!host) return;
  $('adminTabBadge').textContent = admins.length;

  if (adminsSetupMissing) {
    host.innerHTML = `
      <div class="login-setup">
        <div class="ls-ico" aria-hidden="true">🛡️</div>
        <h3>Admin list is not set up yet</h3>
        <p>Run one SQL file in Supabase to turn this tab on.</p>
        <ol>
          <li>Open Supabase Dashboard → <strong>SQL Editor</strong> → <strong>New query</strong>.</li>
          <li>Paste the whole file <code>supabase/admin-complete.sql</code> (or <code>supabase/setup.sql</code>).</li>
          <li>Click <strong>Run</strong>.</li>
          <li>Come back here and click <strong>↻ Refresh</strong>.</li>
        </ol>
      </div>`;
    return;
  }
  if (adminsError) {
    host.innerHTML = `<div class="admin-empty">${esc(adminsError)}</div>`;
    return;
  }
  if (!admins.length) {
    host.innerHTML = '<div class="admin-empty">No admins found.</div>';
    return;
  }
  host.innerHTML = admins.map((a) => {
    const isOwner = a.source === 'owner';
    return `<div class="admin-row" data-admin-email="${esc(a.email)}">
      <div class="ar-main">
        <div class="ar-title">${esc(a.email)} ${isOwner ? pill('approved', 'Owner') : pill('active', 'Admin')}</div>
        <div class="ar-meta">${isOwner
          ? 'Built-in owner email — always admin, cannot be removed.'
          : 'Added ' + (a.created_at ? formatDateTime(a.created_at) : '')}</div>
      </div>
      <div class="ar-actions">${isOwner ? '' : `<button type="button" class="btn btn-secondary btn-sm admin-reject" data-admin-remove="${esc(a.email)}">Remove</button>`}</div>
    </div>`;
  }).join('');
}

$('adminList').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-admin-remove]');
  if (!btn) return;
  const email = btn.dataset.adminRemove;
  if (!window.confirm('Remove admin access from ' + email + '?')) return;
  btn.disabled = true;
  btn.textContent = 'Removing…';
  try {
    await adminRemoveAdmin(email);
    toast(email + ' is no longer an admin.');
    await loadAll({ silent: true });
  } catch (err) {
    toast(adminError(err), 'error');
    btn.disabled = false;
    btn.textContent = 'Remove';
  }
});

async function addAdminFromInput() {
  const input = $('adminEmailInput');
  const email = (input.value || '').trim();
  if (!email) { toast('Enter an email address.', 'error'); return; }
  const btn = $('adminAddBtn');
  btn.disabled = true;
  btn.textContent = 'Adding…';
  try {
    const res = await adminAddAdmin(email);
    toast(res && res.already ? 'That email is already an admin.' : email + ' is now an admin.');
    input.value = '';
    await loadAll({ silent: true });
  } catch (err) {
    toast(adminError(err), 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Add admin';
  }
}

$('adminAddBtn').addEventListener('click', addAdminFromInput);
$('adminEmailInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); addAdminFromInput(); }
});

/* ---------------- Activity logs ---------------- */

const LOG_ACTIONS = {
  set_status: 'Access changed',
  grant_free_access: 'Free access changed',
  set_free_items: 'Free items changed',
  decide_request: 'Request decided',
  revoke_request: 'Request revoked',
  delete_request: 'Request deleted',
  delete_gallery_cv: 'Gallery CV deleted',
  add_admin: 'Admin added',
  remove_admin: 'Admin removed'
};

function renderLogs() {
  const host = $('logList');
  if (!host) return;
  $('logTabBadge').textContent = logs.length;

  if (logsSetupMissing) {
    host.innerHTML = `
      <div class="login-setup">
        <div class="ls-ico" aria-hidden="true">🕘</div>
        <h3>Activity logs are not set up yet</h3>
        <p>Run <code>supabase/admin-complete.sql</code> (or <code>supabase/setup.sql</code>) in Supabase SQL Editor, then click ↻ Refresh.</p>
      </div>`;
    return;
  }
  if (logsError) {
    host.innerHTML = `<div class="admin-empty">${esc(logsError)}</div>`;
    return;
  }
  if (!logs.length) {
    host.innerHTML = '<div class="admin-empty">No admin actions recorded yet.</div>';
    return;
  }
  host.innerHTML = logs.map((l) => {
    const action = LOG_ACTIONS[l.action] || l.action;
    const target = l.target_email || l.target_user_id || '';
    const details = l.details && Object.keys(l.details).length ? JSON.stringify(l.details) : '';
    return `<div class="admin-row" data-log-id="${esc(l.id)}">
      <div class="ar-main">
        <div class="ar-title">${esc(action)}${target ? ` → ${esc(target)}` : ''}</div>
        <div class="ar-meta">by ${esc(l.admin_email || 'admin')} · ${esc(timeAgo(l.created_at))}</div>
        ${details ? `<div class="log-details">${esc(details)}</div>` : ''}
      </div>
      <div class="ar-actions">
        <button type="button" class="btn btn-ghost btn-sm admin-reject" data-log-del="${esc(l.id)}">Delete</button>
      </div>
    </div>`;
  }).join('');
}

function logCleanupHint(err) {
  if (isMissingFunction(err)) {
    return 'Log cleanup is not set up yet. Run supabase/log-cleanup.sql in Supabase SQL Editor, then refresh this page.';
  }
  return adminError(err);
}

$('logList').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-log-del]');
  if (!btn) return;
  const id = btn.dataset.logDel;
  btn.disabled = true;
  btn.textContent = 'Deleting…';
  try {
    await adminDeleteLog(id);
    logs = logs.filter((l) => String(l.id) !== String(id));
    renderLogs();
    toast('Log deleted.');
  } catch (err) {
    toast(logCleanupHint(err), 'error');
    btn.disabled = false;
    btn.textContent = 'Delete';
  }
});

$('logClearBtn').addEventListener('click', async () => {
  if (!logs.length) { toast('There are no logs to clear.'); return; }
  if (!window.confirm('Delete all ' + logs.length + ' activity logs? This cannot be undone.')) return;
  const btn = $('logClearBtn');
  btn.disabled = true;
  btn.textContent = 'Clearing…';
  try {
    await adminClearLogs();
    logs = [];
    renderLogs();
    toast('All activity logs cleared.');
  } catch (err) {
    toast(logCleanupHint(err), 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = '🧹 Clear all logs';
  }
});

/* ---------------- Premium ---------------- */

function renderPremium() {
  const host = $('premiumReqList');
  if (!host) return;
  const badge = $('premTabBadge');
  const pendingPrem = premiumRequests.filter((r) => r.status === 'pending').length;
  if (badge) badge.textContent = pendingPrem || premiumRequests.length;
  const setupHost = $('premiumSetup');
  const body = $('premiumBody');
  if (!setupHost || !body) return;

  if (premiumSetupMissing) {
    body.hidden = true;
    setupHost.hidden = false;
    setupHost.innerHTML = `
      <div class="login-setup">
        <div class="ls-ico" aria-hidden="true">⭐</div>
        <h3>Premium system is not set up yet</h3>
        <p>Run one SQL file in Supabase to turn the Premium tab on. It takes about a minute.</p>
        <ol>
          <li>Open Supabase Dashboard → <strong>SQL Editor</strong> → <strong>New query</strong>.</li>
          <li>Paste the whole file <code>supabase/v2-upgrade.sql</code>.</li>
          <li>Click <strong>Run</strong>.</li>
          <li>Come back here and click <strong>Check again</strong>.</li>
        </ol>
        <button type="button" class="btn btn-primary btn-sm" id="premiumRetryBtn">↻ Check again</button>
      </div>`;
    const retry = $('premiumRetryBtn');
    if (retry) retry.addEventListener('click', () => loadAll());
    return;
  }
  setupHost.hidden = true;
  body.hidden = false;

  const pkgHost = $('adminPremiumPackages');
  if (pkgHost) {
    pkgHost.innerHTML = premiumPackages.length
      ? premiumPackages.map((p) => `<div class="premium-pkg-row" data-pkg="${esc(p.code)}">
          <span class="pk-name">${esc(p.name)} <span class="lc-ago">· ${esc(p.days)} days</span></span>
          <label class="pk-price">৳ <input type="number" min="1" max="100000" step="1" data-pkg-price="${esc(p.code)}" value="${Number(p.price) || 0}" aria-label="Price for ${esc(p.name)}" /></label>
          <label class="pk-active"><input type="checkbox" data-pkg-active="${esc(p.code)}" ${p.active ? 'checked' : ''} /> Active</label>
          <button type="button" class="btn btn-secondary btn-sm" data-pkg-save="${esc(p.code)}">Save</button>
          <span class="lc-ago">Code: ${esc(p.code)}</span>
        </div>`).join('')
      : '<div class="admin-empty">No packages yet.</div>';
  }

  const sel = $('premiumGrantCode');
  if (sel) {
    const cur = sel.value;
    sel.innerHTML = premiumPackages.map((p) =>
      `<option value="${esc(p.code)}">${esc(p.name)}${p.active ? '' : ' (off)'} — ৳${esc(p.price)}</option>`).join('');
    if (cur && premiumPackages.some((p) => p.code === cur)) sel.value = cur;
  }

  if (premiumError) {
    host.innerHTML = `<div class="admin-empty">${esc(premiumError)}</div>`;
    return;
  }
  if (!premiumRequests.length) {
    host.innerHTML = '<div class="admin-empty">No premium requests yet. When a user pays by bKash on the Pricing page, the request appears here with a sound alert.</div>';
    return;
  }
  host.innerHTML = premiumRequests.map((r) => {
    const who = r.email || r.user_name || 'Unknown user';
    const payBits = [`${r.package_name || 'Premium'} (${r.days || '?'} days)`, '৳' + (r.amount ?? '')];
    if (r.bkash_trx) payBits.push('TrxID: ' + r.bkash_trx);
    if (r.bkash_from) payBits.push('From: ' + r.bkash_from);
    const meta = [who, ...payBits, 'Requested ' + timeAgo(r.created_at)].filter(Boolean).join(' · ');
    let actions = '';
    const del = '';
    if (r.status === 'pending') {
      actions = `<button type="button" class="btn btn-primary btn-sm" data-prem-act="approved" data-id="${esc(r.id)}">Accept</button>
        <button type="button" class="btn btn-secondary btn-sm admin-reject" data-prem-act="rejected" data-id="${esc(r.id)}">Reject</button>`;
    } else {
      const bits = [];
      if (r.decided_at) bits.push((r.status === 'approved' ? 'Accepted ' : 'Rejected ') + formatDateTime(r.decided_at));
      if (r.status === 'approved' && r.expires_at) bits.push('Premium until ' + formatDateTime(r.expires_at));
      if (r.decided_by) bits.push('by ' + r.decided_by);
      actions = `<div class="admin-decision">${esc(bits.join(' · '))}</div>${del}`;
    }
    return `<div class="admin-row" data-prem-id="${esc(r.id)}">
      <div class="ar-main">
        <div class="ar-title">${esc(who)} ${statusPill(r.status === 'approved' ? 'approved' : r.status === 'rejected' ? 'rejected' : 'pending')}</div>
        <div class="ar-meta">${esc(meta)}</div>
        ${r.admin_note ? `<div class="ar-note">Admin note: ${esc(r.admin_note)}</div>` : ''}
      </div>
      <div class="ar-actions">${actions}</div>
    </div>`;
  }).join('');
}

function resolveUserId(raw) {
  const v = String(raw || '').trim();
  if (!v) return { error: 'Enter a user ID or email.' };
  const found = users.find((u) => u.user_id === v || (u.email && u.email.toLowerCase() === v.toLowerCase()));
  if (found) return { id: found.user_id };
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)) return { id: v };
  return { error: 'Enter a valid user ID (UUID) or an email from the Users list.' };
}

function wirePremiumControls() {
  const reqHost = $('premiumReqList');
  if (reqHost) reqHost.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-prem-act]');
    if (!btn) return;
    const id = btn.dataset.id;
    const decision = btn.dataset.premAct;
    let note = null;
    if (decision === 'rejected') {
      note = window.prompt('Reason for rejecting this premium payment (optional):', '');
      if (note === null) return;
    }
    const row = btn.closest('.admin-row');
    const oldLabel = btn.textContent;
    if (row) row.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    btn.textContent = decision === 'approved' ? 'Accepting…' : 'Rejecting…';
    try {
      const res = await adminDecidePremiumRequest(id, decision, note);
      toast(decision === 'approved'
        ? 'Premium accepted. The user can download every CV and letter free now.'
        : 'Premium payment rejected.');
      await loadAll({ silent: true });
    } catch (err) {
      toast(adminError(err), 'error');
      if (row && row.isConnected) {
        row.querySelectorAll('button').forEach((b) => { b.disabled = false; });
        btn.textContent = oldLabel;
      }
      if (/already decided/i.test(String((err && err.message) || ''))) await loadAll({ silent: true });
    }
  });

  const pkgHost = $('adminPremiumPackages');
  if (pkgHost) pkgHost.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-pkg-save]');
    if (!btn) return;
    const code = btn.dataset.pkgSave;
    const priceEl = pkgHost.querySelector(`[data-pkg-price="${code}"]`);
    const activeEl = pkgHost.querySelector(`[data-pkg-active="${code}"]`);
    const price = Number(priceEl && priceEl.value);
    if (!Number.isFinite(price) || price < 1) { toast('Enter a price of 1 taka or more.', 'error'); return; }
    btn.disabled = true;
    btn.textContent = 'Saving…';
    try {
      await adminUpdatePremiumPackage(code, Math.round(price), !!(activeEl && activeEl.checked));
      toast('Package price saved.');
      await loadAll({ silent: true });
    } catch (err) {
      toast(adminError(err), 'error');
      btn.disabled = false;
      btn.textContent = 'Save';
    }
  });

  const grantBtn = $('premiumGrantBtn');
  if (grantBtn) grantBtn.addEventListener('click', async () => {
    const input = $('premiumUserId');
    const resolved = resolveUserId(input && input.value);
    if (resolved.error) { toast(resolved.error, 'error'); return; }
    const code = ($('premiumGrantCode') && $('premiumGrantCode').value) || '30d';
    grantBtn.disabled = true;
    grantBtn.textContent = 'Granting…';
    try {
      const res = await adminGrantPremium(resolved.id, code);
      toast('Premium granted' + (res && res.premium_until ? ' until ' + formatDateTime(res.premium_until) + '.' : '.'));
      await loadAll({ silent: true });
    } catch (err) {
      toast(adminError(err), 'error');
    } finally {
      if (grantBtn.isConnected) { grantBtn.disabled = false; grantBtn.textContent = 'Grant premium'; }
    }
  });
}

/* ---------------- New request notifications (sound + browser alert) ---------------- */

function updateSoundBtn() {
  const b = $('soundBtn');
  if (b) b.textContent = soundEnabled ? '🔔 Sound: on' : '🔕 Sound: off';
}

function ensureAudio() {
  if (!soundEnabled) return null;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  } catch (e) { return null; }
}

function playNotifySound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    [0, 0.22, 0.44].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = i === 2 ? 1175 : 880;
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.22, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.2);
    });
  } catch (e) {}
}

function flashTitle() {
  clearInterval(titleTimer);
  let flip = false;
  let n = 0;
  titleTimer = setInterval(() => {
    document.title = (flip = !flip) ? '🔔 New request — CVNova Admin' : BASE_TITLE;
    if (++n >= 12) { clearInterval(titleTimer); document.title = BASE_TITLE; }
  }, 1000);
}

function announceRequest(title, body) {
  playNotifySound();
  toast(title + ' — ' + body);
  flashTitle();
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      const n = new Notification(title, { body, tag: 'cvnova-admin', renotify: true });
      n.onclick = () => { try { window.focus(); n.close(); } catch (e) {} };
    }
  } catch (e) {}
}

function checkNewRequests() {
  const pend = requests.filter((r) => r.status === 'pending');
  const pendIds = pend.map((r) => r.id);
  const premPend = premiumRequests.filter((r) => r.status === 'pending');
  const premIds = premPend.map((r) => r.id);

  if (seenPendingReqs === null) {
    seenPendingReqs = new Set(pendIds);
  } else {
    const fresh = pend.filter((r) => !seenPendingReqs.has(r.id));
    fresh.forEach((r) => seenPendingReqs.add(r.id));
    if (fresh.length) {
      const r = fresh[fresh.length - 1];
      announceRequest(
        fresh.length === 1 ? 'New download request' : fresh.length + ' new download requests',
        `${r.email || r.user_name || 'User'} — ${r.resume_name || 'Resume'}${r.template_name ? ' (' + r.template_name + ')' : ''}${r.amount != null ? ' · ৳' + r.amount : ''}`
      );
    }
  }

  if (seenPendingPrem === null) {
    seenPendingPrem = new Set(premIds);
  } else {
    const fresh = premPend.filter((r) => !seenPendingPrem.has(r.id));
    fresh.forEach((r) => seenPendingPrem.add(r.id));
    if (fresh.length) {
      const r = fresh[fresh.length - 1];
      announceRequest(
        fresh.length === 1 ? 'New premium payment' : fresh.length + ' new premium payments',
        `${r.email || r.user_name || 'User'} — ${r.package_name || 'Premium'} · ৳${r.amount}`
      );
    }
  }
}

function wireSoundButton() {
  updateSoundBtn();
  const btn = $('soundBtn');
  if (btn) btn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    try { localStorage.setItem('cvnova-admin-sound', soundEnabled ? 'on' : 'off'); } catch (e) {}
    updateSoundBtn();
    if (soundEnabled) {
      ensureAudio();
      playNotifySound();
      if ('Notification' in window && Notification.permission === 'default') {
        try { Notification.requestPermission().catch(() => {}); } catch (e) {}
      }
      toast('Sound alerts on. A sound plays when a user sends a new request.');
    } else {
      toast('Sound alerts off.');
    }
  });
  document.addEventListener('pointerdown', () => { if (soundEnabled) ensureAudio(); }, { once: true, passive: true });
}

/* ---------------- Tabs / refresh / boot ---------------- */

const TAB_IDS = {
  requests: { btn: 'tabBtnRequests', panel: 'tabRequests' },
  premium: { btn: 'tabBtnPremium', panel: 'tabPremium' },
  users: { btn: 'tabBtnUsers', panel: 'tabUsers' },
  logins: { btn: 'tabBtnLogins', panel: 'tabLogins' },
  accounts: { btn: 'tabBtnAccounts', panel: 'tabAccounts' },
  traffic: { btn: 'tabBtnTraffic', panel: 'tabTraffic' },
  gallery: { btn: 'tabBtnGallery', panel: 'tabGallery' },
  vault: { btn: 'tabBtnVault', panel: 'tabVault' },
  admins: { btn: 'tabBtnAdmins', panel: 'tabAdmins' },
  logs: { btn: 'tabBtnLogs', panel: 'tabLogs' }
};

function setTab(tab) {
  if (!TAB_IDS[tab]) tab = 'requests';
  Object.keys(TAB_IDS).forEach((key) => {
    const on = key === tab;
    $(TAB_IDS[key].btn).classList.toggle('active', on);
    $(TAB_IDS[key].btn).setAttribute('aria-selected', String(on));
    $(TAB_IDS[key].panel).hidden = !on;
  });
}

$('tabBtnRequests').addEventListener('click', () => setTab('requests'));
$('tabBtnPremium').addEventListener('click', () => setTab('premium'));
$('tabBtnUsers').addEventListener('click', () => setTab('users'));
$('tabBtnLogins').addEventListener('click', () => setTab('logins'));
$('tabBtnAccounts').addEventListener('click', () => setTab('accounts'));
$('tabBtnTraffic').addEventListener('click', () => setTab('traffic'));
$('tabBtnGallery').addEventListener('click', () => setTab('gallery'));
$('tabBtnVault').addEventListener('click', () => setTab('vault'));
$('tabBtnAdmins').addEventListener('click', () => setTab('admins'));
$('tabBtnLogs').addEventListener('click', () => setTab('logs'));

function renderAll() {
  const active = users.filter((u) => userStatus(u) === 'active').length;
  const restricted = users.filter((u) => userStatus(u) === 'restricted').length;
  const blocked = users.filter((u) => userStatus(u) === 'blocked').length;
  const pending = requests.filter((r) => r.status === 'pending').length;
  $('statTotal').textContent = users.length;
  $('statActive').textContent = active;
  $('statRestricted').textContent = restricted;
  $('statBlocked').textContent = blocked;
  $('statPending').textContent = pending;
  $('statVisits').textContent = (traffic && Number(traffic.today_visits)) || 0;
  renderRequests();
  renderPremium();
  renderUsers();
  renderTraffic();
  renderLogins();
  renderAccounts();
  renderGallery();
  renderVault();
  renderAdmins();
  renderLogs();
}

function isMissingFunction(err) {
  const m = String((err && (err.message || err.details || err.hint)) || err);
  return /could not find the function|schema cache|does not exist|PGRST202|PGRST205/i.test(m);
}

async function loadAll({ silent = false } = {}) {
  if (loading) return;
  loading = true;
  const btn = $('adminRefreshBtn');
  if (!silent && btn) { btn.disabled = true; btn.textContent = 'Refreshing…'; }
  try {
    let loginErr = null;
    let accountsErr = null;
    let galleryErr = null;
    let adminsErr = null;
    let logsErr = null;
    let trafficErr = null;
    let visitsErr = null;
    let premPkgErr = null;
    let premReqErr = null;
    let vaultErr = null;
    const [u, r, l, a, g, ad, lg, ts, vs, ua, pp, pr, vt] = await Promise.all([
      adminListUsers(),
      adminListRequests(''),
      adminListLogins().catch((err) => { loginErr = err; return null; }),
      adminListAccounts().catch((err) => { accountsErr = err; return null; }),
      adminListGallery().catch((err) => { galleryErr = err; return null; }),
      adminListAdmins().catch((err) => { adminsErr = err; return null; }),
      adminListLogs().catch((err) => { logsErr = err; return null; }),
      adminTrafficStats(trafficDays).catch((err) => { trafficErr = err; return null; }),
      adminListVisits(trafficDays, 300).catch((err) => { visitsErr = err; return null; }),
      adminUserActivity().catch(() => null),
      adminListPremiumPackages().catch((err) => { premPkgErr = err; return null; }),
      adminListPremiumRequests('').catch((err) => { premReqErr = err; return null; }),
      adminListPhotoVault().catch((err) => { vaultErr = err; return null; })
    ]);
    premiumPackages = pp || [];
    premiumRequests = pr || [];
    premiumSetupMissing = pp === null && (isMissingFunction(premPkgErr) || isMissingFunction(premReqErr));
    premiumError = (pp === null && !premiumSetupMissing) ? 'Could not load premium data. ' + adminError(premPkgErr || premReqErr) : '';
    traffic = ts || null;
    trafficSetupMissing = ts === null && (isMissingFunction(trafficErr) || isMissingFunction(visitsErr));
    trafficError = (ts === null && !trafficSetupMissing) ? 'Could not load traffic. ' + adminError(trafficErr || visitsErr) : '';
    visits = vs || [];
    userActivity = Array.isArray(ua) ? ua : [];
    users = u;
    requests = r;
    logins = l || [];
    loginsSetupMissing = l === null && isMissingFunction(loginErr);
    loginsError = (l === null && !loginsSetupMissing) ? 'Could not load login records. ' + adminError(loginErr) : '';
    accounts = a || [];
    accountsSetupMissing = a === null && isMissingFunction(accountsErr);
    accountsError = (a === null && !accountsSetupMissing) ? 'Could not load accounts. ' + adminError(accountsErr) : '';
    gallery = g || [];
    gallerySetupMissing = g === null && isMissingFunction(galleryErr);
    galleryError = (g === null && !gallerySetupMissing) ? 'Could not load CV Gallery. ' + adminError(galleryErr) : '';
    admins = ad || [];
    adminsSetupMissing = ad === null && isMissingFunction(adminsErr);
    adminsError = (ad === null && !adminsSetupMissing) ? 'Could not load admins. ' + adminError(adminsErr) : '';
    logs = lg || [];
    logsSetupMissing = lg === null && isMissingFunction(logsErr);
    logsError = (lg === null && !logsSetupMissing) ? 'Could not load activity logs. ' + adminError(logsErr) : '';
    vault = vt || [];
    vaultSetupMissing = vt === null && isMissingFunction(vaultErr);
    vaultError = (vt === null && !vaultSetupMissing) ? 'Could not load the photo vault. ' + adminError(vaultErr) : '';
    checkNewRequests();
    renderAll();
    if (!silent) showNotice('');
  } catch (err) {
    const msg = adminError(err);
    if (/admin access is required/i.test(msg)) {
      showLocked('Admins only', 'This page is for the site admin. Your account does not have admin access.');
    } else if (!silent) {
      showNotice('Could not load admin data. ' + msg, 'warn');
    }
  } finally {
    loading = false;
    if (btn) { btn.disabled = false; btn.textContent = '↻ Refresh'; }
  }
}

$('adminRefreshBtn').addEventListener('click', () => loadAll({ silent: false }));

async function boot() {
  let session = null;
  try {
    const res = await supabase.auth.getSession();
    session = res && res.data && res.data.session;
  } catch (e) {}
  if (!session || !session.user) {
    window.location.href = 'admin-login';
    return;
  }
  me = session.user;

  let access = null;
  try {
    access = await getMyAccess({ force: true });
  } catch (e) {}

  if (access && access.not_setup) {
    showLocked(
      'Admin database is not set up yet',
      'Open Supabase Dashboard → SQL Editor, run supabase/setup.sql, then reload this page.'
    );
    return;
  }

  const OWNER_EMAILS = ['mdshihabshak62@gmail.com'];
  const myEmail = String((me && me.email) || (access && access.email) || '').trim().toLowerCase();
  const ownerAdmin = OWNER_EMAILS.includes(myEmail);
  if (!ownerAdmin && (!access || !access.is_admin)) {
    showLocked(
      'Admins only',
      'This page is for the site admin. Signed in as ' + ((access && access.email) || me.email || 'this account') +
      '. To make this account an admin, add its email to the admin_users table in Supabase (see supabase/setup.sql).'
    );
    return;
  }

  $('adminLocked').hidden = true;
  $('adminContent').hidden = false;
  await loadAll();
  if (refreshTimer) clearInterval(refreshTimer);
  refreshTimer = setInterval(() => {
    if (!document.hidden && !modalOpen && !blockTarget && !galleryDetailOpen) loadAll({ silent: true });
  }, 7000);
}

function wireFreeAccessControl() {
  const input = $('freeAccessUserId');
  if (!input) return;
  const resolveId = resolveUserId;
  const box = document.querySelector('.admin-access-box');
  const targetEl = $('freeAccessTarget');

  const targetUser = (id) => users.find((u) => u.user_id === id) || null;
  const targetLabel = (id) => {
    const u = targetUser(id);
    if (!u) return id;
    return [u.full_name, u.email].filter(Boolean).join(' · ') || id;
  };
  const showTarget = () => {
    if (!targetEl) return;
    const raw = input.value.trim();
    if (!raw) { targetEl.hidden = true; targetEl.textContent = ''; return; }
    targetEl.hidden = false;
    const resolved = resolveId(raw);
    if (resolved.error) {
      targetEl.className = 'admin-target bad';
      targetEl.textContent = resolved.error;
      return;
    }
    const u = targetUser(resolved.id);
    const st = u ? userStatus(u) : 'active';
    targetEl.className = 'admin-target ok';
    targetEl.textContent = 'Target: ' + targetLabel(resolved.id) +
      (st !== 'active' ? ' — now ' + st : '');
  };
  input.addEventListener('input', showTarget);
  input.addEventListener('change', showTarget);
  showTarget();

  const run = async (fn, okMsg, ask) => {
    const resolved = resolveId(input.value);
    if (resolved.error) { toast(resolved.error, 'error'); input.focus(); return; }
    if (ask && !window.confirm(ask.replace('{user}', targetLabel(resolved.id)))) return;
    const btns = box ? Array.from(box.querySelectorAll('button')) : [];
    btns.forEach((b) => { b.disabled = true; });
    try {
      await fn(resolved.id);
      toast(okMsg);
      await loadAll({ silent: true });
      showTarget();
    } catch (err) {
      toast(adminError(err), 'error');
    } finally {
      btns.forEach((b) => { if (b.isConnected) b.disabled = false; });
    }
  };
  const selectedItems = () => {
    const out = {};
    document.querySelectorAll('#freeAccessItems [data-free-item]').forEach((cb) => {
      out[cb.dataset.freeItem] = !!cb.checked;
    });
    return out;
  };
  const grantBtn = $('freeAccessGrantBtn');
  if (grantBtn) grantBtn.addEventListener('click', () => run((id) => {
    const items = selectedItems();
    if (!Object.values(items).some(Boolean)) {
      return Promise.reject(new Error('Tick at least one free item, or use Make free on a user row.'));
    }
    return adminSetFreeItems(id, items);
  }, 'Free items saved for this user.'));
  const revokeBtn = $('freeAccessRevokeBtn');
  if (revokeBtn) revokeBtn.addEventListener('click', () => run(
    (id) => adminGrantFreeAccess(id, false),
    'Free access removed.',
    'Remove all free access from {user}?'
  ));
  const activeBtn = $('freeAccessActivateBtn');
  if (activeBtn) activeBtn.addEventListener('click', () => run(
    (id) => adminSetStatus(id, 'active', null, null),
    'User is active again.'
  ));
  const restrictBtn = $('freeAccessRestrictBtn');
  if (restrictBtn) restrictBtn.addEventListener('click', () => run(
    (id) => adminSetStatus(id, 'restricted', null, 'Restricted by admin'),
    'User restricted. Downloads are off, the editor stays.',
    'Restrict {user}? Downloads stop, the CV editor stays open.'
  ));
  const blockBtn = $('freeAccessBlockBtn');
  if (blockBtn) blockBtn.addEventListener('click', () => run(
    (id) => adminSetStatus(id, 'blocked', new Date(Date.now() + 86400000).toISOString(), 'Blocked by admin'),
    'User blocked for 24 hours.',
    'Block {user} for 24 hours?'
  ));

  // Free CV download offers (1 / 2 / 3 / all) and direct premium grants
  const extras = $('userExtras');
  if (extras) extras.addEventListener('click', (e) => {
    const cBtn = e.target.closest('[data-cv-credits]');
    const pBtn = e.target.closest('[data-grant-premium]');
    if (!cBtn && !pBtn) return;
    const resolved = resolveId(input.value);
    if (resolved.error) { toast(resolved.error, 'error'); return; }
    if (cBtn) {
      const credits = Number(cBtn.dataset.cvCredits);
      const msg = credits === -1 ? 'All CVs are free for this user.'
        : credits === 0 ? 'Free CV credits removed for this user.'
        : credits + ' free CV download' + (credits === 1 ? '' : 's') + ' given to this user.';
      run(() => adminSetFreeCredits(resolved.id, credits), msg);
    } else {
      const code = pBtn.dataset.grantPremium;
      run(() => adminGrantPremium(resolved.id, code), 'Premium granted: ' + code + '.');
    }
  });
}
wireFreeAccessControl();
wirePremiumControls();
wireSoundButton();

boot();

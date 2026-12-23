// js/premium.js
// CVNova — Premium packages (7 days / 30 days / 12 months). Users pay by bKash
// and the admin accepts the payment; premium gives every CV and letter free for
// the package period. Package prices come from the premium_packages table, so
// admin panel changes and Supabase dashboard changes are always the same.

import { supabase } from './supabaseClient.js';
import {
  getMyAccess, getPremiumPackages, requestPremium, getMyPremiumRequest, formatDateTime, formatRemaining
} from './access.js';
import { BKASH_NUMBER_FULL, FACEBOOK_URL, taka } from './pricing.js';

const POLL_MS = 4000;
const FALLBACK_PACKAGES = [
  { code: '7d', name: '7 Days Premium', days: 7, price: 99, active: true, sort: 1 },
  { code: '30d', name: '30 Days Premium', days: 30, price: 249, active: true, sort: 2 },
  { code: '12m', name: '12 Months Premium', days: 365, price: 1499, active: true, sort: 3 }
];

let packages = [];
let overlay = null;
let active = null;
let pollTimer = null;
let state = 'idle';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

function ensureOverlay() {
  if (overlay && document.body.contains(overlay)) return overlay;
  overlay = document.createElement('div');
  overlay.className = 'dl-gate-overlay';
  overlay.id = 'premGateOverlay';
  overlay.hidden = true;
  overlay.innerHTML = '<div class="dl-gate-card" role="dialog" aria-modal="true" aria-labelledby="premGateTitle"><div id="premGateBody"></div></div>';
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay && state !== 'pending' && state !== 'loading') close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay && !overlay.hidden && state !== 'pending' && state !== 'loading') close();
  });
  document.body.appendChild(overlay);
  return overlay;
}

function close() {
  if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
  state = 'idle';
  active = null;
  if (overlay) overlay.hidden = true;
}

function show(kind, opts = {}) {
  state = kind;
  const host = ensureOverlay().querySelector('#premGateBody');
  const p = active || {};
  let html = '';
  if (kind === 'loading') {
    html = `<div class="dl-gate-ico loading"><span class="dl-gate-spinner"></span></div><h2 id="premGateTitle">Sending request…</h2><p class="dl-gate-text">Contacting the admin panel.</p>`;
  } else if (kind === 'signin') {
    html = `<div class="dl-gate-ico signin">🔐</div><h2 id="premGateTitle">Sign in to buy Premium</h2>
      <p class="dl-gate-text">Premium is linked to your account. Sign in, then click <strong>Get ${esc(p.name || 'Premium')}</strong> again.</p>
      <div class="dl-gate-actions"><a class="btn btn-primary btn-sm" href="login">Sign in</a><button type="button" class="btn btn-ghost btn-sm" data-prem-close>Close</button></div>`;
  } else if (kind === 'pay') {
    html = `<div class="dl-pay">
      <div class="dl-gate-ico pay">⭐</div>
      <h2 id="premGateTitle" style="text-align:center;">${esc(p.name || 'Premium')}</h2>
      <p class="dl-gate-text" style="text-align:center;">${esc(p.days)} days of every CV and letter free — clean PDF, no watermark.</p>
      <div class="dl-pay-box"><div class="dl-pay-rows">
        <div class="dl-pay-row total"><span>Total to send</span><span>${taka(p.price)}</span></div>
      </div></div>
      <ol class="dl-pay-steps">
        <li>Open bKash → <strong>Send Money</strong>.</li>
        <li>Send <strong>${taka(p.price)}</strong> to <span class="dl-pay-number">${esc(BKASH_NUMBER_FULL)}</span></li>
        <li>Copy the <strong>TrxID</strong> from bKash and enter it below.</li>
        <li>The admin checks the payment and accepts. Premium starts right away.</li>
      </ol>
      <form id="premPayForm" novalidate>
        <label class="dl-pay-field">bKash TrxID
          <input id="premTrx" type="text" maxlength="40" autocomplete="off" spellcheck="false" placeholder="e.g. 9F7A1B2C3D" required />
        </label>
        <label class="dl-pay-field">Sender bKash number (optional)
          <input id="premFrom" type="tel" maxlength="20" autocomplete="off" placeholder="01XXXXXXXXX" />
        </label>
        <div class="dl-pay-error" id="premPayError" role="alert"></div>
        <div class="dl-gate-actions" style="margin-top:4px;">
          <button type="submit" class="btn btn-primary btn-sm" id="premPaySubmit">I have paid — submit</button>
          <button type="button" class="btn btn-ghost btn-sm" data-prem-close>Cancel</button>
        </div>
      </form>
      <p class="dl-pay-help">Need help? <a href="${FACEBOOK_URL}" target="_blank" rel="noopener noreferrer">Message us on our Facebook page</a> (optional).</p>
    </div>`;
  } else if (kind === 'pending') {
    html = `<div class="dl-gate-ico pending"><span class="dl-gate-spinner"></span></div>
      <h2 id="premGateTitle">Payment submitted — waiting for approval</h2>
      <p class="dl-gate-text">Your bKash payment for <strong>${esc(p.name || 'Premium')}</strong> was sent to the admin. Please wait a little — this window updates by itself when the admin accepts.</p>
      <p class="dl-gate-hint">The admin gets a notification with sound right away. Checking every few seconds.</p>
      <p class="dl-pay-help">Want a faster reply? <a href="${FACEBOOK_URL}" target="_blank" rel="noopener noreferrer">Message our Facebook page</a> (optional).</p>
      <div class="dl-gate-actions"><button type="button" class="btn btn-ghost btn-sm" data-prem-close>Close</button></div>`;
  } else if (kind === 'approved') {
    html = `<div class="dl-gate-ico approved">✓</div><h2 id="premGateTitle">Premium is active!</h2>
      <p class="dl-gate-text">${opts.until ? `Your premium is active until <strong>${esc(formatDateTime(opts.until))}</strong>.` : 'Your premium is active.'} Every CV and letter downloads free during this period.</p>
      <div class="dl-gate-actions"><button type="button" class="btn btn-primary btn-sm" data-prem-close>Great</button></div>`;
  } else if (kind === 'rejected') {
    html = `<div class="dl-gate-ico rejected">✕</div><h2 id="premGateTitle">Payment rejected</h2>
      <p class="dl-gate-text">The admin rejected your premium payment request.</p>
      ${opts.note ? `<p class="dl-gate-note">Note: ${esc(opts.note)}</p>` : ''}
      <p class="dl-pay-help">Paid but rejected? <a href="${FACEBOOK_URL}" target="_blank" rel="noopener noreferrer">Message us on Facebook</a>.</p>
      <div class="dl-gate-actions"><button type="button" class="btn btn-primary btn-sm" data-prem-close>Close</button></div>`;
  } else if (kind === 'unavailable') {
    html = `<div class="dl-gate-ico unavailable">⚙️</div><h2 id="premGateTitle">Premium system is not ready</h2>
      <p class="dl-gate-text">Run <code>supabase/v2-upgrade.sql</code> in Supabase SQL Editor, then try again.</p>
      <div class="dl-gate-actions"><button type="button" class="btn btn-primary btn-sm" data-prem-close>Close</button></div>`;
  } else {
    html = `<div class="dl-gate-ico error">!</div><h2 id="premGateTitle">Could not send request</h2>
      <p class="dl-gate-text">${esc(opts.message || 'Check your internet connection and try again.')}</p>
      <div class="dl-gate-actions"><button type="button" class="btn btn-primary btn-sm" data-prem-close>Close</button></div>`;
  }
  host.innerHTML = html;
  host.querySelectorAll('[data-prem-close]').forEach((b) => b.addEventListener('click', close));
  if (kind === 'pay') bindForm(host);
}

function bindForm(host) {
  const form = host.querySelector('#premPayForm');
  if (!form) return;
  const trxEl = host.querySelector('#premTrx');
  const fromEl = host.querySelector('#premFrom');
  const errEl = host.querySelector('#premPayError');
  const btn = host.querySelector('#premPaySubmit');
  if (trxEl) trxEl.focus();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!active) return;
    const trx = String(trxEl.value || '').trim().toUpperCase().replace(/\s+/g, '');
    const from = String(fromEl.value || '').trim().replace(/\s+/g, '');
    errEl.textContent = '';
    if (!/^[A-Z0-9]{6,30}$/.test(trx)) { errEl.textContent = 'Enter the correct bKash TrxID (6–30 letters or numbers).'; trxEl.focus(); return; }
    if (from && !/^(\+?880|0)1[3-9]\d{8}$/.test(from)) { errEl.textContent = 'Enter a valid bKash number like 01XXXXXXXXX, or leave it empty.'; fromEl.focus(); return; }
    btn.disabled = true;
    btn.textContent = 'Checking TrxID…';
    const res = await requestPremium(active.code, { trx, from });
    if (!res || !res.ok) {
      btn.disabled = false;
      btn.textContent = 'I have paid — submit';
      const code = res && res.error;
      if (code === 'duplicate_trx') { errEl.textContent = 'This TrxID was already submitted. Use the TrxID of this payment.'; return; }
      if (code === 'invalid_trx') { errEl.textContent = 'That TrxID does not look right. Copy it again from bKash.'; return; }
      if (code === 'rate_limited') { errEl.textContent = 'Too many requests. Please wait a few minutes and try again.'; return; }
      if (code === 'invalid_package') { errEl.textContent = 'This package is not available now. Reload the page.'; return; }
      if (code === 'payment_required') { errEl.textContent = 'Enter the bKash TrxID before submitting.'; return; }
      if (code === 'blocked') { errEl.textContent = (res.reason ? 'Your account is blocked. ' + res.reason : 'Your account is blocked.'); return; }
      if (code === 'unavailable') { show('unavailable'); return; }
      errEl.textContent = (res && res.message) || 'Could not submit. Try again.';
      return;
    }
    show('pending');
    poll(res.id);
  });
}

function poll(id) {
  if (pollTimer) clearTimeout(pollTimer);
  const tick = async () => {
    if (!active || !overlay || overlay.hidden) return;
    const st = await getMyPremiumRequest(id);
    if (!active || !overlay || overlay.hidden) return;
    if (st && st.status === 'rejected') { show('rejected', { note: st.admin_note }); return; }
    if (st && st.status === 'approved') {
      show('approved', { until: st.expires_at });
      refreshStatus(true);
      return;
    }
    pollTimer = setTimeout(tick, POLL_MS);
  };
  pollTimer = setTimeout(tick, POLL_MS);
}

async function startBuy(code) {
  const pkg = packages.find((p) => p.code === code);
  if (!pkg) return;
  active = { ...pkg };
  ensureOverlay().hidden = false;
  show('loading');
  let session = null;
  try {
    const res = await supabase.auth.getSession();
    session = res && res.data && res.data.session;
  } catch (e) {}
  if (!session) { show('signin'); return; }
  const access = await getMyAccess({ force: true });
  if (access && access.status === 'blocked') {
    show('error', { message: 'Your account is blocked. Contact the admin.' });
    return;
  }
  show('pay');
}

async function refreshStatus(force = false) {
  const banner = document.getElementById('premiumStatus');
  if (!banner) return;
  let session = null;
  try {
    const res = await supabase.auth.getSession();
    session = res && res.data && res.data.session;
  } catch (e) {}
  if (!session) { banner.hidden = true; return; }
  const access = await getMyAccess({ force });
  if (!access) { banner.hidden = true; return; }
  if (access.premium_active && access.premium_until) {
    banner.hidden = false;
    banner.className = 'premium-status active';
    banner.innerHTML = `⭐ <strong>You are Premium</strong> until <strong>${esc(formatDateTime(access.premium_until))}</strong> (${esc(formatRemaining(access.premium_until))}). Every CV and letter downloads free.`;
  } else if (access.free_cv_credits === -1) {
    banner.hidden = false;
    banner.className = 'premium-status active';
    banner.innerHTML = '🎁 <strong>All your CV downloads are free</strong> — given by the admin.';
  } else if (access.free_cv_credits > 0) {
    banner.hidden = false;
    banner.className = 'premium-status active';
    banner.innerHTML = `🎁 You have <strong>${esc(access.free_cv_credits)} free CV download${access.free_cv_credits === 1 ? '' : 's'}</strong> left — given by the admin.`;
  } else if (access.free_access) {
    banner.hidden = false;
    banner.className = 'premium-status active';
    banner.innerHTML = '🎁 <strong>Free access</strong> is active on your account — given by the admin.';
  } else {
    banner.hidden = false;
    banner.className = 'premium-status';
    banner.textContent = 'No active premium on this account yet.';
  }
}

function renderPackages(host) {
  if (!host) return;
  const list = packages.length ? packages : FALLBACK_PACKAGES;
  host.innerHTML = list.map((p) => {
    const per = p.price / p.days;
    const saved = p.days >= 365;
    return `<div class="price${saved ? ' featured' : ''}" data-animate>
      ${saved ? '<div class="premium-ribbon">Best value</div>' : ''}
      <div class="pn">${esc(p.name)}</div>
      <div class="pp"><span class="n">${taka(p.price)}</span><span class="p">/ ${esc(p.days)} days</span></div>
      <p class="desc">${p.days === 7 ? 'Try Premium for one week.' : p.days === 30 ? 'One full month of free clean PDFs.' : 'A full year — lowest price per day.'} About ${taka(per)} per day.</p>
      <ul>
        <li>Every CV template free — clean PDF, no watermark</li>
        <li>Appointment &amp; application letters free</li>
        <li>No bKash payment on each download</li>
        <li>Works for ${esc(p.days)} days from admin approval</li>
        <li>Pay by bKash, admin approves</li>
      </ul>
      <button type="button" class="btn btn-primary btn-block" data-premium-buy="${esc(p.code)}">Get ${esc(p.name)}</button>
    </div>`;
  }).join('');
}

async function initPremium() {
  const host = document.getElementById('premiumPackages');
  if (!host) return;
  renderPackages(host);
  const loaded = await getPremiumPackages();
  if (loaded.length) {
    packages = loaded.slice().sort((a, b) => (a.sort || 0) - (b.sort || 0) || a.days - b.days);
    renderPackages(host);
  } else {
    packages = FALLBACK_PACKAGES;
  }
  host.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-premium-buy]');
    if (btn) startBuy(btn.dataset.premiumBuy);
  });
  refreshStatus(true);
  window.addEventListener('cvnova:access', () => refreshStatus(false));
}

initPremium();

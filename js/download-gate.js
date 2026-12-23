// js/download-gate.js
// CVNova — download dialog. Every user can pick:
//   • Free download: PDF with a CVNova watermark. No payment, no admin approval.
//   • Paid download: clean PDF without watermark. Pay by bKash (manual send
//     money), submit the TrxID, and the admin verifies and approves it.

import { supabase } from './supabaseClient.js';
import {
  getMyAccess, freeFor, requestDownload, getDownloadStatus, completeDownload, formatDateTime
} from './access.js';
import { BKASH_NUMBER_FULL, FACEBOOK_URL, SERVICE_CHARGE, taka } from './pricing.js';

const POLL_MS = 4000;

let overlay = null;
let active = null;
let pollTimer = null;
let busy = false;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

function ensureOverlay() {
  if (overlay && document.body.contains(overlay)) return overlay;
  overlay = document.createElement('div');
  overlay.className = 'dl-gate-overlay';
  overlay.id = 'dlGateOverlay';
  overlay.hidden = true;
  overlay.innerHTML = '<div class="dl-gate-card" role="dialog" aria-modal="true" aria-labelledby="dlGateTitle"><div id="dlGateBody"></div></div>';
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay && !isPendingState()) closeGate();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay && !overlay.hidden && !isPendingState()) closeGate();
  });
  document.body.appendChild(overlay);
  return overlay;
}

let gateState = 'idle';
function isPendingState() { return gateState === 'pending' || gateState === 'loading'; }

const SPINNER = '<span class="dl-gate-spinner" aria-hidden="true"></span>';
const ICONS = {
  signin: '🔐',
  blocked: '⛔',
  restricted: '🚫',
  approved: '✓',
  rejected: '✕',
  error: '!',
  unavailable: '⚙️',
  pay: '💳',
  free: '⬇'
};

function iconBox(kind, extraClass = '') {
  const content = kind === 'pending' || kind === 'loading' ? SPINNER : esc(ICONS[kind] || '!');
  return `<div class="dl-gate-ico ${esc(kind)} ${extraClass}" aria-hidden="true">${content}</div>`;
}

function paySummary(name) {
  const a = active || {};
  if (a.quote && Number.isFinite(Number(a.quote.total))) {
    return { price: a.quote.price, service: a.quote.service, total: a.quote.total, name };
  }
  // Estimate for display only. The real amount is always calculated on the server.
  const total = Number(a.amount) || 0;
  const service = Number.isFinite(Number(a.service)) ? Number(a.service) : SERVICE_CHARGE;
  const price = Number.isFinite(Number(a.price)) ? Number(a.price) : Math.max(0, total - service);
  return { price, service, total, name };
}

function showGate(state, opts = {}) {
  gateState = state;
  const card = ensureOverlay().querySelector('.dl-gate-card');
  const host = ensureOverlay().querySelector('#dlGateBody');
  const name = opts.name || (active && active.resumeName) || 'your resume';
  if (card) card.classList.toggle('wide', state === 'pay');
  let html = '';

  if (state === 'loading') {
    html = `${iconBox('loading')}<h2 id="dlGateTitle">Sending request…</h2>
      <p class="dl-gate-text">Contacting the admin panel.</p>`;
  } else if (state === 'signin') {
    const auto = !!(active && active.autoApprove);
    html = `${iconBox('signin')}<h2 id="dlGateTitle">Sign in for a paid download</h2>
      <p class="dl-gate-text">${auto
        ? 'Paid downloads are linked to your account so the PDF opens safely. Sign in, then click <strong>Download PDF</strong> again.'
        : 'Paid downloads (no watermark, admin approved) are linked to your account. Sign in, then click <strong>Download PDF</strong> again. Free download with a watermark works without sign in.'}</p>
      <div class="dl-gate-actions">
        <a class="btn btn-primary btn-sm" href="login">Sign in</a>
        <button type="button" class="btn btn-ghost btn-sm" data-gate-close>Close</button>
      </div>`;
  } else if (state === 'choose') {
    const q = active && active.quote ? active.quote : null;
    const totalTxt = q ? taka(q.total) : 'the shown price';
    html = `${iconBox('free')}<h2 id="dlGateTitle" style="text-align:center;">Choose how to download</h2>
      <p class="dl-gate-text" style="text-align:center;">Resume: <strong>“${esc(name)}”</strong></p>
      <div class="dl-choices">
        <div class="dl-choice">
          <div class="dl-choice-info">
            <strong>Free download <span class="dl-choice-tag free">৳0</span></strong>
            <span>The PDF has a CVNova watermark. No payment. No admin approval. Opens right away.</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-gate-free>Download free</button>
        </div>
        <div class="dl-choice">
          <div class="dl-choice-info">
            <strong>Paid download <span class="dl-choice-tag paid">${esc(totalTxt)}</span></strong>
            <span>Clean PDF without watermark. Pay by bKash, then the admin approves it.</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-gate-paid>Pay &amp; download</button>
        </div>
      </div>
      <div class="dl-gate-actions"><button type="button" class="btn btn-ghost btn-sm" data-gate-close>Close</button></div>`;
  } else if (state === 'blocked') {
    const a = opts.access || {};
    const until = a.blocked_until ? formatDateTime(a.blocked_until) : '';
    html = `${iconBox('blocked')}<h2 id="dlGateTitle">Account blocked</h2>
      <p class="dl-gate-text">${until ? `Your account is blocked until <strong>${esc(until)}</strong>. The block lifts automatically at that time.` : 'Your account is blocked. Contact the admin to unblock it.'}</p>
      ${a.reason ? `<p class="dl-gate-note">Reason: ${esc(a.reason)}</p>` : ''}
      <div class="dl-gate-actions"><button type="button" class="btn btn-primary btn-sm" data-gate-close>Close</button></div>`;
  } else if (state === 'restricted') {
    const a = opts.access || {};
    html = `${iconBox('restricted')}<h2 id="dlGateTitle">Download is restricted</h2>
      <p class="dl-gate-text">Your account is restricted. CV download is not available. You can still edit your resumes.</p>
      ${a.reason ? `<p class="dl-gate-note">Reason: ${esc(a.reason)}</p>` : ''}
      <div class="dl-gate-actions"><button type="button" class="btn btn-primary btn-sm" data-gate-close>Close</button></div>`;
  } else if (state === 'pay') {
    const q = paySummary(name);
    html = `<div class="dl-pay">
      ${iconBox('pay')}
      <h2 id="dlGateTitle" style="text-align:center;">Pay with bKash to download</h2>
      <p class="dl-gate-text" style="text-align:center;">Resume: <strong>“${esc(q.name)}”</strong></p>
      <div class="dl-pay-box">
        <div class="dl-pay-rows">
          <div class="dl-pay-row"><span>${esc((active && active.priceLabel) || 'Template / design price')}</span><span>${taka(q.price)}</span></div>
          ${q.service ? `<div class="dl-pay-row"><span>Service charge</span><span>${taka(q.service)}</span></div>` : ''}
          <div class="dl-pay-row total"><span>Total to send</span><span>${taka(q.total)}</span></div>
        </div>
      </div>
      <ol class="dl-pay-steps">
        <li>Open bKash → <strong>Send Money</strong>.</li>
        <li>Send <strong>${taka(q.total)}</strong> to <span class="dl-pay-number">${esc(BKASH_NUMBER_FULL)}</span></li>
        <li>Copy the <strong>TrxID</strong> from bKash and enter it below.</li>
        <li>${active && active.autoApprove ? 'Submit the TrxID. Your PDF opens right away — no admin approval is needed.' : 'The admin checks the payment and approves. Your PDF opens by itself.'}</li>
      </ol>
      <form id="bkashPayForm" novalidate>
        <label class="dl-pay-field">bKash TrxID
          <input id="bkashTrx" type="text" maxlength="40" autocomplete="off" spellcheck="false" placeholder="e.g. 9F7A1B2C3D" required />
        </label>
        <label class="dl-pay-field">Sender bKash number (optional)
          <input id="bkashFrom" type="tel" maxlength="20" autocomplete="off" placeholder="01XXXXXXXXX" />
        </label>
        <div class="dl-pay-error" id="bkashPayError" role="alert"></div>
        <div class="dl-gate-actions" style="margin-top:4px;">
          <button type="submit" class="btn btn-primary btn-sm" id="bkashPaySubmit">I have paid — submit</button>
          <button type="button" class="btn btn-ghost btn-sm" data-gate-close>Cancel</button>
        </div>
      </form>
      <p class="dl-pay-help">Can't pay with bKash? <a href="${FACEBOOK_URL}" target="_blank" rel="noopener noreferrer">Contact us on our Facebook page</a> and we will help you.</p>
    </div>`;
  } else if (state === 'pending') {
    html = `${iconBox('pending')}<h2 id="dlGateTitle">${opts.paid ? 'Payment submitted — waiting for approval' : 'Waiting for admin approval'}</h2>
      <p class="dl-gate-text">${opts.paid
        ? `Your bKash payment details for <strong>“${esc(name)}”</strong> were sent to the admin. Keep this window open — the PDF opens by itself after the payment is checked and approved.`
        : `Your request to download <strong>“${esc(name)}”</strong> was sent to the admin. Keep this window open — the PDF opens by itself when the admin accepts it.`}</p>
      <p class="dl-gate-hint">The admin gets a notification with sound right away. Please wait a little — checking for approval every few seconds. If you close this window, the request stays pending.</p>
      <p class="dl-pay-help">Want a faster reply? <a href="${FACEBOOK_URL}" target="_blank" rel="noopener noreferrer">Message our Facebook page</a> (optional).</p>
      <div class="dl-gate-actions"><button type="button" class="btn btn-ghost btn-sm" data-gate-close>Cancel</button></div>`;
  } else if (state === 'approved') {
    html = `${iconBox('approved')}<h2 id="dlGateTitle">Approved!</h2>
      <p class="dl-gate-text">Opening the PDF for <strong>“${esc(name)}”</strong>…</p>`;
  } else if (state === 'rejected') {
    html = `${iconBox('rejected')}<h2 id="dlGateTitle">Request rejected</h2>
      <p class="dl-gate-text">The admin rejected your download request for <strong>“${esc(name)}”</strong>.</p>
      ${opts.note ? `<p class="dl-gate-note">Note: ${esc(opts.note)}</p>` : ''}
      <p class="dl-pay-help">Paid but rejected? <a href="${FACEBOOK_URL}" target="_blank" rel="noopener noreferrer">Message us on Facebook</a>.</p>
      <div class="dl-gate-actions"><button type="button" class="btn btn-primary btn-sm" data-gate-close>Close</button></div>`;
  } else if (state === 'unavailable') {
    html = `${iconBox('unavailable')}<h2 id="dlGateTitle">Download payment system is not ready</h2>
      <p class="dl-gate-text">The admin system is not connected to the database yet. Please try again later.</p>
      <div class="dl-gate-actions"><button type="button" class="btn btn-primary btn-sm" data-gate-close>Close</button></div>`;
  } else {
    html = `${iconBox('error')}<h2 id="dlGateTitle">Could not send request</h2>
      <p class="dl-gate-text">${esc(opts.message || 'Check your internet connection and try again.')}</p>
      <div class="dl-gate-actions"><button type="button" class="btn btn-primary btn-sm" data-gate-close>Close</button></div>`;
  }

  host.innerHTML = html;
  host.querySelectorAll('[data-gate-close]').forEach((btn) => {
    btn.addEventListener('click', closeGate);
  });
  const freeBtn = host.querySelector('[data-gate-free]');
  if (freeBtn) freeBtn.addEventListener('click', startFreeDownload);
  const paidBtn = host.querySelector('[data-gate-paid]');
  if (paidBtn) paidBtn.addEventListener('click', startPaidDownload);
  if (state === 'pay') bindPayForm(host);
}

// Free download: no payment, no admin approval. Runs the caller's onFree callback.
function startFreeDownload() {
  const cb = active && active.onFree;
  busy = false;
  const meta = active;
  closeGate();
  if (typeof cb === 'function') {
    try { cb(meta); } catch (err) { console.error('Free download start error:', err); }
  }
}

// Paid download: needs a signed-in account, then shows the bKash form.
async function startFreePaidDownload() {
  if (!active) return;
  showGate('loading');
  const reqFn = typeof active.requestFn === 'function' ? active.requestFn : requestDownload;
  const res = await reqFn(active.resumeName, active.templateName, {
    templateId: active.templateId, design: active.design
  });
  if (!res || !res.ok) {
    busy = false;
    const code = res && res.error;
    if (code === 'blocked' || code === 'restricted') { showGate(code, { access: res }); return; }
    if (code === 'unavailable') { showGate('unavailable'); return; }
    showGate('error', { message: (res && res.message) || 'Could not start the free download. Try again.' });
    return;
  }
  if (res.status === 'approved') {
    await finishApproved(res.id);
    return;
  }
  showGate('pending', { name: active.resumeName, paid: true });
  startPolling(res.id);
}

async function startPaidDownload() {
  if (!active) return;
  if (active.freeAccess) {
    await startFreePaidDownload();
    return;
  }
  let session = null;
  try {
    const res = await supabase.auth.getSession();
    session = res && res.data && res.data.session;
  } catch (e) {}
  if (!session) {
    busy = false;
    showGate('signin');
    return;
  }
  showGate('pay', { name: active.resumeName });
}

function bindPayForm(host) {
  const form = host.querySelector('#bkashPayForm');
  if (!form) return;
  const trxEl = form.querySelector('#bkashTrx');
  const fromEl = form.querySelector('#bkashFrom');
  const errEl = form.querySelector('#bkashPayError');
  const submitBtn = form.querySelector('#bkashPaySubmit');
  if (trxEl) trxEl.focus();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!active) return;
    const trx = String(trxEl.value || '').trim().toUpperCase().replace(/\s+/g, '');
    const from = String(fromEl.value || '').trim().replace(/\s+/g, '');
    errEl.textContent = '';

    if (!/^[A-Z0-9]{6,30}$/.test(trx)) {
      errEl.textContent = 'Enter the correct bKash TrxID (6–30 letters or numbers).';
      trxEl.focus();
      return;
    }
    if (from && !/^(\+?880|0)1[3-9]\d{8}$/.test(from)) {
      errEl.textContent = 'Enter a valid bKash number like 01XXXXXXXXX, or leave it empty.';
      fromEl.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Checking TrxID…';
    const reqFn = typeof active.requestFn === 'function' ? active.requestFn : requestDownload;
    const res = await reqFn(active.resumeName, active.templateName, {
      templateId: active.templateId, design: active.design, trx, from
    });

    if (!res || !res.ok) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'I have paid — submit';
      const code = res && res.error;
      if (code === 'duplicate_trx') {
        errEl.textContent = 'This TrxID was already submitted. Use the TrxID of this payment, or contact us on Facebook.';
        return;
      }
      if (code === 'invalid_trx') {
        errEl.textContent = 'That TrxID does not look right. Copy it again from bKash.';
        return;
      }
      if (code === 'rate_limited') {
        errEl.textContent = 'Too many requests. Please wait a few minutes and try again.';
        return;
      }
      if (code === 'invalid_template') {
        errEl.textContent = 'This template price could not be found. Reload the page and try again.';
        return;
      }
      if (code === 'payment_required') {
        errEl.textContent = 'Enter the bKash TrxID before submitting.';
        return;
      }
      if (code === 'blocked' || code === 'restricted') {
        busy = false;
        showGate(code, { access: res });
        return;
      }
      if (code === 'unavailable') {
        busy = false;
        showGate('unavailable');
        return;
      }
      errEl.textContent = (res && res.message) || 'Could not submit. Check your internet connection and try again.';
      return;
    }

    if (res.status === 'approved') {
      await finishApproved(res.id);
      return;
    }

    if (res.amount != null) active.amount = Number(res.amount);
    showGate('pending', { name: active.resumeName, paid: true });
    startPolling(res.id);
  });
}

function closeGate() {
  if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
  gateState = 'idle';
  active = null;
  busy = false;
  if (overlay) overlay.hidden = true;
}

function showErrorReason(res) {
  const err = res && res.error;
  if (err === 'blocked') { showGate('blocked', { access: res }); return; }
  if (err === 'restricted') { showGate('restricted', { access: res }); return; }
  if (err === 'unavailable') { showGate('unavailable'); return; }
  if (err === 'not_signed_in') { showGate('signin'); return; }
  showGate('error', { message: (res && res.message) || '' });
}

async function finishApproved(id) {
  const res = await completeDownload(id);
  if (!res || !res.ok) {
    if (res && (res.error === 'blocked' || res.error === 'restricted')) {
      busy = false;
      showGate(res.error, { access: res });
      return 'stop';
    }
    if (res && res.error === 'unavailable') {
      busy = false;
      showGate('unavailable');
      return 'stop';
    }
    busy = false;
    showGate('error', { message: 'Approval was received, but the download could not be started. Please try again.' });
    return 'stop';
  }

  // The server must issue a one-time token for the clean PDF. Without it the
  // clean export stays locked (only watermarked free PDF is possible).
  const token = res.token || '';
  if (!token) {
    busy = false;
    showGate('error', { message: 'The server did not issue a download token. Run supabase/paid-download-tokens.sql in Supabase, then try again.' });
    return 'stop';
  }

  const cb = active && active.onApproved;
  const meta = active;
  busy = false;
  showGate('approved', { name: meta && meta.resumeName });
  setTimeout(() => {
    if (!overlay || overlay.hidden) return;
    gateState = 'idle';
    active = null;
    overlay.hidden = true;
    if (typeof cb === 'function') {
      try { cb(token); } catch (err) { console.error('Download start error:', err); }
    }
  }, 650);
  return 'ok';
}

function startPolling(id) {
  if (pollTimer) clearTimeout(pollTimer);
  const tick = async () => {
    if (!active || !overlay || overlay.hidden) return;
    const st = await getDownloadStatus(id);
    if (!active || !overlay || overlay.hidden) return;

    if (st && st.status === 'rejected') {
      busy = false;
      showGate('rejected', { name: active.resumeName, note: st.admin_note });
      return;
    }
    if (st && st.status === 'approved') {
      const done = await finishApproved(id);
      if (done === 'retry') {
        pollTimer = setTimeout(tick, POLL_MS);
      }
      return;
    }
    pollTimer = setTimeout(tick, POLL_MS);
  };
  pollTimer = setTimeout(tick, POLL_MS);
}

/**
 * Open the download dialog: free (watermark, no approval) or paid
 * (bKash payment + admin approval, no watermark).
 * @param {object} opts { resumeName, templateName, templateId, design, quote, onApproved, onFree }
 *   quote is only used to show the price; the server recalculates the amount.
 *   onFree runs for the free watermarked download; onApproved(token) runs for the
 *   paid clean download and receives the server-issued one-time token.
 */
export async function gatedDownload({ resumeName, templateName, templateId, design, quote, onApproved, onFree, skipChoose = false, autoApprove = false, requestFn = null, priceLabel = '', category = 'cv' } = {}) {
  if (busy) return;
  busy = true;
  active = {
    resumeName: resumeName || 'Resume',
    templateName: templateName || '',
    templateId: templateId || null,
    design: design || {},
    quote: quote || null,
    amount: quote ? quote.total : 0,
    price: quote ? quote.price : 0,
    service: quote ? quote.service : SERVICE_CHARGE,
    onApproved,
    onFree,
    skipChoose: !!skipChoose,
    autoApprove: !!autoApprove,
    requestFn: typeof requestFn === 'function' ? requestFn : null,
    priceLabel: priceLabel || '',
    category: category || 'cv'
  };

  ensureOverlay().hidden = false;
  showGate('loading');

  let session = null;
  try {
    const res = await supabase.auth.getSession();
    session = res && res.data && res.data.session;
  } catch (e) {}

  // Blocked / restricted accounts cannot download at all. Guests can still
  // use the free watermarked download.
  let access = null;
  if (session) {
    access = await getMyAccess({ force: true });
    if (access && access.status === 'blocked') {
      busy = false;
      showGate('blocked', { access });
      return;
    }
    if (access && access.status === 'restricted') {
      busy = false;
      showGate('restricted', { access });
      return;
    }
  }
  if (active) active.freeAccess = freeFor(access, active.category);
  // Free CV download credits (1, 2, 3 … or -1 = all) given by the admin.
  if (active && active.category === 'cv' && access && Number(access.free_cv_credits) !== 0) {
    active.freeAccess = true;
  }

  // Paid-only products (appointment / application letters): no free option.
  if (active.skipChoose) {
    if (!session) {
      busy = false;
      showGate('signin');
      return;
    }
    if (active.freeAccess) {
      await startFreePaidDownload();
      return;
    }
    showGate('pay', { name: active.resumeName });
    return;
  }

  // Admin gave this user free access to CV / paid templates: open the clean
  // PDF right away, no payment and no admin approval.
  if (active.freeAccess && session) {
    await startFreePaidDownload();
    return;
  }

  showGate('choose', { name: active.resumeName });
}

/** Admin panel uses the same dialog styles; this lets it force-close cleanly. */
export function closeDownloadGate() {
  closeGate();
}

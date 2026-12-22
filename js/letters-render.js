// js/letters-render.js
// CVNova — Appointment letter and application letter HTML renderer.
// The same HTML is used for the live preview, the catalog thumbnails and the
// A4 PDF print frame.
//   • Appointment letters: big-company letterhead styles (10 layouts).
//   • Application letters: plain black & white, simple (no colour at all).

import { LETTER_LABELS, LETTER_TERMS_LABELS } from './letters-data.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));
const escBr = (s) => esc(s).replace(/\n/g, '<br>');

function lines(v) {
  return String(v ?? '').split('\n').map(x => x.trim()).filter(Boolean);
}

/* ============================================================
   APPOINTMENT LETTER — company letterheads
   ============================================================ */
function appointmentHeader(t, d) {
  const name = esc(d.companyName);
  const mark = esc(d.logoMark || (d.companyName || 'C').slice(0, 2).toUpperCase());
  const addr = escBr(d.companyAddress);
  const contact = [d.companyPhone, d.companyEmail, d.companyWebsite].filter(Boolean).map(esc);
  const contactHtml = contact.map(c => `<span>${c}</span>`).join('');
  const contactInline = contact.join(' &nbsp;•&nbsp; ');

  switch (t.layout) {
    case 'band':
      return `<header class="lt-head lt-head-band">
        <div class="lt-band-main">
          <div class="lt-logo-mark">${mark}</div>
          <div class="lt-co"><div class="lt-co-name">${name}</div><div class="lt-co-addr">${addr}</div></div>
        </div>
        <div class="lt-band-contact">${contactInline}</div>
      </header>`;
    case 'classic':
      return `<header class="lt-head lt-head-classic">
        <div class="lt-crest-ring">${mark}</div>
        <div class="lt-co-name">${name}</div>
        <div class="lt-co-addr">${addr}</div>
        <div class="lt-co-contact">${contactInline}</div>
      </header>`;
    case 'split':
      return `<header class="lt-head lt-head-split">
        <div class="lt-split-left"><div class="lt-co-name">${name}</div><div class="lt-co-addr">${addr}</div></div>
        <div class="lt-split-right"><div class="lt-contact">${contactHtml}</div></div>
      </header>`;
    case 'boxed':
      return `<header class="lt-head lt-head-boxed">
        <div class="lt-box-cell lt-box-logo"><span class="lt-logo-mark">${mark}</span></div>
        <div class="lt-box-cell lt-box-co"><div class="lt-co-name">${name}</div><div class="lt-co-addr">${addr}</div></div>
        <div class="lt-box-cell lt-box-contact"><div class="lt-contact">${contactHtml}</div></div>
      </header>`;
    case 'leftbar':
      return `<header class="lt-head lt-head-leftbar">
        <div class="lt-logo-mark lt-logo-square">${mark}</div>
        <div class="lt-co"><div class="lt-co-name">${name}</div><div class="lt-co-addr">${addr}</div></div>
        <div class="lt-contact">${contactHtml}</div>
      </header>`;
    case 'crest':
      return `<header class="lt-head lt-head-crest">
        <div class="lt-crest-mark">${mark}</div>
        <div class="lt-co-name">${name}</div>
        <div class="lt-co-addr">${addr}</div>
        <div class="lt-co-contact">${contactInline}</div>
      </header>`;
    case 'modern':
      return `<header class="lt-head lt-head-modern">
        <div class="lt-modern-left"><div class="lt-logo-mark lt-logo-round">${mark}</div><div class="lt-co"><div class="lt-co-name">${name}</div><div class="lt-co-addr">${addr}</div></div></div>
        <div class="lt-contact">${contactHtml}</div>
      </header>`;
    case 'executive':
      return `<header class="lt-head lt-head-executive">
        <div class="lt-exec-top">${esc(d.companyWebsite)}</div>
        <div class="lt-exec-main">
          <div class="lt-co"><div class="lt-co-name">${name}</div><div class="lt-co-addr">${addr}</div></div>
          <div class="lt-contact">${contactHtml}</div>
        </div>
      </header>`;
    case 'monogram':
      return `<header class="lt-head lt-head-monogram">
        <div class="lt-mono-box">${mark}</div>
        <div class="lt-co"><div class="lt-co-name">${name}</div><div class="lt-co-addr">${addr}</div><div class="lt-co-contact">${contactInline}</div></div>
      </header>`;
    default: // minimal
      return `<header class="lt-head lt-head-minimal">
        <div class="lt-minimal-mark"></div>
        <div class="lt-minimal-co"><div class="lt-co-name">${name}</div><div class="lt-co-addr">${addr}</div></div>
        <div class="lt-contact">${contactHtml}</div>
      </header>`;
  }
}

function appointmentHtml(t, d) {
  const lang = t.lang === 'bn' ? 'bn' : 'en';
  const L = LETTER_LABELS[lang];
  const T = LETTER_TERMS_LABELS[lang];
  const terms = lines(d.terms);
  const termsHtml = terms.length
    ? `<ol class="lt-terms-list">${terms.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`
    : '';
  const rows = [
    [T.position, d.designation], [T.department, d.department], [T.joining, d.joiningDate],
    [T.location, d.workLocation], [T.salary, d.salary], [T.probation, d.probation],
    [T.hours, d.workingHours], [T.leave, d.leavePolicy]
  ].filter(([, v]) => String(v || '').trim());
  const tableHtml = rows.length
    ? `<table class="lt-terms-table"><tbody>${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`
    : '';
  const subject = L.appointmentSubject(String(d.designation || '').trim() || (lang === 'bn' ? 'নির্ধারিত পদ' : 'the offered position'));
  const styleAttr = `--lt-accent:${t.accent || '#0f2a4a'};--lt-font:${t.font || "'Inter', Arial, sans-serif"}`;
  return `<article class="lt-doc lt-kind-appointment lt-style-${esc(t.layout)} lt-lang-${lang}" style="${esc(styleAttr)}">
    ${appointmentHeader(t, d)}
    <div class="lt-meta">
      <span><b>${esc(L.ref)}:</b> ${esc(d.refNo)}</span>
      <span><b>${esc(L.date)}:</b> ${esc(d.date)}</span>
    </div>
    <div class="lt-to">
      <span class="lt-lbl">${esc(L.to)}</span>
      <strong>${esc(d.employeeName)}</strong><br>${escBr(d.employeeAddress)}
    </div>
    <div class="lt-subject"><b>${esc(L.subject)}:</b> ${esc(subject)}</div>
    <p>${esc(L.dear)} ${esc(d.employeeName)},</p>
    <p>${esc(d.openingText)}</p>
    ${tableHtml}
    ${termsHtml ? `<p class="lt-terms-intro">${esc(L.termsIntro)}</p>${termsHtml}` : ''}
    <p>${esc(d.closingText)}</p>
    <p class="lt-yours">${esc(L.yours)}</p>
    <div class="lt-sign">
      <div class="lt-sign-line"></div>
      <strong>${esc(d.signatoryName)}</strong><br>
      ${esc(d.signatoryTitle)}<br>${esc(d.companyName)}
    </div>
    <div class="lt-ack">
      <div class="lt-ack-title">${esc(L.ackTitle)}</div>
      <p>${esc(L.ackText)}</p>
      <div class="lt-ack-row"><span>${esc(L.signature)}: ______________________</span><span>${esc(L.date)}: ______________</span></div>
    </div>
    <div class="lt-copy">${esc(L.copy)} ${esc(d.copyTo)}</div>
  </article>`;
}

/* ============================================================
   APPLICATION LETTER — plain, black & white, no colour
   ============================================================ */
function applicationHtml(t, d) {
  const lang = t.lang === 'bn' ? 'bn' : 'en';
  const L = LETTER_LABELS[lang];
  const paras = String(d.body || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  const bodyHtml = paras.map(p => `<p>${escBr(p)}</p>`).join('');
  const styleAttr = `--lt-font:${t.font || "'Inter', Arial, sans-serif"};--lt-lh:${Number(t.spacing) || 1.55}`;
  return `<article class="lt-doc lt-kind-application lt-style-${esc(t.styleId || 'plain-simple')} lt-lang-${lang}" style="${esc(styleAttr)}">
    <div class="lt-app-head">
      <div class="lt-app-name">${esc(d.applicantName)}</div>
      <div>${escBr(d.applicantAddress)}</div>
      <div>${esc([d.applicantPhone, d.applicantEmail].filter(Boolean).join('  •  '))}</div>
    </div>
    <div class="lt-meta lt-app-date"><span>${esc(d.date)}</span></div>
    <div class="lt-to">
      <span class="lt-lbl">${esc(L.to)}</span>
      ${esc(d.recipientTitle)}<br>
      <strong>${esc(d.recipientCompany)}</strong><br>${escBr(d.recipientAddress)}
    </div>
    <div class="lt-subject lt-app-subject"><b>${esc(L.subject)}:</b> ${esc(d.subject)}</div>
    <p>${esc(d.salutation)}</p>
    ${bodyHtml}
    <p class="lt-yours">${esc(d.closing)}</p>
    <div class="lt-sign lt-app-sign"><strong>${esc(d.signatureName)}</strong></div>
    ${d.enclosure ? `<div class="lt-enclosure"><b>${esc(L.enclosure)}</b> ${esc(d.enclosure)}</div>` : ''}
  </article>`;
}

/** Full letter HTML for preview, thumbnails and PDF. */
export function renderLetterHtml(t, data) {
  if (!t) return '';
  const d = data || {};
  return t.kind === 'application' ? applicationHtml(t, d) : appointmentHtml(t, d);
}

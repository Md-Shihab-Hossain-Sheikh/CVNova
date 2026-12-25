// js/letter-builder.js
// CVNova — Appointment letter / application letter builder.
// Fill the form, see the A4 letter live, save the draft in this browser and
// download a clean PDF after bKash payment:
//   • Appointment letter: template price + ৳5 service, admin approval needed.
//   • Application letter: flat ৳20, plain black & white, auto-approved.

import {
  getLetterTemplate, letterSampleFor, letterPriceInfo, letterTaka,
  LETTER_SERVICE_CHARGE, APPLICATION_LETTER_PRICE
} from './letters-data.js';
import { renderLetterHtml } from './letters-render.js';
import { requestLetterDownload } from './access.js';
import { gatedDownload } from './download-gate.js';
import { exportLetterPdf } from './letter-pdf.js';
import { fitToA4 } from './page-fit.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const DRAFT_KEY = 'cvnova-letter-drafts';

// Optional colour styles. No colour is picked by default (plain black & white).
const COLOR_PRESETS = [
  { id: '',      name: 'Plain',        hex: '' },
  { id: 'navy',  name: 'Navy',         hex: '#0f2a4a' },
  { id: 'royal', name: 'Royal blue',   hex: '#1d4ed8' },
  { id: 'green', name: 'Emerald',      hex: '#047857' },
  { id: 'maroon',name: 'Maroon',       hex: '#9f1239' },
  { id: 'teal',  name: 'Teal',         hex: '#0f766e' },
  { id: 'gold',  name: 'Warm gold',    hex: '#b45309' },
  { id: 'violet',name: 'Violet',       hex: '#6d28d9' }
];

// The colour card needs its own styles on the live preview page too.
if (!document.querySelector('link[data-letter-style]')) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'css/letter-style.css';
  link.setAttribute('data-letter-style', '');
  document.head.appendChild(link);
}

const params = new URLSearchParams(location.search);
const template = getLetterTemplate(params.get('t'));

const formHost = document.getElementById('letterForm');
const stage = document.getElementById('letterPreviewStage');
const titleEl = document.getElementById('letterTitle');
const badgeEl = document.getElementById('letterPriceBadge');
const saveStatus = document.getElementById('letterSaveStatus');
const downloadBtn = document.getElementById('letterDownloadBtn');

/* ---------------- Form fields ---------------- */
const FORM = {
  appointment: [
    {
      title: '1. Company letterhead', open: true,
      hint: 'These lines print at the top, like a big company letterhead. Type your own company details.',
      fields: [
        ['companyName', 'Company name'], ['logoMark', 'Logo initials (1–2 letters)'],
        ['companyAddress', 'Company address', 'area'], ['companyPhone', 'Phone'],
        ['companyEmail', 'Email'], ['companyWebsite', 'Website']
      ]
    },
    {
      title: '2. Reference & date', open: true, fields: [['refNo', 'Reference no.'], ['date', 'Date']]
    },
    {
      title: '3. Employee details', open: true,
      hint: 'Bangladesh standard job details: position, department, joining date, salary and leave.',
      fields: [
        ['employeeName', 'Employee name'], ['employeeAddress', 'Employee address', 'area'],
        ['designation', 'Position / designation'], ['department', 'Department'],
        ['joiningDate', 'Joining date'], ['workLocation', 'Work location'],
        ['salary', 'Salary & allowances', 'area'], ['probation', 'Probation period'],
        ['workingHours', 'Working hours'], ['leavePolicy', 'Leave entitlement', 'area']
      ]
    },
    {
      title: '4. Letter body & terms', open: false,
      hint: 'Write one term per line. They print as a numbered list.',
      fields: [
        ['openingText', 'Opening paragraph', 'short'], ['terms', 'Terms & conditions (one per line)', 'tall'],
        ['closingText', 'Closing paragraph', 'short']
      ]
    },
    {
      title: '5. Signature & copy', open: false,
      fields: [['signatoryName', 'Signatory name'], ['signatoryTitle', 'Signatory designation'], ['copyTo', 'Copy to']]
    }
  ],
  application: [
    {
      title: '1. Your details', open: true,
      hint: 'Plain black & white by default. You can add one colour above if you want.',
      fields: [
        ['applicantName', 'Full name'], ['applicantAddress', 'Address', 'area'],
        ['applicantPhone', 'Phone'], ['applicantEmail', 'Email'], ['date', 'Date']
      ]
    },
    {
      title: '2. Whom you are writing to', open: true,
      fields: [
        ['recipientTitle', 'Recipient line (e.g. The Head of Human Resources)'],
        ['recipientCompany', 'Company / organisation'], ['recipientAddress', 'Company address', 'area']
      ]
    },
    {
      title: '3. Subject & letter body', open: true,
      hint: 'Leave one blank line between paragraphs in the body.',
      fields: [
        ['subject', 'Subject'], ['salutation', 'Salutation (e.g. Dear Sir/Madam,)'],
        ['body', 'Letter body (blank line between paragraphs)', 'tall'],
        ['closing', 'Closing (e.g. Yours faithfully,)'], ['signatureName', 'Name under signature'],
        ['enclosure', 'Enclosure (optional)']
      ]
    }
  ]
};

function readDrafts() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    const v = raw ? JSON.parse(raw) : {};
    return v && typeof v === 'object' ? v : {};
  } catch (e) { return {}; }
}

function writeDrafts(map) {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(map)); } catch (e) {}
}

function inputHtml(key, label, kind, value) {
  const id = 'lf_' + key;
  const v = esc(value ?? '');
  if (kind === 'area' || kind === 'short' || kind === 'tall') {
    const rows = kind === 'tall' ? 10 : kind === 'short' ? 3 : 2;
    return `<label>${esc(label)}<textarea id="${id}" data-lf="${esc(key)}" rows="${rows}">${v}</textarea></label>`;
  }
  return `<label>${esc(label)}<input id="${id}" data-lf="${esc(key)}" type="text" value="${v}" autocomplete="off" spellcheck="false" /></label>`;
}

/* ---------------- Toast ---------------- */
const toastStack = document.getElementById('toastStack');
function toast(msg, type = 'info') {
  if (!toastStack) return;
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  toastStack.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, 2800);
}

if (!template) {
  titleEl.textContent = 'Letter not found';
  badgeEl.hidden = true;
  downloadBtn.hidden = true;
  formHost.innerHTML = `
    <div class="lt-builder-error">
      <h3>Letter template not found</h3>
      <p class="muted" style="margin:8px 0 16px;">Open the letters page and pick an appointment letter or application letter.</p>
      <a href="letters" class="btn btn-primary btn-sm">Browse letters</a>
    </div>`;
  stage.innerHTML = '';
} else {
  init();
}

function init() {
  const lang = template.lang === 'bn' ? 'bn' : 'en';
  const info = letterPriceInfo(template);
  const isApp = template.kind === 'application';

  document.title = `${template.name} — CVNova`;
  titleEl.textContent = template.name;
  badgeEl.textContent = isApp
    ? `Application letter · ${letterTaka(info.total)} only · no admin approval`
    : `Appointment letter · ${letterTaka(info.price)} + ${letterTaka(LETTER_SERVICE_CHARGE)} service · admin approval`;
  badgeEl.classList.toggle('plain', isApp);

  // Data: template sample + any saved draft for this template.
  const sample = letterSampleFor(template);
  const drafts = readDrafts();
  const saved = drafts[template.id];
  const data = { ...sample };
  if (saved && typeof saved === 'object') {
    Object.keys(sample).forEach((k) => {
      if (typeof saved[k] === 'string') data[k] = saved[k];
    });
  }

  // Chosen colour for this letter ('' means plain, no colour).
  let color = saved && typeof saved.__color === 'string' ? saved.__color : '';
  if (color && !COLOR_PRESETS.some((c) => c.hex === color)) color = '';

  const colorHtml = `
    <section class="ls-color-card" data-no-translate>
      <h3>Colour style (optional)</h3>
      <p>Keep it plain black &amp; white, or pick one colour for the name and the lines. Your choice is saved and used in the PDF.<br><span lang="bn">রঙ না চাইলে “Plain” রাখুন। চাইলে একটি রঙ বাছুন।</span></p>
      <div class="ls-swatches" role="group" aria-label="Letter colour style">
        ${COLOR_PRESETS.map((c) => `
          <button type="button" class="ls-swatch" data-color="${c.hex}" aria-pressed="false">
            <span class="ls-dot" style="background:${c.hex || 'transparent'}"></span>${c.name}
          </button>`).join('')}
      </div>
    </section>`;

  /* ---------------- Build the form ---------------- */
  const groups = FORM[template.kind] || FORM.application;
  // Every group starts closed: the sidebar shows only the number and the topic
  // name. Tap one to open it, and the others close (one open at a time).
  const formHtml = groups.map((g, gi) => `
    <details class="form-step">
      <summary><span class="step-num">${gi + 1}</span><span class="step-name">${esc(g.title.replace(/^\d+\.\s*/, ''))}</span></summary>
      ${g.hint ? `<p class="lt-form-note">${esc(g.hint)}</p>` : ''}
      ${g.fields.map(([key, label, kind]) => inputHtml(key, label, kind, data[key])).join('')}
    </details>`).join('');

  const bottomHtml = `
    <section class="finish-card">
      <strong>${isApp ? 'Download your application letter' : 'Download your appointment letter'}</strong>
      <p>${isApp
        ? 'Clean A4 PDF, plain black & white, no watermark.'
        : 'Clean A4 PDF with your company letterhead, no watermark.'}</p>
      <p class="finish-price">${isApp
        ? `Fixed price ${letterTaka(APPLICATION_LETTER_PRICE)} — no service charge, no admin approval.`
        : `${letterTaka(info.price)} + ${letterTaka(LETTER_SERVICE_CHARGE)} service = ${letterTaka(info.total)}. Admin approval needed.`}</p>
      <div class="finish-actions">
        <button type="button" class="btn btn-primary btn-sm" id="letterBottomDownload">⬇ Download PDF</button>
        <button type="button" class="btn btn-secondary btn-sm" id="letterBottomPrint">🖨 Print</button>
      </div>
      <p class="lt-builder-download-hint">${isApp
        ? 'Pay by bKash, submit the TrxID, and the PDF opens right away. Sign in is needed for payment.'
        : 'Pay by bKash and submit the TrxID. The admin checks the payment, accepts it, and the PDF opens by itself.'}</p>
    </section>`;

  const noteHtml = '<p class="a4-fit-note"><span class="a4n-ico" aria-hidden="true">📄</span><span class="a4n-text"><strong>One-page A4:</strong> if your text is long, the paper shrinks a little so everything fits on one A4 page. That is why the preview text can look smaller. <button type="button" class="a4n-help" aria-label="Tips to keep your text on one page" aria-describedby="a4nTip">?</button><span class="a4n-tip" id="a4nTip" role="tooltip"><strong>Tips to keep it on one page:</strong><br>• Keep your summary short — 2 to 3 lines.<br>• Use fewer bullet lines — 2 or 3 per job.<br>• Remove jobs, skills or terms you do not need.<br>• Shorter lines and fewer details keep the text bigger.</span></span></p>';
  formHost.innerHTML = noteHtml + colorHtml + formHtml + bottomHtml;

  // One group open at a time, so the form is easy to use on a phone.
  const formSteps = Array.from(formHost.querySelectorAll('details.form-step'));
  formSteps.forEach((step) => {
    step.addEventListener('toggle', () => {
      if (!step.open) return;
      formSteps.forEach((other) => { if (other !== step) other.open = false; });
    });
  });

  /* ---------------- Preview ---------------- */
  let previewQueued = false;

  // Put the chosen colour on the paper itself (also used by Print).
  function applyColor() {
    const doc = stage.querySelector('.lt-doc');
    if (doc) {
      if (color) doc.style.setProperty('--lt-accent', color);
      else doc.style.removeProperty('--lt-accent');
      doc.classList.toggle('lt-accented', !!color);
    }
    formHost.querySelectorAll('.ls-swatch').forEach((b) => {
      const on = (b.dataset.color || '') === color;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderPreview() {
    stage.innerHTML = '<div class="a4-page">' + renderLetterHtml(template, data) + '</div>';
    applyColor();
    fitPreview();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitPreview).catch(() => {});
    }
  }
  function queuePreview() {
    if (previewQueued) return;
    previewQueued = true;
    requestAnimationFrame(() => {
      previewQueued = false;
      renderPreview();
    });
  }
  function fitPreview() {
    const page = stage.querySelector('.a4-page');
    const doc = page && page.querySelector('.lt-doc');
    if (!page || !doc) return;
    const holder = stage.parentElement;
    const maxW = Math.max(140, Math.min(holder.clientWidth || 800, 820));
    // The letter must always stay on ONE A4 page: shrink long content a little.
    doc.style.width = '';
    doc.style.transform = 'none';
    const pageW = doc.offsetWidth || 794;
    const pageH = Math.round(pageW * 296.5 / 210);
    page.style.height = pageH + 'px';
    fitToA4(doc, { width: pageW, height: pageH });
    const s = Math.min(1, maxW / pageW);
    page.style.transform = `scale(${s})`;
    stage.style.position = 'relative';
    stage.style.width = Math.round(pageW * s) + 'px';
    stage.style.height = Math.round(pageH * s) + 'px';
    stage.style.margin = '0 auto';
  }

  /* ---------------- Draft autosave ---------------- */
  let saveTimer = null;
  let statusTimer = null;
  function saveDraft() {
    const all = readDrafts();
    all[template.id] = { ...data, __color: color };
    writeDrafts(all);
    if (saveStatus) {
      saveStatus.textContent = 'Draft saved ✓';
      saveStatus.className = 'save-status show saved';
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => { saveStatus.className = 'save-status'; }, 1500);
    }
  }
  function scheduleDraftSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveDraft, 450);
  }

  formHost.addEventListener('click', (e) => {
    const btn = e.target.closest('.ls-swatch');
    if (!btn) return;
    color = btn.dataset.color || '';
    applyColor();
    saveDraft();
  });

  formHost.addEventListener('input', (e) => {
    const el = e.target.closest('[data-lf]');
    if (!el) return;
    data[el.dataset.lf] = el.value;
    queuePreview();
    scheduleDraftSave();
  });

  /* ---------------- Download ---------------- */
  async function startDownload() {
    if (template.kind === 'appointment') {
      if (!String(data.companyName || '').trim() || !String(data.employeeName || '').trim()) {
        toast('Add the company name and employee name first.', 'error');
        const el = document.getElementById(!String(data.companyName || '').trim() ? 'lf_companyName' : 'lf_employeeName');
        const det = el && el.closest('details');
        if (det) det.open = true;
        if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus(); }
        return;
      }
    } else if (!String(data.applicantName || '').trim() || !String(data.subject || '').trim()) {
      toast('Add your name and the subject first.', 'error');
      const el = document.getElementById(!String(data.applicantName || '').trim() ? 'lf_applicantName' : 'lf_subject');
      const det = el && el.closest('details');
      if (det) det.open = true;
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus(); }
      return;
    }

    saveDraft();
    const q = letterPriceInfo(template);
    const letterName = isApp
      ? `Application Letter - ${String(data.applicantName || template.roleEn).trim()}`
      : `Appointment Letter - ${String(data.employeeName || template.roleEn).trim()}`;

    await gatedDownload({
      resumeName: letterName,
      templateName: template.name,
      templateId: template.id,
      quote: { price: q.price, service: q.service, total: q.total },
      priceLabel: isApp ? 'Application letter (fixed price)' : 'Appointment letter template price',
      skipChoose: true,
      autoApprove: isApp,
      category: isApp ? 'application' : 'appointment',
      requestFn: requestLetterDownload,
      onApproved: async (token) => {
        const ok = await exportLetterPdf(template, data, { token, accent: color });
        if (!ok) toast('The token was not accepted. The PDF did not open. Please try again.', 'error');
      }
    });
  }

  downloadBtn.addEventListener('click', startDownload);
  const bottomBtn = document.getElementById('letterBottomDownload');
  if (bottomBtn) bottomBtn.addEventListener('click', startDownload);
  // Print uses the same paid flow as Download: the print dialog opens (Save as PDF)
  // only after payment / approval, and the paper is always one A4 page.
  const printBtn = document.getElementById('letterPrintBtn');
  if (printBtn) printBtn.addEventListener('click', startDownload);
  const bottomPrintBtn = document.getElementById('letterBottomPrint');
  if (bottomPrintBtn) bottomPrintBtn.addEventListener('click', startDownload);

  /* ---------------- Theme toggle ---------------- */
  const root = document.documentElement;
  const themeBtn = document.getElementById('letterThemeToggle');
  function applyThemeIcons() {
    const dark = root.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('.ic-sun').forEach(s => { s.style.display = dark ? 'none' : ''; });
    document.querySelectorAll('.ic-moon').forEach(s => { s.style.display = dark ? '' : 'none'; });
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const cur = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', cur);
      try { localStorage.setItem('cvnova-theme', cur); } catch (e) {}
      applyThemeIcons();
    });
  }
  applyThemeIcons();

  /* ---------------- Resize ---------------- */
  let resizeTimer = null;
  const queueFit = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(fitPreview, 120);
  };
  window.addEventListener('resize', queueFit);
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(queueFit);
    const frame = stage.parentElement;
    if (frame) ro.observe(frame);
  }

  renderPreview();
  // Language hint for Bangla templates (sample text is already Bangla).
  if (lang === 'bn') badgeEl.title = 'বাংলা টেমপ্লেট — বাংলা নমুনা লেখা';
}

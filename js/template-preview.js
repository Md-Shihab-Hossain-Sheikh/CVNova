// js/template-preview.js
// Renders real CV previews (same renderer as the builder) inside template cards
// and opens a larger preview modal with related suggestions.

import { TEMPLATES, designForTemplate, relatedTemplates } from './templates-data.js';
import { FONT_STACKS } from './design-presets.js';
import { renderArchetype } from './renderers.js';
import { sampleStateFor } from './sample-data.js';
import { priceForTemplate, taka, SERVICE_CHARGE } from './pricing.js';

/* ============================================================
   COLOR HELPERS (same math as the builder)
   ============================================================ */
function hexToRgb(hex) {
  hex = String(hex || '').replace('#', '').trim();
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(hex)) return { r: 255, g: 255, b: 255 };
  const n = parseInt(hex, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function rgbToHex(r, g, b) {
  const h = x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0');
  return '#' + h(r) + h(g) + h(b);
}
function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A.r + (B.r - A.r) * t, A.g + (B.g - A.g) * t, A.b + (B.b - A.b) * t);
}
const lighten = (hex, amt) => mix(hex, '#ffffff', amt);
const darken = (hex, amt) => mix(hex, '#000000', amt);
function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/* ============================================================
   DESIGN → CSS VARIABLES
   ============================================================ */
export function designCssVars(d) {
  const isDark = luminance(d.bg) < 0.45;
  const chipBg = mix(d.bg, d.accent, 0.14);
  const chipText = isDark ? lighten(d.accent, 0.30) : darken(d.accent, 0.25);
  const border = mix(d.bg, d.text, 0.15);
  const accent2 = lighten(d.accent, 0.22);
  const sideBg = mix(d.bg, d.accent, 0.05);
  const radiusMap = { circle: '50%', rounded: '10px', square: '0' };
  const sizeMap = { sm: '64px', md: '88px', lg: '112px', xl: '140px' };
  const photo = d.photo || {};
  return {
    '--rp-bg': d.bg, '--rp-text': d.text, '--rp-heading': d.heading,
    '--rp-muted': d.muted, '--rp-accent': d.accent, '--rp-accent-2': accent2,
    '--rp-border': border, '--rp-chip-bg': chipBg, '--rp-chip-text': chipText,
    '--rp-side-bg': sideBg,
    '--rp-font': FONT_STACKS[d.font] || FONT_STACKS.inter,
    '--rp-fs': d.fs + 'px', '--rp-lh': String(d.lh), '--rp-ls': d.ls + 'em',
    '--rp-h-scale': String(d.headingScale), '--rp-h-case': d.headingCase,
    '--rp-pad-x': d.padX + 'px', '--rp-pad-y': d.padY + 'px',
    '--rp-gap': d.gap + 'px', '--rp-item-gap': d.itemGap + 'px',
    '--rp-radius': d.radius + 'px',
    '--photo-radius': radiusMap[photo.shape] || '50%',
    '--photo-size': sizeMap[photo.size] || '88px',
    '--photo-border': photo.border ? `3px solid ${d.accent}` : 'none',
    '--photo-shadow': photo.shadow ? '0 8px 24px rgba(0,0,0,.20)' : 'none',
    '--photo-filter': photo.grayscale ? 'grayscale(1)' : 'none'
  };
}

function applyDesignVars(host, d) {
  const vars = designCssVars(d);
  Object.keys(vars).forEach(k => host.style.setProperty(k, vars[k]));
}

/* ============================================================
   RENDER PREVIEW INTO A HOST ELEMENT
   ============================================================ */
const PREVIEW_WIDTH = 820;

export function renderCvPreview(host, template, { modal = false, state = null } = {}) {
  if (!host || !template) return null;
  const design = designForTemplate(template);
  const data = state || sampleStateFor(template);
  const inner = document.createElement('div');
  inner.className = modal ? 'tpl-modal-inner' : 'tpl-thumb-inner';
  inner.innerHTML = renderArchetype(template.archetype, data, design, template);
  applyDesignVars(inner, design);
  host.innerHTML = '';
  host.appendChild(inner);
  return design;
}

/* ============================================================
   RESUME DESIGN RESOLUTION (saved resumes)
   ============================================================ */
export function resolveResumeDesign(resume) {
  const template = TEMPLATES.find(t => t.id === resume.templateId) || TEMPLATES[0];
  const base = designForTemplate(template);
  const own = resume.design || {};
  const design = {
    ...base,
    ...own,
    photo: { ...base.photo, ...(own.photo || {}) },
    archetype: own.archetype || resume.archetype || template.archetype
  };
  return { template, design, state: resume.data };
}

export function renderResumeThumb(host, resume) {
  if (!host || !resume || !resume.data) return null;
  const { template, design, state } = resolveResumeDesign(resume);
  const inner = document.createElement('div');
  inner.className = 'tpl-thumb-inner';
  inner.innerHTML = renderArchetype(design.archetype, state, design, template);
  applyDesignVars(inner, design);
  host.innerHTML = '';
  host.appendChild(inner);
  host.dataset.rendered = '1';
  fitThumb(host);
  return design;
}

/* ============================================================
   THUMBNAIL FITTING
   ============================================================ */
export function fitThumb(thumb) {
  const inner = thumb.querySelector('.tpl-thumb-inner');
  if (!inner || !thumb.clientWidth) return;
  inner.style.transform = `scale(${thumb.clientWidth / PREVIEW_WIDTH})`;
}

export function fitAllThumbs(root = document) {
  root.querySelectorAll('.tpl-thumb').forEach(fitThumb);
}

/** Render previews for every [data-tpl-id] thumbnail inside root (once). */
export function hydrateTemplateThumbs(root = document) {
  root.querySelectorAll('.tpl-thumb[data-tpl-id]').forEach(thumb => {
    if (thumb.dataset.rendered === '1') return;
    const t = TEMPLATES.find(x => x.id === thumb.dataset.tplId);
    if (!t) return;
    const badge = thumb.querySelector('.tpl-live-badge');
    const hint = thumb.querySelector('.tpl-zoom-hint');
    renderCvPreview(thumb, t, { modal: false });
    if (badge) thumb.appendChild(badge);
    if (hint) thumb.appendChild(hint);
    thumb.dataset.rendered = '1';
  });
  fitAllThumbs(root);
}

let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    fitAllThumbs();
    fitModalStage();
  }, 120);
});

/* ============================================================
   PREVIEW MODAL
   ============================================================ */
let modalEl = null;
let currentTemplate = null;

function ensureModal() {
  if (modalEl) return modalEl;
  modalEl = document.createElement('div');
  modalEl.className = 'modal-overlay tpl-modal-overlay';
  modalEl.id = 'tplPreviewModal';
  modalEl.innerHTML = `
    <div class="modal-panel tpl-modal-panel" role="dialog" aria-modal="true" aria-labelledby="tplModalName">
      <button class="modal-close" data-close aria-label="Close preview">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <div class="tpl-modal-grid">
        <div class="tpl-modal-preview">
          <div class="tpl-modal-stage" id="tplModalStage"></div>
        </div>
        <div class="tpl-modal-info">
          <span class="eyebrow" id="tplModalCat"></span>
          <h2 id="tplModalName"></h2>
          <p id="tplModalDesc"></p>
          <div class="tpl-modal-price" id="tplModalPrice"></div>
          <div class="tpl-modal-tags" id="tplModalTags"></div>
          <ul class="tpl-modal-perks">
            <li>Real live preview — exactly how it renders</li>
            <li>Sample CV loads into the editor — edit every line</li>
            <li>Change colors, fonts and style in one click</li>
            <li>A4-ready and ATS-friendly layout</li>
          </ul>
          <div class="tpl-modal-actions">
            <a class="btn btn-primary" id="tplModalUse" href="#">Use this template</a>
            <a class="btn btn-secondary" id="tplModalCatLink" href="templates">More like this</a>
          </div>
          <div class="tpl-modal-related">
            <div class="tpl-related-title">Related templates <span>Tap to preview</span></div>
            <div class="tpl-related-grid" id="tplModalRelated"></div>
          </div>
        </div>
      </div>
    </div>`;
  document.body.appendChild(modalEl);

  modalEl.addEventListener('click', (e) => {
    const rel = e.target.closest('[data-rel-tpl]');
    if (rel) { openTemplatePreview(rel.dataset.relTpl); return; }
    if (e.target === modalEl || e.target.closest('[data-close]')) closeTemplatePreview();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalEl.classList.contains('open')) closeTemplatePreview();
  });
  return modalEl;
}

export function fitModalStage() {
  if (!modalEl || !modalEl.classList.contains('open')) return;
  const stage = modalEl.querySelector('#tplModalStage');
  const inner = stage && stage.querySelector('.tpl-modal-inner');
  if (!stage || !inner) return;
  const width = stage.clientWidth || 640;
  const scale = width / PREVIEW_WIDTH;
  inner.style.transform = `scale(${scale})`;
  stage.style.height = Math.ceil(inner.scrollHeight * scale) + 'px';
}

export function openTemplatePreview(template) {
  const t = typeof template === 'string' ? TEMPLATES.find(x => x.id === template) : template;
  if (!t) return;
  currentTemplate = t;
  const modal = ensureModal();
  const stage = modal.querySelector('#tplModalStage');
  modal.querySelector('#tplModalCat').textContent = t.categoryLabel + (t.lang === 'bn' ? ' · বাংলা' : '');
  modal.querySelector('#tplModalName').textContent = t.name;
  modal.querySelector('#tplModalDesc').textContent = t.description;
  const pEl = modal.querySelector('#tplModalPrice');
  if (pEl) pEl.innerHTML = `<strong>${taka(priceForTemplate(t))}</strong> + ${taka(SERVICE_CHARGE)} service charge = <strong>${taka(priceForTemplate(t) + SERVICE_CHARGE)}</strong> · pay by bKash`;
  modal.querySelector('#tplModalTags').innerHTML = (t.tags || [])
    .map(tag => `<span>${tag}</span>`).join('');
  modal.querySelector('#tplModalUse').href = `builder?t=${encodeURIComponent(t.id)}`;
  modal.querySelector('#tplModalCatLink').href = `templates?cat=${encodeURIComponent(t.category)}`;
  renderCvPreview(stage, t, { modal: true });

  // Related suggestions — pick a template, see more like it
  const related = relatedTemplates(t, 6);
  modal.querySelector('#tplModalRelated').innerHTML = related.map(r => {
    const d = designForTemplate(r);
    return `<button type="button" class="tpl-rel-card" data-rel-tpl="${r.id}">
      <span class="tpl-rel-swatch" style="background:${d.accent}" aria-hidden="true"></span>
      <span class="tpl-rel-meta"><span class="tpl-rel-name">${r.name}</span><span class="tpl-rel-cat">${r.categoryLabel}</span></span>
    </button>`;
  }).join('');

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  modal.querySelector('.tpl-modal-preview').scrollTop = 0;
  fitModalStage();
  requestAnimationFrame(fitModalStage);
}

export function closeTemplatePreview() {
  if (!modalEl) return;
  modalEl.classList.remove('open');
  document.body.style.overflow = '';
  currentTemplate = null;
}

/** Click any [data-preview-tpl] element inside root to open its preview. */
export function bindPreviewTriggers(root = document) {
  root.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-preview-tpl]');
    if (!trigger) return;
    const link = e.target.closest('a[href]');
    // Let real links (Use template, Browse all) work normally.
    if (link && link !== trigger) return;
    e.preventDefault();
    openTemplatePreview(trigger.dataset.previewTpl);
  });
}

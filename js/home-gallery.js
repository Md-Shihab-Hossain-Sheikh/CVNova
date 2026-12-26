// js/home-gallery.js
// CVNova — the home page CV gallery.
// It shows the best designs of one topic at a time (Modern, Professional,
// Minimal, …), so all example CVs sit in one section and stay sorted by topic.
import { TEMPLATES, CATEGORIES } from './templates-data.js';
import { hydrateTemplateThumbs, openTemplatePreview, bindPreviewTriggers } from './template-preview.js';

const tabsEl = document.getElementById('homeTplTabs');
const grid = document.getElementById('homeTemplateGrid');
const noteEl = document.getElementById('homeTplNote');
const moreEl = document.getElementById('homeTplMore');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function isBase(t) {
  return !/^(bd|en|bk)-/.test(t.id);
}

/** Four designs for one topic: popular first, and four different layouts when possible. */
function picksFor(category) {
  const list = TEMPLATES
    .filter(t => t.category === category && isBase(t))
    .sort((a, b) => b.popularity - a.popularity);
  const out = [];
  const layouts = new Set();
  for (const t of list) {
    if (layouts.has(t.archetype)) continue;
    layouts.add(t.archetype);
    out.push(t);
    if (out.length === 4) break;
  }
  for (const t of list) {
    if (out.length === 4) break;
    if (!out.includes(t)) out.push(t);
  }
  return out;
}

function card(t) {
  return '<article class="template-card" data-preview-tpl="' + esc(t.id) + '" tabindex="0" role="button" aria-label="Preview ' + esc(t.name) + ' template">' +
      '<div class="tpl-thumb" data-tpl-id="' + esc(t.id) + '">' +
        '<span class="tpl-live-badge">Live preview</span>' +
        '<span class="tpl-zoom-hint">Click to see full CV</span>' +
      '</div>' +
      '<div class="template-info">' +
        '<div><div class="name">' + esc(t.name) + '</div><div class="cat">' + esc(t.categoryLabel) + '</div></div>' +
        '<span class="tpl-pop">★ ' + esc(t.popularity) + '</span>' +
      '</div>' +
      '<div class="template-cta">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-preview-tpl="' + esc(t.id) + '">Preview</button>' +
        '<a href="builder?t=' + esc(t.id) + '" class="btn btn-primary btn-sm">Use template</a>' +
      '</div>' +
    '</article>';
}

let activeCat = 'modern';

function render(category) {
  const cat = CATEGORIES.find(c => c.id === category) || CATEGORIES[0];
  activeCat = cat.id;
  tabsEl.querySelectorAll('[data-home-cat]').forEach(btn => {
    const on = btn.dataset.homeCat === cat.id;
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
    btn.tabIndex = on ? 0 : -1;
    if (on) btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  grid.innerHTML = picksFor(cat.id).map(card).join('');
  if (noteEl) noteEl.innerHTML = '<b>' + esc(cat.label) + '</b> — ' + esc(cat.desc);
  if (moreEl) {
    moreEl.href = 'templates?cat=' + encodeURIComponent(cat.id);
    moreEl.textContent = 'See all ' + cat.label + ' templates →';
  }
  try { hydrateTemplateThumbs(grid); } catch (e) {}
}

function init() {
  tabsEl.innerHTML = CATEGORIES.map((c, i) =>
    '<button type="button" class="home-tpl-tab" role="tab" data-home-cat="' + c.id + '"' +
    ' aria-selected="false" tabindex="-1" id="homeTab-' + c.id + '">' +
      '<span aria-hidden="true">' + c.icon + '</span> ' + esc(c.label) +
    '</button>'
  ).join('');

  tabsEl.addEventListener('click', e => {
    const btn = e.target.closest('[data-home-cat]');
    if (btn) render(btn.dataset.homeCat);
  });
  tabsEl.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = CATEGORIES.findIndex(c => c.id === activeCat);
    const next = CATEGORIES[(i + (e.key === 'ArrowRight' ? 1 : CATEGORIES.length - 1)) % CATEGORIES.length];
    e.preventDefault();
    render(next.id);
    const btn = tabsEl.querySelector('[data-home-cat="' + next.id + '"]');
    if (btn) btn.focus();
  });

  bindPreviewTriggers(grid);
  grid.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const c = e.target.closest('.template-card');
    if (!c || e.target !== c) return;
    e.preventDefault();
    openTemplatePreview(c.dataset.previewTpl);
  });

  render(activeCat);
}

if (tabsEl && grid) init();

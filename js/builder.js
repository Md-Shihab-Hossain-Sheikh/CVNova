// js/builder.js
import { TEMPLATES } from './templates-data.js';
import { DESIGN_PRESETS, FONT_OPTIONS, FONT_STACKS, defaultDesignFor } from './design-presets.js';
import {
  listResumes, getResume, saveResume, deleteResume, duplicateResume,
  loadDraftData, saveDraftData, loadDesign as loadDesignFromDraft, saveDesign as saveDesignToDraft,
  applyDesignToAll, exportResume, exportAll, importJSON, downloadJSON, newId
} from './storage.js';
import { anyLocalBanglaAvailable } from './font-check.js';
import { renderArchetype } from './renderers.js';

/* ============================================================
   0. PARAMS + BOOT
   ============================================================ */
const params = new URLSearchParams(location.search);
const resumeParam = params.get('r');
const initialResume = resumeParam ? getResume(resumeParam) : null;

const templateId = initialResume?.templateId || params.get('t') || TEMPLATES[0].id;
const template   = TEMPLATES.find(t => t.id === templateId) || TEMPLATES[0];

let currentResumeId = initialResume?.id || null;
let pendingName     = initialResume?.name || '';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ============================================================
   1. SECTION DEFINITIONS
   ============================================================ */
const SECTION_TYPES = {
  summary:        { icon:'📝', label:'Summary' },
  experience:     { icon:'💼', label:'Experience',     fields:['role','company','location','dates','bullets'] },
  education:      { icon:'🎓', label:'Education',      fields:['degree','school','location','dates','details'] },
  skills:         { icon:'⚡', label:'Skills' },
  projects:       { icon:'🚀', label:'Projects',       fields:['name','role','dates','link','description'] },
  certifications: { icon:'🏅', label:'Certifications', fields:['name','issuer','dates','id'] },
  languages:      { icon:'🌐', label:'Languages',      fields:['name','level'] },
  awards:         { icon:'🏆', label:'Awards',         fields:['name','issuer','dates','description'] },
  custom:         { icon:'✏️', label:'Custom',         fields:['title','subtitle','dates','description'] },
  references:     { icon:'👥', label:'References',     fields:['name','designation','organization','email','phone','relationship'] },
  personal:       { icon:'🪪', label:'Personal Details', fields:['label','value'] },
  declaration:    { icon:'✍️', label:'Declaration' },
  training:       { icon:'📚', label:'Training',       fields:['name','institution','dates','description'] },
  volunteering:   { icon:'🤝', label:'Volunteering',   fields:['role','organization','location','dates','description'] },
  publications:   { icon:'📄', label:'Publications',   fields:['title','authors','journal','dates','link'] },
  memberships:    { icon:'🎖️', label:'Memberships',    fields:['name','role','organization','dates'] },
  interests:      { icon:'🎯', label:'Interests' }
};
const FIELD_LABEL = {
  role:'Role / Job Title', company:'Company', location:'Location', dates:'Dates / Year',
  bullets:'Achievements (one per line)', degree:'Exam / Degree', school:'Institute / Board',
  details:'Result / CGPA / Details', name:'Name', link:'Link', description:'Description',
  issuer:'Issuer', id:'Credential ID', level:'Level (e.g. Native, Fluent)',
  title:'Title', subtitle:'Subtitle', designation:'Designation', organization:'Organization',
  relationship:'Relationship', authors:'Authors', journal:'Journal / Conference',
  institution:'Institution / Platform', label:"Field name (e.g. Father's Name)", value:'Value'
};
const FIELD_PLACEHOLDER = {
  role:'e.g. Senior Developer', company:'e.g. Acme Inc.', location:'e.g. Dhaka, BD',
  dates:'2022 – Present', bullets:'• Built X\n• Led Y',
  degree:'e.g. BSc in CSE', school:'e.g. BUET', details:'CGPA 3.80/4.00',
  name:'e.g. Portfolio Site', link:'https://…', description:'Short description',
  issuer:'e.g. Google', id:'e.g. ABC-123', level:'e.g. Native',
  title:'Title', subtitle:'Subtitle', designation:'e.g. Professor & Head', organization:'e.g. ABC University',
  relationship:'e.g. Thesis Supervisor', authors:'e.g. A. Rahman, S. Hossain',
  journal:'e.g. IEEE Access, 2023', institution:'e.g. Coursera / BUET',
  label:"e.g. Date of Birth", value:'e.g. 01 Jan 2000'
};

/* ============================================================
   2. STATE + MIGRATION
   ============================================================ */
function defaultState() {
  return {
    personal: {
      fullName:'Your Name', title:'Your Job Title',
      email:'you@email.com', phone:'+880 1XXX',
      location:'City, Country', linkedin:'linkedin.com/in/you',
      github:'github.com/you', website:'', photo:null
    },
    sections: [
      { id:'summary', type:'summary', title:'Career Objective', visible:true, column:'main',
        content:'A short professional summary about who you are and what you do.' },
      { id:'experience', type:'experience', title:'Work Experience', visible:true, column:'main',
        items:[{ role:'Role', company:'Company', location:'', dates:'2022 – Present', bullets:'Achieved X by doing Y.' }] },
      { id:'education', type:'education', title:'Academic Qualification', visible:true, column:'main',
        items:[{ degree:'BSc in CSE', school:'University', location:'', dates:'2018 – 2022', details:'CGPA 3.80/4.00' }] },
      { id:'skills', type:'skills', title:'Skills', visible:true, column:'sidebar',
        content:'Figma, JavaScript, React' }
    ]
  };
}
function migrate(old) {
  if (!old || typeof old !== 'object') return defaultState();
  if (old.personal && Array.isArray(old.sections)) {
    const d = defaultState();
    return { ...d, ...old, personal: { ...d.personal, ...old.personal } };
  }
  const personal = {
    fullName: old.fullName ?? 'Your Name',
    title: old.title ?? 'Your Job Title',
    email: old.email ?? 'you@email.com',
    phone: old.phone ?? '+880 1XXX',
    location: old.location ?? 'City, Country',
    linkedin: old.linkedin ?? 'linkedin.com/in/you',
    github: old.github ?? '',
    website: old.website ?? '',
    photo: old.photo ?? null
  };
  const sections = [];
  sections.push({ id:'summary', type:'summary', title:'Career Objective', visible:true, column:'main',
    content: old.summary || 'A short professional summary about who you are and what you do.' });
  if (Array.isArray(old.experience) && old.experience.length)
    sections.push({ id:'experience', type:'experience', title:'Work Experience', visible:true, column:'main',
      items: old.experience.map(e => ({ location:'', ...e })) });
  if (Array.isArray(old.education) && old.education.length)
    sections.push({ id:'education', type:'education', title:'Academic Qualification', visible:true, column:'main',
      items: old.education.map(e => ({ location:'', details:'', ...e })) });
  if (old.skills != null)
    sections.push({ id:'skills', type:'skills', title:'Skills', visible:true, column:'sidebar',
      content: old.skills });
  return { personal, sections };
}

/* ============================================================
   3. LOAD STATE & DESIGN
   ============================================================ */
let state, design;

if (initialResume) {
  state  = migrate(initialResume.data);
  design = { ...defaultDesignFor(template.category), ...initialResume.design };
  design.photo = { ...defaultDesignFor(template.category).photo, ...(initialResume.design?.photo || {}) };
} else {
  state  = migrate(loadDraftData());
  design = loadDesignFromDraft(template.id) || defaultDesignFor(template.category);
  design.photo = { ...defaultDesignFor(template.category).photo, ...(design.photo || {}) };
}
if (!design.archetype) design.archetype = initialResume?.archetype || template.archetype || 'sidebar-left';

/* ============================================================
   4. SAVE (debounced) + STATUS
   ============================================================ */
let dirty = false;
let saveTimer = null;
let statusTimer = null;

function markSaving() {
  const el = document.getElementById('saveStatus');
  if (!el) return;
  el.textContent = 'Saving…';
  el.className = 'save-status show saving';
}
function markSaved() {
  const el = document.getElementById('saveStatus');
  if (!el) return;
  el.textContent = 'Saved ✓';
  el.className = 'save-status show saved';
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => el.classList.remove('show'), 1400);
}
function flushSave() {
  if (!dirty) return;
  saveDraftData(state);
  saveDesignToDraft(template.id, design);
  if (currentResumeId) {
    const rec = getResume(currentResumeId);
    if (rec) {
      rec.data  = state;
      rec.design = design;
      rec.archetype = design.archetype;
      rec.name  = pendingName || rec.name || 'Untitled Resume';
      saveResume(rec);
    }
  }
  dirty = false;
  markSaved();
}
function scheduleSave() {
  dirty = true;
  markSaving();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flushSave, 450);
}

/* ============================================================
   5. TOAST
   ============================================================ */
function toast(msg, type = 'info') {
  const stack = document.getElementById('toastStack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  stack.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, 2600);
}

/* ============================================================
   6. DESIGN HISTORY (undo / redo)
   ============================================================ */
const designHistory = { stack: [], pointer: -1, lastPush: 0 };

function pushHistory() {
  const snap = JSON.stringify(design);
  const now = Date.now();
  if (now - designHistory.lastPush < 400 && designHistory.pointer >= 0) {
    designHistory.stack[designHistory.pointer] = snap;
  } else {
    designHistory.stack.splice(designHistory.pointer + 1);
    designHistory.stack.push(snap);
    if (designHistory.stack.length > 50) designHistory.stack.shift();
    designHistory.pointer = designHistory.stack.length - 1;
  }
  designHistory.lastPush = now;
  updateHistoryButtons();
}
function undoDesign() {
  if (designHistory.pointer <= 0) return;
  designHistory.pointer--;
  design = JSON.parse(designHistory.stack[designHistory.pointer]);
  syncDesignUI();
  renderPreview();
  scheduleSave();
  updateHistoryButtons();
}
function redoDesign() {
  if (designHistory.pointer >= designHistory.stack.length - 1) return;
  designHistory.pointer++;
  design = JSON.parse(designHistory.stack[designHistory.pointer]);
  syncDesignUI();
  renderPreview();
  scheduleSave();
  updateHistoryButtons();
}
function updateHistoryButtons() {
  const u = document.getElementById('designUndo');
  const r = document.getElementById('designRedo');
  if (u) u.disabled = designHistory.pointer <= 0;
  if (r) r.disabled = designHistory.pointer >= designHistory.stack.length - 1;
}

/* ============================================================
   7. PERSONAL INFO FORM
   ============================================================ */
['fullName','title','email','phone','location','linkedin','github','website'].forEach(k => {
  const el = document.getElementById('p_' + k);
  if (!el) return;
  el.value = state.personal[k] || '';
  el.addEventListener('input', () => {
    state.personal[k] = el.value;
    renderPreview(); scheduleSave();
  });
});

/* ============================================================
   8. PHOTO UPLOAD
   ============================================================ */
const photoInput = document.getElementById('photoInput');
const photoRemove = document.getElementById('photoRemove');
const photoPreviewEl = document.getElementById('photoPreview');

function compressImage(file, maxDim, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      const scale = Math.min(1, maxDim / Math.max(width, height));
      const w = Math.round(width * scale), h = Math.round(height * scale);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      resolve(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('Image failed to load'));
    img.src = url;
  });
}
function renderPhotoPreview() {
  if (!photoPreviewEl) return;
  const has = !!state.personal.photo;
  photoPreviewEl.className = 'photo-preview shape-' + design.photo.shape + (has ? ' has-photo' : '');
  photoPreviewEl.innerHTML = has
    ? `<img src="${state.personal.photo}" alt="">`
    : `<span class="photo-empty">👤</span>`;
}
if (photoInput) {
  photoInput.addEventListener('change', async () => {
    const file = photoInput.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { alert('Please choose an image file.'); return; }
    if (file.size > 8 * 1024 * 1024) { alert('Image too large (max 8 MB).'); return; }
    try {
      const dataUrl = await compressImage(file, 720, 0.86);
      state.personal.photo = dataUrl;
      renderPreview(); scheduleSave();
    } catch { alert('Could not process image.'); }
    photoInput.value = '';
  });
}
if (photoRemove) {
  photoRemove.addEventListener('click', () => {
    state.personal.photo = null;
    renderPreview(); scheduleSave();
  });
}

/* ============================================================
   9. SECTIONS FORM
   ============================================================ */
const sectionsHost = document.getElementById('sectionsForm');
const addSectionSelect = document.getElementById('addSectionSelect');
const addSectionBtn = document.getElementById('addSectionBtn');

function renderSectionsForm() {
  if (!sectionsHost) return;
  sectionsHost.innerHTML = state.sections.map((s, i) => renderSectionCard(s, i)).join('');
  updateAddSectionOptions();
}
function renderSectionCard(sec, idx) {
  const meta = SECTION_TYPES[sec.type] || { icon:'📄', label:'Section' };
  const colSelect = `
    <select class="sec-col" data-field="column" title="Place in column">
      <option value="main" ${sec.column !== 'sidebar' ? 'selected' : ''}>Main</option>
      <option value="sidebar" ${sec.column === 'sidebar' ? 'selected' : ''}>Sidebar</option>
    </select>`;
  let body = '';
  if (sec.type === 'summary' || sec.type === 'declaration') {
    const ph = sec.type === 'declaration'
      ? 'I hereby declare that all the information provided above is true to the best of my knowledge and belief.'
      : 'Write your professional summary / career objective…';
    body = `<textarea data-content rows="4" placeholder="${ph}">${esc(sec.content || '')}</textarea>`;
  } else if (sec.type === 'skills' || sec.type === 'interests') {
    const ph = sec.type === 'interests' ? 'Photography, Chess, Hiking' : 'Figma, React, SQL';
    body = `<input data-content value="${esc(sec.content || '')}" placeholder="${ph}">`;
  } else if (meta.fields) {
    const items = sec.items || [];
    const addLabel = `Add ${meta.label.toLowerCase()}`;
    body = `<div class="sec-items">${items.map((it, i) => renderItemForm(sec.type, it, i)).join('')}</div>
      <button type="button" class="btn btn-secondary btn-sm" data-act="add-item">+ ${addLabel}</button>`;
  }
  return `<div class="sec-card" data-idx="${idx}" data-type="${sec.type}">
    <div class="sec-head">
      <span class="sec-icon">${meta.icon}</span>
      <input class="sec-title" data-field="title" value="${esc(sec.title)}" placeholder="Section title">
      ${colSelect}
      <button type="button" class="sec-btn ${sec.visible ? '' : 'off'}" data-act="toggle" title="Show / Hide">${sec.visible ? '👁' : '🚫'}</button>
      <button type="button" class="sec-btn" data-act="up" title="Move up">↑</button>
      <button type="button" class="sec-btn" data-act="down" title="Move down">↓</button>
      <button type="button" class="sec-btn danger" data-act="delete" title="Delete section">🗑</button>
    </div>
    <div class="sec-body">${body}</div>
  </div>`;
}
function renderItemForm(type, it, i) {
  const meta = SECTION_TYPES[type];
  const fields = meta.fields || [];
  const fieldsHTML = fields.map(f => {
    const label = FIELD_LABEL[f] || f;
    const ph = FIELD_PLACEHOLDER[f] || '';
    const val = it[f] || '';
    const long = (f === 'bullets' || f === 'description' || f === 'details');
    const ctrl = long
      ? `<textarea data-field="${f}" rows="${f==='bullets'?3:2}" placeholder="${esc(ph)}">${esc(val)}</textarea>`
      : `<input data-field="${f}" value="${esc(val)}" placeholder="${esc(ph)}">`;
    return `<label class="item-field">${label}${ctrl}</label>`;
  }).join('');
  return `<div class="sec-item" data-item="${i}">
    ${fieldsHTML}
    <button type="button" class="btn btn-ghost btn-sm" data-act="remove-item">Remove</button>
  </div>`;
}
function updateAddSectionOptions() {
  if (!addSectionSelect) return;
  const existing = new Set(state.sections.map(s => s.type));
  const types = [
    'projects','certifications','languages','awards',
    'training','volunteering','publications','memberships',
    'interests','personal','references','declaration','custom'
  ];
  addSectionSelect.innerHTML = `<option value="">Add a section…</option>` +
    types.map(t => {
      const meta = SECTION_TYPES[t];
      const disabled = (t !== 'custom' && existing.has(t)) ? 'disabled' : '';
      return `<option value="${t}" ${disabled}>${meta.icon} ${meta.label}</option>`;
    }).join('');
}

if (sectionsHost) {
  sectionsHost.addEventListener('input', (e) => {
    const card = e.target.closest('.sec-card'); if (!card) return;
    const sec = state.sections[+card.dataset.idx]; if (!sec) return;
    if (e.target.matches('[data-content]')) sec.content = e.target.value;
    else if (e.target.matches('[data-field="title"]')) sec.title = e.target.value;
    else {
      const itemEl = e.target.closest('.sec-item'); if (!itemEl) return;
      const i = +itemEl.dataset.item, f = e.target.dataset.field;
      if (sec.items?.[i] && f) sec.items[i][f] = e.target.value;
    }
    renderPreview(); scheduleSave();
  });
  sectionsHost.addEventListener('change', (e) => {
    const card = e.target.closest('.sec-card'); if (!card) return;
    const sec = state.sections[+card.dataset.idx]; if (!sec) return;
    if (e.target.matches('[data-field="column"]')) {
      sec.column = e.target.value;
      renderPreview(); scheduleSave();
    }
  });
  sectionsHost.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]'); if (!btn) return;
    const card = e.target.closest('.sec-card'); if (!card) return;
    const idx = +card.dataset.idx;
    const sec = state.sections[idx]; if (!sec) return;
    const act = btn.dataset.act;
    if (act === 'toggle') { sec.visible = !sec.visible; renderSectionsForm(); renderPreview(); scheduleSave(); return; }
    if (act === 'up' && idx > 0) {
      [state.sections[idx-1], state.sections[idx]] = [state.sections[idx], state.sections[idx-1]];
      renderSectionsForm(); renderPreview(); scheduleSave(); return;
    }
    if (act === 'down' && idx < state.sections.length - 1) {
      [state.sections[idx+1], state.sections[idx]] = [state.sections[idx], state.sections[idx+1]];
      renderSectionsForm(); renderPreview(); scheduleSave(); return;
    }
    if (act === 'delete') {
      if (!confirm(`Delete "${sec.title}" section?`)) return;
      state.sections.splice(idx, 1); renderSectionsForm(); renderPreview(); scheduleSave(); return;
    }
    if (act === 'add-item') {
      const meta = SECTION_TYPES[sec.type]; if (!meta?.fields) return;
      sec.items = sec.items || [];
      sec.items.push(Object.fromEntries(meta.fields.map(f => [f, ''])));
      renderSectionsForm(); renderPreview(); scheduleSave(); return;
    }
    if (act === 'remove-item') {
      const itemEl = btn.closest('.sec-item'); if (!itemEl) return;
      sec.items.splice(+itemEl.dataset.item, 1);
      renderSectionsForm(); renderPreview(); scheduleSave(); return;
    }
  });
}
if (addSectionBtn) {
  addSectionBtn.addEventListener('click', () => {
    const type = addSectionSelect.value; if (!type) return;
    const meta = SECTION_TYPES[type]; if (!meta) return;
    const id = 'sec_' + Date.now().toString(36) + Math.random().toString(36).slice(2,5);
    const column = (type === 'languages' || type === 'certifications' || type === 'interests' || type === 'personal') ? 'sidebar' : 'main';

    let section;
    if (type === 'declaration') {
      section = {
        id, type, title: 'Declaration', visible: true, column: 'main',
        content: 'I hereby declare that all the information provided above is true to the best of my knowledge and belief.'
      };
    } else if (type === 'personal') {
      section = {
        id, type, title: 'Personal Details', visible: true, column,
        items: [
          { label: "Father's Name", value: '' },
          { label: "Mother's Name", value: '' },
          { label: 'Date of Birth', value: '' },
          { label: 'Religion', value: '' },
          { label: 'Marital Status', value: 'Single' },
          { label: 'Nationality', value: 'Bangladeshi' },
          { label: 'NID / Passport', value: '' },
          { label: 'Blood Group', value: '' },
          { label: 'Present Address', value: '' },
          { label: 'Permanent Address', value: '' }
        ]
      };
    } else if (type === 'references') {
      const blankRef = { name:'', designation:'', organization:'', email:'', phone:'', relationship:'' };
      section = { id, type, title: 'References', visible: true, column: 'main', items: [{ ...blankRef }, { ...blankRef }] };
    } else if (type === 'interests') {
      section = { id, type, title: 'Interests', visible: true, column, content: '' };
    } else if (meta.fields) {
      section = { id, type, title: meta.label, visible: true, column, items: [Object.fromEntries(meta.fields.map(f => [f,'']))] };
    } else {
      section = { id, type, title: meta.label, visible: true, column, content: '' };
    }

    state.sections.push(section);
    renderSectionsForm(); renderPreview(); scheduleSave();
    addSectionSelect.value = '';
    const cards = sectionsHost.querySelectorAll('.sec-card');
    if (cards.length) cards[cards.length - 1].scrollIntoView({ behavior:'smooth', block:'center' });
  });
}

/* ============================================================
   10. COLOR UTILS
   ============================================================ */
function hexToRgb(hex) {
  hex = String(hex || '').replace('#','').trim();
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(hex)) return { r:255, g:255, b:255 };
  const n = parseInt(hex, 16);
  return { r:(n>>16)&255, g:(n>>8)&255, b:n&255 };
}
function rgbToHex(r,g,b){
  const h = x => Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0');
  return '#' + h(r) + h(g) + h(b);
}
function mix(a,b,t){
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A.r+(B.r-A.r)*t, A.g+(B.g-A.g)*t, A.b+(B.b-A.b)*t);
}
const lighten = (hex, amt) => mix(hex, '#ffffff', amt);
const darken  = (hex, amt) => mix(hex, '#000000', amt);
function luminance(hex){
  const { r,g,b } = hexToRgb(hex);
  const f = v => { v/=255; return v<=0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); };
  return 0.2126*f(r) + 0.7152*f(g) + 0.0722*f(b);
}

/* ============================================================
   11. PREVIEW RENDER (Archetype based)
   ============================================================ */
function renderPreview() {
  const host = document.getElementById('resumePreview');
  if (!host) return;
  host.innerHTML = renderArchetype(design.archetype || template.archetype, state, design, template);
  applyDesign();
}

/* ============================================================
   12. APPLY DESIGN
   ============================================================ */
function applyDesign() {
  const d = design;
  const host = document.getElementById('resumePreview');
  if (!host) return;
  const isDark = luminance(d.bg) < 0.45;
  const chipBg = mix(d.bg, d.accent, 0.14);
  const chipText = isDark ? lighten(d.accent, 0.30) : darken(d.accent, 0.25);
  const border = mix(d.bg, d.text, 0.15);
  const accent2 = lighten(d.accent, 0.22);
  const sideBg = mix(d.bg, d.accent, 0.05);
  const set = (k, v) => host.style.setProperty(k, v);
  set('--rp-bg', d.bg); set('--rp-text', d.text); set('--rp-heading', d.heading);
  set('--rp-muted', d.muted); set('--rp-accent', d.accent); set('--rp-accent-2', accent2);
  set('--rp-border', border); set('--rp-chip-bg', chipBg); set('--rp-chip-text', chipText);
  set('--rp-side-bg', sideBg);
  set('--rp-font', FONT_STACKS[d.font] || FONT_STACKS.inter);
  set('--rp-fs', d.fs + 'px'); set('--rp-lh', String(d.lh)); set('--rp-ls', d.ls + 'em');
  set('--rp-h-scale', String(d.headingScale)); set('--rp-h-case', d.headingCase);
  set('--rp-pad-x', d.padX + 'px'); set('--rp-pad-y', d.padY + 'px');
  set('--rp-gap', d.gap + 'px'); set('--rp-item-gap', d.itemGap + 'px');
  set('--rp-radius', d.radius + 'px');
  const radiusMap = { circle:'50%', rounded:'10px', square:'0' };
  const sizeMap   = { sm:'64px', md:'88px', lg:'112px', xl:'140px' };
  set('--photo-radius', radiusMap[d.photo.shape] || '50%');
  set('--photo-size', sizeMap[d.photo.size] || '88px');
  set('--photo-border', d.photo.border ? `3px solid ${d.accent}` : 'none');
  set('--photo-shadow', d.photo.shadow ? '0 8px 24px rgba(0,0,0,.20)' : 'none');
  set('--photo-filter', d.photo.grayscale ? 'grayscale(1)' : 'none');
  host.style.maxWidth = d.pageWidth + 'px';
  const wrap = document.querySelector('.builder-preview-wrap');
  if (wrap) wrap.style.background = d.canvas;
  renderPhotoPreview();
  updateFontWarning();
}

/* ============================================================
   13. DESIGN PANEL UI
   ============================================================ */
const COLOR_FIELDS = [
  { key:'bg',      label:'Paper background' },
  { key:'canvas',  label:'Canvas background' },
  { key:'heading', label:'Headings' },
  { key:'text',    label:'Body text' },
  { key:'muted',   label:'Muted text' },
  { key:'accent',  label:'Accent' }
];
const SLIDERS = [
  { id:'dFs',  key:'fs',           valId:'vFs',  fmt:v => v + 'px' },
  { id:'dLh',  key:'lh',           valId:'vLh',  fmt:v => Number(v).toFixed(2) },
  { id:'dLs',  key:'ls',           valId:'vLs',  fmt:v => Number(v).toFixed(3)+'em' },
  { id:'dHs',  key:'headingScale', valId:'vHs',  fmt:v => Number(v).toFixed(2) },
  { id:'dPx',  key:'padX',         valId:'vPx',  fmt:v => v + 'px' },
  { id:'dPy',  key:'padY',         valId:'vPy',  fmt:v => v + 'px' },
  { id:'dGap', key:'gap',          valId:'vGap', fmt:v => v + 'px' },
  { id:'dIg',  key:'itemGap',      valId:'vIg',  fmt:v => v + 'px' },
  { id:'dPw',  key:'pageWidth',    valId:'vPw',  fmt:v => v + 'px' },
  { id:'dRad', key:'radius',       valId:'vRad', fmt:v => v + 'px' }
];

function renderPresets() {
  const grid = document.getElementById('presetGrid'); if (!grid) return;
  grid.innerHTML = DESIGN_PRESETS.map(p => `
    <button type="button" class="dp-preset" data-preset="${p.id}" title="${p.name}">
      <span class="dp-preset-dot" style="background:${p.swatches[0]}"></span>
      <span class="dp-preset-dot" style="background:${p.swatches[1]}"></span>
      <span class="dp-preset-dot" style="background:${p.swatches[2]}"></span>
      <span class="dp-preset-name">${p.name}</span>
    </button>`).join('');
  grid.querySelectorAll('.dp-preset').forEach(b => {
    b.addEventListener('click', () => applyPreset(b.dataset.preset));
  });
}
function applyPreset(id) {
  const p = DESIGN_PRESETS.find(x => x.id === id); if (!p) return;
  design.bg = p.bg; design.text = p.text; design.heading = p.heading;
  design.muted = p.muted; design.accent = p.accent; design.canvas = p.canvas;
  design.preset = id;
  pushHistory(); syncDesignUI(); renderPreview(); scheduleSave();
}
function renderColorRows() {
  const host = document.getElementById('colorRows'); if (!host) return;
  host.innerHTML = COLOR_FIELDS.map(f => `
    <div class="dp-color-row">
      <label class="dp-color-label" for="d_${f.key}">${f.label}</label>
      <div class="dp-color-ctl">
        <input type="color" id="d_${f.key}" data-color="${f.key}" value="${design[f.key]}">
        <input type="text" class="dp-hex" data-hex="${f.key}" value="${design[f.key].toUpperCase()}" maxlength="7" spellcheck="false">
      </div>
    </div>`).join('');
  host.querySelectorAll('[data-color]').forEach(input => {
    input.addEventListener('input', () => {
      design[input.dataset.color] = input.value;
      design.preset = 'custom';
      const hx = host.querySelector(`[data-hex="${input.dataset.color}"]`);
      if (hx) hx.value = input.value.toUpperCase();
      applyDesign(); scheduleSave();
    });
    input.addEventListener('change', () => { pushHistory(); updatePresetActive(); });
  });
  host.querySelectorAll('[data-hex]').forEach(input => {
    input.addEventListener('change', () => {
      let v = input.value.trim();
      if (!v.startsWith('#')) v = '#' + v;
      if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + v.slice(1).split('').map(c=>c+c).join('');
      if (!/^#[0-9a-f]{6}$/i.test(v)) { input.value = design[input.dataset.hex].toUpperCase(); return; }
      v = v.toLowerCase();
      design[input.dataset.hex] = v;
      design.preset = 'custom';
      const col = host.querySelector(`[data-color="${input.dataset.hex}"]`);
      if (col) col.value = v;
      input.value = v.toUpperCase();
      pushHistory(); applyDesign(); scheduleSave(); updatePresetActive();
    });
  });
}
function renderFontSelect() {
  const sel = document.getElementById('dFont'); if (!sel) return;
  const groups = {};
  FONT_OPTIONS.forEach(f => { (groups[f.group] ||= []).push(f); });
  sel.innerHTML = Object.entries(groups).map(([g, opts]) =>
    `<optgroup label="${g}">` + opts.map(o => `<option value="${o.value}">${o.label}</option>`).join('') + `</optgroup>`
  ).join('');
  sel.value = design.font;
  sel.addEventListener('change', () => {
    design.font = sel.value; design.preset = 'custom';
    pushHistory(); applyDesign(); scheduleSave(); updatePresetActive();
  });
}
function updateFontWarning() {
  const el = document.getElementById('fontWarning');
  if (!el) return;
  if (design.font === 'bijoy') {
    const ok = anyLocalBanglaAvailable();
    el.style.display = ok ? 'none' : 'block';
  } else {
    el.style.display = 'none';
  }
}
function bindSliders() {
  SLIDERS.forEach(s => {
    const el = document.getElementById(s.id);
    const val = document.getElementById(s.valId);
    if (!el) return;
    el.value = design[s.key];
    if (val) val.textContent = s.fmt(design[s.key]);
    el.addEventListener('input', () => {
      design[s.key] = parseFloat(el.value);
      if (val) val.textContent = s.fmt(design[s.key]);
      design.preset = 'custom';
      applyDesign(); scheduleSave();
    });
    el.addEventListener('change', () => { pushHistory(); updatePresetActive(); });
  });
}
function bindSelectControls() {
  const caseSel = document.getElementById('dCase');
  const divSel  = document.getElementById('dDiv');
  const archSel = document.getElementById('dArchetype');
  if (caseSel) {
    caseSel.value = design.headingCase;
    caseSel.addEventListener('change', () => {
      design.headingCase = caseSel.value; design.preset = 'custom';
      pushHistory(); applyDesign(); scheduleSave();
    });
  }
  if (divSel) {
    divSel.value = design.divider;
    divSel.addEventListener('change', () => {
      design.divider = divSel.value; design.preset = 'custom';
      pushHistory(); renderPreview(); scheduleSave();
    });
  }
  if (archSel) {
    archSel.value = design.archetype || template.archetype || 'sidebar-left';
    archSel.addEventListener('change', () => {
      design.archetype = archSel.value;
      design.preset = 'custom';
      pushHistory(); renderPreview(); scheduleSave();
    });
  }
}
function bindLayoutControls() {
  const grid = document.getElementById('layoutGrid'); if (!grid) return;
  grid.querySelectorAll('[data-layout]').forEach(btn => {
    btn.addEventListener('click', () => {
      design.layout = btn.dataset.layout; design.preset = 'custom';
      pushHistory(); renderPreview(); scheduleSave(); updateLayoutUI();
    });
  });
}
function updateLayoutUI() {
  const grid = document.getElementById('layoutGrid'); if (!grid) return;
  grid.querySelectorAll('[data-layout]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.layout === design.layout);
  });
}
function bindPhotoControls() {
  document.querySelectorAll('[data-photo-show]').forEach(btn => {
    btn.addEventListener('click', () => {
      design.photo.show = btn.dataset.photoShow === '1';
      design.preset = 'custom'; pushHistory(); renderPreview(); scheduleSave(); updatePhotoUI();
    });
  });
  document.querySelectorAll('[data-photo-shape]').forEach(btn => {
    btn.addEventListener('click', () => {
      design.photo.shape = btn.dataset.photoShape;
      design.preset = 'custom'; pushHistory(); renderPreview(); scheduleSave(); updatePhotoUI();
    });
  });
  document.querySelectorAll('[data-photo-size]').forEach(btn => {
    btn.addEventListener('click', () => {
      design.photo.size = btn.dataset.photoSize;
      design.preset = 'custom'; pushHistory(); renderPreview(); scheduleSave(); updatePhotoUI();
    });
  });
  document.querySelectorAll('[data-photo-pos]').forEach(btn => {
    btn.addEventListener('click', () => {
      design.photo.position = btn.dataset.photoPos;
      design.preset = 'custom'; pushHistory(); renderPreview(); scheduleSave(); updatePhotoUI();
    });
  });
  document.querySelectorAll('[data-photo-border]').forEach(btn => {
    btn.addEventListener('click', () => {
      design.photo.border = !design.photo.border;
      design.preset = 'custom'; pushHistory(); renderPreview(); scheduleSave(); updatePhotoUI();
    });
  });
  document.querySelectorAll('[data-photo-shadow]').forEach(btn => {
    btn.addEventListener('click', () => {
      design.photo.shadow = !design.photo.shadow;
      design.preset = 'custom'; pushHistory(); renderPreview(); scheduleSave(); updatePhotoUI();
    });
  });
  document.querySelectorAll('[data-photo-grayscale]').forEach(btn => {
    btn.addEventListener('click', () => {
      design.photo.grayscale = !design.photo.grayscale;
      design.preset = 'custom'; pushHistory(); renderPreview(); scheduleSave(); updatePhotoUI();
    });
  });
}
function updatePhotoUI() {
  document.querySelectorAll('[data-photo-show]').forEach(b =>
    b.classList.toggle('active', (b.dataset.photoShow === '1') === design.photo.show));
  document.querySelectorAll('[data-photo-shape]').forEach(b =>
    b.classList.toggle('active', b.dataset.photoShape === design.photo.shape));
  document.querySelectorAll('[data-photo-size]').forEach(b =>
    b.classList.toggle('active', b.dataset.photoSize === design.photo.size));
  document.querySelectorAll('[data-photo-pos]').forEach(b =>
    b.classList.toggle('active', b.dataset.photoPos === design.photo.position));
  document.querySelectorAll('[data-photo-border]').forEach(b => b.classList.toggle('active', design.photo.border));
  document.querySelectorAll('[data-photo-shadow]').forEach(b => b.classList.toggle('active', design.photo.shadow));
  document.querySelectorAll('[data-photo-grayscale]').forEach(b => b.classList.toggle('active', design.photo.grayscale));
}
function currentPresetId() {
  const p = DESIGN_PRESETS.find(p =>
    p.bg === design.bg && p.accent === design.accent &&
    p.heading === design.heading && p.text === design.text &&
    p.muted === design.muted && p.canvas === design.canvas);
  return p ? p.id : null;
}
function updatePresetActive() {
  const id = currentPresetId();
  document.querySelectorAll('.dp-preset').forEach(b =>
    b.classList.toggle('active', b.dataset.preset === id));
}
function syncDesignUI() {
  COLOR_FIELDS.forEach(f => {
    const c = document.querySelector(`[data-color="${f.key}"]`);
    const h = document.querySelector(`[data-hex="${f.key}"]`);
    if (c) c.value = design[f.key];
    if (h) h.value = design[f.key].toUpperCase();
  });
  const sel = document.getElementById('dFont'); if (sel) sel.value = design.font;
  const caseSel = document.getElementById('dCase'); if (caseSel) caseSel.value = design.headingCase;
  const divSel = document.getElementById('dDiv'); if (divSel) divSel.value = design.divider;
  const archSel = document.getElementById('dArchetype');
  if (archSel) archSel.value = design.archetype || template.archetype || 'sidebar-left';
  SLIDERS.forEach(s => {
    const el = document.getElementById(s.id), val = document.getElementById(s.valId);
    if (el) el.value = design[s.key];
    if (val) val.textContent = s.fmt(design[s.key]);
  });
  updatePresetActive(); updateLayoutUI(); updatePhotoUI();
}
function resetDesign() {
  design = defaultDesignFor(template.category);
  design.archetype = template.archetype || 'sidebar-left';
  pushHistory(); syncDesignUI(); renderPreview(); scheduleSave();
}
function surpriseDesign() {
  const p = DESIGN_PRESETS[Math.floor(Math.random() * DESIGN_PRESETS.length)];
  const fonts = FONT_OPTIONS.map(f => f.value);
  const archs = ['sidebar-left','sidebar-right','sidebar-dark','sidebar-bars','timeline','banner-bd','bd-table','classic-boxed','ats-pure','ats-table','europass','banner-split','minimal-teal'];
  const rand = (a,b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  design.bg = p.bg; design.text = p.text; design.heading = p.heading;
  design.muted = p.muted; design.accent = p.accent; design.canvas = p.canvas;
  design.font = pick(fonts);
  design.fs = Math.round(rand(12.5, 16) * 2) / 2;
  design.lh = Math.round(rand(1.4, 1.7) * 20) / 20;
  design.ls = pick([0, 0, 0.01, 0.02]);
  design.headingScale = pick([0.95, 1, 1.05, 1.1]);
  design.headingCase = pick(['uppercase','uppercase','capitalize','none']);
  design.padX = Math.round(rand(32, 56) / 2) * 2;
  design.padY = design.padX;
  design.gap = Math.round(rand(16, 30));
  design.itemGap = Math.round(rand(10, 18));
  design.layout = pick(['single','sidebar-left','sidebar-right','two-col']);
  design.archetype = pick(archs);
  design.divider = pick(['line','line','dashed','none']);
  design.preset = 'custom';
  pushHistory(); syncDesignUI(); renderPreview(); scheduleSave();
}

const panel = document.getElementById('designPanel');
function openPanel() { panel.classList.add('open'); document.body.classList.add('design-open'); syncDesignUI(); }
function closePanel() { panel.classList.remove('open'); document.body.classList.remove('design-open'); }
document.getElementById('customizeBtn').addEventListener('click', openPanel);
document.getElementById('designClose').addEventListener('click', closePanel);
document.getElementById('designApply').addEventListener('click', closePanel);
document.getElementById('designReset').addEventListener('click', resetDesign);
document.getElementById('designRandom').addEventListener('click', surpriseDesign);
document.getElementById('designUndo').addEventListener('click', undoDesign);
document.getElementById('designRedo').addEventListener('click', redoDesign);

/* ============================================================
   14. RESUME NAME / SAVE / MY RESUMES
   ============================================================ */
const resumeNameEl = document.getElementById('resumeName');
const saveBtn = document.getElementById('saveBtn');
const myResumesBtn = document.getElementById('myResumesBtn');
const resumesDropdown = document.getElementById('resumesDropdown');
const resumesList = document.getElementById('resumesList');
const newResumeBtn = document.getElementById('newResumeBtn');

function renderResumeName() {
  if (!resumeNameEl) return;
  resumeNameEl.value = pendingName || '';
  resumeNameEl.placeholder = template.name + ' resume';
}
if (resumeNameEl) {
  resumeNameEl.addEventListener('input', () => {
    pendingName = resumeNameEl.value.trim();
    scheduleSave();
  });
}
if (saveBtn) {
  saveBtn.addEventListener('click', () => {
    flushSave();
    if (!currentResumeId) {
      const id = newId();
      const rec = {
        id,
        name: pendingName || (template.name + ' resume'),
        templateId: template.id,
        category: template.category,
        archetype: design.archetype || template.archetype,
        data: state,
        design: design,
        createdAt: Date.now()
      };
      saveResume(rec);
      currentResumeId = id;
      pendingName = rec.name;
      renderResumeName();
      renderResumesDropdown();
      const url = new URL(location.href);
      url.searchParams.set('r', id);
      url.searchParams.delete('t');
      history.replaceState(null, '', url);
      toast('Resume saved ✓', 'success');
    } else {
      toast('Saved ✓', 'success');
    }
  });
}

function renderResumesDropdown() {
  if (!resumesList) return;
  const list = listResumes();
  if (!list.length) {
    resumesList.innerHTML = `<div class="rd-empty">No saved resumes yet. Type a name and hit 💾 Save.</div>`;
    return;
  }
  resumesList.innerHTML = list.map(r => {
    const active = r.id === currentResumeId ? ' active' : '';
    const when = new Date(r.updatedAt || r.createdAt).toLocaleString();
    const tpl = TEMPLATES.find(t => t.id === r.templateId);
    return `<div class="rd-item${active}" data-id="${r.id}">
      <div class="rd-info">
        <div class="rd-name">${esc(r.name || 'Untitled')}</div>
        <div class="rd-meta">${esc(tpl?.name || r.templateId)} · ${esc(when)}</div>
      </div>
      <button class="rd-btn" data-act="export" title="Export JSON">⤓</button>
      <button class="rd-btn" data-act="duplicate" title="Duplicate">⧉</button>
      <button class="rd-btn danger" data-act="delete" title="Delete">🗑</button>
    </div>`;
  }).join('');
}
if (myResumesBtn) {
  myResumesBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    resumesDropdown.classList.toggle('open');
    renderResumesDropdown();
  });
}
document.addEventListener('click', (e) => {
  if (resumesDropdown && resumesDropdown.classList.contains('open')) {
    if (!e.target.closest('.btb-menu-wrap')) resumesDropdown.classList.remove('open');
  }
});
if (newResumeBtn) {
  newResumeBtn.addEventListener('click', () => {
    location.href = 'templates.html';
  });
}
if (resumesList) {
  resumesList.addEventListener('click', (e) => {
    const item = e.target.closest('.rd-item'); if (!item) return;
    const id = item.dataset.id;
    const btn = e.target.closest('[data-act]');
    if (btn) {
      e.stopPropagation();
      const act = btn.dataset.act;
      if (act === 'export') {
        const payload = exportResume(id);
        const name = (getResume(id)?.name || 'resume').replace(/[^\w\-]+/g, '_');
        downloadJSON(payload, `${name}.cvnova.json`);
        toast('Exported ✓', 'success');
        return;
      }
      if (act === 'duplicate') {
        duplicateResume(id);
        renderResumesDropdown();
        toast('Duplicated ✓', 'success');
        return;
      }
      if (act === 'delete') {
        if (!confirm('Delete this resume permanently?')) return;
        deleteResume(id);
        if (id === currentResumeId) {
          currentResumeId = null;
          const url = new URL(location.href);
          url.searchParams.delete('r');
          history.replaceState(null, '', url);
        }
        renderResumesDropdown();
        toast('Deleted', 'info');
        return;
      }
    }
    location.href = 'builder.html?r=' + encodeURIComponent(id);
  });
}

/* ============================================================
   15. EXPORT / IMPORT
   ============================================================ */
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');
const exportAllBtn = document.getElementById('exportAllBtn');

if (exportBtn) {
  exportBtn.addEventListener('click', () => {
    if (currentResumeId) {
      const payload = exportResume(currentResumeId);
      const name = (pendingName || 'resume').replace(/[^\w\-]+/g, '_');
      downloadJSON(payload, `${name}.cvnova.json`);
      toast('Exported ✓', 'success');
    } else {
      const payload = {
        version: 1, kind: 'cvnova-resume', exportedAt: new Date().toISOString(),
        resume: {
          id: newId(), name: pendingName || (template.name + ' resume'),
          templateId: template.id, category: template.category,
          archetype: design.archetype || template.archetype,
          data: state, design: design, createdAt: Date.now(), updatedAt: Date.now()
        }
      };
      const name = (pendingName || 'resume').replace(/[^\w\-]+/g, '_');
      downloadJSON(payload, `${name}.cvnova.json`);
      toast('Exported draft ✓', 'success');
    }
  });
}
if (exportAllBtn) {
  exportAllBtn.addEventListener('click', () => {
    downloadJSON(exportAll(), `cvnova-backup-${new Date().toISOString().slice(0,10)}.json`);
    toast('Full backup exported ✓', 'success');
  });
}
if (importBtn) {
  importBtn.addEventListener('click', () => importFile.click());
}
if (importFile) {
  importFile.addEventListener('change', async () => {
    const file = importFile.files?.[0]; if (!file) return;
    try {
      const text = await file.text();
      const obj = JSON.parse(text);
      const res = importJSON(obj);
      if (obj.kind === 'cvnova-resume' && obj.resume) {
        toast('Resume imported ✓', 'success');
        setTimeout(() => { location.href = 'builder.html?r=' + encodeURIComponent(obj.resume.id); }, 500);
      } else {
        toast(`Imported ${res.added + res.replaced} resumes ✓`, 'success');
        setTimeout(() => location.reload(), 500);
      }
    } catch (err) {
      alert('Could not import: ' + err.message);
    }
    importFile.value = '';
  });
}

/* ============================================================
   16. APPLY TO ALL
   ============================================================ */
const applyAllBtn = document.getElementById('applyAllBtn');
const applyAllModal = document.getElementById('applyAllModal');
const applyAllConfirm = document.getElementById('applyAllConfirm');

function buildDesignPatch(parts) {
  const patch = {};
  if (parts.includes('colors')) {
    patch.bg = design.bg; patch.text = design.text; patch.heading = design.heading;
    patch.muted = design.muted; patch.accent = design.accent; patch.canvas = design.canvas;
  }
  if (parts.includes('typography')) {
    patch.font = design.font; patch.fs = design.fs; patch.lh = design.lh;
    patch.ls = design.ls; patch.headingScale = design.headingScale;
    patch.headingCase = design.headingCase;
  }
  if (parts.includes('spacing')) {
    patch.padX = design.padX; patch.padY = design.padY;
    patch.gap = design.gap; patch.itemGap = design.itemGap;
    patch.radius = design.radius; patch.pageWidth = design.pageWidth;
  }
  if (parts.includes('layout')) {
    patch.layout = design.layout; patch.divider = design.divider;
    patch.archetype = design.archetype;
  }
  if (parts.includes('photo')) {
    patch.photo = { ...design.photo };
  }
  return patch;
}
if (applyAllBtn) {
  applyAllBtn.addEventListener('click', () => applyAllModal.classList.add('open'));
}
if (applyAllModal) {
  applyAllModal.addEventListener('click', (e) => {
    if (e.target === applyAllModal || e.target.closest('[data-close]'))
      applyAllModal.classList.remove('open');
  });
}
if (applyAllConfirm) {
  applyAllConfirm.addEventListener('click', () => {
    const parts = [...applyAllModal.querySelectorAll('input[data-part]:checked')]
      .map(i => i.dataset.part);
    if (!parts.length) { toast('Pick at least one option', 'info'); return; }
    const patch = buildDesignPatch(parts);
    const res = applyDesignToAll(patch);
    applyAllModal.classList.remove('open');
    toast(`Applied to ${res.resumes} resume${res.resumes===1?'':'s'} + ${res.drafts} draft${res.drafts===1?'':'s'} ✓`, 'success');
  });
}

/* ============================================================
   17. PDF + SWITCH TEMPLATE
   ============================================================ */
document.getElementById('downloadBtn').addEventListener('click', () => {
  flushSave();
  window.print();
});

const switchModal = document.getElementById('switchModal');
document.getElementById('switchTemplateBtn').addEventListener('click', () => {
  const tTags = new Set(template.tags);
  const related = TEMPLATES
    .filter(t => t.id !== template.id)
    .map(t => ({ t, score: t.tags.filter(x => tTags.has(x)).length + (t.category === template.category ? 2 : 0) }))
    .sort((a,b) => b.score - a.score).slice(0, 8).map(x => x.t);
  document.getElementById('switchGrid').innerHTML = related.map(t => `
    <a class="template-card ${t.styleClass}" href="builder.html?t=${t.id}">
      <div class="template-preview">
        <span class="badge">${t.categoryLabel}</span>
        <div class="ttl">Your Name</div><div class="ttl-emph"></div>
        <div class="ln gradient w-full"></div><div class="ln short"></div>
      </div>
      <div class="template-info"><div><div class="name">${t.name}</div><div class="cat">${t.categoryLabel}</div></div></div>
    </a>`).join('');
  switchModal.classList.add('open');
});
switchModal.addEventListener('click', e => {
  if (e.target === switchModal || e.target.closest('[data-close]')) switchModal.classList.remove('open');
});

/* ============================================================
   18. KEYBOARD SHORTCUTS
   ============================================================ */
document.addEventListener('keydown', e => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
    if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
    if (panel.classList.contains('open')) { e.preventDefault(); undoDesign(); }
  }
  if (mod && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
    if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
    if (panel.classList.contains('open')) { e.preventDefault(); redoDesign(); }
  }
  if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); saveBtn?.click(); }
  if (e.key === 'Escape') {
    if (switchModal.classList.contains('open')) switchModal.classList.remove('open');
    if (applyAllModal.classList.contains('open')) applyAllModal.classList.remove('open');
    if (panel.classList.contains('open')) closePanel();
    if (resumesDropdown?.classList.contains('open')) resumesDropdown.classList.remove('open');
  }
});

/* ============================================================
   19. INIT
   ============================================================ */
const tplNameEl = document.getElementById('builderTemplateName');
if (tplNameEl) tplNameEl.textContent = template.name + ' · ' + template.categoryLabel;

renderResumeName();
renderSectionsForm();
renderPresets();
renderColorRows();
renderFontSelect();
bindSliders();
bindSelectControls();
bindLayoutControls();
bindPhotoControls();
syncDesignUI();
renderPreview();
pushHistory();
renderResumesDropdown();
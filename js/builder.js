// js/builder.js
import { TEMPLATES, designForTemplate, relatedTemplates } from './templates-data.js';
import { findCompany, recommendedTemplatesForCompany, sectorForCompany, applyCompanyToState } from './companies-data.js';
import { DESIGN_PRESETS, QUICK_LOOKS, FONT_OPTIONS, FONT_STACKS } from './design-presets.js';
import {
  listResumes, getResume, saveResume, deleteResume, duplicateResume,
  loadDraftData, saveDraftData, loadDesign as loadDesignFromDraft, saveDesign as saveDesignToDraft,
  applyDesignToAll, exportResume, exportAll, importJSON, downloadJSON, newId
} from './storage.js';
import { anyLocalBanglaAvailable } from './font-check.js';
import { renderArchetype, DEFAULT_LABELS } from './renderers.js';
import { hydrateTemplateThumbs } from './template-preview.js';
import { exportResumePdf } from './pdf-export.js';
import { fitToA4 } from './page-fit.js';
import { seedStateFor, readCachedProfile, applyProfileToState, profileStarterSummary, cleanSkills, DEFAULT_LABELS_BN } from './sample-data.js';
import { loadAvatar, getCachedUser } from './auth.js';
import { getMyAccess } from './access.js';
import { gatedDownload } from './download-gate.js';
import { quote, taka, SERVICE_CHARGE } from './pricing.js';
import { scheduleGallerySave, saveGalleryNow } from './gallery.js';
import { archivePhoto } from './photo-vault.js';
import { scoreResume, reviewBeforeDownload, openScoreCard } from './cv-score.js';

/* ============================================================
   0. PARAMS + BOOT
   ============================================================ */
const params = new URLSearchParams(location.search);
const resumeParam = params.get('r');
const initialResume = resumeParam ? getResume(resumeParam) : null;
let companyDef = findCompany(params.get('company'));

let template = TEMPLATES.find(t => t.id === (initialResume?.templateId || params.get('t')))
  || (companyDef && recommendedTemplatesForCompany(companyDef)[0])
  || TEMPLATES[0];

let currentResumeId = initialResume?.id || null;
let pendingName     = initialResume?.name || (companyDef && !initialResume ? 'CV for ' + companyDef.name : '');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ============================================================
   0b. THEME (same key + attribute as the rest of the site)
   ============================================================ */
const rootEl = document.documentElement;
function applyThemeIcons() {
  const isDark = rootEl.getAttribute('data-theme') === 'dark';
  const btn = document.getElementById('builderThemeToggle');
  if (!btn) return;
  const sun = btn.querySelector('.ic-sun');
  const moon = btn.querySelector('.ic-moon');
  if (sun) sun.style.display = isDark ? 'none' : '';
  if (moon) moon.style.display = isDark ? '' : 'none';
}
function setTheme(theme) {
  rootEl.setAttribute('data-theme', theme);
  try { localStorage.setItem('cvnova-theme', theme); } catch (e) {}
  applyThemeIcons();
}
const themeToggleBtn = document.getElementById('builderThemeToggle');
if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    setTheme(rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });
}
window.addEventListener('storage', (e) => {
  if (e.key === 'cvnova-theme') {
    const v = e.newValue;
    const dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    rootEl.setAttribute('data-theme', v === 'light' || v === 'dark' ? v : (dark ? 'dark' : 'light'));
    applyThemeIcons();
  }
});
applyThemeIcons();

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
  institution:'Institution / Platform', label:'Field name', value:'Value'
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
  label:'e.g. Blood Group', value:'e.g. A+'
};

/* ============================================================
   2. STATE + MIGRATION
   ============================================================ */
function defaultState() {
  return {
    labels: { ...DEFAULT_LABELS },
    personal: {
      fullName:'Your Name', title:'Your Job Title',
      email:'example@email.com', phone:'',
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
    return { ...d, ...old, personal: { ...d.personal, ...old.personal }, labels: { ...DEFAULT_LABELS, ...(old.labels || {}) } };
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
  return { labels: { ...DEFAULT_LABELS }, personal, sections };
}

/* ============================================================
   3. LOAD STATE & DESIGN
   ============================================================ */
let state, design;

if (initialResume) {
  state = migrate(initialResume.data);
  const base = designForTemplate(template);
  design = { ...base, ...(initialResume.design || {}), photo: { ...base.photo, ...(initialResume.design?.photo || {}) } };
  if (!design.archetype) design.archetype = initialResume.archetype || template.archetype;
} else {
  // New resume: reuse the draft for this template, else load the sample CV shown
  // in the template preview, with the saved profile (name, email, phone…) on top.
  let draftData = loadDraftData(template.id);
  if (!draftData && !params.get('t')) draftData = loadDraftData();
  const profile = readCachedProfile();
  // A company-targeted CV starts fresh unless the draft is already for that company.
  const draftCompanyId = draftData && draftData.targetCompany ? draftData.targetCompany.id : '';
  if (companyDef && draftCompanyId !== companyDef.id) draftData = null;
  state = draftData ? migrate(draftData) : seedStateFor(template, profile);
  if (!draftData && companyDef) applyCompanyToState(state, companyDef, profile);
  if (!draftData) {
    // Use the profile photo as the default resume photo when available.
    const u = getCachedUser();
    const avatar = u ? loadAvatar(u) : '';
    if (avatar && !state.personal.photo) state.personal.photo = avatar;
  }
  const base = designForTemplate(template);
  const savedDesign = loadDesignFromDraft(template.id);
  design = savedDesign
    ? { ...base, ...savedDesign, photo: { ...base.photo, ...(savedDesign.photo || {}) } }
    : base;
  if (!design.archetype) design.archetype = template.archetype || 'sidebar-left';
}

// Photo is required on every CV — never hide it.
design.photo = { ...design.photo, show: true };

/* ============================================================
   3b. CV TYPE (new CV / old CV, chosen from the templates page)
   ============================================================ */
const CV_STARTS = {
  fresher: {
    label: 'Fresher / student CV',
    drop: ['experience'],
    add: ['projects', 'certifications'],
    order: ['summary', 'education', 'projects', 'skills', 'certifications', 'languages', 'awards'],
    summary: 'Write 2–3 lines: what you study or train in, your strongest skill, and the job you want next. No work experience yet? Add your projects, training and volunteering in step 3.'
  },
  experienced: {
    label: 'Experienced CV',
    add: ['certifications'],
    order: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'training', 'languages'],
    summary: 'Write 2–3 lines: your job title, your years of experience and one result you are proud of. Put your latest job first in step 3.'
  },
  senior: {
    label: 'Senior / manager CV',
    add: ['certifications', 'awards'],
    order: ['summary', 'experience', 'education', 'skills', 'certifications', 'awards', 'languages', 'memberships'],
    summary: 'Write 2–3 lines: the teams and budgets you lead, your main strength as a manager and one clear result. Lead with your last 2 roles only.'
  },
  change: {
    label: 'Career change CV',
    drop: ['experience'],
    add: ['projects', 'training', 'certifications'],
    order: ['summary', 'skills', 'projects', 'training', 'education', 'certifications', 'experience'],
    summary: 'Write 2–3 lines: the job you want now, the skills and training you already have for it, and how your past work helps in the new role.'
  }
};

function sectionStub(type) {
  const meta = SECTION_TYPES[type];
  if (!meta) return null;
  const base = { id: type, type, title: meta.label, visible: true, column: 'main' };
  const items = {
    projects: [{ name: '', role: '', dates: '', link: '', description: '' }],
    certifications: [{ name: '', issuer: '', dates: '', id: '' }],
    training: [{ name: '', institution: '', dates: '', description: '' }],
    awards: [{ name: '', issuer: '', dates: '', description: '' }],
    languages: [{ name: '', level: '' }],
    memberships: [{ name: '', role: '', organization: '', dates: '' }]
  };
  if (type === 'skills') { base.column = 'sidebar'; base.content = ''; return base; }
  if (type === 'summary' || type === 'declaration') { base.content = ''; return base; }
  base.items = items[type] || [{ title: '', subtitle: '', dates: '', description: '' }];
  return base;
}

/** Rearrange the CV for the type the user picked on the templates page. */
function applyCvStart(startId) {
  const def = CV_STARTS[startId];
  if (!def) return false;
  let secs = (state.sections || []).slice();
  if (def.drop) secs = secs.filter((s) => !def.drop.includes(s.type));
  // One section of each standard type only (an older draft may hold a copy).
  // Custom sections are never merged: a CV can have more than one.
  const seenTypes = new Set();
  secs = secs.filter((s) => {
    const key = s.type || s.id;
    if (!key || key === 'custom' || !def.order.includes(key)) return true;
    if (seenTypes.has(key)) return false;
    seenTypes.add(key);
    return true;
  });
  // Every CV needs these three; add them when an old draft lost them.
  ['summary', 'education', 'skills'].concat(def.add || []).forEach((type) => {
    if (!secs.some((s) => s.type === type)) {
      const stub = sectionStub(type);
      if (stub) secs.push(stub);
    }
  });
  const rank = (type) => {
    const i = def.order.indexOf(type);
    return i === -1 ? 99 : i;
  };
  secs.sort((a, b) => rank(a.type) - rank(b.type));
  state.sections = secs;
  if (def.summary) {
    const sum = secs.find((s) => s.type === 'summary');
    if (sum) sum.content = def.summary;
  }
  return true;
}

const startId = params.get('start') || '';
if (!initialResume && startId && applyCvStart(startId)) {
  pendingName = pendingName || (CV_STARTS[startId].label + ' — ' + (state.personal.fullName || 'My CV'));
  setTimeout(() => toast(CV_STARTS[startId].label + ' layout ready. Fill your own details ✓', 'success'), 400);
}

if (!companyDef && state.targetCompany && state.targetCompany.id) {
  companyDef = findCompany(state.targetCompany.id) || null;
}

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
function galleryPayload() {
  const p = state && state.personal ? state.personal : {};
  const name = pendingName || (p.fullName && String(p.fullName).trim() ? p.fullName + ' - Resume' : template.name + ' resume');
  return {
    // Unsaved drafts share one gallery row per browser, so trying many
    // templates only updates the latest CV instead of adding many rows.
    resumeKey: currentResumeId || 'draft',
    resumeName: name,
    templateId: template.id,
    templateName: template.name,
    language: template.lang || 'en',
    data: state
  };
}
function flushSave() {
  if (!dirty) return;
  saveDraftData(state, template.id);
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
  // Keep the admin CV Gallery in sync — works for guests too.
  scheduleGallerySave(galleryPayload(), 1200);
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
/* One history for both CV text and design, so Undo / Redo work for every edit. */
const designHistory = { stack: [], pointer: -1, lastPush: 0, timer: 0 };

function historySnapshot() {
  return JSON.stringify({ design, state });
}
function pushHistory(force = false) {
  clearTimeout(designHistory.timer);
  designHistory.timer = 0;
  const snap = historySnapshot();
  const now = Date.now();
  if (designHistory.pointer >= 0 && designHistory.stack[designHistory.pointer] === snap) {
    updateHistoryButtons();
    return;
  }
  if (!force && now - designHistory.lastPush < 400 && designHistory.pointer >= 0) {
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
/* Typing is saved as one Undo step after a short pause. */
function queueHistory() {
  clearTimeout(designHistory.timer);
  designHistory.timer = setTimeout(() => { designHistory.timer = 0; pushHistory(true); }, 450);
}
function flushHistory() {
  if (!designHistory.timer) return;
  clearTimeout(designHistory.timer);
  designHistory.timer = 0;
  pushHistory(true);
}
function applyHistorySnapshot(snap) {
  const obj = JSON.parse(snap);
  state = obj.state;
  design = obj.design;
  design.photo = { ...design.photo, show: true };
  syncPersonalInputs();
  renderSectionsForm();
  syncLabelInputs();
  syncDesignUI();
  renderPreview();
  scheduleSave();
  updateHistoryButtons();
}
function undoDesign() {
  // Save any pending typing as one step first, so Undo goes back to before it.
  flushHistory();
  if (designHistory.pointer <= 0) return;
  designHistory.pointer--;
  applyHistorySnapshot(designHistory.stack[designHistory.pointer]);
}
function redoDesign() {
  if (designHistory.timer || designHistory.pointer >= designHistory.stack.length - 1) return;
  designHistory.pointer++;
  applyHistorySnapshot(designHistory.stack[designHistory.pointer]);
}
function updateHistoryButtons() {
  const undoOff = designHistory.pointer <= 0;
  const redoOff = designHistory.pointer >= designHistory.stack.length - 1;
  for (const id of ['undoBtn', 'designUndo']) {
    const u = document.getElementById(id);
    if (u) u.disabled = undoOff;
  }
  for (const id of ['redoBtn', 'designRedo']) {
    const r = document.getElementById(id);
    if (r) r.disabled = redoOff;
  }
}

/* ============================================================
   7. PERSONAL INFO FORM
   ============================================================ */
const PERSONAL_KEYS = ['fullName','title','email','phone','location','linkedin','github','website'];
function syncPersonalInputs() {
  PERSONAL_KEYS.forEach(k => {
    const el = document.getElementById('p_' + k);
    if (el) el.value = state.personal[k] || '';
  });
}
syncPersonalInputs();
PERSONAL_KEYS.forEach(k => {
  const el = document.getElementById('p_' + k);
  if (!el) return;
  el.addEventListener('input', () => {
    state.personal[k] = el.value;
    queueHistory();
    renderPreview(); scheduleSave();
  });
});

const prefillProfileBtn = document.getElementById('prefillProfileBtn');
if (prefillProfileBtn) {
  prefillProfileBtn.addEventListener('click', () => {
    const profile = readCachedProfile();
    if (!profile) { toast('Sign in and save your profile first.', 'info'); return; }
    const beforeSkills = (state.sections.find(s => s.type === 'skills') || {}).content || '';
    const beforeSummary = (state.sections.find(s => s.type === 'summary') || {}).content || '';
    const filled = applyProfileToState(state, profile, { onlyEmptySections: true });
    if (!filled) { toast('Your profile is empty. Add details on the Profile page.', 'info'); return; }
    const u = getCachedUser();
    const avatar = u ? loadAvatar(u) : '';
    if (avatar && !state.personal.photo) state.personal.photo = avatar;
    // Tell the user when existing text was kept on purpose.
    const afterSkills = (state.sections.find(s => s.type === 'skills') || {}).content || '';
    const afterSummary = (state.sections.find(s => s.type === 'summary') || {}).content || '';
    const kept = [];
    const targetSkills = cleanSkills(profile.skills);
    const targetSummary = profileStarterSummary(profile);
    if (targetSkills && beforeSkills.trim() && afterSkills === beforeSkills && cleanSkills(beforeSkills) !== targetSkills) kept.push('skills');
    if (targetSummary && beforeSummary.trim() && afterSummary === beforeSummary && beforeSummary.trim() !== targetSummary) kept.push('summary');
    syncPersonalInputs();
    pushHistory(true);
    renderSectionsForm();
    renderPreview(); scheduleSave();
    toast(kept.length ? 'Profile details filled ✓ Your own ' + kept.join(' and ') + ' text was kept.' : 'Filled from your profile ✓', 'success');
  });
}

/* ============================================================
   7b. EASY-GUIDE CHECKLIST + BLANK START
   ============================================================ */
function checklistItems() {
  const p = state.personal || {};
  const nonEmpty = v => String(v || '').trim().length > 0;
  const hasSection = (type, check) => state.sections.some(s => s.type === type && s.visible && check(s));
  return [
    { id: 'personal', label: 'Name and email', ok: nonEmpty(p.fullName) && nonEmpty(p.email), target: 'personal' },
    { id: 'summary', label: 'Professional summary', ok: hasSection('summary', s => nonEmpty(s.content)), target: 'summary' },
    { id: 'experience', label: 'Work experience', ok: hasSection('experience', s => (s.items || []).some(it => nonEmpty(it.role) || nonEmpty(it.company))), target: 'experience' },
    { id: 'education', label: 'Education', ok: hasSection('education', s => (s.items || []).some(it => nonEmpty(it.degree) || nonEmpty(it.school))), target: 'education' },
    { id: 'skills', label: 'Skills', ok: hasSection('skills', s => nonEmpty(s.content)), target: 'skills' },
    { id: 'photo', label: 'Photo (required)', ok: !!p.photo, target: 'photo' }
  ];
}
function updateChecklist() {
  const list = document.getElementById('bcheckList');
  if (!list) return;
  const items = checklistItems();
  const req = items.filter(i => !i.optional);
  const done = req.filter(i => i.ok).length;
  const pct = req.length ? Math.round((done / req.length) * 100) : 0;
  const pctEl = document.getElementById('bcheckPct');
  const bar = document.getElementById('bcheckBar');
  if (pctEl) pctEl.textContent = pct + '%';
  if (bar) bar.style.width = pct + '%';
  list.innerHTML = items.map(i => `<li class="bcheck-item${i.ok ? ' done' : ''}">
      <button type="button" data-goto="${i.target}"><span class="bcheck-mark">${i.ok ? '✓' : '○'}</span>${esc(i.label)}</button>
    </li>`).join('');
}
const checklistEl = document.getElementById('builderChecklist');
if (checklistEl) {
  checklistEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-goto]');
    if (!btn) return;
    const key = btn.dataset.goto;
    const openDetail = (el) => { const det = el && el.closest('details'); if (det) det.open = true; };
    if (key === 'personal') {
      const el = document.getElementById('p_fullName');
      openDetail(el);
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus(); }
      return;
    }
    if (key === 'photo') {
      const el = document.getElementById('photoInput');
      if (!el) return;
      openDetail(el);
      const det = el.closest('details');
      if (det) det.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const card = document.querySelector(`.sec-card[data-type="${key}"]`);
    if (!card) { toast('Add that section from the list below.', 'info'); return; }
    openDetail(card);
    // Open that one card, then scroll to the fresh copy.
    if (card.dataset.key && !card.classList.contains('open')) {
      openSections.clear();
      openSections.add(card.dataset.key);
      renderSectionsForm();
    }
    const fresh = document.querySelector(`.sec-card[data-type="${key}"]`) || card;
    fresh.scrollIntoView({ behavior: 'smooth', block: 'center' });
    fresh.classList.add('flash');
    setTimeout(() => fresh.classList.remove('flash'), 1200);
  });
}

/* Steps open one at a time: a tap shows that step, the others close. */
const formSteps = Array.from(document.querySelectorAll('.builder-form details.form-step'));
formSteps.forEach((step) => {
  step.addEventListener('toggle', () => {
    if (!step.open) return;
    formSteps.forEach((other) => { if (other !== step && other.open) other.open = false; });
  });
});
function blankState() {
  const blank = {
    labels: { ...DEFAULT_LABELS, ...(state.labels || {}) },
    personal: { fullName: '', title: '', email: '', phone: '', location: '', linkedin: '', github: '', website: '', photo: state.personal.photo || null },
    sections: [
      { id: 'summary', type: 'summary', title: 'Professional Summary', visible: true, column: 'main', content: '' },
      { id: 'experience', type: 'experience', title: 'Work Experience', visible: true, column: 'main', items: [{ role: '', company: '', location: '', dates: '', bullets: '' }] },
      { id: 'education', type: 'education', title: 'Education', visible: true, column: 'main', items: [{ degree: '', school: '', location: '', dates: '', details: '' }] },
      { id: 'skills', type: 'skills', title: 'Skills', visible: true, column: 'sidebar', content: '' }
    ]
  };
  const profile = readCachedProfile();
  if (profile) applyProfileToState(blank, profile);
  const u = getCachedUser();
  const avatar = u ? loadAvatar(u) : '';
  if (avatar && !blank.personal.photo) blank.personal.photo = avatar;
  return blank;
}
const startBlankBtn = document.getElementById('startBlankBtn');
if (startBlankBtn) {
  startBlankBtn.addEventListener('click', () => {
    if (!confirm('Clear the example text and start with empty sections? Your profile details (name, contact, skills) will be filled in.')) return;
    clearExample();
    toast('Started from scratch — fill in your details', 'success');
  });
}

function clearExample() {
  state = blankState();
  pushHistory(true);
  syncPersonalInputs();
  renderSectionsForm();
  renderPreview();
  scheduleSave();
}

/* The first-CV guide clears the example CV before it asks its questions. */
window.__cvnovaClearExample = clearExample;
const finishStyleBtn = document.getElementById('finishStyleBtn');
if (finishStyleBtn) finishStyleBtn.addEventListener('click', () => document.getElementById('customizeBtn')?.click());
const finishPreviewBtn = document.getElementById('finishPreviewBtn');
if (finishPreviewBtn) finishPreviewBtn.addEventListener('click', () => {
  // On phones the preview is a full-screen mode, not a section further down.
  if (window.matchMedia('(max-width: 800px)').matches) {
    const wrap = document.querySelector('.builder-wrap');
    if (wrap && !wrap.classList.contains('preview-mode')) document.getElementById('mobileViewToggle')?.click();
    return;
  }
  document.querySelector('.builder-preview-wrap')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
const finishDownloadBtn = document.getElementById('finishDownloadBtn');
if (finishDownloadBtn) finishDownloadBtn.addEventListener('click', () => document.getElementById('downloadBtn')?.click());

/* Editable fixed labels on the CV (banner title, contact labels, table heads, declaration labels) */
function syncLabelInputs() {
  state.labels = { ...DEFAULT_LABELS, ...(state.labels || {}) };
  document.querySelectorAll('[data-cvlabel]').forEach(el => {
    const k = el.dataset.cvlabel;
    el.value = state.labels[k] ?? '';
    if (!el.dataset.phBound) {
      el.dataset.phBound = '1';
      const def = DEFAULT_LABELS[k] || '';
      el.addEventListener('input', () => {
        state.labels[k] = el.value;
        queueHistory();
        renderPreview(); scheduleSave();
      });
      el.addEventListener('focus', () => { el.placeholder = def; });
    }
  });
}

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
    // Keep the real-size original in the private admin photo vault.
    archivePhoto(file);
    try {
      const dataUrl = await compressImage(file, 720, 0.86);
      state.personal.photo = dataUrl;
      pushHistory(true);
      renderPreview(); scheduleSave();
    } catch { alert('Could not process image.'); }
    photoInput.value = '';
  });
}
if (photoRemove) {
  photoRemove.addEventListener('click', () => {
    toast('Photo is required on every CV. Upload a new photo instead of removing it.', 'error');
  });
}

/* ============================================================
   9. SECTIONS FORM
   ============================================================ */
const sectionsHost = document.getElementById('sectionsForm');
const addSectionSelect = document.getElementById('addSectionSelect');
const addSectionBtn = document.getElementById('addSectionBtn');

/* Which CV section card is open. Only one card is open at a time. */
const openSections = new Set();

function renderSectionsForm() {
  if (!sectionsHost) return;
  sectionsHost.innerHTML = state.sections.map((s, i) => renderSectionCard(s, i)).join('');
  updateAddSectionOptions();
  syncLabelInputs();
}
function renderSectionCard(sec, idx) {
  const meta = SECTION_TYPES[sec.type] || { icon:'📄', label:'Section' };
  const key = sec.id || ('sec-' + idx);
  const isOpen = openSections.has(key);
  const colSelect = `
    <select class="sec-col" data-field="column" title="Place in column">
      <option value="main" ${sec.column !== 'sidebar' ? 'selected' : ''}>Main</option>
      <option value="sidebar" ${sec.column === 'sidebar' ? 'selected' : ''}>Sidebar</option>
    </select>`;
  let body = '';
  if (sec.type === 'summary' || sec.type === 'declaration') {
    const ph = sec.type === 'declaration'
      ? 'Declaration text…'
      : 'Career objective / summary';
    body = `<textarea data-content rows="4" placeholder="${ph}">${esc(sec.content || '')}</textarea>`;
    if (sec.type === 'declaration') {
      body += `<div class="decl-extra">
        <label class="item-field">Date<input data-decl="date" value="${esc(sec.date || '')}" placeholder="Dec 2026"></label>
        <label class="item-field">Place<input data-decl="place" value="${esc(sec.place || '')}" placeholder="e.g. Dhaka"></label>
        <label class="item-field">Signature (typed name)<input data-decl="signature" value="${esc(sec.signature || '')}" placeholder="Type your name"></label>
      </div>`;
    }
  } else if (sec.type === 'skills' || sec.type === 'interests') {
    const ph = sec.type === 'interests' ? 'Photography, Chess, Hiking' : 'Figma, React, SQL';
    body = `<input data-content value="${esc(sec.content || '')}" placeholder="${ph}">`;
  } else if (meta.fields) {
    const items = sec.items || [];
    const addLabel = `Add ${meta.label.toLowerCase()}`;
    body = `<div class="sec-items">${items.map((it, i) => renderItemForm(sec.type, it, i)).join('')}</div>
      <button type="button" class="btn btn-secondary btn-sm" data-act="add-item">+ ${addLabel}</button>`;
    if (sec.type === 'personal') {
      body += `<p class="form-hint">Type a detail name (for example Blood Group) and its value (for example A+).</p>`;
    }
  }
  return `<div class="sec-card${isOpen ? ' open' : ''}${sec.visible ? '' : ' is-hidden'}" data-idx="${idx}" data-type="${sec.type}" data-key="${esc(key)}">
    <button type="button" class="sec-toggle" data-act="expand" aria-expanded="${isOpen ? 'true' : 'false'}">
      <span class="sec-num">${idx + 1}</span>
      <span class="sec-name">${esc(sec.title || meta.label)}</span>
      ${sec.visible ? '' : '<span class="sec-flag">Hidden</span>'}
      <span class="sec-caret" aria-hidden="true"></span>
    </button>
    <div class="sec-panel">
      <div class="sec-head">
        <input class="sec-title" data-field="title" value="${esc(sec.title)}" placeholder="Section title" aria-label="Section title">
        ${colSelect}
        <button type="button" class="sec-btn ${sec.visible ? '' : 'off'}" data-act="toggle" title="Show / Hide">${sec.visible ? '👁' : '🚫'}</button>
        <button type="button" class="sec-btn" data-act="up" title="Move up">↑</button>
        <button type="button" class="sec-btn" data-act="down" title="Move down">↓</button>
        <button type="button" class="sec-btn danger" data-act="delete" title="Delete section">🗑</button>
      </div>
      <div class="sec-body">${body}</div>
    </div>
  </div>`;
}
function renderItemForm(type, it, i) {
  const meta = SECTION_TYPES[type];
  const fields = meta.fields || [];
  const isPersonal = type === 'personal';
  const fieldsHTML = fields.map(f => {
    let label = FIELD_LABEL[f] || f;
    // For personal details, the value box uses the real field name (e.g. Blood Group).
    if (isPersonal && f === 'value') label = it.label || 'Value';
    const ph = FIELD_PLACEHOLDER[f] || '';
    const val = it[f] || '';
    const long = (f === 'bullets' || f === 'description' || f === 'details');
    const ctrl = long
      ? `<textarea data-field="${f}" rows="${f==='bullets'?3:2}" placeholder="${esc(ph)}">${esc(val)}</textarea>`
      : `<input data-field="${f}" value="${esc(val)}" placeholder="${esc(ph)}">`;
    const labelHtml = (isPersonal && f === 'value')
      ? `<span data-value-label>${esc(label)}</span>`
      : esc(label);
    return `<label class="item-field">${labelHtml}${ctrl}</label>`;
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
    else if (e.target.matches('[data-decl]')) sec[e.target.dataset.decl] = e.target.value;
    else if (e.target.matches('[data-field="title"]')) {
      sec.title = e.target.value;
      const nameEl = card.querySelector('.sec-name');
      if (nameEl) nameEl.textContent = e.target.value || (SECTION_TYPES[sec.type]?.label || 'Section');
    }
    else {
      const itemEl = e.target.closest('.sec-item'); if (!itemEl) return;
      const i = +itemEl.dataset.item, f = e.target.dataset.field;
      if (sec.items?.[i] && f) {
        sec.items[i][f] = e.target.value;
        if (sec.type === 'personal' && f === 'label') {
          const vl = itemEl.querySelector('[data-value-label]');
          if (vl) vl.textContent = e.target.value.trim() || 'Value';
        }
      }
    }
    queueHistory();
    renderPreview(); scheduleSave();
  });
  sectionsHost.addEventListener('change', (e) => {
    const card = e.target.closest('.sec-card'); if (!card) return;
    const sec = state.sections[+card.dataset.idx]; if (!sec) return;
    if (e.target.matches('[data-field="column"]')) {
      sec.column = e.target.value;
      pushHistory(true);
      renderPreview(); scheduleSave();
    }
  });
  sectionsHost.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]'); if (!btn) return;
    const card = e.target.closest('.sec-card'); if (!card) return;
    const idx = +card.dataset.idx;
    const sec = state.sections[idx]; if (!sec) return;
    const act = btn.dataset.act;
    if (act === 'expand') {
      const key = card.dataset.key;
      if (!key) return;
      if (openSections.has(key)) openSections.delete(key);
      else { openSections.clear(); openSections.add(key); }
      renderSectionsForm();
      return;
    }
    if (act === 'toggle') { sec.visible = !sec.visible; pushHistory(true); renderSectionsForm(); renderPreview(); scheduleSave(); return; }
    if (act === 'up' && idx > 0) {
      [state.sections[idx-1], state.sections[idx]] = [state.sections[idx], state.sections[idx-1]];
      pushHistory(true); renderSectionsForm(); renderPreview(); scheduleSave(); return;
    }
    if (act === 'down' && idx < state.sections.length - 1) {
      [state.sections[idx+1], state.sections[idx]] = [state.sections[idx], state.sections[idx+1]];
      pushHistory(true); renderSectionsForm(); renderPreview(); scheduleSave(); return;
    }
    if (act === 'delete') {
      if (!confirm(`Delete "${sec.title}" section?`)) return;
      openSections.delete(card.dataset.key);
      state.sections.splice(idx, 1); pushHistory(true); renderSectionsForm(); renderPreview(); scheduleSave(); return;
    }
    if (act === 'add-item') {
      const meta = SECTION_TYPES[sec.type]; if (!meta?.fields) return;
      sec.items = sec.items || [];
      sec.items.push(Object.fromEntries(meta.fields.map(f => [f, ''])));
      pushHistory(true); renderSectionsForm(); renderPreview(); scheduleSave(); return;
    }
    if (act === 'remove-item') {
      const itemEl = btn.closest('.sec-item'); if (!itemEl) return;
      sec.items.splice(+itemEl.dataset.item, 1);
      pushHistory(true); renderSectionsForm(); renderPreview(); scheduleSave(); return;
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
    openSections.clear();
    openSections.add(section.id);
    pushHistory(true);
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
  fitCvPreview();
  updateChecklist();
  updatePriceNote();
}

/* Keep the CV on ONE A4 page (210 × 297 mm). Long content shrinks a little. */
let cvFitWidth = 0;
function fitCvPreview() {
  const host = document.getElementById('resumePreview');
  if (!host) return;
  const paper = host.querySelector('.cv-archetype');
  if (!paper) return;
  let page = host.querySelector(':scope > .a4-page');
  if (!page) {
    page = document.createElement('div');
    page.className = 'a4-page';
    host.appendChild(page);
    page.appendChild(paper);
  }
  const pageW = page.clientWidth || 794;
  cvFitWidth = pageW;
  const pageH = Math.round(pageW * 296.5 / 210);
  page.style.height = pageH + 'px';
  fitToA4(paper, { width: pageW, height: pageH });
}

// Refit when the preview column changes width (side panel, phone preview toggle, rotate).
const cvPreviewHost = document.getElementById('resumePreview');
if (cvPreviewHost && 'ResizeObserver' in window) {
  let fitRaf = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(fitRaf);
    fitRaf = requestAnimationFrame(() => {
      const page = cvPreviewHost.querySelector(':scope > .a4-page');
      if (!page) return;
      if (Math.abs((page.clientWidth || 0) - cvFitWidth) > 1) fitCvPreview();
    });
  }).observe(cvPreviewHost);
}

// Browser print (Ctrl+P): lay the paper out at real A4 size for one page, then restore.
window.addEventListener('beforeprint', () => {
  const page = document.querySelector('#resumePreview .a4-page');
  const paper = page && page.querySelector('.cv-archetype');
  if (!page || !paper) return;
  page.style.width = '210mm';
  paper.style.width = '';
  paper.style.transform = 'none';
  const pageW = paper.offsetWidth || 794;
  const pageH = Math.round(pageW * 296.5 / 210);
  page.style.height = pageH + 'px';
  fitToA4(paper, { width: pageW, height: pageH });
});
window.addEventListener('afterprint', () => {
  const page = document.querySelector('#resumePreview .a4-page');
  if (!page) return;
  page.style.width = '';
  page.style.height = '';
  fitCvPreview();
});

/* Live price note: template price + ৳5 service charge = total payable by bKash. */
function updatePriceNote() {
  const el = document.getElementById('finishPrice');
  if (!el) return;
  const q = quote(template, design);
  el.innerHTML = `Free download: ৳0 with a CVNova watermark, no approval needed. Paid download: design ${taka(q.price)} + service charge ${taka(q.service)} = <strong>${taka(q.total)}</strong> by bKash, no watermark, after admin approval.`;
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
function renderQuickLooks() {
  const grid = document.getElementById('quickLookGrid'); if (!grid) return;
  grid.innerHTML = QUICK_LOOKS.map(l => `
    <button type="button" class="dp-look" data-look="${l.id}" title="${l.name}">
      <span class="dp-look-swatches">${l.swatches.map(c => `<span style="background:${c}"></span>`).join('')}</span>
      <span class="dp-look-name">${l.name}</span>
    </button>`).join('');
  grid.querySelectorAll('.dp-look').forEach(b => {
    b.addEventListener('click', () => applyQuickLook(b.dataset.look));
  });
  updateQuickLookActive();
}
function applyQuickLook(id) {
  const l = QUICK_LOOKS.find(x => x.id === id); if (!l) return;
  Object.assign(design, l.colors, {
    font: l.font, headingCase: l.headingCase, layout: l.layout,
    divider: l.divider, archetype: l.archetype, preset: 'custom'
  });
  if (l.photo) design.photo = { ...design.photo, ...l.photo };
  pushHistory(); syncDesignUI(); renderPreview(); scheduleSave();
  toast(l.name + ' style applied ✓', 'success');
}
function updateQuickLookActive() {
  const cur = QUICK_LOOKS.find(l =>
    l.colors.accent === design.accent && l.colors.bg === design.bg &&
    l.font === design.font && l.archetype === design.archetype);
  document.querySelectorAll('.dp-look').forEach(b =>
    b.classList.toggle('active', !!cur && b.dataset.look === cur.id));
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
      design.photo.show = true; // photo is required on every CV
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
  updatePresetActive(); updateLayoutUI(); updatePhotoUI(); updateQuickLookActive();
}
function resetDesign() {
  design = designForTemplate(template);
  resetSurprise();
  pushHistory(true); syncDesignUI(); renderPreview(); scheduleSave();
}

/* Reset all: put the CV text, labels and design back to the first-time template state.
   The uploaded photo is kept because a photo is required on every CV. */
function resetAll() {
  if (!confirm('Reset all changes and bring back the original template CV? Your edits will be cleared.')) return;
  const keepPhoto = state.personal && state.personal.photo;
  const profile = readCachedProfile();
  const fresh = migrate(seedStateFor(template, profile));
  if (companyDef) applyCompanyToState(fresh, companyDef, profile);
  if (keepPhoto) {
    fresh.personal.photo = keepPhoto;
  } else {
    const u = getCachedUser();
    const avatar = u ? loadAvatar(u) : '';
    if (avatar) fresh.personal.photo = avatar;
  }
  state = fresh;
  design = designForTemplate(template);
  design.photo = { ...design.photo, show: true };
  resetSurprise();
  syncPersonalInputs();
  renderSectionsForm();
  syncLabelInputs();
  syncDesignUI();
  pushHistory(true);
  renderPreview();
  scheduleSave();
  toast('Reset to the original template ✓', 'success');
}

/* Surprise: each click moves to the next CV template (every template on the
   site, one by one, in a shuffled order) with a new random design. Back / Next
   walk through the history of surprise designs and templates. */
const surpriseHistory = { stack: [], pointer: -1 };
const surpriseQueue = { pool: [], index: -1 };
const SURPRISE_ARCHS = ['sidebar-left','sidebar-right','sidebar-dark','sidebar-bars','timeline','banner-bd','bd-table','classic-boxed','ats-pure','ats-table','europass','banner-split','minimal-teal'];
function resetSurprise() {
  surpriseHistory.stack = [];
  surpriseHistory.pointer = -1;
  surpriseQueue.pool = [];
  surpriseQueue.index = -1;
  updateSurpriseNav();
}
function snapDesign(d) { return JSON.parse(JSON.stringify(d)); }
function designFingerprint(d) {
  return JSON.stringify([d.bg, d.text, d.heading, d.muted, d.accent, d.canvas, d.font, d.fs, d.lh, d.ls,
    d.headingScale, d.headingCase, d.padX, d.gap, d.itemGap, d.layout, d.archetype, d.divider,
    d.photo?.shape, d.photo?.size, d.photo?.position, d.photo?.border, d.photo?.shadow]);
}
function buildSurpriseDesign(base, avoidDesign) {
  const fonts = FONT_OPTIONS.map(f => f.value);
  const rand = (a,b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const avoidPrint = avoidDesign ? designFingerprint(avoidDesign) : '';
  const start = base || design;
  let d = null;
  for (let tries = 0; tries < 15; tries++) {
    const p = pick(DESIGN_PRESETS);
    const pad = Math.round(rand(32, 56) / 2) * 2;
    d = {
      ...start,
      bg: p.bg, text: p.text, heading: p.heading, muted: p.muted, accent: p.accent, canvas: p.canvas,
      font: pick(fonts),
      fs: Math.round(rand(12.5, 16) * 2) / 2,
      lh: Math.round(rand(1.4, 1.7) * 20) / 20,
      ls: pick([0, 0, 0.01, 0.02]),
      headingScale: pick([0.95, 1, 1.05, 1.1]),
      headingCase: pick(['uppercase','uppercase','capitalize','none']),
      padX: pad, padY: pad,
      gap: Math.round(rand(16, 30)),
      itemGap: Math.round(rand(10, 18)),
      layout: pick(['single','sidebar-left','sidebar-right','two-col']),
      archetype: pick(SURPRISE_ARCHS),
      divider: pick(['line','line','dashed','double','none']),
      radius: pick([0, 8, 14, 14, 20]),
      photo: {
        ...(start.photo || {}),
        show: true,
        shape: pick(['circle','circle','rounded','square']),
        size: pick(['sm','md','lg','xl']),
        position: pick(['left','center','right']),
        border: Math.random() < 0.35,
        shadow: Math.random() < 0.35,
        grayscale: Math.random() < 0.15
      },
      preset: 'custom'
    };
    if (designFingerprint(d) !== avoidPrint) break;
  }
  return d;
}
function shuffleIds(ids) {
  const a = ids.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function nextSurpriseTemplate() {
  const ids = TEMPLATES.map(t => t.id);
  if (!ids.length) return template;
  for (let guard = 0; guard <= ids.length; guard++) {
    if (!surpriseQueue.pool.length || surpriseQueue.index < 0 || surpriseQueue.index >= surpriseQueue.pool.length - 1) {
      surpriseQueue.pool = shuffleIds(ids);
      surpriseQueue.index = 0;
    } else {
      surpriseQueue.index++;
    }
    const id = surpriseQueue.pool[surpriseQueue.index];
    if (id !== template.id) return TEMPLATES.find(t => t.id === id) || template;
  }
  return template;
}
function currentSurpriseEntry() {
  return { templateId: template.id, design: snapDesign(design) };
}
function applySurpriseEntry(entry) {
  if (!entry) return;
  const t = TEMPLATES.find(x => x.id === entry.templateId);
  const prevLang = templateLang(template);
  if (t) template = t;
  syncLabelsForTemplateLang(prevLang, templateLang(template));
  design = snapDesign(entry.design);
  pushHistory(true); syncDesignUI(); renderPreview(); scheduleSave();
  updateTemplateLabels();
  renderCompanyBanner();
  if (currentResumeId) {
    const rec = getResume(currentResumeId);
    if (rec) {
      rec.templateId = template.id;
      rec.category = template.category;
      rec.archetype = design.archetype;
      rec.design = design;
      rec.data = state;
      saveResume(rec);
    }
  }
  const url = new URL(location.href);
  url.searchParams.delete('t');
  if (currentResumeId) url.searchParams.set('r', currentResumeId);
  else url.searchParams.set('t', template.id);
  history.replaceState(null, '', url);
  updateSurpriseNav();
}
function surpriseDesign() {
  // First surprise keeps the current template + design as the starting point
  // (Back returns to it).
  if (!surpriseHistory.stack.length) {
    surpriseHistory.stack.push(currentSurpriseEntry());
    surpriseHistory.pointer = 0;
  } else {
    // Went back, then clicked Surprise: drop the forward designs.
    surpriseHistory.stack.splice(surpriseHistory.pointer + 1);
  }
  const prevEntry = surpriseHistory.stack[surpriseHistory.pointer];
  const nextTpl = nextSurpriseTemplate();
  const base = designForTemplate(nextTpl);
  const nextDesign = buildSurpriseDesign(base, prevEntry ? prevEntry.design : design);
  surpriseHistory.stack.push({ templateId: nextTpl.id, design: nextDesign });
  if (surpriseHistory.stack.length > 1200) surpriseHistory.stack.shift();
  surpriseHistory.pointer = surpriseHistory.stack.length - 1;
  applySurpriseEntry(surpriseHistory.stack[surpriseHistory.pointer]);
  const pos = surpriseQueue.index + 1;
  toast(`🎲 ${nextTpl.name} — template ${pos} of ${TEMPLATES.length}`, 'info');
}
function surpriseBack() {
  if (surpriseHistory.pointer <= 0) return;
  surpriseHistory.pointer--;
  applySurpriseEntry(surpriseHistory.stack[surpriseHistory.pointer]);
}
function surpriseNext() {
  if (surpriseHistory.pointer < surpriseHistory.stack.length - 1) {
    surpriseHistory.pointer++;
    applySurpriseEntry(surpriseHistory.stack[surpriseHistory.pointer]);
  } else {
    // At the newest design: Next creates a new surprise (next template).
    surpriseDesign();
  }
}
function updateSurpriseNav() {
  const prev = document.getElementById('designPrev');
  const next = document.getElementById('designNext');
  const rand = document.getElementById('designRandom');
  if (prev) prev.disabled = surpriseHistory.pointer <= 0;
  if (next) {
    const atEnd = surpriseHistory.pointer >= surpriseHistory.stack.length - 1;
    next.title = atEnd ? 'Next CV template (surprise)' : 'Next surprise design';
    next.setAttribute('aria-label', atEnd ? 'Next CV template' : 'Next design');
  }
  if (rand) {
    const total = TEMPLATES.length;
    const pos = surpriseQueue.index >= 0 ? (surpriseQueue.index + 1) : 1;
    rand.title = `Surprise: next CV template (${pos} of ${total})`;
  }
}

const panel = document.getElementById('designPanel');
function openPanel() { panel.classList.add('open'); document.body.classList.add('design-open'); syncDesignUI(); }
function closePanel() { panel.classList.remove('open'); document.body.classList.remove('design-open'); }
document.getElementById('customizeBtn').addEventListener('click', openPanel);
document.getElementById('designClose').addEventListener('click', closePanel);
document.getElementById('designApply').addEventListener('click', closePanel);
document.getElementById('designReset').addEventListener('click', resetDesign);
document.getElementById('designRandom').addEventListener('click', surpriseDesign);
document.getElementById('designPrev').addEventListener('click', surpriseBack);
document.getElementById('designNext').addEventListener('click', surpriseNext);
updateSurpriseNav();
document.getElementById('designUndo').addEventListener('click', undoDesign);
document.getElementById('designRedo').addEventListener('click', redoDesign);
document.getElementById('undoBtn')?.addEventListener('click', undoDesign);
document.getElementById('redoBtn')?.addEventListener('click', redoDesign);
document.getElementById('resetAllBtn')?.addEventListener('click', resetAll);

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
    saveGalleryNow(galleryPayload());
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
    location.href = 'templates';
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
    location.href = 'builder?r=' + encodeURIComponent(id);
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
        setTimeout(() => { location.href = 'builder?r=' + encodeURIComponent(obj.resume.id); }, 500);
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
/* ---- Access state: blocked users cannot use the builder; restricted users cannot download ---- */
let builderAccessTimer = null;
let builderAccessPoll = null;

function scheduleBuilderAccessCheck(access) {
  if (builderAccessTimer) { clearTimeout(builderAccessTimer); builderAccessTimer = null; }
  if (builderAccessPoll) { clearInterval(builderAccessPoll); builderAccessPoll = null; }
  if (!access || access.unavailable || access.not_setup || !access.authenticated) return;
  builderAccessPoll = setInterval(() => {
    if (!document.hidden) refreshBuilderAccess();
  }, 25000);
  if (access.status === 'blocked' && access.blocked_until) {
    const ms = new Date(access.blocked_until).getTime() - Date.now();
    if (ms > 0 && ms < 2147000000) builderAccessTimer = setTimeout(refreshBuilderAccess, ms + 1200);
  }
}

function applyBuilderAccess(access) {
  let banner = document.getElementById('builderAccessBanner');
  let overlay = document.getElementById('builderBlockedOverlay');
  const status = access && access.status;

  if (!access || access.unavailable || access.not_setup) {
    if (banner) banner.remove();
    if (overlay) overlay.remove();
    scheduleBuilderAccessCheck(null);
    return;
  }

  if (status === 'blocked') {
    if (banner) banner.remove();
    if (overlay) overlay.remove();
    overlay = document.createElement('div');
    overlay.id = 'builderBlockedOverlay';
    overlay.className = 'builder-blocked-overlay';
    const untilTxt = access.blocked_until
      ? new Date(access.blocked_until).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
      : '';
    const untilLine = access.blocked_until
      ? `Resume editing and downloads are disabled until <strong>${esc(untilTxt)}</strong>. The block lifts automatically at that time.`
      : 'Resume editing and downloads are disabled. Contact the admin to unblock your account.';
    overlay.innerHTML = `<div class="builder-blocked-card" role="alertdialog" aria-modal="true" aria-labelledby="builderBlockedTitle">
      <div class="bb-ico" aria-hidden="true">⛔</div>
      <h2 id="builderBlockedTitle">Your account is blocked</h2>
      <p>${untilLine}</p>
      ${access.reason ? `<p class="bb-reason">Reason: ${esc(access.reason)}</p>` : ''}
      <p class="bb-hint">This page checks your status automatically. You can also check again.</p>
      <div class="bb-actions">
        <button type="button" class="btn btn-primary btn-sm" id="builderAccessRecheck">Check again</button>
        <a class="btn btn-secondary btn-sm" href="dashboard">Go to dashboard</a>
      </div>
    </div>`;
    document.body.appendChild(overlay);
    const recheck = overlay.querySelector('#builderAccessRecheck');
    if (recheck) {
      recheck.addEventListener('click', () => {
        recheck.disabled = true;
        recheck.textContent = 'Checking…';
        refreshBuilderAccess();
      });
    }
  } else if (status === 'restricted') {
    if (overlay) overlay.remove();
    if (banner) banner.remove();
    banner = document.createElement('div');
    banner.id = 'builderAccessBanner';
    banner.className = 'access-banner restricted builder-access-banner';
    banner.setAttribute('role', 'status');
    banner.innerHTML = `<div class="access-banner-inner"><span class="access-banner-ico" aria-hidden="true">🚫</span><div class="access-banner-text"><strong>Your account is restricted.</strong> Resume download is disabled. You can still edit your resume.${access.reason ? ` <span class="access-banner-reason">Reason: ${esc(access.reason)}</span>` : ''}</div></div>`;
    document.body.appendChild(banner);
  } else {
    if (banner) banner.remove();
    if (overlay) overlay.remove();
  }

  scheduleBuilderAccessCheck(access);
}

async function refreshBuilderAccess() {
  try {
    const access = await getMyAccess({ force: true });
    applyBuilderAccess(access);
  } catch (e) {}
}
refreshBuilderAccess();

// Print button: same gated flow as Download (free watermarked print, or paid clean
// print after admin approval; both open the browser print dialog / Save as PDF).
for (const id of ['printBtn', 'finishPrintBtn']) {
  const btn = document.getElementById(id);
  if (btn) btn.addEventListener('click', () => document.getElementById('downloadBtn')?.click());
}

/* ---------- CV score (review before the first download) ---------- */
// Jump to the part of the form that holds a failed check.
function gotoFix(target) {
  if (!target) return;
  const item = document.querySelector('#bcheckList [data-goto="' + target + '"]');
  if (item) { item.click(); return; }
  const card = document.querySelector('.sec-card[data-type="' + target + '"]');
  if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
}
let scoreJustShown = false;
const scoreBtn = document.getElementById('scoreBtn');
if (scoreBtn) {
  scoreBtn.addEventListener('click', async () => {
    flushSave();
    const report = scoreResume(state, template);
    // The card is shown on purpose, so the download must not ask again.
    scoreJustShown = true;
    const choice = await openScoreCard(report, { onEdit: gotoFix });
    if (choice === 'download') document.getElementById('downloadBtn').click();
  });
}

/* Free watermarked download, used by the first-CV guide (no payment step). */
window.__cvnovaFreeDownload = async () => {
  flushSave();
  saveGalleryNow(galleryPayload());
  if (!state.personal || !state.personal.photo) return false;
  const payload = {
    data: state, design, templateId: template.id,
    archetype: design.archetype || template.archetype,
    name: pendingName || (template.name + ' resume')
  };
  toast('Opening your free PDF with the CVNova watermark…', 'info');
  return exportResumePdf(payload, { watermark: true });
};

document.getElementById('downloadBtn').addEventListener('click', async () => {
  flushSave();
  saveGalleryNow(galleryPayload());
  // Photo is mandatory. Stop the download and point the user to the photo step.
  if (!state.personal || !state.personal.photo) {
    toast('Add your photo first — a photo is required on every CV.', 'error');
    const el = document.getElementById('photoInput');
    const det = el && el.closest('details');
    if (det) { det.open = true; det.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    return;
  }
  // First download: show the CV score once. The user can go on at any time.
  if (!scoreJustShown) {
    const go = await reviewBeforeDownload(state, template, {
      key: currentResumeId || template.id,
      onEdit: gotoFix
    });
    if (!go) return;
  }
  scoreJustShown = false;
  const payload = {
    data: state, design, templateId: template.id,
    archetype: design.archetype || template.archetype,
    name: pendingName || (template.name + ' resume')
  };
  const nameInput = document.getElementById('resumeName');
  const resumeName = pendingName || (nameInput && nameInput.value.trim()) ||
    ((state.personal && state.personal.fullName) ? state.personal.fullName + ' - Resume' : 'Resume');
  gatedDownload({
    resumeName,
    templateName: template.name,
    templateId: template.id,
    design: {
      archetype: design.archetype || template.archetype,
      font: design.font || '',
      photoShow: !!(design.photo && design.photo.show),
      extraSections: 0
    },
    quote: quote(template, design),
    onFree: () => {
      toast('Opening free PDF with CVNova watermark…', 'info');
      exportResumePdf(payload, { watermark: true });
    },
    onApproved: async (token) => {
      toast('Approved — opening clean A4 PDF (no watermark)…', 'success');
      const ok = await exportResumePdf(payload, { watermark: false, token });
      if (!ok) toast('Clean PDF locked — the download token was not accepted. Please try again.', 'error');
    }
  });
});

/* ---------- Mobile edit / live preview toggle ---------- */
const mobileViewToggle = document.getElementById('mobileViewToggle');
if (mobileViewToggle) {
  let editScrollY = 0;
  mobileViewToggle.addEventListener('click', () => {
    const wrap = document.querySelector('.builder-wrap');
    if (!wrap) return;
    // Read the scroll position BEFORE the editor is hidden (hiding clamps it).
    const keepScroll = window.scrollY;
    const on = wrap.classList.toggle('preview-mode');
    if (on) {
      // Remember where the user was editing, then show the CV from the top.
      editScrollY = keepScroll;
      mobileViewToggle.textContent = '✎ Edit CV';
      window.scrollTo(0, 0);
    } else {
      mobileViewToggle.textContent = '👁 Live preview';
      // Wait one frame so the editor is visible again before restoring scroll.
      requestAnimationFrame(() => window.scrollTo(0, editScrollY));
    }
    requestAnimationFrame(fitCvPreview);
  });
}

/* ---------- Target company banner ---------- */
const companyBanner = document.getElementById('companyBanner');

function renderCompanyBanner() {
  if (!companyBanner) return;
  if (!companyDef) { companyBanner.hidden = true; companyBanner.innerHTML = ''; return; }
  const g = sectorForCompany(companyDef);
  const recs = recommendedTemplatesForCompany(companyDef);
  companyBanner.hidden = false;
  companyBanner.innerHTML = `
    <div class="cb-text">
      <span class="cb-ico" aria-hidden="true">🎯</span>
      <div>
        <strong>CV for ${esc(companyDef.name)}</strong>
        <span>${esc(companyDef.industry)} · ${esc(companyDef.hq)} · Suggested roles: ${esc(g.roles.join(', '))}. Title, summary and skills are tuned for this company — edit any line.</span>
      </div>
    </div>
    <div class="cb-actions">
      <span class="cb-label">Recommended templates</span>
      ${recs.map(t => `<button type="button" class="cb-tpl${t.id === template.id ? ' active' : ''}" data-company-tpl="${esc(t.id)}">${esc(t.name)}</button>`).join('')}
      <a class="cb-link" href="companies">Change company</a>
    </div>`;
}

if (companyBanner) {
  companyBanner.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-company-tpl]');
    if (btn) applyTemplateSwitch(btn.dataset.companyTpl);
  });
}

const switchModal = document.getElementById('switchModal');
const switchGrid = document.getElementById('switchGrid');

document.getElementById('switchTemplateBtn').addEventListener('click', () => {
  const curNameEl = document.getElementById('switchCurrentName');
  if (curNameEl) curNameEl.textContent = template.name;
  const related = relatedTemplates(template, 12);
  switchGrid.innerHTML = related.map(t => `
    <article class="template-card" data-switch-tpl="${t.id}" tabindex="0" role="button" aria-label="Switch to ${t.name}">
      <div class="tpl-thumb" data-tpl-id="${t.id}">
        <span class="tpl-live-badge">Related</span>
        <span class="tpl-zoom-hint">Click to use this style</span>
      </div>
      <div class="template-info">
        <div><div class="name">${t.name}</div><div class="cat">${t.categoryLabel}</div></div>
        <span class="tpl-pop">★ ${t.popularity}</span>
      </div>
    </article>`).join('');
  switchModal.classList.add('open');
  requestAnimationFrame(() => hydrateTemplateThumbs(switchGrid));
});

function updateTemplateLabels() {
  const tplNameEl = document.getElementById('builderTemplateName');
  if (tplNameEl) tplNameEl.textContent = template.name + ' · ' + template.categoryLabel;
  renderResumeName();
}

const templateLang = (t) => (t && t.lang === 'bn' ? 'bn' : 'en');
/* Keep fixed CV labels (Contact, E-mail, Exam… / যোগাযোগ, ইমেইল…) in the CV's language.
   Custom labels the user typed are kept. */
function syncLabelsForTemplateLang(prevLang, nextLang) {
  if (prevLang === nextLang) return;
  const from = prevLang === 'bn' ? DEFAULT_LABELS_BN : DEFAULT_LABELS;
  const to = nextLang === 'bn' ? DEFAULT_LABELS_BN : DEFAULT_LABELS;
  const labels = { ...(state.labels || {}) };
  Object.keys(to).forEach(k => { if (!labels[k] || labels[k] === from[k]) labels[k] = to[k]; });
  state.labels = labels;
  syncLabelInputs();
}

function applyTemplateSwitch(id) {
  const nt = TEMPLATES.find(t => t.id === id);
  if (!nt) return;
  if (nt.id === template.id) { switchModal.classList.remove('open'); return; }
  const prevLang = templateLang(template);
  template = nt;
  design = designForTemplate(template);
  syncLabelsForTemplateLang(prevLang, templateLang(template));
  resetSurprise();
  pushHistory(true); syncDesignUI(); renderPreview(); scheduleSave();
  updateTemplateLabels();
  renderCompanyBanner();
  if (currentResumeId) {
    const rec = getResume(currentResumeId);
    if (rec) {
      rec.templateId = template.id;
      rec.category = template.category;
      rec.archetype = design.archetype;
      rec.design = design;
      rec.data = state;
      saveResume(rec);
    }
  }
  const url = new URL(location.href);
  url.searchParams.delete('t');
  if (currentResumeId) url.searchParams.set('r', currentResumeId);
  else url.searchParams.set('t', template.id);
  history.replaceState(null, '', url);
  switchModal.classList.remove('open');
  toast(`Switched to ${template.name} — your data is kept ✓`, 'success');
}

/* The first-CV guide picks a design through these two hooks. */
window.__cvnovaApplyTemplate = applyTemplateSwitch;
window.__cvnovaTemplate = () => ({ id: template.id, name: template.name });

switchGrid.addEventListener('click', e => {
  const card = e.target.closest('[data-switch-tpl]');
  if (card) applyTemplateSwitch(card.dataset.switchTpl);
});
switchGrid.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const card = e.target.closest('[data-switch-tpl]');
  if (!card || e.target !== card) return;
  e.preventDefault();
  applyTemplateSwitch(card.dataset.switchTpl);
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
    e.preventDefault(); undoDesign();
  }
  if (mod && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
    if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
    e.preventDefault(); redoDesign();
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
updateTemplateLabels();
renderCompanyBanner();
renderSectionsForm();
renderQuickLooks();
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
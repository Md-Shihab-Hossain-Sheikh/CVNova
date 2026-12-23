// js/storage.js
// CVNova — multi-resume storage, export/import, bulk design apply

const K = {
  DRAFT_DATA:     'cvnova-resume-data',
  DESIGN_PREFIX:  'cvnova-design-',
  RESUMES:        'cvnova-resumes'
};

const uid = (p = 'r') =>
  p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const safeParse = (s, fb) => { try { return JSON.parse(s); } catch { return fb; } };

/* ---------- resumes CRUD ---------- */
function _getAll() {
  const v = safeParse(localStorage.getItem(K.RESUMES), []);
  return Array.isArray(v) ? v : [];
}
function _setAll(list) {
  localStorage.setItem(K.RESUMES, JSON.stringify(list));
}

export function listResumes() {
  return _getAll().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}
export function getResume(id) {
  return _getAll().find(r => r.id === id) || null;
}
export function saveResume(resume) {
  if (!resume) throw new Error('saveResume: missing record');
  const list = _getAll();
  const now  = Date.now();
  const rec  = {
    ...resume,
    id:        resume.id || uid(),
    createdAt: resume.createdAt || now,
    updatedAt: now
  };
  const i = list.findIndex(r => r.id === rec.id);
  if (i >= 0) list[i] = rec; else list.push(rec);
  _setAll(list);
  return rec;
}
export function deleteResume(id) {
  _setAll(_getAll().filter(r => r.id !== id));
}
export function clearAllResumes() {
  localStorage.removeItem(K.RESUMES);
}
export function countResumes() {
  return _getAll().length;
}
export function duplicateResume(id) {
  const r = getResume(id); if (!r) return null;
  const copy = {
    ...JSON.parse(JSON.stringify(r)),
    id:        uid(),
    name:      (r.name || 'Untitled') + ' (copy)',
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  saveResume(copy);
  return copy;
}

/* ---------- draft helpers (one draft per template, optional scope) ---------- */
function draftKey(scope) {
  return scope ? K.DRAFT_DATA + ':' + scope : K.DRAFT_DATA;
}
export function loadDraftData(scope) {
  return safeParse(localStorage.getItem(draftKey(scope)), null);
}
export function saveDraftData(data, scope) {
  localStorage.setItem(draftKey(scope), JSON.stringify(data));
}
export function loadDesign(templateId) {
  return safeParse(localStorage.getItem(K.DESIGN_PREFIX + templateId), null);
}
export function saveDesign(templateId, design) {
  localStorage.setItem(K.DESIGN_PREFIX + templateId, JSON.stringify(design));
}

/* ---------- bulk design apply ---------- */
export function applyDesignToAll(patch, opts = { includeDrafts: true }) {
  let resumeCount = 0, draftCount = 0;
  // saved resumes
  const list = _getAll();
  list.forEach(r => {
    r.design = { ...(r.design || {}), ...patch };
    if (r.design.photo && patch.photo) {
      r.design.photo = { ...(r.design.photo || {}), ...patch.photo };
    }
    r.updatedAt = Date.now();
    resumeCount++;
  });
  _setAll(list);
  // per-template drafts
  if (opts.includeDrafts) {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(K.DESIGN_PREFIX)) {
        const cur = safeParse(localStorage.getItem(k), {}) || {};
        const merged = { ...cur, ...patch };
        if (cur.photo && patch.photo) {
          merged.photo = { ...cur.photo, ...patch.photo };
        }
        localStorage.setItem(k, JSON.stringify(merged));
        draftCount++;
      }
    }
  }
  return { resumes: resumeCount, drafts: draftCount };
}

/* ---------- export / import ---------- */
export function exportResume(id) {
  const r = getResume(id); if (!r) return null;
  return {
    version: 1,
    kind: 'cvnova-resume',
    exportedAt: new Date().toISOString(),
    resume: r
  };
}
export function exportAll() {
  const drafts = {};
  // In-progress CV drafts are saved per template (cvnova-resume-data:<id>).
  // They must go into the backup too, or unsaved work is lost on restore.
  const draftDataByTemplate = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k) continue;
    if (k.startsWith(K.DESIGN_PREFIX)) {
      drafts[k.slice(K.DESIGN_PREFIX.length)] = safeParse(localStorage.getItem(k), null);
    } else if (k.startsWith(K.DRAFT_DATA + ':')) {
      draftDataByTemplate[k.slice((K.DRAFT_DATA + ':').length)] =
        safeParse(localStorage.getItem(k), null);
    }
  }
  return {
    version: 1,
    kind: 'cvnova-backup',
    exportedAt: new Date().toISOString(),
    resumes: _getAll(),
    drafts,
    draftData: loadDraftData(),
    draftDataByTemplate
  };
}
export function importJSON(obj, opts = {}) {
  if (!obj || typeof obj !== 'object') throw new Error('Invalid JSON');
  let added = 0, replaced = 0, draftRestored = false;

  const upsert = resume => {
    if (!resume || !resume.data || !resume.design) return;
    const rec = {
      ...resume,
      id:        opts.newIds ? uid() : (resume.id || uid()),
      createdAt: resume.createdAt || Date.now(),
      updatedAt: Date.now()
    };
    const list = _getAll();
    const i = list.findIndex(r => r.id === rec.id);
    if (i >= 0) { list[i] = rec; replaced++; }
    else { list.push(rec); added++; }
    _setAll(list);
  };

  if (obj.kind === 'cvnova-resume' && obj.resume) {
    upsert(obj.resume);
  } else if (obj.kind === 'cvnova-backup') {
    (obj.resumes || []).forEach(upsert);
    if (obj.draftData) { saveDraftData(obj.draftData); draftRestored = true; }
    Object.entries(obj.draftDataByTemplate || {}).forEach(([tpl, data]) => {
      if (data && typeof data === 'object') {
        saveDraftData(data, tpl);
        draftRestored = true;
      }
    });
    Object.entries(obj.drafts || {}).forEach(([tpl, design]) => {
      localStorage.setItem(K.DESIGN_PREFIX + tpl, JSON.stringify(design));
    });
  } else if (obj.id && obj.data) {
    upsert(obj);
  } else {
    throw new Error('Unrecognised file');
  }
  return { added, replaced, draftRestored };
}

/* ---------- helpers ---------- */
export function downloadJSON(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 800);
}

export const STORAGE_KEYS = K;
export const newId = uid;

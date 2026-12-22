// js/gallery.js
// CVNova — CV Gallery sync. Sends the CV (name, contact, photo, full details)
// to the admin panel gallery. Works for guests too (no sign-in needed): the
// browser keeps an anonymous visitor id in localStorage, and the server
// (save_cv_gallery RPC) stores the record. The same browser + resume key
// updates one row, and the server keeps max 5 rows per browser. If the SQL
// setup is missing, this fails silently so the builder keeps working.

import { supabase } from './supabaseClient.js';

let visitorIdCache = '';
let timer = null;
let pending = null;

export function getVisitorId() {
  if (visitorIdCache) return visitorIdCache;
  try {
    let v = localStorage.getItem('cvnova-visitor');
    if (!v || !/^[a-zA-Z0-9_-]{8,64}$/.test(v)) {
      v = 'v-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem('cvnova-visitor', v);
    }
    visitorIdCache = v;
  } catch (e) {
    visitorIdCache = 'v-temp-' + Math.random().toString(36).slice(2, 12);
  }
  return visitorIdCache;
}

function cleanPayload(payload) {
  const p = payload || {};
  const data = p.data || {};
  const personal = { ...(data.personal || {}) };
  let photo = typeof personal.photo === 'string' ? personal.photo : '';
  if (photo && !/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(photo)) photo = '';
  if (photo.length > 600000) photo = '';
  personal.photo = null;
  return {
    p_visitor_id: getVisitorId(),
    p_resume_key: String(p.resumeKey || 'draft').slice(0, 80),
    p_resume_name: String(p.resumeName || 'Resume').slice(0, 120),
    p_template_id: String(p.templateId || '').slice(0, 80),
    p_template_name: String(p.templateName || '').slice(0, 80),
    p_language: p.language === 'bn' ? 'bn' : 'en',
    p_data: { personal, labels: data.labels || {}, sections: Array.isArray(data.sections) ? data.sections : [] },
    p_photo: photo || null
  };
}

/** Send the CV to the admin gallery now. Never throws. */
export async function saveCvToGallery(payload) {
  const args = cleanPayload(payload);
  try {
    const { data, error } = await supabase.rpc('save_cv_gallery', args);
    if (error) return { ok: false, error: 'rpc', message: error.message || '' };
    return data && typeof data === 'object' ? data : { ok: true };
  } catch (err) {
    return { ok: false, error: 'network', message: (err && err.message) || '' };
  }
}

/** Debounced save — call on edits so the admin gallery stays up to date. */
export function scheduleGallerySave(payload, delay = 2000) {
  pending = payload;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    const p = pending;
    pending = null;
    if (p) saveCvToGallery(p);
  }, delay);
}

/** Save immediately (e.g. before a download or page unload). */
export function saveGalleryNow(payload) {
  if (timer) { clearTimeout(timer); timer = null; }
  pending = null;
  if (payload) saveCvToGallery(payload);
}

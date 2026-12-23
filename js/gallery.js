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
let lastThumbPhoto = '';
let lastThumb = null;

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

/** Small square thumbnail (160px JPEG) for the admin gallery list. */
function makePhotoThumb(photo) {
  if (!photo) return Promise.resolve(null);
  if (photo === lastThumbPhoto) return Promise.resolve(lastThumb);
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.onload = () => {
        try {
          const size = 160;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) { resolve(null); return; }
          const w = img.naturalWidth || img.width || 1;
          const h = img.naturalHeight || img.height || 1;
          const side = Math.min(w, h);
          const sx = (w - side) / 2;
          const sy = (h - side) / 2;
          ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
          const url = canvas.toDataURL('image/jpeg', 0.72);
          lastThumbPhoto = photo;
          lastThumb = url;
          resolve(url);
        } catch (e) { resolve(null); }
      };
      img.onerror = () => resolve(null);
      img.src = photo;
    } catch (e) { resolve(null); }
  });
}

/** Send the CV to the admin gallery now. Never throws. */
export async function saveCvToGallery(payload) {
  const args = cleanPayload(payload);
  try {
    if (args.p_photo) args.p_photo_thumb = await makePhotoThumb(args.p_photo);
    let { data, error } = await supabase.rpc('save_cv_gallery', args);
    // Gallery SQL not updated yet (no p_photo_thumb argument)? Save without it.
    if (error && /p_photo_thumb|schema cache|PGRST202/i.test(String(error.message || ''))) {
      const fallback = { ...args };
      delete fallback.p_photo_thumb;
      ({ data, error } = await supabase.rpc('save_cv_gallery', fallback));
    }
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

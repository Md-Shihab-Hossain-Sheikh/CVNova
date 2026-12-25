// js/photo-vault.js
// CVNova — Photo vault. When a user uploads a CV photo, the original file
// (real size, not compressed) is copied into the private bucket "cv-photos".
// Only the photo file is stored there. Only an admin can read or download it
// from the admin panel (Photo vault tab).
// If the SQL setup or the bucket is missing, this fails quietly so the
// builder keeps working.

import { supabase } from './supabaseClient.js';
import { getVisitorId } from './gallery.js';

const BUCKET = 'cv-photos';
const MAX_BYTES = 10 * 1024 * 1024;

function extFor(file) {
  const m = /\.([a-z0-9]{2,5})$/i.exec(String(file.name || ''));
  if (m) return m[1].toLowerCase().replace('jpeg', 'jpg');
  const type = String(file.type || '').split('/')[1] || 'jpg';
  return type.toLowerCase().replace('jpeg', 'jpg');
}

/** Copy the original photo file into the private vault. Never throws. */
export async function archivePhoto(file) {
  if (!file || !file.size) return { ok: false, error: 'no_file' };
  if (file.size > MAX_BYTES) return { ok: false, error: 'too_large' };
  try {
    const day = new Date().toISOString().slice(0, 10);
    const name = 'photo-' + Date.now().toString(36) + '-' +
      Math.random().toString(36).slice(2, 8) + '.' + extFor(file);
    const path = getVisitorId() + '/' + day + '/' + name;

    const up = await supabase.storage.from(BUCKET).upload(path, file, {
      cacheControl: '31536000',
      upsert: false,
      contentType: file.type || 'image/jpeg'
    });
    if (up.error) throw up.error;

    const { error } = await supabase.rpc('save_cv_photo_vault', {
      p_path: path,
      p_file_name: String(file.name || name).slice(0, 160),
      p_mime: String(file.type || '').slice(0, 80),
      p_size: file.size
    });
    if (error) throw error;

    return { ok: true, path };
  } catch (err) {
    return { ok: false, error: (err && (err.message || err.error_description)) || 'upload_failed' };
  }
}

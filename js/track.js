// js/track.js
// CVNova — visitor tracking. Saves each page visit (IP, city, country, page)
// to Supabase through the log_visit RPC. Guests and signed-in users are both
// tracked. The site is static, so the public IP comes from a free IP lookup
// (ipwho.is, with api.ipify.org as a fallback) and is cached in the browser.
// Never throws; if the SQL setup is missing, tracking fails silently.

import { supabase } from './supabaseClient.js';
import { getVisitorId } from './gallery.js';

const GEO_KEY = 'cvnova-geo-v1';
const GEO_MAX_AGE = 12 * 3600 * 1000; // 12 hours
let geoPromise = null;

function readGeoCache() {
  try {
    const raw = localStorage.getItem(GEO_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (!v || typeof v !== 'object') return null;
    if (!v.at || Date.now() - v.at > GEO_MAX_AGE) return null;
    return v;
  } catch (e) { return null; }
}

function writeGeoCache(geo) {
  try { localStorage.setItem(GEO_KEY, JSON.stringify({ ...geo, at: Date.now() })); } catch (e) {}
}

async function fetchJson(url, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/** Public IP + rough location. Cached for 12 hours. Never throws. */
export async function getGeo() {
  if (geoPromise) return geoPromise;
  const cached = readGeoCache();
  if (cached) {
    geoPromise = Promise.resolve(cached);
    return geoPromise;
  }
  geoPromise = (async () => {
    let geo = { ip: '', city: '', region: '', country: '', isp: '' };
    const first = await fetchJson(
      'https://ipwho.is/?fields=ip,success,city,region,country,connection',
      4500
    );
    if (first && first.success !== false && first.ip) {
      geo = {
        ip: String(first.ip || ''),
        city: String(first.city || ''),
        region: String(first.region || ''),
        country: String(first.country || ''),
        isp: String((first.connection && first.connection.isp) || '')
      };
    } else {
      const second = await fetchJson('https://api.ipify.org?format=json', 4500);
      if (second && second.ip) geo.ip = String(second.ip || '');
    }
    if (geo.ip) writeGeoCache(geo);
    return geo;
  })();
  return geoPromise;
}

function currentPagePath() {
  const p = (window.location.pathname || '/')
    .replace(/^\/CVNova\//, '/')
    .replace(/\/index\.html?$/i, '/')
    .replace(/\.html?$/i, '');
  return (p || '/') + (window.location.search || '');
}

/** Log one page visit. Safe to call on every page load. */
export async function trackPageView() {
  try {
    const visitorId = getVisitorId();
    const geo = await getGeo();
    const payload = {
      p_visitor_id: visitorId,
      p_page: currentPagePath().slice(0, 160),
      p_referrer: document.referrer ? String(document.referrer).slice(0, 300) : null,
      p_ip: geo.ip || null,
      p_city: geo.city || null,
      p_region: geo.region || null,
      p_country: geo.country || null,
      p_isp: geo.isp || null,
      p_user_agent: String(navigator.userAgent || '').slice(0, 300)
    };
    const { error } = await supabase.rpc('log_visit', payload);
    if (error) return { ok: false };
    return { ok: true };
  } catch (err) {
    return { ok: false };
  }
}

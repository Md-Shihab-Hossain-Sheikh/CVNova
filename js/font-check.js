// js/font-check.js
// Detects whether a font is actually available (local or web-loaded).

export function isFontAvailable(name) {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const sample = 'বাংলা abcdefghijklmnopqrstuvwxyz 0123456789';
    ctx.font = '72px monospace';
    const base = ctx.measureText(sample).width;
    ctx.font = `72px "${name}", monospace`;
    const w = ctx.measureText(sample).width;
    return Math.abs(w - base) > 0.5;
  } catch { return false; }
}

export const LOCAL_BANGLA_FONTS = [
  'Bijoy Bayanno', 'BijoyBayanno',
  'Kalpurush', 'SolaimanLipi', 'Solaiman Lipi', 'Nikosh'
];

export function anyLocalBanglaAvailable() {
  return LOCAL_BANGLA_FONTS.some(n => isFontAvailable(n));
}
// js/letter-pdf.js
// CVNova — A4 PDF for appointment letters and application letters.
// Both letters are paid, so the clean PDF (no watermark) is only built after
// the server redeems the one-time download token (issued by complete_download
// after payment; application letters are auto-approved, appointment letters
// need admin approval).

import { renderLetterHtml } from './letters-render.js';
import { redeemDownloadToken } from './access.js';
import { openPrintFrame } from './pdf-export.js';
import { a4FitScript } from './page-fit.js';

const FONT_LINK = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700&family=Source+Sans+3:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700;800&family=Merriweather:wght@400;700&family=Lora:wght@400;500;600;700&family=Libre+Baskerville:wght@400;700&family=Cormorant+Garamond:wght@400;500;600;700&family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@400;500;600;700&family=Baloo+Da+2:wght@400;500;600;700&family=Anek+Bangla:wght@400;500;600;700&family=Tiro+Bangla&display=swap';

const escAttr = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function buildLetterPdfHtml(t, data, accent = '') {
  const cssHref = new URL('css/letters.css', window.location.href).href;
  const styleCssHref = new URL('css/letter-style.css', window.location.href).href;
  const accentCss = accent
    ? `<style>.lt-pdf-root .lt-doc{--lt-accent:${escAttr(accent)};}</style>`
    : '';
  const fontsCss = new URL('css/fonts.css', window.location.href).href;
  const title = escAttr(t.name || 'Letter');
  const inner = renderLetterHtml(t, data);
  return `<!DOCTYPE html>
<html lang="${t.lang === 'bn' ? 'bn' : 'en'}">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<link rel="stylesheet" href="${FONT_LINK}" />
<link rel="stylesheet" href="${fontsCss}" />
<link rel="stylesheet" href="${cssHref}" />
<link rel="stylesheet" href="${styleCssHref}" />
${accentCss}
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #ffffff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  @media print { html, body { height: auto !important; min-height: 0 !important; overflow: hidden !important; } }
  .lt-pdf-root { width: 210mm; margin: 0 auto; }
  .lt-pdf-root .lt-doc { box-shadow: none !important; margin: 0 !important; min-height: 296.5mm !important; }
  @media screen { body { background: #eef2f7; padding: 16px 0; } }
</style>
</head>
<body>
<div class="lt-pdf-root${accent ? ' lt-accented' : ''}">${inner}</div>
${a4FitScript('.lt-pdf-root')}
</body>
</html>`;
}

/**
 * Build the clean PDF for a paid letter after redeeming the server token.
 * No token or a rejected token means no PDF opens (returns false).
 * @returns {Promise<boolean>}
 */
export async function exportLetterPdf(template, data, { token = '', accent = '' } = {}) {
  if (!template || !token) return false;
  const res = await redeemDownloadToken(token);
  if (!res || !res.ok) {
    console.warn('Letter PDF blocked: token rejected', res && res.error);
    return false;
  }
  let html = '';
  try { html = buildLetterPdfHtml(template, data, accent); } catch (err) { console.error('Letter PDF build error:', err); }
  if (!html) return false;
  return openPrintFrame(html);
}

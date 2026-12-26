// js/pdf-export.js
// CVNova — A4 PDF export. Renders the resume with the same renderer as the
// builder inside a hidden print frame and opens the browser's "Save as PDF"
// dialog (A4, no margins). Works from the builder and from Settings.
//
// Free downloads are ALWAYS watermarked. A clean (no watermark) PDF can only
// be opened with a one-time token from the server (issued by complete_download
// after the admin approves the paid request, consumed by redeem_download_token).
// No token, or a used/expired token, means no clean PDF.

import { renderArchetype } from './renderers.js';
import { resolveResumeDesign, designCssVars } from './template-preview.js';
import { redeemDownloadToken } from './access.js';
import { a4FitScript } from './page-fit.js';

const FONT_LINK = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=Source+Sans+3:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700&family=Manrope:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700;800&family=Merriweather:wght@400;700&family=Lora:wght@400;500;600;700&family=Cormorant+Garamond:wght@400;500;600;700&family=Libre+Baskerville:wght@400;700&family=Roboto+Slab:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@400;500;600;700&family=Baloo+Da+2:wght@400;500;600;700&family=Anek+Bangla:wght@400;500;600;700&family=Tiro+Bangla&display=swap';

const escAttr = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Real text watermark across the page. Every CV is fitted to ONE A4 page
// (297 mm tall), so 8 rows every 38 mm cover the whole page. More rows made
// the browser print extra blank pages, so keep this small.
function watermarkHtml() {
  let spans = '';
  const ROWS = 8;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < 3; c++) {
      const top = 6 + r * 38 + (c === 1 ? 8 : 0);
      const left = -10 + c * 38 + (r % 2 ? 7 : 0);
      spans += `<span style="top:${top}mm;left:${left}%">CVNova by Shihab</span>`;
    }
  }
  return `<div class="cvnova-watermark" aria-hidden="true">${spans}</div>
    <div class="cvnova-watermark-foot" aria-hidden="true">Free CV — CVNova by Shihab</div>`;
}

/**
 * Full printable HTML document for one resume record.
 * Internal on purpose: callers go through exportResumePdf(), which checks the
 * server token before a clean (watermark-free) document is built.
 */
export function buildResumeHtml(resume, { watermark = true } = {}) {
  const { template, design, state } = resolveResumeDesign(resume);
  if (!state) return '';
  const inner = renderArchetype(design.archetype || template.archetype, state, design, template);
  const vars = Object.entries(designCssVars(design))
    .map(([k, v]) => `${k}:${escAttr(v)}`).join(';');
  const cssHref = new URL('css/cv-archetypes.css', window.location.href).href;
  const fontsHref = new URL('css/fonts.css', window.location.href).href;
  const title = escAttr(resume.name || (state.personal && state.personal.fullName) || 'Resume');
  const useWatermark = watermark !== false;
  return `<!DOCTYPE html>
<html lang="${template.lang === 'bn' ? 'bn' : 'en'}">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<link rel="stylesheet" href="${FONT_LINK}" />
<link rel="stylesheet" href="${fontsHref}" />
<link rel="stylesheet" href="${cssHref}" />
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #ffffff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { position: relative; }
  @media print { html, body { height: auto !important; min-height: 0 !important; overflow: hidden !important; } }
  /* Keep 8 mm clear at the bottom so the watermark footer never covers CV text. */
  .resume-print-root { width: 210mm; margin: 0 auto; padding-bottom: 8mm; }
  .resume-print-root .cv-archetype {
    width: 100% !important;
    min-height: 288mm;
    border-radius: 0 !important;
    box-shadow: none !important;
    font-size: var(--rp-fs, 14px);
  }
  @media screen { body { background: #eef2f7; padding: 16px 0; } }
  ${useWatermark ? `
  .cvnova-watermark { position: absolute; top: 0; left: 0; right: 0; bottom: 0; z-index: 9999; pointer-events: none; overflow: hidden; }
  .cvnova-watermark span { position: absolute; font-family: Inter, Arial, sans-serif; font-weight: 800; font-size: 30px; line-height: 1; color: rgba(15, 23, 42, 0.11); transform: rotate(-32deg); white-space: nowrap; letter-spacing: 0.04em; }
  .cvnova-watermark-foot { position: fixed; left: 0; right: 0; bottom: 0; z-index: 10000; padding: 5px 0; text-align: center; font-family: Inter, Arial, sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: rgba(15, 23, 42, 0.55); background: rgba(255, 255, 255, 0.82); border-top: 1px solid rgba(15, 23, 42, 0.18); pointer-events: none; }` : ''}
</style>
</head>
<body>
${useWatermark ? watermarkHtml() : ''}
<div class="resume-print-root" style="${vars}">${inner}</div>
${a4FitScript('.resume-print-root')}
</body>
</html>`;
}

export function openPrintFrame(html) {
  return new Promise((resolve) => {
    const old = document.getElementById('cvnovaPrintFrame');
    if (old) old.remove();

    const frame = document.createElement('iframe');
    frame.id = 'cvnovaPrintFrame';
    frame.title = 'Resume PDF';
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:1024px;height:1400px;border:0;opacity:0;pointer-events:none;';
    let printed = false;
    const runFit = () => {
      try {
        const win = frame.contentWindow;
        if (win && typeof win.__cvA4Fit === 'function') win.__cvA4Fit();
      } catch (e) {}
    };
    const printNow = () => {
      if (printed) return;
      printed = true;
      runFit();
      setTimeout(() => {
        runFit();
        try {
          const win = frame.contentWindow;
          win.focus();
          win.print();
        } catch (err) {
          console.error('Print error:', err);
        }
        // Remove the hidden print frame after the dialog closes (print()
        // blocks while the dialog is open in most browsers).
        setTimeout(() => { try { frame.remove(); } catch (e) {} }, 1200);
        resolve(true);
      }, 180);
    };
    frame.onload = () => {
      const doc = frame.contentDocument;
      const fonts = doc && doc.fonts;
      if (fonts && fonts.ready) fonts.ready.then(() => { runFit(); printNow(); }).catch(printNow);
      else printNow();
    };
    document.body.appendChild(frame);
    frame.srcdoc = html;
    setTimeout(() => { if (!printed) printNow(); }, 2500);
  });
}

/**
 * Open the A4 print dialog (Save as PDF) for a resume record or an
 * ad-hoc object { data, design, templateId, archetype, name }.
 *
 * Free download: exportResumePdf(resume) — always watermarked.
 * Paid download: exportResumePdf(resume, { watermark: false, token })
 *   — the token must come from the server (complete_download) and is redeemed
 *   here, once. If the server rejects the token, no PDF opens and it returns false.
 *
 * @returns {Promise<boolean>} true when the print dialog opened.
 */
export async function exportResumePdf(resume, { watermark = true, token = '' } = {}) {
  let clean = false;
  if (watermark === false) {
    if (!token) {
      console.warn('Clean PDF blocked: no download token.');
      return false;
    }
    const res = await redeemDownloadToken(token);
    if (!res || !res.ok) {
      console.warn('Clean PDF blocked: token rejected', res && res.error);
      return false;
    }
    clean = true;
  }

  let html = '';
  try { html = buildResumeHtml(resume, { watermark: !clean }); } catch (err) { console.error('PDF build error:', err); }
  if (!html) return false;
  return openPrintFrame(html);
}

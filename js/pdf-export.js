// js/pdf-export.js
// CVNova — A4 PDF export. Renders the resume with the same renderer as the
// builder inside a hidden print frame and opens the browser's "Save as PDF"
// dialog (A4, no margins). Works from the builder and from Settings.

import { renderArchetype } from './renderers.js';
import { resolveResumeDesign, designCssVars } from './template-preview.js';

const FONT_LINK = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=Source+Sans+3:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700&family=Manrope:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700;800&family=Merriweather:wght@400;700&family=Lora:wght@400;500;600;700&family=Cormorant+Garamond:wght@400;500;600;700&family=Libre+Baskerville:wght@400;700&family=Roboto+Slab:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@400;500;600;700&family=Baloo+Da+2:wght@400;500;600;700&family=Anek+Bangla:wght@400;500;600;700&family=Tiro+Bangla&display=swap';

const escAttr = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Full printable HTML document for one resume record. */
export function buildResumeHtml(resume) {
  const { template, design, state } = resolveResumeDesign(resume);
  if (!state) return '';
  const inner = renderArchetype(design.archetype || template.archetype, state, design, template);
  const vars = Object.entries(designCssVars(design))
    .map(([k, v]) => `${k}:${escAttr(v)}`).join(';');
  const cssHref = new URL('css/cv-archetypes.css', window.location.href).href;
  const fontsHref = new URL('css/fonts.css', window.location.href).href;
  const title = escAttr(resume.name || (state.personal && state.personal.fullName) || 'Resume');
  return `<!DOCTYPE html>
<html lang="en">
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
  .resume-print-root { width: 210mm; margin: 0 auto; }
  .resume-print-root .cv-archetype {
    width: 100% !important;
    min-height: 297mm;
    border-radius: 0 !important;
    box-shadow: none !important;
    font-size: var(--rp-fs, 14px);
  }
  @media screen { body { background: #eef2f7; padding: 16px 0; } }
</style>
</head>
<body>
<div class="resume-print-root" style="${vars}">${inner}</div>
</body>
</html>`;
}

/**
 * Open the A4 print dialog (Save as PDF) for a resume record or an
 * ad-hoc object { data, design, templateId, archetype, name }.
 */
export function exportResumePdf(resume) {
  return new Promise((resolve) => {
    let html = '';
    try { html = buildResumeHtml(resume); } catch (err) { console.error('PDF build error:', err); }
    if (!html) { resolve(false); return; }

    const old = document.getElementById('cvnovaPrintFrame');
    if (old) old.remove();

    const frame = document.createElement('iframe');
    frame.id = 'cvnovaPrintFrame';
    frame.title = 'Resume PDF';
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:1024px;height:1400px;border:0;opacity:0;pointer-events:none;';
    let printed = false;
    const printNow = () => {
      if (printed) return;
      printed = true;
      setTimeout(() => {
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
      }, 150);
    };
    frame.onload = () => {
      const doc = frame.contentDocument;
      const fonts = doc && doc.fonts;
      if (fonts && fonts.ready) fonts.ready.then(printNow).catch(printNow);
      else printNow();
    };
    document.body.appendChild(frame);
    frame.srcdoc = html;
    setTimeout(() => { if (!printed) printNow(); }, 2500);
  });
}

// js/page-fit.js
// CVNova — makes a CV or letter fit on ONE A4 page (210 × 297 mm).
// If the content is longer than one page, the paper is scaled down a little
// (and made wider before scaling) so it always stays inside one A4 page.

export const A4_RATIO = 297 / 210;

/** Scale `el` so its content fits in a page box of `width` × `height` px. */
export function fitToA4(el, { width = 0, height = 0, minScale = 0.2 } = {}) {
  if (!el) return 1;
  const pageW = width || el.parentElement?.clientWidth || 794;
  const pageH = height || Math.round(pageW * A4_RATIO);

  el.style.transform = 'none';
  el.style.transformOrigin = 'top left';
  el.style.width = '';

  const natural = el.scrollHeight || el.offsetHeight || 0;
  if (natural <= pageH + 0.5) return 1;

  let k = pageH / natural;
  for (let i = 0; i < 8; i++) {
    if (k < minScale) k = minScale;
    el.style.width = (pageW / k) + 'px';
    el.style.transform = `scale(${k})`;
    const h = el.scrollHeight || el.offsetHeight || 0;
    if (h * k <= pageH + 0.5) break;
    const next = k * (pageH / (h * k)) * 0.998;
    k = next < k ? next : k * 0.985;
    if (k <= minScale) {
      k = minScale;
      el.style.width = (pageW / k) + 'px';
      el.style.transform = `scale(${k})`;
      break;
    }
  }
  return k;
}

/**
 * Self-contained script for the print/PDF documents (iframe).
 * Wraps the paper in a fixed A4 box and scales it down to fit one page.
 * Exposes window.__cvA4Fit() so the print code can run it after fonts load.
 */
export function a4FitScript(selector, { minScale = 0.2 } = {}) {
  return `<script>
(function () {
  var SEL = ${JSON.stringify(selector)};
  var MIN = ${Number(minScale) || 0.2};
  window.__cvA4Fit = function () {
    var el = document.querySelector(SEL);
    if (!el || !el.parentNode) return;
    var probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;left:-9999px;top:0;width:210mm;height:297mm;padding:0;margin:0;border:0;';
    document.body.appendChild(probe);
    var pageW = probe.offsetWidth || 794;
    var pageH = (probe.offsetHeight || 1122) - 2;
    probe.remove();

    var wrap = el.parentElement;
    if (!wrap.classList || !wrap.classList.contains('cv-a4-page')) {
      wrap = document.createElement('div');
      wrap.className = 'cv-a4-page';
      el.parentNode.insertBefore(wrap, el);
      wrap.appendChild(el);
    }
    wrap.style.cssText = 'position:relative;overflow:hidden;margin:0 auto;padding:0;box-sizing:border-box;width:' + pageW + 'px;height:' + pageH + 'px;';

    el.style.transform = 'none';
    el.style.transformOrigin = 'top left';
    el.style.width = '';

    var natural = el.scrollHeight || el.offsetHeight || 0;
    if (natural <= pageH + 0.5) return;

    var k = pageH / natural;
    for (var i = 0; i < 8; i++) {
      if (k < MIN) k = MIN;
      el.style.width = (pageW / k) + 'px';
      el.style.transform = 'scale(' + k + ')';
      var h = el.scrollHeight || el.offsetHeight || 0;
      if (h * k <= pageH + 0.5) break;
      var next = k * (pageH / (h * k)) * 0.998;
      k = next < k ? next : k * 0.985;
      if (k <= MIN) {
        k = MIN;
        el.style.width = (pageW / k) + 'px';
        el.style.transform = 'scale(' + k + ')';
        break;
      }
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { window.__cvA4Fit(); });
  else window.__cvA4Fit();
  // Re-fit at the exact moment the print dialog builds the pages, so the paper
  // stays on ONE A4 page even if fonts or print styles changed the layout.
  window.addEventListener('beforeprint', function () { window.__cvA4Fit(); });
})();
<\/script>`;
}

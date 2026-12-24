// js/letter-fit.js
// CVNova — keep the live letter preview inside its column on phones.
// The letter builder keeps the paper at least 240px wide. In the small phone
// preview column that is too wide, so we scale the stage down to fit.
(function () {
  'use strict';

  function fit() {
    var stage = document.getElementById('letterPreviewStage');
    if (!stage) return;
    var frame = stage.parentElement;
    if (!frame) return;
    stage.style.zoom = '';
    var w = stage.offsetWidth;
    var fw = frame.clientWidth;
    if (w > fw + 1 && fw > 60) {
      stage.style.zoom = Math.max(0.12, fw / w).toFixed(3);
    }
  }

  function boot() {
    var stage = document.getElementById('letterPreviewStage');
    if (!stage) return;
    fit();
    window.addEventListener('resize', function () { setTimeout(fit, 150); });
    if ('MutationObserver' in window) {
      var queued = false;
      new MutationObserver(function () {
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () { queued = false; fit(); });
      }).observe(stage, { childList: true });
    }
    [300, 900, 1800].forEach(function (t) { setTimeout(fit, t); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

// js/windowed-grid.js
// CVNova — windowed grid. A long list keeps one stable cell per item, but only
// the cells near the viewport hold real content. Cells far above or below are
// swapped for light placeholders (same size, so scrolling never jumps) and are
// mounted again when they scroll back into view.

const NEAR_MARGIN = '400px 0px';
const FAR_MARGIN = '1000px 0px';

/**
 * @param {HTMLElement} container  grid element (CSS grid)
 * @param {object} opts
 *   renderItem(item, i)      → HTML string for a real card
 *   placeholderItem(item, i) → HTML string for the light placeholder
 *   onMount(cell, item, i)   → called after a real card is inserted
 */
export function createWindowedGrid(container, {
  renderItem,
  placeholderItem,
  onMount,
  nearMargin = NEAR_MARGIN,
  farMargin = FAR_MARGIN
} = {}) {
  if (!container) throw new Error('createWindowedGrid: container is required');
  if (typeof renderItem !== 'function' || typeof placeholderItem !== 'function') {
    throw new Error('createWindowedGrid: renderItem and placeholderItem are required');
  }

  const hasIO = typeof window.IntersectionObserver === 'function';
  const nearObs = hasIO ? new IntersectionObserver(onNear, { rootMargin: nearMargin, threshold: 0 }) : null;
  const farObs = hasIO ? new IntersectionObserver(onFar, { rootMargin: farMargin, threshold: 0 }) : null;

  let items = [];
  let cells = [];
  const mounted = new Set();

  function mount(cell) {
    if (cell.dataset.mounted === '1') return;
    const i = Number(cell.dataset.i);
    cell.dataset.mounted = '1';
    cell.style.height = '';
    cell.innerHTML = renderItem(items[i], i);
    mounted.add(i);
    try { if (typeof onMount === 'function') onMount(cell, items[i], i); } catch (e) { console.error(e); }
  }

  function unmount(cell) {
    if (cell.dataset.mounted !== '1') return;
    const i = Number(cell.dataset.i);
    const h = cell.offsetHeight;
    cell.dataset.mounted = '0';
    mounted.delete(i);
    if (h) cell.style.height = h + 'px';
    cell.innerHTML = placeholderItem(items[i], i);
  }

  function onNear(entries) {
    for (const en of entries) if (en.isIntersecting) mount(en.target);
  }

  function onFar(entries) {
    for (const en of entries) if (!en.isIntersecting) unmount(en.target);
  }

  function setItems(list) {
    items = Array.isArray(list) ? list : [];
    if (nearObs) nearObs.disconnect();
    if (farObs) farObs.disconnect();
    mounted.clear();
    cells = [];
    container.innerHTML = '';
    if (!items.length) return;

    const frag = document.createDocumentFragment();
    items.forEach((item, i) => {
      const cell = document.createElement('div');
      cell.className = 'vg-cell';
      cell.dataset.i = String(i);
      cell.dataset.mounted = '0';
      cell.innerHTML = placeholderItem(item, i);
      frag.appendChild(cell);
      cells.push(cell);
    });
    container.appendChild(frag);

    if (!hasIO) { cells.forEach(mount); return; }
    cells.forEach((c) => { nearObs.observe(c); farObs.observe(c); });
  }

  let resizeTimer = null;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // Clear captured heights so placeholders size naturally in the new columns.
      cells.forEach((c) => { c.style.height = ''; });
      mounted.forEach((i) => {
        const cell = cells[i];
        if (cell) { try { if (typeof onMount === 'function') onMount(cell, items[i], i); } catch (e) {} }
      });
    }, 150);
  }
  window.addEventListener('resize', onResize);

  function destroy() {
    if (nearObs) nearObs.disconnect();
    if (farObs) farObs.disconnect();
    window.removeEventListener('resize', onResize);
    container.innerHTML = '';
    items = []; cells = []; mounted.clear();
  }

  return {
    setItems,
    destroy,
    count: () => ({ total: items.length, mounted: mounted.size })
  };
}

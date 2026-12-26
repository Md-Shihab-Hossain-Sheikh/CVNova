// js/activity.js
// CVNova — History. It records what the visitor opened (CV template, letter)
// and when they edited, so the History page can show "what, date, time".
// The list is kept in this browser only. No server is needed.

const KEY = 'cvnova-history-v1';
const MAX = 400;

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  } catch {
    // A full storage must not break the page.
  }
}

/** Add one history entry. Newest first. */
export function logEvent(event) {
  const row = {
    at: new Date().toISOString(),
    kind: event.kind === 'letter' ? 'letter' : 'cv',
    action: String(event.action || 'Opened').slice(0, 60),
    title: String(event.title || '').slice(0, 90),
    href: String(event.href || '').slice(0, 200)
  };
  const list = read();
  // The same click in the same second is one entry.
  const top = list[0];
  if (top && top.action === row.action && top.title === row.title && Math.abs(new Date(top.at) - new Date(row.at)) < 1200) return;
  list.unshift(row);
  write(list);
  try {
    window.dispatchEvent(new CustomEvent('cvnova:history', { detail: row }));
  } catch {}
}

export function listEvents() {
  return read();
}

export function clearHistory() {
  write([]);
  try {
    window.dispatchEvent(new CustomEvent('cvnova:history', { detail: { cleared: true } }));
  } catch {}
}

/** The heading of the card the link sits in, e.g. the CV name. */
function cardTitle(a) {
  const card = a.closest('.tpl-card, .tpl-card-wrap, .letter-card, .letter-tile, article, li');
  if (!card) return '';
  const head = card.querySelector('h1, h2, h3, h4, .tpl-name, .tpl-heading, .card-title');
  return head ? head.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) : '';
}

function shortHref(url, file) {
  const q = url.searchParams.get('t') || url.searchParams.get('id') || url.searchParams.get('type');
  return q ? file + '?' + (url.searchParams.get('t') ? 't=' : 'id=') + q : file;
}

/** Record link clicks: opening a CV template, a letter, the builder. */
function watchClicks() {
  document.addEventListener(
    'click',
    (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:')) return;
      let url;
      try {
        url = new URL(href, location.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin) return;
      const file = url.pathname.split('/').pop() || '';
      const t = url.searchParams.get('t');

      if (/^builder/.test(file)) {
        logEvent({
          kind: 'cv',
          action: t ? 'Opened a CV template' : 'Opened the CV builder',
          title: cardTitle(a) || (t ? 'Template ' + t : 'Resume Builder'),
          href: shortHref(url, file)
        });
        return;
      }
      if (/^letter-builder/.test(file)) {
        logEvent({
          kind: 'letter',
          action: 'Opened a letter',
          title: cardTitle(a) || 'Letter',
          href: shortHref(url, file)
        });
        return;
      }
      if (/^letters(\.html)?$/.test(file)) {
        logEvent({ kind: 'letter', action: 'Opened the letters page', title: 'Letters & Applications', href: file });
      }
    },
    true
  );
}

/** Record editing and downloads inside the CV and letter builders. */
function watchEdits() {
  const form = document.querySelector('.builder-form') || document.querySelector('#letterForm');
  if (!form) return;
  const isLetter = form.id === 'letterForm';
  const t = new URLSearchParams(location.search).get('t');
  let timer = null;
  let last = 0;

  form.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const now = Date.now();
      if (now - last < 60000) return; // one "edited" entry per minute
      last = now;
      logEvent({
        kind: isLetter ? 'letter' : 'cv',
        action: isLetter ? 'Edited a letter' : 'Edited a CV',
        title: t ? 'Template ' + t : isLetter ? 'Letter' : 'Resume',
        href: (location.pathname.split('/').pop() || '') + location.search
      });
    }, 4000);
  });

  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('button, a') : null;
    if (!btn) return;
    const text = (btn.textContent || '').trim();
    if (!/^(⬇\s*)?(Download PDF|ডাউনলোড|পিডিএফ)/i.test(text)) return;
    logEvent({
      kind: isLetter ? 'letter' : 'cv',
      action: isLetter ? 'Downloaded a letter PDF' : 'Downloaded a CV PDF',
      title: t ? 'Template ' + t : isLetter ? 'Letter' : 'Resume',
      href: (location.pathname.split('/').pop() || '') + location.search
    });
  });
}

/* ---------------- History page ---------------- */

function dayLabel(date) {
  const today = new Date();
  const d = new Date(date);
  const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(today) - start(d)) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

function timeLabel(date) {
  return new Date(date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function initHistoryPage() {
  const host = document.getElementById('historyList');
  if (!host) return;

  let filter = 'all';
  const chips = document.getElementById('historyFilters');

  function render() {
    const all = listEvents();
    const list = filter === 'all' ? all : all.filter((row) => row.kind === filter);
    const count = document.getElementById('historyCount');
    if (count) count.textContent = list.length;
    const clearBtn = document.getElementById('historyClear');
    if (clearBtn) clearBtn.hidden = !all.length;

    if (!list.length) {
      host.innerHTML =
        '<div class="hist-empty"><div class="he-ico">🕘</div><h3>No activity yet</h3>' +
        '<p>Open a CV template or a letter and it shows here with the date and time. Your edits are saved too.</p>' +
        '<a class="btn btn-primary btn-sm" href="templates">Browse CV templates</a></div>';
      return;
    }

    const groups = [];
    list.forEach((row) => {
      const day = dayLabel(row.at);
      let group = groups[groups.length - 1];
      if (!group || group.day !== day) {
        group = { day, rows: [] };
        groups.push(group);
      }
      group.rows.push(row);
    });

    host.innerHTML = groups
      .map(
        (g) =>
          '<div class="hist-day"><div class="hist-day-head">' +
          esc(g.day) +
          '</div>' +
          g.rows
            .map(
              (row) =>
                '<div class="hist-row">' +
                '<span class="hist-ico" aria-hidden="true">' +
                (row.kind === 'letter' ? '✉️' : '📄') +
                '</span>' +
                '<div class="hist-main"><div class="hist-title">' +
                esc(row.title || row.action) +
                '</div><div class="hist-sub">' +
                esc(row.action) +
                '</div></div>' +
                '<div class="hist-time"><b>' +
                esc(timeLabel(row.at)) +
                '</b><span>' +
                esc(dayLabel(row.at)) +
                '</span></div>' +
                '</div>'
            )
            .join('') +
          '</div>'
      )
      .join('');
  }

  if (chips) {
    chips.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      filter = btn.dataset.filter;
      chips.querySelectorAll('[data-filter]').forEach((b) => b.classList.toggle('on', b === btn));
      render();
    });
  }

  const clearBtn = document.getElementById('historyClear');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (!listEvents().length) return;
      if (!window.confirm('Clear the whole history in this browser?')) return;
      clearHistory();
      render();
    });
  }

  window.addEventListener('cvnova:history', render);
  render();
}

/* Start on every page. */
watchClicks();
watchEdits();
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    watchEdits();
    initHistoryPage();
  });
} else {
  watchEdits();
  initHistoryPage();
}

window.CVNovaHistory = { log: logEvent, list: listEvents, clear: clearHistory };

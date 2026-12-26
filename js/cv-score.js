// js/cv-score.js
// CVNova — CV review.
// After a CV is built, CVNova reads the resume data and gives a score out of
// 100 with a star rating. A low score shows what to fix and where. A high
// score tells the user to download the PDF.
// The score is a guide only. It never blocks the download: the user can always
// tap "Download PDF" in the card.

const SEEN_KEY = 'cvnova-score-seen-v1';

const CARD_CSS = `
.cs-overlay{position:fixed;inset:0;z-index:100050;display:flex;align-items:center;justify-content:center;
  padding:16px;background:rgba(15,23,42,.62);backdrop-filter:blur(3px);font-family:Inter,system-ui,sans-serif}
.cs-overlay[hidden]{display:none}
.cs-card{width:min(460px,100%);max-height:calc(100vh - 32px);overflow-y:auto;border-radius:20px;padding:18px 18px 16px;
  background:var(--surface,#fff);color:var(--text-main,#0f172a);border:1px solid var(--border,#e2e8f0);
  box-shadow:0 26px 60px rgba(15,23,42,.32)}
.cs-head{display:flex;align-items:center;gap:8px;margin-bottom:6px}
.cs-badge{font:700 .72rem Inter,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;
  color:#4f46e5;background:#eef2ff;border-radius:999px;padding:4px 10px}
.cs-x{margin-left:auto;border:0;background:transparent;color:inherit;font-size:1.5rem;line-height:1;cursor:pointer;padding:0 4px}
.cs-score{display:flex;align-items:center;gap:14px;margin:6px 0 12px}
.cs-ring{--p:0;--col:#6366f1;position:relative;flex:0 0 84px;width:84px;height:84px;border-radius:50%;
  background:conic-gradient(var(--col) calc(var(--p) * 1%), #e5e7eb 0);display:grid;place-items:center}
.cs-ring::before{content:"";position:absolute;inset:7px;border-radius:50%;background:var(--surface,#fff)}
.cs-ring b{position:relative;font:800 1.5rem Inter,system-ui,sans-serif;letter-spacing:-.02em}
.cs-ring small{position:relative;display:block;font:600 .6rem Inter,system-ui,sans-serif;color:#64748b;text-align:center}
.cs-score h2{margin:0 0 2px;font-size:1.06rem}
.cs-stars{color:#f59e0b;font-size:1.05rem;letter-spacing:.06em}
.cs-score p{margin:4px 0 0;font-size:.84rem;line-height:1.45;color:var(--text-soft,#475569)}
.cs-list{list-style:none;margin:4px 0 12px;padding:0;display:flex;flex-direction:column;gap:8px}
.cs-list li{display:flex;gap:9px;align-items:flex-start;font-size:.86rem;line-height:1.45;
  background:var(--bg-soft,#f8fafc);border:1px solid var(--border,#e5e7eb);border-radius:12px;padding:9px 11px}
.cs-list .cs-ico{flex:0 0 auto;font-size:1rem;line-height:1.2}
.cs-list b{display:block;font-size:.88rem}
.cs-list span.cs-tip{color:var(--text-soft,#475569)}
.cs-actions{display:flex;flex-wrap:wrap;gap:8px}
.cs-btn{flex:1 1 130px;border:0;border-radius:12px;padding:11px 14px;min-height:44px;cursor:pointer;
  font:700 .9rem Inter,system-ui,sans-serif}
.cs-btn.primary{background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;box-shadow:0 8px 20px rgba(79,70,229,.3)}
.cs-btn.ghost{background:var(--bg-soft,#f1f5f9);color:inherit;border:1px solid var(--border,#e2e8f0)}
.cs-btn:active{transform:translateY(1px)}
.cs-foot{margin:10px 0 0;font-size:.72rem;line-height:1.4;color:var(--text-muted,#64748b)}
@media (max-width:420px){.cs-score{gap:10px}.cs-ring{flex-basis:72px;width:72px;height:72px}}
`;

function css() {
  if (document.getElementById('cvScoreCss')) return;
  const style = document.createElement('style');
  style.id = 'cvScoreCss';
  style.textContent = CARD_CSS;
  document.head.appendChild(style);
}

const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const nonEmpty = (v) => String(v == null ? '' : v).trim().length > 0;

function bulletLines(value) {
  return String(value || '').split('\n').map((x) => x.trim()).filter(Boolean);
}

function sectionOf(state, type) {
  return (state.sections || []).find((s) => s.type === type && s.visible !== false) || null;
}

function hasNumber(text) {
  return /(^|\s)\d/.test(String(text || ''));
}

const ACTION_VERBS = /^(led|built|created|designed|developed|managed|improved|increased|reduced|launched|delivered|handled|supported|trained|achieved|organized|analysed|analyzed|implemented|maintained|grew|saved|automated|coordinated|supervised|taught|sold|wrote|cut|raised|ensured|prepared|reconciled|processed|closed|ran|set|made|fixed|checked)/i;

/**
 * Score one CV.
 * @returns {{score:number, stars:number, grade:string, headline:string,
 *            tips:Array<{title:string,tip:string,target:string}>, wins:string[]}}
 */
export function scoreResume(state, template) {
  const s = state || {};
  const p = s.personal || {};
  const tips = [];
  const wins = [];
  let score = 0;

  /* Contact details — 20 */
  let contact = 0;
  if (nonEmpty(p.fullName) && !/^your name$/i.test(String(p.fullName).trim())) contact += 8;
  if (nonEmpty(p.email)) contact += 4;
  if (nonEmpty(p.phone)) contact += 4;
  if (nonEmpty(p.location)) contact += 4;
  score += contact;
  if (!nonEmpty(p.fullName)) tips.push({ title: 'Add your full name', tip: 'The name at the top of the CV is the first thing a recruiter reads.', target: 'personal' });
  if (!nonEmpty(p.phone)) tips.push({ title: 'Add a phone number', tip: 'Use the number you answer every day, with the country code.', target: 'personal' });
  if (!nonEmpty(p.email)) tips.push({ title: 'Add an email', tip: 'Use a simple address like yourname@gmail.com.', target: 'personal' });
  if (contact >= 16) wins.push('Contact details are complete.');

  /* Photo — 6 (a photo is required by CVNova) */
  if (p.photo) score += 6;
  else tips.push({ title: 'Add your photo', tip: 'A clear face photo is required on every CV here. Open step 2.', target: 'photo' });

  /* Summary — 14 */
  const summary = sectionOf(s, 'summary');
  const summaryText = summary ? String(summary.content || '') : '';
  const sw = words(summaryText);
  if (sw >= 25 && sw <= 90) { score += 14; wins.push('Your summary is a good length.'); }
  else if (sw >= 10) {
    score += 8;
    tips.push({ title: sw < 25 ? 'Make the summary a little fuller' : 'Shorten the summary', tip: sw < 25 ? 'Write 2 or 3 lines: your role, your years of experience and one strength.' : 'Keep it to 2 or 3 lines. Long summaries push your best lines down.', target: 'summary' });
  } else {
    tips.push({ title: 'Write a short summary', tip: 'Say what you do, how long you have done it and one result you are proud of.', target: 'summary' });
  }

  /* Experience or projects — 20 */
  const exp = sectionOf(s, 'experience');
  const jobs = exp && Array.isArray(exp.items) ? exp.items.filter((it) => nonEmpty(it.role) || nonEmpty(it.company)) : [];
  const proj = sectionOf(s, 'projects');
  const projects = proj && Array.isArray(proj.items) ? proj.items.filter((it) => nonEmpty(it.name)) : [];

  if (jobs.length) {
    score += 10;
    const withBullets = jobs.filter((it) => bulletLines(it.bullets).length >= 2).length;
    if (withBullets === jobs.length) { score += 6; wins.push('Every job has 2 or more achievement lines.'); }
    else tips.push({ title: 'Add 2 achievements to each job', tip: 'One line per result. Start with a verb like Built, Led, Improved.', target: 'experience' });
    const lines = jobs.flatMap((it) => bulletLines(it.bullets));
    const hasVerb = lines.some((l) => ACTION_VERBS.test(l));
    const hasNum = lines.some((l) => hasNumber(l));
    if (hasVerb) score += 2;
    if (hasNum) score += 2;
    if (hasVerb && hasNum) wins.push('Your achievements use action words and numbers.');
    if (!hasNum) tips.push({ title: 'Add numbers to one achievement', tip: 'For example: “Cut report time by 30%” or “Handled 40 calls a day”.', target: 'experience' });
  } else if (projects.length) {
    score += 12;
    tips.push({ title: 'Add an internship or any work', tip: 'No job yet? Projects, volunteering and training all count as experience.', target: 'experience' });
  } else {
    tips.push({ title: 'Add your work or projects', tip: 'Open step 3 and add a job, an internship or a project. New CVs can use projects.', target: 'experience' });
  }

  /* Education — 12 */
  const edu = sectionOf(s, 'education');
  const edus = edu && Array.isArray(edu.items) ? edu.items.filter((it) => nonEmpty(it.degree) || nonEmpty(it.school)) : [];
  if (edus.length) { score += 12; }
  else tips.push({ title: 'Add your education', tip: 'Write the exam or degree, the institute and the year.', target: 'education' });

  /* Skills — 10 */
  const skillsSec = sectionOf(s, 'skills');
  const skills = String((skillsSec && skillsSec.content) || '').split(',').map((x) => x.trim()).filter(Boolean);
  if (skills.length >= 5) { score += 10; wins.push('You listed ' + skills.length + ' skills.'); }
  else if (skills.length >= 2) {
    score += 5;
    tips.push({ title: 'List 5 or more skills', tip: 'Add the tools and skills you really use. Recruiters search for these words.', target: 'skills' });
  } else {
    tips.push({ title: 'Add key skills', tip: 'Separate them with commas, like: Excel, Tally, Communication.', target: 'skills' });
  }

  /* Length and layout — 8 (keeps the CV readable on one A4 page) */
  const longBullets = jobs.some((it) => bulletLines(it.bullets).length > 5);
  if (!longBullets && sw <= 110) score += 8;
  else tips.push({ title: 'Trim long lines', tip: 'Keep 2 to 4 lines per job. The CV stays on one A4 page and stays easy to read.', target: 'experience' });

  /* Extras — 10 */
  let extra = 0;
  ['certifications', 'training', 'awards', 'languages', 'volunteering'].forEach((type) => {
    const sec = sectionOf(s, type);
    const filled = sec && ((Array.isArray(sec.items) && sec.items.some((it) => Object.values(it).some(nonEmpty))) || nonEmpty(sec.content));
    if (filled) extra += 4;
  });
  score += Math.min(10, extra);
  if (!extra && jobs.length) {
    tips.push({ title: 'Add one extra section', tip: 'Training, certificates or languages make a CV stronger. Add one from step 3.', target: 'experience' });
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  const stars = Math.max(1, Math.min(5, Math.round(score / 20)));

  let grade = 'Needs work';
  let headline = 'A few fixes will make this much stronger.';
  if (score >= 90) { grade = 'Excellent'; headline = 'Recruiter-ready. Download it and start applying.'; }
  else if (score >= 75) { grade = 'Good'; headline = 'This CV is strong. One or two small fixes make it better.'; }
  else if (score >= 60) { grade = 'Fair'; headline = 'A good base. Fix the points below, then download.'; }
  else if (score >= 40) { grade = 'Needs work'; headline = 'Fix the main points below. It takes only a few minutes.'; }
  else { grade = 'Just started'; headline = 'The CV is still mostly example text. Fill your own details first.'; }

  // Lowest-value fixes first in the list, but never more than 4.
  return { score, stars, grade, headline, tips: tips.slice(0, 4), wins, templateName: (template && template.name) || '' };
}

function markSeen(key) {
  try {
    const seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
    const list = Array.isArray(seen) ? seen : [];
    if (!list.includes(key)) list.push(key);
    localStorage.setItem(SEEN_KEY, JSON.stringify(list.slice(-40)));
  } catch (e) {}
}

function wasSeen(key) {
  try {
    const seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
    return Array.isArray(seen) && seen.includes(key);
  } catch (e) { return false; }
}

/**
 * Show the score card. Resolves to 'download' or 'edit' when the user picks.
 * onEdit(target) is called for the first fix the user picks, if given.
 */
export function openScoreCard(report, { onEdit } = {}) {
  css();
  return new Promise((resolve) => {
    const r = report || { score: 0, stars: 1, grade: '—', headline: '', tips: [] };
    const colour = r.score >= 75 ? '#16a34a' : r.score >= 55 ? '#6366f1' : '#f59e0b';

    const overlay = document.createElement('div');
    overlay.className = 'cs-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'CV score');

    const tips = r.tips.length
      ? `<ul class="cs-list">${r.tips.map((t) => `<li><span class="cs-ico" aria-hidden="true">✏️</span><span><b>${escapeHtml(t.title)}</b><span class="cs-tip">${escapeHtml(t.tip)}</span></span></li>`).join('')}</ul>`
      : `<ul class="cs-list"><li><span class="cs-ico" aria-hidden="true">✅</span><span><b>Nothing to fix</b><span class="cs-tip">Download the PDF, then apply to your first job today.</span></span></li></ul>`;

    overlay.innerHTML = `
      <div class="cs-card">
        <div class="cs-head">
          <span class="cs-badge">CVNova review</span>
          <button type="button" class="cs-x" data-act="close" aria-label="Close">×</button>
        </div>
        <div class="cs-score">
          <div class="cs-ring" style="--p:${r.score};--col:${colour}"><b>${r.score}<small>of 100</small></b></div>
          <div>
            <h2>${escapeHtml(r.grade)} CV</h2>
            <div class="cs-stars" aria-label="${r.stars} of 5 stars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
            <p>${escapeHtml(r.headline)}</p>
          </div>
        </div>
        ${tips}
        <div class="cs-actions">
          <button type="button" class="cs-btn primary" data-act="download">⬇ Download PDF</button>
          <button type="button" class="cs-btn ghost" data-act="edit">Keep editing</button>
        </div>
        <p class="cs-foot">The score checks your details, length and words. It is a guide, not a promise of a job.</p>
      </div>`;

    const close = (value) => {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
      resolve(value);
    };
    const onKey = (e) => { if (e.key === 'Escape') close('edit'); };

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) { close('edit'); return; }
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'download') close('download');
      else if (act === 'close') close('edit');
      else if (act === 'edit') {
        const target = r.tips[0] && r.tips[0].target;
        close('edit');
        if (typeof onEdit === 'function' && target) onEdit(target);
      }
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
    const first = overlay.querySelector('[data-act="download"]');
    if (first) first.focus({ preventScroll: true });
  });
}

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/**
 * Before the first download of a resume, show the score card once.
 * Afterwards the user downloads straight away (the card is on the toolbar).
 * @returns {Promise<boolean>} true when the download should go on.
 */
export async function reviewBeforeDownload(state, template, { key = '', onEdit } = {}) {
  const id = key || (template && template.id) || 'cv';
  if (wasSeen(id)) return true;
  const report = scoreResume(state, template);
  markSeen(id);
  const choice = await openScoreCard(report, { onEdit });
  return choice === 'download';
}

/** True while the score card is on screen. */
export function scoreCardOpen() {
  return Boolean(document.querySelector('.cs-overlay'));
}

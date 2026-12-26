// CVNova — small AI chat box.
// One round button at the bottom right. It opens a short chat panel.
// Every CV section also gets its own "AI help" and "Write with AI" buttons.
// Answers come from the Supabase Edge Function through js/ai.js.
import { askAI, AI_CHAT_SYSTEM } from './ai.js';

const STARTED = 'cvnovaAIChatStarted';

const CSS = `
/* Sits above the বাংলা / English switch (right:12px, bottom:82px, z 9998). */
.ai-chat-btn{position:fixed;right:12px;bottom:calc(136px + env(safe-area-inset-bottom,0px));z-index:9999;display:inline-flex;align-items:center;gap:6px;
  border:0;border-radius:999px;padding:10px 16px;font:600 0.9rem Inter,system-ui,sans-serif;cursor:pointer;
  color:#fff;background:linear-gradient(135deg,#6366f1,#8b5cf6);box-shadow:0 8px 22px rgba(79,70,229,.35)}
.ai-chat-btn:hover{filter:brightness(1.06)}
.ai-chat-panel{position:fixed;right:12px;bottom:calc(136px + env(safe-area-inset-bottom,0px));z-index:10000;width:min(360px,calc(100vw - 24px));
  max-height:min(70vh,520px);display:flex;flex-direction:column;overflow:hidden;border-radius:16px;
  background:var(--surface,#fff);color:var(--text-main,#0f172a);border:1px solid var(--border-strong,#e2e8f0);
  box-shadow:0 18px 48px rgba(15,23,42,.22);font-family:Inter,system-ui,sans-serif}
.ai-chat-panel[hidden]{display:none}
.ai-chat-head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--border,#e5e7eb);
  font-weight:700;font-size:0.92rem}
.ai-chat-head .ai-dot{width:8px;height:8px;border-radius:50%;background:#22c55e}
.ai-chat-close{margin-left:auto;border:0;background:transparent;font-size:1.3rem;line-height:1;cursor:pointer;
  color:inherit;padding:2px 6px}
.ai-chat-log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;font-size:0.9rem}
.ai-chat-msg{max-width:88%;padding:8px 11px;border-radius:12px;line-height:1.45;white-space:pre-wrap;word-break:break-word}
.ai-chat-msg.me{align-self:flex-end;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff}
.ai-chat-msg.bot{align-self:flex-start;background:var(--bg-soft,#f1f5f9)}
.ai-chat-msg.err{align-self:flex-start;background:#fef2f2;color:#b91c1c}
.ai-chat-msg a{color:#4f46e5;font-weight:600}
.ai-chat-form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--border,#e5e7eb)}
.ai-chat-form textarea{flex:1;resize:none;border:1.5px solid var(--border-strong,#cbd5e1);border-radius:10px;
  padding:8px 10px;font:inherit;font-size:0.9rem;background:transparent;color:inherit;max-height:96px}
.ai-chat-send{border:0;border-radius:10px;padding:0 14px;font:600 0.88rem Inter,system-ui,sans-serif;cursor:pointer;
  color:#fff;background:#4f46e5}
.ai-chat-send[disabled]{opacity:.55;cursor:default}
@media (max-width:600px){.ai-chat-btn{padding:9px 14px}}
@media print{.ai-chat-btn,.ai-chat-panel{display:none}}
/* The "Write with AI" row in every builder section card. */
.ai-sec-row{margin:10px 0 0 !important;padding:10px 0 0 !important;width:100%;box-sizing:border-box;
  display:flex !important;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px dashed var(--border,#e2e8f0)}
.ai-sec-row .btn{flex:0 0 auto;white-space:nowrap;max-width:100%}
.ai-sec-row .form-hint{flex:1 1 100%;order:3;min-width:0;margin:2px 0 0;font-size:0.76rem;line-height:1.4}
/* Small pop-up list of standard values for short fields. */
.field-pick{position:fixed;z-index:10002;width:min(230px,calc(100vw - 24px));padding:8px;border-radius:12px;
  background:var(--surface,#fff);color:var(--text-main,#0f172a);border:1px solid var(--border-strong,#cbd5e1);
  box-shadow:0 14px 34px rgba(15,23,42,.22);font-family:Inter,system-ui,sans-serif}
.field-pick-head{font:700 0.78rem/1.3 Inter,system-ui,sans-serif;color:var(--text-soft,#475569);margin:2px 4px 6px}
.field-pick-list{display:flex;flex-wrap:wrap;gap:6px;max-height:190px;overflow-y:auto}
.field-pick-list button{border:1px solid var(--border,#e2e8f0);background:var(--bg-soft,#f8fafc);color:inherit;
  border-radius:999px;padding:6px 11px;font:600 0.82rem Inter,system-ui,sans-serif;cursor:pointer}
.field-pick-list button:hover{background:#eef2ff;border-color:#c7d2fe;color:#4338ca}
.field-pick-foot{margin:8px 4px 0;font-size:0.72rem;line-height:1.35;color:var(--text-muted,#64748b)}
.ai-step-row{margin-top:10px;display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.ai-step-row .form-hint{flex:1;min-width:140px;margin:0;font-size:0.78rem}
.ai-dp-btn{margin-left:4px}
/* AI button inside every CV field. */
.builder-form label.has-ai{position:relative}
.field-ai-btn{position:absolute;right:7px;bottom:8px;z-index:3;min-width:26px;height:24px;padding:0 6px;
  border:1px solid #d9dff0;border-radius:8px;background:#fff;color:#4f46e5;
  font:700 0.8rem/1 Inter,system-ui,sans-serif;cursor:pointer;display:inline-grid;place-items:center}
.field-ai-btn:hover{background:#eef2ff;border-color:#c7d2fe}
.field-ai-btn[data-busy]{opacity:.6;cursor:default}
.builder-form input.has-ai-pad{padding-right:42px}
.builder-form textarea.has-ai-pad{padding-right:42px;padding-bottom:32px}
.ai-field-msg{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translate(-50%,16px);
  z-index:10001;max-width:calc(100vw - 28px);padding:9px 14px;border-radius:12px;background:#0f172a;color:#fff;
  font:600 0.85rem Inter,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .18s,transform .18s}
.ai-field-msg.show{opacity:1;transform:translate(-50%,0)}
.ai-field-msg.bad{background:#b91c1c}
@media print{.field-ai-btn,.ai-field-msg{display:none}}
`;

/** Read what the user already typed in the builder, from the page itself. */
function readCVFacts() {
    const value = (selector) => {
        const el = document.querySelector(selector);
        return el && typeof el.value === 'string' ? el.value.trim() : '';
    };
    const items = (type) => Array.from(document.querySelectorAll('.sec-card[data-type="' + type + '"] .sec-item'));
    const field = (row, name) => {
        const el = row.querySelector('[data-field="' + name + '"]');
        return el && typeof el.value === 'string' ? el.value.trim() : '';
    };

    const experience = items('experience').map((row) => ({
        role: field(row, 'role'),
        company: field(row, 'company'),
        dates: field(row, 'dates'),
        bullets: field(row, 'bullets')
    }));

    const firstEdu = items('education')[0];
    const education = firstEdu
        ? [field(firstEdu, 'degree'), field(firstEdu, 'school')].filter(Boolean).join(', ')
        : '';

    return {
        personal: { title: value('#p_title'), location: value('#p_location') },
        experience,
        skills: value('.sec-card[data-type="skills"] [data-content]'),
        education
    };
}

function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
}

/** Read one section card: its title, text box, field names and item values. */
function readSectionInfo(card) {
    const contentEl = card.querySelector('[data-content]');
    const fields = [];
    const items = [];
    card.querySelectorAll('.sec-item').forEach((row) => {
        const item = {};
        row.querySelectorAll('[data-field]').forEach((input) => {
            const name = input.dataset.field;
            if (!name) return;
            // "label" is the name of the line (Father's Name, Blood Group…).
            // That name must stay as the user wrote it, so AI never sees it.
            if (name === 'label') return;
            if (!fields.includes(name)) fields.push(name);
            item[name] = input.value || '';
        });
        items.push(item);
    });
    const titleEl = card.querySelector('[data-field="title"]');
    // The footer (date / place / signature) of a declaration is not AI text.
    card.querySelectorAll('[data-decl]').forEach((input) => {
        const name = input.dataset.decl;
        if (name && !fields.includes(name)) fields.push(name);
    });
    return {
        title: titleEl ? titleEl.value.trim() : '',
        type: card.dataset.type || 'custom',
        content: contentEl ? contentEl.value : '',
        hasContent: Boolean(contentEl),
        fields,
        items
    };
}

/** Write an AI draft into the card and keep the builder state in sync. */
function applyDraft(card, draft) {
    const contentEl = card.querySelector('[data-content]');
    if (contentEl && draft && typeof draft.content === 'string' && draft.content.trim()) {
        contentEl.value = draft.content.trim();
        contentEl.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (!draft || !Array.isArray(draft.items)) return;
    const rows = Array.from(card.querySelectorAll('.sec-item'));
    draft.items.forEach((item, i) => {
        const row = rows[i];
        if (!row || !item) return;
        Object.entries(item).forEach(([key, value]) => {
            if (typeof value !== 'string' || !value.trim()) return;
            const input = row.querySelector('[data-field="' + key + '"]');
            if (!input) return;
            input.value = value.trim();
            input.dispatchEvent(new Event('input', { bubbles: true }));
        });
    });
}

function sectionQuestion(info) {
    const parts = [];
    if (info.content.trim()) parts.push('What I typed: ' + info.content.trim().slice(0, 300));
    const filled = info.items.filter((item) =>
        Object.values(item).some((value) => String(value || '').trim())
    );
    if (filled.length) {
        parts.push('What I typed: ' + JSON.stringify(filled).slice(0, 500));
    }
    return (
        'Help me with the "' + (info.title || info.type) + '" section of my CV. ' +
        'Tell me in 2 or 3 short lines what to write here, then give one short example. ' +
        'Also say if another style or template would look better for this part.' +
        (parts.length ? '\n\n' + parts.join('\n') : '')
    );
}

function showError(hint, err) {
    if (err && err.code === 'SIGN_IN') {
        hint.textContent = 'Please sign in to use AI.';
    } else if (err && err.code === 'EMPTY') {
        hint.textContent = 'Fill in your job title or one detail first.';
    } else {
        hint.textContent = (err && err.message) || 'The AI did not answer. Please try again.';
    }
}

/** Add "AI help" and "Write with AI" to every section card, including new ones. */
function mountSectionAI() {
    const host = document.getElementById('sectionsForm');
    if (!host || !window.cvnovaAI) return;

    host.querySelectorAll('.sec-card').forEach((card) => {
        const body = card.querySelector('.sec-body');
        if (!body || body.querySelector('.ai-sec-row')) return;

        const row = el('div', 'prefill-row ai-sec-row');
        const helpBtn = el('button', 'btn btn-ghost btn-sm', '✨ AI help');
        helpBtn.type = 'button';
        helpBtn.title = 'Ask the AI what to write here';
        const writeBtn = el('button', 'btn btn-secondary btn-sm', '✨ Write with AI');
        writeBtn.type = 'button';
        const hint = el('span', 'form-hint', 'AI can draft this from your details. You can also write it yourself.');

        // The Personal Information card holds the user's own facts (name,
        // religion, blood group…). AI must not invent them, so show the guide.
        const ownFacts = card.dataset.type === 'personal';
        if (ownFacts) writeBtn.hidden = true;
        row.appendChild(helpBtn);
        row.appendChild(writeBtn);
        row.appendChild(hint);
        if (ownFacts) {
            hint.textContent = 'These are your own facts. Tap ▾ on a line to pick a standard value, or ? to see what to write.';
        }

        helpBtn.addEventListener('click', () => {
            window.cvnovaAI.ask(sectionQuestion(readSectionInfo(card)));
        });

        let busy = false;
        writeBtn.addEventListener('click', async () => {
            if (busy) return;
            busy = true;
            writeBtn.disabled = true;
            writeBtn.textContent = '✨ Writing…';
            hint.textContent = 'Writing this section…';
            const info = readSectionInfo(card);
            try {
                if (info.type === 'summary') {
                    const { writeSummary } = await import('./ai.js');
                    const text = await writeSummary({
                        ...readCVFacts(),
                        existing: info.content
                    });
                    applyDraft(card, { content: text, items: [] });
                } else {
                    const { writeSection } = await import('./ai.js');
                    const draft = await writeSection({ ...info, facts: readCVFacts() });
                    applyDraft(card, draft);
                }
                hint.textContent = 'Done. Edit any line you like, or write it yourself.';
            } catch (err) {
                showError(hint, err);
            } finally {
                busy = false;
                writeBtn.disabled = false;
                writeBtn.textContent = '✨ Write with AI';
            }
        });

        body.appendChild(row);
    });
}

/** Add an "AI help" button to each step (personal details, photo, sections…). */
function mountStepAI() {
    document.querySelectorAll('.builder-form details.form-step').forEach((step) => {
        if (step.querySelector('.ai-step-row')) return;
        const nameEl = step.querySelector('.step-name');
        const name = nameEl ? nameEl.textContent.trim() : 'this step';
        const row = el('div', 'ai-step-row');
        const btn = el('button', 'btn btn-ghost btn-sm', '✨ AI help');
        btn.type = 'button';
        const hint = el('span', 'form-hint', 'Ask what to write here. Writing without AI is fine too.');
        btn.addEventListener('click', () => {
            if (!window.cvnovaAI) return;
            window.cvnovaAI.ask(
                'I am filling the "' + name + '" step of my CV. ' +
                    'Tell me in 2 or 3 short lines what to write in each field, then give one short example.'
            );
        });
        row.appendChild(btn);
        row.appendChild(hint);
        step.appendChild(row);
    });
}

/** Add an "AI help" button to the style panel, so the AI can pick a design. */
function mountDesignAI() {
    const head = document.querySelector('.design-panel .dp-head');
    if (!head || head.querySelector('.ai-dp-btn')) return;
    const btn = el('button', 'dp-close ai-dp-btn', '✨');
    btn.type = 'button';
    btn.title = 'Ask which style looks best';
    btn.setAttribute('aria-label', 'Ask which style looks best');
    btn.addEventListener('click', () => {
        if (!window.cvnovaAI) return;
        const archetype = document.getElementById('dArchetype');
        const picked = archetype && archetype.selectedOptions[0] ? archetype.selectedOptions[0].textContent : '';
        window.cvnovaAI.ask(
            'Which style and color should I pick for my CV' +
                (picked ? '? I have "' + picked + '" selected now.' : '?') +
                ' My job title is "' + (document.getElementById('p_title')?.value || 'not set') + '". ' +
                'Pick one clear option and say why in 2 or 3 short lines.'
        );
    });
    head.insertBefore(btn, head.querySelector('div'));
}

/* ---------------- AI button inside every CV field ---------------- */

/** Small message that shows for a moment at the bottom of the screen. */
function flash(text, bad) {
    let box = document.getElementById('aiFieldMsg');
    if (!box) {
        box = el('div', 'ai-field-msg');
        box.id = 'aiFieldMsg';
        box.setAttribute('role', 'status');
        document.body.appendChild(box);
    }
    box.textContent = text;
    box.classList.toggle('bad', Boolean(bad));
    box.classList.add('show');
    clearTimeout(flash.timer);
    flash.timer = setTimeout(() => box.classList.remove('show'), 3200);
}

/** All the text already typed in the letter form. */
function letterFacts() {
    const parts = [];
    document.querySelectorAll('#letterForm [data-lf]').forEach((input) => {
        const text = String(input.value || '').trim();
        if (!text) return;
        const label = input.closest('label');
        let name = '';
        if (label) {
            label.childNodes.forEach((node) => {
                if (node.nodeType === 3) name += node.nodeValue;
            });
        }
        parts.push((name.replace(/\s+/g, ' ').trim() || input.dataset.lf) + ': ' + text.slice(0, 220));
    });
    return parts.join('\n').slice(0, 1400);
}

/** Facts from the whole CV, used to write one field well. */
function fieldFacts() {
    if (document.getElementById('letterForm')) return letterFacts();
    const value = (selector) => {
        const node = document.querySelector(selector);
        return node && typeof node.value === 'string' ? node.value.trim() : '';
    };
    const parts = [];
    const title = value('#p_title');
    if (title) parts.push('Job title: ' + title);
    const place = value('#p_location');
    if (place) parts.push('Location: ' + place);
    document.querySelectorAll('.sec-card').forEach((card) => {
        const kind = card.dataset.type || 'section';
        const contentEl = card.querySelector('[data-content]');
        if (contentEl && contentEl.value.trim()) {
            parts.push(kind + ': ' + contentEl.value.trim().slice(0, 220));
        }
        card.querySelectorAll('.sec-item').forEach((row) => {
            const bits = [];
            row.querySelectorAll('[data-field]').forEach((input) => {
                if (input.value && input.value.trim()) {
                    bits.push(input.dataset.field + ': ' + input.value.trim().slice(0, 90));
                }
            });
            if (bits.length) parts.push(kind + ' - ' + bits.join('; '));
        });
    });
    return parts.join('\n').slice(0, 1400);
}

/** The label text of a field, e.g. "Job Title". */
function fieldName(input) {
    const label = input.closest('label');
    if (label) {
        let text = '';
        label.childNodes.forEach((node) => {
            if (node.nodeType === 3) text += node.nodeValue;
        });
        text = text.replace(/\s+/g, ' ').trim();
        if (text) return text.slice(0, 60);
        const clone = label.cloneNode(true);
        clone.querySelectorAll('input, textarea, select, button').forEach((node) => node.remove());
        text = (clone.textContent || '').replace(/\s+/g, ' ').trim();
        if (text) return text.slice(0, 60);
    }
    return input.placeholder || input.getAttribute('aria-label') || 'Field';
}

/** Write one field with AI, or tidy the text the user already typed. */
async function writeField(input, btn) {
    if (btn.dataset.busy) return;
    const name = fieldName(input);
    const current = String(input.value || '').trim();
    const longText = input.tagName === 'TEXTAREA';
    const inLetter = Boolean(input.closest('#letterForm'));
    btn.dataset.busy = '1';
    btn.textContent = '…';
    try {
        const answer = await askAI(
            [
                {
                    role: 'system',
                    content:
                        (inLetter
                            ? 'You fill one field of a formal business letter (appointment letter or job application letter). '
                            : 'You fill one field of a CV (resume). ') +
                        'Reply with the field text only. ' +
                        'No label, no quotes, no explanation, no bullet symbols. Keep it short and plain. ' +
                        'Use the same language as the current text. If the field is empty, use the language of the CV details, else plain English. ' +
                        'If the field already has text, fix spelling and make the wording neat and professional, but keep every true fact. ' +
                        'If the field is empty, write a good value from the CV details. ' +
                        longText ? 'Write 2 or 3 short lines. ' : 'Write one short line or a few words. ' +
                        'Never invent employers, schools, dates, numbers, awards, emails or phone numbers.'
                },
                {
                    role: 'user',
                    content:
                        'Field: ' + name +
                        '\nCurrent text: ' + (current || '(empty)') +
                        '\nCV details:\n' + (fieldFacts() || '(none yet)')
                }
            ],
            { temperature: 0.4, maxTokens: longText ? 320 : 90 }
        );
        const clean = String(answer || '')
            .replace(/^[\s"'“”*•-]+/, '')
            .replace(/[\s"'“”]+$/, '')
            .trim();
        if (!clean) throw new Error('The AI sent an empty answer. Please try again.');
        input.value = clean;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        flash(name + ': AI wrote this. Edit it any time.');
    } catch (err) {
        flash((err && err.message) || 'The AI did not answer. Please try again.', true);
    } finally {
        delete btn.dataset.busy;
        btn.textContent = '✨';
    }
}

/* ---------------- Standard values for short fields ---------------- */

// Short fields have only a few correct answers. The small button opens this
// list, so the user picks the right one instead of asking the AI.
const QUICK_SPECS = [
    {
        test: /marital/i,
        title: 'Marital status',
        options: ['Unmarried', 'Married', 'Single', 'Divorced', 'Widowed']
    },
    {
        test: /religion/i,
        title: 'Religion',
        options: ['Islam', 'Hinduism', 'Christianity', 'Buddhism', 'Other']
    },
    {
        test: /blood/i,
        title: 'Blood group',
        options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
    },
    {
        test: /\bsex\b|gender/i,
        title: 'Sex',
        options: ['Male', 'Female', 'Other']
    },
    {
        test: /nationality/i,
        title: 'Nationality',
        options: ['Bangladeshi', 'Indian', 'Pakistani', 'Nepali', 'Other']
    }
];

// Short fields with no fixed list: the button shows a one-line guide instead.
const HINT_SPECS = [
    { test: /date of birth|\bdob\b/i, hint: 'Write the date as DD/MM/YYYY, like 01/01/2000.' },
    { test: /father/i, hint: "Write your father's full name, like Md. Harun-or-Rashid." },
    { test: /mother/i, hint: "Write your mother's full name, like Mst. Sufia Begum." },
    { test: /\bnid\b|passport/i, hint: 'Write your National ID or passport number. Skip it if you do not want to show it.' },
    { test: /present address|permanent address|address/i, hint: 'Write the full address: house or village, post office, district.' },
    { test: /full name|\bname\b/i, hint: 'Write your name the same way on every document, like Md. Shihab Shak.' },
    { test: /job title|position|designation/i, hint: 'Write the job you want, like Assistant Finance Manager.' },
    { test: /company|employer/i, hint: 'Write the company name, like Meghna Group.' },
    { test: /degree/i, hint: 'Write the degree, like BSc in CSE or BBS (Pass).' },
    { test: /school|college|university|institute/i, hint: 'Write the school or university name, then the board or group if it applies.' },
    { test: /dates?|year/i, hint: 'Write the years, like 2018 – 2019.' }
];

function quickSpecFor(input) {
    const name = fieldName(input);
    const id = String(input.id || '') + ' ' + String(input.name || '');
    let hay = name + ' ' + id.replace(/[_-]/g, ' ');
    // In a key + value row the name sits in the first input, not in the label.
    const row = input.closest('.sec-item');
    if (row) {
        const keyInput = row.querySelector('[data-field="label"]');
        if (keyInput && keyInput.value) hay += ' ' + keyInput.value;
    }
    const quick = QUICK_SPECS.find((spec) => spec.test.test(hay));
    if (quick) return { kind: 'pick', title: quick.title, options: quick.options };
    const hint = HINT_SPECS.find((spec) => spec.test.test(hay));
    if (hint) return { kind: 'hint', title: name, hint: hint.hint };
    return null;
}

let pickBox = null;

function closePicker() {
    if (!pickBox) return;
    pickBox.remove();
    pickBox = null;
    document.removeEventListener('pointerdown', onPickOutside, true);
    document.removeEventListener('keydown', onPickKey, true);
}

function onPickOutside(e) {
    if (pickBox && !pickBox.contains(e.target)) closePicker();
}

function onPickKey(e) {
    if (e.key === 'Escape') closePicker();
}

function openPicker(input, btn, spec) {
    closePicker();
    const box = el('div', 'field-pick');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', spec.title + ' choices');
    box.appendChild(el('div', 'field-pick-head', spec.title));
    const list = el('div', 'field-pick-list');
    spec.options.forEach((value) => {
        const b = el('button', null, value);
        b.type = 'button';
        b.addEventListener('click', () => {
            input.value = value;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            closePicker();
            input.focus();
            flash(spec.title + ': ' + value + '. Change it any time.');
        });
        list.appendChild(b);
    });
    box.appendChild(list);
    box.appendChild(el('div', 'field-pick-foot', 'Pick one, or type your own in the box.'));
    document.body.appendChild(box);
    const r = btn.getBoundingClientRect();
    const w = box.offsetWidth || 220;
    const h = box.offsetHeight || 140;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    const top = r.bottom + h + 8 > window.innerHeight ? Math.max(8, r.top - h - 8) : r.bottom + 8;
    box.style.left = left + 'px';
    box.style.top = top + 'px';
    pickBox = box;
    document.addEventListener('pointerdown', onPickOutside, true);
    document.addEventListener('keydown', onPickKey, true);
}

/** Add the ✨ / ▾ button to every CV field, including new section rows. */
function mountFieldAI() {
    const form = document.querySelector('.builder-form');
    if (!form) return;
    const letterForm = form.id === 'letterForm';
    const skip = ['email', 'tel', 'url', 'file', 'checkbox', 'radio', 'hidden', 'number', 'date', 'color', 'range'];
    form.querySelectorAll('label').forEach((label) => {
        if (label.dataset.aiMounted) return;
        const fields = label.querySelectorAll('input, textarea');
        if (fields.length !== 1) return;
        const input = fields[0];
        const type = String(input.getAttribute('type') || 'text').toLowerCase();
        if (skip.includes(type)) return;
        if (input.id === 'resumeName') return;
        // The key of a "label + value" row is not content, so it gets no button.
        if (input.dataset.field === 'label') return;
        if (letterForm && !input.dataset.lf) return;
        const spec = input.tagName === 'TEXTAREA' ? null : quickSpecFor(input);
        label.dataset.aiMounted = '1';
        label.classList.add('has-ai');
        input.classList.add('has-ai-pad');
        const btn = el('button', 'field-ai-btn', spec ? (spec.kind === 'pick' ? '▾' : '?') : '✨');
        btn.type = 'button';
        if (spec && spec.kind === 'pick') btn.title = 'Pick a standard ' + spec.title.toLowerCase();
        else if (spec) btn.title = spec.hint;
        else btn.title = 'Write this with AI, or fix my text';
        btn.setAttribute(
            'aria-label',
            spec && spec.kind === 'pick'
                ? 'Pick ' + spec.title
                : spec
                  ? 'What to write in ' + fieldName(input)
                  : 'Write ' + fieldName(input) + ' with AI'
        );
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (spec && spec.kind === 'pick') { openPicker(input, btn, spec); return; }
            if (spec && spec.kind === 'hint') { flash(spec.hint); input.focus(); return; }
            writeField(input, btn);
        });
        label.appendChild(btn);
    });
}

/** Keep the ✨ button on every field, also on fields added later. */
function watchFieldAI() {
    const form = document.querySelector('.builder-form');
    if (!form) return;
    mountFieldAI();
    let queued = false;
    new MutationObserver(() => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            mountFieldAI();
        });
    }).observe(form, { childList: true, subtree: true });
}

function watchBuilder() {
    const host = document.getElementById('sectionsForm');
    if (!host) return;
    mountSectionAI();
    mountFieldAI();
    let queued = false;
    new MutationObserver(() => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            mountSectionAI();
            mountFieldAI();
        });
    }).observe(host, { childList: true });
}

function start() {
    if (window[STARTED]) return;
    window[STARTED] = true;

    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    const panel = el('div', 'ai-chat-panel');
    panel.hidden = true;

    const head = el('div', 'ai-chat-head');
    head.appendChild(el('span', 'ai-dot'));
    head.appendChild(el('span', null, 'CVNova AI'));
    const close = el('button', 'ai-chat-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close AI help');
    head.appendChild(close);

    const log = el('div', 'ai-chat-log');
    log.appendChild(
        el(
            'div',
            'ai-chat-msg bot',
            'Hi! Ask me what to write in any CV section, or which style looks best. ' +
                'You can also fill everything yourself — AI is only a helper.'
        )
    );

    const form = el('form', 'ai-chat-form');
    const input = el('textarea');
    input.rows = 1;
    input.placeholder = 'Type a question…';
    input.setAttribute('aria-label', 'Your message');
    const send = el('button', 'ai-chat-send', 'Send');
    send.type = 'submit';
    form.appendChild(input);
    form.appendChild(send);

    panel.appendChild(head);
    panel.appendChild(log);
    panel.appendChild(form);
    document.body.appendChild(panel);

    let busy = false;
    const history = [];

    function add(kind, text) {
        const node = el('div', 'ai-chat-msg ' + kind);
        node.textContent = text;
        log.appendChild(node);
        log.scrollTop = log.scrollHeight;
        return node;
    }

    function addSignIn() {
        const node = el('div', 'ai-chat-msg err');
        node.appendChild(document.createTextNode('Please sign in to use AI. '));
        const link = el('a', null, 'Go to sign in');
        const here = location.pathname.replace(/^\//, '').replace(/\.html$/, '') || 'dashboard';
        link.href = 'login?next=' + encodeURIComponent(here);
        node.appendChild(link);
        log.appendChild(node);
        log.scrollTop = log.scrollHeight;
    }

    function toggle(show) {
        const open = show == null ? panel.hidden : show;
        panel.hidden = !open;
        if (open) input.focus();
    }

    async function ask(text) {
        if (!text || busy) return;
        busy = true;
        send.disabled = true;
        add('me', text);
        history.push({ role: 'user', content: text });
        const waiting = add('bot', 'Thinking…');

        try {
            const answer = await askAI(
                [{ role: 'system', content: AI_CHAT_SYSTEM }, ...history.slice(-10)],
                { maxTokens: 400 }
            );
            waiting.textContent = answer;
            history.push({ role: 'assistant', content: answer });
        } catch (err) {
            waiting.remove();
            if (err && err.code === 'SIGN_IN') addSignIn();
            else add('err', (err && err.message) || 'The AI did not answer. Please try again.');
        } finally {
            busy = false;
            send.disabled = false;
            log.scrollTop = log.scrollHeight;
            input.focus();
        }
    }

    close.addEventListener('click', () => toggle(false));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panel.hidden) toggle(false);
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text || busy) return;
        input.value = '';
        ask(text);
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            form.requestSubmit();
        }
    });

    // Other scripts use this to open the chat with a ready question.
    window.cvnovaAI = {
        ask(question) {
            toggle(true);
            return ask(question);
        },
        open() {
            toggle(true);
        }
    };

    watchBuilder();
    watchFieldAI();
    mountStepAI();
    mountDesignAI();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
} else {
    start();
}

// CVNova — small AI chat box.
// One round button at the bottom right. It opens a short chat panel.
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
/* The "Write with AI" row in the builder summary card. */
.ai-summary-row{margin:8px 0 0}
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

/** Add the "Write with AI" button to the summary card. Runs again after every re-render. */
function mountSummaryAI() {
    const host = document.getElementById('sectionsForm');
    if (!host) return;

    host.querySelectorAll('.sec-card[data-type="summary"] .sec-body').forEach((body) => {
        if (body.querySelector('.ai-summary-row')) return;
        const box = body.querySelector('textarea[data-content]');
        if (!box) return;

        const row = el('div', 'prefill-row ai-summary-row');
        const btn = el('button', 'btn btn-secondary btn-sm', '✨ Write with AI');
        btn.type = 'button';
        const hint = el('span', 'form-hint', 'Writes this box from your job title and your jobs.');
        row.appendChild(btn);
        row.appendChild(hint);

        let busy = false;
        btn.addEventListener('click', async () => {
            if (busy) return;
            busy = true;
            btn.disabled = true;
            btn.textContent = '✨ Writing…';
            try {
                const { writeSummary } = await import('./ai.js');
                const text = await writeSummary({ ...readCVFacts(), existing: box.value });
                box.value = text;
                box.dispatchEvent(new Event('input', { bubbles: true }));
                hint.textContent = 'Done. Edit any line you like.';
            } catch (err) {
                if (err && err.code === 'SIGN_IN') {
                    hint.textContent = 'Please sign in to use AI.';
                } else if (err && err.code === 'EMPTY') {
                    hint.textContent = 'Add your job title or one job first.';
                } else {
                    hint.textContent = (err && err.message) || 'The AI did not answer. Please try again.';
                }
            } finally {
                busy = false;
                btn.disabled = false;
                btn.textContent = '✨ Write with AI';
            }
        });

        body.appendChild(row);
    });
}

function watchBuilder() {
    const host = document.getElementById('sectionsForm');
    if (!host) return;
    mountSummaryAI();
    let queued = false;
    new MutationObserver(() => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            mountSummaryAI();
        });
    }).observe(host, { childList: true });
}

function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
}

function start() {
    if (window[STARTED]) return;
    window[STARTED] = true;

    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    const openBtn = el('button', 'ai-chat-btn', '✨ AI');
    openBtn.type = 'button';
    openBtn.setAttribute('aria-label', 'Open AI help');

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
    log.appendChild(el('div', 'ai-chat-msg bot', 'Hi! Ask me about your CV. For example: “Make my summary shorter.”'));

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
    document.body.appendChild(openBtn);
    document.body.appendChild(panel);

    watchBuilder();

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
        openBtn.hidden = open;
        if (open) input.focus();
    }

    openBtn.addEventListener('click', () => toggle(true));
    close.addEventListener('click', () => toggle(false));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panel.hidden) toggle(false);
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text || busy) return;
        busy = true;
        send.disabled = true;
        input.value = '';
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
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
} else {
    start();
}

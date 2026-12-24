// CVNova — AI helper.
// The browser calls the Supabase Edge Function "groq-chat".
// The Groq keys stay on the server. The browser sends only the user's token.
import { supabase, SUPABASE_URL } from './supabaseClient.js';

const CHAT_URL = SUPABASE_URL + '/functions/v1/groq-chat';
const TIMEOUT_MS = 45000;

/** An error with a code the UI can act on: SIGN_IN, NO_KEY, LIMIT, FAILED. */
export class AIError extends Error {
    constructor(message, code) {
        super(message);
        this.name = 'AIError';
        this.code = code || 'FAILED';
    }
}

async function tokenOrThrow() {
    let session = null;
    try {
        const res = await supabase.auth.getSession();
        session = res.data && res.data.session;
    } catch {
        session = null;
    }
    if (!session || !session.access_token) {
        throw new AIError('Please sign in to use AI.', 'SIGN_IN');
    }
    return session.access_token;
}

/**
 * Send a chat to the AI. Returns the answer as plain text.
 * messages: [{ role: 'system'|'user'|'assistant', content: string }]
 */
export async function askAI(messages, options = {}) {
    const token = await tokenOrThrow();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    let res;
    try {
        res = await fetch(CHAT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token
            },
            body: JSON.stringify({
                messages,
                temperature: typeof options.temperature === 'number' ? options.temperature : 0.7,
                max_tokens: typeof options.maxTokens === 'number' ? options.maxTokens : 700
            }),
            signal: controller.signal
        });
    } catch (err) {
        const stopped = err && err.name === 'AbortError';
        if (stopped) {
            throw new AIError('The AI took too long. Please try again.', 'FAILED');
        }
        // A missing function fails at the preflight step, and the browser
        // reports that the same way as a dead network. While the browser is
        // online, the AI endpoint is the likely cause, so say that.
        const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
        throw new AIError(
            offline
                ? 'Could not reach the AI service. Check your connection.'
                : 'AI is not available yet. Please try again later.',
            'FAILED'
        );
    } finally {
        clearTimeout(timer);
    }

    let body = null;
    try {
        body = await res.json();
    } catch {
        body = null;
    }

    if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
            throw new AIError('Your sign-in has ended. Please sign in again.', 'SIGN_IN');
        }
        if (res.status === 429) {
            throw new AIError('The AI is busy right now. Please try again in a minute.', 'LIMIT');
        }
        if (res.status === 404) {
            throw new AIError('AI is not available yet. Please try again later.', 'FAILED');
        }
        if (res.status === 500 && body && /GROQ_KEY/i.test(body.error || '')) {
            throw new AIError('The AI keys are not set on the server.', 'NO_KEY');
        }
        throw new AIError((body && body.error) || 'The AI could not answer. Please try again.', 'FAILED');
    }

    const text = body && typeof body.text === 'string' ? body.text.trim() : '';
    if (!text) throw new AIError('The AI sent an empty answer. Please try again.', 'FAILED');
    return text;
}

/** Build the details string used by the summary writer. */
function summaryFacts(input) {
    const lines = [];
    const p = input.personal || {};
    if (p.title) lines.push('Job title: ' + p.title);
    if (p.location) lines.push('Location: ' + p.location);

    const jobs = (input.experience || []).slice(0, 3);
    jobs.forEach((job, i) => {
        const head = [job.role, job.company].filter(Boolean).join(' at ');
        if (!head) return;
        const dates = job.dates ? ' (' + job.dates + ')' : '';
        lines.push('Job ' + (i + 1) + ': ' + head + dates);
        if (job.bullets) lines.push('  Work: ' + String(job.bullets).replace(/\n/g, '; '));
    });

    if (input.skills) lines.push('Skills: ' + input.skills);
    if (input.education) lines.push('Education: ' + input.education);
    return lines.join('\n');
}

/**
 * Write a short CV summary from the details the user already typed.
 * Returns 2 to 3 plain sentences.
 */
export async function writeSummary(input) {
    const facts = summaryFacts(input || {});
    if (!facts.trim()) {
        throw new AIError('Add your job title or one job first, then try again.', 'EMPTY');
    }

    const messages = [
        {
            role: 'system',
            content:
                'You write CV summaries. Write 2 or 3 short sentences in plain English, ' +
                'same language as the details, no bullet points, no name, no first-person ' +
                'pronouns if you can avoid them, about 45 to 65 words. ' +
                'Use only the facts given. Return only the summary text.'
        },
        { role: 'user', content: 'Write the CV summary from these details:\n' + facts }
    ];
    if (input && input.existing && String(input.existing).trim()) {
        messages.push({
            role: 'user',
            content: 'Improve this current summary and keep the true facts:\n' + String(input.existing).slice(0, 1200)
        });
    }
    return askAI(messages, { temperature: 0.5, maxTokens: 260 });
}

/** Build the facts block used by the per-section writer. */
function cvFactsText(facts) {
    const f = facts || {};
    const lines = [];
    if (f.personal && f.personal.title) lines.push('Job title: ' + f.personal.title);
    if (f.personal && f.personal.location) lines.push('Location: ' + f.personal.location);
    (f.experience || []).slice(0, 3).forEach((job) => {
        const head = [job.role, job.company].filter(Boolean).join(' at ');
        if (!head) return;
        const dates = job.dates ? ' (' + job.dates + ')' : '';
        lines.push('Job: ' + head + dates);
        if (job.bullets) lines.push('  Work: ' + String(job.bullets).replace(/\n/g, '; '));
    });
    if (f.skills) lines.push('Skills: ' + String(f.skills).slice(0, 400));
    if (f.education) lines.push('Education: ' + f.education);
    return lines.join('\n');
}

/** Read the JSON object out of a model answer, even if it added a code fence. */
function readJsonObject(text) {
    const raw = String(text || '').trim();
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) return null;
    try {
        const parsed = JSON.parse(raw.slice(start, end + 1));
        return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
        return null;
    }
}

/**
 * Write one CV section from what the user already typed.
 * input: { title, type, content, hasContent, fields, items, facts, existing }
 * Returns { content, items } — items keep the same keys as the form fields.
 */
export async function writeSection(input) {
    const data = input || {};
    const facts = cvFactsText(data.facts);
    const fields = Array.isArray(data.fields) ? data.fields.filter(Boolean) : [];
    const items = Array.isArray(data.items) ? data.items : [];

    const hasSomething = Boolean(
        facts.trim() ||
            String(data.content || '').trim() ||
            items.some((item) => Object.values(item || {}).some((value) => String(value || '').trim()))
    );
    if (!hasSomething) {
        throw new AIError('Fill in your job title or one detail first, then try again.', 'EMPTY');
    }

    const sampleItem = JSON.stringify(
        Object.fromEntries(fields.map((key) => [key, '']))
    );
    const count = Math.max(items.length, 1);
    const shape = data.hasContent
        ? '{"content":"the section text","items":[]}'
        : '{"content":"","items":[' + Array(count).fill(sampleItem).join(',') + ']}';

    const system =
        'You write one section of a CV (resume). Answer in the same language as the ' +
        'user text; if there is no user text, use plain English. ' +
        'Reply with JSON only. No markdown, no code fence, no extra words. ' +
        'Shape: ' + shape + '. ' +
        'When there is a content box, write 1 to 3 short lines in "content" and leave ' +
        '"items" empty. When there are items, fill one object per input item, in the ' +
        'same order and with exactly these keys: ' + (fields.join(', ') || 'none') + '. ' +
        'Use only the facts the user gives. Never invent employers, schools, dates, ' +
        'numbers, awards or skills. Keep every value short and plain. No bullet symbols.';

    const payload = {
        section: data.title || data.type || 'Section',
        user_details: facts || '(none yet)',
        current_text: String(data.content || data.existing || '').slice(0, 1500),
        items: items.map((item) => {
            const clean = {};
            fields.forEach((key) => {
                clean[key] = String(item?.[key] || '');
            });
            return clean;
        })
    };

    const answer = await askAI(
        [
            { role: 'system', content: system },
            { role: 'user', content: JSON.stringify(payload) }
        ],
        { temperature: 0.5, maxTokens: fields.length ? 900 : 400 }
    );

    const parsed = readJsonObject(answer);
    if (!parsed) {
        throw new AIError('The AI sent a reply we could not read. Please try again.', 'FAILED');
    }

    const outItems = Array.isArray(parsed.items)
        ? parsed.items
              .filter((item) => item && typeof item === 'object')
              .map((item) => {
                  const clean = {};
                  fields.forEach((key) => {
                      if (typeof item[key] === 'string') clean[key] = item[key].trim();
                  });
                  return clean;
              })
        : [];

    const content = typeof parsed.content === 'string' ? parsed.content.trim() : '';
    const wroteItems = outItems.some((item) => Object.values(item).some(Boolean));
    if (!content && !wroteItems) {
        throw new AIError('The AI sent an empty answer. Please try again.', 'FAILED');
    }
    return { content, items: outItems };
}

export const AI_CHAT_SYSTEM =
    'You are the CVNova helper. You answer short questions about CVs, resumes, ' +
    'job applications and how to use CVNova (templates, editing, A4 PDF download, ' +
    'bKash payment). Keep every answer under 90 words, plain and friendly. ' +
    'Use short sentences. If the user writes in Bangla or Banglish, answer in Bangla. ' +
    'When the user asks what to write in a CV section, say in 2 or 3 short lines what ' +
    'belongs there, then give one short example. When the user asks which style, ' +
    'template or design looks good, suggest one clear choice and say why in a few ' +
    'words. Do not invent prices or features. If you are not sure, say so.';

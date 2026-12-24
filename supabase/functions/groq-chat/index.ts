// CVNova — Supabase Edge Function "groq-chat"
//
// The browser calls this function. The Groq keys stay on the server.
// Keys come from Edge Functions -> Secrets: GROQ_KEY_1 ... GROQ_KEY_7.
// Keys are tried in number order on every call. A key that is out of quota
// (429), rejected (401 / 403) or unpaid (402) is skipped, and the next key is
// tried. Nothing about the keys goes back to the browser.
//
// Models: GROQ_MODEL is tried first (default openai/gpt-oss-120b). If Groq
// says that model is gone (retired / unknown), or every key is out of quota
// for it, the function tries the next model in GROQ_MODEL_FALLBACK
// (comma separated) without any code change. GROQ_MODEL_FALLBACK defaults to
// openai/gpt-oss-20b,llama-3.1-8b-instant.

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const KEY_COUNT = 7;
const MAX_BODY_BYTES = 64 * 1024;
const MAX_MESSAGES = 40;
const MAX_CHARS = 8000;
const TIMEOUT_MS = 25000;

// Status codes that mean "this key is no good right now, use the next one".
const ROTATE_ON = new Set([401, 402, 403, 429]);

// llama-3.3-70b-versatile was shut down for free and developer tiers on
// 16 August 2026. openai/gpt-oss-120b is Groq's replacement for it.
const PRIMARY_MODEL = Deno.env.get('GROQ_MODEL') ?? 'openai/gpt-oss-120b';
const FALLBACK_MODELS = (
    Deno.env.get('GROQ_MODEL_FALLBACK') ?? 'openai/gpt-oss-20b,llama-3.1-8b-instant'
)
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
const MODELS = [PRIMARY_MODEL, ...FALLBACK_MODELS.filter((name) => name !== PRIMARY_MODEL)];

const ALLOWED_ORIGINS = (
    Deno.env.get('ALLOWED_ORIGINS') ??
    [
        'https://md-shihab-hossain-sheikh.github.io',
        'http://localhost:3000',
        'http://127.0.0.1:3000'
    ].join(',')
)
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

type Turn = { role: 'system' | 'user' | 'assistant'; content: string };

// Preview and dev hosts of this project (they change per chat, so match the end).
const DEV_ORIGIN_ENDS = ['.agent37.app', '.freebuff.site'];

function isAllowedOrigin(origin: string): boolean {
    if (ALLOWED_ORIGINS.includes(origin)) return true;
    try {
        const { protocol, hostname } = new URL(origin);
        return protocol === 'https:' && DEV_ORIGIN_ENDS.some((end) => hostname.endsWith(end));
    } catch {
        return false;
    }
}

function headersFor(origin: string | null): Record<string, string> {
    const allow = origin && isAllowedOrigin(origin) ? origin : ALLOWED_ORIGINS[0] ?? '';
    return {
        'Access-Control-Allow-Origin': allow,
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Content-Type': 'application/json',
        Vary: 'Origin'
    };
}

function reply(origin: string | null, status: number, body: unknown): Response {
    return new Response(JSON.stringify(body), { status, headers: headersFor(origin) });
}

function loadKeys(): string[] {
    const keys: string[] = [];
    for (let i = 1; i <= KEY_COUNT; i++) {
        const value = Deno.env.get(`GROQ_KEY_${i}`);
        if (value && value.trim()) keys.push(value.trim());
    }
    return keys;
}

function readMessages(input: unknown): Turn[] | string {
    if (!Array.isArray(input) || input.length === 0 || input.length > MAX_MESSAGES) {
        return `messages must be a list of 1 to ${MAX_MESSAGES} items.`;
    }
    const turns: Turn[] = [];
    for (const item of input) {
        if (!item || typeof item !== 'object') return 'Each message must be an object.';
        const { role, content } = item as Record<string, unknown>;
        if (role !== 'system' && role !== 'user' && role !== 'assistant') {
            return 'role must be system, user or assistant.';
        }
        if (typeof content !== 'string' || content.trim() === '') {
            return 'content must be a non-empty string.';
        }
        if (content.length > MAX_CHARS) return `content must be under ${MAX_CHARS} characters.`;
        turns.push({ role, content });
    }
    return turns;
}

function errorText(raw: string): string {
    try {
        const parsed = JSON.parse(raw);
        const message = parsed?.error?.message ?? parsed?.message;
        if (typeof message === 'string' && message) return message;
    } catch {
        // The body was not JSON. Fall through.
    }
    return raw.slice(0, 300) || 'Groq returned an error with no body.';
}

function errorCode(raw: string): string {
    try {
        const parsed = JSON.parse(raw);
        const code = parsed?.error?.code;
        return typeof code === 'string' ? code : '';
    } catch {
        return '';
    }
}

function answerText(raw: string): string | null {
    try {
        const parsed = JSON.parse(raw);
        const text = parsed?.choices?.[0]?.message?.content;
        return typeof text === 'string' ? text : null;
    } catch {
        return null;
    }
}

// Groq answers 404 (unknown model) or 400 with a "model_decommissioned" /
// "model_not_found" code when a model is retired. Another key will not help,
// but another model will.
function isRetiredModel(status: number, raw: string): boolean {
    const code = errorCode(raw).toLowerCase();
    if (code === 'model_decommissioned' || code === 'model_not_found') return true;
    if (status !== 400 && status !== 404) return false;
    const message = errorText(raw).toLowerCase();
    return (
        message.includes('does not exist') ||
        message.includes('decommission') ||
        message.includes('no longer') ||
        message.includes('not found') ||
        message.includes('unknown model')
    );
}

async function askGroq(key: string, payload: unknown) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
        const res = await fetch(GROQ_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${key}`
            },
            body: JSON.stringify(payload),
            signal: controller.signal
        });
        return { ok: res.ok, status: res.status, raw: await res.text() };
    } catch (err) {
        const timeout = (err as Error)?.name === 'AbortError';
        return {
            ok: false,
            status: timeout ? 504 : 502,
            raw: JSON.stringify({
                error: {
                    message: timeout ? 'Groq did not answer in time.' : 'Could not reach Groq.'
                }
            })
        };
    } finally {
        clearTimeout(timer);
    }
}

Deno.serve(async (req: Request): Promise<Response> => {
    const origin = req.headers.get('origin');

    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: headersFor(origin) });
    }
    if (req.method !== 'POST') {
        return reply(origin, 405, { error: 'Use POST.' });
    }

    const body = await req.text();
    if (body.length > MAX_BODY_BYTES) {
        return reply(origin, 413, { error: 'The request body is too large.' });
    }

    let input: Record<string, unknown>;
    try {
        input = JSON.parse(body);
    } catch {
        return reply(origin, 400, { error: 'The body must be JSON.' });
    }

    const messages = readMessages(input.messages);
    if (typeof messages === 'string') {
        return reply(origin, 400, { error: messages });
    }

    const keys = loadKeys();
    if (keys.length === 0) {
        return reply(origin, 500, {
            error: 'No Groq key is set. Add GROQ_KEY_1 ... GROQ_KEY_7 in Edge Functions -> Secrets.'
        });
    }

    const maxTokens = typeof input.max_tokens === 'number' ? input.max_tokens : 1024;
    const temperature = typeof input.temperature === 'number' ? input.temperature : 0.7;

    // gpt-oss models think before they answer, and the thinking eats the token
    // budget. "low" keeps most of the budget for the answer.
    const buildPayload = (model: string, tokens: number) => ({
        model,
        messages,
        stream: false,
        reasoning_effort: 'low',
        temperature,
        max_tokens: tokens
    });

    const skipped: string[] = [];
    const modelsTried: string[] = [];
    const retiredModels: string[] = [];
    let lastError = 'The AI could not answer. Please try again.';
    let lastStatus = 502;

    for (const model of MODELS) {
        modelsTried.push(model);
        let allKeysBusy = true;

        for (let index = 0; index < keys.length; index++) {
            const result = await askGroq(keys[index], buildPayload(model, maxTokens));
            const keyNumber = index + 1;

            if (result.ok) {
                let text = answerText(result.raw);
                if (text === null) {
                    return reply(origin, 502, {
                        error: 'Groq sent a reply we could not read.',
                        key: keyNumber,
                        model
                    });
                }
                // The whole budget went to the thinking, so the answer is empty.
                // Try once more with a bigger budget.
                if (text.trim() === '' && maxTokens < 3000) {
                    const retry = await askGroq(keys[index], buildPayload(model, 3000));
                    const retryText = retry.ok ? answerText(retry.raw) : null;
                    if (retryText && retryText.trim() !== '') text = retryText;
                }
                if (text.trim() === '') {
                    // Do not stop here. The next model may answer.
                    lastError = 'Groq sent an empty answer. Please try again.';
                    lastStatus = 502;
                    allKeysBusy = false;
                    continue;
                }
                return reply(origin, 200, {
                    text,
                    model,
                    primary_model: PRIMARY_MODEL,
                    fallback: model !== PRIMARY_MODEL,
                    key: keyNumber,
                    keys_tried: keyNumber,
                    models_tried: modelsTried
                });
            }

            if (isRetiredModel(result.status, result.raw)) {
                // This model is gone. Try the next model with the same keys.
                skipped.push(`${model}: status ${result.status} (model retired or unknown)`);
                retiredModels.push(model);
                allKeysBusy = false;
                break;
            }

            if (ROTATE_ON.has(result.status)) {
                skipped.push(`key ${keyNumber}: status ${result.status}`);
                continue;
            }

            // 400 / 422 mean the request itself is wrong.
            // Another key or model will not help, so stop here.
            return reply(origin, result.status >= 500 ? 502 : result.status, {
                error: errorText(result.raw),
                key: keyNumber,
                model,
                status: result.status
            });
        }

        // Every key was busy (out of quota) for this model. The free quota is
        // per model, so the next model may still work.
        if (allKeysBusy) {
            lastError = 'Every Groq key is out of quota for this model.';
            lastStatus = 429;
        }
    }

    if (retiredModels.length === MODELS.length) {
        return reply(origin, 503, {
            error:
                'Every Groq model is retired or unknown. Set GROQ_MODEL or GROQ_MODEL_FALLBACK ' +
                'in Edge Functions -> Secrets with a current Groq model name.',
            models_tried: modelsTried,
            skipped
        });
    }

    return reply(origin, lastStatus, {
        error: lastError,
        models_tried: modelsTried,
        skipped
    });
});

import { GatewayClient, generateText } from '@heysagnik/inferkit';
import { SYSTEM } from './prompt';

// nemotron-3-5-bolt-e4b timed out on the gateway; switch back here once it responds.
const MODEL = 'nemotron-3-5-lightning-30b';

// Simple per-visitor limit so one person can't use up the quota. Resets when the server restarts.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter(t => now - t < 60000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 20;
}

const fail = (status, error) => Response.json({ error }, { status });

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const sent = Array.isArray(body?.messages) ? body.messages.slice(-10) : [];
  const valid = sent.every(m => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string');
  const last = sent.at(-1);
  if (!valid || last?.role !== 'user' || !last.content.trim() || last.content.length > 500) {
    return fail(400, 'Invalid message');
  }
  if (limited(request.headers.get('x-forwarded-for') ?? 'local')) return fail(429, 'Too many messages');
  if (!process.env.INFERKIT_API_KEY) return fail(500, 'INFERKIT_API_KEY is not set');

  try {
    const gateway = new GatewayClient({
      apiKey: process.env.INFERKIT_API_KEY,
      baseUrl: 'https://inferkit.sagnik.workers.dev',
    });
    const { text } = await generateText(gateway, {
      model: MODEL,
      system: SYSTEM,
      messages: sent.map(({ role, content }) => ({ role, content: content.slice(0, 1500) })),
      temperature: 0.3,
      max_tokens: 800, // leaves headroom if the model reasons first
      chat_template_kwargs: { enable_thinking: false },
    }, { timeoutMs: 15000, maxRetries: 1, signal: AbortSignal.timeout(18000) });
    const reply = text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
    if (!reply) throw new Error('Empty reply');
    return Response.json({ reply });
  } catch (error) {
    console.error(error.message, error.requestId ?? '');
    return fail(502, 'The assistant is unavailable');
  }
}
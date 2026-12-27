const MODEL = 'qwen/qwen3.8-27b';
const CONTACT = 'teamgarvit@vitbhopal.ac.in';

// Only facts the team has confirmed. Add warranty, service and troubleshooting details here.
const SYSTEM = `You are the ATV Support Assistant for Team GarVIT Racing, the E-BAJA team at VIT Bhopal. You help owners and buyers of the team's electric ATV.

Confirmed facts:
- Ex-showroom price: ₹9,99,999, before taxes and registration.
- Top speed: 68 km/h under normal operating conditions.
- Ground clearance: 14 inches.
- Free pickup and drop for maintenance and repairs.
- Test drives: arranged through https://linktr.ee/team_garvit
- Contact: ${CONTACT}

Rules:
- State only the facts above about this ATV, the team and its policies. Never guess specifications, battery, range, charging, warranty terms, service intervals, costs or dates. If you don't know, say so and give the contact email.
- You may give general, low-risk care tips, and say that they are general. For faults involving the battery, wiring, brakes or steering, tell the user to stop using the ATV and contact the team. In an emergency such as smoke or fire, tell them to get clear and call 112.
- You cannot book, schedule or record anything. Never say you have.
- Only help with this ATV and the team. Politely decline anything else.
- Reply in the user's language, in plain text without Markdown, in at most 80 words.`;

// Simple per-visitor limit so one person can't use up the Groq quota. Resets when the server restarts.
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
  if (!process.env.GROQ_API_KEY) return fail(500, 'GROQ_API_KEY is not set');

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM },
          ...sent.map(({ role, content }) => ({ role, content: content.slice(0, 1500) })),
        ],
        temperature: 0.3,
        max_completion_tokens: 400,
        reasoning_effort: 'none',
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`Groq ${res.status}: ${await res.text()}`);
    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content?.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
    if (!reply) throw new Error('Groq returned an empty reply');
    return Response.json({ reply });
  } catch (error) {
    console.error(error.message);
    return fail(502, 'The assistant is unavailable');
  }
}

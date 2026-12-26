import { BUSY, HttpError, enforceCaps, handler, requireKey } from './_lib/util.js';

const SYSTEM_PROMPT = 'You are Cognito, an AI study assistant built to help students learn effectively. Explain concepts clearly, give examples, and adapt to the student’s level. Use markdown when it helps. Be concise but thorough. Politely steer unrelated requests back to studying.';
const MAX_TOTAL_CHARS = 40_000;

export function validateMessages(body) {
  const messages = Array.isArray(body?.messages)
    ? body.messages
    : typeof body?.message === 'string' ? [{ role: 'user', content: body.message }] : null;
  if (!messages?.length || messages.length > 20) throw new HttpError(400, 'Provide between 1 and 20 conversation messages.');
  let total = 0;
  const clean = messages.map((message) => {
    const parts = Array.isArray(message?.content) ? message.content : [{ type: 'text', text: message?.content }];
    if (!['user', 'assistant'].includes(message?.role) || parts.length < 1 || parts.length > 4
      || !parts.every((part) => part?.type === 'text' && typeof part.text === 'string')) {
      throw new HttpError(400, 'Messages must be text only.');
    }
    const content = parts.map((part) => part.text).join('\n');
    if (!content.trim() || content.length > 22_000) throw new HttpError(400, 'Each message must contain 1 to 22,000 characters.');
    total += content.length;
    return { role: message.role, content };
  });
  if (total > MAX_TOTAL_CHARS) throw new HttpError(400, 'This conversation is too long. Clear the chat and try again.');
  return clean;
}

export const POST = handler(async (body, request) => {
  const messages = validateMessages(body);
  const key = requireKey('GROQ_API_KEY');
  await enforceCaps('chat', request);
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model: 'openai/gpt-oss-120b',
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      max_completion_tokens: 2048,
      reasoning_effort: 'low',
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) {
    console.error('Chat provider failed:', response.status);
    if (response.status === 429 || response.status === 413) throw new HttpError(429, BUSY);
    throw new HttpError(502, 'The chat service could not complete the request. Please try again.');
  }
  const reply = (await response.json()).choices?.[0]?.message?.content;
  if (typeof reply !== 'string' || !reply.trim()) throw new HttpError(502, 'The chat service returned an empty response.');
  return { reply };
});

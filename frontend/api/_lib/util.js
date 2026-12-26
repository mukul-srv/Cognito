// Shared by the public API functions (underscore folders are not routed by Vercel).
import { createHash } from 'node:crypto';
import { getCache } from '@vercel/functions';

export const LIMITS = {
  chat: { perMinute: 6, perDay: 60, globalPerDay: 500 },
  // YouTube search costs 100 of 10,000 daily units.
  recommend: { perMinute: 3, perDay: 15, globalPerDay: 80 },
  summarize: { perMinute: 2, perDay: 5, globalPerDay: 40 },
};
const MAX_BODY_CHARS = 200_000;

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const BUSY = 'The free quota for this tool is used up for now. Please try again later.';

const sha = (value) => createHash('sha256').update(value).digest('hex');
let store;
// Runtime Cache on Vercel; getCache() itself falls back to memory elsewhere.
export const cache = () => (store ??= getCache({ namespace: 'cognito', keyHashFunction: sha }));

export async function enforceCaps(tool, request) {
  const ip = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const who = sha(`${ip}|${process.env.GOOGLE_API_KEY || ''}`).slice(0, 24);
  const now = Date.now();
  const day = Math.floor(now / 86_400_000);
  const limit = LIMITS[tool];
  const counters = [
    [`${tool}:minute:${who}:${Math.floor(now / 60_000)}`, limit.perMinute, 60, 'Too many requests. Please wait a minute and try again.'],
    [`${tool}:day:${who}:${day}`, limit.perDay, 86_400, 'You have reached today’s limit for this tool. Please come back tomorrow.'],
    [`${tool}:global:${day}`, limit.globalPerDay, 86_400, 'This tool has reached its limit for today across all visitors. Please come back tomorrow.'],
  ];
  // shortcut: read-then-write is not atomic and the cache is per region, so bursts can overshoot; use an atomic store (Redis INCR) if caps must be exact.
  const used = await Promise.all(counters.map(async ([key]) => Number(await cache().get(key)) || 0));
  counters.forEach(([, max, , message], i) => {
    if (used[i] >= max) throw new HttpError(429, message);
  });
  await Promise.all(counters.map(([key, , ttl], i) => cache().set(key, used[i] + 1, { ttl })));
}

export const handler = (run) => async (request) => {
  try {
    // Requiring JSON forces a CORS preflight, so other sites cannot spend the quota from a visitor's browser.
    if (!request.headers.get('content-type')?.startsWith('application/json')) throw new HttpError(415, 'Send a JSON body.');
    const text = await request.text();
    if (text.length > MAX_BODY_CHARS) throw new HttpError(413, 'Request body is too large.');
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      throw new HttpError(400, 'Send a JSON body.');
    }
    return Response.json(await run(body, request));
  } catch (error) {
    if (error instanceof HttpError) return Response.json({ error: error.message }, { status: error.status });
    console.error('API request failed:', error?.message);
    return Response.json({ error: 'The service could not complete the request. Please try again.' }, { status: 502 });
  }
};

export const requireKey = (name) => {
  const value = process.env[name];
  if (!value) throw new HttpError(503, 'This tool is not configured.');
  return value;
};

export async function youtube(path, params) {
  const response = await fetch(`https://www.googleapis.com/youtube/v3/${path}?${new URLSearchParams(params)}`, {
    headers: { 'x-goog-api-key': requireKey('YOUTUBE_API_KEY') },
    signal: AbortSignal.timeout(10_000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const reason = data?.error?.errors?.[0]?.reason;
    console.error('YouTube API failed:', response.status, reason);
    if (response.status === 429 || /quota|rateLimit/i.test(reason || '')) throw new HttpError(429, BUSY);
    throw new HttpError(502, 'YouTube could not be reached. Please try again.');
  }
  return data.items || [];
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
export const decodeEntities = (text = '') => text.replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot|apos);/gi, (match, code) => {
  if (code[0] !== '#') return ENTITIES[code.toLowerCase()];
  const point = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1));
  return point <= 0x10ffff ? String.fromCodePoint(point) : match;
});

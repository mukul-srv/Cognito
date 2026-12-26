import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { beforeEach, test } from 'node:test';
import { analyzeCsv } from '../src/analyzer.ts';
import { LIMITS, enforceCaps } from '../api/_lib/util.js';
import { POST as chat, validateMessages } from '../api/chat.js';
import { POST as recommend } from '../api/recommend.js';
import { POST as summarize, MODELS, seconds, videoId } from '../api/summarize.js';

Object.assign(process.env, { GROQ_API_KEY: 'g-secret', GOOGLE_API_KEY: 'a-secret', YOUTUBE_API_KEY: 'y-secret' });
let calls;
let reply;
beforeEach(() => {
  calls = [];
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    return reply(String(url));
  };
});
let visitor = 0;
const request = (body, ip = `10.0.0.${++visitor}`) => new Request('http://x/api', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-real-ip': ip },
  body: JSON.stringify(body),
});
const run = async (route, body, ip) => {
  const response = await route(request(body, ip));
  return [response.status, await response.json()];
};

test('analyser: weak needs low accuracy AND slow answers', () => {
  const stats = analyzeCsv('\uFEFFTopic,Correct,Time_Taken\r\n"Sets, maps",0,100\r\n"Sets, maps",1,90\r\nFast,0,10\r\nSlow,1,200\r\nBad,2,5\r\nBad,1,\r\n');
  assert.deepEqual(stats.map((s) => [s.topic, s.weak]), [['Fast', false], ['Sets, maps', true], ['Slow', false]]);
  assert.equal(stats[1].accuracy, 0.5);
  assert.equal(stats[1].averageTime, 95);
  assert.throws(() => analyzeCsv('Topic,Score\nMath,1'), /missing required columns: Correct, Time_Taken/);
  assert.throws(() => analyzeCsv('Topic,Correct,Time_Taken\n'), /no valid rows/);
});

test('analyser: sample file matches backend/analyzer.py', () => {
  const stats = analyzeCsv(readFileSync(new URL('../public/sample-performance.csv', import.meta.url), 'utf8'));
  assert.deepEqual(stats.filter((s) => s.weak).map((s) => s.topic), ['Representing and Reasoning with Uncertain Knowledge']);
});

test('YouTube URL and duration parsing', () => {
  for (const url of ['https://youtu.be/WUvTyaaNkzM?t=4', 'https://www.youtube.com/watch?v=WUvTyaaNkzM&list=x', 'https://m.youtube.com/shorts/WUvTyaaNkzM']) {
    assert.equal(videoId(url), 'WUvTyaaNkzM');
  }
  for (const url of ['https://evil.com/watch?v=WUvTyaaNkzM', 'https://youtube.com.evil.com/watch?v=WUvTyaaNkzM', 'https://youtu.be/short', 'ftp://youtu.be/WUvTyaaNkzM', 'nope', 5]) {
    assert.equal(videoId(url), null);
  }
  assert.equal(seconds('PT1H2M3S'), 3723);
  assert.equal(seconds('P0D'), 0);
});

test('validation rejects before any provider call', async () => {
  assert.throws(() => validateMessages({ messages: [{ role: 'system', content: 'x' }] }));
  assert.throws(() => validateMessages({ messages: [{ role: 'user', content: [{ type: 'image_url' }] }] }));
  assert.throws(() => validateMessages({ messages: Array(3).fill({ role: 'user', content: 'x'.repeat(20_000) }) }));
  for (const [route, body] of [[chat, {}], [recommend, { topic: ' ' }], [summarize, { videoUrl: 'https://vimeo.com/1' }]]) {
    assert.equal((await run(route, body))[0], 400);
  }
  const form = await chat(new Request('http://x/api', { method: 'POST', body: '{}' }));
  assert.equal(form.status, 415);
  assert.equal(calls.length, 0);
});

test('caps: per minute, per day and global', async () => {
  const saved = { ...LIMITS.chat };
  Object.assign(LIMITS.chat, { perMinute: 2, perDay: 10, globalPerDay: 3 });
  await enforceCaps('chat', request({}, '1.1.1.1'));
  await enforceCaps('chat', request({}, '1.1.1.1'));
  await assert.rejects(enforceCaps('chat', request({}, '1.1.1.1')), { status: 429, message: /wait a minute/ });
  await enforceCaps('chat', request({}, '2.2.2.2'));
  await assert.rejects(enforceCaps('chat', request({}, '3.3.3.3')), { status: 429, message: /across all visitors/ });
  reply = () => assert.fail('provider must not be called');
  assert.equal((await run(chat, { message: 'hi' }))[0], 429);
  Object.assign(LIMITS.chat, saved, { perDay: 0 });
  await assert.rejects(enforceCaps('chat', request({}, '4.4.4.4')), { status: 429, message: /today/ });
  Object.assign(LIMITS.chat, saved);
});

test('provider errors never leak and quota maps to 429', async () => {
  reply = () => new Response('{"error":{"message":"key g-secret bad"}}', { status: 401 });
  const [status, body] = await run(chat, { message: 'hi' });
  assert.equal(status, 502);
  assert.doesNotMatch(JSON.stringify(body), /secret/);
  reply = () => new Response('{}', { status: 429 });
  assert.equal((await run(chat, { message: 'hi' }))[0], 429);
  reply = () => Response.json({ error: { errors: [{ reason: 'quotaExceeded' }] } }, { status: 403 });
  assert.equal((await run(recommend, { topic: 'quota' }))[0], 429);
});

test('recommend returns the UI shape and caches by normalised topic', async () => {
  reply = () => Response.json({ items: [{ id: { videoId: 'abcdefghijk' }, snippet: { title: 'Ohm&#39;s law', description: 'd', thumbnails: { medium: { url: 't' } } } }] });
  const [, first] = await run(recommend, { topic: 'Ohms  Law' });
  assert.equal(first.recommendations[0].videos[0].title, "Ohm's law");
  await run(recommend, { topic: 'ohms law' });
  assert.equal(calls.length, 1);
});

test('summarize falls back to the next model and rejects long videos', async () => {
  let length = 'PT10M';
  reply = (url) => {
    if (url.includes('/videos?')) return Response.json({ items: [{ snippet: { title: 'T', liveBroadcastContent: 'none' }, contentDetails: { duration: length } }] });
    if (url.includes(MODELS[0][0])) return new Response('{}', { status: 503 });
    return Response.json({ candidates: [{ content: { parts: [{ text: 'notes' }] } }] });
  };
  assert.deepEqual(await run(summarize, { videoUrl: 'https://youtu.be/aaaaaaaaaaa' }), [200, { summary: 'notes', title: 'T' }]);
  assert.equal(calls.length, 3);
  length = 'PT2H';
  const [status] = await run(summarize, { videoUrl: 'https://youtu.be/bbbbbbbbbbb' });
  assert.equal(status, 422);
});

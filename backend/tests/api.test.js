const assert = require('node:assert/strict');
const { once } = require('node:events');
const { after, before, test } = require('node:test');

process.env.NODE_ENV = 'test';
delete process.env.VERCEL;
process.env.COGNITO_ENABLE_LOCAL_AI = 'true';
process.env.CORS_ORIGINS = 'http://localhost:5173';
process.env.GROQ_API_KEY = 'gsk_test_placeholder';

const app = require('../index');
let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('health and root endpoints respond', async () => {
  const health = await fetch(`${baseUrl}/health`);
  assert.equal(health.status, 200);
  assert.equal((await health.json()).status, 'ok');

  const root = await fetch(`${baseUrl}/`);
  assert.equal(root.status, 200);
  assert.equal(await root.text(), 'Cognito backend is running.');
});

test('chat rejects an empty conversation', async () => {
  const response = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [] }),
  });

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /between 1 and 20/);
});

test('recommendation rejects a blank topic', async () => {
  const response = await fetch(`${baseUrl}/api/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic: '   ' }),
  });

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /topic between 1 and 200/);
});

test('summarization rejects non-YouTube hosts', async () => {
  const response = await fetch(`${baseUrl}/api/summarize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ videoUrl: 'https://example.com/video' }),
  });

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Only YouTube/);
});

test('upload rejects files without a CSV extension', async () => {
  const form = new FormData();
  form.append('file', new Blob(['not a csv']), 'notes.txt');

  const response = await fetch(`${baseUrl}/api/analyze/upload`, { method: 'POST', body: form });

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Only CSV files/);
});

test('CORS rejects an unapproved origin', async () => {
  const response = await fetch(`${baseUrl}/health`, { headers: { Origin: 'https://unapproved.example' } });

  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { error: 'Origin not allowed.' });
});

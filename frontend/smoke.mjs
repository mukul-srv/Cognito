// Usage: node smoke.mjs <site url>. Spends one real call per tool. Needs Playwright installed (PLAYWRIGHT=<module path> to point at one).
import assert from 'node:assert/strict';

const origin = process.argv[2];
assert.ok(origin, 'Usage: node smoke.mjs <site url>');
const { chromium } = (await import(process.env.PLAYWRIGHT || 'playwright')).default;
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(150_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const open = (name) => page.locator('.library-sidebar').getByText(name, { exact: true }).click();
  const api = async (path, act) => {
    const [response] = await Promise.all([page.waitForResponse((r) => r.url() === new URL(path, origin).href), act()]);
    const body = await response.json();
    assert.equal(response.status(), 200, `${path}: ${body.error}`);
    console.log('ok', path, JSON.stringify(body).slice(0, 160));
    return body;
  };

  // A protected preview needs its bypass secret once; it becomes a cookie for this origin only.
  if (process.env.VERCEL_BYPASS) await page.goto(new URL(`/?x-vercel-protection-bypass=${process.env.VERCEL_BYPASS}&x-vercel-set-bypass-cookie=true`, origin).href);
  await page.goto(new URL('/library', origin).href);
  await open('AI Brainstorm');
  await page.locator('textarea').fill('What is 17 * 23? Reply with the number.');
  const { reply } = await api('/api/chat', () => page.locator('textarea').press('Enter'));
  assert.match(reply, /391/);

  await open('File Analyzer');
  await page.getByText('Try a sample file').click();
  await page.getByText('Analyze file', { exact: true }).click();
  await page.getByRole('cell', { name: /Uncertain Knowledge \(weak\)/ }).waitFor();
  console.log('ok analyzer (in browser)');

  await open('Video Recommender');
  await page.locator('#recommend-topic').fill('French Revolution causes');
  const { recommendations } = await api('/api/recommend', () => page.locator('#recommend-topic').press('Enter'));
  assert.match(recommendations[0].videos[0].url, /youtube\.com\/watch\?v=/);
  assert.match(JSON.stringify(recommendations), /revolution/i);

  await open('Video Summarizer');
  await page.locator('input[type=url]').fill('https://youtu.be/WUvTyaaNkzM');
  const { summary } = await api('/api/summarize', () => page.locator('input[type=url]').press('Enter'));
  assert.match(summary, /circle|ring/i);

  assert.deepEqual(errors, []);
  console.log('PASS', origin);
} finally {
  await browser.close();
}

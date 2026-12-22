import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const path = 'packages/jobdeck/rum/csharp/Generated/wwwroot/metrics.js';
const source = await readFile(path, 'utf8');
const { reportBrowserMetrics } = await import(`data:text/javascript,${encodeURIComponent(source)}`);

test('reports only contract fields and returns the HTTP error response', async (t) => {
  const response = new Response(null, { status: 400 });
  const pending = Promise.resolve(response);
  const fetch = t.mock.method(globalThis, 'fetch', () => pending);
  const timing = { durationMs: 0, transferBytes: 0, classifiableCount: 1, cachedCount: 0 };
  const metrics = {
    page: 'home', lcpMs: 0, fcpMs: undefined, unexpected: 'ignore',
    assets: { ...timing, url: 'ignore' },
    wasm: { durationMs: 0, framework: { ...timing, url: 'ignore' }, unexpected: true },
  };

  assert.strictEqual(await reportBrowserMetrics(metrics, 'token'), response);
  assert.equal(fetch.mock.callCount(), 1);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, '/rum/v1/metrics');
  assert.equal(options.method, 'POST');
  assert.equal(options.mode, 'same-origin');
  assert.equal(options.credentials, 'same-origin');
  assert.equal(options.keepalive, true);
  assert.deepEqual(options.headers, { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': 'token' });
  assert.deepEqual(JSON.parse(options.body), {
    page: 'home', lcpMs: 0, assets: timing, wasm: { durationMs: 0, framework: timing },
  });
});

test('rejects a missing CSRF token before sending anything', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch');
  await assert.rejects(reportBrowserMetrics({ page: 'home', lcpMs: 0 }, ''), TypeError);
  assert.equal(fetch.mock.callCount(), 0);
});

test('rejects if fetch fails', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('network failure'); });
  await assert.rejects(reportBrowserMetrics({ page: 'home', lcpMs: 0 }, 'token'));
});

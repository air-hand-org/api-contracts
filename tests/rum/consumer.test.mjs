import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { test } from 'node:test';

const asset = '/_content/Jobdeck.Rum.Contracts/metrics.js';

test('published NuGet consumer serves the module and receives reports', { timeout: 30_000 }, async (t) => {
  const server = spawn('dotnet', ['Consumer.dll', '--urls', 'http://127.0.0.1:0'], {
    cwd: process.argv[2], stdio: ['ignore', 'pipe', 'inherit'],
    env: { ...process.env, ASPNETCORE_ENVIRONMENT: 'Production' },
  });
  t.after(() => server.kill());
  const origin = await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.once('exit', (code) => reject(new Error(`Consumer exited: ${code}`)));
    const lines = createInterface({ input: server.stdout });
    lines.on('line', (line) => {
      const match = /Now listening on: (http:\/\/127\.0\.0\.1:\d+)/.exec(line);
      if (match) resolve(match[1]);
    });
    t.signal.addEventListener('abort', () => reject(t.signal.reason), { once: true });
  });

  const fetch = globalThis.fetch;
  const response = await fetch(origin + asset);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /javascript/);
  const source = await response.text();
  assert.equal(source, await readFile('packages/jobdeck/rum/csharp/wwwroot/metrics.js', 'utf8'));
  const { reportBrowserMetrics } = await import(`data:text/javascript,${encodeURIComponent(source)}`);
  // Resolve relative URLs the way a browser at the consumer's origin does.
  t.mock.method(globalThis, 'fetch', (path, options) => fetch(new URL(path, origin), options));

  const metrics = { page: 'home', lcpMs: 0, wasm: { durationMs: 5 } };
  assert.equal((await reportBrowserMetrics(metrics, 'test-token')).status, 204);
  assert.equal((await reportBrowserMetrics(metrics, 'wrong-token')).status, 400);
  for (const invalid of [
    { ...metrics, extra: true },
    { ...metrics, wasm: { ...metrics.wasm, extra: true } },
    { ...metrics, assets: { durationMs: 0 } },
  ]) {
    assert.equal((await fetch(origin + '/rum/v1/metrics', {
      method: 'POST', headers: { 'X-CSRF-TOKEN': 'test-token', 'Content-Type': 'application/json' },
      body: JSON.stringify(invalid),
    })).status, 400);
  }
  assert.equal((await fetch(origin + '/rum/v1/metrics', {
    method: 'POST', headers: { 'X-CSRF-TOKEN': 'test-token' }, body: 'not JSON',
  })).status, 415);
});

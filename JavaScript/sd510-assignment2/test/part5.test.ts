// Part 5: the app works with the Campus Events server (which sends no CORS headers) through the Vite proxy.
// You change two files: vite.config.ts and src/config.ts.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type ProxyOptions } from 'vite';
import config from '../vite.config.ts';
import { API_ORIGIN } from '../src/config.ts';
import { startEventsServer } from '../server/events-server.ts';

function proxyRule(prefix: string): ProxyOptions {
  const proxy = config.server?.proxy;
  assert.ok(proxy, 'vite.config.ts has no server.proxy option yet.');
  const rule = proxy[prefix];
  assert.ok(rule, `server.proxy needs a '${prefix}' entry.`);
  assert.ok(typeof rule === 'object', `Write the '${prefix}' entry as an object: { target: ..., changeOrigin: true }.`);
  return rule;
}

test("Part 5: vite.config.ts forwards /api to http://localhost:4000", () => {
  const rule = proxyRule('/api');
  assert.equal(String(rule.target).replace(/\/$/, ''), 'http://localhost:4000');
  assert.equal(rule.changeOrigin, true, 'Add changeOrigin: true.');
});

test("Part 5: vite.config.ts forwards /app to http://localhost:4000", () => {
  const rule = proxyRule('/app');
  assert.equal(String(rule.target).replace(/\/$/, ''), 'http://localhost:4000');
  assert.equal(rule.changeOrigin, true, 'Add changeOrigin: true.');
});

test("Part 5: src/config.ts sends the app's requests to its own origin", () => {
  assert.equal(API_ORIGIN, '',
    "API_ORIGIN must be '' so the page requests /api/... and /app/... from its own origin (http://localhost:5173), and Vite forwards them.");
});

test('Part 5: requests through the Vite server reach the events server', async () => {
  const apiRule = proxyRule('/api');
  const appRule = proxyRule('/app');
  const events = await startEventsServer({ port: 0, quiet: true });
  const vite = await createServer({
    configFile: false,
    logLevel: 'silent',
    server: {
      port: 5199,
      strictPort: false,
      proxy: { '/api': { ...apiRule, target: events.url }, '/app': { ...appRule, target: events.url } },
    },
  });
  try {
    await vite.listen();
    const pageUrl = vite.resolvedUrls?.local[0];
    assert.ok(pageUrl, 'The Vite server did not start.');
    const list = await fetch(new URL(`${API_ORIGIN}/api/events`, pageUrl), { headers: { 'x-api-key': 'sd510-a2-key' } });
    assert.equal(list.status, 200);
    assert.equal(list.headers.get('access-control-allow-origin'), null, 'The events server sends no CORS headers.');
    const token = events.tokenFor('alex@mitt.ca');
    const mine = await fetch(new URL(`${API_ORIGIN}/app/bookings`, pageUrl), { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(mine.status, 200);
    assert.deepEqual(events.requests(), ['GET /api/events', 'GET /app/bookings']);
  } finally {
    await vite.close();
    await events.stop();
  }
});

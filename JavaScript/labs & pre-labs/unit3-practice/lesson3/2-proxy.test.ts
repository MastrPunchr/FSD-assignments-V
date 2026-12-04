// Lesson 3, Exercise 2: the page works with npm run server:no-cors through the Vite proxy.
// You change two files: vite.config.ts and src/config.ts. Lesson 3, Part 5 shows how.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type ProxyOptions } from 'vite';
import config from '../vite.config.ts';
import { API_ORIGIN } from '../src/config.ts';
import { startShopServer, LOCAL_API_KEY } from '../server/test-helpers.ts';

function apiProxy(): ProxyOptions {
  const proxy = config.server?.proxy;
  assert.ok(proxy, 'vite.config.ts has no server.proxy option yet.');
  const rule = proxy['/api'];
  assert.ok(rule, "server.proxy needs a '/api' entry.");
  assert.equal(typeof rule, 'object', "Write the '/api' entry as an object: { target: ..., changeOrigin: true }.");
  return rule as ProxyOptions;
}

test("vite.config.ts forwards /api to http://localhost:3000", () => {
  const rule = apiProxy();
  assert.equal(String(rule.target).replace(/\/$/, ''), 'http://localhost:3000');
  assert.equal(rule.changeOrigin, true, 'Add changeOrigin: true.');
});

test("src/config.ts sends the page's requests to its own origin", () => {
  assert.equal(API_ORIGIN, '',
    "API_ORIGIN must be '' so that the page requests /api/... from its own origin (http://localhost:5173), and Vite forwards it.");
});

test('a request through the Vite server reaches the shop server, which sends no CORS headers', async () => {
  const rule = apiProxy();
  const shop = await startShopServer({ port: 0, cors: false, quiet: true });
  const vite = await createServer({
    configFile: false,
    logLevel: 'silent',
    server: { port: 5199, strictPort: false, proxy: { '/api': { ...rule, target: shop.url } } },
  });
  try {
    await vite.listen();
    const pageUrl = vite.resolvedUrls?.local[0];
    assert.ok(pageUrl, 'The Vite server did not start.');
    const response = await fetch(new URL(`${API_ORIGIN}/api/collections/products/records`, pageUrl), {
      headers: { 'x-api-key': LOCAL_API_KEY },
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('access-control-allow-origin'), null);
    const body = await response.json();
    assert.equal(body.data.length, 3);
    assert.deepEqual(shop.requests(), ['GET /api/collections/products/records']);
  } finally {
    await vite.close();
    await shop.stop();
  }
});

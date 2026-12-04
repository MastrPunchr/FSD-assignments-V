import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { startNotesServer, type NotesServer } from './notes-server.ts';

type Answer = { status: number; headers: Record<string, string | string[] | undefined>; body: string };

// Sends a request the way a browser would, with an Origin header (Node's fetch does not send one).
function send(url: string, method: string, headers: Record<string, string>, body?: string): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const req = request(url, { method, headers }, res => {
      let text = '';
      res.on('data', chunk => { text += chunk; });
      res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: text }));
    });
    req.on('error', reject);
    req.end(body);
  });
}

let server: NotesServer;
beforeEach(async () => { server = await startNotesServer(0, true); });
afterEach(async () => { await server.stop(); });

const PAGE = 'http://localhost:5173';

test('a GET from an allowed origin gets that origin back', async () => {
  const answer = await send(`${server.url}/api/notes`, 'GET', { Origin: PAGE });
  assert.equal(answer.status, 200);
  assert.equal(answer.headers['access-control-allow-origin'], PAGE);
  assert.equal(answer.headers['vary'], 'Origin');
  const other = await send(`${server.url}/api/notes`, 'GET', { Origin: 'http://localhost:4173' });
  assert.equal(other.headers['access-control-allow-origin'], 'http://localhost:4173',
    'Send back the origin that asked, not always the first one in the list.');
});

test('a GET from another origin, or with no Origin, gets no CORS headers', async () => {
  const evil = await send(`${server.url}/api/notes`, 'GET', { Origin: 'http://evil.example' });
  assert.equal(evil.status, 200, 'The server still answers. The browser is the one that blocks the page from reading it.');
  assert.equal(evil.headers['access-control-allow-origin'], undefined, 'Do not allow origins that are not in ALLOWED_ORIGINS.');
  const none = await send(`${server.url}/api/notes`, 'GET', {});
  assert.equal(none.headers['access-control-allow-origin'], undefined);
});

test('a preflight from an allowed origin is answered with 204 and the allowed methods and headers', async () => {
  const answer = await send(`${server.url}/api/notes`, 'OPTIONS', {
    Origin: PAGE,
    'Access-Control-Request-Method': 'POST',
    'Access-Control-Request-Headers': 'content-type',
  });
  assert.equal(answer.status, 204);
  assert.equal(answer.body, '');
  assert.equal(answer.headers['access-control-allow-origin'], PAGE);
  assert.equal(answer.headers['access-control-allow-methods'], 'GET, POST, DELETE');
  assert.equal(answer.headers['access-control-allow-headers'], 'Content-Type');
});

test('a preflight from another origin is answered with 204 and no CORS headers', async () => {
  const answer = await send(`${server.url}/api/notes`, 'OPTIONS', { Origin: 'http://evil.example', 'Access-Control-Request-Method': 'DELETE' });
  assert.equal(answer.status, 204);
  assert.equal(answer.headers['access-control-allow-origin'], undefined);
  assert.equal(answer.headers['access-control-allow-methods'], undefined);
});

test('the real POST still works after the preflight', async () => {
  const answer = await send(`${server.url}/api/notes`, 'POST', { Origin: PAGE, 'Content-Type': 'application/json' }, JSON.stringify({ text: 'Hi' }));
  assert.equal(answer.status, 201);
  assert.equal(answer.headers['access-control-allow-origin'], PAGE);
  assert.equal(answer.headers['access-control-allow-methods'], undefined, 'Allow-Methods and Allow-Headers belong on the preflight answer only.');
});

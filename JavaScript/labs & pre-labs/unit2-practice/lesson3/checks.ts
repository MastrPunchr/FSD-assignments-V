// Used by the Lesson 3 tests only.
import assert from 'node:assert/strict';
import type { RecordedRequest } from './fake-reqres.ts';

// Fails with a clear message if a request to /api/... was sent without the x-api-key header.
export function assertKeySent(requests: RecordedRequest[]): void {
  assert.ok(requests.length > 0, 'No request was sent. Call fetch() in this function.');
  for (const request of requests.filter(r => r.url.includes('/api/'))) {
    assert.ok(request.apiKey, `The request to ${request.url} was sent without your API key. Add 'x-api-key': API_KEY to the headers.`);
  }
}

// Fails with a clear message if the last request did not use this method.
export function assertMethod(requests: RecordedRequest[], method: string): void {
  const last = requests.at(-1);
  assert.ok(last, 'No request was sent. Call fetch() in this function.');
  assert.equal(last.method, method, `The request was sent with method ${last.method}. Use method: '${method}'.`);
}

// Fails with a clear message if the last request had no JSON Content-Type header.
export function assertJsonBody(requests: RecordedRequest[]): unknown {
  const last = requests.at(-1);
  assert.ok(last, 'No request was sent. Call fetch() in this function.');
  assert.ok(last.contentType?.includes('application/json'),
    "The request was sent without 'Content-Type': 'application/json'. Add it to the headers (Step 2.4).");
  assert.ok(last.body !== null, 'The request was sent without a body.');
  return JSON.parse(last.body);
}

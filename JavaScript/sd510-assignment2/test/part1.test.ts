import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { isCampusEvent, errorFromResponse, getEvents } from '../src/part1-fetch.ts';
import { startTestServer, codeWithoutComments, assertNoUnsafeTypes, answerWith, type TestServer } from './helpers.ts';

let t: TestServer;
before(async () => { t = await startTestServer(); });
after(async () => { await t.stop(); });
beforeEach(() => { t.reconnect(); });

const gitWorkshop = { id: 'evt-101', title: 'Intro to Git Workshop', room: 'B-204', startsAt: '2026-12-14T13:00', capacity: 20, seatsLeft: 18 };

test('Part 1: this file uses fetch, not Axios, and no any or as', () => {
  const code = codeWithoutComments('part1-fetch.ts');
  assert.doesNotMatch(code, /axios/i, 'Part 1 uses fetch. Remove Axios from this file.');
  assertNoUnsafeTypes('part1-fetch.ts');
});

test('Part 1: isCampusEvent', () => {
  assert.equal(isCampusEvent(gitWorkshop), true);
  assert.equal(isCampusEvent({ id: 'evt-099', title: 'Winter Social (imported)', room: null, startsAt: '2026-12-18', capacity: '40' }), false);
  assert.equal(isCampusEvent(null), false);
  assert.equal(isCampusEvent('evt-101'), false);
  const { seatsLeft, ...noSeats } = gitWorkshop;
  assert.equal(isCampusEvent(noSeats), false, 'An object with no seatsLeft is not a CampusEvent.');
});

test('Part 1: errorFromResponse with a JSON message', async () => {
  const response = new Response(JSON.stringify({ error: 'event_not_found', message: 'Event not found.' }), { status: 404 });
  const error = await errorFromResponse(response);
  assert.ok(error instanceof Error, 'Resolve with an Error object (do not throw it).');
  assert.equal(error.message, 'Request failed with status 404: Event not found.');
});

test('Part 1: errorFromResponse with a body that is not JSON', async () => {
  const error = await errorFromResponse(new Response('<h1>Bad Gateway</h1>', { status: 502 }));
  assert.equal(error.message, 'Request failed with status 502');
});

test('Part 1: getEvents sends the key and keeps only valid events', async () => {
  const events = await getEvents();
  const last = t.sent.at(-1);
  assert.ok(last, 'No request was sent.');
  assert.equal(last.method, 'GET');
  assert.ok(last.url.endsWith('/api/events'), `The request went to ${last.url}.`);
  assert.equal(last.headers.get('x-api-key'), 'sd510-a2-key', 'Send the key in the x-api-key header.');
  assert.deepEqual(events.map(e => e.id), ['evt-101', 'evt-102', 'evt-103', 'evt-104']);
  assert.deepEqual(events[0], gitWorkshop);
});

test('Part 1: getEvents rejects with the message from the server', async () => {
  answerWith(403, JSON.stringify({ error: 'invalid_api_key', message: 'This API key is not recognized.' }));
  await assert.rejects(getEvents(), { message: 'Request failed with status 403: This API key is not recognized.' });
});

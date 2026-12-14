import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { AxiosError, AxiosHeaders } from 'axios';
import { api, getEventById, getAttendees, describeError } from '../src/part4-axios.ts';
import { API_ORIGIN } from '../src/config.ts';
import { startTestServer, codeWithoutComments, assertNoUnsafeTypes, type TestServer } from './helpers.ts';

// The options api was created with, saved before the tests change baseURL.
const createdWith = { baseURL: api.defaults.baseURL, key: api.defaults.headers['x-api-key'] };

let t: TestServer;
before(async () => {
  t = await startTestServer();
  // In the browser, api sends its requests to API_ORIGIN. Here they go to the test server instead.
  api.defaults.baseURL = `${t.server.url}/api`;
});
after(async () => { await t.stop(); });

// Makes an AxiosError like the one Axios throws when the server answers with this status and body.
function errorWithResponse(status: number, data: unknown): AxiosError {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError(`Request failed with status code ${status}`, 'ERR_BAD_REQUEST', config, {},
    { status, statusText: '', headers: {}, config, data });
}

test('Part 4: this file uses Axios, not fetch, and no any or as', () => {
  const code = codeWithoutComments('part4-axios.ts');
  assert.doesNotMatch(code, /\bfetch\s*\(/, 'Part 4 uses Axios. Remove fetch from this file.');
  assertNoUnsafeTypes('part4-axios.ts');
});

test('Part 4: every api.get has a response type', () => {
  const code = codeWithoutComments('part4-axios.ts');
  const gets = code.match(/\.get\s*(<)?/g) ?? [];
  assert.ok(gets.length >= 2, 'Use api.get in getEventById and getAttendees.');
  assert.ok(gets.every(g => g.endsWith('<')), 'Give api.get a response type, for example api.get<ApiResponse<CampusEvent>>(...).');
});

test('Part 4: api has the baseURL and the x-api-key header', () => {
  assert.equal(createdWith.baseURL, `${API_ORIGIN}/api`, 'Set baseURL to `${API_ORIGIN}/api`.');
  assert.equal(createdWith.key, 'sd510-a2-key', "Set headers: { 'x-api-key': API_KEY }.");
});

test('Part 4: getEventById', async () => {
  const event = await getEventById('evt-103');
  assert.deepEqual(event, { id: 'evt-103', title: 'Hackathon Kickoff', room: 'Atrium', startsAt: '2026-12-16T17:00', capacity: 3, seatsLeft: 1 });
  assert.equal(t.server.requests().at(-1), 'GET /api/events/evt-103');
});

test('Part 4: getEventById rejects when the event does not exist', async () => {
  await assert.rejects(getEventById('evt-555'), (error: unknown) => error instanceof AxiosError && error.response?.status === 404);
});

test('Part 4: getAttendees', async () => {
  const attendees = await getAttendees('evt-104');
  assert.deepEqual(attendees, [{ userId: 'u-3', name: 'Jordan Lee' }, { userId: 'u-4', name: 'Priya Shah' }]);
  assert.equal(t.server.requests().at(-1), 'GET /api/events/evt-104/attendees');
});

test('Part 4: describeError when the server answered', () => {
  assert.equal(describeError(errorWithResponse(404, { error: 'event_not_found', message: 'Event not found.' })), 'The server answered 404: Event not found.');
  assert.equal(describeError(errorWithResponse(500, '<h1>Oops</h1>')), 'The server answered 500');
});

test('Part 4: describeError when no response arrived', () => {
  assert.equal(describeError(new AxiosError('Network Error', 'ERR_NETWORK')), 'No response from the server (ERR_NETWORK)');
});

test('Part 4: describeError for other errors', () => {
  assert.equal(describeError(new Error('Not this time')), 'Not this time');
  assert.equal(describeError('a string'), 'Something went wrong');
});

import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { isBooking, login, getMyBookings, bookSeat, cancelBooking } from '../src/part2-auth.ts';
import { startTestServer, codeWithoutComments, assertNoUnsafeTypes, type TestServer } from './helpers.ts';

let t: TestServer;
before(async () => { t = await startTestServer(); });
after(async () => { await t.stop(); });
beforeEach(() => { t.reconnect(); });

function lastRequest() {
  const last = t.sent.at(-1);
  assert.ok(last, 'No request was sent.');
  return last;
}

test('Part 2: this file uses fetch, not Axios, and no any or as', () => {
  const code = codeWithoutComments('part2-auth.ts');
  assert.doesNotMatch(code, /axios/i, 'Part 2 uses fetch. Remove Axios from this file.');
  assertNoUnsafeTypes('part2-auth.ts');
});

test('Part 2: isBooking', () => {
  assert.equal(isBooking({ id: 'bk-1', eventId: 'evt-101', eventTitle: 'Intro to Git Workshop', createdAt: '2026-12-01T09:00:00.000Z' }), true);
  assert.equal(isBooking({ id: 'bk-1', eventId: 'evt-101', createdAt: '2026-12-01T09:00:00.000Z' }), false);
  assert.equal(isBooking(undefined), false);
});

test('Part 2: login sends the key and a JSON body, and resolves with the token', async () => {
  const token = await login('student@mitt.ca', 'sd510');
  const last = lastRequest();
  assert.equal(last.method, 'POST');
  assert.ok(last.url.endsWith('/api/login'), `The request went to ${last.url}.`);
  assert.equal(last.headers.get('x-api-key'), 'sd510-a2-key', 'Send the key in the x-api-key header.');
  assert.match(last.headers.get('content-type') ?? '', /application\/json/, 'Send the Content-Type: application/json header.');
  assert.deepEqual(JSON.parse(last.body ?? 'null'), { email: 'student@mitt.ca', password: 'sd510' });
  assert.equal(typeof token, 'string');
  assert.equal(token.length, 48);
});

test('Part 2: login with a wrong password rejects', async () => {
  await assert.rejects(login('student@mitt.ca', 'wrong'), { message: 'Request failed with status 401: Email or password is incorrect.' });
});

test('Part 2: getMyBookings sends the token as a Bearer token and no API key', async () => {
  const token = t.server.tokenFor('alex@mitt.ca');
  const bookings = await getMyBookings(token);
  const last = lastRequest();
  assert.ok(last.url.endsWith('/app/bookings'), `The request went to ${last.url}.`);
  assert.equal(last.headers.get('authorization'), `Bearer ${token}`);
  assert.equal(last.headers.get('x-api-key'), null, 'Do not send the API key to /app URLs.');
  assert.deepEqual(bookings.map(b => b.eventTitle), ['Intro to Git Workshop', 'Hackathon Kickoff']);
});

test('Part 2: getMyBookings with a bad token rejects', async () => {
  await assert.rejects(getMyBookings('not-a-real-token'), { message: 'Request failed with status 401: Session token is invalid or expired.' });
});

test('Part 2: bookSeat books a seat and resolves with the booking and the event', async () => {
  const token = t.server.tokenFor('student@mitt.ca');
  const result = await bookSeat(token, 'evt-102');
  const last = lastRequest();
  assert.equal(last.method, 'POST');
  assert.ok(last.url.endsWith('/app/bookings'), `The request went to ${last.url}.`);
  assert.equal(last.headers.get('authorization'), `Bearer ${token}`);
  assert.deepEqual(JSON.parse(last.body ?? 'null'), { eventId: 'evt-102' });
  assert.equal(result.booking.eventId, 'evt-102');
  assert.equal(result.event.id, 'evt-102');
  assert.equal(result.event.seatsLeft, 7);
});

test('Part 2: bookSeat on a full event rejects', async () => {
  const token = t.server.tokenFor('student@mitt.ca');
  await assert.rejects(bookSeat(token, 'evt-104'), { message: 'Request failed with status 409: This event is full.' });
});

test('Part 2: cancelBooking sends DELETE and resolves on 204', async () => {
  const token = t.server.tokenFor('alex@mitt.ca');
  const before = t.server.bookingCount('evt-103');
  const result = await cancelBooking(token, 'bk-3');
  const last = lastRequest();
  assert.equal(last.method, 'DELETE');
  assert.ok(last.url.endsWith('/app/bookings/bk-3'), `The request went to ${last.url}.`);
  assert.equal(result, undefined);
  assert.equal(t.server.bookingCount('evt-103'), before - 1, 'The booking was not deleted on the server.');
});

test('Part 2: cancelBooking for a booking that is not yours rejects', async () => {
  const token = t.server.tokenFor('student@mitt.ca');
  await assert.rejects(cancelBooking(token, 'bk-5'), { message: 'Request failed with status 404: Booking not found.' });
});

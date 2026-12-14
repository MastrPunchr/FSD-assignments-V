import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { getEvent, renameEvent, setCapacity, countMyBookings } from '../src/part6-organizer-api.ts';
import { startTestServer, type TestServer } from './helpers.ts';

let t: TestServer;
before(async () => { t = await startTestServer(); });
after(async () => { await t.stop(); });

test('Part 6, bug 1: getEvent', async () => {
  const event = await getEvent('evt-101');
  assert.equal(event.title, 'Intro to Git Workshop');
});

test('Part 6, bug 2: renameEvent', async () => {
  const event = await renameEvent('evt-102', 'Resume and LinkedIn Review');
  assert.equal(event.title, 'Resume and LinkedIn Review');
  assert.equal((await getEvent('evt-102')).title, 'Resume and LinkedIn Review', 'The title did not change on the server.');
});

test('Part 6, bug 3: setCapacity', async () => {
  const event = await setCapacity('evt-103', 5);
  assert.equal(event.capacity, 5);
  assert.equal(event.seatsLeft, 3);
});

test('Part 6, bug 4: countMyBookings', async () => {
  assert.equal(await countMyBookings(t.server.tokenFor('alex@mitt.ca')), 2);
  assert.equal(await countMyBookings(t.server.tokenFor('student@mitt.ca')), 0);
});

import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, codeWithoutComments, assertNoUnsafeTypes, goOffline, type TestServer } from './helpers.ts';
import { loadPage, get, submit, settle } from './dom.ts';
import { seatsText, createEventCard, showEvents, loadEvents, updateEventCard, bookFromCard, setupLoginForm } from '../src/part3-dom.ts';
import type { CampusEvent } from '../src/types.ts';

let t: TestServer;
before(async () => { t = await startTestServer(); });
after(async () => { await t.stop(); });
beforeEach(() => { loadPage(); t.reconnect(); });

const git: CampusEvent = { id: 'evt-101', title: 'Intro to Git Workshop', room: 'B-204', startsAt: '2026-12-14T13:00', capacity: 20, seatsLeft: 18 };
const study: CampusEvent = { id: 'evt-104', title: 'TypeScript Study Group', room: 'Library L2', startsAt: '2026-12-17T15:00', capacity: 2, seatsLeft: 0 };
const resume: CampusEvent = { id: 'evt-102', title: 'Resume Review Drop-in', room: 'Career Centre', startsAt: '2026-12-15T10:30', capacity: 8, seatsLeft: 8 };

const list = () => get<HTMLUListElement>('#events');
const cardIds = () => [...list().children].map(li => li.id);

test('Part 3: no innerHTML, outerHTML or insertAdjacentHTML, and no any or as', () => {
  const code = codeWithoutComments('part3-dom.ts');
  assert.doesNotMatch(code, /innerHTML|outerHTML|insertAdjacentHTML/, 'Build elements with createElement and textContent.');
  assertNoUnsafeTypes('part3-dom.ts');
});

test('Part 3: seatsText', () => {
  assert.equal(seatsText(0), 'Full');
  assert.equal(seatsText(1), '1 seat left');
  assert.equal(seatsText(18), '18 seats left');
});

test('Part 3: createEventCard', () => {
  const card = createEventCard(git);
  assert.equal(card.tagName, 'LI');
  assert.equal(card.id, 'event-evt-101');
  assert.ok(card.classList.contains('event'), 'The <li> needs the class "event".');
  assert.equal(card.querySelector('h3')?.textContent, 'Intro to Git Workshop');
  assert.equal(card.querySelector('.details')?.textContent, 'B-204 · 2026-12-14 13:00');
  assert.equal(card.querySelector('.seats')?.textContent, '18 seats left');
  const button = card.querySelector<HTMLButtonElement>('button.book');
  assert.ok(button, 'The card needs a <button class="book">.');
  assert.equal(button.textContent, 'Book');
  assert.equal(button.disabled, false);
  assert.equal(createEventCard(study).querySelector<HTMLButtonElement>('button.book')?.disabled, true, 'Disable Book when the event is full.');
  assert.equal(document.querySelector('#event-evt-101'), null, 'createEventCard must not add the card to the page.');
});

test('Part 3: createEventCard shows a title with < and > as text', () => {
  const card = createEventCard({ ...git, title: '<b>Pizza</b> night' });
  assert.equal(card.querySelector('h3')?.textContent, '<b>Pizza</b> night');
  assert.equal(card.querySelector('b'), null, 'Use textContent: the title must not become HTML.');
});

test('Part 3: showEvents', () => {
  showEvents(list(), [git, study]);
  assert.deepEqual(cardIds(), ['event-evt-101', 'event-evt-104']);
  showEvents(list(), [resume]);
  assert.deepEqual(cardIds(), ['event-evt-102'], 'Remove the old cards first.');
  showEvents(list(), []);
  assert.equal(list().children.length, 1);
  assert.equal(list().children[0].textContent, 'No events yet.');
  assert.ok(list().children[0].classList.contains('empty'));
});

test('Part 3: loadEvents shows Loading, then the events', async () => {
  const status = get('#status');
  status.classList.add('error');
  const pending = loadEvents(list(), status);
  assert.equal(status.textContent, 'Loading events...');
  assert.ok(!status.classList.contains('error'), 'Remove the class "error" while loading.');
  const events = await pending;
  assert.equal(events.length, 4);
  assert.deepEqual(cardIds(), ['event-evt-101', 'event-evt-102', 'event-evt-103', 'event-evt-104']);
  assert.equal(status.textContent, '');
  assert.ok(!status.classList.contains('error'));
});

test('Part 3: loadEvents when the server cannot be reached', async () => {
  showEvents(list(), [git]);
  goOffline();
  const status = get('#status');
  const events = await loadEvents(list(), status);
  assert.deepEqual(events, []);
  assert.equal(list().children.length, 0, 'Empty the list when loading fails.');
  assert.equal(status.textContent, 'Could not load events. fetch failed');
  assert.ok(status.classList.contains('error'));
});

test('Part 3: updateEventCard changes only the seats and the button of that card', () => {
  showEvents(list(), [git, resume]);
  const card = get('#event-evt-102');
  const otherCard = get('#event-evt-101');
  updateEventCard({ ...resume, seatsLeft: 0 });
  assert.ok(get('#event-evt-102') === card, 'Change the card that is on the page; do not replace it.');
  assert.ok(get('#event-evt-101') === otherCard, 'Do not redraw the other cards.');
  assert.equal(card.querySelector('.seats')?.textContent, 'Full');
  assert.equal(card.querySelector<HTMLButtonElement>('.book')?.disabled, true);
  assert.equal(otherCard.querySelector('.seats')?.textContent, '18 seats left');
  updateEventCard({ ...resume, id: 'evt-999' }); // no card: nothing happens
});

test('Part 3: bookFromCard when nobody is signed in', async () => {
  showEvents(list(), [resume]);
  const status = get('#status');
  const count = t.sent.length;
  assert.equal(await bookFromCard(resume, null, status), false);
  assert.equal(status.textContent, 'Sign in to book a seat.');
  assert.ok(status.classList.contains('error'));
  assert.equal(t.sent.length, count, 'Send no request when nobody is signed in.');
});

test('Part 3: bookFromCard books a seat and updates only that card', async () => {
  showEvents(list(), [git, resume]);
  const card = get('#event-evt-102');
  const status = get('#status');
  const token = t.server.tokenFor('jordan@mitt.ca');
  assert.equal(await bookFromCard(resume, token, status), true);
  assert.ok(get('#event-evt-102') === card, 'Update the card; do not redraw the list.');
  assert.equal(card.querySelector('.seats')?.textContent, '7 seats left');
  const button = card.querySelector<HTMLButtonElement>('.book');
  assert.equal(button?.textContent, 'Booked');
  assert.equal(button?.disabled, true);
  assert.equal(status.textContent, 'Booked a seat at Resume Review Drop-in.');
  assert.ok(!status.classList.contains('error'));
});

test('Part 3: bookFromCard on a full event shows the error', async () => {
  showEvents(list(), [study]);
  const status = get('#status');
  const token = t.server.tokenFor('student@mitt.ca');
  assert.equal(await bookFromCard(study, token, status), false);
  assert.equal(status.textContent, 'Could not book TypeScript Study Group. Request failed with status 409: This event is full.');
  assert.ok(status.classList.contains('error'));
});

test('Part 3: setupLoginForm signs in without reloading the page', async () => {
  const form = get<HTMLFormElement>('#login-form');
  const status = get('#login-status');
  const calls: [string, string][] = [];
  setupLoginForm(form, status, (token, email) => { calls.push([token, email]); });
  get<HTMLInputElement>('#login-form input[name="email"]').value = '  student@mitt.ca ';
  get<HTMLInputElement>('#login-form input[name="password"]').value = 'sd510';
  const event = await submit(form);
  assert.equal(event.defaultPrevented, true, 'Call preventDefault() so the page does not reload.');
  assert.equal(calls.length, 1, 'Call onLogin once after signing in.');
  assert.equal(calls[0][1], 'student@mitt.ca', 'Trim the spaces from the email.');
  assert.equal(calls[0][0].length, 48);
  assert.equal(status.textContent, 'Signed in as student@mitt.ca.');
  assert.ok(!status.classList.contains('error'));
  assert.equal(get<HTMLInputElement>('#login-form input[name="password"]').value, '', 'Clear the password input.');
});

test('Part 3: setupLoginForm with a wrong password', async () => {
  const form = get<HTMLFormElement>('#login-form');
  const status = get('#login-status');
  let called = false;
  setupLoginForm(form, status, () => { called = true; });
  get<HTMLInputElement>('#login-form input[name="password"]').value = 'nope';
  await submit(form);
  await settle();
  assert.equal(called, false, 'Do not call onLogin when signing in fails.');
  assert.equal(status.textContent, 'Could not sign in. Request failed with status 401: Email or password is incorrect.');
  assert.ok(status.classList.contains('error'));
});

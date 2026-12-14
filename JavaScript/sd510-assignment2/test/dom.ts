// Used by the Part 3 tests only. You do not need to read or change this file.
//
// Node.js has no document, so the tests use happy-dom: a copy of the browser's DOM that runs in Node.
// loadPage() puts the <body> of index.html into that document, without its <script>,
// so every test starts from the page exactly as index.html describes it.

import './helpers.ts'; // saves Node's fetch before happy-dom replaces it
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

if (!GlobalRegistrator.isRegistered) {
  GlobalRegistrator.register({ url: 'http://localhost:5173/' });
}

export function loadPage(): void {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const body = html.match(/<body>([\s\S]*)<\/body>/);
  assert.ok(body, 'index.html has no <body>. Did you change it?');
  document.body.innerHTML = body[1].replace(/<script[\s\S]*?<\/script>/g, '');
}

// Finds an element the test needs, or fails with a clear message.
export function get<T extends Element = HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  assert.ok(element, `The page has no element matching ${selector}.`);
  return element;
}

// Waits for the requests started by a click or a submit to finish.
export function settle(ms = 80): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Submits a form the way the browser does when the user presses its submit button, and returns the event.
export async function submit(form: HTMLFormElement): Promise<Event> {
  const event = new Event('submit', { bubbles: true, cancelable: true });
  form.dispatchEvent(event);
  await settle();
  return event;
}

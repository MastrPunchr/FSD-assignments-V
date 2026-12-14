// Used by the tests only. You do not need to read or change this file.
// The tests start their own copy of the Campus Events server on a free port, so they work whether or not
// you have npm run server running, and they never change the data of the server you use in the browser.

import { startEventsServer, type EventsServer } from '../server/events-server.ts';
import { readFileSync } from 'node:fs';

export { type EventsServer };

// Node's own fetch, saved before anything (such as happy-dom) replaces it.
const nodeFetch = globalThis.fetch;

export type SentRequest = { url: string; method: string; headers: Headers; body: string | null };

export type TestServer = {
  server: EventsServer;
  sent: SentRequest[];           // every request your code sent with fetch, in order
  reconnect: () => void;         // sends fetch() to this server again (after goOffline or answerWith)
  stop: () => Promise<void>;
};

// Starts a quiet server and sends every fetch() for /api/... or /app/... to it, whatever origin your
// code uses (http://localhost:4000 before Part 5, or '' after it).
export async function startTestServer(): Promise<TestServer> {
  const server = await startEventsServer({ port: 0, quiet: true });
  const sent: SentRequest[] = [];
  const testFetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const raw = input instanceof Request ? input.url : String(input);
    const url = new URL(raw, server.url);
    const body = init?.body === undefined || init?.body === null ? null : String(init.body);
    sent.push({ url: raw, method: (init?.method ?? 'GET').toUpperCase(), headers: new Headers(init?.headers), body });
    return nodeFetch(server.url + url.pathname + url.search, init);
  };
  globalThis.fetch = testFetch;
  return {
    server,
    sent,
    reconnect: () => { globalThis.fetch = testFetch; },
    stop: async () => {
      globalThis.fetch = nodeFetch;
      await server.stop();
    },
  };
}

// Makes every fetch() reject the way it does when no server answers.
export function goOffline(): void {
  globalThis.fetch = async () => {
    throw new TypeError('fetch failed');
  };
}

// Makes every fetch() resolve with this status and body text.
export function answerWith(status: number, body: string, contentType = 'application/json'): void {
  globalThis.fetch = async () => new Response(status === 204 ? null : body, { status, headers: { 'Content-Type': contentType } });
}

// Reads a file in src/ and removes its comments, so the tests can check which syntax it uses.
export function codeWithoutComments(fileName: string): string {
  const source = readFileSync(new URL(`../src/${fileName}`, import.meta.url), 'utf8');
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
}

// The rules every part file follows: no any, no type assertions (as), no @ts-ignore or @ts-expect-error.
export function assertNoUnsafeTypes(fileName: string): void {
  const source = readFileSync(new URL(`../src/${fileName}`, import.meta.url), 'utf8');
  if (/@ts-ignore|@ts-expect-error|@ts-nocheck/.test(source)) {
    throw new Error(`${fileName} uses @ts-ignore, @ts-expect-error or @ts-nocheck. Fix the type error instead.`);
  }
  const code = codeWithoutComments(fileName).replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g, "''");
  if (/:\s*any\b|<any>|\bany\[\]|\bas\s+(?!const\b)[A-Za-z{[(]/.test(code)) {
    throw new Error(`${fileName} uses any or a type assertion (as). Use a type guard instead.`);
  }
}

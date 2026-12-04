// Used by the tests only. You do not need to read or change this file.
// The tests start their own copy of the shop server on a free port, so they work
// whether or not you have npm run server running, and they never change its records.

import { startShopServer, LOCAL_API_KEY, type ShopServer } from './shop-server.ts';

export { startShopServer, LOCAL_API_KEY, type ShopServer };

export type SentRequest = { url: string; method: string; headers: Headers; body: string | null };

// Starts a quiet shop server and sends every fetch() for /api/... to it, whatever origin
// the code under test uses (http://localhost:3000, or '' after Lesson 3).
// Returns the server and the list of requests the code sent.
export async function startTestServer(): Promise<{ server: ShopServer; sent: SentRequest[]; restore: () => Promise<void> }> {
  const server = await startShopServer({ port: 0, quiet: true });
  const realFetch = globalThis.fetch;
  const sent: SentRequest[] = [];
  globalThis.fetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const raw = input instanceof Request ? input.url : String(input);
    const url = new URL(raw, server.url);
    const target = server.url + url.pathname + url.search;
    const body = init?.body === undefined || init?.body === null ? null : String(init.body);
    sent.push({ url: raw, method: (init?.method ?? 'GET').toUpperCase(), headers: new Headers(init?.headers), body });
    return realFetch(target, init);
  };
  return {
    server,
    sent,
    restore: async () => {
      globalThis.fetch = realFetch;
      await server.stop();
    },
  };
}

// Used by the Lesson 3 tests only. You do not need to read or change this file.
//
// The tests replace fetch() with the fake below, so running the tests does not use any
// of your daily reqres.in requests, and nothing is added to or deleted from your real
// products collection. The fake copies what the real https://reqres.in answered on
// 26 November 2026:
//   - /api/collections/products/records needs the x-api-key header. No key: 401. The key 'wrong-key': 403.
//   - GET lists records ({ data: [...], meta: {...} }). POST creates one (201).
//   - /api/collections/products/records/<id>: GET (200), PATCH (merges fields, 200),
//     PUT (replaces all fields, 200), DELETE (204, empty body). An id that does not exist: 404.
//   - POST, PUT and PATCH need Content-Type: application/json and a body of the form { "data": { ... } }.
//   - /api/app-users creates an app user, and /api/app-users/<id>/sessions/simulate gives a session token.
//   - /app/collections/products/records needs Authorization: Bearer <session token> and shows only
//     that app user's records.
//   - Any host other than reqres.in fails the same way as a network failure.

import { createHash } from 'node:crypto';

type RecordData = Record<string, unknown>;

type StoredRecord = {
  id: string;
  collection_id: string;
  project_id: number;
  app_user_id: string | null;
  created_by: number | null;
  created_at: string;
  updated_at: string;
  deleted_at: null;
  data: RecordData;
};

type AppUser = { id: string; email: string; status: string; created_at: string; last_login_at: null; metadata: object };

export type RecordedRequest = {
  url: string;
  method: string;
  apiKey: string | null;
  authorization: string | null;
  contentType: string | null;
  body: string | null;
};

export type FakeOptions = {
  // Answer every request as a network failure (fetch rejects).
  offline?: boolean;
};

export type Fake = {
  requests: RecordedRequest[];
  // The records currently in the collection, newest first.
  records(): StoredRecord[];
  // Adds a record directly (no request is recorded) and returns its id.
  addRecord(data: RecordData, appUserId?: string | null): string;
  // Creates an app user with a session directly (no request is recorded) and returns the token.
  newSession(email: string): string;
};

const COLLECTION_ID = '5e05362f-416f-4669-92b3-c10070fd4682';
const PROJECT_ID = 59374;
const OWNER = 152531;
const PRODUCTS = '/collections/products/records';

function hex(seed: string, length: number): string {
  let out = '';
  for (let i = 0; out.length < length; i++) out += createHash('sha256').update(`${seed}:${i}`).digest('hex');
  return out.slice(0, length);
}

function uuid(seed: string): string {
  const h = hex(seed, 32);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

const ERRORS = {
  missingKey: {
    error: 'missing_api_key',
    message: 'The x-api-key header is required for this endpoint.',
    hint: 'Send x-api-key for admin calls (/api/*) or Authorization: Bearer <token> for app-user calls (/app/*).',
  },
  invalidKey: {
    error: 'invalid_api_key',
    message: 'This API key is not recognized or has been revoked.',
    hint: 'Check that your API key is correct and not expired.',
  },
  authRequired: {
    error: 'auth_required',
    message: 'Collections require either a project key (x-api-key) or an app session token (Authorization: Bearer).',
    hint: 'Send Authorization: Bearer <app_session_token> for /app/collections or x-api-key for /api/collections.',
  },
  invalidSession: {
    error: 'invalid_session',
    message: 'Session token is invalid or expired.',
    hint: 'Request a new session token via the login endpoint.',
  },
  noData: {
    error: 'invalid_request_body',
    message: 'Request body must include a "data" object.',
    hint: 'Wrap your record fields inside { "data": { ...fields } }',
  },
  patchNoData: {
    error: 'invalid_request_body',
    message: 'PATCH needs the fields to change as an object: {"data": {"field": "value"}}.',
    hint: 'Fields you send are merged into the record; fields you leave out are kept. Use PUT to replace the whole record.',
  },
  invalidJson: {
    error: 'invalid_json',
    message: 'The request body contains invalid JSON.',
  },
  notFound: {
    error: 'record_not_found',
    message: 'Record not found.',
    hint: 'Verify the record ID and collection slug.',
  },
};

export function installFakeFetch(options: FakeOptions = {}): Fake {
  const requests: RecordedRequest[] = [];
  let counter = 0;
  let clock = Date.parse('2026-11-26T15:00:00.000Z');
  const now = () => new Date((clock += 1000)).toISOString();
  const nextId = () => uuid(`record-${++counter}`);

  const starterTime = '2026-11-24T14:06:18.918Z';
  const store: StoredRecord[] = [
    ['4c4da0e4-6cfb-41d9-9408-93b5870c38f5', { name: 'Wireless Headphones', price: 59.99, category: 'Electronics', in_stock: true }],
    ['19c1ecc8-0404-4650-abbb-b130592addf1', { name: 'Leather Notebook', price: 24, category: 'Stationery', in_stock: true }],
    ['8b2e6f0a-3d1c-4c7e-9a5b-2f4d6e8a0c13', { name: 'Ceramic Mug', price: 12.5, category: 'Kitchen', in_stock: false }],
  ].map(([id, data]) => ({
    id: id as string, collection_id: COLLECTION_ID, project_id: PROJECT_ID, app_user_id: null, created_by: OWNER,
    created_at: starterTime, updated_at: starterTime, deleted_at: null, data: data as RecordData,
  }));
  const users: AppUser[] = [];
  const sessions = new Map<string, string>(); // token -> app user id

  function addRecord(data: RecordData, appUserId: string | null = null): string {
    const time = now();
    const record: StoredRecord = {
      id: nextId(), collection_id: COLLECTION_ID, project_id: PROJECT_ID, app_user_id: appUserId,
      created_by: appUserId ? null : OWNER, created_at: time, updated_at: time, deleted_at: null, data: { ...data },
    };
    store.unshift(record);
    return record.id;
  }

  function newUser(email: string): AppUser {
    const user: AppUser = { id: uuid(`user-${email}-${users.length}`), email, status: 'pending', created_at: now(), last_login_at: null, metadata: {} };
    users.push(user);
    return user;
  }

  function newToken(userId: string): string {
    const token = hex(`session-${userId}-${sessions.size}`, 64);
    sessions.set(token, userId);
    return token;
  }

  const reply = (status: number, body?: unknown): Response =>
    body === undefined
      ? new Response(null, { status })
      : new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

  // Reads { data: {...} } from the request body, or returns the error response to send.
  function readData(method: string, contentType: string | null, text: string | null): RecordData | Response {
    const noData = method === 'PATCH' ? ERRORS.patchNoData : ERRORS.noData;
    if (!contentType || !contentType.includes('application/json') || text === null) return reply(400, noData);
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return reply(400, { ...ERRORS.invalidJson, details: `"${text.slice(0, 40)}" is not valid JSON` });
    }
    const data = typeof parsed === 'object' && parsed !== null && 'data' in parsed ? parsed.data : undefined;
    if (typeof data !== 'object' || data === null || Array.isArray(data)) return reply(400, noData);
    return data as RecordData;
  }

  function collection(method: string, url: URL, rest: string, contentType: string | null, text: string | null, appUserId: string | null): Response {
    const visible = store.filter(r => appUserId === null || r.app_user_id === appUserId);
    if (rest === '') {
      if (method === 'GET') {
        const page = Math.max(1, Number(url.searchParams.get('page') ?? '1'));
        const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') ?? '50')));
        const data = visible.slice((page - 1) * limit, page * limit);
        return reply(200, { data, meta: { page, limit, total: visible.length, pages: Math.ceil(visible.length / limit) } });
      }
      if (method === 'POST') {
        const data = readData(method, contentType, text);
        if (data instanceof Response) return data;
        const id = addRecord(data, appUserId);
        return reply(201, { data: store.find(r => r.id === id) });
      }
      return reply(404, ERRORS.notFound);
    }
    const id = rest.slice(1);
    const record = visible.find(r => r.id === id);
    if (!record) return reply(404, ERRORS.notFound);
    if (method === 'GET') return reply(200, { data: record });
    if (method === 'DELETE') {
      store.splice(store.indexOf(record), 1);
      return reply(204);
    }
    if (method === 'PATCH' || method === 'PUT') {
      const data = readData(method, contentType, text);
      if (data instanceof Response) return data;
      record.data = method === 'PATCH' ? { ...record.data, ...data } : { ...data };
      record.updated_at = now();
      return reply(200, { data: record });
    }
    return reply(404, ERRORS.notFound);
  }

  globalThis.fetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const headers = new Headers(init?.headers);
    const method = (init?.method ?? 'GET').toUpperCase();
    const text = init?.body === undefined || init?.body === null ? null : String(init.body);
    requests.push({
      url: url.href, method, apiKey: headers.get('x-api-key'), authorization: headers.get('authorization'),
      contentType: headers.get('content-type'), body: text,
    });
    await new Promise(resolve => setTimeout(resolve, 5));
    if (options.offline || url.hostname !== 'reqres.in') {
      throw new TypeError('fetch failed');
    }
    const path = url.pathname;
    const contentType = headers.get('content-type');

    if (path.startsWith('/app/')) {
      const auth = headers.get('authorization');
      if (!auth) return reply(401, ERRORS.authRequired);
      const userId = sessions.get(auth.replace(/^Bearer\s+/i, ''));
      if (!auth.startsWith('Bearer ') || !userId) return reply(401, ERRORS.invalidSession);
      if (path.startsWith(`/app${PRODUCTS}`)) return collection(method, url, path.slice(`/app${PRODUCTS}`.length), contentType, text, userId);
      return reply(404, ERRORS.notFound);
    }

    const key = headers.get('x-api-key');
    if (!key) return reply(401, ERRORS.missingKey);
    if (key === 'wrong-key') return reply(403, ERRORS.invalidKey);

    if (path.startsWith(`/api${PRODUCTS}`)) return collection(method, url, path.slice(`/api${PRODUCTS}`.length), contentType, text, null);

    if (path === '/api/app-users' && method === 'POST') {
      const data = text ? JSON.parse(text) : {};
      return reply(201, { data: newUser(String(data.email)) });
    }
    const simulate = path.match(/^\/api\/app-users\/([^/]+)\/sessions\/simulate$/);
    if (simulate && method === 'POST') {
      const user = users.find(u => u.id === simulate[1]);
      if (!user) return reply(404, { error: 'app_user_not_found', message: 'App user not found.' });
      const token = newToken(user.id);
      return reply(200, {
        data: {
          session_token: token,
          expires_at: new Date(clock + 6 * 3600 * 1000).toISOString(),
          env: 'prod',
          project_id: PROJECT_ID,
          app_user: { id: user.id, email: user.email, status: user.status },
          note: 'Simulated session minted by project owner. Use as Bearer to call /app/collections.',
        },
      });
    }
    const userPath = path.match(/^\/api\/app-users\/([^/]+)$/);
    if (userPath && method === 'DELETE') {
      const index = users.findIndex(u => u.id === userPath[1]);
      if (index === -1) return reply(404, { error: 'app_user_not_found', message: 'App user not found.' });
      users.splice(index, 1);
      return reply(200, { data: { id: userPath[1], deleted: true } });
    }
    return reply(404, ERRORS.notFound);
  };

  return {
    requests,
    records: () => store.map(r => ({ ...r, data: { ...r.data } })),
    addRecord,
    newSession: (email: string) => newToken(newUser(email).id),
  };
}

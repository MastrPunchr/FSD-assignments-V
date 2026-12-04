// The Unit 3 shop server: a local copy of your reqres.in products collection.
// You do not need to change this file.
//
// Start it in its own terminal:
//   npm run server             http://localhost:3000, sends CORS headers for http://localhost:5173
//   npm run server:no-cors     http://localhost:3000, sends no CORS headers (Lesson 3)
// Stop it with Ctrl+C. Every request it receives is printed in that terminal.
//
// It answers like reqres.in did in Unit 2 Lesson 3, and the records reset every time it starts:
//   GET    /api/categories                           no key needed: { "data": ["Electronics", ...] }
//   GET    /api/collections/products/records         { "data": [records], "meta": { ... } }
//   POST   /api/collections/products/records         body { "data": { ...fields } }, answers 201
//   GET    /api/collections/products/records/<id>    { "data": record }
//   PATCH  /api/collections/products/records/<id>    changes only the fields you send
//   PUT    /api/collections/products/records/<id>    replaces all the fields
//   DELETE /api/collections/products/records/<id>    204, empty body
// Every /api/collections request needs the header  x-api-key: sd510-local-key
//   no key: 401 missing_api_key     any other key: 403 invalid_api_key     unknown id: 404 record_not_found
// Add ?delay=<ms> to any URL to make the server wait before it answers.

import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const LOCAL_API_KEY = 'sd510-local-key';
export const PAGE_ORIGIN = 'http://localhost:5173';
const PRODUCTS = '/api/collections/products/records';
const CATEGORIES = ['Electronics', 'Home', 'Kitchen', 'Stationery'];

type Fields = Record<string, unknown>;
type StoredRecord = { id: string; data: Fields; created_at: string; updated_at: string };

export type ShopServerOptions = {
  port?: number;     // 0 picks a free port (the tests use this)
  cors?: boolean;    // send CORS headers for http://localhost:5173 (default true)
  quiet?: boolean;   // do not print each request
};

export type ShopServer = {
  url: string;                          // for example http://localhost:3000
  requests(): string[];                 // 'METHOD /path' of every request received, in order
  records(): StoredRecord[];            // the records now stored, newest first
  stop(): Promise<void>;
};

const ERRORS = {
  missingKey: { error: 'missing_api_key', message: 'The x-api-key header is required for this endpoint.' },
  invalidKey: { error: 'invalid_api_key', message: 'This API key is not recognized or has been revoked.' },
  noData: {
    error: 'invalid_request_body',
    message: 'Request body must include a "data" object.',
    hint: 'Wrap your record fields inside { "data": { ...fields } }',
  },
  invalidJson: { error: 'invalid_json', message: 'The request body contains invalid JSON.' },
  notFound: { error: 'record_not_found', message: 'Record not found.' },
  noRoute: { error: 'not_found', message: 'There is no endpoint at this path.' },
};

function starterRecords(): StoredRecord[] {
  const time = '2026-12-01T15:00:00.000Z';
  return [
    ['4c4da0e4-6cfb-41d9-9408-93b5870c38f5', { name: 'Wireless Headphones', price: 59.99, category: 'Electronics', in_stock: true }],
    ['19c1ecc8-0404-4650-abbb-b130592addf1', { name: 'Leather Notebook', price: 24, category: 'Stationery', in_stock: true }],
    ['8b2e6f0a-3d1c-4c7e-9a5b-2f4d6e8a0c13', { name: 'Ceramic Mug', price: 12.5, category: 'Kitchen', in_stock: false }],
  ].map(([id, data]) => ({ id: id as string, data: data as Fields, created_at: time, updated_at: time }));
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let text = '';
    req.setEncoding('utf8');
    req.on('data', chunk => { text += chunk; });
    req.on('end', () => resolve(text));
    req.on('error', reject);
  });
}

// The CORS headers this server sends when it runs with CORS on.
// Lesson 3 explains every line.
function addCorsHeaders(req: IncomingMessage, res: ServerResponse): void {
  if (req.headers.origin === PAGE_ORIGIN) {
    res.setHeader('Access-Control-Allow-Origin', PAGE_ORIGIN);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-api-key');
    res.setHeader('Vary', 'Origin');
  }
}

export async function startShopServer(options: ShopServerOptions = {}): Promise<ShopServer> {
  const { port = 3000, cors = true, quiet = false } = options;
  let store = starterRecords();
  const log: string[] = [];

  const http = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const method = (req.method ?? 'GET').toUpperCase();
    log.push(`${method} ${url.pathname}`);
    const text = await readBody(req);

    const send = (status: number, body?: unknown) => {
      if (!quiet) {
        const time = new Date().toTimeString().slice(0, 8);
        const origin = req.headers.origin ? `  (Origin: ${req.headers.origin})` : '';
        console.log(`${time}  ${method.padEnd(7)} ${url.pathname}${url.search}  -> ${status}${origin}`);
      }
      if (body === undefined) {
        res.writeHead(status);
        res.end();
      } else {
        res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(body));
      }
    };

    const delay = Number(url.searchParams.get('delay') ?? '0');
    if (delay > 0) await new Promise(resolve => setTimeout(resolve, Math.min(delay, 10000)));

    if (cors) addCorsHeaders(req, res);
    if (method === 'OPTIONS') return send(204);

    if (url.pathname === '/api/categories' && method === 'GET') return send(200, { data: CATEGORIES });
    if (!url.pathname.startsWith(PRODUCTS)) return send(404, ERRORS.noRoute);

    const key = req.headers['x-api-key'];
    if (!key) return send(401, ERRORS.missingKey);
    if (key !== LOCAL_API_KEY) return send(403, ERRORS.invalidKey);

    // Reads { data: {...} } from the body, or answers with the error and returns null.
    const readData = (): Fields | null => {
      if (!String(req.headers['content-type'] ?? '').includes('application/json') || text === '') {
        send(400, ERRORS.noData);
        return null;
      }
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        send(400, ERRORS.invalidJson);
        return null;
      }
      const data = typeof parsed === 'object' && parsed !== null && 'data' in parsed ? parsed.data : undefined;
      if (typeof data !== 'object' || data === null || Array.isArray(data)) {
        send(400, ERRORS.noData);
        return null;
      }
      return data as Fields;
    };

    const rest = url.pathname.slice(PRODUCTS.length);
    if (rest === '' || rest === '/') {
      if (method === 'GET') {
        return send(200, { data: store, meta: { page: 1, limit: 50, total: store.length, pages: 1 } });
      }
      if (method === 'POST') {
        const data = readData();
        if (!data) return;
        const time = new Date().toISOString();
        const record: StoredRecord = { id: randomUUID(), data, created_at: time, updated_at: time };
        store.unshift(record);
        return send(201, { data: record });
      }
      return send(404, ERRORS.notFound);
    }

    const record = store.find(r => `/${r.id}` === rest);
    if (!record) return send(404, ERRORS.notFound);
    if (method === 'GET') return send(200, { data: record });
    if (method === 'DELETE') {
      store = store.filter(r => r !== record);
      return send(204);
    }
    if (method === 'PATCH' || method === 'PUT') {
      const data = readData();
      if (!data) return;
      record.data = method === 'PATCH' ? { ...record.data, ...data } : { ...data };
      record.updated_at = new Date().toISOString();
      return send(200, { data: record });
    }
    return send(404, ERRORS.notFound);
  });

  await new Promise<void>((resolve, reject) => {
    http.once('error', reject);
    http.listen(port, () => resolve());
  });
  const address = http.address();
  const actualPort = typeof address === 'object' && address ? address.port : port;

  return {
    url: `http://localhost:${actualPort}`,
    requests: () => [...log],
    records: () => store.map(r => ({ ...r, data: { ...r.data } })),
    stop: () => new Promise<void>(resolve => {
      http.closeAllConnections();
      http.close(() => resolve());
    }),
  };
}

// Runs only when this file is started with node (npm run server), not when a test imports it.
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const cors = !process.argv.includes('--no-cors');
  try {
    const server = await startShopServer({ cors });
    console.log(`Shop server running at ${server.url}`);
    console.log(cors
      ? `CORS is ON: responses allow pages from ${PAGE_ORIGIN}.`
      : 'CORS is OFF: responses have no Access-Control-Allow-Origin header.');
    console.log('Every request is printed below. Press Ctrl+C to stop.\n');
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'EADDRINUSE') {
      console.log('Port 3000 is already in use. Is the server already running in another terminal?');
    } else {
      throw error;
    }
  }
}

// The Campus Events server for Assignment 2. You do not need to change this file.
//
// Start it in its own terminal:
//   npm run server        http://localhost:4000
// Stop it with Ctrl+C. Every request it receives is printed in that terminal.
// The data resets every time it starts.
//
// This server sends NO CORS headers, on purpose. A page on http://localhost:5173 that calls
// http://localhost:4000 directly is blocked by the browser. Part 5 fixes that with the Vite proxy.
//
// Every response body is JSON, except 204 responses, which have no body.
// Errors look like { "error": "event_not_found", "message": "Event not found." }
//
// Organizer API: every /api URL needs the header  x-api-key: sd510-a2-key
//   no key: 401 missing_api_key     any other key: 403 invalid_api_key
//   GET    /api/events                      { "data": [events] }
//   GET    /api/events/<id>                 { "data": event }                404 event_not_found
//   PATCH  /api/events/<id>                 body { "title"?, "capacity"? }   { "data": event }
//   GET    /api/events/<id>/attendees       { "data": [{ "userId", "name" }] }
//   POST   /api/login                       body { "email", "password" }
//                                           { "data": { "token", "user": { "id", "email", "name" } } }
//
// Attendee API: every /app URL needs the header  Authorization: Bearer <token from /api/login>
//   no header: 401 missing_session     any other value: 401 invalid_session
//   GET    /app/bookings                    { "data": [bookings] }  (only yours)
//   POST   /app/bookings                    body { "eventId" }   201 { "data": { "booking", "event" } }
//                                           409 already_booked, 409 event_full, 404 event_not_found
//   DELETE /app/bookings/<id>               204, empty body          404 booking_not_found
//
// Add ?delay=<ms> to any URL to make the server wait before it answers (to see a loading state).

import { createServer, type IncomingMessage } from 'node:http';
import { randomBytes } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const API_KEY = 'sd510-a2-key';
export const PORT = 4000;

type StoredEvent = { id: string; title: unknown; room: unknown; startsAt: unknown; capacity: unknown };
type User = { id: string; email: string; password: string; name: string };
type StoredBooking = { id: string; userId: string; eventId: string; createdAt: string };

export type EventsServerOptions = {
  port?: number;   // 0 picks a free port (the tests use this)
  quiet?: boolean; // do not print each request
};

export type EventsServer = {
  url: string;                       // for example http://localhost:4000
  requests(): string[];              // 'METHOD /path' of every request received, in order
  tokenFor(email: string): string;   // signs a user in without a request (the tests use this)
  bookingCount(eventId: string): number;
  stop(): Promise<void>;
};

const ERRORS = {
  missingKey: { error: 'missing_api_key', message: 'The x-api-key header is required for this endpoint.' },
  invalidKey: { error: 'invalid_api_key', message: 'This API key is not recognized.' },
  missingSession: { error: 'missing_session', message: 'This endpoint needs an Authorization header with a session token.' },
  invalidSession: { error: 'invalid_session', message: 'Session token is invalid or expired.' },
  badCredentials: { error: 'invalid_credentials', message: 'Email or password is incorrect.' },
  notJson: { error: 'unsupported_media_type', message: 'The request body must be JSON.' },
  invalidJson: { error: 'invalid_json', message: 'The request body contains invalid JSON.' },
  eventNotFound: { error: 'event_not_found', message: 'Event not found.' },
  bookingNotFound: { error: 'booking_not_found', message: 'Booking not found.' },
  alreadyBooked: { error: 'already_booked', message: 'You already have a seat at this event.' },
  full: { error: 'event_full', message: 'This event is full.' },
  methodNotAllowed: { error: 'method_not_allowed', message: 'This endpoint does not accept that method.' },
  noRoute: { error: 'not_found', message: 'There is no endpoint at this path.' },
};

function starterEvents(): StoredEvent[] {
  return [
    { id: 'evt-101', title: 'Intro to Git Workshop', room: 'B-204', startsAt: '2026-12-14T13:00', capacity: 20 },
    { id: 'evt-102', title: 'Resume Review Drop-in', room: 'Career Centre', startsAt: '2026-12-15T10:30', capacity: 8 },
    { id: 'evt-103', title: 'Hackathon Kickoff', room: 'Atrium', startsAt: '2026-12-16T17:00', capacity: 3 },
    { id: 'evt-104', title: 'TypeScript Study Group', room: 'Library L2', startsAt: '2026-12-17T15:00', capacity: 2 },
    // Imported from the old events system. It is not a valid event: room is null and capacity is a string.
    { id: 'evt-099', title: 'Winter Social (imported)', room: null, startsAt: '2026-12-18', capacity: '40' },
  ];
}

function starterUsers(): User[] {
  return [
    { id: 'u-1', email: 'student@mitt.ca', password: 'sd510', name: 'Sam Student' },
    { id: 'u-2', email: 'alex@mitt.ca', password: 'sd510', name: 'Alex Rivera' },
    { id: 'u-3', email: 'jordan@mitt.ca', password: 'sd510', name: 'Jordan Lee' },
    { id: 'u-4', email: 'priya@mitt.ca', password: 'sd510', name: 'Priya Shah' },
  ];
}

function starterBookings(): StoredBooking[] {
  const createdAt = '2026-12-01T09:00:00.000Z';
  return [
    { id: 'bk-1', userId: 'u-2', eventId: 'evt-101', createdAt },
    { id: 'bk-2', userId: 'u-3', eventId: 'evt-101', createdAt },
    { id: 'bk-3', userId: 'u-2', eventId: 'evt-103', createdAt },
    { id: 'bk-4', userId: 'u-4', eventId: 'evt-103', createdAt },
    { id: 'bk-5', userId: 'u-3', eventId: 'evt-104', createdAt },
    { id: 'bk-6', userId: 'u-4', eventId: 'evt-104', createdAt },
  ];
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

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function startEventsServer(options: EventsServerOptions = {}): Promise<EventsServer> {
  const { port = PORT, quiet = false } = options;
  const events = starterEvents();
  const users = starterUsers();
  let bookings = starterBookings();
  const sessions = new Map<string, string>(); // token -> user id
  let nextBooking = 7;
  const log: string[] = [];

  const newToken = (userId: string): string => {
    const token = randomBytes(24).toString('hex');
    sessions.set(token, userId);
    return token;
  };

  // Valid events get seatsLeft; the imported record is sent as it is stored.
  const publicEvent = (event: StoredEvent) => {
    if (typeof event.capacity !== 'number') return { ...event };
    const booked = bookings.filter(b => b.eventId === event.id).length;
    return { ...event, seatsLeft: event.capacity - booked };
  };
  const bookingView = (booking: StoredBooking) => {
    const event = events.find(e => e.id === booking.eventId);
    return { id: booking.id, eventId: booking.eventId, eventTitle: event?.title ?? '', createdAt: booking.createdAt };
  };

  const http = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const method = (req.method ?? 'GET').toUpperCase();
    const path = url.pathname.replace(/\/+$/, '') || '/';
    log.push(`${method} ${path}`);
    const text = await readBody(req);

    const send = (status: number, body?: unknown, headers: Record<string, string> = {}) => {
      if (!quiet) {
        const time = new Date().toTimeString().slice(0, 8);
        const origin = req.headers.origin ? `  (Origin: ${req.headers.origin})` : '';
        console.log(`${time}  ${method.padEnd(7)} ${url.pathname}${url.search}  -> ${status}${origin}`);
      }
      if (body === undefined) {
        res.writeHead(status, headers);
        res.end();
      } else {
        res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
        res.end(JSON.stringify(body));
      }
    };

    const delay = Number(url.searchParams.get('delay') ?? '0');
    if (delay > 0) await new Promise(resolve => setTimeout(resolve, Math.min(delay, 10000)));

    // A CORS preflight gets an answer, but with no Access-Control-* headers, so the browser blocks the request.
    if (method === 'OPTIONS') return send(204);

    // Reads a JSON object from the body, or answers with the error and returns null.
    const readJson = (): Record<string, unknown> | null => {
      if (!String(req.headers['content-type'] ?? '').includes('application/json')) {
        send(415, ERRORS.notJson);
        return null;
      }
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        send(400, ERRORS.invalidJson);
        return null;
      }
      if (!isObject(parsed)) {
        send(400, ERRORS.invalidJson);
        return null;
      }
      return parsed;
    };

    // ---------- Attendee API: /app ----------
    if (path === '/app' || path.startsWith('/app/')) {
      const auth = req.headers.authorization;
      if (!auth) return send(401, ERRORS.missingSession);
      const userId = auth.startsWith('Bearer ') ? sessions.get(auth.slice(7).trim()) : undefined;
      if (!userId) return send(401, ERRORS.invalidSession);

      if (path === '/app/bookings') {
        if (method === 'GET') {
          return send(200, { data: bookings.filter(b => b.userId === userId).map(bookingView) });
        }
        if (method === 'POST') {
          const body = readJson();
          if (!body) return;
          if (typeof body.eventId !== 'string') {
            return send(400, { error: 'invalid_request_body', message: 'Send { "eventId": "<event id>" }.' });
          }
          const event = events.find(e => e.id === body.eventId);
          if (!event || typeof event.capacity !== 'number') return send(404, ERRORS.eventNotFound);
          if (bookings.some(b => b.userId === userId && b.eventId === event.id)) return send(409, ERRORS.alreadyBooked);
          if (bookings.filter(b => b.eventId === event.id).length >= event.capacity) return send(409, ERRORS.full);
          const booking: StoredBooking = { id: `bk-${nextBooking++}`, userId, eventId: event.id, createdAt: new Date().toISOString() };
          bookings.push(booking);
          return send(201, { data: { booking: bookingView(booking), event: publicEvent(event) } });
        }
        return send(405, ERRORS.methodNotAllowed, { Allow: 'GET, POST' });
      }
      const match = path.match(/^\/app\/bookings\/([^/]+)$/);
      if (match) {
        if (method !== 'DELETE') return send(405, ERRORS.methodNotAllowed, { Allow: 'DELETE' });
        const booking = bookings.find(b => b.id === match[1] && b.userId === userId);
        if (!booking) return send(404, ERRORS.bookingNotFound);
        bookings = bookings.filter(b => b !== booking);
        return send(204);
      }
      return send(404, ERRORS.noRoute);
    }

    // ---------- Organizer API: /api ----------
    if (path !== '/api' && !path.startsWith('/api/')) return send(404, ERRORS.noRoute);
    const key = req.headers['x-api-key'];
    if (!key) return send(401, ERRORS.missingKey);
    if (key !== API_KEY) return send(403, ERRORS.invalidKey);

    if (path === '/api/login') {
      if (method !== 'POST') return send(405, ERRORS.methodNotAllowed, { Allow: 'POST' });
      const body = readJson();
      if (!body) return;
      if (typeof body.email !== 'string' || typeof body.password !== 'string') {
        return send(400, { error: 'invalid_request_body', message: 'Send { "email": "...", "password": "..." }.' });
      }
      const user = users.find(u => u.email === String(body.email).toLowerCase() && u.password === body.password);
      if (!user) return send(401, ERRORS.badCredentials);
      return send(200, { data: { token: newToken(user.id), user: { id: user.id, email: user.email, name: user.name } } });
    }

    if (path === '/api/events') {
      if (method !== 'GET') return send(405, ERRORS.methodNotAllowed, { Allow: 'GET' });
      return send(200, { data: events.map(publicEvent) });
    }

    const attendees = path.match(/^\/api\/events\/([^/]+)\/attendees$/);
    if (attendees) {
      if (method !== 'GET') return send(405, ERRORS.methodNotAllowed, { Allow: 'GET' });
      const event = events.find(e => e.id === attendees[1]);
      if (!event) return send(404, ERRORS.eventNotFound);
      const list = bookings
        .filter(b => b.eventId === event.id)
        .map(b => ({ userId: b.userId, name: users.find(u => u.id === b.userId)?.name ?? '' }));
      return send(200, { data: list });
    }

    const one = path.match(/^\/api\/events\/([^/]+)$/);
    if (one) {
      const event = events.find(e => e.id === one[1]);
      if (!event) return send(404, ERRORS.eventNotFound);
      if (method === 'GET') return send(200, { data: publicEvent(event) });
      if (method === 'PATCH') {
        const body = readJson();
        if (!body) return;
        if ('title' in body) {
          if (typeof body.title !== 'string' || body.title.trim() === '') {
            return send(400, { error: 'invalid_title', message: 'title must be a non-empty string.' });
          }
        }
        if ('capacity' in body) {
          const booked = bookings.filter(b => b.eventId === event.id).length;
          if (typeof body.capacity !== 'number' || !Number.isInteger(body.capacity) || body.capacity < booked) {
            return send(400, {
              error: 'invalid_capacity',
              message: `capacity must be a whole number of at least ${booked} (the seats already booked).`,
            });
          }
        }
        if (typeof body.title === 'string') event.title = body.title.trim();
        if (typeof body.capacity === 'number') event.capacity = body.capacity;
        return send(200, { data: publicEvent(event) });
      }
      return send(405, ERRORS.methodNotAllowed, { Allow: 'GET, PATCH' });
    }

    return send(404, ERRORS.noRoute);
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
    tokenFor: (email: string) => {
      const user = users.find(u => u.email === email);
      if (!user) throw new Error(`No user ${email}`);
      return newToken(user.id);
    },
    bookingCount: (eventId: string) => bookings.filter(b => b.eventId === eventId).length,
    stop: () => new Promise<void>(resolve => {
      http.closeAllConnections();
      http.close(() => resolve());
    }),
  };
}

// Runs only when this file is started with node (npm run server), not when a test imports it.
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const server = await startEventsServer();
    console.log(`Campus Events server running at ${server.url}`);
    console.log('It sends no CORS headers. Use the Vite proxy (Part 5) to reach it from the page.');
    console.log('Every request is printed below. Press Ctrl+C to stop.\n');
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'EADDRINUSE') {
      console.log('Port 4000 is already in use. Is the server already running in another terminal?');
    } else {
      throw error;
    }
  }
}

// Lesson 3, Exercise 1: CORS headers on a server you control.
// notes-server.ts calls applyCors(req, res) before it handles each request.
// Lesson 3, Part 4 shows every header you need.
// Check your work with:   npm run test:3

import type { IncomingMessage, ServerResponse } from 'node:http';

// The pages that may read this server's responses.
export const ALLOWED_ORIGINS = ['http://localhost:5173', 'http://localhost:4173'];

// When the request's Origin header is one of ALLOWED_ORIGINS, adds these headers to res:
//   Access-Control-Allow-Origin: <the request's origin>     (that one origin: not '*', not the whole list)
//   Vary: Origin
// When the request is also a preflight (method OPTIONS), adds:
//   Access-Control-Allow-Methods: GET, POST, DELETE
//   Access-Control-Allow-Headers: Content-Type
// A request from any other origin, or with no Origin header, gets none of these headers.
//
// Every OPTIONS request (allowed origin or not) is answered here: status 204, empty body,
// and the function returns true. For every other method it returns false and sends nothing,
// so the server goes on to handle the request.
export function applyCors(req: IncomingMessage, res: ServerResponse): boolean {
  throw new Error('Not implemented');
}

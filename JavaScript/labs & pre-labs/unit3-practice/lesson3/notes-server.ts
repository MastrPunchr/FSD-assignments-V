// Lesson 3, Exercise 1: a small notes API that uses your applyCors from 1-cors.ts.
// You do not need to change this file.
//
// Start it with:   npm run notes-server      (http://localhost:3001)
//   GET    /api/notes          [ { "id": 1, "text": "..." }, ... ]
//   POST   /api/notes          body { "text": "..." } with Content-Type: application/json, answers 201
//   DELETE /api/notes/<id>     204
// Every request it receives is printed in its terminal.

import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { applyCors } from './1-cors.ts';

type Note = { id: number; text: string };

export type NotesServer = { url: string; stop(): Promise<void> };

export async function startNotesServer(port: number = 3001, quiet: boolean = false): Promise<NotesServer> {
  let notes: Note[] = [{ id: 1, text: 'Check the Network tab first' }, { id: 2, text: 'CORS is enforced by the browser' }];
  let nextId = 3;

  const http = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const send = (status: number, body?: unknown) => {
      if (!quiet) {
        const origin = req.headers.origin ? `  (Origin: ${req.headers.origin})` : '';
        console.log(`${(req.method ?? '').padEnd(7)} ${url.pathname}  -> ${status}${origin}`);
      }
      res.writeHead(status, body === undefined ? {} : { 'Content-Type': 'application/json' });
      res.end(body === undefined ? undefined : JSON.stringify(body));
    };

    let answered: boolean;
    try {
      answered = applyCors(req, res);
    } catch (error) {
      console.log(`applyCors threw: ${error instanceof Error ? error.message : error}`);
      return send(500, { message: 'applyCors threw an error. Look at the notes-server terminal.' });
    }
    if (answered) {
      if (!quiet) console.log(`OPTIONS ${url.pathname}  -> answered by applyCors${req.headers.origin ? `  (Origin: ${req.headers.origin})` : ''}`);
      return;
    }

    let text = '';
    req.on('data', chunk => { text += chunk; });
    req.on('end', () => {
      if (url.pathname === '/api/notes' && req.method === 'GET') return send(200, notes);
      if (url.pathname === '/api/notes' && req.method === 'POST') {
        try {
          const note = { id: nextId++, text: String(JSON.parse(text).text) };
          notes.push(note);
          return send(201, note);
        } catch {
          return send(400, { message: 'Send JSON: { "text": "..." }' });
        }
      }
      const match = url.pathname.match(/^\/api\/notes\/(\d+)$/);
      if (match && req.method === 'DELETE') {
        notes = notes.filter(n => n.id !== Number(match[1]));
        return send(204);
      }
      send(404, { message: 'Not found' });
    });
  });

  await new Promise<void>((resolve, reject) => {
    http.once('error', reject);
    http.listen(port, () => resolve());
  });
  const address = http.address();
  const actualPort = typeof address === 'object' && address ? address.port : port;
  return {
    url: `http://localhost:${actualPort}`,
    stop: () => new Promise<void>(resolve => {
      http.closeAllConnections();
      http.close(() => resolve());
    }),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const server = await startNotesServer();
  console.log(`Notes server running at ${server.url}. Press Ctrl+C to stop.\n`);
}

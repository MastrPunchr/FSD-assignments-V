// Part 6: Find the bugs with the Network tab (Unit 3, Lesson 1)
// The Organizer page (organizer.html) calls these four functions. Each one has ONE bug, so its request fails.
// Do Part 5 first, so the page can reach the server. Then, for each function:
//   1. Use it on the Organizer page with the Network tab open, and find its failed request.
//   2. Take a screenshot of the Network tab that shows the problem, and fill in its section of REPORT.md.
//   3. Fix the bug. Change only what is wrong; keep the function's name, parameters and return type.
// The error message these functions throw shows only the status, on purpose: the Network tab shows the rest.
// Check your fixes with:   node --test test/part6.test.ts

import { API_ORIGIN, API_KEY } from './config.ts';
import type { CampusEvent } from './types.ts';

// Loads one event: GET /api/events/<id>
export async function getEvent(id: string): Promise<CampusEvent> {
  const response = await fetch(`${API_ORIGIN}/api/event/${id}`, {
    headers: { 'x-api-key': API_KEY },
  });
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  const body = await response.json();
  return body.data;
}

// Gives an event a new title: PATCH /api/events/<id> with the JSON body { title }
export async function renameEvent(id: string, title: string): Promise<CampusEvent> {
  const response = await fetch(`${API_ORIGIN}/api/events/${id}`, {
    method: 'PATCH',
    headers: { 'x-api-key': API_KEY },
    body: JSON.stringify({ title }),
  });
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  const body = await response.json();
  return body.data;
}

// Changes how many seats an event has: PATCH /api/events/<id> with the JSON body { capacity }
export async function setCapacity(id: string, capacity: number): Promise<CampusEvent> {
  const response = await fetch(`${API_ORIGIN}/api/events/${id}`, {
    method: 'PUT',
    headers: { 'x-api-key': API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ capacity }),
  });
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  const body = await response.json();
  return body.data;
}

// Counts the signed-in user's bookings: GET /app/bookings with the user's session token
export async function countMyBookings(token: string): Promise<number> {
  const response = await fetch(`${API_ORIGIN}/app/bookings`, {
    headers: { Authorization: token },
  });
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  const body = await response.json();
  return body.data.length;
}


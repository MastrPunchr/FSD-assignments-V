// Part 1: Fetching and checking data (Unit 2, Lesson 2)
// Use fetch (not Axios) in this file. Do not use any or type assertions (as).
// Check your work with:   node --test test/part1.test.ts

import { API_ORIGIN, API_KEY } from './config.ts';
import type { CampusEvent } from './types.ts';

// Returns true only if value has every property of CampusEvent (see types.ts) with the right type:
// id, title, room and startsAt are strings; capacity and seatsLeft are numbers.
// Example: the server's imported record { id: 'evt-099', ..., room: null, capacity: '40' } returns false.
export function isCampusEvent(value: unknown): value is CampusEvent {
  throw new Error('Not implemented');
}

// Reads the body of a response that is not OK and resolves with (does not throw) an Error whose message is:
//   'Request failed with status 404: Event not found.'   when the body is JSON with a string message property
//   'Request failed with status 502'                      otherwise (empty body, not JSON, or no string message)
// response.json() rejects when the body is not JSON. Catch that.
export async function errorFromResponse(response: Response): Promise<Error> {
  throw new Error('Not implemented');
}

// Loads every event: GET `${API_ORIGIN}/api/events` with the organizer key in the x-api-key header.
//  - Not OK: reject with the Error from errorFromResponse (throw await errorFromResponse(response)).
//  - The body is { data: [...] }. Treat it as unknown: if it has no data array,
//    reject with new Error('Unexpected response from the server').
//  - Resolve with only the items that pass isCampusEvent, in the order the server sent them.
//    (The server also sends one imported record that is not a valid event.)
export async function getEvents(): Promise<CampusEvent[]> {
  throw new Error('Not implemented');
}
